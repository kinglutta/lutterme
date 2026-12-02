import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;

  // A new service worker claiming the page means the shell may now reference
  // a different hashed bundle. Reload once so the running JS and the cached
  // assets always come from the same deployment.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/lutterme/sw.js', { scope: '/lutterme/', updateViaCache: 'none' })
      .then(registration => registration.update())
      .catch(error => {
        console.warn('LUTTERME service worker registration failed:', error);
      });
  });
}