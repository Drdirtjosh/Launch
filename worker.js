// === 3-APP LAUNCH & ALGORITHMIC AUTOPILOT HUB | CLOUDFLARE WORKER (worker.js) ===
// Runs 24/7 at $0/mo on Cloudflare Workers + Cron Triggers + HUB_KV.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Creator-Pin"
};

const BANDIT_CATALOG = [
  {
    armId: "kidsdesk:fb-group-story",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "fb-group-story",
    label: "Honest Anti-Tablet Post",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Honestly, I have reservations about tablets myself. I moved my family out to rural Hawai'i to get away from the noise and the chaos, not add to it.\n\nMost kids' apps are built like little slot machines to keep them glued to a glass screen. I wanted the opposite—something calm enough to reach a kid who's already been absorbed by tablets and gaming, teach them something real, and then let them put it down and go outside.\n\nSo besides soil and writing books, I built kidsDesk. It opens free right in your browser with no download, no ads, and no chat rooms. Kids can read illustrated stories aloud, see how fractions actually balance on a scale, make and print their own paper book to color at the table, and when the timer's up, the desk goes to sleep.\n\nTry it free here: {{LINK}}"
  },
  {
    armId: "kidsdesk:fb-family-3apps",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "fb-family-3apps",
    label: "All 3 Spaces — 20 Minutes, Then Go Outside",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "I'll be honest—even I hesitate before handing a screen to a kid. We moved to rural Hawai'i for real dirt, real books, and quiet, and most apps feel like the exact opposite of that.\n\nSo I built three calm, zero-ad browser spaces meant to be used for 20 minutes and put away:\n\n1. playRug (ages 2–5): Quiet watercolors, finger-tracing letters in sand, and 120 simple phonics books for first-time readers (https://playrug.alongwithyou.app/?ref=fb-family-3apps)\n2. kidsDesk (ages 4–12): A wooden desk with 200+ read-aloud stories, 120 early phonics readers, visual math blocks and fraction scales, a built-in shutoff timer, and a book maker you can print on paper ({{LINK}})\n3. backRoom (teens — still being built, feel free to poke around): Posable comic studios plus 30 step-by-step guides for fixing a real bike chain, skate bearings, a flat car tire, or things around the house (https://backroom.alongwithyou.app/?ref=fb-family-3apps)\n\nNo downloads, no logins, no ads."
  },
  {
    armId: "kidsdesk:reel-dinner",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "reel-dinner",
    label: "20-Minute Dinner Prep Caption",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "I don't love tablets either. That's why I built kidsDesk with a shutoff timer and books you can print out on paper—so when you genuinely need 20 quiet minutes to get dinner on the table, they're reading real stories or balancing fraction scales instead of zoning out on junk videos.\n\nOpens free in Safari or Chrome, zero ads: {{LINK}}"
  },
  {
    armId: "kidsdesk:teacher-share",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "teacher-share",
    label: "Teachers, Tutors & Homeschool Parents",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "After 20+ years teaching and coaching kids, I still prefer real paper and real dirt over screens. To me, a screen only earns its place when it makes a hard idea click faster so a kid can get back to real life.\n\nOn kidsDesk, kids watch 1/4 + 1/4 tip an actual balance scale, roll letter blends down a wooden ramp as one continuous sound, and read illustrated books with a clean 2-line reader. Works free in any browser with zero student logins or ads: {{LINK}}"
  },
  {
    armId: "playrug:fb-preschool",
    appId: "playrug",
    appName: "playRug",
    ref: "fb-preschool",
    label: "Honest Anti-Tablet Preschool Post",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "I'll be the first to admit I don't think toddlers belong on tablets. We live out in rural Hawai'i, and I'd pick mud, wooden blocks, and a paper picture book over a screen every single day.\n\nStill, every parent hits those 15 minutes where you have to cook dinner or help an older kid. I built playRug—quiet watercolors, sand-tray letter tracing, and 120 gentle first-reader phonics books.\n\nZero ads, no login, opens free in your browser: {{LINK}}"
  },
  {
    armId: "playrug:fb-first-readers",
    appId: "playrug",
    appName: "playRug",
    ref: "fb-first-readers",
    label: "120 Free First-Reader Phonics Books",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "I'm pretty old-school about screens, so when I wrote and illustrated 120 First Reader and Step-2 phonics books for playRug, I stripped out all the hyper cartoon noise—just step-by-step decodable words, warm watercolor pages, pure letter sounds, and sand-tray tracing.\n\n100% free in your browser with zero sign-up: {{LINK}}"
  },
  {
    armId: "playrug:reel-moon",
    appId: "playrug",
    appName: "playRug",
    ref: "reel-moon",
    label: "Quiet Bedtime & Moon Telescope",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Most toddler apps wind kids up right when they need to slow down. On playRug, there are no flashing points or buzzers—just quiet watercolors, a brass window telescope looking out at the moon, and a silk Goodnight Curtain when it's time to put the screen away.\n\nOpens free in Safari or Chrome, zero ads: {{LINK}}"
  },
  {
    armId: "backroom:fb-teen-preview",
    appId: "backroom",
    appName: "backRoom",
    ref: "fb-teen-preview",
    label: "Pulling Teens Back Into Real Life",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "I moved to rural Hawai'i to get away from endless noise, and watching what scrolling feeds and grind-heavy games do to teenagers made me want to build the exact opposite.\n\nbackRoom hands teens tools that send them back out into the real world: 30 step-by-step guides for fixing their own bike chain, skateboard bearings, flat car tire, or tripped breaker, plus posable comic studios.\n\nStill being built—try what's live free (zero ads, no login): {{LINK}}"
  },
  {
    armId: "backroom:reel-diy",
    appId: "backroom",
    appName: "backRoom",
    ref: "reel-diy",
    label: "30 Real-Life Car, Bike & Home Fixes",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "A phone should help a teenager fix a dropped bike chain, check their own car oil, or jump-start a dead battery—not trap them scrolling for three hours.\n\nbackRoom is still being built, and all 30 illustrated skate, bike, car, and home fix-it walkthroughs are open free in your browser: {{LINK}}"
  },
  {
    armId: "backroom:reel-comics",
    appId: "backroom",
    appName: "backRoom",
    ref: "reel-comics",
    label: "Make Comics Instead of Scrolling",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "Twenty minutes building your own manga or 1930s ink comic beats two hours of passive scrolling every time. No account, no ads, no download—early preview open free in your browser: {{LINK}}"
  }
];

