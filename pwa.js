/* Register the service worker (https + same origin only) and, when the
   browser offers installation, show a small "Install app" button in the
   footer. No popup or banner is shown. */
(function () {
  'use strict';

  if ('serviceWorker' in navigator &&
      window.location.protocol === 'https:' &&
      window.location.hostname === 'theraviranjankr.github.io') {
    window.addEventListener('load', function () {
      if (navigator.serviceWorker.controller) { var rkSwReloaded = false; navigator.serviceWorker.addEventListener('controllerchange', function () { if (rkSwReloaded) return; rkSwReloaded = true; location.reload(); }); } navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(function (reg) { if (reg) reg.update(); }).catch(function () {
        /* Offline support is optional; the site works without it. */
      });
    });
  }

  var deferredPrompt = null;
  var button = null;

  function label() {
    var de = (document.documentElement.lang || '').toLowerCase().indexOf('de') === 0;
    return de ? 'App installieren' : 'Install app';
  }

  function addButton() {
    if (button || !deferredPrompt) return;
    var footer = document.querySelector('footer');
    if (!footer) return;
    button = document.createElement('button');
    button.type = 'button';
    button.id = 'pwa-install';
    button.textContent = label();
    button.style.cssText = 'margin:8px 4px;padding:6px 14px;border:1px solid var(--line,#2b352c);' +
      'border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:.85rem;cursor:pointer';
    button.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        if (button) { button.remove(); button = null; }
      });
    });
    footer.appendChild(button);
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', addButton);
    } else {
      addButton();
    }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (button) { button.remove(); button = null; }
  });

  // Keep the label in sync with the EN/DE toggle.
  new MutationObserver(function () {
    if (button) button.textContent = label();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
