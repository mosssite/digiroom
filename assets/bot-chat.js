// Telegram keeps the Mini App open after openTelegramLink on recent clients.
(() => {
  let launched = /[#&]tgWebAppVersion=/.test(location.hash);
  try {
    launched ||= !!JSON.parse(sessionStorage.getItem('__telegram__initParams'))?.tgWebAppVersion;
  } catch {}
  if (!launched) return;

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="https://t.me/Di_room_bot?start="]');
    const app = window.Telegram?.WebApp;
    if (!link || !app || event.defaultPrevented || event.button ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try {
      app.openTelegramLink(link.href);
    } catch { return; } // Keep the normal t.me link as fallback.
    event.preventDefault();
    event.stopPropagation(); // Avoid a second opening by Telegram's document handler.
    if (app.isVersionAtLeast('7.0')) setTimeout(() => app.close(), 350);
  }, true);
  if (!window.Telegram?.WebApp) {
    const sdk = document.createElement('script');
    sdk.src = 'https://telegram.org/js/telegram-web-app.js';
    document.head.appendChild(sdk);
  }
})();
