// === 3-APP LAUNCH & MAINTENANCE HUB | CLOUDFLARE WORKER (worker.js) ===
// Connects via GitHub + wrangler.jsonc so Cloudflare enables Worker execution & HUB_KV Bindings.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const MEM_STORE = {
  state: null,
  mutedHashes: new Set()
};

function defaultHubState() {
  return {
    trackingMode: "prelaunch",
    mutedFamilyIps: 1,
    apps: {
      kidsdesk: { paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] },
      playrug: { paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] },
      backroom: { paused: false, crossLinks: true, specialOn: true, bannerText: "Still being built — feel free to try it!", cacheEpoch: 1, visits: 0, mutedBlocked: 0, touches: {}, crashes: [], inbox: [] }
    },
    gifts: {}
  };
}

async function loadHubState(env) {
  if (env && env.HUB_KV) {
    const raw = await env.HUB_KV.get("hub_state_v1", "json");
    if (raw) return raw;
  }
  try {
    const cacheHit = await caches.default.match("https://launch-hub.internal/hub_state_v1");
    if (cacheHit) {
      const parsed = await cacheHit.json();
      if (parsed) {
        MEM_STORE.state = parsed;
        return parsed;
      }
    }
  } catch (_e) {}
  if (!MEM_STORE.state) MEM_STORE.state = defaultHubState();
  return MEM_STORE.state;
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

export default {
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

    if (url.pathname === "/api/pulse" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = ["kidsdesk", "playrug", "backroom"].includes(body.app) ? body.app : "kidsdesk";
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
      } else if (body.type === "touch" && body.prop) {
        const key = String(body.prop).slice(0, 48);
        app.touches = app.touches || {};
        app.touches[key] = (app.touches[key] || 0) + 1;
      } else if (body.type === "crash") {
        app.crashes = (app.crashes || []).slice(-19);
        app.crashes.push({ button: String(body.button || "Button").slice(0, 40), reason: String(body.reason || "Error").slice(0, 120) });
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true, counted: true });
    }

    if (url.pathname === "/api/admin/dashboard" && request.method === "GET") {
      const st = await loadHubState(env);
      const ipHash = await hashCallerIp(request, env);
      await muteIpForever(env, st, ipHash);
      await saveHubState(env, st);
      return jsonResp({ ok: true, trackingMode: st.trackingMode, mutedFamilyIps: st.mutedFamilyIps || 1, apps: st.apps });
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
        st.gifts[body.code] = { credits: Number(body.credits) || 350, createdAt: Date.now() };
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/autopost" && request.method === "POST") {
      const incoming = await request.formData();
      const apiKey = String(incoming.get("apiKey") || "").trim();
      const profileUser = String(incoming.get("profileUser") || "").trim();
      const title = String(incoming.get("title") || "").trim();
      const platforms = String(incoming.get("platforms") || "").split(",").map(s => s.trim()).filter(Boolean);
      const video = incoming.get("video");
      if (!apiKey || !profileUser || !video || !platforms.length) {
        return jsonResp({ ok: false, error: "Missing Upload-Post key, profile, platforms, or video file" }, 400);
      }
      const outFd = new FormData();
      outFd.append("user", profileUser);
      outFd.append("title", title);
      platforms.forEach(p => outFd.append("platform[]", p));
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
