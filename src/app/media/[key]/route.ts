import { currentUser } from '@/server/auth/session';
import { query } from '@/server/database/query';

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(key)) return new Response(null,{status:404});
  const [photo] = await query<{ image_data: Buffer; published: number }>(
    'SELECT image_data,published FROM site_content WHERE image_path=?', ['/media/'+key]);
  if (!photo || (!photo.published && (await currentUser())?.role !== 'admin')) {
    return new Response(null,{status:404,headers:{ 'Cache-Control':'private, no-store' }});
  }
  return new Response(new Uint8Array(photo.image_data), { headers: {
    'Content-Type': 'image/webp',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  } });
}
