import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Pulse Event Group — Des événements qui font vibrer.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const photos = [
  { file: 'table.jpg', left: 725, top: 56, angle: -7 },
  { file: 'soiree.jpg', left: 935, top: 24, angle: 5 },
  { file: 'photobooth.jpg', left: 838, top: 288, angle: -2 },
];

export default async function OpenGraphImage() {
  const sources = await Promise.all(photos.map(async ({ file }) => {
    const bytes = await readFile(join(process.cwd(), 'public', 'hero', file));
    return `data:image/jpeg;base64,${bytes.toString('base64')}`;
  }));

  return new ImageResponse(
    <div style={{
      ...size, display: 'flex', flexDirection: 'column', justifyContent: 'center',
      paddingLeft: 78, background: '#17150F', color: '#F7F6F4', overflow: 'hidden',
    }}>
      <div style={{ fontSize: 44, letterSpacing: 5 }}>PULSE</div>
      <div style={{ fontSize: 13, letterSpacing: 4, marginBottom: 44 }}>EVENT GROUP</div>
      <div style={{ fontSize: 72 }}>Des événements</div>
      <div style={{ display: 'flex', fontSize: 72 }}>
        qui font <span style={{ marginLeft: 16, color: '#B8955A' }}>vibrer.</span>
      </div>
      <svg width="220" height="44" viewBox="0 0 200 40" style={{ margin: '26px 0' }}>
        <path d="M0 20 H70 L80 20 L88 4 L98 36 L106 12 L112 20 H200" fill="none" stroke="#B8955A" strokeWidth="1.8" />
      </svg>
      <div style={{ fontSize: 21 }}>Photobooth · Mariages · Anniversaires · Entreprises</div>
      {photos.map(({ file, left, top, angle }, index) => (
        <div key={file} style={{
          display: 'flex', position: 'absolute', left, top, padding: '10px 10px 36px',
          background: '#F7F6F4', transform: `rotate(${angle}deg)`, boxShadow: '0 24px 48px #0007',
        }}>
          <img src={sources[index]} width={250} height={300} alt="" style={{ objectFit: 'cover' }} />
        </div>
      ))}
    </div>,
    size,
  );
}
