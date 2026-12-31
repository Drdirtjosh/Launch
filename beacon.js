/* === 4-Room Launch Hub Direct On-Item Live Room, Dwell Time & Member Beacon v5.5 === */
(function () {
  var scriptEl = document.currentScript || document.querySelector('script[data-app]');
  var appId = ((scriptEl && scriptEl.getAttribute('data-app')) || 'kidsdesk').toLowerCase();
  var hubOrigin = 'https://launch.cryptobotman.workers.dev';
  try {
    if (scriptEl && scriptEl.src && scriptEl.src.indexOf('http') === 0) hubOrigin = new URL(scriptEl.src).origin;
  } catch (_e) {}

  var refKey = 'hub_active_ref_' + appId;
  var VID_KEY = 'hub_vid_v1';
  var SID_KEY = 'hub_sid_' + appId;
  var CREATOR_STORE_KEY = 'hub_creator_key_v1';
  var activeRef = '';
  var urlParams = new URLSearchParams(location.search || '');
  var incomingCreatorKey = (urlParams.get('hub_creator') || '').trim();
  var incomingViewMode = (urlParams.get('hub_view') || '').trim();
  var isVideoStudioStage = urlParams.get('videostudio') === '1';
  var inLaunchFrame = false;
  try {
    inLaunchFrame = Boolean(window.parent && window.parent !== window && (incomingCreatorKey || incomingViewMode || isVideoStudioStage || window.__HUB_FORCED_FRAME__));
  } catch (_e) {}

  function makeRandId(prefix) {
    var s = prefix + '_';
    try {
      var a = new Uint8Array(6);
      crypto.getRandomValues(a);
      for (var i = 0; i < a.length; i++) s += a[i].toString(16).padStart(2, '0');
      return s;
    } catch (_e) {
      return s + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    }
  }

  var visitorId = '';
  var sessionId = '';
  try {
    visitorId = localStorage.getItem(VID_KEY) || '';
    if (!visitorId) {
      visitorId = makeRandId('v');
      localStorage.setItem(VID_KEY, visitorId);
    }
    sessionId = sessionStorage.getItem(SID_KEY) || '';
    if (!sessionId) {
      sessionId = makeRandId('s');
      sessionStorage.setItem(SID_KEY, sessionId);
    }
  } catch (_e) {
    visitorId = visitorId || makeRandId('v');
    sessionId = sessionId || makeRandId('s');
  }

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

  /* --- Safe Same-Origin Member Snapshot (Zero Passwords / Zero Tokens) --- */
  function safeJsonParse(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (_e) { return null; }
  }

  function readSignedInMember() {
    try {
      var kdAuth = safeJsonParse(localStorage.getItem('withYou_kidsDesk_auth_v1'));
      var prAuth = safeJsonParse(localStorage.getItem('kidsdesk_auth_user_v1'));
      var wyPub = safeJsonParse(localStorage.getItem('withyou_public_v14'));
      var prTeddy = safeJsonParse(localStorage.getItem('playrug_parent_teddy_voice_v1'));
      var kdOrb = safeJsonParse(localStorage.getItem('kd_identity_profile_orb_v1'));
      var prKidName = '';
      try { prKidName = String(localStorage.getItem('playrug_kid_name_v1') || '').trim(); } catch (_e) {}

      var u = (kdAuth && kdAuth.user && kdAuth.user.email) ? kdAuth.user
        : ((prAuth && prAuth.email) ? prAuth
        : ((wyPub && wyPub.user && wyPub.user.email) ? wyPub.user : null));
      if (!u || !u.email) return null;

      var email = String(u.email || '').trim().toLowerCase();
      if (!email || email.indexOf('@') === -1) return null;

      var prof = (kdAuth && kdAuth.profile) || (wyPub && wyPub.profile) || {};
      var credits = 0;
      if (prof.voiceCredits != null) credits = Math.max(credits, Number(prof.voiceCredits) || 0);
      if (prof.minutesBalance != null) credits = Math.max(credits, Number(prof.minutesBalance) || 0);
      if (prTeddy && prTeddy.voiceCredits != null) credits = Math.max(credits, Number(prTeddy.voiceCredits) || 0);

      var bookPasses = Math.max(0, Number(prof.kidsBookPasses || 0));
      var twinPasses = Math.max(0, Number(prof.kidsTwinColoringPasses || 0));
      var booksCount = Array.isArray(prof.purchasedBooks) ? prof.purchasedBooks.length : 0;
      var packsCount = Array.isArray(prof.unlockedPacks) ? prof.unlockedPacks.length : 0;
      var plushCount = 0;
      if (Array.isArray(prof.customPlushToys)) plushCount = Math.max(plushCount, prof.customPlushToys.length);
      if (prTeddy && Array.isArray(prTeddy.customPlushToys)) plushCount = Math.max(plushCount, prTeddy.customPlushToys.length);
      var voicesCount = 0;
      if (Array.isArray(prof.customVoices)) voicesCount = Math.max(voicesCount, prof.customVoices.length);
      if (prTeddy && Array.isArray(prTeddy.clonedVoices)) voicesCount = Math.max(voicesCount, prTeddy.clonedVoices.length);

      var kidName = '';
      if (kdOrb && kdOrb.kidName) kidName = String(kdOrb.kidName).trim();
      else if (prKidName) kidName = prKidName;

      return {
        email: email.slice(0, 120),
        name: String(u.name || 'Parent').trim().slice(0, 64),
        kidName: kidName.slice(0, 40),
        isVip: Boolean(u.isVip || u.isAdmin),
        isAdmin: Boolean(u.isAdmin),
        voiceCredits: Math.floor(credits),
        bookPasses: bookPasses,
        twinPasses: twinPasses,
        booksCount: booksCount,
        packsCount: packsCount,
        plushCount: plushCount,
        voicesCount: voicesCount
      };
    } catch (_e) {
      return null;
    }
  }

  var IGNORED_GENERIC_IDS = {
    deskCanvas: 1, stageCanvas: 1, stageCv: 1, roomCanvas: 1, threeCanvas: 1, glCanvas: 1,
    app: 1, root: 1, mainStage: 1, body: 1, html: 1, liveRoomViewport: 1
  };

  function cleanPropKey(raw) {
    var s = String(raw || '').trim();
    if (!s || IGNORED_GENERIC_IDS[s]) return '';
    if (s === 'openBookMaker') return 'open_book';
    if (s.indexOf('prSecret') === 0) return 'secret_xylophone';
    if (s.indexOf('prHomePlush') === 0 || s.indexOf('prTeddy') === 0 || s.indexOf('prPlush') === 0 || s === 'prMakeHomePlushBtn') return 'teddy_maker';
    if (s.indexOf('kdHomePlush') === 0 || s.indexOf('kdMakeCustomPlush') === 0 || s.indexOf('kdParentTeddy') === 0) return 'teddy_maker';
    if (s.indexOf('frModal') === 0 || s.indexOf('frBook') === 0) return 'first_readers';
    return s.slice(0, 48);
  }

  function detectLiveActiveProp() {
    try {
      if (appId === 'playrug') {
        var secEl = document.getElementById('prSecretTopStrip');
        if (secEl && !secEl.classList.contains('hidden') && secEl.offsetParent !== null) return 'secret_xylophone';
        var tedEl = document.getElementById('prTeddyMakerCard');
        if (tedEl && tedEl.offsetParent !== null) return 'teddy_maker';
        var pr = window.__playRugApp;
        if (pr && pr.state) {
          if (pr.state.mode === 'reading_room') return 'first_readers';
          if (pr.state.mode === 'tumbling') return 'rocket';
          if (pr.state.mode === 'game' && pr.state.activeGameId && pr.ALL_GAMES_BY_ID) {
            var gm = pr.ALL_GAMES_BY_ID[pr.state.activeGameId];
            if (gm) return cleanPropKey(gm.groupId || gm.propId || pr.state.activeGameId);
          }
        }
      } else if (appId === 'kidsdesk') {
        var nt = document.getElementById('nameTagModal');
        if (nt && !nt.classList.contains('hidden')) return 'name_tag';
        if (!document.body.classList.contains('kd-studio-modal-open')) {
          return currentActiveProp === 'open_book' && window.kidsDesk && window.kidsDesk.state && window.kidsDesk.state.camera && window.kidsDesk.state.camera.zoomed ? 'open_book' : '';
        }
      }
    } catch (_e) {}
    return currentActiveProp;
  }

  function sendPulse(payload) {
    if (inLaunchFrame || isVideoStudioStage) return;
    var memberSnap = readSignedInMember();
    if (hubState.isCreatorVerified && !memberSnap) return;
    try {
      var url = hubOrigin + '/api/pulse';
      var base = {
        app: appId,
        vid: visitorId,
        sid: sessionId,
        ref: activeRef,
        href: location.pathname + location.search
      };
      if (memberSnap) base.member = memberSnap;
      if (hubState.isCreatorVerified) base.creatorDevice = true;
      var body = JSON.stringify(Object.assign(base, payload));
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

  /* --- Deep-Link Initial Prop Attribution (?open=teddy / ?open=bookmaker / ?open=secret-music) --- */
  var currentActiveProp = '';
  var openParam = (urlParams.get('open') || '').toLowerCase();
  if (openParam === 'teddy') currentActiveProp = 'teddy_maker';
  else if (openParam === 'secret-music') currentActiveProp = 'secret_xylophone';
  else if (openParam === 'bookmaker') currentActiveProp = 'open_book';

  var lastTouchKey = '';
  var lastTouchTs = 0;
  var lastInteractionAt = Date.now();
  var pendingRoomSec = 0;
  var pendingPropSec = {};

  function recordPropTouch(rawProp) {
    lastInteractionAt = Date.now();
    var pid = cleanPropKey(rawProp);
    if (!pid || pid === 'glassRest') return;
    currentActiveProp = pid;
    var now = Date.now();
    if (pid === lastTouchKey && (now - lastTouchTs) < 1200) return;
    lastTouchKey = pid;
    lastTouchTs = now;
    sendPulse({ type: 'touch', prop: pid });
  }

  sendPulse({ type: 'visit', prop: currentActiveProp || undefined });
  if (currentActiveProp) {
    setTimeout(function () { recordPropTouch(currentActiveProp); }, 400);
  }

  /* --- Hook Native App Studio / Toy Launchers for 100% Canvas + Voice Accuracy --- */
  function installNativeHooks() {
    try {
      if (window.kidsDesk && typeof window.kidsDesk.launchStudio === 'function' && !window.kidsDesk.__hubHookedV55) {
        window.kidsDesk.__hubHookedV55 = true;
        var origKdLaunch = window.kidsDesk.launchStudio;
        window.kidsDesk.launchStudio = function (studioKey) {
          recordPropTouch(studioKey);
          return origKdLaunch.apply(this, arguments);
        };
      }
      if (typeof window.openBackroomApp === 'function' && !window.openBackroomApp.__hubHookedV55) {
        var origBrOpen = window.openBackroomApp;
        var wrappedBr = function (studioKey) {
          recordPropTouch(studioKey);
          return origBrOpen.apply(this, arguments);
        };
        wrappedBr.__hubHookedV55 = true;
        window.openBackroomApp = wrappedBr;
      }
    } catch (_e) {}
  }
  setTimeout(installNativeHooks, 350);
  setTimeout(installNativeHooks, 1800);

  window.addEventListener('hub:playrug_touch', function (ev) {
    var d = ev && ev.detail;
    if (d && (d.propId || d.gameId)) {
      recordPropTouch(d.propId || d.gameId);
    }
  });

  document.addEventListener('pointerdown', function (e) {
    lastInteractionAt = Date.now();
    if (appId === 'kidsdesk' && e.target && e.target.id === 'deskCanvas' && window.kidsDesk && typeof window.kidsDesk.inspectDeskPointAtClient === 'function') {
      try {
        var hit = window.kidsDesk.inspectDeskPointAtClient(e.clientX, e.clientY);
        if (hit && hit !== 'glassRest') {
          recordPropTouch(hit);
          return;
        }
      } catch (_e) {}
    }
    var t = e.target && e.target.closest ? e.target.closest('[data-openapp], [data-jump], [data-track], [data-prop], [data-room], button, a, [role="button"], [id]') : null;
    if (!t) return;
    var rawAttr = t.getAttribute('data-openapp') || t.getAttribute('data-jump') || t.getAttribute('data-track') || t.getAttribute('data-prop') || t.getAttribute('data-room') || t.id || '';
    if (rawAttr && IGNORED_GENERIC_IDS[rawAttr]) return;
    var propId = cleanPropKey(rawAttr);
    if (!propId) return;
    recordPropTouch(propId);
  }, { passive: true });

  ['keydown', 'scroll', 'touchmove'].forEach(function (evt) {
    window.addEventListener(evt, function () { lastInteractionAt = Date.now(); }, { passive: true });
  });

  /* --- Foreground Active Duration & Per-Toy Dwell Timer (3-Min Idle Guard) --- */
  function flushHeartbeat() {
    var hasPropSec = Object.keys(pendingPropSec).length > 0;
    if (pendingRoomSec <= 0 && !hasPropSec) return;
    var payload = {
      type: 'heartbeat',
      deltaSec: pendingRoomSec,
      propDeltaSec: pendingPropSec
    };
    pendingRoomSec = 0;
    pendingPropSec = {};
    sendPulse(payload);
  }

  var tickCount = 0;
  setInterval(function () {
    installNativeHooks();
    if (document.visibilityState === 'hidden') return;
    if ((Date.now() - lastInteractionAt) > 180000) return;
    pendingRoomSec += 1;
    var liveProp = detectLiveActiveProp();
    if (liveProp) {
      pendingPropSec[liveProp] = (pendingPropSec[liveProp] || 0) + 1;
    }
    tickCount += 1;
    if (tickCount % 20 === 0) {
      flushHeartbeat();
    }
  }, 1000);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushHeartbeat();
    } else {
      lastInteractionAt = Date.now();
    }
  });
  window.addEventListener('pagehide', flushHeartbeat);

  window.addEventListener('error', function (e) {
    sendPulse({
      type: 'crash',
      button: (document.activeElement && (document.activeElement.id || document.activeElement.textContent || '').trim().slice(0, 32)) || 'Page Script',
      reason: String((e && e.message) || 'Unexpected error').slice(0, 120)
    });
  });
})();
