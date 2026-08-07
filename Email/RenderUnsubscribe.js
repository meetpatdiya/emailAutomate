function renderUnsubscribePage({ title, isSuccess, heading, message, badgeText }) {
  const iconSvg = isSuccess
    ? `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>`;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          color: #1e293b;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 1rem;
        }
        .card {
          background: #ffffff;
          width: 100%;
          max-width: 460px;
          padding: 2.75rem 2rem;
          border-radius: 1.5rem;
          box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
          text-align: center;
          animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .icon-container {
          width: 76px;
          height: 76px;
          margin: 0 auto 1.5rem auto;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .icon-success {
          background: #dcfce7;
          color: #16a34a;
        }
        .icon-error {
          background: #fee2e2;
          color: #dc2626;
        }
        .icon-container svg {
          width: 38px;
          height: 38px;
        }
        .badge {
          display: inline-block;
          padding: 0.35rem 0.85rem;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          border-radius: 9999px;
          margin-bottom: 1rem;
        }
        .badge-success {
          background: #f0fdf4;
          color: #15803d;
          border: 1px solid #bbf7d0;
        }
        .badge-error {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }
        h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.35;
          margin-bottom: 0.75rem;
        }
        p {
          font-size: 0.95rem;
          color: #64748b;
          line-height: 1.6;
          margin-bottom: 1.75rem;
        }
        .footer-note {
          font-size: 0.825rem;
          color: #94a3b8;
          border-top: 1px solid #f1f5f9;
          padding-top: 1.25rem;
          margin-top: 0.5rem;
        }
        @media (max-width: 480px) {
          body {
            padding: 1rem;
          }
          .card {
            padding: 2.25rem 1.35rem;
            border-radius: 1.25rem;
          }
          .icon-container {
            width: 64px;
            height: 64px;
            margin-bottom: 1.25rem;
          }
          .icon-container svg {
            width: 32px;
            height: 32px;
          }
          h1 {
            font-size: 1.3rem;
          }
          p {
            font-size: 0.875rem;
          }
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon-container ${isSuccess ? 'icon-success' : 'icon-error'}">
          ${iconSvg}
        </div>
        <div class="badge ${isSuccess ? 'badge-success' : 'badge-error'}">
          ${badgeText}
        </div>
        <h1>${heading}</h1>
        <p>${message}</p>
        <div class="footer-note">
          You can close this tab safely at any time.
        </div>
      </div>
    </body>
    </html>
  `;
}

export default renderUnsubscribePage;