// === 3-APP LAUNCH & ALGORITHMIC AUTOPILOT HUB | CLOUDFLARE WORKER (worker.js) ===
// Runs 24/7 at $0/mo on Cloudflare Workers + Cron Triggers + HUB_KV.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Creator-Pin, X-Hub-Pin"
};

const BANDIT_CATALOG = [
  {
    armId: "kidsdesk:fb-story-giveaway",
    appId: "kidsdesk",
    appName: "kidsDesk",
    openParam: "bookmaker",
    ref: "fb-story-giveaway",
    requiresExactVideo: true,
    label: "Monday Weekly Kid Story Giveaway + Free Local Readings (Opens Bookmaker)",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Ask your kid one question at dinner tonight:\n\"If we made a real picture book tomorrow, who's the hero and what silly problem happens?\"\n\nParents: drop their exact words in the comments below (2 or 3 sentences is plenty!).\n\nEvery week I personally read every idea and turn my favorite into a fully illustrated digital + printable picture book — 100% free. And if you're local (teachers, homeschool groups, classrooms, or library circles), message me — I do free live readings for kids.\n\nExplore 250+ free illustrated books, hands-on math, phonics, and Bookmaker (zero ads):\n👉 {{LINK}}\n\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)"
  },
  {
    armId: "playrug:fb-bear-giveaway",
    appId: "playrug",
    appName: "playRug",
    openParam: "teddy",
    ref: "fb-bear-giveaway",
    requiresExactVideo: true,
    label: "Wednesday Weekly Raggedy Bear Giveaway (Opens Teddy Maker)",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Every little kid has THAT one stuffed animal.\nThe floppy ear. The stitched-up rip on the right foot. The faded ribbon you hope never gets lost at the store.\n\nParents: drop a comment telling me the story of your child's most loved, well-worn stuffed friend.\n\nEvery week I pick my favorite story and paint their stuffed companion — patches, wear-marks, and all — into warm storybook watercolor right inside their playRug room for free.\n\nTry the Room Teddy Maker (plus quiet watercolors, sand-tray letters, and 120 free phonics readers):\n👉 {{LINK}}\n\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)"
  },
  {
    armId: "playrug:fb-xylophone-quiz",
    appId: "playrug",
    appName: "playRug",
    openParam: "secret-music",
    ref: "fb-xylophone-quiz",
    requiresExactVideo: true,
    manualQuizOnly: true,
    label: "Friday 8-Bar Xylophone 'Name That Song' Giveaway (Requires Song Video)",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Parents: bet you didn't think a real 8-bar kids wooden xylophone could play this song without faking a single note.\n\nNo bent synth notes — just 8 honest C-to-C wooden bars arranged across Kids Songs plus favorites from the 1950s through the 2020s so parents and kids can both play real music.\n\nFirst parent to name this song in the comments wins a free custom illustrated storybook or custom Room Teddy!\n\nPlay songs from your decade free here:\n👉 {{LINK}}\n\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)"
  },
  {
    armId: "kidsdesk:reel-bookmaker",
    appId: "kidsdesk",
    appName: "kidsDesk",
    openParam: "bookmaker",
    ref: "reel-bookmaker",
    requiresExactVideo: true,
    label: "Bookmaker Magic — Speak an Idea Into a Real Illustrated Book",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Watch what happens when a child speaks their own story idea out loud into the open book on kidsDesk.\n\nInside Bookmaker, families turn their own characters and bedtime ideas into illustrated storybooks across 34 hand-crafted art styles—and print them out on real paper to read and color at the kitchen table.\n\nOpens straight to Bookmaker in your browser (no sign-up, zero ads, plus 40+ free games & 260+ free books): {{LINK}}"
  },
  {
    armId: "kidsdesk:reel-orbies-show",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "reel-orbies-show",
    requiresExactVideo: true,
    label: "Orbie's Show — Earned Physics & Math Cartoon Break Reel",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Most kids' apps hand out loud cartoons nonstop just to keep kids glued to the glass.\n\nOn kidsDesk, kids earn short tabletop physics and fraction cartoons like Orbie's Show after solving 7 hands-on math or fraction problems—a quick laugh that rewards real effort before jumping right back into building and reading.\n\nOpens free in your browser (zero ads, built-in shutoff timer): {{LINK}}"
  },
  {
    armId: "playrug:reel-teddy",
    appId: "playrug",
    appName: "playRug",
    openParam: "teddy",
    ref: "reel-teddy",
    requiresExactVideo: true,
    label: "Create-a-Teddy — Turn 1–3 Photos Into Their Room Companion",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Every little kid has that one stuffed animal that goes everywhere with them.\n\nParents can snap 1 to 3 photos of their child's real teddy bear or plushie—adding details like a stitched paw or faded ribbon—and playRug paints them into warm storybook watercolor right inside their room while deleting the raw photos immediately.\n\nOpens straight to the Room Teddy Maker (zero ads): {{LINK}}"
  },
  {
    armId: "playrug:reel-xylophone",
    appId: "playrug",
    appName: "playRug",
    openParam: "secret-music",
    ref: "reel-xylophone",
    requiresExactVideo: true,
    label: "Secret Wooden Xylophone — Classics by Decade for Parents & Kids",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Parents need a little joy too. Tucked inside playRug is an honest 8-bar wooden C-to-C xylophone where every song is arranged strictly for real wooden bars—sectioned by Kids Songs plus favorites from the 1950s through the 2020s so you can play a song you love and hand it to your child.\n\nTap the glowing wooden bars free in your browser (zero ads): {{LINK}}"
  },
  {
    armId: "kidsdesk:fb-group-story",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "fb-group-story",
    requiresExactVideo: false,
    label: "Honest Anti-Tablet Post (Main kidsDesk Overview)",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Honestly, I have reservations about tablets myself. I moved my family out to rural Hawaiʻi to get away from the noise and the chaos, not add to it.\n\nMost kids' apps are built like little slot machines to keep them glued to a glass screen. I wanted the opposite—something calm enough to reach a kid who's been pulled into tablets, teach them something real, and gently shut itself off so they go outside.\n\nSo besides soil and writing books, I built kidsDesk (50+ illustrated read-aloud books per age up to age 12, hands-on fraction scales, sound blending, and a printable book maker—free in your browser with no ads and no chat rooms).\n\nTry it free here: {{LINK}}"
  },
  {
    armId: "kidsdesk:fb-family-3apps",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "fb-family-3apps",
    requiresExactVideo: false,
    label: "Our Calm Zero-Ad Spaces — 20 Minutes, Then Go Outside",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "I'll be honest—even I hesitate before handing a screen to a kid. We moved to rural Hawaiʻi for real dirt, real books, and quiet, and most apps feel like the exact opposite of that.\n\nSo I built calm, zero-ad browser spaces meant to be used for 20 minutes and put away:\n\n1. playRug (ages 2–5): Quiet watercolors, finger-tracing letters in sand, Create-a-Teddy, and 120 decodable phonics books for first-time readers (https://playrug.alongwithyou.app/?ref=fb-family-3apps)\n2. kidsDesk (ages 4–12): A sunny wooden desk with 260+ free illustrated stories through middle-grade chapter books, 40+ free hands-on games, hands-on catapult math and fraction scales, a built-in shutoff timer, and a printable book maker ({{LINK}})\n\nNo downloads, no logins required to explore, and zero ads."
  },
  {
    armId: "kidsdesk:reel-dinner",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "reel-dinner",
    requiresExactVideo: false,
    label: "20-Minute Dinner Prep — Productive Quiet Time",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "I don't love tablets either. That's why I built kidsDesk with a gentle shutoff timer and books you can print out on paper—so when you genuinely need 20 or 30 quiet minutes to get dinner on the table, they're reading real illustrated stories or balancing fraction scales instead of zoning out on endless feeds.\n\nOpens free in Safari or Chrome with no sign-up, zero ads, 40+ free games & 260+ free books: {{LINK}}"
  },
  {
    armId: "kidsdesk:teacher-share",
    appId: "kidsdesk",
    appName: "kidsDesk",
    ref: "teacher-share",
    requiresExactVideo: true,
    label: "Teachers, Tutors & Homeschool Parents (Learning Center)",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "After 20+ years teaching and coaching kids, I still prefer real paper and real dirt over screens. To me, a screen only earns its place when it makes a hard idea click faster so a kid can get back to real life.\n\nOn kidsDesk, kids watch 1/4 + 1/4 level an actual balance scale, roll letter blends down a wooden ramp as one continuous sound, and read 250+ illustrated books with a clean 2-line reader. Free in any browser with zero student logins or ads: {{LINK}}"
  },
  {
    armId: "playrug:fb-preschool",
    appId: "playrug",
    appName: "playRug",
    ref: "fb-preschool",
    requiresExactVideo: false,
    label: "Honest Anti-Tablet Preschool Post (Main playRug Overview)",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "I'll be the first to admit I don't think toddlers belong on tablets. We live out in rural Hawaiʻi, and I'd pick mud, wooden blocks, and a paper picture book over a screen every single day.\n\nStill, every parent hits those 15 minutes where you have to cook dinner or help an older sibling. I built playRug—quiet watercolors, sand-tray letter tracing, Create-a-Teddy, and 120 gentle first-reader phonics books.\n\nZero ads, opens free in your browser, and calm enough to put right back down: {{LINK}}"
  },
  {
    armId: "playrug:fb-first-readers",
    appId: "playrug",
    appName: "playRug",
    ref: "fb-first-readers",
    requiresExactVideo: true,
    label: "120 Free First-Reader Phonics Books",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "I'm pretty old-school about screens, so when I wrote and illustrated 120 First Reader and Step-2 decodable phonics books for playRug, I stripped out all the hyper cartoon noise—just step-by-step words, warm watercolor pages, pure letter sounds, and sand-tray tracing.\n\n100% free in your browser with zero sign-up: {{LINK}}"
  },
  {
    armId: "playrug:reel-moon",
    appId: "playrug",
    appName: "playRug",
    ref: "reel-moon",
    requiresExactVideo: true,
    label: "Quiet Bedtime & Moon Telescope",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Most toddler apps wind kids up right when they need to slow down. On playRug, there are no flashing points or buzzers—just quiet watercolors, a brass window telescope looking out at the moon, and a silk Goodnight Curtain when playtime is over.\n\nOpens free in Safari or Chrome with no sign-up, zero ads, 40+ free games & 260+ free books: {{LINK}}"
  },
  {
    armId: "backroom:fb-teen-preview",
    appId: "backroom",
    appName: "backRoom",
    ref: "fb-teen-preview",
    requiresExactVideo: false,
    label: "Pulling Teens Back Into Real Life",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "I moved to rural Hawaiʻi to get away from endless noise, and watching what scrolling feeds do to teenagers made me want to build the exact opposite.\n\nbackRoom hands teens tools that send them back out into the real world: 30 step-by-step guides for fixing their own bike chain, skateboard bearings, flat car tire, or tripped breaker, plus posable comic studios.\n\nEarly preview free in your browser (zero ads, no login): {{LINK}}"
  },
  {
    armId: "backroom:reel-diy",
    appId: "backroom",
    appName: "backRoom",
    ref: "reel-diy",
    requiresExactVideo: true,
    label: "30 Real-Life Car, Bike & Home Fixes",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "A phone should help a teenager fix a dropped bike chain, check their own car oil, or reset a tripped breaker—not trap them scrolling for three hours.\n\nAll 30 illustrated skate, bike, car, and home fix-it walkthroughs are open free in your browser: {{LINK}}"
  },
  {
    armId: "backroom:reel-comics",
    appId: "backroom",
    appName: "backRoom",
    ref: "reel-comics",
    requiresExactVideo: true,
    label: "Make Comics Instead of Scrolling",
    defaultUrl: "https://backroom.alongwithyou.app",
    text: "Twenty minutes building your own posable manga or 1930s ink comic beats two hours of passive scrolling every time. No account, no ads, no download—open free in your browser: {{LINK}}"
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
    creatorPreviewKey: "",
    hubPin: "",
    visitors: [],
    members: {},
    setupDoneByApp: { kidsdesk: {}, playrug: {}, backroom: {}, studio: {} },
    autopilot: {
      enabled: false,
      appEnabled: { kidsdesk: true, playrug: true, backroom: false, studio: false },
      cadence: "mwf",
      profileUser: "",
      profileUsers: { kidsdesk: "", playrug: "", backroom: "", studio: "" },
      apiKey: "",
      webhookUrl: "",
      autoReplyKeyword: "BOOK",
      autoReplyEnabled: false,
      fb: true,
      ig: true,
      yt: true,
      tt: true,
      skippedArms: {},
      lastAutoPostAt: 0,
      totalAutoPosts: 0
    },
    refStats: {},
    mediaVault: [],
    videoPlacements: {},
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
      kidsdesk: { url: "https://kidsdesk.alongwithyou.app", paused: false, crossLinks: true, purchasesPaused: false, comicsClosedInitV51_2: true, allComicsPaused: true, pausedArtStyles: [], specialOn: false, bannerText: "", cacheEpoch: 1, hiddenProps: [], visits: 0, mutedBlocked: 0, totalSeconds: 0, propSeconds: {}, propVisitors: {}, touches: {}, crashes: [], inbox: [] },
      playrug: { url: "https://playrug.alongwithyou.app", paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, hiddenProps: [], visits: 0, mutedBlocked: 0, totalSeconds: 0, propSeconds: {}, propVisitors: {}, touches: {}, crashes: [], inbox: [] },
      studio: { url: "https://studio.alongwithyou.app", paused: false, crossLinks: true, specialOn: false, bannerText: "", cacheEpoch: 1, hiddenProps: [], visits: 0, mutedBlocked: 0, totalSeconds: 0, propSeconds: {}, propVisitors: {}, touches: {}, crashes: [], inbox: [] },
      backroom: { url: "https://backroom.alongwithyou.app", paused: false, crossLinks: true, specialOn: true, bannerText: "Still being built — feel free to try it!", cacheEpoch: 1, hiddenProps: [], visits: 0, mutedBlocked: 0, totalSeconds: 0, propSeconds: {}, propVisitors: {}, touches: {}, crashes: [], inbox: [] }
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
  const savedProfUsers = (st.autopilot && st.autopilot.profileUsers) || {};
  const savedAppEnabled = (st.autopilot && st.autopilot.appEnabled && typeof st.autopilot.appEnabled === "object") ? st.autopilot.appEnabled : {};
  st.autopilot = Object.assign(base.autopilot, st.autopilot || {});
  st.autopilot.profileUsers = Object.assign({ kidsdesk: "", playrug: "", backroom: "", studio: "" }, savedProfUsers);
  st.autopilot.appEnabled = Object.assign({ kidsdesk: true, playrug: true, backroom: false, studio: false }, savedAppEnabled);
  const rawSetup = st.setupDoneByApp || {};
  st.setupDoneByApp = {
    kidsdesk: Object.assign({}, rawSetup.kidsdesk || {}),
    playrug: Object.assign({}, rawSetup.playrug || {}),
    backroom: Object.assign({}, rawSetup.backroom || {}),
    studio: Object.assign({}, rawSetup.studio || {})
  };
  st.refStats = st.refStats || {};
  st.mediaVault = Array.isArray(st.mediaVault) ? st.mediaVault : [];
  st.videoPlacements = (st.videoPlacements && typeof st.videoPlacements === 'object' && !Array.isArray(st.videoPlacements)) ? st.videoPlacements : {};
  st.autopilotLog = Array.isArray(st.autopilotLog) ? st.autopilotLog : [];
  st.inboxAll = Array.isArray(st.inboxAll) ? st.inboxAll : [];
  st.emailConfig = Object.assign(base.emailConfig, st.emailConfig || {});
  if (!st.emailConfig.toEmail) st.emailConfig.toEmail = "joshthebestdad@gmail.com";
  st.apps = st.apps || base.apps;
  if (!st.creatorPreviewKey || typeof st.creatorPreviewKey !== "string" || st.creatorPreviewKey.length < 12) {
    const rnd = new Uint8Array(12);
    crypto.getRandomValues(rnd);
    st.creatorPreviewKey = Array.from(rnd).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  st.visitors = Array.isArray(st.visitors) ? st.visitors : [];
  st.members = (st.members && typeof st.members === "object" && !Array.isArray(st.members)) ? st.members : {};
  st.hubPin = typeof st.hubPin === "string" ? st.hubPin : "";
  ["kidsdesk", "playrug", "backroom", "studio"].forEach(id => {
    st.apps[id] = Object.assign(base.apps[id], st.apps[id] || {});
    st.apps[id].hiddenProps = Array.isArray(st.apps[id].hiddenProps) ? st.apps[id].hiddenProps : [];
    st.apps[id].propSeconds = (st.apps[id].propSeconds && typeof st.apps[id].propSeconds === "object") ? st.apps[id].propSeconds : {};
    st.apps[id].propVisitors = (st.apps[id].propVisitors && typeof st.apps[id].propVisitors === "object") ? st.apps[id].propVisitors : {};
    st.apps[id].totalSeconds = Number(st.apps[id].totalSeconds) || 0;
  });
  // One-time v5.1.2 initialization on existing KV records: ONLY comics closed (allComicsPaused = true), all other styles & purchases OPEN!
  if (!st.apps.kidsdesk.comicsClosedInitV51_2) {
    st.apps.kidsdesk.comicsClosedInitV51_2 = true;
    st.apps.kidsdesk.allComicsPaused = true;
    st.apps.kidsdesk.purchasesPaused = false;
    st.apps.kidsdesk.specialOn = false;
  }
  st.apps.kidsdesk.pausedArtStyles = Array.isArray(st.apps.kidsdesk.pausedArtStyles) ? st.apps.kidsdesk.pausedArtStyles : [];
  st.apps.kidsdesk.allComicsPaused = st.apps.kidsdesk.allComicsPaused !== false;
  st.apps.kidsdesk.purchasesPaused = Boolean(st.apps.kidsdesk.purchasesPaused);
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


function verifyHubAdminPin(request, env, st) {
  const provided = String(request.headers.get("X-Hub-Pin") || request.headers.get("X-Creator-Pin") || "").trim();
  const customPin = String((st && st.hubPin) || "").trim();
  const envPin = String((env && env.CREATOR_PIN) || "").trim();
  if (customPin) {
    return provided === customPin || (envPin && provided === envPin);
  }
  if (envPin) {
    return provided === envPin || provided === "1234" || provided === "drdirt";
  }
  return provided === "1234" || provided === "drdirt";
}

function normalizeWorkerProp(appId, rawKey) {
  const k = String(rawKey || "").trim().slice(0, 48);
  if (!k) return "";
  const WORKER_PROP_ALIASES = {
    openBook: "open_book", openBookMaker: "open_book", bookmaker: "open_book", bookcreator: "open_book",
    smallBook: "kids_library", bookshelf: appId === "playrug" ? "first_readers" : (appId === "kidsdesk" ? "kids_library" : "bookshelf"),
    crayons: "crayons_paint", freedraw: "crayons_paint",
    compBook: "comp_book", homework: "comp_book", packmydesk: "comp_book",
    hackySack: "learning_center", orbiesmath: "learning_center",
    gameBox: "gamebox",
    nameTag: "name_tag", hiddenOrbie: "name_tag", orbiemunch: "name_tag", herocreator: "name_tag",
    letterBlocks: "letter_blocks", speller: "letter_blocks",
    digitalWatch: "digital_watch", clockmachine: "digital_watch",
    chalkboardCrossword: "chalkboard_crossword", crossword: "chalkboard_crossword",
    teddy: "teddy_maker", teddy_maker: "teddy_maker", plush_maker: "teddy_maker", prMakeHomePlushBtn: "teddy_maker",
    secret_music: "secret_xylophone", secret_xylophone: "secret_xylophone", xylophone: "secret_xylophone", music: "secret_xylophone",
    sandTray: "sand_tray", sand: "sand_tray", paintPad: "paint_sponge", paint: "paint_sponge",
    moon_portal: "moon_telescope", moon_sky: "moon_telescope", telescope: appId === "playrug" ? "moon_telescope" : "microscope_lab",
    mirror: "feelings_mirror", feelings: "feelings_mirror", pond: "pond_skip", seesaw: "seesaw_blocks",
    library_portal: "first_readers", reading_room: "first_readers", tumbling_portal: "rocket",
    fixit: "skate_bike", bike: "skate_bike", skate: "skate_bike",
    toolbox: "car_toolbox", car: "car_toolbox",
    comics: "toon_ink", toon: "toon_ink", toon_ink_studio: "toon_ink", manga: "manga_maker",
    gameBuilder: "game_builder", arcade: "game_builder",
    missions: "bookshelf", microscope: "microscope_lab",
    driving: "driving_dmv", resume: "resume_certs",
    film: "movie_maker", comic: "toon_ink", game: "game_builder", book: "novel_missions",
    doodle: "infinite_doodle", brainstorm: "infinite_brainstorm", hacky: "hacky_bell", bell: "hacky_bell", lamp: "hacky_bell", drawer: "desk_drawer"
  };
  return WORKER_PROP_ALIASES[k] || k;
}

function upsertMemberRecord(st, appId, rawMember, nowTs) {
  if (!rawMember || !rawMember.email) return null;
  const email = String(rawMember.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) return null;
  st.members = st.members || {};
  const prev = st.members[email] || {
    email,
    name: "Parent",
    kidName: "",
    isVip: false,
    isAdmin: false,
    voiceCredits: 0,
    bookPasses: 0,
    twinPasses: 0,
    booksCount: 0,
    packsCount: 0,
    plushCount: 0,
    voicesCount: 0,
    roomsUsed: [],
    visits: 0,
    totalTouches: 0,
    totalSeconds: 0,
    props: {},
    notes: "",
    createdAt: nowTs,
    lastSeenAt: nowTs
  };
  if (rawMember.name && rawMember.name !== "Parent") prev.name = String(rawMember.name).slice(0, 64);
  else if (!prev.name) prev.name = String(rawMember.name || "Parent").slice(0, 64);
  if (rawMember.kidName) prev.kidName = String(rawMember.kidName).slice(0, 40);
  if (typeof rawMember.isVip === "boolean") prev.isVip = Boolean(prev.isVip || rawMember.isVip);
  if (typeof rawMember.isAdmin === "boolean") prev.isAdmin = Boolean(prev.isAdmin || rawMember.isAdmin);
  if (rawMember.voiceCredits != null) prev.voiceCredits = Math.max(0, Math.floor(Number(rawMember.voiceCredits) || 0));
  if (rawMember.bookPasses != null) prev.bookPasses = Math.max(Number(prev.bookPasses) || 0, Math.floor(Number(rawMember.bookPasses) || 0));
  if (rawMember.twinPasses != null) prev.twinPasses = Math.max(Number(prev.twinPasses) || 0, Math.floor(Number(rawMember.twinPasses) || 0));
  if (rawMember.booksCount != null) prev.booksCount = Math.max(Number(prev.booksCount) || 0, Math.floor(Number(rawMember.booksCount) || 0));
  if (rawMember.packsCount != null) prev.packsCount = Math.max(Number(prev.packsCount) || 0, Math.floor(Number(rawMember.packsCount) || 0));
  if (rawMember.plushCount != null) prev.plushCount = Math.max(Number(prev.plushCount) || 0, Math.floor(Number(rawMember.plushCount) || 0));
  if (rawMember.voicesCount != null) prev.voicesCount = Math.max(Number(prev.voicesCount) || 0, Math.floor(Number(rawMember.voicesCount) || 0));
  if (rawMember.createdAt && (!prev.createdAt || Number(rawMember.createdAt) < prev.createdAt)) {
    prev.createdAt = Number(rawMember.createdAt);
  }
  prev.roomsUsed = Array.isArray(prev.roomsUsed) ? prev.roomsUsed : [];
  if (appId && !prev.roomsUsed.includes(appId)) prev.roomsUsed.push(appId);
  if (nowTs) prev.lastSeenAt = Math.max(Number(prev.lastSeenAt) || 0, nowTs);
  st.members[email] = prev;
  return prev;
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

  const appNames = { kidsdesk: "kidsDesk", playrug: "playRug", backroom: "backRoom", studio: "backRoom Studio" };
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


function computeBossLiveSignals(st, droughtHoursRaw) {
  const now = Date.now();
  const droughtHours = Math.max(12, Number(droughtHoursRaw) || 48);
  const bossSt = (st && st.bossState && typeof st.bossState === "object") ? st.bossState : {};
  const handledIds = bossSt.handledInboxIds || {};

  const unhandledInbox = (st.inboxAll || [])
    .filter(it => it && it.id && !it.repliedAt && !handledIds[it.id] && it.kind !== "test")
    .slice(0, 25)
    .map(it => ({
      id: it.id,
      app: it.app || "kidsdesk",
      kind: it.kind || "question",
      nickname: it.nickname || "Parent",
      message: String(it.message || "").slice(0, 240),
      createdAt: it.createdAt || now
    }));

  const newMemberOrders = [];
  Object.values(st.members || {}).forEach(m => {
    if (!m || !m.email) return;
    const plush = Number(m.plushCount) || 0;
    const bPass = Number(m.bookPasses) || 0;
    const tPass = Number(m.twinPasses) || 0;
    const packs = Number(m.packsCount) || 0;
    const totalCount = plush + bPass + tPass + packs;
    if (totalCount > 0) {
      const parts = [];
      if (plush) parts.push(plush + " Room Teddy");
      if (bPass) parts.push(bPass + " Book Pass");
      if (tPass) parts.push(tPass + " Twin Pass");
      if (packs) parts.push(packs + " Credit Pack");
      newMemberOrders.push({
        key: String(m.email).toLowerCase(),
        email: m.email,
        name: m.name || m.kidName || m.email,
        totalCount,
        summary: parts.join(" + ")
      });
    }
  });

  const crashAlerts = [];
  const appNames = { kidsdesk: "kidsDesk", playrug: "playRug", backroom: "backRoom", studio: "backRoom Studio" };
  ["kidsdesk", "playrug", "backroom", "studio"].forEach(appId => {
    const appObj = (st.apps && st.apps[appId]) || {};
    const crashes = Array.isArray(appObj.crashes) ? appObj.crashes : [];
    if (crashes.length > 0) {
      const latestObj = crashes[0];
      const latestMsg = typeof latestObj === "string"
        ? latestObj
        : ((latestObj && (latestObj.message || latestObj.msg || latestObj.error)) || "JS runtime error reported");
      crashAlerts.push({
        appId,
        appName: appNames[appId],
        count: crashes.length,
        latest: String(latestMsg).slice(0, 180)
      });
    }
  });

  // Compute per-app last ad post timestamp across refStats & autopilotLog
  const appLastPost = { kidsdesk: 0, playrug: 0, backroom: 0 };
  const statsMap = st.refStats || {};
  BANDIT_CATALOG.forEach(arm => {
    const rs = statsMap[arm.ref] || {};
    const ts = Number(rs.lastPostedAt) || 0;
    if (appLastPost[arm.appId] !== undefined && ts > appLastPost[arm.appId]) {
      appLastPost[arm.appId] = ts;
    }
  });
  (st.autopilotLog || []).forEach(entry => {
    if (!entry || !entry.at) return;
    const prefix = String(entry.armId || "").split(":")[0];
    if (appLastPost[prefix] !== undefined && Number(entry.at) > appLastPost[prefix]) {
      appLastPost[prefix] = Number(entry.at);
    }
  });

  const adDroughts = [];
  let worstAppLabel = "All 3 fresh";
  let worstHours = 0;

  ["kidsdesk", "playrug", "backroom"].forEach(appId => {
    const appCfg = (st.apps && st.apps[appId]) || {};
    if (!isAppAutopilotEnabled(st, appId)) return;
    if (appCfg.paused || (appId === "backroom" && appCfg.specialOn)) return;
    const lastTs = appLastPost[appId] || 0;
    const hrsAgo = lastTs > 0 ? Math.floor((now - lastTs) / 3600000) : 9999;
    if (hrsAgo >= droughtHours) {
      const allAppArms = BANDIT_CATALOG.filter(a => a.appId === appId && (!a.manualQuizOnly || findMatchedVideoForArm(st, a)));
      const vidArms = allAppArms.filter(a => Boolean(findMatchedVideoForArm(st, a)));
      const appArms = vidArms.length ? vidArms : allAppArms;
      let recArm = appArms[0] || BANDIT_CATALOG[0];
      let bestRuns = 1e9;
      appArms.forEach(a => {
        const rCnt = Number((statsMap[a.ref] || {}).runs) || 0;
        if (rCnt < bestRuns) { bestRuns = rCnt; recArm = a; }
      });
      const labelAgo = lastTs > 0
        ? (hrsAgo >= 48 ? (Math.floor(hrsAgo / 24) + "d since last ad") : (hrsAgo + "h since last ad"))
        : "no ad logged yet";
      adDroughts.push({
        appId,
        appName: appNames[appId],
        hoursAgo: hrsAgo,
        labelAgo,
        recommendedArmId: recArm.armId,
        recommendedLabel: recArm.label
      });
      if (hrsAgo > worstHours) {
        worstHours = hrsAgo;
        worstAppLabel = lastTs > 0
          ? (appNames[appId] + " " + (hrsAgo >= 48 ? (Math.floor(hrsAgo / 24) + "d ago") : (hrsAgo + "h ago")))
          : (appNames[appId] + " due");
      }
    }
  });

  const ap = st.autopilot || {};
  if (adDroughts.length >= 2) worstAppLabel = adDroughts.length + " apps due";
  return {
    unhandledInbox,
    newMemberOrders,
    crashAlerts,
    adDroughts,
    adFreshnessSummary: worstAppLabel,
    mediaVault: (st.mediaVault || []).slice(-30),
    apps: {
      kidsdesk: { url: (st.apps && st.apps.kidsdesk && st.apps.kidsdesk.url) || "https://kidsdesk.alongwithyou.app", visits: Number(st.apps && st.apps.kidsdesk && st.apps.kidsdesk.visits) || 0 },
      playrug: { url: (st.apps && st.apps.playrug && st.apps.playrug.url) || "https://playrug.alongwithyou.app", visits: Number(st.apps && st.apps.playrug && st.apps.playrug.visits) || 0 },
      backroom: { url: (st.apps && st.apps.backroom && st.apps.backroom.url) || "https://backroom.alongwithyou.app", visits: Number(st.apps && st.apps.backroom && st.apps.backroom.visits) || 0 },
      studio: { url: (st.apps && st.apps.studio && st.apps.studio.url) || "https://studio.alongwithyou.app", visits: Number(st.apps && st.apps.studio && st.apps.studio.visits) || 0 }
    },
    autopilot: {
      hasApiKey: Boolean(ap.apiKey),
      profileUser: ap.profileUser || "",
      profileUsers: ap.profileUsers || { kidsdesk: "", playrug: "", backroom: "" },
      webhookUrl: ap.webhookUrl || "",
      fb: ap.fb !== false,
      ig: Boolean(ap.ig),
      yt: Boolean(ap.yt),
      tt: Boolean(ap.tt),
      lastAutoPostAt: ap.lastAutoPostAt || 0
    }
  };
}

function findMatchedVideoForArm(st, arm) {
  const vpList = Object.values(st.videoPlacements || {}).filter(p => p && p.appId === arm.appId && p.mediaUrl);
  const vaultList = (st.mediaVault || []).filter(m => m && m.appId === arm.appId && m.url);
  const runIdx = Number(((st.refStats || {})[arm.ref] || {}).runs) || 0;

  // 1. Exact postRef placement match ALWAYS wins
  const exactPlaced = vpList.filter(p => p.postRef === arm.ref);
  if (exactPlaced.length) {
    const p = exactPlaced[runIdx % exactPlaced.length];
    return { id: p.videoId, mediaId: p.mediaId || extractLocalMediaClipId(p.mediaUrl) || "", appId: p.appId, name: p.title || p.videoId, url: p.mediaUrl, exact: true };
  }
  const exactVault = vaultList.filter(m => m.postRef === arm.ref);
  if (exactVault.length) {
    const m = exactVault[runIdx % exactVault.length];
    return { id: m.videoId || m.id, mediaId: extractLocalMediaClipId(m.url) || m.id || "", appId: m.appId, name: m.name || m.id, url: m.url, exact: true };
  }

  // 2. NEVER steal an unrelated video for a specific quiz/feature caption (e.g. Xylophone quiz, Bear giveaway, Bookmaker, Orbie's Show)!
  if (arm.requiresExactVideo || arm.manualQuizOnly) {
    return null;
  }

  // 3. For general overview posts (fb-group-story, reel-dinner, fb-preschool), only use general untagged/overview clips (never shorts/teddy/xylophone clips!)
  const safeGeneralPlaced = vpList.filter(p => !p.postRef || p.postRef === "fb-group-story" || p.postRef === "reel-dinner" || p.postRef === "fb-family-3apps" || p.postRef === "fb-preschool" || p.postRef === "fb-teen-preview");
  if (safeGeneralPlaced.length) {
    const p = safeGeneralPlaced[runIdx % safeGeneralPlaced.length];
    return { id: p.videoId, mediaId: p.mediaId || extractLocalMediaClipId(p.mediaUrl) || "", appId: p.appId, name: p.title || p.videoId, url: p.mediaUrl, exact: false };
  }
  const safeGeneralVault = vaultList.filter(m => !m.postRef || m.postRef === "fb-group-story" || m.postRef === "reel-dinner" || m.postRef === "fb-family-3apps" || m.postRef === "fb-preschool" || m.postRef === "fb-teen-preview");
  if (safeGeneralVault.length) {
    const m = safeGeneralVault[runIdx % safeGeneralVault.length];
    return { id: m.videoId || m.id, mediaId: extractLocalMediaClipId(m.url) || m.id || "", appId: m.appId, name: m.name || m.id, url: m.url, exact: false };
  }
  return null;
}

function isAppAutopilotEnabled(st, appId) {
  const ap = (st && st.autopilot) || {};
  const map = (ap.appEnabled && typeof ap.appEnabled === "object")
    ? ap.appEnabled
    : { kidsdesk: true, playrug: true, backroom: false, studio: false };
  if (typeof map[appId] === "boolean") return map[appId];
  return appId === "kidsdesk" || appId === "playrug";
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
  const appLast = { kidsdesk: 0, playrug: 0, backroom: 0, studio: 0 };

  BANDIT_CATALOG.forEach(arm => {
    const rs = statsMap[arm.ref] || {};
    totalRuns += Number(rs.runs) || 0;
    if ((Number(rs.lastPostedAt) || 0) > appLast[arm.appId]) {
      appLast[arm.appId] = Number(rs.lastPostedAt) || 0;
    }
  });

  const apCfg = st.autopilot || {};
  const pMap = apCfg.profileUsers || {};
  const anySpecific = Boolean(String(pMap.kidsdesk || "").trim() || String(pMap.playrug || "").trim() || String(pMap.backroom || "").trim());
  const hasUmbrella = Boolean(String(apCfg.profileUser || "").trim());

  // Exclude apps with per-app Autopilot turned OFF, paused apps, unconfigured Upload-Post profiles, and manual song-quiz arms without exact video!
  let pool = BANDIT_CATALOG.filter(a => {
    if (!isAppAutopilotEnabled(st, a.appId)) return false;
    if (skipped[a.armId]) return false;
    const appSt = (st.apps && st.apps[a.appId]) || {};
    if (appSt.paused) return false;
    if (anySpecific && !hasUmbrella && !String(pMap[a.appId] || "").trim()) return false;
    if (a.manualQuizOnly && !findMatchedVideoForArm(st, a)) return false;
    return true;
  });
  if (!pool.length) {
    pool = BANDIT_CATALOG.filter(a => isAppAutopilotEnabled(st, a.appId) && !a.manualQuizOnly);
  }
  if (!pool.length) {
    return null;
  }

  // CRITICAL: If ANY arm in the pool has a matched hosted MP4 video, ONLY pick among arms with a real matched MP4!
  const videoMatchedPool = pool.filter(a => Boolean(findMatchedVideoForArm(st, a)));
  if (videoMatchedPool.length > 0) {
    pool = videoMatchedPool;
  }

  let best = pool[0];
  let bestScore = -1e9;
  pool.forEach((arm, idx) => {
    const rs = statsMap[arm.ref] || {};
    const runs = Number(rs.runs) || 0;
    const visits = Number(rs.visits) || 0;
    const touches = Number(rs.touches) || 0;
    const lastAt = Number(rs.lastPostedAt) || 0;

    const secBonus = Math.min(8, Math.floor((Number(rs.seconds) || 0) / 45));
    const mean = (visits + 2 * touches + secBonus + 1) / (runs + 2);
    const explore = 1.35 * Math.sqrt(Math.log(totalRuns + 2) / (runs + 1));
    const daysArm = lastAt > 0 ? (now - lastAt) / 86400000 : 999;
    const cooldown = daysArm < 10 ? (10 - daysArm) * 0.45 : 0;
    const daysApp = appLast[arm.appId] > 0 ? (now - appLast[arm.appId]) / 86400000 : 30;
    const appBonus = Math.min(0.6, daysApp * 0.06);
    const matchedVid = findMatchedVideoForArm(st, arm);
    const vidBonus = matchedVid ? (matchedVid.exact ? 0.55 : 0.25) : 0;
    const score = mean + explore + appBonus + vidBonus - cooldown + (BANDIT_CATALOG.length - idx) * 0.001;
    if (score > bestScore) {
      bestScore = score;
      best = arm;
    }
  });
  return best;
}

function mapPlatformNamesForApp(ap, appId) {
  const out = [];
  if (ap.fb) out.push("facebook");
  if (ap.ig) out.push("instagram");
  // Single YouTube channel protection: Josh only has a kidsDesk YouTube channel unless ap.ytAllApps is explicitly enabled!
  if (ap.yt && (appId === "kidsdesk" || ap.ytAllApps === true)) out.push("youtube");
  if (ap.tt) out.push("tiktok");
  return out;
}


function cleanUploadPostProfile(rawUser) {
  return String(rawUser || "").trim().replace(/^@+/, "").trim();
}

function buildShortUploadPostTitle(caption, fallbackLabel) {
  const cleanFallback = String(fallbackLabel || "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  const firstLine = String(caption || "").split(/\r?\n/).map(s => s.replace(/https?:\/\/\S+/g, "").trim()).find(Boolean) || "";
  const candidate = (cleanFallback && cleanFallback.length <= 95) ? cleanFallback : (firstLine || cleanFallback || "AlongWithYou");
  if (candidate.length <= 95) return candidate;
  return candidate.slice(0, 92).trim() + "...";
}

function appendUploadPostTextFields(outFd, profileUser, caption, fallbackLabel, platforms) {
  const cleanUser = cleanUploadPostProfile(profileUser);
  const fullText = String(caption || "").trim();
  const shortTitle = buildShortUploadPostTitle(fullText, fallbackLabel);
  outFd.append("user", cleanUser);
  outFd.append("title", shortTitle);
  outFd.append("youtube_title", shortTitle);
  outFd.append("facebook_title", shortTitle);
  // Normal Page VIDEO accepts MP4 & native iPhone .MOV, any aspect ratio, and any length (avoids strict Facebook REELS rejections)
  if (Array.isArray(platforms) && platforms.includes("facebook")) {
    outFd.append("facebook_media_type", "VIDEO");
  }
  if (fullText) {
    outFd.append("description", fullText);
    outFd.append("instagram_description", fullText);
    outFd.append("facebook_description", fullText);
    outFd.append("tiktok_title", fullText.slice(0, 2100));
  }
  platforms.forEach(p => outFd.append("platform[]", p));
  outFd.append("async_upload", "true");
}

async function formatUploadPostError(resp, profileUser, platforms) {
  const cleanUser = cleanUploadPostProfile(profileUser);
  let msg = "";
  try {
    const raw = await resp.text();
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        msg = String(parsed.message || parsed.error || "").trim();
      } catch (_e) {
        msg = raw.slice(0, 140).trim();
      }
    }
  } catch (_e) {}
  if (resp.status === 403 && platforms && platforms.includes("tiktok") && !msg) {
    return "Upload-Post 403: Re-authorize TikTok inside your Upload-Post Basic profile";
  }
  if (resp.status === 401 && !msg) return "Upload-Post 401: Check pasted API Key in Step 8";
  if (msg) return "Upload-Post (" + resp.status + " @" + cleanUser + "): " + msg.slice(0, 140);
  return "Upload-Post error " + resp.status + " for @" + cleanUser;
}

function extractLocalMediaClipId(urlOrId) {
  const s = String(urlOrId || "").trim();
  if (!s) return "";
  if (s.includes("/api/media/")) {
    return s.replace(/^.*\/api\/media\//, "").replace(/\.[a-z0-9]+$/i, "").split("?")[0].trim();
  }
  if (!/^https?:\/\//i.test(s)) {
    return s.replace(/\.[a-z0-9]+$/i, "").trim();
  }
  return "";
}

async function resolveVaultVideoBlobAndBackfillKv(env, chosenOrUrl) {
  const rawUrl = typeof chosenOrUrl === "string" ? chosenOrUrl : String((chosenOrUrl && chosenOrUrl.url) || "");
  const urlClipId = extractLocalMediaClipId(rawUrl);
  const mediaId = (chosenOrUrl && typeof chosenOrUrl === "object" && chosenOrUrl.mediaId)
    ? String(chosenOrUrl.mediaId).trim()
    : "";
  const objId = (chosenOrUrl && typeof chosenOrUrl === "object" && chosenOrUrl.id && (!rawUrl || rawUrl.includes("/api/media/")))
    ? String(chosenOrUrl.id).trim()
    : "";
  const candidates = Array.from(new Set([urlClipId, mediaId, objId].filter(Boolean)));
  if (!candidates.length) {
    return { isExternalUrl: /^https?:\/\//i.test(rawUrl), externalUrl: rawUrl, blob: null, fileName: "clip.mp4" };
  }
  let buf = null;
  let mime = "video/mp4";
  let matchedCid = "";
  if (env && env.HUB_KV) {
    for (const cid of candidates) {
      try {
        const kvRes = await env.HUB_KV.getWithMetadata("media_blob_" + cid, "arrayBuffer");
        if (kvRes && kvRes.value && kvRes.value.byteLength > 256) {
          buf = kvRes.value;
          matchedCid = cid;
          if (kvRes.metadata && kvRes.metadata.mime) mime = kvRes.metadata.mime;
          break;
        }
      } catch (_e) {}
    }
  }
  if (!buf) {
    for (const cid of candidates) {
      try {
        const cHit = await caches.default.match("https://launch-hub.internal/media/" + cid);
        if (cHit) {
          mime = cHit.headers.get("Content-Type") || "video/mp4";
          const cBuf = await cHit.arrayBuffer();
          if (cBuf && cBuf.byteLength > 256) {
            buf = cBuf;
            matchedCid = urlClipId || mediaId || cid;
            if (env && env.HUB_KV) {
              try {
                await env.HUB_KV.put("media_blob_" + matchedCid, buf, { metadata: { mime } });
              } catch (_e2) {}
            }
            break;
          }
        }
      } catch (_e) {}
    }
  }
  const finalClipId = matchedCid || urlClipId || mediaId || candidates[0];
  const ext = mime.toLowerCase().includes("webm") ? "webm" : (mime.toLowerCase().includes("quicktime") ? "mov" : "mp4");
  const cleanBlobMime = ext === "webm" ? "video/webm" : (ext === "mov" ? "video/quicktime" : "video/mp4");
  if (buf) {
    return { isExternalUrl: false, externalUrl: "", blob: new Blob([buf], { type: cleanBlobMime }), clipId: finalClipId, fileName: finalClipId + "." + ext };
  }
  return { isExternalUrl: false, externalUrl: "", blob: null, missingLocalClip: true, clipId: finalClipId, fileName: finalClipId + "." + ext };
}

async function backfillAllMediaVaultToKv(env, st) {
  if (!env || !env.HUB_KV || !st) return;
  const seen = new Set();
  const entries = [];
  if (Array.isArray(st.mediaVault)) {
    for (const item of st.mediaVault) {
      if (item) entries.push(extractLocalMediaClipId(item.url) || item.id);
    }
  }
  if (st.videoPlacements && typeof st.videoPlacements === "object") {
    for (const p of Object.values(st.videoPlacements)) {
      if (p) entries.push(extractLocalMediaClipId(p.mediaUrl) || p.mediaId);
    }
  }
  for (const rawCid of entries) {
    const cid = String(rawCid || "").trim();
    if (!cid || seen.has(cid)) continue;
    seen.add(cid);
    try {
      const existing = await env.HUB_KV.getWithMetadata("media_blob_" + cid, "stream");
      if (existing && existing.value) continue;
      const cHit = await caches.default.match("https://launch-hub.internal/media/" + cid);
      if (cHit) {
        const mime = cHit.headers.get("Content-Type") || "video/mp4";
        const buf = await cHit.arrayBuffer();
        if (buf && buf.byteLength > 256) {
          await env.HUB_KV.put("media_blob_" + cid, buf, { metadata: { mime } });
        }
      }
    } catch (_e) {}
  }
}

async function executeAutopilotPublish(env, st, forcedArmId, originBase) {
  const ap = st.autopilot || {};
  const arm = pickBanditWinner(st, forcedArmId);
  if (!arm) {
    return { ok: false, errorHint: "Turn on Autopilot for at least 1 app (e.g. kidsDesk or playRug) first" };
  }
  const appCfg = st.apps[arm.appId] || {};
  const baseUrl = (appCfg.url || arm.defaultUrl).replace(/\/+$/, "");
  const trackedLink = baseUrl + "/?" + (arm.openParam ? ("open=" + encodeURIComponent(arm.openParam) + "&") : "") + "ref=" + encodeURIComponent(arm.ref);
  const caption = arm.text.replace(/\{\{LINK\}\}/g, trackedLink);
  const platforms = mapPlatformNamesForApp(ap, arm.appId);
  const chosenVideo = findMatchedVideoForArm(st, arm);

  let publishedOk = false;
  let detail = "";
  let errorHint = "";
  const targetProfileUser = cleanUploadPostProfile(((ap.profileUsers && ap.profileUsers[arm.appId]) || ap.profileUser || ""));

  if (!targetProfileUser && !ap.webhookUrl) {
    errorHint = "Add Upload-Post Profile Username for " + arm.appName + " in Step 8 first";
  }

  if (ap.apiKey && targetProfileUser && platforms.length) {
    if (chosenVideo) {
      const resolvedVid = await resolveVaultVideoBlobAndBackfillKv(env, chosenVideo);
      if (resolvedVid.missingLocalClip) {
        errorHint = "Re-drop MP4 clip for '" + arm.label + "' once via Drop Clip so it saves inside HUB_KV";
        detail = "missing-kv-blob:" + resolvedVid.clipId;
      } else {
        const outFd = new FormData();
        appendUploadPostTextFields(outFd, targetProfileUser, caption, arm.appName + " — " + arm.label, platforms);
        if (resolvedVid.blob) {
          outFd.append("video", resolvedVid.blob, resolvedVid.fileName);
        } else {
          const videoPublicUrl = chosenVideo.url.startsWith("http")
            ? chosenVideo.url
            : (originBase || "https://launch.cryptobotman.workers.dev").replace(/\/+$/, "") + chosenVideo.url;
          outFd.append("video", videoPublicUrl);
        }
        const resp = await fetch("https://api.upload-post.com/api/upload", {
          method: "POST",
          headers: { "Authorization": "Apikey " + ap.apiKey },
          body: outFd
        });
        let respJson = null;
        if (resp.ok) {
          respJson = await resp.clone().json().catch(() => null);
        }
        publishedOk = resp.ok && !(respJson && respJson.success === false);
        detail = "upload-post-video:" + resp.status + ":@" + targetProfileUser + ":" + chosenVideo.id;
        if (!publishedOk) {
          errorHint = await formatUploadPostError(resp, targetProfileUser, platforms);
        }
      }
    } else if (!forcedArmId) {
      errorHint = "Host 1 matched MP4 video clip for " + arm.appName + " first so Autopilot posts real video";
    } else {
      const textPlats = platforms.filter(p => p === "facebook");
      if (textPlats.length && !arm.requiresExactVideo) {
        const resp = await fetch("https://api.upload-post.com/api/upload_text", {
          method: "POST",
          headers: {
            "Authorization": "Apikey " + ap.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user: targetProfileUser,
            title: caption,
            platform: textPlats
          })
        });
        publishedOk = resp.ok;
        detail = "upload-post-text:" + resp.status + ":@" + targetProfileUser;
        if (!resp.ok) errorHint = await formatUploadPostError(resp, targetProfileUser, textPlats);
      } else {
        errorHint = "Attach or record an MP4 clip for '" + arm.label + "' before posting";
      }
    }
  }

  if (ap.webhookUrl && /^https:\/\//i.test(ap.webhookUrl) && (chosenVideo || forcedArmId)) {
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
      appId: arm.appId,
      label: arm.label,
      videoId: chosenVideo ? chosenVideo.id : "",
      detail: detail
    });
    await saveHubState(env, st);
  }

  return { ok: publishedOk, armId: arm.armId, label: arm.label, videoId: chosenVideo ? chosenVideo.id : "", detail: detail || "no_credentials_or_media", errorHint };
}

export default {
  async scheduled(_event, env, _ctx) {
    const st = await loadHubState(env);
    const ap = st.autopilot || {};
    const anyAppOn = ["kidsdesk", "playrug", "backroom", "studio"].some(id => isAppAutopilotEnabled(st, id));
    if (!ap.enabled || !anyAppOn) return;

    const now = Date.now();
    if (ap.lastAutoPostAt && (now - ap.lastAutoPostAt) < 20 * 3600 * 1000) return;

    if (ap.cadence !== "daily") {
      const dayUtc = new Date(now).getUTCDay(); // Mon=1, Wed=3, Fri=5
      if (dayUtc !== 1 && dayUtc !== 3 && dayUtc !== 5) return;
    }

    await executeAutopilotPublish(env, st, null, "https://launch.cryptobotman.workers.dev");
  },

  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);

    if ((url.pathname === "/boss" || url.pathname === "/boss/" || url.pathname === "/boss.html" || url.pathname === "/giveaways" || url.pathname === "/giveaways/" || url.pathname === "/giveaways.html") && request.method === "GET") {
      return new Response("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover\" />\n  <title>The Boss \u2014 kidsDesk, playRug, backRoom &amp; Dr. Dirt</title>\n  <meta name=\"robots\" content=\"noindex, nofollow, noarchive\" />\n  <meta name=\"theme-color\" content=\"#14110c\" />\n  <meta name=\"apple-mobile-web-app-capable\" content=\"yes\" />\n  <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\" />\n  <meta name=\"apple-mobile-web-app-title\" content=\"The Boss\" />\n  <link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/giveaways-apple-touch-icon.png\" />\n  <link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/giveaways-icon-192.png\" />\n  <link rel=\"manifest\" href=\"/boss-manifest.json\" />\n  <style>\n    :root {\n      --bg: #14110c;\n      --surface: #221c13;\n      --surface-2: #2b2318;\n      --bar: #1d1810;\n      --border: #3a3020;\n      --border-hi: #5a4a30;\n      --gold: #f7cf6a;\n      --gold-dim: #d6af4f;\n      --text: #f1e9d8;\n      --muted: #b6a98c;\n      --sub: #d5c9ae;\n      --green-bg: #1f3322;\n      --green-bd: #4f8f5a;\n      --green-tx: #cdeccf;\n      --red-bg: #2a1712;\n      --red-bd: #c8553d;\n      --red-tx: #ffb4a3;\n      --amber-bg: #2d2210;\n      --amber-bd: #d99b38;\n    }\n    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }\n    html, body { margin: 0; padding: 0; overflow-x: hidden; }\n    body {\n      font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif;\n      font-size: 16px;\n      line-height: 1.45;\n      background: var(--bg);\n      color: var(--text);\n      min-height: 100vh;\n      padding-bottom: calc(82px + env(safe-area-inset-bottom, 0px));\n    }\n    [hidden] { display: none !important; }\n    button, input, select, textarea { font: inherit; color: inherit; }\n    button { cursor: pointer; }\n    h1, h2, h3 {\n      font-family: Georgia, \"Palatino Linotype\", \"Book Antiqua\", serif;\n      font-weight: 700;\n      margin: 0;\n      line-height: 1.18;\n    }\n\n    /* Striped Cat-in-the-Hat accent ribbon at very top */\n    .hat-ribbon {\n      height: 5px;\n      background: repeating-linear-gradient(-45deg, #c81e1e 0px, #c81e1e 12px, #f7cf6a 12px, #f7cf6a 24px);\n    }\n\n    /* Sticky Top Header \u2014 Responsive 1-row on tablet/desktop, clean 2-row on iPhone portrait with zero overlap */\n    .top {\n      position: sticky;\n      top: 0;\n      z-index: 20;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      flex-wrap: wrap;\n      gap: 8px 10px;\n      padding: calc(9px + env(safe-area-inset-top, 0px)) 14px 10px;\n      background: rgba(29, 24, 16, 0.96);\n      backdrop-filter: blur(8px);\n      border-bottom: 1px solid var(--border);\n    }\n    .brand-wrap {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      min-width: 0;\n      flex: 1 1 auto;\n      overflow: hidden;\n    }\n    .orbie-avatar {\n      width: 42px;\n      height: 42px;\n      border-radius: 12px;\n      border: 1.5px solid var(--gold);\n      object-fit: cover;\n      flex-shrink: 0;\n      max-width: 100%;\n      background: #2b2318;\n      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);\n    }\n    .brand { min-width: 0; flex: 1; overflow: hidden; }\n    .brand-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      min-width: 0;\n    }\n    .brand h1 { font-size: 1.22rem; color: var(--gold); white-space: nowrap; }\n    .brand-title-grp { display: flex; align-items: center; gap: 7px; min-width: 0; }\n    .hub-back-pill {\n      display: inline-flex;\n      align-items: center;\n      gap: 3px;\n      font-family: -apple-system, BlinkMacSystemFont, sans-serif;\n      font-size: 0.72rem;\n      font-weight: 800;\n      padding: 3px 9px;\n      border-radius: 999px;\n      border: 1px solid var(--gold);\n      background: #2b2213;\n      color: var(--gold);\n      text-decoration: none;\n      white-space: nowrap;\n      flex-shrink: 0;\n    }\n    .hub-back-pill:active { transform: scale(0.96); }\n    .sync-dot {\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n      font-family: -apple-system, BlinkMacSystemFont, sans-serif;\n      font-size: 0.68rem;\n      font-weight: 800;\n      padding: 2px 8px;\n      border-radius: 999px;\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      color: var(--muted);\n      white-space: nowrap;\n      flex-shrink: 0;\n    }\n    .sync-dot.live { border-color: var(--green-bd); color: #9fd9a6; background: #19291c; }\n    .brand-sub {\n      display: block;\n      font-size: 0.76rem;\n      color: var(--muted);\n      font-weight: 700;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .top-actions {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n      flex-shrink: 0;\n    }\n    @media (max-width: 560px) {\n      .top {\n        padding-left: 12px;\n        padding-right: 12px;\n        gap: 8px;\n      }\n      .brand-wrap {\n        flex: 1 1 100%;\n      }\n      .top-actions {\n        flex: 1 1 100%;\n        display: grid;\n        grid-template-columns: repeat(3, minmax(0, 1fr));\n        gap: 7px;\n      }\n      .top-actions .pill-btn {\n        justify-content: center;\n        width: 100%;\n        padding: 7px 8px;\n        font-size: 0.8rem;\n      }\n    }\n    .pill-btn {\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      color: var(--text);\n      border-radius: 999px;\n      padding: 7px 11px;\n      font-size: 0.78rem;\n      font-weight: 800;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n      white-space: nowrap;\n      transition: transform 0.1s ease, border-color 0.15s ease;\n    }\n    .pill-btn:active { transform: scale(0.97); }\n    .pill-btn.gold {\n      background: var(--gold);\n      border-color: var(--gold);\n      color: #231a0c;\n    }\n    .pill-btn.post-btn {\n      background: #2b1f14;\n      border-color: #f6ad55;\n      color: #fbd38d;\n    }\n    .pill-btn.timer-on {\n      background: var(--green-bg);\n      border-color: #6fbf7a;\n      color: #9fd9a6;\n    }\n\n    main {\n      max-width: 780px;\n      margin: 0 auto;\n      padding: 12px 14px 28px;\n    }\n\n    /* Live Ecosystem Pulse Bar */\n    .pulse-grid {\n      display: grid;\n      grid-template-columns: repeat(3, minmax(0, 1fr));\n      gap: 8px;\n      margin-bottom: 12px;\n    }\n    .pulse-card {\n      background: var(--surface);\n      border: 1px solid var(--border);\n      border-radius: 13px;\n      padding: 8px 9px;\n      text-align: left;\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n      min-width: 0;\n    }\n    .pulse-card.warn {\n      border-color: var(--amber-bd);\n      background: var(--amber-bg);\n    }\n    .pulse-card.alert {\n      border-color: var(--red-bd);\n      background: var(--red-bg);\n    }\n    .pulse-lbl {\n      font-size: 0.66rem;\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.03em;\n      color: var(--muted);\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .pulse-val {\n      font-size: 0.82rem;\n      font-weight: 800;\n      color: var(--text);\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .pulse-card.warn .pulse-val { color: #fbd38d; }\n    .pulse-card.alert .pulse-val { color: var(--red-tx); }\n\n    /* Day Navigation & Meter */\n    .dayhead {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      margin-bottom: 10px;\n    }\n    .dayhead .nav {\n      width: 42px;\n      height: 42px;\n      border-radius: 50%;\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      font-size: 21px;\n      flex-shrink: 0;\n    }\n    .dayhead .what { flex: 1; text-align: center; min-width: 0; }\n    .dayhead h2 { font-size: 1.28rem; color: var(--text); }\n    .dayhead .when { color: var(--muted); font-weight: 700; font-size: 0.85rem; }\n    .to-today {\n      display: block;\n      margin: 0 auto 10px;\n      border: 1px solid var(--gold);\n      color: var(--gold);\n      background: transparent;\n      border-radius: 999px;\n      padding: 5px 15px;\n      font-weight: 800;\n      font-size: 0.82rem;\n    }\n\n    .meter {\n      background: var(--surface);\n      border: 1px solid var(--border);\n      border-radius: 14px;\n      padding: 10px 12px;\n      margin-bottom: 12px;\n    }\n    .meter.over { border-color: var(--amber-bd); }\n    .meter .row {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      flex-wrap: wrap;\n      gap: 6px;\n      font-weight: 800;\n      font-size: 0.86rem;\n    }\n    .meter .hrs-badge {\n      color: var(--gold);\n      background: #2d2518;\n      padding: 2px 9px;\n      border-radius: 999px;\n      font-size: 0.8rem;\n    }\n    .meter .bar {\n      height: 10px;\n      border-radius: 999px;\n      background: var(--border);\n      overflow: hidden;\n      margin-top: 7px;\n    }\n    .meter .bar div {\n      height: 100%;\n      background: linear-gradient(90deg, #6fbf7a, #f7cf6a);\n      width: 0%;\n      transition: width 0.25s ease;\n    }\n\n    .surge-banner {\n      background: var(--amber-bg);\n      border: 1.5px solid var(--amber-bd);\n      border-radius: 14px;\n      padding: 10px 12px;\n      margin-bottom: 12px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      flex-wrap: wrap;\n      gap: 8px;\n    }\n    .surge-banner p {\n      margin: 0;\n      font-size: 0.85rem;\n      color: #fde68a;\n      font-weight: 700;\n      flex: 1;\n      min-width: 200px;\n    }\n\n    .win {\n      text-align: center;\n      background: var(--green-bg);\n      border: 1px solid var(--green-bd);\n      color: var(--green-tx);\n      border-radius: 14px;\n      padding: 11px 12px;\n      font-weight: 800;\n      font-size: 0.92rem;\n      margin-bottom: 12px;\n    }\n\n    .late {\n      border: 2px solid var(--red-bd);\n      background: var(--red-bg);\n      border-radius: 16px;\n      padding: 10px 11px 4px;\n      margin-bottom: 14px;\n    }\n    .late h3 { color: var(--red-tx); font-size: 1.02rem; margin-bottom: 3px; }\n    .late > p { margin: 0 0 8px; color: #e9c3b8; font-size: 0.83rem; }\n\n    .live-box {\n      border: 1.5px solid #d99b38;\n      background: #241b10;\n      border-radius: 16px;\n      padding: 10px 11px 4px;\n      margin-bottom: 14px;\n    }\n    .live-box-head {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-bottom: 6px;\n    }\n    .live-box h3 { color: #fbd38d; font-size: 1.0rem; }\n    .live-box > p { margin: 0 0 8px; color: var(--sub); font-size: 0.82rem; }\n\n    .section-divider {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      margin: 12px 2px 8px;\n      font-size: 0.76rem;\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      color: var(--muted);\n    }\n\n    /* Task Cards (faithful to /work/ work.css) */\n    .task {\n      --c: #f7cf6a;\n      display: grid;\n      grid-template-columns: auto 1fr;\n      gap: 4px 11px;\n      background: var(--surface);\n      border: 1px solid var(--border);\n      border-left: 6px solid var(--c);\n      border-radius: 14px;\n      padding: 11px 12px;\n      margin-bottom: 10px;\n    }\n    .task.done { opacity: 0.66; }\n    .task.done .title { text-decoration: line-through; }\n    .check {\n      width: 34px;\n      height: 34px;\n      border-radius: 9px;\n      border: 2px solid var(--c);\n      background: transparent;\n      display: grid;\n      place-items: center;\n      font-size: 19px;\n      font-weight: 900;\n      color: #14110c;\n      margin-top: 2px;\n      padding: 0;\n    }\n    .task.done .check, .sub.done .box { background: var(--c); }\n    .task .info { min-width: 0; }\n    .task-meta-top {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      flex-wrap: wrap;\n    }\n    .task .tag {\n      display: inline-block;\n      font-size: 0.71rem;\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.05em;\n      color: var(--c);\n    }\n    .task .mins {\n      font-size: 0.77rem;\n      font-weight: 800;\n      color: var(--muted);\n      background: #2d2518;\n      border-radius: 999px;\n      padding: 2px 9px;\n      white-space: nowrap;\n    }\n    .task .mins.logged {\n      color: #9fd9a6;\n      border: 1px solid #3d6e46;\n    }\n    .task .title {\n      font-weight: 800;\n      font-size: 1.01rem;\n      margin: 3px 0 2px;\n      color: var(--text);\n    }\n    .task .line {\n      color: var(--sub);\n      font-size: 0.89rem;\n      margin: 0;\n      word-break: break-word;\n    }\n    .task .from {\n      color: var(--red-tx);\n      font-size: 0.76rem;\n      font-weight: 800;\n    }\n    .task .from.moved { color: #9fb7d6; }\n\n    .task-btns {\n      grid-column: 2;\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n      margin-top: 7px;\n    }\n    .tbtn {\n      border: 1px solid var(--border-hi);\n      color: var(--sub);\n      background: transparent;\n      border-radius: 999px;\n      padding: 4px 11px;\n      font-weight: 800;\n      font-size: 0.8rem;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n    }\n    .tbtn.how {\n      border-color: var(--c);\n      color: var(--c);\n    }\n    .tbtn.post-now {\n      background: var(--gold);\n      border-color: var(--gold);\n      color: #231a0c;\n    }\n    .tbtn.timer-active {\n      background: var(--green-bg);\n      border-color: #6fbf7a;\n      color: #9fd9a6;\n    }\n    .tbtn.danger {\n      border-color: #8b3a2b;\n      color: var(--red-tx);\n    }\n\n    .subs {\n      grid-column: 1 / -1;\n      list-style: none;\n      margin: 7px 0 0;\n      padding: 0;\n    }\n    .sub {\n      display: flex;\n      gap: 10px;\n      align-items: flex-start;\n      padding: 6px 0;\n      border-top: 1px dashed var(--border);\n      font-size: 0.89rem;\n      cursor: pointer;\n    }\n    .sub .box {\n      flex: none;\n      width: 23px;\n      height: 23px;\n      border-radius: 6px;\n      border: 2px solid var(--c);\n      display: grid;\n      place-items: center;\n      font-size: 13px;\n      font-weight: 900;\n      color: #14110c;\n    }\n    .sub.done span:last-child { text-decoration: line-through; opacity: 0.6; }\n\n    .task-note-box {\n      grid-column: 1 / -1;\n      margin-top: 7px;\n      padding-top: 7px;\n      border-top: 1px dashed var(--border);\n    }\n    .task-note-box textarea {\n      width: 100%;\n      background: #16120d;\n      border: 1px solid var(--border-hi);\n      border-radius: 10px;\n      padding: 8px 10px;\n      font-size: 0.85rem;\n      color: var(--text);\n      resize: vertical;\n      min-height: 54px;\n    }\n    .task-note-saved {\n      grid-column: 2;\n      margin-top: 5px;\n      font-size: 0.81rem;\n      color: #e9d8a6;\n      background: #1a150e;\n      border-left: 3px solid var(--gold);\n      padding: 5px 9px;\n      border-radius: 6px;\n      white-space: pre-wrap;\n    }\n\n    /* Panels & Forms */\n    .panel {\n      background: var(--surface);\n      border: 1px solid var(--border);\n      border-radius: 14px;\n      padding: 13px 14px;\n      margin-bottom: 12px;\n    }\n    .panel h2 { font-size: 1.12rem; margin-bottom: 6px; color: var(--gold); }\n    .panel h3 { font-size: 0.98rem; margin-bottom: 6px; color: var(--text); }\n    .panel p { margin: 0 0 8px; color: var(--sub); font-size: 0.88rem; }\n\n    .field { display: block; font-weight: 800; font-size: 0.84rem; margin: 9px 0; color: var(--sub); }\n    .field input, .field select, .field textarea {\n      display: block;\n      width: 100%;\n      margin-top: 4px;\n      padding: 9px 11px;\n      border-radius: 10px;\n      border: 1px solid var(--border-hi);\n      background: #14110c;\n      color: var(--text);\n      font-size: 0.92rem;\n    }\n    .row-2 {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 8px;\n    }\n    @media (max-width: 520px) {\n      .row-2 { grid-template-columns: 1fr; }\n    }\n\n    .btn {\n      border: 1px solid var(--gold);\n      border-radius: 999px;\n      padding: 9px 17px;\n      font-weight: 800;\n      font-size: 0.86rem;\n      background: var(--gold);\n      color: #241b0c;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n    }\n    .btn.secondary {\n      background: var(--surface-2);\n      border-color: var(--border-hi);\n      color: var(--text);\n    }\n    .btn.green {\n      background: #3d7a47;\n      border-color: #5ca368;\n      color: #ffffff;\n    }\n    .btn.ghost {\n      background: transparent;\n      border-color: var(--red-bd);\n      color: var(--red-tx);\n    }\n\n    /* Segmented Sub-tabs */\n    .seg-bar {\n      display: flex;\n      gap: 6px;\n      flex-wrap: wrap;\n      margin-bottom: 12px;\n    }\n    .seg-btn {\n      flex: 1;\n      min-width: 105px;\n      padding: 8px 10px;\n      border-radius: 11px;\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      color: var(--muted);\n      font-size: 0.8rem;\n      font-weight: 800;\n      text-align: center;\n    }\n    .seg-btn.on {\n      background: var(--gold);\n      border-color: var(--gold);\n      color: #231a0c;\n    }\n\n    /* Calendar */\n    .cal-head {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      margin-bottom: 10px;\n    }\n    .cal-head h2 { font-size: 1.22rem; color: var(--gold); }\n    .cal-head button {\n      width: 40px;\n      height: 40px;\n      border-radius: 50%;\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      font-size: 20px;\n    }\n    .cal {\n      display: grid;\n      grid-template-columns: repeat(7, minmax(0, 1fr));\n      gap: 4px;\n    }\n    .cal .dow {\n      text-align: center;\n      font-size: 0.72rem;\n      font-weight: 800;\n      color: var(--muted);\n      padding-bottom: 3px;\n    }\n    .cal .cell {\n      min-height: 62px;\n      border-radius: 10px;\n      background: var(--surface);\n      border: 1px solid var(--border);\n      padding: 4px 5px;\n      text-align: left;\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      gap: 2px;\n    }\n    .cal .cell.off { background: transparent; border-color: transparent; }\n    .cal .cell .n { font-weight: 800; font-size: 0.82rem; }\n    .cal .cell .dots { display: flex; flex-wrap: wrap; gap: 2px; }\n    .cal .cell .dots i { width: 6px; height: 6px; border-radius: 50%; display: block; }\n    .cal .cell.today { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold); }\n    .cal .cell.all { background: var(--green-bg); border-color: var(--green-bd); }\n    .cal .cell.missed { background: var(--red-bg); border-color: var(--red-bd); }\n    .cal .cell .hrs-mini {\n      font-size: 0.66rem;\n      font-weight: 800;\n      color: var(--gold);\n    }\n    .cal .cell .tick {\n      font-size: 0.66rem;\n      font-weight: 800;\n      color: #9fd9a6;\n    }\n    .legend {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px 13px;\n      margin-top: 12px;\n      font-size: 0.8rem;\n      color: var(--sub);\n    }\n    .legend i {\n      display: inline-block;\n      width: 9px;\n      height: 9px;\n      border-radius: 50%;\n      margin-right: 5px;\n    }\n\n    /* Hours Dashboard */\n    .kpi-grid {\n      display: grid;\n      grid-template-columns: repeat(3, minmax(0, 1fr));\n      gap: 8px;\n      margin-bottom: 12px;\n    }\n    .kpi-box {\n      background: var(--surface);\n      border: 1px solid var(--border);\n      border-radius: 13px;\n      padding: 10px 11px;\n    }\n    .kpi-box .lbl { font-size: 0.72rem; color: var(--muted); font-weight: 800; text-transform: uppercase; }\n    .kpi-box .big { font-size: 1.25rem; font-weight: 900; color: var(--gold); margin-top: 2px; }\n    .kpi-box .sub { font-size: 0.74rem; color: var(--sub); }\n\n    .bars-wrap {\n      display: grid;\n      grid-template-columns: repeat(14, minmax(0, 1fr));\n      gap: 5px;\n      align-items: end;\n      height: 136px;\n      padding: 14px 4px 4px;\n      border-bottom: 1px solid var(--border);\n    }\n    .bar-col {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: flex-end;\n      height: 100%;\n      gap: 4px;\n      min-width: 0;\n    }\n    .bar-fill {\n      width: 100%;\n      max-width: 22px;\n      border-radius: 5px 5px 2px 2px;\n      background: linear-gradient(180deg, #f7cf6a, #b7892e);\n      min-height: 3px;\n    }\n    .bar-fill.hit { background: linear-gradient(180deg, #7ed98a, #43824d); }\n    .bar-lbl { font-size: 0.63rem; color: var(--muted); font-weight: 700; white-space: nowrap; }\n    .bar-val { font-size: 0.62rem; color: var(--sub); font-weight: 800; }\n\n    /* Needs & Guide links */\n    .need {\n      display: flex;\n      gap: 10px;\n      padding: 8px 0;\n      border-top: 1px dashed var(--border);\n      cursor: pointer;\n    }\n    .need:first-of-type { border-top: 0; }\n    .need .box {\n      flex: none;\n      width: 25px;\n      height: 25px;\n      border-radius: 7px;\n      border: 2px solid #6fbf7a;\n      display: grid;\n      place-items: center;\n      font-weight: 900;\n      color: #14110c;\n    }\n    .need.done .box { background: #6fbf7a; }\n    .need .name { font-weight: 800; font-size: 0.9rem; }\n    .need .note { display: block; color: var(--muted); font-size: 0.82rem; }\n\n    .guide-link {\n      width: 100%;\n      text-align: left;\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      border: 0;\n      border-top: 1px dashed var(--border);\n      background: transparent;\n      padding: 10px 0;\n    }\n    .guide-link:first-of-type { border-top: 0; }\n    .guide-link i { width: 11px; height: 11px; border-radius: 50%; flex: none; }\n    .guide-link b { flex: 1; font-size: 0.92rem; }\n    .guide-link small { color: var(--muted); }\n\n    /* Toggle Switch Row */\n    .switch-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 9px 0;\n      border-top: 1px dashed var(--border);\n    }\n    .switch-row:first-of-type { border-top: 0; }\n    .toggle-pill {\n      min-width: 64px;\n      padding: 6px 12px;\n      border-radius: 999px;\n      border: 1px solid var(--border-hi);\n      background: #16120d;\n      color: var(--muted);\n      font-weight: 900;\n      font-size: 0.78rem;\n    }\n    .toggle-pill.on {\n      background: var(--green-bg);\n      border-color: #6fbf7a;\n      color: #9fd9a6;\n    }\n\n    /* Slide-Over Full Sheet (Guides, Direct Post Composer, Custom Task Modal) */\n    .sheet {\n      position: fixed;\n      inset: 0;\n      z-index: 50;\n      background: var(--bg);\n      overflow-y: auto;\n      -webkit-overflow-scrolling: touch;\n    }\n    .sheet-bar {\n      position: sticky;\n      top: 0;\n      z-index: 5;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      background: var(--bar);\n      border-bottom: 1px solid var(--border);\n      padding: calc(9px + env(safe-area-inset-top, 0px)) 14px 9px;\n    }\n    .sheet-bar .close {\n      border: 1px solid var(--border-hi);\n      background: var(--surface);\n      border-radius: 999px;\n      padding: 6px 14px;\n      font-weight: 800;\n      font-size: 0.85rem;\n    }\n    .sheet-body {\n      --c: #f7cf6a;\n      max-width: 760px;\n      margin: 0 auto;\n      padding: 16px 16px 80px;\n    }\n    .sheet-body .tag {\n      color: var(--c);\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      font-size: 0.78rem;\n    }\n    .sheet-body h2 { font-size: 1.45rem; margin: 4px 0 6px; color: var(--text); }\n    .sheet-body .meta { color: var(--muted); font-weight: 700; font-size: 0.86rem; margin-bottom: 12px; }\n    .sheet-body h3 { font-size: 1.05rem; color: var(--c); margin: 16px 0 6px; }\n    .sheet-body ol, .sheet-body ul { padding-left: 1.3em; margin: 0; }\n    .sheet-body li { margin: 6px 0; color: var(--text); font-size: 0.92rem; }\n    .sheet-body .why {\n      background: var(--surface);\n      border-left: 4px solid var(--c);\n      border-radius: 8px;\n      padding: 10px 12px;\n      color: var(--sub);\n      font-size: 0.91rem;\n    }\n    .sheet-body .stop li::marker { color: #ff8f76; }\n    .sheet-body .good li::marker { color: #8fd69a; }\n    .sheet-body .note {\n      background: #2d2518;\n      border-radius: 10px;\n      padding: 10px 12px;\n      margin-top: 12px;\n      font-size: 0.88rem;\n      color: var(--sub);\n    }\n    .sheet-body .src { color: #8f846c; font-size: 0.8rem; margin-top: 18px; }\n\n    /* Platform check pills inside Direct Post Composer */\n    .plat-grid {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 7px;\n      margin: 6px 0 10px;\n    }\n    .plat-chip {\n      padding: 7px 12px;\n      border-radius: 999px;\n      border: 1px solid var(--border-hi);\n      background: #16120d;\n      color: var(--muted);\n      font-size: 0.8rem;\n      font-weight: 800;\n    }\n    .plat-chip.on {\n      background: #2b2213;\n      border-color: var(--gold);\n      color: var(--gold);\n    }\n\n    /* Bottom Navigation Bar (5 Tabs) */\n    .tabs {\n      position: fixed;\n      left: 0;\n      right: 0;\n      bottom: 0;\n      z-index: 30;\n      display: grid;\n      grid-template-columns: repeat(5, 1fr);\n      background: rgba(29, 24, 16, 0.97);\n      backdrop-filter: blur(8px);\n      border-top: 1px solid var(--border);\n      padding-bottom: env(safe-area-inset-bottom, 0px);\n    }\n    .tabs button {\n      border: 0;\n      background: transparent;\n      padding: 7px 2px 8px;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 2px;\n      font-size: 18px;\n      color: var(--muted);\n    }\n    .tabs button span { font-size: 0.7rem; font-weight: 800; }\n    .tabs button.on { color: var(--gold); }\n\n    /* Toast */\n    .toast {\n      position: fixed;\n      left: 50%;\n      bottom: calc(80px + env(safe-area-inset-bottom, 0px));\n      transform: translateX(-50%) translateY(18px);\n      background: var(--gold);\n      color: #1f170a;\n      font-weight: 900;\n      font-size: 0.82rem;\n      padding: 8px 16px;\n      border-radius: 999px;\n      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);\n      opacity: 0;\n      pointer-events: none;\n      transition: all 0.2s ease;\n      z-index: 80;\n      max-width: 90vw;\n      text-align: center;\n    }\n    .toast.show {\n      opacity: 1;\n      transform: translateX(-50%) translateY(0);\n    }\n  </style>\n</head>\n<body>\n  <div class=\"hat-ribbon\"></div>\n\n  <header class=\"top\">\n    <div class=\"brand-wrap\">\n      <img id=\"bossHeroIcon\" src=\"/giveaways-apple-touch-icon.png\" alt=\"Orbie in Cat-in-the-Hat striped top hat\" class=\"orbie-avatar\" />\n      <div class=\"brand\">\n        <div class=\"brand-row\">\n          <div class=\"brand-title-grp\">\n            <h1>The Boss</h1>\n            <a href=\"/\" id=\"btnBackToLaunchHub\" class=\"hub-back-pill\" title=\"Back to Launch Hub\">\u2190 Hub</a>\n          </div>\n          <span id=\"syncBadge\" class=\"sync-dot\">Local</span>\n        </div>\n        <span id=\"brandSub\" class=\"brand-sub\">kidsDesk \u00b7 playRug \u00b7 backRoom</span>\n      </div>\n    </div>\n    <div class=\"top-actions\">\n      <button type=\"button\" id=\"btnTopPost\" class=\"pill-btn post-btn\" title=\"Post Ad or Giveaway Directly\">\n        <span>\ud83d\ude80</span><span>Post</span>\n      </button>\n      <button type=\"button\" id=\"btnTopAddJob\" class=\"pill-btn gold\" title=\"Add Custom Job\">\n        <span>\uff0b</span><span>Job</span>\n      </button>\n      <button type=\"button\" id=\"btnTopTimer\" class=\"pill-btn\" title=\"Start or Pause Work Timer\">\n        <span id=\"topTimerLbl\">\u25b6 Timer</span>\n      </button>\n    </div>\n  </header>\n\n  <main id=\"main\"></main>\n\n  <nav class=\"tabs\" id=\"bottomTabs\" aria-label=\"Sections\">\n    <button type=\"button\" data-tab=\"today\" class=\"on\">\u2611<span>Today</span></button>\n    <button type=\"button\" data-tab=\"calendar\">\ud83d\udcc5<span>Calendar</span></button>\n    <button type=\"button\" data-tab=\"hours\">\u23f1<span>Hours</span></button>\n    <button type=\"button\" data-tab=\"guides\">\ud83d\udcd6<span>Guides</span></button>\n    <button type=\"button\" data-tab=\"settings\">\u2699<span>Settings</span></button>\n  </nav>\n\n  <!-- Slide-Over Sheet for How-To Guides, Direct Post Studio & Add/Edit Job -->\n  <div class=\"sheet\" id=\"sheet\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"sheet-title\">\n    <div class=\"sheet-bar\">\n      <button type=\"button\" class=\"close\" id=\"sheet-close\">\u2039 Back</button>\n      <span id=\"sheet-kind-label\" style=\"font-size:0.78rem;font-weight:800;color:#b6a98c;\">Guide</span>\n    </div>\n    <article class=\"sheet-body\" id=\"sheet-body\"></article>\n  </div>\n\n  <div id=\"bossToast\" class=\"toast\">Saved</div>\n\n  <!-- Original Dr. Dirt Soil & Culture Guides + 365-Day Plan (Track 2) -->\n  <script>\n// The Boss: how-to guides, part A (LAB, PNSB, WCA and its vinegar).\n// Steps follow Dr. Dirt's own printed guides (LAB, PNSB and WCA Brew &\n// Culture guides) and UH CTAHR SA-8 / SA-10, with Hawaii-heat timings.\nwindow.BOSS_GUIDES = window.BOSS_GUIDES || {};\nObject.assign(window.BOSS_GUIDES, {\n  'lab-capture': {\n    proc: 'lab',\n    title: 'LAB stage 1: catch wild LAB in rice rinse water',\n    time: '15 minutes today, then 2\\u20135 days of waiting',\n    why: 'Lactic acid bacteria live on rice and in the air. The cloudy rinse water feeds them, they sour it, and the milk stage later picks them out from everything else. Nothing is bought: the bacteria are your own.',\n    need: [\n      'About 1 cup (200 g) uncooked white rice (any plain white rice)',\n      '2 cups chlorine-free water (rain or catchment water, or tap water left open 24 hours)',\n      'A clean 1 qt (1 L) glass jar, paper towel or cloth, rubber band, tape and marker',\n    ],\n    steps: [\n      'Wash the jar in hot soapy water, rinse well and let it air-dry.',\n      'Put the rice in a bowl, pour on about 1 cup of the water and swirl it with your hand for 20 seconds until the water turns milky.',\n      'Pour the cloudy water into the jar. Do it again with a second cup of water. Keep only these first two cloudy rinses. (Cook and eat the rice, or save it for the IMO box.)',\n      'The jar should be about 2/3 full or less. Leave the rest as air space.',\n      'Cover the mouth with paper towel and a rubber band. Never a lid: gas has to get out.',\n      'Label it: \"LAB rice rinse\" and today\\u2019s date.',\n      'Set it somewhere still, out of direct sun, at room temperature (a shelf inside, not the lanai in afternoon sun).',\n    ],\n    good: [\n      'In Hawaii heat it usually turns in 2\\u20133 days (cooler weeks up to 5): a mild sour smell, like light pickles.',\n      'The water splits: a thin floating layer or mat on top, cloudy liquid below.',\n    ],\n    stop: [\n      'Rotten, poop-like, vomit-like or solvent smell: throw it out and start again.',\n      'Pink, orange, green, blue, gray or black growth, or fuzzy mold.',\n    ],\n    store: 'It stays on the shelf until the milk stage. Do not shake or stir it.',\n    next: 'Milk stage in 2\\u20135 days (the Boss puts it on your list). If it is not sour yet that day, leave it one more day and tick the box when you do it.',\n    sources: ['Your LAB Brew &amp; Culture Guide p.1', 'UH CTAHR SA-8 Lactic Acid Bacteria', 'Tropical Roots Maui (heat speeds both stages)'],\n  },\n\n  'lab-milk': {\n    proc: 'lab',\n    title: 'LAB stage 2: feed the catch to milk (1 to 10)',\n    time: '15 minutes, then 3\\u20135 days',\n    why: 'Milk sugar feeds the lactic acid bacteria, and their acid lets them win over the other microbes. When it works, the milk splits into curds on top and a clear yellow liquid below: that yellow liquid is your LAB.',\n    need: [\n      'The soured rice-rinse jar from stage 1',\n      'Store-bought pasteurized whole milk (not spoiled; a plain ingredient, not a culture)',\n      'A second clean 1 qt (1 L) jar, measuring cup, paper towel, rubber band, tape and marker',\n    ],\n    steps: [\n      'Check the rice-rinse jar: it should smell mildly sour with a mat on top. If it smells rotten, stop and throw it out.',\n      'Do not stir. Spoon the floating mat off and throw it away. Keep only the cloudy liquid under it.',\n      'Measure 1 part of that cloudy liquid to 10 parts milk. Example: 2 Tbsp (30 mL) liquid + 1\\u00bc cups (300 mL) milk. For a full jar: 60 mL + 600 mL.',\n      'Pour both into the clean jar. Fill no more than 2/3 full.',\n      'Cover with paper towel and a rubber band. No lid.',\n      'Label: \"LAB milk\" with today\\u2019s date and the batch number from the Boss.',\n      'Keep it still, at room temperature, out of direct light.',\n    ],\n    good: [\n      'In 3\\u20135 days white curds float on top and a clear yellow liquid sits underneath.',\n      'Sour, clean smell like yogurt or sour cream.',\n    ],\n    stop: [\n      'It never separates, or smells rotten, rancid or like sewage.',\n      'Pink, orange, green, blue, gray or black spots, fuzz, or a dry wrinkled skin.',\n      'Stringy, rope-like slime.',\n    ],\n    store: 'Shelf, still and covered, until straining day.',\n    next: 'Strain in 3\\u20135 days.',\n    sources: ['Your LAB Brew &amp; Culture Guide p.1\\u20132', 'UH CTAHR SA-8'],\n  },\n\n  'lab-strain': {\n    proc: 'lab',\n    title: 'Strain the LAB and put it in the fridge',\n    time: '20 minutes',\n    why: 'The yellow liquid is the culture. The curds have done their job. Cold slows the bacteria down so they keep for months.',\n    need: [\n      'The separated milk jar',\n      'pH strips (narrow range) or a calibrated pH meter',\n      'Fine strainer, funnel, clean plastic bottle with a cap, label, gloves',\n    ],\n    steps: [\n      'Look first: curds on top, clear yellow liquid below, no colored spots or fuzz.',\n      'Smell safely: outdoors, jar at arm\\u2019s length, wave the air toward you once. It should be clean and sour.',\n      'Dip a pH strip into the yellow liquid (tilt the jar, do not stir the curds in). It must read 4.6 or lower. Higher than 4.6: wait 1\\u20132 more days and test again; if it never drops, throw it out.',\n      'Pour the yellow liquid slowly through the strainer and funnel into the clean bottle. Leave the curds behind (they can go to the compost or worm bin, a little at a time).',\n      'Cap it loosely (it can still make gas).',\n      'Label: \"LAB serum\", batch number, date, and the pH you read.',\n      'Put it in the fridge, upright, in a container that would catch a spill.',\n    ],\n    good: ['Clear yellow liquid, sour smell, pH 4.6 or below.'],\n    stop: ['Any stop sign from the earlier stages, or pH above 4.6 that will not come down.'],\n    store: 'Fridge at 39\\u201350 \\u00b0F (4\\u201310 \\u00b0C), loosely capped. Keeps up to 6 months while it still passes the pH, smell and look checks. Never freeze.',\n    next: 'This serum seeds next week\\u2019s milk transfer, your LAB + spirulina batch and the bokashi bran.',\n    sources: ['Your LAB Brew &amp; Culture Guide p.1\\u20133', 'UH CTAHR SA-8'],\n  },\n\n  'lab-transfer': {\n    proc: 'lab',\n    title: 'Weekly LAB expansion: 1 part LAB to 10 parts milk',\n    time: '15 minutes, then 3\\u20135 days',\n    why: 'Each week you grow a fresh batch from your best serum, so you always have young, strong LAB. Every few weeks the Boss has you catch a brand-new wild batch so the culture stays wild and varied.',\n    need: [\n      'Your newest LAB serum from the fridge (pH 4.6 or below, still smells clean and sour)',\n      'Pasteurized whole milk',\n      'A clean 1 qt (1 L) jar, paper towel, rubber band, label',\n    ],\n    steps: [\n      'Take the newest serum out of the fridge. Check it: clean sour smell, no spots, pH 4.6 or below. If it fails, use the batch before it.',\n      'Wash and air-dry the jar.',\n      'Pour in 60 mL (\\u00bc cup) serum and 600 mL (2\\u00bd cups) milk. That is 1 to 10.',\n      'Fill no more than 2/3 full. Cover with paper towel and a rubber band.',\n      'Label: \"LAB milk\", the new batch number and today\\u2019s date.',\n      'Put the serum bottle back in the fridge right away.',\n      'Keep the jar still, at room temperature, out of direct light.',\n    ],\n    good: ['Curds on top and yellow liquid below in 3\\u20135 days.'],\n    stop: ['Same as the milk stage: rotten smell, colored spots, fuzz, slime, or no separation.'],\n    store: 'On the shelf until straining day (the Boss lists it).',\n    next: 'Strain on day 5 of this week, then make the LAB + spirulina batch with some of it.',\n    sources: ['Your LAB Brew &amp; Culture Guide p.4'],\n  },\n\n  'lab-spirulina': {\n    proc: 'labsp',\n    title: 'LAB + spirulina (your experimental batch)',\n    time: '15 minutes, then 2\\u20133 days, then the fridge',\n    why: 'Spirulina is a protein- and mineral-rich food. Fermenting it with your own LAB is meant to make a richer drench. Be honest with yourself: no published farm recipe exists for this one, so it is your own experiment. Keep notes, keep it small, and judge it by the same pH, smell and look checks as plain LAB.',\n    need: [\n      '500 mL fresh LAB serum (from today\\u2019s strain)',\n      '2 g plain food-grade spirulina powder (about \\u00be tsp; it is food, not a culture)',\n      '1 tsp brown sugar',\n      'A clean 1 qt (1 L) jar or bottle, paper towel or a loose cap, pH strips, label',\n    ],\n    steps: [\n      'Put 2 g spirulina and 1 tsp brown sugar in the jar. Add a splash of the serum and stir to a smooth paste with no dry lumps.',\n      'Add the rest of the 500 mL serum and stir gently.',\n      'Cover with paper towel and a rubber band, or set a cap on loosely. Gas must be able to escape.',\n      'Label: \"LAB + spirulina\", batch number, date.',\n      'Leave it at room temperature, out of direct light, for 2\\u20133 days. Swirl once a day.',\n      'On day 3, test: pH 4.6 or below, smell sour and a little grassy, not rotten. Then cap loosely and move it to the fridge.',\n      'Write what you see in your notes (color, smell, pH). That is how this experiment becomes your recipe.',\n    ],\n    good: ['Deep green liquid, sour-grassy smell, pH 4.6 or below on day 3.'],\n    stop: ['Rotten, fishy-putrid or sewage smell, fuzz or colored mold, or pH above 4.6 on day 3: throw it out.'],\n    store: 'Fridge, loosely capped, labeled. Use within about a month while it still passes the checks.',\n    next: 'A new batch every week. Compare batches under the microscope and on a test bed before trusting it.',\n    note: 'Experimental: no source gives a tested spirulina ratio for LAB. This small 2 g per 500 mL dose follows the closest lead found; keep it to test beds.',\n    sources: ['Base LAB: your LAB guide and UH CTAHR SA-8', 'Spirulina dose: experimental, not source-verified'],\n  },\n\n  'pnsb-expand': {\n    proc: 'pnsb',\n    title: 'PNSB: start a fresh jug from your good batch',\n    time: '25 minutes, then 2\\u20134 weeks in the light',\n    why: 'You already have PNSB. A fresh jug every two weeks keeps a young, strong supply. Light feeds them and keeping air out helps them win, so the jug is filled to the top and squeezed before capping.',\n    need: [\n      'Your best PNSB jug (deep red/rose/purple, passes every check)',\n      'A clean clear, flexible 1 qt (1 L) jug with cap',\n      'Food mix from your PNSB guide: 5 g malic acid, 1 g monopotassium phosphate (0-52-34), 1.25 g ammonium sulfate, 0.2 g Epsom salt, 0.3 g yeast extract powder',\n      '0.01 g scale, calibrated pH meter, pH Up, chlorine-free water, spill tray, gloves, label',\n      'A warm red/warm-white LED or bright indirect light, 12\\u201316 hours a day',\n    ],\n    steps: [\n      'Wash the jug, cap and tools in hot soapy water. Rinse and air-dry.',\n      'Pour about 3 cups (700 mL) chlorine-free water into the jug.',\n      'Weigh each food item on the 0.01 g scale (no guessing with spoons) and stir them in until dissolved.',\n      'Check the pH. Add pH Up one drop at a time until it reads 7.0.',\n      'Add chlorine-free water to 900 mL.',\n      'Add 100 mL (scant \\u00bd cup) of your good PNSB. Tip the jug gently upside down a few times.',\n      'Recheck the pH; bring it back to 7.0 if needed.',\n      'Squeeze the jug as you cap it so no air is left at the top.',\n      'Label: \"PNSB\", jug number, parent jug number, date. Photo the starting color.',\n      'Stand it upright in a spill tray under the light, 77\\u201386 \\u00b0F (25\\u201330 \\u00b0C), never above 95 \\u00b0F (35 \\u00b0C).',\n    ],\n    good: [\n      'Within 7\\u201314 days it deepens to red, rose, purple or brown-red; it keeps deepening to day 28.',\n      'A sulfur (rotten-egg) smell can be normal for PNSB.',\n      'A layer settling on the bottom that mixes back in when gently tipped is fine.',\n    ],\n    stop: [\n      'Rotting, sewage, vomit or solvent smell (different from plain sulfur).',\n      'Fuzz, a thick white or cream skin, bright green slime.',\n      'Pitch-black jug with strong sulfur and no red/purple at all.',\n    ],\n    store: 'Stays under the light while it colors (daily rounds: look at it and let out gas if it swells). Ready jugs: fridge at 39\\u201350 \\u00b0F, cap tight, squeeze out air after each use.',\n    next: 'Use only a jug that passes every check. Keep at least one good jug as the parent for the next one.',\n    note: 'A warm or red LED favors the purple pigment; a blue light pushes orange pigment instead.',\n    sources: ['Your PNSB Brew &amp; Culture Guide p.1, 2 and 4', 'Light color: MicroBioFarm PNSB overview'],\n  },\n\n  'shells-roast': {\n    proc: 'wca',\n    title: 'Roast a month of eggshells',\n    time: '50 minutes (most of it stirring on low heat)',\n    why: 'Light roasting burns off the inner skin and makes the shell porous, so the vinegar can pull the calcium out. Four weeks of WCA uses about 200 g of shells.',\n    need: [\n      'About 200 g (7 oz) saved, rinsed eggshells (roughly 30\\u201335 eggs)',\n      'Skillet with a lid, wooden spoon, scale, a clean dry jar for the roasted shells',\n    ],\n    steps: [\n      'Rinse the shells, peel off as much of the thin inner skin as you can, and let them dry.',\n      'Crush them into pieces about \\u00bc in (5 mm).',\n      'Weigh 200 g.',\n      'Put them in the dry skillet on low heat. Stir every few minutes.',\n      'Roast about 45 minutes, until they are light tan, like a lightly toasted marshmallow. Not black, not charred, not white ash.',\n      'Let them cool completely in the pan.',\n      'Store in a dry jar labeled \"roasted shells\" with the date. Keep them dry.',\n    ],\n    good: ['Even light tan color, dry and brittle.'],\n    stop: ['Black or charred shells: they give less calcium. Roast the next batch slower.'],\n    store: 'Dry jar on the shelf. Each weekly WCA batch uses 50 g.',\n    next: 'Start a WCA jar with 50 g of these each week.',\n    sources: ['Your WCA guide, Preparation 2', 'Cho Han Kyu ratio via Pure KNF'],\n  },\n\n  'wca-start': {\n    proc: 'wca',\n    title: 'WCA: strain last week\\u2019s jar and start a new one',\n    time: '25 minutes',\n    why: 'Vinegar dissolves the calcium in the shells, giving off CO\\u2082 bubbles. When the bubbling stops, the calcium is in the liquid.',\n    need: [\n      '50 g roasted eggshells',\n      '500 g vinegar tested at 5% acidity: your own brown rice vinegar once it tests 5%. Until then, plain store-bought rice vinegar labeled 5% (your WCA guide allows it; it is not a culture).',\n      'A clean 1 qt (1 L) glass jar, paper towel or cloth, rubber band, scale, strainer, clean bottle, label',\n    ],\n    steps: [\n      'Last week\\u2019s jar first (skip on your very first batch): look at it. If it still bubbles, leave it a few more days; WCA takes 7\\u201310 days.',\n      'If the bubbling has stopped, pour it through the strainer into a clean bottle. Label \"WCA\", batch number and date. Shell bits go to the worm bin or garden.',\n      'New jar: weigh 500 g of the 5% vinegar into the clean jar (1 part shell to 10 parts vinegar by weight).',\n      'Add the 50 g roasted shells slowly. It will fizz.',\n      'Cover with cloth or paper towel and a rubber band. Never a tight lid: the gas can burst a sealed jar.',\n      'Label \"WCA in progress\", batch number, date, and which vinegar you used.',\n      'Set it in cool shade.',\n    ],\n    good: ['Steady fizzing for a few days, slowing over 7\\u201310 days; clear-to-amber liquid at the end.'],\n    stop: ['Mold or a rotten smell (rare): throw it out. A jar sealed tight while bubbling: open it carefully outdoors, pointed away.'],\n    store: 'Finished WCA: labeled glass bottle in cool shade.',\n    next: 'Use at 1:1000 (2 tsp in 2\\u00bd gal water) on soil when a calcium need is confirmed.',\n    sources: ['Your WCA guide, Preparation 2', 'UH CTAHR SA-10'],\n  },\n\n  'brv-start': {\n    proc: 'wca',\n    title: 'Start a jar of brown rice vinegar (BRV)',\n    time: '30 minutes of work (the rice cooks while you do other things)',\n    why: 'Your own vinegar for WCA. Wild yeast first turns the sugar to alcohol (about 2 weeks), then wild acetic bacteria turn it to vinegar (2\\u20133 more months). A new jar every 4 weeks keeps vinegar coming.',\n    need: [\n      '500 g (1.1 lb) cooked, cooled brown rice (about 1\\u00bd cups dry)',\n      '500 g (1.1 lb) brown sugar',\n      'Chlorine-free water',\n      'A 1\\u00bd gal (6 L) glass jar, cloth cover and rubber band, scale, long spoon, label',\n    ],\n    steps: [\n      'Cook the brown rice in plain water and let it cool completely.',\n      'Weigh 500 g cooked rice and 500 g brown sugar into the big jar and mix.',\n      'Add measured water until all the rice is under water. Leave at least 2 in (5 cm) of air at the top. Write down how much water you used.',\n      'Tie the cloth over the mouth.',\n      'Label: \"BRV\", batch number, date, water amount.',\n      'Keep it warm and shaded. The daily rounds will tell you to stir it every day for 2 weeks.',\n    ],\n    good: ['Bubbling within a few days and a sweet-boozy smell (that is the alcohol stage).'],\n    stop: ['Fuzzy colored mold or a rotten smell: throw it out and start again.'],\n    store: 'Warm shade, cloth-covered.',\n    next: 'In 2 weeks, when bubbling slows, strain it (the Boss lists it). Then 2\\u20133 months more to become vinegar.',\n    sources: ['Your WCA guide, Preparation 1 (Brown Rice Vinegar)'],\n  },\n\n  'brv-strain': {\n    proc: 'wca',\n    title: 'Strain the BRV into its vinegar jar',\n    time: '20 minutes',\n    why: 'The alcohol stage is done. Without the rice, the liquid can slowly turn to vinegar in the air.',\n    need: ['The 2-week-old BRV jar', 'Strainer, a clean wide-mouth jar, cloth cover, rubber band, label'],\n    steps: [\n      'Check that bubbling has slowed. If it is still bubbling hard, wait 2\\u20133 more days.',\n      'Strain the liquid into the clean wide-mouth jar. The rice goes to the worm bin, a little at a time, or the soil factory.',\n      'Cover with cloth and a rubber band (it needs air to become vinegar).',\n      'Label \"BRV vinegar stage\", batch number, strain date, and \"test in 10 weeks\".',\n      'Keep it in warm shade. Do not disturb it. A skin (vinegar mother) may form on top: that is good.',\n    ],\n    good: ['A smooth skin forming on top, a smell moving from boozy toward sour over the weeks.'],\n    stop: ['Fuzzy or colored mold on top: throw it out.'],\n    store: 'Warm shade, cloth-covered, 2\\u20133 months.',\n    next: 'Test the acidity in about 10 weeks.',\n    sources: ['Your WCA guide, Preparation 1'],\n  },\n\n  'brv-test': {\n    proc: 'wca',\n    title: 'Test your vinegar\\u2019s acidity',\n    time: '15 minutes',\n    why: 'WCA needs vinegar at 5% acidity. A pH number or a sour smell cannot tell you that; only an acidity (titration) kit can.',\n    need: ['The BRV jar in its vinegar stage', 'Vinegar acidity test kit (titration kit), clean bottles, labels'],\n    steps: [\n      'Follow the kit to measure the acidity.',\n      'Under 4%: not ready. Leave it 2\\u20134 more weeks and test again.',\n      'Exactly 5%: bottle it. Label \"BRV 5%\" and the date.',\n      'Stronger than 5%: water it down. New total volume = volume \\u00d7 (acidity \\u00f7 5). Add water up to that, mix, and label it \"BRV 5%\".',\n      'From now on use your own 5% BRV for every WCA jar, instead of store vinegar.',\n    ],\n    good: ['Reads 5% or more.'],\n    stop: ['Mold or a rotten smell: throw it out.'],\n    store: 'Glass bottle in shade, acidity written on the label.',\n    next: 'Use it for WCA. A new BRV jar starts every 4 weeks, so your own vinegar keeps coming.',\n    sources: ['Your WCA guide, Preparation 1 step 5'],\n  },\n});\n\n  </script>\n  <script>\n// The Boss: how-to guides, part B (IMO and IPMO, nuruk).\n// IMO/IPMO follow Dr. Dirt's KNF IPMO guide and UH CTAHR BIO-9 / SA-19 with\n// Hawaii-heat timing. Nuruk follows traditional Korean wild nuruk (Antelope\n// Meadery \"777\" daily-flip method for a closed box).\nwindow.BOSS_GUIDES = window.BOSS_GUIDES || {};\nObject.assign(window.BOSS_GUIDES, {\n  'imo-box': {\n    proc: 'ipmo',\n    title: 'Cook rice and set out the IMO and IPMO boxes',\n    time: '60 minutes (including cooking and the walk)',\n    why: 'Firm cooked rice in a box, left where leaf litter meets soil, catches the wild fungi and bacteria of that place. The IPMO box adds dead garden pests, so the microbes that attack those pests grow too. You set out two boxes: plain IMO (for bokashi and the worm bin) and IPMO (for your liquid IPMO).',\n    need: [\n      '2 cups (473 mL) dry white rice per box (4 cups for both); water to cook it firm',\n      '2 collection boxes about 12 \\u00d7 12 \\u00d7 6 in (untreated wood, a basket, or a box with air holes)',\n      '5\\u201310 dead target pests from your pest jar (hard-shelled beetles or weevils hold up best; ones that died with white or green fuzz are best). Never sprayed bugs.',\n      'Paper towel or plain paper for covers, string or rubber bands, an animal screen and a rain roof (tarp or plastic sheet) for each box',\n      'Tape and marker',\n    ],\n    steps: [\n      'Cook the rice with a little less water than usual so it is firm, not mushy. Let it cool completely (no steam at all).',\n      'Fill each box loosely about 2/3 full (about 3 in of rice). Do not pack it down.',\n      'IPMO box only: press the dead pests onto and into the rice.',\n      'Tie paper over the top of each box, leaving at least 1 in (2.5 cm) of air above the rice. The paper must not touch the rice.',\n      'Label the boxes \"IMO\" and \"IPMO\" with the date.',\n      'Take them to a healthy, shady spot where fallen leaves meet the soil: a bamboo grove is best (sugary roots), or under breadfruit or other healthy broadleaf trees. Away from roads, manure and runoff.',\n      'Set each box on the leaf litter (or bury the bottom an inch or two), cover the paper lightly with leaf litter, then the animal screen, then a raised roof against rain. Leave the sides open to air.',\n      'Note exactly where they are.',\n    ],\n    good: ['Nothing to see today. In 3 days: white fluffy growth over the rice.'],\n    stop: ['Do not set boxes out during heavy rain; wait for a drier day if you can and tick it when done.'],\n    store: 'In the woods for 3 days (warm weather). Daily rounds remind you to make sure the roofs are still on.',\n    next: 'Collect in 3 days. In Hawaii heat 3\\u20134 days is usual; 4 days can be too long in the hottest weeks.',\n    sources: ['Your KNF IPMO guide, Preparation 1', 'UH CTAHR BIO-9 and SA-19', 'fermentedfarm.com (tropical timing)'],\n  },\n\n  'imo-collect': {\n    proc: 'ipmo',\n    title: 'Collect the boxes and make IMO-2 and IPMO-2',\n    time: '40 minutes',\n    why: 'Brown sugar at equal weight preserves the catch so it keeps for months and can seed everything else.',\n    need: [\n      'Brown sugar equal to the weight of each box\\u2019s rice (about 500 g each)',\n      'Two 2 qt (2 L) glass jars or other non-metal jars, paper covers, rubber bands',\n      'Scale, gloves, clean spoon, tape and marker',\n    ],\n    steps: [\n      'Bring both boxes home. Open them outdoors.',\n      'Look: you want a white, fluffy or cottony cover over the rice (in the IPMO box, over the pests too).',\n      'Small dots of yellow or green are tolerable. Red, blue-black, pink, or a box fully covered in green: throw that box out and set a new one next round.',\n      'Weigh the good rice from one box (pests and all for IPMO).',\n      'Weigh exactly the same weight of brown sugar. Mix with gloved hands until every piece is coated and it looks like gooey molasses (about 5 minutes).',\n      'Pack it into its jar, no more than 2/3 full. Tie a paper cover on. Never a lid.',\n      'Label \"IMO-2\" or \"IPMO-2\", date, and where you collected it.',\n      'Do the same for the second box.',\n      'Set both jars in cool shade (not the fridge yet) for 7 days.',\n    ],\n    good: ['White fuzz all through the rice; sweet, earthy smell.'],\n    stop: ['Mostly green, black, red or pink mold, slime, or a rotten smell.'],\n    store: 'Cool shade for 7 days while it turns into a thick syrup. Then cool storage: fridge or a cooler, 34\\u201359 \\u00b0F (1\\u201315 \\u00b0C), paper cover kept on.',\n    next: 'After 7 days it is ready to use for liquid IPMO, bokashi bran and the IPMO bran stage.',\n    sources: ['Your KNF IPMO guide, Preparation 2', 'UH CTAHR BIO-9'],\n  },\n\n  'imo-store': {\n    proc: 'ipmo',\n    title: 'Move IMO-2 and IPMO-2 to cool storage',\n    time: '5 minutes',\n    why: 'After 7 days the sugar has preserved the catch. Cool storage keeps it alive for months.',\n    need: ['The two jars', 'Fridge shelf or the cooler'],\n    steps: [\n      'Check each jar: thick syrup, sweet-earthy smell, no fuzzy colored mold on top.',\n      'Keep the paper covers on (they need air).',\n      'Put them in the fridge or the cooler, 34\\u201359 \\u00b0F (1\\u201315 \\u00b0C).',\n      'Write \"ready\" and today\\u2019s date on the labels.',\n    ],\n    good: ['Thick, syrupy, sweet-earthy.'],\n    stop: ['Lots of bubbling later in storage means the culture is fading; use it soon.'],\n    store: 'Fridge or cooler, paper-covered.',\n    next: 'Liquid IPMO every week; bokashi bran and the IPMO bran stage use it too.',\n    sources: ['UH CTAHR BIO-9'],\n  },\n\n  'liquid-ipmo': {\n    proc: 'ipmo',\n    title: 'Make liquid IPMO and use it today',\n    time: '20 minutes',\n    why: 'The preserved pest culture, watered down, carries the pest-attacking microbes onto the soil and plants. It is mixed fresh and used the same day.',\n    need: [\n      'IPMO-2 from cool storage',\n      'Chlorine-free water, scale, a bucket or watering can, fine strainer, a sprayer for leaves',\n    ],\n    steps: [\n      'Soil drench (1:500): stir 2 g IPMO-2 into 1 L chlorine-free water. For a watering can: 10 g into 5 L. For the full guide amount: 20 g into 2\\u00bd gal (10 L).',\n      'Leaf spray (1:1000, gentler): 1 g IPMO-2 in 1 L water. Strain it so the sprayer does not clog.',\n      'Use it now, early morning or late afternoon (for you: when you get home, out of hot sun).',\n      'Pour the drench on moist soil around the plants of your test bed until evenly wet, no puddles.',\n      'Lightly mist stems and leaf undersides where the pest feeds with the leaf spray.',\n      'Put the IPMO-2 jar straight back in cool storage.',\n      'Collect any newly dead pests for your next IPMO box.',\n    ],\n    good: ['Over the weeks, fewer of the target pest on the test bed. Write down what you see.'],\n    stop: ['Stop if leaves spot, wilt or burn.'],\n    store: 'None: mix only what you use today.',\n    next: 'Every week. Each new IPMO box builds up the microbes that attack your pest.',\n    sources: ['Your KNF IPMO guide, Preparation 5'],\n  },\n\n  'ipmo-3': {\n    proc: 'ipmo',\n    title: 'IPMO-3: grow the culture on bran (half batch)',\n    time: '40 minutes, then turning on your daily rounds for 7 days',\n    why: 'This expands the pest culture many times over on bran. Half of your guide\\u2019s batch keeps it small and inside your time.',\n    need: [\n      '2.5 kg (5\\u00bd lb) wheat bran or wheat mill run',\n      '10 g IPMO-2 and up to 5 L chlorine-free water (1:500)',\n      'Compost thermometer, a shady spot on bare soil (or a large tub on soil), straw or leaves for a loose cover',\n    ],\n    steps: [\n      'Stir 10 g IPMO-2 into 5 L chlorine-free water.',\n      'Spread the bran on a clean tarp or in the tub. Sprinkle the culture water on slowly while mixing with your hands.',\n      'Squeeze test often: stop adding water when a squeezed handful holds together and lets out only one drop. You may not need all 5 L.',\n      'Pile it on bare soil in shade, about 8 in (20 cm) high. In Hawaii heat keep it low and wide; bran runs hot.',\n      'Cover loosely with straw or leaves.',\n      'Push the thermometer into the middle. Label the spot.',\n    ],\n    good: ['Warm within a day or two; white threads through the bran in a week; a smell like bread dough.'],\n    stop: ['122 \\u00b0F (50 \\u00b0C) or more: turn and spread it right away (your daily rounds check this). Above 158 \\u00b0F (70 \\u00b0C) it loses value. Black or slimy patches, or a rotten smell: throw it out.'],\n    store: 'On the ground, covered, 7 days.',\n    next: 'Turn it at least 3\\u20134 times over 7 days (rounds). Done when white threads run through it and it has cooled to air temperature. Then IPMO-4.',\n    sources: ['Your KNF IPMO guide, Preparation 3', 'UH CTAHR BIO-9 / SA-19', 'fermentedfarm.com (heat limits)'],\n  },\n\n  'ipmo-4': {\n    proc: 'ipmo',\n    title: 'IPMO-4: mix the bran culture with soil',\n    time: '30 minutes, then 2\\u20137 days',\n    why: 'Mixing with your own soil gets the microbes used to the place they will live.',\n    need: [\n      'The finished IPMO-3 (about 2.5 kg)',\n      '1.25 kg field soil (from the bed you will treat) and 1.25 kg woodland soil (from near where your box sat)',\n      'Thermometer, breathable cover',\n    ],\n    steps: [\n      'Mix the IPMO-3 with the field soil and woodland soil (equal weights of culture and soil).',\n      'Spread it in a layer no higher than 8 in (20 cm) on soil in shade.',\n      'Keep it as damp as the squeeze test. Cover with something that lets air through.',\n      'Rounds: turn it if it reaches 122 \\u00b0F (50 \\u00b0C).',\n      'It is done when it cools back to air temperature, usually 2\\u20137 days, with a white coating.',\n    ],\n    good: ['Cools to air temperature with a white coating; earthy smell.'],\n    stop: ['Rotten smell, slime, or colored mold: throw it out.'],\n    store: 'Use it: spread a thin layer on moist soil under mulch, mix a few handfuls into the worm bin bedding, or into the soil factory.',\n    next: 'A new IPMO-3 every 4 weeks.',\n    sources: ['Your KNF IPMO guide, Preparation 4', 'UH CTAHR SA-19'],\n  },\n\n  'nuruk-make': {\n    proc: 'nuruk',\n    title: 'Nuruk: grind, mix and press new disks',\n    time: '60 minutes, then 3 weeks in the nuruk box',\n    why: 'Nuruk is cracked wheat pressed into a firm cake and left warm so wild fungi (yellow-white Aspergillus, white Rhizopus) and yeasts grow all the way through it. It is your fungal and diversity product. The first batches are caught wild; after that you mix a crumb of your best finished disk into the new dough so the good fungi win again (backslopping), and every 6th batch is caught wild again.',\n    need: [\n      '500 g whole wheat berries (makes about 5 disks of 100 g)',\n      'Blender or grain mill',\n      'About 130\\u2013150 mL (\\u00bd\\u2013\\u2154 cup) chlorine-free water (about 5 parts wheat to 1 part water by volume; 25\\u201330% moisture)',\n      'A ring mold 3\\u20134 in (8\\u201310 cm) across, like a tuna can with both ends removed, lined with a clean cloth',\n      'A styrofoam or insulated box with a lid (your nuruk house), lined with dry straw, dry banana leaves or pine needles',\n      'Backslop batches only: 1\\u20132 Tbsp crumbs from your best finished disk',\n      'Scale, bowl, tape and marker',\n    ],\n    steps: [\n      'Grind the wheat coarse: pulse the blender in short bursts so you get cracked bits with some flour, not fine powder. The rough bits make channels for the fungi.',\n      'Backslop batches: stir 1\\u20132 Tbsp crumbs of your best nuruk into the dry wheat. Wild batches: skip this.',\n      'Add the water a little at a time and mix with your hands until it clumps when squeezed and no water drips out (about 25\\u201330% moisture). Too crumbly: a little more water. Sticky: a little more wheat.',\n      'Line the ring with cloth, fill it with about 100 g of the mix and press it very firmly (lean your weight on it, or stand on a board over it) until it holds together like a hard cake, about 1 in (2\\u20133 cm) thick.',\n      'Press a small dent in the center of the top (it helps moisture escape). Lift the ring off.',\n      'Make all the disks. They should hold their shape: cracking means too dry, slumping means too wet.',\n      'Lay them in the nuruk box on the straw or leaves, not touching each other. Cover with a little more straw. Close the lid.',\n      'Label the box with the batch number, date and \"wild\" or \"backslop from #__\".',\n      'Keep the box somewhere warm and still (inside, not in sun). 86\\u201395 \\u00b0F (30\\u201335 \\u00b0C) inside the box for the first 3 days is ideal; the fermenting disks make their own heat.',\n    ],\n    good: [\n      'Within days, white, yellow or grayish-yellow fuzz spreading over and into the disks.',\n      'Smell: earthy, yeasty, sweet, like bread or a mild blue cheese.',\n    ],\n    stop: [\n      'Pink, red or orange mold of any kind.',\n      'Bright green or solid black patches; slime; a rotten or sour-garbage smell.',\n      'When in doubt, throw the disk out. Do not cut off a bad spot and keep the rest.',\n    ],\n    store: 'In the closed nuruk box for 3 weeks. Your daily rounds: week 1 flip every disk daily and wipe the water off the lid; week 2 flip daily and open a small vent in the lid.',\n    next: 'At 3 weeks the Boss has you move the disks to dry.',\n    sources: ['Traditional nuruk method (ScienceInsights; Antelope Meadery \\u201c777\\u201d daily-flip schedule)', 'UH CTAHR SA-19 (mold colors)'],\n  },\n\n  'nuruk-dry': {\n    proc: 'nuruk',\n    title: 'Nuruk: move the 3-week disks to dry',\n    time: '10 minutes',\n    why: 'Drying stops the growth and lets the disk age into a hard, light, long-keeping starter.',\n    need: ['A rack (cooling rack or screen) in an airy, shaded spot out of rain and direct sun'],\n    steps: [\n      'Open the box. Check each disk: fuzz grown into it, good smell (see the stop signs).',\n      'Throw out any disk with a stop sign.',\n      'Set the good disks on the rack with air all around them, in airy shade. Direct sun kills the surface microbes.',\n      'Label the rack spot with the batch number and today\\u2019s date.',\n      'Empty the old straw or leaves to the compost and reline the box for the next batch.',\n    ],\n    good: ['Fuzz through the disk, not just on the surface; earthy, yeasty smell.'],\n    stop: ['Pink, red, orange, bright green or black; slime; rotten smell.'],\n    store: 'Drying rack for 4 weeks. Rounds remind you to turn them over every few days.',\n    next: 'Grade and store them in 4 weeks.',\n    sources: ['Traditional nuruk method (ScienceInsights)'],\n  },\n\n  'nuruk-grade': {\n    proc: 'nuruk',\n    title: 'Nuruk: grade and store the dried disks',\n    time: '15 minutes',\n    why: 'Only clean, fully grown disks are worth keeping and using. Grading also picks your best disk to seed the next batches.',\n    need: ['Paper bags or breathable cloth, labels', 'Your microscope (a crumb in a drop of water)'],\n    steps: [\n      'Each disk should be light and hard, like a dense cracker.',\n      'Break one: the inside should be dry, crumbly and threaded with mold all the way through, not just on the surface.',\n      'Smell it: earthy, yeasty, slightly sweet.',\n      'Look at a crumb in a drop of water under your microscope: you want fungal threads and spores, and no slime.',\n      'Throw out any disk with a stop sign.',\n      'Mark your best disk \"seed\" and keep it for crumbs for the next backslop batches.',\n      'Wrap the good disks in paper bags or cloth (never plastic: it traps moisture). Label batch, dates and \"wild\" or \"backslop\".',\n    ],\n    good: ['Hard, light, threaded through, clean smell.'],\n    stop: ['Pink, red, orange, black or bright green inside; damp or slimy inside; rotten smell.'],\n    store: 'Cool, dry place in paper or cloth. Keeps for months while dry.',\n    next: 'A crumb or two goes into the compost tea pre-feed. The rest are your nuruk disks.',\n    sources: ['Traditional nuruk method (ScienceInsights)'],\n  },\n});\n\n  </script>\n  <script>\n// The Boss: how-to guides, part C (worms and castings, bokashi, compost tea,\n// setup, rounds and the weekly review). Worms follow UH CTAHR HG-45/HG-46 and\n// Worm Ohana; bokashi bran follows Kokua Hawaii Foundation's EM-free recipe;\n// compost tea follows Elaine Ingham's Compost Tea Brewing Manual (5th ed.).\nwindow.BOSS_GUIDES = window.BOSS_GUIDES || {};\nObject.assign(window.BOSS_GUIDES, {\n  'setup': {\n    proc: 'setup',\n    title: 'Set up your work station',\n    time: '20 minutes',\n    why: 'Everything goes faster when every jar has a home. Cultures want shade and still air; the fridge and cooler are your cold storage.',\n    need: ['A shaded shelf or table indoors, out of direct sun', 'Fridge shelf space and your cooler', 'Masking tape, marker, spill trays'],\n    steps: [\n      'Clear one shaded shelf for jars that sit at room temperature (LAB, WCA, BRV, spirulina batch).',\n      'Clear one fridge shelf (LAB serum, IMO-2, IPMO-2, PNSB stock). The cooler is overflow cold storage: keep it shaded with frozen water bottles, swapped every day or two.',\n      'Pick a warm, still spot for the nuruk box and a spot for the PNSB light.',\n      'Pick a shady spot outside, on bare soil, for the IPMO-3 pile, the worm bin and the soil factory tote.',\n      'Put tape, a marker and a spill tray at each spot.',\n      'Start a pest jar: any dead target pest you see (beetles, weevils, ones with white or green fuzz) goes in. Never sprayed bugs.',\n      'Start saving eggshells: rinse and let them dry. You need about 50 g (8\\u20139 eggs) a week. Ask family, neighbors or a caf\\u00e9.',\n    ],\n    good: ['Every culture has a labeled home.'],\n    stop: [],\n    store: '',\n    next: 'Day 1 also starts your first LAB, BRV and worm traps.',\n    sources: [],\n  },\n\n  'worm-trap': {\n    proc: 'worms',\n    title: 'Set worm traps tonight',\n    time: '20 minutes',\n    why: 'You cannot buy or ship worms into Hawaii (it is illegal, with fines up to $25,000), and you want your own anyway. Composting worms live in rotting plant matter, not in mineral soil, and they come to wet, dark, sweet spots overnight.',\n    need: ['3\\u20134 pieces of corrugated cardboard, soaked', 'Fruit scraps: melon or papaya rind, banana peel', 'A few rocks to weigh the cardboard down'],\n    steps: [\n      'Find 3\\u20134 spots with rotting plant matter: an old compost pile, aged manure (not fresh), banana stumps and trash, deep leaf litter, mulch piles.',\n      'At each spot, set a handful of fruit scraps on the ground and lay the wet cardboard flat over them.',\n      'Weigh the corners with rocks.',\n      'Remember where they are. You will lift them tomorrow when you get home.',\n    ],\n    good: ['Tomorrow: small, quick, reddish-purple worms under the cardboard.'],\n    stop: [],\n    store: '',\n    next: 'Tomorrow: collect the worms and set up the bin.',\n    sources: ['UH CTAHR HG-45 and HG-46 (Composting Worms for Hawaii)'],\n  },\n\n  'worm-hunt': {\n    proc: 'worms',\n    title: 'Collect wild composting worms',\n    time: '45 minutes',\n    why: 'You want composting worms (they live in rotting plant matter), not soil worms (they live in dirt and die in a bin). In Hawaii the one to find is the blue worm, Perionyx excavatus: 1\\u00bc\\u20132\\u00be in long, deep purple at the front, reddish-brown behind, with a blue-violet shine, very lively, and it twitches when touched.',\n    need: ['A bucket with a few handfuls of damp, rotting leaves or old compost', 'Gloves'],\n    steps: [\n      'Lift each cardboard trap. Pick up the small, active, reddish-purple worms and put them in the bucket with some of the material they were in.',\n      'Also dig gently into compost piles, aged manure and banana trash. Take worms along with a few handfuls of their home material (it carries their eggs).',\n      'Leave behind big, pale or gray worms dug from soil: those are soil worms. Soil worms do not belong in a bin.',\n      'Aim for a good handful or more (around \\u00bc lb is a solid start). More is better: a small wild start takes longer to fill a bin.',\n      'Keep the bucket in shade and bring it straight to the bin.',\n    ],\n    good: ['Small, red-purple, shiny, fast-moving worms found in rotting matter.'],\n    stop: ['Do not take worms from where sprays or chemicals are used.'],\n    store: '',\n    next: 'Set up the bin and add them today.',\n    sources: ['UH CTAHR HG-45/HG-46', 'Great Lakes Worm Watch (composting vs soil worms)'],\n  },\n\n  'worm-bin': {\n    proc: 'worms',\n    title: 'Set up the worm bin',\n    time: '40 minutes',\n    why: 'A shaded, damp, airy bin of bedding is where the worms will turn your scraps and bokashi into castings for compost tea.',\n    need: [\n      'A plastic tote of at least 17\\u201318 gal with a lid, with about 20 small holes drilled in the lid and upper sides for air, and a few in the bottom for drainage',\n      'Bedding: a big armful of shredded cardboard or paper and dry leaves, soaked in water',\n      'A few handfuls of garden soil and the material the worms came in',\n      '1\\u20132 cups of chopped fruit and vegetable scraps (no meat, oil, citrus or onion)',\n      'Two bricks or blocks to raise the bin, and a tray under it',\n    ],\n    steps: [\n      'Soak the bedding, then wring it out until it is as damp as a wrung-out sponge (squeeze test: a few drops, not a stream).',\n      'Fill the bin about 2/3 with loose bedding. Mix in the handfuls of soil.',\n      'Pour the worms and their home material on top. They will burrow in on their own.',\n      'Bury the 1\\u20132 cups of scraps under the bedding in one corner.',\n      'Lay a damp sheet of cardboard or newspaper over the top, then the lid.',\n      'Set the bin on the blocks over the tray, in full shade (lanai or carport), out of rain and direct sun. 70\\u201380 \\u00b0F is perfect; over 90 \\u00b0F is dangerous.',\n      'Label the bin with the start date.',\n    ],\n    good: ['Worms gone down into the bedding within an hour; no worms crawling out by the next day.'],\n    stop: ['Worms trying to escape: too wet, too dry, too hot or no air. Fix the cause.'],\n    store: 'Shade, raised, lidded.',\n    next: 'Do not feed again for 2 weeks; they eat the bedding and settle in. Rounds: squeeze test, add damp bedding if dry, dry bedding if soggy.',\n    sources: ['UH CTAHR HG-46', 'Worm Ohana (O\\u02bbahu)'],\n  },\n\n  'worm-feed': {\n    proc: 'worms',\n    title: 'Feed the worm bin',\n    time: '15 minutes',\n    why: 'Steady, modest feeding grows the herd without souring the bin. Fermented bokashi food is excellent once it has had its full 2 weeks sealed, a little at a time.',\n    need: ['Chopped scraps (no meat, oil, bones or grease)', 'Bokashi\\u2019d food once you have it (sealed at least 2 weeks)', 'Damp shredded bedding'],\n    steps: [\n      'Look first: is last week\\u2019s food mostly gone? If not, feed less this week.',\n      'Squeeze test the bedding: damp like a wrung-out sponge. Add damp shredded bedding if dry, dry bedding if soggy.',\n      'Start small: 1\\u20132 cups of chopped scraps. As the worms multiply and food vanishes faster, increase slowly (a mature pound of worms eats about 1 lb a week per square foot of bin).',\n      'Bokashi\\u2019d food: add 1\\u20132 cups at a time, buried in one zone with dry bedding under it. Never skip its 2-week sealed ferment first.',\n      'Bury all food under 2 in of bedding, in a different spot from last week.',\n      'From week 10: feed only the LEFT half of the bin. The right half rests so the worms move left and the right half finishes into castings for your first harvest.',\n      'Cover with the damp sheet and close the lid.',\n    ],\n    good: ['Food disappearing, more and more worms, an earthy smell.'],\n    stop: ['Sour or rotten smell, fruit flies, or worms fleeing: overfed or too wet. Skip a week and add dry bedding.'],\n    store: '',\n    next: 'Every week.',\n    sources: ['UH CTAHR HG-46', 'Worm Ohana', 'Garden of Oz and Red Worm Composting (bokashi into worm bins)'],\n  },\n\n  'worm-harvest': {\n    proc: 'worms',\n    title: 'Harvest finished castings from the rested side',\n    time: '45 minutes',\n    why: 'Castings are the base of your compost tea. Harvesting one side at a time keeps the worms working.',\n    need: ['A tarp, a bright light or sunny shade, a scoop, a \\u215b\\u2013\\u00bc in screen, a lidded bucket for castings'],\n    steps: [\n      'Look at the rested side: dark, crumbly, earthy, with no food you can recognize. If it still has food or looks like bedding, it is not ready: put it back, tick this box and try again next harvest.',\n      'Scoop the finished side onto the tarp under bright light.',\n      'Shape it into small cones. Wait 10\\u201315 minutes: the worms dive away from the light.',\n      'Scrape the outside of each cone into the bucket. Repeat until only worms are left at the bottom; put them back in the bin.',\n      'Screen the castings to take out bits, cocoons and any worms (dead worms in tea make foam and spoil it).',\n      'Refill the empty side with fresh damp bedding. From now on feed that side and rest the other.',\n      'Label the bucket \"castings\" with the date. Lid on, kept slightly damp, in shade.',\n    ],\n    good: ['Dark, crumbly, earthy-smelling castings.'],\n    stop: ['Sour or rotten smell: leave it to finish longer.'],\n    store: 'Lidded bucket in shade, slightly damp. Castings cured a few months grow even richer.',\n    next: 'Compost tea each week uses about 1 cup.',\n    sources: ['UH CTAHR HG-46', 'Worm Ohana (about 6 months for a full bin)', 'UH CTAHR Vermicompost Research Update 2009'],\n  },\n\n  'bokashi-bran': {\n    proc: 'bokashi',\n    title: 'Make bokashi bran with your own LAB and IMO',\n    time: '40 minutes, then 2 weeks sealed',\n    why: 'Store bokashi bran is coated with bought microbes (EM). Yours uses your own wild LAB and IMO-2 instead. The bran then ferments your food scraps.',\n    need: [\n      '2.5 lb (1.1 kg) wheat bran or wheat mill run',\n      '2\\u00bd cups chlorine-free water',\n      '1 Tbsp LAB serum, 1 Tbsp IMO-2, 1 Tbsp unsulfured molasses',\n      'A large bowl or tub, gloves, a heavy plastic bag (or a clean trash bag) and a bucket with a tight lid, label',\n    ],\n    steps: [\n      'Stir the LAB, IMO-2 and molasses into the 2\\u00bd cups water until the molasses dissolves.',\n      'Pour it over the bran a little at a time, mixing well with gloved hands.',\n      'Squeeze test: a squeezed handful keeps its shape but crumbles slowly when poked. Too wet: add more bran. Too dry: a splash more water.',\n      'Pack it into the bag, pressing out as much air as you can. Twist and tie the bag tight.',\n      'Put the bag in the bucket, lid on. Label \"bokashi bran\", batch, date, \"open in 2 weeks\".',\n      'Keep it indoors in shade.',\n    ],\n    good: ['After 2 weeks: a sweet, pickle- or yogurt-like smell. White fuzz is fine.'],\n    stop: ['Blue, black, green or other colored fuzz, or a rotten smell: throw it out and start again.'],\n    store: 'Sealed 2 weeks. Then use it moist, or spread it thin in shade to dry and keep it in an airtight container (keeps a long time dry).',\n    next: 'This bran goes on your food scraps in the bokashi bucket.',\n    sources: ['K\\u014dkua Hawai\\u02bbi Foundation \\u201cHow to Bokashi\\u201d (EM-free: LAB + IMO-2)', 'Griffin Family Farm; The Fermentary (signs)'],\n  },\n\n  'bokashi-bucket': {\n    proc: 'bokashi',\n    title: 'Bokashi buckets: start, seal and empty',\n    time: '10\\u201335 minutes',\n    why: 'Two buckets take turns: one fills with scraps for 2 weeks while the other sits sealed for 2 weeks. The sealed food then goes to the soil factory and a little to the worms.',\n    need: [\n      'Two 5 gal buckets with tight lids (a drilled inner bucket over a catch bucket lets liquid drain)',\n      'Your bokashi bran, a plate or press that fits inside, a soil factory tote half full of garden soil',\n    ],\n    steps: [\n      'Start filling a bucket: put in a layer of chopped scraps about 1 in deep, sprinkle 1\\u20132 Tbsp bran over it, press it flat to push out air, lid on tight. Your daily rounds repeat this with each day\\u2019s scraps.',\n      'Seal day (the bucket has filled for 2 weeks): add a last layer of bran, press, close it tight, write the date on it. Start filling the other bucket.',\n      'Empty day (sealed 2 weeks ago): open it. Sour, pickle-like smell and some white growth are normal. Rotten smell or colored fuzz: ask before using it.',\n      'Bury 1\\u20132 cups in the worm bin (in the feeding half, with dry bedding under it).',\n      'Mix the rest well into the soil factory tote and cover it with several inches of soil. In about 2\\u20136 weeks it becomes soil.',\n      'Drain the liquid every few days into a container used only for that; dilute 1 tsp per gallon for around plants, or skip it.',\n      'Rinse the emptied bucket and start filling it again.',\n    ],\n    good: ['Sour, pickled smell; food still looks like food (that is normal at this stage).'],\n    stop: ['Rotten smell or blue, black or green fuzz.'],\n    store: '',\n    next: 'Seal and empty every 2 weeks.',\n    sources: ['Your How to Bokashi guide', 'K\\u014dkua Hawai\\u02bbi Foundation two-bucket system'],\n  },\n\n  'tea-prefeed': {\n    proc: 'tea',\n    title: 'Compost tea: fungal pre-feed for this week\\u2019s brew',\n    time: '10 minutes, then 2 days',\n    why: 'Worm castings lean bacterial. Feeding them a little fungal food in a dark box for 2 days grows the fungi before the brew. A crumb of your nuruk adds its fungi too (your own experiment).',\n    need: [\n      '1 cup (about 5 oz) screened castings',\n      '1 tsp fish hydrolysate (enzymatic, not emulsion; it is a food, not a culture) in \\u00bd cup water, or 1 tsp oat flour if you have no hydrolysate',\n      '1\\u20132 small crumbs of graded nuruk (pea-sized)',\n      'A small cardboard box or a lidded container with a few air holes',\n    ],\n    steps: [\n      'Put the castings in the box.',\n      'Mix the fish hydrolysate into the water and sprinkle it over the castings until just damp (squeeze test: one drop).',\n      'Crumble the nuruk over the top and mix lightly.',\n      'Close it and keep it in the shade at 68\\u201386 \\u00b0F for 2 days.',\n    ],\n    good: ['In 2 days: white, cotton-wool fungal fur on the castings.'],\n    stop: ['Slime or a rotten smell: too wet; use plain castings for the brew and go drier next week.'],\n    store: '',\n    next: 'Brew in 2 days.',\n    sources: ['Agpath / Soil Foodweb (fungal pre-feed)', 'Ingham, Compost Tea Brewing Manual', 'Nuruk crumb: your experiment, not source-verified'],\n  },\n\n  'tea-brew': {\n    proc: 'tea',\n    title: 'Compost tea: start a 1-gallon brew',\n    time: '15 minutes, then about 18\\u201324 hours',\n    why: 'Strong bubbling knocks the bacteria and fungi off the castings into the water and keeps it full of oxygen while they multiply.',\n    need: [\n      'The pre-fed castings (about 1 cup)',\n      '1 gallon chlorine-free water (aerated 1 hour first, or left open 24 hours)',\n      '1 tsp unsulfured molasses (half the cool-climate amount; Kea\\u02bbau heat brews fast)',\n      'Optional: \\u00bd tsp kelp',\n      'A 2 gal bucket, aquarium air pump, air stone and tubing, a mesh bag (paint strainer bag), a stick to hang it',\n    ],\n    steps: [\n      'Put the water in the bucket with the air stone on the bottom. Turn the pump on.',\n      'Put the castings in the mesh bag, tie it and hang it in the water from the stick.',\n      'Stir in the molasses (and kelp).',\n      'Check the bubbling: the whole surface should roll like a low boil. Weak bubbling means low oxygen.',\n      'Keep it in shade. Label the start time.',\n    ],\n    good: ['Earthy, sweet smell as it brews.'],\n    stop: ['Pump stops, or the smell turns sour, vinegary, rotten-egg or ammonia: it has gone without air. Dump it on the soil factory, clean the bucket, try again next week.'],\n    store: 'Brews 18\\u201324 hours in Hawaii warmth (36 hours in cool weather).',\n    next: 'Tomorrow: check it under the microscope and use it.',\n    sources: ['Elaine Ingham, Compost Tea Brewing Manual (5th ed.)', 'Agpath (hot-weather: halve the foods, about 18 hours)'],\n  },\n\n  'tea-scope': {\n    proc: 'tea',\n    title: 'Compost tea: check it under the microscope and use it',\n    time: '30 minutes',\n    why: 'Your microscope tells you if the brew is alive and balanced before it goes on a plant. Tea is at its best freshly brewed.',\n    need: ['The brewed tea', 'Microscope, slides, cover slips, dropper', 'Watering can or sprayer'],\n    steps: [\n      'Smell it: earthy and sweet. Sour, vinegar, rotten egg or ammonia: do not use it.',\n      'Put one drop on a slide, add a cover slip and look at 100\\u00d7 and then 400\\u00d7.',\n      'Look for: lots of moving bacteria; fungal threads (long, even-width strands; good ones look intact, not chopped up); flagellates and amoebae. Fast swimming bean-shaped ciliates in big numbers often go with low oxygen; note how many.',\n      'Write down what you saw (or photo it through the eyepiece): it is your record of quality week to week.',\n      'Lift out the castings bag (spent castings go back into the worm bin).',\n      'Use the tea right away: pour it undiluted on the soil of your test beds, or dilute 1 part tea to 4 parts water for leaves. Use within 4 hours once the bubbles stop.',\n      'Rinse the bucket, air stone and bag well.',\n    ],\n    good: ['Busy bacteria, intact fungal threads, protozoa present.'],\n    stop: ['Sour or rotten smell, or almost nothing alive under the microscope.'],\n    store: 'Do not store brewed tea. It stays aerobic only 6\\u20138 hours.',\n    next: 'Every week. Compare your notes over time.',\n    sources: ['Elaine Ingham, Compost Tea Brewing Manual (5th ed.)'],\n  },\n\n  'rounds': {\n    proc: 'rounds',\n    title: 'Daily rounds',\n    time: '10\\u201315 minutes',\n    why: 'Most of this work is waiting. Rounds are how you catch a problem early: a swollen jug, a hot pile, a dry worm bin, a nuruk disk that needs turning. Tick each line as you do it.',\n    need: ['Thermometer, gloves, a damp cloth'],\n    steps: [\n      'Go jar to jar, box to box, in the order on today\\u2019s list.',\n      'PNSB jugs: look at the color; if a jug is swollen, take it outside, point it away, loosen the cap just enough to let gas out, squeeze out the air, recap.',\n      'Nuruk box, week 1: flip every disk and wipe the water off the inside of the lid. Week 2: flip every disk and leave a small vent open in the lid. Drying rack: turn the disks over every few days.',\n      'BRV in its first 2 weeks: stir it.',\n      'Worm bin: squeeze test; fix dry or soggy bedding.',\n      'Bokashi: add today\\u2019s scraps in a 1 in layer, 1\\u20132 Tbsp bran, press, lid tight. Drain liquid every few days.',\n      'IPMO-3 or IPMO-4 pile: thermometer in the middle; at 122 \\u00b0F (50 \\u00b0C) or more, turn and spread it.',\n      'Boxes in the woods: after rain, check the roofs.',\n      'Anything with a stop sign: deal with it now.',\n    ],\n    good: ['Everything checked, labeled and on track.'],\n    stop: [],\n    store: '',\n    next: 'Every day, even rest days.',\n    sources: [],\n  },\n\n  'review': {\n    proc: 'rounds',\n    title: 'Weekly review',\n    time: '15 minutes',\n    why: 'Five minutes of looking back saves an hour of mistakes. This is also how your batches become a business: you know what you have.',\n    need: [],\n    steps: [\n      'Count what is ready: LAB serum, LAB + spirulina, PNSB jugs, IMO-2, IPMO-2, WCA, bokashi bran, nuruk disks, castings.',\n      'Throw out anything with a stop sign, and anything past its keep time.',\n      'Check the fridge and cooler are cold.',\n      'Look ahead at next week on the calendar. Collect what you need: dead pests for the IPMO box, eggshells, scraps, milk, wheat, bran.',\n      'Rest. Tomorrow the week starts again.',\n    ],\n    good: [],\n    stop: [],\n    store: '',\n    next: 'Every 7th day is light: rounds and this review.',\n    sources: [],\n  },\n});\n\n  </script>\n  <script>\n// The Boss: the schedule. Day 1 is the start date. Week 1 starts everything\n// from scratch (wild LAB, worm hunt, IMO/IPMO boxes, first nuruk, vinegar,\n// PNSB from Dr. Dirt's own stock); from week 2 a weekly rhythm takes over,\n// with batches overlapping so something finishes every week. Every 7th day\n// is light (rounds and a review). Every day stays at or under 120 minutes\n// (a test checks the first year). Guides live in guides-a/b/c.js.\n(function () {\n  'use strict';\n\n  var procs = {\n    setup: { name: 'Setup', color: '#c9b892' },\n    lab: { name: 'LAB', color: '#f7cf6a' },\n    labsp: { name: 'LAB + spirulina', color: '#4fd1c5' },\n    pnsb: { name: 'PNSB', color: '#e0533d' },\n    ipmo: { name: 'IMO / IPMO', color: '#e58ad6' },\n    nuruk: { name: 'Nuruk', color: '#f6a04d' },\n    worms: { name: 'Worms & castings', color: '#b9895f' },\n    bokashi: { name: 'Bokashi', color: '#6fbf7a' },\n    wca: { name: 'WCA & vinegar', color: '#9fb7d6' },\n    tea: { name: 'Compost tea', color: '#4aa8de' },\n    rounds: { name: 'Rounds & review', color: '#8f846c' },\n  };\n\n  var needs = [\n    { group: 'Wild sources (find these; never buy them)', items: [\n      { id: 'w-forest', name: 'A healthy shady spot for the IMO boxes', note: 'A bamboo grove is best; or leaf litter under breadfruit or healthy broadleaf trees. Away from roads, sprays and manure.' },\n      { id: 'w-pests', name: 'A pest jar for dead garden pests', note: '5\\u201310 per IPMO box. Beetles and weevils, or bugs that died with white or green fuzz. Never sprayed bugs.' },\n      { id: 'w-worms', name: 'Places with composting worms', note: 'Old compost piles, aged manure, banana stumps and trash, deep leaf litter.' },\n      { id: 'w-soil', name: 'Field soil and woodland soil', note: 'About 1.25 kg each per IPMO-4 batch.' },\n      { id: 'w-pnsb', name: 'Your PNSB stock', note: 'You already have it: the parent for every new jug.' },\n      { id: 'w-shells', name: 'Eggshells (start saving now)', note: '200 g to start (about 30\\u201335 eggs), then about 50 g a week. Ask family, neighbors or a caf\\u00e9.' },\n      { id: 'w-scraps', name: 'Kitchen scraps', note: 'For worms and bokashi. No meat, oil or bones for the worms.' },\n    ] },\n    { group: 'Cold and storage', items: [\n      { id: 's-fridge', name: 'A cleared fridge shelf', note: 'LAB serum, IMO-2, IPMO-2, finished PNSB.' },\n      { id: 's-cooler', name: 'Your cooler', note: 'Overflow cold storage in shade, with frozen water bottles swapped every day or two.' },\n      { id: 's-shelf', name: 'A shaded indoor shelf and spill trays', note: 'For jars fermenting at room temperature.' },\n      { id: 's-tape', name: 'Masking tape and a marker', note: 'Every jar gets a name, batch number and date.' },\n    ] },\n    { group: 'Jars and containers', items: [\n      { id: 'j-qt', name: '8 glass jars, 1 qt (1 L)', note: 'LAB (2), LAB + spirulina, WCA (2), spares.' },\n      { id: 'j-2qt', name: '4 glass or clay jars, 2 qt (2 L)', note: 'IMO-2 and IPMO-2, two rounds at a time.' },\n      { id: 'j-brv', name: '2 big glass jars, 1\\u00bd gal (6 L), plus 2 wide-mouth gallon jars', note: 'Brown rice vinegar: alcohol stage and vinegar stage.' },\n      { id: 'j-pnsb', name: '4 clear, flexible 1 qt (1 L) jugs with caps', note: 'PNSB: they must squeeze so no air is left.' },\n      { id: 'j-bottles', name: 'Clean plastic storage bottles with caps', note: 'Strained LAB, WCA, vinegar.' },\n      { id: 'j-boxes', name: '2 collection boxes, about 12 \\u00d7 12 \\u00d7 6 in', note: 'Untreated wood or a basket; plus paper covers, string, 2 animal screens and 2 small rain roofs.' },\n      { id: 'j-buckets', name: '2 five-gallon buckets with tight lids', note: 'Bokashi (a drilled inner bucket over a catch bucket is best).' },\n      { id: 'j-bags', name: 'Heavy plastic bags', note: 'Bokashi bran ferments sealed in these.' },\n      { id: 'j-wormbin', name: 'A tote of at least 17\\u201318 gal with lid, drilled with air holes', note: 'Your worm bin. Plus 2 blocks and a tray.' },\n      { id: 'j-factory', name: 'A second large tote half full of garden soil', note: 'The soil factory for bokashi food.' },\n      { id: 'j-nuruk', name: 'A styrofoam or insulated box with lid', note: 'The nuruk house; lined with dry straw, dry banana leaves or pine needles.' },\n      { id: 'j-rack', name: 'A drying rack in airy shade', note: 'For nuruk disks (cooling rack or screen).' },\n      { id: 'j-paperbags', name: 'Paper bags or cloth', note: 'For storing dry nuruk (never plastic).' },\n    ] },\n    { group: 'Tools', items: [\n      { id: 't-scale', name: 'Kitchen scale (1 g)', note: '' },\n      { id: 't-fine', name: 'Small scale (0.01 g)', note: 'PNSB food mix.' },\n      { id: 't-ph', name: 'Narrow-range pH strips or a calibrated pH meter', note: 'LAB must read 4.6 or below; PNSB food is set to 7.0.' },\n      { id: 't-acid', name: 'Vinegar acidity (titration) test kit', note: 'Your vinegar must test 5% for WCA.' },\n      { id: 't-thermo', name: 'Compost thermometer (to 160 \\u00b0F)', note: 'IPMO-3 and IPMO-4 piles.' },\n      { id: 't-kitchen', name: 'Measuring cups and spoons, fine strainer, funnel, bowls', note: '' },\n      { id: 't-cover', name: 'Paper towels or cloth, rubber bands, string', note: 'Breathable covers: never lids on fermenting jars.' },\n      { id: 't-safety', name: 'Gloves and eye protection', note: '' },\n      { id: 't-blender', name: 'Blender or grain mill', note: 'Cracking wheat for nuruk.' },\n      { id: 't-mold', name: 'A ring mold 3\\u20134 in (8\\u201310 cm) and a clean cloth', note: 'A tuna can with both ends cut off works.' },\n      { id: 't-skillet', name: 'Skillet with a lid', note: 'Roasting eggshells.' },\n      { id: 't-light', name: 'A warm-white or red LED on a timer', note: 'PNSB light, 12\\u201316 hours a day.' },\n      { id: 't-tea', name: 'Aquarium air pump, air stone, tubing, a 2 gal bucket and a mesh paint-strainer bag', note: 'Compost tea.' },\n      { id: 't-screen', name: 'A \\u215b\\u2013\\u00bc in screen and a tarp', note: 'Harvesting castings.' },\n      { id: 't-drill', name: 'A drill', note: 'Air holes in the worm bin.' },\n      { id: 't-scope', name: 'Your microscope, slides and cover slips', note: 'You have this.' },\n    ] },\n    { group: 'Plain ingredients (food for the microbes, not microbes)', items: [\n      { id: 'i-white', name: 'White rice', note: 'About 4 cups every other week for the boxes, plus rinse water for LAB.' },\n      { id: 'i-brown', name: 'Brown rice', note: 'About 1\\u00bd cups dry per vinegar batch (every 4 weeks).' },\n      { id: 'i-sugar', name: 'Brown sugar, a 4\\u20135 kg stock', note: 'IMO-2/IPMO-2 (equal to the rice), vinegar, spirulina batch.' },\n      { id: 'i-milk', name: 'Pasteurized whole milk', note: 'About 2\\u00bd cups a week for LAB.' },\n      { id: 'i-molasses', name: 'Unsulfured molasses', note: 'Bokashi bran and compost tea.' },\n      { id: 'i-spirulina', name: 'Plain spirulina powder', note: '2 g a week (food, not a culture).' },\n      { id: 'i-wheat', name: 'Whole wheat berries', note: 'About 500 g a week for nuruk.' },\n      { id: 'i-bran', name: 'Wheat bran or wheat mill run', note: '2.5 lb every 4 weeks for bokashi, 2.5 kg every 4 weeks for IPMO-3.' },\n      { id: 'i-vinegar', name: 'One bottle plain rice vinegar, 5% acidity', note: 'Only until your own vinegar tests 5% (about week 13). Not a culture: your WCA guide allows it.' },\n      { id: 'i-pnsbfood', name: 'PNSB food mix', note: 'Malic acid, monopotassium phosphate (0-52-34), ammonium sulfate, Epsom salt, yeast extract, pH Up.' },\n      { id: 'i-fish', name: 'Fish hydrolysate (not emulsion)', note: 'A teaspoon a week for the tea pre-feed, from week 14.' },\n      { id: 'i-bedding', name: 'Cardboard, paper and dry leaves', note: 'Worm bedding (and wet cardboard for the traps).' },\n      { id: 'i-water', name: 'Chlorine-free water', note: 'Rain or catchment water, or tap water left open 24 hours.' },\n    ] },\n  ];\n\n  // ---------------------------------------------------------------- dates\n\n  function day(w, c) { return (w - 1) * 7 + c; }\n  function weekOf(n) { return Math.floor((n - 1) / 7) + 1; }\n  function cycleOf(n) { return ((n - 1) % 7) + 1; }\n\n  // Nuruk: batch 1 on day 4, then one batch each week on day 2 of the week.\n  function nurukPress(k) { return k === 1 ? 4 : day(k, 2); }\n  function nurukWild(k) { return k <= 3 || (k - 1) % 6 === 0; }\n  // Brown rice vinegar: batch 1 on day 1, then every 4 weeks (weeks 5, 9...).\n  function brvStart(k) { return k === 1 ? 1 : day(1 + 4 * (k - 1), 4); }\n  function brvStrain(k) { return k === 1 ? 16 : brvStart(k) + 14; }\n  function brvTest(k) { return k === 1 ? 86 : brvStrain(k) + 70; }\n  // A fresh wild LAB catch every 6 weeks (weeks 7, 13, 19...).\n  function wildLabWeek(w) { return w >= 7 && (w - 7) % 6 === 0; }\n  // Vinegar for WCA: store 5% rice vinegar until your own tests 5% (day 86).\n  var OWN_VINEGAR_DAY = 86;\n\n  function task(key, proc, guide, title, minutes, line, extra) {\n    var t = { key: key, proc: proc, guide: guide, title: title, minutes: minutes, line: line || '' };\n    if (extra) Object.keys(extra).forEach(function (k) { t[k] = extra[k]; });\n    return t;\n  }\n\n  // -------------------------------------------------------------- the day\n\n  function jobs(n) {\n    var w = weekOf(n);\n    var c = cycleOf(n);\n    var out = [];\n    var add = function () { out.push(task.apply(null, arguments)); };\n\n    // ---- Week 1 and 2: starting everything from scratch.\n    if (n === 1) {\n      add('setup', 'setup', 'setup', 'Set up your work station', 20, 'Shelf, fridge shelf, cooler, labels. Start the pest jar and save eggshells.');\n      add('lab-capture-1', 'lab', 'lab-capture', 'LAB #1: catch wild LAB in rice rinse water', 15, 'Two cloudy rinses in a jar, paper cover, still and shaded.');\n      add('brv-1', 'wca', 'brv-start', 'Start brown rice vinegar #1', 30, '500 g cooked brown rice + 500 g brown sugar + water. Your own vinegar for WCA.');\n      add('worm-trap', 'worms', 'worm-trap', 'Set worm traps tonight', 20, 'Wet cardboard over fruit scraps where things rot.');\n    }\n    if (n === 2) {\n      add('worm-hunt', 'worms', 'worm-hunt', 'Collect wild composting worms', 45, 'Small, quick, red-purple worms from rotting matter. Not soil worms.');\n      add('worm-bin', 'worms', 'worm-bin', 'Set up the worm bin', 40, 'Damp bedding, soil, worms, 1\\u20132 cups scraps. Then no food for 2 weeks.');\n    }\n    if (n === 3) add('imo-box-1', 'ipmo', 'imo-box', 'IMO + IPMO boxes round #1: cook rice, set them out', 60, 'Firm rice, pests in the IPMO box, leaf litter, roof. No pests yet? Set the IMO box now and the IPMO box next round.');\n    if (n === 4) add('lab-milk-1', 'lab', 'lab-milk', 'LAB #1: milk stage (1 to 10)', 15, 'Only when it smells sour with a mat on top; not yet? do it tomorrow.');\n    if (n === 5) {\n      add('pnsb-1', 'pnsb', 'pnsb-expand', 'PNSB jug #1 from your stock', 25, 'Food mix at pH 7.0, 100 mL of your best jug, no air gap, under the light.');\n      add('shells-1', 'wca', 'shells-roast', 'Roast eggshells (200 g)', 50, 'Low heat, about 45 minutes, light tan.');\n    }\n    if (n === 6) {\n      add('imo-collect-1', 'ipmo', 'imo-collect', 'Collect round #1 boxes: make IMO-2 and IPMO-2', 40, 'White fluffy rice + equal weight brown sugar, jars 2/3 full, cool shade 7 days.');\n      add('wca-1', 'wca', 'wca-start', 'WCA #1: 50 g shells into 500 g 5% rice vinegar', 25, 'Store vinegar this time only. Cloth cover, never a lid.');\n    }\n    if (n === 8) {\n      add('lab-strain-1', 'lab', 'lab-strain', 'LAB #1: strain and refrigerate', 20, 'pH 4.6 or below. Not separated yet? tomorrow.');\n      add('labsp-1', 'labsp', 'lab-spirulina', 'LAB + spirulina #1', 15, '2 g spirulina + 1 tsp brown sugar in 500 mL fresh LAB, 2\\u20133 days.');\n    }\n    if (n === 13) add('bran-1', 'bokashi', 'bokashi-bran', 'Bokashi bran #1 with your LAB and IMO-2', 40, '2.5 lb bran, 2\\u00bd cups water, 1 Tbsp each LAB, IMO-2, molasses. Sealed 2 weeks.');\n    if (n === brvStrain(1)) add('brv-strain-1', 'wca', 'brv-strain', 'Strain brown rice vinegar #1', 20, 'Into a wide jar, cloth cover, 2\\u20133 months to vinegar.');\n    if (n === brvTest(1)) add('brv-test-1', 'wca', 'brv-test', 'Test vinegar #1: 5% yet?', 15, 'From the next WCA on, use your own 5% vinegar.');\n\n    // ---- Day 1 of the week: strain fresh wild LAB first (when due) so weekly milk transfer uses it right away!\n    if (c === 1 && w >= 8 && wildLabWeek(w - 1)) add('lab-wild-strain', 'lab', 'lab-strain', 'Strain the fresh wild LAB and refrigerate', 20, 'pH 4.6 or below. Strain first so today\\u2019s milk transfer uses this fresh wild serum.');\n    if (c === 1 && w >= 3) {\n      add('lab-transfer', 'lab', 'lab-transfer', 'LAB #' + (w - 1) + ': weekly milk transfer (1 to 10)', 15, '60 mL of your newest serum + 600 mL milk.');\n      add('wca', 'wca', 'wca-start', 'WCA #' + (w - 1) + ': strain last week\\u2019s jar, start a new one', 25,\n        n >= OWN_VINEGAR_DAY ? '50 g shells + 500 g of your own 5% vinegar.' : '50 g shells + 500 g 5% rice vinegar (store vinegar until yours tests 5%).');\n      add('worm-feed', 'worms', 'worm-feed', 'Feed the worm bin', 15, w >= 10 ? 'Feed the LEFT half only: the right half is finishing into castings.' : '1\\u20132 cups chopped scraps, buried; less if last week\\u2019s is not gone.');\n    }\n    if (c === 1 && wildLabWeek(w)) add('lab-wild', 'lab', 'lab-capture', 'Fresh wild LAB: a new rice rinse catch', 15, 'Every 6 weeks the culture starts wild again.');\n\n    // ---- Day 2: nuruk (supports both Onepotato boiled potato bath-disk & cracked wheat disk).\n    var nGuide = (window.__bossNurukStyle === 'wheat') ? 'nuruk-make' : 'nuruk-potato';\n    var nVerb = (window.__bossNurukStyle === 'wheat') ? 'grind, mix and press wheat disks' : 'boil potato starch, mash & press bath-shaped disks';\n    if (c === 2 && w >= 2) {\n      add('nuruk', 'nuruk', nGuide, 'Nuruk #' + w + ': ' + nVerb, 60,\n        nurukWild(w) ? 'Wild batch: no starter, fungi colonize from local air & dry leaves/straw.' : 'Backslop: fold 1\\u20132 Tbsp crumbs from your best graded disk into the cooled mash/dough.');\n    }\n    if (n === 4) add('nuruk-1', 'nuruk', nGuide, 'Nuruk #1: ' + nVerb, 60, 'Wild batch: no starter.');\n    for (var k = 1; nurukPress(k) + 21 <= n; k++) {\n      if (nurukPress(k) + 21 === n) add('nuruk-dry-' + k, 'nuruk', 'nuruk-dry', 'Nuruk #' + k + ': move the disks to dry', 10, '3 weeks in the box are up. Shade, air all around.');\n      if (nurukPress(k) + 49 === n) add('nuruk-grade-' + k, 'nuruk', 'nuruk-grade', 'Nuruk #' + k + ': grade and store', 15, 'Hard, light, threaded through. Mark your best disk as seed.');\n    }\n\n    // ---- Day 3: boxes (odd weeks), bokashi bran (every 4 weeks), castings and tea.\n    if (c === 3 && w >= 3 && w % 2 === 1) add('imo-box', 'ipmo', 'imo-box', 'IMO + IPMO boxes round #' + ((w - 1) / 2 + 1) + ': set them out', 60, 'Firm rice, 5\\u201310 dead pests in the IPMO box.');\n    if (c === 3 && w >= 6 && w % 4 === 2) add('bran', 'bokashi', 'bokashi-bran', 'Bokashi bran #' + ((w - 2) / 4 + 1), 40, 'Your LAB + IMO-2 + molasses on 2.5 lb bran, sealed 2 weeks.');\n    if (c === 3 && w >= 14 && (w - 14) % 4 === 0) add('harvest', 'worms', 'worm-harvest', 'Harvest castings from the rested side', 45, w === 14 ? 'Your first castings. Not finished yet? put it back and keep feeding the other side.' : 'Then switch sides.');\n    if (c === 3 && w >= 14) add('tea-prefeed', 'tea', 'tea-prefeed', 'Compost tea: fungal pre-feed', 10, '1 cup castings, fish hydrolysate, a crumb of nuruk; 2 days in a box.');\n\n    // ---- Day 4: PNSB, eggshells, IPMO bran and soil stages, vinegar.\n    if (c === 4 && w >= 3 && w % 2 === 1) add('pnsb', 'pnsb', 'pnsb-expand', 'PNSB jug #' + ((w - 1) / 2 + 1) + ': a fresh jug from your best', 25, 'Food mix at pH 7.0, 100 mL parent, no air gap.');\n    if (c === 4 && w >= 4 && w % 4 === 0) add('shells', 'wca', 'shells-roast', 'Roast eggshells for the next 4 weeks (200 g)', 50, 'Low heat, about 45 minutes, light tan.');\n    if (c === 4 && w >= 6 && w % 4 === 2) add('ipmo-3', 'ipmo', 'ipmo-3', 'IPMO-3: grow the culture on bran', 40, '10 g IPMO-2 in up to 5 L water on 2.5 kg bran; pile 8 in high.');\n    if (c === 4 && w >= 7 && w % 4 === 3) add('ipmo-4', 'ipmo', 'ipmo-4', 'IPMO-4: mix the bran culture with soil', 30, 'Equal weights culture and field + woodland soil.');\n    if (c === 4 && wildLabWeek(w)) add('lab-wild-milk', 'lab', 'lab-milk', 'Fresh wild LAB: milk stage', 15, 'When the rice rinse is sour with a mat.');\n    for (var b = 2; brvStart(b) <= n; b++) {\n      if (brvStart(b) === n) add('brv-' + b, 'wca', 'brv-start', 'Start brown rice vinegar #' + b, 30, 'Keeps your own vinegar coming.');\n      if (brvStrain(b) === n) add('brv-strain-' + b, 'wca', 'brv-strain', 'Strain brown rice vinegar #' + b, 20, 'Wide jar, cloth cover.');\n      if (brvTest(b) === n) add('brv-test-' + b, 'wca', 'brv-test', 'Test vinegar #' + b + ': 5% yet?', 15, '');\n    }\n\n    // ---- Day 5: LAB strain and spirulina; tea brew.\n    if (c === 5 && w >= 3) {\n      add('lab-strain', 'lab', 'lab-strain', 'LAB #' + (w - 1) + ': strain and refrigerate', 20, 'pH 4.6 or below. Not separated yet? tomorrow.');\n      add('labsp', 'labsp', 'lab-spirulina', 'LAB + spirulina #' + (w - 1), 15, '2 g spirulina + 1 tsp brown sugar in 500 mL fresh LAB.');\n    }\n    if (c === 5 && w >= 14) add('tea-brew', 'tea', 'tea-brew', 'Compost tea: start the brew', 15, '1 gal water, pre-fed castings in the bag, 1 tsp molasses, strong bubbles.');\n\n    // ---- Day 6: collect boxes (odd weeks), store IMO-2 (even weeks), liquid IPMO, bokashi buckets, tea.\n    if (c === 6 && w >= 3 && w % 2 === 1) add('imo-collect', 'ipmo', 'imo-collect', 'Collect round #' + ((w - 1) / 2 + 1) + ' boxes: make IMO-2 and IPMO-2', 40, 'Equal weight brown sugar, jars 2/3 full, cool shade 7 days.');\n    if (c === 6 && w >= 2 && w % 2 === 0) add('imo-store', 'ipmo', 'imo-store', 'Move last week\\u2019s IMO-2 and IPMO-2 to cool storage', 5, 'Thick syrup, paper covers stay on.');\n    if (c === 6 && w >= 2) add('liquid-ipmo', 'ipmo', 'liquid-ipmo', 'Liquid IPMO: mix and use it today', 20, '2 g IPMO-2 per liter for the soil, 1 g per liter for leaves.');\n    if (n === day(4, 6)) add('bucket-start', 'bokashi', 'bokashi-bucket', 'Bokashi: open bran #1, start filling bucket A', 10, 'Scraps 1 in deep, 1\\u20132 Tbsp bran, press, lid tight.');\n    if (c === 6 && w >= 8 && w % 2 === 0) add('bucket-empty', 'bokashi', 'bokashi-bucket', 'Bokashi: empty the bucket sealed 2 weeks ago', 25, '1\\u20132 cups into the worm bin, the rest into the soil factory.');\n    if (c === 6 && w >= 6 && w % 2 === 0) add('bucket-seal', 'bokashi', 'bokashi-bucket', 'Bokashi: seal the full bucket, start filling the other', 10, 'Last layer of bran, press, date it.');\n    if (c === 6 && w >= 14) add('tea-scope', 'tea', 'tea-scope', 'Compost tea: microscope check, then use it', 30, 'Smell, a drop at 100\\u00d7 and 400\\u00d7, write it down, use within 4 hours.');\n\n    // ---- Day 7: light. The review.\n    if (c === 7) add('review', 'rounds', 'review', 'Weekly review', 15, 'Count what is ready, throw out what failed, look at next week.', { carry: false });\n\n    return out;\n  }\n\n  // ------------------------------------------------------------- rounds\n\n  /** Today's checks, from whatever is going. */\n  function roundsFor(n) {\n    var w = weekOf(n);\n    var c = cycleOf(n);\n    var subs = [];\n    subs.push('PNSB jugs: look at the color; let out gas from any swollen jug (outside, pointed away)');\n    var labGoing = n <= 8 || (w >= 3 && c <= 5) || (wildLabWeek(w) && c >= 1) || (w >= 8 && wildLabWeek(w - 1) && c === 1);\n    if (labGoing) subs.push('LAB jars on the shelf: look, do not stir; covers on');\n    if ((n >= 8 && n <= 11) || (w >= 3 && c >= 5) || (w >= 4 && c === 1)) {\n      subs.push(c === 1 || n === 11 ? 'LAB + spirulina: check pH 4.6 or below and smell, then into the fridge' : 'LAB + spirulina: swirl it');\n    }\n    var flip = [];\n    var vent = [];\n    var dry = [];\n    for (var k = 1; nurukPress(k) < n; k++) {\n      var age = n - nurukPress(k);\n      if (age >= 1 && age <= 7) flip.push(k);\n      else if (age > 7 && age < 21) vent.push(k);\n      else if (age > 21 && age < 49 && age % 3 === 0) dry.push(k);\n    }\n    if (flip.length) subs.push('Nuruk #' + flip.join(', #') + ' (week 1): flip every disk, wipe the water off the lid');\n    if (vent.length) subs.push('Nuruk #' + vent.join(', #') + ': flip every disk, small vent open in the lid');\n    if (dry.length) subs.push('Drying nuruk #' + dry.join(', #') + ': turn the disks over');\n    for (var b = 1; brvStart(b) < n; b++) {\n      if (n > brvStart(b) && n < brvStrain(b)) subs.push('Brown rice vinegar #' + b + ': stir it');\n    }\n    if (n >= 6) subs.push('WCA jar: still bubbling? Cloth cover on, never a lid');\n    if (n >= 3) subs.push('Worm bin: squeeze test; fix dry or soggy bedding');\n    if (n > day(4, 6)) subs.push('Bokashi: today\\u2019s scraps in, 1\\u20132 Tbsp bran, press, lid tight; drain every few days');\n    if ((n >= 4 && n <= 5) || (w >= 3 && w % 2 === 1 && (c === 4 || c === 5))) subs.push('Boxes in the woods: roofs still on after rain?');\n    for (var p = 6; p <= w; p++) {\n      if (p % 4 !== 2) continue;\n      var mix = day(p, 4);\n      if (n > mix && n <= mix + 7) subs.push('IPMO-3 pile: thermometer in the middle; at 122 \\u00b0F turn and spread it (turn at least every other day)');\n      if (n > mix + 7 && n <= mix + 14) subs.push('IPMO-4: thermometer; turn at 122 \\u00b0F; done when it cools to air temperature');\n    }\n    if (w >= 14 && c === 5) subs.push('Tea brew: pump running, bubbles rolling across the top');\n    return subs;\n  }\n\n  function tasksFor(n) {\n    if (n < 1) return [];\n    var list = [];\n    if (n >= 2) {\n      var subs = roundsFor(n);\n      list.push(task('rounds', 'rounds', 'rounds', 'Daily rounds', subs.length > 5 ? 15 : 10, 'Tick each check as you go.', { carry: false, subs: subs }));\n    }\n    return list.concat(jobs(n));\n  }\n\n  var milestones = [\n    { day: 1, text: 'Start: LAB catch, vinegar #1, worm traps' },\n    { day: 2, text: 'Worm bin set up with your wild worms' },\n    { day: 4, text: 'First nuruk disks pressed' },\n    { day: 8, text: 'First LAB serum, first LAB + spirulina' },\n    { day: 13, text: 'First IMO-2 and IPMO-2 ready; first liquid IPMO; bokashi bran #1' },\n    { day: 16, text: 'Vinegar #1 into its vinegar stage' },\n    { day: 25, text: 'Nuruk #1 out of the box to dry' },\n    { day: 27, text: 'Bokashi bran #1 ready: bucket A starts' },\n    { day: 46, text: 'First IPMO-4 (your expanded pest culture)' },\n    { day: 53, text: 'First nuruk disks graded and stored' },\n    { day: 86, text: 'Deadline: test your own vinegar; WCA switches to it' },\n    { day: 94, text: 'First castings harvest from your own worms' },\n    { day: 96, text: 'First compost tea brew; microscope check the next day' },\n  ];\n\n  window.BOSS_PLAN = {\n    procs: procs,\n    needs: needs,\n    guides: window.BOSS_GUIDES,\n    tasksFor: tasksFor,\n    milestones: milestones,\n  };\n})();\n\n  </script>\n\n  <!-- Master Boss Engine (Apps + Giveaways + Live Orders + Direct Social Posting + Hours + Soil Track) -->\n  <script>\n  (function () {\n    \"use strict\";\n\n    var STORAGE_KEY = \"josh_master_boss_v570\";\n    var LEGACY_GIVEAWAYS_KEY = \"orbie_giveaways_reads_pwa_v1\";\n    var LEGACY_SOIL_KEY = \"drdirt-boss-v1\";\n\n    var IS_LIVE_HUB = false;\n    try {\n      IS_LIVE_HUB = /\\.(workers\\.dev|pages\\.dev|alongwithyou\\.app)$/i.test(window.location.hostname || \"\");\n    } catch (_e) {\n      IS_LIVE_HUB = false;\n    }\n\n    var BANDIT_CATALOG = [\n  {\n    armId: \"kidsdesk:fb-story-giveaway\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    openParam: \"bookmaker\",\n    ref: \"fb-story-giveaway\",\n    requiresExactVideo: true,\n    label: \"Monday Weekly Kid Story Giveaway + Free Local Readings (Opens Bookmaker)\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"Ask your kid one question at dinner tonight:\\n\\\"If we made a real picture book tomorrow, who's the hero and what silly problem happens?\\\"\\n\\nParents: drop their exact words in the comments below (2 or 3 sentences is plenty!).\\n\\nEvery week I personally read every idea and turn my favorite into a fully illustrated digital + printable picture book \u2014 100% free. And if you're local (teachers, homeschool groups, classrooms, or library circles), message me \u2014 I do free live readings for kids.\\n\\nExplore 250+ free illustrated books, hands-on math, phonics, and Bookmaker (zero ads):\\n\ud83d\udc49 {{LINK}}\\n\\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)\"\n  },\n  {\n    armId: \"playrug:fb-bear-giveaway\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    openParam: \"teddy\",\n    ref: \"fb-bear-giveaway\",\n    requiresExactVideo: true,\n    label: \"Wednesday Weekly Raggedy Bear Giveaway (Opens Teddy Maker)\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"Every little kid has THAT one stuffed animal.\\nThe floppy ear. The stitched-up rip on the right foot. The faded ribbon you hope never gets lost at the store.\\n\\nParents: drop a comment telling me the story of your child's most loved, well-worn stuffed friend.\\n\\nEvery week I pick my favorite story and paint their stuffed companion \u2014 patches, wear-marks, and all \u2014 into warm storybook watercolor right inside their playRug room for free.\\n\\nTry the Room Teddy Maker (plus quiet watercolors, sand-tray letters, and 120 free phonics readers):\\n\ud83d\udc49 {{LINK}}\\n\\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)\"\n  },\n  {\n    armId: \"playrug:fb-xylophone-quiz\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    openParam: \"secret-music\",\n    ref: \"fb-xylophone-quiz\",\n    requiresExactVideo: true,\n    manualQuizOnly: true,\n    label: \"Friday 8-Bar Xylophone 'Name That Song' Giveaway (Requires Song Video)\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"Parents: bet you didn't think a real 8-bar kids wooden xylophone could play this song without faking a single note.\\n\\nNo bent synth notes \u2014 just 8 honest C-to-C wooden bars arranged across Kids Songs plus favorites from the 1950s through the 2020s so parents and kids can both play real music.\\n\\nFirst parent to name this song in the comments wins a free custom illustrated storybook or custom Room Teddy!\\n\\nPlay songs from your decade free here:\\n\ud83d\udc49 {{LINK}}\\n\\n(Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)\"\n  },\n  {\n    armId: \"kidsdesk:reel-bookmaker\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    openParam: \"bookmaker\",\n    ref: \"reel-bookmaker\",\n    requiresExactVideo: true,\n    label: \"Bookmaker Magic \u2014 Speak an Idea Into a Real Illustrated Book\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"Watch what happens when a child speaks their own story idea out loud into the open book on kidsDesk.\\n\\nInside Bookmaker, families turn their own characters and bedtime ideas into illustrated storybooks across 34 hand-crafted art styles\u2014and print them out on real paper to read and color at the kitchen table.\\n\\nOpens straight to Bookmaker in your browser (no sign-up, zero ads, plus 40+ free games & 260+ free books): {{LINK}}\"\n  },\n  {\n    armId: \"kidsdesk:reel-orbies-show\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    ref: \"reel-orbies-show\",\n    requiresExactVideo: true,\n    label: \"Orbie's Show \u2014 Earned Physics & Math Cartoon Break Reel\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"Most kids' apps hand out loud cartoons nonstop just to keep kids glued to the glass.\\n\\nOn kidsDesk, kids earn short tabletop physics and fraction cartoons like Orbie's Show after solving 7 hands-on math or fraction problems\u2014a quick laugh that rewards real effort before jumping right back into building and reading.\\n\\nOpens free in your browser (zero ads, built-in shutoff timer): {{LINK}}\"\n  },\n  {\n    armId: \"playrug:reel-teddy\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    openParam: \"teddy\",\n    ref: \"reel-teddy\",\n    requiresExactVideo: true,\n    label: \"Create-a-Teddy \u2014 Turn 1\u20133 Photos Into Their Room Companion\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"Every little kid has that one stuffed animal that goes everywhere with them.\\n\\nParents can snap 1 to 3 photos of their child's real teddy bear or plushie\u2014adding details like a stitched paw or faded ribbon\u2014and playRug paints them into warm storybook watercolor right inside their room while deleting the raw photos immediately.\\n\\nOpens straight to the Room Teddy Maker (zero ads): {{LINK}}\"\n  },\n  {\n    armId: \"playrug:reel-xylophone\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    openParam: \"secret-music\",\n    ref: \"reel-xylophone\",\n    requiresExactVideo: true,\n    label: \"Secret Wooden Xylophone \u2014 Classics by Decade for Parents & Kids\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"Parents need a little joy too. Tucked inside playRug is an honest 8-bar wooden C-to-C xylophone where every song is arranged strictly for real wooden bars\u2014sectioned by Kids Songs plus favorites from the 1950s through the 2020s so you can play a song you love and hand it to your child.\\n\\nTap the glowing wooden bars free in your browser (zero ads): {{LINK}}\"\n  },\n  {\n    armId: \"kidsdesk:fb-group-story\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    ref: \"fb-group-story\",\n    requiresExactVideo: false,\n    label: \"Honest Anti-Tablet Post (Main kidsDesk Overview)\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"Honestly, I have reservations about tablets myself. I moved my family out to rural Hawai\u02bbi to get away from the noise and the chaos, not add to it.\\n\\nMost kids' apps are built like little slot machines to keep them glued to a glass screen. I wanted the opposite\u2014something calm enough to reach a kid who's been pulled into tablets, teach them something real, and gently shut itself off so they go outside.\\n\\nSo besides soil and writing books, I built kidsDesk (50+ illustrated read-aloud books per age up to age 12, hands-on fraction scales, sound blending, and a printable book maker\u2014free in your browser with no ads and no chat rooms).\\n\\nTry it free here: {{LINK}}\"\n  },\n  {\n    armId: \"kidsdesk:fb-family-3apps\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    ref: \"fb-family-3apps\",\n    requiresExactVideo: false,\n    label: \"Our Calm Zero-Ad Spaces \u2014 20 Minutes, Then Go Outside\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"I'll be honest\u2014even I hesitate before handing a screen to a kid. We moved to rural Hawai\u02bbi for real dirt, real books, and quiet, and most apps feel like the exact opposite of that.\\n\\nSo I built calm, zero-ad browser spaces meant to be used for 20 minutes and put away:\\n\\n1. playRug (ages 2\u20135): Quiet watercolors, finger-tracing letters in sand, Create-a-Teddy, and 120 decodable phonics books for first-time readers (https://playrug.alongwithyou.app/?ref=fb-family-3apps)\\n2. kidsDesk (ages 4\u201312): A sunny wooden desk with 260+ free illustrated stories through middle-grade chapter books, 40+ free hands-on games, hands-on catapult math and fraction scales, a built-in shutoff timer, and a printable book maker ({{LINK}})\\n\\nNo downloads, no logins required to explore, and zero ads.\"\n  },\n  {\n    armId: \"kidsdesk:reel-dinner\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    ref: \"reel-dinner\",\n    requiresExactVideo: false,\n    label: \"20-Minute Dinner Prep \u2014 Productive Quiet Time\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"I don't love tablets either. That's why I built kidsDesk with a gentle shutoff timer and books you can print out on paper\u2014so when you genuinely need 20 or 30 quiet minutes to get dinner on the table, they're reading real illustrated stories or balancing fraction scales instead of zoning out on endless feeds.\\n\\nOpens free in Safari or Chrome with no sign-up, zero ads, 40+ free games & 260+ free books: {{LINK}}\"\n  },\n  {\n    armId: \"kidsdesk:teacher-share\",\n    appId: \"kidsdesk\",\n    appName: \"kidsDesk\",\n    ref: \"teacher-share\",\n    requiresExactVideo: true,\n    label: \"Teachers, Tutors & Homeschool Parents (Learning Center)\",\n    defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n    text: \"After 20+ years teaching and coaching kids, I still prefer real paper and real dirt over screens. To me, a screen only earns its place when it makes a hard idea click faster so a kid can get back to real life.\\n\\nOn kidsDesk, kids watch 1/4 + 1/4 level an actual balance scale, roll letter blends down a wooden ramp as one continuous sound, and read 250+ illustrated books with a clean 2-line reader. Free in any browser with zero student logins or ads: {{LINK}}\"\n  },\n  {\n    armId: \"playrug:fb-preschool\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    ref: \"fb-preschool\",\n    requiresExactVideo: false,\n    label: \"Honest Anti-Tablet Preschool Post (Main playRug Overview)\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"I'll be the first to admit I don't think toddlers belong on tablets. We live out in rural Hawai\u02bbi, and I'd pick mud, wooden blocks, and a paper picture book over a screen every single day.\\n\\nStill, every parent hits those 15 minutes where you have to cook dinner or help an older sibling. I built playRug\u2014quiet watercolors, sand-tray letter tracing, Create-a-Teddy, and 120 gentle first-reader phonics books.\\n\\nZero ads, opens free in your browser, and calm enough to put right back down: {{LINK}}\"\n  },\n  {\n    armId: \"playrug:fb-first-readers\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    ref: \"fb-first-readers\",\n    requiresExactVideo: true,\n    label: \"120 Free First-Reader Phonics Books\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"I'm pretty old-school about screens, so when I wrote and illustrated 120 First Reader and Step-2 decodable phonics books for playRug, I stripped out all the hyper cartoon noise\u2014just step-by-step words, warm watercolor pages, pure letter sounds, and sand-tray tracing.\\n\\n100% free in your browser with zero sign-up: {{LINK}}\"\n  },\n  {\n    armId: \"playrug:reel-moon\",\n    appId: \"playrug\",\n    appName: \"playRug\",\n    ref: \"reel-moon\",\n    requiresExactVideo: true,\n    label: \"Quiet Bedtime & Moon Telescope\",\n    defaultUrl: \"https://playrug.alongwithyou.app\",\n    text: \"Most toddler apps wind kids up right when they need to slow down. On playRug, there are no flashing points or buzzers\u2014just quiet watercolors, a brass window telescope looking out at the moon, and a silk Goodnight Curtain when playtime is over.\\n\\nOpens free in Safari or Chrome with no sign-up, zero ads, 40+ free games & 260+ free books: {{LINK}}\"\n  },\n  {\n    armId: \"backroom:fb-teen-preview\",\n    appId: \"backroom\",\n    appName: \"backRoom\",\n    ref: \"fb-teen-preview\",\n    requiresExactVideo: false,\n    label: \"Pulling Teens Back Into Real Life\",\n    defaultUrl: \"https://backroom.alongwithyou.app\",\n    text: \"I moved to rural Hawai\u02bbi to get away from endless noise, and watching what scrolling feeds do to teenagers made me want to build the exact opposite.\\n\\nbackRoom hands teens tools that send them back out into the real world: 30 step-by-step guides for fixing their own bike chain, skateboard bearings, flat car tire, or tripped breaker, plus posable comic studios.\\n\\nEarly preview free in your browser (zero ads, no login): {{LINK}}\"\n  },\n  {\n    armId: \"backroom:reel-diy\",\n    appId: \"backroom\",\n    appName: \"backRoom\",\n    ref: \"reel-diy\",\n    requiresExactVideo: true,\n    label: \"30 Real-Life Car, Bike & Home Fixes\",\n    defaultUrl: \"https://backroom.alongwithyou.app\",\n    text: \"A phone should help a teenager fix a dropped bike chain, check their own car oil, or reset a tripped breaker\u2014not trap them scrolling for three hours.\\n\\nAll 30 illustrated skate, bike, car, and home fix-it walkthroughs are open free in your browser: {{LINK}}\"\n  },\n  {\n    armId: \"backroom:reel-comics\",\n    appId: \"backroom\",\n    appName: \"backRoom\",\n    ref: \"reel-comics\",\n    requiresExactVideo: true,\n    label: \"Make Comics Instead of Scrolling\",\n    defaultUrl: \"https://backroom.alongwithyou.app\",\n    text: \"Twenty minutes building your own posable manga or 1930s ink comic beats two hours of passive scrolling every time. No account, no ads, no download\u2014open free in your browser: {{LINK}}\"\n  }\n];\n\n    // Extra standalone post templates for Saturday Live Reading & Winner Reveal\n    var EXTRA_POST_ARMS = [\n      {\n        armId: \"kidsdesk:fb-live-reading\",\n        appId: \"kidsdesk\",\n        appName: \"kidsDesk\",\n        openParam: \"bookmaker\",\n        ref: \"fb-live-reading\",\n        label: \"Saturday 'Going Live in 15 Minutes' Free Story Reading\",\n        defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n        text: \"Going LIVE in 15 minutes to read this week's winning kid-invented picture book out loud! \ud83d\udcd6\u2728\\n\\nBring the kids around \u2014 after we read this week's winning story together, drop your child's 2-sentence story idea in the live chat for next week's free illustrated book giveaway!\\n\\nFollow along free (zero ads): {{LINK}}\"\n      },\n      {\n        armId: \"kidsdesk:fb-winner-reveal\",\n        appId: \"kidsdesk\",\n        appName: \"kidsDesk\",\n        openParam: \"bookmaker\",\n        ref: \"fb-winner-reveal\",\n        label: \"Friday / Saturday Winning Kid Book Reveal Post\",\n        defaultUrl: \"https://kidsdesk.alongwithyou.app\",\n        text: \"Look what a young author dreamed up this week! \ud83c\udf1f\ud83d\udcd6\\n\\nEvery week parents drop their kid's wildest 2-sentence story idea in the comments, I read every single one, and we turn the winner into a full illustrated picture book for free.\\n\\nWant to build and print a book with your child tonight (or explore 370+ free ad-free books across kidsDesk & playRug)?\\n\ud83d\udc49 {{LINK}}\\n\\nParents: drop your child's idea below for next Monday's giveaway! (Parent-entered giveaway 18+; no purchase necessary; not sponsored by Meta or YouTube.)\"\n      }\n    ];\n\n    var ALL_POST_ARMS = BANDIT_CATALOG.concat(EXTRA_POST_ARMS);\n\n    var QUICK_SNIPPETS = {\n      permDm: \"Aloha! Your child's story idea won this week's free custom illustrated picture book! Before I share our book-reveal clip, is it okay if I credit the cover with just their first name and age (no last name or photo)? I'll also send over your printable PDF keepsake and a free 350-credit pass!\",\n      runnerUp: \"I loved your child's idea too much to leave them out this week \u2014 send me a quick DM with the word BOOK and I'll send you a free pass so you two can illustrate their story together tonight!\",\n      firstComment: \"Example to kick things off: 'A sleepy garbage truck in Hawai\u02bbi who sneezes giant rainbow soap bubbles every time he sees a chicken!' Drop your kid's exact words below \ud83d\udc47\",\n      bearCode: \"wonderful\"\n    };\n\n    var XYLOPHONE_QUIZ_SONGS = [\n      { id: \"sq1\", decade: \"1950s\", title: \"La Bamba / Twisting C-to-C Hook\" },\n      { id: \"sq2\", decade: \"1960s\", title: \"Yellow Submarine / Lean On Me Hook\" },\n      { id: \"sq3\", decade: \"1970s\", title: \"Three Little Birds / Ode to Joy Groove\" },\n      { id: \"sq4\", decade: \"1980s\", title: \"Don't Worry Be Happy / True Colors Phrase\" },\n      { id: \"sq5\", decade: \"1990s\", title: \"All Star / You've Got a Friend Hook\" },\n      { id: \"sq6\", decade: \"2000s\", title: \"Somewhere Over the Rainbow (Iz Style)\" },\n      { id: \"sq7\", decade: \"2010s\", title: \"Count on Me / Shake It Off Melody\" },\n      { id: \"sq8\", decade: \"2020s\", title: \"Golden Hour / Cozy Family Favorite\" }\n    ];\n\n    var ONLINE_READ_STEPS = [\n      { id: \"or1\", text: \"Confirm parent permission to share child's first name + age only (zero last names, addresses, or kid photos).\" },\n      { id: \"or2\", text: \"Post the 'Going Live in 15 Minutes' teaser directly from The Boss with your ?open=bookmaker link.\" },\n      { id: \"or3\", text: \"Open the winning child's finished book in Fullscreen Reader on iPad/desktop (turn Do Not Disturb ON).\" },\n      { id: \"or4\", text: \"Read the child's original 2-sentence prompt first, then read their illustrated pages out loud warmly.\" },\n      { id: \"or5\", text: \"Invite parents watching live to drop next week's 2-sentence kid idea right in the live comments before signing off.\" },\n      { id: \"or6\", text: \"Save the replay & trim a 15\u201320 second highlight clip into Launch Hub's Video Vault.\" }\n    ];\n\n    var LOCAL_READ_STEPS = [\n      { id: \"lr1\", text: \"Ask the teacher, librarian, or co-op host 2 days ahead for 1 silly class hero + 1 silly local problem to pre-make a 'Written by [Class Name]' book.\" },\n      { id: \"lr2\", text: \"Print 1 physical copy (or bring iPad/TV screen) with your playRug / kidsDesk QR code on the back page so all 20\u201325 kids take the link home.\" },\n      { id: \"lr3\", text: \"Do a 15-minute expressive live reading + 3 minutes letting kids play 1 song on the 8-bar wooden xylophone.\" },\n      { id: \"lr4\", text: \"Leave 3 free 350-credit gift cards/codes with the teacher or host for families who ask after.\" }\n    ];\n\n    // Add Onepotato Boiled Potato Bath-Disk Nuruk guide + App Launch & Maintenance Guides into window.BOSS_GUIDES\n    window.BOSS_GUIDES = window.BOSS_GUIDES || {};\n    Object.assign(window.BOSS_GUIDES, {\n      \"nuruk-potato\": {\n        proc: \"nuruk\",\n        title: \"Nuruk (Nov 10 Style): boiled potato starch + bath-shaped disks\",\n        time: \"60 minutes active, then 3 weeks in the nuruk box\",\n        why: \"Your Nov 10 onepotato-style fungal diversity cake: boiled mashed potato provides readily available gelatinized starch alongside coarse grain/bran channels so wild local fungi (Aspergillus, Rhizopus) and yeasts thread rapidly all the way through the firm bath-bar-shaped cake.\",\n        need: [\n          \"350 g whole wheat berries (coarsely cracked) + 150 g peeled potato, boiled until fork-soft and mashed warm\",\n          \"Cooking water from the potato (chlorine-free) \u2014 only a splash if needed to reach 28\u201330% clumping moisture\",\n          \"Backslop batches only: 1\u20132 Tbsp crushed crumbs from your best graded nuruk disk (skip on wild batches)\",\n          \"Clean cloth & oval/rounded bath-bar mold (or hand-pressed palm mold with a thumb hollow in the center)\",\n          \"Insulated nuruk box lined with dry straw, dry banana leaves, or hala/pine litter\"\n        ],\n        steps: [\n          \"Boil the peeled potato chunks in chlorine-free water until soft, drain (saving a splash of starchy water), mash smooth, and let cool to lukewarm (below 95 \u00b0F / 35 \u00b0C so heat never kills wild spores).\",\n          \"Pulse the wheat berries in short bursts so they stay coarse and gritty for air channels.\",\n          \"If this is a backslop batch, mix 1\u20132 Tbsp crumbs from your best graded disk into the cracked grain first.\",\n          \"Knead the warm mashed potato into the cracked grain with your hands until a squeezed fist holds together tightly without dripping water. Add a teaspoon of potato water only if crumbly.\",\n          \"Wrap ~100\u2013120 g portions in damp-dry cloth and press hard with your body weight into smooth, rounded bath-soap-bar disks (~2.5 cm thick) with a shallow thumb dent in the center.\",\n          \"Set disks apart on dry banana leaves or straw inside the nuruk box, cover lightly with straw, label batch # and date, and hold warm indoors (86\u201395 \u00b0F first 3 days).\"\n        ],\n        good: [\n          \"White, creamy-yellow, or warm gray-yellow mycelium threading across and inside the bath-shaped cake within 3\u20135 days.\",\n          \"Warm bread, sweet yeast, and mild forest-mushroom aroma.\"\n        ],\n        stop: [\n          \"Slimy wet center or sour rotten-potato smell (mash was too wet \u2014 use less water next round).\",\n          \"Pink, bright orange, red, or slick black mold \u2014 discard that disk outside.\"\n        ],\n        store: \"After 21 days in the box (flipped daily week 1, vented weeks 2\u20133), dry on an airy shaded rack until bone-hard, then store in paper bags.\",\n        next: \"Flip disks daily during Week 1 rounds and wipe condensation off the lid.\",\n        sources: [\"Dr. Dirt Nov 10, 2026 Soil & Bio-Input Notes (Onepotato Nuruk variant)\"]\n      },\n\n      \"app-mon-story\": {\n        proc: \"giveaways\",\n        title: \"Monday Weekly Kid Story Giveaway + First Comment\",\n        time: \"15 minutes (Direct Post right from The Boss)\",\n        why: \"Parents love sharing the funny things their kids say at dinner. Offering to read every child's 2\u20133 sentence idea and turn your favorite into a real illustrated hardcover-style digital + printable picture book creates high-trust organic comments every Monday.\",\n        need: [\n          \"Monday Story Giveaway Ad (pre-loaded in \ud83d\ude80 Post From Here)\",\n          \"Optional 15-second flip-through video of last week's winning kid book (from Media Vault or iPhone camera roll)\"\n        ],\n        steps: [\n          \"Tap '\ud83d\ude80 Post from here' on this card \u2014 edit a line if you want, attach a 15s book flip-through clip if posting to IG/YT/TikTok too, and tap 'Post Live Now' (or Share to Facebook Groups).\",\n          \"Right after posting, drop the very first comment yourself with a silly 2-sentence example so parents don't feel shy going first.\",\n          \"Within 2 hours, heart and reply warmly to the first 3 parent comments so Facebook boosts the thread.\",\n          \"Paste standout kid story ideas into the Guides -> Entries tab as they come in.\"\n        ],\n        good: [\"Parents tagging friends or asking about local school/library live readings.\"],\n        stop: [\"Never post a child's last name, school address, or photo without explicit parent permission.\"]\n      },\n\n      \"app-wed-bear\": {\n        proc: \"playrug\",\n        title: \"Wednesday Weekly Raggedy Bear Giveaway (Code: wonderful)\",\n        time: \"15 minutes (Direct Post + Special Bear Directions)\",\n        why: \"Every family has one irreplaceable, patched-up stuffed animal. Showing how 1\u20133 photos + Special Bear Directions ('stitched rip on right foot') paint their real bear into playRug turns emotional nostalgia into shares.\",\n        need: [\n          \"Wednesday Bear Giveaway Ad (pre-loaded in \ud83d\ude80 Post From Here)\",\n          \"Free creator promo code: wonderful ($0 credits inside Create-a-Teddy)\"\n        ],\n        steps: [\n          \"Tap '\ud83d\ude80 Post from here' and publish Wednesday's Raggedy Bear Giveaway post (attach a before/after plushie clip if you have one).\",\n          \"Reply to commenting parents asking for one tiny real-life detail ('Does he have a floppy ear or a faded ribbon?').\",\n          \"Log favorite bear entries in the Entries tab \u2014 and watch for parents asking about custom birthday/room surprises!\",\n          \"On Friday/Saturday, paint the winning bear using free code 'wonderful' + their exact special directions.\"\n        ],\n        good: [\"Photo comments of well-loved bears and plushies rolling in.\"],\n        stop: [\"Raw uploaded plushie photos are wiped automatically after painting \u2014 reassure privacy-minded parents.\"]\n      },\n\n      \"app-fri-song\": {\n        proc: \"playrug\",\n        title: \"Friday 8-Bar Xylophone 'Name That Song' Quiz & Winner Picks\",\n        time: \"35\u201345 minutes total (Quiz Post + Story/Bear Winner Build)\",\n        why: \"playRug's secret 8-bar wooden C-to-C xylophone plays real 1950s\u20132020s classics honestly without bent synth notes. Parents love guessing the tune, while Friday closes the loop on Monday's Story & Wednesday's Bear winners.\",\n        need: [\n          \"1 unused decade song from Guides -> Entries & Songs (1950s\u20132020s)\",\n          \"10-second screen recording playing those 8 wooden bars on playRug\",\n          \"Parent Permission DM & Runner-Up Gift Reply (1-tap copy below)\"\n        ],\n        steps: [\n          \"Open playRug's wooden xylophone (?open=secret-music), screen-record 10 seconds of a fresh decade song, tick that song off in Entries, and post Friday's Quiz right from The Boss.\",\n          \"Read every child's story idea from Monday's thread and pick your genuine heart-felt favorite.\",\n          \"DM the winning parent for first-name + age permission, generate their illustrated Bookmaker book + printable PDF, and send a 350-credit pass.\",\n          \"Reply to all sweet runner-up parents with the 'DM me BOOK' starter pass invite so every family feels seen.\"\n        ],\n        good: [\"Fast song guesses in the comments + grateful runner-up DMs.\"],\n        stop: [\"Don't repeat last week's xylophone song \u2014 tick each decade hook in the Entries sub-tab.\"]\n      },\n\n      \"app-sat-liveread\": {\n        proc: \"giveaways\",\n        title: \"Saturday Free Live Reading (Online or Local Hawai\u02bbi Group)\",\n        time: \"30\u201345 minutes\",\n        why: \"Reading a child's newly illustrated story out loud \u2014 either 10\u201315 minutes on FB/IG Live or in person for 20+ families at a library, classroom, or homeschool co-op \u2014 lets parents witness what makes AlongWithYou unlike noisy tablet apps.\",\n        need: [\n          \"Winning child's finished Bookmaker book in Fullscreen Reader (Do Not Disturb ON)\",\n          \"Saturday 'Going Live in 15 Minutes' post (pre-loaded in \ud83d\ude80 Post From Here)\"\n        ],\n        steps: [\n          \"15 minutes before starting, tap '\ud83d\ude80 Post from here' to post the 'Going Live in 15 Minutes' announcement.\",\n          \"Start by reading the young author's exact 2-sentence prompt (first name + age only!), then read each illustrated rhyming page warmly.\",\n          \"Before signing off, invite watching families to drop next week's 2-sentence story idea right in the chat.\",\n          \"Trim a 15\u201320 second highlight clip of the book flip-through and save it to Launch Hub's Media Vault for Monday's ad!\"\n        ],\n        good: [\"Next week's story giveaway seeds itself right inside the live stream comments.\"],\n        stop: [\"Double-check Do Not Disturb so no personal notifications pop up on screen.\"]\n      },\n\n      \"app-triage-inbox\": {\n        proc: \"orders\",\n        title: \"Orders, Custom Surprises, Reading Rack & Inbox Triage\",\n        time: \"15\u201320 minutes\",\n        why: \"Keeping custom quotes, paid Room Teddy / Book Pass orders, backRoom Reading Rack moderation holds, and parent notes answered within 24 hours builds word-of-mouth trust.\",\n        need: [\"Launch Hub Inbox & Members drawer (https://launch.cryptobotman.workers.dev)\"],\n        steps: [\n          \"Check any orange/red Live Signal cards at the top of Today first \u2014 The Boss pulls unreplied Custom Tickets, Reading Rack holds, mistakes, and new member orders straight from Launch Hub.\",\n          \"For Custom Surprises quotes, consult your private Custom Surprises Price Sheet PDF in Launch Hub before replying.\",\n          \"For backRoom Reading Rack holds, skim for teen safety/kindness and approve or return with a helpful note.\",\n          \"Tap '\u2713 Mark Handled' on each live Boss card once answered so your workload meter stays accurate.\"\n        ],\n        good: [\"Zero unanswered orders or holds older than 24 hours.\"],\n        stop: []\n      },\n\n      \"app-smoke-check\": {\n        proc: \"playrug\",\n        title: \"Cross-App iPhone Safari Smoke & Sensor Check\",\n        time: \"15 minutes\",\n        why: \"iOS Safari updates and device permissions can subtly shift mic/motion behavior. A 15-minute weekly check keeps playRug, kidsDesk, and backRoom rock-solid.\",\n        need: [\"Your iPhone in Safari (not just desktop preview)\"],\n        steps: [\n          \"Open playRug -> Activity Room: hold Calibration for 3 seconds, solve the multiplication gate, and verify Mic/Blow bar, Tilt rolling ball, and Step sensitivity + Call Permission buttons.\",\n          \"Test 1 Fireflies stillness attraction + 1 age-matched Popcorn count + 1 Mirror emotion voice timing on playRug.\",\n          \"Open kidsDesk (?open=bookmaker): verify quiet cold boot, 3:4 full-head portrait framing, and Orbie voice playback.\",\n          \"Open backRoom: tap the 3D microscope & driving simulator (Westminster DMV) to confirm zero console crashes.\"\n        ],\n        good: [\"Zero crashes in Launch Hub's crash counter across all 3 apps.\"],\n        stop: [\"If any app logs a crash in Launch Hub, The Boss will auto-pin a red Crash Alert card to Today.\"]\n      },\n\n      \"app-backroom-post\": {\n        proc: \"backroom\",\n        title: \"Thursday backRoom Teen Real-Life DIY & Comics Visibility Post\",\n        time: \"15 minutes\",\n        why: \"Parents of teens actively share tools that get teenagers off doom-scrolling and fixing real bike chains, skate bearings, flat tires, or drawing comics.\",\n        need: [\"backRoom Ad Arm (Pulling Teens Back Into Real Life, 30 DIY Fixes, or Make Comics)\"],\n        steps: [\n          \"Tap '\ud83d\ude80 Post from here' \u2014 choose between the 30 Real-Life Car/Bike/Home Fixes post or the 1930s/Manga Comic Studio post.\",\n          \"Publish via Direct Post (or share into homeschool / parenting-teens Facebook groups).\",\n          \"Keep the honest 'Still being built \u2014 feel free to try what's live free' tone so teens and parents feel invited in early.\"\n        ],\n        good: [\"Dads, shop teachers, and homeschool parents sharing the 30 fix-it guides.\"],\n        stop: []\n      },\n\n      \"app-sun-review\": {\n        proc: \"orders\",\n        title: \"Sunday Light Weekly Review & Backup\",\n        time: \"20 minutes\",\n        why: \"Like Day 7 in your original soil Boss, Sunday stays light: check real non-family traffic, glance at API health, and save a 1-tap JSON backup.\",\n        need: [\"Launch Hub dashboard + The Boss Hours & Settings tabs\"],\n        steps: [\n          \"Open The Boss 'Hours' tab to see how many real hours you put in across kidsDesk, playRug, backRoom, and soil this week.\",\n          \"Glance at Launch Hub's People & Activity to see which Facebook Giveaway or Reel arm brought the longest real visitor dwell time.\",\n          \"Check Cloudflare Workers, Gemini API, and ElevenLabs usage so no quota surprises sneak up.\",\n          \"In Settings -> Backup, tap 'Export Full Boss Backup (.json)' once a week.\"\n        ],\n        good: [\"Steady weekly rhythm with zero burnout and zero forgotten tasks.\"],\n        stop: []\n      }\n    });\n\n    // Process / Track Colors (merges App Launch tracks + all 11 Dr. Dirt Soil processes)\n    var APP_PROCS = {\n      giveaways: { name: \"Giveaways & Live Reads\", color: \"#f6ad55\" },\n      kidsdesk:  { name: \"kidsDesk\", color: \"#f7cf6a\" },\n      playrug:   { name: \"playRug\", color: \"#6fbf7a\" },\n      backroom:  { name: \"backRoom\", color: \"#63b3ed\" },\n      orders:    { name: \"Orders & Triage\", color: \"#b794f4\" },\n      custom:    { name: \"Custom Job\", color: \"#4fd1c5\" }\n    };\n\n    function allProcs() {\n      var merged = Object.assign({}, APP_PROCS);\n      if (window.BOSS_PLAN && window.BOSS_PLAN.procs) {\n        Object.assign(merged, window.BOSS_PLAN.procs);\n      }\n      return merged;\n    }\n\n    function procOf(procKey) {\n      var map = allProcs();\n      return map[procKey] || { name: procKey || \"Task\", color: \"#f7cf6a\" };\n    }\n\n    // ------------------------------------------------------------------ Dates\n    function pad2(n) { return (n < 10 ? \"0\" : \"\") + n; }\n    function iso(d) { return d.getFullYear() + \"-\" + pad2(d.getMonth() + 1) + \"-\" + pad2(d.getDate()); }\n    function parseIso(s) {\n      var m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(s || \"\");\n      return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;\n    }\n    function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }\n    function todayDate() {\n      var d = new Date();\n      return new Date(d.getFullYear(), d.getMonth(), d.getDate());\n    }\n    function diffDays(dA, dB) {\n      return Math.round((dA - dB) / 86400000);\n    }\n    function longDate(d) {\n      return d.toLocaleDateString(undefined, { weekday: \"long\", month: \"long\", day: \"numeric\" });\n    }\n    function shortDate(d) {\n      return d.toLocaleDateString(undefined, { weekday: \"short\", month: \"short\", day: \"numeric\" });\n    }\n    function fmtHoursMins(mins) {\n      var m = Math.max(0, Math.round(Number(mins) || 0));\n      var h = Math.floor(m / 60);\n      var rem = m % 60;\n      if (h === 0) return rem + \"m\";\n      return rem === 0 ? (h + \"h\") : (h + \"h \" + rem + \"m\");\n    }\n\n    // ------------------------------------------------------------------ State\n    function defaultState() {\n      var td = iso(todayDate());\n      return {\n        version: \"5.7.3\",\n        hubPin: \"1234\",\n        settings: {\n          appsTrackOn: true,\n          appsStart: td,\n          soilTrackOn: false,\n          soilStart: td,\n          nurukStyle: \"potato\",\n          dailyCapMins: 120,\n          adDroughtHours: 48,\n          simSignalsOn: false\n        },\n        done: {},          // taskInstanceKey -> timestamp\n        skipped: {},       // taskInstanceKey -> timestamp\n        moved: {},         // taskInstanceKey -> targetIsoDate\n        notes: {},         // taskInstanceKey -> string\n        taskActualMins: {},// taskInstanceKey -> logged minutes\n        hoursLog: [],      // [{ id, date, mins, proc, label, at }]\n        customTasks: [],   // [{ id, title, proc, minutes, schedule, date, dow, everyDays, line, subs }]\n        entries: [],       // Giveaway entries & winners\n        usedSongs: {},     // Xylophone songs ticked\n        readChecked: {},   // Online/local read checklist ticks\n        needs: {},         // Soil needs checklist ticks\n        handledInboxIds: {},\n        seenOrderSnapshots: {},\n        seenCrashCounts: {},\n        postingDraftCache: {\n          apiKeySaved: false,\n          profileUser: \"\",\n          profileUsers: { kidsdesk: \"\", playrug: \"\", backroom: \"\" },\n          webhookUrl: \"\",\n          fb: true,\n          ig: false,\n          yt: false,\n          tt: false\n        },\n        updatedAt: 0\n      };\n    }\n\n    var state = loadLocalState();\n    window.__bossNurukStyle = state.settings.nurukStyle || \"potato\";\n\n    var ui = {\n      tab: \"today\",\n      guidesSubTab: \"entries\", // \"entries\" | \"guides\" | \"needs\"\n      entryFilter: \"all\",\n      viewIso: null,           // null = today\n      calMonth: null,          // Date of 1st of month\n      openNotes: {},           // taskInstanceKey -> bool\n      confirmKey: \"\",          // 2-tap inline confirmation key\n      syncStatus: IS_LIVE_HUB ? \"syncing\" : \"local\",\n      liveSignals: null,\n      activeTimer: null,       // { taskKey, label, proc, startedAt, elapsedSec }\n      timerInterval: 0,\n      composerState: null      // active Direct Post Composer state\n    };\n\n    function loadLocalState() {\n      var base = defaultState();\n      try {\n        var raw = localStorage.getItem(STORAGE_KEY);\n        if (raw) {\n          var parsed = JSON.parse(raw);\n          if (parsed && typeof parsed === \"object\") {\n            base = mergeState(base, parsed);\n          }\n        } else {\n          // Migrate any existing local giveaways or soil ticks seamlessly!\n          var oldG = localStorage.getItem(LEGACY_GIVEAWAYS_KEY);\n          if (oldG) {\n            var pg = JSON.parse(oldG);\n            if (pg && typeof pg === \"object\") {\n              if (Array.isArray(pg.entries)) base.entries = pg.entries;\n              if (pg.usedSongs) base.usedSongs = pg.usedSongs;\n              if (pg.readChecked) base.readChecked = pg.readChecked;\n            }\n          }\n          var oldS = localStorage.getItem(LEGACY_SOIL_KEY);\n          if (oldS) {\n            var ps = JSON.parse(oldS);\n            if (ps && typeof ps === \"object\") {\n              if (ps.needs) base.needs = Object.assign(base.needs, ps.needs);\n              if (ps.start) base.settings.soilStart = ps.start;\n            }\n          }\n        }\n        // Always adopt active Launch Hub Creator PIN on same origin if unlocked in Launch Hub\n        var sharedPin = localStorage.getItem(\"josh_launch_hub_pin_v55\") || localStorage.getItem(\"josh_hub_creator_pin_v1\");\n        if (sharedPin && String(sharedPin).trim()) {\n          base.hubPin = String(sharedPin).trim();\n        }\n      } catch (_e) {}\n      return base;\n    }\n\n    function mergeState(base, incoming) {\n      var out = Object.assign({}, base, incoming || {});\n      out.settings = Object.assign({}, base.settings, (incoming && incoming.settings) || {});\n      out.done = Object.assign({}, base.done, (incoming && incoming.done) || {});\n      out.skipped = Object.assign({}, base.skipped, (incoming && incoming.skipped) || {});\n      out.moved = Object.assign({}, base.moved, (incoming && incoming.moved) || {});\n      out.notes = Object.assign({}, base.notes, (incoming && incoming.notes) || {});\n      out.taskActualMins = Object.assign({}, base.taskActualMins, (incoming && incoming.taskActualMins) || {});\n      out.usedSongs = Object.assign({}, base.usedSongs, (incoming && incoming.usedSongs) || {});\n      out.readChecked = Object.assign({}, base.readChecked, (incoming && incoming.readChecked) || {});\n      out.needs = Object.assign({}, base.needs, (incoming && incoming.needs) || {});\n      out.handledInboxIds = Object.assign({}, base.handledInboxIds, (incoming && incoming.handledInboxIds) || {});\n      out.seenOrderSnapshots = Object.assign({}, base.seenOrderSnapshots, (incoming && incoming.seenOrderSnapshots) || {});\n      out.seenCrashCounts = Object.assign({}, base.seenCrashCounts, (incoming && incoming.seenCrashCounts) || {});\n      out.postingDraftCache = Object.assign({}, base.postingDraftCache, (incoming && incoming.postingDraftCache) || {});\n      out.postingDraftCache.profileUsers = Object.assign(\n        { kidsdesk: \"\", playrug: \"\", backroom: \"\" },\n        (base.postingDraftCache && base.postingDraftCache.profileUsers) || {},\n        (incoming && incoming.postingDraftCache && incoming.postingDraftCache.profileUsers) || {}\n      );\n      out.hoursLog = Array.isArray(incoming && incoming.hoursLog) ? incoming.hoursLog : base.hoursLog;\n      out.customTasks = Array.isArray(incoming && incoming.customTasks) ? incoming.customTasks : base.customTasks;\n      out.entries = Array.isArray(incoming && incoming.entries) ? incoming.entries : base.entries;\n      return out;\n    }\n\n    var syncPushTimer = 0;\n    function saveState(skipCloud) {\n      state.updatedAt = Date.now();\n      window.__bossNurukStyle = state.settings.nurukStyle || \"potato\";\n      try {\n        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));\n      } catch (_e) {}\n      if (!skipCloud && IS_LIVE_HUB) {\n        if (syncPushTimer) clearTimeout(syncPushTimer);\n        syncPushTimer = setTimeout(function () {\n          pushBossStateToHub();\n        }, 650);\n      }\n    }\n\n    // ------------------------------------------------------------------ Toast & Helpers\n    var toastTimer = 0;\n    function showToast(msg) {\n      var el = document.getElementById(\"bossToast\");\n      if (!el) return;\n      el.textContent = msg;\n      el.classList.add(\"show\");\n      if (toastTimer) clearTimeout(toastTimer);\n      toastTimer = setTimeout(function () {\n        el.classList.remove(\"show\");\n      }, 2400);\n    }\n\n    function esc(s) {\n      return String(s == null ? \"\" : s).replace(/[&<>\"']/g, function (c) {\n        return { \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c];\n      });\n    }\n\n    function copyText(str, msg) {\n      if (navigator.clipboard && navigator.clipboard.writeText) {\n        navigator.clipboard.writeText(str).then(function () {\n          showToast(msg || \"Copied to clipboard!\");\n        }).catch(function () {\n          fallbackCopy(str, msg);\n        });\n      } else {\n        fallbackCopy(str, msg);\n      }\n    }\n\n    function fallbackCopy(str, msg) {\n      try {\n        var ta = document.createElement(\"textarea\");\n        ta.value = str;\n        ta.style.position = \"fixed\";\n        ta.style.opacity = \"0\";\n        document.body.appendChild(ta);\n        ta.focus();\n        ta.select();\n        document.execCommand(\"copy\");\n        document.body.removeChild(ta);\n        showToast(msg || \"Copied to clipboard!\");\n      } catch (_e) {\n        showToast(\"Long-press text to copy\");\n      }\n    }\n\n    function buildArmCaption(arm, appsMap) {\n      if (!arm) return \"\";\n      var baseUrl = arm.defaultUrl || \"https://kidsdesk.alongwithyou.app\";\n      if (appsMap && appsMap[arm.appId] && appsMap[arm.appId].url) {\n        baseUrl = appsMap[arm.appId].url;\n      }\n      baseUrl = String(baseUrl).replace(/\\/+$/, \"\");\n      var link = baseUrl + \"/?\" + (arm.openParam ? (\"open=\" + encodeURIComponent(arm.openParam) + \"&\") : \"\") + \"ref=\" + encodeURIComponent(arm.ref);\n      return String(arm.text || \"\").replace(/\\{\\{LINK\\}\\}/g, link);\n    }\n\n    // ------------------------------------------------------------------ Live Hub Sync\n    function callHubApi(endpointPath, method, payload, isFormData) {\n      if (!IS_LIVE_HUB) return Promise.resolve(null);\n      try {\n        var fullUrl = window.location.origin + endpointPath;\n        var headers = {\n          \"X-Hub-Pin\": String(state.hubPin || \"1234\").trim()\n        };\n        var opts = { method: method || \"GET\", headers: headers };\n        if (payload) {\n          if (isFormData) {\n            opts.body = payload;\n          } else {\n            headers[\"Content-Type\"] = \"application/json\";\n            opts.body = JSON.stringify(payload);\n          }\n        }\n        return fetch(fullUrl, opts).then(function (r) {\n          return r.json().catch(function () { return { ok: false, status: r.status }; });\n        }).catch(function () {\n          return null;\n        });\n      } catch (_e) {\n        return Promise.resolve(null);\n      }\n    }\n\n    function pullBossFromHub(showFeedback) {\n      if (!IS_LIVE_HUB) {\n        ui.syncStatus = \"local\";\n        updateHeaderBadges();\n        if (showFeedback) showToast(\"Preview mode: saved locally on device\");\n        return;\n      }\n      ui.syncStatus = \"syncing\";\n      updateHeaderBadges();\n      callHubApi(\"/api/admin/\" + \"boss?drought=\" + encodeURIComponent(state.settings.adDroughtHours || 48), \"GET\").then(function (res) {\n        if (!res) {\n          ui.syncStatus = \"offline\";\n          updateHeaderBadges();\n          if (showFeedback) showToast(\"Offline \u2014 using saved phone copy\");\n          return;\n        }\n        if (res.unauthorized) {\n          ui.syncStatus = \"pin\";\n          updateHeaderBadges();\n          if (showFeedback) showToast(\"Check Creator PIN in Settings\");\n          return;\n        }\n        if (res.ok) {\n          if (res.bossState && typeof res.bossState === \"object\") {\n            var remoteTs = Number(res.bossState.updatedAt) || 0;\n            if (remoteTs >= (Number(state.updatedAt) || 0)) {\n              state = mergeState(state, res.bossState);\n              saveState(true);\n            }\n          }\n          if (res.liveSignals) {\n            ui.liveSignals = res.liveSignals;\n            if (res.liveSignals.autopilot) {\n              var ap = res.liveSignals.autopilot;\n              state.postingDraftCache.apiKeySaved = Boolean(ap.hasApiKey);\n              state.postingDraftCache.profileUser = ap.profileUser || state.postingDraftCache.profileUser || \"\";\n              state.postingDraftCache.profileUsers = Object.assign(\n                { kidsdesk: \"\", playrug: \"\", backroom: \"\" },\n                state.postingDraftCache.profileUsers,\n                ap.profileUsers || {}\n              );\n              state.postingDraftCache.webhookUrl = ap.webhookUrl || \"\";\n              if (typeof ap.fb === \"boolean\") state.postingDraftCache.fb = ap.fb;\n              if (typeof ap.ig === \"boolean\") state.postingDraftCache.ig = ap.ig;\n              if (typeof ap.yt === \"boolean\") state.postingDraftCache.yt = ap.yt;\n              if (typeof ap.tt === \"boolean\") state.postingDraftCache.tt = ap.tt;\n              saveState(true);\n            }\n          }\n          ui.syncStatus = \"live\";\n          updateHeaderBadges();\n          render();\n          if (showFeedback) showToast(\"Synced with Launch Hub!\");\n        }\n      });\n    }\n\n    function pushBossStateToHub(extraAction) {\n      if (!IS_LIVE_HUB) return Promise.resolve(null);\n      var cleanPayload = {\n        bossState: {\n          version: state.version,\n          settings: state.settings,\n          done: state.done,\n          skipped: state.skipped,\n          moved: state.moved,\n          notes: state.notes,\n          taskActualMins: state.taskActualMins,\n          hoursLog: state.hoursLog.slice(-500),\n          customTasks: state.customTasks,\n          entries: state.entries,\n          usedSongs: state.usedSongs,\n          readChecked: state.readChecked,\n          needs: state.needs,\n          handledInboxIds: state.handledInboxIds,\n          seenOrderSnapshots: state.seenOrderSnapshots,\n          seenCrashCounts: state.seenCrashCounts,\n          updatedAt: state.updatedAt\n        }\n      };\n      if (extraAction) Object.assign(cleanPayload, extraAction);\n      return callHubApi(\"/api/admin/\" + \"boss\", \"POST\", cleanPayload).then(function (res) {\n        if (res && res.ok) {\n          ui.syncStatus = \"live\";\n          if (res.liveSignals) ui.liveSignals = res.liveSignals;\n          updateHeaderBadges();\n        }\n        return res;\n      });\n    }\n\n    // Simulated signals when testing in Canvas preview or when simSignalsOn is toggled\n    function getActiveSignals() {\n      if (state.settings.simSignalsOn) {\n        var simItems = [];\n        if (!state.handledInboxIds[\"SIM-TICKET-1\"]) {\n          simItems.push({\n            sigId: \"inbox:SIM-TICKET-1\",\n            kind: \"order\",\n            inboxId: \"SIM-TICKET-1\",\n            proc: \"orders\",\n            title: \"Custom Surprise Quote: Birthday Storybook + Room Teddy (Kona family)\",\n            line: \"Parent Maya asked for a 12-page custom birthday book + patched bunny companion for her 4-year-old.\",\n            minutes: 20,\n            guide: \"app-triage-inbox\"\n          });\n        }\n        if (!state.seenOrderSnapshots[\"sim_bear_order\"]) {\n          simItems.push({\n            sigId: \"member:sim_bear_order\",\n            kind: \"member_order\",\n            memberKey: \"sim_bear_order\",\n            snapshotVal: 1,\n            proc: \"playrug\",\n            title: \"New Room Teddy + Book Pass Order (leilani@example.com)\",\n            line: \"1 new Room Teddy painted + 1 Bookmaker Pass activated \u2014 quick 5-min quality & thank-you check.\",\n            minutes: 10,\n            guide: \"app-triage-inbox\"\n          });\n        }\n        if (!state.handledInboxIds[\"SIM-RACK-1\"]) {\n          simItems.push({\n            sigId: \"inbox:SIM-RACK-1\",\n            kind: \"moderation\",\n            inboxId: \"SIM-RACK-1\",\n            proc: \"backroom\",\n            title: \"backRoom Reading Rack Hold: 'The Lava Tube Skateboard'\",\n            line: \"Teen chapter submission waiting for quick safety & kindness approval.\",\n            minutes: 10,\n            guide: \"app-triage-inbox\"\n          });\n        }\n        if (!state.handledInboxIds[\"SIM-AD-BACKROOM\"]) {\n          simItems.push({\n            sigId: \"ad:backroom\",\n            kind: \"ad_drought\",\n            inboxId: \"SIM-AD-BACKROOM\",\n            appId: \"backroom\",\n            armId: \"backroom:fb-teen-preview\",\n            proc: \"backroom\",\n            title: \"Lacking Ad Activity: backRoom (4 days since last post)\",\n            line: \"Auto-queued top teen DIY & comics post \u2014 tap '\ud83d\ude80 Post from here' to publish in 1 tap.\",\n            minutes: 15,\n            guide: \"app-backroom-post\"\n          });\n        }\n        return {\n          urgentJobs: simItems,\n          adFreshnessSummary: simItems.some(function (x) { return x.kind === \"ad_drought\"; }) ? \"backRoom: 4d ago\" : \"All 3 fresh\",\n          ordersCount: simItems.filter(function (x) { return x.kind !== \"ad_drought\"; }).length,\n          mediaVault: []\n        };\n      }\n\n      if (!ui.liveSignals) {\n        return {\n          urgentJobs: [],\n          adFreshnessSummary: IS_LIVE_HUB ? \"Checking...\" : \"Ready to post\",\n          ordersCount: 0,\n          mediaVault: []\n        };\n      }\n\n      var ls = ui.liveSignals;\n      var jobs = [];\n\n      (ls.unhandledInbox || []).forEach(function (it) {\n        if (state.handledInboxIds[it.id]) return;\n        var titlePrefix = \"Parent / Kid Note\";\n        var proc = \"orders\";\n        var mins = 10;\n        if (it.kind === \"custom_ticket\") { titlePrefix = \"Custom Surprise / Build Request\"; mins = 20; }\n        else if (it.kind === \"book_review\") { titlePrefix = \"backRoom Reading Rack Hold\"; proc = \"backroom\"; mins = 10; }\n        else if (it.kind === \"mistake\") { titlePrefix = \"Reported App Mistake / Sensor Note\"; proc = it.app || \"playrug\"; mins = 15; }\n        jobs.push({\n          sigId: \"inbox:\" + it.id,\n          kind: it.kind === \"custom_ticket\" ? \"order\" : \"inbox\",\n          inboxId: it.id,\n          proc: proc,\n          title: titlePrefix + \" (\" + (it.nickname || it.app || \"App\") + \")\",\n          line: String(it.message || \"\").slice(0, 180),\n          minutes: mins,\n          guide: \"app-triage-inbox\"\n        });\n      });\n\n      (ls.newMemberOrders || []).forEach(function (mo) {\n        var prevSnap = Number(state.seenOrderSnapshots[mo.key]) || 0;\n        if (mo.totalCount <= prevSnap) return;\n        jobs.push({\n          sigId: \"member:\" + mo.key,\n          kind: \"member_order\",\n          memberKey: mo.key,\n          snapshotVal: mo.totalCount,\n          proc: \"orders\",\n          title: \"New Member Purchase: \" + mo.summary + \" (\" + (mo.name || mo.email) + \")\",\n          line: \"Verify delivery & drop a warm mahalo note if needed.\",\n          minutes: 10,\n          guide: \"app-triage-inbox\"\n        });\n      });\n\n      (ls.crashAlerts || []).forEach(function (ca) {\n        var seenCnt = Number(state.seenCrashCounts[ca.appId]) || 0;\n        if (ca.count <= seenCnt) return;\n        jobs.push({\n          sigId: \"crash:\" + ca.appId,\n          kind: \"crash\",\n          crashAppId: ca.appId,\n          crashCount: ca.count,\n          proc: ca.appId,\n          title: \"Live JS Crash Alert on \" + ca.appName + \" (\" + ca.count + \" logged)\",\n          line: ca.latest || \"Open Launch Hub crash log & run iPhone Safari smoke test.\",\n          minutes: 20,\n          guide: \"app-smoke-check\"\n        });\n      });\n\n      (ls.adDroughts || []).forEach(function (ad) {\n        var droughtDoneKey = \"drought:\" + ad.appId + \":\" + iso(todayDate());\n        if (state.done[droughtDoneKey]) return;\n        jobs.push({\n          sigId: droughtDoneKey,\n          kind: \"ad_drought\",\n          appId: ad.appId,\n          armId: ad.recommendedArmId,\n          proc: ad.appId,\n          title: \"Lacking Ad Activity: \" + ad.appName + \" (\" + ad.labelAgo + \")\",\n          line: \"Recommended post ready: \" + ad.recommendedLabel + \" \u2014 post right from this card.\",\n          minutes: 15,\n          guide: ad.appId === \"backroom\" ? \"app-backroom-post\" : (ad.appId === \"playrug\" ? \"app-wed-bear\" : \"app-mon-story\")\n        });\n      });\n\n      return {\n        urgentJobs: jobs,\n        adFreshnessSummary: ls.adFreshnessSummary || \"All 3 fresh\",\n        ordersCount: jobs.filter(function (j) { return j.kind !== \"ad_drought\"; }).length,\n        mediaVault: ls.mediaVault || []\n      };\n    }\n\n    // ------------------------------------------------------------------ Scheduled Tasks Generator\n    // Track 1: kidsDesk, playRug & backRoom daily guided rhythm (by day-of-week + start date)\n    function appTrackTasksForDate(d) {\n      if (!state.settings.appsTrackOn) return [];\n      var startD = parseIso(state.settings.appsStart);\n      if (startD && d < startD) return [];\n      var dow = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat\n      var ds = iso(d);\n      var list = [];\n\n      function pushApp(idSuffix, proc, title, mins, line, opts) {\n        list.push(Object.assign({\n          instanceKey: \"app:\" + ds + \":\" + idSuffix,\n          rawKey: idSuffix,\n          dateIso: ds,\n          track: \"apps\",\n          proc: proc,\n          title: title,\n          minutes: mins,\n          line: line,\n          carry: true\n        }, opts || {}));\n      }\n\n      if (dow === 1) {\n        pushApp(\"mon-story-ad\", \"giveaways\", \"Post Monday Weekly Kid Story Giveaway Ad\", 15,\n          \"Ask parents for their kid's 2-sentence story idea + offer free local/online live readings.\", {\n            guide: \"app-mon-story\",\n            postArmId: \"kidsdesk:fb-story-giveaway\",\n            subs: [\n              \"Publish Monday Kid Story Giveaway post (tap \ud83d\ude80 Post from here)\",\n              \"Drop the first example story comment yourself so parents jump right in\",\n              \"Heart & reply warmly to the first 3 parent comments\"\n            ]\n          });\n        pushApp(\"mon-triage\", \"orders\", \"Weekend Inbox, Member Signups & Orders Check\", 15,\n          \"Check weekend parent notes, gift passes, and new member logins across kidsDesk, playRug & backRoom.\", {\n            guide: \"app-triage-inbox\"\n          });\n      } else if (dow === 2) {\n        pushApp(\"tue-read-sparks\", \"kidsdesk\", \"Read Kid Story Entries & Save Standout Sparks\", 25,\n          \"Read every child's story comment from Monday and save top contenders in Guides -> Entries.\", {\n            guide: \"app-mon-story\"\n          });\n        pushApp(\"tue-smoke-test\", \"playrug\", \"15-Min Cross-App iPhone Safari & Sensor Check\", 15,\n          \"Verify playRug 3-sec Calibration gate + permissions, kidsDesk Bookmaker, and backRoom 3D props.\", {\n            guide: \"app-smoke-check\",\n            subs: [\n              \"playRug: Activity Room 3s hold Calibration + Fireflies stillness + age Popcorn count\",\n              \"kidsDesk: quiet ?open=bookmaker load + Orbie voice check\",\n              \"backRoom: 3D room microscope & Westminster DMV driving sim quick tap\"\n            ]\n          });\n      } else if (dow === 3) {\n        pushApp(\"wed-bear-ad\", \"playrug\", \"Post Wednesday Weekly Raggedy Bear Giveaway Ad\", 15,\n          \"Invite stories/photos of well-loved stuffed companions (wear-marks & patches painted free with code 'wonderful').\", {\n            guide: \"app-wed-bear\",\n            postArmId: \"playrug:fb-bear-giveaway\",\n            subs: [\n              \"Publish Wednesday Raggedy Bear Giveaway post (tap \ud83d\ude80 Post from here)\",\n              \"Ask early commenters for 1 special bear detail (stitched rip, floppy ear, ribbon)\"\n            ]\n          });\n        pushApp(\"wed-read-prep\", \"giveaways\", \"Line Up Saturday Free Live Reading & Teacher/Library Replies\", 20,\n          \"Follow up with any teacher, homeschool group, or library asking about a free live reading.\", {\n            guide: \"app-sat-liveread\"\n          });\n      } else if (dow === 4) {\n        pushApp(\"thu-backroom-ad\", \"backroom\", \"Post Thursday backRoom Teen DIY / Comics Preview\", 15,\n          \"Share the 30 real-life bike/skate/car/home fix-it walkthroughs or comic studio for parents of teens.\", {\n            guide: \"app-backroom-post\",\n            postArmId: \"backroom:fb-teen-preview\"\n          });\n        pushApp(\"thu-orders-check\", \"orders\", \"Mid-Week Custom Surprises, Bear Entries & Reading Rack Check\", 20,\n          \"Save standout Wednesday bear stories, answer custom room/book inquiries, and clear any Reading Rack holds.\", {\n            guide: \"app-triage-inbox\"\n          });\n      } else if (dow === 5) {\n        pushApp(\"fri-xylo-ad\", \"playrug\", \"Record 10s Song & Post Friday 8-Bar Xylophone Quiz\", 20,\n          \"Pick an unused 1950s\u20132020s hook, record 10s on playRug's wooden xylophone, and post Friday's quiz.\", {\n            guide: \"app-fri-song\",\n            postArmId: \"playrug:fb-xylophone-quiz\",\n            subs: [\n              \"Pick & tick off 1 unused decade song in Guides -> Entries & Songs\",\n              \"Screen-record 10s on playRug (?open=secret-music) & post Friday Quiz Ad\"\n            ]\n          });\n        pushApp(\"fri-pick-winners\", \"giveaways\", \"Pick Story & Bear Winners + Build Free Winning Book/Bear\", 35,\n          \"DM winning parent for first-name + age permission, build book/bear (code 'wonderful'), send Runner-Up invites.\", {\n            guide: \"app-fri-song\",\n            subs: [\n              \"Pick favorite Kid Story & DM parent first-name + age permission\",\n              \"Generate winning Bookmaker story + PDF & paint winning Raggedy Bear (code: wonderful)\",\n              \"Award first parent who names Friday's xylophone song + reply to runners-up ('DM me BOOK')\"\n            ]\n          });\n      } else if (dow === 6) {\n        pushApp(\"sat-live-read\", \"giveaways\", \"Host Weekly Free Live Reading (Online or Local Group)\", 30,\n          \"Post 'Going Live in 15 Minutes', read this week's winning kid book out loud, and invite next week's ideas.\", {\n            guide: \"app-sat-liveread\",\n            postArmId: \"kidsdesk:fb-live-reading\",\n            subs: [\n              \"Post 'Going Live in 15 Minutes' teaser right from this card\",\n              \"Turn Do Not Disturb ON & read winning child's prompt + illustrated book warmly\",\n              \"Invite watching families to drop next week's 2-sentence story idea in chat\"\n            ]\n          });\n        pushApp(\"sat-vault-clip\", \"kidsdesk\", \"Save 20-Sec Winner Reveal Clip to Media Vault\", 15,\n          \"Trim a 15\u201320s flip-through of the finished kid book so Monday's giveaway ad is locked and loaded.\", {\n            guide: \"app-sat-liveread\",\n            postArmId: \"kidsdesk:fb-winner-reveal\"\n          });\n      } else if (dow === 0) {\n        pushApp(\"sun-review\", \"orders\", \"Light Weekly Review: Real Traffic, Hours & JSON Backup\", 20,\n          \"Check non-family visitor dwell time, API quota health, weekly hours put in, and export backup.\", {\n            guide: \"app-sun-review\",\n            carry: false\n          });\n      }\n\n      return list;\n    }\n\n    // Track 2: Original Dr. Dirt 365-Day Soil & Culture Plan (plan.js)\n    function soilTrackTasksForDate(d) {\n      if (!state.settings.soilTrackOn || !window.BOSS_PLAN) return [];\n      var startD = parseIso(state.settings.soilStart);\n      if (!startD) return [];\n      var dayNum = diffDays(d, startD) + 1;\n      if (dayNum < 1) return [];\n      var ds = iso(d);\n      window.__bossNurukStyle = state.settings.nurukStyle || \"potato\";\n      return (window.BOSS_PLAN.tasksFor(dayNum) || []).map(function (t) {\n        return {\n          instanceKey: \"soil:\" + dayNum + \":\" + t.key,\n          rawKey: t.key,\n          soilDayNum: dayNum,\n          dateIso: ds,\n          track: \"soil\",\n          proc: t.proc,\n          title: t.title,\n          minutes: t.minutes,\n          line: t.line || \"\",\n          guide: t.guide || \"\",\n          carry: t.carry !== false,\n          subs: t.subs || []\n        };\n      });\n    }\n\n    // Custom User-Added Jobs (One-time date, Daily, Specific Weekday, or Every N Days)\n    function customTasksForDate(d) {\n      var ds = iso(d);\n      var dow = d.getDay();\n      var out = [];\n      (state.customTasks || []).forEach(function (ct) {\n        if (!ct) return;\n        var match = false;\n        if (ct.schedule === \"once\") {\n          match = (ct.date === ds);\n        } else if (ct.schedule === \"daily\") {\n          var stD = parseIso(ct.startDate || ds);\n          match = (!stD || d >= stD);\n        } else if (ct.schedule === \"weekly\") {\n          var stW = parseIso(ct.startDate || ds);\n          match = ((!stW || d >= stW) && Number(ct.dow) === dow);\n        } else if (ct.schedule === \"interval\") {\n          var stI = parseIso(ct.startDate || ds);\n          var step = Math.max(1, Number(ct.everyDays) || 3);\n          if (stI && d >= stI) {\n            match = (diffDays(d, stI) % step === 0);\n          }\n        }\n        if (match) {\n          out.push({\n            instanceKey: \"custom:\" + ds + \":\" + ct.id,\n            customId: ct.id,\n            dateIso: ds,\n            track: \"custom\",\n            proc: ct.proc || \"custom\",\n            title: ct.title,\n            minutes: Math.max(5, Number(ct.minutes) || 15),\n            line: ct.line || \"\",\n            carry: ct.carry !== false,\n            subs: Array.isArray(ct.subs) ? ct.subs : [],\n            postArmId: ct.postArmId || \"\"\n          });\n        }\n      });\n      return out;\n    }\n\n    function rawScheduledForDate(d) {\n      return appTrackTasksForDate(d)\n        .concat(customTasksForDate(d))\n        .concat(soilTrackTasksForDate(d));\n    }\n\n    // Tasks effective on date `d` (accounting for state.moved and state.skipped)\n    function effectiveTasksForDate(d) {\n      var ds = iso(d);\n      var out = [];\n      rawScheduledForDate(d).forEach(function (t) {\n        if (state.skipped[t.instanceKey]) return;\n        var movedTarget = state.moved[t.instanceKey];\n        if (movedTarget && movedTarget !== ds) return;\n        out.push(t);\n      });\n\n      // Add tasks moved ONTO `ds` from another date\n      Object.keys(state.moved).forEach(function (instKey) {\n        if (state.moved[instKey] !== ds) return;\n        if (state.skipped[instKey]) return;\n        var originTask = lookupTaskByInstanceKey(instKey);\n        if (originTask && originTask.dateIso !== ds) {\n          out.push(Object.assign({}, originTask, { movedFromIso: originTask.dateIso }));\n        }\n      });\n      return out;\n    }\n\n    function lookupTaskByInstanceKey(instKey) {\n      var parts = String(instKey || \"\").split(\":\");\n      if (parts[0] === \"app\" || parts[0] === \"custom\") {\n        var d = parseIso(parts[1]);\n        if (!d) return null;\n        var list = rawScheduledForDate(d);\n        for (var i = 0; i < list.length; i++) {\n          if (list[i].instanceKey === instKey) return list[i];\n        }\n      } else if (parts[0] === \"soil\") {\n        var sDay = Number(parts[1]) || 1;\n        var stD = parseIso(state.settings.soilStart);\n        if (!stD) return null;\n        var d2 = addDays(stD, sDay - 1);\n        var sList = soilTrackTasksForDate(d2);\n        for (var j = 0; j < sList.length; j++) {\n          if (sList[j].instanceKey === instKey) return sList[j];\n        }\n      }\n      return null;\n    }\n\n    function isTaskDone(instKey) {\n      return Boolean(state.done[instKey]);\n    }\n\n    // Carry-over unfinished work from the past 30 days (stays at top in red until done, moved, or skipped!)\n    function lateCarryoverTasks(todayD) {\n      var out = [];\n      for (var back = 30; back >= 1; back--) {\n        var pastD = addDays(todayD, -back);\n        effectiveTasksForDate(pastD).forEach(function (t) {\n          if (t.carry !== false && !isTaskDone(t.instanceKey) && !state.skipped[t.instanceKey]) {\n            out.push(Object.assign({}, t, { isLateFromIso: t.movedFromIso || t.dateIso }));\n          }\n        });\n      }\n      return out;\n    }\n\n    // ------------------------------------------------------------------ Hours Logging & Stopwatch\n    function addHoursEntry(dateIso, mins, proc, label, linkedTaskKey) {\n      var cleanMins = Math.round(Number(mins) || 0);\n      if (!cleanMins) return;\n      state.hoursLog.push({\n        id: \"hl_\" + Date.now().toString(36) + \"_\" + Math.random().toString(36).slice(2, 5),\n        date: dateIso || iso(todayDate()),\n        mins: cleanMins,\n        proc: proc || \"kidsdesk\",\n        label: String(label || \"Work session\").slice(0, 120),\n        taskKey: linkedTaskKey || \"\",\n        at: Date.now()\n      });\n      if (linkedTaskKey) {\n        state.taskActualMins[linkedTaskKey] = Math.max(0, (Number(state.taskActualMins[linkedTaskKey]) || 0) + cleanMins);\n      }\n    }\n\n    function hoursForDateIso(ds) {\n      return (state.hoursLog || []).reduce(function (sum, item) {\n        return item && item.date === ds ? sum + (Number(item.mins) || 0) : sum;\n      }, 0);\n    }\n\n    function toggleTaskDone(taskObj, onDateIso) {\n      var k = taskObj.instanceKey;\n      var logDate = iso(todayDate());\n      if (state.done[k]) {\n        delete state.done[k];\n        // Remove auto-logged entry if one matches this task and was auto-added\n        var logged = Number(state.taskActualMins[k]) || 0;\n        if (logged > 0) {\n          addHoursEntry(logDate, -logged, taskObj.proc, \"Unchecked: \" + taskObj.title, k);\n          delete state.taskActualMins[k];\n        }\n      } else {\n        state.done[k] = Date.now();\n        // If user hasn't clocked stopwatch time on this task yet, automatically credit its planned minutes!\n        if (!state.taskActualMins[k]) {\n          addHoursEntry(logDate, taskObj.minutes, taskObj.proc, taskObj.title, k);\n        }\n      }\n      saveState();\n      render();\n    }\n\n    function adjustTaskMinutes(instKey, title, proc, deltaMins) {\n      var cur = Number(state.taskActualMins[instKey]) || 0;\n      var next = Math.max(0, cur + deltaMins);\n      var diff = next - cur;\n      if (diff === 0) return;\n      addHoursEntry(iso(todayDate()), diff, proc, title + (diff > 0 ? \" (+time)\" : \" (-time)\"), instKey);\n      saveState();\n      render();\n      showToast(\"Logged \" + fmtHoursMins(next) + \" on task\");\n    }\n\n    function startOrStopTimer(taskKey, label, proc) {\n      if (ui.activeTimer) {\n        // Flush existing running timer first\n        var elapsedMins = Math.max(1, Math.round(ui.activeTimer.elapsedSec / 60));\n        var prevKey = ui.activeTimer.taskKey;\n        addHoursEntry(iso(todayDate()), elapsedMins, ui.activeTimer.proc, ui.activeTimer.label, prevKey);\n        var stoppedSame = (prevKey === (taskKey || \"__general__\"));\n        clearInterval(ui.timerInterval);\n        ui.activeTimer = null;\n        ui.timerInterval = 0;\n        saveState();\n        updateHeaderBadges();\n        render();\n        showToast(\"Logged \" + fmtHoursMins(elapsedMins) + \" to today's hours!\");\n        if (stoppedSame) return;\n      }\n\n      ui.activeTimer = {\n        taskKey: taskKey || \"__general__\",\n        label: label || \"Focused Work Session\",\n        proc: proc || \"kidsdesk\",\n        startedAt: Date.now(),\n        elapsedSec: 0\n      };\n      if (ui.timerInterval) clearInterval(ui.timerInterval);\n      ui.timerInterval = setInterval(function () {\n        if (!ui.activeTimer) return;\n        ui.activeTimer.elapsedSec = Math.max(0, Math.floor((Date.now() - ui.activeTimer.startedAt) / 1000));\n        updateHeaderBadges();\n      }, 1000);\n      updateHeaderBadges();\n      render();\n      showToast(\"Timer running: \" + (label || \"Work Session\"));\n    }\n\n    function fmtTimerClock(sec) {\n      var m = Math.floor(sec / 60);\n      var s = sec % 60;\n      return pad2(m) + \":\" + pad2(s);\n    }\n\n    function updateHeaderBadges() {\n      var sb = document.getElementById(\"syncBadge\");\n      if (sb) {\n        if (ui.syncStatus === \"live\") { sb.textContent = \"\u25cf Live Hub\"; sb.className = \"sync-dot live\"; }\n        else if (ui.syncStatus === \"syncing\") { sb.textContent = \"\u21bb Syncing\"; sb.className = \"sync-dot\"; }\n        else if (ui.syncStatus === \"pin\") { sb.textContent = \"\ud83d\udd12 Check PIN\"; sb.className = \"sync-dot\"; }\n        else if (ui.syncStatus === \"offline\") { sb.textContent = \"Offline Saved\"; sb.className = \"sync-dot\"; }\n        else { sb.textContent = state.settings.simSignalsOn ? \"\u26a1 Sim Live\" : \"Saved Local\"; sb.className = \"sync-dot\" + (state.settings.simSignalsOn ? \" live\" : \"\"); }\n      }\n      var bsub = document.getElementById(\"brandSub\");\n      if (bsub) {\n        if (state.settings.appsTrackOn && state.settings.soilTrackOn) {\n          bsub.textContent = \"kidsDesk \u00b7 playRug \u00b7 backRoom + Dr. Dirt Soil\";\n        } else if (state.settings.soilTrackOn) {\n          bsub.textContent = \"Dr. Dirt's Soil & Cultures Schedule\";\n        } else {\n          bsub.textContent = \"kidsDesk \u00b7 playRug \u00b7 backRoom\";\n        }\n      }\n      var tBtn = document.getElementById(\"btnTopTimer\");\n      var tLbl = document.getElementById(\"topTimerLbl\");\n      if (tBtn && tLbl) {\n        if (ui.activeTimer) {\n          tBtn.className = \"pill-btn timer-on\";\n          tLbl.textContent = \"\u23f8 \" + fmtTimerClock(ui.activeTimer.elapsedSec);\n        } else {\n          tBtn.className = \"pill-btn\";\n          tLbl.textContent = \"\u25b6 Timer\";\n        }\n      }\n    }\n\n    // ------------------------------------------------------------------ Rendering Views\n    var mainEl = document.getElementById(\"main\");\n\n    function renderTaskCard(t, viewDateIso, isLate) {\n      var p = procOf(t.proc);\n      var k = t.instanceKey;\n      var done = isTaskDone(k);\n      var actualM = Number(state.taskActualMins[k]) || 0;\n      var noteOpen = Boolean(ui.openNotes[k]);\n      var noteVal = state.notes[k] || \"\";\n      var timerHere = ui.activeTimer && ui.activeTimer.taskKey === k;\n\n      var subsHtml = \"\";\n      if (t.subs && t.subs.length) {\n        subsHtml = '<ul class=\"subs\">' + t.subs.map(function (sText, idx) {\n          var sk = k + \":sub:\" + idx;\n          var sDone = Boolean(state.done[sk]);\n          return '<li class=\"sub' + (sDone ? ' done' : '') + '\" data-subtoggle=\"' + esc(sk) + '\" data-parent=\"' + esc(k) + '\" data-subcount=\"' + t.subs.length + '\">' +\n            '<span class=\"box\">' + (sDone ? '\u2713' : '') + '</span>' +\n            '<span>' + esc(sText) + '</span>' +\n          '</li>';\n        }).join(\"\") + '</ul>';\n      }\n\n      var badgeDateHtml = \"\";\n      if (isLate && t.isLateFromIso) {\n        var ld = parseIso(t.isLateFromIso);\n        badgeDateHtml = ' <span class=\"from\">from ' + esc(ld ? shortDate(ld) : t.isLateFromIso) + '</span>';\n      } else if (t.movedFromIso) {\n        var md = parseIso(t.movedFromIso);\n        badgeDateHtml = ' <span class=\"from moved\">moved from ' + esc(md ? shortDate(md) : t.movedFromIso) + '</span>';\n      }\n\n      var nextDayIso = iso(addDays(parseIso(viewDateIso) || todayDate(), 1));\n\n      return '<div class=\"task' + (done ? ' done' : '') + '\" style=\"--c:' + p.color + '\">' +\n        '<button type=\"button\" class=\"check\" data-checktask=\"' + esc(k) + '\" aria-label=\"Done: ' + esc(t.title) + '\">' + (done ? '\u2713' : '') + '</button>' +\n        '<div class=\"info\">' +\n          '<div class=\"task-meta-top\">' +\n            '<div><span class=\"tag\">' + esc(p.name) + '</span>' + badgeDateHtml + '</div>' +\n            '<span class=\"mins' + (actualM ? ' logged' : '') + '\">' + (actualM ? ('Logged ' + actualM + 'm \u00b7 ') : '') + t.minutes + ' min</span>' +\n          '</div>' +\n          '<p class=\"title\">' + esc(t.title) + '</p>' +\n          (t.line ? '<p class=\"line\">' + esc(t.line) + '</p>' : '') +\n        '</div>' +\n        (noteVal && !noteOpen ? '<div class=\"task-note-saved\">\ud83d\udcdd ' + esc(noteVal) + '</div>' : '') +\n        '<div class=\"task-btns\">' +\n          (t.postArmId ? '<button type=\"button\" class=\"tbtn post-now\" data-openpost=\"' + esc(t.postArmId) + '\" data-posttask=\"' + esc(k) + '\">\ud83d\ude80 Post from here \u25b8</button>' : '') +\n          (t.guide ? '<button type=\"button\" class=\"tbtn how\" data-guide=\"' + esc(t.guide) + '\" data-guidetask=\"' + esc(k) + '\" data-guidearm=\"' + esc(t.postArmId || '') + '\">How to do it \u25b8</button>' : '') +\n          '<button type=\"button\" class=\"tbtn' + (timerHere ? ' timer-active' : '') + '\" data-tasktimer=\"' + esc(k) + '\" data-timerlabel=\"' + esc(t.title) + '\" data-timerproc=\"' + esc(t.proc) + '\">' + (timerHere ? '\u23f8 Stop Timer' : '\u25b6 Timer') + '</button>' +\n          '<button type=\"button\" class=\"tbtn\" data-addmins=\"15\" data-minstask=\"' + esc(k) + '\" data-minstitle=\"' + esc(t.title) + '\" data-minsproc=\"' + esc(t.proc) + '\">+15m</button>' +\n          (actualM >= 5 ? '<button type=\"button\" class=\"tbtn\" data-addmins=\"-5\" data-minstask=\"' + esc(k) + '\" data-minstitle=\"' + esc(t.title) + '\" data-minsproc=\"' + esc(t.proc) + '\">-5m</button>' : '') +\n          '<button type=\"button\" class=\"tbtn\" data-togglenote=\"' + esc(k) + '\">\ud83d\udcdd Note</button>' +\n          (!done && t.carry !== false ? '<button type=\"button\" class=\"tbtn\" data-movetask=\"' + esc(k) + '\" data-moveto=\"' + esc(nextDayIso) + '\">Move to tomorrow \u21aa</button>' : '') +\n          (!done ? '<button type=\"button\" class=\"tbtn\" data-skiptask=\"' + esc(k) + '\">Skip</button>' : '') +\n          (t.customId ? '<button type=\"button\" class=\"tbtn\" data-editcustom=\"' + esc(t.customId) + '\">Edit</button>' : '') +\n        '</div>' +\n        (noteOpen ? (\n          '<div class=\"task-note-box\">' +\n            '<textarea data-noteinput=\"' + esc(k) + '\" placeholder=\"Write winner note, parent contact, order detail, pH reading, or microscope count...\">' + esc(noteVal) + '</textarea>' +\n            '<div style=\"display:flex;justify-content:flex-end;gap:6px;margin-top:6px;\">' +\n              '<button type=\"button\" class=\"tbtn how\" data-savenote=\"' + esc(k) + '\">Save Note</button>' +\n            '</div>' +\n          '</div>'\n        ) : '') +\n        subsHtml +\n      '</div>';\n    }\n\n    function renderLiveSignalCard(sig) {\n      var p = procOf(sig.proc);\n      return '<div class=\"task\" style=\"--c:' + p.color + '\">' +\n        '<button type=\"button\" class=\"check\" data-handlesig=\"' + esc(sig.sigId) + '\" title=\"Mark Handled\"></button>' +\n        '<div class=\"info\">' +\n          '<div class=\"task-meta-top\">' +\n            '<span class=\"tag\">\u26a1 LIVE \u00b7 ' + esc(p.name) + '</span>' +\n            '<span class=\"mins\">' + sig.minutes + ' min</span>' +\n          '</div>' +\n          '<p class=\"title\">' + esc(sig.title) + '</p>' +\n          '<p class=\"line\">' + esc(sig.line) + '</p>' +\n        '</div>' +\n        '<div class=\"task-btns\">' +\n          (sig.armId ? '<button type=\"button\" class=\"tbtn post-now\" data-openpost=\"' + esc(sig.armId) + '\" data-postsig=\"' + esc(sig.sigId) + '\">\ud83d\ude80 Post from here \u25b8</button>' : '') +\n          (sig.guide ? '<button type=\"button\" class=\"tbtn how\" data-guide=\"' + esc(sig.guide) + '\">How to handle \u25b8</button>' : '') +\n          '<button type=\"button\" class=\"tbtn how\" data-handlesig=\"' + esc(sig.sigId) + '\">\u2713 Mark Handled (+' + sig.minutes + 'm)</button>' +\n        '</div>' +\n      '</div>';\n    }\n\n    function renderToday() {\n      var td = todayDate();\n      var tdIso = iso(td);\n      var viewD = ui.viewIso ? (parseIso(ui.viewIso) || td) : td;\n      var vIso = iso(viewD);\n      var isToday = (vIso === tdIso);\n\n      var sigBundle = getActiveSignals();\n      var urgentJobs = isToday ? sigBundle.urgentJobs : [];\n      var list = effectiveTasksForDate(viewD);\n      var lateList = isToday ? lateCarryoverTasks(td) : [];\n\n      var plannedTotal = list.reduce(function (m, t) { return m + t.minutes; }, 0) +\n        urgentJobs.reduce(function (m, s) { return m + s.minutes; }, 0);\n      var checkedMins = list.reduce(function (m, t) { return m + (isTaskDone(t.instanceKey) ? t.minutes : 0); }, 0);\n      var actualDayMins = hoursForDateIso(vIso) + (isToday && ui.activeTimer ? Math.round(ui.activeTimer.elapsedSec / 60) : 0);\n      var cap = Number(state.settings.dailyCapMins) || 120;\n\n      //Day number relative to primary active track\n      var startRef = parseIso(state.settings.appsTrackOn ? state.settings.appsStart : state.settings.soilStart) || td;\n      var dayNum = diffDays(viewD, startRef) + 1;\n\n      var html = \"\";\n\n      // 1. Live Ecosystem Pulse Strip\n      var ordersAlertCls = sigBundle.ordersCount > 0 ? \" pulse-card alert\" : \" pulse-card\";\n      var adWarnCls = /(ago|due|need)/i.test(sigBundle.adFreshnessSummary) ? \" pulse-card warn\" : \" pulse-card\";\n      html += '<div class=\"pulse-grid\">' +\n        '<button type=\"button\" class=\"' + ordersAlertCls.trim() + '\" id=\"pulseOrdersBtn\">' +\n          '<span class=\"pulse-lbl\">\ud83d\udce6 Orders</span>' +\n          '<span class=\"pulse-val\">' + (sigBundle.ordersCount > 0 ? (sigBundle.ordersCount + ' waiting') : 'All clear \u2713') + '</span>' +\n        '</button>' +\n        '<button type=\"button\" class=\"' + adWarnCls.trim() + '\" id=\"pulseAdsBtn\">' +\n          '<span class=\"pulse-lbl\">\ud83d\udce3 Ads</span>' +\n          '<span class=\"pulse-val\">' + esc(sigBundle.adFreshnessSummary) + '</span>' +\n        '</button>' +\n        '<button type=\"button\" class=\"pulse-card\" id=\"pulseHoursBtn\">' +\n          '<span class=\"pulse-lbl\">\u23f1 Hours</span>' +\n          '<span class=\"pulse-val\">' + esc(fmtHoursMins(actualDayMins)) + ' / ' + esc(fmtHoursMins(cap)) + '</span>' +\n        '</button>' +\n      '</div>';\n\n      // 2. Day Nav Header\n      html += '<div class=\"dayhead\">' +\n        '<button type=\"button\" class=\"nav\" data-goday=\"' + esc(iso(addDays(viewD, -1))) + '\" aria-label=\"Previous day\">\u2039</button>' +\n        '<div class=\"what\">' +\n          '<h2>' + (isToday ? ('Today \u00b7 Day ' + Math.max(1, dayNum)) : (dayNum < 1 ? 'Before Day 1' : ('Day ' + dayNum))) + '</h2>' +\n          '<div class=\"when\">' + esc(longDate(viewD)) + (state.settings.soilTrackOn ? (' \u00b7 Soil Day ' + Math.max(1, diffDays(viewD, parseIso(state.settings.soilStart) || td) + 1)) : '') + '</div>' +\n        '</div>' +\n        '<button type=\"button\" class=\"nav\" data-goday=\"' + esc(iso(addDays(viewD, 1))) + '\" aria-label=\"Next day\">\u203a</button>' +\n      '</div>';\n\n      if (!isToday) {\n        html += '<button type=\"button\" class=\"to-today\" data-goday=\"' + esc(tdIso) + '\">Back to today</button>';\n      }\n\n      // 3. Progress & Daily Cap Meter\n      var pct = plannedTotal > 0 ? Math.min(100, Math.round((checkedMins / plannedTotal) * 100)) : 0;\n      html += '<div class=\"meter' + (plannedTotal > cap ? ' over' : '') + '\">' +\n        '<div class=\"row\">' +\n          '<span>' + checkedMins + ' of ' + plannedTotal + ' min checked off</span>' +\n          '<span class=\"hrs-badge\">Put in: ' + esc(fmtHoursMins(actualDayMins)) + ' (target ' + esc(fmtHoursMins(cap)) + ')</span>' +\n        '</div>' +\n        '<div class=\"bar\"><div style=\"width:' + pct + '%\"></div></div>' +\n      '</div>';\n\n      // 4. Workload Surge Auto-Balance Banner (when orders/ads push today over cap!)\n      var bumpable = list.filter(function (t) { return !isTaskDone(t.instanceKey) && t.carry !== false && !t.postArmId; });\n      if (isToday && plannedTotal > cap && bumpable.length > 0) {\n        html += '<div class=\"surge-banner\">' +\n          '<p>\u26a1 Busy day (' + (plannedTotal - cap) + ' min over your ' + fmtHoursMins(cap) + ' target). Handle incoming orders/posts first and bump non-urgent chores to tomorrow?</p>' +\n          '<button type=\"button\" class=\"pill-btn gold\" id=\"btnAutoBalance\">Auto-balance \u21aa</button>' +\n        '</div>';\n      }\n\n      // 5. Unfinished Past Tasks (Red Carryover Block \u2014 never lets you forget!)\n      if (lateList.length > 0) {\n        html += '<section class=\"late\">' +\n          '<h3>Unfinished. Do these first. (' + lateList.length + ')</h3>' +\n          '<p>Check them off when done, move them to tomorrow, or skip \u2014 they wait right here so nothing slips through.</p>' +\n          lateList.map(function (lt) { return renderTaskCard(lt, vIso, true); }).join(\"\") +\n        '</section>';\n      }\n\n      // 6. Live Auto-Injected Orders, Moderation & Ad-Drought Alerts\n      if (urgentJobs.length > 0) {\n        html += '<section class=\"live-box\">' +\n          '<div class=\"live-box-head\">' +\n            '<h3>\u26a1 Live Adjusted Queue (' + urgentJobs.length + ')</h3>' +\n            (IS_LIVE_HUB\n              ? '<button type=\"button\" class=\"tbtn\" id=\"btnRefreshSignals\">\u21bb Refresh</button>'\n              : '<button type=\"button\" class=\"tbtn\" id=\"btnToggleSimOff\">Hide Demo Signals</button>') +\n          '</div>' +\n          '<p>Automatically added from orders, inbox holds, and ad activity across kidsDesk, playRug &amp; backRoom.</p>' +\n          urgentJobs.map(renderLiveSignalCard).join(\"\") +\n        '</section>';\n      }\n\n      // 7. Win banner when all done!\n      if (list.length > 0 && checkedMins >= plannedTotal && urgentJobs.length === 0 && lateList.length === 0) {\n        html += '<div class=\"win\">All done for today (' + esc(fmtHoursMins(actualDayMins)) + ' put in). That is how you win. \ud83c\udf31\ud83c\udfa9</div>';\n      }\n\n      // 8. Today's Scheduled Jobs (grouped cleanly if both Apps + Soil are ON)\n      var appAndCustom = list.filter(function (t) { return t.track !== \"soil\"; });\n      var soilOnly = list.filter(function (t) { return t.track === \"soil\"; });\n\n      if (appAndCustom.length > 0) {\n        if (soilOnly.length > 0) {\n          html += '<div class=\"section-divider\"><span>kidsDesk \u00b7 playRug \u00b7 backRoom</span><span>' + appAndCustom.length + ' jobs</span></div>';\n        }\n        html += appAndCustom.map(function (t) { return renderTaskCard(t, vIso, false); }).join(\"\");\n      }\n\n      if (soilOnly.length > 0) {\n        html += '<div class=\"section-divider\"><span>\ud83c\udf31 Dr. Dirt Soil &amp; Cultures</span><span>' + soilOnly.length + ' jobs</span></div>';\n        html += soilOnly.map(function (t) { return renderTaskCard(t, vIso, false); }).join(\"\");\n      }\n\n      if (!list.length && !urgentJobs.length) {\n        html += '<div class=\"panel\" style=\"text-align:center;\">' +\n          '<h3>Nothing scheduled on this day</h3>' +\n          '<p>Tap <b>\uff0b Job</b> in the top bar to add a custom task, or turn on a schedule track in Settings.</p>' +\n        '</div>';\n      }\n\n      // Preview Simulator quick helper bar when offline/in preview and no signals active yet\n      if (!IS_LIVE_HUB && !state.settings.simSignalsOn && isToday) {\n        html += '<div class=\"panel\" style=\"display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;\">' +\n          '<p style=\"margin:0;flex:1;min-width:210px;font-size:0.82rem;\">Want to see how The Boss auto-adjusts when a Custom Bear order arrives or backRoom lacks ads?</p>' +\n          '<button type=\"button\" class=\"pill-btn\" id=\"btnToggleSimOn\">\u26a1 Test Live Order &amp; Ad Alert</button>' +\n        '</div>';\n      }\n\n      mainEl.innerHTML = html;\n      mainEl.dataset.taskListJson = JSON.stringify(list.concat(lateList));\n    }\n\n    function renderCalendar() {\n      var td = todayDate();\n      var tdIso = iso(td);\n      var first = ui.calMonth || new Date(td.getFullYear(), td.getMonth(), 1);\n      ui.calMonth = first;\n      var startDow = first.getDay();\n      var daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();\n\n      var html = '<div class=\"cal-head\">' +\n        '<button type=\"button\" data-calmonth=\"-1\" aria-label=\"Previous month\">\u2039</button>' +\n        '<h2>' + esc(first.toLocaleDateString(undefined, { month: \"long\", year: \"numeric\" })) + '</h2>' +\n        '<button type=\"button\" data-calmonth=\"1\" aria-label=\"Next month\">\u203a</button>' +\n      '</div><div class=\"cal\">';\n\n      [\"S\", \"M\", \"T\", \"W\", \"T\", \"F\", \"S\"].forEach(function (d) { html += '<div class=\"dow\">' + d + '</div>'; });\n      for (var i = 0; i < startDow; i++) html += '<div class=\"cell off\"></div>';\n\n      for (var day = 1; day <= daysInMonth; day++) {\n        var date = new Date(first.getFullYear(), first.getMonth(), day);\n        var ds = iso(date);\n        var list = effectiveTasksForDate(date);\n        var hrsM = hoursForDateIso(ds);\n        var allDone = list.length > 0 && list.every(function (t) { return isTaskDone(t.instanceKey); });\n        var hasMissed = (date < td) && list.some(function (t) { return t.carry !== false && !isTaskDone(t.instanceKey); });\n\n        var cls = \"cell\";\n        if (allDone) cls += \" all\";\n        else if (hasMissed) cls += \" missed\";\n        if (ds === tdIso) cls += \" today\";\n\n        var seen = {};\n        var dots = list.filter(function (t) {\n          if (seen[t.proc]) return false;\n          seen[t.proc] = true;\n          return true;\n        }).slice(0, 6).map(function (t) {\n          return '<i style=\"background:' + procOf(t.proc).color + '\"></i>';\n        }).join(\"\");\n\n        html += '<button type=\"button\" class=\"' + cls + '\" data-jumpdate=\"' + esc(ds) + '\">' +\n          '<span class=\"n\">' + day + '</span>' +\n          '<span class=\"dots\">' + dots + '</span>' +\n          (hrsM > 0 ? '<span class=\"hrs-mini\">' + esc(fmtHoursMins(hrsM)) + '</span>' : (allDone ? '<span class=\"tick\">\u2713 done</span>' : '')) +\n        '</button>';\n      }\n      html += '</div>';\n\n      var activeProcKeys = Object.keys(APP_PROCS);\n      if (state.settings.soilTrackOn && window.BOSS_PLAN) {\n        activeProcKeys = activeProcKeys.concat(Object.keys(window.BOSS_PLAN.procs));\n      }\n      html += '<div class=\"legend\">' + activeProcKeys.map(function (pk) {\n        var p = procOf(pk);\n        return '<span><i style=\"background:' + p.color + '\"></i>' + esc(p.name) + '</span>';\n      }).join(\"\") + '</div>';\n\n      if (state.settings.soilTrackOn && window.BOSS_PLAN && window.BOSS_PLAN.milestones) {\n        var sStart = parseIso(state.settings.soilStart) || td;\n        html += '<div class=\"panel\" style=\"margin-top:14px;\"><h2>\ud83c\udf31 Dr. Dirt Soil Milestones</h2><ul style=\"padding-left:1.2em;margin:6px 0 0;font-size:0.86rem;color:#d5c9ae;\">' +\n          window.BOSS_PLAN.milestones.map(function (m) {\n            var md = addDays(sStart, m.day - 1);\n            return '<li style=\"margin:5px 0;\"><b>' + esc(shortDate(md)) + '</b> (Day ' + m.day + '): ' + esc(m.text) + '</li>';\n          }).join(\"\") +\n        '</ul></div>';\n      }\n\n      mainEl.innerHTML = html;\n    }\n\n    function renderHours() {\n      var td = todayDate();\n      var tdIso = iso(td);\n      var cap = Number(state.settings.dailyCapMins) || 120;\n      var todayM = hoursForDateIso(tdIso) + (ui.activeTimer ? Math.round(ui.activeTimer.elapsedSec / 60) : 0);\n\n      var weekM = 0;\n      var monthM = 0;\n      var days14 = [];\n      var maxBarM = cap;\n\n      for (var i = 29; i >= 0; i--) {\n        var d = addDays(td, -i);\n        var ds = iso(d);\n        var m = hoursForDateIso(ds) + (i === 0 && ui.activeTimer ? Math.round(ui.activeTimer.elapsedSec / 60) : 0);\n        monthM += m;\n        if (i < 7) weekM += m;\n        if (i < 14) {\n          if (m > maxBarM) maxBarM = m;\n          days14.push({\n            ds: ds,\n            lbl: d.toLocaleDateString(undefined, { weekday: \"narrow\" }) + d.getDate(),\n            mins: m\n          });\n        }\n      }\n\n      // Breakdown by category over last 30 days\n      var byProc = {};\n      (state.hoursLog || []).forEach(function (entry) {\n        if (!entry) return;\n        var pk = entry.proc || \"custom\";\n        byProc[pk] = Math.max(0, (byProc[pk] || 0) + (Number(entry.mins) || 0));\n      });\n\n      var barsHtml = days14.map(function (b) {\n        var hPct = maxBarM > 0 ? Math.max(4, Math.round((b.mins / maxBarM) * 95)) : 4;\n        var hit = b.mins >= cap;\n        return '<div class=\"bar-col\">' +\n          '<span class=\"bar-val\">' + (b.mins ? fmtHoursMins(b.mins) : '') + '</span>' +\n          '<div class=\"bar-fill' + (hit ? ' hit' : '') + '\" style=\"height:' + (b.mins ? hPct : 3) + '%;\"></div>' +\n          '<span class=\"bar-lbl\">' + esc(b.lbl) + '</span>' +\n        '</div>';\n      }).join(\"\");\n\n      var html = '<div class=\"kpi-grid\">' +\n        '<div class=\"kpi-box\"><div class=\"lbl\">Today Put In</div><div class=\"big\">' + esc(fmtHoursMins(todayM)) + '</div><div class=\"sub\">Target: ' + esc(fmtHoursMins(cap)) + '</div></div>' +\n        '<div class=\"kpi-box\"><div class=\"lbl\">Last 7 Days</div><div class=\"big\">' + esc(fmtHoursMins(weekM)) + '</div><div class=\"sub\">Avg ' + esc(fmtHoursMins(Math.round(weekM / 7))) + '/day</div></div>' +\n        '<div class=\"kpi-box\"><div class=\"lbl\">Last 30 Days</div><div class=\"big\">' + esc(fmtHoursMins(monthM)) + '</div><div class=\"sub\">' + (todayM < cap ? (fmtHoursMins(cap - todayM) + ' left today') : 'Daily goal hit \u2713') + '</div></div>' +\n      '</div>';\n\n      // Quick Log Time Panel\n      html += '<div class=\"panel\">' +\n        '<h2>\u23f1 Quick Log Work Time</h2>' +\n        '<p>Checking off any task logs its time automatically \u2014 or log extra reading, building, customer support, or soil work right here.</p>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Space / Project' +\n            '<select id=\"quickHoursProc\">' +\n              '<option value=\"kidsdesk\">kidsDesk</option>' +\n              '<option value=\"playrug\">playRug</option>' +\n              '<option value=\"backroom\">backRoom</option>' +\n              '<option value=\"giveaways\">Giveaways &amp; Live Reads</option>' +\n              '<option value=\"orders\">Orders &amp; Parent Support</option>' +\n              '<option value=\"nuruk\">Dr. Dirt Soil &amp; Cultures</option>' +\n            '</select>' +\n          '</label>' +\n          '<label class=\"field\">What you worked on' +\n            '<input type=\"text\" id=\"quickHoursLabel\" placeholder=\"e.g., Reading kid stories / Bookmaker polish\" />' +\n          '</label>' +\n        '</div>' +\n        '<div style=\"display:flex;flex-wrap:wrap;gap:7px;margin-top:8px;\">' +\n          '<button type=\"button\" class=\"pill-btn gold\" data-quicklog=\"15\">+ 15 min</button>' +\n          '<button type=\"button\" class=\"pill-btn gold\" data-quicklog=\"30\">+ 30 min</button>' +\n          '<button type=\"button\" class=\"pill-btn gold\" data-quicklog=\"60\">+ 1 hour</button>' +\n          '<button type=\"button\" class=\"pill-btn\" id=\"btnHoursStartStop\">' + (ui.activeTimer ? ('\u23f8 Stop Live Timer (' + fmtTimerClock(ui.activeTimer.elapsedSec) + ')') : '\u25b6 Start Live Stopwatch') + '</button>' +\n        '</div>' +\n      '</div>';\n\n      // 14-day chart\n      html += '<div class=\"panel\">' +\n        '<h2>Last 14 Days Put In (Green = ' + esc(fmtHoursMins(cap)) + '+ Target Hit)</h2>' +\n        '<div class=\"bars-wrap\">' + barsHtml + '</div>' +\n      '</div>';\n\n      // Breakdown by app/category\n      var procKeys = Object.keys(byProc).filter(function (k) { return byProc[k] > 0; });\n      if (procKeys.length) {\n        html += '<div class=\"panel\"><h2>Hours by Space &amp; Process</h2>' +\n          procKeys.sort(function (a, b) { return byProc[b] - byProc[a]; }).map(function (pk) {\n            var p = procOf(pk);\n            return '<div style=\"display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-top:1px dashed #3a3020;\">' +\n              '<span style=\"font-weight:800;color:' + p.color + ';\">\u25cf ' + esc(p.name) + '</span>' +\n              '<span style=\"font-weight:900;\">' + esc(fmtHoursMins(byProc[pk])) + '</span>' +\n            '</div>';\n          }).join(\"\") +\n        '</div>';\n      }\n\n      // Recent log entries\n      var recent = (state.hoursLog || []).slice(-15).reverse();\n      if (recent.length) {\n        html += '<div class=\"panel\"><h2>Recent Logged Sessions</h2>' +\n          recent.map(function (item) {\n            var p = procOf(item.proc);\n            return '<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed #3a3020;font-size:0.84rem;\">' +\n              '<div style=\"min-width:0;flex:1;\">' +\n                '<b style=\"color:' + p.color + ';\">' + (item.mins >= 0 ? '+' : '') + item.mins + 'm</b> \u00b7 ' + esc(item.label) +\n                '<div style=\"font-size:0.73rem;color:#b6a98c;\">' + esc(item.date) + '</div>' +\n              '</div>' +\n              '<button type=\"button\" class=\"tbtn danger\" data-delhour=\"' + esc(item.id) + '\">\u2715</button>' +\n            '</div>';\n          }).join(\"\") +\n        '</div>';\n      }\n\n      mainEl.innerHTML = html;\n    }\n\n    function renderGuidesAndEntries() {\n      var sub = ui.guidesSubTab || \"entries\";\n      var html = '<div class=\"seg-bar\">' +\n        '<button type=\"button\" class=\"seg-btn' + (sub === \"entries\" ? \" on\" : \"\") + '\" data-gsub=\"entries\">\ud83c\udfc6 Entries &amp; Reads</button>' +\n        '<button type=\"button\" class=\"seg-btn' + (sub === \"guides\" ? \" on\" : \"\") + '\" data-gsub=\"guides\">\ud83d\udcd6 How-To Guides</button>' +\n        '<button type=\"button\" class=\"seg-btn' + (sub === \"needs\" ? \" on\" : \"\") + '\" data-gsub=\"needs\">\ud83d\udce6 Soil Needs</button>' +\n      '</div>';\n\n      if (sub === \"entries\") {\n        // 1. Save Standout Kid Story / Bear / Xylophone Winner / Local Reading Request\n        html += '<div class=\"panel\">' +\n          '<h2>\u2728 Save Standout Giveaway Entry or Reading Request</h2>' +\n          '<div class=\"row-2\">' +\n            '<label class=\"field\">Type' +\n              '<select id=\"entryKind\">' +\n                '<option value=\"story\">\ud83d\udcd6 Kid Story Spark (Mon)</option>' +\n                '<option value=\"bear\">\ud83e\uddf8 Raggedy Bear Detail (Wed)</option>' +\n                '<option value=\"song\">\ud83c\udfb6 Xylophone Song Winner (Fri)</option>' +\n                '<option value=\"reading\">\ud83c\udf3a Free Group Reading Request</option>' +\n              '</select>' +\n            '</label>' +\n            '<label class=\"field\">Child First Name &amp; Age (or School)' +\n              '<input id=\"entryKid\" type=\"text\" maxlength=\"60\" placeholder=\"e.g., Leo, 5 (or P\u0101hoa Co-op)\" />' +\n            '</label>' +\n          '</div>' +\n          '<label class=\"field\">Parent FB/IG Name or Email' +\n            '<input id=\"entryParent\" type=\"text\" maxlength=\"90\" placeholder=\"So you can DM the winning book or gift pass\" />' +\n          '</label>' +\n          '<label class=\"field\">Exact 2-Sentence Story Idea, Patched Bear Detail, or Reading Note' +\n            '<textarea id=\"entrySpark\" rows=\"2\" maxlength=\"500\" placeholder=\"Paste the kid\\'s exact words or raggedy bear wear-marks...\"></textarea>' +\n          '</label>' +\n          '<div style=\"display:flex;flex-wrap:wrap;gap:7px;margin-top:8px;\">' +\n            '<button type=\"button\" class=\"btn\" id=\"btnSaveEntry\">\uff0b Save Entry</button>' +\n            '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"permDm\">\ud83d\udccb Permission DM</button>' +\n            '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"runnerUp\">\ud83d\udccb Runner-Up Reply</button>' +\n            '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"bearCode\">\ud83c\udf81 Code: wonderful</button>' +\n          '</div>' +\n        '</div>';\n\n        // Saved Entries List\n        var filtered = (state.entries || []).filter(function (e) {\n          return ui.entryFilter === \"winners\" ? Boolean(e.winner) : true;\n        });\n        html += '<div style=\"display:flex;justify-content:space-between;align-items:center;margin:10px 2px 8px;\">' +\n          '<span style=\"font-size:0.84rem;font-weight:800;color:#f7cf6a;\">Saved Entries (' + state.entries.length + ')</span>' +\n          '<div style=\"display:flex;gap:6px;\">' +\n            '<button type=\"button\" class=\"tbtn' + (ui.entryFilter === \"all\" ? \" how\" : \"\") + '\" data-efilter=\"all\">All</button>' +\n            '<button type=\"button\" class=\"tbtn' + (ui.entryFilter === \"winners\" ? \" how\" : \"\") + '\" data-efilter=\"winners\">\ud83c\udf1f Winners</button>' +\n          '</div>' +\n        '</div>';\n\n        if (!filtered.length) {\n          html += '<div class=\"panel\"><p style=\"margin:0;text-align:center;\">No entries saved yet \u2014 paste standout kid story sparks, patched bear stories, or school reading requests right above!</p></div>';\n        } else {\n          var badges = { story: \"\ud83d\udcd6 Story\", bear: \"\ud83e\uddf8 Bear\", song: \"\ud83c\udfb6 Song\", reading: \"\ud83c\udf3a Reading\" };\n          html += filtered.map(function (e) {\n            return '<div class=\"panel\" style=\"border-color:' + (e.winner ? '#f7cf6a' : '#3a3020') + ';\">' +\n              '<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">' +\n                '<div><span class=\"sync-dot\" style=\"color:#f7cf6a;\">' + esc(badges[e.kind] || \"Entry\") + '</span> <b>' + esc(e.kid || \"Young Author\") + '</b></div>' +\n                '<div style=\"display:flex;gap:6px;\">' +\n                  '<button type=\"button\" class=\"tbtn' + (e.winner ? ' post-now' : '') + '\" data-winentry=\"' + esc(e.id) + '\">' + (e.winner ? '\ud83c\udf1f Winner' : '\u2606 Pick Winner') + '</button>' +\n                  '<button type=\"button\" class=\"tbtn danger\" data-delentry=\"' + esc(e.id) + '\">\u2715</button>' +\n                '</div>' +\n              '</div>' +\n              (e.parent ? '<div style=\"font-size:0.8rem;color:#9fd9a6;font-weight:700;margin-top:4px;\">Contact: ' + esc(e.parent) + '</div>' : '') +\n              '<p style=\"margin:6px 0 0;background:#16120d;padding:8px 10px;border-radius:9px;color:#f1e9d8;\">' + esc(e.spark) + '</p>' +\n            '</div>';\n          }).join(\"\");\n        }\n\n        // Friday 8-Bar Xylophone Song Tracker\n        html += '<div class=\"panel\">' +\n          '<h2>\ud83c\udfb6 Friday 8-Bar Wooden Xylophone Song Tracker</h2>' +\n          '<p>Tick each decade song as you use it for Friday\\'s Name-That-Song giveaway so every week stays fresh.</p>' +\n          XYLOPHONE_QUIZ_SONGS.map(function (sq) {\n            var used = Boolean(state.usedSongs[sq.id]);\n            return '<div class=\"need' + (used ? ' done' : '') + '\" data-togglesong=\"' + esc(sq.id) + '\">' +\n              '<span class=\"box\">' + (used ? '\u2713' : '') + '</span>' +\n              '<span><span class=\"name\">' + esc(sq.decade) + ' \u00b7 ' + esc(sq.title) + '</span></span>' +\n            '</div>';\n          }).join(\"\") +\n        '</div>';\n\n        // Online & Local Live Reading Checklists\n        html += '<div class=\"panel\">' +\n          '<h2>\ud83d\udcf9 Online FB/IG Live Reading Checklist (10\u201315 min)</h2>' +\n          ONLINE_READ_STEPS.map(function (st) {\n            var ck = Boolean(state.readChecked[st.id]);\n            return '<div class=\"need' + (ck ? ' done' : '') + '\" data-toggleread=\"' + esc(st.id) + '\">' +\n              '<span class=\"box\">' + (ck ? '\u2713' : '') + '</span>' +\n              '<span class=\"name\" style=\"font-weight:600;\">' + esc(st.text) + '</span>' +\n            '</div>';\n          }).join(\"\") +\n          '<div style=\"margin-top:10px;\"><button type=\"button\" class=\"btn\" data-openpost=\"kidsdesk:fb-live-reading\">\ud83d\ude80 Post \"Going Live in 15 Min\"</button></div>' +\n        '</div>';\n\n        html += '<div class=\"panel\">' +\n          '<h2>\ud83c\udf3a Local Hawai\u02bbi Classroom, Library &amp; Co-op Reading Checklist</h2>' +\n          LOCAL_READ_STEPS.map(function (st) {\n            var ck = Boolean(state.readChecked[st.id]);\n            return '<div class=\"need' + (ck ? ' done' : '') + '\" data-toggleread=\"' + esc(st.id) + '\">' +\n              '<span class=\"box\">' + (ck ? '\u2713' : '') + '</span>' +\n              '<span class=\"name\" style=\"font-weight:600;\">' + esc(st.text) + '</span>' +\n            '</div>';\n          }).join(\"\") +\n        '</div>';\n\n      } else if (sub === \"guides\") {\n        var byProc = {};\n        Object.keys(window.BOSS_GUIDES || {}).forEach(function (gid) {\n          var g = window.BOSS_GUIDES[gid];\n          if (!g) return;\n          (byProc[g.proc] = byProc[g.proc] || []).push(gid);\n        });\n        var orderedProcs = Object.keys(allProcs()).filter(function (pk) { return byProc[pk]; });\n        html += orderedProcs.map(function (pk) {\n          var p = procOf(pk);\n          return '<div class=\"panel\">' +\n            '<h2 style=\"color:' + p.color + ';\">' + esc(p.name) + '</h2>' +\n            byProc[pk].map(function (gid) {\n              var g = window.BOSS_GUIDES[gid];\n              return '<button type=\"button\" class=\"guide-link\" data-guide=\"' + esc(gid) + '\">' +\n                '<i style=\"background:' + p.color + ';\"></i>' +\n                '<b>' + esc(g.title) + '</b>' +\n                '<small>\u25b8</small>' +\n              '</button>';\n            }).join(\"\") +\n          '</div>';\n        }).join(\"\");\n      } else {\n        // Soil Needs Checklist (preserved 100% from original /work/)\n        var totalN = 0, haveN = 0;\n        var groupsHtml = ((window.BOSS_PLAN && window.BOSS_PLAN.needs) || []).map(function (grp) {\n          return '<div class=\"panel\"><h2>' + esc(grp.group) + '</h2>' +\n            grp.items.map(function (it) {\n              totalN++;\n              var got = Boolean(state.needs[it.id]);\n              if (got) haveN++;\n              return '<div class=\"need' + (got ? ' done' : '') + '\" data-toggleneed=\"' + esc(it.id) + '\">' +\n                '<span class=\"box\">' + (got ? '\u2713' : '') + '</span>' +\n                '<span><span class=\"name\">' + esc(it.name) + '</span>' + (it.note ? '<span class=\"note\">' + esc(it.note) + '</span>' : '') + '</span>' +\n              '</div>';\n            }).join(\"\") +\n          '</div>';\n        }).join(\"\");\n        html += '<div class=\"panel\"><h2>Dr. Dirt Pre-Start Needs (' + haveN + ' of ' + totalN + ' gathered)</h2>' +\n          '<p>Every microbe and fungus is caught wild here in Hawai\u02bbi \u2014 tick off your jars, scales, bran, and plain ingredients before turning on the Soil Track.</p></div>' + groupsHtml;\n      }\n\n      mainEl.innerHTML = html;\n    }\n\n    function renderSettings() {\n      var s = state.settings;\n      var pc = state.postingDraftCache || {};\n      var pUsers = pc.profileUsers || {};\n\n      var html = '';\n\n      // 1. Active Schedules & Workload Cap\n      html += '<div class=\"panel\">' +\n        '<h2>1. Active Schedules &amp; Daily Target</h2>' +\n        '<div class=\"switch-row\">' +\n          '<div><b>kidsDesk, playRug &amp; backRoom Schedule</b><div style=\"font-size:0.8rem;color:#b6a98c;\">Weekly Story/Bear/Xylophone Giveaways, Live Reads, Orders &amp; Smoke Checks</div></div>' +\n          '<button type=\"button\" class=\"toggle-pill' + (s.appsTrackOn ? ' on' : '') + '\" id=\"btnToggleAppsTrack\">' + (s.appsTrackOn ? 'ON' : 'OFF') + '</button>' +\n        '</div>' +\n        '<div class=\"switch-row\">' +\n          '<div><b>\ud83c\udf31 Original Dr. Dirt Soil &amp; Cultures Boss (365-Day Plan)</b><div style=\"font-size:0.8rem;color:#b6a98c;\">LAB + spirulina, PNSB, IMO/IPMO, Nuruk, Worms, Bokashi, WCA &amp; Compost Tea</div></div>' +\n          '<button type=\"button\" class=\"toggle-pill' + (s.soilTrackOn ? ' on' : '') + '\" id=\"btnToggleSoilTrack\">' + (s.soilTrackOn ? 'ON' : 'OFF') + '</button>' +\n        '</div>' +\n        '<div class=\"row-2\" style=\"margin-top:8px;\">' +\n          '<label class=\"field\">Apps Day-1 Start Date<input type=\"date\" id=\"setAppsStart\" value=\"' + esc(s.appsStart) + '\" /></label>' +\n          '<label class=\"field\">Dr. Dirt Soil Day-1 Start Date<input type=\"date\" id=\"setSoilStart\" value=\"' + esc(s.soilStart) + '\" /></label>' +\n        '</div>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Daily Work Target / Cap' +\n            '<select id=\"setDailyCap\">' +\n              [60, 90, 120, 180, 240, 300, 360].map(function (m) {\n                return '<option value=\"' + m + '\"' + (Number(s.dailyCapMins) === m ? ' selected' : '') + '>' + fmtHoursMins(m) + ' per day</option>';\n              }).join(\"\") +\n            '</select>' +\n          '</label>' +\n          '<label class=\"field\">Lacking-Ad Alert Threshold' +\n            '<select id=\"setAdDrought\">' +\n              [24, 48, 72, 96].map(function (h) {\n                return '<option value=\"' + h + '\"' + (Number(s.adDroughtHours) === h ? ' selected' : '') + '>Alert after ' + h + ' hours (' + (h / 24) + 'd)</option>';\n              }).join(\"\") +\n            '</select>' +\n          '</label>' +\n        '</div>' +\n        '<label class=\"field\">Dr. Dirt Nuruk Recipe Style (when Soil Track is ON)' +\n          '<select id=\"setNurukStyle\">' +\n            '<option value=\"potato\"' + (s.nurukStyle !== \"wheat\" ? \" selected\" : \"\") + '>Nov 10 Onepotato Style (Boiled Mashed Potato + Bath-Shaped Disk)</option>' +\n            '<option value=\"wheat\"' + (s.nurukStyle === \"wheat\" ? \" selected\" : \"\") + '>Classic 500 g Cracked Wheat Ring-Mold Disk</option>' +\n          '</select>' +\n        '</label>' +\n        '<button type=\"button\" class=\"btn\" id=\"btnSaveScheduleSettings\">Save Schedule Settings</button>' +\n      '</div>';\n\n      // 2. Direct Social Posting Setup (Upload-Post.com & Webhook wired to Launch Hub)\n      html += '<div class=\"panel\">' +\n        '<h2>2. Direct Posting from The Boss</h2>' +\n        '<p>Connected straight to Launch Hub\\'s <b>Upload-Post</b> &amp; Webhook engine. Once your key + profile username are saved, tapping <b>\ud83d\ude80 Post Live Now</b> on any task publishes straight to Facebook (and IG/YT/TikTok with a video clip). Even without a key, <b>\ud83d\udcf2 Copy &amp; Share</b> posts to Facebook or Groups in 1 tap.</p>' +\n        '<label class=\"field\">Upload-Post API Key ' + (pc.apiKeySaved ? '<span style=\"color:#9fd9a6;\">(\u2713 Saved in Launch Hub)</span>' : '') +\n          '<input type=\"password\" id=\"setUpApiKey\" placeholder=\"' + (pc.apiKeySaved ? 'Saved in Launch Hub (paste new key to replace)' : 'Paste Upload-Post.com API Key') + '\" />' +\n        '</label>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Default / Umbrella Profile Username<input type=\"text\" id=\"setUpProfDefault\" value=\"' + esc(pc.profileUser || '') + '\" placeholder=\"e.g., alongwithyou\" /></label>' +\n          '<label class=\"field\">Optional Webhook URL (Make / Zapier)<input type=\"url\" id=\"setUpWebhook\" value=\"' + esc(pc.webhookUrl || '') + '\" placeholder=\"https://...\" /></label>' +\n        '</div>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">kidsDesk Profile Override (optional)<input type=\"text\" id=\"setUpProfKd\" value=\"' + esc(pUsers.kidsdesk || '') + '\" placeholder=\"Leave blank to use default\" /></label>' +\n          '<label class=\"field\">playRug / backRoom Profile Override<input type=\"text\" id=\"setUpProfPr\" value=\"' + esc(pUsers.playrug || '') + '\" placeholder=\"Leave blank to use default\" /></label>' +\n        '</div>' +\n        '<button type=\"button\" class=\"btn\" id=\"btnSavePostingSettings\">Save Direct Posting Setup</button>' +\n      '</div>';\n\n      // 3. Launch Hub Cloud Sync & Creator PIN\n      html += '<div class=\"panel\">' +\n        '<h2>3. Launch Hub Live Sync &amp; Creator PIN</h2>' +\n        '<p>Syncs your ticks, hours, custom jobs, incoming orders, and ad timestamps across devices via <code>HUB_KV</code>.</p>' +\n        '<label class=\"field\">Creator PIN (same as Launch Hub, default 1234)' +\n          '<input type=\"password\" id=\"setHubPin\" value=\"' + esc(state.hubPin || '1234') + '\" />' +\n        '</label>' +\n        '<div style=\"display:flex;flex-wrap:wrap;gap:8px;\">' +\n          '<button type=\"button\" class=\"btn\" id=\"btnSaveAndSyncPin\">Save PIN &amp; Sync Now</button>' +\n          '<button type=\"button\" class=\"btn secondary\" id=\"btnToggleSimSignals\">' + (s.simSignalsOn ? 'Turn Off Demo Signals' : '\u26a1 Test Demo Order &amp; Ad Signals') + '</button>' +\n        '</div>' +\n      '</div>';\n\n      // 4. Put Orbie in Striped Hat on iPhone Home Screen + JSON Backup\n      html += '<div class=\"panel\">' +\n        '<h2>4. iPhone Home Screen Icon &amp; Full Backup</h2>' +\n        '<div style=\"display:flex;align-items:center;gap:12px;margin-bottom:10px;\">' +\n          '<img src=\"' + esc(document.getElementById(\"bossHeroIcon\").getAttribute(\"src\")) + '\" alt=\"Orbie Homescreen Icon\" style=\"width:60px;height:60px;border-radius:15px;border:2px solid #f7cf6a;max-width:100%;height:auto;\" />' +\n          '<div style=\"font-size:0.84rem;color:#d5c9ae;\">Open <b>https://launch.cryptobotman.workers.dev/boss</b> in iPhone Safari, tap <b>Share</b> \u2192 <b>Add to Home Screen</b>. Orbie in his striped top hat lands right on your screen!</div>' +\n        '</div>' +\n        '<div style=\"display:flex;flex-wrap:wrap;gap:8px;\">' +\n          '<button type=\"button\" class=\"btn secondary\" id=\"btnCopyBossUrl\">\ud83d\udccb Copy /boss Link</button>' +\n          '<button type=\"button\" class=\"btn secondary\" id=\"btnExportJson\">\ud83d\udcbe Export Backup (.json)</button>' +\n          '<label class=\"btn secondary\" style=\"cursor:pointer;\">\ud83d\udcc2 Import Backup<input type=\"file\" id=\"inpImportJson\" accept=\"application/json,.json\" hidden /></label>' +\n        '</div>' +\n        '<div style=\"margin-top:14px;padding-top:12px;border-top:1px dashed #3a3020;display:flex;flex-wrap:wrap;gap:8px;\">' +\n          '<button type=\"button\" class=\"btn ghost\" id=\"btnResetTicks\">' + (ui.confirmKey === \"resetTicks\" ? \"Tap again to confirm clearing ticks\" : \"Clear All Checkmarks\") + '</button>' +\n        '</div>' +\n      '</div>';\n\n      mainEl.innerHTML = html;\n    }\n\n    function render() {\n      document.querySelectorAll(\"#bottomTabs button[data-tab]\").forEach(function (b) {\n        b.classList.toggle(\"on\", b.getAttribute(\"data-tab\") === ui.tab);\n      });\n      updateHeaderBadges();\n      if (ui.tab === \"today\") renderToday();\n      else if (ui.tab === \"calendar\") renderCalendar();\n      else if (ui.tab === \"hours\") renderHours();\n      else if (ui.tab === \"guides\") renderGuidesAndEntries();\n      else renderSettings();\n    }\n\n    // ------------------------------------------------------------------ Slide-Over Sheets\n    var sheetEl = document.getElementById(\"sheet\");\n    var sheetBody = document.getElementById(\"sheet-body\");\n    var sheetKindLbl = document.getElementById(\"sheet-kind-label\");\n\n    function closeSheet() {\n      sheetEl.hidden = true;\n      ui.composerState = null;\n    }\n\n    document.getElementById(\"sheet-close\").addEventListener(\"click\", closeSheet);\n\n    function renderListHtml(items, cls) {\n      var tag = cls === \"steps\" ? \"ol\" : \"ul\";\n      return \"<\" + tag + ' class=\"' + cls + '\">' + items.map(function (x) { return \"<li>\" + esc(x) + \"</li>\"; }).join(\"\") + \"</\" + tag + \">\";\n    }\n\n    function openGuideSheet(guideId, linkedTaskKey, linkedArmId) {\n      var g = (window.BOSS_GUIDES || {})[guideId];\n      if (!g) {\n        showToast(\"Guide not found\");\n        return;\n      }\n      var p = procOf(g.proc);\n      sheetKindLbl.textContent = \"Step-by-Step Guide\";\n      sheetBody.style.setProperty(\"--c\", p.color);\n\n      var actionBar = \"\";\n      if (linkedArmId) {\n        actionBar += '<div style=\"margin:12px 0;display:flex;flex-wrap:wrap;gap:8px;\">' +\n          '<button type=\"button\" class=\"btn\" data-openpost=\"' + esc(linkedArmId) + '\" data-posttask=\"' + esc(linkedTaskKey || '') + '\">\ud83d\ude80 Open Direct Post Composer \u25b8</button>' +\n        '</div>';\n      }\n      if (guideId === \"app-mon-story\" || guideId === \"app-fri-song\" || guideId === \"app-wed-bear\") {\n        actionBar += '<div style=\"margin:10px 0;display:flex;flex-wrap:wrap;gap:7px;\">' +\n          '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"firstComment\">\ud83d\udccb Copy First Example Comment</button>' +\n          '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"permDm\">\ud83d\udccb Copy Winner Permission DM</button>' +\n          '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"runnerUp\">\ud83d\udccb Copy Runner-Up Gift Reply</button>' +\n          '<button type=\"button\" class=\"btn secondary\" data-copysnip=\"bearCode\">\ud83c\udf81 Copy Bear Code: wonderful</button>' +\n        '</div>';\n      }\n\n      sheetBody.innerHTML =\n        '<span class=\"tag\">' + esc(p.name) + '</span>' +\n        '<h2 id=\"sheet-title\">' + esc(g.title) + '</h2>' +\n        (g.time ? '<div class=\"meta\">\u23f1 ' + esc(g.time) + '</div>' : '') +\n        actionBar +\n        (g.why ? '<div class=\"why\">' + esc(g.why) + '</div>' : '') +\n        (g.need && g.need.length ? '<h3>You need</h3>' + renderListHtml(g.need, \"gear\") : '') +\n        (g.steps && g.steps.length ? '<h3>Do it</h3>' + renderListHtml(g.steps, \"steps\") : '') +\n        (g.good && g.good.length ? '<h3>Good signs</h3>' + renderListHtml(g.good, \"good\") : '') +\n        (g.stop && g.stop.length ? '<h3>Stop signs</h3>' + renderListHtml(g.stop, \"stop\") : '') +\n        (g.store ? '<h3>Where it goes</h3><p>' + esc(g.store) + '</p>' : '') +\n        (g.next ? '<h3>What comes next</h3><p>' + esc(g.next) + '</p>' : '') +\n        (g.note ? '<div class=\"note\">' + esc(g.note) + '</div>' : '') +\n        (g.sources && g.sources.length ? '<p class=\"src\">Sources: ' + esc(g.sources.join(\" \u00b7 \")) + '</p>' : '');\n\n      sheetEl.hidden = false;\n      sheetEl.scrollTop = 0;\n    }\n\n    // ------------------------------------------------------------------ DIRECT POST COMPOSER SHEET\n    function openPostComposerSheet(initialArmId, linkedTaskKey, linkedSigId) {\n      var arm = ALL_POST_ARMS.filter(function (a) { return a.armId === initialArmId; })[0] || ALL_POST_ARMS[0];\n      var pc = state.postingDraftCache || {};\n      var appsMap = (ui.liveSignals && ui.liveSignals.apps) || null;\n      ui.composerState = {\n        armId: arm.armId,\n        appId: arm.appId,\n        ref: arm.ref,\n        caption: buildArmCaption(arm, appsMap),\n        fb: pc.fb !== false,\n        ig: Boolean(pc.ig),\n        yt: Boolean(pc.yt) && arm.appId === \"kidsdesk\",\n        tt: Boolean(pc.tt),\n        vaultMediaUrl: \"\",\n        saveToVault: true,\n        linkedTaskKey: linkedTaskKey || \"\",\n        linkedSigId: linkedSigId || \"\",\n        statusMsg: \"\"\n      };\n      renderPostComposerSheet();\n      sheetEl.hidden = false;\n      sheetEl.scrollTop = 0;\n    }\n\n    function renderPostComposerSheet() {\n      var cs = ui.composerState;\n      if (!cs) return;\n      sheetKindLbl.textContent = \"Direct Social Publisher\";\n      sheetBody.style.setProperty(\"--c\", \"#f6ad55\");\n\n      var vaultClips = (getActiveSignals().mediaVault || []);\n      var pc = state.postingDraftCache || {};\n      var keyBadge = pc.apiKeySaved\n        ? '<span style=\"color:#9fd9a6;font-weight:800;\">\u25cf Upload-Post Connected in Launch Hub</span>'\n        : '<span style=\"color:#fbd38d;font-weight:800;\">\u25cf Manual / Share Mode (Add Upload-Post key in Settings for 1-tap API publish)</span>';\n\n      sheetBody.innerHTML =\n        '<span class=\"tag\">\ud83d\ude80 Post Directly From The Boss</span>' +\n        '<h2 id=\"sheet-title\">Publish Ad, Giveaway or Live Read</h2>' +\n        '<div class=\"meta\">' + keyBadge + '</div>' +\n\n        '<label class=\"field\">1. Choose Ad / Giveaway Template' +\n          '<select id=\"compArmSelect\">' +\n            ALL_POST_ARMS.map(function (a) {\n              return '<option value=\"' + esc(a.armId) + '\"' + (a.armId === cs.armId ? ' selected' : '') + '>[' + esc(a.appName) + '] ' + esc(a.label) + '</option>';\n            }).join(\"\") +\n          '</select>' +\n        '</label>' +\n\n        '<label class=\"field\">2. Post Text &amp; Tracked Link (edit freely before posting)' +\n          '<textarea id=\"compCaption\" rows=\"9\" style=\"line-height:1.45;\">' + esc(cs.caption) + '</textarea>' +\n        '</label>' +\n        '<div style=\"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;\">' +\n          '<span style=\"font-size:0.76rem;color:#b6a98c;\">Tracked ref: <code>' + esc(cs.ref) + '</code></span>' +\n          '<div style=\"display:flex;gap:6px;\">' +\n            '<button type=\"button\" class=\"tbtn how\" id=\"btnCompCopyText\">\ud83d\udccb Copy Post Text</button>' +\n            '<button type=\"button\" class=\"tbtn\" data-copysnip=\"firstComment\">\ud83d\udccb Copy Example Comment</button>' +\n          '</div>' +\n        '</div>' +\n\n        '<div class=\"field\">3. Platforms (Facebook supports Text+Link or Video; IG/YT/TikTok need a Video)</div>' +\n        '<div class=\"plat-grid\">' +\n          '<button type=\"button\" class=\"plat-chip' + (cs.fb ? ' on' : '') + '\" data-toggleplat=\"fb\">' + (cs.fb ? '\u2611' : '\u2610') + ' Facebook</button>' +\n          '<button type=\"button\" class=\"plat-chip' + (cs.ig ? ' on' : '') + '\" data-toggleplat=\"ig\">' + (cs.ig ? '\u2611' : '\u2610') + ' Instagram Reels</button>' +\n          '<button type=\"button\" class=\"plat-chip' + (cs.yt ? ' on' : '') + '\" data-toggleplat=\"yt\">' + (cs.yt ? '\u2611' : '\u2610') + ' YouTube Shorts</button>' +\n          '<button type=\"button\" class=\"plat-chip' + (cs.tt ? ' on' : '') + '\" data-toggleplat=\"tt\">' + (cs.tt ? '\u2611' : '\u2610') + ' TikTok</button>' +\n        '</div>' +\n\n        '<div class=\"panel\" style=\"background:#19140e;margin-top:10px;\">' +\n          '<h3>4. Optional Video Clip (Media Vault or iPhone Camera Roll)</h3>' +\n          '<label class=\"field\">Pick Saved Clip from Launch Hub Media Vault' +\n            '<select id=\"compVaultSelect\">' +\n              '<option value=\"\">\u2014 Text + Link Post Only (or upload iPhone video below) \u2014</option>' +\n              vaultClips.map(function (m) {\n                return '<option value=\"' + esc(m.url) + '\"' + (cs.vaultMediaUrl === m.url ? ' selected' : '') + '>[' + esc(m.appId) + '] ' + esc(m.name || m.id) + '</option>';\n              }).join(\"\") +\n            '</select>' +\n          '</label>' +\n          '<label class=\"field\">Or Attach Fresh MP4 / MOV Video from Your iPhone' +\n            '<input type=\"file\" id=\"compVideoFile\" accept=\"video/*\" />' +\n          '</label>' +\n          '<label style=\"display:flex;align-items:center;gap:8px;font-size:0.82rem;color:#d5c9ae;margin-top:6px;\">' +\n            '<input type=\"checkbox\" id=\"compSaveToVault\" ' + (cs.saveToVault ? 'checked' : '') + ' style=\"width:auto;\" />' +\n            '<span>Also save uploaded video into Launch Hub Media Vault for Autopilot</span>' +\n          '</label>' +\n        '</div>' +\n\n        (cs.statusMsg ? '<div class=\"note\" style=\"border-left:4px solid #f7cf6a;margin-bottom:12px;\">' + esc(cs.statusMsg) + '</div>' : '') +\n\n        '<div style=\"display:flex;flex-wrap:wrap;gap:9px;margin-top:14px;\">' +\n          '<button type=\"button\" class=\"btn\" id=\"btnPublishApiNow\">\ud83d\ude80 Post Live Now (API)</button>' +\n          '<button type=\"button\" class=\"btn secondary\" id=\"btnShareNativeFb\">\ud83d\udcf2 Copy &amp; Share to Facebook / Groups</button>' +\n          '<button type=\"button\" class=\"btn green\" id=\"btnLogManualPostDone\">\u2713 I Posted It \u2014 Log &amp; Complete</button>' +\n        '</div>';\n    }\n\n    function completeLinkedPostWork(ref, appId, label) {\n      var cs = ui.composerState;\n      var tdIso = iso(todayDate());\n      if (cs && cs.linkedTaskKey) {\n        if (!state.done[cs.linkedTaskKey]) {\n          state.done[cs.linkedTaskKey] = Date.now();\n          var tObj = lookupTaskByInstanceKey(cs.linkedTaskKey);\n          var mins = tObj ? tObj.minutes : 15;\n          if (!state.taskActualMins[cs.linkedTaskKey]) {\n            addHoursEntry(tdIso, mins, appId || \"giveaways\", \"Posted: \" + label, cs.linkedTaskKey);\n          }\n        }\n      } else {\n        addHoursEntry(tdIso, 15, appId || \"giveaways\", \"Posted: \" + label, \"\");\n      }\n      if (cs && cs.linkedSigId) {\n        if (cs.linkedSigId.indexOf(\"inbox:\") === 0) {\n          state.handledInboxIds[cs.linkedSigId.slice(6)] = Date.now();\n        } else {\n          state.done[cs.linkedSigId] = Date.now();\n          state.handledInboxIds[\"SIM-AD-BACKROOM\"] = Date.now();\n        }\n      }\n      saveState(true);\n      if (IS_LIVE_HUB) {\n        pushBossStateToHub({\n          action: \"log_manual_post\",\n          ref: ref,\n          appId: appId,\n          label: label\n        }).then(function () {\n          render();\n        });\n      }\n    }\n\n    // ------------------------------------------------------------------ ADD / EDIT CUSTOM JOB SHEET\n    function openCustomJobSheet(editId) {\n      var existing = editId\n        ? (state.customTasks || []).filter(function (c) { return c.id === editId; })[0]\n        : null;\n      var tdIso = iso(todayDate());\n      var c = existing || {\n        id: \"\",\n        title: \"\",\n        proc: \"kidsdesk\",\n        minutes: 20,\n        schedule: \"once\",\n        date: ui.viewIso || tdIso,\n        dow: (parseIso(ui.viewIso || tdIso) || todayDate()).getDay(),\n        everyDays: 3,\n        line: \"\",\n        subsText: \"\"\n      };\n      if (existing && Array.isArray(existing.subs)) {\n        c = Object.assign({}, existing, { subsText: existing.subs.join(\"\\n\") });\n      }\n\n      sheetKindLbl.textContent = existing ? \"Edit Custom Job\" : \"Add Custom Job\";\n      sheetBody.style.setProperty(\"--c\", \"#4fd1c5\");\n\n      var procOpts = Object.keys(allProcs()).map(function (pk) {\n        return '<option value=\"' + esc(pk) + '\"' + (c.proc === pk ? ' selected' : '') + '>' + esc(procOf(pk).name) + '</option>';\n      }).join(\"\");\n\n      sheetBody.innerHTML =\n        '<span class=\"tag\">Your Schedule, Your Rules</span>' +\n        '<h2 id=\"sheet-title\">' + (existing ? 'Edit Job' : 'Add a Job to The Boss') + '</h2>' +\n        '<input type=\"hidden\" id=\"cjId\" value=\"' + esc(c.id || '') + '\" />' +\n        '<label class=\"field\">Job Title' +\n          '<input type=\"text\" id=\"cjTitle\" maxlength=\"120\" value=\"' + esc(c.title) + '\" placeholder=\"e.g., Film 20s Fireflies stillness reel / Drop books at P\u0101hoa library\" />' +\n        '</label>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Space / Category<select id=\"cjProc\">' + procOpts + '</select></label>' +\n          '<label class=\"field\">Estimated Minutes<input type=\"number\" id=\"cjMins\" min=\"5\" max=\"300\" step=\"5\" value=\"' + esc(c.minutes) + '\" /></label>' +\n        '</div>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Repeat / When' +\n            '<select id=\"cjSched\">' +\n              '<option value=\"once\"' + (c.schedule === \"once\" ? \" selected\" : \"\") + '>One specific day</option>' +\n              '<option value=\"daily\"' + (c.schedule === \"daily\" ? \" selected\" : \"\") + '>Every day</option>' +\n              '<option value=\"weekly\"' + (c.schedule === \"weekly\" ? \" selected\" : \"\") + '>Every week on this weekday</option>' +\n              '<option value=\"interval\"' + (c.schedule === \"interval\" ? \" selected\" : \"\") + '>Every N days</option>' +\n            '</select>' +\n          '</label>' +\n          '<label class=\"field\">Date / Start Date<input type=\"date\" id=\"cjDate\" value=\"' + esc(c.date || c.startDate || tdIso) + '\" /></label>' +\n        '</div>' +\n        '<div class=\"row-2\">' +\n          '<label class=\"field\">Weekday (if weekly)' +\n            '<select id=\"cjDow\">' +\n              [\"Sunday\", \"Monday\", \"Tuesday\", \"Wednesday\", \"Thursday\", \"Friday\", \"Saturday\"].map(function (nm, idx) {\n                return '<option value=\"' + idx + '\"' + (Number(c.dow) === idx ? \" selected\" : \"\") + '>' + nm + '</option>';\n              }).join(\"\") +\n            '</select>' +\n          '</label>' +\n          '<label class=\"field\">Every N Days (if interval)<input type=\"number\" id=\"cjEvery\" min=\"2\" max=\"90\" value=\"' + esc(c.everyDays || 3) + '\" /></label>' +\n        '</div>' +\n        '<label class=\"field\">Optional Direct Post Template (adds \ud83d\ude80 Post button right on the card!)' +\n          '<select id=\"cjPostArm\">' +\n            '<option value=\"\">\u2014 Not a social post \u2014</option>' +\n            ALL_POST_ARMS.map(function (a) {\n              return '<option value=\"' + esc(a.armId) + '\"' + (c.postArmId === a.armId ? ' selected' : '') + '>[' + esc(a.appName) + '] ' + esc(a.label) + '</option>';\n            }).join(\"\") +\n          '</select>' +\n        '</label>' +\n        '<label class=\"field\">Short Guidance Line (optional)' +\n          '<input type=\"text\" id=\"cjLine\" maxlength=\"200\" value=\"' + esc(c.line || '') + '\" placeholder=\"One crisp reminder line...\" />' +\n        '</label>' +\n        '<label class=\"field\">Sub-steps (optional, one per line \u2014 ticking all auto-completes the job)' +\n          '<textarea id=\"cjSubs\" rows=\"3\" placeholder=\"Step 1&#10;Step 2\">' + esc(c.subsText || '') + '</textarea>' +\n        '</label>' +\n        '<div style=\"display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;\">' +\n          '<button type=\"button\" class=\"btn\" id=\"btnSaveCustomJob\">' + (existing ? 'Save Changes' : '\uff0b Add Job to Schedule') + '</button>' +\n          (existing ? '<button type=\"button\" class=\"btn ghost\" id=\"btnDeleteCustomJob\" data-delcj=\"' + esc(existing.id) + '\">Delete Repeating Job</button>' : '') +\n        '</div>';\n\n      sheetEl.hidden = false;\n      sheetEl.scrollTop = 0;\n    }\n\n    // ------------------------------------------------------------------ Unified Event Delegation\n    document.getElementById(\"bottomTabs\").addEventListener(\"click\", function (ev) {\n      var btn = ev.target.closest(\"button[data-tab]\");\n      if (!btn) return;\n      ui.tab = btn.getAttribute(\"data-tab\") || \"today\";\n      if (ui.tab === \"today\") ui.viewIso = null;\n      ui.confirmKey = \"\";\n      render();\n      window.scrollTo(0, 0);\n    });\n\n    document.getElementById(\"btnTopPost\").addEventListener(\"click\", function () {\n      var dow = todayDate().getDay();\n      var defaultArm = \"kidsdesk:fb-story-giveaway\";\n      if (dow === 3) defaultArm = \"playrug:fb-bear-giveaway\";\n      else if (dow === 4) defaultArm = \"backroom:fb-teen-preview\";\n      else if (dow === 5) defaultArm = \"playrug:fb-xylophone-quiz\";\n      else if (dow === 6) defaultArm = \"kidsdesk:fb-live-reading\";\n      openPostComposerSheet(defaultArm, \"\", \"\");\n    });\n\n    document.getElementById(\"btnTopAddJob\").addEventListener(\"click\", function () {\n      openCustomJobSheet(\"\");\n    });\n\n    document.getElementById(\"btnTopTimer\").addEventListener(\"click\", function () {\n      startOrStopTimer(\"__general__\", \"General Boss Work Session\", \"kidsdesk\");\n    });\n\n    // Sheet interactions (Composer + Guides + Custom Job Form)\n    sheetEl.addEventListener(\"change\", function (ev) {\n      if (ev.target.id === \"compArmSelect\" && ui.composerState) {\n        var newArmId = ev.target.value;\n        var arm = ALL_POST_ARMS.filter(function (a) { return a.armId === newArmId; })[0];\n        if (arm) {\n          var appsMap = (ui.liveSignals && ui.liveSignals.apps) || null;\n          ui.composerState.armId = arm.armId;\n          ui.composerState.appId = arm.appId;\n          ui.composerState.ref = arm.ref;\n          ui.composerState.caption = buildArmCaption(arm, appsMap);\n          if (arm.appId !== \"kidsdesk\") ui.composerState.yt = false;\n          ui.composerState.statusMsg = \"\";\n          renderPostComposerSheet();\n        }\n      } else if (ev.target.id === \"compVaultSelect\" && ui.composerState) {\n        ui.composerState.vaultMediaUrl = ev.target.value || \"\";\n      } else if (ev.target.id === \"compSaveToVault\" && ui.composerState) {\n        ui.composerState.saveToVault = Boolean(ev.target.checked);\n      }\n    });\n\n    sheetEl.addEventListener(\"input\", function (ev) {\n      if (ev.target.id === \"compCaption\" && ui.composerState) {\n        ui.composerState.caption = ev.target.value;\n      }\n    });\n\n    sheetEl.addEventListener(\"click\", function (ev) {\n      var openPostBtn = ev.target.closest(\"[data-openpost]\");\n      if (openPostBtn) {\n        openPostComposerSheet(\n          openPostBtn.getAttribute(\"data-openpost\"),\n          openPostBtn.getAttribute(\"data-posttask\") || \"\",\n          openPostBtn.getAttribute(\"data-postsig\") || \"\"\n        );\n        return;\n      }\n\n      var snipBtn = ev.target.closest(\"[data-copysnip]\");\n      if (snipBtn) {\n        var sk = snipBtn.getAttribute(\"data-copysnip\");\n        if (QUICK_SNIPPETS[sk]) copyText(QUICK_SNIPPETS[sk], \"Copied!\");\n        return;\n      }\n\n      var platBtn = ev.target.closest(\"[data-toggleplat]\");\n      if (platBtn && ui.composerState) {\n        var pk = platBtn.getAttribute(\"data-toggleplat\");\n        ui.composerState[pk] = !ui.composerState[pk];\n        renderPostComposerSheet();\n        return;\n      }\n\n      if (ev.target.id === \"btnCompCopyText\" && ui.composerState) {\n        copyText(ui.composerState.caption, \"Copied full post & tracked link!\");\n        return;\n      }\n\n      if (ev.target.id === \"btnShareNativeFb\" && ui.composerState) {\n        var cap = ui.composerState.caption;\n        copyText(cap, \"Copied post text \u2014 opening Share / Facebook...\");\n        var fileInp = document.getElementById(\"compVideoFile\");\n        var pickedFile = fileInp && fileInp.files && fileInp.files[0];\n        if (navigator.share) {\n          var shareData = { text: cap };\n          if (pickedFile && navigator.canShare && navigator.canShare({ files: [pickedFile] })) {\n            shareData.files = [pickedFile];\n          }\n          navigator.share(shareData).catch(function () {});\n        } else {\n          window.open(\"https://www.facebook.com/\", \"_blank\", \"noopener\");\n        }\n        return;\n      }\n\n      if (ev.target.id === \"btnLogManualPostDone\" && ui.composerState) {\n        var cs = ui.composerState;\n        completeLinkedPostWork(cs.ref, cs.appId, cs.armId);\n        closeSheet();\n        render();\n        showToast(\"Logged post & updated ad freshness!\");\n        return;\n      }\n\n      if (ev.target.id === \"btnPublishApiNow\" && ui.composerState) {\n        var csNow = ui.composerState;\n        var plats = [];\n        if (csNow.fb) plats.push(\"facebook\");\n        if (csNow.ig) plats.push(\"instagram\");\n        if (csNow.yt) plats.push(\"youtube\");\n        if (csNow.tt) plats.push(\"tiktok\");\n        if (!plats.length) {\n          csNow.statusMsg = \"Select at least 1 platform (e.g. Facebook) above.\";\n          renderPostComposerSheet();\n          return;\n        }\n        if (!IS_LIVE_HUB) {\n          csNow.statusMsg = \"Preview Mode: once uploaded to Launch Hub (launch.cryptobotman.workers.dev/boss), this button publishes live via Upload-Post API! Use 'Copy & Share' or 'I Posted It' while testing here.\";\n          renderPostComposerSheet();\n          return;\n        }\n\n        var fileEl = document.getElementById(\"compVideoFile\");\n        var fileObj = fileEl && fileEl.files && fileEl.files[0];\n        var pubBtn = document.getElementById(\"btnPublishApiNow\");\n        if (pubBtn) { pubBtn.disabled = true; pubBtn.textContent = \"\u23f3 Posting Live...\"; }\n\n        var reqPromise;\n        if (fileObj) {\n          var fd = new FormData();\n          fd.append(\"appId\", csNow.appId);\n          fd.append(\"ref\", csNow.ref);\n          fd.append(\"armId\", csNow.armId);\n          fd.append(\"caption\", csNow.caption);\n          fd.append(\"platforms\", plats.join(\",\"));\n          fd.append(\"saveToVault\", csNow.saveToVault ? \"1\" : \"0\");\n          fd.append(\"video\", fileObj);\n          reqPromise = callHubApi(\"/api/admin/\" + \"boss/post\", \"POST\", fd, true);\n        } else {\n          reqPromise = callHubApi(\"/api/admin/\" + \"boss/post\", \"POST\", {\n            appId: csNow.appId,\n            ref: csNow.ref,\n            armId: csNow.armId,\n            caption: csNow.caption,\n            platforms: plats,\n            vaultMediaUrl: csNow.vaultMediaUrl || \"\"\n          }, false);\n        }\n\n        reqPromise.then(function (res) {\n          if (res && res.ok) {\n            if (res.liveSignals) ui.liveSignals = res.liveSignals;\n            completeLinkedPostWork(csNow.ref, csNow.appId, csNow.armId);\n            closeSheet();\n            render();\n            showToast(\"\ud83d\ude80 Posted live (\" + (res.detail || \"published\") + \")!\");\n          } else {\n            csNow.statusMsg = (res && (res.errorHint || res.error))\n              ? (\"Could not auto-publish yet: \" + (res.errorHint || res.error) + \". Add your Upload-Post key/profile in Settings -> Direct Posting, or tap 'Copy & Share to Facebook' right below!\")\n              : \"Network error reaching Launch Hub \u2014 use 'Copy & Share' below.\";\n            renderPostComposerSheet();\n          }\n        });\n        return;\n      }\n\n      if (ev.target.id === \"btnSaveCustomJob\") {\n        var title = String((document.getElementById(\"cjTitle\") || {}).value || \"\").trim();\n        if (!title) {\n          showToast(\"Enter a job title first\");\n          return;\n        }\n        var editId = String((document.getElementById(\"cjId\") || {}).value || \"\").trim();\n        var subsRaw = String((document.getElementById(\"cjSubs\") || {}).value || \"\");\n        var subsArr = subsRaw.split(/\\r?\\n/).map(function (s) { return s.trim(); }).filter(Boolean);\n        var dateVal = String((document.getElementById(\"cjDate\") || {}).value || iso(todayDate()));\n        var jobObj = {\n          id: editId || (\"cj_\" + Date.now().toString(36)),\n          title: title,\n          proc: document.getElementById(\"cjProc\").value || \"custom\",\n          minutes: Math.max(5, Number(document.getElementById(\"cjMins\").value) || 15),\n          schedule: document.getElementById(\"cjSched\").value || \"once\",\n          date: dateVal,\n          startDate: dateVal,\n          dow: Number(document.getElementById(\"cjDow\").value) || 0,\n          everyDays: Math.max(2, Number(document.getElementById(\"cjEvery\").value) || 3),\n          postArmId: document.getElementById(\"cjPostArm\").value || \"\",\n          line: String((document.getElementById(\"cjLine\") || {}).value || \"\").trim(),\n          subs: subsArr,\n          carry: true\n        };\n        if (editId) {\n          state.customTasks = state.customTasks.map(function (c) { return c.id === editId ? jobObj : c; });\n        } else {\n          state.customTasks.push(jobObj);\n        }\n        saveState();\n        closeSheet();\n        render();\n        showToast(editId ? \"Updated job!\" : \"Added job to The Boss!\");\n        return;\n      }\n\n      var delCj = ev.target.closest(\"#btnDeleteCustomJob\");\n      if (delCj) {\n        var cid = delCj.getAttribute(\"data-delcj\");\n        state.customTasks = state.customTasks.filter(function (c) { return c.id !== cid; });\n        saveState();\n        closeSheet();\n        render();\n        showToast(\"Deleted custom job\");\n        return;\n      }\n    });\n\n    // Main View Clicks\n    mainEl.addEventListener(\"click\", function (ev) {\n      // Pulse cards\n      if (ev.target.closest(\"#pulseOrdersBtn\")) {\n        if (IS_LIVE_HUB) pullBossFromHub(true);\n        else {\n          state.settings.simSignalsOn = !state.settings.simSignalsOn;\n          saveState();\n          render();\n          showToast(state.settings.simSignalsOn ? \"Showing live order & ad demo signals\" : \"Cleared demo signals\");\n        }\n        return;\n      }\n      if (ev.target.closest(\"#pulseAdsBtn\")) {\n        var sigs = getActiveSignals().urgentJobs;\n        var adJob = sigs.filter(function (s) { return s.kind === \"ad_drought\"; })[0];\n        openPostComposerSheet(adJob ? adJob.armId : \"kidsdesk:fb-story-giveaway\", \"\", adJob ? adJob.sigId : \"\");\n        return;\n      }\n      if (ev.target.closest(\"#pulseHoursBtn\")) {\n        ui.tab = \"hours\";\n        render();\n        return;\n      }\n\n      // Day Navigation\n      var goBtn = ev.target.closest(\"[data-goday]\");\n      if (goBtn) {\n        var targetIso = goBtn.getAttribute(\"data-goday\");\n        ui.viewIso = (targetIso === iso(todayDate())) ? null : targetIso;\n        render();\n        return;\n      }\n\n      // Auto-balance surge day\n      if (ev.target.closest(\"#btnAutoBalance\")) {\n        var td = todayDate();\n        var tmrIso = iso(addDays(td, 1));\n        var list = effectiveTasksForDate(td);\n        var cap = Number(state.settings.dailyCapMins) || 120;\n        var urgentM = getActiveSignals().urgentJobs.reduce(function (m, s) { return m + s.minutes; }, 0);\n        var running = urgentM + list.reduce(function (m, t) { return m + t.minutes; }, 0);\n        var movedCount = 0;\n        for (var i = list.length - 1; i >= 0 && running > cap; i--) {\n          var cand = list[i];\n          if (!isTaskDone(cand.instanceKey) && cand.carry !== false && !cand.postArmId) {\n            state.moved[cand.instanceKey] = tmrIso;\n            running -= cand.minutes;\n            movedCount++;\n          }\n        }\n        saveState();\n        render();\n        showToast(movedCount ? (\"Moved \" + movedCount + \" non-urgent job(s) to tomorrow\") : \"Nothing to move\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnRefreshSignals\")) { pullBossFromHub(true); return; }\n      if (ev.target.closest(\"#btnToggleSimOn\")) { state.settings.simSignalsOn = true; saveState(); render(); return; }\n      if (ev.target.closest(\"#btnToggleSimOff\")) { state.settings.simSignalsOn = false; saveState(); render(); return; }\n\n      // Check / uncheck task\n      var checkBtn = ev.target.closest(\"[data-checktask]\");\n      if (checkBtn) {\n        var tk = checkBtn.getAttribute(\"data-checktask\");\n        var allShown = [];\n        try { allShown = JSON.parse(mainEl.dataset.taskListJson || \"[]\"); } catch (_e) {}\n        var found = allShown.filter(function (x) { return x.instanceKey === tk; })[0] || lookupTaskByInstanceKey(tk);\n        if (found) toggleTaskDone(found, ui.viewIso || iso(todayDate()));\n        return;\n      }\n\n      // Sub-step check (auto-completes parent task when all sub-steps are checked!)\n      var subLi = ev.target.closest(\"[data-subtoggle]\");\n      if (subLi) {\n        var subK = subLi.getAttribute(\"data-subtoggle\");\n        var parentK = subLi.getAttribute(\"data-parent\");\n        var subCnt = Number(subLi.getAttribute(\"data-subcount\")) || 0;\n        if (state.done[subK]) delete state.done[subK];\n        else state.done[subK] = Date.now();\n\n        if (parentK && subCnt > 0) {\n          var allSubsChecked = true;\n          for (var si = 0; si < subCnt; si++) {\n            if (!state.done[parentK + \":sub:\" + si]) { allSubsChecked = false; break; }\n          }\n          if (allSubsChecked && !state.done[parentK]) {\n            var pTask = lookupTaskByInstanceKey(parentK);\n            state.done[parentK] = Date.now();\n            if (pTask && !state.taskActualMins[parentK]) {\n              addHoursEntry(iso(todayDate()), pTask.minutes, pTask.proc, pTask.title, parentK);\n            }\n          }\n        }\n        saveState();\n        render();\n        return;\n      }\n\n      // Handle live signal\n      var sigBtn = ev.target.closest(\"[data-handlesig]\");\n      if (sigBtn) {\n        var sid = sigBtn.getAttribute(\"data-handlesig\");\n        var sigObj = getActiveSignals().urgentJobs.filter(function (x) { return x.sigId === sid; })[0];\n        if (sigObj) {\n          if (sigObj.inboxId) state.handledInboxIds[sigObj.inboxId] = Date.now();\n          if (sigObj.memberKey) state.seenOrderSnapshots[sigObj.memberKey] = sigObj.snapshotVal || 1;\n          if (sigObj.crashAppId) state.seenCrashCounts[sigObj.crashAppId] = sigObj.crashCount || 1;\n          state.done[sid] = Date.now();\n          addHoursEntry(iso(todayDate()), sigObj.minutes, sigObj.proc, \"Handled: \" + sigObj.title, sid);\n          saveState();\n          render();\n          showToast(\"Marked handled & logged +\" + sigObj.minutes + \"m!\");\n        }\n        return;\n      }\n\n      // Open Direct Post Composer from card\n      var postCardBtn = ev.target.closest(\"[data-openpost]\");\n      if (postCardBtn) {\n        openPostComposerSheet(\n          postCardBtn.getAttribute(\"data-openpost\"),\n          postCardBtn.getAttribute(\"data-posttask\") || \"\",\n          postCardBtn.getAttribute(\"data-postsig\") || \"\"\n        );\n        return;\n      }\n\n      // Open Guide\n      var gBtn = ev.target.closest(\"[data-guide]\");\n      if (gBtn) {\n        openGuideSheet(\n          gBtn.getAttribute(\"data-guide\"),\n          gBtn.getAttribute(\"data-guidetask\") || \"\",\n          gBtn.getAttribute(\"data-guidearm\") || \"\"\n        );\n        return;\n      }\n\n      // Task stopwatch\n      var timerBtn = ev.target.closest(\"[data-tasktimer]\");\n      if (timerBtn) {\n        startOrStopTimer(\n          timerBtn.getAttribute(\"data-tasktimer\"),\n          timerBtn.getAttribute(\"data-timerlabel\"),\n          timerBtn.getAttribute(\"data-timerproc\")\n        );\n        return;\n      }\n\n      // +/- actual minutes on card\n      var minsBtn = ev.target.closest(\"[data-addmins]\");\n      if (minsBtn) {\n        adjustTaskMinutes(\n          minsBtn.getAttribute(\"data-minstask\"),\n          minsBtn.getAttribute(\"data-minstitle\"),\n          minsBtn.getAttribute(\"data-minsproc\"),\n          Number(minsBtn.getAttribute(\"data-addmins\")) || 15\n        );\n        return;\n      }\n\n      // Toggle inline note editor\n      var noteToggle = ev.target.closest(\"[data-togglenote]\");\n      if (noteToggle) {\n        var nk = noteToggle.getAttribute(\"data-togglenote\");\n        ui.openNotes[nk] = !ui.openNotes[nk];\n        render();\n        return;\n      }\n\n      var saveNoteBtn = ev.target.closest(\"[data-savenote]\");\n      if (saveNoteBtn) {\n        var snk = saveNoteBtn.getAttribute(\"data-savenote\");\n        var ta = mainEl.querySelector('textarea[data-noteinput=\"' + snk.replace(/\"/g, '\\\\\"') + '\"]');\n        if (ta) {\n          var val = String(ta.value || \"\").trim();\n          if (val) state.notes[snk] = val;\n          else delete state.notes[snk];\n        }\n        ui.openNotes[snk] = false;\n        saveState();\n        render();\n        showToast(\"Saved note\");\n        return;\n      }\n\n      // Move to tomorrow / Skip / Edit Custom\n      var moveBtn = ev.target.closest(\"[data-movetask]\");\n      if (moveBtn) {\n        state.moved[moveBtn.getAttribute(\"data-movetask\")] = moveBtn.getAttribute(\"data-moveto\");\n        saveState();\n        render();\n        showToast(\"Moved to tomorrow \u21aa\");\n        return;\n      }\n\n      var skipBtn = ev.target.closest(\"[data-skiptask]\");\n      if (skipBtn) {\n        state.skipped[skipBtn.getAttribute(\"data-skiptask\")] = Date.now();\n        saveState();\n        render();\n        showToast(\"Skipped for today\");\n        return;\n      }\n\n      var editCustomBtn = ev.target.closest(\"[data-editcustom]\");\n      if (editCustomBtn) {\n        openCustomJobSheet(editCustomBtn.getAttribute(\"data-editcustom\"));\n        return;\n      }\n\n      // Calendar controls\n      var calM = ev.target.closest(\"[data-calmonth]\");\n      if (calM) {\n        var dM = Number(calM.getAttribute(\"data-calmonth\")) || 0;\n        ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + dM, 1);\n        renderCalendar();\n        return;\n      }\n\n      var jumpD = ev.target.closest(\"[data-jumpdate]\");\n      if (jumpD) {\n        var jIso = jumpD.getAttribute(\"data-jumpdate\");\n        ui.viewIso = (jIso === iso(todayDate())) ? null : jIso;\n        ui.tab = \"today\";\n        render();\n        window.scrollTo(0, 0);\n        return;\n      }\n\n      // Hours controls\n      var qLog = ev.target.closest(\"[data-quicklog]\");\n      if (qLog) {\n        var qMins = Number(qLog.getAttribute(\"data-quicklog\")) || 15;\n        var qProc = (document.getElementById(\"quickHoursProc\") || {}).value || \"kidsdesk\";\n        var qLbl = String((document.getElementById(\"quickHoursLabel\") || {}).value || \"\").trim() || (procOf(qProc).name + \" work session\");\n        addHoursEntry(iso(todayDate()), qMins, qProc, qLbl, \"\");\n        saveState();\n        renderHours();\n        showToast(\"Logged +\" + fmtHoursMins(qMins) + \"!\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnHoursStartStop\")) {\n        var hProc = (document.getElementById(\"quickHoursProc\") || {}).value || \"kidsdesk\";\n        var hLbl = String((document.getElementById(\"quickHoursLabel\") || {}).value || \"\").trim() || (procOf(hProc).name + \" session\");\n        startOrStopTimer(\"__general__\", hLbl, hProc);\n        return;\n      }\n\n      var delHr = ev.target.closest(\"[data-delhour]\");\n      if (delHr) {\n        var hid = delHr.getAttribute(\"data-delhour\");\n        state.hoursLog = state.hoursLog.filter(function (h) { return h.id !== hid; });\n        saveState();\n        renderHours();\n        showToast(\"Removed session entry\");\n        return;\n      }\n\n      // Guides & Entries sub-tabs\n      var gSub = ev.target.closest(\"[data-gsub]\");\n      if (gSub) {\n        ui.guidesSubTab = gSub.getAttribute(\"data-gsub\");\n        renderGuidesAndEntries();\n        return;\n      }\n\n      var snipMain = ev.target.closest(\"[data-copysnip]\");\n      if (snipMain) {\n        var kSnip = snipMain.getAttribute(\"data-copysnip\");\n        if (QUICK_SNIPPETS[kSnip]) copyText(QUICK_SNIPPETS[kSnip], \"Copied!\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnSaveEntry\")) {\n        var kind = document.getElementById(\"entryKind\").value || \"story\";\n        var kid = String(document.getElementById(\"entryKid\").value || \"\").trim();\n        var parent = String(document.getElementById(\"entryParent\").value || \"\").trim();\n        var spark = String(document.getElementById(\"entrySpark\").value || \"\").trim();\n        if (!kid && !spark) {\n          showToast(\"Enter the child's story idea or bear detail first\");\n          return;\n        }\n        state.entries.unshift({\n          id: \"en_\" + Date.now().toString(36),\n          kind: kind,\n          kid: kid || \"Young Author\",\n          parent: parent,\n          spark: spark || \"(Saved entry)\",\n          winner: false,\n          at: Date.now()\n        });\n        saveState();\n        renderGuidesAndEntries();\n        showToast(\"Saved to Entries!\");\n        return;\n      }\n\n      var eFilt = ev.target.closest(\"[data-efilter]\");\n      if (eFilt) {\n        ui.entryFilter = eFilt.getAttribute(\"data-efilter\");\n        renderGuidesAndEntries();\n        return;\n      }\n\n      var winBtn = ev.target.closest(\"[data-winentry]\");\n      if (winBtn) {\n        var wid = winBtn.getAttribute(\"data-winentry\");\n        state.entries.forEach(function (e) { if (e.id === wid) e.winner = !e.winner; });\n        saveState();\n        renderGuidesAndEntries();\n        return;\n      }\n\n      var delEnt = ev.target.closest(\"[data-delentry]\");\n      if (delEnt) {\n        var did = delEnt.getAttribute(\"data-delentry\");\n        state.entries = state.entries.filter(function (e) { return e.id !== did; });\n        saveState();\n        renderGuidesAndEntries();\n        showToast(\"Removed entry\");\n        return;\n      }\n\n      var songRow = ev.target.closest(\"[data-togglesong]\");\n      if (songRow) {\n        var sqId = songRow.getAttribute(\"data-togglesong\");\n        state.usedSongs[sqId] = !state.usedSongs[sqId];\n        saveState();\n        renderGuidesAndEntries();\n        return;\n      }\n\n      var readRow = ev.target.closest(\"[data-toggleread]\");\n      if (readRow) {\n        var rId = readRow.getAttribute(\"data-toggleread\");\n        state.readChecked[rId] = !state.readChecked[rId];\n        saveState();\n        renderGuidesAndEntries();\n        return;\n      }\n\n      var needRow = ev.target.closest(\"[data-toggleneed]\");\n      if (needRow) {\n        var nId = needRow.getAttribute(\"data-toggleneed\");\n        if (state.needs[nId]) delete state.needs[nId];\n        else state.needs[nId] = true;\n        saveState();\n        renderGuidesAndEntries();\n        return;\n      }\n\n      // Settings actions\n      if (ev.target.closest(\"#btnToggleAppsTrack\")) {\n        state.settings.appsTrackOn = !state.settings.appsTrackOn;\n        saveState();\n        renderSettings();\n        updateHeaderBadges();\n        showToast(\"Apps schedule \" + (state.settings.appsTrackOn ? \"ON\" : \"OFF\"));\n        return;\n      }\n\n      if (ev.target.closest(\"#btnToggleSoilTrack\")) {\n        state.settings.soilTrackOn = !state.settings.soilTrackOn;\n        saveState();\n        renderSettings();\n        updateHeaderBadges();\n        showToast(\"Dr. Dirt Soil schedule \" + (state.settings.soilTrackOn ? \"ON\" : \"OFF\"));\n        return;\n      }\n\n      if (ev.target.closest(\"#btnSaveScheduleSettings\")) {\n        var as = document.getElementById(\"setAppsStart\").value;\n        var ss = document.getElementById(\"setSoilStart\").value;\n        if (parseIso(as)) state.settings.appsStart = as;\n        if (parseIso(ss)) state.settings.soilStart = ss;\n        state.settings.dailyCapMins = Number(document.getElementById(\"setDailyCap\").value) || 120;\n        state.settings.adDroughtHours = Number(document.getElementById(\"setAdDrought\").value) || 48;\n        state.settings.nurukStyle = document.getElementById(\"setNurukStyle\").value || \"potato\";\n        saveState();\n        renderSettings();\n        showToast(\"Saved schedule & workload rules!\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnSavePostingSettings\")) {\n        var rawKey = String(document.getElementById(\"setUpApiKey\").value || \"\").trim();\n        var profDef = String(document.getElementById(\"setUpProfDefault\").value || \"\").trim();\n        var profKd = String(document.getElementById(\"setUpProfKd\").value || \"\").trim();\n        var profPr = String(document.getElementById(\"setUpProfPr\").value || \"\").trim();\n        var wh = String(document.getElementById(\"setUpWebhook\").value || \"\").trim();\n\n        state.postingDraftCache.profileUser = profDef;\n        state.postingDraftCache.webhookUrl = wh;\n        state.postingDraftCache.profileUsers = {\n          kidsdesk: profKd,\n          playrug: profPr,\n          backroom: profPr\n        };\n        if (rawKey) state.postingDraftCache.apiKeySaved = true;\n        saveState(true);\n\n        if (IS_LIVE_HUB) {\n          pushBossStateToHub({\n            action: \"save_posting_config\",\n            apiKey: rawKey || \"saved\",\n            profileUser: profDef,\n            profileUsers: state.postingDraftCache.profileUsers,\n            webhookUrl: wh\n          }).then(function (r) {\n            renderSettings();\n            showToast(r && r.ok ? \"Saved Direct Posting setup to Launch Hub!\" : \"Saved locally \u2014 check Creator PIN\");\n          });\n        } else {\n          renderSettings();\n          showToast(\"Saved Direct Posting preferences!\");\n        }\n        return;\n      }\n\n      if (ev.target.closest(\"#btnSaveAndSyncPin\")) {\n        var pinVal = String(document.getElementById(\"setHubPin\").value || \"\").trim() || \"1234\";\n        state.hubPin = pinVal;\n        try { localStorage.setItem(\"josh_hub_creator_pin_v1\", pinVal); localStorage.setItem(\"josh_launch_hub_pin_v55\", pinVal); } catch (_e) {}\n        saveState(true);\n        pullBossFromHub(true);\n        return;\n      }\n\n      if (ev.target.closest(\"#btnToggleSimSignals\")) {\n        state.settings.simSignalsOn = !state.settings.simSignalsOn;\n        saveState();\n        ui.tab = \"today\";\n        render();\n        showToast(state.settings.simSignalsOn ? \"Demo Order & Ad signals active on Today!\" : \"Demo signals turned off\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnCopyBossUrl\")) {\n        copyText(\"https://launch.cryptobotman.workers.dev/boss\", \"Copied /boss Home Screen URL!\");\n        return;\n      }\n\n      if (ev.target.closest(\"#btnExportJson\")) {\n        try {\n          var blob = new Blob([JSON.stringify(state, null, 2)], { type: \"application/json\" });\n          var a = document.createElement(\"a\");\n          a.href = URL.createObjectURL(blob);\n          a.download = \"the-boss-backup-\" + iso(todayDate()) + \".json\";\n          document.body.appendChild(a);\n          a.click();\n          setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 400);\n          showToast(\"Exported JSON backup!\");\n        } catch (_e) {\n          copyText(JSON.stringify(state), \"Copied backup JSON to clipboard!\");\n        }\n        return;\n      }\n\n      if (ev.target.closest(\"#btnResetTicks\")) {\n        if (ui.confirmKey !== \"resetTicks\") {\n          ui.confirmKey = \"resetTicks\";\n          renderSettings();\n          return;\n        }\n        ui.confirmKey = \"\";\n        state.done = {};\n        state.skipped = {};\n        state.moved = {};\n        state.taskActualMins = {};\n        saveState();\n        renderSettings();\n        showToast(\"Cleared all checkmarks\");\n        return;\n      }\n    });\n\n    mainEl.addEventListener(\"change\", function (ev) {\n      if (ev.target.id === \"inpImportJson\") {\n        var f = ev.target.files && ev.target.files[0];\n        if (!f) return;\n        var reader = new FileReader();\n        reader.onload = function () {\n          try {\n            var parsed = JSON.parse(String(reader.result || \"{}\"));\n            state = mergeState(defaultState(), parsed);\n            saveState();\n            render();\n            showToast(\"Restored backup!\");\n          } catch (_e) {\n            showToast(\"Invalid backup JSON file\");\n          }\n        };\n        reader.readAsText(f);\n      }\n    });\n\n    // Auto-rollover at midnight if kept open\n    var bootIso = iso(todayDate());\n    document.addEventListener(\"visibilitychange\", function () {\n      if (!document.hidden) {\n        if (iso(todayDate()) !== bootIso) {\n          bootIso = iso(todayDate());\n          ui.viewIso = null;\n          render();\n        }\n        try { var sp = localStorage.getItem(\"josh_launch_hub_pin_v55\") || localStorage.getItem(\"josh_hub_creator_pin_v1\"); if (sp && String(sp).trim()) state.hubPin = String(sp).trim(); } catch (_e) {}\n        if (IS_LIVE_HUB) pullBossFromHub(false);\n      }\n    });\n\n    render();\n    if (IS_LIVE_HUB) {\n      pullBossFromHub(false);\n    }\n  })();\n  </script>\n</body>\n</html>\n", {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow, noarchive",
          "Cache-Control": "no-cache"
        }
      });
    }

    if ((url.pathname === "/boss-manifest.json" || url.pathname === "/giveaways-manifest.json") && request.method === "GET") {
      return new Response("{\n  \"name\": \"The Boss \\u2014 kidsDesk, playRug & backRoom\",\n  \"short_name\": \"The Boss\",\n  \"start_url\": \"/boss\",\n  \"scope\": \"/\",\n  \"display\": \"standalone\",\n  \"background_color\": \"#14110c\",\n  \"theme_color\": \"#14110c\",\n  \"icons\": [\n    {\n      \"src\": \"/giveaways-icon-192.png\",\n      \"sizes\": \"192x192\",\n      \"type\": \"image/png\"\n    },\n    {\n      \"src\": \"/giveaways-icon-512.png\",\n      \"sizes\": \"512x512\",\n      \"type\": \"image/png\"\n    }\n  ]\n}", {
        status: 200,
        headers: {
          "Content-Type": "application/manifest+json; charset=utf-8",
          "Cache-Control": "no-cache"
        }
      });
    }

    if (url.pathname === "/api/admin/boss" && request.method === "GET") {
      const st = await loadHubState(env);
      if (!verifyHubAdminPin(request, env, st)) {
        return jsonResp({ ok: false, unauthorized: true, error: "Invalid Creator PIN" }, 401);
      }
      const ipHash = await hashCallerIp(request, env);
      await muteIpForever(env, st, ipHash);
      await saveHubState(env, st);
      const droughtH = Number(url.searchParams.get("drought")) || ((st.bossState && st.bossState.settings && st.bossState.settings.adDroughtHours) || 48);
      return jsonResp({
        ok: true,
        bossState: st.bossState || null,
        liveSignals: computeBossLiveSignals(st, droughtH)
      });
    }

    if (url.pathname === "/api/admin/boss" && request.method === "POST") {
      const st = await loadHubState(env);
      if (!verifyHubAdminPin(request, env, st)) {
        return jsonResp({ ok: false, unauthorized: true, error: "Invalid Creator PIN" }, 401);
      }
      const body = await request.json().catch(() => ({}));
      if (body.bossState && typeof body.bossState === "object") {
        st.bossState = body.bossState;
      }
      if (body.action === "log_manual_post" && body.ref) {
        const ref = String(body.ref).trim().slice(0, 64);
        st.refStats = st.refStats || {};
        st.refStats[ref] = st.refStats[ref] || { runs: 0, visits: 0, touches: 0, lastPostedAt: 0 };
        st.refStats[ref].runs = (Number(st.refStats[ref].runs) || 0) + 1;
        st.refStats[ref].lastPostedAt = Date.now();
        st.autopilot = st.autopilot || {};
        st.autopilot.lastAutoPostAt = Date.now();
        st.autopilotLog = (st.autopilotLog || []).slice(-29);
        st.autopilotLog.push({
          at: Date.now(),
          armId: String(body.appId || "kidsdesk") + ":" + ref,
          label: String(body.label || ref),
          detail: "manual-boss-post"
        });
      }
      if (body.action === "save_posting_config") {
        st.autopilot = st.autopilot || {};
        const prevKey = st.autopilot.apiKey || "";
        if (typeof body.apiKey === "string" && body.apiKey.trim() && body.apiKey !== "saved") {
          st.autopilot.apiKey = body.apiKey.trim();
        } else {
          st.autopilot.apiKey = prevKey;
        }
        if (typeof body.profileUser === "string") st.autopilot.profileUser = body.profileUser.trim();
        if (body.profileUsers && typeof body.profileUsers === "object") {
          st.autopilot.profileUsers = Object.assign({ kidsdesk: "", playrug: "", backroom: "", studio: "" }, st.autopilot.profileUsers || {}, body.profileUsers);
        }
        if (typeof body.webhookUrl === "string") st.autopilot.webhookUrl = body.webhookUrl.trim();
      }
      await saveHubState(env, st);
      const droughtH = (st.bossState && st.bossState.settings && st.bossState.settings.adDroughtHours) || 48;
      return jsonResp({
        ok: true,
        liveSignals: computeBossLiveSignals(st, droughtH)
      });
    }

    if (url.pathname === "/api/admin/boss/post" && request.method === "POST") {
      const st = await loadHubState(env);
      if (!verifyHubAdminPin(request, env, st)) {
        return jsonResp({ ok: false, unauthorized: true, error: "Invalid Creator PIN" }, 401);
      }
      const ap = st.autopilot || {};
      const cType = String(request.headers.get("Content-Type") || "");
      let appId = "kidsdesk";
      let ref = "fb-story-giveaway";
      let armId = "kidsdesk:fb-story-giveaway";
      let caption = "";
      let platforms = ["facebook"];
      let vaultMediaUrl = "";
      let uploadedFile = null;
      let saveToVault = false;

      if (cType.includes("multipart/form-data")) {
        const fd = await request.formData();
        appId = String(fd.get("appId") || "kidsdesk").toLowerCase().trim();
        ref = String(fd.get("ref") || "boss-post").trim().slice(0, 64);
        armId = String(fd.get("armId") || (appId + ":" + ref)).trim();
        caption = String(fd.get("caption") || "").trim();
        platforms = String(fd.get("platforms") || "facebook").split(",").map(s => s.trim()).filter(Boolean);
        saveToVault = fd.get("saveToVault") === "1";
        const vf = fd.get("video");
        if (vf && typeof vf.arrayBuffer === "function") uploadedFile = vf;
      } else {
        const body = await request.json().catch(() => ({}));
        appId = String(body.appId || "kidsdesk").toLowerCase().trim();
        ref = String(body.ref || "boss-post").trim().slice(0, 64);
        armId = String(body.armId || (appId + ":" + ref)).trim();
        caption = String(body.caption || "").trim();
        platforms = Array.isArray(body.platforms) ? body.platforms : ["facebook"];
        vaultMediaUrl = String(body.vaultMediaUrl || "").trim();
      }

      if (appId !== "kidsdesk" && !(ap && ap.ytAllApps === true)) {
        platforms = platforms.filter(p => p !== "youtube" && p !== "yt");
      }
      if (!caption) {
        return jsonResp({ ok: false, errorHint: "Post text cannot be empty" }, 400);
      }

      // Optional: save uploaded iPhone video into Launch Hub Media Vault too!
      let publicVideoUrl = "";
      if (uploadedFile && saveToVault) {
        const buf = await uploadedFile.arrayBuffer();
        if (buf.byteLength <= 24 * 1024 * 1024) {
          const clipId = "clip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
          const mime = uploadedFile.type || "video/mp4";
          const ext = mime.toLowerCase().includes("webm") ? "webm" : (mime.toLowerCase().includes("quicktime") ? "mov" : "mp4");
          if (env && env.HUB_KV) {
            await env.HUB_KV.put("media_blob_" + clipId, buf, { metadata: { mime } });
          }
          try {
            await caches.default.put(
              "https://launch-hub.internal/media/" + clipId,
              new Response(buf, { headers: { "Content-Type": mime, "Cache-Control": "public, max-age=31536000" } })
            );
          } catch (_e) {}
          const relUrl = "/api/media/" + clipId + "." + ext;
          st.mediaVault = st.mediaVault || [];
          st.mediaVault.push({
            id: clipId,
            videoId: clipId,
            appId: ["kidsdesk", "playrug", "backroom", "studio"].includes(appId) ? appId : "kidsdesk",
            slot: "short",
            postRef: ref,
            name: String(uploadedFile.name || (clipId + "." + ext)).slice(0, 70),
            url: relUrl,
            addedAt: Date.now()
          });
          publicVideoUrl = url.origin.replace(/\/+$/, "") + relUrl;
          uploadedFile = new Blob([buf], { type: mime });
        }
      } else if (vaultMediaUrl) {
        publicVideoUrl = vaultMediaUrl.startsWith("http")
          ? vaultMediaUrl
          : (url.origin.replace(/\/+$/, "") + vaultMediaUrl);
      }

      const targetProfileUser = cleanUploadPostProfile(((ap.profileUsers && ap.profileUsers[appId]) || ap.profileUser || ""));
      let publishedOk = false;
      let detail = "";
      let errorHint = "";

      if (!ap.apiKey && !ap.webhookUrl) {
        errorHint = "Paste your Upload-Post API key & profile username in Settings -> Direct Posting";
      } else if (ap.apiKey && !targetProfileUser && !ap.webhookUrl) {
        errorHint = "Add your Upload-Post profile username in Settings -> Direct Posting";
      }

      if (ap.apiKey && targetProfileUser && platforms.length) {
        if (uploadedFile || publicVideoUrl) {
          let finalBlob = uploadedFile;
          let finalName = "boss-clip.mp4";
          let missingVaultBlob = false;
          if (!finalBlob && vaultMediaUrl) {
            const resolvedVault = await resolveVaultVideoBlobAndBackfillKv(env, vaultMediaUrl);
            if (resolvedVault.blob) {
              finalBlob = resolvedVault.blob;
              finalName = resolvedVault.fileName;
            } else if (resolvedVault.missingLocalClip) {
              missingVaultBlob = true;
            }
          }
          if (missingVaultBlob) {
            errorHint = "Re-attach this MP4 clip once so it saves permanently inside HUB_KV";
          } else {
            const outFd = new FormData();
            appendUploadPostTextFields(outFd, targetProfileUser, caption, appId, platforms);
            if (finalBlob) outFd.append("video", finalBlob, finalName);
            else outFd.append("video", publicVideoUrl);
            const resp = await fetch("https://api.upload-post.com/api/upload", {
              method: "POST",
              headers: { "Authorization": "Apikey " + ap.apiKey },
              body: outFd
            });
            let respJson = null;
            if (resp.ok) respJson = await resp.clone().json().catch(() => null);
            publishedOk = resp.ok && !(respJson && respJson.success === false);
            detail = "upload-post-video:" + resp.status + ":@" + targetProfileUser;
            if (!publishedOk) errorHint = await formatUploadPostError(resp, targetProfileUser, platforms);
          }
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
                user: targetProfileUser,
                title: caption,
                platform: textPlats
              })
            });
            publishedOk = resp.ok;
            detail = "upload-post-text:" + resp.status + ":@" + targetProfileUser;
            if (!resp.ok) errorHint = "Upload-Post text error HTTP " + resp.status;
          } else {
            errorHint = "Attach or pick a video clip for Instagram Reels, YouTube Shorts, or TikTok (only Facebook supports text-only posts)";
          }
        }
      }

      if (ap.webhookUrl && /^https:\/\//i.test(ap.webhookUrl)) {
        try {
          const wResp = await fetch(ap.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ appId, ref, armId, caption, videoUrl: publicVideoUrl, platforms })
          });
          if (wResp.ok) publishedOk = true;
          detail = (detail ? detail + "|" : "") + "webhook:" + wResp.status;
        } catch (_e) {}
      }

      if (publishedOk) {
        st.refStats = st.refStats || {};
        st.refStats[ref] = st.refStats[ref] || { runs: 0, visits: 0, touches: 0, lastPostedAt: 0 };
        st.refStats[ref].runs = (Number(st.refStats[ref].runs) || 0) + 1;
        st.refStats[ref].lastPostedAt = Date.now();
        st.autopilot.lastAutoPostAt = Date.now();
        st.autopilot.totalAutoPosts = (Number(st.autopilot.totalAutoPosts) || 0) + 1;
        st.autopilotLog = (st.autopilotLog || []).slice(-29);
        st.autopilotLog.push({
          at: Date.now(),
          armId,
          label: "The Boss Direct Post — " + ref,
          detail
        });
        await saveHubState(env, st);
      }

      const droughtH = (st.bossState && st.bossState.settings && st.bossState.settings.adDroughtHours) || 48;
      return jsonResp({
        ok: publishedOk,
        detail: detail || "not_published",
        errorHint,
        liveSignals: computeBossLiveSignals(st, droughtH)
      }, publishedOk ? 200 : 400);
    }

    if (url.pathname === "/private-price-sheet.pdf" && request.method === "GET") {
      if (env && env.ASSETS) {
        const assetRes = await env.ASSETS.fetch(request);
        const h = new Headers(assetRes.headers);
        h.set("Content-Type", "application/pdf");
        h.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        h.set("Cache-Control", "private, no-cache");
        return new Response(assetRes.body, { status: assetRes.status, headers: h });
      }
    }

    if (url.pathname === "/api/admin/auth" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const testReq = new Request(request.url, {
        headers: { "X-Hub-Pin": String(body.pin || request.headers.get("X-Hub-Pin") || "").trim() }
      });
      const ok = verifyHubAdminPin(testReq, env, st);
      return jsonResp({ ok, hasCustomPin: Boolean(st.hubPin) }, ok ? 200 : 401);
    }

    if (url.pathname.startsWith("/api/admin/")) {
      const stCheck = await loadHubState(env);
      if (!verifyHubAdminPin(request, env, stCheck)) {
        return jsonResp({ ok: false, authRequired: true, error: "Creator PIN required" }, 401);
      }
    }

    if (url.pathname === "/api/admin/set-pin" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const nextPin = String(body.newPin || "").trim().slice(0, 32);
      if (nextPin.length < 4) {
        return jsonResp({ ok: false, error: "PIN must be at least 4 digits or characters" }, 400);
      }
      const st = await loadHubState(env);
      st.hubPin = nextPin;
      await saveHubState(env, st);
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/sync-members" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const kdOrigin = ((st.apps && st.apps.kidsdesk && st.apps.kidsdesk.url) || "https://kidsdesk.alongwithyou.app").replace(/\/+$/, "");
      const candidatePins = Array.from(new Set([
        String(body.pin || "").trim(),
        String(st.hubPin || "").trim(),
        String((env && env.CREATOR_PIN) || "").trim(),
        "1234",
        "drdirt"
      ].filter(Boolean)));

      let inboxHarvested = 0;
      (st.inboxAll || []).forEach(it => {
        if (it && it.parentEmail && String(it.parentEmail).includes("@")) {
          const existed = Boolean(st.members && st.members[String(it.parentEmail).trim().toLowerCase()]);
          upsertMemberRecord(st, it.app || "kidsdesk", { email: it.parentEmail, name: it.nickname || "Parent" }, it.createdAt || Date.now());
          if (!existed) inboxHarvested++;
        }
      });

      let imported = 0;
      let remoteReached = false;
      let remoteNote = "";
      for (const pinTry of candidatePins) {
        try {
          const r = await fetch(kdOrigin + "/api/creator-members", {
            method: "GET",
            headers: { "X-Creator-Pin": pinTry }
          });
          if (r.ok) {
            remoteReached = true;
            const data = await r.json().catch(() => ({}));
            const rows = Array.isArray(data.members) ? data.members : [];
            rows.forEach(m => {
              if (!m || !m.email) return;
              const em = String(m.email).trim().toLowerCase();
              const existed = Boolean(st.members && st.members[em]);
              upsertMemberRecord(st, "kidsdesk", m, Number(m.updatedAt || m.createdAt) || Date.now());
              if (!existed) imported++;
            });
            break;
          } else if (r.status === 404) {
            remoteNote = "beacon_live_only";
            break;
          }
        } catch (_e) {}
      }
      await saveHubState(env, st);
      return jsonResp({
        ok: true,
        imported: imported + inboxHarvested,
        remoteReached,
        remoteNote,
        totalMembers: Object.keys(st.members || {}).length,
        members: st.members || {}
      });
    }

    if (url.pathname === "/api/admin/member-action" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const action = String(body.action || "upsert");
      const email = String(body.email || "").trim().toLowerCase();
      const kdOrigin = ((st.apps && st.apps.kidsdesk && st.apps.kidsdesk.url) || "https://kidsdesk.alongwithyou.app").replace(/\/+$/, "");
      const candidatePins = Array.from(new Set([
        String(body.pin || "").trim(),
        String(st.hubPin || "").trim(),
        String((env && env.CREATOR_PIN) || "").trim(),
        "1234",
        "drdirt"
      ].filter(Boolean)));

      if (action === "delete" && email && st.members && st.members[email]) {
        delete st.members[email];
        await saveHubState(env, st);
        return jsonResp({ ok: true, members: st.members });
      }

      if (email) {
        const rec = upsertMemberRecord(st, body.app || "kidsdesk", {
          email,
          name: body.name,
          kidName: body.kidName,
          isVip: typeof body.isVip === "boolean" ? body.isVip : undefined
        }, Date.now());
        if (rec && typeof body.isVip === "boolean") rec.isVip = body.isVip;
        if (rec && typeof body.notes === "string") rec.notes = body.notes.slice(0, 500);
        if (rec && action === "grant_credits") {
          const addCr = Math.max(0, Math.floor(Number(body.addCredits) || 0));
          const addBp = Math.max(0, Math.floor(Number(body.addBookPasses) || 0));
          rec.voiceCredits = (Number(rec.voiceCredits) || 0) + addCr;
          rec.bookPasses = (Number(rec.bookPasses) || 0) + addBp;
        }
      }

      let remoteApplied = false;
      if (["grant_credits", "reset_password", "mint_gift_pass"].includes(action)) {
        for (const pinTry of candidatePins) {
          try {
            const r = await fetch(kdOrigin + "/api/creator-member-action", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Creator-Pin": pinTry },
              body: JSON.stringify(body)
            });
            if (r.ok) {
              const d = await r.json().catch(() => ({}));
              remoteApplied = Boolean(d && d.ok);
              break;
            } else if (r.status === 404) {
              break;
            }
          } catch (_e) {}
        }
      }

      await saveHubState(env, st);
      return jsonResp({ ok: true, remoteApplied, members: st.members || {} });
    }

    if (url.pathname === "/api/config" && request.method === "GET") {
      const appId = (url.searchParams.get("app") || "kidsdesk").toLowerCase();
      const creatorToken = (url.searchParams.get("creator") || "").trim();
      const st = await loadHubState(env);
      const cfg = st.apps[appId] || st.apps.kidsdesk;
      const isCreator = Boolean(creatorToken && st.creatorPreviewKey && creatorToken === st.creatorPreviewKey);
      const appPlacements = Object.values(st.videoPlacements || {}).filter(p => p && p.appId === appId);
      const pinPlacement = appPlacements.find(p => p.slot === "pin" && p.mediaUrl) || appPlacements.find(p => p.slot === "pin") || null;
      return jsonResp({
        ok: true,
        app: appId,
        isCreator,
        featuredVideoUrl: pinPlacement && pinPlacement.mediaUrl ? pinPlacement.mediaUrl : "",
        featuredVideoId: pinPlacement ? pinPlacement.videoId : "",
        placedCount: appPlacements.length,
        paused: Boolean(cfg.paused),
        crossLinks: cfg.crossLinks !== false,
        comicsGateReady: true,
        purchasesPaused: Boolean(cfg.purchasesPaused),
        allComicsPaused: appId === "kidsdesk" ? (cfg.allComicsPaused !== false) : Boolean(cfg.allComicsPaused),
        pausedArtStyles: Array.isArray(cfg.pausedArtStyles) ? cfg.pausedArtStyles : [],
        specialOn: Boolean(cfg.specialOn),
        bannerText: cfg.bannerText || "",
        cacheEpoch: cfg.cacheEpoch || 1,
        hiddenProps: Array.isArray(cfg.hiddenProps) ? cfg.hiddenProps : []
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
      const appId = ["kidsdesk", "playrug", "backroom", "studio"].includes(body.app) ? body.app : "kidsdesk";
      const refTag = String(body.ref || "").trim().slice(0, 48);
      const st = await loadHubState(env);
      const app = st.apps[appId];
      const ipHash = await hashCallerIp(request, env);
      const now = Date.now();
      const vid = String(body.vid || ("ip_" + ipHash.slice(0, 10))).trim().slice(0, 36);

      // Always capture real signed-in member metadata even if family Wi-Fi or Pre-Launch mode is active!
      const memberRec = (body.member && body.member.email) ? upsertMemberRecord(st, appId, body.member, now) : null;

      if (body.creatorDevice) {
        await saveHubState(env, st);
        return jsonResp({ ok: true, memberSynced: Boolean(memberRec), ignored: true, reason: "creator_device" });
      }

      if (st.trackingMode === "prelaunch") {
        await muteIpForever(env, st, ipHash);
        app.mutedBlocked = (app.mutedBlocked || 0) + 1;
        await saveHubState(env, st);
        return jsonResp({ ok: true, memberSynced: Boolean(memberRec), ignored: true, reason: "prelaunch_family_muted" });
      }

      if (await isMutedIp(env, st, ipHash)) {
        app.mutedBlocked = (app.mutedBlocked || 0) + 1;
        await saveHubState(env, st);
        return jsonResp({ ok: true, memberSynced: Boolean(memberRec), ignored: true, reason: "family_ip_muted" });
      }

      st.visitors = Array.isArray(st.visitors) ? st.visitors : [];
      const vKey = vid + ":" + appId;
      let vRec = st.visitors.find(x => x && x.vKey === vKey);
      if (!vRec) {
        vRec = {
          vKey,
          vid,
          app: appId,
          ref: refTag || "",
          memberEmail: memberRec ? memberRec.email : "",
          memberName: memberRec ? memberRec.name : "",
          kidName: memberRec ? memberRec.kidName : "",
          visits: 0,
          totalTouches: 0,
          totalSeconds: 0,
          props: {},
          firstSeenAt: now,
          lastSeenAt: now
        };
        st.visitors.unshift(vRec);
      } else {
        vRec.lastSeenAt = now;
        if (refTag && !vRec.ref) vRec.ref = refTag;
        if (memberRec) {
          vRec.memberEmail = memberRec.email;
          vRec.memberName = memberRec.name;
          if (memberRec.kidName) vRec.kidName = memberRec.kidName;
        }
      }

      const bumpPropVisitor = (propKey) => {
        if (!propKey) return;
        app.propVisitors = app.propVisitors || {};
        const arr = Array.isArray(app.propVisitors[propKey]) ? app.propVisitors[propKey] : [];
        if (!arr.includes(vid)) {
          arr.push(vid);
          app.propVisitors[propKey] = arr.slice(-400);
        }
      };

      if (body.type === "visit") {
        app.visits = (app.visits || 0) + 1;
        vRec.visits = (Number(vRec.visits) || 0) + 1;
        if (memberRec) memberRec.visits = (Number(memberRec.visits) || 0) + 1;
        if (refTag) {
          st.refStats[refTag] = st.refStats[refTag] || { runs: 0, visits: 0, touches: 0, seconds: 0, lastPostedAt: 0 };
          st.refStats[refTag].visits = (Number(st.refStats[refTag].visits) || 0) + 1;
        }
      } else if (body.type === "touch" && body.prop) {
        const key = normalizeWorkerProp(appId, body.prop);
        if (key) {
          app.touches = app.touches || {};
          app.touches[key] = (app.touches[key] || 0) + 1;
          bumpPropVisitor(key);
          vRec.totalTouches = (Number(vRec.totalTouches) || 0) + 1;
          vRec.props = vRec.props || {};
          vRec.props[key] = vRec.props[key] || { count: 0, seconds: 0 };
          vRec.props[key].count = (Number(vRec.props[key].count) || 0) + 1;
          if (memberRec) {
            memberRec.totalTouches = (Number(memberRec.totalTouches) || 0) + 1;
            memberRec.props = memberRec.props || {};
            memberRec.props[key] = memberRec.props[key] || { count: 0, seconds: 0 };
            memberRec.props[key].count = (Number(memberRec.props[key].count) || 0) + 1;
          }
          if (refTag) {
            st.refStats[refTag] = st.refStats[refTag] || { runs: 0, visits: 0, touches: 0, seconds: 0, lastPostedAt: 0 };
            st.refStats[refTag].touches = (Number(st.refStats[refTag].touches) || 0) + 1;
          }
        }
      } else if (body.type === "heartbeat") {
        const dSec = Math.min(120, Math.max(0, Math.round(Number(body.deltaSec) || 0)));
        if (dSec > 0) {
          app.totalSeconds = (Number(app.totalSeconds) || 0) + dSec;
          vRec.totalSeconds = (Number(vRec.totalSeconds) || 0) + dSec;
          if (memberRec) memberRec.totalSeconds = (Number(memberRec.totalSeconds) || 0) + dSec;
          if (refTag) {
            st.refStats[refTag] = st.refStats[refTag] || { runs: 0, visits: 0, touches: 0, seconds: 0, lastPostedAt: 0 };
            st.refStats[refTag].seconds = (Number(st.refStats[refTag].seconds) || 0) + dSec;
          }
        }
        if (body.propDeltaSec && typeof body.propDeltaSec === "object") {
          app.propSeconds = app.propSeconds || {};
          Object.entries(body.propDeltaSec).forEach(([rawP, rawS]) => {
            const pKey = normalizeWorkerProp(appId, rawP);
            const pSec = Math.min(120, Math.max(0, Math.round(Number(rawS) || 0)));
            if (!pKey || pSec <= 0) return;
            app.propSeconds[pKey] = (Number(app.propSeconds[pKey]) || 0) + pSec;
            bumpPropVisitor(pKey);
            vRec.props = vRec.props || {};
            vRec.props[pKey] = vRec.props[pKey] || { count: 0, seconds: 0 };
            vRec.props[pKey].seconds = (Number(vRec.props[pKey].seconds) || 0) + pSec;
            if (memberRec) {
              memberRec.props = memberRec.props || {};
              memberRec.props[pKey] = memberRec.props[pKey] || { count: 0, seconds: 0 };
              memberRec.props[pKey].seconds = (Number(memberRec.props[pKey].seconds) || 0) + pSec;
            }
          });
        }
      } else if (body.type === "crash") {
        app.crashes = (app.crashes || []).slice(-19);
        app.crashes.push({ button: String(body.button || "Button").slice(0, 40), reason: String(body.reason || "Error").slice(0, 120) });
      }

      st.visitors.sort((a, b) => (Number(b.lastSeenAt) || 0) - (Number(a.lastSeenAt) || 0));
      if (st.visitors.length > 260) st.visitors = st.visitors.slice(0, 260);

      await saveHubState(env, st);
      return jsonResp({ ok: true, counted: true });
    }


    if (url.pathname === "/api/inbox/ingest" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = ["kidsdesk", "playrug", "backroom", "studio"].includes(body.app) ? body.app : "backroom";
      const msg = String(body.message || "").trim().slice(0, 2000);
      if (!msg) {
        return jsonResp({ ok: false, error: "Empty message" }, 400);
      }
      const st = await loadHubState(env);
      const item = {
        id: String(body.id || ("UJ-" + Math.floor(100000 + Math.random() * 900000))).slice(0, 44),
        app: appId,
        kind: String(body.kind || "question").slice(0, 32),
        nickname: String(body.nickname || "Friend").slice(0, 60),
        parentEmail: String(body.parentEmail || body.email || "").trim().slice(0, 120),
        roomContext: String(body.roomContext || appId).slice(0, 80),
        message: msg,
        createdAt: Number(body.createdAt) || Date.now(),
        replyCallbackUrl: String(body.replyCallbackUrl || "").slice(0, 220),
        reply: "",
        repliedAt: null,
        unread: true
      };

      if (item.parentEmail && item.parentEmail.includes("@")) { upsertMemberRecord(st, appId, { email: item.parentEmail, name: item.nickname || "Parent" }, item.createdAt); }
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
      ["kidsdesk", "playrug", "backroom", "studio"].forEach(appKey => {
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
        ["kidsdesk", "playrug", "backroom", "studio"].forEach(appKey => {
          if (st.apps[appKey] && Array.isArray(st.apps[appKey].inbox)) {
            st.apps[appKey].inbox = st.apps[appKey].inbox.map(it => (it && (!id || it.id === id)) ? Object.assign({}, it, { unread: false }) : it);
          }
        });
      } else if (id) {
        st.inboxAll = (st.inboxAll || []).filter(it => it && it.id !== id);
        ["kidsdesk", "playrug", "backroom", "studio"].forEach(appKey => {
          if (st.apps[appKey] && Array.isArray(st.apps[appKey].inbox)) {
            st.apps[appKey].inbox = st.apps[appKey].inbox.filter(it => it && it.id !== id);
          }
        });
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/clear-crashes" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = String(body.app || "").toLowerCase();
      const st = await loadHubState(env);
      if (st.apps && st.apps[appId]) {
        const list = Array.isArray(st.apps[appId].crashes) ? st.apps[appId].crashes.slice() : [];
        if (body.clearAll === true) {
          st.apps[appId].crashes = [];
        } else if (typeof body.index === "number" && body.index >= 0 && body.index < list.length) {
          list.splice(body.index, 1);
          st.apps[appId].crashes = list;
        }
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/reset-stats" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = String(body.app || "").toLowerCase();
      const st = await loadHubState(env);
      if (st.apps && st.apps[appId]) {
        st.apps[appId].visits = 0;
        st.apps[appId].mutedBlocked = 0;
        st.apps[appId].totalSeconds = 0;
        st.apps[appId].propSeconds = {};
        st.apps[appId].propVisitors = {};
        st.apps[appId].touches = {};
        st.visitors = (st.visitors || []).filter(v => v && v.app !== appId);
        if (Array.isArray(body.refs) && st.refStats) {
          body.refs.forEach(r => { if (r) delete st.refStats[String(r)]; });
        }
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/sync-external-inbox" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const candidatePins = Array.from(new Set([String(body.pin || "").trim(), String(st.hubPin || "").trim(), String((env && env.CREATOR_PIN) || "").trim(), "1234", "drdirt"].filter(Boolean)));
      const kdOrigin = ((st.apps && st.apps.kidsdesk && st.apps.kidsdesk.url) || "https://kidsdesk.alongwithyou.app").replace(/\/+$/, "");
      let imported = 0;
      try {
        let r = null;
        for (const pinTry of candidatePins) {
          const resp = await fetch(kdOrigin + "/api/creator-inbox", {
            method: "GET",
            headers: { "X-Creator-Pin": pinTry }
          });
          r = resp;
          if (resp.ok) break;
        }
        if (r.ok) {
          const data = await r.json().catch(() => ({}));
          const rows = Array.isArray(data.items) ? data.items : [];
          const existingIds = new Set((st.inboxAll || []).map(x => x && x.id).filter(Boolean));
          rows.forEach(raw => {
            if (!raw) return;
            const extId = String(raw.id || ("KD-" + (raw.createdAt || Date.now())));
            if (existingIds.has(extId)) return;
            const rawType = String(raw.type || raw.kind || "parent_aloha_note");
            const kind = rawType === "custom_order" ? "custom_ticket" : rawType;
            const msgParts = [];
            if (raw.title) msgParts.push(String(raw.title));
            if (raw.note) msgParts.push(String(raw.note));
            if (raw.message) msgParts.push(String(raw.message));
            if (raw.details) msgParts.push(String(raw.details));
            const msg = msgParts.join(" — ").trim();
            if (!msg) return;
            const item = {
              id: extId.slice(0, 44),
              app: "kidsdesk",
              kind: kind.slice(0, 32),
              nickname: String(raw.parentName || raw.name || raw.childName || "Parent").slice(0, 60),
              parentEmail: String(raw.parentEmail || raw.email || "").trim().slice(0, 120),
              roomContext: "kidsDesk Parent & Meet Josh Inbox",
              message: msg.slice(0, 2000),
              createdAt: Number(raw.createdAt) || Date.now(),
              replyCallbackUrl: "",
              reply: "",
              repliedAt: null,
              unread: true
            };
            existingIds.add(item.id);
            st.inboxAll = [item, ...(st.inboxAll || [])].slice(0, 250);
            st.apps.kidsdesk.inbox = [item, ...(st.apps.kidsdesk.inbox || [])].slice(0, 120);
            if (item.parentEmail && item.parentEmail.includes("@")) upsertMemberRecord(st, "kidsdesk", { email: item.parentEmail, name: item.nickname }, item.createdAt);
            imported++;
          });
          if (imported > 0) await saveHubState(env, st);
        } else {
          return jsonResp({ ok: false, status: r.status, error: "Check kidsDesk Creator PIN" }, 200);
        }
      } catch (_e) {
        return jsonResp({ ok: false, error: "Could not reach kidsDesk inbox endpoint" }, 200);
      }
      return jsonResp({ ok: true, imported, inboxAll: st.inboxAll || [] });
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
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(backfillAllMediaVaultToKv(env, st));
      } else {
        backfillAllMediaVaultToKv(env, st).catch(() => {});
      }
      const safeAutopilot = Object.assign({}, st.autopilot, {
        apiKey: st.autopilot && st.autopilot.apiKey ? "saved" : ""
      });
      const safeEmailConfig = Object.assign({}, st.emailConfig || {}, {
        resendApiKey: st.emailConfig && st.emailConfig.resendApiKey ? "saved" : ""
      });
      return jsonResp({
        creatorPreviewKey: st.creatorPreviewKey || "",
        inboxAll: st.inboxAll || [],
        emailConfig: safeEmailConfig,
        ok: true,
        kvBound: Boolean(env && env.HUB_KV),
        setupDoneByApp: st.setupDoneByApp || { kidsdesk: {}, playrug: {}, backroom: {}, studio: {} },
        trackingMode: st.trackingMode,
        mutedFamilyIps: st.mutedFamilyIps || 1,
        autopilot: safeAutopilot,
        refStats: st.refStats || {},
        mediaVault: st.mediaVault || [],
        videoPlacements: st.videoPlacements || {},
        autopilotLog: st.autopilotLog || [],
        visitors: (st.visitors || []).slice(0, 200),
        members: st.members || {},
        hasCustomPin: Boolean(st.hubPin),
        apps: st.apps
      });
    }

    if (url.pathname === "/api/admin/setup-progress" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const appId = ["kidsdesk", "playrug", "backroom", "studio"].includes(body.appId) ? body.appId : null;
      if (appId && body.setupDone && typeof body.setupDone === "object") {
        st.setupDoneByApp = st.setupDoneByApp || { kidsdesk: {}, playrug: {}, backroom: {}, studio: {} };
        st.setupDoneByApp[appId] = Object.assign({}, st.setupDoneByApp[appId] || {}, body.setupDone);
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true, setupDoneByApp: st.setupDoneByApp });
    }

    if (url.pathname === "/api/admin/autopilot" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.autopilot && typeof body.autopilot === "object") {
        const incoming = body.autopilot;
        const prevKey = st.autopilot.apiKey;
        const prevUsers = Object.assign({ kidsdesk: "", playrug: "", backroom: "", studio: "" }, st.autopilot.profileUsers || {});
        const prevAppEnabled = Object.assign({ kidsdesk: true, playrug: true, backroom: false, studio: false }, st.autopilot.appEnabled || {});
        st.autopilot = Object.assign(st.autopilot, incoming);
        st.autopilot.profileUsers = Object.assign(prevUsers, incoming.profileUsers || {});
        st.autopilot.appEnabled = Object.assign(prevAppEnabled, (incoming.appEnabled && typeof incoming.appEnabled === "object") ? incoming.appEnabled : {});
        if (incoming.apiKey === "saved" || !incoming.apiKey) {
          st.autopilot.apiKey = prevKey;
        }
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true, autopilot: st.autopilot });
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
      const kdProf = String(((ap.profileUsers && ap.profileUsers.kidsdesk) || ap.profileUser || "")).trim();
      if (!ap.apiKey || !kdProf) {
        return jsonResp({ ok: false, error: "Save Upload-Post key & kidsDesk profile first" }, 400);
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
            user: kdProf,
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
          appId: ["kidsdesk", "playrug", "backroom", "studio"].includes(body.appId) ? body.appId : "kidsdesk",
          name: String(body.name || "clip.mp4").slice(0, 60),
          url: String(body.url),
          addedAt: Date.now()
        });
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if ((url.pathname === "/api/tts" || url.pathname === "/api/free-tts") && (request.method === "POST" || request.method === "GET")) {
      const upstreamTts = "https://kidsdesk.alongwithyou.app" + url.pathname + url.search;
      const initTts = {
        method: request.method,
        headers: { "Content-Type": request.headers.get("Content-Type") || "application/json" }
      };
      if (request.method === "POST") initTts.body = await request.arrayBuffer();
      try {
        const ttsRes = await fetch(upstreamTts, initTts);
        const outH = new Headers(ttsRes.headers);
        Object.entries(CORS_HEADERS).forEach(([k, v]) => outH.set(k, v));
        return new Response(ttsRes.body, { status: ttsRes.status, headers: outH });
      } catch (_e) {
        return jsonResp({ ok: false, error: "TTS upstream unavailable" }, 502);
      }
    }

    if (url.pathname === "/api/admin/video-place" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      st.videoPlacements = st.videoPlacements || {};
      const action = String(body.action || "place");
      if (action === "remove" && body.videoId) {
        const vidKey = String(body.videoId);
        delete st.videoPlacements[vidKey];
      } else if (action === "place_batch" && Array.isArray(body.items)) {
        body.items.forEach(raw => {
          if (!raw || !raw.videoId) return;
          const vidKey = String(raw.videoId);
          const prev = st.videoPlacements[vidKey] || {};
          st.videoPlacements[vidKey] = {
            videoId: vidKey,
            appId: ["kidsdesk", "playrug", "backroom", "studio"].includes(raw.appId) ? raw.appId : (prev.appId || "kidsdesk"),
            title: String(raw.title || prev.title || vidKey).slice(0, 100),
            slot: ["pin", "commercial", "short"].includes(raw.slot) ? raw.slot : (prev.slot || "commercial"),
            postRef: String(raw.postRef != null ? raw.postRef : (prev.postRef || "")).slice(0, 60),
            queueId: String(raw.queueId != null ? raw.queueId : (prev.queueId || "")).slice(0, 30),
            mediaId: String(raw.mediaId || prev.mediaId || ""),
            mediaUrl: String(raw.mediaUrl || prev.mediaUrl || ""),
            placedAt: Date.now()
          };
        });
      } else if (body.item && body.item.videoId) {
        const raw = body.item;
        const vidKey = String(raw.videoId);
        const prev = st.videoPlacements[vidKey] || {};
        if (raw.slot === "pin") {
          Object.keys(st.videoPlacements).forEach(k => {
            if (k !== vidKey && st.videoPlacements[k] && st.videoPlacements[k].appId === raw.appId && st.videoPlacements[k].slot === "pin") {
              st.videoPlacements[k].slot = "commercial";
            }
          });
        }
        st.videoPlacements[vidKey] = {
          videoId: vidKey,
          appId: ["kidsdesk", "playrug", "backroom", "studio"].includes(raw.appId) ? raw.appId : (prev.appId || "kidsdesk"),
          title: String(raw.title || prev.title || vidKey).slice(0, 100),
          slot: ["pin", "commercial", "short"].includes(raw.slot) ? raw.slot : (prev.slot || "commercial"),
          postRef: String(raw.postRef != null ? raw.postRef : (prev.postRef || "")).slice(0, 60),
          queueId: String(raw.queueId != null ? raw.queueId : (prev.queueId || "")).slice(0, 30),
          mediaId: String(raw.mediaId || prev.mediaId || ""),
          mediaUrl: String(raw.mediaUrl || prev.mediaUrl || ""),
          placedAt: Date.now()
        };
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true, videoPlacements: st.videoPlacements });
    }

    if (url.pathname === "/api/admin/media-delete" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      const mediaId = String(body.mediaId || "");
      const videoId = String(body.videoId || "");
      if (mediaId) {
        st.mediaVault = (st.mediaVault || []).filter(m => m && m.id !== mediaId);
        if (env && env.HUB_KV) {
          try { await env.HUB_KV.delete("media_blob_" + mediaId); } catch (_e) {}
        }
      }
      if (videoId && st.videoPlacements && st.videoPlacements[videoId]) {
        delete st.videoPlacements[videoId];
      }
      await saveHubState(env, st);
      return jsonResp({ ok: true, mediaVault: st.mediaVault, videoPlacements: st.videoPlacements });
    }

    if (url.pathname === "/api/media/upload" && request.method === "POST") {
      const fd = await request.formData();
      const appId = ["kidsdesk", "playrug", "backroom", "studio"].includes(fd.get("appId")) ? fd.get("appId") : "kidsdesk";
      const videoId = String(fd.get("videoId") || "").trim();
      const slot = ["pin", "commercial", "short"].includes(fd.get("slot")) ? fd.get("slot") : "commercial";
      const postRef = String(fd.get("postRef") || "").trim().slice(0, 60);
      const queueId = String(fd.get("queueId") || "").trim().slice(0, 30);
      const title = String(fd.get("title") || "").trim().slice(0, 100);
      const file = fd.get("video");
      if (!file || typeof file.arrayBuffer !== "function") {
        return jsonResp({ ok: false, error: "Missing video file" }, 400);
      }
      const buf = await file.arrayBuffer();
      if (buf.byteLength > 24 * 1024 * 1024) {
        return jsonResp({ ok: false, error: "Keep Vault clips under 24 MB" }, 413);
      }
      const id = "clip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
      const rawMime = String(file.type || "video/mp4").toLowerCase();
      const ext = rawMime.includes("webm") ? "webm" : (rawMime.includes("quicktime") ? "mov" : "mp4");
      const mime = ext === "webm" ? "video/webm" : (ext === "mov" ? "video/quicktime" : "video/mp4");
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
      const clipUrl = "/api/media/" + id + "." + ext;
      const item = {
        id,
        videoId: videoId || id,
        appId,
        slot,
        postRef,
        queueId,
        name: title || String(file.name || (id + "." + ext)).slice(0, 70),
        url: clipUrl,
        addedAt: Date.now()
      };
      const oldVaultHits = (st.mediaVault || []).filter(m => videoId && m && m.videoId === videoId && m.id && m.id !== id);
      if (env && env.HUB_KV && oldVaultHits.length) {
        for (const oldItem of oldVaultHits) {
          try { await env.HUB_KV.delete("media_blob_" + oldItem.id); } catch (_delErr) {}
        }
      }
      st.mediaVault = (st.mediaVault || []).filter(m => !(videoId && m && m.videoId === videoId));
      st.mediaVault.push(item);
      st.videoPlacements = st.videoPlacements || {};
      const pKey = videoId || id;
      st.videoPlacements[pKey] = {
        videoId: pKey,
        appId,
        title: item.name,
        slot,
        postRef,
        queueId,
        mediaId: id,
        mediaUrl: clipUrl,
        placedAt: Date.now()
      };
      await saveHubState(env, st);
      return jsonResp({ ok: true, item, placement: st.videoPlacements[pKey] });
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
            "Content-Length": String(value.byteLength),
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

    // Transparent R2 media & TTS proxy for live kidsDesk assets inside /live-room/kidsdesk/
    if (url.pathname.startsWith("/api/kids/") || url.pathname.startsWith("/api/book-art") || url.pathname.startsWith("/api/classic-book") || url.pathname.startsWith("/api/storybook-plates") || url.pathname.startsWith("/api/withyou-book-plates") || url.pathname === "/api/free-tts" || url.pathname === "/api/tts" || url.pathname === "/api/luna-tts") {
      const kdInit = {
        method: request.method,
        headers: new Headers(request.headers),
        redirect: "follow"
      };
      kdInit.headers.delete("host");
      if (request.method !== "GET" && request.method !== "HEAD") {
        kdInit.body = request.body;
      }
      const kdRes = await fetch("https://kidsdesk.alongwithyou.app" + url.pathname + url.search, kdInit);
      const kdHdrs = new Headers(kdRes.headers);
      kdHdrs.set("access-control-allow-origin", "*");
      return new Response(kdRes.body, { status: kdRes.status, headers: kdHdrs });
    }

    if (url.pathname.startsWith("/live-room/")) {
      const parts = url.pathname.split("/").filter(Boolean);
      const appId = (parts[1] || "").toLowerCase();
      const st = await loadHubState(env);
      const appCfg = st.apps[appId];
      if (!appCfg) return new Response("Unknown room", { status: 404 });
      const upstreamOrigin = (appCfg.url || ("https://" + appId + ".alongwithyou.app")).replace(/\/+$/, "");
      const restPath = "/" + parts.slice(2).join("/");
      const upstreamUrl = upstreamOrigin + restPath + url.search;

      if (parts.length === 2 && !url.pathname.endsWith("/")) {
        return Response.redirect(url.origin + "/live-room/" + appId + "/" + url.search, 302);
      }

      const init = {
        method: request.method,
        headers: new Headers(request.headers),
        redirect: "follow"
      };
      init.headers.delete("host");
      if (request.method !== "GET" && request.method !== "HEAD") {
        init.body = request.body;
      }
      const upRes = await fetch(upstreamUrl, init);

      if (restPath === "/" || restPath === "/index.html") {
        let html = await upRes.text();
        const isVideoStudio = url.searchParams.get("videostudio") === "1";
        const proxyPrefix = "/live-room/" + appId + "/";
        const proxyBoot = `<base href="${proxyPrefix}"><script>
(function(){
  var PFX = ${JSON.stringify(proxyPrefix)};
  var APP_ID = ${JSON.stringify(appId)};
  window.__HUB_EMBEDDED_LIVE_ROOM__ = true;
  try { Object.defineProperty(navigator, "serviceWorker", { value: undefined }); } catch(_e) {}
  // v6.0.0 Auto-Recorder Guarantee: preserve WebGL buffers & keep every Image 100% same-origin/CORS-clean so live canvas capture never taints!
  try {
    var _origGetCtx = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, opts) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
        opts = Object.assign({}, opts || {}, { preserveDrawingBuffer: true });
      }
      return _origGetCtx.call(this, type, opts);
    };
    var _rewriteCleanImgUrl = function(u) {
      if (typeof u !== "string") return u;
      if (u.indexOf("https://kidsdesk.alongwithyou.app/api/") === 0) {
        return u.slice("https://kidsdesk.alongwithyou.app".length);
      }
      if (u.indexOf("https://alongwithyou.app/api/") === 0) {
        return u.slice("https://alongwithyou.app".length);
      }
      if (u.indexOf("https://thekidsdesk.cryptobotman.workers.dev/api/") === 0) {
        return u.slice("https://thekidsdesk.cryptobotman.workers.dev".length);
      }
      return u;
    };
    if (typeof Element !== "undefined" && Element.prototype && Element.prototype.setAttribute) {
      var _origSetAttr = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function(name, val) {
        if (this && this.tagName === "IMG" && typeof name === "string" && name.toLowerCase() === "src" && typeof val === "string") {
          val = _rewriteCleanImgUrl(val);
          if ((val.indexOf("http://") === 0 || val.indexOf("https://") === 0) && val.indexOf(location.origin) !== 0) {
            try { _origSetAttr.call(this, "crossorigin", "anonymous"); } catch(_ca) {}
          }
        }
        return _origSetAttr.call(this, name, val);
      };
    }
    var _imgSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    if (_imgSrcDesc && _imgSrcDesc.set) {
      Object.defineProperty(HTMLImageElement.prototype, "src", {
        configurable: true,
        enumerable: true,
        get: _imgSrcDesc.get,
        set: function(v) {
          var cleanV = _rewriteCleanImgUrl(v);
          if (typeof cleanV === "string" && (cleanV.indexOf("http://") === 0 || cleanV.indexOf("https://") === 0) && cleanV.indexOf(location.origin) !== 0) {
            try { if (!this.crossOrigin) this.crossOrigin = "anonymous"; } catch(_ce) {}
          }
          return _imgSrcDesc.set.call(this, cleanV);
        }
      });
    }
  } catch(_cleanHookErr) {}
  if (location.search && location.search.indexOf("videostudio=1") !== -1) {
    window.__KD_VIDEO_STUDIO_EMBED__ = true;
    window.__KD_QUIET_OLDER_MODE__ = true;
    window.__KD_TOUR_ACTIVE__ = true;
    // v6.0.1 Hard Audio Firewall: guarantee zero internal child-iframe speech, chimes, or idle prompts ever bleed over commercials!
    try {
      if (typeof HTMLMediaElement !== "undefined" && HTMLMediaElement.prototype) {
        HTMLMediaElement.prototype.play = function() {
          try { this.muted = true; this.volume = 0; this.pause(); } catch(_mp) {}
          return Promise.resolve();
        };
      }
      if (window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak = function(utt) {
            if (utt && typeof utt.onend === "function") {
              setTimeout(function() { try { utt.onend(); } catch(_ue) {} }, 40);
            }
          };
        } catch(_ss) {}
      }
      if (typeof AudioNode !== "undefined" && AudioNode.prototype && typeof AudioNode.prototype.connect === "function") {
        var _origNodeConnect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function(dest) {
          try {
            if (dest && this.context && dest === this.context.destination && !this.__hubSilentSinkBypass) {
              if (!this.context.__hubSilentSink) {
                var sg = this.context.createGain();
                sg.gain.value = 0;
                sg.__hubSilentSinkBypass = true;
                _origNodeConnect.call(sg, this.context.destination);
                this.context.__hubSilentSink = sg;
              }
              return _origNodeConnect.call(this, this.context.__hubSilentSink);
            }
          } catch(_ace) {}
          return _origNodeConnect.apply(this, arguments);
        };
      }
    } catch(_muteErr) {}
    window.__kdIsBookmakerStylePausedByLaunch = function() { return false; };
    window.__kdIsAllComicsPausedByLaunch = function() { return false; };
    window.__prHubIsHidden = window.__prHubIsHidden || function() { return false; };

    // Seed clean demo state + vibrant Talk-About keepsake cards so Parent Tools never shows "No moments yet today."!
    try {
      localStorage.removeItem("kd_bedtime_state_v1");
      localStorage.removeItem("kd_daytime_session_timer_v1");
      localStorage.setItem("kd_first_age_picked_v1", "1");
      localStorage.setItem("kd_age_btn_pushed_v218", "1");
      localStorage.setItem("kidsdesk_mic_prompted_once_v1", "1");
      localStorage.setItem("kd_guided_tour_seen_v1", "1");
      localStorage.setItem("pr_first_tour_seen_v1", "1");
      localStorage.setItem("pr_startup_perm_asked_v1", "1");
      localStorage.setItem("pr_mic_perm_granted_v1", "1");
      localStorage.setItem("pr_cam_perm_granted_v1", "1");

      if (APP_ID === "kidsdesk") {
        var makeDemoCardUri = function(kind) {
          var cv = document.createElement("canvas");
          cv.width = 320; cv.height = 180;
          var c = cv.getContext("2d");
          if (!c) return "";
          if (kind === "rocket") {
            var g = c.createLinearGradient(0, 0, 0, 180);
            g.addColorStop(0, "#1e3a8a"); g.addColorStop(1, "#0f172a");
            c.fillStyle = g; c.fillRect(0, 0, 320, 180);
            c.fillStyle = "#fef08a";
            [[38,34,2.4],[92,22,1.8],[254,30,2.6],[286,74,2.0],[64,126,2.1],[232,140,1.9]].forEach(function(s){
              c.beginPath(); c.arc(s[0], s[1], s[2], 0, Math.PI * 2); c.fill();
            });
            c.fillStyle = "#fde68a"; c.beginPath(); c.arc(258, 48, 24, 0, Math.PI * 2); c.fill();
            c.fillStyle = "#f97316"; c.beginPath(); c.moveTo(160, 132); c.lineTo(142, 166); c.lineTo(178, 166); c.closePath(); c.fill();
            c.fillStyle = "#facc15"; c.beginPath(); c.moveTo(160, 134); c.lineTo(149, 158); c.lineTo(171, 158); c.closePath(); c.fill();
            c.fillStyle = "#ef4444"; c.beginPath(); c.moveTo(136, 114); c.lineTo(114, 138); c.lineTo(138, 134); c.closePath(); c.fill();
            c.beginPath(); c.moveTo(184, 114); c.lineTo(206, 138); c.lineTo(182, 134); c.closePath(); c.fill();
            c.fillStyle = "#f8fafc"; c.strokeStyle = "#1e293b"; c.lineWidth = 3;
            c.beginPath(); c.ellipse(160, 88, 24, 48, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = "#ef4444"; c.beginPath(); c.moveTo(160, 32); c.quadraticCurveTo(178, 52, 180, 62); c.lineTo(140, 62); c.quadraticCurveTo(142, 52, 160, 32); c.fill();
            c.fillStyle = "#38bdf8"; c.beginPath(); c.arc(160, 84, 11, 0, Math.PI * 2); c.fill(); c.stroke();
          } else {
            c.fillStyle = "#fffbeb"; c.fillRect(0, 0, 320, 180);
            var hex = function(cx, cy, r, fill) {
              c.beginPath();
              for (var a = 0; a < 6; a++) {
                var th = (Math.PI / 3) * a - Math.PI / 6;
                var px = cx + Math.cos(th) * r, py = cy + Math.sin(th) * r;
                if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
              }
              c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = "#b45309"; c.lineWidth = 2.6; c.stroke();
            };
            [[116,74,"#fde68a"],[158,74,"#fcd34d"],[200,74,"#fde68a"],[137,110,"#fbbf24"],[179,110,"#fde68a"]].forEach(function(h){ hex(h[0], h[1], 23, h[2]); });
            c.fillStyle = "#facc15"; c.strokeStyle = "#1c1917"; c.lineWidth = 2.5;
            c.beginPath(); c.ellipse(76, 62, 18, 13, -0.2, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = "#e0f2fe"; c.beginPath(); c.ellipse(72, 47, 10, 7, -0.5, 0, Math.PI * 2); c.fill();
          }
          return cv.toDataURL("image/png");
        };
        var nowTs = Date.now();
        var demoPortfolio = [
          {
            id: "pf_demo_butterfly_v594",
            kind: "painting",
            title: "Maya's Crayon & Watercolor Butterfly \u2022 Paint Studio",
            createdAt: nowTs - 180000,
            imageDataUrl: (function() {
              var bcv = document.createElement("canvas"); bcv.width = 360; bcv.height = 210;
              var bc = bcv.getContext("2d"); if (!bc) return "";
              bc.fillStyle = "#fdf8ee"; bc.fillRect(0, 0, 360, 210);
              // Soft watercolor sky & meadow brush washes
              [["#bae6fd", 90, 56, 76], ["#ddd6fe", 268, 58, 72], ["#bbf7d0", 180, 178, 120]].forEach(function(w) {
                var rg = bc.createRadialGradient(w[1], w[2], 6, w[1], w[2], w[3]);
                rg.addColorStop(0, w[0]); rg.addColorStop(1, "rgba(253,248,238,0)");
                bc.fillStyle = rg; bc.beginPath(); bc.arc(w[1], w[2], w[3], 0, Math.PI * 2); bc.fill();
              });
              // Textured wax crayon butterfly wings + crisp Orbie-drawn outline
              var wing = function(cx, cy, rx, ry, rot, col) {
                bc.save(); bc.translate(cx, cy); bc.rotate(rot);
                bc.fillStyle = col; bc.globalAlpha = 0.82;
                bc.beginPath(); bc.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); bc.fill();
                bc.globalAlpha = 1; bc.strokeStyle = "#232323"; bc.lineWidth = 3.2; bc.stroke();
                bc.restore();
              };
              wing(134, 92, 46, 33, -0.32, "#ef4444"); wing(226, 92, 46, 33, 0.32, "#ef4444");
              wing(144, 138, 33, 25, 0.32, "#f59e0b"); wing(216, 138, 33, 25, -0.32, "#f59e0b");
              [[130,90,12,"#fde047"],[230,90,12,"#fde047"],[145,138,9,"#38bdf8"],[215,138,9,"#38bdf8"]].forEach(function(sp) {
                bc.fillStyle = sp[3]; bc.strokeStyle = "#232323"; bc.lineWidth = 2.5;
                bc.beginPath(); bc.arc(sp[0], sp[1], sp[2], 0, Math.PI * 2); bc.fill(); bc.stroke();
              });
              bc.fillStyle = "#22c55e"; bc.strokeStyle = "#232323"; bc.lineWidth = 3.2;
              bc.beginPath(); bc.ellipse(180, 116, 12, 44, 0, 0, Math.PI * 2); bc.fill(); bc.stroke();
              bc.fillStyle = "#fde047"; bc.beginPath(); bc.arc(180, 66, 15, 0, Math.PI * 2); bc.fill(); bc.stroke();
              return bcv.toDataURL("image/png");
            })(),
            dinnerPrompts: [
              "Ask Maya how she told Orbie to draw her butterfly and layered wax crayons with the watercolor paintbrush!",
              "Ask which tiny wing spots she zoomed into with Paint's brass magnifying glass."
            ]
          },
          {
            id: "pf_demo_soil_v593",
            kind: "wonder_study",
            title: "The Living Soil Seed \u2022 Story & Wonder Study",
            createdAt: nowTs - 540000,
            imageDataUrl: "/api/kids/r2-media/core-art/living-soil-seed-01.webp",
            dinnerPrompts: [
              "Ask how underground roots and earthworms team up inside healthy garden soil!",
              "Ask what tiny sprouting seed woke up first beneath the garden mulch."
            ]
          }
        ];
        localStorage.setItem("kd_connected_portfolio_v193", JSON.stringify(demoPortfolio));
      }
      if (APP_ID === "playrug") {
        var makePrCard = function(kind) {
          var cv = document.createElement("canvas");
          cv.width = 320; cv.height = 200;
          var c = cv.getContext("2d");
          if (!c) return "";
          c.fillStyle = kind === "sand" ? "#fef3c7" : "#ecfdf5";
          c.fillRect(0, 0, 320, 200);
          var cols = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#8b5cf6"];
          for (var ri = 0; ri < cols.length; ri++) {
            c.beginPath();
            c.strokeStyle = cols[ri];
            c.lineWidth = 9;
            c.arc(160, 152, 92 - ri * 10, Math.PI, 0);
            c.stroke();
          }
          c.fillStyle = "#fde047"; c.beginPath(); c.arc(266, 44, 22, 0, Math.PI * 2); c.fill();
          return cv.toDataURL("image/png");
        };
        var prThumb = makePrCard("sand");
        var prNow = Date.now();
        var prStudioDemo = {
          paintings: [{ id: "p_demo_1", dataUrl: prThumb, title: "Maya's Sunny Rainbow", ts: prNow - 240000 }],
          moments: [
            {
              id: "m_demo_paint",
              kind: "painting",
              title: "Maya Painted a Sunny Rainbow!",
              thumb: prThumb,
              emoji: "\uD83C\uDFA8",
              q1: "Ask which rainbow stripe Maya mixed first on her easel!",
              q2: "Ask who is playing underneath her golden sun today.",
              gameId: "easel_paint",
              ts: prNow - 210000
            },
            {
              id: "m_demo_book",
              kind: "book_read",
              title: "Maya Read 'Sam and the Cat'!",
              thumb: prThumb,
              emoji: "\uD83D\uDCD6",
              q1: "Ask what funny thing Sam and the Cat did on the mat!",
              q2: "Ask Maya to sound out C-A-T for you at dinner.",
              gameId: "first_readers",
              ts: prNow - 480000
            }
          ],
          placements: {}
        };
        localStorage.setItem("playRug_studio_v1", JSON.stringify(prStudioDemo));
      }
    } catch(_e) {}

    // Force every dynamically inserted <img> inside CSS-scaled HD stage to decode eagerly!
    try {
      var sanitizeSingleImgNode = function(im) {
        if (!im || im.tagName !== "IMG") return;
        im.loading = "eager";
        im.decoding = "sync";
        if (im.getAttribute("loading") === "lazy") im.setAttribute("loading", "eager");
        var rawAttr = im.getAttribute("src") || "";
        if (rawAttr) {
          var cleanAttr = _rewriteCleanImgUrl(rawAttr);
          if (cleanAttr !== rawAttr) {
            im.setAttribute("src", cleanAttr);
          } else if ((cleanAttr.indexOf("http://") === 0 || cleanAttr.indexOf("https://") === 0) && cleanAttr.indexOf(location.origin) !== 0 && !im.crossOrigin) {
            try { im.crossOrigin = "anonymous"; } catch(_ce2) {}
          }
        }
      };
      var forceEagerImg = function(node) {
        if (!node) return;
        if (node.tagName === "IMG") sanitizeSingleImgNode(node);
        if (node.querySelectorAll) {
          var imgs = node.querySelectorAll("img");
          for (var ii = 0; ii < imgs.length; ii++) sanitizeSingleImgNode(imgs[ii]);
        }
      };
      var imgMo = new MutationObserver(function(muts) {
        for (var mi = 0; mi < muts.length; mi++) {
          var added = muts[mi].addedNodes;
          for (var ai = 0; ai < added.length; ai++) forceEagerImg(added[ai]);
        }
      });
      imgMo.observe(document.documentElement, { childList: true, subtree: true });
    } catch(_ime) {}

    try {
      if (HTMLElement && HTMLElement.prototype) {
        var origFocus = HTMLElement.prototype.focus;
        HTMLElement.prototype.focus = function() {
          var tn = (this && this.tagName) ? String(this.tagName).toUpperCase() : "";
          if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT") return;
          return origFocus ? origFocus.apply(this, arguments) : undefined;
        };
      }
    } catch(_fe) {}

    var dirState = {
      speaking: false,
      jaw: 0,
      round: 0,
      pos: { xPct: 84, yPct: 80, scale: 0.84 },
      rafStarted: false,
      assetsReady: false,
      subTimers: [],
      brPanRaf: 0,
      paintRocketDrawn: false
    };
    function clearSubTimers() {
      while (dirState.subTimers.length) {
        var tid = dirState.subTimers.pop();
        clearTimeout(tid);
        clearInterval(tid);
      }
      if (dirState.brPanRaf) { cancelAnimationFrame(dirState.brPanRaf); dirState.brPanRaf = 0; }
      if (dirState.motionRaf) { cancelAnimationFrame(dirState.motionRaf); dirState.motionRaf = 0; }
    }
    function scheduleIntervalSub(fn, ms) {
      var iid = setInterval(function() { try { fn(); } catch(_e) {} }, ms);
      dirState.subTimers.push(iid);
      return iid;
    }
    function startMotionRaf(stepFn) {
      if (dirState.motionRaf) { cancelAnimationFrame(dirState.motionRaf); dirState.motionRaf = 0; }
      var lastTs = performance.now();
      var startTs = lastTs;
      var loop = function(now) {
        var dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;
        var elapsed = (now - startTs) / 1000;
        var keepGoing = true;
        try { keepGoing = stepFn(dt, elapsed, now) !== false; } catch(_me) {}
        if (keepGoing) dirState.motionRaf = requestAnimationFrame(loop);
      };
      dirState.motionRaf = requestAnimationFrame(loop);
    }
    function scheduleSub(fn, ms) {
      dirState.subTimers.push(setTimeout(function() { try { fn(); } catch(_e) {} }, ms));
    }
    function silenceInternalAppSpeech() {
      try {
        if (window.kidsDesk && typeof window.kidsDesk.stopSpeech === "function") {
          window.kidsDesk.stopSpeech();
        }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch(_se) {}
    }
    function pulseCardHighlight(el) {
      if (!el || !el.style) return;
      var prevOut = el.style.outline;
      var prevOff = el.style.outlineOffset;
      el.style.outline = "3.5px solid #f59e0b";
      el.style.outlineOffset = "2px";
      scheduleSub(function() {
        try { el.style.outline = prevOut || ""; el.style.outlineOffset = prevOff || ""; } catch(_e) {}
      }, 2200);
    }
    function applyHostPosition() {
      // Top-layer Launch Studio Presenter Orbie (#vdPresenterOrbieCanvas) renders Orbie above all modals with direct audio lip-sync!
      var host = document.getElementById("orbieTourPresenterBar");
      if (host) { host.classList.add("hidden"); host.style.display = "none"; }
      return;
      if (document.body && host.parentNode !== document.body) {
        try { document.body.appendChild(host); } catch(_ap) {}
      }
      host.classList.remove("hidden");
      var ctrls = host.querySelector(".orbie-tour-host-controls");
      if (ctrls) ctrls.style.display = "none";
      var cv = document.getElementById("orbieTourOrbCanvas");
      if (cv) {
        if (cv.width !== 256) { cv.width = 256; cv.height = 256; }
        cv.style.cssText = "width:154px!important;height:154px!important;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.38))!important;pointer-events:none!important;";
      }
      var p = dirState.pos || { xPct: 84, yPct: 80, scale: 0.86 };
      var sc = Math.max(0.68, Math.min(1.30, Number(p.scale) || 0.86));
      var xp = (typeof p.xPct === "number") ? p.xPct : 84;
      var yp = (typeof p.yPct === "number") ? p.yPct : 80;
      host.style.cssText = "position:fixed!important;left:" + xp + "%!important;top:" + yp + "%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%) scale(" + sc.toFixed(3) + ")!important;z-index:2147483640!important;pointer-events:none!important;background:transparent!important;border:none!important;box-shadow:none!important;display:flex!important;transition:left 0.34s ease,top 0.34s ease,transform 0.34s ease!important;";
    }
    function ensureDirectorOrbLoop() {
      if (dirState.rafStarted) return;
      dirState.rafStarted = true;
      var tick = function() {
        try {
          if (APP_ID === "kidsdesk" && window.KidsDeskOrb && typeof window.KidsDeskOrb.renderLivingOrb === "function") {
            var host = document.getElementById("orbieTourPresenterBar");
            var cv = document.getElementById("orbieTourOrbCanvas");
            if (host && cv) {
              if (host.classList.contains("hidden")) applyHostPosition();
              window.KidsDeskOrb.setExternalSpeaking(Boolean(dirState.speaking), Number(dirState.jaw) || 0, Number(dirState.round) || 0);
              var ctx = cv.getContext("2d");
              if (ctx) {
                ctx.clearRect(0, 0, cv.width, cv.height);
                window.KidsDeskOrb.renderLivingOrb(ctx, cv.width * 0.5, cv.height * 0.53, cv.width * 0.39);
              }
            }
          }
        } catch(_oe) {}
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    function resetKidsDeskToCleanDesk() {
      var desk = window.kidsDesk;
      if (!desk) return;
      silenceInternalAppSpeech();
      window.__KD_TOUR_ACTIVE__ = true;
      try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
      try { if (desk.bookMakerApi && desk.bookMakerApi.closeToDesk) desk.bookMakerApi.closeToDesk(); } catch(_e) {}
      try { if (desk.libraryApi && desk.libraryApi.closeToDesk) desk.libraryApi.closeToDesk(); } catch(_e) {}
      ["KidsDeskOrbiesMath", "KidsDeskPacks", "KidsDeskPackMyDesk", "KidsDeskSpellerCalc", "KidsDeskMeetJosh", "KidsDeskShareLink", "KidsDeskOrbieGames"].forEach(function(k) {
        try { if (window[k] && typeof window[k].close === "function") window[k].close(); } catch(_ce) {}
      });
      try { if (window.KidsDeskOrb && window.KidsDeskOrb.discardAndCloseEditorQuietly) window.KidsDeskOrb.discardAndCloseEditorQuietly(); } catch(_oe) {}
      [
        "nameTagModal", "parentModal", "studioHookModal", "hamburgerBackdrop",
        "fdInsertPopover", "fdStudioPopover", "fdLandscapePhotoModal", "fdOrientChooserOverlay",
        "fdOrbieDrawCatalogModal", "gameBoxModal", "freeDrawModal", "homeworkModal",
        "calculatorModal", "bookMakerModal", "orbieSpellerCalcModal", "kdOrbieGameCartridgeModal",
        "orbiesMathModal", "packMyDeskModal", "rewardClipboardModal", "orbieVoicePermissionGate",
        "orbiePermGate", "orbieFollowupGate", "bookshelfModal"
      ].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.classList.add("hidden");
      });
      var smartMic = document.getElementById("kdSmartMicPromptModal");
      if (smartMic) smartMic.style.display = "none";
      dirState.paintRocketDrawn = false;
      document.body.classList.remove("kd-studio-modal-open");
      try { window.dispatchEvent(new Event("resize")); } catch(_rz) {}
    }

    window.__hubPrewarmBitmaps = window.__hubPrewarmBitmaps || [];
    function preloadImgPromise(src) {
      return new Promise(function(resolve) {
        if (!src) { resolve(); return; }
        var im = new Image();
        im.decoding = "sync";
        window.__hubPrewarmBitmaps.push(im);
        var done = false;
        var finish = function() {
          if (done) return;
          done = true;
          resolve();
        };
        setTimeout(finish, 2400);
        im.onload = function() {
          if (im.decode) im.decode().then(finish).catch(finish);
          else finish();
        };
        im.onerror = finish;
        im.src = src;
      });
    }

    function prewarmStudioVisualAssets() {
      return new Promise(function(resolve) {
        var settled = false;
        var finishWarm = function() {
          if (settled) return;
          settled = true;
          dirState.assetsReady = true;
          resolve();
        };
        setTimeout(finishWarm, 3000);

        if (APP_ID === "kidsdesk") {
          var waitKd = function(tries) {
            if (!window.kidsDesk || !window.KidsDeskOrb) {
              if (tries < 20) setTimeout(function() { waitKd(tries + 1); }, 110);
              else finishWarm();
              return;
            }
            var urls = [
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-workshopPort.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-workshopLand.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-addsubPort.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-addsubLand.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-muldivPort.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-muldivLand.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-soundsPort.webp",
              "https://kidsdesk.alongwithyou.app/api/kids/r2-media/core-art/math-soundsLand.webp",
              "/api/kids/r2-media/core-art/style-free_cutout.webp",
              "/api/kids/r2-media/core-art/fv-world-treehouse.webp",
              "/api/kids/r2-media/core-art/fv-world-volcano.webp",
              "/api/kids/r2-media/core-art/fv-world-ocean.webp",
              "/api/kids/r2-media/core-art/fv-world-space.webp",
              "/api/kids/r2-media/core-art/fv-world-forest.webp",
              "/api/kids/r2-media/core-art/fv-world-bakery.webp",
              "/api/kids/r2-media/core-art/fv-world-castle.webp",
              "/api/kids/r2-media/core-art/fv-world-skatepark.webp",
              "/api/kids/r2-media/core-art/dd-08.webp",
              "/api/kids/r2-media/core-art/dd-00.webp",
              "/api/kids/r2-media/core-art/dd-01.webp",
              "/api/kids/r2-media/core-art/dd-02.webp",
              "/api/kids/r2-media/core-art/sleepy-strawberries-cover.webp",
              "/api/kids/r2-media/core-art/living-soil-seed-cover.webp",
              "/api/kids/r2-media/core-art/living-soil-seed-01.webp"
            ];
            if (window.ORBIE_MATH_BGS) {
              Object.keys(window.ORBIE_MATH_BGS).forEach(function(k) {
                if (window.ORBIE_MATH_BGS[k] && urls.indexOf(window.ORBIE_MATH_BGS[k]) === -1) {
                  urls.push(window.ORBIE_MATH_BGS[k]);
                }
              });
            }
            Promise.all(urls.map(preloadImgPromise)).then(function() {
              setTimeout(finishWarm, 40);
            }).catch(finishWarm);
          };
          waitKd(0);
          return;
        }

        if (APP_ID === "playrug") {
          var waitPr = function(tries) {
            var prApp = window.__playRugApp;
            if (!prApp) {
              if (tries < 22) setTimeout(function() { waitPr(tries + 1); }, 110);
              else finishWarm();
              return;
            }
            // Trigger playrug-books.bin & playrug-assets.bin background unpack quietly (only when no cue is already active)!
            if (!dirState.hasRunCue) try {
              var frM = document.getElementById("firstReadersModal");
              var prevD = frM ? frM.style.visibility : "";
              if (frM) frM.style.visibility = "hidden";
              if (prApp.openFirstReadersModal) prApp.openFirstReadersModal();
              if (prApp.FR_BOOKS && prApp.FR_BOOKS[0] && prApp.openFrBook) prApp.openFrBook(prApp.FR_BOOKS[0]);
              if (prApp.closeFirstReadersModal) prApp.closeFirstReadersModal();
              if (frM) { frM.classList.add("hidden"); frM.style.visibility = prevD || ""; }
            } catch(_prw) {}
            var pollBooks = function(btries) {
              var bMap = window.PLAYRUG_BOOK_IMGS;
              if ((bMap && Object.keys(bMap).length > 10) || btries >= 22) {
                finishWarm();
                return;
              }
              setTimeout(function() { pollBooks(btries + 1); }, 95);
            };
            pollBooks(0);
          };
          waitPr(0);
          return;
        }

        setTimeout(finishWarm, 320);
      });
    }

    function runDirectorCue(cue, arg) {
      dirState.hasRunCue = true;
      clearSubTimers();
      if (APP_ID === "kidsdesk") {
        var desk = window.kidsDesk;
        if (!desk) return false;
        window.__KD_TOUR_ACTIVE__ = true;
        silenceInternalAppSpeech();
        ensureDirectorOrbLoop();
        applyHostPosition();

        // Permanently suppress any re-mounted internal mini-Orbie buttons or reader Orbie Read pills
        try {
          var strayOrbs = document.querySelectorAll(".global-orbie-header-btn, #kdBmMiniHeaderOrb, #bsReaderOrbieActions, .bs-reader-orbie-dock, #bsOrbieTapTarget");
          for (var soi = 0; soi < strayOrbs.length; soi++) {
            strayOrbs[soi].style.setProperty("display", "none", "important");
          }
        } catch(_soe) {}

        if (cue === "kd_reset_desk") {
          resetKidsDeskToCleanDesk();
          // Keep the brass magnifying glass parked calmly at its natural desk rest spot until kd_grab_glass / kd_glide_prop fires!
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_rg) {}
          return true;
        }
        if (cue === "kd_grab_glass") {
          if (desk.glideMagnifyingGlassTo) desk.glideMagnifyingGlassTo("glassRest", 180);
          return true;
        }
        if (cue === "kd_glide_prop") {
          var targetProp = String(arg || "openBook");
          if (targetProp === "bookshelf") targetProp = "smallBook";
          if (desk.glideMagnifyingGlassTo) desk.glideMagnifyingGlassTo(targetProp, 620);
          return true;
        }
        if (cue === "kd_bm_choose_tier") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          resetKidsDeskToCleanDesk();
          if (desk.bookMakerApi && desk.bookMakerApi.openPagePickerQuietly) desk.bookMakerApi.openPagePickerQuietly("choose_tier");
          else desk.launchStudio("bookmaker");
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_bm_free_kind") {
          if (desk.bookMakerApi && desk.bookMakerApi.openPagePickerQuietly) desk.bookMakerApi.openPagePickerQuietly(2);
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_bm_styles_overview") {
          if (desk.bookMakerApi && desk.bookMakerApi.openPagePickerQuietly) {
            desk.bookMakerApi.openPagePickerQuietly(0);
            var backSec = document.querySelector('[data-bm-gal-filter="sections"]');
            if (backSec) backSec.click();
          }
          silenceInternalAppSpeech();
          startMotionRaf(function(dt, el) {
            var sc = document.querySelector("#bookMakerModal .hd-prose-scroll, #bookMakerModal [style*='overflow']");
            if (sc && sc.scrollHeight > sc.clientHeight + 20) {
              sc.scrollTop = (Math.sin(el * 0.85 - 1.2) * 0.5 + 0.5) * Math.min(220, sc.scrollHeight - sc.clientHeight);
            }
          });
          return true;
        }
        if (cue === "kd_bm_style_section") {
          if (desk.bookMakerApi && !desk.bookMakerApi.isActive()) desk.bookMakerApi.openPagePickerQuietly(0);
          var backBtn = document.querySelector('[data-bm-gal-filter="sections"]');
          if (backBtn) backBtn.click();
          scheduleSub(function() {
            var secBtn = document.querySelector('[data-bm-gal-filter="' + String(arg || "sec_classic") + '"]');
            if (secBtn) secBtn.click();
            silenceInternalAppSpeech();
          }, 90);
          return true;
        }
        if (cue === "kd_bm_custom_hero") {
          if (desk.bookMakerApi && desk.bookMakerApi.openPagePickerQuietly) desk.bookMakerApi.openPagePickerQuietly("paid_method");
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_bm_paid_tier") {
          if (desk.bookMakerApi && desk.bookMakerApi.openPagePickerQuietly) {
            desk.bookMakerApi.openPagePickerQuietly("paid_tier");
          }
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_reading_corner_basket") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          resetKidsDeskToCleanDesk();
          desk.launchStudio("bookshelf");
          silenceInternalAppSpeech();
          scheduleSub(function() {
            var plushLayer = document.getElementById("kdWickerBasketLayer") || document.getElementById("kdBasketPlushSpriteImg") || document.getElementById("bsReadingCornerPlushLayer") || document.getElementById("bsPlushBasketBtn");
            if (plushLayer) pulseCardHighlight(plushLayer);
          }, 220);
          return true;
        }
        if (cue === "kd_teddy_pick_free") {
          var pmT = document.getElementById("parentModal");
          if (!pmT || pmT.classList.contains("hidden")) {
            if (typeof desk.openParentModal === "function") desk.openParentModal({ skipPinGate: true });
          }
          scheduleSub(function() {
            var tbT = document.querySelector('#kdParentTabsBar [data-ptab-btn="tools"]');
            if (tbT) tbT.click();
            var tCard = document.getElementById("kdParentTeddyMakerCard");
            if (tCard && tCard.scrollIntoView) tCard.scrollIntoView({ behavior: "smooth", block: "start" });
            var grid = document.getElementById("kdFreePlushGrid");
            if (grid) {
              var btns = grid.querySelectorAll("button");
              var pick = btns[arg != null ? Number(arg) : 3] || btns[0];
              if (pick) { try { pick.click(); pulseCardHighlight(pick); } catch(_e) {} }
            }
          }, 100);
          return true;
        }
        if (cue === "kd_teddy_home_demo") {
          var nmIn = document.getElementById("kdHomePlushNameInput");
          var notesIn = document.getElementById("kdHomePlushNotesInput");
          if (nmIn) {
            nmIn.value = "Barnaby";
            if (nmIn.scrollIntoView) nmIn.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          if (notesIn) {
            notesIn.value = "Tiny stitched patch on right paw & faded blue ribbon";
            pulseCardHighlight(notesIn);
          } else if (nmIn) {
            pulseCardHighlight(nmIn);
          }
          return true;
        }
        if (cue === "kd_library_shelf") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          resetKidsDeskToCleanDesk();
          desk.launchStudio("bookshelf");
          var po0 = document.getElementById("bsPulloutOverlay");
          if (po0) po0.classList.add("hidden");
          silenceInternalAppSpeech();
          scheduleSub(function() {
            var cab = document.getElementById("bsCabinetHitbox");
            if (cab) cab.click();
            var po1 = document.getElementById("bsPulloutOverlay");
            if (po1) po1.classList.add("hidden");
            var sc = document.getElementById("bsZoomedBookcaseScroller");
            if (sc) {
              sc.classList.remove("is-bookcase-zoom-enter");
              sc.scrollTop = 148;
            }
          }, 620);
          return true;
        }
        if (cue === "kd_library_open_book") {
          if (!document.querySelector("#bookshelfModal:not(.hidden)")) desk.launchStudio("bookshelf");
          if (desk.libraryApi && desk.libraryApi.pullBookById) {
            desk.libraryApi.pullBookById(String(arg || "bird-of-paradise"));
          }
          if (desk.libraryApi && desk.libraryApi.openPulledBookQuietly) {
            desk.libraryApi.openPulledBookQuietly();
          }
          var poHide = document.getElementById("bsPulloutOverlay");
          if (poHide) poHide.classList.add("hidden");
          if (desk.libraryApi && desk.libraryApi.nextPage) {
            desk.libraryApi.nextPage();
          }
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_library_next_page") {
          if (desk.libraryApi && typeof desk.libraryApi.nextPage === "function") desk.libraryApi.nextPage();
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_parent_open_tab") {
          resetKidsDeskToCleanDesk();
          if (typeof desk.openParentModal === "function") desk.openParentModal({ skipPinGate: true });
          scheduleSub(function() {
            var tb = document.querySelector('#kdParentTabsBar [data-ptab-btn="' + String(arg || "talk") + '"]');
            if (tb) tb.click();
            Array.from(document.querySelectorAll("#parentModal div")).forEach(function(d){ if (d.textContent && d.textContent.indexOf("Meet Our Custom Orbie!") !== -1 && d.offsetHeight > 60 && d.offsetHeight < 340) d.style.display = "none"; });
          }, 80);
          return true;
        }
        if (cue === "kd_parent_scroll_card") {
          var pm = document.getElementById("parentModal");
          if (!pm || pm.classList.contains("hidden")) {
            resetKidsDeskToCleanDesk();
            if (typeof desk.openParentModal === "function") desk.openParentModal({ skipPinGate: true });
          }
          scheduleSub(function() {
            var target = document.getElementById(String(arg || ""));
            if (target) {
              var reqTab = target.getAttribute("data-parent-tab") || (target.closest("[data-parent-tab]") && target.closest("[data-parent-tab]").getAttribute("data-parent-tab"));
              if (reqTab) {
                var tb = document.querySelector('#kdParentTabsBar [data-ptab-btn="' + reqTab + '"]');
                if (tb) tb.click();
              }
              if (target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "center" });
              pulseCardHighlight(target);
            }
          }, 100);
          return true;
        }
        if (cue === "kd_pack_offline") {
          resetKidsDeskToCleanDesk();
          if (window.KidsDeskPackMyDesk && typeof window.KidsDeskPackMyDesk.open === "function") {
            window.KidsDeskPackMyDesk.open(String(arg || "grades"));
            scheduleSub(function() {
              var tab = document.querySelector('#packMyDeskModal [data-pmd-tab="' + String(arg || "grades") + '"]');
              if (tab) tab.click();
            }, 90);
          }
          return true;
        }
        if (cue === "kd_lesson_packs") {
          resetKidsDeskToCleanDesk();
          if (String(arg || "") === "free-clock") {
            desk.launchStudio("clockmachine");
            silenceInternalAppSpeech();
            return true;
          }
          if (window.KidsDeskPacks && typeof window.KidsDeskPacks.open === "function") {
            window.KidsDeskPacks.open(String(arg || "free"));
          }
          silenceInternalAppSpeech();
          startMotionRaf(function(dt, el) {
            var sc = document.querySelector("#kdPacksStudioModal [style*='overflow'], #kdPacksStudioModal .pmd-cards-grid");
            if (sc && sc.scrollHeight > sc.clientHeight + 16) {
              sc.scrollTop = (0.5 - 0.5 * Math.cos(el * 0.9)) * Math.min(200, sc.scrollHeight - sc.clientHeight);
            }
          });
          return true;
        }
        if (cue === "kd_math_machine") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          if (!document.getElementById("orbiesMathModal") || document.getElementById("orbiesMathModal").classList.contains("hidden")) {
            resetKidsDeskToCleanDesk();
            if (window.KidsDeskOrbiesMath && typeof window.KidsDeskOrbiesMath.openQuietly === "function") {
              window.KidsDeskOrbiesMath.openQuietly();
            }
          }
          var mKey = String(arg || "machine:addsub");
          if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.launchGame) {
            window.KidsDeskOrbiesMath.launchGame(mKey);
          }
          silenceInternalAppSpeech();
          // Trigger continuous real live physics on the wooden machine so parents watch actual fractions rock into balance & Orbies catapult!
          if (mKey === "machine:fractions" && window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.demoFractionScaleQuietly) {
            scheduleSub(function() {
              window.KidsDeskOrbiesMath.demoFractionScaleQuietly();
              silenceInternalAppSpeech();
            }, 100);
            scheduleIntervalSub(function() {
              window.KidsDeskOrbiesMath.demoFractionScaleQuietly();
              silenceInternalAppSpeech();
            }, 3400);
          } else if ((mKey === "machine:addsub" || mKey === "machine:muldiv") && window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.demoCatapultLaunchQuietly) {
            var cKind = (mKey === "machine:muldiv") ? "muldiv" : "addsub";
            var runCatCycle = function() {
              window.KidsDeskOrbiesMath.demoCatapultLaunchQuietly(cKind, false);
              silenceInternalAppSpeech();
              scheduleSub(function() {
                window.KidsDeskOrbiesMath.demoCatapultLaunchQuietly(cKind, true);
                silenceInternalAppSpeech();
              }, 580);
            };
            scheduleSub(runCatCycle, 100);
            scheduleIntervalSub(runCatCycle, 2500);
          }
          return true;
        }
        if (cue === "kd_fraction_slicer") {
          if (!document.getElementById("orbiesMathModal") || document.getElementById("orbiesMathModal").classList.contains("hidden")) {
            resetKidsDeskToCleanDesk();
            if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.openQuietly) window.KidsDeskOrbiesMath.openQuietly();
          }
          if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.launchGame) {
            window.KidsDeskOrbiesMath.launchGame("slice:split_fill");
          }
          silenceInternalAppSpeech();
          scheduleSub(function() {
            if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.demoSliceWholeQuietly) {
              window.KidsDeskOrbiesMath.demoSliceWholeQuietly();
            }
          }, 480);
          return true;
        }
        if (cue === "kd_sound_blending") {
          if (!document.getElementById("orbiesMathModal") || document.getElementById("orbiesMathModal").classList.contains("hidden")) {
            resetKidsDeskToCleanDesk();
            if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.openQuietly) window.KidsDeskOrbiesMath.openQuietly();
          }
          if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.launchGame) {
            window.KidsDeskOrbiesMath.launchGame("spell:sounds_make");
          }
          silenceInternalAppSpeech();
          if (window.KidsDeskOrbiesMath && window.KidsDeskOrbiesMath.demoSoundBlendingTourStep) {
            window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("reset");
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("seat", 0); silenceInternalAppSpeech(); }, 220);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("seat", 1); silenceInternalAppSpeech(); }, 540);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("seat", 2); silenceInternalAppSpeech(); }, 860);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("light", 0); silenceInternalAppSpeech(); }, 1220);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("light", 1); silenceInternalAppSpeech(); }, 1500);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("light", 2); silenceInternalAppSpeech(); }, 1780);
            scheduleSub(function() { window.KidsDeskOrbiesMath.demoSoundBlendingTourStep("roll"); silenceInternalAppSpeech(); }, 2100);
          }
          return true;
        }
        if (cue === "kd_speller_blocks") {
          resetKidsDeskToCleanDesk();
          if (window.KidsDeskSpellerCalc && window.KidsDeskSpellerCalc.open) {
            window.KidsDeskSpellerCalc.open("speller");
            scheduleSub(function() {
              if (window.KidsDeskSpellerCalc.demoSpellWordQuietly) window.KidsDeskSpellerCalc.demoSpellWordQuietly(String(arg || "SHIP"));
              silenceInternalAppSpeech();
            }, 420);
          }
          return true;
        }
        if (cue === "kd_solar_calc") {
          resetKidsDeskToCleanDesk();
          var eqPairs = [[124, "+", 132], [213, "+", 142], [152, "+", 134]];
          var eqIdx = 0;
          if (window.KidsDeskSpellerCalc && window.KidsDeskSpellerCalc.openDemoQuietly) {
            window.KidsDeskSpellerCalc.openDemoQuietly(124, "+", 132);
            scheduleSub(function() {
              if (window.KidsDeskSpellerCalc && window.KidsDeskSpellerCalc.openDemoQuietly) {
                window.KidsDeskSpellerCalc.openDemoQuietly(124, "+", 132);
              }
              silenceInternalAppSpeech();
            }, 320);
            scheduleIntervalSub(function() {
              eqIdx = (eqIdx + 1) % eqPairs.length;
              var ep = eqPairs[eqIdx];
              if (window.KidsDeskSpellerCalc && window.KidsDeskSpellerCalc.openDemoQuietly) {
                window.KidsDeskSpellerCalc.openDemoQuietly(ep[0], ep[1], ep[2]);
              }
              silenceInternalAppSpeech();
            }, 2600);
          } else if (desk.homeworkApi && desk.homeworkApi.demoCalculatorEquationQuietly) {
            desk.homeworkApi.demoCalculatorEquationQuietly(124, "+", 132);
          }
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_paint_open" || cue === "kd_paint_crayon_brush" || cue === "kd_paint_mag_lens" || cue === "kd_paint_zoom_fill" || cue === "kd_paint_zoom") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          if (!document.querySelector("#freeDrawModal:not(.hidden)")) {
            resetKidsDeskToCleanDesk();
            desk.launchStudio("freedraw");
          }
          var chOv = document.getElementById("fdOrientChooserOverlay");
          if (chOv) chOv.classList.add("hidden");
          silenceInternalAppSpeech();

          var ensurePaintDemoBanner = function(textStr) {
            var bw = document.getElementById("fdBoardWrap") || document.getElementById("freeDrawModal");
            if (!bw) return;
            var pill = document.getElementById("kdStudioPaintDemoPill");
            if (!pill) {
              pill = document.createElement("div");
              pill.id = "kdStudioPaintDemoPill";
              pill.style.cssText = "position:absolute;left:50%;top:54px;transform:translateX(-50%);z-index:55;background:rgba(24,49,36,0.94);color:#fef9c3;border:2px solid #f59e0b;border-radius:999px;padding:6px 15px;font:800 13px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,0.28);white-space:nowrap;pointer-events:none;";
              bw.appendChild(pill);
            }
            pill.textContent = textStr;
            pill.style.display = textStr ? "inline-flex" : "none";
          };

          var drawWaxAndBrushStrokes = function(fillSpotsToo) {
            var pCv = document.getElementById("fdPaintCanvas");
            if (!pCv) return;
            var ctx = pCv.getContext("2d");
            var W = pCv.width, H = pCv.height;
            ctx.clearRect(0, 0, W, H);
            var r = Math.min(W, H) * 0.33;
            var sc = Math.max(76, r * 1.18);
            var cx = W * 0.5, cy = H * 0.5;
            var seed = 29;
            var rnd = function() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

            // 1) Watercolor Paintbrush: soft radial washes across sky, meadow, and lower butterfly wings!
            var paintWashPoints = function(pts, hex, radPx, alphaVal) {
              for (var i = 0; i < pts.length - 1; i++) {
                var x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i+1][0], y1 = pts[i+1][1];
                var steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5));
                for (var s = 0; s <= steps; s++) {
                  var px = x0 + (x1 - x0) * (s / steps), py = y0 + (y1 - y0) * (s / steps);
                  var rg = ctx.createRadialGradient(px, py, radPx * 0.12, px, py, radPx);
                  rg.addColorStop(0, hex);
                  rg.addColorStop(1, "rgba(255,255,255,0)");
                  ctx.save(); ctx.globalAlpha = alphaVal || 0.24; ctx.fillStyle = rg;
                  ctx.beginPath(); ctx.arc(px, py, radPx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
                }
              }
            };
            // Sky & grass watercolor washes
            paintWashPoints([[W*0.14, cy - sc*0.98], [W*0.50, cy - sc*1.04], [W*0.86, cy - sc*0.96]], "#38bdf8", sc*0.20, 0.22);
            paintWashPoints([[W*0.16, cy + sc*0.96], [W*0.50, cy + sc*1.02], [W*0.84, cy + sc*0.96]], "#4ade80", sc*0.19, 0.22);

            // Lower wings clipped watercolor wash (purple & teal paintbrush strokes neatly inside lower wings!)
            [-1, 1].forEach(function(sd) {
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(cx + sd * 0.30 * sc, cy + 0.28 * sc, 0.25 * sc, 0.21 * sc, -sd * 0.35, 0, Math.PI * 2);
              ctx.clip();
              paintWashPoints([
                [cx + sd * 0.14 * sc, cy + 0.16 * sc],
                [cx + sd * 0.32 * sc, cy + 0.28 * sc],
                [cx + sd * 0.46 * sc, cy + 0.38 * sc]
              ], "#a855f7", sc * 0.18, 0.36);
              paintWashPoints([
                [cx + sd * 0.20 * sc, cy + 0.36 * sc],
                [cx + sd * 0.42 * sc, cy + 0.20 * sc]
              ], "#38bdf8", sc * 0.15, 0.30);
              ctx.restore();
            });

            // 2) Wax Crayon: authentic grainy wax-crayon back-and-forth strokes inside upper wings & caterpillar body!
            var fillEllipseWaxCrayon = function(ecx, ecy, erx, ery, rot, hex, leaveSpotX, leaveSpotY, leaveSpotR) {
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(ecx, ecy, erx, ery, rot, 0, Math.PI * 2);
              ctx.clip();
              ctx.fillStyle = hex;
              for (var row = -ery; row <= ery; row += 5.5) {
                for (var col = -erx; col <= erx; col += 3.2) {
                  var wx = ecx + col * Math.cos(rot) - row * Math.sin(rot);
                  var wy = ecy + col * Math.sin(rot) + row * Math.cos(rot);
                  if (leaveSpotR && Math.hypot(wx - leaveSpotX, wy - leaveSpotY) < leaveSpotR) continue;
                  for (var g = 0; g < 5; g++) {
                    var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 4.2;
                    ctx.globalAlpha = 0.30 + rnd() * 0.42;
                    ctx.fillRect(wx + Math.cos(a) * d, wy + Math.sin(a) * d, 2.3, 2.3);
                  }
                }
              }
              ctx.restore();
            };

            [-1, 1].forEach(function(sd) {
              var spX = cx + sd * 0.40 * sc, spY = cy - 0.22 * sc;
              fillEllipseWaxCrayon(cx + sd * 0.38 * sc, cy - 0.22 * sc, 0.35 * sc, 0.27 * sc, sd * 0.35, "#e63946", spX, spY, 0.11 * sc);
              if (fillSpotsToo) {
                fillEllipseWaxCrayon(spX, spY, 0.105 * sc, 0.105 * sc, 0, "#facc15", 0, 0, 0);
                fillEllipseWaxCrayon(cx + sd * 0.30 * sc, cy + 0.28 * sc, 0.076 * sc, 0.076 * sc, 0, "#fde047", 0, 0, 0);
              }
            });
            fillEllipseWaxCrayon(cx, cy + 0.08 * sc, 0.095 * sc, 0.43 * sc, 0, "#22c55e", 0, 0, 0);
            fillEllipseWaxCrayon(cx, cy - 0.44 * sc, 0.122 * sc, 0.122 * sc, 0, "#fde047", 0, 0, 0);
          };

          var placeMagnifierCentered = function(nx, ny, openLens) {
            if (desk.paintApi && typeof desk.paintApi.moveMagnifierNormalized === "function") {
              desk.paintApi.moveMagnifierNormalized(nx, ny, openLens ? 1 : 0);
              return;
            }
            var bwEl = document.getElementById("fdBoardWrap");
            var ov = document.getElementById("fdBrassMagnifierOverlay");
            if (desk.paintApi && desk.paintApi.setMagnifierMode) desk.paintApi.setMagnifierMode(Boolean(openLens));
            if (bwEl && ov) {
              var rw = bwEl.clientWidth || 360, rh = bwEl.clientHeight || 520;
              ov.classList.remove("hidden");
              ov.classList.toggle("is-parked", !openLens);
              ov.style.left = Math.round(rw * nx) + "px";
              ov.style.top = Math.round(rh * ny) + "px";
            }
          };

          var ensureButterflyOutlineDrawn = function(animateNow) {
            if (!desk.paintApi) return;
            if (typeof window.__kdOrbieDrawAnimCancel === "function") window.__kdOrbieDrawAnimCancel(true);
            desk.paintApi.drawShapeCenter("butterfly", "#232323", { useLineLayer: true });
            if (!animateNow && typeof window.__kdOrbieDrawAnimCancel === "function") {
              window.__kdOrbieDrawAnimCancel(true);
            }
          };

          if (cue === "kd_paint_open") {
            if (desk.paintApi && desk.paintApi.clearAllUndoable) desk.paintApi.clearAllUndoable();
            if (desk.paintApi && desk.paintApi.resetZoom) desk.paintApi.resetZoom();
            if (desk.paintApi && desk.paintApi.setTool) desk.paintApi.setTool("crayon");
            if (desk.paintApi && desk.paintApi.setColor) desk.paintApi.setColor("#e63946");
            ensurePaintDemoBanner('\uD83C\uDFA4 "Orbie, draw a butterfly!"');
            ensureButterflyOutlineDrawn(true);
            placeMagnifierCentered(0.80, 0.14, false);
            dirState.paintRocketDrawn = true;
            return true;
          }

          if (!dirState.paintRocketDrawn) {
            if (desk.paintApi && desk.paintApi.clearAllUndoable) desk.paintApi.clearAllUndoable();
            ensureButterflyOutlineDrawn(false);
            dirState.paintRocketDrawn = true;
          } else if (typeof window.__kdOrbieDrawAnimCancel === "function") {
            window.__kdOrbieDrawAnimCancel(true);
          }

          if (cue === "kd_paint_crayon_brush") {
            if (desk.paintApi && desk.paintApi.resetZoom) desk.paintApi.resetZoom();
            ensureButterflyOutlineDrawn(false);
            drawWaxAndBrushStrokes(false);
            ensurePaintDemoBanner("\uD83D\uDD8D\uFE0F Wax Crayons + \uD83D\uDD8C\uFE0F Watercolor Paintbrush");
            if (desk.paintApi && desk.paintApi.setTool) desk.paintApi.setTool("crayon");
            if (desk.paintApi && desk.paintApi.setColor) desk.paintApi.setColor("#e63946");
            placeMagnifierCentered(0.80, 0.14, false);
            var toolFlip = false;
            scheduleIntervalSub(function() {
              toolFlip = !toolFlip;
              if (desk.paintApi && desk.paintApi.setTool) desk.paintApi.setTool(toolFlip ? "brush" : "crayon");
              if (desk.paintApi && desk.paintApi.setColor) desk.paintApi.setColor(toolFlip ? "#a855f7" : "#e63946");
            }, 650);
            startMotionRaf(function(dt, el) {
              var pCv = document.getElementById("fdPaintCanvas");
              if (!pCv) return false;
              var c = pCv.getContext("2d"), W = pCv.width, H = pCv.height;
              var px = W * (0.22 + 0.56 * (0.5 + 0.5 * Math.sin(el * 2.1)));
              var py = H * (0.22 + 0.04 * Math.cos(el * 3.4));
              var rg = c.createRadialGradient(px, py, 3, px, py, 22);
              rg.addColorStop(0, "rgba(56,189,248,0.08)");
              rg.addColorStop(1, "rgba(56,189,248,0)");
              c.fillStyle = rg; c.beginPath(); c.arc(px, py, 22, 0, Math.PI * 2); c.fill();
            });
            return true;
          }

          if (cue === "kd_paint_mag_lens") {
            if (desk.paintApi && desk.paintApi.resetZoom) desk.paintApi.resetZoom();
            ensureButterflyOutlineDrawn(false);
            drawWaxAndBrushStrokes(true);
            if (desk.paintApi && desk.paintApi.setTool) desk.paintApi.setTool("crayon");
            if (desk.paintApi && desk.paintApi.setColor) desk.paintApi.setColor("#eab308");
            ensurePaintDemoBanner("\uD83D\uDD0D Drag Brass Magnifying Glass Over Tiny Details");
            placeMagnifierCentered(0.64, 0.43, true);
            startMotionRaf(function(dt, el) {
              var nx = 0.52 + Math.cos(el * 1.65) * 0.14;
              var ny = 0.44 + Math.sin(el * 2.2) * 0.08;
              placeMagnifierCentered(nx, ny, true);
            });
            return true;
          }

          if (cue === "kd_paint_zoom_fill" || cue === "kd_paint_zoom") {
            if (desk.paintApi && desk.paintApi.resetZoom) desk.paintApi.resetZoom();
            ensureButterflyOutlineDrawn(false);
            drawWaxAndBrushStrokes(true);
            ensurePaintDemoBanner("\uD83D\uDD0D 2x Magnified Close-Up Coloring");
            if (desk.paintApi && desk.paintApi.setTool) desk.paintApi.setTool("crayon");
            if (desk.paintApi && desk.paintApi.setColor) desk.paintApi.setColor("#eab308");
            placeMagnifierCentered(0.62, 0.44, true);
            if (desk.paintApi && desk.paintApi.zoomStepIn) {
              desk.paintApi.zoomStepIn(0.62, 0.44);
              if (desk.paintApi.getZoomLevel && desk.paintApi.getZoomLevel() < 1.3) {
                desk.paintApi.zoomStepIn(0.62, 0.44);
              }
            }
            startMotionRaf(function(dt, el) {
              var nx = 0.56 + Math.cos(el * 1.5) * 0.08;
              var ny = 0.46 + Math.sin(el * 1.9) * 0.06;
              placeMagnifierCentered(nx, ny, true);
            });
            return true;
          }
          return true;
        }
        if (cue === "kd_crossword") {
          resetKidsDeskToCleanDesk();
          desk.launchStudio("crossword");
          silenceInternalAppSpeech();
          return true;
        }
        if (cue === "kd_nametag") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          resetKidsDeskToCleanDesk();
          if (desk.openNameTagModal) desk.openNameTagModal();
          return true;
        }
        if (cue === "kd_share_link") {
          if (window.KidsDeskShareLink && window.KidsDeskShareLink.openQuietly) window.KidsDeskShareLink.openQuietly();
          return true;
        }
        if (cue === "kd_draw_orbie") {
          resetKidsDeskToCleanDesk();
          if (window.KidsDeskOrb && window.KidsDeskOrb.openEditor) window.KidsDeskOrb.openEditor("mouth");
          var tabs = ["eyes", "mouth", "color", "extras"];
          var tIdx = 0;
          scheduleIntervalSub(function() {
            tIdx = (tIdx + 1) % tabs.length;
            if (window.KidsDeskOrb && window.KidsDeskOrb.openEditor) window.KidsDeskOrb.openEditor(tabs[tIdx]);
          }, 950);
          return true;
        }
        if (cue === "kd_gamebox") {
          try { if (desk.releaseTourMagnifyingGlass) desk.releaseTourMagnifyingGlass(); } catch(_e) {}
          resetKidsDeskToCleanDesk();
          desk.launchStudio("gamebox");
          silenceInternalAppSpeech();
          scheduleSub(function() {
            if (desk.gameBoxApi && desk.gameBoxApi.switchShelf) desk.gameBoxApi.switchShelf(String(arg || "learning"));
          }, 260);
          return true;
        }
        if (cue === "kd_homework_curiosity") {
          resetKidsDeskToCleanDesk();
          if (desk.homeworkApi && desk.homeworkApi.showDemoMathProblemQuietly) {
            desk.homeworkApi.showDemoMathProblemQuietly();
          }
          silenceInternalAppSpeech();
          return true;
        }
        return false;
      }

      if (APP_ID === "playrug") {
        var pr = window.__playRugApp;
        var quietPlayRugAudio = function() {
          try {
            if (pr && pr.state) {
              pr.state.soundOn = false;
              pr.state.playInputMode = "touch";
            }
            if (window.speechSynthesis) window.speechSynthesis.cancel();
          } catch(_qe) {}
        };
        quietPlayRugAudio();

        var computePrBoardRect = function() {
          var W = window.innerWidth || 390, H = window.innerHeight || 690;
          var isP = H > W * 1.05;
          var topPad = (W <= 560) ? 82 : (isP ? 64 : Math.max(56, Math.min(96, H * 0.12)));
          var padX = isP ? Math.max(10, Math.min(22, W * 0.032)) : Math.max(84, Math.min(152, W * 0.115));
          var padBot = isP ? 96 : Math.max(34, Math.min(84, H * 0.105));
          return {
            x: padX,
            y: topPad,
            w: W - padX * 2,
            h: H - topPad - padBot,
            cx: W * 0.5,
            cy: topPad + (H - topPad - padBot) * 0.5,
            isPortrait: isP
          };
        };

        var closePrModals = function(keepActiveGame) {
          quietPlayRugAudio();
          try { if (window.__PR_SECRET_SONG__ && window.__PR_SECRET_SONG__.active) window.__PR_SECRET_SONG__.closeAndPretendNeverHappened(true); } catch(_e) {}
          try { if (pr && pr.frState && pr.frState.isOpen && typeof pr.closeFirstReadersModal === "function") pr.closeFirstReadersModal(); } catch(_fre) {}
          ["firstReadersModal", "allToysModal", "talkAboutModal", "wallArtZoomModal", "nameModal", "drawOrbieModal", "gameModal"].forEach(function(mid) {
            var el = document.getElementById(mid);
            if (el) el.classList.add("hidden");
          });
          var pModal = document.getElementById("prOneTimePermModal");
          if (pModal) pModal.style.display = "none";
          if (!keepActiveGame && pr) {
            if (typeof pr.returnToRug === "function") {
              try { pr.returnToRug(); } catch(_rte) {}
            } else if (pr.state && pr.state.mode !== "rug") {
              pr.state.mode = "rug";
              pr.state.activeGameId = "";
              var gHud = document.getElementById("gameHud");
              var rHud = document.getElementById("rugHud");
              if (gHud) gHud.classList.add("hidden");
              if (rHud) rHud.classList.remove("hidden");
            }
            quietPlayRugAudio();
          }
        };

        var startLivePlayRugGameAction = function(gid) {
          if (!pr || !pr.GAME_HANDLERS || !pr.G) return;
          quietPlayRugAudio();
          var G = pr.G;
          var h = pr.GAME_HANDLERS[gid];
          if (!h) return;

          if (gid === "firefly_jar") {
            // Hold a calm glowing finger over the twilight pond so fireflies gather in a golden aura & swoop ONE-BY-ONE into the glass jar!
            var b0 = computePrBoardRect();
            G.fingerDown = true;
            G.fingerX = b0.cx;
            G.fingerY = b0.y + b0.h * 0.36;
            G.prevFingerX = G.fingerX;
            G.prevFingerY = G.fingerY;
            G.stillTime = 0.72;
            // Launch immediate mid-flight fireflies arcing into the jar right away while several already glow inside!
            if (Array.isArray(G.bugs)) {
              for (var fi = 0; fi < G.bugs.length; fi++) {
                var fb = G.bugs[fi];
                if (fi < 4) {
                  fb.state = "in_jar";
                  fb.glow = 0.92;
                } else if (fi < 7) {
                  fb.state = "returning";
                  fb.emergeU = (fi - 4) * 0.28 + 0.14;
                  fb.startX = b0.x + (0.20 + (fi - 4) * 0.28) * b0.w;
                  fb.startY = b0.y + (0.26 + (fi - 4) * 0.08) * b0.h;
                  fb.glow = 1.0;
                } else {
                  fb.state = "flying";
                  fb.glow = 0.95;
                }
              }
              G.jarBounce = 0.95;
            }
            startMotionRaf(function(dt, el) {
              if (pr.state.activeGameId !== "firefly_jar") return false;
              var b = computePrBoardRect();
              G.fingerDown = true;
              G.fingerX = b.cx + Math.sin(el * 0.75) * 16;
              G.fingerY = b.y + b.h * 0.36 + Math.cos(el * 0.95) * 9;
              G.prevFingerX = G.fingerX;
              G.prevFingerY = G.fingerY;
              G.fingerVel = 0;
              G.stillTime = Math.max(0.65, G.stillTime + dt);
            });
            scheduleIntervalSub(function() {
              if (pr.state.activeGameId !== "firefly_jar" || !Array.isArray(G.bugs)) return;
              var b = computePrBoardRect();
              var flying = G.bugs.filter(function(f) { return f.state === "flying"; });
              if (flying.length > 0) {
                var pick = flying[0];
                pick.state = "returning";
                pick.emergeU = 0;
                pick.startX = b.x + pick.u * b.w;
                pick.startY = b.y + pick.v * b.h;
                G.jarBounce = 0.92;
              } else if (h.releaseFromJar) {
                h.releaseFromJar(b);
              }
            }, 460);
            return;
          }

          if (gid === "orbie_mixing_pot") {
            // Hop two primary color Orbies into the copper pot -> Venn overlap & taffy swirl -> POP into Orange, Green, Purple!
            var colorPairs = [["red", "yellow"], ["blue", "yellow"], ["red", "blue"]];
            var pairIdx = 0;
            var runMixPair = function(firstBoot) {
              if (pr.state.activeGameId !== "orbie_mixing_pot") return;
              var pair = colorPairs[pairIdx % colorPairs.length];
              pairIdx++;
              h.init();
              var b = computePrBoardRect();
              var L = h.getPrimaryPositions(b);
              var c1 = pair[0], c2 = pair[1];
              if (firstBoot) {
                if (L && L.coords && L.coords[c1]) h.putOrbieInPot(c1, L.coords[c1].x, L.coords[c1].y, false);
                if (L && L.coords && L.coords[c2]) h.putOrbieInPot(c2, L.coords[c2].x, L.coords[c2].y, true);
              } else {
                if (L && L.coords && L.coords[c1]) h.putOrbieInPot(c1, L.coords[c1].x, L.coords[c1].y, true);
                scheduleSub(function() {
                  if (pr.state.activeGameId !== "orbie_mixing_pot") return;
                  var b2 = computePrBoardRect();
                  var L2 = h.getPrimaryPositions(b2);
                  if (L2 && L2.coords && L2.coords[c2]) h.putOrbieInPot(c2, L2.coords[c2].x, L2.coords[c2].y, true);
                }, 360);
              }
            };
            runMixPair(true);
            scheduleIntervalSub(function() { runMixPair(false); }, 3350);
            return;
          }

          if (gid === "sand_draw") {
            // Live finger tracing sunlit letter grooves & seashells in warm golden beach sand with flying sand grains!
            var bInit = computePrBoardRect();
            var bxInit = h.getBox ? h.getBox(bInit) : bInit;
            if (h.ensureBuffer) h.ensureBuffer(bxInit);
            G.traceOn = true;
            G.tool = 0;
            if (h.prepareTraceGlyph) h.prepareTraceGlyph();
            if (h.resetSand) h.resetSand();
            var flatPts = [];
            (G.traceSmoothStrokes || []).forEach(function(st) {
              st.forEach(function(uv, idx) {
                flatPts.push({ u: uv[0], v: uv[1], penDown: idx > 0 });
              });
            });
            if (!flatPts.length) {
              for (var a = 0; a <= 60; a++) {
                var th = (a / 60) * Math.PI * 2.5;
                var rr = 0.10 + (a / 60) * 0.26;
                flatPts.push({ u: 0.5 + Math.cos(th) * rr, v: 0.5 + Math.sin(th) * rr, penDown: a > 0 });
              }
            }
            // Stamp 1 ribbed seashell in upper corner & pre-carve initial stroke segment so sand grooves + grains show immediately!
            G.tool = 2;
            if (h.carveAt) h.carveAt(bxInit.x + bxInit.w * 0.20, bxInit.y + bxInit.h * 0.22, bxInit.x + bxInit.w * 0.20 + 1, bxInit.y + bxInit.h * 0.22 + 1, bxInit);
            G.tool = 0;
            var preCount = Math.min(Math.floor(flatPts.length * 0.45), flatPts.length - 2);
            for (var pi = 0; pi < preCount; pi++) {
              var q0 = flatPts[pi], q1 = flatPts[pi + 1];
              if (q1 && q1.penDown && h.carveAt) {
                h.carveAt(bxInit.x + q0.u * bxInit.w, bxInit.y + q0.v * bxInit.h, bxInit.x + q1.u * bxInit.w, bxInit.y + q1.v * bxInit.h, bxInit);
              }
            }
            var cursor = Math.max(0, preCount);
            var acc = 0;
            startMotionRaf(function(dt) {
              if (pr.state.activeGameId !== "sand_draw") return false;
              acc += dt * 32;
              var bNow = computePrBoardRect();
              var bxNow = h.getBox ? h.getBox(bNow) : bNow;
              while (acc >= 1) {
                acc -= 1;
                if (cursor >= flatPts.length - 1) {
                  G.tool = 2;
                  if (h.carveAt) h.carveAt(bxNow.x + bxNow.w * 0.78, bxNow.y + bxNow.h * 0.76, bxNow.x + bxNow.w * 0.78 + 1, bxNow.y + bxNow.h * 0.76 + 1, bxNow);
                  G.tool = 0;
                  G.traceIdx = ((G.traceIdx || 0) + 1) % 8;
                  if (h.prepareTraceGlyph) h.prepareTraceGlyph();
                  if (h.resetSand) h.resetSand();
                  flatPts = [];
                  (G.traceSmoothStrokes || []).forEach(function(st) {
                    st.forEach(function(uv, idx) { flatPts.push({ u: uv[0], v: uv[1], penDown: idx > 0 }); });
                  });
                  cursor = 0;
                  break;
                }
                var p0 = flatPts[cursor];
                var p1 = flatPts[cursor + 1];
                cursor++;
                if (p1 && p1.penDown && h.carveAt) {
                  h.carveAt(
                    bxNow.x + p0.u * bxNow.w, bxNow.y + p0.v * bxNow.h,
                    bxNow.x + p1.u * bxNow.w, bxNow.y + p1.v * bxNow.h,
                    bxNow
                  );
                }
              }
            });
            return;
          }

          if (gid === "cookie_share") {
            // Toss warm cookies in spinning arcs onto every friend's plate fair and square!
            var pTurn = 0;
            var tossNextCookie = function() {
              if (pr.state.activeGameId !== "cookie_share") return;
              var b = computePrBoardRect();
              if (h.canSliceLastCookies && h.canSliceLastCookies() && (G.halfTray || 0) === 0) {
                h.sliceWholeCookieOnBoard(b);
                return;
              }
              var n = G.friendCount || 3;
              var allFull = true;
              for (var k = 0; k < n; k++) {
                if ((G.plates && G.plates[k] < (G.fairShare || 2) - 0.01) && (G.tray > 0 || (G.halfTray || 0) > 0)) allFull = false;
              }
              if (allFull) h.init();
              n = G.friendCount || 3;
              for (var tries = 0; tries < n; tries++) {
                var idx = (pTurn + tries) % n;
                var pt = h.getPlatePos(idx, b);
                var target = G.fairShare || 2;
                if ((G.plates && G.plates[idx] < target - 0.01) && (G.tray > 0 || (G.halfTray || 0) > 0)) {
                  pTurn = (idx + 1) % n;
                  h.tap(pt.x, pt.y, b);
                  break;
                }
              }
            };
            tossNextCookie();
            scheduleSub(tossNextCookie, 210);
            scheduleIntervalSub(tossNextCookie, 480);
            return;
          }

          if (gid === "accordion_blend") {
            // Pump the musical accordion bellows open & shut continuously, puffing air clouds to lift & pop the top hat!
            var bAcc = computePrBoardRect();
            h.down();
            h.move(bAcc.cx + bAcc.w * 0.28, bAcc.cy, bAcc);
            startMotionRaf(function(dt, el) {
              if (pr.state.activeGameId !== "accordion_blend") return false;
              var b = computePrBoardRect();
              if (!G.dragging && performance.now() >= (G.revealedUntil || 0)) h.down();
              var swingX = b.cx + (0.25 + 0.75 * Math.abs(Math.sin(el * 4.2 + 0.8))) * b.w * 0.32;
              h.move(swingX, b.cy, b);
            });
            return;
          }

          if (gid === "creaking_seesaw") {
            // Add expressive Orbie riders to left & right plank seats -> tilt, 360 somersault pop, and balance!
            h.init(true);
            h.addRiderToSeat("leftOuter", 1, "blue");
            scheduleSub(function() {
              if (pr.state.activeGameId === "creaking_seesaw") h.addRiderToSeat("rightOuter", 2, "orange");
            }, 140);
            var moves = [
              { seat: "leftOuter", w: 1, th: "purple" },
              { seat: "leftInner", w: 1, th: "green" },
              { seat: "rightInner", w: 1, th: "yellow" },
              { seat: "leftOuter", w: 1, th: "blue" },
              { seat: "rightOuter", w: 2, th: "orange" }
            ];
            var mStep = 0;
            scheduleIntervalSub(function() {
              if (pr.state.activeGameId !== "creaking_seesaw") return;
              if (mStep >= moves.length) {
                h.init(true);
                mStep = 0;
              }
              var mv = moves[mStep++];
              h.addRiderToSeat(mv.seat, mv.w, mv.th);
            }, 780);
            return;
          }

          if (gid === "flip_log") {
            // Roll the mossy woodland log over & hop scattering roly-poly bugs into the woven explorer basket!
            h.startLogRoll(computePrBoardRect());
            scheduleSub(function() {
              if (pr.state.activeGameId !== "flip_log") return;
              var b = computePrBoardRect();
              if (G.flipped && Array.isArray(G.bugs) && G.bugs[0]) h.tap(G.bugs[0].x, G.bugs[0].y, b);
            }, 340);
            scheduleIntervalSub(function() {
              if (pr.state.activeGameId !== "flip_log") return;
              var b = computePrBoardRect();
              if (!G.flipped && !G.rolling) {
                h.startLogRoll(b);
                return;
              }
              if (G.flipped && Array.isArray(G.bugs)) {
                var targetBug = G.bugs.find(function(bg) { return !bg.caught && !bg.flying; });
                if (targetBug) h.tap(targetBug.x, targetBug.y, b);
              }
            }, 340);
            return;
          }

          if (gid === "gear_pegs") {
            // Snap 8-tooth fast rabbit gear onto the brass peg, spin clockwork music box, then swap to 16-tooth turtle gear!
            var gearPickIdx = 0;
            var mountNextGear = function() {
              if (pr.state.activeGameId !== "gear_pegs") return;
              var b = computePrBoardRect();
              var L = h.getLayout(b);
              if (G.driverTeeth > 0) h.removeGear();
              var choice = (gearPickIdx % 2 === 0) ? -1 : 1;
              gearPickIdx++;
              h.tap(b.cx + choice * L.trayStep, L.trayY, b);
            };
            mountNextGear();
            scheduleIntervalSub(mountNextGear, 2700);
            startMotionRaf(function() {
              if (pr.state.activeGameId !== "gear_pegs") return false;
              if (G.driverTeeth > 0) G.motorVel = 3.8;
            });
            return;
          }

          if (gid === "zipper_mirror") {
            // Pop open brass buttons & smoothly slide the raincoat zipper down to reveal bouncing Baby-Orbies!
            G.btns = [true, true, false];
            G.zip = 0.42;
            startMotionRaf(function(dt, el) {
              if (pr.state.activeGameId !== "zipper_mirror") return false;
              if (performance.now() < (G.openUntil || 0)) return true;
              var cyc = ((el + 0.95) % 2.8) / 2.8;
              G.btns[0] = cyc > 0.12;
              G.btns[1] = cyc > 0.24;
              G.btns[2] = cyc > 0.38;
              G.zip = Math.min(0.96, 0.12 + cyc * 1.12);
              if (G.zip >= 0.93 && G.btns[2] && h.checkWin) h.checkWin();
            });
            return;
          }

          if (gid === "tumbling_blow_windmill") {
            // Spin the 4-blade wooden windmill briskly & inflate shimmering giant iridescent bubbles wrapping Orbie!
            G.bubbleProg = 0.68;
            startMotionRaf(function(dt) {
              if (pr.state.activeGameId !== "tumbling_blow_windmill") return false;
              G.spin = (G.spin || 0) + dt * 12.5;
              if (performance.now() >= (G.winUntil || 0)) {
                G.bubbleProg = Math.min(1, (G.bubbleProg || 0.15) + dt * 0.56);
                if (h.checkBubbleLaunch) h.checkBubbleLaunch();
              }
            });
            return;
          }

          if (gid === "moon_spin_craters") {
            // Continuously spin the 3D cratered Moon, sweep luminous Moon phases, and chime glowing craters!
            G.spinVel = 0.68;
            G.phase = 0.86;
            var chimeCrater = function(dx, dy) {
              if (pr.state.activeGameId !== "moon_spin_craters") return;
              var b = computePrBoardRect();
              var L = h.getLayout ? h.getLayout(b) : null;
              if (L && h.tap) h.tap(L.mcx + dx * L.mr, L.mcy + dy * L.mr, b);
            };
            scheduleSub(function() { chimeCrater(-0.22, -0.14); }, 90);
            scheduleSub(function() { chimeCrater(0.24, 0.18); }, 260);
            startMotionRaf(function(dt, el) {
              if (pr.state.activeGameId !== "moon_spin_craters") return false;
              G.spinVel = 0.65;
              G.phase = 0.66 + 0.32 * (0.5 + 0.5 * Math.cos(el * 0.9));
            });
            scheduleIntervalSub(function() {
              chimeCrater((Math.random() - 0.5) * 0.72, (Math.random() - 0.5) * 0.56);
            }, 680);
            return;
          }
        };

        if (cue === "pr_reset_rug") {
          closePrModals(false);
          var stageCvEl = document.getElementById("stageCanvas");
          var hopIdx = 0;
          var sampleSpots = [[0.24, 0.42], [0.76, 0.44], [0.30, 0.72], [0.72, 0.70], [0.50, 0.28]];
          scheduleIntervalSub(function() {
            if (!pr || pr.state.mode !== "rug" || !stageCvEl) return;
            var sp = sampleSpots[hopIdx % sampleSpots.length];
            hopIdx++;
            var W = window.innerWidth || 390, H = window.innerHeight || 690;
            if (pr.HopFX && pr.HopFX.spawnSplash) {
              pr.HopFX.spawnSplash(W * sp[0], H * sp[1], "#fde047", 7);
            }
          }, 820);
          return true;
        }
        if (cue === "pr_open_talk_about") {
          closePrModals(false);
          var taBtn = document.getElementById("drawerTalkAboutBtn") || document.getElementById("openTalkAboutBtn");
          if (taBtn) { try { taBtn.click(); } catch(_te) {} }
          var taM = document.getElementById("talkAboutModal");
          if (taM) taM.classList.remove("hidden");
          startMotionRaf(function(dt, el) {
            var sc = taM && taM.querySelector("[style*='overflow'], .overflow-y-auto");
            if (sc && sc.scrollHeight > sc.clientHeight + 16) {
              sc.scrollTop = (0.5 - 0.5 * Math.cos(el * 0.85)) * Math.min(180, sc.scrollHeight - sc.clientHeight);
            }
          });
          return true;
        }
        if (cue === "pr_teddy_open" || cue === "pr_parent_controls") {
          closePrModals(false);
          var mModal = document.getElementById("allToysModal");
          if (mModal) mModal.classList.remove("hidden");
          var paneToys = document.getElementById("prDrawerToysPane");
          var paneGrown = document.getElementById("prDrawerGrownUpsPane") || document.getElementById("prDrawerGrownupsPane");
          if (paneToys) paneToys.classList.add("hidden");
          if (paneGrown) paneGrown.classList.remove("hidden");
          scheduleSub(function() {
            if (cue === "pr_parent_controls") {
              if (paneGrown) paneGrown.scrollTop = 0;
              startMotionRaf(function(dt, el) {
                if (paneGrown && paneGrown.scrollHeight > paneGrown.clientHeight + 20) {
                  paneGrown.scrollTop = (0.5 - 0.5 * Math.cos(el * 0.7)) * Math.min(220, paneGrown.scrollHeight - paneGrown.clientHeight);
                }
              });
            } else {
              var tCard = document.getElementById("prTeddyMakerCard");
              if (tCard && tCard.scrollIntoView) {
                tCard.scrollIntoView({ behavior: "smooth", block: "start" });
                pulseCardHighlight(tCard);
              }
            }
          }, 120);
          return true;
        }
        if (cue === "pr_teddy_pick_free") {
          var grid = document.getElementById("prPlushGrid");
          if (grid) {
            var btns = grid.querySelectorAll("button, [data-plush-id]");
            var pick = btns[arg != null ? Number(arg) : 3] || btns[0];
            if (pick) { try { pick.click(); pulseCardHighlight(pick); } catch(_e) {} }
          }
          return true;
        }
        if (cue === "pr_teddy_home_photos_focus") {
          var nm0 = document.getElementById("prHomePlushName");
          if (nm0 && nm0.scrollIntoView) nm0.scrollIntoView({ behavior: "smooth", block: "center" });
          return true;
        }
        if (cue === "pr_teddy_home_photos") {
          var nm = document.getElementById("prHomePlushName");
          var nt = document.getElementById("prHomePlushNote");
          if (nm) {
            nm.value = "Barnaby";
            if (nm.scrollIntoView) nm.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          if (nt) {
            nt.value = "Tiny stitched patch on right paw & faded blue ribbon";
            pulseCardHighlight(nt);
          }
          return true;
        }
        if (cue === "pr_first_readers_shelf") {
          closePrModals(false);
          if (pr && pr.openFirstReadersModal) pr.openFirstReadersModal();
          startMotionRaf(function(dt, el) {
            var sc = document.querySelector("#firstReadersModal [style*='overflow'], #frShelfGrid, #frBooksGrid");
            if (sc && sc.scrollHeight > sc.clientHeight + 24) {
              sc.scrollTop = (0.5 - 0.5 * Math.cos(el * 0.8)) * Math.min(260, sc.scrollHeight - sc.clientHeight);
            }
          });
          return true;
        }
        if (cue === "pr_first_readers_book") {
          if (pr && pr.openFirstReadersModal) pr.openFirstReadersModal();
          var books0 = (pr && pr.FR_BOOKS) || [];
          var bk0 = books0[Number(arg) || 0] || books0[0];
          if (bk0 && pr && pr.openFrBook) {
            pr.openFrBook(bk0);
          }
          var wordStep = 0;
          scheduleIntervalSub(function() {
            quietPlayRugAudio();
            var wordEls = document.querySelectorAll("#firstReadersModal [data-fr-word], #firstReadersModal .fr-word-chip, #firstReadersModal .fr-tap-word");
            if (wordEls && wordEls.length > 0 && wordStep < wordEls.length) {
              var wEl = wordEls[wordStep];
              wordStep++;
              try { wEl.click(); } catch(_we) {}
              quietPlayRugAudio();
            } else {
              wordStep = 0;
              if (pr && pr.stepFrPage) pr.stepFrPage(1);
              quietPlayRugAudio();
            }
          }, 680);
          return true;
        }
        if (cue === "pr_outdoor_sand") {
          closePrModals(true);
          if (pr && pr.openGameById) pr.openGameById("sand_draw");
          startLivePlayRugGameAction("sand_draw");
          return true;
        }
        if (cue === "pr_tactile_game") {
          closePrModals(true);
          var targetGid = String(arg || "cookie_share");
          if (pr && pr.openGameById) pr.openGameById(targetGid);
          startLivePlayRugGameAction(targetGid);
          return true;
        }
        if (cue === "pr_night_lamp") {
          closePrModals(false);
          var nb = document.getElementById("nightModeBtn");
          if (nb && !nb.classList.contains("is-active")) { try { nb.click(); } catch(_e) {} }
          return true;
        }
        if (cue === "pr_moon_telescope" || cue === "pr_moon_goodnight") {
          closePrModals(true);
          if (pr && pr.openGameById) pr.openGameById("moon_spin_craters");
          startLivePlayRugGameAction("moon_spin_craters");
          return true;
        }
        var hitXyloBarVisually = function(nVal) {
          if (pr && pr.GAME_HANDLERS && pr.GAME_HANDLERS.music_xylophone && typeof pr.GAME_HANDLERS.music_xylophone.pulseBar === "function") {
            try { pr.GAME_HANDLERS.music_xylophone.pulseBar(nVal, computePrBoardRect()); } catch(_pbe) {}
          }
          if (window.__PR_SECRET_SONG__ && typeof window.__PR_SECRET_SONG__.onUserHitBar === "function") {
            try { window.__PR_SECRET_SONG__.onUserHitBar(nVal); } catch(_ohe) {}
          }
          quietPlayRugAudio();
        };
        if (cue === "pr_secret_xylophone") {
          closePrModals(true);
          if (pr && pr.openGameById) pr.openGameById("music_xylophone");
          if (window.__PR_SECRET_SONG__ && typeof window.__PR_SECRET_SONG__.openSecretSongTeacher === "function") {
            window.__PR_SECRET_SONG__.openSecretSongTeacher("Twinkle Twinkle");
          }
          var barStep = 0;
          var notes = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];
          scheduleSub(function() {
            hitXyloBarVisually(notes[0]);
            barStep = 1;
          }, 140);
          scheduleIntervalSub(function() {
            hitXyloBarVisually(notes[barStep % notes.length]);
            barStep++;
          }, 380);
          return true;
        }
        if (cue === "pr_xylophone_demo_notes") {
          if (pr && pr.openGameById) pr.openGameById("music_xylophone");
          if (window.__PR_SECRET_SONG__ && !window.__PR_SECRET_SONG__.active && typeof window.__PR_SECRET_SONG__.openSecretSongTeacher === "function") {
            window.__PR_SECRET_SONG__.openSecretSongTeacher("Twinkle Twinkle");
          }
          var melody = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];
          var mIdx = 0;
          scheduleIntervalSub(function() {
            hitXyloBarVisually(melody[mIdx % melody.length]);
            mIdx++;
          }, 380);
          return true;
        }
      }

      if (APP_ID === "backroom") {
        if (cue === "br_idle" || cue === "br_close_app") {
          var am = document.getElementById("br-apps-modal");
          if (am) am.classList.remove("open");
          if (typeof window.closeBackroomApp === "function") {
            try { window.closeBackroomApp(); } catch(_ce) {}
          }
          return true;
        }
        if (cue === "br_pan_treehouse") {
          var am2 = document.getElementById("br-apps-modal");
          if (am2) am2.classList.remove("open");
          if (typeof window.closeBackroomApp === "function") {
            try { window.closeBackroomApp(); } catch(_ce2) {}
          }
          var cam = window.__brDirectorCamera;
          if (cam) {
            var startYaw = Number(cam.yaw) || -0.22;
            var startTs = performance.now();
            var stepPan = function(now) {
              var u = Math.min(1, (now - startTs) / 3400);
              var ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
              cam.targetYaw = startYaw + Math.sin(ease * Math.PI * 1.35) * 1.15;
              cam.targetPitch = -0.04 + Math.sin(ease * Math.PI) * 0.05;
              if (u < 1) dirState.brPanRaf = requestAnimationFrame(stepPan);
            };
            dirState.brPanRaf = requestAnimationFrame(stepPan);
          }
          return true;
        }
        if (cue === "br_open_apps_drawer") {
          if (typeof window.closeBackroomApp === "function") {
            try { window.closeBackroomApp(); } catch(_ce3) {}
          }
          var drawer = document.getElementById("br-apps-modal");
          if (drawer) {
            drawer.classList.add("open");
            var gridEl = drawer.querySelector(".br-apps-grid");
            if (gridEl) gridEl.scrollTop = 0;
          }
          return true;
        }
        if (cue === "br_open_app") {
          var drawer2 = document.getElementById("br-apps-modal");
          if (drawer2) drawer2.classList.remove("open");
          if (typeof window.openBackroomApp === "function") {
            try { window.openBackroomApp(String(arg || "skate_toolbox")); } catch(_oe) {}
            scheduleSub(function() {
              var ldr = document.getElementById("br-app-loader");
              if (ldr) ldr.style.display = "none";
            }, 180);
          }
          return true;
        }
      }
      return false;
    }

    window.__HubLiveStudioDirector = {
      isReady: function() {
        if (APP_ID === "kidsdesk") return Boolean(window.kidsDesk && window.KidsDeskOrb);
        if (APP_ID === "playrug") return Boolean(window.__playRugApp);
        if (APP_ID === "backroom") return Boolean(window.openBackroomApp);
        return true;
      },
      isAssetsReady: function() {
        return Boolean(dirState.assetsReady);
      },
      setOrbieFrame: function(speaking, jawVal, roundVal, posObj) {
        dirState.speaking = Boolean(speaking);
        dirState.jaw = Number(jawVal) || 0;
        dirState.round = Number(roundVal) || 0;
        if (posObj && typeof posObj.xPct === "number") {
          dirState.pos = posObj;
          applyHostPosition();
        }
        ensureDirectorOrbLoop();
      },
      runCue: runDirectorCue,
      stopAll: function() {
        clearSubTimers();
        dirState.speaking = false;
        dirState.jaw = 0;
        dirState.round = 0;
        silenceInternalAppSpeech();
      }
    };

    window.addEventListener("message", function(ev) {
      var d = ev && ev.data;
      if (!d || d.source !== "kidsDeskParentAudio") return;
      if (d.type === "director_cue") runDirectorCue(d.cue, d.arg);
      else if (d.type === "director_orbie") window.__HubLiveStudioDirector.setOrbieFrame(d.speaking, d.jaw, d.round, d.pos);
      else if (d.type === "global_stop") window.__HubLiveStudioDirector.stopAll();
    });

    window.addEventListener("DOMContentLoaded", function() {
      try {
        if (document.body) { document.body.classList.add("kd-older-quiet-mode"); try { forceEagerImg(document.body); } catch(_f0) {} }
        var st = document.createElement("style");
        st.id = "hubVideoStudioMasterCleanOverrides";
        st.textContent = "html,body{pointer-events:none!important;user-select:none!important;-webkit-user-select:none!important;} " +
          "html body #appLandscapeRoot #bookshelfModal .studio-topbar .global-orbie-header-btn," +
          "html body.is-native-portrait #appLandscapeRoot #bookshelfModal .studio-topbar .global-orbie-header-btn," +
          "html body #appLandscapeRoot .studio-topbar .global-orbie-header-btn," +
          "html body .global-orbie-header-btn," +
          "#bsPulloutOverlay,#bsReaderOrbieActions,.bs-reader-orbie-dock,#bsOrbieTapTarget," +
          "#hub-on-item-pop,#hub-only-me-pins,#orbieTourPresenterBar,#orbieTourOrbCanvas,#orbieVoicePermissionGate,#orbiePermGate,#orbieFollowupGate,.orbie-tour-host-controls,#kdFirstOpenAgePickerWrap,#prGlobalBackToKidsDeskPill,#kdBmTapSkipPromptArea,.pure-floating-orbie-btn,#kdBmMiniHeaderOrb,#deskGlobalOrbieBtn,.kd-wof-orbie-trigger-btn,#kdToggleSearchDrawerBtn,#fdOpenOrbieDrawBtn,#fdQuickOrbieDrawBtn,#calcOrbieBtn,#orbieMicBtn,canvas.global-orbie-mini-cv,#bmOrbieCanvas,#bsOrbieCanvas,#kdPackOrbCanvas,#omTopOrbieBtn,#omBtnAskOrbie,#fdOrbieHelperBtn,#kdBmAskOrbieSlotBtn,#kdBmOrbieCenterWrap,#bsOrbieTapListenCard,#bsReaderOrbieBubble,#bsReaderOrbieCanvas,.workshop-subtitle,#omWorkshopSubtitle,#omCatapultSubtitle,#omMuldivSubtitle,#omSoundsSubtitle,#kdSmartMicPromptModal,#prOneTimePermModal,#tumblingSensorDomBtn,#miniOrbieCanvas,#miniOrbieBtn,#gameMiniOrbieBtn,#frOrbieCanvas,#frOrbieBtn,#bookMakerModal [data-bm-pick-kind='comic'],#br-build-together-btn,.br-app-tile[data-openapp='the_boss'],#br-app-loader{display:none!important;} " +
          ".is-bookcase-zoom-enter,.kd-bm-choices-fadein,.bs-pullout-center{animation:none!important;opacity:1!important;transform:none!important;}";
        document.documentElement.appendChild(st);
      } catch(_se) {}

      // Warm wood-grain prewarm curtain hides the brief hidden closure warm-up so zero blank/flickering frames ever show!
      var curtain = document.createElement("div");
      curtain.id = "hubStudioPrewarmCurtain";
      curtain.style.cssText = "position:fixed;inset:0;z-index:9990;background:radial-gradient(circle at 50% 38%,#ebd5b3 0%,#c89f68 100%);transition:opacity 0.22s ease;pointer-events:none;";
      if (document.body) document.body.appendChild(curtain);

      setTimeout(function() {
        ensureDirectorOrbLoop();
        applyHostPosition();
        prewarmStudioVisualAssets().finally(function() {
          if (curtain && curtain.parentNode) {
            curtain.style.opacity = "0";
            setTimeout(function() { if (curtain.parentNode) curtain.parentNode.removeChild(curtain); }, 240);
          }
          if (window.parent && window.parent !== window) {
            try { window.parent.postMessage({ source: "kidsDeskVideoBridge", type: "director_ready", appId: APP_ID, assetsReady: true }, "*"); } catch(_pe) {}
          }
        });
      }, 180);
    });
  }
  function isHubDirectApi(p) {
    return p.indexOf("/live-room/") === 0 || p.indexOf("/api/kids/") === 0 || p.indexOf("/api/book-art") === 0 || p.indexOf("/api/classic-book") === 0 || p.indexOf("/api/storybook-plates") === 0 || p.indexOf("/api/withyou-book-plates") === 0 || p.indexOf("/api/config") === 0 || p.indexOf("/api/pulse") === 0 || p.indexOf("/api/tts") === 0 || p.indexOf("/api/free-tts") === 0 || p.indexOf("/api/luna-tts") === 0 || p.indexOf("/api/inbox/ingest") === 0;
  }
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function(inp, init) {
      if (typeof inp === "string" && inp.charAt(0) === "/" && !isHubDirectApi(inp)) {
        inp = PFX + inp.slice(1);
      }
      return origFetch.call(this, inp, init);
    };
  }
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(m, u) {
    if (typeof u === "string" && u.charAt(0) === "/" && !isHubDirectApi(u)) {
      arguments[1] = PFX + u.slice(1);
    }
    return origOpen.apply(this, arguments);
  };
})();
</script>`;
        html = html.replace("<head>", "<head>\n" + proxyBoot);

        if (isVideoStudio) {
          html = html.replace(/loading="lazy"/g, 'loading="eager"');
        }

        if (appId === "playrug") {
          html = html.replace(
            "closeFirstReadersModal: closeFirstReadersModal",
            "closeFirstReadersModal: closeFirstReadersModal, returnToRug: returnToRug"
          );
        }

        if (appId === "backroom") {
          // Allow backRoom's Three.js 3D Treehouse engine to boot inside Launch Hub's live-room & Video Studio iframe!
          html = html.replace(
            "if (window.parent && window.parent !== window) {",
            "if (window.parent && window.parent !== window && !window.__HUB_EMBEDDED_LIVE_ROOM__) {"
          );
          html = html.replace(
            "const player = {",
            "const player = window.__brDirectorCamera = {"
          );
          if (isVideoStudio) {
            html = html.replace(
              "if (!__brHubCreatorBypass && __brIsIdHiddenFromPublic(appId)) {",
              "if (!window.__KD_VIDEO_STUDIO_EMBED__ && !__brHubCreatorBypass && __brIsIdHiddenFromPublic(appId)) {"
            );
          }
        }

        if (appId === "kidsdesk") {
          // 6) Edge sync for solid wicker basket rim + tucked companion placement + Pack My Desk book cover thumbnails & compact grid!
          html = html.replace(
            'left:14.00%;top:5.00%;width:72.00%;height:72.00%;object-fit:contain;',
            'left:16.00%;top:15.50%;width:68.00%;height:60.00%;object-fit:contain;clip-path:inset(0% 4% 36% 4%);-webkit-clip-path:inset(0% 4% 36% 4%);'
          );
          if (html.indexOf("UklGRio1AABXRUJQVlA4TB41AAAvjQAVEE04jCTJaWoPDzP5") !== -1) {
            html = html.replace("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");
          }
          if (html.indexOf("pmd-book-thumb-wrap") === -1) {
            html = html.replace(
              "grid-auto-rows: minmax(76px, 1fr);",
              "grid-auto-rows: max-content !important; align-content: start !important; overflow-y: auto !important;"
            );
            html = html.replace("</head>", `<style>#packMyDeskModal .pmd-cards-grid{grid-auto-rows:max-content!important;align-content:start!important;overflow-y:auto!important;}#packMyDeskModal .pmd-notebook-panel{flex:0 1 auto!important;}#packMyDeskModal .pmd-book-thumb-wrap{width:54px;height:68px;flex:0 0 54px;border-radius:7px;overflow:hidden;background:#1f5435;border:1.5px solid #bfa074;box-shadow:0 2px 5px rgba(42,24,10,0.18);display:flex;align-items:center;justify-content:center;}#packMyDeskModal .pmd-book-thumb-img{width:100%;height:100%;object-fit:cover;display:block;}</style></head>`);
            html = html.replace(
              `'<span class="pmd-card-ico">' + (bk.isComicBook ? "&#128172;" : "&#128214;") + '</span>'`,
              `(function(){var id=String(bk.id||"").trim(),low=id.toLowerCase(),r2=(typeof window.__kdResolveApiMediaUrl==="function")?window.__kdResolveApiMediaUrl:function(u){return u;},dd=window.__KD_EMBEDDED_DR_DIRT_BOOKS__,mp=window.__KD_MORAL_PLATES__,ag=window.__KD_AGES_11_12_COVERS__,u=bk.coverImageUrl||bk.coverArtUrl||(dd&&dd[low]&&(dd[low].cover||(dd[low].pages&&dd[low].pages[0]))&&r2(dd[low].cover||dd[low].pages[0]))||(bk.coverPlate&&mp&&mp[bk.coverPlate])||(ag&&ag[id])||(/^story-\\d+-\\d+$/i.test(id)?r2("/api/kids/r2-media/anthology/"+encodeURIComponent(id)+"/page_1.webp"):"");return '<div class="pmd-book-thumb-wrap" style="background:'+escHtml(bk.spineColor||"#1f5435")+';">'+(u?'<img class="pmd-book-thumb-img" src="'+escHtml(u)+'" alt="" loading="eager" onerror="this.style.display=\'none\'"/>':'<span style="font-size:23px;">'+(bk.icon||"&#128214;")+'</span>')+'</div>';})()`
            );
          }

// 1) Keep __kdNeedsRemoteApiOrigin() false on Launch Hub so /api/kids/* loads 100% same-origin via Launch Worker R2 proxy (zero CORS canvas tainting)!
          // 2) Edge hotfix for Bookmaker's opening choose_tier Custom Illustrated Book preview thumb (works on both v235 and v236!)
          html = html.replace(
            'const paidThumb = STYLE_PREVIEW_THUMBS.watercolor || "";',
            'const paidThumb = STYLE_PREVIEW_THUMBS.style_01 || STYLE_PREVIEW_THUMBS.watercolor || "";'
          );
          // 3) Support openPagePickerQuietly("paid_tier") for showing Printable Paper Book + Coloring-Book Twin in commercials!
          if (html.indexOf('demoIdx === "paid_tier"') === -1) {
            html = html.replace(
              `else if (demoIdx === "paid_method") {
        bmState.track = "paid";
        bmState.stepKey = "paid_method";
      }`,
              `else if (demoIdx === "paid_method") {
        bmState.track = "paid";
        bmState.stepKey = "paid_method";
      } else if (demoIdx === "paid_tier") {
        bmState.track = "paid";
        bmState.stepKey = "paid_tier";
      }`
            );
          }
          // 3b) Ensure all 3 wooden machine studios (Fraction Scale, Catapult/MulDiv, Sound-Blending Ramp) paint their wooden R2 art on Frame 0 & trigger immediate canvas redraw on onload!
          if (html.indexOf("if (bgLand.complete && bgLand.naturalWidth > 0) bgLandReady = true;") === -1) {
            html = html.replace(
              `    var bgLand = new Image();
    var bgLandReady = false;
    var bgImgsStarted = false;
    bgLand.onload = function () { bgLandReady = true; };

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; };

    function ensureFractionBgsLoaded() {
      if (bgImgsStarted) return;
      bgImgsStarted = true;
      bgLand.src = global.ORBIE_WORKSHOP_BG_SRC || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.workshopLand) || "";
      bgPort.src = global.ORBIE_WORKSHOP_PORTRAIT_BG_SRC || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.workshopPort) || "";
    }`,
              `    var bgLand = new Image();
    var bgLandReady = false;
    var bgImgsStarted = false;
    bgLand.onload = function () { bgLandReady = true; try { renderWorkshopFrame(performance.now() / 1000, 0); scheduleFracLoop(); } catch (_e) {} };

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; try { renderWorkshopFrame(performance.now() / 1000, 0); scheduleFracLoop(); } catch (_e) {} };

    function ensureFractionBgsLoaded() {
      if (bgImgsStarted) return;
      bgImgsStarted = true;
      bgLand.src = global.ORBIE_WORKSHOP_BG_SRC || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.workshopLand) || "";
      if (bgLand.complete && bgLand.naturalWidth > 0) bgLandReady = true;
      bgPort.src = global.ORBIE_WORKSHOP_PORTRAIT_BG_SRC || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.workshopPort) || "";
      if (bgPort.complete && bgPort.naturalWidth > 0) bgPortReady = true;
    }
    setTimeout(ensureFractionBgsLoaded, 60);`
            );
            html = html.replace(
              `    var bgLand = new Image();
    var bgLandReady = false;
    var catBgStarted = false;
    bgLand.onload = function () { bgLandReady = true; };

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; };

    var bgTrayFreeLand = new Image();
    var bgTrayFreeLandReady = false;
    bgTrayFreeLand.onload = function () { bgTrayFreeLandReady = true; };

    var bgTrayFreePort = new Image();
    var bgTrayFreePortReady = false;
    bgTrayFreePort.onload = function () { bgTrayFreePortReady = true; };

    function ensureCatBgsLoaded() {
      if (catBgStarted) return;
      catBgStarted = true;
      bgLand.src = cfg.bgLandSrc || (isMulDiv ? global.ORBIE_MATH_BGS.muldivLand : global.ORBIE_MATH_BGS.addsubLand);
      bgPort.src = cfg.bgPortSrc || (isMulDiv ? global.ORBIE_MATH_BGS.muldivPort : global.ORBIE_MATH_BGS.addsubPort);
      if (!isMulDiv && global.ORBIE_MATH_BGS) {
        bgTrayFreeLand.src = global.ORBIE_MATH_BGS.muldivLand || "";
        bgTrayFreePort.src = global.ORBIE_MATH_BGS.muldivPort || "";
      }
    }`,
              `    var bgLand = new Image();
    var bgLandReady = false;
    var catBgStarted = false;
    bgLand.onload = function () { bgLandReady = true; try { renderFrame(performance.now() / 1000, 0); scheduleCatLoop(); } catch (_e) {} };

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; try { renderFrame(performance.now() / 1000, 0); scheduleCatLoop(); } catch (_e) {} };

    var bgTrayFreeLand = new Image();
    var bgTrayFreeLandReady = false;
    bgTrayFreeLand.onload = function () { bgTrayFreeLandReady = true; try { renderFrame(performance.now() / 1000, 0); scheduleCatLoop(); } catch (_e) {} };

    var bgTrayFreePort = new Image();
    var bgTrayFreePortReady = false;
    bgTrayFreePort.onload = function () { bgTrayFreePortReady = true; try { renderFrame(performance.now() / 1000, 0); scheduleCatLoop(); } catch (_e) {} };

    function ensureCatBgsLoaded() {
      if (catBgStarted) return;
      catBgStarted = true;
      bgLand.src = cfg.bgLandSrc || (isMulDiv ? global.ORBIE_MATH_BGS.muldivLand : global.ORBIE_MATH_BGS.addsubLand);
      if (bgLand.complete && bgLand.naturalWidth > 0) bgLandReady = true;
      bgPort.src = cfg.bgPortSrc || (isMulDiv ? global.ORBIE_MATH_BGS.muldivPort : global.ORBIE_MATH_BGS.addsubPort);
      if (bgPort.complete && bgPort.naturalWidth > 0) bgPortReady = true;
      if (!isMulDiv && global.ORBIE_MATH_BGS) {
        bgTrayFreeLand.src = global.ORBIE_MATH_BGS.muldivLand || "";
        if (bgTrayFreeLand.complete && bgTrayFreeLand.naturalWidth > 0) bgTrayFreeLandReady = true;
        bgTrayFreePort.src = global.ORBIE_MATH_BGS.muldivPort || "";
        if (bgTrayFreePort.complete && bgTrayFreePort.naturalWidth > 0) bgTrayFreePortReady = true;
      }
    }
    setTimeout(ensureCatBgsLoaded, 80);`
            );
            html = html.replace(
              `    var bgLand = new Image();
    var bgLandReady = false;
    bgLand.onload = function () { bgLandReady = true; };
    bgLand.src = cfg.bgLandSrc || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.soundsLand) || "";

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; };
    bgPort.src = cfg.bgPortSrc || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.soundsPort) || "";`,
              `    var bgLand = new Image();
    var bgLandReady = false;
    bgLand.onload = function () { bgLandReady = true; try { renderAtTime(performance.now() / 1000); } catch (_e) {} };
    bgLand.src = cfg.bgLandSrc || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.soundsLand) || "";
    if (bgLand.complete && bgLand.naturalWidth > 0) bgLandReady = true;

    var bgPort = new Image();
    var bgPortReady = false;
    bgPort.onload = function () { bgPortReady = true; try { renderAtTime(performance.now() / 1000); } catch (_e) {} };
    bgPort.src = cfg.bgPortSrc || (global.ORBIE_MATH_BGS && global.ORBIE_MATH_BGS.soundsPort) || "";
    if (bgPort.complete && bgPort.naturalWidth > 0) bgPortReady = true;
    if (global.__KD_VIDEO_STUDIO_EMBED__ && voice) {
      voice = Object.assign({}, voice, {
        speak: function (_t, o) { if (o && o.onDone) setTimeout(o.onDone, 60); },
        speakWord: function (_w, o) { if (o && o.onDone) setTimeout(o.onDone, 60); },
        speakLetterName: function (_u, o) { if (o && o.onDone) setTimeout(o.onDone, 60); },
        speakUnit: function (_u, o) { if (o && o.onDone) setTimeout(o.onDone, 60); }
      });
    }`
            );
          }
          // 4) Edge injection of live Fraction Balance Scale (3/4 = 6/8) & Catapult Launch (3 + 2 = 5) demo hooks if upstream is still v235!
          if (html.indexOf("_debugWorkshopState:") === -1) {
            html = html.replace(
              "_debugQuestState: function (fn) { if (fn) fn(qs, getQuestGeo, layoutQuestPiecesForViewport); renderQuestionsCanvas(performance.now() / 1000, 0); },",
              "_debugQuestState: function (fn) { if (fn) fn(qs, getQuestGeo, layoutQuestPiecesForViewport); renderQuestionsCanvas(performance.now() / 1000, 0); }, _debugWorkshopState: function (fn) { if (fn) fn(ws, getLayout, themeForDenominator, scheduleClawMeasurementVoice); for (var _k = 0; _k < 10; _k++) updateWorkshop(0.05); renderWorkshopFrame(performance.now() / 1000, 0); scheduleFracLoop(); },"
            );
            html = html.replace(
              `_debugStageState: function (patchFn) {
        if (patchFn) patchFn(st, getLayout(), relayoutZoneTargets);
        renderFrame(performance.now() / 1000, 0);
      }`,
              `_debugStageState: function (patchFn) {
        if (patchFn) patchFn(st, getLayout(), relayoutZoneTargets, pushBigRedCatapultButton, pullMachineLever, PUMP_ORBIE_THEME);
        renderFrame(performance.now() / 1000, 0);
      }`
            );
            html = html.replace(
              "demoSoundBlendingTourStep: function (phase, idx) {",
              `demoFractionScaleQuietly: function () {
      ensureOrbiesWorkshopForKey("machine:fractions");
      if (!fractionApp || typeof fractionApp._debugWorkshopState !== "function") return;
      fractionApp._debugWorkshopState(function (ws, getLayout, themeForDenom) {
        if (!ws || !getLayout) return;
        var L = getLayout();
        ws.walkthroughActive = false; ws.walkthroughStage = "done";
        ws.orbies = []; ws.funnelOrbie = null; ws.splitting = false;
        var baseId = 900;
        for (var i = 0; i < 3; i++) {
          var a4 = -Math.PI * 0.5 + (i + 0.5) * (Math.PI * 0.5);
          ws.orbies.push({ id: baseId++, n: 1, d: 4, zone: "leftClaw", x: L.scaleObj.leftX, y: L.scaleObj.dropY0 + 36, targetX: L.scaleObj.leftX, targetY: L.scaleObj.dropY0 + 36, R: L.wholeR, midAngle: a4, targetAngle: a4, theme: themeForDenom ? themeForDenom(4) : null, happyTimer: 1.4, bouncePhase: 1.0, blinkOffset: i * 0.9 });
        }
        for (var j = 0; j < 6; j++) {
          var a8 = -Math.PI * 0.5 + (j + 0.5) * (Math.PI * 0.25);
          ws.orbies.push({ id: baseId++, n: 1, d: 8, zone: "rightClaw", x: L.scaleObj.rightX, y: L.scaleObj.dropY0 + 36, targetX: L.scaleObj.rightX, targetY: L.scaleObj.dropY0 + 36, R: L.wholeR, midAngle: a8, targetAngle: a8, theme: themeForDenom ? themeForDenom(8) : null, happyTimer: 1.4, bouncePhase: 1.0, blinkOffset: j * 0.7 });
        }
        ws.mathPlaqueGlow = 1.0; ws.postSplitGlowTimer = 1.6;
      });
    },
    demoCatapultLaunchQuietly: function (kind, fireNow) {
      var targetApp = (kind === "muldiv") ? muldivApp : catapultApp;
      if (!targetApp || typeof targetApp._debugStageState !== "function") return;
      targetApp._debugStageState(function (st, L, relayout, pushRedCatBtn, pullLever, pumpTheme) {
        if (!st || !L) return;
        st.walkthroughActive = false; st.walkthroughStep = "done";
        if (!fireNow) {
          st.orbies = []; st.flyers = []; st.machineFunnelOrbies = []; st.addFunnelOrbie = null;
          if (kind === "muldiv") {
            st.opMode = "mul"; st.machineNumber = 3;
            for (var m = 0; m < 2; m++) {
              st.machineFunnelOrbies.push({ id: 700 + m, theme: pumpTheme, themeKey: "blue", rScale: 1, isDivAnswer: false, zone: "funnel", x: L.funnel.x + (m * 16 - 8), y: L.funnel.y, tx: L.funnel.x + (m * 16 - 8), ty: L.funnel.y, bounce: 1.0, happyTimer: 1.2 });
            }
          } else {
            st.opMode = "add";
            var counts = [3, 2], oid = 600;
            for (var ti = 0; ti < counts.length; ti++) {
              var tr = (L.trays && L.trays[ti]) || { cx: 360, cy: 360 };
              for (var k = 0; k < counts[ti]; k++) {
                st.orbies.push({ id: oid++, theme: pumpTheme, themeKey: "blue", rScale: 1, isDivAnswer: false, zone: "tray" + ti, x: tr.cx + (k - 1) * 18, y: tr.cy - 6, tx: tr.cx + (k - 1) * 18, ty: tr.cy - 6, bounce: 1.0, happyTimer: 1.2 });
              }
            }
            if (relayout) relayout(L, false);
          }
        } else {
          if (kind === "muldiv") { if (typeof pullLever === "function") pullLever(); }
          else { if (typeof pushRedCatBtn === "function") pushRedCatBtn(); }
        }
      });
    },
    demoSoundBlendingTourStep: function (phase, idx) {`
            );
          }
          if (isVideoStudio) {
            // 5) Warm conversational 0.56 lip-sync cap + true 0 consonant closure + vowel rounding!
            html = html.replace(
              `if (extSpeakingActive && typeof puppet.externalJawVal === "number" && puppet.externalJawVal > 0.03) {
          rawJaw = Art.clamp(puppet.externalJawVal, 0, 0.96);
          rawRound = Math.sin(now * 0.011) * 0.55;`,
              `if (extSpeakingActive && typeof puppet.externalJawVal === "number") {
          rawJaw = puppet.externalJawVal > 0.024 ? Art.clamp(puppet.externalJawVal, 0, 0.56) : 0;
          rawRound = typeof puppet.externalRoundVal === "number" ? Art.clamp(puppet.externalRoundVal, -0.65, 0.82) : 0;`
            );
            html = html.replace(
              `setExternalSpeaking: function (active, optJaw) {
      puppet.externalSpeakingUntil = active ? (performance.now() + 380) : 0;
      puppet.externalJawVal = (active && typeof optJaw === "number") ? optJaw : 0;
    },`,
              `setExternalSpeaking: function (active, optJaw, optRound) {
      const on = Boolean(active);
      puppet.speaking = on;
      puppet.externalSpeakingUntil = on ? (performance.now() + 380) : 0;
      puppet.externalJawVal = (on && typeof optJaw === "number") ? optJaw : 0;
      puppet.externalRoundVal = (on && typeof optRound === "number") ? optRound : 0;
    },`
            );
          }
        }

        if (!isVideoStudio) {
          if (appId === "kidsdesk") html = injectKidsDeskLaunchRoomSync(html);
          else if (appId === "backroom") html = injectBackroomLaunchRoomSync(html);
          else if (appId === "playrug") html = injectPlayRugLaunchRoomSync(html);
        }

        const outHdrs = new Headers(upRes.headers);
        outHdrs.delete("content-length");
        outHdrs.delete("content-security-policy");
        outHdrs.delete("x-frame-options");
        outHdrs.set("cache-control", "no-store");
        return new Response(html, { status: upRes.status, headers: outHdrs });
      }

      const upContentType = (upRes.headers.get("content-type") || "").toLowerCase();
      if (restPath.endsWith(".html") || upContentType.indexOf("text/html") !== -1) {
        let subHtml = await upRes.text();
        const subBoot = `<script>
(function(){
  try {
    var _origGetCtx = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, opts) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
        opts = Object.assign({}, opts || {}, { preserveDrawingBuffer: true });
      }
      return _origGetCtx.call(this, type, opts);
    };
    var _imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    if (_imgDesc && _imgDesc.set) {
      Object.defineProperty(HTMLImageElement.prototype, "src", {
        configurable: true, enumerable: true, get: _imgDesc.get,
        set: function(v) {
          var cv = (typeof v === "string" && v.indexOf("https://kidsdesk.alongwithyou.app/api/") === 0) ? v.slice("https://kidsdesk.alongwithyou.app".length) : v;
          if (typeof cv === "string" && (cv.indexOf("http://") === 0 || cv.indexOf("https://") === 0) && cv.indexOf(location.origin) !== 0) {
            try { if (!this.crossOrigin) this.crossOrigin = "anonymous"; } catch(_ce) {}
          }
          return _imgDesc.set.call(this, cv);
        }
      });
    }
    var inVs = Boolean((location.search && location.search.indexOf("videostudio=1") !== -1) || (window.parent && window.parent !== window && window.parent.__KD_VIDEO_STUDIO_EMBED__) || (window.top && window.top !== window && window.top.__KD_VIDEO_STUDIO_EMBED__));
    if (inVs) {
      window.__KD_VIDEO_STUDIO_EMBED__ = true;
      window.__KD_TOUR_ACTIVE__ = true;
      if (typeof HTMLMediaElement !== "undefined" && HTMLMediaElement.prototype) {
        HTMLMediaElement.prototype.play = function() { try { this.muted = true; this.volume = 0; this.pause(); } catch(_e) {} return Promise.resolve(); };
      }
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); window.speechSynthesis.speak = function(u) { if (u && typeof u.onend === "function") setTimeout(function(){ try { u.onend(); } catch(_e){} }, 40); }; } catch(_se) {}
      }
      if (typeof AudioNode !== "undefined" && AudioNode.prototype && typeof AudioNode.prototype.connect === "function") {
        var _oc = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function(dest) {
          try {
            if (dest && this.context && dest === this.context.destination && !this.__hubSilentSinkBypass) {
              if (!this.context.__hubSilentSink) {
                var sg = this.context.createGain(); sg.gain.value = 0; sg.__hubSilentSinkBypass = true;
                _oc.call(sg, this.context.destination); this.context.__hubSilentSink = sg;
              }
              return _oc.call(this, this.context.__hubSilentSink);
            }
          } catch(_ae) {}
          return _oc.apply(this, arguments);
        };
      }
      var hideSt = document.createElement("style");
      hideSt.textContent = "#calcOrbieBtn,#calcOrbieCanvas,#orbieMicBtn,#orbieCanvas,.global-orbie-header-btn,.pure-floating-orbie-btn{display:none!important;}";
      (document.head || document.documentElement).appendChild(hideSt);
    }
  } catch(_subErr) {}
})();
</script>`;
        if (subHtml.indexOf("<head>") !== -1) subHtml = subHtml.replace("<head>", "<head>\n" + subBoot);
        else if (subHtml.indexOf("</head>") !== -1) subHtml = subHtml.replace("</head>", subBoot + "\n</head>");
        else subHtml = subBoot + subHtml;

        if (appId === "kidsdesk" && restPath === "/orbie-calculator.html") {
          subHtml = subHtml.replace("Number(d.a != null ? d.a : 3)", "Number(d.a != null ? d.a : 124)");
          subHtml = subHtml.replace("Number(d.b != null ? d.b : 3)", "Number(d.b != null ? d.b : 132)");
          subHtml = subHtml.replace('calcState.animKind = dop === "-" ? "sub_fly" : "add_merge";', 'calcState.animKind = d.instant ? "none" : (dop === "-" ? "sub_fly" : "add_merge");');
          subHtml = subHtml.replace("calcState.animT = 0;", "calcState.animT = d.instant ? 1 : 0;");
        }
        const cHdrs = new Headers(upRes.headers);
        cHdrs.delete("content-length");
        cHdrs.delete("x-frame-options");
        cHdrs.delete("content-security-policy");
        cHdrs.set("cache-control", "no-store");
        return new Response(subHtml, { status: upRes.status, headers: cHdrs });
      }
      const passthruHdrs = new Headers(upRes.headers);
      passthruHdrs.delete("x-frame-options");
      passthruHdrs.delete("content-security-policy");
      return new Response(upRes.body, { status: upRes.status, headers: passthruHdrs });
    }

    if (url.pathname === "/api/admin/check-room-sync" && request.method === "GET") {
      const appId = (url.searchParams.get("app") || "kidsdesk").toLowerCase();
      const st = await loadHubState(env);
      const appCfg = st.apps[appId];
      if (!appCfg) return jsonResp({ ok: false, synced: false });
      try {
        const target = (appCfg.url || "").replace(/\/+$/, "") + "/";
        const r = await fetch(target, { cache: "no-store" });
        const txt = await r.text();
        const synced = txt.includes("__kdHubOnItemReady") || txt.includes("__prHubOnItemReady") || txt.includes("__brHubOnItemReady");
        return jsonResp({ ok: true, app: appId, synced });
      } catch (_e) {
        return jsonResp({ ok: true, app: appId, synced: false });
      }
    }

    if (url.pathname === "/api/admin/hidden-props" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const appId = String(body.app || "").toLowerCase();
      const st = await loadHubState(env);
      if (!st.apps[appId]) return jsonResp({ ok: false, error: "Unknown app" }, 400);
      let list = Array.isArray(st.apps[appId].hiddenProps) ? st.apps[appId].hiddenProps.slice() : [];
      if (Array.isArray(body.hiddenProps)) {
        list = Array.from(new Set(body.hiddenProps.map(x => String(x || "").trim()).filter(Boolean)));
      } else if (body.propId) {
        const pid = String(body.propId).trim();
        if (body.hidden) {
          if (!list.includes(pid)) list.push(pid);
        } else {
          list = list.filter(x => x !== pid);
        }
      }
      st.apps[appId].hiddenProps = list;
      await saveHubState(env, st);
      return jsonResp({ ok: true, app: appId, hiddenProps: list });
    }

    if (url.pathname === "/api/admin/config" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      if (body.app && st.apps[body.app] && body.config) {
        const nextHidden = Array.isArray(body.config.hiddenProps)
          ? Array.from(new Set(body.config.hiddenProps.map(x => String(x || "").trim()).filter(Boolean)))
          : (st.apps[body.app].hiddenProps || []);
        const nextPausedStyles = Array.isArray(body.config.pausedArtStyles)
          ? Array.from(new Set(body.config.pausedArtStyles.map(x => String(x || "").trim()).filter(Boolean)))
          : (st.apps[body.app].pausedArtStyles || []);
        Object.assign(st.apps[body.app], {
          url: String(body.config.url || st.apps[body.app].url || ""),
          paused: Boolean(body.config.paused),
          crossLinks: body.config.crossLinks !== false,
          purchasesPaused: typeof body.config.purchasesPaused === "boolean" ? body.config.purchasesPaused : Boolean(st.apps[body.app].purchasesPaused),
          comicsClosedInitV51_2: true,
          allComicsPaused: typeof body.config.allComicsPaused === "boolean" ? body.config.allComicsPaused : (st.apps[body.app].allComicsPaused !== false),
          pausedArtStyles: nextPausedStyles,
          specialOn: Boolean(body.config.specialOn),
          bannerText: String(body.config.bannerText || ""),
          cacheEpoch: Number(body.config.cacheEpoch) || 1,
          hiddenProps: nextHidden
        });
        await saveHubState(env, st);
      }
      return jsonResp({ ok: true });
    }

    if (url.pathname === "/api/admin/gift" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const st = await loadHubState(env);
      let remoteSynced = false;
      if (body.code) {
        const cleanCode = String(body.code).trim().toUpperCase();
        const credits = Number(body.credits) || 350;
        st.gifts = st.gifts || {};
        st.gifts[cleanCode] = { credits, createdAt: Date.now() };
        await saveHubState(env, st);
        const kdOrigin = ((st.apps && st.apps.kidsdesk && st.apps.kidsdesk.url) || "https://kidsdesk.alongwithyou.app").replace(/\/+$/, "");
        const candidatePins = Array.from(new Set([String(st.hubPin || "").trim(), String((env && env.CREATOR_PIN) || "").trim(), "1234", "drdirt"].filter(Boolean)));
        for (const pinTry of candidatePins) {
          try {
            const r = await fetch(kdOrigin + "/api/creator-member-action", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Creator-Pin": pinTry },
              body: JSON.stringify({ action: "mint_gift_pass", code: cleanCode, credits, maxUses: Number(body.maxUses) || 5 })
            });
            if (r.ok) { remoteSynced = true; break; }
            if (r.status === 404) break;
          } catch (_e) {}
        }
      }
      return jsonResp({ ok: true, remoteSynced });
    }

    if (url.pathname === "/api/autopost" && request.method === "POST") {
      const incoming = await request.formData();
      const st = await loadHubState(env);
      let apiKey = String(incoming.get("apiKey") || "").trim();
      if (!apiKey || apiKey === "saved") apiKey = (st.autopilot && st.autopilot.apiKey) || "";
      const reqAppId = String(incoming.get("appId") || "").toLowerCase().trim();
      const pMap = (st.autopilot && st.autopilot.profileUsers) || {};
      const profileUser = String(incoming.get("profileUser") || (reqAppId && pMap[reqAppId]) || (st.autopilot && st.autopilot.profileUser) || "").trim();
      const title = String(incoming.get("title") || "").trim();
      let platforms = String(incoming.get("platforms") || "").split(",").map(s => s.trim()).filter(Boolean);
      if (reqAppId && reqAppId !== "kidsdesk" && !(st.autopilot && st.autopilot.ytAllApps === true)) {
        platforms = platforms.filter(p => p !== "youtube" && p !== "yt");
      }
      const video = incoming.get("video");
      if (!apiKey || !profileUser || !video || !platforms.length) {
        return jsonResp({ ok: false, error: "Missing Upload-Post key, profile, platforms, or video file" }, 400);
      }
      const platMap = { fb: "facebook", ig: "instagram", yt: "youtube", tt: "tiktok" };
      const mappedPlats = platforms.map(p => platMap[p] || p);
      const outFd = new FormData();
      appendUploadPostTextFields(outFd, profileUser, title, reqAppId || "AlongWithYou", mappedPlats);
      outFd.append("video", video);
      const upResp = await fetch("https://api.upload-post.com/api/upload", {
        method: "POST",
        headers: { "Authorization": "Apikey " + apiKey },
        body: outFd
      });
      return jsonResp({ ok: upResp.ok, status: upResp.status });
    }

    if (env && env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      const p = url.pathname.toLowerCase();
      if (p === "/" || p.endsWith(".html") || p === "/sw.js" || p === "/boss" || p === "/giveaways") {
        const h = new Headers(assetRes.headers);
        h.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
        h.delete("etag");
        return new Response(assetRes.body, { status: assetRes.status, headers: h });
      }
      return assetRes;
    }
    return new Response("Not Found", { status: 404 });
  }
};


const __HUB_SHARED_ON_ITEM_UI_CODE = `
(function () {
  if (window.__hubOnItemUiInstalled) return;
  window.__hubOnItemUiInstalled = true;

  var activePopup = null;
  var pinResolver = null;
  var popEl = null;
  var arrowEl = null;
  var titleEl = null;
  var openBtnEl = null;
  var toggleBtnEl = null;
  var closeBtnEl = null;
  var pinsWrapEl = null;
  var pinDomMap = {};

  function getVisState() {
    return window.__HUB_VISIBILITY__ || {
      hiddenProps: [],
      hiddenSet: new Set(),
      isCreatorVerified: false,
      viewMode: 'creator',
      creatorBypass: false
    };
  }

  function isHiddenInHub(propId) {
    var st = getVisState();
    if (st.hiddenSet && typeof st.hiddenSet.has === 'function') {
      return st.hiddenSet.has(propId);
    }
    return Array.isArray(st.hiddenProps) && st.hiddenProps.indexOf(propId) !== -1;
  }

  function ensureDom() {
    if (popEl && document.body && document.body.contains(popEl)) return;
    if (!document.body) return;

    pinsWrapEl = document.createElement('div');
    pinsWrapEl.id = 'hub-only-me-pins';
    pinsWrapEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483642;overflow:hidden;';
    document.body.appendChild(pinsWrapEl);

    popEl = document.createElement('div');
    popEl.id = 'hub-on-item-pop';
    popEl.style.cssText = [
      'position:fixed',
      'left:0',
      'top:0',
      'z-index:2147483646',
      'display:none',
      'flex-direction:column',
      'gap:6px',
      'background:rgba(17,24,39,0.97)',
      'color:#FFFFFF',
      'border:1.5px solid rgba(251,191,36,0.75)',
      'border-radius:16px',
      'padding:8px 10px 9px',
      'box-shadow:0 14px 32px rgba(0,0,0,0.45)',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
      'min-width:196px',
      'max-width:min(268px, 90vw)',
      'user-select:none',
      '-webkit-user-select:none',
      'touch-action:manipulation'
    ].join(';');

    var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';

    titleEl = document.createElement('div');
    titleEl.style.cssText = 'font-size:13px;font-weight:800;color:#FDE68A;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';

    closeBtnEl = document.createElement('button');
    closeBtnEl.type = 'button';
    closeBtnEl.textContent = '✕';
    closeBtnEl.setAttribute('aria-label', 'Close');
    closeBtnEl.style.cssText = 'background:rgba(255,255,255,0.12);border:none;color:#E5E7EB;border-radius:999px;width:22px;height:22px;font-size:12px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;padding:0;';

    topRow.appendChild(titleEl);
    topRow.appendChild(closeBtnEl);

    var btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;align-items:center;gap:6px;';

    openBtnEl = document.createElement('button');
    openBtnEl.type = 'button';
    openBtnEl.style.cssText = 'flex:1;min-height:36px;padding:0 11px;border-radius:10px;border:none;background:#FFFFFF;color:#111827;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap;';

    toggleBtnEl = document.createElement('button');
    toggleBtnEl.type = 'button';
    toggleBtnEl.style.cssText = 'flex:1;min-height:36px;padding:0 11px;border-radius:10px;border:none;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap;';

    btnRow.appendChild(openBtnEl);
    btnRow.appendChild(toggleBtnEl);

    arrowEl = document.createElement('div');
    arrowEl.style.cssText = 'position:absolute;width:12px;height:12px;background:rgba(17,24,39,0.97);transform:rotate(45deg);pointer-events:none;';

    popEl.appendChild(topRow);
    popEl.appendChild(btnRow);
    popEl.appendChild(arrowEl);
    document.body.appendChild(popEl);

    ['pointerdown', 'pointerup', 'click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (evtName) {
      popEl.addEventListener(evtName, function (ev) {
        ev.stopPropagation();
      });
    });

    closeBtnEl.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      window.__hubHideOnItemMenu();
    });

    openBtnEl.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (!activePopup) return;
      var fn = activePopup.onOpenFn;
      window.__hubHideOnItemMenu();
      if (typeof fn === 'function') fn();
    });

    toggleBtnEl.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (!activePopup) return;
      var pid = activePopup.propId;
      var nextHide = !isHiddenInHub(pid);
      if (typeof window.__hubRequestToggleHidden === 'function') {
        window.__hubRequestToggleHidden(pid, nextHide, activePopup.label);
      }
      syncPopupVisuals();
    });

    document.addEventListener('pointerdown', function (ev) {
      if (!activePopup || !popEl || popEl.style.display === 'none') return;
      if (popEl.contains(ev.target)) return;
      if (pinsWrapEl && pinsWrapEl.contains(ev.target)) return;
      window.__hubHideOnItemMenu();
    }, true);
  }

  function syncPopupVisuals() {
    if (!activePopup || !popEl) return;
    var hid = isHiddenInHub(activePopup.propId);
    titleEl.textContent = (hid ? '🔒 ' : '') + activePopup.label + (hid ? ' (Only Me)' : '');
    openBtnEl.textContent = '▶ ' + (activePopup.openLabel || 'Open');
    if (hid) {
      toggleBtnEl.textContent = '＋ Put On';
      toggleBtnEl.style.background = '#16A34A';
      toggleBtnEl.style.color = '#FFFFFF';
    } else {
      toggleBtnEl.textContent = '✕ Remove';
      toggleBtnEl.style.background = '#DC2626';
      toggleBtnEl.style.color = '#FFFFFF';
    }
  }

  function positionPopupAt(pt) {
    if (!popEl || !pt || !pt.visible) {
      if (popEl) popEl.style.display = 'none';
      return;
    }
    if (popEl.style.display === 'none') {
      popEl.style.display = 'flex';
    }
    var vw = window.innerWidth || document.documentElement.clientWidth || 390;
    var vh = window.innerHeight || document.documentElement.clientHeight || 700;
    var rect = popEl.getBoundingClientRect();
    var bw = rect.width || 220;
    var bh = rect.height || 82;

    var ix = Math.max(16, Math.min(vw - 16, pt.x));
    var iy = Math.max(16, Math.min(vh - 16, pt.y));

    var placeBelow = iy < (bh + 28);
    var left = Math.max(10, Math.min(vw - bw - 10, ix - bw * 0.5));
    var top = placeBelow
      ? Math.min(vh - bh - 10, iy + 16)
      : Math.max(10, iy - bh - 16);

    popEl.style.left = Math.round(left) + 'px';
    popEl.style.top = Math.round(top) + 'px';

    var arrowLeft = Math.max(16, Math.min(bw - 26, ix - left - 6));
    arrowEl.style.left = Math.round(arrowLeft) + 'px';
    if (placeBelow) {
      arrowEl.style.top = '-7px';
      arrowEl.style.bottom = 'auto';
      arrowEl.style.borderLeft = '1.5px solid rgba(251,191,36,0.75)';
      arrowEl.style.borderTop = '1.5px solid rgba(251,191,36,0.75)';
      arrowEl.style.borderRight = 'none';
      arrowEl.style.borderBottom = 'none';
    } else {
      arrowEl.style.bottom = '-7px';
      arrowEl.style.top = 'auto';
      arrowEl.style.borderRight = '1.5px solid rgba(251,191,36,0.75)';
      arrowEl.style.borderBottom = '1.5px solid rgba(251,191,36,0.75)';
      arrowEl.style.borderLeft = 'none';
      arrowEl.style.borderTop = 'none';
    }
  }

  function updatePins() {
    if (!pinsWrapEl) return;
    var st = getVisState();
    if (!st.creatorBypass || typeof pinResolver !== 'function') {
      pinsWrapEl.style.display = 'none';
      return;
    }
    var items = pinResolver() || [];
    if (!items.length) {
      pinsWrapEl.style.display = 'none';
      return;
    }
    pinsWrapEl.style.display = 'block';
    var seen = {};
    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 700;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || !it.propId || !it.visible) continue;
      if (it.x < -20 || it.x > vw + 20 || it.y < -20 || it.y > vh + 20) continue;
      seen[it.propId] = true;
      var badge = pinDomMap[it.propId];
      if (!badge) {
        badge = document.createElement('button');
        badge.type = 'button';
        badge.style.cssText = [
          'position:absolute',
          'transform:translate(-50%,-50%)',
          'pointer-events:auto',
          'background:rgba(17,24,39,0.92)',
          'color:#FDE68A',
          'border:1.5px solid #F59E0B',
          'border-radius:999px',
          'padding:2px 8px',
          'font-family:-apple-system,sans-serif',
          'font-size:11px',
          'font-weight:800',
          'box-shadow:0 4px 10px rgba(0,0,0,0.3)',
          'cursor:pointer',
          'white-space:nowrap'
        ].join(';');
        badge.textContent = '🔒 Only Me';
        (function (captured) {
          ['pointerdown', 'pointerup'].forEach(function (en) {
            badge.addEventListener(en, function (e) { e.stopPropagation(); });
          });
          badge.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var cur = captured.latest;
            if (!cur) return;
            window.__hubShowOnItemMenu({
              propId: cur.propId,
              label: cur.label || cur.propId,
              openLabel: cur.openLabel || 'Open',
              getPointFn: function () { return { x: cur.x, y: cur.y, visible: true }; },
              onOpenFn: cur.onOpenFn
            });
          });
          badge.__holder = captured;
        })({ latest: it });
        pinDomMap[it.propId] = badge;
        pinsWrapEl.appendChild(badge);
      }
      badge.__holder.latest = it;
      badge.style.display = 'inline-flex';
      badge.style.left = Math.round(it.x) + 'px';
      badge.style.top = Math.round(it.y) + 'px';
    }

    Object.keys(pinDomMap).forEach(function (k) {
      if (!seen[k]) pinDomMap[k].style.display = 'none';
    });
  }

  function tickLoop() {
    if (activePopup) {
      var st = getVisState();
      if (!st.creatorBypass) {
        window.__hubHideOnItemMenu();
      } else {
        var pt = typeof activePopup.getPointFn === 'function'
          ? activePopup.getPointFn()
          : { x: activePopup.fallbackX || 180, y: activePopup.fallbackY || 220, visible: true };
        positionPopupAt(pt);
      }
    }
    updatePins();
    requestAnimationFrame(tickLoop);
  }

  window.__hubShowOnItemMenu = function (opts) {
    if (!opts || !opts.propId) return;
    ensureDom();
    activePopup = {
      propId: String(opts.propId),
      label: String(opts.label || opts.propId),
      openLabel: String(opts.openLabel || 'Open'),
      getPointFn: opts.getPointFn,
      fallbackX: opts.x || 180,
      fallbackY: opts.y || 220,
      onOpenFn: opts.onOpenFn
    };
    syncPopupVisuals();
    var pt = typeof activePopup.getPointFn === 'function'
      ? activePopup.getPointFn()
      : { x: activePopup.fallbackX, y: activePopup.fallbackY, visible: true };
    positionPopupAt(pt);
  };

  window.__hubHideOnItemMenu = function () {
    activePopup = null;
    if (popEl) popEl.style.display = 'none';
  };

  window.__hubRegisterPinResolver = function (fn) {
    ensureDom();
    pinResolver = fn;
  };

  window.addEventListener('hub:visibility_changed', function () {
    if (activePopup) syncPopupVisuals();
    updatePins();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      ensureDom();
      requestAnimationFrame(tickLoop);
    });
  } else {
    ensureDom();
    requestAnimationFrame(tickLoop);
  }
})();
`;

// --- 1. KIDSDESK TRANSFORMER ---
const KD_LAUNCH_SYNC_BOOT = `<script>
window.__kdHubOnItemReady = true;
window.__kdHubHiddenSet = new Set();
window.__kdHubCreatorBypass = false;
window.__kdHubDirectOpenBypass = false;
window.__kdHubIsHidden = function (id) {
  return !window.__kdHubCreatorBypass && window.__kdHubHiddenSet.has(id);
};
window.__kdHubInLaunchCreator = function () {
  var vis = window.__HUB_VISIBILITY__;
  return Boolean(vis && vis.inLaunchFrame && window.__kdHubCreatorBypass);
};
window.__kdHubPropNames = {
  openBook: "Open Storybook",
  smallBook: "Kids Library Book",
  crayons: "Crayons & Paint Box",
  compBook: "Composition Book",
  digitalWatch: "Digital Wristwatch",
  nameTag: "Wooden Name Tag",
  glassRest: "Wooden Magnifying Glass",
  letterBlocks: "ABC Letter Blocks",
  hackySack: "Hacky Sack Math",
  gameBox: "gameBox Arcade",
  calculator: "Solar Calculator",
  chalkboardCrossword: "Chalkboard Crossword",
  hiddenOrbie: "Peekaboo Orbie"
};
window.__kdHubStudioToProp = {
  bookmaker: "openBook",
  bookcreator: "openBook",
  bookshelf: "smallBook",
  freedraw: "crayons",
  homework: "compBook",
  packmydesk: "compBook",
  clockmachine: "digitalWatch",
  herocreator: "nameTag",
  speller: "letterBlocks",
  orbiesmath: "hackySack",
  gamebox: "gameBox",
  calculator: "calculator",
  crossword: "chalkboardCrossword",
  orbiemunch: "hiddenOrbie"
};
window.__kdHubSyncDrawer = function () {
  var btns = document.querySelectorAll(".drawer-jump-btn[data-jump]");
  btns.forEach(function (btn) {
    var j = btn.getAttribute("data-jump") || "";
    var pid = window.__kdHubStudioToProp[j] || j;
    var hideNow = window.__kdHubIsHidden(pid);
    btn.style.display = hideNow ? "none" : "";
    btn.style.opacity = (window.__kdHubCreatorBypass && window.__kdHubHiddenSet.has(pid)) ? "0.7" : "";
    btn.style.outline = (window.__kdHubCreatorBypass && window.__kdHubHiddenSet.has(pid)) ? "2px dashed #d97706" : "";
  });
};
window.__kdHubApplyVisibility = function (hiddenList, creatorBypass) {
  window.__kdHubHiddenSet = new Set(Array.isArray(hiddenList) ? hiddenList : []);
  window.__kdHubCreatorBypass = Boolean(creatorBypass);
  window.__kdHubSyncDrawer();
};
window.__kdHubOpenItem = function (propId) {
  var kd = window.kidsDesk;
  if (!kd) return;
  window.__kdHubDirectOpenBypass = true;
  try {
    var map = {
      openBook: function () { kd.launchStudio("bookmaker"); },
      smallBook: function () { kd.launchStudio("bookshelf"); },
      crayons: function () { kd.launchStudio("freedraw"); },
      compBook: function () { kd.launchStudio("homework", "helper"); },
      digitalWatch: function () { kd.launchStudio("clockmachine"); },
      nameTag: function () { var m = document.getElementById("nameTagModal"); if (m) m.classList.remove("hidden"); },
      letterBlocks: function () { kd.launchStudio("speller"); },
      hackySack: function () { kd.launchStudio("orbiesmath"); },
      gameBox: function () { kd.launchStudio("gamebox"); },
      calculator: function () { kd.launchStudio("calculator"); },
      chalkboardCrossword: function () { kd.launchStudio("crossword"); },
      hiddenOrbie: function () { kd.launchStudio("orbiemunch"); }
    };
    if (map[propId]) map[propId]();
  } finally {
    setTimeout(function () { window.__kdHubDirectOpenBypass = false; }, 220);
  }
};
` + __HUB_SHARED_ON_ITEM_UI_CODE + `</script>`;

function injectKidsDeskLaunchRoomSync(html) {
  if (html.indexOf("window.__kdHubOnItemReady") !== -1) return html;
  let out = html;
  out = out.replace("<body>", "<body>\n" + KD_LAUNCH_SYNC_BOOT);
  out = out.replace(
    'const ntRec = (state.props && state.props.nameTag) ? state.props.nameTag : DEFAULT_PROPS.nameTag;\n    if (ntRec.zone === zone) {',
    'const ntRec = (state.props && state.props.nameTag) ? state.props.nameTag : DEFAULT_PROPS.nameTag;\n    if (ntRec.zone === zone && !window.__kdHubIsHidden("nameTag")) {'
  );
  out = out.replace(
    'const list = ["crayons", "letterBlocks", "smallBook", "calculator", "compBook", "digitalWatch", "gameBox", "hackySack"];\n    list.forEach(function (id) {',
    'const list = ["crayons", "letterBlocks", "smallBook", "calculator", "compBook", "digitalWatch", "gameBox", "hackySack"];\n    list.forEach(function (id) {\n      if (window.__kdHubIsHidden(id)) return;'
  );
  out = out.replace(
    'if (!state.glass.grabbed && !insideLens && state.props.glassRest.zone === zone) {',
    'if (!state.glass.grabbed && !insideLens && state.props.glassRest.zone === zone && !window.__kdHubIsHidden("glassRest")) {'
  );
  out = out.replace(
    'Art.drawOpenStorybook(targetCtx, metrics, state);',
    'if (!window.__kdHubIsHidden("openBook")) Art.drawOpenStorybook(targetCtx, metrics, state);'
  );
  out = out.replace(
    '// Interactive Chalk Crossword Picture on Left of Chalkboard + Friendly Chalk Motto on Right',
    '// Interactive Chalk Crossword Picture on Left of Chalkboard + Friendly Chalk Motto on Right\n    if (!window.__kdHubIsHidden("chalkboardCrossword")) {'
  );
  out = out.replace(
    '// Right-hand classroom chalk text balanced beside the crossword picture',
    '} // end chalkboardCrossword guard\n    // Right-hand classroom chalk text balanced beside the crossword picture'
  );
  out = out.replace(
    'function isMagnifyingGlassEntryModeActive() {',
    'function isMagnifyingGlassEntryModeActive() {\n    if (window.__kdHubIsHidden("glassRest")) return false;'
  );
  out = out.replace(
    'function hitTestRestingGlass(wx, wy) {',
    'function hitTestRestingGlass(wx, wy) {\n    if (window.__kdHubIsHidden("glassRest")) return false;'
  );
  out = out.replace(
    'function hitTestNameTag(wx, wy) {',
    'function hitTestNameTag(wx, wy) {\n    if (window.__kdHubIsHidden("nameTag")) return false;'
  );
  out = out.replace(
    'function hitTestOpenBook(wx, wy) {',
    'function hitTestOpenBook(wx, wy) {\n    if (window.__kdHubIsHidden("openBook")) return false;'
  );
  out = out.replace(
    'function hitTestChalkboardBoard(wx, wy) {',
    'function hitTestChalkboardBoard(wx, wy) {\n    if (window.__kdHubIsHidden("chalkboardCrossword")) return false;'
  );
  out = out.replace(
    'function hitTestHiddenOrbieSecret(wx, wy) {',
    'function hitTestHiddenOrbieSecret(wx, wy) {\n    if (window.__kdHubIsHidden("hiddenOrbie")) return false;'
  );
  out = out.replace(
    'if (id === "gameBox" && !state.parent.showGameBox) continue;\n      const pos = propToScreen(state.props[id], metrics);',
    'if (window.__kdHubIsHidden(id)) continue;\n      if (id === "gameBox" && !state.parent.showGameBox) continue;\n      const pos = propToScreen(state.props[id], metrics);'
  );
  out = out.replace(
    'if (id === "gameBox" && !state.parent.showGameBox) continue;\n      const rec = state.props[id];',
    'if (window.__kdHubIsHidden(id)) continue;\n      if (id === "gameBox" && !state.parent.showGameBox) continue;\n      const rec = state.props[id];'
  );
  out = out.replace(
    'function launchStudio(studioKey, extraMode) {',
    'function launchStudio(studioKey, extraMode) {\n' +
    '    const __mappedPid = window.__kdHubStudioToProp && window.__kdHubStudioToProp[studioKey];\n' +
    '    if (__mappedPid && window.__kdHubIsHidden(__mappedPid)) return;\n' +
    '    if (typeof window.__hubHideOnItemMenu === "function") window.__hubHideOnItemMenu();'
  );
  out = out.replace(
    'inspectDeskPointAtClient: function (clientX, clientY) {',
    'getPropClientScreenSpot: function (propId) {\n' +
    '      if (!canvas || !metrics) return { x: 180, y: 220, visible: false };\n' +
    '      const modalOpen = document.body.classList.contains("kd-studio-modal-open") ||\n' +
    '        (document.getElementById("nameTagModal") && !document.getElementById("nameTagModal").classList.contains("hidden")) ||\n' +
    '        (document.getElementById("hamburgerBackdrop") && !document.getElementById("hamburgerBackdrop").classList.contains("hidden"));\n' +
    '      if (modalOpen) return { x: 0, y: 0, visible: false };\n' +
    '      let wx = metrics.W * 0.5, wy = metrics.H * 0.5;\n' +
    '      if (propId === "openBook" && metrics.book) {\n' +
    '        wx = metrics.book.x + metrics.book.w * 0.5;\n' +
    '        wy = metrics.book.y + metrics.book.h * 0.42;\n' +
    '      } else {\n' +
    '        const wc = getPropScreenCenter(propId);\n' +
    '        wx = wc.x; wy = wc.y;\n' +
    '      }\n' +
    '      const cam = state.camera;\n' +
    '      const sx = (wx - cam.focusX) * cam.zoom + metrics.W * 0.5;\n' +
    '      const sy = (wy - cam.focusY) * cam.zoom + metrics.H * 0.5;\n' +
    '      const rect = canvas.getBoundingClientRect();\n' +
    '      const scaleX = rect.width / Math.max(1, metrics.W);\n' +
    '      const scaleY = rect.height / Math.max(1, metrics.H);\n' +
    '      return { x: rect.left + sx * scaleX, y: rect.top + sy * scaleY, visible: true };\n' +
    '    },\n' +
    '    grabMagnifyingGlassNow: function () {\n' +
    '      const gPos = propToScreen(state.props.glassRest, metrics);\n' +
    '      state.glass.grabbed = true;\n' +
    '      state.glass.parkedProp = null;\n' +
    '      state.glass.x = gPos.x;\n' +
    '      state.glass.y = gPos.y - 24;\n' +
    '    },\n' +
    '    inspectDeskPointAtClient: function (clientX, clientY) {'
  );

  const beaconAndTapHook = `\n<script src="https://launch.cryptobotman.workers.dev/beacon.js" data-app="kidsdesk" defer></script>\n<script>
(function () {
  var downInfo = null;
  var dc = document.getElementById("deskCanvas");
  if (dc) {
    dc.addEventListener("pointerdown", function (e) {
      if (!window.__kdHubInLaunchCreator() || window.__kdHubDirectOpenBypass) { downInfo = null; return; }
      if (document.body.classList.contains("kd-studio-modal-open")) { downInfo = null; return; }
      var kd = window.kidsDesk;
      if (!kd || typeof kd.inspectDeskPointAtClient !== "function") return;
      var raw = kd.inspectDeskPointAtClient(e.clientX, e.clientY);
      if (!raw) { downInfo = null; return; }
      var pid = raw === "openBookMaker" ? "openBook" : raw;
      downInfo = { propId: pid, startX: e.clientX, startY: e.clientY, t: Date.now() };
    }, true);

    dc.addEventListener("pointerup", function (e) {
      if (!downInfo || !window.__kdHubInLaunchCreator() || window.__kdHubDirectOpenBypass) return;
      var info = downInfo;
      downInfo = null;
      var moved = Math.hypot(e.clientX - info.startX, e.clientY - info.startY);
      var elapsed = Date.now() - info.t;
      if (moved > 12 || elapsed > 550) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var kd = window.kidsDesk;
      var pid = info.propId;
      var lbl = (window.__kdHubPropNames && window.__kdHubPropNames[pid]) || pid;
      window.__hubShowOnItemMenu({
        propId: pid,
        label: lbl,
        openLabel: pid === "glassRest" ? "Use Lens" : "Open",
        getPointFn: function () {
          if (kd && typeof kd.getPropClientScreenSpot === "function") return kd.getPropClientScreenSpot(pid);
          return { x: info.startX, y: info.startY, visible: true };
        },
        onOpenFn: function () {
          if (pid === "glassRest") {
            if (kd && typeof kd.grabMagnifyingGlassNow === "function") kd.grabMagnifyingGlassNow();
          } else {
            window.__kdHubOpenItem(pid);
          }
        }
      });
    }, true);
  }

  document.addEventListener("click", function (e) {
    if (!window.__kdHubInLaunchCreator() || window.__kdHubDirectOpenBypass) return;
    var btn = e.target && e.target.closest ? e.target.closest(".drawer-jump-btn[data-jump]") : null;
    if (!btn) return;
    var j = btn.getAttribute("data-jump") || "";
    var pid = (window.__kdHubStudioToProp && window.__kdHubStudioToProp[j]) || "";
    if (!pid) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    var lbl = (window.__kdHubPropNames && window.__kdHubPropNames[pid]) || (btn.textContent || pid).trim();
    window.__hubShowOnItemMenu({
      propId: pid,
      label: lbl,
      openLabel: "Open",
      getPointFn: function () {
        var r = btn.getBoundingClientRect();
        if (!r.width && !r.height) return { x: 0, y: 0, visible: false };
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.35, visible: true };
      },
      onOpenFn: function () {
        var hb = document.getElementById("hamburgerBackdrop");
        if (hb) hb.classList.add("hidden");
        window.__kdHubOpenItem(pid);
      }
    });
  }, true);

  if (typeof window.__hubRegisterPinResolver === "function") {
    window.__hubRegisterPinResolver(function () {
      if (!window.__kdHubInLaunchCreator() || !window.kidsDesk || typeof window.kidsDesk.getPropClientScreenSpot !== "function") return [];
      var outPins = [];
      window.__kdHubHiddenSet.forEach(function (pid) {
        var sp = window.kidsDesk.getPropClientScreenSpot(pid);
        if (sp && sp.visible) {
          outPins.push({
            propId: pid,
            label: (window.__kdHubPropNames && window.__kdHubPropNames[pid]) || pid,
            openLabel: pid === "glassRest" ? "Use Lens" : "Open",
            x: sp.x,
            y: sp.y,
            visible: true,
            onOpenFn: function () {
              if (pid === "glassRest" && window.kidsDesk.grabMagnifyingGlassNow) window.kidsDesk.grabMagnifyingGlassNow();
              else window.__kdHubOpenItem(pid);
            }
          });
        }
      });
      return outPins;
    });
  }
})();
</script>\n</body>`;
  const lastBodyIdx = out.lastIndexOf("</body>");
  if (lastBodyIdx !== -1) {
    out = out.slice(0, lastBodyIdx) + beaconAndTapHook + out.slice(lastBodyIdx + 7);
  }
  return out;
}

// --- 2. BACKROOM EDGE TRANSFORMER (Used by Launch/worker.js /live-room/backroom/ before backRoom sync zip is uploaded) ---
function injectBackroomLaunchRoomSync(html) {
  if (html.indexOf("window.__brHubOnItemReady") !== -1) return html;
  let out = html;
  const brHook = `  SPIDER_SETTINGS_ITEMS.forEach(it => applyItemVisibility(it, roomVisState[it.key]));
  window.__brHubOnItemReady = true;
  let __brHubHiddenSet = new Set();
  let __brHubCreatorBypass = false;
  let __brHubDirectOpenBypass = false;
  const __BR_CART_APP_IDS = ['orbie_chomp', 'marble_madness', 'beast_kombat'];
  const __BR_CART_NAMES = ['Cartridge 1: Orbie Chomp', 'Cartridge 2: Marble Madness', 'Cartridge 3: Beast Kombat II'];
  function __brIsInLaunchCreatorRoom() { const v = window.__HUB_VISIBILITY__; return Boolean(v && v.inLaunchFrame && __brHubCreatorBypass); }
  function __brResolvePropIdentity(prop, isTrapdoor) {
    if (isTrapdoor) return { id: 'rage_cellar', label: '3D Rage Cellar Trapdoor', openLabel: 'Open' };
    if (!prop) return null;
    const cfg = prop.userData && prop.userData.propCfg;
    if (cfg && cfg.isSettingsSpider) return null;
    if (typeof tvCartridges !== 'undefined' && Array.isArray(tvCartridges)) {
      const cIdx = tvCartridges.indexOf(prop);
      if (cIdx !== -1) return { id: __BR_CART_APP_IDS[cIdx], label: __BR_CART_NAMES[cIdx], openLabel: 'Open' };
    }
    if (typeof looseSprayCans !== 'undefined' && Array.isArray(looseSprayCans) && looseSprayCans.includes(prop)) {
      return { id: 'toon_ink_studio', label: '90s Toon & 1930s Ink Spray Can', openLabel: 'Open' };
    }
    const spIt = SPIDER_SETTINGS_ITEMS.find(it => it.props && it.props.includes(prop));
    if (spIt && !spIt.locked) return { id: spIt.app || spIt.key, label: spIt.name, openLabel: spIt.app ? 'Open' : 'Test' };
    return null;
  }
  const __brProjVec = new THREE.Vector3();
  const __brBox3 = new THREE.Box3();
  function __brProjectObjectToScreen(obj3d, fallbackPoint) {
    const overlayOpen = (appOverlay && appOverlay.style.display === 'block') || (spyOverlay && spyOverlay.classList.contains('active'));
    if (overlayOpen) return { x: 0, y: 0, visible: false };
    if (obj3d) {
      try { __brBox3.setFromObject(obj3d); if (!__brBox3.isEmpty()) { __brBox3.getCenter(__brProjVec); __brProjVec.y = Math.min(__brBox3.max.y, __brProjVec.y + (__brBox3.max.y - __brBox3.min.y) * 0.32); } else obj3d.getWorldPosition(__brProjVec); } catch (_e) { obj3d.getWorldPosition(__brProjVec); }
    } else if (fallbackPoint) __brProjVec.copy(fallbackPoint); else return { x: 0, y: 0, visible: false };
    __brProjVec.project(camera);
    if (__brProjVec.z > 1.0) return { x: 0, y: 0, visible: false };
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + (__brProjVec.x * 0.5 + 0.5) * rect.width, y: rect.top + (-__brProjVec.y * 0.5 + 0.5) * rect.height, visible: true };
  }
  window.__brHubApplyVisibility = function (hiddenList, creatorBypass) {
    __brHubHiddenSet = new Set(Array.isArray(hiddenList) ? hiddenList : []);
    __brHubCreatorBypass = Boolean(creatorBypass);
    SPIDER_SETTINGS_ITEMS.forEach(it => {
      if (it.locked) return;
      const publicBlocked = !__brHubCreatorBypass && ((it.app && __brHubHiddenSet.has(it.app)) || __brHubHiddenSet.has(it.key));
      const finalOn = (roomVisState[it.key] !== false) && !publicBlocked;
      it.props.forEach(p => { p.visible = finalOn; const cfg = p.userData && p.userData.propCfg; if (cfg && cfg.shadowBlob) cfg.shadowBlob.visible = finalOn; });
      it.extras.forEach(ex => { ex.visible = finalOn; });
    });
  };
  function __brInterceptRoomObjectTap(prop, isTrapdoor, hitPoint, runOriginalFn) {
    if (!__brIsInLaunchCreatorRoom() || moveMode || __brHubDirectOpenBypass) { runOriginalFn(); return; }
    const ident = __brResolvePropIdentity(prop, isTrapdoor);
    if (!ident || typeof window.__hubShowOnItemMenu !== 'function') { runOriginalFn(); return; }
    if (prop) triggerInPlaceWiggle(prop);
    const trapPt = isTrapdoor ? (hitPoint ? hitPoint.clone() : new THREE.Vector3(0.12, 0.08, 1.35)) : null;
    window.__hubShowOnItemMenu({
      propId: ident.id, label: ident.label, openLabel: ident.openLabel,
      getPointFn: () => __brProjectObjectToScreen(prop, trapPt),
      onOpenFn: () => { __brHubDirectOpenBypass = true; try { runOriginalFn(); } finally { setTimeout(() => { __brHubDirectOpenBypass = false; }, 260); } }
    });
  }`;
  out = out.replace("  SPIDER_SETTINGS_ITEMS.forEach(it => applyItemVisibility(it, roomVisState[it.key]));", brHook);
  out = out.replace(
    "      if (input.movedDist < 10 && elapsed < 420) {\n        triggerInPlaceWiggle(prop);\n        if (cfg.onTap) cfg.onTap();\n      }",
    "      if (input.movedDist < 10 && elapsed < 420) {\n        __brInterceptRoomObjectTap(prop, false, null, () => { triggerInPlaceWiggle(prop); if (cfg.onTap) cfg.onTap(); });\n      }"
  );
  out = out.replace(
    "      if (picked && picked.kind === 'trapdoor') {\n        trapOpenState = true;\n        SFX.woodThud(0.6);\n        if (!moveMode && window.openBackroomApp) {\n          window.openBackroomApp('rage_cellar', '', 'trapdoor');\n        }\n      } else if (picked && picked.kind === 'prop') {\n        const prop = picked.prop;\n        const cfg = prop.userData.propCfg;\n\n        if (!cfg.isSettingsSpider && !cfg.isLiveRoom && cfg.featureTitle) {\n          if (window.showBackroomPropShortcut) window.showBackroomPropShortcut(cfg.id);\n          showPropComingSoon(cfg.areaLabel, cfg.featureTitle, cfg.statusLabel || 'Coming Soon');\n        }\n        if (!moveMode) {\n          triggerInPlaceWiggle(prop);\n        }\n        if (cfg.onTap) {\n          cfg.onTap(picked.point);\n        }",
    "      if (picked && picked.kind === 'trapdoor') {\n        __brInterceptRoomObjectTap(null, true, picked.point, () => { trapOpenState = true; SFX.woodThud(0.6); if (!moveMode && window.openBackroomApp) window.openBackroomApp('rage_cellar', '', 'trapdoor'); });\n      } else if (picked && picked.kind === 'prop') {\n        const prop = picked.prop;\n        const cfg = prop.userData.propCfg;\n        __brInterceptRoomObjectTap(prop, false, picked.point, () => { if (!cfg.isSettingsSpider && !cfg.isLiveRoom && cfg.featureTitle) { if (window.showBackroomPropShortcut) window.showBackroomPropShortcut(cfg.id); showPropComingSoon(cfg.areaLabel, cfg.featureTitle, cfg.statusLabel || 'Coming Soon'); } if (!moveMode) triggerInPlaceWiggle(prop); if (cfg.onTap) cfg.onTap(picked.point); });"
  );
  const lastBody = out.lastIndexOf("</body>");
  if (lastBody !== -1) {
    out = out.slice(0, lastBody) + "<script>" + __HUB_SHARED_ON_ITEM_UI_CODE + "</script></body>" + out.slice(lastBody + 7);
  }
  return out;
}

// --- 3. PLAYRUG EDGE TRANSFORMER (Used by Launch/worker.js /live-room/playrug/ before playRug sync zip is uploaded) ---
function injectPlayRugLaunchRoomSync(html) {
  if (html.indexOf("window.__prHubOnItemReady") !== -1) return html;
  let out = html;
  const prBoot = "<script>window.__prHubOnItemReady=true;window.__prHubHiddenSet=new Set();window.__prHubCreatorBypass=false;window.__prHubDirectOpenBypass=false;" +
    "window.__prHubIsHidden=function(id){return !window.__prHubCreatorBypass&&window.__prHubHiddenSet.has(id);};" +
    "window.__prHubInLaunchCreator=function(){var v=window.__HUB_VISIBILITY__;return Boolean(v&&v.inLaunchFrame&&window.__prHubCreatorBypass);};" +
    __HUB_SHARED_ON_ITEM_UI_CODE + "</script>";
  out = out.replace("<body>", "<body>\n" + prBoot);
  out = out.replace("        drawWindowPortalCue(ctx, W, H, m, now);", "        if (!window.__prHubIsHidden('window_portal')) drawWindowPortalCue(ctx, W, H, m, now);");
  out = out.replace("        drawOrder.forEach(function (id) {", "        drawOrder.forEach(function (id) {\n          if (id !== 'orbie' && window.__prHubIsHidden(id)) return;");
  const prBridge = `
      window.__prHubApplyVisibility = function (hiddenList, creatorBypass) {
        window.__prHubHiddenSet = new Set(Array.isArray(hiddenList) ? hiddenList : []);
        window.__prHubCreatorBypass = Boolean(creatorBypass);
        populateAllToysDrawer();
      };
      (function () {
        var prDown = null;
        stageCv.addEventListener("pointerdown", function (ev) {
          if (!window.__prHubInLaunchCreator() || window.__prHubDirectOpenBypass || state.moveMode || state.mode !== "rug") { prDown = null; return; }
          var hit = hitTestRugItem(ev.clientX, ev.clientY);
          if (!hit || hit === "orbie") { prDown = null; return; }
          prDown = { propId: hit, x: ev.clientX, y: ev.clientY, t: Date.now() };
          ev.stopPropagation(); ev.stopImmediatePropagation();
        }, true);
        stageCv.addEventListener("pointerup", function (ev) {
          if (!prDown || !window.__prHubInLaunchCreator()) return;
          var info = prDown; prDown = null;
          ev.stopPropagation(); ev.stopImmediatePropagation();
          if (Math.hypot(ev.clientX - info.x, ev.clientY - info.y) > 18) return;
          var pid = info.propId;
          window.__hubShowOnItemMenu({
            propId: pid, label: pid.replace(/_/g, " "), openLabel: pid === "window_portal" ? "Go Outside" : "Open",
            getPointFn: function () { return { x: info.x, y: info.y, visible: state.mode === "rug" }; },
            onOpenFn: function () {
              window.__prHubDirectOpenBypass = true;
              try {
                if (TourEngine.mode === "kid_intro" || TourEngine.mode === "kid_wait_star") { stopOrbieSpeech(); TourEngine.clearTimersAndDomRings(); TourEngine.runToken++; TourEngine.starPressed = true; TourEngine.mode = "idle"; }
                if (pid === "library_portal") stepIntoNurseryReadingRoom();
                else if (pid === "nametag") openNameTagModal();
                else if (pid === "window_portal") switchRugWorldThroughWindow();
                else if (pid === "tumbling_portal") stepIntoOrOutOfTumblingRoom();
                else if (pid === "moon_portal") openGameById("moon_spin_craters");
                else { var grp = ALL_TOY_GROUPS.find(function (g) { return g.id === pid; }); if (grp && grp.games.length) openGameById(grp.games[0].id); }
              } finally { setTimeout(function () { window.__prHubDirectOpenBypass = false; }, 220); }
            }
          });
        }, true);
      })();
`;
  out = out.replace("      window.__playRugApp = {", prBridge + "\n      window.__playRugApp = {");
  return out;
}
