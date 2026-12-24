import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Laboratory Experience – SEN 311 Scenario 12';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '68px 76px',
          background: 'linear-gradient(135deg, #102b46 0%, #174f78 58%, #0b243a 100%)',
          color: 'white',
          fontFamily: 'Arial',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: '-90px',
            top: '-150px',
            width: '540px',
            height: '540px',
            borderRadius: '270px',
            border: '2px solid rgba(255,255,255,0.14)',
            display: 'flex',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              background: '#ffffff',
              color: '#174f78',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '34px',
              fontWeight: 800,
            }}
          >
            LE
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '2px' }}>
            SEN 311  /  SCENARIO 12
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div style={{ fontSize: '72px', fontWeight: 800, lineHeight: 1.05 }}>
            Laboratory Experience
          </div>
          <div style={{ fontSize: '30px', color: '#d9e8f4', lineHeight: 1.35 }}>
            A digital platform for laboratory management and equipment workflows.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '22px', color: '#d9e8f4' }}>
            Students  •  Lecturers  •  Technologists
          </div>
          <div style={{ fontSize: '20px', color: '#ffffff', fontWeight: 700 }}>
            GROUP 12
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
