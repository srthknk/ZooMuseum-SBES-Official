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

const renderMaintenancePage = (message, unavailable = false, status = 'unpaid') => new Response(
  `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="robots" content="noindex, nofollow">
      <meta name="theme-color" content="#edf5ef">
      <title>${unavailable ? 'Service temporarily unavailable' : 'Maintenance notice'} | ZooMuseum</title>
      <style>
        :root {
          color-scheme: light;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-synthesis: none;
          text-rendering: optimizeLegibility;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        * { box-sizing: border-box; }
        body {
          min-height: 100svh;
          margin: 0;
          display: grid;
          place-items: center;
          padding: clamp(16px, 4vw, 40px);
          color: #173327;
          background:
            radial-gradient(ellipse at 12% 8%, rgba(255,255,255,.92), transparent 36%),
            radial-gradient(ellipse at 90% 92%, rgba(181,217,192,.65), transparent 38%),
            linear-gradient(145deg, #e8f2eb, #dce9e0 52%, #d2e2d7);
          font-size: 15px;
          line-height: 1.65;
        }
        .ambient {
          position: fixed;
          z-index: -1;
          width: min(42vw, 440px);
          aspect-ratio: 1;
          border-radius: 50%;
          background: rgba(99, 164, 121, .16);
          filter: blur(2px);
          pointer-events: none;
        }
        .ambient-one { top: -18%; right: -9%; }
        .ambient-two { bottom: -28%; left: -12%; width: min(54vw, 560px); }
        .page-shell { width: min(100%, 720px); }
        .brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin: 0 0 18px;
          color: #345b43;
          font-size: 13px;
          font-weight: 750;
          letter-spacing: .12em;
          text-transform: uppercase;
        }
        .brand-mark {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border: 1px solid rgba(47, 112, 69, .16);
          border-radius: 11px;
          color: #267343;
          background: rgba(255,255,255,.74);
          font-size: 18px;
        }
        main {
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.84);
          border-radius: 28px;
          background: rgba(255,255,255,.88);
          box-shadow: 0 32px 90px rgba(28,66,43,.16), 0 4px 16px rgba(28,66,43,.06);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }
        .accent { height: 5px; background: linear-gradient(90deg, #c24132, #ed995b, #f3cb81); }
        .content { padding: clamp(24px, 5vw, 46px); }
        .notice-heading {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 25px;
        }
        .mark {
          display: grid;
          flex: 0 0 58px;
          width: 58px;
          height: 58px;
          place-items: center;
          border: 1px solid #f4dfbb;
          border-radius: 18px;
          color: #a45b0b;
          background: linear-gradient(145deg, #fff8e9, #ffefce);
        }
        .mark svg { width: 25px; height: 25px; }
        .heading-copy { min-width: 0; padding-top: 2px; }
        .eyebrow {
          margin: 0 0 5px;
          color: #9e5e1b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .13em;
          text-transform: uppercase;
        }
        h1 {
          margin: 0;
          color: #173327;
          font-size: clamp(23px, 4vw, 31px);
          font-weight: 760;
          letter-spacing: -.04em;
          line-height: 1.16;
        }
        .status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 20px;
          padding: 7px 11px;
          border: 1px solid #f0dfc4;
          border-radius: 999px;
          color: #82500e;
          background: #fff8ed;
          font-size: 11px;
          font-weight: 750;
          letter-spacing: .07em;
          text-transform: uppercase;
        }
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #d1841b;
          box-shadow: 0 0 0 3px rgba(209,132,27,.13);
        }
        .status-due { color: #77520d; background: #fff9e9; border-color: #f0e2b9; }
        .status-unpaid { color: #a1352b; background: #fff1ee; border-color: #f3d4ce; }
        .status-unpaid .status-dot { background: #c64035; box-shadow: 0 0 0 3px rgba(198,64,53,.13); }
        .message {
          margin: 0;
          padding: 19px 21px;
          border: 1px solid #e3ebe5;
          border-radius: 17px;
          color: #263d31;
          background: #f6f9f7;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }
        .actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-top: 26px;
        }
        .help { margin: 0; color: #66776d; font-size: 13px; }
        .contact {
          display: inline-flex;
          min-height: 48px;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 0 17px;
          border: 1px solid #16834a;
          border-radius: 13px;
          color: #fff;
          background: #16834a;
          box-shadow: 0 7px 16px rgba(22,131,74,.18);
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          transition: background .16s ease, transform .16s ease, box-shadow .16s ease;
        }
        .contact:hover {
          transform: translateY(-1px);
          border-color: #10683a;
          background: #10683a;
          box-shadow: 0 10px 20px rgba(22,131,74,.24);
        }
        .contact:focus-visible { outline: 3px solid rgba(22,131,74,.35); outline-offset: 3px; }
        .contact svg { width: 18px; height: 18px; flex: 0 0 auto; }
        .footer {
          padding: 14px 24px;
          border-top: 1px solid #edf1ed;
          color: #76847b;
          background: rgba(247,250,247,.8);
          font-size: 11px;
          text-align: center;
        }
        @media (max-width: 520px) {
          body { padding: 14px; }
          .brand { margin-bottom: 13px; }
          main { border-radius: 22px; }
          .content { padding: 23px 19px 20px; }
          .notice-heading { gap: 13px; margin-bottom: 21px; }
          .mark { flex-basis: 48px; width: 48px; height: 48px; border-radius: 15px; }
          .eyebrow { font-size: 10px; }
          .message { padding: 16px; font-size: 14px; }
          .actions { align-items: stretch; flex-direction: column; gap: 15px; margin-top: 21px; }
          .help { text-align: center; }
          .contact { width: 100%; }
          .footer { padding: 13px 16px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
        }
      </style>
    </head>
    <body>
      <div class="ambient ambient-one" aria-hidden="true"></div>
      <div class="ambient ambient-two" aria-hidden="true"></div>
      <div class="page-shell">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">✦</span>
          <span>ZooMuseum · SBES</span>
        </div>
        <main>
          <div class="accent" aria-hidden="true"></div>
          <div class="content">
            <header class="notice-heading">
              <span class="mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3.5 2.9 19.2c-.4.7.1 1.5.9 1.5h16.4c.8 0 1.3-.8.9-1.5L12 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                  <path d="M12 9v5.2m0 3.1v.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </span>
              <div class="heading-copy">
                <p class="eyebrow">${unavailable ? 'A quick service update' : 'We’ll be back soon'}</p>
                <h1>${unavailable ? 'Service temporarily unavailable' : 'ZooMuseum is temporarily unavailable'}</h1>
              </div>
            </header>
            ${unavailable ? '' : `<div class="status status-${status}"><span class="status-dot" aria-hidden="true"></span>${status === 'due' ? 'Maintenance payment due' : 'Service action required'}</div>`}
            <p class="message">${escapeHtml(message)}</p>
            <div class="actions">
              <p class="help">Need help? Contact the ZooMuseum administrator.</p>
              <a class="contact" href="https://wa.me/9322305058" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.6 4.1 1.6 5.9L.2 24l6.5-1.7a11.8 11.8 0 0 0 5.4 1.3h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6.1-3.5-8.3ZM12.2 21.6c-1.7 0-3.4-.5-4.9-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.7 9.7 0 0 1-1.5-5.2c0-5.4 4.5-9.9 9.9-9.9 2.6 0 5.1 1 7 2.9a9.8 9.8 0 0 1 2.9 7c0 5.5-4.4 10-9.8 10Zm5.4-7.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.5-2.3-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.7l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-1-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1.1-1.1 2.6 0 1.5 1.1 2.9 1.2 3.1.1.2 2.2 3.4 5.3 4.7.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z"/>
                </svg>
                <span>Contact administrator</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <footer class="footer">Thank you for your patience while we attend to this notice.</footer>
        </main>
      </div>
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
      return renderMaintenancePage(message, false, status.status);
    }

    return next();
  } catch {
    return renderMaintenancePage(
      'We cannot confirm the website status right now. Please try again shortly.',
      true,
    );
  }
}