const MEM_STORE = {
  state: null,
  mutedHashes: new Set()
};

function defaultHubState() {
  return {
    trackingMode: "prelaunch",
    mutedFamilyIps: 1,
    autopilot: {
      enabled: false,
      cadence: "mwf",
      profileUser: "",
      apiKey: "",
      webhookUrl: "",
      autoReplyKeyword: "BOOK",
      autoReplyEnabled: false,
      fb: true,
      ig: true,
      yt: true,
      tt: false,
      skippedArms: {},
      lastAutoPostAt: 0,
      totalAutoPosts: 0
    },
    refStats: {},
    mediaVault: [],
    autopilotLog: [],
    inboxAll: [],
    emailConfig: {
      enabled: true,
      toEmail: "joshthebestdad@gmail.com",
      resendApiKey: "",
      fromEmail: "Uncle Josh Inbox <onboarding@resend.dev>",
      webhookUrl: ""
    },
    apps: {
      kidsdesk: { url: "https://kidsdesk.alongwithyou.app", paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] },
      playrug: { url: "https://playrug.alongwithyou.app", paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] },
      backroom: { url: "https://backroom.alongwithyou.app", paused: false, crossLinks: true, specialOn: true, bannerText: "Still being built — feel free to try it!", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] }
    },
    gifts: {}
  };
}

async function loadHubState(env) {
  let st = null;
  if (env && env.HUB_KV) {
    st = await env.HUB_KV.get("hub_state_v1", "json");
  }
  if (!st) {
    try {
      const cacheHit = await caches.default.match("https://launch-hub.internal/hub_state_v1");
      if (cacheHit) st = await cacheHit.json();
    } catch (_e) {}
  }
  if (!st && MEM_STORE.state) {
    st = MEM_STORE.state;
  }
  const base = defaultHubState();
  if (!st || typeof st !== "object") {
    MEM_STORE.state = base;
    return base;
  }
  st.autopilot = Object.assign(base.autopilot, st.autopilot || {});
  st.refStats = st.refStats || {};
  st.mediaVault = Array.isArray(st.mediaVault) ? st.mediaVault : [];
  st.autopilotLog = Array.isArray(st.autopilotLog) ? st.autopilotLog : [];
  st.inboxAll = Array.isArray(st.inboxAll) ? st.inboxAll : [];
  st.emailConfig = Object.assign(base.emailConfig, st.emailConfig || {});
  if (!st.emailConfig.toEmail) st.emailConfig.toEmail = "joshthebestdad@gmail.com";
  st.apps = st.apps || base.apps;
  ["kidsdesk", "playrug", "backroom"].forEach(id => {
    st.apps[id] = Object.assign(base.apps[id], st.apps[id] || {});
  });
  MEM_STORE.state = st;
  return st;
}

