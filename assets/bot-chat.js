// Mobile Telegram injects its bridge into the webview. A page reached from
// the home screen may no longer have Telegram's launch hash or session data.
(() => {
  const hasBridge = () => typeof window.TelegramWebviewProxy?.postEvent === 'function';
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="https://t.me/Di_room_bot?start="]');
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const app = window.Telegram?.WebApp;
    const native = hasBridge();
    try {
      if (native) {
        window.TelegramWebviewProxy.postEvent('web_app_open_tg_link',
          JSON.stringify({path_full: link.pathname + link.search}));
      } else if (app) {
        app.openTelegramLink(link.href);
      } else return;
    } catch { return; } // Leave the regular t.me link usable.
    event.preventDefault();
    event.stopPropagation();
    if (native) {
      // Send both events in the same tap, before iOS can suspend timers.
      window.TelegramWebviewProxy.postEvent('web_app_close', '{}');
    } else if (app.isVersionAtLeast('7.0')) {
      setTimeout(() => app.close(), 350);
    }
  }, true);

  if (hasBridge() || window.Telegram?.WebApp) return;
  let launched = /[#&]tgWebAppVersion=/.test(location.hash);
  try {
    launched ||= !!JSON.parse(sessionStorage.getItem('__telegram__initParams'))?.tgWebAppVersion;
  } catch {}
  if (!launched) return;
  const sdk = document.createElement('script');
  sdk.src = 'https://telegram.org/js/telegram-web-app.js';
  document.head.appendChild(sdk);
})();
