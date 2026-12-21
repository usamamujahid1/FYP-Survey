(function () {
  const $ = id => document.getElementById(id);
  const URL_ = ((window.APP_CONFIG || {}).SCRIPT_URL || '').trim();
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(URL_);
  if (!configured) $('notConfigured').hidden = false;

  const PAGES = {
    survey: { title: 'Survey', src: () => URL_ },
    admin:  { title: 'Team dashboard', src: () => URL_ + '?page=admin' }
  };

  // ---------- open / close the survey or dashboard ----------
  function open(name, push) {
    const p = PAGES[name]; if (!p) return showHome();
    if (!configured) { $('notConfigured').scrollIntoView({ behavior: 'smooth' }); return; }
    if (!navigator.onLine) return offline(true);
    $('frameTitle').textContent = p.title;
    $('home').hidden = true; $('frameView').hidden = false;
    const f = $('frame');
    if (f.dataset.page !== name) {
      $('loader').hidden = false; $('loadMsg').textContent = 'Loading…';
      f.dataset.page = name; f.src = p.src();
      clearTimeout(open._slow); open._slow = setTimeout(() => { $('loadMsg').textContent = 'Still loading… please check your internet.'; }, 12000);
    }
    if (push) { history.pushState({ page: name, fromHome: true }, '', '#' + name); }
  }
  function showHome() {
    $('frameView').hidden = true; $('home').hidden = false;
  }
  $('frame').addEventListener('load', () => { if ($('frame').src) { $('loader').hidden = true; clearTimeout(open._slow); } });
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => open(b.dataset.open, true)));
  $('backBtn').addEventListener('click', () => {
    if (history.state && history.state.fromHome) history.back();
    else { showHome(); history.replaceState(null, '', location.pathname + location.search); }
  });
  $('reloadBtn').addEventListener('click', () => { const f = $('frame'); const n = f.dataset.page; f.dataset.page = ''; open(n, false); });
  window.addEventListener('popstate', () => { const h = location.hash.slice(1); if (PAGES[h]) open(h, false); else showHome(); });
  const start = location.hash.slice(1); if (PAGES[start]) { history.replaceState({ page: start }, '', '#' + start); open(start, false); }

  // ---------- online / offline ----------
  function offline(show) { $('offline').hidden = !show; }
  window.addEventListener('offline', () => offline(true));
  window.addEventListener('online', () => offline(false));

  // ---------- install help ----------
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const inApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|; wv\)/i.test(ua);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) $('installCard').querySelectorAll('div, h2').forEach(e => e.hidden = true);
  else if (inApp) { $('instInApp').hidden = false; $('inAppBrowser').textContent = isIOS ? 'Safari' : 'Chrome'; }
  else if (isIOS) $('instIos').hidden = false;
  else if (isAndroid) $('instAndroid').hidden = false;
  else $('instOther').hidden = false;

  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    $('instAndroid').hidden = false; $('instOther').hidden = true;
    $('installBtn').hidden = false; $('androidSteps').hidden = true;
  });
  $('installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt(); await deferred.userChoice; deferred = null; $('installBtn').hidden = true;
  });
  window.addEventListener('appinstalled', () => { $('installBtn').hidden = true; $('androidSteps').hidden = true; });

  // ---------- share ----------
  const shareUrl = location.origin + location.pathname;
  $('shareBtn').addEventListener('click', async () => {
    const data = { title: 'FYP Survey', text: 'Research survey: Optimal Project Selection in Construction Portfolio Management (COMSATS Abbottabad).', url: shareUrl };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(shareUrl); $('shareBtn').textContent = 'Link copied'; }
    } catch (e) { /* user closed the share sheet */ }
  });

  // ---------- service worker (only caches this app's own public files) ----------
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
