import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const root = createRoot(document.getElementById('root'));
let expiryTimer;
let blocked = false;

function lock(reason) {
  blocked = true;
  clearTimeout(expiryTimer);
  root.render(
    <main className="min-h-screen bg-[#f7f8f4] flex items-center justify-center p-6">
      <div className="gc-card max-w-md w-full p-8 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#183e31]">Private Demo Unavailable</h1>
        <p className="text-sm text-[#526057]">
          {reason || 'Your DineOne trial period has ended or is paused. Contact DineOne to renew access, then reload.'}
        </p>
      </div>
    </main>
  );
}

async function checkAccess() {
  try {
    const response = await fetch('/access-status', { cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';

    // Allow local Vite dev server preview when Cloudflare Pages Functions are not running locally
    if (
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      !contentType.includes('application/json')
    ) {
      root.render(
        <App
          trialInfo={{
            expires: Date.now() + 7 * 86400000,
            clientName: 'Local Trial Preview',
            plan: '7-Day Trial',
            isLocalPreview: true,
          }}
        />
      );
      return;
    }

    if (!response.ok || !contentType.includes('application/json')) {
      return lock();
    }

    const data = await response.json();
    const remaining = data.expires - Date.now();
    if (data.paused || !Number.isFinite(remaining) || remaining <= 0 || blocked) {
      return lock();
    }

    clearTimeout(expiryTimer);
    expiryTimer = setTimeout(
      remaining > 2147483647 ? checkAccess : () => lock('Your DineOne trial period has expired.'),
      Math.min(remaining, 2147483647)
    );
    root.render(<App trialInfo={data} />);
  } catch {
    lock();
  }
}

checkAccess();
setInterval(checkAccess, 30000);
window.addEventListener('focus', checkAccess);