async function saveHubState(env, st) {
  MEM_STORE.state = st;
  if (env && env.HUB_KV) {
    await env.HUB_KV.put("hub_state_v1", JSON.stringify(st));
  }
  try {
    await caches.default.put(
      "https://launch-hub.internal/hub_state_v1",
      new Response(JSON.stringify(st), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=31536000" } })
    );
  } catch (_e) {}
}

async function hashCallerIp(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "local";
  const salt = (env && env.IP_HASH_SALT) || "josh-3app-family-mute-v1";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + salt));
  return Array.from(new Uint8Array(buf)).slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function isMutedIp(env, st, ipHash) {
  if (MEM_STORE.mutedHashes.has(ipHash)) return true;
  if (st.mutedList && st.mutedList.includes(ipHash)) {
    MEM_STORE.mutedHashes.add(ipHash);
    return true;
  }
  if (env && env.HUB_KV) {
    const hit = await env.HUB_KV.get("mute_" + ipHash);
    if (hit) {
      MEM_STORE.mutedHashes.add(ipHash);
      return true;
    }
  }
  return false;
}

async function muteIpForever(env, st, ipHash) {
  const already = await isMutedIp(env, st, ipHash);
  MEM_STORE.mutedHashes.add(ipHash);
  st.mutedList = st.mutedList || [];
  if (!st.mutedList.includes(ipHash)) st.mutedList.push(ipHash);
  if (env && env.HUB_KV && !already) {
    await env.HUB_KV.put("mute_" + ipHash, "1");
  }
  st.mutedFamilyIps = Math.max(st.mutedList.length, MEM_STORE.mutedHashes.size, 1);
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, CORS_HEADERS)
  });
}


async function sendHubEmailAlert(env, st, item) {
  const cfg = (st && st.emailConfig) || {};
  if (cfg.enabled === false) {
    return { emailed: false, transport: "disabled" };
  }
  const toEmail = String(cfg.toEmail || (env && env.CREATOR_EMAIL) || "joshthebestdad@gmail.com").trim();
  if (!toEmail) {
    return { emailed: false, transport: "no_email" };
  }

  const appNames = { kidsdesk: "kidsDesk", playrug: "playRug", backroom: "backRoom" };
  const appLabel = appNames[item.app] || item.app || "AlongWithYou";
  const kindMap = {
    question: "Question for Uncle Josh",
    mistake: "Mistake Spotted",
    suggestion: "Build-Together Suggestion",
    custom_ticket: "Custom Build Request",
    book_review: "Reading Rack Hold",
    test: "Test Email Confirmation"
  };
  const kindLabel = kindMap[item.kind] || "New Note";
  const subject = `[${appLabel} · ${kindLabel}] From ${item.nickname || "Friend"} (${item.id || "NOTE"})`;
  const plainBody = [
    `${appLabel} — ${kindLabel}`,
    `Ticket: ${item.id || "N/A"}`,
    `From: ${item.nickname || "Friend"}`,
    `Room / Context: ${item.roomContext || appLabel}`,
    `Time: ${new Date(item.createdAt || Date.now()).toLocaleString("en-US", { timeZone: "Pacific/Honolulu" })} HST`,
    "",
    String(item.message || ""),
    "",
    "Open Launch Hub to send a 1-tap private reply straight back to their device:",
    "https://launch.cryptobotman.workers.dev"
  ].join("\n");

  // 1. Cloudflare Native Email Routing Worker Binding (100% Free on alongwithyou.app)
  if (env && env.SEND_EMAIL && typeof env.SEND_EMAIL.send === "function") {
    try {
      const cfEmail = await import("cloudflare:email");
      const fromAddr = String((env && env.FROM_EMAIL) || "unclejosh@alongwithyou.app");
      const msgId = "<" + Date.now() + "." + Math.random().toString(36).slice(2, 10) + "@alongwithyou.app>";
      const rawMime = [
        `From: "Uncle Josh Launch Hub" <${fromAddr}>`,
        `To: <${toEmail}>`,
        `Subject: ${subject.replace(/[\r\n]+/g, " ")}`,
        `Message-ID: ${msgId}`,
        `Date: ${new Date().toUTCString()}`,
        "MIME-Version: 1.0",
        "Content-Type: text/plain; charset=UTF-8",
        "",
        plainBody
      ].join("\r\n");
      await env.SEND_EMAIL.send(new cfEmail.EmailMessage(fromAddr, toEmail, rawMime));
      return { emailed: true, transport: "cloudflare_email", toEmail };
    } catch (_e) {}
  }

  // 2. Free-Tier Resend API (3,000 emails/mo free)
  const resendKey = String(cfg.resendApiKey || (env && env.RESEND_API_KEY) || "").trim();
  if (resendKey && resendKey !== "saved") {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + resendKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: String(cfg.fromEmail || (env && env.RESEND_FROM) || "Uncle Josh Inbox <onboarding@resend.dev>"),
          to: [toEmail],
          subject,
          text: plainBody
        })
      });
      if (r.ok) {
        return { emailed: true, transport: "resend", toEmail };
      }
    } catch (_e) {}
  }

  // 3. Custom Email Webhook (Google Apps Script / Make / Zapier)
  const hookUrl = String(cfg.webhookUrl || (env && env.EMAIL_WEBHOOK_URL) || "").trim();
  if (hookUrl && /^https:\/\//i.test(hookUrl)) {
    try {
      const hr = await fetch(hookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toEmail, subject, text: plainBody, item })
      });
      if (hr.ok) {
        return { emailed: true, transport: "webhook", toEmail };
      }
    } catch (_e) {}
  }

  // 4. Zero-Key $0 FormSubmit AJAX Email Relay (activates on 1st click in Gmail)
  try {
    const fs = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(toEmail), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Origin": "https://launch.cryptobotman.workers.dev",
        "Referer": "https://launch.cryptobotman.workers.dev/"
      },
      body: JSON.stringify({
        _subject: subject,
        _template: "box",
        _captcha: "false",
        app: appLabel,
        from_nickname: item.nickname || "Friend",
        ticket_id: item.id || "",
        room: item.roomContext || appLabel,
        message: item.message || ""
      })
    });
    if (fs.ok) {
      return { emailed: true, transport: "formsubmit_free", toEmail };
    }
  } catch (_e) {}

  return { emailed: false, transport: "stored_in_hub_only", toEmail };
}

