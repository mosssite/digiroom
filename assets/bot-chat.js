// Mobile Telegram injects its bridge into the webview. A page reached from
// the home screen may no longer have Telegram's launch hash or session data.
(() => {
  const hasBridge = () => typeof window.TelegramWebviewProxy?.postEvent === 'function';
  let pending = false;
  function returnToChat(close) {
    pending = true;
    const dismiss = () => { try { close(); } catch {} };
    dismiss();
    const retry = setTimeout(() => {
      if (!document.hidden) dismiss();
    }, 950);
    const fallback = setTimeout(() => {
      if (document.hidden) return;
      const panel = document.createElement('div');
      panel.style.cssText = 'position:fixed;bottom:calc(16px + env(safe-area-inset-bottom));left:5%;width:90%;z-index:2147483647;border-radius:20px;padding:16px;background:#fff7f4;color:#171717;font:15px/1.4 Manrope,sans-serif;box-sizing:border-box;box-shadow:0 4px 30px #0002;text-align:center';
      panel.setAttribute('role','status');
      panel.textContent = 'Продолжите в чате DIGIROOM. Если окно не закрылось, нажмите × вверху Telegram.';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Вернуться в чат';
      button.style.cssText = 'display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:30px;background:#be0018;color:white;font:inherit;cursor:pointer';
      button.onclick = dismiss;
      panel.append(button);
      document.body.append(panel);
      setTimeout(() => panel.remove(), 12000);
      window.addEventListener('pagehide', () => panel.remove(), {once:true});
    }, 1800);
    const reset = () => {
      clearTimeout(retry);
      clearTimeout(fallback);
      pending = false;
    };
    setTimeout(reset, 2000);
    window.addEventListener('pagehide', reset, {once:true});
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="https://t.me/Di_room_bot?start="]');
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    if (pending) { event.preventDefault(); event.stopPropagation(); return; }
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
      returnToChat(() => window.TelegramWebviewProxy.postEvent('web_app_close', '{}'));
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
