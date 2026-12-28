'use server';

import { parseSender } from '@/server/mail-settings';
import { changeAvailability } from '@/modules/agency/availability';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/server/auth/guards';
import { startSession, endSession } from '@/server/auth/session';
import { verifyPassword } from '@/server/auth/password';
import { allowLogin } from '@/server/security/rate-limit';
import { verifyTurnstile } from '@/server/security/turnstile';
import { audit } from '@/server/security/audit-log';
import { databaseConfigured } from '@/server/database/pool';
import { execute, query } from '@/server/database/query';
import { transaction } from '@/server/database/transaction';
import { book, Conflict, moveLead, toggleMaintenance } from '@/modules/agency/repository';
import { contact, eventInput, field, identifier, InputError, stages, statuses } from '@/modules/agency/records';

export async function login(form: FormData) {
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = form.get('password');
  let error = 'identifiants';
  if (!databaseConfigured()) redirect('/admin/connexion?erreur=base');
  try {
    if (email.length <= 254 && typeof password === 'string' && password.length <= 128) {
      // Avant le compteur, pour qu’un robot ne puisse pas bloquer un compte.
      if (!await verifyTurnstile(form.get('cf-turnstile-response'))) error = 'robot';
      else if (!await allowLogin(email)) error = 'limite';
      else {
        const [staff] = await query<{ id: number; password_hash: string }>(
          'SELECT id,password_hash FROM staff WHERE email=? AND active=1', [email]);
        if (await verifyPassword(password, staff?.password_hash) && staff) {
          await startSession(staff.id);
          error = '';
        }
      }
    }
  } catch (cause) {
    if (cause instanceof Error && cause.message.startsWith('Turnstile')) console.error(cause.message);
    error = 'base';
  }
  redirect(error ? '/admin/connexion?erreur=' + error : '/admin');
}

export async function logout() {
  await endSession();
  redirect('/admin/connexion');
}

const actions = {
  sender: ['parametres','Modification de l’expéditeur'],
  calendar: ['calendrier','Disponibilité'], capacity: ['calendrier','Capacité journalière'],
  prospect: ['prospects','Création prospect'], stage: ['prospects','Suivi prospect'],
  client: ['clients','Création client'], event: ['evenements','Création événement'],
  status: ['evenements','Statut événement'], equipment: ['materiel','Ajout matériel'],
  book: ['materiel','Réservation matériel'], release: ['materiel','Libération matériel'],
  maintenance: ['materiel','Disponibilité matériel'],
} as const;

export async function save(form: FormData) {
  const action = String(form.get('action'));
  if (!Object.hasOwn(actions, action)) redirect('/admin');
  const [section, label] = actions[action as keyof typeof actions];
  const user = await requireStaff(section);
  if (action === 'capacity' && user.role !== 'admin') return 'invalide';
  let result = 'ok';
  try {
    await transaction(async tx => {
      if (action === 'calendar') {
        const change = await changeAvailability(tx,form);
        await audit(tx,user.id,change.label,change.id);
        return;
      }
      let id: number;
      if (action === 'sender') {
        const { name, address } = parseSender(form);
        id = 1;
        await execute(`INSERT INTO mail_settings(id,sender_name,sender_address) VALUES (1,?,?)
          ON DUPLICATE KEY UPDATE sender_name=?,sender_address=?`, [name,address,name,address], tx);
      } else if (action === 'capacity') {
        id = identifier(form,'capacity');
        if (id > 999) throw new InputError();
        await execute('UPDATE calendar_settings SET capacity=? WHERE id=1',[id],tx);
      } else if (action === 'client' || action === 'prospect') {
        const { name, email, phone } = contact(form);
        const row = action === 'client'
          ? await execute('INSERT INTO clients(name,email,phone) VALUES (?,?,?)', [name,email,phone], tx)
          : await execute(`INSERT INTO leads(name,email,phone,event_type,message,source) VALUES (?,?,?,?,?,'agence')`,
            [name,email,phone,field(form,'type',80),field(form,'message',3000,true)], tx);
        id = row.insertId;
      } else if (action === 'event') {
        const e = eventInput(form);
        id = (await execute(`INSERT INTO agency_events(client_id,title,place,starts_at,ends_at,budget_cents)
          VALUES (?,?,?,?,?,?)`, [e.client,e.title,e.place,e.start,e.end,e.budget], tx)).insertId;
      } else if (action === 'equipment') {
        id = (await execute('INSERT INTO equipment(label) VALUES (?)', [field(form,'label',100)], tx)).insertId;
      } else {
        id = identifier(form,'id');
        if (action === 'stage') {
          const stage = field(form,'stage',20);
          if (!Object.hasOwn(stages,stage)) throw new InputError();
          await moveLead(tx,id,stage as keyof typeof stages);
        } else if (action === 'status') {
          const status = field(form,'status',20);
          if (!Object.hasOwn(statuses,status)) throw new InputError();
          const row = await execute(`UPDATE agency_events SET status=? WHERE id=? AND status IN ('preparation','confirme')`, [status,id], tx);
          if (!row.affectedRows) throw new Conflict();
        } else if (action === 'maintenance') await toggleMaintenance(tx,id);
        else if (action === 'book') await book(tx,id,identifier(form,'event'));
        else if (action === 'release') {
          const row = await execute('DELETE FROM reservations WHERE equipment_id=? AND event_id=?',[id,identifier(form,'event')], tx);
          if (!row.affectedRows) throw new Conflict();
        } else throw new InputError();
      }
      await audit(tx,user.id,label,id);
    });
  } catch (error) {
    result = error instanceof Conflict ? 'conflit' : error instanceof InputError ? 'invalide'
      : error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY' ? 'doublon' : 'erreur';
  }
  if (result === 'ok') revalidatePath('/admin','layout');
  return result;
}
