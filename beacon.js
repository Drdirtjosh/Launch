/* === 3-App Launch Hub Direct On-Item Live Room & Attribution Beacon v4.1 === */
(function () {
  var scriptEl = document.currentScript || document.querySelector('script[data-app]');
  var appId = ((scriptEl && scriptEl.getAttribute('data-app')) || 'kidsdesk').toLowerCase();
  var hubOrigin = 'https://launch.cryptobotman.workers.dev';
  try {
    if (scriptEl && scriptEl.src && scriptEl.src.indexOf('http') === 0) hubOrigin = new URL(scriptEl.src).origin;
  } catch (_e) {}

  var refKey = 'hub_active_ref_' + appId;
  var CREATOR_STORE_KEY = 'hub_creator_key_v1';
  var activeRef = '';
  var urlParams = new URLSearchParams(location.search || '');
  var incomingCreatorKey = (urlParams.get('hub_creator') || '').trim();
  var incomingViewMode = (urlParams.get('hub_view') || '').trim();
  var inLaunchFrame = false;
  try {
    inLaunchFrame = Boolean(window.parent && window.parent !== window && (incomingCreatorKey || incomingViewMode || window.__HUB_FORCED_FRAME__));
  } catch (_e) {}

  var savedCreatorKey = '';
  try {
    if (incomingCreatorKey && incomingCreatorKey !== '0') {
      if (incomingCreatorKey !== '1') localStorage.setItem(CREATOR_STORE_KEY, incomingCreatorKey);
      savedCreatorKey = incomingCreatorKey;
    } else {
      savedCreatorKey = localStorage.getItem(CREATOR_STORE_KEY) || '';
    }
  } catch (_e) {}

  var hubState = {
    app: appId,
    inLaunchFrame: inLaunchFrame,
    isCreatorVerified: Boolean(inLaunchFrame),
    viewMode: incomingViewMode === 'public' ? 'public' : 'creator',
    hiddenProps: [],
    purchasesPaused: false,
    comicsGateReady: false,
    allComicsPaused: appId === 'kidsdesk' ? true : false,
    pausedArtStyles: [],
    specialOn: false,
    bannerText: ''
  };

  try {
    var urlRef = urlParams.get('ref') || '';
    if (urlRef) {
      activeRef = urlRef.slice(0, 48);
      sessionStorage.setItem(refKey, activeRef);
    } else {
      activeRef = sessionStorage.getItem(refKey) || '';
    }
  } catch (_e) {}

  function isCreatorBypassActive() {
    return Boolean(hubState.isCreatorVerified && hubState.viewMode !== 'public');
  }

  function dispatchVisibilityToApp() {
    var list = Array.isArray(hubState.hiddenProps) ? hubState.hiddenProps : [];
    var bypass = isCreatorBypassActive();
    var hiddenSet = new Set(list);
    var pausedStyles = Array.isArray(hubState.pausedArtStyles) ? hubState.pausedArtStyles.slice() : [];
    window.__HUB_VISIBILITY__ = {
      app: appId,
      inLaunchFrame: hubState.inLaunchFrame,
      hiddenProps: list.slice(),
      hiddenSet: hiddenSet,
      purchasesPaused: Boolean(hubState.purchasesPaused),
      comicsGateReady: Boolean(hubState.comicsGateReady),
      allComicsPaused: Boolean(hubState.allComicsPaused),
      pausedArtStyles: pausedStyles,
      specialOn: Boolean(hubState.specialOn),
      bannerText: String(hubState.bannerText || ''),
      isCreatorVerified: hubState.isCreatorVerified,
      viewMode: hubState.viewMode,
      creatorBypass: bypass
    };

    try { if (typeof window.__brHubApplyVisibility === 'function') window.__brHubApplyVisibility(list, bypass); } catch (_e) {}
    try { if (typeof window.__kdHubApplyVisibility === 'function') window.__kdHubApplyVisibility(list, bypass, window.__HUB_VISIBILITY__); } catch (_e) {}
    try { if (typeof window.__prHubApplyVisibility === 'function') window.__prHubApplyVisibility(list, bypass); } catch (_e) {}

    try {
      window.dispatchEvent(new CustomEvent('hub:visibility_changed', {
        detail: {
          hiddenProps: list.slice(),
          purchasesPaused: Boolean(hubState.purchasesPaused),
          comicsGateReady: Boolean(hubState.comicsGateReady),
          allComicsPaused: Boolean(hubState.allComicsPaused),
          pausedArtStyles: pausedStyles,
          specialOn: Boolean(hubState.specialOn),
          bannerText: String(hubState.bannerText || ''),
          creatorBypass: bypass,
          viewMode: hubState.viewMode
        }
      }));
    } catch (_e) {}
  }

  window.__hubRequestToggleHidden = function (propId, shouldHide, humanLabel) {
    if (!propId) return;
    var pid = String(propId).trim();
    var list = Array.isArray(hubState.hiddenProps) ? hubState.hiddenProps.slice() : [];
    if (shouldHide) {
      if (list.indexOf(pid) === -1) list.push(pid);
    } else {
      list = list.filter(function (x) { return x !== pid; });
    }
    hubState.hiddenProps = list;
    dispatchVisibilityToApp();

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: 'HUB_SET_PROP_HIDDEN',
          app: appId,
          propId: pid,
          hidden: Boolean(shouldHide),
          hiddenProps: list.slice(),
          label: String(humanLabel || pid)
        }, '*');
      }
    } catch (_e) {}
  };

  window.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'HUB_VISIBILITY_SYNC') {
      hubState.inLaunchFrame = true;
      hubState.isCreatorVerified = true;
      if (Array.isArray(d.hiddenProps)) {
        hubState.hiddenProps = d.hiddenProps.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      }
      if (typeof d.purchasesPaused === 'boolean') hubState.purchasesPaused = d.purchasesPaused;
      hubState.comicsGateReady = true;
      if (typeof d.allComicsPaused === 'boolean') hubState.allComicsPaused = d.allComicsPaused;
      if (Array.isArray(d.pausedArtStyles)) {
        hubState.pausedArtStyles = d.pausedArtStyles.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      }
      if (typeof d.specialOn === 'boolean') hubState.specialOn = d.specialOn;
      if (typeof d.bannerText === 'string') hubState.bannerText = d.bannerText;
      if (d.viewMode === 'public' || d.viewMode === 'creator') {
        hubState.viewMode = d.viewMode;
      }
      dispatchVisibilityToApp();
    }
  });

  function announceReadyToParent() {
    if (!inLaunchFrame) return;
    var hasNativeOnItem = Boolean(window.__brHubOnItemReady || window.__kdHubOnItemReady || window.__prHubOnItemReady);
    try {
      window.parent.postMessage({
        type: 'HUB_CHILD_READY',
        app: appId,
        onItemReady: hasNativeOnItem
      }, '*');
    } catch (_e) {}
  }

  function sendPulse(payload) {
    if (inLaunchFrame || hubState.isCreatorVerified) return;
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
    var cfgUrl = hubOrigin + '/api/config?app=' + encodeURIComponent(appId) +
      (savedCreatorKey ? ('&creator=' + encodeURIComponent(savedCreatorKey)) : '');
    fetch(cfgUrl, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (!cfg || !cfg.ok) return;
        if (cfg.isCreator || inLaunchFrame) hubState.isCreatorVerified = true;
        if (Array.isArray(cfg.hiddenProps)) hubState.hiddenProps = cfg.hiddenProps;
        hubState.comicsGateReady = Boolean(cfg.comicsGateReady);
        hubState.purchasesPaused = Boolean(cfg.purchasesPaused);
        hubState.allComicsPaused = cfg.comicsGateReady ? Boolean(cfg.allComicsPaused) : (appId === 'kidsdesk');
        hubState.pausedArtStyles = Array.isArray(cfg.pausedArtStyles) ? cfg.pausedArtStyles : [];
        hubState.specialOn = Boolean(cfg.specialOn);
        hubState.bannerText = String(cfg.bannerText || '');
        dispatchVisibilityToApp();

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

        if (cfg.paused && !isCreatorBypassActive()) {
          var ov = document.createElement('div');
          ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#FAF8F5;color:#111827;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:-apple-system,sans-serif;';
          ov.innerHTML = '<div style="font-size:26px;font-weight:800;margin-bottom:10px;">Quick Update in Progress</div><div style="font-size:18px;color:#374151;max-width:360px;">We are tuning things up right now and will be right back!</div>';
          document.body.appendChild(ov);
          return;
        }

        if (appId === 'backroom' && cfg.specialOn && cfg.bannerText && !inLaunchFrame) {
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
      })
      .catch(function () {});
  } catch (_e) {}

  dispatchVisibilityToApp();
  setTimeout(function () {
    dispatchVisibilityToApp();
    announceReadyToParent();
  }, 60);

  sendPulse({ type: 'visit' });

  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-openapp], [data-jump], [data-track], [data-prop], [data-room], button, a, [role="button"], [id]') : null;
    if (!t) return;
    var propId = t.getAttribute('data-openapp') || t.getAttribute('data-jump') || t.getAttribute('data-track') || t.getAttribute('data-prop') || t.getAttribute('data-room') || t.id || (t.textContent || '').trim().slice(0, 32);
    if (!propId) return;
    sendPulse({ type: 'touch', prop: propId });
  }, { passive: true });

  window.addEventListener('error', function (e) {
    sendPulse({
      type: 'crash',
      button: (document.activeElement && (document.activeElement.id || document.activeElement.textContent || '').trim().slice(0, 32)) || 'Page Script',
      reason: String((e && e.message) || 'Unexpected error').slice(0, 120)
    });
  });
})();
