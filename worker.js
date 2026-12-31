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
    label: "Monday Weekly Kid Story Giveaway + Free Local Readings (Opens Bookmaker)",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Ask your kid one question at dinner tonight:\n\"If we made a real picture book tomorrow, who's the hero and what silly problem happens?\"\n\nDrop their exact words in the comments below (2 or 3 sentences is plenty!).\n\nEvery week I personally read every single child's idea and turn my favorite into a fully illustrated hardcover-style digital + printable picture book — 100% free.\n\nEven better: if you're local (teachers, homeschool groups, classrooms, or library circles), message me — I do free live readings for kids and will happily read your group's custom story out loud.\n\nWant to see where the magic happens (plus 320+ free illustrated books, phonics, and games with zero ads)?\n👉 {{LINK}}\n\nComment your kid's wildest story idea below (or comment BOOK and I'll send you a free starter pass to build one together tonight)!"
  },
  {
    armId: "playrug:fb-bear-giveaway",
    appId: "playrug",
    appName: "playRug",
    openParam: "teddy",
    ref: "fb-bear-giveaway",
    label: "Wednesday Weekly Raggedy Bear Giveaway (Opens Teddy Maker)",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Every little kid has THAT one stuffed animal.\nThe floppy ear. The stitched-up rip on the right foot. The faded ribbon you pray never gets lost at the grocery store.\n\nDrop a comment telling me the story (or a photo!) of your child's most loved, beat-up stuffed friend.\n\nEvery week I pick my favorite story and paint their exact real-life stuffed companion — wear-marks, patches, and all — right into their own storybook playroom for free so it reads and plays alongside them.\n\nWant to try putting 1–3 photos of your child's bear into their room right now (or explore 70+ free Waldorf/Montessori toys and 120 phonics readers)?\n👉 {{LINK}}"
  },
  {
    armId: "playrug:fb-xylophone-quiz",
    appId: "playrug",
    appName: "playRug",
    openParam: "secret-music",
    ref: "fb-xylophone-quiz",
    label: "Friday 8-Bar Xylophone 'Name That Song' Giveaway (Opens Xylophone)",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Parents: bet you didn't think a real 8-bar kids wooden xylophone could play this song without faking a single note. 🎶\n\nNo bent synth notes — just 8 honest C-to-C wooden bars so kids actually learn real music while parents have fun too (we built songbooks from the 1950s through the 2020s).\n\nFirst parent to name this song in the comments wins a free custom illustrated storybook OR a free custom Room Teddy for their kid!\n\nTry playing songs from your decade right here for free:\n👉 {{LINK}}"
  },
  {
    armId: "kidsdesk:reel-bookmaker",
    appId: "kidsdesk",
    appName: "kidsDesk",
    openParam: "bookmaker",
    ref: "reel-bookmaker",
    label: "Bookmaker Magic — Real Custom Books Kids & Families Made",
    defaultUrl: "https://kidsdesk.alongwithyou.app",
    text: "Watch what happens when a kid speaks their own story idea out loud into the open book on kidsDesk.\n\nInside Bookmaker, kids and parents turn their own characters and family stories into full illustrated storybooks across 35 real art styles—and print them out on paper to read and color at the kitchen table.\n\nEvery book you see here was made right inside Bookmaker. Opens straight to Bookmaker in your browser (zero ads): {{LINK}}"
  },
  {
    armId: "playrug:reel-teddy",
    appId: "playrug",
    appName: "playRug",
    openParam: "teddy",
    ref: "reel-teddy",
    label: "Create-a-Teddy — Turn 1–3 Photos Into Their Room Companion",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Every little kid has that one stuffed animal that goes everywhere with them.\n\nSnap 1 to 3 photos of your child's real teddy bear or favorite plushie—and tell the painter any special details like a tiny stitched rip on the right foot or a faded ribbon—and playRug paints them into warm storybook watercolor right inside their room (while wiping your raw photos from server memory immediately).\n\nTry the Room Teddy Maker here: {{LINK}}"
  },
  {
    armId: "playrug:reel-xylophone",
    appId: "playrug",
    appName: "playRug",
    openParam: "secret-music",
    ref: "reel-xylophone",
    label: "Secret Wooden Xylophone — Classics by Decade for Parents & Kids",
    defaultUrl: "https://playrug.alongwithyou.app",
    text: "Parents need a little joy too. Hidden inside playRug is an honest 8-bar wooden C-to-C xylophone where every song is arranged strictly for real wooden bars—no fake synth tricks—sectioned by Kids Songs plus favorites from the 1950s through the 2020s so parents of any age can play a song they love and hand it to their kid.\n\nTap the glowing bars right in your browser (zero ads): {{LINK}}"
  },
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
    text: "I'll be honest—even I hesitate before handing a screen to a kid. We moved to rural Hawai'i for real dirt, real books, and quiet, and most apps feel like the exact opposite of that.\n\nSo I built three calm, zero-ad browser spaces meant to be used for 20 minutes and put away:\n\n1. playRug (ages 2–5): Quiet watercolors, finger-tracing letters in sand, Create-a-Teddy, and 120 simple phonics books for first-time readers (https://playrug.alongwithyou.app/?ref=fb-family-3apps)\n2. kidsDesk (ages 4–12): A wooden desk with 200+ read-aloud stories, 120 early phonics readers, visual math blocks and fraction scales, a built-in shutoff timer, and a book maker you can print on paper ({{LINK}})\n3. backRoom (teens — still being built, feel free to poke around): Posable comic studios plus 30 step-by-step guides for fixing a real bike chain, skate bearings, a flat car tire, or things around the house (https://backroom.alongwithyou.app/?ref=fb-family-3apps)\n\nNo downloads, no logins required to explore, no ads."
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
    text: "I'll be the first to admit I don't think toddlers belong on tablets. We live out in rural Hawai'i, and I'd pick mud, wooden blocks, and a paper picture book over a screen every single day.\n\nStill, every parent hits those 15 minutes where you have to cook dinner or help an older kid. I built playRug—quiet watercolors, sand-tray letter tracing, Create-a-Teddy from your child's real plushie, and 120 gentle first-reader phonics books.\n\nZero ads, opens free in your browser: {{LINK}}"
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
    creatorPreviewKey: "",
    hubPin: "",
    visitors: [],
    members: {},
    setupDoneByApp: { kidsdesk: {}, playrug: {}, backroom: {}, studio: {} },
    autopilot: {
      enabled: false,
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
  st.autopilot = Object.assign(base.autopilot, st.autopilot || {});
  st.autopilot.profileUsers = Object.assign({ kidsdesk: "", playrug: "", backroom: "", studio: "" }, savedProfUsers);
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
  const allowedCatalog = (anySpecific && !hasUmbrella)
    ? BANDIT_CATALOG.filter(a => Boolean(String(pMap[a.appId] || "").trim()))
    : BANDIT_CATALOG;
  const activeCatalog = allowedCatalog.length ? allowedCatalog : BANDIT_CATALOG;
  let pool = activeCatalog.filter(a => !skipped[a.armId]);
  if (!pool.length) pool = activeCatalog;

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
    const vpList = Object.values(st.videoPlacements || {});
    const hasExactVid = vpList.some(p => p && p.appId === arm.appId && p.postRef === arm.ref && p.mediaUrl) ||
      (st.mediaVault || []).some(m => m && m.appId === arm.appId && m.postRef === arm.ref && m.url);
    const hasAppVid = hasExactVid || vpList.some(p => p && p.appId === arm.appId && p.mediaUrl) ||
      (st.mediaVault || []).some(m => m && m.appId === arm.appId && m.url);
    const hasVid = hasAppVid;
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
  const trackedLink = baseUrl + "/?" + (arm.openParam ? ("open=" + encodeURIComponent(arm.openParam) + "&") : "") + "ref=" + encodeURIComponent(arm.ref);
  const caption = arm.text.replace(/\{\{LINK\}\}/g, trackedLink);
  const platforms = mapPlatformNames(ap);

  const vpArr = Object.values(st.videoPlacements || {}).filter(p => p && p.appId === arm.appId && p.mediaUrl);
  const exactPlaced = vpArr.filter(p => p.postRef === arm.ref);
  const isReelArm = /^reel-/i.test(arm.ref || "");
  const slotPlaced = vpArr.filter(p => isReelArm ? (p.slot === "short" || p.slot === "commercial") : (p.slot === "pin" || p.slot === "commercial"));
  const vaultExact = (st.mediaVault || []).filter(m => m && m.appId === arm.appId && m.postRef === arm.ref && m.url);
  const matchingVideos = (st.mediaVault || []).filter(m => m && m.appId === arm.appId && m.url);
  const runIdx = Number((st.refStats[arm.ref] || {}).runs) || 0;
  let chosenVideo = null;
  if (exactPlaced.length) {
    const p = exactPlaced[runIdx % exactPlaced.length];
    chosenVideo = { id: p.videoId, appId: p.appId, name: p.title || p.videoId, url: p.mediaUrl };
  } else if (vaultExact.length) {
    chosenVideo = vaultExact[runIdx % vaultExact.length];
  } else if (slotPlaced.length) {
    const p = slotPlaced[runIdx % slotPlaced.length];
    chosenVideo = { id: p.videoId, appId: p.appId, name: p.title || p.videoId, url: p.mediaUrl };
  } else if (vpArr.length) {
    const p = vpArr[runIdx % vpArr.length];
    chosenVideo = { id: p.videoId, appId: p.appId, name: p.title || p.videoId, url: p.mediaUrl };
  } else if (matchingVideos.length) {
    chosenVideo = matchingVideos[runIdx % matchingVideos.length];
  }

  let publishedOk = false;
  let detail = "";
  let errorHint = "";
  const targetProfileUser = String(((ap.profileUsers && ap.profileUsers[arm.appId]) || ap.profileUser || "")).trim();

  if (!targetProfileUser && !ap.webhookUrl) {
    errorHint = "Add Upload-Post Profile Username for " + arm.appName + " in Connect Key first";
  }

  if (ap.apiKey && targetProfileUser && platforms.length) {
    if (chosenVideo) {
      const videoPublicUrl = chosenVideo.url.startsWith("http")
        ? chosenVideo.url
        : (originBase || "https://launch.cryptobotman.workers.dev").replace(/\/+$/, "") + chosenVideo.url;
      const outFd = new FormData();
      outFd.append("user", targetProfileUser);
      outFd.append("title", caption);
      platforms.forEach(p => outFd.append("platform[]", p));
      outFd.append("video", videoPublicUrl);
      const resp = await fetch("https://api.upload-post.com/api/upload", {
        method: "POST",
        headers: { "Authorization": "Apikey " + ap.apiKey },
        body: outFd
      });
      publishedOk = resp.ok;
      detail = "upload-post-video:" + resp.status + ":@" + targetProfileUser;
      if (!resp.ok) {
        if (resp.status === 403 && platforms.includes("tiktok")) errorHint = "Upload-Post 403: Re-authorize TikTok inside your Upload-Post Basic profile";
        else if (resp.status === 429) errorHint = "Upload-Post 429: Free 10/month upload cap reached";
        else if (resp.status === 401) errorHint = "Upload-Post 401: Check pasted API Key";
        else errorHint = "Upload-Post error " + resp.status + " for @" + targetProfileUser;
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
        if (!resp.ok) errorHint = "Upload-Post text error " + resp.status + " (drop 1 MP4 clip for IG/YT)";
      } else {
        errorHint = "Host 1 MP4 video clip first (IG/YT/TikTok cannot post text-only)";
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

  return { ok: publishedOk, armId: arm.armId, label: arm.label, detail: detail || "no_credentials_or_media", errorHint };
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

    if ((url.pathname === "/giveaways" || url.pathname === "/giveaways/") && request.method === "GET") {
      if (env && env.ASSETS) {
        const gwReq = new Request(new URL("/giveaways.html", request.url), request);
        const assetRes = await env.ASSETS.fetch(gwReq);
        const h = new Headers(assetRes.headers);
        h.set("Content-Type", "text/html; charset=utf-8");
        h.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        h.set("Cache-Control", "no-cache");
        return new Response(assetRes.body, { status: assetRes.status, headers: h });
      }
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
        st.autopilot = Object.assign(st.autopilot, incoming);
        st.autopilot.profileUsers = Object.assign(prevUsers, incoming.profileUsers || {});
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
      const mime = file.type || "video/mp4";
      const ext = mime.toLowerCase().includes("webm") ? "webm" : "mp4";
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
        const proxyPrefix = "/live-room/" + appId + "/";
        const proxyBoot = `<base href="${proxyPrefix}"><script>
(function(){
  var PFX = ${JSON.stringify(proxyPrefix)};
  try { Object.defineProperty(navigator, "serviceWorker", { value: undefined }); } catch(_e) {}
  if (location.search && location.search.indexOf("videostudio=1") !== -1) {
    try { localStorage.removeItem("kd_bedtime_state_v1"); localStorage.removeItem("kd_daytime_session_timer_v1"); } catch(_e) {}
  }
  function isHubDirectApi(p) {
    return p.indexOf("/live-room/") === 0 || p.indexOf("/api/config") === 0 || p.indexOf("/api/pulse") === 0 || p.indexOf("/api/tts") === 0 || p.indexOf("/api/free-tts") === 0 || p.indexOf("/api/inbox/ingest") === 0;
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
        if (appId === "kidsdesk") html = injectKidsDeskLaunchRoomSync(html);
        else if (appId === "backroom") html = injectBackroomLaunchRoomSync(html);
        else if (appId === "playrug") html = injectPlayRugLaunchRoomSync(html);

        const outHdrs = new Headers(upRes.headers);
        outHdrs.delete("content-length");
        outHdrs.delete("content-security-policy");
        outHdrs.delete("x-frame-options");
        outHdrs.set("cache-control", "no-store");
        return new Response(html, { status: upRes.status, headers: outHdrs });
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
