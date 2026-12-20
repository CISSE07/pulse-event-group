import { availability } from '@/modules/agency/availability';
import { validDay } from '@/modules/agency/dates';
import { databaseConfigured } from '@/server/database/pool';

export async function GET(request: Request) {
  const start = new URL(request.url).searchParams.get('debut') ?? '';
  if (!validDay(start)) return new Response(null, {status:400});
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const days = databaseConfigured() ? await availability(start,42) : [];
    return Response.json(days.filter(d => d.closed).map(d => d.day_date), {headers});
  } catch {
    return new Response(null, {status:503,headers});
  }
}
