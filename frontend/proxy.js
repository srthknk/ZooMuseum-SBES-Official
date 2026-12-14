import { next } from '@vercel/functions';

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || 'https://zoomuseumsbes.onrender.com';

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

const renderMaintenancePage = (message, unavailable = false) => new Response(
  `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="robots" content="noindex, nofollow">
      <title>${unavailable ? 'Service temporarily unavailable' : 'Maintenance notice'} | ZooMuseum</title>
      <style>
        * { box-sizing: border-box; }
        body {
          min-height: 100vh;
          margin: 0;
          display: grid;
          place-items: center;
          padding: 24px;
          color: #183126;
          background: radial-gradient(ellipse at top, #eaf5ee, #dce8e1 60%, #cbd9d0);
          font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        main {
          width: min(100%, 680px);
          padding: clamp(24px, 6vw, 48px);
          border: 1px solid rgba(255,255,255,.8);
          border-radius: 24px;
          background: rgba(255,255,255,.94);
          box-shadow: 0 24px 70px rgba(21,54,36,.18);
          text-align: center;
        }
        .mark {
          display: grid;
          width: 58px;
          height: 58px;
          margin: 0 auto 20px;
          place-items: center;
          border-radius: 18px;
          color: #9b4c08;
          background: #fff3dc;
          font-size: 27px;
        }
        h1 { margin: 0 0 14px; font-size: clamp(22px, 5vw, 32px); line-height: 1.2; }
        p { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
        .help { margin-top: 24px; color: #617168; font-size: 14px; }
      </style>
    </head>
    <body>
      <main>
        <div class="mark" aria-hidden="true">${unavailable ? '⏳' : '⚠'}</div>
        <h1>${unavailable ? 'Service temporarily unavailable' : 'ZooMuseum is temporarily unavailable'}</h1>
        <p>${escapeHtml(message)}</p>
        <p class="help">Please try again later. For assistance, contact the ZooMuseum team.</p>
      </main>
    </body>
  </html>`,
  {
    status: 503,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': '60',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    },
  },
);

export default async function proxy() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/maintenance/status`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return renderMaintenancePage(
        'We cannot confirm the website status right now. Please try again shortly.',
        true,
      );
    }

    const status = await response.json();
    if (status.success !== true || !['paid', 'unpaid', 'due'].includes(status.status)) {
      return renderMaintenancePage(
        'We cannot confirm the website status right now. Please try again shortly.',
        true,
      );
    }

    if (status.status === 'unpaid' || status.status === 'due') {
      const message = (status.message || 'The website is temporarily unavailable.').replace(
        /\*\*(.*?)\*\*/g,
        '$1',
      );
      return renderMaintenancePage(message);
    }

    return next();
  } catch {
    return renderMaintenancePage(
      'We cannot confirm the website status right now. Please try again shortly.',
      true,
    );
  }
}