function pickBanditWinner(st, forcedArmId) {
  if (forcedArmId) {
    const found = BANDIT_CATALOG.find(a => a.armId === forcedArmId);
    if (found) return found;
  }
  const now = Date.now();
  const statsMap = st.refStats || {};
  const skipped = (st.autopilot && st.autopilot.skippedArms) || {};
  let totalRuns = 0;
  const appLast = { kidsdesk: 0, playrug: 0, backroom: 0 };

  BANDIT_CATALOG.forEach(arm => {
    const rs = statsMap[arm.ref] || {};
    totalRuns += Number(rs.runs) || 0;
    if ((Number(rs.lastPostedAt) || 0) > appLast[arm.appId]) {
      appLast[arm.appId] = Number(rs.lastPostedAt) || 0;
    }
  });

  let pool = BANDIT_CATALOG.filter(a => !skipped[a.armId]);
  if (!pool.length) pool = BANDIT_CATALOG;

  let best = pool[0];
  let bestScore = -1e9;
  pool.forEach((arm, idx) => {
    const rs = statsMap[arm.ref] || {};
    const runs = Number(rs.runs) || 0;
    const visits = Number(rs.visits) || 0;
    const touches = Number(rs.touches) || 0;
    const lastAt = Number(rs.lastPostedAt) || 0;

    const mean = (visits + 2 * touches + 1) / (runs + 2);
    const explore = 1.35 * Math.sqrt(Math.log(totalRuns + 2) / (runs + 1));
    const daysArm = lastAt > 0 ? (now - lastAt) / 86400000 : 999;
    const cooldown = daysArm < 10 ? (10 - daysArm) * 0.45 : 0;
    const daysApp = appLast[arm.appId] > 0 ? (now - appLast[arm.appId]) / 86400000 : 30;
    const appBonus = Math.min(0.6, daysApp * 0.06);
    const hasVid = (st.mediaVault || []).some(m => m.appId === arm.appId);
    const score = mean + explore + appBonus + (hasVid ? 0.18 : 0) - cooldown + (BANDIT_CATALOG.length - idx) * 0.001;
    if (score > bestScore) {
      bestScore = score;
      best = arm;
    }
  });
  return best;
}

function mapPlatformNames(ap) {
  const out = [];
  if (ap.fb) out.push("facebook");
  if (ap.ig) out.push("instagram");
  if (ap.yt) out.push("youtube");
  if (ap.tt) out.push("tiktok");
  return out;
}

