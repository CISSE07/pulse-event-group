import 'server-only';

const endpoint = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Sans aucune clé, la vérification est désactivée. Une seule clé sur deux est une erreur de configuration.
export function turnstileConfig() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || '';
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || '';
  return { siteKey, secret, enabled: Boolean(siteKey || secret), valid: Boolean(siteKey) === Boolean(secret) };
}

// Renvoie false si le jeton est refusé. Lève une erreur si la vérification n’a pas pu avoir lieu.
export async function verifyTurnstile(token: FormDataEntryValue | null) {
  const { secret, enabled, valid } = turnstileConfig();
  if (!enabled) return true;
  if (!valid) throw new Error('Turnstile : renseigner TURNSTILE_SITE_KEY et TURNSTILE_SECRET_KEY ensemble.');
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const response = await fetch(endpoint, {
    method: 'POST', body: new URLSearchParams({ secret, response: token }),
    cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  const result = await response.json() as { success?: boolean; 'error-codes'?: string[] };
  if (result.success === true) return true;
  const codes = result['error-codes'] ?? [];
  if (codes.some(code => code === 'invalid-input-response' || code === 'timeout-or-duplicate')) return false;
  throw new Error(`Turnstile : vérification impossible (${codes.join(', ') || response.status}).`);
}
