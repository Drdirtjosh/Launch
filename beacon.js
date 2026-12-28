/* === 3-App Launch & Autopilot Attribution Beacon (kidsDesk, playRug, backRoom) === */
(function () {
  var scriptEl = document.currentScript || document.querySelector('script[data-app]');
  var appId = (scriptEl && scriptEl.getAttribute('data-app') || 'kidsdesk').toLowerCase();
  var hubOrigin = scriptEl && scriptEl.src ? new URL(scriptEl.src).origin : 'https://launch.cryptobotman.workers.dev';
  var refKey = 'hub_active_ref_' + appId;
  var activeRef = '';

  try {
    var urlRef = new URLSearchParams(location.search).get('ref') || '';
    if (urlRef) {
      activeRef = urlRef.slice(0, 48);
      sessionStorage.setItem(refKey, activeRef);
    } else {
      activeRef = sessionStorage.getItem(refKey) || '';
    }
  } catch (_e) {}

  function sendPulse(payload) {
    try {
      var url = hubOrigin + '/api/pulse';
      var body = JSON.stringify(Object.assign({ app: appId, ref: activeRef, href: location.pathname + location.search }, payload));
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
      }
    } catch (_e) {}
  }

  try {
    fetch(hubOrigin + '/api/config?app=' + encodeURIComponent(appId))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (!cfg || !cfg.ok) return;
        var swKey = 'hub_sw_epoch_' + appId;
        try {
          var prev = Number(localStorage.getItem(swKey) || 0);
          if (cfg.cacheEpoch && prev && cfg.cacheEpoch > prev && 'caches' in window) {
            caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
              .then(function () { localStorage.setItem(swKey, String(cfg.cacheEpoch)); location.reload(); });
            return;
          }
          if (cfg.cacheEpoch) localStorage.setItem(swKey, String(cfg.cacheEpoch));
        } catch (_e) {}

        if (cfg.paused) {
          var ov = document.createElement('div');
          ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#FAF8F5;color:#111827;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:-apple-system,sans-serif;';
          ov.innerHTML = '<div style="font-size:26px;font-weight:800;margin-bottom:10px;">Quick Update in Progress</div><div style="font-size:18px;color:#374151;max-width:360px;">We are tuning things up right now and will be right back!</div>';
          document.body.appendChild(ov);
          return;
        }

        if (appId === 'backroom' && cfg.specialOn && cfg.bannerText) {
          var bar = document.createElement('div');
          bar.style.cssText = 'position:fixed;top:env(safe-area-inset-top,8px);left:50%;transform:translateX(-50%);z-index:2147483640;background:#FEF3C7;color:#78350F;border:1.5px solid #F59E0B;border-radius:999px;padding:7px 16px;font-family:-apple-system,sans-serif;font-size:15px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,0.12);display:flex;align-items:center;gap:10px;max-width:92vw;';
          var span = document.createElement('span');
          span.textContent = cfg.bannerText;
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.textContent = '✕';
          closeBtn.style.cssText = 'background:transparent;border:none;color:#78350F;font-weight:800;font-size:15px;cursor:pointer;padding:0 2px;';
          closeBtn.onclick = function () { bar.remove(); };
          bar.appendChild(span);
          bar.appendChild(closeBtn);
          document.body.appendChild(bar);
        }

        window.__HUB_LIVE_CONFIG__ = cfg;
      })
      .catch(function () {});
  } catch (_e) {}

  sendPulse({ type: 'visit' });

  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-track], [data-prop], [data-room], button, a, [role="button"], [id]') : null;
    if (!t) return;
    var propId = t.getAttribute('data-track') || t.getAttribute('data-prop') || t.getAttribute('data-room') || t.id || (t.textContent || '').trim().slice(0, 32);
    if (!propId) return;
    sendPulse({ type: 'touch', prop: propId });
  }, { passive: true });

  window.addEventListener('error', function (e) {
    sendPulse({
      type: 'crash',
      button: (document.activeElement && (document.activeElement.id || document.activeElement.textContent || '').trim().slice(0, 32)) || 'Page Script',
      reason: String(e && e.message || 'Unexpected error').slice(0, 120)
    });
  });
})();
