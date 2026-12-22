(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  // Google Apps Script URL
  const SCRIPT_URL = String(
    (window.APP_CONFIG || {}).SCRIPT_URL || ''
  ).trim();

  const validURL =
    /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(SCRIPT_URL);

  // Configuration check
  if (!validURL && $('notConfigured')) {
    $('notConfigured').hidden = false;
  }

  // Keep Admin Dashboard visible
  document.querySelectorAll('[data-open="admin"]').forEach(button => {
    button.hidden = false;
    button.style.display = '';
  });

  document.querySelectorAll('[data-admin]').forEach(element => {
    element.hidden = false;
    element.style.display = '';
  });

  // Add the Admin Dashboard button if the page has no visible one
  (function ensureAdminButton() {
    const surveyButton = document.querySelector('[data-open="survey"]');
    if (!surveyButton) return;

    const isVisible = element => element.getClientRects().length > 0;
    const adminButtons = Array.from(
      document.querySelectorAll('[data-open="admin"]')
    );

    if (adminButtons.some(isVisible)) return;
    if (adminButtons.length > 0 && !isVisible(surveyButton)) return;

    const adminButton = document.createElement('button');
    adminButton.type = 'button';
    adminButton.className = surveyButton.className;
    adminButton.setAttribute('data-open', 'admin');
    adminButton.textContent = 'Admin Dashboard';

    surveyButton.insertAdjacentElement('afterend', adminButton);
  })();

  // Open public survey
  document.querySelectorAll('[data-open="survey"]').forEach(button => {
    button.addEventListener('click', function () {
      if (!validURL) {
        if ($('notConfigured')) $('notConfigured').hidden = false;
        return;
      }

      if (!navigator.onLine) {
        if ($('offline')) $('offline').hidden = false;
        return;
      }

      window.location.assign(SCRIPT_URL);
    });
  });

  // Open password-protected Admin Dashboard
  document.querySelectorAll('[data-open="admin"]').forEach(button => {
    button.addEventListener('click', function () {
      if (!validURL) {
        if ($('notConfigured')) $('notConfigured').hidden = false;
        return;
      }

      if (!navigator.onLine) {
        if ($('offline')) $('offline').hidden = false;
        return;
      }

      window.location.assign(SCRIPT_URL + '?page=admin');
    });
  });

  // Online / offline status
  function updateNetworkStatus() {
    if ($('offline')) {
      $('offline').hidden = navigator.onLine;
    }
  }

  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
  updateNetworkStatus();

  // Device detection
  const ua = navigator.userAgent || '';

  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1);

  const isAndroid = /Android/i.test(ua);

  const inApp =
    /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|; wv\)/i.test(ua);

  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    navigator.standalone === true;

  // Installation instructions
  const installCard = $('installCard');

  if (installCard) {
    if (standalone) {
      installCard.querySelectorAll('div, h2').forEach(element => {
        element.hidden = true;
      });
    } else if (inApp) {
      if ($('instInApp')) $('instInApp').hidden = false;

      if ($('inAppBrowser')) {
        $('inAppBrowser').textContent = isIOS ? 'Safari' : 'Chrome';
      }
    } else if (isIOS) {
      if ($('instIos')) $('instIos').hidden = false;
    } else if (isAndroid) {
      if ($('instAndroid')) $('instAndroid').hidden = false;
    } else {
      if ($('instOther')) $('instOther').hidden = false;
    }
  }

  // Android installation prompt
  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;

    if ($('instAndroid')) $('instAndroid').hidden = false;
    if ($('instOther')) $('instOther').hidden = true;
    if ($('installBtn')) $('installBtn').hidden = false;
    if ($('androidSteps')) $('androidSteps').hidden = true;
  });

  if ($('installBtn')) {
    $('installBtn').addEventListener('click', async () => {
      if (!deferredPrompt) return;

      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;

      $('installBtn').hidden = true;
    });
  }

  window.addEventListener('appinstalled', () => {
    if ($('installBtn')) $('installBtn').hidden = true;
    if ($('androidSteps')) $('androidSteps').hidden = true;
  });

  // Share public survey app link
  const shareURL = location.origin + location.pathname;

  if ($('shareBtn')) {
    $('shareBtn').addEventListener('click', async () => {
      const data = {
        title: 'FYP Research Survey',
        text: 'Please participate in our research survey on Optimal Project Selection in Construction Portfolio Management – COMSATS Abbottabad.',
        url: shareURL
      };

      try {
        if (navigator.share) {
          await navigator.share(data);
        } else {
          await navigator.clipboard.writeText(shareURL);
          $('shareBtn').textContent = 'Link copied!';
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          try {
            await navigator.clipboard.writeText(shareURL);
            $('shareBtn').textContent = 'Link copied!';
          } catch (copyError) {
            console.error('Sharing failed:', copyError);
          }
        }
      }
    });
  }

  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .catch(error => console.error('Service worker:', error));
    });
  }

})();
