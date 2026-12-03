import { ImageResponse } from 'next/og';

export async function GET(request) {
  const s = new URL(request.url).searchParams.get('s') === '192' ? 192 : 512;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#25D366',
          color: '#ffffff',
          fontSize: Math.round(s * 0.5),
          fontWeight: 800,
        }}
      >
        TB
      </div>
    ),
    { width: s, height: s }
  );
}