async function executeAutopilotPublish(env, st, forcedArmId, originBase) {
  const ap = st.autopilot || {};
  const arm = pickBanditWinner(st, forcedArmId);
  const appCfg = st.apps[arm.appId] || {};
  const baseUrl = (appCfg.url || arm.defaultUrl).replace(/\/+$/, "");
  const trackedLink = baseUrl + "/?ref=" + encodeURIComponent(arm.ref);
  const caption = arm.text.replace(/\{\{LINK\}\}/g, trackedLink);
  const platforms = mapPlatformNames(ap);

  const matchingVideos = (st.mediaVault || []).filter(m => m.appId === arm.appId);
  const chosenVideo = matchingVideos.length
    ? matchingVideos[(Number((st.refStats[arm.ref] || {}).runs) || 0) % matchingVideos.length]
    : null;

  let publishedOk = false;
  let detail = "";

  if (ap.apiKey && ap.profileUser && platforms.length) {
    if (chosenVideo) {
      const videoPublicUrl = chosenVideo.url.startsWith("http")
        ? chosenVideo.url
        : (originBase || "https://launch.cryptobotman.workers.dev").replace(/\/+$/, "") + chosenVideo.url;
      const outFd = new FormData();
      outFd.append("user", ap.profileUser);
      outFd.append("title", caption);
      platforms.forEach(p => outFd.append("platform[]", p));
      outFd.append("video", videoPublicUrl);
      const resp = await fetch("https://api.upload-post.com/api/upload", {
        method: "POST",
        headers: { "Authorization": "Apikey " + ap.apiKey },
        body: outFd
      });
      publishedOk = resp.ok;
      detail = "upload-post-video:" + resp.status;
    } else {
      const textPlats = platforms.filter(p => p === "facebook");
      if (textPlats.length) {
        const resp = await fetch("https://api.upload-post.com/api/upload_text", {
          method: "POST",
          headers: {
            "Authorization": "Apikey " + ap.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user: ap.profileUser,
            title: caption,
            platform: textPlats
          })
        });
        publishedOk = resp.ok;
        detail = "upload-post-text:" + resp.status;
      }
    }
  }

  if (ap.webhookUrl && /^https:\/\//i.test(ap.webhookUrl)) {
    try {
      const wResp = await fetch(ap.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: arm.appId,
          ref: arm.ref,
          label: arm.label,
          caption: caption,
          link: trackedLink,
          videoUrl: chosenVideo ? chosenVideo.url : "",
          platforms: platforms
        })
      });
      if (wResp.ok) publishedOk = true;
      detail = (detail ? detail + "|" : "") + "webhook:" + wResp.status;
    } catch (_e) {}
  }

  if (publishedOk) {
    st.refStats[arm.ref] = st.refStats[arm.ref] || { runs: 0, visits: 0, touches: 0, lastPostedAt: 0 };
    st.refStats[arm.ref].runs = (Number(st.refStats[arm.ref].runs) || 0) + 1;
    st.refStats[arm.ref].lastPostedAt = Date.now();
    st.autopilot.lastAutoPostAt = Date.now();
    st.autopilot.totalAutoPosts = (Number(st.autopilot.totalAutoPosts) || 0) + 1;
    st.autopilotLog = (st.autopilotLog || []).slice(-29);
    st.autopilotLog.push({
      at: Date.now(),
      armId: arm.armId,
      label: arm.appName + " — " + arm.label,
      detail: detail
    });
    await saveHubState(env, st);
  }

  return { ok: publishedOk, armId: arm.armId, label: arm.label, detail: detail || "no_credentials_or_media" };
}

export default {
  async scheduled(_event, env, _ctx) {
    const st = await loadHubState(env);
    const ap = st.autopilot || {};
    if (!ap.enabled) return;

    const now = Date.now();
    if (ap.lastAutoPostAt && (now - ap.lastAutoPostAt) < 20 * 3600 * 1000) return;

    if (ap.cadence !== "daily") {
      const dayUtc = new Date(now).getUTCDay(); // Mon=1, Wed=3, Fri=5
      if (dayUtc !== 1 && dayUtc !== 3 && dayUtc !== 5) return;
    }

    await executeAutopilotPublish(env, st, null, "https://launch.cryptobotman.workers.dev");
  },

  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);

    if (url.pathname === "/api/config" && request.method === "GET") {
      const appId = (url.searchParams.get("app") || "kidsdesk").toLowerCase();
      const st = await loadHubState(env);
      const cfg = st.apps[appId] || st.apps.kidsdesk;
      return jsonResp({
        ok: true,
        app: appId,
        paused: Boolean(cfg.paused),
        crossLinks: cfg.crossLinks !== false,
        specialOn: Boolean(cfg.specialOn),
        bannerText: cfg.bannerText || "",
        cacheEpoch: cfg.cacheEpoch || 1
      });
    }

    if (url.pathname === "/api/gift/verify" && request.method === "GET") {
      const code = (url.searchParams.get("code") || "").trim().toUpperCase();
      const st = await loadHubState(env);
      const hit = st.gifts && st.gifts[code];
      return jsonResp({ ok: Boolean(hit), code, credits: hit ? hit.credits : 0 });
    }

    if (url.pathname === "/api/pulse" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = ["kidsdesk", "playrug", "backroom"].includes(body.app) ? body.app : "kidsdesk";
      const refTag = String(body.ref || "").trim().slice(0, 48);
      const st = await loadHubState(env);
      const app = st.apps[appId];
      const ipHash = await hashCallerIp(request, env);

      if (st.trackingMode === "prelaunch") {
        await muteIpForever(env, st, ipHash);
        app.mutedBlocked = (app.mutedBlocked || 0) + 1;
        await saveHubState(env, st);
        return jsonResp({ ok: true, ignored: true, reason: "prelaunch_family_muted" });
      }

      if (await isMutedIp(env, st, ipHash)) {
        app.mutedBlocked = (app.mutedBlocked || 0) + 1;
        await saveHubState(env, st);
        return jsonResp({ ok: true, ignored: true, reason: "family_ip_muted" });
      }

      if (body.type === "visit") {
        app.visits = (app.visits || 0) + 1;
        if (refTag) {
          st.refStats[refTag] = st.refStats[refTag] || { runs: 0, visits: 0, touches: 0, lastPostedAt: 0 };
          st.refStats[refTag].visits = (Number(st.refStats[refTag].visits) || 0) + 1;
        }
      } else if (body.type === "touch" && body.prop) {
        const key = String(body.prop).slice(0, 48);
        app.touches = app.touches || {};
        app.touches[key] = (app.touches[key] || 0) + 1;
        if (refTag) {
          st.refStats[refTag] = st.refStats[refTag] || { runs: 0, visits: 0, touches: 0, lastPostedAt: 0 };
          st.refStats[refTag].touches = (Number(st.refStats[refTag].touches) || 0) + 1;
        }
      } else if (body.type === "crash") {
        app.crashes = (app.crashes || []).slice(-19);
        app.crashes.push({ button: String(body.button || "Button").slice(0, 40), reason: String(body.reason || "Error").slice(0, 120) });
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true, counted: true });
    }


    if (url.pathname === "/api/inbox/ingest" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = ["kidsdesk", "playrug", "backroom"].includes(body.app) ? body.app : "backroom";
      const msg = String(body.message || "").trim().slice(0, 2000);
      if (!msg) {
        return jsonResp({ ok: false, error: "Empty message" }, 400);
      }
      const st = await loadHubState(env);
      const item = {
        id: String(body.id || ("UJ-" + Math.floor(100000 + Math.random() * 900000))).slice(0, 36),
        app: appId,
        kind: String(body.kind || "question").slice(0, 24),
        nickname: String(body.nickname || "Friend").slice(0, 40),
        roomContext: String(body.roomContext || appId).slice(0, 72),
        message: msg,
        createdAt: Number(body.createdAt) || Date.now(),
        replyCallbackUrl: String(body.replyCallbackUrl || "").slice(0, 220),
        reply: "",
        repliedAt: null,
        unread: true
      };

      st.inboxAll = [item, ...(st.inboxAll || []).filter(x => x && x.id !== item.id)].slice(0, 250);
      if (st.apps && st.apps[appId]) {
        st.apps[appId].inbox = [item, ...(st.apps[appId].inbox || []).filter(x => x && x.id !== item.id)].slice(0, 120);
      }
      const emailRes = await sendHubEmailAlert(env, st, item);
      item.emailedVia = emailRes.transport;
      await saveHubState(env, st);
      return jsonResp({
        ok: true,
        stored: true,
        emailed: emailRes.emailed,
        transport: emailRes.transport,
        id: item.id
      });
    }

    if (url.pathname === "/api/admin/inbox/reply" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const id = String(body.id || "").trim();
      const replyText = String(body.reply || "").trim().slice(0, 2000);
      if (!id || !replyText) {
        return jsonResp({ ok: false, error: "Missing ticket id or reply text" }, 400);
      }
      const st = await loadHubState(env);
      let targetItem = null;
      const now = Date.now();
      st.inboxAll = (st.inboxAll || []).map(it => {
        if (it && it.id === id) {
          targetItem = Object.assign({}, it, { reply: replyText, repliedAt: now, unread: false });
          return targetItem;
        }
        return it;
      });
      ["kidsdesk", "playrug", "backroom"].forEach(appKey => {
        if (st.apps[appKey] && Array.isArray(st.apps[appKey].inbox)) {
          st.apps[appKey].inbox = st.apps[appKey].inbox.map(it => {
            if (it && it.id === id) {
              const updated = Object.assign({}, it, { reply: replyText, repliedAt: now, unread: false });
              if (!targetItem) targetItem = updated;
              return updated;
            }
            return it;
          });
        }
      });
      await saveHubState(env, st);

      let pushedToApp = false;
      const cbUrl = (targetItem && targetItem.replyCallbackUrl) || "https://backroom.alongwithyou.app/api/uncle-josh";
      if (cbUrl && /^https?:\/\//i.test(cbUrl)) {
        try {
          const pin = String((env && env.CREATOR_PIN) || "drdirt");
          const cbResp = await fetch(cbUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Creator-Pin": pin
            },
            body: JSON.stringify({ action: "reply", id, reply: replyText })
          });
          pushedToApp = cbResp.ok;
        } catch (_e) {}
      }
      return jsonResp({ ok: true, pushedToApp });
    }

    if (url.pathname === "/api/admin/inbox/delete" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const id = String(body.id || "").trim();
      const markReadOnly = Boolean(body.markReadOnly);
      const st = await loadHubState(env);
      if (markReadOnly) {
        st.inboxAll = (st.inboxAll || []).map(it => (it && (!id || it.id === id)) ? Object.assign({}, it, { unread: false }) : it);
        ["kidsdesk", "playrug", "backroom"].forEach(appKey => {
          if (st.apps[appKey] && Array.isArray(st.apps[appKey].inbox)) {
            st.apps[appKey].inbox = st.apps[appKey].inbox.map(it => (it && (!id || it.id === id)) ? Object.assign({}, it, { unread: false }) : it);
          }
        });
      } else if (id) {
        st.inboxAll = (st.inboxAll || []).filter(it => it && it.id !== id);
        ["kidsdesk", "playrug", "backroom"].forEach(appKey => {
          if (st.apps[appKey] && Array.isArray(st.apps[appKey].inbox)) {
            st.apps[appKey].inbox = st.apps[appKey].inbox.filter(it => it && it.id !== id);
          }
        });
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/email-config" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      st.emailConfig = st.emailConfig || {};
      if (typeof body.enabled === "boolean") st.emailConfig.enabled = body.enabled;
      if (typeof body.toEmail === "string" && body.toEmail.trim()) {
        st.emailConfig.toEmail = body.toEmail.trim();
      }
      if (typeof body.webhookUrl === "string") {
        st.emailConfig.webhookUrl = body.webhookUrl.trim();
      }
      if (typeof body.fromEmail === "string" && body.fromEmail.trim()) {
        st.emailConfig.fromEmail = body.fromEmail.trim();
      }
      if (typeof body.resendApiKey === "string") {
        const k = body.resendApiKey.trim();
        if (k && k !== "saved") {
          st.emailConfig.resendApiKey = k;
        } else if (body.clearResendKey === true) {
          st.emailConfig.resendApiKey = "";
        }
      }
      await saveHubState(env, st);

      let testResult = null;
      if (body.sendTest === true) {
        testResult = await sendHubEmailAlert(env, st, {
          id: "TEST-" + Math.floor(1000 + Math.random() * 9000),
          app: "backroom",
          kind: "test",
          nickname: "Uncle Josh Test",
          roomContext: "Launch Hub Email Forwarding",
          message: "Your Uncle Josh comments, mistake reports, and questions are connected and forwarding to both your Launch App and your email!",
          createdAt: Date.now()
        });
      }
      return jsonResp({ ok: true, testResult });
    }

    if (url.pathname === "/api/admin/dashboard" && request.method === "GET") {
      const st = await loadHubState(env);
      const ipHash = await hashCallerIp(request, env);
      await muteIpForever(env, st, ipHash);
      await saveHubState(env, st);
      const safeAutopilot = Object.assign({}, st.autopilot, {
        apiKey: st.autopilot && st.autopilot.apiKey ? "saved" : ""
      });
      const safeEmailConfig = Object.assign({}, st.emailConfig || {}, {
        resendApiKey: st.emailConfig && st.emailConfig.resendApiKey ? "saved" : ""
      });
      return jsonResp({
        inboxAll: st.inboxAll || [],
        emailConfig: safeEmailConfig,
        ok: true,
        trackingMode: st.trackingMode,
        mutedFamilyIps: st.mutedFamilyIps || 1,
        autopilot: safeAutopilot,
        refStats: st.refStats || {},
        mediaVault: st.mediaVault || [],
        autopilotLog: st.autopilotLog || [],
        apps: st.apps
      });
    }

    if (url.pathname === "/api/admin/autopilot" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.autopilot && typeof body.autopilot === "object") {
        const incoming = body.autopilot;
        const prevKey = st.autopilot.apiKey;
        st.autopilot = Object.assign(st.autopilot, incoming);
        if (incoming.apiKey === "saved" || !incoming.apiKey) {
          st.autopilot.apiKey = prevKey;
        }
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/autopilot/run-now" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const res = await executeAutopilotPublish(env, st, body.armId || null, url.origin);
      return jsonResp(res, res.ok ? 200 : 400);
    }

    if (url.pathname === "/api/admin/autocomment" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const ap = st.autopilot || {};
      if (!ap.apiKey || !ap.profileUser) {
        return jsonResp({ ok: false, error: "Save Upload-Post key first" }, 400);
      }
      const code = "GIFT-AUTO350";
      st.gifts = st.gifts || {};
      st.gifts[code] = { credits: 350, createdAt: Date.now() };
      await saveHubState(env, st);
      const giftLink = "https://kidsdesk.alongwithyou.app/?gift=" + code + "&ref=auto-comment";
      const replyMsg = "Here is your free 350-credit Bookmaker pass for kidsDesk (opens right in your browser with zero ads or login): " + giftLink;
      try {
        const r = await fetch("https://api.upload-post.com/api/uploadposts/autodms/rules", {
          method: "POST",
          headers: {
            "Authorization": "Apikey " + ap.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user: ap.profileUser,
            keyword: String(body.keyword || "BOOK").toUpperCase(),
            message: replyMsg
          })
        });
        return jsonResp({ ok: r.ok, status: r.status });
      } catch (_e) {
        return jsonResp({ ok: false }, 502);
      }
    }

    if (url.pathname === "/api/admin/media-url" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.url && /^https?:\/\//i.test(body.url)) {
        st.mediaVault = st.mediaVault || [];
        st.mediaVault.push({
          id: String(body.id || ("vid-" + Date.now())),
          appId: ["kidsdesk", "playrug", "backroom"].includes(body.appId) ? body.appId : "kidsdesk",
          name: String(body.name || "clip.mp4").slice(0, 60),
          url: String(body.url),
          addedAt: Date.now()
        });
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/media/upload" && request.method === "POST") {
      const fd = await request.formData();
      const appId = ["kidsdesk", "playrug", "backroom"].includes(fd.get("appId")) ? fd.get("appId") : "kidsdesk";
      const file = fd.get("video");
      if (!file || typeof file.arrayBuffer !== "function") {
        return jsonResp({ ok: false, error: "Missing video file" }, 400);
      }
      const buf = await file.arrayBuffer();
      if (buf.byteLength > 22 * 1024 * 1024) {
        return jsonResp({ ok: false, error: "Keep Vault clips under 22 MB" }, 413);
      }
      const id = "clip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
      const mime = file.type || "video/mp4";
      if (env && env.HUB_KV) {
        await env.HUB_KV.put("media_blob_" + id, buf, { metadata: { mime } });
      }
      try {
        await caches.default.put(
          "https://launch-hub.internal/media/" + id,
          new Response(buf, { headers: { "Content-Type": mime, "Cache-Control": "public, max-age=31536000" } })
        );
      } catch (_e) {}

      const st = await loadHubState(env);
      const item = {
        id,
        appId,
        name: String(file.name || (id + ".mp4")).slice(0, 60),
        url: "/api/media/" + id + ".mp4",
        addedAt: Date.now()
      };
      st.mediaVault = st.mediaVault || [];
      st.mediaVault.push(item);
      await saveHubState(env, st);
      return jsonResp({ ok: true, item });
    }

    if (url.pathname.startsWith("/api/media/") && request.method === "GET") {
      const id = url.pathname.replace("/api/media/", "").replace(/\.[a-z0-9]+$/i, "");
      try {
        const cHit = await caches.default.match("https://launch-hub.internal/media/" + id);
        if (cHit) return cHit;
      } catch (_e) {}
      if (env && env.HUB_KV) {
        const { value, metadata } = await env.HUB_KV.getWithMetadata("media_blob_" + id, "arrayBuffer");
        if (value) {
          return new Response(value, {
            headers: {
              "Content-Type": (metadata && metadata.mime) || "video/mp4",
              "Cache-Control": "public, max-age=31536000"
            }
          });
        }
      }
      return new Response("Clip Not Found", { status: 404 });
    }

    if (url.pathname === "/api/admin/mode" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const ipHash = await hashCallerIp(request, env);
      await muteIpForever(env, st, ipHash);
      if (body.trackingMode === "live" || body.trackingMode === "prelaunch") {
        st.trackingMode = body.trackingMode;
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true, trackingMode: st.trackingMode, mutedFamilyIps: st.mutedFamilyIps });
    }

    if (url.pathname === "/api/admin/config" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.app && st.apps[body.app] && body.config) {
        Object.assign(st.apps[body.app], {
          url: String(body.config.url || st.apps[body.app].url || ""),
          paused: Boolean(body.config.paused),
          crossLinks: body.config.crossLinks !== false,
          specialOn: Boolean(body.config.specialOn),
          bannerText: String(body.config.bannerText || ""),
          cacheEpoch: Number(body.config.cacheEpoch) || 1
        });
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/gift" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.code) {
        st.gifts = st.gifts || {};
        st.gifts[String(body.code).toUpperCase()] = { credits: Number(body.credits) || 350, createdAt: Date.now() };
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/autopost" && request.method === "POST") {
      const incoming = await request.formData();
      const st = await loadHubState(env);
      let apiKey = String(incoming.get("apiKey") || "").trim();
      if (!apiKey || apiKey === "saved") apiKey = (st.autopilot && st.autopilot.apiKey) || "";
      const profileUser = String(incoming.get("profileUser") || (st.autopilot && st.autopilot.profileUser) || "").trim();
      const title = String(incoming.get("title") || "").trim();
      const platforms = String(incoming.get("platforms") || "").split(",").map(s => s.trim()).filter(Boolean);
      const video = incoming.get("video");
      if (!apiKey || !profileUser || !video || !platforms.length) {
        return jsonResp({ ok: false, error: "Missing Upload-Post key, profile, platforms, or video file" }, 400);
      }
      const platMap = { fb: "facebook", ig: "instagram", yt: "youtube", tt: "tiktok" };
      const outFd = new FormData();
      outFd.append("user", profileUser);
      outFd.append("title", title);
      platforms.forEach(p => outFd.append("platform[]", platMap[p] || p));
      outFd.append("video", video);
      const upResp = await fetch("https://api.upload-post.com/api/upload", {
        method: "POST",
        headers: { "Authorization": "Apikey " + apiKey },
        body: outFd
      });
      return jsonResp({ ok: upResp.ok, status: upResp.status });
    }

    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};
