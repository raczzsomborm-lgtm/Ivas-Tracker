/* Másnapló – „Ami tegnap még jó ötletnek tűnt”.
   A felület és a logika. Az adatbázist és a fiókokat a backend.js adja. */
(() => {
  "use strict";

  /* ---------- alapbeállítások ---------- */
  const CATS = [
    { id: "shot", name: "Rövid", short: "Rövid", ml: 40, pts: 5, quick: "Egyéb", placeholder: "pl. Becherovka",
      defaults: ["Jägermeister", "Unicum", "Pálinka", "Tequila", "Vodka", "Rum", "Whisky", "Gin", "Egyéb"] },
    { id: "wine", name: "Bor", short: "Bor", ml: 100, pts: 3, quick: "Egyéb", placeholder: "pl. Tokaji",
      defaults: ["Fehér", "Vörös", "Rozé", "Fröccs", "Pezsgő", "Egyéb"] },
    { id: "beer", name: "Sör", short: "Sör", ml: 500, pts: 2, quick: "Egyéb", placeholder: "pl. Cider",
      defaults: ["Világos", "Barna", "Búza", "IPA", "Egyéb"] },
    { id: "water", name: "Víz, üdítő", short: "Víz", ml: 300, pts: 0.25, quick: "Víz", placeholder: "pl. Kóla", quiet: true,
      defaults: ["Víz", "Üdítő"] },
  ];
  const CAT_BY_ID = Object.fromEntries(CATS.map(c => [c.id, c]));
  const VOMIT_PTS = 20;
  const DAY_START_HOUR = 6;
  const NAME_MAX = 24;
  const PARTY_NAME_MAX = 40;
  const USERNAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{2,19}$/;
  const USERNAME_HINT = "3–20 karakter: angol betűk, számok, pont, kötőjel vagy aláhúzás, ékezet nélkül.";
  const FLOZ_ML = 28.4130625;
  const PALETTE = ["#E4572E", "#F3A712", "#3BB273", "#2D9CDB", "#9B5DE5", "#F15BB5", "#00B8A9", "#C0A16B"];
  const SVGNS = "http://www.w3.org/2000/svg";
  // A hozzájárulás verziója: ha változik, mindenki újra látja a hozzájárulási képernyőt (a feltételek lényeges módosításakor is emelni kell).
  const CONSENT_V = "2026-12-05d";
  // A Felhasználási feltételek és az Adatkezelési tájékoztató „Utolsó módosítás” dátuma.
  const TERMS_DATE = "2026. december 5.";
  const PRIVACY_DATE = "2026. december 5.";
  const MIGRATION_V = 1;
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const RECENT_DAY = 10;
  const GAME_MAX = { name: 60, players: 30, tools: 300, desc: 2000 };
  // Kocsmák: a 10 választható profilkép, a név és az üzenet hossza, a meghívókód és az azonosító formája.
  const KICONS = [
    { id: "01", file: "01-koccinto-korsok.svg", name: "Koccintó korsók" },
    { id: "02", file: "02-sorcsap.svg", name: "Sörcsap" },
    { id: "03", file: "03-hordo.svg", name: "Hordó" },
    { id: "04", file: "04-harom-kupica.svg", name: "Három kupica" },
    { id: "05", file: "05-tequila.svg", name: "Tequila" },
    { id: "06", file: "06-martini.svg", name: "Martini" },
    { id: "07", file: "07-bor-es-pohar.svg", name: "Bor és pohár" },
    { id: "08", file: "08-koccinto-borospoharak.svg", name: "Koccintó borospoharak" },
    { id: "09", file: "09-diszkogomb.svg", name: "Diszkógömb" },
    { id: "10", file: "10-ejszakai-sor.svg", name: "Éjszakai sör" },
  ];
  const KICON_BY_ID = Object.fromEntries(KICONS.map(i => [i.id, i]));
  const KNAME_MAX = 40;
  const MSG_MAX = 500;
  const MSG_PAGE = 50;
  const KCODE_RE = /^[a-z0-9]{8}$/;
  const KID_RE = /^[A-Za-z0-9]{10,40}$/;
  const TABS = ["games", "calendar", "kocsma", "map", "profile"];
  // Naptár (2. ütem): saját események, bejelentett bulik, Google Naptár-import.
  const EV_TITLE_MAX = 80;
  const EV_NOTE_MAX = 500;
  const EV_SPAN_MAX = 60;      // egy esemény legfeljebb ennyi napos
  const PLAN_SPAN_MAX = 14;    // egy bejelentett buli legfeljebb ennyi napos (előre bármennyire be lehet jelenteni)
  const PLAN_TIME_DEFAULT = "06:00"; // a bejelentett buli kezdése, ha a bejelentő nem ad meg mást (a bulinap kezdete)
  const PUSH_LEADS = [30, 60, 120];  // emlékeztető ennyi perccel a kezdés előtt (telefononként választható)
  const PUSH_LEAD_DEFAULT = 60;
  const PUSH_DENIED = "Az értesítéseket letiltottad ennek az oldalnak. Engedélyezd a böngészőben (Chrome: a cím melletti ikon → Értesítések) vagy a telefon beállításaiban, aztán válaszd újra.";
  const PLACE_MAX = 100;       // helyszín (szöveg)
  const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  const GCAL_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";
  const GIS_SRC = "https://accounts.google.com/gsi/client";
  const GCAL_API = "https://www.googleapis.com/calendar/v3/";
  const GCAL_PAST = 30, GCAL_AHEAD = 180;   // az import ennyi napra néz vissza, illetve előre
  const OWNER_UID = (() => {
    const u = window.MASNAPLO_OWNER_UID;
    return typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u.trim()) ? u.trim() : "";
  })();
  const OWNER_WINDOW_MS = 14 * 60 * 1000;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const RULES_MSG = "A Firestore szabályai elavultak. Másold be az új firestore.rules tartalmát a Firebase konzolba (Firestore, Rules), és nyomj Publish-t.";

  /* ---------- segédfüggvények ---------- */
  const $ = (sel) => document.querySelector(sel);
  function el(tag, attrs, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of children) {
      if (c == null || c === false) continue;
      e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  function svgEl(tag, attrs) {
    const e = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) e.setAttribute(k, String(v));
    return e;
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function cleanName(s) {
    const n = String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
    // A Firestore nem enged „__valami__” alakú mezőnevet; az italneveket mezőnévként tároljuk.
    return /^__.*__$/.test(n) ? n.replace(/^_+/, "_") : n;
  }
  function num(x) { const n = Number(x); return Number.isFinite(n) && n > 0 ? n : 0; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function errCode(e) { return e && e.code ? String(e.code).replace(/^firestore\//, "") : ""; }
  function colorFor(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return PALETTE[h % PALETTE.length];
  }
  // Sötét vagy világos betű a színes monogramhoz, hogy jól olvasható legyen.
  function inkOn(hex) {
    const v = parseInt(String(hex).slice(1), 16);
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const L = 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
    return L > 0.3 ? "#17221D" : "#FFFFFF";
  }
  function monogram(name) {
    const s = String(name || "").trim();
    if (!s) return "?";
    const parts = s.split(/[\s._-]+/).filter(Boolean);
    const first = (p) => Array.from(p)[0] || "";
    const m = parts.length > 1 ? first(parts[0]) + first(parts[1]) : first(s);
    return m.toLocaleUpperCase("hu");
  }
  function avatar(id, name, size) {
    const bg = colorFor(id);
    return el("span", { class: "avatar" + (size ? " " + size : ""), style: "background:" + bg + ";color:" + inkOn(bg), "aria-hidden": "true", text: monogram(name) });
  }
  function ago(t) {
    if (!t) return "";
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "épp most";
    const m = Math.floor(s / 60);
    if (m < 60) return m + " perce";
    const h = Math.floor(m / 60);
    if (h < 24) return h + " órája";
    return Math.floor(h / 24) + " napja";
  }
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function isStandalone() {
    try { if (window.matchMedia("(display-mode: standalone)").matches) return true; } catch (e) {}
    return navigator.standalone === true;
  }
  function fmtNum(n, digits) { return Number(n).toLocaleString("hu-HU", { maximumFractionDigits: digits }); }
  function fmtPts(p) { return fmtNum(p, 2).replace(/^-/, "−"); }
  function fmtVol(ml) {
    if (!ml) return S.units === "imperial" ? "0 fl oz" : "0 l";
    if (S.units === "imperial") {
      const oz = ml / FLOZ_ML;
      return oz < 20 ? fmtNum(oz, 1) + " fl oz" : fmtNum(oz / 20, 1) + " pint";
    }
    if (ml < 100) return fmtNum(ml / 10, 1) + " cl";
    if (ml < 1000) return fmtNum(ml / 100, 1) + " dl";
    return fmtNum(ml / 1000, 2) + " l";
  }
  function fmtDate(t) {
    try { return new Date(t).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return ""; }
  }
  /* ---------- napok ---------- */
  // Egy „buli-nap” hajnali 6-tól másnap hajnali 6-ig tart.
  function keyOf(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayKey(ts) { return keyOf(new Date(ts - DAY_START_HOUR * 3600 * 1000)); }
  function todayKey() { return dayKey(Date.now()); }
  function thisYear() { return todayKey().slice(0, 4); }
  function keyDate(key) { const p = key.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
  function shiftDay(key, n) { const d = keyDate(key); d.setDate(d.getDate() + n); return keyOf(d); }
  // A nap dele: ehhez az időponthoz tartozó buli-nap mindig maga a nap.
  function dayNoon(key) { return keyDate(key).getTime(); }
  function dayLabel(key) {
    try { return keyDate(key).toLocaleDateString("hu-HU", { month: "short", day: "numeric" }); }
    catch (e) { return key.slice(5); }
  }
  function dayLong(key) {
    try { return keyDate(key).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric", weekday: "long" }); }
    catch (e) { return key; }
  }
  function dayRel(key) {
    const t = todayKey();
    if (key === t) return "Ma";
    if (key === shiftDay(t, -1)) return "Tegnap";
    let wd = "";
    try { wd = keyDate(key).toLocaleDateString("hu-HU", { weekday: "long" }); } catch (e) {}
    return wd ? wd.charAt(0).toLocaleUpperCase("hu") + wd.slice(1) : "";
  }
  function passwordChecks(p) {
    const s = String(p || "");
    return { len: s.length >= 8, lower: /\p{Ll}/u.test(s), upper: /\p{Lu}/u.test(s), digit: /\p{Nd}/u.test(s) };
  }
  function passwordOk(p) { const c = passwordChecks(p); return c.len && c.lower && c.upper && c.digit; }
  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  /* ---------- állapot ---------- */
  const S = {
    phase: "boot", // boot | auth | pickname | consent | banned | loading | ready | error | noconfig | authoff | offline | bootfail | rulesold
    started: false, backend: null, myId: null,
    username: "", usernameKey: "", legacy: false, authMode: "signup", pickMsg: "",
    email: "", emailReal: false, emailVerified: false,
    isOwner: false, ownerUntil: 0, bans: new Set(), banned: false, privParties: null,
    tab: "kocsma", partyOpen: null, person: null,
    // a megnyitott buli (élő adatok)
    party: null, unsub: null, metaUnsub: null, votesUnsub: null,
    docs: new Map(), votes: new Map(), partyMeta: null, partyLoaded: false,
    stale: false, errorCode: "", readOnly: false, votesError: false,
    // napi napló
    days: new Map(), daysLoaded: false, daysSynced: false, daysError: false, dayShow: 30, pastShow: 8,
    prefs: null, prefsTimer: null,
    derivePending: new Set(), deriveTimer: null, deriveError: false,
    migrated: 0, migrating: false, migrationDone: false, migrationError: false, migrationTimer: null,
    // ivós játékok
    games: new Map(), gamesLoaded: false, gamesError: false, gameQuery: "",
    sharedGames: new Map(), sharedLoaded: false, sharedError: false, gameTab: "app", gamesMigrated: false,
    sheet: null, fresh: null, invite: null, deleting: false,
    stats: new Map(), statsDelta: { years: {}, days: {} }, statsTimer: null, statsError: false,
    installPrompt: null,
    units: lsGet("strigula-units") === "imperial" ? "imperial" : "metric",
    chartTip: null, chartScroll: {},
    // kocsmák
    privK: null,                 // a private.kocsmak: kocsma azonosító → belépés ideje (a kocsmáim)
    kocsmak: new Map(),          // kocsma azonosító → { name, icon, code, owner, party, createdAt } (élő)
    kUnsubs: new Map(), kVerifying: new Set(), kRetry: new Map(), kRecheck: new Set(), privKmsg: [], privServer: false, orphanScan: false,
    kocsma: null,                // az aktív kocsma
    kMembers: new Map(), kMembersLoaded: false, kMembersUnsub: null,
    kMsgs: [], kMsgsLoaded: false, kMsgsFull: false, kMsgsError: false, kMsgsUnsub: null, kMsgLimit: MSG_PAGE,
    kScreen: null, kUser: null, kMonth: null, kLeaving: new Set(), kInvite: null, chatScrollDown: false,
    kMembersServer: null, kClaiming: false, kClaimTimer: null, kRepaired: new Set(),
    // a saját, bulikon megszavazott hányásaim hónaponként (a havi ranglistához)
    myVomits: null, vParties: null, vGen: 0, vTimer: null, vBusy: false, vAgain: false, vSig: "", vAll: false, vDirty: new Set(), kVSent: new Map(),
    playersFresh: false, votesFresh: false,
    // barátok
    friends: new Map(), friendsLoaded: false, reqIn: new Map(), reqOut: new Map(), socialError: false,
    dismissing: new Set(), profUser: null,
    // naptár
    events: new Map(), eventsLoaded: false, eventsSynced: false, eventsError: false,
    kPlans: new Map(), kPlanUnsubs: new Map(), kPlanFail: new Map(), plansError: false,
    calMonth: null, calSel: null, calView: "month", rsvpChecked: new Set(), autoBusy: false,
    gcal: null, pinvites: new Map(), pinvLoaded: false, pinvSent: new Set(),
    // emlékeztetők: a fiókom telefonjainak azonosítói (tid → {lead, at}) és a szerveren lévő emlékeztetőim (kód → …)
    push: { tokens: new Map(), loaded: false, started: false, busy: false, rem: null, remBusy: false, remAgain: false, clean: false, unsub: null },
  };

  /* ---------- buli kódok és a Bulijaim lista (ezen a telefonon) ---------- */
  function cleanParty(s) {
    if (!s) return null;
    const c = String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    return c.length >= 3 ? c : null;
  }
  function newPartyCode() {
    const a = "abcdefghjkmnpqrstuvwxyz23456789";
    const b = new Uint8Array(8);
    crypto.getRandomValues(b);
    return "buli-" + Array.from(b, x => a[x % a.length]).join("");
  }
  function cleanPartyName(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, PARTY_NAME_MAX); }
  function defaultPartyName(key) { return "Buli, " + fmtDate(dayNoon(key || todayKey())); }
  function loadParties() {
    let a = [];
    try { a = JSON.parse(lsGet("strigula-parties") || "[]"); } catch (e) {}
    if (!Array.isArray(a)) return [];
    return a.filter(p => p && typeof p.code === "string" && cleanParty(p.code) === p.code)
      .map(p => ({ code: p.code, name: typeof p.name === "string" ? cleanPartyName(p.name) : "", at: num(p.at), created: num(p.created) }));
  }
  function saveParties(list) { lsSet("strigula-parties", JSON.stringify(list.slice(0, 80))); }
  function rememberParty(code, patch) {
    if (!code) return;
    const list = loadParties();
    let p = list.find(x => x.code === code);
    if (!p) { p = { code, name: "", at: 0, created: 0 }; list.push(p); }
    for (const [k, v] of Object.entries(patch || {})) {
      if (k === "at") p.at = Math.max(p.at, num(v));
      else if (v != null && v !== "") p[k] = v;
    }
    list.sort((a, b) => b.at - a.at);
    saveParties(list);
  }
  function loadHidden() {
    try { const a = JSON.parse(lsGet("strigula-hidden-parties") || "[]"); return new Set(Array.isArray(a) ? a.filter(x => typeof x === "string") : []); }
    catch (e) { return new Set(); }
  }
  function saveHidden(set) { lsSet("strigula-hidden-parties", JSON.stringify([...set].slice(-200))); }
  // Levétel a listáról: csak ezen a telefonon, és a szerverről sem töltjük vissza.
  function forgetParty(code) {
    saveParties(loadParties().filter(p => p.code !== code));
    const h = loadHidden(); h.add(code); saveHidden(h);
  }
  function unhideParty(code) {
    const h = loadHidden();
    if (h.delete(code)) saveHidden(h);
  }
  // Belépés után a szerveren tárolt bulikat visszatesszük a listába (pl. újratelepítés után).
  function restoreParties() {
    const srv = S.privParties;
    if (!srv || typeof srv !== "object") return;
    const hidden = loadHidden();
    const local = new Set(loadParties().map(p => p.code));
    const missing = Object.entries(srv)
      .filter(([c]) => cleanParty(c) === c && !local.has(c) && !hidden.has(c))
      .sort((a, b) => num(b[1]) - num(a[1]))
      .slice(0, 40);
    for (const [c, t] of missing) rememberParty(c, { at: num(t) });
    fetchPartyNames(missing.map(([c]) => c));
  }
  // A napjaimban szereplő bulik is kerüljenek a listába.
  function learnParties() {
    const hidden = loadHidden();
    const local = new Map(loadParties().map(p => [p.code, p]));
    const latest = new Map();
    for (const [key, d] of S.days) {
      if (!d.party) continue;
      const t = dayNoon(key);
      if (!latest.has(d.party) || latest.get(d.party) < t) latest.set(d.party, t);
    }
    const need = [];
    for (const [code, t] of latest) {
      const p = local.get(code);
      if (!hidden.has(code) && (!p || p.at < t)) rememberParty(code, { at: t });
      if ((!p || !p.name) && !partyNames.has(code)) need.push(code);
    }
    fetchPartyNames(need);
  }
  const nameAsked = new Set();
  const partyNames = new Map();
  function fetchPartyNames(codes) {
    if (!S.backend || typeof S.backend.getPartyMeta !== "function") return;
    const todo = [...new Set(codes)].filter(c => !nameAsked.has(c)).slice(0, 40);
    if (!todo.length) return;
    todo.forEach(c => nameAsked.add(c));
    Promise.all(todo.map(c => Promise.resolve().then(() => S.backend.getPartyMeta(c)).then((m) => {
      const name = m && typeof m.name === "string" ? cleanPartyName(m.name) : "";
      if (!name) return;
      partyNames.set(c, name);
      if (!loadHidden().has(c)) rememberParty(c, { name, created: num(m.createdAt) });
    }).catch(() => {}))).then(() => { if (S.phase === "ready") renderAll(); });
  }
  function partyName(code) {
    if (!code) return "";
    if (code === S.party && S.partyMeta && S.partyMeta.name) return S.partyMeta.name;
    const saved = loadParties().find(p => p.code === code);
    return (saved && saved.name) || partyNames.get(code) || code;
  }
  function inviteUrl(code) {
    const u = new URL(location.href);
    u.search = "";
    u.hash = "";
    u.searchParams.set("buli", code);
    return u.toString();
  }

  /* ---------- egy ember egy bulin (a buli résztvevői dokumentuma) ---------- */
  function sanitize(src) {
    const d = src && typeof src === "object" ? src : {};
    const out = { v: 1, name: cleanName(typeof d.name === "string" ? d.name : ""), cats: {}, recent: [], updatedAt: num(d.updatedAt) };
    const cats = d.cats && typeof d.cats === "object" ? d.cats : {};
    for (const c of CATS) {
      const s = cats[c.id] && typeof cats[c.id] === "object" ? cats[c.id] : {};
      const map = new Map();
      for (const it of Array.isArray(s.items) ? s.items : []) {
        if (!it || typeof it.name !== "string") continue;
        const name = cleanName(it.name);
        const n = Math.floor(num(it.n));
        if (!name || n <= 0) continue;
        map.set(name, Math.min(9999, (map.get(name) || 0) + n));
      }
      const custom = [];
      for (const x of Array.isArray(s.custom) ? s.custom : []) {
        if (typeof x !== "string") continue;
        const nm = cleanName(x);
        if (nm && !custom.includes(nm) && !c.defaults.includes(nm)) custom.push(nm);
      }
      const q = typeof s.quick === "string" ? cleanName(s.quick) : "";
      out.cats[c.id] = { items: [...map].map(([name, n]) => ({ name, n })), custom: custom.slice(-30), quick: q || null };
    }
    for (const r of Array.isArray(d.recent) ? d.recent : []) {
      if (!r || !CAT_BY_ID[r.c] || typeof r.d !== "string") continue;
      const dn = cleanName(r.d);
      if (!dn) continue;
      out.recent.push({ c: r.c, d: dn, t: num(r.t) });
      if (out.recent.length >= 8) break;
    }
    return out;
  }
  function catTotal(doc, cat) { return doc.cats[cat.id].items.reduce((s, i) => s + i.n, 0); }
  function catMl(doc, cat) { return catTotal(doc, cat) * cat.ml; }
  function alcoholTotal(doc) { return CATS.filter(c => !c.quiet).reduce((s, c) => s + catTotal(doc, c), 0); }
  function alcoholMl(doc) { return CATS.filter(c => !c.quiet).reduce((s, c) => s + catMl(doc, c), 0); }
  function label(cid, d) { return d === "Egyéb" ? "egyéb " + CAT_BY_ID[cid].name.toLocaleLowerCase("hu") : d; }
  function allPeople() { return S.docs; }
  function displayName(id, doc) {
    if (id === S.myId && S.username) return S.username;
    const st = S.stats.get(id);
    return (st && st.username) || (doc && doc.name) || "Névtelen";
  }

  /* ---------- saját italnevek és az utoljára választott fajta ---------- */
  function emptyPrefs() { const o = {}; for (const c of CATS) o[c.id] = { custom: [], quick: null }; return o; }
  function sanitizePrefs(src) {
    const out = emptyPrefs();
    const d = src && typeof src === "object" ? src : {};
    for (const c of CATS) {
      const s = d[c.id] && typeof d[c.id] === "object" ? d[c.id] : {};
      const custom = [];
      for (const x of Array.isArray(s.custom) ? s.custom : []) {
        if (typeof x !== "string") continue;
        const nm = cleanName(x);
        if (nm && !custom.includes(nm) && !c.defaults.includes(nm)) custom.push(nm);
      }
      out[c.id].custom = custom.slice(-30);
      const q = typeof s.quick === "string" ? cleanName(s.quick) : "";
      out[c.id].quick = q || null;
    }
    return out;
  }
  function prefs() { return S.prefs || (S.prefs = emptyPrefs()); }
  function quickOf(cid) { return prefs()[cid].quick || CAT_BY_ID[cid].quick; }
  function savePrefsSoon() { clearTimeout(S.prefsTimer); S.prefsTimer = setTimeout(savePrefs, 800); }
  function savePrefs() {
    clearTimeout(S.prefsTimer);
    S.prefsTimer = null;
    if (!S.backend || typeof S.backend.savePrefs !== "function" || S.readOnly) return;
    Promise.resolve().then(() => S.backend.savePrefs(clone(prefs()))).catch(() => {});
  }

  /* ---------- napi napló ---------- */
  // Az italnevek mezőnevek: prototípus nélküli objektum, hogy egy „constructor” nevű ital se okozzon gondot.
  function emptyDay() { const cats = {}; for (const c of CATS) cats[c.id] = Object.create(null); return { cats, recent: [], party: null, updatedAt: 0 }; }
  function sanitizeDay(src) {
    const d = src && typeof src === "object" ? src : {};
    const out = emptyDay();
    const cats = d.cats && typeof d.cats === "object" ? d.cats : {};
    for (const c of CATS) {
      const m = cats[c.id] && typeof cats[c.id] === "object" ? cats[c.id] : {};
      for (const [name, v] of Object.entries(m)) {
        const n = Math.floor(Number(v));
        if (!name || name.length > 60 || !(n > 0)) continue;
        out.cats[c.id][name] = Math.min(9999, n);
      }
    }
    for (const r of Array.isArray(d.recent) ? d.recent : []) {
      if (!r || !CAT_BY_ID[r.c] || typeof r.d !== "string" || !r.d) continue;
      out.recent.push({ c: r.c, d: r.d, t: num(r.t) });
    }
    out.recent.sort((a, b) => b.t - a.t);
    out.recent = out.recent.slice(0, RECENT_DAY);
    out.party = typeof d.party === "string" && cleanParty(d.party) === d.party ? d.party : null;
    out.updatedAt = num(d.updatedAt);
    return out;
  }
  function dayCount(day, cid) { let s = 0; for (const n of Object.values(day.cats[cid])) s += n; return s; }
  function dayItem(day, cid, name) { const v = day.cats[cid][name]; return typeof v === "number" ? v : 0; }
  function dayCounts(day) { const o = emptyCounts(); for (const c of CATS) o[c.id] = dayCount(day, c.id); return o; }
  function dayHasItems(day) { return CATS.some(c => dayCount(day, c.id) > 0); }
  function getDay(key) { return S.days.get(key) || null; }
  function ensureDay(key) { let d = S.days.get(key); if (!d) { d = emptyDay(); S.days.set(key, d); } return d; }
  function todayParty() { const d = getDay(todayKey()); return d ? d.party : null; }
  function myPartyDays(code) { return [...S.days.entries()].filter(([, d]) => d.party === code).map(([k]) => k).sort(); }
  function drinkList(day, cat) {
    const p = prefs()[cat.id];
    const names = cat.defaults.filter(n => n !== "Egyéb");
    const push = (n) => { if (n !== "Egyéb" && !names.includes(n)) names.push(n); };
    p.custom.forEach(push);
    Object.keys(day.cats[cat.id]).forEach(push);
    if (cat.defaults.includes("Egyéb") || dayItem(day, cat.id, "Egyéb") > 0) names.push("Egyéb");
    return names.map(n => ({ name: n, n: dayItem(day, cat.id, n), custom: !cat.defaults.includes(n) }));
  }

  /* ---------- a buli összesítése a napokból ----------
     A parties/{kód}/players/{uid} dokumentum a felhasználó azon napjainak összege, amelyek ehhez a bulihoz tartoznak.
     Ugyanez a számolás van a backend.js-ben is (deriveFromDays); a kettőnek egyeznie kell. */
  function deriveParty(code) {
    const sums = {};
    for (const c of CATS) sums[c.id] = new Map();
    let recent = [];
    let n = 0;
    for (const d of S.days.values()) {
      if (d.party !== code) continue;
      n++;
      for (const c of CATS) {
        for (const [nm, v] of Object.entries(d.cats[c.id])) sums[c.id].set(nm, Math.min(9999, (sums[c.id].get(nm) || 0) + v));
      }
      recent = recent.concat(d.recent);
    }
    if (!n) return null;
    recent.sort((a, b) => b.t - a.t);
    const out = { v: 1, name: cleanName(S.username) || "Névtelen", cats: {}, recent: recent.slice(0, 8).map(r => ({ c: r.c, d: r.d, t: r.t })), updatedAt: Date.now() };
    for (const c of CATS) {
      out.cats[c.id] = { items: [...sums[c.id]].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([name, k]) => ({ name, n: k })), custom: [], quick: null };
    }
    return out;
  }
  function canonItems(doc) {
    return CATS.map(c => doc.cats[c.id].items.filter(i => i.n > 0).map(i => i.name + "\u0000" + i.n).sort().join("\u0001")).join("\u0002");
  }
  function samePlayer(have, want) { const w = sanitize(want); return have.name === w.name && canonItems(have) === canonItems(w); }
  function canDerive() {
    return !!S.backend && S.phase === "ready" && S.daysSynced && S.migrationDone && !S.deriveError && !S.readOnly;
  }
  function scheduleDerive(code) {
    if (!code) return;
    S.derivePending.add(code);
    clearTimeout(S.deriveTimer);
    S.deriveTimer = setTimeout(flushDerive, 600);
  }
  // Csak akkor írunk, ha a napok a szerverről is megjöttek és az átállás kész, különben hiányos adatból számolnánk.
  function flushDerive() {
    clearTimeout(S.deriveTimer);
    S.deriveTimer = null;
    if (!S.derivePending.size || !canDerive()) return;
    const codes = [...S.derivePending];
    S.derivePending.clear();
    for (const code of codes) {
      const doc = deriveParty(code);
      Promise.resolve()
        .then(() => (doc ? S.backend.setPlayer(code, S.myId, doc) : S.backend.deletePlayer(code, S.myId)))
        .catch((e) => {
          if (errCode(e) === "permission-denied") { S.deriveError = true; renderAll(); }
          else toast("A buli összesítését nem sikerült frissíteni. Nézd meg a netet.");
        });
    }
  }
  // Önjavítás: ha a megnyitott buliban a saját összesítésem nem egyezik a napjaimmal, újraírjuk.
  // Ha nincs ehhez a bulihoz rendelt napom (régi buli), nem nyúlunk hozzá.
  function checkMyParty() {
    const code = S.party;
    if (!code || !S.partyLoaded || !canDerive() || S.derivePending.has(code)) return;
    const want = deriveParty(code);
    if (!want) return;
    const have = S.docs.get(S.myId);
    if (!have || !samePlayer(have, want)) scheduleDerive(code);
  }

  /* ---------- éves, összesített és napi statisztika ---------- */
  function emptyCounts() { const o = {}; for (const c of CATS) o[c.id] = 0; return o; }
  function cleanCounts(src) {
    const o = emptyCounts();
    if (src && typeof src === "object") for (const c of CATS) o[c.id] = Math.floor(Number(src[c.id])) || 0;
    return o;
  }
  function sanitizeStats(src) {
    const d = src && typeof src === "object" ? src : {};
    const years = {}, days = {};
    if (d.years && typeof d.years === "object") {
      for (const [y, v] of Object.entries(d.years)) if (/^\d{4}$/.test(y)) years[y] = cleanCounts(v);
    }
    if (d.days && typeof d.days === "object") {
      for (const [k, v] of Object.entries(d.days)) if (DAY_RE.test(k)) days[k] = cleanCounts(v);
    }
    const username = typeof d.username === "string" && USERNAME_RE.test(d.username) ? d.username : "";
    return { total: cleanCounts(d.total), years, days, username };
  }
  function alcOf(counts) { return CATS.filter(c => !c.quiet).reduce((s, c) => s + Math.max(0, counts[c.id]), 0); }
  function alcMlOf(counts) { return CATS.filter(c => !c.quiet).reduce((s, c) => s + Math.max(0, counts[c.id]) * c.ml, 0); }
  function statsOf(id) {
    const st = sanitizeStats(S.stats.get(id));
    if (id === S.myId) {
      for (const part of ["years", "days"]) {
        for (const [k, d] of Object.entries(S.statsDelta[part])) {
          const c = st[part][k] || (st[part][k] = emptyCounts());
          for (const cat of CATS) c[cat.id] += d[cat.id] || 0;
        }
      }
      for (const d of Object.values(S.statsDelta.years)) for (const cat of CATS) st.total[cat.id] += d[cat.id] || 0;
    }
    return st;
  }
  function groupStats() {
    const ids = new Set(S.stats.keys());
    if (S.myId) ids.add(S.myId);
    const y = thisYear();
    const out = { year: emptyCounts(), total: emptyCounts() };
    for (const id of ids) {
      const st = statsOf(id);
      const yc = st.years[y] || emptyCounts();
      for (const c of CATS) { out.year[c.id] += Math.max(0, yc[c.id]); out.total[c.id] += Math.max(0, st.total[c.id]); }
    }
    return out;
  }
  function statsAdd(cid, delta, key) {
    const dk = DAY_RE.test(key || "") ? key : todayKey();
    for (const [part, k] of [["years", dk.slice(0, 4)], ["days", dk]]) {
      const c = S.statsDelta[part][k] || (S.statsDelta[part][k] = emptyCounts());
      c[cid] += delta;
    }
    clearTimeout(S.statsTimer);
    S.statsTimer = setTimeout(flushStats, 300);
  }
  function flushStats() {
    clearTimeout(S.statsTimer);
    S.statsTimer = null;
    const out = { years: {}, days: {} };
    let any = false;
    for (const part of ["years", "days"]) {
      for (const [k, c] of Object.entries(S.statsDelta[part])) {
        const o = {};
        for (const cat of CATS) if (c[cat.id]) { o[cat.id] = c[cat.id]; any = true; }
        if (Object.keys(o).length) out[part][k] = o;
      }
    }
    S.statsDelta = { years: {}, days: {} };
    if (!any || !S.backend || S.statsError || typeof S.backend.addStats !== "function") return;
    Promise.resolve().then(() => S.backend.addStats(S.myId, out)).catch((e) => {
      if (errCode(e) === "permission-denied") { S.statsError = true; renderAll(); }
      else toast("A statisztikát nem sikerült menteni. Nézd meg a netet.");
    });
  }

  /* ---------- verseny és hányás-szavazás ---------- */
  function sanitizeVotes(d) {
    const on = {};
    const src = d && d.on && typeof d.on === "object" ? d.on : {};
    for (const [k, v] of Object.entries(src)) {
      if (!v || typeof v !== "object") continue;
      const e = {};
      if (v.v === true || v.v === false) e.v = v.v;
      const n = Math.floor(Number(v.n));
      if (Number.isFinite(n) && n >= 1 && n <= 50) e.n = n;
      if ("v" in e || "n" in e) on[k] = e;
    }
    return on;
  }
  function myVote(subject) { const on = S.votes.get(S.myId); return (on && on[subject]) || null; }
  // A többiek szavaznak (aki hányt, az nem). Büntetés, ha a többiek több mint fele igennel szavaz.
  function vomitInfo(subject) { return vomitCalc(subject, allPeople().keys(), S.votes); }
  // Ugyanez a számolás a havi ranglistához is (a buli résztvevői és szavazatai alapján).
  function vomitCalc(subject, playerIds, votes) {
    const eligible = [...playerIds].filter(id => id !== subject);
    let yes = 0, no = 0;
    const ns = [];
    for (const id of eligible) {
      const on = votes.get(id);
      const e = on && on[subject];
      if (!e) continue;
      if (e.v === true) yes++;
      else if (e.v === false) no++;
      if (e.n >= 1) ns.push(e.n);
    }
    const need = Math.floor(eligible.length / 2) + 1;
    const confirmed = eligible.length > 0 && yes >= need;
    const agreed = ns.length > 0 && ns.every(n => n === ns[0]);
    const count = confirmed ? (agreed ? ns[0] : 1) : 0;
    return { eligible: eligible.length, yes, no, need, confirmed, submitted: ns.sort((a, b) => a - b), agreed, count };
  }
  function basePoints(doc) { return CATS.reduce((s, c) => s + c.pts * catTotal(doc, c), 0); }
  function ranking() {
    const rows = [...allPeople().entries()].map(([id, doc]) => {
      const v = vomitInfo(id);
      return { id, doc, vomits: v.count, pts: basePoints(doc) - VOMIT_PTS * v.count };
    });
    rows.sort((a, b) => b.pts - a.pts
      || displayName(a.id, a.doc).localeCompare(displayName(b.id, b.doc), "hu", { sensitivity: "base" }));
    for (const r of rows) r.rank = 1 + rows.filter(o => o.pts > r.pts).length;
    return rows;
  }
  function onVoteError(e) {
    if (errCode(e) === "permission-denied") { S.votesError = true; renderAll(); }
    else toast("A szavazatot nem sikerült elmenteni. Nézd meg a netet.");
  }
  function isMember() { return !!S.party && S.docs.has(S.myId); }
  function castVote(subject, value) {
    if (!S.party || !S.backend || subject === S.myId || !isMember() || typeof S.backend.setVote !== "function") return;
    const cur = myVote(subject);
    const next = cur && cur.v === value ? null : value;
    const on = Object.assign({}, S.votes.get(S.myId) || {});
    if (next === null) delete on[subject];
    else if (next === true) on[subject] = Object.assign({}, on[subject] || {}, { v: true });
    else on[subject] = { v: false };
    S.votes.set(S.myId, on);
    renderAll();
    Promise.resolve().then(() => S.backend.setVote(S.party, subject, next)).catch(onVoteError);
  }
  function setVomitCount(subject, n) {
    if (!S.party || !S.backend || subject === S.myId || !isMember() || typeof S.backend.setVoteCount !== "function") return;
    n = Math.max(1, Math.min(50, Math.floor(n) || 1));
    const on = Object.assign({}, S.votes.get(S.myId) || {});
    on[subject] = Object.assign({}, on[subject] || {}, { n });
    S.votes.set(S.myId, on);
    renderAll();
    Promise.resolve().then(() => S.backend.setVoteCount(S.party, subject, n)).catch(onVoteError);
  }

  /* ---------- mentés ---------- */
  function canEdit() { return !!S.backend && !S.readOnly && S.phase === "ready"; }
  function onWriteError(e) {
    const code = errCode(e);
    if (code === "permission-denied") {
      if (!S.readOnly) {
        S.readOnly = true;
        renderAll();
        toast("A szerver nem engedte a mentést. Ellenőrizd a Firestore szabályokat.");
      }
    } else if (code === "resource-exhausted") {
      toast("Elfogyott a mai ingyenes adatbázis-keret.");
    } else {
      toast("Nem sikerült menteni. Nézd meg a netet, és koppints újra.");
    }
  }
  function flushAll() {
    if (S.statsTimer) flushStats();
    if (S.prefsTimer) savePrefs();
    if (S.deriveTimer) flushDerive();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) flushAll(); });
  window.addEventListener("pagehide", flushAll);

  /* ---------- italok felírása egy napra ---------- */
  function changeDrink(key, cid, name, delta) {
    if (!canEdit() || !DAY_RE.test(key) || !CAT_BY_ID[cid] || !name) return false;
    const day = ensureDay(key);
    const cur = dayItem(day, cid, name);
    const next = Math.max(0, Math.min(9999, cur + delta));
    if (next === cur) return false;
    if (next) day.cats[cid][name] = next; else delete day.cats[cid][name];
    let recent = null;
    if (delta > 0 && key === todayKey()) {
      day.recent = [{ c: cid, d: name, t: Date.now() }, ...day.recent].slice(0, RECENT_DAY);
      recent = day.recent;
    } else if (delta < 0) {
      const i = day.recent.findIndex(r => r.c === cid && r.d === name);
      if (i >= 0) { day.recent.splice(i, 1); recent = day.recent; }
    }
    day.updatedAt = Date.now();
    const recentOut = recent ? clone(recent) : null;
    Promise.resolve().then(() => S.backend.addToDay(key, [{ cid, name, delta: next - cur }], recentOut)).catch(onWriteError);
    statsAdd(cid, next - cur, key);
    if (day.party) scheduleDerive(day.party);
    return true;
  }
  function addDrink(key, cid, name) {
    const p = prefs()[cid];
    const prevQuick = p.quick;
    if (!changeDrink(key, cid, name, +1)) return;
    if (p.quick !== name) { p.quick = name; savePrefsSoon(); }
    buzz();
    S.fresh = key + "|" + cid;
    renderAll();
    S.fresh = null;
    toast("+1 " + label(cid, name) + (key === todayKey() ? "" : " (" + dayLabel(key) + ")"), () => {
      if (changeDrink(key, cid, name, -1)) {
        if (prefs()[cid].quick !== prevQuick) { prefs()[cid].quick = prevQuick; savePrefsSoon(); }
        renderAll();
      }
    });
  }
  function removeDrink(key, cid, name) { if (changeDrink(key, cid, name, -1)) renderAll(); }
  function quickAdd(cid) { addDrink(todayKey(), cid, quickOf(cid)); }
  function addCustom(key, cid, raw) {
    const name = cleanName(raw);
    if (!name || !canEdit()) return false;
    const cat = CAT_BY_ID[cid];
    const hit = drinkList(getDay(key) || emptyDay(), cat).find(d => d.name.toLocaleLowerCase("hu") === name.toLocaleLowerCase("hu"));
    const finalName = hit ? hit.name : name;
    if (!hit) {
      const p = prefs()[cid];
      p.custom = [...p.custom, finalName].slice(-30);
      savePrefsSoon();
    }
    addDrink(key, cid, finalName);
    return true;
  }
  function removeCustom(key, cid, name) {
    const day = getDay(key);
    if (!canEdit() || (day && dayItem(day, cid, name) > 0)) return;
    const p = prefs()[cid];
    p.custom = p.custom.filter(n => n !== name);
    if (p.quick === name) p.quick = null;
    savePrefsSoon();
    renderAll();
  }

  /* ---------- bulik ---------- */
  function setParty(party) {
    if (S.unsub) { try { S.unsub(); } catch (e) {} S.unsub = null; }
    if (S.metaUnsub) { try { S.metaUnsub(); } catch (e) {} S.metaUnsub = null; }
    if (S.votesUnsub) { try { S.votesUnsub(); } catch (e) {} S.votesUnsub = null; }
    S.party = party;
    S.docs = new Map();
    S.votes = new Map();
    S.votesError = false;
    S.playersFresh = false;
    S.votesFresh = false;
    S.stale = false;
    S.partyMeta = null;
    S.partyLoaded = false;
    S.errorCode = "";
    S.chartTip = null;
    S.person = null;
    if (party) {
      subscribe();
      watchMeta();
      watchVotes();
    }
  }
  function desiredParty() { return S.partyOpen || todayParty() || null; }
  function syncParty() {
    if (S.phase !== "ready" || !S.backend) return;
    if (S.partyOpen && S.partyOpen === todayParty()) S.partyOpen = null;
    const want = desiredParty();
    if (want !== S.party) setParty(want);
  }
  function watchMeta() {
    const party = S.party;
    if (!party || typeof S.backend.watchParty !== "function") return;
    try {
      S.metaUnsub = S.backend.watchParty(party, (data) => {
        if (S.party !== party) return;
        const name = data ? cleanPartyName(data.name) : "";
        S.partyMeta = name ? { name, createdAt: num(data.createdAt) } : null;
        if (S.partyMeta) {
          partyNames.set(party, name);
          if (!loadHidden().has(party)) rememberParty(party, { name, created: S.partyMeta.createdAt });
        }
        renderAll();
      }, () => {});
    } catch (e) {}
  }
  function watchVotes() {
    const party = S.party;
    if (!party || typeof S.backend.watchVotes !== "function") return;
    try {
      S.votesUnsub = S.backend.watchVotes(party, (snap) => {
        if (S.party !== party) return;
        const m = new Map();
        for (const d of snap.docs) m.set(d.id, sanitizeVotes(d.data));
        S.votes = m;
        S.votesError = false;
        S.votesFresh = !snap.fromCache;
        partyVomitsChanged(party);
        if (S.phase === "ready") renderAll();
      }, (e) => {
        if (S.party !== party) return;
        if (errCode(e) === "permission-denied") { S.votesError = true; if (S.phase === "ready") renderAll(); }
      });
    } catch (e) {}
  }
  function guessStart() {
    let t = Infinity;
    for (const d of allPeople().values()) for (const r of d.recent) if (r.t && r.t < t) t = r.t;
    if (Number.isFinite(t)) return t;
    const mine = S.party ? myPartyDays(S.party) : [];
    return mine.length ? dayNoon(mine[0]) : Date.now();
  }
  function savePartyName(raw) {
    const name = cleanPartyName(raw);
    if (!name || !S.party) return false;
    const party = S.party;
    const now = Date.now();
    const createdAt = (S.partyMeta && S.partyMeta.createdAt) || guessStart();
    S.partyMeta = { name, createdAt };
    partyNames.set(party, name);
    rememberParty(party, { name, created: createdAt });
    renderAll();
    if (typeof S.backend.setPartyMeta !== "function") return true;
    Promise.resolve().then(() => S.backend.setPartyMeta(party, { name, createdAt, updatedAt: now })).catch((e) => {
      toast(errCode(e) === "permission-denied"
        ? "A buli nevéhez frissíteni kell a Firestore szabályokat."
        : "A buli nevét nem sikerült elmenteni. Nézd meg a netet.");
    });
    return true;
  }
  function openParty(code) {
    closeSheet();
    flushAll();
    S.tab = "kocsma";
    S.partyOpen = code && code !== todayParty() ? code : null;
    S.person = null;
    S.kUser = null;
    S.kScreen = null;
    if (code) { unhideParty(code); rememberParty(code, { at: Date.now() }); }
    renderAll();
    window.scrollTo(0, 0);
  }
  function backToToday() {
    S.partyOpen = null;
    S.person = null;
    renderAll();
    window.scrollTo(0, 0);
  }
  function recordParties(codes) {
    if (!S.backend || typeof S.backend.recordParties !== "function") return;
    Promise.resolve().then(() => S.backend.recordParties(codes)).catch(() => {});
  }
  // Egy nap buliba rendelése (code = null: kivétel a buliból). Egy naphoz egy buli tartozik.
  async function assignDay(key, code, opts) {
    if (!canEdit() || !DAY_RE.test(key)) return false;
    const prev = getDay(key) ? getDay(key).party : null;
    if (prev === code) return true;
    if (code && !(opts && opts.fresh) && !myPartyDays(code).length) {
      // Ha ebben a buliban régi (napokhoz nem rendelt) számlálóm van, azt nem írhatjuk felül.
      let legacy = false;
      try {
        const p = await S.backend.getPlayer(code, S.myId);
        legacy = !!p && CATS.some(c => catTotal(sanitize(p), c) > 0);
      } catch (e) {
        toast(errCode(e) === "permission-denied" ? RULES_MSG : "Ehhez internet kell. Nézd meg a netet, és próbáld újra.");
        return false;
      }
      if (legacy) {
        toast("Ebben a régi buliban már van régi számlálód, ezért ehhez a bulihoz nem rendelhető új nap.");
        return false;
      }
      if ((getDay(key) ? getDay(key).party : null) !== prev) return false;
    }
    const day = ensureDay(key);
    day.party = code || null;
    Promise.resolve().then(() => S.backend.setDayParty(key, code || null)).catch(onWriteError);
    if (code) {
      unhideParty(code);
      rememberParty(code, { at: Math.max(Date.now(), dayNoon(key)) });
      recordParties([code]);
      fetchPartyNames([code]);
      scheduleDerive(code);
    }
    if (prev) scheduleDerive(prev);
    if (key === todayKey()) { S.partyOpen = null; S.person = null; }
    renderAll();
    return true;
  }
  async function createParty(key, rawName) {
    if (!canEdit()) return false;
    const code = newPartyCode();
    const name = cleanPartyName(rawName) || defaultPartyName(key);
    const now = Date.now();
    const createdAt = key === todayKey() ? now : dayNoon(key);
    partyNames.set(code, name);
    rememberParty(code, { name, created: createdAt, at: now });
    if (typeof S.backend.setPartyMeta === "function") {
      Promise.resolve().then(() => S.backend.setPartyMeta(code, { name, createdAt, updatedAt: now })).catch((e) => {
        toast(errCode(e) === "permission-denied" ? RULES_MSG : "A buli nevét nem sikerült elmenteni. Nézd meg a netet.");
      });
    }
    return assignDay(key, code, { fresh: true });
  }
  function leaveParty(code) {
    if (!canEdit() || !code) return;
    const keys = myPartyDays(code);
    for (const k of keys) {
      getDay(k).party = null;
      Promise.resolve().then(() => S.backend.setDayParty(k, null)).catch(onWriteError);
    }
    if (keys.length) scheduleDerive(code);
    else Promise.resolve().then(() => S.backend.deletePlayer(code, S.myId)).catch(() => toast("Nem sikerült törölni. Nézd meg a netet, és próbáld újra."));
    forgetParty(code);
    if (S.partyOpen === code) S.partyOpen = null;
    S.person = null;
    renderAll();
    toast("Kiléptél ebből a buliból. A napi naplód megmaradt.");
  }
  async function invite(code) {
    if (!code) return;
    const url = inviteUrl(code);
    if (navigator.share) {
      try { await navigator.share({ title: "Másnapló", text: "Gyere a buliba! A kód: " + code, url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast("Link kimásolva, küldd el a barátaidnak."); }
    catch (e) { toast("A meghívó link: " + url); }
  }

  /* ---------- átállás a régi buli-számlálókról a napi naplóra ----------
     Minden ismert buliból a saját számlálót a buli napjára írjuk (a buli kezdete, vagy a legkorábbi ismert ital alapján).
     Ismételhető: a nap dokumentuma megjegyzi, mely bulikat írtuk már át. A statisztikához nem nyúlunk (abban már benne van). */
  async function runMigration() {
    if (S.migrationDone || S.migrating || !S.backend) return;
    if (S.migrated >= MIGRATION_V || typeof S.backend.migrateParty !== "function") { S.migrationDone = true; return; }
    S.migrating = true;
    S.migrationError = false;
    try {
      const codes = new Set();
      if (S.privParties && typeof S.privParties === "object") for (const c of Object.keys(S.privParties)) if (cleanParty(c) === c) codes.add(c);
      for (const p of loadParties()) codes.add(p.code);
      const cur = cleanParty(lsGet("strigula-party"));
      if (cur) codes.add(cur);
      const found = await Promise.all([...codes].map(async (code) => {
        const raw = await S.backend.getPlayerFresh(code, S.myId);
        if (!raw) return null;
        const doc = sanitize(raw);
        const total = CATS.reduce((s, c) => s + catTotal(doc, c), 0);
        let meta = null;
        if (total) meta = await S.backend.getPartyMetaFresh(code);
        return { code, doc, total, meta };
      }));
      const add = emptyPrefs();
      const quickAt = {};
      const jobs = [];
      for (const f of found) {
        if (!f) continue;
        const { code, doc, total, meta } = f;
        for (const c of CATS) {
          for (const nm of doc.cats[c.id].custom) if (!add[c.id].custom.includes(nm)) add[c.id].custom.push(nm);
          const q = doc.cats[c.id].quick;
          if (q && (!quickAt[c.id] || doc.updatedAt > quickAt[c.id].t)) quickAt[c.id] = { t: doc.updatedAt, name: q };
        }
        if (!total) continue;
        let t = meta ? num(meta.createdAt) : 0;
        if (!t) for (const r of doc.recent) if (r.t && (!t || r.t < t)) t = r.t;
        if (!t) t = doc.updatedAt || Date.now();
        const cats = {};
        for (const c of CATS) { cats[c.id] = Object.create(null); for (const it of doc.cats[c.id].items) cats[c.id][it.name] = it.n; }
        jobs.push({ code, day: dayKey(t), cats, recent: doc.recent, total, at: doc.updatedAt });
      }
      // Ha két buli ugyanarra a napra esik, a nagyobbik kapja a napot; a másik régi buliként érintetlen marad.
      jobs.sort((a, b) => b.total - a.total || b.at - a.at || (a.code < b.code ? -1 : 1));
      const merged = [];
      for (const j of jobs) {
        const r = await S.backend.migrateParty(j.code, j.day, j.cats, j.recent);
        if (r === "merged") merged.push(j.code);
      }
      const p = prefs();
      for (const c of CATS) {
        for (const nm of add[c.id].custom) if (!p[c.id].custom.includes(nm)) p[c.id].custom.push(nm);
        p[c.id].custom = p[c.id].custom.slice(-30);
        if (!p[c.id].quick && quickAt[c.id]) p[c.id].quick = quickAt[c.id].name;
      }
      const drinks = clone(p);
      Promise.resolve().then(() => S.backend.finishMigration(MIGRATION_V, drinks)).catch(() => {});
      S.migrated = MIGRATION_V;
      S.migrationDone = true;
      lsSet("strigula-party", null);
      for (const c of merged) S.derivePending.add(c);
    } catch (e) {
      console.error(e);
      S.migrationError = errCode(e) === "permission-denied" ? "rules" : true;
    } finally {
      S.migrating = false;
    }
    if (S.migrationDone) { flushDerive(); checkMyParty(); if (S.phase === "ready") { scheduleVomits(); scheduleAutoStart(); } }
    if (S.phase === "ready") renderAll();
  }
  window.addEventListener("online", () => {
    if (S.phase === "ready" && !S.migrationDone) runMigration();
    if (S.phase === "ready") scheduleVomits();
  });

  /* ---------- fiók ---------- */
  function restart(ms) { setTimeout(() => { try { location.reload(); } catch (e) {} }, ms || 60); }
  function consentRecord() { return { v: CONSENT_V, at: Date.now(), adult: true, health: true, terms: true }; }
  function consentValid(c) { return !!(c && c.v === CONSENT_V && c.terms === true); }
  // Az üzemeltető (adatkezelő) neve és elérhetősége a config.js-ből; a „missing” a ki nem töltött mezők listája.
  function privacyInfo() {
    const p = window.MASNAPLO_PRIVACY || {};
    const ok = (v) => typeof v === "string" && !!v.trim() && !/IDE_/.test(v);
    const missing = [];
    if (!ok(p.controller)) missing.push("controller");
    if (!ok(p.contact)) missing.push("contact");
    return { controller: ok(p.controller) ? p.controller.trim() : "nincs megadva", contact: ok(p.contact) ? p.contact.trim() : "nincs megadva", missing };
  }
  function privacyMissingText() {
    const m = privacyInfo().missing;
    if (!m.length) return "";
    const both = m.length === 2, name = m[0] === "controller";
    const what = both ? "az üzemeltető neve és elérhetősége" : name ? "az üzemeltető neve" : "az üzemeltető elérhetősége";
    const lack = both ? "nem nevezi meg az üzemeltetőt, és nem ad elérhetőséget" : name ? "nem nevezi meg az üzemeltetőt" : "nem ad elérhetőséget";
    return "A config.js-ben (MASNAPLO_PRIVACY) nincs kitöltve " + what + ". Enélkül a Felhasználási feltételek és az Adatkezelési tájékoztató " + lack + ". Töltsd ki, és töltsd fel újra a config.js-t.";
  }
  function authErrorText(e) {
    const c = errCode(e);
    if (["app/no-user", "auth/invalid-credential", "auth/wrong-password", "auth/user-not-found",
      "auth/invalid-login-credentials", "auth/user-disabled"].includes(c)) return "Hibás felhasználónév, e-mail-cím vagy jelszó.";
    if (c === "auth/invalid-email") return "Az e-mail-cím nem tűnik érvényesnek.";
    if (c === "auth/too-many-requests") return "Túl sok próbálkozás. Várj pár percet, és próbáld újra.";
    if (c === "auth/operation-not-allowed" || c === "auth/admin-restricted-operation") {
      return "A Firebase-ben nincs bekapcsolva az Email/Password belépés (Authentication, Sign-in method).";
    }
    if (c === "auth/network-request-failed" || c === "unavailable") return "Nem érem el a szervert. Nézd meg a netet, és próbáld újra.";
    if (c === "permission-denied") return RULES_MSG;
    if (c === "auth/weak-password") return "Túl gyenge a jelszó.";
    if (c === "auth/email-already-in-use" || c === "auth/credential-already-in-use") return "Ez az e-mail-cím már egy másik fiókhoz tartozik.";
    if (c === "app/use-email") return "Ehhez a fiókhoz e-mail-cím tartozik: azzal lépj be.";
    if (c === "app/maybe-email") return "Ha már megerősítetted az e-mail-címedet, azzal lépj be. Ha nem, hibás a jelszó.";
    if (c === "auth/requires-recent-login") return "A biztonság kedvéért jelentkezz ki és be, majd próbáld újra.";
    return "Valami nem sikerült. Próbáld újra.";
  }
  async function doSignup(rawUser, rawEmail, p1, p2, adult, terms, agree, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const username = String(rawUser || "").trim();
    const email = String(rawEmail || "").trim();
    if (!USERNAME_RE.test(username)) { say("A felhasználónév: " + USERNAME_HINT, true); return; }
    if (email && !EMAIL_RE.test(email)) { say("Az e-mail-cím nem tűnik érvényesnek. Ha nem szeretnél megadni, hagyd üresen.", true); return; }
    if (!passwordOk(p1)) { say("A jelszó nem felel meg a feltételeknek.", true); return; }
    if (p1 !== p2) { say("A két jelszó nem egyezik.", true); return; }
    if (!adult) { say("Az appot csak 18 éven felüliek használhatják.", true); return; }
    if (!terms) { say("A regisztrációhoz el kell fogadnod a Felhasználási feltételeket.", true); return; }
    if (!agree) { say("A regisztrációhoz hozzá kell járulnod az adatkezeléshez.", true); return; }
    const key = username.toLowerCase();
    btn.disabled = true;
    say("Fiók létrehozása…");
    try {
      const taken = await S.backend.lookupUsername(key);
      if (taken) { btn.disabled = false; say("Ez a felhasználónév már foglalt. Válassz másikat.", true); return; }
      await S.backend.signUp(username, key, p1, email || null, consentRecord());
      say(email ? "Kész! Küldtünk egy megerősítő levelet az e-mail-címedre. Indul az app…" : "Kész, indul az app…");
      restart(email ? 1800 : 60);
    } catch (e) {
      console.error(e);
      if (errCode(e) === "app/claim-failed") {
        S.pickMsg = "A fiókod elkészült, de közben valaki elvitte ezt a felhasználónevet. Válassz másikat.";
        S.phase = "pickname";
        renderAll();
        return;
      }
      btn.disabled = false;
      say(authErrorText(e), true);
    }
  }
  async function doLogin(rawUser, pw, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const id = String(rawUser || "").trim();
    const isEmail = id.includes("@");
    if ((isEmail ? !EMAIL_RE.test(id) : !USERNAME_RE.test(id)) || !pw) { say("Hibás felhasználónév, e-mail-cím vagy jelszó.", true); return; }
    btn.disabled = true;
    say("Belépés…");
    try {
      await S.backend.signIn(isEmail ? id : id.toLowerCase(), pw);
      say("Sikerült, indul az app…");
      restart();
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      say(authErrorText(e), true);
    }
  }
  async function doPickname(rawUser, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const username = String(rawUser || "").trim();
    if (!USERNAME_RE.test(username)) { say("A felhasználónév: " + USERNAME_HINT, true); return; }
    const key = username.toLowerCase();
    btn.disabled = true;
    say("Mentés…");
    try {
      const taken = await S.backend.lookupUsername(key);
      if (taken && taken.uid !== S.myId) { btn.disabled = false; say("Ez a felhasználónév már foglalt. Válassz másikat.", true); return; }
      await S.backend.claimUsername(username, key);
      say("Kész, indul az app…");
      restart();
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      say(errCode(e) === "permission-denied" ? "Nem sikerült: lehet, hogy közben foglalt lett a név, vagy elavultak a Firestore szabályok." : authErrorText(e), true);
    }
  }
  async function doReset(rawEmail, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const email = String(rawEmail || "").trim();
    if (!EMAIL_RE.test(email)) { say("Add meg a fiókodhoz tartozó e-mail-címet.", true); return; }
    btn.disabled = true;
    say("Küldés…");
    try {
      await S.backend.sendReset(email);
      say("Ha ehhez az e-mail-címhez tartozik fiók, küldtünk egy levelet. A benne lévő linkkel új jelszót adhatsz meg, utána az e-mail-címeddel lépj be. Nézd meg a levélszemét mappát is.");
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      if (errCode(e) === "auth/user-not-found") { say("Ha ehhez az e-mail-címhez tartozik fiók, küldtünk egy levelet. Nézd meg a levélszemét mappát is."); return; }
      say(authErrorText(e), true);
    }
  }
  function doConsent(adult, terms, agree, msg) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    if (!adult) { say("Az appot csak 18 éven felüliek használhatják.", true); return; }
    if (!terms) { say("A folytatáshoz el kell fogadnod a Felhasználási feltételeket. Ha nem szeretnéd, törölheted a fiókodat.", true); return; }
    if (!agree) { say("A folytatáshoz hozzá kell járulnod az adatkezeléshez. Ha nem szeretnéd, törölheted a fiókodat.", true); return; }
    Promise.resolve().then(() => S.backend.saveConsent(consentRecord())).catch((e) => {
      toast(errCode(e) === "permission-denied" ? RULES_MSG : "A hozzájárulást nem sikerült elmenteni. Nézd meg a netet.");
    });
    startData();
  }
  async function doAddEmail(rawEmail, pw, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const email = String(rawEmail || "").trim();
    if (!EMAIL_RE.test(email)) { say("Az e-mail-cím nem tűnik érvényesnek.", true); return; }
    if (!pw) { say("Add meg a jelszavadat a megerősítéshez.", true); return; }
    if (navigator.onLine === false) { say("Ehhez internet kell.", true); return; }
    btn.disabled = true;
    say("Küldés…");
    try {
      await S.backend.addEmail(email, pw);
      lsSet("strigula-pending-email", email);
      btn.disabled = false;
      say("Elküldtük a megerősítő levelet ide: " + email + ". Kattints a benne lévő linkre; utána ezzel az e-mail-címmel lépj be. Nézd meg a levélszemét mappát is.");
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      const c = errCode(e);
      if (["auth/invalid-credential", "auth/wrong-password", "auth/invalid-login-credentials"].includes(c)) say("Hibás jelszó.", true);
      else say(authErrorText(e), true);
    }
  }
  async function doResend(btn) {
    btn.disabled = true;
    try { await S.backend.resendVerification(); toast("Elküldtük újra a megerősítő levelet."); }
    catch (e) { console.error(e); btn.disabled = false; toast(authErrorText(e)); }
  }
  async function doDelete(pw, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    if (!pw) { say("Add meg a jelszavadat a megerősítéshez.", true); return; }
    if (navigator.onLine === false) { say("A törléshez internet kell.", true); return; }
    btn.disabled = true;
    say("Törlés folyamatban…");
    clearTimeout(S.statsTimer);
    S.statsTimer = null;
    S.statsDelta = { years: {}, days: {} };
    clearTimeout(S.prefsTimer);
    S.prefsTimer = null;
    clearTimeout(S.deriveTimer);
    S.deriveTimer = null;
    S.derivePending.clear();
    const codes = new Set(loadParties().map(p => p.code));
    if (S.party) codes.add(S.party);
    for (const d of S.days.values()) if (d.party) codes.add(d.party);
    S.deleting = true;
    try {
      const kids = new Set([...Object.keys(S.privK || {}), ...S.kocsmak.keys()]);
      await S.backend.deleteAccount(pw, [...codes], [...kids]);
      try { await Promise.race([S.backend.pushDeleteToken(), pause(3000)]); } catch (e) {}
    } catch (e) {
      console.error(e);
      S.deleting = false;
      btn.disabled = false;
      const c = errCode(e);
      if (["auth/invalid-credential", "auth/wrong-password", "auth/invalid-login-credentials"].includes(c)) say("Hibás jelszó.", true);
      else if (c === "auth/admin-restricted-operation" || c === "auth/operation-not-allowed") say("A Firebase-ben ki van kapcsolva a fióktörlés (Authentication, Settings, User actions).", true);
      else say(authErrorText(e), true);
      return;
    }
    for (const k of ["strigula-party", "strigula-parties", "strigula-hidden-parties", "strigula-units", "strigula-install-hidden", "strigula-pending-email", "strigula-id", "strigula-name", "masnaplo-kocsma", "masnaplo-chat-read", "masnaplo-vomits", "masnaplo-vsent", "masnaplo-kchecked", "masnaplo-theme", "masnaplo-autostart", "masnaplo-plans-seen", "masnaplo-push"]) lsSet(k, null);
    S.phase = "boot";
    say("A fiókodat és az adataidat töröltük. Viszlát!");
    restart(1800);
  }
  async function saveUsername(raw, input) {
    const username = String(raw || "").trim();
    if (!USERNAME_RE.test(username)) { toast("A felhasználónév: " + USERNAME_HINT); input.focus(); return; }
    if (username === S.username) { input.blur(); return; }
    const key = username.toLowerCase();
    try {
      if (key !== S.usernameKey) {
        const taken = await S.backend.lookupUsername(key);
        if (taken && taken.uid !== S.myId) { toast("Ez a felhasználónév már foglalt."); return; }
      }
      await S.backend.changeUsername(username, key, S.usernameKey);
      S.username = username;
      S.usernameKey = key;
      checkMyParty();
      renderAll();
      input.blur();
      toast("Felhasználónév elmentve.");
    } catch (e) {
      console.error(e);
      toast(errCode(e) === "permission-denied" ? "Ez a felhasználónév közben foglalt lett. Válassz másikat." : "Nem sikerült menteni. Nézd meg a netet.");
    }
  }
  async function logout() {
    flushAll();
    lsSet("masnaplo-kocsma", null);
    lsSet("masnaplo-chat-read", null);
    lsSet("masnaplo-vomits", null);
    lsSet("masnaplo-vsent", null);
    lsSet("masnaplo-kchecked", null);
    lsSet("masnaplo-autostart", null);
    lsSet("masnaplo-plans-seen", null);
    S.gcal = null;
    await pushForget();
    try { await S.backend.signOut(); } catch (e) {}
    restart();
  }


  /* ---------- élő adatok ---------- */
  function subscribe() {
    const party = S.party;
    const timer = setTimeout(() => {
      if (S.party !== party) return;
      S.stale = true;
      renderAll();
    }, 10000);
    S.unsub = S.backend.watchPlayers(party, (snap) => {
      if (S.party !== party) return;
      if (!snap.fromCache) { clearTimeout(timer); S.stale = false; }
      S.playersFresh = !snap.fromCache;
      const m = new Map();
      for (const d of snap.docs) m.set(d.id, sanitize(d.data));
      S.docs = m;
      S.partyLoaded = true;
      // Új résztvevővel a szavazók száma, és vele a hányás megszavazásához kellő igenek száma is változhat.
      partyVomitsChanged(party);
      checkMyParty();
      renderAll();
    }, (e) => {
      if (S.party !== party) return;
      clearTimeout(timer);
      S.errorCode = errCode(e);
      if (S.errorCode === "permission-denied") checkBanned();
      S.stale = true;
      S.partyLoaded = true;
      renderAll();
    });
  }
  function checkBanned() {
    if (!S.backend || S.deleting || typeof S.backend.isBanned !== "function") return;
    Promise.resolve().then(() => S.backend.isBanned()).then((b) => {
      if (b && S.phase !== "banned") { closeSheet(); S.phase = "banned"; renderAll(); }
    }).catch(() => {});
  }
  function subscribeStats() {
    if (typeof S.backend.watchStats !== "function") return;
    try {
      S.backend.watchStats((snap) => {
        const m = new Map();
        for (const d of snap.docs) m.set(d.id, sanitizeStats(d.data));
        S.stats = m;
        S.statsError = false;
        if (S.phase === "ready") renderAll();
      }, (e) => {
        if (errCode(e) === "permission-denied") { S.statsError = true; if (S.phase === "ready") renderAll(); }
      });
    } catch (e) {}
  }
  function subscribeDays() {
    if (typeof S.backend.watchDays !== "function") { S.daysLoaded = true; return; }
    try {
      S.backend.watchDays((snap) => {
        const m = new Map();
        for (const d of snap.docs) if (DAY_RE.test(d.id)) m.set(d.id, sanitizeDay(d.data));
        S.days = m;
        S.daysLoaded = true;
        S.daysError = false;
        const was = S.daysSynced;
        if (!snap.fromCache) S.daysSynced = true;
        learnParties();
        if (S.daysSynced) { if (!was) flushDerive(); checkMyParty(); scheduleVomits(); if (S.phase === "ready") scheduleAutoStart(); }
        if (S.phase === "ready") { renderAll(); maybeInvite(); }
      }, (e) => {
        S.daysLoaded = true;
        if (errCode(e) === "permission-denied") { S.daysError = true; checkBanned(); }
        if (S.phase === "ready") renderAll();
      });
    } catch (e) {}
  }
  function cleanText(s, max) {
    return String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
  }
  function cleanLine(s, max) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, max); }
  function sanitizeGame(src) {
    const d = src && typeof src === "object" ? src : {};
    const str = (v) => (typeof v === "string" ? v : "");
    return {
      name: cleanLine(str(d.name), GAME_MAX.name), players: cleanLine(str(d.players), GAME_MAX.players),
      tools: cleanLine(str(d.tools), GAME_MAX.tools), desc: cleanText(str(d.desc), GAME_MAX.desc),
      uid: str(d.uid), shared: d.shared === true,
      createdAt: num(d.createdAt), updatedAt: num(d.updatedAt),
    };
  }
  function subscribeGames() {
    if (typeof S.backend.watchGames !== "function") { S.gamesLoaded = true; return; }
    try {
      S.backend.watchGames((snap) => {
        const m = new Map();
        for (const d of snap.docs) m.set(d.id, sanitizeGame(d.data));
        S.games = m;
        S.gamesLoaded = true;
        S.gamesError = false;
        if (S.phase === "ready") renderAll();
      }, (e) => {
        S.gamesLoaded = true;
        if (errCode(e) === "permission-denied") S.gamesError = true;
        if (S.phase === "ready") renderAll();
      });
    } catch (e) {}
    // Mindenki megosztott játékai (a „Felhasználók játékai” fülhöz).
    if (typeof S.backend.watchSharedGames !== "function") { S.sharedLoaded = true; return; }
    try {
      S.backend.watchSharedGames((snap) => {
        const m = new Map();
        for (const d of snap.docs) { const g = sanitizeGame(d.data); if (g.uid && g.shared) m.set(d.id, g); }
        S.sharedGames = m;
        S.sharedLoaded = true;
        S.sharedError = false;
        if (S.phase === "ready") renderAll();
      }, (e) => {
        S.sharedLoaded = true;
        if (errCode(e) === "permission-denied") S.sharedError = true;
        if (S.phase === "ready") renderAll();
      });
    } catch (e) {}
  }
  // A régi helyen tárolt saját játékok átköltöztetése (egyszer, a háttérben; ha nem sikerül, a következő indításkor újra).
  function maybeMigrateGames() {
    if (S.gamesMigrated || !canEdit() || typeof S.backend.migrateGames !== "function") return;
    S.gamesMigrated = true;
    Promise.resolve().then(() => S.backend.migrateGames()).catch((e) => { console.error(e); });
  }
  /* ---------- naptár: adatok ---------- */
  function sanitizeEvent(d) {
    const src = d && typeof d === "object" ? d : {};
    const from = typeof src.from === "string" && DAY_RE.test(src.from) ? src.from : null;
    if (!from) return null;
    let to = typeof src.to === "string" && DAY_RE.test(src.to) ? src.to : from;
    if (to < from) to = from;
    return {
      title: cleanLine(typeof src.title === "string" ? src.title : "", EV_TITLE_MAX) || "Esemény",
      from, to,
      time: typeof src.time === "string" && TIME_RE.test(src.time) ? src.time : null,
      note: cleanText(typeof src.note === "string" ? src.note : "", EV_NOTE_MAX),
      place: cleanLine(typeof src.place === "string" ? src.place : "", PLACE_MAX),
      src: ["app", "google", "plan"].includes(src.src) ? src.src : "app",
      party: typeof src.party === "string" && cleanParty(src.party) === src.party ? src.party : null,
      kid: typeof src.kid === "string" && KID_RE.test(src.kid) ? src.kid : null,
      createdAt: num(src.createdAt), updatedAt: num(src.updatedAt),
    };
  }
  function subscribeEvents() {
    if (typeof S.backend.watchEvents !== "function") { S.eventsLoaded = true; return; }
    try {
      S.backend.watchEvents((snap) => {
        const m = new Map();
        for (const d of snap.docs) {
          const e = sanitizeEvent(d.data);
          if (!e) continue;
          m.set(d.id, e);
          if (e.party && !partyNames.has(e.party)) partyNames.set(e.party, cleanPartyName(e.title));
        }
        S.events = m;
        S.eventsLoaded = true;
        S.eventsError = false;
        if (!snap.fromCache) S.eventsSynced = true;
        if (S.phase === "ready") { renderAll(); scheduleAutoStart(); scheduleRsvpSync(); scheduleReminderSync(); }
      }, (e) => {
        S.eventsLoaded = true;
        if (errCode(e) === "permission-denied") { S.eventsError = true; checkBanned(); }
        if (S.phase === "ready") renderAll();
      });
    } catch (e) {}
  }
  // Egy kocsma bejelentett bulija: { code, name, from, to, by, at, going: Set(uid) }
  function sanitizePlan(code, d) {
    const src = d && typeof d === "object" ? d : {};
    if (cleanParty(code) !== code || typeof src.from !== "string" || !DAY_RE.test(src.from)) return null;
    let to = typeof src.to === "string" && DAY_RE.test(src.to) ? src.to : src.from;
    if (to < src.from) to = src.from;
    const going = new Set();
    if (src.going && typeof src.going === "object") for (const [u, v] of Object.entries(src.going)) if (v === true) going.add(u);
    return { code, name: cleanPartyName(src.name) || "Buli", from: src.from, to, time: planTime(src.time), by: typeof src.by === "string" ? src.by : "", at: num(src.at), going,
      place: cleanLine(typeof src.place === "string" ? src.place : "", PLACE_MAX) };
  }
  // Bulimeghívó egy barátomtól: { by, name, from, to, time, place, at }
  function sanitizePInvite(d) {
    const src = d && typeof d === "object" ? d : {};
    if (typeof src.from !== "string" || !DAY_RE.test(src.from) || typeof src.by !== "string") return null;
    let to = typeof src.to === "string" && DAY_RE.test(src.to) ? src.to : src.from;
    if (to < src.from) to = src.from;
    return { by: src.by, name: cleanPartyName(src.name) || "Buli", from: src.from, to, time: planTime(src.time), place: cleanLine(typeof src.place === "string" ? src.place : "", PLACE_MAX), at: num(src.at) };
  }
  function subscribePInvites() {
    if (typeof S.backend.watchPInvites !== "function") { S.pinvLoaded = true; return; }
    try {
      S.backend.watchPInvites((snap) => {
        const m = new Map();
        for (const d of snap.docs) {
          if (cleanParty(d.id) !== d.id) continue;
          const v = sanitizePInvite(d.data);
          if (!v) continue;
          m.set(d.id, v);
          if (!partyNames.has(d.id)) partyNames.set(d.id, v.name);
        }
        // a memóriában igazított (módosult bulis) meghívók maradnak, amíg a dokumentum nem változik
        for (const [code, v] of m) { const old = S.pinvites.get(code); if (old && old.at === v.at && S.rsvpChecked.has("inv|" + code)) m.set(code, old); }
        S.pinvites = m;
        S.pinvLoaded = true;
        if (S.phase === "ready") { renderAll(); tidyPInvites(); scheduleRsvpSync(); }
      }, (e) => { S.pinvLoaded = true; if (errCode(e) === "permission-denied") S.plansError = true; if (S.phase === "ready") renderAll(); });
    } catch (e) {}
  }
  // A már megválaszolt (jövök rá) vagy lejárt meghívók csendben törlődnek.
  let tidyBusy = false;
  function tidyPInvites() {
    if (tidyBusy || !canEdit() || !S.eventsLoaded) return;
    const t = todayKey();
    const drop = [...S.pinvites.entries()].filter(([code, v]) => v.to < t || S.events.has("p_" + code)).map(([code]) => code);
    if (!drop.length) return;
    tidyBusy = true;
    Promise.all(drop.map(c => Promise.resolve().then(() => S.backend.dismissPInvite(c)).catch(() => {}))).finally(() => { tidyBusy = false; });
  }
  // A nekem küldött, még meg nem válaszolt meghívók (a jövőbeliek).
  function openPInvites() {
    const t = todayKey();
    return [...S.pinvites.entries()].filter(([code, v]) => v.to >= t && !S.events.has("p_" + code))
      .sort((a, b) => (a[1].from < b[1].from ? -1 : a[1].from > b[1].from ? 1 : 0));
  }
  // A kocsma bejelentett buliit a kocsma első sikeres pillanatképe után kezdjük figyelni (a tagság ekkor már a szerveren van).
  // Ha a szerver leállítja (pl. a belépésünk még úton volt), a kocsma következő frissítésekor újraindul (legfeljebb 4×).
  function watchKPlans(kid) {
    if (!S.backend || typeof S.backend.watchKPlans !== "function" || S.kPlanUnsubs.has(kid)) return;
    if ((S.kPlanFail.get(kid) || 0) >= 4) return;
    let unsub = null;
    try {
      unsub = S.backend.watchKPlans(kid, (snap) => {
        if (!S.kPlanUnsubs.has(kid)) return;
        const m = new Map();
        for (const d of snap.docs) {
          const p = sanitizePlan(d.id, d.data);
          if (!p) continue;
          m.set(d.id, p);
          if (!partyNames.has(p.code)) partyNames.set(p.code, p.name);
        }
        S.kPlans.set(kid, { map: m, server: !snap.fromCache });
        S.kPlanFail.delete(kid);
        S.plansError = false;
        if (S.phase === "ready") { renderAll(); scheduleRsvpSync(); }
      }, (e) => {
        const u = S.kPlanUnsubs.get(kid);
        S.kPlanUnsubs.delete(kid);
        if (u) { try { u(); } catch (e2) {} }
        S.kPlanFail.set(kid, (S.kPlanFail.get(kid) || 0) + 1);
        if (errCode(e) === "permission-denied" && (S.kPlanFail.get(kid) || 0) >= 4) { S.plansError = true; if (S.phase === "ready") renderAll(); }
      });
    } catch (e) {}
    S.kPlanUnsubs.set(kid, unsub || (() => {}));
  }
  function stopKPlans(kid) {
    const u = S.kPlanUnsubs.get(kid);
    S.kPlanUnsubs.delete(kid);
    if (u) { try { u(); } catch (e) {} }
    S.kPlans.delete(kid);
  }
  // A kocsmáim összes bejelentett bulija: [{ kid, p }]
  function allPlans() {
    const out = [];
    for (const [kid, e] of S.kPlans) if (S.kocsmak.has(kid)) for (const p of e.map.values()) out.push({ kid, p });
    return out;
  }
  function planFor(code) {
    for (const [kid, e] of S.kPlans) { if (!S.kocsmak.has(kid)) continue; const p = e.map.get(code); if (p) return { kid, p }; }
    return null;
  }
  function rsvpEvent(code) { return S.events.get("p_" + code) || null; }
  // A buli-dokumentum időpontja (plan), ha érvényes.
  function planOfMeta(m) {
    const p = m && m.plan && typeof m.plan === "object" ? m.plan : null;
    if (!p || typeof p.from !== "string" || !DAY_RE.test(p.from)) return null;
    let to = typeof p.to === "string" && DAY_RE.test(p.to) ? p.to : p.from;
    if (to < p.from) to = p.from;
    return { from: p.from, to, time: planTime(p.time), by: typeof p.by === "string" ? p.by : "", kid: typeof p.kid === "string" && KID_RE.test(p.kid) ? p.kid : null,
      place: cleanLine(typeof p.place === "string" ? p.place : "", PLACE_MAX) };
  }
  // A bejelentett bulik, amelyekre jövök, és amelyek ezen a napon vannak (a legkorábban kezdődő elöl).
  function rsvpsOn(day) {
    return [...S.events.values()].filter(e => e.src === "plan" && e.party && e.from <= day && day <= e.to)
      .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : planStart(a.from, a.time) - planStart(b.from, b.time) || a.createdAt - b.createdAt));
  }
  // Ha a bejelentő módosította vagy lemondta a bulit, a naptáramban lévő példányt is igazítjuk.
  // Kocsmás bulinál a kocsma élő adataiból; különben munkamenetenként egyszer a buli dokumentumából.
  let rsvpTimer = null;
  function scheduleRsvpSync() { clearTimeout(rsvpTimer); rsvpTimer = setTimeout(syncRsvps, 1500); }
  async function syncRsvps() {
    if (S.phase !== "ready" || !canEdit() || !S.eventsSynced || typeof S.backend.saveEvent !== "function") return;
    if (syncBusy) { syncAgain = true; return; }
    syncBusy = true;
    try { await syncRsvpsRun(); } finally { syncBusy = false; }
    if (syncAgain) { syncAgain = false; scheduleRsvpSync(); }
  }
  let syncBusy = false, syncAgain = false;
  async function syncRsvpsRun() {
    const t = todayKey();
    for (const [id, e] of [...S.events]) {
      if (e.src !== "plan" || !e.party || e.to < t) continue;
      const kp = e.kid ? S.kPlans.get(e.kid) : null;
      if (kp && kp.server) {
        const p = kp.map.get(e.party);
        if (p) {
          if (p.from !== e.from || p.to !== e.to || p.time !== e.time || p.name !== e.title || (p.place || "") !== (e.place || "")) {
            const data = Object.assign(eventOut(e), { title: p.name, from: p.from, to: p.to, time: p.time, place: p.place || "", updatedAt: Date.now() });
            Promise.resolve().then(() => S.backend.saveEvent(id, data).done).catch(() => {});
          }
          continue;
        }
      } else if (S.rsvpChecked.has(id)) continue;
      S.rsvpChecked.add(id);
      let m;
      try { m = await S.backend.getPartyMetaFresh(e.party); } catch (err) { S.rsvpChecked.delete(id); continue; }
      if (!S.events.has(id)) continue;
      const pl = planOfMeta(m);
      if (!pl) {
        Promise.resolve().then(() => S.backend.deleteEvent(id)).catch(() => {});
        toast("Elmaradt: „" + e.title + "”. A bejelentője lemondta, ezért kivettem a naptáradból.");
        continue;
      }
      const name = m && typeof m.name === "string" ? cleanPartyName(m.name) : "";
      if (pl.from !== e.from || pl.to !== e.to || pl.time !== e.time || (name && name !== e.title) || pl.place !== (e.place || "")) {
        const data = Object.assign(eventOut(e), { title: name || e.title, from: pl.from, to: pl.to, time: pl.time, place: pl.place, updatedAt: Date.now() });
        Promise.resolve().then(() => S.backend.saveEvent(id, data).done).catch(() => {});
      }
    }
    // A meghívók munkamenetenként egyszer: ha a bulit lemondták, a meghívó eltűnik; ha módosult, a friss adatokat
    // mutatjuk (a meghívó dokumentumát csak a küldője írhatja, ezért itt csak a memóriában igazítjuk).
    for (const [code, v] of [...S.pinvites]) {
      const key = "inv|" + code;
      if (S.rsvpChecked.has(key) || S.events.has("p_" + code)) continue;
      S.rsvpChecked.add(key);
      let m;
      try { m = await S.backend.getPartyMetaFresh(code); } catch (err) { S.rsvpChecked.delete(key); continue; }
      const pl = planOfMeta(m);
      if (!pl) {
        if (S.pinvites.has(code)) {
          S.pinvites.delete(code);
          Promise.resolve().then(() => S.backend.dismissPInvite(code)).catch(() => {});
          if (v.to >= t) toast("Elmaradt: „" + v.name + "”. A meghívót kivettem.");
          renderAll();
        }
        continue;
      }
      const name = m && typeof m.name === "string" ? cleanPartyName(m.name) : "";
      const cur = S.pinvites.get(code);
      if (cur && (cur.from !== pl.from || cur.to !== pl.to || cur.time !== pl.time || cur.place !== pl.place || (name && cur.name !== name))) {
        S.pinvites.set(code, Object.assign({}, cur, { from: pl.from, to: pl.to, time: pl.time, place: pl.place, name: name || cur.name }));
        renderAll();
      }
    }
  }
  function eventOut(e) {
    return { title: e.title, from: e.from, to: e.to, time: e.time || null, note: e.note || "", place: e.place || "", src: e.src, party: e.party || null, kid: e.kid || null,
      createdAt: e.createdAt || Date.now(), updatedAt: e.updatedAt || Date.now() };
  }
  /* Bejelentett buli a kezdéskor (ha a bejelentő nem adott meg időpontot, reggel 6-kor): ha jövök rá, és a mai napom még
     nem tartozik bulihoz, az app megnyitásakor (vagy ha nyitva van, a kezdés után félpercen belül) a mai napom ehhez a
     bulihoz kerül. A több napos buli további napjain már reggel 6-tól. Naponta egyszer próbálja: ha utána kiveszem a
     napot a buliból, nem rakja vissza. Ha már másik buliban vagyok, nem írja felül. */
  function autoLoad() {
    try { const o = JSON.parse(lsGet("masnaplo-autostart") || "null"); if (o && o.uid === S.myId && o.d && typeof o.d === "object") return o.d; } catch (e) {}
    return {};
  }
  function autoSave(d) {
    const o = {};
    for (const k of Object.keys(d).filter(k => DAY_RE.test(k)).sort().slice(-60)) o[k] = d[k];
    lsSet("masnaplo-autostart", JSON.stringify({ uid: S.myId, d: o }));
  }
  let autoTimer = null;
  function scheduleAutoStart() { clearTimeout(autoTimer); autoTimer = setTimeout(autoStartPlans, 300); }
  async function autoStartPlans() {
    if (S.phase !== "ready" || !canEdit() || !S.eventsLoaded || !S.daysSynced || !S.migrationDone || S.autoBusy) return;
    const t = todayKey();
    const list = rsvpsOn(t);
    if (!list.length) return;
    const done = autoLoad();
    if (done[t]) return;
    // csak a már elkezdődött buli számít (a kezdés előtt nem jelöljük késznek a napot: a félperces frissítés újra megnézi)
    const now = Date.now();
    const e = list.find(x => x.from < t || planStart(x.from, x.time).getTime() <= now);
    if (!e) return;
    done[t] = e.party;
    autoSave(done);
    if (todayParty()) return;
    S.autoBusy = true;
    try {
      if (await assignDay(t, e.party)) toast("Ma van a(z) „" + e.title + "” buli: a mai napod ehhez a bulihoz került.");
    } finally { S.autoBusy = false; }
  }
  /* ---------- barátok és kocsmák: adatok ---------- */
  function cleanKName(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, KNAME_MAX); }
  // Meghívókód: 8 kisbetű vagy szám. Egy bemásolt meghívó linkből is kiolvassuk.
  function cleanKCode(raw) {
    let s = String(raw == null ? "" : raw).trim();
    const m = s.match(/[?&]kocsma=([^&#\s]+)/i);
    if (m) s = decodeURIComponent(m[1]);
    s = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    return KCODE_RE.test(s) ? s : null;
  }
  function kIcon(id, size) {
    const ic = KICON_BY_ID[id] || KICONS[0];
    const px = size === "xl" ? 76 : size === "lg" ? 56 : size === "md" ? 44 : 32;
    return el("img", { class: "kicon" + (size ? " " + size : ""), src: "icons/kocsma/" + ic.file, alt: "", width: px, height: px, draggable: "false" });
  }
  function sanitizeKocsma(d) {
    const src = d && typeof d === "object" ? d : {};
    const p = src.party && typeof src.party === "object" ? src.party : null;
    const party = p && typeof p.code === "string" && cleanParty(p.code) === p.code && typeof p.day === "string" && DAY_RE.test(p.day)
      ? { code: p.code, day: p.day, by: typeof p.by === "string" ? p.by : "" } : null;
    return {
      name: cleanKName(src.name) || "Névtelen kocsma",
      icon: KICON_BY_ID[src.icon] ? src.icon : "01",
      code: typeof src.code === "string" && KCODE_RE.test(src.code) ? src.code : "",
      owner: typeof src.owner === "string" ? src.owner : "",
      party, createdAt: num(src.createdAt),
    };
  }
  function sanitizeVMap(v) {
    const o = {};
    if (v && typeof v === "object") {
      for (const [k, n] of Object.entries(v)) {
        const x = Math.floor(Number(n));
        if (/^\d{4}-\d{2}$/.test(k) && x > 0) o[k] = Math.min(999, x);
      }
    }
    return o;
  }
  function sanitizeMsg(id, d) {
    if (!d || typeof d.uid !== "string" || typeof d.text !== "string") return null;
    const text = cleanText(d.text, MSG_MAX);
    return text ? { id, uid: d.uid, text, at: num(d.at) } : null;
  }
  function sanitizeInvite(v) {
    if (!v || typeof v !== "object" || typeof v.kid !== "string" || !KID_RE.test(v.kid) || typeof v.code !== "string" || !KCODE_RE.test(v.code)) return null;
    return { kid: v.kid, code: v.code, name: cleanKName(v.name) || "Kocsma", icon: KICON_BY_ID[v.icon] ? v.icon : "01", at: num(v.at) };
  }
  function userName(uid) {
    if (uid === S.myId && S.username) return S.username;
    const st = S.stats.get(uid);
    return (st && st.username) || "Ismeretlen";
  }
  function byName(a, b) { return userName(a).localeCompare(userName(b), "hu", { sensitivity: "base" }); }
  function kocsmaList() {
    return [...S.kocsmak.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name, "hu", { sensitivity: "base" }) || (a[0] < b[0] ? -1 : 1));
  }
  function activeK() { return S.kocsma ? S.kocsmak.get(S.kocsma) || null : null; }
  function isKFounder() { const k = activeK(); return !!k && k.owner === S.myId; }
  // A kocsmáim még töltődnek (van a listában, de egyik sem jött meg).
  function kLoading() { return !!S.privK && Object.keys(S.privK).length > 0 && !S.kocsmak.size; }
  function kRead() {
    try { const o = JSON.parse(lsGet("masnaplo-chat-read") || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function lastRead(kid) {
    const v = num(kRead()[kid]);
    return v || (S.privK && num(S.privK[kid])) || 0;
  }
  function markRead() {
    const kid = S.kocsma;
    if (!kid || !S.kMsgsLoaded || !S.kMsgs.length) return;
    const top = S.kMsgs[S.kMsgs.length - 1].at;
    const o = kRead();
    if (num(o[kid]) >= top) return;
    o[kid] = top;
    lsSet("masnaplo-chat-read", JSON.stringify(o));
  }
  function unreadCount() {
    if (!S.kocsma || !S.kMsgsLoaded) return 0;
    const lr = lastRead(S.kocsma);
    return S.kMsgs.filter(m => m.at > lr && m.uid !== S.myId).length;
  }
  function pendingInvites() {
    return [...S.friends.entries()].filter(([, f]) => f.invite && !S.kocsmak.has(f.invite.kid));
  }

  function subscribePrivate() {
    if (typeof S.backend.watchPrivate !== "function") return;
    try {
      S.backend.watchPrivate((data, meta) => {
        const src = data && data.kocsmak && typeof data.kocsmak === "object" ? data.kocsmak : {};
        const next = {};
        for (const [kid, at] of Object.entries(src)) if (KID_RE.test(kid)) next[kid] = num(at) || 1;
        // Egy még el nem küldött (helyi) írásból származó új kocsmát nem kezdünk figyelni: a figyelés a belépésünk előtt
        // érhetne a szerverre, és az elutasítaná. Az alapítás és a belépés a sikeres mentés után maga veszi fel a listára.
        if (meta && meta.pending && S.privK) for (const kid of Object.keys(next)) if (!(kid in S.privK)) delete next[kid];
        S.privK = next;
        const km = data && data.kmsg && typeof data.kmsg === "object" ? data.kmsg : {};
        S.privKmsg = Object.keys(km).filter(kid => KID_RE.test(kid));
        if (meta && !meta.pending && !meta.fromCache) S.privServer = true;
        syncKocsmak();
        maybeScanOrphans();
        if (S.phase === "ready") renderAll();
      }, (e) => { if (errCode(e) === "permission-denied") checkBanned(); });
    } catch (e) {}
  }
  // A kocsmáim figyelése: amelyik a listában van, azt figyeljük; amelyik kikerült, azt elengedjük.
  function syncKocsmak() {
    if (!S.backend || typeof S.backend.watchKocsma !== "function") return;
    const want = S.privK || {};
    for (const kid of Object.keys(want)) if (!S.kUnsubs.has(kid)) watchK(kid);
    for (const kid of [...S.kUnsubs.keys()]) if (!(kid in want)) stopK(kid);
    ensureActive();
  }
  function watchK(kid) {
    let unsub = null;
    try {
      unsub = S.backend.watchKocsma(kid, (data, fromCache) => {
        if (!S.kUnsubs.has(kid)) return;
        // „Nincs ilyen” csak a szervertől számít, és akkor is előbb ellenőrizzük.
        if (!data) { if (!fromCache) verifyKocsma(kid); return; }
        S.kRetry.delete(kid);
        S.kocsmak.set(kid, sanitizeKocsma(data));
        if (!S.kPlanUnsubs.has(kid)) watchKPlans(kid);
        ensureActive();
        syncKVomits();
        if (S.kocsma === kid) maybeClaimKocsma();
        if (S.kocsma === kid && data.party && data.party.code) fetchPartyNames([data.party.code]);
        if (S.phase === "ready") renderAll();
      }, () => {
        // A figyelést a szerver leállította (pl. mert a belépésünk még úton volt): kiderítjük, mi a helyzet.
        if (!S.kUnsubs.has(kid)) return;
        verifyKocsma(kid);
      });
    } catch (e) {}
    S.kUnsubs.set(kid, unsub || (() => {}));
  }
  // Egy kocsma figyelése hibát adott vagy „nincs ilyen”-t mondott. Csak akkor takarítunk (lostKocsma), ha a szerver szerint
  // valóban megszűnt, vagy már nem vagyok tagja; ha tag vagyok, újraindítjuk a figyelést; offline később újra megnézzük.
  async function verifyKocsma(kid) {
    if (S.kVerifying.has(kid) || typeof S.backend.kocsmaStatus !== "function") return;
    if (!(S.privK && kid in S.privK) && !S.kUnsubs.has(kid)) return;
    S.kVerifying.add(kid);
    let st = "error";
    try { st = await S.backend.kocsmaStatus(kid); } catch (e) { st = "error"; }
    S.kVerifying.delete(kid);
    if (!(S.privK && kid in S.privK) && !S.kUnsubs.has(kid)) return;
    if (S.kLeaving.has(kid)) { lostKocsma(kid); return; }
    if (st === "ok") {
      const n = (S.kRetry.get(kid) || 0) + 1;
      S.kRetry.set(kid, n);
      if (n <= 5) setTimeout(() => restartK(kid), n === 1 ? 0 : 2000 * n);
    } else if (st === "orphan") {
      try {
        if (await S.backend.reclaimKocsma(kid)) { S.privK = Object.assign({}, S.privK || {}, { [kid]: Date.now() }); restartK(kid); }
      } catch (e) { S.kRecheck.add(kid); }
    } else if (st === "banned") {
      stopK(kid);
      checkBanned();
      if (S.phase === "ready") renderAll();
    } else if (st === "gone") {
      lostKocsma(kid);
    } else {
      // offline vagy hiba: a kocsma a listán marad, és később újra megnézzük
      S.kRecheck.add(kid);
      setTimeout(() => { if (S.kRecheck.delete(kid)) verifyKocsma(kid); }, 30000);
    }
  }
  // A kocsma (és ha ez az aktív, a tagok és a chat) figyelésének újraindítása.
  function restartK(kid) {
    if (!(S.privK && kid in S.privK)) return;
    const u = S.kUnsubs.get(kid);
    S.kUnsubs.delete(kid);
    if (u) { try { u(); } catch (e) {} }
    stopKPlans(kid);
    S.kPlanFail.delete(kid);
    watchK(kid);
    if (S.kocsma === kid) {
      if (S.kMembersUnsub) { try { S.kMembersUnsub(); } catch (e) {} S.kMembersUnsub = null; }
      subscribeKMembers();
      subscribeKMsgs();
    }
    ensureActive();
    if (S.phase === "ready") renderAll();
  }
  // Egy korábbi hiba miatt kikerülhetett az alapító a saját kocsmájából (a lista és a tagság törlődött, a kocsma megmaradt).
  // Indításkor egyszer megnézzük azokat a kocsmákat, ahol valaha tag voltam, de most nincsenek a listámon: ha én vagyok az
  // alapítójuk, visszalépek. A már megnézetteket megjegyezzük, hogy ne kelljen újra.
  function maybeScanOrphans() {
    if (S.orphanScan || S.phase !== "ready" || !S.privServer || typeof S.backend.reclaimKocsma !== "function" || !canEdit()) return;
    S.orphanScan = true;
    let checked = [];
    try { const o = JSON.parse(lsGet("masnaplo-kchecked") || "null"); if (o && o.uid === S.myId && Array.isArray(o.ids)) checked = o.ids; } catch (e) {}
    const todo = S.privKmsg.filter(kid => !(S.privK && kid in S.privK) && !checked.includes(kid)).slice(0, 20);
    if (!todo.length) return;
    (async () => {
      for (const kid of todo) {
        try {
          if (await S.backend.reclaimKocsma(kid)) {
            S.privK = Object.assign({}, S.privK || {}, { [kid]: Date.now() });
            syncKocsmak();
            if (S.phase === "ready") renderAll();
          } else checked.push(kid);
        } catch (e) { /* offline: legközelebb */ }
      }
      lsSet("masnaplo-kchecked", JSON.stringify({ uid: S.myId, ids: checked.slice(-200) }));
    })();
  }
  function stopK(kid) {
    const u = S.kUnsubs.get(kid);
    S.kUnsubs.delete(kid);
    if (u) { try { u(); } catch (e) {} }
    stopKPlans(kid);
    S.kocsmak.delete(kid);
    if (S.kocsma === kid) setActiveKocsma(null);
  }
  // Kikerültem egy kocsmából (az alapító eltávolított, vagy megszűnt): eltakarítjuk a nyomait.
  function lostKocsma(kid) {
    const k = S.kocsmak.get(kid);
    const leaving = S.kLeaving.has(kid);
    stopK(kid);
    if (S.privK) delete S.privK[kid];
    if (!leaving) {
      checkBanned();
      if (typeof S.backend.cleanupKocsma === "function") Promise.resolve().then(() => S.backend.cleanupKocsma(kid)).catch(() => {});
      if (k) toast("A(z) „" + k.name + "” kocsmának már nem vagy tagja: megszűnt, vagy az alapító eltávolított.");
    }
    ensureActive();
    if (S.phase === "ready") renderAll();
  }
  function ensureActive() {
    if (S.kocsma && S.kocsmak.has(S.kocsma)) return;
    const saved = lsGet("masnaplo-kocsma");
    // Ha a legutóbb választott kocsma még töltődik, megvárjuk.
    if (saved && S.privK && saved in S.privK && S.kUnsubs.has(saved) && !S.kocsmak.has(saved)) {
      if (S.kocsma) setActiveKocsma(null);
      return;
    }
    let pick = saved && S.kocsmak.has(saved) ? saved : null;
    if (!pick) {
      const ids = [...S.kocsmak.keys()].sort((a, b) => num(S.privK && S.privK[b]) - num(S.privK && S.privK[a]) || (a < b ? -1 : 1));
      pick = ids[0] || null;
    }
    setActiveKocsma(pick);
  }
  function setActiveKocsma(kid, remember) {
    if (remember && kid) lsSet("masnaplo-kocsma", kid);
    if (S.kocsma === kid) return;
    if (S.kMembersUnsub) { try { S.kMembersUnsub(); } catch (e) {} S.kMembersUnsub = null; }
    if (S.kMsgsUnsub) { try { S.kMsgsUnsub(); } catch (e) {} S.kMsgsUnsub = null; }
    S.kocsma = kid;
    S.kMembers = new Map();
    S.kMembersLoaded = false;
    S.kMembersServer = null;
    S.kMsgs = [];
    S.kMsgsLoaded = false;
    S.kMsgsFull = false;
    S.kMsgsError = false;
    S.kMsgLimit = MSG_PAGE;
    S.kUser = null;
    if (!kid) { S.kScreen = null; return; }
    subscribeKMembers();
    subscribeKMsgs();
  }
  function subscribeKMembers() {
    const kid = S.kocsma;
    if (!kid || typeof S.backend.watchKMembers !== "function") return;
    try {
      S.kMembersUnsub = S.backend.watchKMembers(kid, (snap) => {
        if (S.kocsma !== kid) return;
        const m = new Map();
        for (const d of snap.docs) m.set(d.id, { at: num(d.data && d.data.at), v: sanitizeVMap(d.data && d.data.v) });
        S.kMembers = m;
        S.kMembersLoaded = true;
        // A szerver szerint már nem vagyok tag (pl. az alapító eltávolított).
        if (!snap.fromCache && !m.has(S.myId) && !S.kLeaving.has(kid)) { verifyKocsma(kid); return; }
        if (!snap.fromCache) { S.kMembersServer = kid; syncKVomits(); }
        maybeClaimKocsma();
        maybeRepairKCode();
        if (S.phase === "ready") renderAll();
      }, () => {
        if (S.kocsma !== kid) return;
        verifyKocsma(kid);
      });
    } catch (e) {}
  }
  // Ha az alapító már nem tag (pl. letiltva törölte a fiókját), a legrégebbi tag telefonja átveszi a kocsmát.
  function orphanedForMe() {
    const kid = S.kocsma;
    const k = activeK();
    if (!k || !k.owner || S.kMembersServer !== kid || !S.kMembers.size || S.kMembers.has(k.owner)) return null;
    const oldest = [...S.kMembers.entries()].sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))[0][0];
    return oldest === S.myId ? kid : null;
  }
  // Egy alapítói szerep átadásakor a tagság és a kocsma pár pillanat eltéréssel érkezhet: csak akkor lépünk,
  // ha néhány másodperc múlva is alapító nélküli a kocsma.
  function maybeClaimKocsma() {
    if (S.kClaiming || S.kClaimTimer || !orphanedForMe()) return;
    S.kClaimTimer = setTimeout(() => { S.kClaimTimer = null; claimKocsma(); }, 3000);
  }
  function claimKocsma() {
    const kid = orphanedForMe();
    const k = activeK();
    if (!kid || !k || S.kClaiming || typeof S.backend.claimKocsma !== "function" || !canEdit()) return;
    S.kClaiming = true;
    Promise.resolve().then(() => S.backend.claimKocsma(kid))
      .then(() => {
        const kk = S.kocsmak.get(kid);
        if (kk) kk.owner = S.myId;
        toast("A(z) „" + k.name + "” kocsma alapítója már nem tag, ezért mostantól te kezeled.");
        renderAll();
        maybeRepairKCode();
      })
      .catch(() => {})
      .finally(() => { S.kClaiming = false; });
  }
  // Alapítóként munkamenetenként egyszer ellenőrizzük, hogy a meghívókód előnézetében csak a mostani tagok vannak.
  function maybeRepairKCode() {
    const kid = S.kocsma;
    const k = activeK();
    if (!k || k.owner !== S.myId || S.kMembersServer !== kid || S.kRepaired.has(kid) || !canEdit() || typeof S.backend.repairKCode !== "function") return;
    S.kRepaired.add(kid);
    Promise.resolve().then(() => S.backend.repairKCode(kid)).catch(() => S.kRepaired.delete(kid));
  }
  function subscribeKMsgs() {
    const kid = S.kocsma;
    const n = S.kMsgLimit;
    if (!kid || typeof S.backend.watchKMessages !== "function") return;
    if (S.kMsgsUnsub) { try { S.kMsgsUnsub(); } catch (e) {} S.kMsgsUnsub = null; }
    try {
      S.kMsgsUnsub = S.backend.watchKMessages(kid, n, (snap) => {
        if (S.kocsma !== kid || S.kMsgLimit !== n) return;
        S.kMsgs = snap.docs.map(d => sanitizeMsg(d.id, d.data)).filter(Boolean)
          .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
        S.kMsgsLoaded = true;
        S.kMsgsFull = snap.docs.length < n;
        S.kMsgsError = false;
        if (S.kScreen === "chat" && S.tab === "kocsma" && !document.hidden) markRead();
        if (S.phase === "ready") renderAll();
      }, (e) => {
        if (S.kocsma !== kid) return;
        if (errCode(e) === "permission-denied") { S.kMsgsError = true; S.kMsgsLoaded = true; verifyKocsma(kid); if (S.phase === "ready") renderAll(); }
      });
    } catch (e) {}
  }
  function moreMsgs() {
    S.kMsgLimit += MSG_PAGE;
    subscribeKMsgs();
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && S.kScreen === "chat" && S.tab === "kocsma") { markRead(); if (S.phase === "ready") renderAll(); }
  });

  function subscribeSocial() {
    if (typeof S.backend.watchFriends !== "function") { S.friendsLoaded = true; return; }
    const onErr = (e) => { if (errCode(e) === "permission-denied") { S.socialError = true; checkBanned(); if (S.phase === "ready") renderAll(); } };
    try {
      S.backend.watchFriends((snap) => {
        const m = new Map();
        for (const d of snap.docs) m.set(d.id, { at: num(d.data && d.data.at), invite: sanitizeInvite(d.data && d.data.invite) });
        S.friends = m;
        S.friendsLoaded = true;
        if (S.phase === "ready") renderAll();
      }, onErr);
      S.backend.watchFriendReqs("to", (snap) => {
        const m = new Map();
        for (const d of snap.docs) if (d.data && typeof d.data.from === "string" && d.data.to === S.myId) m.set(d.data.from, { at: num(d.data.at) });
        S.reqIn = m;
        if (S.phase === "ready") renderAll();
      }, onErr);
      S.backend.watchFriendReqs("from", (snap) => {
        const m = new Map();
        for (const d of snap.docs) if (d.data && typeof d.data.to === "string" && d.data.from === S.myId) m.set(d.data.to, { at: num(d.data.at) });
        S.reqOut = m;
        if (S.phase === "ready") renderAll();
      }, onErr);
    } catch (e) {}
  }

  /* ---------- barátok: műveletek ---------- */
  function socialErrorText(e) {
    return errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült. Nézd meg a netet, és próbáld újra.";
  }
  async function sendFriendRequest(uid) {
    if (!canEdit() || !uid || uid === S.myId) return false;
    if (S.friends.has(uid)) { toast("Már barátok vagytok."); return false; }
    if (S.reqIn.has(uid)) return acceptFriend(uid);
    if (S.reqOut.has(uid)) { toast("Már jelölted, válaszra vár."); return false; }
    try {
      await S.backend.sendFriendRequest(uid);
      S.reqOut.set(uid, { at: Date.now() });
      renderAll();
      toast("Barátkérés elküldve: " + userName(uid));
      return true;
    } catch (e) { console.error(e); toast(socialErrorText(e)); return false; }
  }
  async function sendFriendRequestByName(raw, say) {
    const name = String(raw || "").trim();
    if (!USERNAME_RE.test(name)) { say("A felhasználónév: " + USERNAME_HINT, true); return false; }
    const key = name.toLowerCase();
    if (key === S.usernameKey) { say("Saját magadat nem jelölheted barátnak.", true); return false; }
    say("Keresés…");
    let found = null;
    try { found = await S.backend.lookupUsername(key); }
    catch (e) { say(socialErrorText(e), true); return false; }
    if (!found || typeof found.uid !== "string") { say("Nincs ilyen felhasználó.", true); return false; }
    if (found.uid === S.myId) { say("Saját magadat nem jelölheted barátnak.", true); return false; }
    if (S.friends.has(found.uid)) { say("Már barátok vagytok.", true); return false; }
    if (S.reqOut.has(found.uid)) { say("Már jelölted, válaszra vár.", true); return false; }
    const ok = await sendFriendRequest(found.uid);
    if (!ok) say("");
    return ok;
  }
  async function acceptFriend(uid) {
    if (!canEdit()) return false;
    try {
      await S.backend.acceptFriend(uid, S.reqOut.has(uid));
      S.reqIn.delete(uid);
      S.reqOut.delete(uid);
      if (!S.friends.has(uid)) S.friends.set(uid, { at: Date.now(), invite: null });
      renderAll();
      toast("Mostantól barátok vagytok: " + userName(uid));
      return true;
    } catch (e) { console.error(e); toast(socialErrorText(e)); return false; }
  }
  async function declineFriend(uid) {
    try { await S.backend.declineFriend(uid); S.reqIn.delete(uid); renderAll(); toast("Barátkérés elutasítva."); }
    catch (e) { console.error(e); toast(socialErrorText(e)); }
  }
  async function cancelFriendRequest(uid) {
    try { await S.backend.cancelFriendRequest(uid); S.reqOut.delete(uid); renderAll(); toast("Barátkérés visszavonva."); }
    catch (e) { console.error(e); toast(socialErrorText(e)); }
  }
  async function removeFriend(uid) {
    try { await S.backend.removeFriend(uid); S.friends.delete(uid); renderAll(); toast(userName(uid) + " már nem a barátod."); }
    catch (e) { console.error(e); toast(socialErrorText(e)); }
  }
  async function sendKInvite(fid, kid) {
    const k = S.kocsmak.get(kid);
    if (!k || !k.code || !canEdit()) return false;
    try {
      await S.backend.sendKInvite(fid, { kid, code: k.code, name: k.name, icon: k.icon, at: Date.now() });
      toast("Meghívó elküldve: " + userName(fid) + " → " + k.name);
      return true;
    } catch (e) { console.error(e); toast(socialErrorText(e)); return false; }
  }
  function inviteFriend(fid) {
    const list = kocsmaList().filter(([kid]) => !(kid === S.kocsma && S.kMembers.has(fid)));
    if (!list.length) { toast("Még nincs kocsmád. Alapíts egyet a Kocsma fülön."); return; }
    if (list.length === 1) { sendKInvite(fid, list[0][0]); return; }
    openSheet({ type: "kPick", uid: fid });
  }
  function dismissInvite(fid, quiet) {
    if (S.dismissing.has(fid)) return;
    S.dismissing.add(fid);
    const f = S.friends.get(fid);
    if (f) f.invite = null;
    Promise.resolve().then(() => S.backend.dismissKInvite(fid))
      .catch((e) => { if (!quiet) toast(socialErrorText(e)); })
      .finally(() => S.dismissing.delete(fid));
    if (!quiet) renderAll();
  }

  /* ---------- kocsmák: műveletek ---------- */
  function kErrorText(e) {
    const c = errCode(e);
    if (c === "permission-denied") return "A szerver nem engedte. Lehet, hogy közben változott a kocsma (vagy a meghívókódja), vagy elavultak a Firestore szabályok.";
    if (c === "app/no-kocsma") return "Ez a kocsma már nem létezik.";
    return "Nem sikerült. Nézd meg a netet, és próbáld újra.";
  }
  function openKocsmaTab(kid) {
    if (kid) setActiveKocsma(kid, true);
    closeSheet();
    S.tab = "kocsma";
    S.partyOpen = null;
    S.person = null;
    S.kUser = null;
    S.kScreen = null;
    renderAll();
    window.scrollTo(0, 0);
  }
  async function createKocsma(rawName, icon, say, btn) {
    const name = cleanKName(rawName);
    if (!name) { say("Adj nevet a kocsmának.", true); return; }
    if (!KICON_BY_ID[icon]) { say("Válassz profilképet.", true); return; }
    if (!canEdit()) return;
    btn.disabled = true;
    say("Alapítás…");
    try {
      const r = await S.backend.createKocsma(name, icon);
      S.privK = Object.assign({}, S.privK || {}, { [r.kid]: Date.now() });
      S.kocsmak.set(r.kid, { name, icon, code: r.code, owner: S.myId, party: null, createdAt: Date.now() });
      syncKocsmak();
      openKocsmaTab(r.kid);
      toast("Megalapítottad a(z) „" + name + "” kocsmát. A Meghívás gombbal hívhatod meg a barátaidat.");
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      say(errCode(e) === "permission-denied" ? RULES_MSG : kErrorText(e), true);
    }
  }
  async function joinKocsma(kid, code, preview, from, say, btn) {
    if (!canEdit()) return;
    if (S.kocsmak.has(kid)) { if (from) dismissInvite(from, true); openKocsmaTab(kid); return; }
    btn.disabled = true;
    say("Belépés…");
    try {
      await S.backend.joinKocsma(kid, code);
      // Új tagsági dokumentum: a hányásszámot újra be kell írni (ha korábban már tag voltam itt).
      S.kVSent.delete(kid);
      vSentSave(kid, null);
      S.privK = Object.assign({}, S.privK || {}, { [kid]: Date.now() });
      S.kocsmak.set(kid, { name: preview.name, icon: preview.icon, code, owner: "", party: null, createdAt: 0 });
      syncKocsmak();
      if (from) dismissInvite(from, true);
      openKocsmaTab(kid);
      toast("Beléptél a(z) „" + preview.name + "” kocsmába.");
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      let still = null;
      try { still = await S.backend.getKCode(code); } catch (e2) {}
      if (!still || still.kid !== kid) say("Ezt a meghívókódot közben lecserélték. Kérj új meghívót a kocsma alapítójától.", true);
      else say(errCode(e) === "permission-denied" ? "A szerver nem engedte a belépést. Lehet, hogy elavultak a Firestore szabályok." : kErrorText(e), true);
    }
  }
  function afterKLeave(kid) {
    stopK(kid);
    if (S.privK) delete S.privK[kid];
    ensureActive();
    setTimeout(() => S.kLeaving.delete(kid), 15000);
  }
  async function leaveKocsma(kid) {
    const k = S.kocsmak.get(kid);
    if (!k || !canEdit()) return;
    S.kLeaving.add(kid);
    try {
      const r = await S.backend.leaveKocsma(kid);
      afterKLeave(kid);
      openKocsmaTab(null);
      toast(r === "deleted" ? "Kiléptél, és mivel te voltál az utolsó tag, a(z) „" + k.name + "” kocsma megszűnt."
        : r === "transferred" ? "Kiléptél a(z) „" + k.name + "” kocsmából. A kocsmát a legrégebbi tag kapta meg."
          : "Kiléptél a(z) „" + k.name + "” kocsmából.");
    } catch (e) {
      console.error(e);
      S.kLeaving.delete(kid);
      toast(kErrorText(e));
    }
  }
  async function deleteKocsma(kid) {
    const k = S.kocsmak.get(kid);
    if (!k || k.owner !== S.myId || !canEdit()) return;
    S.kLeaving.add(kid);
    toast("A kocsma törlése folyamatban…");
    try {
      await S.backend.deleteKocsma(kid);
      afterKLeave(kid);
      openKocsmaTab(null);
      toast("A(z) „" + k.name + "” kocsma minden adatával együtt törölve.");
    } catch (e) {
      console.error(e);
      S.kLeaving.delete(kid);
      toast(kErrorText(e));
    }
  }
  async function kickMember(kid, uid) {
    try {
      const code = await S.backend.rotateKCode(kid, uid);
      toast(userName(uid) + " kikerült a kocsmából. Az új meghívókód: " + code);
      if (S.sheet && S.sheet.type === "kSet") openSheet({ type: "kSet" });
    } catch (e) { console.error(e); toast(kErrorText(e)); }
  }
  async function newKCode(kid) {
    try {
      const code = await S.backend.rotateKCode(kid, null);
      toast("Új meghívókód: " + code + ". A régi kód és a régi linkek már nem működnek.");
      if (S.sheet && (S.sheet.type === "kSet" || S.sheet.type === "kInvite")) openSheet({ type: S.sheet.type });
    } catch (e) { console.error(e); toast(kErrorText(e)); }
  }
  async function updateKocsma(kid, patch) {
    try {
      await S.backend.updateKocsma(kid, patch);
      const k = S.kocsmak.get(kid);
      if (k) Object.assign(k, patch);
      renderAll();
      toast(patch.name ? "A kocsma neve elmentve." : "A kocsma profilképe elmentve.");
      return true;
    } catch (e) { console.error(e); toast(kErrorText(e)); return false; }
  }
  function kInviteUrl(code) {
    const u = new URL(location.href);
    u.search = "";
    u.hash = "";
    u.searchParams.set("kocsma", code);
    return u.toString();
  }
  async function shareKInvite(k) {
    if (!k || !k.code) return;
    const url = kInviteUrl(k.code);
    if (navigator.share) {
      try { await navigator.share({ title: "Másnapló", text: "Gyere a(z) „" + k.name + "” kocsmába! A meghívókód: " + k.code, url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast("Link kimásolva, küldd el a barátaidnak."); }
    catch (e) { toast("A meghívó link: " + url); }
  }

  /* ---------- kocsmás buli ---------- */
  function kPartyToday(k) { return k && k.party && k.party.day === todayKey() ? k.party : null; }
  function joinKParty(k) {
    const p = kPartyToday(k);
    if (!p || !canEdit()) return;
    const cur = todayParty();
    const go = async () => { if (await assignDay(todayKey(), p.code)) toast("Csatlakoztál a kocsmás buliba: " + partyName(p.code)); };
    if (cur && cur !== p.code) {
      openSheet({ type: "confirm", title: "Kocsmás buli", safe: true, label: "Átteszem",
        text: "A mai napod most a(z) „" + partyName(cur) + "” bulihoz tartozik. Átkerül a kocsmás buliba („" + partyName(p.code) + "”).", action: go });
    } else go();
  }
  function kPartyAction() {
    const kid = S.kocsma;
    const k = activeK();
    if (!k || !canEdit()) return;
    const p = kPartyToday(k);
    if (p) {
      if (todayParty() === p.code) { toast("Már a kocsmás buliban vagy: lent látod a versenyt."); return; }
      joinKParty(k);
      return;
    }
    const name = cleanPartyName(k.name + ", " + dayLabel(todayKey()));
    const cur = todayParty();
    openSheet({ type: "confirm", title: "Kocsmás buli", safe: true, label: "Indítás",
      text: "Indul a(z) „" + name + "” buli. A mai napod ebbe kerül, a kocsma tagjai pedig a Kocsma fülön egy gombbal csatlakozhatnak."
        + (cur ? " Most a(z) „" + partyName(cur) + "” buliban vagy: a mai napod átkerül." : ""),
      action: () => startKParty(kid, name) });
  }
  async function startKParty(kid, name) {
    const ok = await createParty(todayKey(), name);
    const code = todayParty();
    if (!ok || !code) return;
    try {
      await S.backend.setKocsmaParty(kid, { code, day: todayKey(), by: S.myId });
      const k = S.kocsmak.get(kid);
      if (k) k.party = { code, day: todayKey(), by: S.myId };
      renderAll();
      toast("Kocsmás buli indult. A tagok a Kocsma fülön csatlakozhatnak.");
    } catch (e) {
      console.error(e);
      toast(errCode(e) === "permission-denied" ? RULES_MSG : "A buli elindult, de a kocsmába nem sikerült beírni. Nézd meg a netet.");
    }
  }

  /* ---------- hányások a havi ranglistához ----------
     A saját hányásaimat (amit a buli többi résztvevője megszavazott, ugyanazzal a szabállyal, mint a buli versenyében)
     a telefonom számolja ki a bulijaim szavazataiból, és hónaponként beírja a kocsmáim tagsági dokumentumába (v).
     Egy buli annak a hónapnak számít, amelyikben az első, hozzá rendelt napom van. */
  function myPartyFirstDays() {
    const m = new Map();
    for (const [k, d] of S.days) if (d.party && (!m.has(d.party) || k < m.get(d.party))) m.set(d.party, k);
    return m;
  }
  function vomitSig() { return [...myPartyFirstDays()].map(([c, k]) => c + "@" + k).sort().join(","); }
  // Bulinkénti eredmény ({kód: hányások száma}) ezen a telefonon, hogy ne kelljen mindig minden bulit letölteni.
  function loadVomitCache() {
    try {
      const o = JSON.parse(lsGet("masnaplo-vomits") || "null");
      if (o && o.uid === S.myId && o.p && typeof o.p === "object") {
        const p = {};
        for (const [c, n] of Object.entries(o.p)) {
          const x = Math.floor(Number(n));
          if (cleanParty(c) === c && x >= 0) p[c] = Math.min(999, x);
        }
        return p;
      }
    } catch (e) {}
    return null;
  }
  // Havi összeg: minden buli annak a hónapnak számít, amelyikben az első, hozzá rendelt napom van.
  function vomitMonths(perParty, first) {
    const m = {};
    for (const [code, k] of first) {
      const n = num(perParty[code]);
      if (n > 0) m[k.slice(0, 7)] = Math.min(999, (m[k.slice(0, 7)] || 0) + n);
    }
    // A szabály legfeljebb 120 hónapot enged a kocsmában: a legrégebbiek maradnak ki.
    const keys = Object.keys(m).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - 120))) delete m[k];
    return m;
  }
  // A tulajdonos „minden fogyasztás nullázása” jelzése (meta/app.resetAt): a helyben tárolt hányás-számításokat eldobjuk.
  function subscribeMeta() {
    if (typeof S.backend.watchMeta !== "function") return;
    try {
      S.backend.watchMeta((d) => {
        const at = d ? num(d.resetAt) : 0;
        if (!at || at <= num(lsGet("masnaplo-reset"))) return;
        lsSet("masnaplo-reset", String(at));
        lsSet("masnaplo-vomits", null);
        lsSet("masnaplo-vsent", null);
        S.vGen++;
        S.vParties = null;
        S.myVomits = null;
        S.vSig = "";
        S.kVSent.clear();
        scheduleVomits("all");
        if (S.phase === "ready") renderAll();
      });
    } catch (e) {}
  }
  // A most megnyitott buli élő adataiból (a verseny is ebből számol), ha azok a szerverről jöttek: nem kell letölteni.
  function liveVomits(code) {
    if (code !== S.party || !S.playersFresh || !S.votesFresh || S.votesError) return null;
    return vomitInfo(S.myId).count;
  }
  // A megnyitott buliban változott a résztvevők köre vagy a szavazás: ha az enyém is változhatott, újraszámolom.
  function partyVomitsChanged(party) {
    if (S.party !== party || !myPartyDays(party).length) return;
    const live = liveVomits(party);
    if (live !== null && S.vParties && S.vParties[party] === live) return;
    scheduleVomits(party);
  }
  // Újraszámolás kérése. what: "all" = induláskor az aktuális és az előző havi bulik újra a szerverről;
  // egy buli kódja = csak az az egy; semmi = csak ha a bulijaim (napjaim) változtak.
  function scheduleVomits(what) {
    if (what === "all") S.vAll = true;
    else if (what) S.vDirty.add(what);
    else if (!S.vAll && !S.vDirty.size && S.myVomits && vomitSig() === S.vSig) return;
    clearTimeout(S.vTimer);
    S.vTimer = setTimeout(refreshMyVomits, 1500);
  }
  async function refreshMyVomits() {
    S.vTimer = null;
    if (S.vBusy) { S.vAgain = true; return; }
    if (!S.backend || typeof S.backend.getPartyRoster !== "function" || !S.daysSynced || !S.migrationDone || S.phase !== "ready") return;
    S.vBusy = true;
    const uid = S.myId;
    const gen = S.vGen;
    const all = S.vAll, dirty = new Set(S.vDirty);
    S.vAll = false;
    S.vDirty.clear();
    try {
      const cache = S.vParties || loadVomitCache();
      const recent = new Set([curMonth(), shiftMonth(curMonth(), -1)]);
      const first = myPartyFirstDays();
      // Letöltjük: amit még nem számoltunk ki ezen a telefonon, amit kértek, és induláskor az aktuális és előző havi bulikat
      // (ezekben még változhat a szavazás). A régebbieket a tárolt eredményből vesszük.
      const fresh = {};
      for (const [code, k] of first) {
        const need = !cache || !(code in cache) || dirty.has(code) || (all && recent.has(k.slice(0, 7)));
        if (!need) continue;
        let n = liveVomits(code);
        if (n === null) {
          const r = await S.backend.getPartyRoster(code);
          const votes = new Map(r.votes.map(v => [v.id, sanitizeVotes(v.data)]));
          n = vomitCalc(uid, r.players, votes).count;
        }
        fresh[code] = n;
      }
      if (S.myId !== uid) return;
      // Közben a tulajdonos mindent nullázott: ezt az eredményt eldobjuk, és újraszámolunk.
      if (S.vGen !== gen) { S.vAgain = true; return; }
      // Közben megváltozhattak a napjaim: a friss állapotból számolunk, a még nem látott bulikat legközelebb.
      const now = myPartyFirstDays();
      const per = {};
      let missing = false;
      for (const code of now.keys()) {
        if (code in fresh) per[code] = fresh[code];
        else if (cache && code in cache) per[code] = cache[code];
        else missing = true;
      }
      S.vParties = per;
      S.myVomits = vomitMonths(per, now);
      S.vSig = missing ? "" : vomitSig();
      lsSet("masnaplo-vomits", JSON.stringify({ uid, p: per }));
      syncKVomits();
      if (S.phase === "ready") renderAll();
      if (missing) S.vAgain = true;
    } catch (e) {
      // offline vagy nem elérhető: hiányos adatból nem számolunk; a kérést megőrizzük a következő alkalomra
      if (all) S.vAll = true;
      for (const c of dirty) S.vDirty.add(c);
    } finally {
      S.vBusy = false;
      if (S.vAgain) { S.vAgain = false; scheduleVomits(); }
    }
  }
  function vKey(m) { return JSON.stringify(Object.keys(m || {}).sort().map(k => [k, m[k]])); }
  // Melyik kocsmába mit írtam már be (ezen a telefonon), hogy ne írjuk újra minden indításkor.
  function vSentLoad() {
    try {
      const o = JSON.parse(lsGet("masnaplo-vsent") || "null");
      if (o && o.uid === S.myId && o.s && typeof o.s === "object") return o.s;
    } catch (e) {}
    return {};
  }
  function vSentSave(kid, want) {
    const s = vSentLoad();
    if (want === null) delete s[kid]; else s[kid] = want;
    for (const k of Object.keys(s)) if (!S.kocsmak.has(k) && k !== kid) delete s[k];
    lsSet("masnaplo-vsent", JSON.stringify({ uid: S.myId, s }));
  }
  // A kocsmáimba beírom a hányásaim havi számát, ha ott még nem ez áll.
  // Egy kocsmába munkamenetenként egy értéket legfeljebb egyszer írunk (két telefon ne írja felül egymást oda-vissza).
  function syncKVomits() {
    if (!S.myVomits || !canEdit() || typeof S.backend.setKVomits !== "function") return;
    const want = vKey(S.myVomits);
    const stored = vSentLoad();
    for (const kid of S.kocsmak.keys()) {
      if (S.kLeaving.has(kid)) continue;
      const seen = kid === S.kocsma && S.kMembersServer === kid && S.kMembers.has(S.myId);
      if (seen && vKey(S.kMembers.get(S.myId).v) === want) {
        S.kVSent.set(kid, want);
        if (stored[kid] !== want) vSentSave(kid, want);
        continue;
      }
      if (S.kVSent.get(kid) === want) continue;
      if (!seen && stored[kid] === want) continue;
      S.kVSent.set(kid, want);
      const data = Object.assign({}, S.myVomits);
      Promise.resolve().then(() => S.backend.setKVomits(kid, data))
        .then(() => { if (S.kocsmak.has(kid)) vSentSave(kid, want); })
        .catch(() => { if (S.kVSent.get(kid) === want) S.kVSent.delete(kid); });
    }
  }

  /* ---------- havi ranglista ---------- */
  function curMonth() { return todayKey().slice(0, 7); }
  function shiftMonth(ym, n) {
    const p = ym.split("-").map(Number);
    const d = new Date(p[0], p[1] - 1 + n, 1, 12);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function monthLabel(ym) {
    const p = ym.split("-").map(Number);
    try { return new Date(p[0], p[1] - 1, 1, 12).toLocaleDateString("hu-HU", { year: "numeric", month: "long" }); }
    catch (e) { return ym; }
  }
  function monthCounts(uid, ym) {
    const st = statsOf(uid);
    const o = emptyCounts();
    for (const [k, c] of Object.entries(st.days)) {
      if (!k.startsWith(ym + "-")) continue;
      for (const cat of CATS) o[cat.id] += Math.max(0, c[cat.id]);
    }
    return o;
  }
  function countsPts(c) { return CATS.reduce((s, cat) => s + cat.pts * Math.max(0, c[cat.id]), 0); }
  // Egy tag megszavazott hányásai egy hónapban: a sajátomat itt számolom, a többiekét a tagságuk dokumentumából olvasom.
  function monthVomits(uid, ym) {
    if (uid === S.myId && S.myVomits) return num(S.myVomits[ym]);
    const m = S.kMembers.get(uid);
    return m && m.v ? num(m.v[ym]) : 0;
  }
  function monthPts(uid, ym) { return countsPts(monthCounts(uid, ym)) - VOMIT_PTS * monthVomits(uid, ym); }
  function monthRows(ym) {
    const rows = [...S.kMembers.keys()].map(uid => {
      const c = monthCounts(uid, ym);
      const vomits = monthVomits(uid, ym);
      return { uid, c, vomits, pts: countsPts(c) - VOMIT_PTS * vomits };
    });
    rows.sort((a, b) => b.pts - a.pts || byName(a.uid, b.uid));
    for (const r of rows) r.rank = 1 + rows.filter(o => o.pts > r.pts).length;
    return rows;
  }

  // Meghívó link (?buli=kód): rákérdezünk, hogy a mai nap ehhez a bulihoz kerüljön-e.
  function maybeInvite() {
    if (!S.invite && S.kInvite && S.phase === "ready" && !S.sheet) {
      const code = S.kInvite;
      S.kInvite = null;
      S.tab = "kocsma";
      renderAll();
      openSheet({ type: "kJoin", code });
      return;
    }
    if (!S.invite || S.phase !== "ready" || !S.daysLoaded || S.sheet) return;
    const code = S.invite;
    S.invite = null;
    S.tab = "kocsma";
    if (todayParty() === code) { S.partyOpen = null; S.person = null; renderAll(); toast("Már ebben a buliban vagy."); return; }
    // Egy már ismert buli kódja a címben (pl. a korábbi változat oda írta a megnyitott bulit): csak megnyitjuk,
    // és onnan egy gombbal a mai nap is hozzárendelhető. Ismeretlen kódnál a meghívó lapot mutatjuk.
    if (loadParties().some(p => p.code === code)) { openParty(code); return; }
    openInvite(code);
  }
  // Előre bejelentett, még el nem kezdődött buli meghívója: a bejelentést mutatjuk (Jövök), különben a csatlakozást.
  async function openInvite(code) {
    let m = null;
    try { m = await S.backend.getPartyMeta(code); } catch (e) {}
    if (S.sheet || S.phase !== "ready") return;
    const pl = planOfMeta(m);
    if (pl && pl.from > todayKey()) {
      if (m && typeof m.name === "string" && cleanPartyName(m.name)) partyNames.set(code, cleanPartyName(m.name));
      openSheet({ type: "planInfo", code });
      return;
    }
    openSheet({ type: "join", day: todayKey(), mode: "code", code, invite: true });
  }
  async function startData() {
    S.phase = "loading";
    renderAll();
    try {
      const u = new URL(location.href);
      const c = cleanParty(u.searchParams.get("buli"));
      if (c) S.invite = c;
      const kc = cleanKCode(u.searchParams.get("kocsma"));
      if (kc) S.kInvite = kc;
      if (u.searchParams.has("buli") || u.searchParams.has("kocsma")) {
        u.searchParams.delete("buli");
        u.searchParams.delete("kocsma");
        history.replaceState(history.state, "", u.toString());
      }
    } catch (e) {}
    restoreParties();
    subscribeStats();
    subscribeDays();
    subscribeGames();
    subscribeEvents();
    subscribePInvites();
    subscribePrivate();
    startPush();
    subscribeMeta();
    syncKocsmak();
    subscribeSocial();
    if (S.isOwner && typeof S.backend.watchBans === "function") {
      try { S.backend.watchBans((ids) => { S.bans = new Set(ids); }, () => {}); } catch (e) {}
    }
    const known = loadParties().map(p => p.code);
    if (known.length) recordParties(known);
    renderAll();
    await Promise.race([runMigration(), new Promise((r) => setTimeout(r, 15000))]);
    if (S.phase !== "loading") return;
    S.phase = "ready";
    renderAll();
    flushDerive();
    checkMyParty();
    maybeInvite();
    scheduleVomits("all");
    maybeScanOrphans();
    maybeMigrateGames();
    scheduleAutoStart();
    scheduleRsvpSync();
    scheduleReminderSync();
  }

  /* ---------- ikonok ---------- */
  const SVG_OPEN = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  const ICON_CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
  const ICON_DICE = SVG_OPEN + '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/></svg>';
  const ICON_CAL = SVG_OPEN + '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><line x1="3.5" y1="10" x2="20.5" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>';
  const ICON_MUG = '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h10v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 11.5h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M5 9a2.5 2.5 0 0 1 2.5-3 3 3 0 0 1 5 0A2.5 2.5 0 0 1 15 9"/><line x1="8.5" y1="12" x2="8.5" y2="18"/><line x1="11.5" y1="12" x2="11.5" y2="18"/></svg>';
  const ICON_PIN = SVG_OPEN + '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>';
  const ICON_BACK = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5 8 12 15 19"/></svg>';
  const ICON_MEDAL = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 2.8h3.4l2.1 4.3"/><path d="M16.8 2.8h-3.4l-1.4 2.9"/><circle cx="12" cy="14.7" r="6.2"/><path d="m12 11.3 1.05 2.1 2.3.35-1.67 1.62.4 2.3L12 16.6l-2.08 1.07.4-2.3-1.67-1.62 2.3-.35Z"/></svg>';
  const ICON_NEXT = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5 16 12 9 19"/></svg>';
  const ICON_SEARCH = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><line x1="16" y1="16" x2="20.5" y2="20.5"/></svg>';
  const ICON_CHAT = SVG_OPEN + '<path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-4.6A7.5 7.5 0 1 1 20 12.5z"/></svg>';
  const ICON_PARTY = SVG_OPEN + '<path d="M4 20l4.5-12 7.5 7.5z"/><line x1="14" y1="4" x2="14.5" y2="6"/><line x1="18.5" y1="5.5" x2="17" y2="7"/><line x1="20" y1="10" x2="18" y2="10.5"/><path d="M11.5 3.5c.8 1.5.2 3-1 3.8"/></svg>';
  const ICON_INVITE = SVG_OPEN + '<circle cx="9.5" cy="8" r="3.5"/><path d="M3 20a6.5 6.5 0 0 1 13 0"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>';
  const ICON_GEAR = SVG_OPEN + '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>';
  const ICON_SWAP = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 9 12 4 17 9"/><polyline points="7 15 12 20 17 15"/></svg>';
  /* ---------- megjelenés: világos, sötét vagy automatikus (a telefon beállítása szerint) ---------- */
  const THEME_COLORS = { light: "#EDF0EA", dark: "#18231F" };
  function themeChoice() { const t = lsGet("masnaplo-theme"); return t === "light" || t === "dark" ? t : "auto"; }
  function applyTheme(t) {
    const root = document.documentElement;
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
    // A böngésző sávjának színe: választott témánál mindkét meta azt mutatja, automatikusnál a média-feltétel dönt.
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((m) => {
      const media = m.getAttribute("media") || "";
      const own = media.includes("dark") ? THEME_COLORS.dark : THEME_COLORS.light;
      m.setAttribute("content", t === "light" || t === "dark" ? THEME_COLORS[t] : own);
    });
  }
  function setTheme(t) {
    lsSet("masnaplo-theme", t === "light" || t === "dark" ? t : null);
    applyTheme(themeChoice());
  }
  function iconSpan(html, cls) { const s = el("span", { class: cls || "ico", "aria-hidden": "true" }); s.innerHTML = html; return s; }
  // Ital-ikonok (vektorgrafika az emojik helyett): 24×24-es vonalas rajzok, a folyadék halványan kitöltve; a szín currentColor.
  const CAT_SVG = (() => {
    const O = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
    const L = 'fill="currentColor" fill-opacity=".3" stroke="none"';
    return {
      shot: O +
        `<path ${L} d="M7.75 12.4h8.5l-.72 5.9H8.47Z"/>` +
        '<path fill="currentColor" stroke="none" d="M8.47 18.3h7.06l-.2 1.55a.9.9 0 0 1-.9.8H9.57a.9.9 0 0 1-.9-.8Z"/>' +
        '<path d="M6.2 8.6h11.6l-1.4 11.2a2 2 0 0 1-2 1.75H9.6a2 2 0 0 1-2-1.75Z"/>' +
        '<path d="M7.75 12.4h8.5"/></svg>',
      wine: O +
        `<path ${L} d="M7.15 7.6h9.7a4.85 4.85 0 0 1-9.7 0Z"/>` +
        '<path d="M7.6 2.9h8.8l.6 4.4a5 5 0 0 1-10 0Z"/>' +
        '<path d="M7.15 7.6h9.7"/><path d="M12 12.3v7.6"/><path d="M8.3 20.9h7.4"/></svg>',
      beer: O +
        `<path ${L} d="M6.4 9h8.2v9.8a1.4 1.4 0 0 1-1.4 1.4H7.8a1.4 1.4 0 0 1-1.4-1.4Z"/>` +
        '<path d="M5.4 8.1h10.2v11a2 2 0 0 1-2 2H7.4a2 2 0 0 1-2-2Z"/>' +
        '<path d="M15.6 10.4h2a2.4 2.4 0 0 1 2.4 2.4v2.4a2.4 2.4 0 0 1-2.4 2.4h-2"/>' +
        '<path d="M5.2 8.1a2.3 2.3 0 0 1 1.9-3.6 2.9 2.9 0 0 1 5-.7 2.6 2.6 0 0 1 3.9 2.1 1.5 1.5 0 0 1-.4 2.2"/>' +
        '<path d="M8.9 11.6v6.4"/><path d="M12.1 11.6v6.4"/></svg>',
      water: O +
        `<path ${L} d="M7.3 12.1c1.15-.75 2.3-.75 3.45 0s2.3.75 3.45 0 1.75-.65 2.5-.25l-.75 8.15a1.3 1.3 0 0 1-1.3 1.2h-5.3a1.3 1.3 0 0 1-1.3-1.2Z"/>` +
        '<path d="M6.3 6.6h11.4l-1.3 13.4a1.9 1.9 0 0 1-1.9 1.7H9.5a1.9 1.9 0 0 1-1.9-1.7Z"/>' +
        '<path d="M7.3 12.1c1.15-.75 2.3-.75 3.45 0s2.3.75 3.45 0 1.75-.65 2.5-.25"/>' +
        '<path d="M11.2 17.4 14.6 2.6h2.6"/></svg>',
    };
  })();
  // Egy kategória ikonja, a kategória színével.
  function catIcon(cid, cls) {
    const s = iconSpan(CAT_SVG[cid] || "", "cat-ico" + (cls ? " " + cls : ""));
    s.style.color = "var(--" + cid + ")";
    return s;
  }
  // Darabszámok sora ikonokkal (pl. a ranglistákon): kategóriánként ikon + szám, a végén a hányás.
  function countsLine(get, vomits, cls, cats) {
    const out = el("span", { class: (cls || "p-sub") + " cnts" });
    for (const c of cats || CATS) out.append(el("span", { class: "cnt" }, catIcon(c.id), el("span", { text: String(get(c)) })));
    if (vomits) out.append(el("span", { class: "cnt", text: "🤮 " + vomits }));
    return out;
  }

  /* ---------- keret: alsó sáv és lebegő gombok ---------- */
  const NAV = [
    { tab: "games", text: "Ivós játékok", icon: ICON_DICE },
    { tab: "calendar", text: "Naptár", icon: ICON_CAL },
    { tab: "kocsma", text: "Kocsma", icon: ICON_MUG, center: true },
    { tab: "map", text: "Térkép", icon: ICON_PIN },
    { tab: "profile", text: "Profil", icon: null },
  ];
  function buildChrome() {
    const nav = $("#nav");
    if (nav && !nav.dataset.ready) {
      nav.dataset.ready = "1";
      const inner = el("div", { class: "nav-inner" });
      for (const n of NAV) {
        const ico = n.icon ? iconSpan(n.icon, "nav-ico") : el("span", { class: "nav-ico" }, el("span", { class: "avatar sm nav-avatar", "aria-hidden": "true" }));
        const dot = n.tab === "profile" || n.tab === "kocsma" || n.tab === "calendar" ? el("span", { class: "nav-dot", hidden: true, "aria-hidden": "true" }) : null;
        inner.append(el("button", { type: "button", class: "nav-btn" + (n.center ? " center" : ""), "data-tab": n.tab, onclick: () => setTab(n.tab) },
          ico, el("span", { class: "nav-text", text: n.text }), dot));
      }
      nav.append(inner);
    }
    const fab = $("#fab");
    if (fab && !fab.dataset.ready) { fab.dataset.ready = "1"; fab.addEventListener("click", () => openSheet({ type: "add" })); }
    const gfab = $("#gameFab");
    if (gfab && !gfab.dataset.ready) { gfab.dataset.ready = "1"; gfab.addEventListener("click", () => openSheet({ type: "game", id: null })); }
  }
  function renderChrome() {
    buildChrome();
    const ready = S.phase === "ready";
    const inChat = ready && S.tab === "kocsma" && S.kScreen === "chat" && !!activeK();
    document.body.classList.toggle("has-nav", ready);
    document.body.classList.toggle("has-gamefab", ready && S.tab === "games");
    document.body.classList.toggle("in-chat", inChat);
    if (!inChat) document.body.classList.remove("chat-typing");
    const nav = $("#nav");
    if (nav) {
      nav.hidden = !ready;
      for (const b of nav.querySelectorAll(".nav-btn")) {
        if (b.dataset.tab === S.tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      }
      const av = nav.querySelector(".nav-avatar");
      if (av && S.myId) {
        const bg = colorFor(S.myId);
        av.textContent = monogram(S.username);
        av.style.background = bg;
        av.style.color = inkOn(bg);
      }
      // Jelzőpötty: új barátkérés (Profil), meghívó vagy olvasatlan üzenet (Kocsma).
      const dots = { profile: ready ? S.reqIn.size : 0, kocsma: ready ? pendingInvites().length + unreadCount() : 0,
        calendar: ready && S.tab !== "calendar" ? newPlansCount() : 0 };
      const names = { profile: ["Profil", ", új barátkérés"], kocsma: ["Kocsma", ", újdonság"], calendar: ["Naptár", ", új bejelentett buli"] };
      for (const [tab, n] of Object.entries(dots)) {
        const b = nav.querySelector('.nav-btn[data-tab="' + tab + '"]');
        const d = b && b.querySelector(".nav-dot");
        if (!d) continue;
        d.hidden = !n;
        b.setAttribute("aria-label", names[tab][0] + (n ? names[tab][1] : ""));
      }
    }
    const fab = $("#fab");
    if (fab) fab.hidden = !ready || S.readOnly || inChat;
    const gfab = $("#gameFab");
    if (gfab) gfab.hidden = !(ready && S.tab === "games");
  }
  function setTab(t) {
    if (!TABS.includes(t)) return;
    if (S.tab === t && t === "kocsma") { S.partyOpen = null; S.person = null; S.kUser = null; S.kScreen = null; }
    if (S.tab === t && t === "profile") S.profUser = null;
    S.tab = t;
    S.chartTip = null;
    closeSheet();
    renderAll();
    window.scrollTo(0, 0);
  }


  /* ---------- a telefon „vissza” gombja ----------
     Az app a böngésző előzményeibe (history) teszi a lépéseit: fülváltás, egy lap (pl. a +), egy alképernyő (chat, egy
     buli, egy ember profilja). A telefon vissza gombja (Androidon a háromszög) így az app előző lapjára visz, és csak a
     legelején lép ki az appból. A HIST.stack a mi bejegyzéseink listája: { k: "tab", prev, tab } | { k: "sub", tab } |
     { k: "sheet" }. Minden rajzolás után összevetjük az app állapotával (navSync): ha mélyebbre mentünk, új bejegyzés
     (a koppintással együtt, így a böngésző nem hagyja ki), ha a képernyőn lévő gombbal léptünk vissza, a fölösleges
     bejegyzéseket visszalépéssel töröljük. A vissza gomb (popstate) egyszerre egy lépést von vissza (navUndo). */
  const HIST = { stack: [], tab: null, busy: false, expect: null, resync: false, timer: null, base: 0, scroll: false };
  try { const st = history.state; if (st && typeof st.mnav === "number") HIST.base = st.mnav; } catch (e) {}
  function histDepth(st) { return (st && typeof st.mnav === "number" ? st.mnav : 0) - HIST.base; }
  function sheetDepth(sh) { let n = 0; for (let x = sh; x && n < 20; x = x.back) n++; return n; }
  // A fülön belüli alképernyők száma, a képernyőn lévő Vissza gombok sorrendjében.
  function subDepth() {
    if (S.tab === "kocsma") {
      let n = 0;
      if (S.kScreen === "chat" && activeK()) n++;
      if (S.partyOpen) n += S.person ? 2 : 1;
      else if (S.person && S.party) n++;
      else if (S.kUser) n++;
      return n;
    }
    if (S.tab === "profile") return S.profUser ? 1 : 0;
    return 0;
  }
  function subBack() {
    if (S.tab === "kocsma") {
      if (S.kScreen === "chat" && activeK()) { S.kScreen = null; return; }
      if (S.partyOpen) { if (S.person) S.person = null; else { S.partyOpen = null; S.person = null; } return; }
      if (S.person && S.party) { S.person = null; return; }
      if (S.kUser) S.kUser = null;
    } else if (S.tab === "profile") S.profUser = null;
  }
  function navWant() {
    const want = HIST.stack.slice();
    while (want.length && want[want.length - 1].k === "sheet") want.pop();
    if (S.phase === "ready") {
      const cur = HIST.tab === null ? S.tab : HIST.tab;
      if (S.tab !== cur) want.push({ k: "tab", prev: cur, tab: S.tab });
      else while (want.length && want[want.length - 1].k === "sub" && want[want.length - 1].tab === S.tab) want.pop();
      for (let i = subDepth(); i > 0; i--) want.push({ k: "sub", tab: S.tab });
    } else want.length = 0;
    for (let i = S.sheet ? sheetDepth(S.sheet) : 0; i > 0; i--) want.push({ k: "sheet" });
    return want;
  }
  function navSync() {
    if (HIST.busy) return;
    if (HIST.expect !== null) { HIST.resync = true; return; }
    const want = navWant();
    const st = HIST.stack;
    let p = 0;
    while (p < st.length && p < want.length && st[p].k === want[p].k && st[p].tab === want[p].tab && st[p].prev === want[p].prev) p++;
    const back = st.length - p;
    if (back > 0) {
      // Visszalépünk a közös részig; az új bejegyzéseket a visszalépés után (popstate) tesszük fel.
      HIST.stack = st.slice(0, p);
      HIST.expect = p;
      clearTimeout(HIST.timer);
      HIST.timer = setTimeout(() => { if (HIST.expect !== null) { HIST.expect = null; navSync(); } }, 1200);
      try { history.go(-back); } catch (e) { HIST.expect = null; }
      return;
    }
    // A Chrome kihagyja (és a vissza gombbal átugorja) azokat a bejegyzéseket, amelyeket az oldal felhasználói érintés
    // nélkül tett fel. Ezért amíg a felhasználó egyszer sem koppintott (pl. a meghívó link azonnal nyitott lapjánál),
    // nem teszünk fel bejegyzést; az első koppintásnál az akkori állapot kerül fel.
    if (p < want.length && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    HIST.tab = S.phase === "ready" ? S.tab : null;
    for (const e of want.slice(p)) {
      HIST.stack.push(e);
      try { history.pushState({ mnav: HIST.base + HIST.stack.length }, ""); } catch (err) {}
    }
  }
  function navUndo(e) {
    if (e.k === "sheet") {
      if (S.sheet && S.sheet.back) openSheet(S.sheet.back); else closeSheet();
      return;
    }
    if (S.sheet) closeSheet();
    if (e.k === "sub") { if (e.tab === S.tab) { subBack(); S.chartTip = null; HIST.scroll = true; } return; }
    if (e.k === "tab" && TABS.includes(e.prev)) { S.tab = e.prev; S.chartTip = null; HIST.scroll = true; }
  }
  window.addEventListener("popstate", (ev) => {
    const d = histDepth(ev.state);
    if (HIST.expect !== null) {
      clearTimeout(HIST.timer);
      const mine = d === HIST.expect;
      HIST.expect = null;
      HIST.resync = false;
      if (mine) { if (S.phase === "ready") renderAll(); else navSync(); return; }
    }
    // Az újratöltés előtti, már semmihez sem tartozó bejegyzések: továbblépünk rajtuk (a legelején kilép az appból).
    if (d < 0) { try { history.back(); } catch (e) {} return; }
    if (d > HIST.stack.length) {
      HIST.expect = HIST.stack.length;
      try { history.go(HIST.stack.length - d); } catch (e) { HIST.expect = null; }
      return;
    }
    if (d === HIST.stack.length) return;
    HIST.busy = true;
    HIST.scroll = false;
    try { while (HIST.stack.length > d) navUndo(HIST.stack.pop()); }
    finally { HIST.busy = false; }
    HIST.tab = S.phase === "ready" ? S.tab : null;
    if (S.phase === "ready") renderAll(); else navSync();
    if (HIST.scroll) window.scrollTo(0, 0);
  });

  /* ---------- megjelenítés ---------- */
  function renderAll() {
    syncParty();
    renderChrome();
    renderMain();
    renderSheet();
    navSync();
  }
  function messageView(title, text) {
    return el("section", {}, el("h2", { class: "view-title cond", text: title }), el("p", { text }));
  }
  const STATIC_VIEWS = { auth: () => authView(), pickname: () => pickView(), consent: () => consentView(), banned: () => bannedView() };
  function renderMain() {
    const main = $("#main");
    if (STATIC_VIEWS[S.phase]) {
      if (main.dataset.screen !== S.phase) { main.dataset.screen = S.phase; main.replaceChildren(STATIC_VIEWS[S.phase]()); }
      return;
    }
    if (S.phase === "ready") {
      const screen = "ready:" + S.tab;
      // Az Ivós játékok fülön keresőmező van: azt nem rajzoljuk újra, csak a listát.
      if (S.tab === "games") {
        if (main.dataset.screen !== screen) { main.dataset.screen = screen; main.replaceChildren(gamesView()); }
        updateGames();
        return;
      }
      // A chatben a beviteli mező megmarad, csak az üzenetek frissülnek.
      if (S.tab === "kocsma" && S.kScreen === "chat" && activeK()) {
        const cs = screen + ":chat:" + S.kocsma;
        if (main.dataset.screen !== cs) { main.dataset.screen = cs; main.replaceChildren(chatView()); }
        updateChat();
        return;
      }
      if (S.kScreen === "chat" && !activeK()) S.kScreen = null;
      const y = window.scrollY;
      main.dataset.screen = screen;
      main.replaceChildren(tabView());
      afterRender(main);
      window.scrollTo(0, y);
      return;
    }
    main.dataset.screen = S.phase;
    switch (S.phase) {
      case "boot":
      case "loading":
        main.replaceChildren(el("p", { class: "muted", text: S.migrating ? "Átírom a korábbi bulijaidat az új napi naplóba…" : "Betöltés…" }));
        break;
      case "noconfig":
        main.replaceChildren(messageView("Hiányzik a beállítás", "Másold be a Firebase konzolból kapott firebaseConfig adatokat a config.js fájlba, majd töltsd fel újra."));
        break;
      case "authoff":
        main.replaceChildren(messageView("Kapcsold be a belépést", "A Firebase konzolban: Authentication, Sign-in method. Az Anonymous és az Email/Password is legyen bekapcsolva. Utána frissítsd az oldalt."));
        break;
      case "offline":
        main.replaceChildren(messageView("Nincs internet", "Az induláshoz internet kell. Kapcsold be a netet, és frissítsd az oldalt."));
        break;
      case "bootfail":
        main.replaceChildren(messageView("Nem indult el", "Frissítsd az oldalt. Ha így sem megy, nézd meg a netkapcsolatot."));
        break;
      case "rulesold":
        main.replaceChildren(messageView("Frissíteni kell a szabályokat", RULES_MSG));
        break;
      default:
        main.replaceChildren(S.errorCode === "permission-denied"
          ? messageView("Nincs hozzáférés", RULES_MSG)
          : messageView("Nem sikerült betölteni", "Frissítsd az oldalt. Ha így sem megy, nézd meg a netkapcsolatot."));
    }
  }
  function afterRender(root) {
    for (const sc of root.querySelectorAll(".chart-scroll")) {
      const k = sc.dataset.owner;
      const saved = S.chartScroll[k];
      sc.scrollLeft = saved == null ? sc.scrollWidth : saved;
      sc.addEventListener("scroll", () => {
        const atEnd = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4;
        S.chartScroll[k] = atEnd ? null : sc.scrollLeft;
      }, { passive: true });
    }
  }
  function tabView() {
    if (S.tab === "profile") return profileView();
    if (S.tab === "calendar") return calendarView();
    if (S.tab === "map") return mapView();
    return kocsmaView();
  }
  function banner(text) { return el("p", { class: "banner", text }); }
  function banners() {
    const out = [];
    if (S.readOnly) out.push(banner("A szerver most nem engedi a mentést. Ellenőrizd a Firestore szabályokat."));
    if (S.daysError || S.migrationError === "rules" || S.deriveError) out.push(banner(RULES_MSG));
    else if (S.migrationError && !S.migrationDone) out.push(banner("A korábbi bulijaid átírása a napi naplóba még nem fejeződött be. Amint lesz net, magától folytatom."));
    return out;
  }
  function installBanner() {
    if (!S.installPrompt || isStandalone() || lsGet("strigula-install-hidden")) return null;
    return el("p", { class: "banner row" },
      el("span", { text: "Tedd ki a kezdőképernyőre, és appként indul." }),
      el("button", { type: "button", class: "btn", onclick: promptInstall }, "Telepítés"),
      el("button", { type: "button", class: "del", "aria-label": "Elrejtés",
        onclick: () => { lsSet("strigula-install-hidden", "1"); renderAll(); } }, "×"));
  }
  async function promptInstall() {
    const p = S.installPrompt;
    if (!p) return;
    S.installPrompt = null;
    try { await p.prompt(); } catch (e) {}
    renderAll();
  }
  function backBtn(text, fn) {
    return el("button", { type: "button", class: "back", onclick: fn }, iconSpan(ICON_BACK, "back-ico"), el("span", { text }));
  }
  function openPerson(id) { S.person = id; renderAll(); window.scrollTo(0, 0); }
  function closePerson() { S.person = null; renderAll(); window.scrollTo(0, 0); }

  /* ---------- Kocsma fül ---------- */
  function kocsmaView() {
    const wrap = el("div", { class: "view kocsma" });
    for (const b of banners()) wrap.append(b);
    if (S.partyOpen) {
      if (S.person) wrap.append(backBtn(partyName(S.partyOpen), closePerson), personView(S.person));
      else wrap.append(backBtn("Vissza a mai naphoz", backToToday), partyView(S.partyOpen, false));
      return wrap;
    }
    if (S.person && S.party) {
      wrap.append(backBtn(partyName(S.party), closePerson), personView(S.person));
      return wrap;
    }
    const k = activeK();
    if (S.kUser) {
      wrap.append(backBtn(k ? k.name : "Kocsma", () => { S.kUser = null; renderAll(); window.scrollTo(0, 0); }), userView(S.kUser));
      return wrap;
    }
    const ib = installBanner();
    if (ib) wrap.append(ib);
    const inv = invitesCard();
    if (inv) wrap.append(inv);
    if (k) wrap.append(kocsmaHead(k));
    wrap.append(todayBar());
    const kp = k ? kPartyBanner(k) : null;
    if (kp) wrap.append(kp);
    for (const c of planTodayCards(k, kp ? kPartyToday(k).code : null)) wrap.append(c);
    const pic = pInvitesCard();
    if (pic) wrap.append(pic);
    for (const c of tomorrowCards(k)) wrap.append(c);
    const tp = S.daysLoaded ? todayParty() : null;
    if (!S.daysLoaded) wrap.append(el("p", { class: "muted", text: "Betöltés…" }));
    else if (tp) wrap.append(partyView(tp, true));
    if (k) wrap.append(kPlansSection(k));
    if (k) wrap.append(monthRanking());
    if (S.daysLoaded && !tp) wrap.append(noPartyCard());
    if (!k) wrap.append(kocsmaIntro());
    wrap.append(pastParties());
    const g = groupStats();
    wrap.append(statsSection("Mindenki együtt", g.year, g.total, "Mindenki napi naplójából összeadva, aki valaha használta az appot."));
    return wrap;
  }
  function weekday(key) {
    try { return keyDate(key).toLocaleDateString("hu-HU", { weekday: "long" }); } catch (e) { return ""; }
  }
  function todayBar() {
    const key = todayKey();
    const day = getDay(key) || emptyDay();
    const sec = el("section", { class: "today", "aria-label": "Ma" });
    sec.append(el("div", { class: "today-head" },
      el("h2", { class: "cond", text: "Ma" }),
      el("span", { class: "today-date", text: dayLabel(key) + ", " + weekday(key) }),
      el("button", { type: "button", class: "link-btn today-more", onclick: () => openSheet({ type: "day", day: key }) }, "A mai napom")));
    const grid = el("div", { class: "today-grid" });
    for (const cat of CATS) {
      const n = dayCount(day, cat.id);
      const q = quickOf(cat.id);
      grid.append(el("div", { class: "tile" + (cat.quiet ? " quiet" : ""), style: "--c: var(--" + cat.id + ")" },
        el("button", { type: "button", class: "tile-open", "aria-label": cat.name + ", ma " + n + " darab. Fajta választása",
          onclick: () => openSheet({ type: "daycat", day: key, cid: cat.id }) },
          catIcon(cat.id, "tile-ico"),
          el("span", { class: "tile-num cond" + (S.fresh === key + "|" + cat.id ? " pop" : ""), text: String(n) }),
          el("span", { class: "tile-name", text: cat.short }),
          el("span", { class: "tile-q", text: q === "Egyéb" ? "egyéb" : q })),
        el("button", { type: "button", class: "tile-plus cond", disabled: !canEdit(), "aria-label": "Még egy: " + label(cat.id, q),
          onclick: () => quickAdd(cat.id) }, "+1")));
    }
    sec.append(grid);
    sec.append(el("p", { class: "today-hint", text: "A +1 a kiírt fajtát írja fel. Másik fajtához koppints a kategóriára vagy a jobb alsó + gombra." }));
    return sec;
  }
  function noPartyCard() {
    const sec = el("section", { class: "card noparty" });
    sec.append(el("h3", { class: "feed-title cond", text: "Ma még nem vagy buliban" }),
      el("p", { class: "muted", text: "Az italaid buli nélkül is a napi naplódba kerülnek. Ha bulizol, indíts egy bulit, vagy lépj be a barátaidéba a kódjával: így látjátok egymást, és versenyeztek." }));
    const y = getDay(shiftDay(todayKey(), -1));
    if (y && y.party && canEdit()) {
      sec.append(el("button", { type: "button", class: "btn wide", onclick: () => assignDay(todayKey(), y.party) },
        "Folytatom a tegnapi bulit: " + partyName(y.party)));
    }
    sec.append(el("div", { class: "btn-row" },
      el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: () => openSheet({ type: "join", day: todayKey(), mode: "new" }) }, "Új buli"),
      el("button", { type: "button", class: "btn secondary", disabled: !canEdit(), onclick: () => openSheet({ type: "join", day: todayKey(), mode: "code" }) }, "Belépés kóddal")));
    return sec;
  }
  function daysText(days) {
    if (!days.length) return "";
    if (days.length <= 2) return days.map(dayLabel).join(", ");
    return dayLabel(days[0]) + " – " + dayLabel(days[days.length - 1]) + " (" + days.length + " nap)";
  }
  function partyView(code, isToday) {
    const sec = el("section", { class: "party" });
    const loaded = S.party === code && S.partyLoaded;
    const rows = loaded ? ranking() : [];
    const mine = myPartyDays(code);
    let eyebrow = isToday ? "Mai buli" : "Buli";
    if (!isToday && mine.length) eyebrow += ", " + daysText(mine);
    else if (!isToday && S.party === code && S.partyMeta && S.partyMeta.createdAt) eyebrow += ", indult: " + fmtDate(S.partyMeta.createdAt);
    sec.append(el("div", { class: "party-head" },
      el("p", { class: "eyebrow", text: eyebrow }),
      el("h2", { class: "view-title cond", text: partyName(code) }),
      el("p", { class: "muted" }, (loaded ? rows.length + " fő · " : "") + "A buli kódja: ", el("span", { class: "code", text: code }))));
    sec.append(el("div", { class: "top-actions" },
      el("button", { type: "button", class: "btn secondary", onclick: () => invite(code) }, "Meghívás"),
      el("button", { type: "button", class: "btn secondary", disabled: !loaded || !canEdit(), onclick: () => openSheet({ type: "partyName" }) }, "Átnevezés")));
    if (S.stale) sec.append(banner("Lehet, hogy nem friss: most nem érem el a szervert. Amit felírsz, elmentem, amint visszajön a net."));
    if (!loaded) { sec.append(el("p", { class: "muted", text: "Betöltés…" })); return sec; }

    sec.append(el("h3", { class: "feed-title cond", text: "Verseny" }));
    if (!rows.length) sec.append(el("p", { class: "muted", text: "Még senki sincs ebben a buliban." }));
    const ol = el("ol", { class: "rank-list" });
    for (const r of rows) {
      const me = r.id === S.myId;
      const nm = displayName(r.id, r.doc);
      const counts = countsLine(c => catTotal(r.doc, c), r.vomits);
      ol.append(el("li", {}, el("button", { type: "button", class: "rank-row" + (r.rank === 1 ? " first-place" : ""),
        "aria-label": r.rank + ". hely: " + nm + (me ? " (te)" : "") + ", " + fmtPts(r.pts) + " pont. Részletek",
        onclick: () => openPerson(r.id) },
        el("span", { class: "rank-no cond", "aria-hidden": "true", text: r.rank + "." }),
        avatar(r.id, nm),
        el("span", { class: "p-main", "aria-hidden": "true" },
          el("span", { class: "p-name", text: nm + (me ? " (te)" : "") }),
          counts),
        el("span", { class: "rank-pts", "aria-hidden": "true" },
          el("span", { class: "cond", text: fmtPts(r.pts) }),
          el("span", { class: "rank-unit", text: "pont" })))));
    }
    sec.append(ol);
    sec.append(el("p", { class: "rules-note", text: "Pontozás: rövid +5, bor +3, sör +2, víz vagy üdítő +0,25. Hányás −20, ha a többiek több mint fele megszavazza. Szavazni egy emberre koppintva lehet." }));

    const pc = emptyCounts();
    for (const r of rows) for (const c of CATS) pc[c.id] += catTotal(r.doc, c);
    sec.append(el("section", { class: "stats first" },
      el("h3", { class: "feed-title cond", text: "Ezen a bulin együtt" }),
      el("div", { class: "stat-grid one" }, statCard(partyName(code), pc))));

    const feed = [];
    for (const r of rows) for (const x of r.doc.recent) feed.push({ who: displayName(r.id, r.doc), me: r.id === S.myId, ...x });
    feed.sort((a, b) => b.t - a.t);
    if (feed.length) {
      sec.append(el("h3", { class: "feed-title cond", text: "Legutóbb" }));
      const list = el("ol", { class: "feed drinks-feed" });
      for (const f of feed.slice(0, 12)) {
        list.append(el("li", {},
          el("span", { class: "f-who", text: f.me ? "Te" : f.who }),
          el("span", { class: "f-what" }, catIcon(f.c), " " + label(f.c, f.d)),
          el("span", { class: "f-when", text: ago(f.t) })));
      }
      sec.append(list);
    }
    const actions = el("div", { class: "party-foot" });
    if (!isToday && canEdit() && todayParty() !== code) {
      actions.append(el("button", { type: "button", class: "btn secondary wide", onclick: () => assignDay(todayKey(), code) }, "A mai napom is ehhez a bulihoz tartozik"));
    }
    if (isMember() && canEdit()) {
      actions.append(el("button", { type: "button", class: "link-btn",
        onclick: () => confirmSheet("Kilépsz ebből a buliból: a napjaid kikerülnek belőle, és a buli-összesítésed törlődik. A napi naplód és a statisztikád megmarad.", "Kilépek", () => leaveParty(code)) },
        "Kilépek ebből a buliból"));
    }
    if (actions.childNodes.length) sec.append(actions);
    return sec;
  }
  function pastParties() {
    const tp = todayParty();
    const list = loadParties().filter(p => p.code !== tp);
    const sec = el("section", { class: "past" });
    sec.append(el("h3", { class: "feed-title cond", text: "Korábbi bulijaim" }));
    if (!list.length) { sec.append(el("p", { class: "muted", text: "Még nincs korábbi bulid." })); return sec; }
    const ul = el("ul", { class: "party-list" });
    for (const p of list.slice(0, S.pastShow || 8)) {
      const days = myPartyDays(p.code);
      const when = days.length ? daysText(days) : (p.created ? "Indult: " + fmtDate(p.created) : (p.at ? "Megnyitva: " + fmtDate(p.at) : ""));
      const title = partyName(p.code);
      ul.append(el("li", { class: "party-item" },
        el("button", { type: "button", class: "party-open", onclick: () => openParty(p.code) },
          el("span", { class: "pi-name", text: title }),
          el("span", { class: "pi-sub", text: when })),
        el("button", { type: "button", class: "del", "aria-label": title + " levétele a listáról",
          onclick: () => { forgetParty(p.code); renderAll(); } }, "×")));
    }
    sec.append(ul);
    if (list.length > (S.pastShow || 8)) {
      sec.append(el("button", { type: "button", class: "link-btn", onclick: () => { S.pastShow = (S.pastShow || 8) + 20; renderAll(); } }, "További bulik"));
    }
    sec.append(el("p", { class: "muted small", text: "Az × csak erről a listáról veszi le, ezen a telefonon." }));
    return sec;
  }
  function personView(id) {
    const sec = el("section", { class: "person" });
    if (!S.partyLoaded) { sec.append(el("p", { class: "muted", text: "Betöltés…" })); return sec; }
    const doc = S.docs.get(id);
    if (!doc) { sec.append(el("p", { class: "muted", text: "Ez a résztvevő már nincs ebben a buliban." })); return sec; }
    const mine = id === S.myId;
    const rows = ranking();
    const me = rows.find(r => r.id === id);
    const alc = alcoholTotal(doc);
    const wat = catTotal(doc, CAT_BY_ID.water);
    sec.append(el("div", { class: "p-head" },
      avatar(id, displayName(id, doc), "lg"),
      el("div", { class: "p-head-text" },
        el("h2", { class: "cond", text: displayName(id, doc) }),
        el("p", { text: "Ezen a bulin: " + alc + " alkoholos ital (" + fmtVol(alcoholMl(doc)) + "), " + wat + " víz vagy üdítő ("
          + fmtVol(catMl(doc, CAT_BY_ID.water)) + ")." + (doc.recent[0] ? " Utoljára " + ago(doc.recent[0].t) + "." : "") }),
        me ? el("p", { class: "p-score" },
          el("span", { class: "score-num cond", text: fmtPts(me.pts) }),
          " pont, " + me.rank + ". hely " + rows.length + " főből") : null)));
    for (const cat of CATS) sec.append(catRow(id, doc, cat));
    if (mine) {
      const days = myPartyDays(S.party);
      if (days.length) {
        sec.append(el("button", { type: "button", class: "btn secondary wide", disabled: !canEdit(),
          onclick: () => (days.length === 1 ? openSheet({ type: "day", day: days[0] }) : openSheet({ type: "daysPick", code: S.party })) },
          days.length === 1 ? "A napom szerkesztése (" + dayLabel(days[0]) + ")" : "A napjaim szerkesztése"));
        sec.append(el("p", { class: "help", text: "Itt a bulihoz rendelt napjaid összege látszik. Felírni a Kocsma fül „Ma” sávjával vagy a jobb alsó + gombbal tudsz." }));
      } else {
        sec.append(el("p", { class: "help", text: "Ez egy régi buli: a számlálóid itt még nem egy naphoz tartoznak, ezért nem szerkeszthetők." }));
      }
    }
    sec.append(vomitCard(id, doc, mine));
    const st = statsOf(id);
    sec.append(statsSection(mine ? "Az én statisztikám" : "Statisztikája", st.years[thisYear()] || emptyCounts(), st.total,
      mine ? "Minden napodból összeadva, bulival vagy anélkül." : "Minden napjából összeadva."));
    sec.append(el("section", { class: "stats" },
      el("h3", { class: "feed-title cond", text: "Fogyasztás naponta" }),
      S.statsError && !mine ? banner(RULES_MSG) : chartView(id, mine ? { days: myDayCounts() } : st),
      el("p", { class: "stat-note", text: "Egy oszlop egy nap: hajnali 6-tól másnap hajnali 6-ig. Koppints egy színre a részletekért." })));
    return sec;
  }
  function catRow(pid, doc, cat) {
    const total = catTotal(doc, cat);
    const top = [...doc.cats[cat.id].items].sort((a, b) => b.n - a.n).slice(0, 3);
    const hint = top.map(i => i.name + " " + i.n).join(", ");
    const row = el("div", { class: "cat" + (cat.quiet ? " quiet" : ""), style: "--c: var(--" + cat.id + ")" });
    row.append(el("button", { type: "button", class: "cat-open", "aria-label": cat.name + ": " + total + " darab, " + fmtVol(total * cat.ml) + ". Részletek",
      onclick: () => openSheet({ type: "pcat", pid, cid: cat.id }) },
      el("span", { class: "cat-title" }, catIcon(cat.id, "cat-big"), el("span", { text: cat.name })),
      el("span", { class: "cat-num cond", text: String(total) }),
      tally(total, false),
      hint ? el("span", { class: "cat-hint", text: hint }) : null,
      el("span", { class: "cat-vol", text: fmtVol(total * cat.ml) })));
    return row;
  }
  function vomitCard(id, doc, mine) {
    const v = vomitInfo(id);
    const sec = el("section", { class: "vomit" });
    sec.append(el("h3", { class: "feed-title cond", text: mine ? "Hányás-szavazás rólad" : "Hányt " + displayName(id, doc) + "?" }));
    if (S.votesError) { sec.append(banner(RULES_MSG)); return sec; }
    if (!v.eligible) {
      sec.append(el("p", { class: "vote-tally", text: "Amint mások is belépnek a buliba, ők szavazhatnak." }));
      return sec;
    }
    const canVote = !mine && isMember();
    if (canVote) {
      const my = myVote(id);
      sec.append(el("div", { class: "vote-row", role: "group", "aria-label": "A szavazatod" },
        el("button", { type: "button", class: "vote-btn yes", "aria-pressed": my && my.v === true ? "true" : "false", onclick: () => castVote(id, true) }, "Igen, hányt"),
        el("button", { type: "button", class: "vote-btn no", "aria-pressed": my && my.v === false ? "true" : "false", onclick: () => castVote(id, false) }, "Nem")));
    } else if (!mine) {
      sec.append(el("p", { class: "vote-tally", text: "Szavazni a buli résztvevői tudnak." }));
    }
    sec.append(el("p", { class: "vote-tally", text: v.yes + " igen, " + v.no + " nem. Szavazók: " + v.eligible + ", a büntetéshez legalább " + v.need + " igen kell." }));
    if (v.confirmed) {
      sec.append(el("p", { class: "vote-result bad", text: (mine ? "A többiek szerint hánytál: " : "Megszavazva, hányt: ")
        + v.count + " hányás, " + fmtPts(-VOMIT_PTS * v.count) + " pont." }));
      if (canVote) {
        const my = myVote(id);
        const n = my && my.n ? my.n : 1;
        sec.append(el("div", { class: "stepper-row" },
          el("span", { class: "lbl-inline", text: "Szerinted hányszor?" }),
          el("div", { class: "stepper" },
            el("button", { type: "button", class: "mini", "aria-label": "Eggyel kevesebb", disabled: !!(my && my.n === 1), onclick: () => setVomitCount(id, n - 1) }, "−"),
            el("span", { class: "d-n cond", "aria-live": "polite", text: String(n) }),
            el("button", { type: "button", class: "mini mini-plus", "aria-label": "Eggyel több", onclick: () => setVomitCount(id, n + 1) }, "+"))));
      }
      const s = v.submitted;
      let detail;
      if (!s.length) detail = "Még senki nem adott meg számot, ezért 1 hányás számít.";
      else if (v.agreed) detail = "Beküldött számok: " + s.join(", ") + ". Egyeznek.";
      else detail = "Beküldött számok: " + s.join(", ") + ". Nem egyeznek, ezért 1 hányás számít.";
      sec.append(el("p", { class: "vote-tally", text: detail }));
    } else if (v.yes) {
      sec.append(el("p", { class: "vote-result", text: "Még nincs meg a többség, nincs büntetés." }));
    }
    return sec;
  }
  function statCard(title, counts) {
    return el("div", { class: "stat" },
      el("span", { class: "stat-title", text: title }),
      el("span", { class: "stat-num cond", text: String(alcOf(counts)) }),
      el("span", { class: "stat-sub", text: "alkoholos ital, " + fmtVol(alcMlOf(counts)) }),
      el("span", { class: "stat-cats", "aria-label": CATS.map(c => c.name + " " + Math.max(0, counts[c.id])).join(", ") },
        ...CATS.map(c => el("span", { class: "pc", style: "--c: var(--" + c.id + ")", "aria-hidden": "true" },
          catIcon(c.id, "e"),
          el("span", { class: "n cond", text: String(Math.max(0, counts[c.id])) })))));
  }
  function statsSection(heading, yearCounts, totalCounts, note) {
    const sec = el("section", { class: "stats" }, el("h3", { class: "feed-title cond", text: heading }));
    if (S.statsError) { sec.append(banner(RULES_MSG)); return sec; }
    sec.append(el("div", { class: "stat-grid" }, statCard("Idén (" + thisYear() + ")", yearCounts), statCard("Összesen", totalCounts)));
    if (note) sec.append(el("p", { class: "stat-note", text: note }));
    return sec;
  }
  function myDayCounts() { const o = {}; for (const [k, d] of S.days) o[k] = dayCounts(d); return o; }

  /* ---------- Kocsma fül: a kocsma ---------- */
  function kocsmaHead(k) {
    const n = S.kMembersLoaded ? S.kMembers.size : null;
    const unread = unreadCount();
    const multi = S.kocsmak.size > 1;
    const sec = el("section", { class: "khead" });
    sec.append(el("button", { type: "button", class: "khead-main", "aria-label": "Kocsma: " + k.name + (n == null ? "" : ", " + n + " tag") + ". Kocsmák váltása, új kocsma",
      onclick: () => openSheet({ type: "kList" }) },
      kIcon(k.icon, "lg"),
      el("span", { class: "kh-text", "aria-hidden": "true" },
        el("span", { class: "eyebrow", text: "Kocsma" }),
        el("span", { class: "kh-name cond", text: k.name }),
        el("span", { class: "kh-sub", text: (n == null ? "Betöltés…" : n + " tag") + (multi ? " · " + S.kocsmak.size + " kocsmád van" : "") })),
      iconSpan(ICON_SWAP, "kh-chev")));
    const btn = (text, ico, fn, aria, badge) => el("button", { type: "button", class: "kbtn", "aria-label": aria || text, onclick: fn },
      iconSpan(ico, "kb-ico"), el("span", { class: "kb-text", text }),
      badge ? el("span", { class: "kb-badge", "aria-hidden": "true", text: badge > 9 ? "9+" : String(badge) }) : null);
    sec.append(el("div", { class: "kbtns" },
      btn("Chat", ICON_CHAT, openChat, unread ? "Chat, " + unread + " új üzenet" : "Chat", unread),
      btn("Buli", ICON_PARTY, kPartyAction, "Kocsmás buli"),
      btn("Meghívás", ICON_INVITE, () => openSheet({ type: "kInvite" })),
      btn("Kezelés", ICON_GEAR, () => openSheet({ type: "kSet" }), "A kocsma kezelése és a tagok")));
    return sec;
  }
  function kPartyBanner(k) {
    const p = kPartyToday(k);
    if (!p || todayParty() === p.code) return null;
    fetchPartyNames([p.code]);
    return el("section", { class: "card kparty" },
      el("p", { class: "eyebrow", text: "Ma kocsmás buli van" }),
      el("h3", { class: "feed-title cond", text: partyName(p.code) }),
      el("p", { class: "muted", text: (p.by ? "Indította: " + userName(p.by) + ". " : "") + "Ha csatlakozol, a mai napod ehhez a bulihoz kerül." }),
      el("button", { type: "button", class: "btn wide", disabled: !canEdit(), onclick: () => joinKParty(k) }, "Csatlakozom"));
  }
  // Ma van egy bejelentett buli, amire jövök (vagy ami a kocsmámban van), de a mai napom nem abban van: felajánljuk.
  function planTodayCards(k, skip) {
    const out = [];
    if (!S.daysLoaded || !S.eventsLoaded) return out;
    const t = todayKey();
    const tp = todayParty();
    const seen = new Set(skip ? [skip] : []);
    const card = (code, name, eyebrow, text) => {
      seen.add(code);
      return el("section", { class: "card kparty" },
        el("p", { class: "eyebrow", text: eyebrow }),
        el("h3", { class: "feed-title cond", text: name }),
        el("p", { class: "muted", text: text + (tp ? " A mai napod most a(z) „" + partyName(tp) + "” bulihoz tartozik." : "") }),
        el("div", { class: "btn-row" },
          el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: async () => joinPlanToday(await planInfoData(code)) }, "Csatlakozom"),
          el("button", { type: "button", class: "btn secondary", onclick: () => openSheet({ type: "planInfo", code }) }, "Részletek")));
    };
    for (const e of rsvpsOn(t)) {
      if (seen.has(e.party) || tp === e.party) continue;
      out.push(card(e.party, e.title, "Ma van a buli, amire jössz", e.from === t ? "Bejelentett buli, kezdés: " + tLabel(e.time) + "." : "Bejelentett buli."));
    }
    const kp = k && S.kPlans.get(S.kocsma);
    if (kp) {
      for (const p of kp.map.values()) {
        if (p.from > t || p.to < t || seen.has(p.code) || tp === p.code) continue;
        out.push(card(p.code, p.name, "Ma bejelentett buli van a kocsmában", (p.from === t ? "Kezdés: " + tLabel(p.time) + ". " : "") + goingList(S.kocsma, p).length + " fő jelezte, hogy jön."));
      }
    }
    return out;
  }
  // Bulimeghívók a barátaimtól (a Kocsma fülön, mint a kocsma-meghívók).
  function pInvitesCard() {
    if (!S.pinvLoaded || !S.eventsLoaded) return null;
    const list = openPInvites();
    if (!list.length) return null;
    const sec = el("section", { class: "card invites pinvites" }, el("h3", { class: "feed-title cond", text: list.length > 1 ? "Bulimeghívók" : "Bulimeghívó" }));
    for (const [code, v] of list.slice(0, 5)) {
      sec.append(el("div", { class: "invite-row" },
        el("span", { class: "ir-text" },
          el("span", { class: "ir-name", text: v.name }),
          el("span", { class: "ir-sub", text: userName(v.by) + " meghívott · " + whenPlan(v.from, v.to, v.time) + (v.place ? " · " + v.place : "") })),
        el("button", { type: "button", class: "btn small", onclick: () => openSheet({ type: "planInfo", code }) }, "Megnézem"),
        el("button", { type: "button", class: "del", "aria-label": v.name + ": meghívó elutasítása", onclick: () => declinePInvite(code) }, "×")));
    }
    if (list.length > 5) sec.append(el("p", { class: "muted small", text: "És még " + (list.length - 5) + " a Naptárban." }));
    return sec;
  }
  // Holnap kezdődő buli: amire jövök, vagy ami a kocsmámban be van jelentve (a meghívók a fenti kártyán vannak).
  function tomorrowCards(k) {
    const out = [];
    if (!S.eventsLoaded) return out;
    const t1 = shiftDay(todayKey(), 1);
    const seen = new Set();
    const card = (code, name, place, text, btn) => {
      seen.add(code);
      return el("section", { class: "card kparty tomorrow" },
        el("p", { class: "eyebrow", text: "Holnap" }),
        el("h3", { class: "feed-title cond", text: name }),
        el("p", { class: "muted", text: (place ? place + " · " : "") + text }),
        el("div", { class: "btn-row" }, btn,
          el("button", { type: "button", class: "btn secondary", onclick: () => openSheet({ type: "planInfo", code }) }, "Részletek")));
    };
    for (const e of S.events.values()) {
      if (e.src !== "plan" || !e.party || e.from !== t1 || seen.has(e.party)) continue;
      const kp = e.kid ? planFor(e.party) : null;
      out.push(card(e.party, e.title, e.place, "Ott leszel." + (kp ? " " + goingList(kp.kid, kp.p).length + " fő jön." : "") + " Kezdés: " + tLabel(e.time) + ", ekkor a napod magától ide kerül.",
        el("a", { class: "btn gcal-link", href: gcalLink({ code: e.party, name: e.title, from: e.from, to: e.to, time: e.time, place: e.place }), target: "_blank", rel: "noopener" }, "Google Naptárba")));
    }
    const kp = k && S.kPlans.get(S.kocsma);
    if (kp) {
      for (const p of kp.map.values()) {
        if (p.from !== t1 || seen.has(p.code) || S.events.has("p_" + p.code)) continue;
        out.push(card(p.code, p.name, p.place, "Bejelentett buli a kocsmában, kezdés: " + tLabel(p.time) + ". " + goingList(S.kocsma, p).length + " fő jön.",
          el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: async () => setGoing(await planInfoData(p.code), true, null) }, "Jövök")));
      }
    }
    return out;
  }
  // A kocsma bejelentett bulijai (a mai és a későbbiek).
  function kPlansSection(k) {
    const sec = el("section", { class: "kplans" });
    sec.append(el("div", { class: "sec-head" },
      el("h3", { class: "feed-title cond", text: "Bejelentett bulik" }),
      el("button", { type: "button", class: "btn secondary small", disabled: !canEdit(), onclick: () => openSheet({ type: "plan", kid: S.kocsma, day: todayKey() }) }, "Bejelentés")));
    const kp = S.kPlans.get(S.kocsma);
    if (!kp) { sec.append(el("p", { class: "muted", text: S.plansError ? RULES_MSG : "Betöltés…" })); return sec; }
    const t = todayKey();
    const list = [...kp.map.values()].filter(p => p.to >= t).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.at - b.at));
    if (!list.length) {
      sec.append(el("p", { class: "muted", text: "Nincs bejelentett buli. Jelents be egyet előre: a tagok egy koppintással jelezhetik, hogy jönnek, és aki jön, annak a napja a kezdéskor magától a buliba kerül." }));
      return sec;
    }
    const ul = el("ul", { class: "party-list" });
    for (const p of list.slice(0, 8)) {
      const me = p.going.has(S.myId) || !!rsvpEvent(p.code);
      const n = goingList(S.kocsma, p).length;
      ul.append(el("li", { class: "party-item" },
        el("button", { type: "button", class: "party-open", onclick: () => openSheet({ type: "planInfo", code: p.code }) },
          el("span", { class: "pi-name", text: p.name }),
          el("span", { class: "pi-sub", text: whenPlan(p.from, p.to, p.time) + (p.place ? " · " + p.place : "") + " · " + n + " jön" })),
        me ? el("span", { class: "gc-tag on", text: "Jössz" })
          : el("button", { type: "button", class: "btn small", disabled: !canEdit(),
            onclick: async () => setGoing(await planInfoData(p.code), true, null) }, "Jövök")));
    }
    sec.append(ul);
    if (list.length > 8) sec.append(el("p", { class: "muted small", text: "És még " + (list.length - 8) + " későbbi a Naptárban." }));
    return sec;
  }
  function monthRanking() {
    const ym = S.kMonth || curMonth();
    const cur = curMonth();
    const sec = el("section", { class: "kmonth" });
    sec.append(el("h3", { class: "feed-title cond", text: "Havi ranglista" }),
      el("div", { class: "month-nav" },
        el("button", { type: "button", class: "icon-btn sm", "aria-label": "Előző hónap", onclick: () => { S.kMonth = shiftMonth(ym, -1); renderAll(); } }, iconSpan(ICON_BACK)),
        el("span", { class: "month-lbl", "aria-live": "polite", text: monthLabel(ym) }),
        el("button", { type: "button", class: "icon-btn sm", "aria-label": "Következő hónap", disabled: ym >= cur,
          onclick: () => { const n = shiftMonth(ym, 1); S.kMonth = n >= cur ? null : n; renderAll(); } }, iconSpan(ICON_NEXT))));
    if (S.statsError) { sec.append(banner(RULES_MSG)); return sec; }
    if (!S.kMembersLoaded) { sec.append(el("p", { class: "muted", text: "Betöltés…" })); return sec; }
    const rows = monthRows(ym);
    const ol = el("ol", { class: "rank-list" });
    for (const r of rows) {
      const me = r.uid === S.myId;
      const nm = userName(r.uid);
      const counts = countsLine(c => r.c[c.id], r.vomits);
      ol.append(el("li", {}, el("button", { type: "button", class: "rank-row" + (r.rank === 1 && r.pts > 0 ? " first-place" : ""),
        "aria-label": r.rank + ". hely: " + nm + (me ? " (te)" : "") + ", " + fmtPts(r.pts) + " pont. Profil",
        onclick: () => { S.kUser = r.uid; renderAll(); window.scrollTo(0, 0); } },
        el("span", { class: "rank-no cond", "aria-hidden": "true", text: r.rank + "." }),
        avatar(r.uid, nm),
        el("span", { class: "p-main", "aria-hidden": "true" },
          el("span", { class: "p-name", text: nm + (me ? " (te)" : "") }),
          counts),
        el("span", { class: "rank-pts", "aria-hidden": "true" },
          el("span", { class: "cond", text: fmtPts(r.pts) }),
          el("span", { class: "rank-unit", text: "pont" })))));
    }
    sec.append(ol);
    sec.append(el("p", { class: "rules-note", text: "Pontozás: rövid +5, bor +3, sör +2, víz vagy üdítő +0,25 a hónap minden napjából (bulival vagy anélkül), és −20 minden hányásért, amit egy buliban a többiek megszavaztak (a buli első napjának hónapjában)." }));
    return sec;
  }
  function kocsmaIntro() {
    if (kLoading()) return el("p", { class: "muted kintro-wait", text: "A kocsmáid betöltése…" });
    return el("section", { class: "card kintro" },
      el("h3", { class: "feed-title cond", text: "Kocsma" }),
      el("p", { class: "muted", text: "Állandó baráti társaság: közös chat, havi ranglista, és egy gombbal indítható kocsmás buli. Egyszerre több kocsmának is tagja lehetsz." }),
      el("div", { class: "btn-row" },
        el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: () => openSheet({ type: "kNew" }) }, "Kocsma alapítása"),
        el("button", { type: "button", class: "btn secondary", disabled: !canEdit(), onclick: () => openSheet({ type: "kJoin" }) }, "Belépés kocsmába")));
  }
  function invitesCard() {
    // Ha már tagja vagyok, a meghívó magától eltűnik.
    for (const [fid, f] of S.friends) if (f.invite && S.kocsmak.has(f.invite.kid)) dismissInvite(fid, true);
    const list = pendingInvites();
    if (!list.length) return null;
    const sec = el("section", { class: "card invites" }, el("h3", { class: "feed-title cond", text: list.length > 1 ? "Meghívók" : "Meghívó" }));
    for (const [fid, f] of list) {
      const inv = f.invite;
      sec.append(el("div", { class: "invite-row" },
        kIcon(inv.icon, "md"),
        el("span", { class: "ir-text" },
          el("span", { class: "ir-name", text: inv.name }),
          el("span", { class: "ir-sub", text: userName(fid) + " meghívott a kocsmájába." })),
        el("button", { type: "button", class: "btn small", onclick: () => openSheet({ type: "kJoin", code: inv.code, from: fid }) }, "Megnézem"),
        el("button", { type: "button", class: "del", "aria-label": inv.name + ": meghívó elutasítása", onclick: () => dismissInvite(fid) }, "×")));
    }
    return sec;
  }

  /* ---------- egy felhasználó profilja (barátok, kocsma) ---------- */
  function relationText(uid) {
    const parts = [];
    if (S.friends.has(uid)) parts.push("A barátod.");
    else if (S.reqIn.has(uid)) parts.push("Barátnak jelölt téged.");
    else if (S.reqOut.has(uid)) parts.push("Barátnak jelölted, válaszra vár.");
    const k = activeK();
    if (k && S.kMembers.has(uid)) parts.push("A(z) „" + k.name + "” kocsma " + (k.owner === uid ? "alapítója." : "tagja."));
    return parts.join(" ");
  }
  function friendBox(uid) {
    const box = el("div", { class: "friend-box" });
    const nm = userName(uid);
    if (S.socialError) { box.append(banner(RULES_MSG)); return box; }
    if (S.friends.has(uid)) {
      const list = kocsmaList().filter(([kid]) => !(kid === S.kocsma && S.kMembers.has(uid)));
      if (list.length) {
        box.append(el("button", { type: "button", class: "btn wide", disabled: !canEdit(), onclick: () => inviteFriend(uid) },
          list.length === 1 ? "Meghívás ide: " + list[0][1].name : "Meghívás a kocsmámba"));
      }
      box.append(el("button", { type: "button", class: "link-btn",
        onclick: () => confirmSheet(nm + " kikerül a barátaid közül, és te is az övéi közül.", "Törlöm", () => removeFriend(uid)) }, "Barát törlése"));
    } else if (S.reqIn.has(uid)) {
      box.append(el("div", { class: "btn-row" },
        el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: () => acceptFriend(uid) }, "Elfogadom"),
        el("button", { type: "button", class: "btn secondary", onclick: () => declineFriend(uid) }, "Elutasítom")));
    } else if (S.reqOut.has(uid)) {
      box.append(el("button", { type: "button", class: "btn secondary wide", onclick: () => cancelFriendRequest(uid) }, "Barátkérés visszavonása"));
    } else {
      box.append(el("button", { type: "button", class: "btn wide", disabled: !canEdit(), onclick: () => sendFriendRequest(uid) }, "Barátnak jelölöm"));
    }
    return box;
  }
  function userView(uid) {
    const sec = el("section", { class: "person user" });
    const mine = uid === S.myId;
    const name = userName(uid);
    const st = statsOf(uid);
    const rel = mine ? "" : relationText(uid);
    sec.append(el("div", { class: "p-head" },
      avatar(uid, name, "lg"),
      el("div", { class: "p-head-text" },
        el("h2", { class: "cond", text: name + (mine ? " (te)" : "") }),
        rel ? el("p", { text: rel }) : null)));
    if (!mine) sec.append(friendBox(uid));
    const k = activeK();
    if (k && S.kMembers.has(uid)) {
      const vm = monthVomits(uid, curMonth());
      sec.append(el("p", { class: "user-month" }, el("span", { class: "score-num cond", text: fmtPts(monthPts(uid, curMonth())) }),
        " pont ebben a hónapban (" + monthLabel(curMonth()) + ")" + (vm ? ", benne " + vm + " hányás" : "")));
    }
    sec.append(statsSection(mine ? "Az én statisztikám" : "Statisztikája", st.years[thisYear()] || emptyCounts(), st.total,
      mine ? "Minden napodból összeadva, bulival vagy anélkül." : "Minden napjából összeadva, bulival vagy anélkül."));
    sec.append(el("section", { class: "stats" },
      el("h3", { class: "feed-title cond", text: "Fogyasztás naponta" }),
      S.statsError && !mine ? banner(RULES_MSG) : chartView("u:" + uid, mine ? { days: myDayCounts() } : st),
      el("p", { class: "stat-note", text: "Egy oszlop egy nap: hajnali 6-tól másnap hajnali 6-ig. Koppints egy színre a részletekért." })));
    return sec;
  }

  /* ---------- Profil fül: barátok ---------- */
  function personRow(uid, sub, onOpen, ...actions) {
    const nm = userName(uid);
    return el("li", { class: "f-item" },
      el("button", { type: "button", class: "f-open", onclick: onOpen, "aria-label": nm + (sub ? ", " + sub : "") + ". Profil" },
        avatar(uid, nm),
        el("span", { class: "p-main", "aria-hidden": "true" },
          el("span", { class: "p-name", text: nm }),
          sub ? el("span", { class: "p-sub", text: sub }) : null)),
      ...actions);
  }
  function openProfUser(uid) { S.profUser = uid; renderAll(); window.scrollTo(0, 0); }
  function friendsSection() {
    const sec = el("section", { class: "friends" });
    sec.append(el("div", { class: "sec-head" },
      el("h3", { class: "feed-title cond", text: "Barátaim" }),
      el("button", { type: "button", class: "btn secondary small", disabled: !canEdit() || S.socialError, onclick: () => openSheet({ type: "fAdd" }) }, "Barát hozzáadása")));
    if (S.socialError) { sec.append(banner(RULES_MSG)); return sec; }
    const incoming = [...S.reqIn.keys()].sort((a, b) => S.reqIn.get(b).at - S.reqIn.get(a).at);
    if (incoming.length) {
      sec.append(el("h4", { class: "f-sub", text: "Barátkérések" }));
      sec.append(el("ul", { class: "f-list" }, ...incoming.map(uid => personRow(uid, "barátnak jelölt", () => openProfUser(uid),
        el("button", { type: "button", class: "btn small", disabled: !canEdit(), onclick: () => acceptFriend(uid) }, "Elfogadom"),
        el("button", { type: "button", class: "del", "aria-label": userName(uid) + ": barátkérés elutasítása", onclick: () => declineFriend(uid) }, "×")))));
    }
    const fr = [...S.friends.keys()].sort(byName);
    if (!S.friendsLoaded) sec.append(el("p", { class: "muted", text: "Betöltés…" }));
    else if (!fr.length) sec.append(el("p", { class: "muted", text: "Még nincs barátod. A „Barát hozzáadása” gombbal jelölhetsz valakit a felhasználóneve alapján; ha elfogadja, meghívhatod a kocsmádba." }));
    else sec.append(el("ul", { class: "f-list" }, ...fr.map(uid => personRow(uid, "", () => openProfUser(uid), iconSpan(ICON_NEXT, "dr-chev")))));
    const outgoing = [...S.reqOut.keys()].sort(byName);
    if (outgoing.length) {
      sec.append(el("h4", { class: "f-sub", text: "Elküldött jelölések" }));
      sec.append(el("ul", { class: "f-list" }, ...outgoing.map(uid => personRow(uid, "válaszra vár", () => openProfUser(uid),
        el("button", { type: "button", class: "btn secondary small", onclick: () => cancelFriendRequest(uid) }, "Visszavonás")))));
    }
    return sec;
  }

  /* ---------- kocsma chat ---------- */
  function openChat() {
    if (!S.kocsma) return;
    S.kScreen = "chat";
    S.kUser = null;
    S.chatScrollDown = true;
    markRead();
    renderAll();
  }
  function closeChat() { S.kScreen = null; renderAll(); window.scrollTo(0, 0); }
  function autoGrow(t) { t.style.height = "auto"; t.style.height = Math.min(140, t.scrollHeight + 2) + "px"; }
  function chatView() {
    const k = activeK();
    const sec = el("section", { class: "view chat" });
    sec.append(el("div", { class: "chat-top" },
      backBtn(k ? k.name : "Kocsma", closeChat),
      el("p", { class: "muted small chat-note", text: "Csak a kocsma tagjai látják. A saját üzenetedet rákoppintva törölheted." })));
    sec.append(el("div", { id: "chatList", class: "chat-list" }));
    const input = el("textarea", { id: "chatInput", class: "field chat-input", rows: 1, maxlength: MSG_MAX, placeholder: "Üzenet a kocsmának…",
      "aria-label": "Üzenet a kocsmának", enterkeyhint: "send", autocomplete: "off" });
    const send = el("button", { type: "button", class: "btn chat-send" }, "Küldés");
    const go = () => sendMsg(input);
    send.addEventListener("click", go);
    // A Küldés gomb ne vegye el a fókuszt (különben a billentyűzet bezárul, és a gomb elmozdulna a koppintás alatt).
    send.addEventListener("pointerdown", (e) => { if (document.activeElement === input) e.preventDefault(); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); go(); } });
    input.addEventListener("input", () => autoGrow(input));
    // Gépelés közben az alsó sáv eltűnik, és a mező a billentyűzet fölé kerül.
    input.addEventListener("focus", () => { document.body.classList.add("chat-typing"); updateKb(); });
    input.addEventListener("blur", () => { document.body.classList.remove("chat-typing"); updateKb(); });
    sec.append(el("div", { class: "composer" }, input, send));
    return sec;
  }
  // A képernyő-billentyűzet magassága (iOS: a látható terület kisebb, mint az ablak); a beviteli sáv ennyivel feljebb kerül.
  function updateKb() {
    const vv = window.visualViewport;
    const kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    document.body.style.setProperty("--kb", kb + "px");
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateKb);
    window.visualViewport.addEventListener("scroll", updateKb);
  }
  function chatDayLabel(t) {
    const d = new Date(t);
    const now = new Date();
    const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (same(d, now)) return "Ma";
    if (same(d, y)) return "Tegnap";
    try { return d.toLocaleDateString("hu-HU", { month: "long", day: "numeric", weekday: "long" }); } catch (e) { return ""; }
  }
  function msgRow(m, grouped) {
    const mine = m.uid === S.myId;
    const name = userName(m.uid);
    const canDel = canEdit() && (mine || isKFounder() || ownerUnlocked());
    let time = "";
    try { time = new Date(m.at).toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" }); } catch (e) {}
    const parts = [
      !mine && !grouped ? el("span", { class: "b-name", text: name }) : null,
      el("span", { class: "b-text", text: m.text }),
      el("span", { class: "b-time", text: time }),
    ];
    const bubble = canDel
      ? el("button", { type: "button", class: "bubble", "aria-label": (mine ? "Te" : name) + ", " + time + ": " + m.text + ". Törlés", onclick: () => askDeleteMsg(m) }, ...parts)
      : el("div", { class: "bubble" }, ...parts);
    return el("div", { class: "msg" + (mine ? " mine" : "") + (grouped ? " grouped" : "") },
      mine ? null : (grouped ? el("span", { class: "msg-gap", "aria-hidden": "true" }) : avatar(m.uid, name, "sm")),
      bubble);
  }
  function updateChat() {
    const list = document.getElementById("chatList");
    if (!list) return;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
    const out = [];
    if (S.kMsgsError) out.push(banner(RULES_MSG));
    if (!S.kMsgsLoaded) out.push(el("p", { class: "muted", text: "Betöltés…" }));
    else {
      if (!S.kMsgsFull) out.push(el("button", { type: "button", class: "link-btn chat-more", onclick: moreMsgs }, "Korábbi üzenetek"));
      if (!S.kMsgs.length) out.push(el("p", { class: "muted chat-empty", text: "Még nincs üzenet. Írj elsőként!" }));
      let lastDay = "", lastUid = "", lastAt = 0;
      for (const m of S.kMsgs) {
        const dk = keyOf(new Date(m.at));
        if (dk !== lastDay) { out.push(el("p", { class: "chat-day", text: chatDayLabel(m.at) })); lastDay = dk; lastUid = ""; }
        const grouped = m.uid === lastUid && m.at - lastAt < 5 * 60 * 1000;
        out.push(msgRow(m, grouped));
        lastUid = m.uid;
        lastAt = m.at;
      }
    }
    const first = !list.dataset.filled && S.kMsgsLoaded;
    list.replaceChildren(...out);
    if (S.kMsgsLoaded) list.dataset.filled = "1";
    if (first || atBottom || S.chatScrollDown) {
      if (S.kMsgsLoaded) S.chatScrollDown = false;
      window.scrollTo(0, document.documentElement.scrollHeight);
    }
  }
  function sendMsg(input) {
    // Karakterenként (nem UTF-16 egységenként) vágunk, hogy egy emoji se törjön ketté.
    const text = Array.from(cleanText(input.value, MSG_MAX * 2)).slice(0, MSG_MAX).join("").trim();
    const kid = S.kocsma;
    if (!text || !kid || !canEdit() || typeof S.backend.sendKMessage !== "function") return;
    input.value = "";
    autoGrow(input);
    S.chatScrollDown = true;
    try {
      const r = S.backend.sendKMessage(kid, text);
      Promise.resolve(r.done).catch((e) => {
        console.error(e);
        if (!input.value) input.value = text;
        toast(errCode(e) === "permission-denied" ? "Az üzenetet a szerver nem engedte (lehet, hogy már nem vagy tagja)." : "Az üzenetet nem sikerült elküldeni. Nézd meg a netet.");
      });
    } catch (e) { input.value = text; toast("Az üzenetet nem sikerült elküldeni."); }
    try { input.focus({ preventScroll: true }); } catch (e) {}
  }
  function askDeleteMsg(m) {
    const kid = S.kocsma;
    const mine = m.uid === S.myId;
    const short = m.text.length > 80 ? m.text.slice(0, 80) + "…" : m.text;
    confirmSheet((mine ? "Törlöd ezt az üzenetedet? " : "Törlöd " + userName(m.uid) + " üzenetét? ") + "„" + short + "”", "Törlöm", () => {
      if (!mine && !isKFounder() && ownerUnlocked()) {
        ownerAction(() => S.backend.adminDeleteKMessage(kid, m.id, (activeK() ? activeK().name + ": " : "") + userName(m.uid) + ": " + short), "Üzenet törölve.");
        return;
      }
      Promise.resolve().then(() => S.backend.deleteKMessage(kid, m.id)).then(() => toast("Üzenet törölve."))
        .catch((e) => { console.error(e); toast(kErrorText(e)); });
    });
  }

  /* ---------- kocsma lapok ---------- */
  function iconPicker(current, onPick) {
    const grid = el("div", { class: "icon-grid", role: "radiogroup", "aria-label": "Profilkép" });
    for (const ic of KICONS) {
      const b = el("button", { type: "button", class: "icon-pick", role: "radio", "aria-checked": ic.id === current ? "true" : "false", "aria-label": ic.name, "data-icon": ic.id,
        onclick: () => {
          for (const x of grid.children) x.setAttribute("aria-checked", x === b ? "true" : "false");
          onPick(ic.id);
        } }, kIcon(ic.id, "md"));
      grid.append(b);
    }
    return grid;
  }
  function kListBody() {
    const wrap = el("div", { class: "settings" });
    const list = kocsmaList();
    if (list.length) {
      const ul = el("ul", { class: "k-list" });
      for (const [kid, k] of list) {
        const on = kid === S.kocsma;
        ul.append(el("li", {}, el("button", { type: "button", class: "k-row" + (on ? " on" : ""), "aria-current": on ? "true" : null,
          onclick: () => openKocsmaTab(kid) },
          kIcon(k.icon, "md"),
          el("span", { class: "k-name", text: k.name }),
          on ? el("span", { class: "k-on", text: "most ez" }) : iconSpan(ICON_NEXT, "dr-chev"))));
      }
      wrap.append(ul);
    } else {
      wrap.append(el("p", { class: "muted", text: "Még nem vagy egy kocsmának sem a tagja." }));
    }
    wrap.append(el("div", { class: "btn-row" },
      el("button", { type: "button", class: "btn", disabled: !canEdit(), onclick: () => openSheet({ type: "kNew", back: { type: "kList" } }) }, "Új kocsma"),
      el("button", { type: "button", class: "btn secondary", disabled: !canEdit(), onclick: () => openSheet({ type: "kJoin", back: { type: "kList" } }) }, "Belépés kocsmába")));
    return wrap;
  }
  function kNewBody() {
    const wrap = el("div", { class: "stack" });
    const name = el("input", { id: "kName", class: "field", type: "text", maxlength: KNAME_MAX, autocomplete: "off", enterkeyhint: "done", placeholder: "pl. Sárga Rózsa" });
    let icon = KICONS[Math.floor(Math.random() * KICONS.length)].id;
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const btn = el("button", { type: "button", class: "btn wide" }, "Kocsma alapítása");
    btn.addEventListener("click", () => createKocsma(name.value, icon, say, btn));
    name.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); name.blur(); } });
    wrap.append(el("label", { class: "lbl", for: "kName", text: "A kocsma neve" }), name,
      el("span", { class: "lbl", text: "Profilkép" }), iconPicker(icon, (id) => { icon = id; }),
      el("p", { class: "hint", text: "Te leszel az alapító: átnevezheted, tagot eltávolíthatsz, új meghívókódot kérhetsz, és törölheted. Később bármikor módosíthatod a nevét és a képét." }),
      btn, msg);
    return wrap;
  }
  function kJoinBody(s) {
    const wrap = el("div", { class: "stack" });
    const input = el("input", { id: "kCode", class: "field big", type: "text", maxlength: 120, autocomplete: "off", autocapitalize: "none",
      spellcheck: "false", enterkeyhint: "go", placeholder: "pl. k7m2p9qa" });
    if (s.code) input.value = s.code;
    const prev = el("div", { class: "k-preview", "aria-live": "polite" });
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const lookBtn = el("button", { type: "button", class: "btn secondary wide" }, "Megnézem");
    let asked = "";
    const look = async () => {
      const code = cleanKCode(input.value);
      if (!code) { asked = ""; prev.replaceChildren(); say(input.value.trim() ? "A meghívókód 8 betűből és számból áll." : "", !!input.value.trim()); return; }
      if (code === asked) return;
      asked = code;
      say("");
      prev.replaceChildren(el("p", { class: "muted", text: "Keresés…" }));
      let d = null;
      try { d = await S.backend.getKCode(code); }
      catch (e) { asked = ""; prev.replaceChildren(); say(errCode(e) === "permission-denied" ? RULES_MSG : "Nem érem el a szervert. Nézd meg a netet.", true); return; }
      if (cleanKCode(input.value) !== code) return;
      if (!d || typeof d.kid !== "string") {
        prev.replaceChildren();
        say("Nincs ilyen meghívókód. Lehet, hogy elírtad, vagy az alapító közben újat kért.", true);
        return;
      }
      const pv = { name: cleanKName(d.name) || "Kocsma", icon: KICON_BY_ID[d.icon] ? d.icon : "01" };
      const uids = Object.keys(d.m && typeof d.m === "object" ? d.m : {}).filter(u => S.stats.has(u) || u === S.myId).sort(byName);
      const member = S.kocsmak.has(d.kid);
      const join = el("button", { type: "button", class: "btn wide" }, member ? "Megnyitom" : "Belépek");
      join.addEventListener("click", () => joinKocsma(d.kid, code, pv, s.from || null, say, join));
      prev.replaceChildren(el("div", { class: "card k-prev" },
        el("div", { class: "kp-head" }, kIcon(pv.icon, "lg"),
          el("span", { class: "kp-text" }, el("span", { class: "kh-name cond", text: pv.name }), el("span", { class: "kh-sub", text: uids.length + " tag" }))),
        uids.length ? el("ul", { class: "kp-members" }, ...uids.map(u => el("li", {}, avatar(u, userName(u), "sm"), el("span", { text: userName(u) })))) : null,
        member ? el("p", { class: "note small", text: "Már tagja vagy ennek a kocsmának." }) : null,
        join));
    };
    lookBtn.addEventListener("click", look);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); look(); } });
    let t = null;
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { if (cleanKCode(input.value)) look(); }, 400); });
    wrap.append(el("p", { class: "muted", text: s.from ? userName(s.from) + " meghívott egy kocsmába. Nézd meg, és ha szeretnéd, lépj be." : "Írd be a meghívókódot, vagy másold be a meghívó linket. Belépés előtt látod a kocsma nevét és a tagjait." }),
      el("label", { class: "lbl", for: "kCode", text: "Meghívókód" }), input, lookBtn, prev, msg);
    if (cleanKCode(input.value)) setTimeout(look, 0);
    return wrap;
  }
  function kSetBody() {
    const wrap = el("div", { class: "settings" });
    const kid = S.kocsma;
    const k = activeK();
    if (!k) { wrap.append(el("p", { class: "muted", text: "Nincs kiválasztott kocsma." })); return wrap; }
    const founder = k.owner === S.myId;
    wrap.append(el("div", { class: "kp-head" }, kIcon(k.icon, "lg"),
      el("span", { class: "kp-text" }, el("span", { class: "kh-name cond", text: k.name }),
        el("span", { class: "kh-sub", text: (k.owner ? "Alapító: " + userName(k.owner) : "") + (k.createdAt ? ", " + fmtDate(k.createdAt) : "") }))));
    if (founder) {
      const name = el("input", { id: "kRename", class: "field", type: "text", maxlength: KNAME_MAX, autocomplete: "off", enterkeyhint: "done" });
      name.value = k.name;
      const save = el("button", { type: "button", class: "btn" }, "Mentés");
      const doSave = () => {
        const n = cleanKName(name.value);
        if (!n) { toast("Adj nevet a kocsmának."); return; }
        if (n === k.name) { name.blur(); return; }
        updateKocsma(kid, { name: n });
      };
      save.addEventListener("click", doSave);
      name.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doSave(); } });
      wrap.append(el("h3", { class: "settings-sub cond", text: "Név és profilkép" }),
        el("div", {}, el("label", { class: "lbl", for: "kRename", text: "A kocsma neve" }), el("div", { class: "add-inline" }, name, save)),
        iconPicker(k.icon, (id) => updateKocsma(kid, { icon: id })));
    }
    wrap.append(el("h3", { class: "settings-sub cond", text: "Meghívókód" }),
      el("p", {}, el("span", { class: "code big-code", text: k.code || "…" })),
      el("p", { class: "muted small", text: "Akinek megvan a kód (vagy a meghívó link), belépés előtt látja a kocsma nevét, képét és tagjait, és beléphet." }));
    if (founder) {
      wrap.append(el("button", { type: "button", class: "btn secondary wide", disabled: !canEdit(),
        onclick: () => confirmSheet("Új meghívókód készül. A régi kód és a korábban elküldött linkek ezután nem működnek; a tagok maradnak.", "Új kódot kérek", () => newKCode(kid)) }, "Új meghívókód"));
    }
    const ids = [...S.kMembers.keys()].sort((a, b) => (a === k.owner ? -1 : b === k.owner ? 1 : 0) || byName(a, b));
    wrap.append(el("h3", { class: "settings-sub cond", text: "Tagok (" + ids.length + ")" }));
    const ul = el("ul", { class: "f-list" });
    for (const uid of ids) {
      const tags = [];
      if (uid === k.owner) tags.push("alapító");
      if (uid === S.myId) tags.push("te");
      const at = S.kMembers.get(uid).at;
      const sub = tags.join(", ") + (at ? (tags.length ? " · " : "") + "belépett: " + fmtDate(at) : "");
      ul.append(personRow(uid, sub, () => { closeSheet(); S.kUser = uid; renderAll(); window.scrollTo(0, 0); },
        founder && uid !== S.myId ? el("button", { type: "button", class: "btn secondary small", disabled: !canEdit(),
          onclick: () => confirmSheet(userName(uid) + " kikerül a kocsmából. Hogy a régi kóddal ne tudjon visszalépni, új meghívókód készül. Az eddigi üzenetei megmaradnak.", "Eltávolítom", () => kickMember(kid, uid)) }, "Eltávolítás") : null));
    }
    wrap.append(ul);
    const others = ids.filter(u => u !== S.myId);
    const leaveText = founder
      ? (others.length ? "Kilépsz a(z) „" + k.name + "” kocsmából. Te vagy az alapító, ezért a kocsmát a legrégebbi tag kapja meg. Az üzeneteid megmaradnak." : "Te vagy az utolsó tag: ha kilépsz, a kocsma minden adatával (üzenetekkel együtt) törlődik.")
      : "Kilépsz a(z) „" + k.name + "” kocsmából. Az üzeneteid megmaradnak; visszalépni csak érvényes meghívókóddal tudsz.";
    wrap.append(el("h3", { class: "settings-sub cond", text: "Kilépés" }),
      el("button", { type: "button", class: "btn secondary wide", disabled: !canEdit(), onclick: () => confirmSheet(leaveText, "Kilépek", () => leaveKocsma(kid)) }, "Kilépés a kocsmából"));
    if (founder) {
      wrap.append(el("button", { type: "button", class: "btn danger wide", disabled: !canEdit(),
        onclick: () => confirmSheet("A(z) „" + k.name + "” kocsma minden adatával együtt végleg törlődik: a tagság, a chat összes üzenete és a meghívókód. A tagok napi naplója és statisztikája megmarad. Ezt nem lehet visszavonni.", "Törlöm a kocsmát", () => deleteKocsma(kid)) }, "A kocsma törlése"));
    }
    return wrap;
  }
  function kInviteBody() {
    const wrap = el("div", { class: "settings" });
    const kid = S.kocsma;
    const k = activeK();
    if (!k) { wrap.append(el("p", { class: "muted", text: "Nincs kiválasztott kocsma." })); return wrap; }
    const copy = el("button", { type: "button", class: "btn secondary" }, "Másolás");
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(k.code); toast("Meghívókód kimásolva."); } catch (e) { toast("A meghívókód: " + k.code); } });
    wrap.append(el("p", { class: "muted", text: "Küldd el a linket vagy a kódot, vagy hívd meg egy barátodat egy koppintással." }),
      el("div", { class: "code-row" }, el("span", { class: "code big-code", text: k.code || "…" }), copy),
      el("button", { type: "button", class: "btn wide", onclick: () => shareKInvite(k) }, "Meghívó link küldése"));
    wrap.append(el("h3", { class: "settings-sub cond", text: "Barátaim" }));
    if (S.socialError) { wrap.append(banner(RULES_MSG)); return wrap; }
    const fr = [...S.friends.keys()].filter(uid => !S.kMembers.has(uid)).sort(byName);
    if (!S.friends.size) wrap.append(el("p", { class: "muted", text: "Még nincs barátod. A Profil fülön jelölhetsz barátot a felhasználóneve alapján." }));
    else if (!fr.length) wrap.append(el("p", { class: "muted", text: "Minden barátod tagja már ennek a kocsmának." }));
    else {
      const ul = el("ul", { class: "f-list" });
      for (const uid of fr) {
        const b = el("button", { type: "button", class: "btn small", disabled: !canEdit() }, "Meghívom");
        b.addEventListener("click", async () => { b.disabled = true; if (await sendKInvite(uid, kid)) b.textContent = "Meghívva"; else b.disabled = false; });
        ul.append(personRow(uid, "", () => { closeSheet(); S.tab = "profile"; openProfUser(uid); }, b));
      }
      wrap.append(ul);
    }
    return wrap;
  }
  function kPickBody(s) {
    const wrap = el("div", { class: "settings" });
    wrap.append(el("p", { class: "muted", text: "Melyik kocsmádba hívod meg " + userName(s.uid) + " barátodat?" }));
    const ul = el("ul", { class: "k-list" });
    for (const [kid, k] of kocsmaList()) {
      ul.append(el("li", {}, el("button", { type: "button", class: "k-row", onclick: async () => { if (await sendKInvite(s.uid, kid)) closeSheet(); } },
        kIcon(k.icon, "md"), el("span", { class: "k-name", text: k.name }), iconSpan(ICON_NEXT, "dr-chev"))));
    }
    wrap.append(ul);
    return wrap;
  }
  function fAddBody() {
    const wrap = el("div", { class: "stack" });
    const input = el("input", { id: "fName", class: "field big", type: "text", maxlength: 20, autocomplete: "off", autocapitalize: "none",
      spellcheck: "false", enterkeyhint: "send", placeholder: "pl. bence" });
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const btn = el("button", { type: "button", class: "btn wide" }, "Barátnak jelölöm");
    const go = async () => {
      btn.disabled = true;
      const ok = await sendFriendRequestByName(input.value, say);
      btn.disabled = false;
      if (ok) closeSheet();
    };
    btn.addEventListener("click", go);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    wrap.append(el("label", { class: "lbl", for: "fName", text: "A barátod felhasználóneve" }), input,
      el("p", { class: "hint", text: "Ha elfogadja, egymás barátlistáján lesztek, és egy koppintással meghívhatjátok egymást a kocsmátokba." }),
      btn, msg);
    return wrap;
  }

  /* ---------- tulajdonos: kocsmák ---------- */
  function ownerKocsmakBody() {
    const wrap = el("div", { class: "settings" });
    if (!ownerUnlocked()) {
      wrap.append(el("p", { text: "Lejárt a feloldás." }), el("button", { type: "button", class: "btn wide", onclick: () => openSheet({ type: "owner" }) }, "Feloldás"));
      return wrap;
    }
    const box = el("div", {}, el("p", { class: "muted", text: "Betöltés…" }));
    wrap.append(el("p", { class: "muted", text: "Az összes kocsma. Egy kocsmára koppintva látod a tagjait és az utolsó üzeneteit, és törölhetsz. Minden művelet bekerül a naplóba." }), box);
    Promise.resolve().then(() => S.backend.adminListKocsmak()).then((rows) => {
      if (!rows.length) { box.replaceChildren(el("p", { class: "muted", text: "Még nincs kocsma." })); return; }
      const ul = el("ul", { class: "k-list" });
      for (const r of rows.map(x => ({ id: x.id, k: sanitizeKocsma(x.data) })).sort((a, b) => a.k.name.localeCompare(b.k.name, "hu", { sensitivity: "base" }))) {
        ul.append(el("li", {}, el("button", { type: "button", class: "k-row", onclick: () => openSheet({ type: "ownerKocsma", kid: r.id, back: { type: "ownerKocsmak", back: { type: "owner" } } }) },
          kIcon(r.k.icon, "md"),
          el("span", { class: "k-name" }, el("span", { text: r.k.name }), el("span", { class: "k-sub", text: "alapító: " + userName(r.k.owner) })),
          iconSpan(ICON_NEXT, "dr-chev"))));
      }
      box.replaceChildren(ul);
    }).catch((e) => { box.replaceChildren(el("p", { class: "msg err", text: ownerErrorText(e) })); });
    return wrap;
  }
  function ownerKocsmaBody(s) {
    const wrap = el("div", { class: "settings" });
    const kid = s.kid;
    const back = s.back;
    if (!ownerUnlocked()) {
      wrap.append(el("p", { text: "Lejárt a feloldás." }), el("button", { type: "button", class: "btn wide", onclick: () => openSheet({ type: "owner" }) }, "Feloldás"));
      return wrap;
    }
    const box = el("div", { class: "settings" }, el("p", { class: "muted", text: "Betöltés…" }));
    wrap.append(box);
    const reopen = () => openSheet({ type: "ownerKocsma", kid, back });
    Promise.resolve().then(() => S.backend.adminKocsmaDetail(kid)).then((d) => {
      if (!d.kocsma) { box.replaceChildren(el("p", { class: "muted", text: "Ez a kocsma már nem létezik." })); return; }
      const k = sanitizeKocsma(d.kocsma);
      const out = [el("div", { class: "kp-head" }, kIcon(k.icon, "lg"),
        el("span", { class: "kp-text" }, el("span", { class: "kh-name cond", text: k.name }),
          el("span", { class: "kh-sub", text: "Alapító: " + userName(k.owner) + " · kód: " + (k.code || "–") })))];
      out.push(el("h3", { class: "settings-sub cond", text: "Tagok (" + d.members.length + ")" }));
      const ul = el("ul", { class: "f-list" });
      for (const m of d.members.slice().sort((a, b) => byName(a.id, b.id))) {
        ul.append(el("li", { class: "f-item" },
          el("span", { class: "f-open static" }, avatar(m.id, userName(m.id)),
            el("span", { class: "p-main" }, el("span", { class: "p-name", text: userName(m.id) }), el("span", { class: "p-sub", text: m.id === k.owner ? "alapító" : "" }))),
          el("button", { type: "button", class: "btn secondary small",
            onclick: () => confirmSheet(userName(m.id) + " kikerül a(z) „" + k.name + "” kocsmából" + (m.id === k.owner ? " (az alapítói szerepet a legrégebbi tag kapja meg)" : "") + ", és új meghívókód készül.", "Eltávolítom",
              () => ownerAction(() => S.backend.adminRemoveKMember(kid, m.id, k.name + ": " + userName(m.id)), "Eltávolítva.", reopen)) }, "Eltávolítás")));
      }
      out.push(ul);
      out.push(el("h3", { class: "settings-sub cond", text: "Utolsó üzenetek" }));
      if (!d.messages.length) out.push(el("p", { class: "muted", text: "Nincs üzenet." }));
      const ml = el("ul", { class: "owner-msgs" });
      for (const raw of d.messages) {
        const m = sanitizeMsg(raw.id, raw.data);
        if (!m) continue;
        let when = "";
        try { when = new Date(m.at).toLocaleString("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) {}
        const short = m.text.length > 60 ? m.text.slice(0, 60) + "…" : m.text;
        ml.append(el("li", {},
          el("span", { class: "om-main" }, el("span", { class: "om-who", text: userName(m.uid) + " · " + when }), el("span", { class: "om-text", text: m.text })),
          el("button", { type: "button", class: "del", "aria-label": "Üzenet törlése",
            onclick: () => confirmSheet("Törlöd " + userName(m.uid) + " üzenetét? „" + short + "”", "Törlöm",
              () => ownerAction(() => S.backend.adminDeleteKMessage(kid, m.id, k.name + ": " + userName(m.uid) + ": " + short), "Üzenet törölve.", reopen)) }, "×")));
      }
      out.push(ml);
      out.push(el("button", { type: "button", class: "btn danger wide",
        onclick: () => confirmSheet("A(z) „" + k.name + "” kocsma minden adata (tagság, üzenetek, meghívókód) véglegesen törlődik.", "Törlöm a kocsmát",
          () => ownerAction(() => S.backend.adminDeleteKocsma(kid, k.name), "A kocsma törölve.", () => openSheet(back || { type: "owner" }))) }, "A kocsma törlése"));
      box.replaceChildren(...out);
    }).catch((e) => { box.replaceChildren(el("p", { class: "msg err", text: ownerErrorText(e) })); });
    return wrap;
  }

  /* ---------- Profil fül ---------- */
  function profileView() {
    const wrap = el("div", { class: "view profile" });
    for (const b of banners()) wrap.append(b);
    if (S.profUser) {
      wrap.append(backBtn("Profil", () => { S.profUser = null; renderAll(); window.scrollTo(0, 0); }), userView(S.profUser));
      return wrap;
    }
    wrap.append(el("div", { class: "prof-head" },
      avatar(S.myId, S.username, "xl"),
      el("div", { class: "prof-text" },
        el("h2", { class: "cond", text: S.username }),
        el("p", { class: "muted", text: "A napi naplód, a statisztikád és a beállításaid." }))));
    wrap.append(badgeEntry());
    const st = statsOf(S.myId);
    wrap.append(statsSection("Az én statisztikám", st.years[thisYear()] || emptyCounts(), st.total, "Minden napodból összeadva, bulival vagy anélkül."));
    wrap.append(el("section", { class: "stats" },
      el("h3", { class: "feed-title cond", text: "Fogyasztás naponta" }),
      chartView("me", { days: myDayCounts() }),
      el("p", { class: "stat-note", text: "Egy oszlop egy nap: hajnali 6-tól másnap hajnali 6-ig. Koppints egy színre a részletekért." }),
      el("p", { class: "stat-note care", text: "A számok becslések: nem mérik a véralkoholszintet, és nem alkalmasak annak eldöntésére, hogy vezethetsz-e." })));
    wrap.append(daysSection());
    wrap.append(friendsSection());
    wrap.append(settingsSection());
    return wrap;
  }
  /* ---------- Jelvények (fejlesztés alatt) ----------
     Ide kerülnek majd a jelvények: { id, name, desc, icon (SVG szöveg, nem kötelező), earned: (ctx) => true/false }.
     Amíg üres a lista, a jelvények helyén „Hamarosan” helyőrzők látszanak. */
  const BADGES = [];
  const BADGE_SLOTS = 9;
  function badgeEarned(b) { try { return typeof b.earned === "function" && !!b.earned({ stats: statsOf(S.myId), days: S.days }); } catch (e) { return false; } }
  function badgeEntry() {
    const got = BADGES.filter(badgeEarned).length;
    return el("button", { type: "button", class: "badge-entry", onclick: () => openSheet({ type: "badges" }) },
      el("span", { class: "be-medals", "aria-hidden": "true" }, ...[0, 1, 2].map(() => iconSpan(ICON_MEDAL, "be-medal"))),
      el("span", { class: "be-text" },
        el("span", { class: "be-title", text: "Jelvényeim" }),
        el("span", { class: "be-sub", text: BADGES.length ? got + " / " + BADGES.length + " megszerezve" : "Fejlesztés alatt" })),
      iconSpan(ICON_NEXT, "dr-chev"));
  }
  function badgesBody() {
    const wrap = el("div", { class: "badges" });
    wrap.append(el("p", { class: "soon-tag", text: "Fejlesztés alatt" }),
      el("p", { class: "muted", text: "Itt gyűlnek majd a jelvényeid, amiket különböző megtett dolgaidért kapsz. A jelvények és a leírásuk hamarosan érkeznek." }));
    const grid = el("ul", { class: "badge-grid" });
    const items = BADGES.length ? BADGES : Array.from({ length: BADGE_SLOTS }, (_, i) => ({ id: "soon" + i, name: "Hamarosan", desc: "", soon: true }));
    items.forEach((b, i) => {
      const on = !b.soon && badgeEarned(b);
      const medal = el("span", { class: "b-medal", "aria-hidden": "true" });
      if (b.soon) medal.textContent = "?";
      else medal.innerHTML = b.icon || ICON_MEDAL;
      grid.append(el("li", { class: "badge" + (on ? " earned" : " locked"), style: "--i:" + i,
        "aria-label": b.soon ? "Hamarosan érkező jelvény" : b.name + (on ? ", megszerezve" : ", még nincs meg") + (b.desc ? ". " + b.desc : "") },
        medal,
        el("span", { class: "b-name", "aria-hidden": "true", text: b.name }),
        b.desc ? el("span", { class: "b-desc", "aria-hidden": "true", text: b.desc }) : null));
    });
    wrap.append(grid);
    return wrap;
  }
  // Egy nap darabszámai ikonokkal (csak a nem nulla kategóriák); ha nincs semmi, egy szöveg.
  function dayCountsEl(d) {
    const c = dayCounts(d);
    const cats = CATS.filter(cat => c[cat.id] > 0);
    if (!cats.length) return el("span", { class: "dr-counts", text: "Nincs felírt ital" });
    return countsLine(cat => c[cat.id], 0, "dr-counts", cats);
  }
  function daysSection() {
    const sec = el("section", { class: "days" });
    sec.append(el("div", { class: "sec-head" },
      el("h3", { class: "feed-title cond", text: "Napjaim" }),
      el("button", { type: "button", class: "btn secondary small", disabled: !canEdit(), onclick: () => openSheet({ type: "otherDay" }) }, "Másik nap")));
    if (!S.daysLoaded) { sec.append(el("p", { class: "muted", text: "Betöltés…" })); return sec; }
    const keys = [...S.days.entries()].filter(([, d]) => dayHasItems(d) || d.party).map(([k]) => k).sort().reverse();
    if (!keys.length) {
      sec.append(el("p", { class: "muted", text: "Még nincs felírt napod. Amit a Kocsma fülön vagy a + gombbal felírsz, itt jelenik meg naponként." }));
      return sec;
    }
    sec.append(el("p", { class: "stat-note top", text: "Koppints egy napra: utólag javíthatod, és bármelyik napot buliba rendelheted." }));
    const ul = el("ul", { class: "day-list" });
    for (const k of keys.slice(0, S.dayShow)) {
      const d = getDay(k);
      ul.append(el("li", {}, el("button", { type: "button", class: "day-row", onclick: () => openSheet({ type: "day", day: k }) },
        el("span", { class: "dr-date" }, el("span", { class: "dr-day cond", text: dayLabel(k) }), el("span", { class: "dr-wd", text: dayRel(k) })),
        el("span", { class: "dr-main" },
          el("span", { class: "dr-party" + (d.party ? "" : " none"), text: d.party ? partyName(d.party) : "Nincs buli" }),
          dayCountsEl(d)),
        iconSpan(ICON_NEXT, "dr-chev"))));
    }
    sec.append(ul);
    if (keys.length > S.dayShow) {
      sec.append(el("button", { type: "button", class: "link-btn", onclick: () => { S.dayShow += 60; renderAll(); } }, "Korábbi napok"));
    }
    return sec;
  }
  function settingsSection() {
    const sec = el("section", { class: "settings-list" });
    sec.append(el("h3", { class: "feed-title cond", text: "Beállítások" }));
    const row = (text, sub, fn, cls) => el("button", { type: "button", class: "set-row" + (cls ? " " + cls : ""), onclick: fn },
      el("span", { class: "sr-main" }, el("span", { class: "sr-title", text }), sub ? el("span", { class: "sr-sub", text: sub }) : null),
      iconSpan(ICON_NEXT, "sr-chev"));
    sec.append(row("Fiók és e-mail", "Felhasználónév, e-mail-cím, fiókazonosító", () => openSheet({ type: "account" })));
    const tseg = el("div", { class: "seg", role: "radiogroup", "aria-label": "Megjelenés" });
    const cur = themeChoice();
    const topt = (val, text) => el("button", { type: "button", class: "seg-btn", role: "radio", "aria-checked": cur === val ? "true" : "false",
      onclick: () => { setTheme(val); renderAll(); } }, text);
    tseg.append(topt("light", "Világos"), topt("dark", "Sötét"), topt("auto", "Automatikus"));
    sec.append(el("div", { class: "set-block" },
      el("span", { class: "sr-title", text: "Megjelenés" }), tseg,
      el("span", { class: "sr-sub", text: "Automatikus: a telefonod beállítását követi. A választás ezen a telefonon marad meg." })));
    const seg = el("div", { class: "seg", role: "radiogroup", "aria-label": "Mértékegység" });
    const opt = (val, text) => el("button", { type: "button", class: "seg-btn", role: "radio", "aria-checked": S.units === val ? "true" : "false",
      onclick: () => { S.units = val; lsSet("strigula-units", val); renderAll(); } }, text);
    seg.append(opt("metric", "Metrikus"), opt("imperial", "Imperial"));
    sec.append(el("div", { class: "set-block" },
      el("span", { class: "sr-title", text: "Mértékegység" }), seg,
      el("span", { class: "sr-sub", text: "Metrikus: cl, dl, l. Imperial: brit fl oz és pint. Egy adag: rövid 4 cl, bor 1 dl, sör 5 dl, víz vagy üdítő 3 dl." })));
    const pb = pushBlock();
    if (pb) sec.append(pb);
    sec.append(row("Felhasználási feltételek", null, () => openSheet({ type: "terms" })));
    sec.append(row("Adatkezelési tájékoztató", null, () => openSheet({ type: "privacy" })));
    if (S.isOwner) {
      const r = row("Tulajdonos", "Felhasználók, bulik, napló", () => openSheet({ type: "owner" }));
      if (privacyInfo().missing.length) {
        r.querySelector(".sr-main").append(el("span", { class: "sr-sub warn", text: "Figyelem: a config.js-ben hiányzik az üzemeltető adata." }));
      }
      sec.append(r);
    }
    if (!isStandalone()) {
      if (S.installPrompt) sec.append(row("Telepítés a telefonra", null, promptInstall));
      else sec.append(el("div", { class: "set-block" }, el("span", { class: "sr-title", text: "Telepítés" }),
        el("span", { class: "sr-sub", text: isIOS()
          ? "Safariban koppints a Megosztás ikonra, majd a Főképernyőhöz adás pontra."
          : "Chrome-ban nyisd meg a ⋮ menüt, és válaszd az Alkalmazás telepítése vagy a Hozzáadás a kezdőképernyőhöz pontot." })));
    }
    sec.append(row("Kijelentkezés", null, () => confirmSheet("Kijelentkezel ebből a fiókból ezen a telefonon.", "Kijelentkezem", logout)));
    sec.append(row("Fiókom törlése", "Minden adatod törlődik, és ezzel a hozzájárulásodat is visszavonod.", () => openSheet({ type: "delete" }), "danger"));
    return sec;
  }

  /* ---------- Ivós játékok fül ---------- */
  // Az app beépített ivós játékai (mindenki látja). A felhasználó saját játékai mellett jelennek meg; nem szerkeszthetők.
  // id: állandó azonosító; aka: az eredeti (angol) név, erre is lehet keresni.
  const BUILTIN_GAMES = [
    { id: "varazslo", name: "A legbölcsebb varázsló", aka: "Wisest Wizard", players: "2+",
      tools: "dobozos sör, ragasztószalag",
      desc: "Ha kiürült a sörösdobozod, ragaszd ragasztószalaggal az új sörödnek az aljára: ez a varázsbotod.\n"
        + "Akinek a leghosszabb a botja, az a legbölcsebb varázsló, és megparancsolhatja másoknak, hogy húzzák le a sörüket.\n"
        + "A bot legfeljebb 8 dobozból állhat. Ha egy másik varázsló is eléri a 8-at, varázslópárbaj jön: akinek előbb törik el a botja, az veszít." },
    { id: "vietnam", name: "Vietnámi háború", aka: "The Vietnam War", players: "4+ (két csapat)",
      tools: "hosszú asztal, 20 műanyag pohár, 2 pingponglabda, sör",
      desc: "Olyan, mint a beer pong, csak a két oldal nem egyforma.\n"
        + "Az egyik oldal az USA: 10 pohár háromszögben, mint a beer pongban, nem túl telire töltve.\n"
        + "A másik oldal Vietnám: 10 tele pohár, szétszórva a saját asztalfelén.\n"
        + "Ha Vietnám talál, az USA egyik játékosa megissza azt a poharat (csak pár korty, mint a beer pongban), majd újratöltik: a pohár marad.\n"
        + "Ha az USA talál, Vietnám egyik játékosa megissza a teljes poharat, és az lekerül az asztalról.\n"
        + "A játék addig tart, amíg az USA fel nem adja, vagy el nem találja mind a 10 vietnámi poharat. Vietnám könnyen talál, de a poharak visszakerülnek; az USA ritkán talál, de akkor egy egész pohár fogy." },
    { id: "bajusz", name: "Bajuszos játék", aka: "The Mustache Game", players: "2+",
      tools: "tévé vagy kivetítő, ragasztószalag, papírból vágott vagy műbajusz",
      desc: "Ragassz egy vagy több bajuszt a tévé képernyőjére, és nézzetek valamit (filmet, sorozatot, meccset).\n"
        + "Valahányszor valakinek a képernyőn pont úgy áll a bajusz, mintha az övé lenne, mindenki iszik." },
    { id: "boxkiallas", name: "Boxkiállás", aka: "", players: "2–4",
      tools: "játékkonzol, számítógép vagy telefon autóversenyes játékkal (pl. F1, Forza Horizon), fejenként 1 sör",
      desc: "Válasszatok egy autóversenyes játékot és egy pályát. Mindenki egy sörrel indul.\n"
        + "A versenyt végig kell menned, és a sörödet is meg kell innod.\n"
        + "Inni csak úgy lehet, ha leteszed a kontrollert: vezetni és inni egyszerre nem szabad.\n"
        + "Ha elsőként érsz célba, de még van söröd, automatikusan veszítesz. Az nyer, aki elsőként ér célba üres pohárral.\n"
        + "Csak videójátékban! Ittasan valódi autót soha ne vezess." },
    { id: "paros-paratlan", name: "Páros-páratlan", aka: "Evens and Odds", players: "3+",
      tools: "52 lapos francia kártya, italok",
      desc: "Körben mindenki húz egy lapot. Ha páros lapot húzol, leveszel egy ruhadarabot; ha páratlant, iszol egy kortyot. (Az ász 1-nek, a bubi 11-nek, a dáma 12-nek, a király 13-nak számít.)\n"
        + "Ha valakin már csak az utolsó ruhadarab van, és nem akarja levenni, helyette egy felest iszik.\n"
        + "Utána folytathatjátok például egy „Felelsz vagy mersz” játékkal.\n"
        + "Csak felnőttek játsszák, és csak akkor, ha mindenki önként benne van: bárki bármikor kiszállhat, és senkit nem szabad vetkőzésre vagy ivásra kényszeríteni." },
    { id: "tusko", name: "Tuskó", aka: "Stump", players: "3–8",
      tools: "kalapács, szögek (fejenként 1), fatuskó vagy vastag, fűrészelt fatörzsszelet",
      desc: "Mindenki körbeüli a tuskót, és mindenkinek van egy saját szöge, épp csak beütve, így a tuskó tetején körben szögek állnak ki.\n"
        + "Sorban mindenki feldobja a kalapácsot, elkapja, és az elkapott fogáson igazítás nélkül megpróbál valaki más szögére ütni, hogy beverje.\n"
        + "Ha eltalálod valakinek a szögét, ő iszik. Ha teljesen beütöd, ő lehúzza az italát, és kiesik. Ha szikra pattan a szögről, mindenki iszik.\n"
        + "Vigyázat: kalapáccsal játszani ittasan balesetveszélyes. Senki ne hajoljon a tuskó fölé, és tartsatok távolságot." },
    { id: "torpedo", name: "Torpedó", aka: "Battleshots", players: "2 (vagy két csapat)",
      tools: "rövidital, felespoharak (fejenként 17), fejenként 2 db 10×10-es négyzetrács, toll",
      desc: "Mindkét játékos titokban berajzolja ugyanazt az „italflottát” a saját 10×10-es rácsára, vízszintesen vagy függőlegesen (átlósan, egymást átfedve vagy a rácsról lelógva nem lehet): egy 5-ös, egy 4-es, két 3-as és egy 2-es sort. A mezőknek megfelelő feleseket készítsd ki magad elé.\n"
        + "Döntsétek el, ki kezd, aztán felváltva mondjatok egy-egy mezőt (pl. B7).\n"
        + "Ha üres: „Mellé!”. Ha egy ital egy részét eltalálta: „Talált!”, és a védekező megissza az eltalált felest. Ha egy ital minden mezője megvan: „Elsüllyedt!”.\n"
        + "A másik rácsodon jelöld a lövéseidet, hogy ne lőj kétszer ugyanoda. Az nyer, aki előbb találja el az ellenfél összes mezőjét.\n"
        + "Tipp: 17 mező 17 felest jelent, ezért tölts kis adagokat." },
    { id: "pohar-forditos", name: "Pohárfordítós", aka: "Flip Cup", players: "4+ (két csapat)",
      tools: "hosszú asztal, 0,5 literes műanyag poharak (fejenként 1), ital",
      desc: "A két csapat az asztal két oldalán áll sorban, mindenki előtt egy töltött pohár az asztal szélén.\n"
        + "Jelre a két csapat első játékosa megissza az italát, az üres poharat az asztal szélére teszi úgy, hogy kicsit lelógjon, majd egy-két ujjal alulról megpöccinti, hogy fejjel lefelé forduljon az asztalon.\n"
        + "Ha sikerült, jöhet a következő csapattárs. Az a csapat nyer, amelyik előbb végez." },
    { id: "kiraly-pohara", name: "Király pohara", aka: "King's Cup", players: "3+",
      tools: "52 lapos francia kártya, italok, 1 nagy pohár középre",
      desc: "Teríts körbe a lapokat lefordítva a középső pohár körül. Sorban mindenki húz egy lapot úgy, hogy ne szakítsa meg a kört (aki megszakítja, iszik), és teljesíti a lap szabályát:\n"
        + "Ász – Vízesés: mindenki iszik, és csak akkor hagyhatod abba, ha az előtted ülő már abbahagyta.\n"
        + "2 – Te: kijelölsz valakit, aki iszik.\n"
        + "3 – Én: te iszol.\n"
        + "4 – Padló: aki utoljára érinti meg a padlót, iszik.\n"
        + "5 – Fiúk: minden fiú iszik.\n"
        + "6 – Lányok: minden lány iszik.\n"
        + "7 – Mennyország: aki utoljára mutat felfelé, iszik.\n"
        + "8 – Társ: választasz egy társat, aki mindig iszik, amikor te.\n"
        + "9 – Rím: mondasz egy szót, és körben rímelni kell rá; aki nem tud, iszik.\n"
        + "10 – Kategória: választasz egy témát, és körben mondani kell belőle valamit; aki nem tud, iszik.\n"
        + "Bubi – Szabály: új szabályt hozol a játék végéig (aki megszegi, iszik).\n"
        + "Dáma – Kérdésmester: aki válaszol a kérdéseidre, iszik.\n"
        + "Király – Király pohara: tölts egy kicsit a középső pohárba. Aki a negyedik királyt húzza, megissza az egészet, és vége a játéknak." },
    { id: "beer-pong", name: "Beer pong", aka: "Sörpong", players: "2–4 (két csapat)",
      tools: "hosszú asztal, 20 db 0,5 literes műanyag pohár, 2 pingponglabda, ital",
      desc: "Az asztal mindkét végén 10 részben töltött pohár áll háromszögben.\n"
        + "A csapatok felváltva dobják vagy pattintják a labdákat az ellenfél poharaiba (körönként 2 dobás).\n"
        + "Talált pohár: az ellenfél megissza, és leveszi a poharat.\n"
        + "Ha egy körben mindkét csapattárs talál: visszakapjátok a labdákat, és újra dobhattok.\n"
        + "Pattintott dobás: 2 pohárnak számít, de a pattanás után az ellenfél kiütheti a labdát.\n"
        + "Átrendezés: játékonként kétszer kérhetitek, hogy a megmaradt poharakat szorosabb alakzatba rendezzék.\n"
        + "Az nyer, aki előbb eltalálja az ellenfél összes poharát; a vesztes csapat megissza a saját maradék poharait." },
    { id: "buszozas", name: "Buszozás", aka: "Ride the Bus", players: "3+",
      tools: "52 lapos francia kártya, italok",
      desc: "Az osztó mindenkinek 4 lapot oszt lefordítva, körönként egyet. Ha jól tippelsz, te osztod ki a kortyokat; ha rosszul, te iszol.\n"
        + "1. kör: piros vagy fekete? (2 korty)\n"
        + "2. kör: nagyobb vagy kisebb, mint az első lapod? (4 korty)\n"
        + "3. kör: az első két lapod közé esik, vagy kívül? (6 korty)\n"
        + "4. kör: melyik szín: treff, káró, kőr vagy pikk? (8 korty)\n"
        + "A busz: rakjatok le lefordítva egy 5-4-3-2-1 lapos piramist, és alulról felfelé fordítsátok fel a sorokat. Ha van a kezedben ugyanolyan értékű lap, eldobhatod, és annyi kortyot oszthatsz ki, ahányadik sorban van (1–5).\n"
        + "Akinél a végén a legtöbb lap marad, az „buszozik”: 5 új lapon végig kell tippelnie, hogy piros vagy fekete; minden rossz tippnél iszik, és elölről kezdi." },
    { id: "ki-az-aki", name: "Ki az, aki…?", aka: "Most Likely To", players: "3+",
      tools: "csak italok",
      desc: "Üljetek körbe. Sorban mindenki feltesz egy „Ki az, aki a legvalószínűbben…?” kérdést (pl. „Ki az, akit a legvalószínűbben kidobnak egy kocsmából?”).\n"
        + "Háromra mindenki arra mutat, akire szerinte a leginkább igaz.\n"
        + "Annyi kortyot iszol, ahány ujj rád mutat.\n"
        + "Házi szabály (nem kötelező): ha mindenki ugyanarra mutat, ő dupla kortyot iszik, vagy kiissza az italát." },
    { id: "titanic", name: "Titanic", aka: "Titanic", players: "3+",
      tools: "1 nagy (korsó) pohár, 1 felespohár, sör, rövidital",
      desc: "Töltsd félig a nagy poharat sörrel, és tedd rá az üres felespoharat úgy, hogy egyenesen ússzon a tetején.\n"
        + "Sorban mindenki tölt egy kis rövidet a felespohárba, annyit, amennyit mer.\n"
        + "A felespohár egyre nehezebb lesz, és egyre mélyebbre süllyed.\n"
        + "Akinek a töltése után a felespohár lesüllyed a pohár aljára, annak meg kell innia az egész keveréket. Utána újratöltés, és új kör." },
    { id: "penzpattintos", name: "Pénzpattintós", aka: "Quarters", players: "2+",
      tools: "sima asztal, 1 felespohár (vagy alacsony pohár), 1 érme (pl. 100 forintos), italok",
      desc: "Tedd az üres poharat az asztal közepére. Sorban mindenki megpróbálja az érmét az asztalról a pohárba pattintani.\n"
        + "Ha bement: kijelölsz valakit, aki iszik, és újra dobhatsz.\n"
        + "Ha nem ment be: az érme a következő játékosé.\n"
        + "Ha háromszor egymás után bedobod: új szabályt hozhatsz a játék végéig (aki megszegi, iszik)." },
  ];
  const BUILTIN_BY_ID = Object.fromEntries(BUILTIN_GAMES.map(g => [g.id, g]));
  function gamesView() {
    const sec = el("section", { class: "view games" });
    sec.append(el("h2", { class: "view-title cond", text: "Ivós játékok" }));
    sec.append(el("p", { class: "note", text: "Ivós játék adatbázis, fejlesztés alatt." }));
    sec.append(el("p", { class: "care", text: "Minden játékot a saját felelősségedre játszol. Senkit ne kényszeríts ivásra." }));
    const tab = (val, text) => el("button", { type: "button", class: "seg-btn", role: "tab", "data-gtab": val,
      "aria-selected": S.gameTab === val ? "true" : "false", onclick: () => { S.gameTab = val; updateGames(); } }, text);
    sec.append(el("div", { class: "seg game-tabs", role: "tablist", "aria-label": "Játékok" },
      tab("app", "Az app játékai"), tab("users", "Felhasználók játékai")));
    const input = el("input", { id: "gameSearch", class: "field search", type: "search", placeholder: "Keresés név alapján",
      autocomplete: "off", autocapitalize: "none", spellcheck: "false", enterkeyhint: "search", maxlength: 60, "aria-label": "Keresés név alapján" });
    input.value = S.gameQuery;
    input.addEventListener("input", () => { S.gameQuery = input.value; updateGames(); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
    sec.append(el("div", { class: "search-wrap" }, iconSpan(ICON_SEARCH, "search-ico"), input));
    sec.append(el("div", { id: "gameList", class: "game-list" }));
    return sec;
  }
  // Két fül: az app játékai, és a felhasználók játékai (a sajátjaim, megosztva vagy sem, és mások megosztott játékai).
  // A kereső a megnyitott fülön keres, a névre (az app játékainál az eredeti névre is).
  function updateGames() {
    const box = document.getElementById("gameList");
    if (!box) return;
    for (const b of document.querySelectorAll(".game-tabs .seg-btn")) b.setAttribute("aria-selected", b.dataset.gtab === S.gameTab ? "true" : "false");
    const q = gameKey(S.gameQuery).trim();
    const byName = (a, b) => (a.name ? 0 : 1) - (b.name ? 0 : 1) || a.name.localeCompare(b.name, "hu", { sensitivity: "base" }) || b.createdAt - a.createdAt;
    const out = [];
    if (S.gameTab !== "users") {
      const built = BUILTIN_GAMES.filter(g => !q || gameKey(g.name + " " + (g.aka || "")).includes(q))
        .sort((a, b) => a.name.localeCompare(b.name, "hu", { sensitivity: "base" }));
      if (!built.length) out.push(el("p", { class: "muted", text: "Nincs ilyen nevű játék." }));
      else {
        out.push(el("p", { class: "muted small", text: BUILTIN_GAMES.length + " játék" + (q ? ", ebből " + built.length + " illik a keresésre" : "") + ". Koppints egyre a teljes leírásért." }));
        for (const g of built) out.push(gameCard(null, g));
      }
      box.replaceChildren(...out);
      return;
    }
    out.push(el("p", { class: "care users-care", text: "A felhasználók játékait nem ellenőrizzük. Mindenki a saját felelősségére játssza őket." }));
    if (S.gamesError || S.sharedError) out.push(banner(RULES_MSG));
    const all = [...S.games.entries()];
    const mine = all.filter(([, g]) => !q || gameKey(g.name || "Névtelen játék").includes(q)).sort((a, b) => byName(a[1], b[1]));
    const others = [...S.sharedGames.entries()].filter(([, g]) => g.uid !== S.myId)
      .filter(([, g]) => !q || gameKey(g.name || "Névtelen játék").includes(q)).sort((a, b) => byName(a[1], b[1]));
    const othersAll = [...S.sharedGames.values()].filter(g => g.uid !== S.myId).length;
    if (!q || mine.length) out.push(el("h3", { class: "games-sub cond", text: "Saját játékaim" }));
    if (!S.gamesLoaded) out.push(el("p", { class: "muted", text: "Betöltés…" }));
    else if (!all.length) { if (!q) out.push(el("p", { class: "muted", text: "Még nincs saját játékod. A jobb alsó „+ játék” gombbal adhatsz hozzá egyet. Ha megosztod, a többiek is látják; ha nem, csak te." })); }
    else if (mine.length) {
      const sh = all.filter(([, g]) => g.shared).length;
      out.push(el("p", { class: "muted small", text: all.length + " saját játék" + (q ? ", ebből " + mine.length + " illik a keresésre" : "") + (sh ? "; megosztva: " + sh : "; egyiket sem osztottad meg") + "." }));
      for (const [id, g] of mine) out.push(gameCard(id, g));
    }
    if (!q || others.length) out.push(el("h3", { class: "games-sub cond", text: "Mások játékai" }));
    if (!S.sharedLoaded) out.push(el("p", { class: "muted", text: "Betöltés…" }));
    else if (!othersAll) { if (!q) out.push(el("p", { class: "muted", text: "Még senki más nem osztott meg játékot." })); }
    else if (others.length) {
      out.push(el("p", { class: "muted small", text: othersAll + " megosztott játék" + (q ? ", ebből " + others.length + " illik a keresésre" : "") + "." }));
      for (const [id, g] of others) out.push(gameCard(id, g, true));
    }
    if (q && !mine.length && !others.length && S.gamesLoaded && S.sharedLoaded) out.push(el("p", { class: "muted", text: "Nincs ilyen nevű játék." }));
    box.replaceChildren(...out);
  }
  // Kereséshez: ékezet és kis-nagybetű nélkül, az aposztróf nélkül (King's → kings).
  function gameKey(s) { return fold(s).replace(/['’`]/g, "").replace(/\s+/g, " "); }
  function playersText(p) { return p + (/[\d+]$/.test(p) ? " fő" : ""); }
  // id: a felhasználói játék azonosítója; null: az app beépített játéka (g.id). other: más megosztott játéka.
  function gameCard(id, g, other) {
    const meta = [];
    if (other) meta.push("👤 " + userName(g.uid));
    if (g.players) meta.push("👥 " + playersText(g.players));
    if (g.tools) meta.push("🧰 " + g.tools);
    const builtin = id === null;
    const cls = builtin ? "builtin" : other ? "shared" : "own";
    const open = builtin ? { type: "gameInfo", gid: g.id } : other ? { type: "sharedGame", gid: id } : { type: "game", id };
    return el("button", { type: "button", class: "game-card " + cls, onclick: () => openSheet(open) },
      el("span", { class: "gc-top" },
        el("span", { class: "gc-name cond", text: g.name || "Névtelen játék" }),
        !builtin && !other ? el("span", { class: "gc-tag" + (g.shared ? " on" : ""), text: g.shared ? "Megosztva" : "Csak te látod" }) : null),
      meta.length ? el("span", { class: "gc-meta", text: meta.join("    ") }) : null,
      g.desc ? el("span", { class: "gc-desc", text: g.desc }) : null);
  }
  // Más felhasználó megosztott játéka (csak olvasható; a tulajdonos törölheti).
  function sharedGameBody(gid) {
    const g = S.sharedGames.get(gid);
    const wrap = el("div", { class: "stack game-info" });
    if (!g) { wrap.append(el("p", { class: "muted", text: "Ezt a játékot közben törölték, vagy már nincs megosztva." })); return wrap; }
    wrap.append(el("p", { class: "muted small", text: "Készítette: " + userName(g.uid) }));
    const dl = el("dl", { class: "gi-meta" });
    if (g.players) dl.append(el("dt", { text: "Személyek száma" }), el("dd", { text: playersText(g.players) }));
    if (g.tools) dl.append(el("dt", { text: "Szükséges eszközök" }), el("dd", { text: g.tools }));
    if (dl.childNodes.length) wrap.append(dl);
    if (g.desc) wrap.append(el("h3", { class: "settings-sub cond first", text: "Leírás" }), el("p", { class: "gi-desc", text: g.desc }));
    wrap.append(el("p", { class: "care", text: "A felhasználók játékait nem ellenőrizzük. Mindenki a saját felelősségére játssza őket; senkit ne kényszeríts ivásra." }));
    if (S.isOwner && ownerUnlocked()) {
      const label = (g.name || "Névtelen játék") + " (" + userName(g.uid) + ")";
      wrap.append(el("button", { type: "button", class: "btn danger wide",
        onclick: () => confirmSheet("Törlöd ezt a megosztott játékot: „" + label + "”? A készítőjénél is törlődik.", "Törlöm",
          () => ownerAction(() => S.backend.adminDeleteGame(gid, label), "A játék törölve.")) }, "Törlés (tulajdonos)"));
    }
    return wrap;
  }
  // Az app egy játékának teljes leírása (csak olvasható).
  function gameInfoBody(gid) {
    const g = BUILTIN_BY_ID[gid];
    const wrap = el("div", { class: "stack game-info" });
    if (!g) { wrap.append(el("p", { class: "muted", text: "Nincs ilyen játék." })); return wrap; }
    if (g.aka && fold(g.aka) !== fold(g.name)) wrap.append(el("p", { class: "muted small", text: "Más néven: " + g.aka }));
    wrap.append(
      el("dl", { class: "gi-meta" },
        el("dt", { text: "Személyek száma" }), el("dd", { text: playersText(g.players) }),
        el("dt", { text: "Szükséges eszközök" }), el("dd", { text: g.tools })),
      el("h3", { class: "settings-sub cond first", text: "Leírás" }),
      el("p", { class: "gi-desc", text: g.desc }),
      el("p", { class: "care", text: "Minden játékot a saját felelősségedre játszol. Senkit ne kényszeríts ivásra." }));
    return wrap;
  }

  /* ---------- Naptár és Térkép: hamarosan ---------- */
  function soonView(title, icon, lead, items) {
    return el("section", { class: "view soon" },
      iconSpan(icon, "soon-ico"),
      el("h2", { class: "view-title cond", text: title }),
      el("p", { class: "soon-tag", text: "Hamarosan" }),
      el("p", { class: "lead", text: lead }),
      el("ul", { class: "soon-list" }, ...items.map(t => el("li", { text: t }))));
  }
  function mapView() {
    return soonView("Térkép", ICON_PIN, "Egy földgömbön látod majd, hol ittál. Csak akkor, ha engedélyezed a helymeghatározást, és a helyadataidat csak te látod.", [
      "A közeli ivások egy jelölőbe csoportosítva",
      "Egy jelölőre koppintva: mit, mennyit, mikor",
    ]);
  }

  /* ---------- emlékeztetők (v17) ----------
     Aki bekapcsolja (Profil → Beállítások, vagy a buli lapján), annak a telefonja értesítési azonosítót kap a Firebase
     Cloud Messagingtől (pushTokens/{tid}: {uid, token, lead, at}), és az app a bulikról, amelyekre jön, emlékeztetőt
     tart fenn a szerveren (reminders/{uid}_{kód}: {uid, code, name, place, start}). Az értesítést egy ütemezett program
     küldi (tools/emlekezteto, GitHub Actions, 10 percenként), a mi service workerünk jeleníti meg (sw.js „push”). */
  function vapidKey() { const k = window.MASNAPLO_VAPID_KEY; return typeof k === "string" && k.trim().length > 20 ? k.trim() : ""; }
  function pushConfigured() { return !!vapidKey(); }
  // "ok" | "ios" (iPhone-on csak a Főképernyőhöz adott appban, iOS 16.4-től) | "no"
  function pushSupport() {
    if ("serviceWorker" in navigator && "Notification" in window && "PushManager" in window) return "ok";
    return isIOS() && !isStandalone() ? "ios" : "no";
  }
  function pushLocal() {
    try {
      const v = JSON.parse(localStorage.getItem("masnaplo-push") || "null");
      if (v && v.uid === S.myId && /^[0-9a-f]{40}$/.test(v.tid)) return v;
    } catch (e) {}
    return null;
  }
  function pushLocalSave(tid) { lsSet("masnaplo-push", tid ? JSON.stringify({ uid: S.myId, tid }) : null); }
  // Ezen a telefonon: hány perccel a kezdés előtt (vagy null: kikapcsolva).
  function pushMine() { const l = pushLocal(); const t = l && S.push.tokens.get(l.tid); return t ? t.lead : null; }
  function leadText(min) { return min >= 60 ? (min / 60) + " órával" : min + " perccel"; }
  async function pushTid(token) {
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(S.myId + "|" + token)));
    return Array.from(h.slice(0, 20), b => b.toString(16).padStart(2, "0")).join("");
  }
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function swRegistration() {
    if (!("serviceWorker" in navigator)) return null;
    let reg = null;
    try { reg = await navigator.serviceWorker.getRegistration(); } catch (e) {}
    if (!reg && location.protocol === "https:") { try { reg = await navigator.serviceWorker.register("sw.js"); } catch (e) {} }
    if (reg && !reg.active) {
      try { reg = (await Promise.race([navigator.serviceWorker.ready, pause(8000).then(() => null)])) || reg; } catch (e) {}
    }
    return reg && reg.active ? reg : null;
  }
  // A fiókom telefonjainak azonosítói, élőben (ha egy másik telefonon bekapcsolja, ez a telefon is írja az emlékeztetőket).
  function startPush() {
    if (S.push.started || !pushConfigured() || !S.backend || typeof S.backend.watchPushTokens !== "function") return;
    S.push.started = true;
    try {
      S.push.unsub = S.backend.watchPushTokens((snap) => {
        const m = new Map();
        for (const d of snap.docs) {
          if (!/^[0-9a-f]{40}$/.test(d.id) || !d.data) continue;
          m.set(d.id, { lead: PUSH_LEADS.includes(d.data.lead) ? d.data.lead : PUSH_LEAD_DEFAULT, at: num(d.data.at) });
        }
        const had = S.push.tokens.size;
        S.push.tokens = m;
        if (!snap.fromCache) {
          const first = !S.push.loaded;
          S.push.loaded = true;
          if (had && !m.size) S.push.clean = true;
          if (!had !== !m.size) S.push.rem = null;   // ki- vagy bekapcsolás után a szerverről olvassuk újra
          // A megjegyzett azonosító már nincs meg (a küldő törölte, mert a telefon visszavonta, vagy kijelentkezett
          // egy régebbi munkamenet): ezen a telefonon kikapcsoltnak számít.
          const l = pushLocal();
          if (l && !m.has(l.tid) && !S.push.busy) pushLocalSave(null);
          if (first) refreshPush();
          scheduleReminderSync(800);
        }
        if (S.phase === "ready") renderAll();
      }, (e) => { console.error(e); });
    } catch (e) { console.error(e); }
  }
  // Induláskor egyszer: a token megváltozhat (a böngésző frissíti), és ha az értesítést közben letiltották, kikapcsoljuk.
  async function refreshPush() {
    const l = pushLocal();
    if (!l || !S.push.tokens.has(l.tid) || pushSupport() !== "ok") return;
    if (Notification.permission === "denied") { await disablePush(true); return; }
    if (Notification.permission !== "granted") return;
    try {
      const reg = await swRegistration();
      if (!reg) return;
      const token = await S.backend.pushToken(vapidKey(), reg);
      if (!token) return;
      const tid = await pushTid(token);
      const cur = S.push.tokens.get(l.tid);
      if (!cur) return;
      if (tid !== l.tid) {
        if (S.push.busy) return;
        S.push.busy = true;
        try {
          pushLocalSave(tid);
          try { await S.backend.savePushToken(tid, token, cur.lead); }
          catch (e) { pushLocalSave(l.tid); throw e; }
          try { await S.backend.deletePushToken(l.tid); } catch (e) {}
        } finally { S.push.busy = false; }
      } else if (Date.now() - cur.at > 7 * 864e5) {
        await S.backend.savePushToken(tid, token, cur.lead);   // „még él” jelzés
      }
    } catch (e) { console.error(e); }
  }
  async function enablePush(lead, s) {
    if (S.push.busy || !canEdit()) return;
    const sup = pushSupport();
    if (sup !== "ok") {
      toast(sup === "ios" ? "iPhone-on az emlékeztető csak a Főképernyőhöz adott appban működik (iOS 16.4 vagy újabb)." : "Ez a böngésző nem tud értesítést fogadni.");
      return;
    }
    S.push.busy = true;
    renderAll();
    let ok = false;
    try {
      let perm = Notification.permission;
      if (perm !== "granted") perm = await Notification.requestPermission();
      if (perm !== "granted") { toast(perm === "denied" ? PUSH_DENIED : "Az emlékeztetőhöz engedélyezd az értesítéseket."); return; }
      if (!(await S.backend.pushSupported())) { toast("Ez a böngésző nem tud értesítést fogadni."); return; }
      const reg = await swRegistration();
      if (!reg) { toast("Az app háttérszolgáltatása még nem fut. Töltsd újra az oldalt, és próbáld újra."); return; }
      const token = await S.backend.pushToken(vapidKey(), reg);
      if (!token) throw new Error("no token");
      const tid = await pushTid(token);
      const old = pushLocal();
      // Előbb a helyi jelzés: ha az app a mentés közben bezárul, a telefon akkor is tudja, hogy nála be van kapcsolva.
      pushLocalSave(tid);
      try { await S.backend.savePushToken(tid, token, lead); }
      catch (e) { pushLocalSave(old ? old.tid : null); throw e; }
      S.push.tokens.set(tid, { lead, at: Date.now() });
      if (old && old.tid !== tid) {
        S.push.tokens.delete(old.tid);
        try { await S.backend.deletePushToken(old.tid); } catch (e) {}
      }
      S.push.rem = null;
      ok = true;
      toast("Emlékeztető bekapcsolva: " + leadText(lead) + " a kezdés előtt kapsz értesítést.");
    } catch (e) {
      console.error(e);
      toast(errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült bekapcsolni az emlékeztetőt. Nézd meg a netet, és próbáld újra.");
    } finally {
      S.push.busy = false;
      if (ok) scheduleReminderSync(200);
      renderAll();
      if (s && S.sheet === s) openSheet(Object.assign({}, s));
    }
  }
  async function changePushLead(lead) {
    const l = pushLocal();
    if (!l || !S.push.tokens.has(l.tid)) return enablePush(lead);
    if (!canEdit()) return;
    const prev = S.push.tokens.get(l.tid);
    S.push.tokens.set(l.tid, { lead, at: Date.now() });
    renderAll();
    try {
      await S.backend.setPushLead(l.tid, lead);
      toast("Emlékeztető: " + leadText(lead) + " a kezdés előtt.");
    } catch (e) {
      console.error(e);
      S.push.tokens.set(l.tid, prev);
      renderAll();
      toast("Nem sikerült menteni. Nézd meg a netet.");
    }
  }
  async function disablePush(silent) {
    const l = pushLocal();
    if (!l || S.push.busy) return;
    S.push.busy = true;
    if (!silent) renderAll();
    try {
      await S.backend.deletePushToken(l.tid);
      pushLocalSave(null);
      S.push.tokens.delete(l.tid);
      if (!S.push.tokens.size) { S.push.clean = true; S.push.rem = null; }
      await Promise.race([S.backend.pushDeleteToken(), pause(4000)]);
      if (!silent) toast("Emlékeztető kikapcsolva ezen a telefonon.");
    } catch (e) {
      console.error(e);
      if (!silent) toast("Nem sikerült kikapcsolni. Nézd meg a netet.");
    } finally {
      S.push.busy = false;
      scheduleReminderSync(200);
      renderAll();
    }
  }
  // Kijelentkezéskor: ennek a telefonnak az azonosítója törlődik (más fiók ne kapja meg az emlékeztetőit).
  async function pushForget() {
    const l = pushLocal();
    lsSet("masnaplo-push", null);
    if (!l || !S.backend) return;
    try { await Promise.race([S.backend.deletePushToken(l.tid), pause(3000)]); } catch (e) {}
    // ha ez volt a fiók egyetlen bekapcsolt telefonja, az emlékeztetők is törlődnek
    if (S.push.tokens.size <= 1) {
      try {
        await Promise.race([(async () => { for (const r of await S.backend.myReminders()) if (r && r.code) await S.backend.deleteReminder(r.code); })(), pause(4000)]);
      } catch (e) {}
    }
    try { await Promise.race([S.backend.pushDeleteToken(), pause(3000)]); } catch (e) {}
  }
  // Az emlékeztetők a szerveren: minden jövőbeli buli, amelyre jövök (ha a fiókomnak van bekapcsolt telefonja).
  let remTimer = null;
  function scheduleReminderSync(ms) {
    clearTimeout(remTimer);
    remTimer = setTimeout(() => { syncReminders().catch((e) => console.error(e)); }, ms == null ? 1500 : ms);
  }
  async function syncReminders() {
    const P = S.push;
    if (!S.backend || !P.loaded || !S.eventsSynced || S.phase !== "ready" || S.readOnly) return;
    if (!P.tokens.size && !P.clean) return;
    if (P.remBusy) { P.remAgain = true; return; }
    P.remBusy = true;
    try {
      if (!P.rem) {
        const m = new Map();
        for (const r of await S.backend.myReminders()) {
          if (r && typeof r.code === "string") m.set(r.code, { name: String(r.name || ""), place: String(r.place || ""), start: num(r.start) });
        }
        P.rem = m;
      }
      const want = new Map();
      if (P.tokens.size) {
        const now = Date.now();
        for (const e of S.events.values()) {
          if (e.src !== "plan" || !e.party || !/^[a-z0-9-]{3,40}$/.test(e.party)) continue;
          const start = planStart(e.from, e.time).getTime();
          if (start <= now) continue;
          want.set(e.party, { name: (cleanPartyName(e.title) || "Buli").slice(0, 80), place: (e.place || "").slice(0, PLACE_MAX), start });
        }
      }
      for (const [code, w] of want) {
        const cur = P.rem.get(code);
        if (cur && cur.name === w.name && cur.place === w.place && cur.start === w.start) continue;
        await S.backend.setReminder(code, w);
        P.rem.set(code, w);
      }
      for (const code of [...P.rem.keys()]) {
        if (want.has(code)) continue;
        await S.backend.deleteReminder(code);
        P.rem.delete(code);
      }
      if (!P.tokens.size) P.clean = false;
    } catch (e) {
      console.error(e);
      P.rem = null;
    } finally {
      P.remBusy = false;
      if (P.remAgain) { P.remAgain = false; scheduleReminderSync(500); }
    }
  }
  // Értesítésre koppintva (a service worker üzen, ha az app már nyitva van): a buli lapja vagy a csatlakozás.
  function openFromPush(code) {
    const c = typeof code === "string" && /^[a-z0-9-]{3,40}$/.test(code) ? code : null;
    if (!c || S.phase !== "ready") return;
    S.invite = c;
    if (S.sheet) { closeSheet(); setTimeout(maybeInvite, 700); return; }
    maybeInvite();
  }
  // A Profil beállításai között.
  function pushBlock() {
    const title = el("span", { class: "sr-title", text: "Emlékeztető a bulik előtt" });
    if (!pushConfigured()) {
      return S.isOwner ? el("div", { class: "set-block push-set" }, title,
        el("span", { class: "sr-sub warn", text: "Még nincs beállítva (config.js: MASNAPLO_VAPID_KEY, és a küldő program a GitHubon). A lépések a README „Emlékeztetők beállítása” részében vannak." })) : null;
    }
    const blk = el("div", { class: "set-block push-set" }, title);
    const sup = pushSupport();
    if (sup !== "ok") {
      blk.append(el("span", { class: "sr-sub", text: sup === "ios"
        ? "iPhone-on csak a Főképernyőhöz adott appban működik (iOS 16.4 vagy újabb): add hozzá az appot a Főképernyőhöz, és onnan nyisd meg."
        : "Ez a böngésző nem tud értesítést fogadni. Androidon Chrome-ban működik." }));
      return blk;
    }
    const mine = pushMine() || 0;
    const busy = S.push.busy || !S.push.loaded;
    const seg = el("div", { class: "seg push-seg", role: "radiogroup", "aria-label": "Emlékeztető" });
    const opt = (val, text) => el("button", { type: "button", class: "seg-btn", role: "radio", "aria-checked": mine === val ? "true" : "false", disabled: busy,
      onclick: () => { if (val === mine) return; if (!val) disablePush(); else if (mine) changePushLead(val); else enablePush(val); } }, text);
    seg.append(opt(0, "Ki"), opt(30, "30 perc"), opt(60, "1 óra"), opt(120, "2 óra"));
    blk.append(seg, el("span", { class: "sr-sub", text: S.push.busy ? "Egy pillanat…"
      : mine ? "Bekapcsolva: " + leadText(mine) + " a kezdés előtt értesítést kapsz ezen a telefonon azokról a bulikról, amelyekre jössz (akkor is, ha az app be van zárva). Néhány perc késéssel is jöhet."
      : Notification.permission === "denied" ? PUSH_DENIED
      : "Ezen a telefonon értesítést kapsz a kezdés előtt azokról a bulikról, amelyekre jössz, akkor is, ha az app be van zárva." }));
    return blk;
  }

  /* ---------- Naptár fül ---------- */
  // A naptár a valódi naptári napot mutatja (a „Ma” kiemelés éjfélkor vált); a buli-napok (hajnali 6-tól) a napi naplóból jönnek.
  function calToday() { return keyOf(new Date()); }
  const WD_SHORT = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
  function weekStart(key) { const d = keyDate(key); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return keyOf(d); }
  function daySpan(from, to) { return Math.round((keyDate(to).getTime() - keyDate(from).getTime()) / 86400000) + 1; }
  function dayName(key, withYear) {
    try {
      const o = { month: "long", day: "numeric", weekday: "long" };
      if (withYear) o.year = "numeric";
      return keyDate(key).toLocaleDateString("hu-HU", o);
    } catch (e) { return key; }
  }
  // „december 12., péntek”, „december 12., péntek – december 14., vasárnap”, időponttal: „… · 20:00”
  function whenText(from, to, time) {
    const y = calToday().slice(0, 4);
    const wy = from.slice(0, 4) !== y || (to && to.slice(0, 4) !== y);
    let s = dayName(from, wy);
    if (to && to !== from) s += " – " + dayName(to, wy);
    if (time) s += " · " + time;
    return s;
  }
  // A bejelentett buli kezdése „óó:pp” alakban (ha nincs megadva: reggel 6).
  function planTime(v) { return typeof v === "string" && TIME_RE.test(v) ? v : PLAN_TIME_DEFAULT; }
  // A kezdés pillanata (helyi idő). A bulinap reggel 6-tól másnap reggel 6-ig tart, ezért a 6 óra előtti időpont az első
  // nap utáni éjszaka (péntek 01:00 = szombat hajnali 1 óra).
  function planStart(from, time) {
    const p = from.split("-").map(Number);
    const hm = planTime(time).split(":").map(Number);
    return new Date(p[0], p[1] - 1, p[2] + (hm[0] < DAY_START_HOUR ? 1 : 0), hm[0], hm[1]);
  }
  // A buli vége: az utolsó bulinap vége (másnap reggel 6).
  function planEnd(to) { const p = to.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2] + 1, DAY_START_HOUR, 0); }
  // „20:00”, éjfél után: „éjjel 01:00” (az első nap éjszakáján)
  function tLabel(time) { const t = planTime(time); return (Number(t.slice(0, 2)) < DAY_START_HOUR ? "éjjel " : "") + t; }
  // „december 12., péntek · 20:00”, több napos bulinál a kezdés az első nap mellett: „… péntek · 20:00 – december 14., vasárnap”
  function whenPlan(from, to, time) {
    const y = calToday().slice(0, 4);
    const wy = from.slice(0, 4) !== y || (to && to.slice(0, 4) !== y);
    let s = dayName(from, wy) + " · " + tLabel(time);
    if (to && to !== from) s += " – " + dayName(to, wy);
    return s;
  }
  function kName(kid) { const k = S.kocsmak.get(kid); return k ? k.name : ""; }
  function goingList(kid, p) {
    const ids = [...p.going];
    const mem = S.kocsma === kid && S.kMembersLoaded ? S.kMembers : null;
    return (mem ? ids.filter(u => mem.has(u)) : ids).sort(byName);
  }
  // Egy nap elemei: saját események (köztük a bejelentett bulik, amelyekre jövök), és a kocsmáim bejelentett
  // bulijai, amelyekre még nem jelentkeztem.
  function calItems(day) {
    const items = [];
    const mine = new Set();
    for (const [id, e] of S.events) {
      if (e.from > day || e.to < day) continue;
      items.push({ kind: e.src === "plan" ? "rsvp" : "ev", id, e, title: e.title, time: e.src === "plan" ? (e.from === day ? planTime(e.time) : null) : e.time });
      if (e.party) mine.add(e.party);
    }
    for (const { kid, p } of allPlans()) {
      if (p.from > day || p.to < day || mine.has(p.code)) continue;
      items.push({ kind: "plan", kid, p, title: p.name, time: p.from === day ? p.time : null });
      mine.add(p.code);
    }
    for (const [code, v] of openPInvites()) {
      if (v.from > day || v.to < day || mine.has(code)) continue;
      items.push({ kind: "inv", code, v, title: v.name, time: v.from === day ? v.time : null });
    }
    items.sort((a, b) => ((a.time || "") < (b.time || "") ? -1 : (a.time || "") > (b.time || "") ? 1 : a.title.localeCompare(b.title, "hu")));
    return items;
  }
  // Napi jelzések egy időszakra: { nap: { ev, party, drink } }
  function calMarks(fromKey, toKey) {
    const out = {};
    const mark = (k, f) => { (out[k] || (out[k] = {}))[f] = true; };
    const each = (from, to, f) => {
      let k = from < fromKey ? fromKey : from;
      const end = to > toKey ? toKey : to;
      for (let i = 0; k <= end && i < 62; i++, k = shiftDay(k, 1)) mark(k, f);
    };
    const mine = new Set();
    for (const e of S.events.values()) { each(e.from, e.to, e.src === "plan" ? "party" : "ev"); if (e.party) mine.add(e.party); }
    for (const { p } of allPlans()) if (!mine.has(p.code)) { each(p.from, p.to, "plan"); mine.add(p.code); }
    for (const [code, v] of openPInvites()) if (!mine.has(code)) each(v.from, v.to, "plan");
    for (const [k, d] of S.days) if (k >= fromKey && k <= toKey && (d.party || CATS.some(c => dayCount(d, c.id) > 0))) mark(k, "drink");
    return out;
  }
  function calSelected() {
    const sel = S.calSel && DAY_RE.test(S.calSel) ? S.calSel : calToday();
    return sel;
  }
  function calSelect(key) {
    S.calSel = key;
    S.calMonth = key.slice(0, 7);
    renderAll();
  }
  function markPlansSeen() {
    let top = 0;
    for (const { p } of allPlans()) if (p.at > top) top = p.at;
    for (const v of S.pinvites.values()) if (v.at > top) top = v.at;
    if (top > plansSeen()) lsSet("masnaplo-plans-seen", JSON.stringify({ uid: S.myId, t: top }));
  }
  function plansSeen() {
    try { const o = JSON.parse(lsGet("masnaplo-plans-seen") || "null"); if (o && o.uid === S.myId) return num(o.t); } catch (e) {}
    return 0;
  }
  // Új bejelentett buli a kocsmáimban, amit még nem láttam a naptárban (jelzőpötty a Naptár gombon).
  function newPlansCount() {
    const seen = plansSeen();
    const t = todayKey();
    let n = 0;
    for (const { p } of allPlans()) if (p.to >= t && p.by !== S.myId && p.at > seen && !p.going.has(S.myId)) n++;
    for (const [, v] of openPInvites()) if (v.at > seen) n++;
    return n;
  }
  function calendarView() {
    const sec = el("section", { class: "view cal" });
    for (const b of banners()) sec.append(b);
    if (S.eventsError || S.plansError) sec.append(banner(RULES_MSG));
    const sel = calSelected();
    const ym = S.calMonth || sel.slice(0, 7);
    sec.append(el("h2", { class: "view-title cond", text: "Naptár" }));
    sec.append(el("div", { class: "cal-actions" },
      el("button", { type: "button", class: "btn small", disabled: !canEdit(), onclick: () => openSheet({ type: "ev", id: null, day: sel >= calToday() ? sel : calToday() }) }, "+ Esemény"),
      el("button", { type: "button", class: "btn small", disabled: !canEdit(), onclick: () => openSheet({ type: "plan", day: sel >= todayKey() ? sel : todayKey() }) }, "Buli bejelentése"),
      el("button", { type: "button", class: "btn secondary small", disabled: !canEdit(), onclick: () => openSheet({ type: "gImport" }) }, "Google Naptár")));
    const seg = el("div", { class: "seg cal-mode", role: "radiogroup", "aria-label": "Nézet" });
    const opt = (val, text) => el("button", { type: "button", class: "seg-btn", role: "radio", "aria-checked": S.calView === val ? "true" : "false",
      onclick: () => { S.calView = val; renderAll(); } }, text);
    seg.append(opt("month", "Hónap"), opt("week", "Hét"));
    sec.append(seg);
    if (S.calView === "week") sec.append(calWeek(sel));
    else {
      sec.append(el("div", { class: "month-nav cal-nav" },
        el("button", { type: "button", class: "icon-btn sm", "aria-label": "Előző hónap", onclick: () => { S.calMonth = shiftMonth(ym, -1); renderAll(); } }, iconSpan(ICON_BACK)),
        el("span", { class: "month-lbl", "aria-live": "polite", text: monthLabel(ym) }),
        el("button", { type: "button", class: "icon-btn sm", "aria-label": "Következő hónap", onclick: () => { S.calMonth = shiftMonth(ym, 1); renderAll(); } }, iconSpan(ICON_NEXT))));
      sec.append(calMonthGrid(ym, sel));
      if (ym !== calToday().slice(0, 7) || sel !== calToday()) {
        sec.append(el("button", { type: "button", class: "link-btn cal-today-btn", onclick: () => calSelect(calToday()) }, "Vissza a mai naphoz"));
      }
      sec.append(calAgenda(sel));
    }
    sec.append(calUpcoming());
    sec.append(el("p", { class: "cal-legend", "aria-hidden": "true" },
      el("span", {}, el("i", { class: "dot d-ev" }), "Esemény"),
      el("span", {}, el("i", { class: "dot d-party" }), "Buli, amire jössz"),
      el("span", {}, el("i", { class: "dot d-plan" }), "Bejelentett buli vagy meghívó"),
      el("span", {}, el("i", { class: "dot d-drink" }), "Napi naplód")));
    sec.append(el("p", { class: "muted small", text: "A naptárad csak te látod. A kocsmádban bejelentett bulikat és azt, hogy ki jön, a kocsma tagjai látják. Bulit bármennyire előre bejelenthetsz." }));
    markPlansSeen();
    return sec;
  }
  function calDots(m) {
    const box = el("span", { class: "cal-dots", "aria-hidden": "true" });
    if (m) for (const f of ["ev", "party", "plan", "drink"]) if (m[f]) box.append(el("i", { class: "dot d-" + f }));
    return box;
  }
  function calMarkText(m) {
    if (!m) return "";
    const t = [];
    if (m.ev) t.push("esemény");
    if (m.party) t.push("buli, amire jössz");
    if (m.plan) t.push("bejelentett buli");
    if (m.drink) t.push("napi napló");
    return t.length ? ": " + t.join(", ") : "";
  }
  function calMonthGrid(ym, sel) {
    const p = ym.split("-").map(Number);
    const first = new Date(p[0], p[1] - 1, 1, 12);
    const lead = (first.getDay() + 6) % 7;
    const n = new Date(p[0], p[1], 0).getDate();
    const fromKey = ym + "-01", toKey = ym + "-" + String(n).padStart(2, "0");
    const marks = calMarks(fromKey, toKey);
    const today = calToday();
    const grid = el("div", { class: "cal-grid" });
    for (const w of WD_SHORT) grid.append(el("span", { class: "cal-wd", "aria-hidden": "true", text: w }));
    for (let i = 0; i < lead; i++) grid.append(el("span", { class: "cal-pad", "aria-hidden": "true" }));
    for (let d = 1; d <= n; d++) {
      const key = ym + "-" + String(d).padStart(2, "0");
      const wd = (lead + d - 1) % 7;
      const cls = "cal-day" + (key === today ? " c-today" : "") + (key === sel ? " c-sel" : "") + (key < today ? " c-past" : "") + (wd >= 5 ? " c-we" : "");
      grid.append(el("button", { type: "button", class: cls, "data-day": key, "aria-pressed": key === sel ? "true" : "false",
        "aria-label": dayName(key) + (key === today ? " (ma)" : "") + calMarkText(marks[key]), onclick: () => calSelect(key) },
        el("span", { class: "cal-num", "aria-hidden": "true", text: String(d) }), calDots(marks[key])));
    }
    return grid;
  }
  function calItemBtn(it, showDay) {
    let sub = "";
    let cls = "cal-item " + (it.kind === "inv" ? "plan" : it.kind);
    const at = (pl) => (pl ? " · " + pl : "");
    if (it.kind === "ev") {
      const e = it.e;
      sub = (e.from !== e.to ? whenText(e.from, e.to) + (e.time ? " · " + e.time : "") : (e.time || "Egész nap")) + at(e.place) + (e.src === "google" ? " · Google Naptár" : "");
      if (showDay && e.from === e.to) sub = whenText(e.from, null, e.time) + at(e.place) + (e.src === "google" ? " · Google Naptár" : "");
    } else if (it.kind === "rsvp") {
      const e = it.e;
      const kp = e.kid ? planFor(e.party) : null;
      sub = "Jössz · " + (e.from !== e.to || showDay ? whenPlan(e.from, e.to, e.time) : tLabel(e.time)) + at(e.place) + (kp ? " · " + kName(kp.kid) + ", " + goingList(kp.kid, kp.p).length + " jön" : "");
    } else if (it.kind === "inv") {
      const v = it.v;
      sub = "Meghívó · " + userName(v.by) + " hív · " + (v.from !== v.to || showDay ? whenPlan(v.from, v.to, v.time) : tLabel(v.time)) + at(v.place);
    } else {
      const p = it.p;
      sub = "Bejelentve · " + kName(it.kid) + " · " + (p.from !== p.to || showDay ? whenPlan(p.from, p.to, p.time) : tLabel(p.time)) + at(p.place) + " · " + goingList(it.kid, p).length + " jön";
    }
    const open = it.kind === "ev" ? () => openSheet({ type: "evInfo", id: it.id })
      : () => openSheet({ type: "planInfo", code: it.kind === "rsvp" ? it.e.party : it.kind === "inv" ? it.code : it.p.code });
    return el("button", { type: "button", class: cls, onclick: open },
      el("span", { class: "ci-bar", "aria-hidden": "true" }),
      el("span", { class: "ci-main" },
        el("span", { class: "ci-title", text: it.title }),
        el("span", { class: "ci-sub", text: sub })),
      iconSpan(ICON_NEXT, "dr-chev"));
  }
  function calDayLine(key) {
    const d = getDay(key);
    if (!d) return null;
    const alc = CATS.filter(c => c.id !== "water").reduce((s, c) => s + dayCount(d, c.id), 0);
    const wat = dayCount(d, "water");
    if (!alc && !wat && !d.party) return null;
    const parts = [];
    if (alc) parts.push(alc + " alkoholos ital");
    if (wat) parts.push(wat + " víz/üdítő");
    if (d.party) parts.push(partyName(d.party));
    return el("button", { type: "button", class: "cal-item daylog", onclick: () => openSheet({ type: "day", day: key }) },
      el("span", { class: "ci-bar", "aria-hidden": "true" }),
      el("span", { class: "ci-main" },
        el("span", { class: "ci-title", text: "Napi napló" }),
        el("span", { class: "ci-sub", text: parts.join(" · ") || "Üres nap" })),
      iconSpan(ICON_NEXT, "dr-chev"));
  }
  function calAgenda(sel) {
    const sec = el("section", { class: "cal-agenda", "aria-live": "polite" });
    const today = calToday();
    sec.append(el("h3", { class: "feed-title cond", text: (sel === today ? "Ma, " : "") + dayName(sel, sel.slice(0, 4) !== today.slice(0, 4)) }));
    const items = calItems(sel);
    const list = el("div", { class: "cal-list" });
    for (const it of items) list.append(calItemBtn(it, false));
    const dl = calDayLine(sel);
    if (dl) list.append(dl);
    if (!list.childNodes.length) list.append(el("p", { class: "muted cal-empty", text: "Erre a napra nincs semmi." }));
    sec.append(list);
    if (canEdit()) {
      const row = el("div", { class: "btn-row cal-day-actions" },
        el("button", { type: "button", class: "btn secondary small", onclick: () => openSheet({ type: "ev", id: null, day: sel }) }, "+ Esemény erre a napra"));
      if (sel >= todayKey()) row.append(el("button", { type: "button", class: "btn secondary small", onclick: () => openSheet({ type: "plan", day: sel }) }, "Buli erre a napra"));
      sec.append(row);
    }
    return sec;
  }
  function calWeek(sel) {
    const start = weekStart(sel);
    const end = shiftDay(start, 6);
    const sec = el("section", { class: "cal-week" });
    const md = (k) => { try { return keyDate(k).toLocaleDateString("hu-HU", { month: "long", day: "numeric" }); } catch (e) { return k; } };
    const label = md(start) + " – " + md(end);
    sec.append(el("div", { class: "month-nav cal-nav" },
      el("button", { type: "button", class: "icon-btn sm", "aria-label": "Előző hét", onclick: () => calSelect(shiftDay(sel, -7)) }, iconSpan(ICON_BACK)),
      el("span", { class: "month-lbl", "aria-live": "polite", text: label }),
      el("button", { type: "button", class: "icon-btn sm", "aria-label": "Következő hét", onclick: () => calSelect(shiftDay(sel, 7)) }, iconSpan(ICON_NEXT))));
    const today = calToday();
    for (let i = 0; i < 7; i++) {
      const key = shiftDay(start, i);
      const row = el("div", { class: "cal-wrow" + (key === today ? " c-today" : "") + (key === sel ? " c-sel" : "") });
      row.append(el("button", { type: "button", class: "cal-wday", "aria-pressed": key === sel ? "true" : "false", onclick: () => { S.calSel = key; S.calMonth = key.slice(0, 7); renderAll(); } },
        el("span", { class: "dr-day cond", text: String(Number(key.slice(8))) }),
        el("span", { class: "dr-wd", text: weekday(key) + (key === today ? " · ma" : "") })));
      const list = el("div", { class: "cal-list" });
      for (const it of calItems(key)) list.append(calItemBtn(it, false));
      const dl = calDayLine(key);
      if (dl) list.append(dl);
      if (!list.childNodes.length) list.append(el("p", { class: "muted cal-empty", text: "–" }));
      row.append(list);
      sec.append(row);
    }
    return sec;
  }
  // Közelgő: események a következő 60 napból, bejelentett bulik bármennyire előre (legfeljebb 10 sor).
  function calUpcoming() {
    const sec = el("section", { class: "cal-up" });
    sec.append(el("h3", { class: "feed-title cond", text: "Közelgő" }));
    // Az események a következő 60 napból, a bulik (amire jössz, bejelentések, meghívók) időbeli korlát nélkül.
    const t = calToday();
    const lim = shiftDay(t, 60);
    const items = [];
    const mine = new Set();
    const pt = (from, time) => (from >= t ? planTime(time) : null);
    for (const [id, e] of S.events) {
      if (e.to < t || (e.src !== "plan" && e.from > lim)) continue;
      items.push({ kind: e.src === "plan" ? "rsvp" : "ev", id, e, title: e.title, time: e.src === "plan" ? pt(e.from, e.time) : e.time, from: e.from < t ? t : e.from });
      if (e.party) mine.add(e.party);
    }
    for (const { kid, p } of allPlans()) {
      if (p.to < t || mine.has(p.code)) continue;
      items.push({ kind: "plan", kid, p, title: p.name, time: pt(p.from, p.time), from: p.from < t ? t : p.from });
      mine.add(p.code);
    }
    for (const [code, v] of openPInvites()) {
      if (mine.has(code)) continue;
      items.push({ kind: "inv", code, v, title: v.name, time: pt(v.from, v.time), from: v.from < t ? t : v.from });
    }
    items.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.time || "") < (b.time || "") ? -1 : 1));
    if (!items.length) {
      sec.append(el("p", { class: "muted", text: S.eventsLoaded ? "A következő két hónapban nincs esemény, és nincs előtted bejelentett buli. Vegyél fel egy eseményt, jelents be egy bulit, vagy importáld a Google Naptáradat." : "Betöltés…" }));
      return sec;
    }
    const list = el("div", { class: "cal-list" });
    for (const it of items.slice(0, 10)) list.append(calItemBtn(it, true));
    sec.append(list);
    return sec;
  }

  /* ---------- naptár: lapok ---------- */
  function evErr(e) {
    if (errCode(e) === "permission-denied") { S.eventsError = true; renderAll(); toast(RULES_MSG); }
    else toast("Nem sikerült menteni. Nézd meg a netet.");
  }
  // Új vagy meglévő saját esemény (a Google-ból importáltat is lehet szerkeszteni: a saját példányod változik).
  function evBody(s) {
    const e = s.id ? S.events.get(s.id) : null;
    const wrap = el("div", { class: "stack form-fit" });
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t) => { msg.textContent = t; msg.classList.add("err"); };
    if (s.id && !e) { wrap.append(el("p", { class: "muted", text: "Ez az esemény már nincs meg." })); return wrap; }
    const title = el("input", { id: "evTitle", class: "field", type: "text", maxlength: EV_TITLE_MAX, autocomplete: "off", placeholder: "pl. Szülinap Annánál" });
    title.value = e ? e.title : "";
    const from = el("input", { id: "evFrom", class: "field", type: "date" });
    from.value = e ? e.from : (s.day || calToday());
    const to = el("input", { id: "evTo", class: "field", type: "date" });
    to.value = e && e.to !== e.from ? e.to : "";
    const time = el("input", { id: "evTime", class: "field", type: "time" });
    time.value = e && e.time ? e.time : "";
    const note = el("textarea", { id: "evNote", class: "field area", maxlength: EV_NOTE_MAX, rows: 3, placeholder: "pl. mit vigyél…" });
    note.value = e ? e.note : "";
    const place = el("input", { id: "evPlace", class: "field", type: "text", maxlength: PLACE_MAX, autocomplete: "off", placeholder: "pl. Anna lakása, Budapest" });
    place.value = e ? e.place : "";
    wrap.append(
      el("label", { class: "lbl", for: "evTitle", text: "Megnevezés" }), title,
      el("div", { class: "two" },
        el("div", {}, el("label", { class: "lbl", for: "evFrom", text: "Nap" }), from),
        el("div", {}, el("label", { class: "lbl", for: "evTime", text: "Időpont" }), time)),
      el("label", { class: "lbl", for: "evTo", text: "Utolsó nap (ha több napos)" }), to,
      el("label", { class: "lbl", for: "evPlace", text: "Helyszín" }), place,
      el("label", { class: "lbl", for: "evNote", text: "Megjegyzés" }), note,
      el("p", { class: "hint", text: "Csak a megnevezés és a nap kötelező." }));
    const btn = el("button", { type: "button", class: "btn wide" }, e ? "Mentés" : "Hozzáadás");
    btn.addEventListener("click", () => {
      const t = cleanLine(title.value, EV_TITLE_MAX);
      const f = from.value;
      const l = to.value || f;
      const tm = time.value || null;
      if (!t) { say("Adj meg egy megnevezést."); title.focus(); return; }
      if (!DAY_RE.test(f)) { say("Add meg a napot."); return; }
      if (!DAY_RE.test(l) || l < f) { say("Az utolsó nap nem lehet korábban, mint az első."); return; }
      if (daySpan(f, l) > EV_SPAN_MAX) { say("Egy esemény legfeljebb " + EV_SPAN_MAX + " napos lehet."); return; }
      if (tm && !TIME_RE.test(tm)) { say("Az időpont formája: óó:pp."); return; }
      if (!canEdit() || typeof S.backend.saveEvent !== "function") { say("Most nem lehet menteni."); return; }
      const now = Date.now();
      const data = { title: t, from: f, to: l, time: tm, note: cleanText(note.value, EV_NOTE_MAX), place: cleanLine(place.value, PLACE_MAX), src: e ? e.src : "app", party: null, kid: null,
        createdAt: e && e.createdAt ? e.createdAt : now, updatedAt: now };
      let r;
      try { r = S.backend.saveEvent(s.id || null, data); } catch (err) { evErr(err); return; }
      Promise.resolve(r && r.done).catch(evErr);
      S.events.set(r.id, sanitizeEvent(data));
      S.calSel = f;
      S.calMonth = f.slice(0, 7);
      closeSheet();
      renderAll();
      toast(e ? "Elmentve." : "Bekerült a naptáradba: " + t);
    });
    title.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); btn.click(); } });
    wrap.append(btn, msg);
    if (e) wrap.append(el("button", { type: "button", class: "btn danger wide", onclick: () => deleteEventAsk(s.id) }, "Törlés"));
    return wrap;
  }
  function deleteEventAsk(id) {
    const e = S.events.get(id);
    if (!e) return;
    confirmSheet("Törlöd ezt az eseményt a naptáradból: „" + e.title + "”?" + (e.src === "google" ? " (A Google Naptáradban megmarad.)" : ""), "Törlöm", () => {
      S.events.delete(id);
      renderAll();
      Promise.resolve().then(() => S.backend.deleteEvent(id)).catch(evErr);
      toast("Az esemény törölve.");
    });
  }
  function evInfoBody(s) {
    const e = S.events.get(s.id);
    const wrap = el("div", { class: "stack ev-info" });
    if (!e) { wrap.append(el("p", { class: "muted", text: "Ez az esemény már nincs meg." })); return wrap; }
    wrap.append(el("p", { class: "ev-when", text: e.src === "plan" ? whenPlan(e.from, e.to, e.time) : whenText(e.from, e.to, e.time) }));
    if (e.place) wrap.append(placeLine(e.place));
    if (e.note) wrap.append(el("p", { class: "gi-desc", text: e.note }));
    wrap.append(el("p", { class: "muted small", text: e.src === "google" ? "A Google Naptáradból importálva. Ha ott módosítod, importáld újra, és ez is frissül." : "Saját esemény: csak te látod." }));
    if (canEdit()) {
      wrap.append(el("div", { class: "btn-row" },
        el("button", { type: "button", class: "btn secondary", onclick: () => openSheet({ type: "ev", id: s.id, back: { type: "evInfo", id: s.id } }) }, "Szerkesztés"),
        el("button", { type: "button", class: "btn danger", onclick: () => deleteEventAsk(s.id) }, "Törlés")));
    }
    return wrap;
  }

  // Buli bejelentése (vagy a bejelentő módosítja). s.code: módosítás; s.day: az első nap javaslata; s.kid: a kocsma javaslata.
  function planBody(s) {
    const editing = !!s.code;
    const wrap = el("div", { class: "stack form-fit" });
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t) => { msg.textContent = t; msg.classList.add("err"); };
    const cur = editing ? s.info : null;
    const name = el("input", { id: "planName", class: "field", type: "text", maxlength: PARTY_NAME_MAX, autocomplete: "off", placeholder: "pl. Szilveszter 2026" });
    name.value = cur ? cur.name : "";
    const t0 = todayKey();
    // Előre bármennyire be lehet jelenteni (a 9999 csak a dátummező évszámát tartja négyjegyűnek).
    const from = el("input", { id: "planFrom", class: "field", type: "date", min: t0, max: "9999-12-31" });
    from.value = cur ? cur.from : (s.day && DAY_RE.test(s.day) && s.day >= t0 ? s.day : t0);
    const to = el("input", { id: "planTo", class: "field", type: "date", min: t0, max: "9999-12-31" });
    to.value = cur && cur.to !== cur.from ? cur.to : "";
    const time = el("input", { id: "planTime", class: "field", type: "time" });
    time.value = cur ? planTime(cur.time) : PLAN_TIME_DEFAULT;
    const place = el("input", { id: "planPlace", class: "field", type: "text", maxlength: PLACE_MAX, autocomplete: "off", placeholder: "pl. Sárga Rózsa, Budapest" });
    place.value = cur ? cur.place || "" : "";
    wrap.append(
      el("label", { class: "lbl", for: "planName", text: "A buli neve" }), name,
      el("div", { class: "two" },
        el("div", {}, el("label", { class: "lbl", for: "planFrom", text: "Első nap" }), from),
        el("div", {}, el("label", { class: "lbl", for: "planTo", text: "Utolsó nap" }), to)),
      el("div", { class: "two" },
        el("div", {}, el("label", { class: "lbl", for: "planTime", text: "Kezdés" }), time),
        el("div", {})),
      el("p", { class: "hint", text: "Bármennyire előre bejelenthetsz. Az utolsó napot csak több napos bulinál add meg (egy buli legfeljebb " + PLAN_SPAN_MAX + " napos). Ha nem adsz meg kezdést, reggel 6:00; a 6 óra előtti időpont az első nap utáni éjszakát jelenti (péntek 01:00 = szombat hajnal)." }),
      el("label", { class: "lbl", for: "planPlace", text: "Helyszín (nem kötelező)" }), place);
    // Kocsma: a tagok látják, és egy koppintással jelezhetik, hogy jönnek. Enélkül meghívó linkkel lehet szólni.
    let kid = editing ? (cur.kid || null) : (s.kid !== undefined ? s.kid : (S.kocsma || null));
    if (kid && !S.kocsmak.has(kid) && !editing) kid = null;
    if (editing) {
      wrap.append(el("p", { class: "muted small", text: cur.kid ? "Kocsma: " + (kName(cur.kid) || "egy korábbi kocsmád") : "Meghívó linkkel" }));
    } else {
      const opts = [[null, "Egyik kocsmában sem (meghívó linkkel szólok)"], ...kocsmaList().map(([id, k]) => [id, k.name])];
      const box = el("div", { class: "radio-list", role: "radiogroup", "aria-label": "Hol jelented be?" });
      const draw = () => {
        box.replaceChildren(...opts.map(([id, label]) => el("button", { type: "button", class: "radio-row", role: "radio", "aria-checked": kid === id ? "true" : "false",
          onclick: () => { kid = id; draw(); } }, el("span", { class: "radio-dot", "aria-hidden": "true" }), el("span", { text: label }))));
      };
      draw();
      wrap.append(el("span", { class: "lbl", text: "Hol jelented be?" }), box,
        el("p", { class: "hint", text: "Kocsmában a tagok a Kocsma fülön és a naptárukban látják, és egy koppintással jelezhetik, hogy jönnek. Bárkit meghívhatsz linkkel is." }));
    }
    wrap.append(el("p", { class: "hint", text: "Aki jön, annak a kezdéskor a napja magától ehhez a bulihoz kerül, amikor megnyitja az appot (ha akkor még nincs másik buliban)." + (pushConfigured() ? " Aki bekapcsolta az emlékeztetőt, a kezdés előtt értesítést is kap." : "") }));
    const btn = el("button", { type: "button", class: "btn wide" }, editing ? "Mentés" : "Bejelentés");
    btn.addEventListener("click", async () => {
      const f = from.value;
      const l = to.value || f;
      const nm = cleanPartyName(name.value) || defaultPartyName(DAY_RE.test(f) ? f : t0);
      if (!DAY_RE.test(f)) { say("Add meg az első napot."); return; }
      if (f < t0 && !(editing && f === cur.from)) { say("Az első nap nem lehet a múltban."); return; }
      if (!DAY_RE.test(l) || l < f) { say("Az utolsó nap nem lehet korábban, mint az első."); return; }
      if (daySpan(f, l) > PLAN_SPAN_MAX) { say("Egy buli legfeljebb " + PLAN_SPAN_MAX + " napos lehet."); return; }
      // üresen hagyva reggel 6 (a bulinap kezdete)
      const tm = String(time.value || "").trim().slice(0, 5) || PLAN_TIME_DEFAULT;
      if (!TIME_RE.test(tm)) { say("A kezdés formája: óó:pp (pl. 20:00)."); return; }
      const pl = cleanLine(place.value, PLACE_MAX);
      if (!canEdit() || typeof S.backend.announceParty !== "function") { say("Most nem lehet menteni."); return; }
      btn.disabled = true;
      msg.textContent = "Mentés…";
      msg.classList.remove("err");
      try {
        if (editing) {
          await S.backend.updatePlan({ code: s.code, name: nm, from: f, to: l, time: tm, kid: cur.kid || null, place: pl });
          partyNames.set(s.code, nm);
          toast("A bejelentés módosítva.");
          if (S.sheet === s) openSheet({ type: "planInfo", code: s.code });
        } else {
          const code = newPartyCode();
          partyNames.set(code, nm);
          await S.backend.announceParty({ code, name: nm, from: f, to: l, time: tm, kid: kid && S.kocsmak.has(kid) ? kid : null, place: pl, createdAt: dayNoon(f) });
          S.calSel = f;
          S.calMonth = f.slice(0, 7);
          toast(kid ? "Bejelentve a(z) „" + kName(kid) + "” kocsmában." : "Bejelentve. Hívd meg a barátaidat, vagy küldd el a meghívó linket.");
          // (ha közben bezárta a lapot, nem nyitunk rá újat)
          if (S.sheet === s) openSheet({ type: "planInfo", code });
          scheduleAutoStart();
        }
        renderAll();
      } catch (e) {
        console.error(e);
        btn.disabled = false;
        say(errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült menteni. Nézd meg a netet.");
      }
    });
    wrap.append(btn, msg);
    return wrap;
  }
  // Egy bejelentett buli adatai: a kocsmában lévő bejelentésből, ha van, különben a buli dokumentumából (a szerverről).
  async function planInfoData(code) {
    const kp = planFor(code);
    const ev = rsvpEvent(code);
    const inv = S.pinvites.get(code) || null;
    let meta = null, metaOk = false;
    try { meta = await S.backend.getPartyMeta(code); metaOk = true; } catch (e) {}
    const pl = planOfMeta(meta);
    const name = (kp && kp.p.name) || (meta && typeof meta.name === "string" && cleanPartyName(meta.name)) || (ev && ev.title) || (inv && inv.name) || partyName(code);
    if (kp) return { code, name, from: kp.p.from, to: kp.p.to, time: kp.p.time, by: kp.p.by, kid: kp.kid, going: kp.p.going, place: kp.p.place || "", exists: true, ev, inv };
    if (pl) return { code, name, from: pl.from, to: pl.to, time: pl.time, by: pl.by, kid: pl.kid, going: null, place: pl.place || "", exists: true, ev, inv };
    if (!metaOk && inv) return { code, name, from: inv.from, to: inv.to, time: inv.time, by: "", kid: null, going: null, place: inv.place, exists: true, ev, inv, offline: true };
    return { code, name, from: ev ? ev.from : null, to: ev ? ev.to : null, time: planTime(ev && ev.time), by: "", kid: ev ? ev.kid : null, going: null, place: ev ? ev.place : "", exists: false, unknown: !metaOk, ev, inv };
  }
  // Időpont a naptárfájlok és a Google Naptár formájában (UTC): 20261212T190000Z
  function utcStamp(dt) { return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  // „Hozzáadás a Google Naptárhoz”: a Google Naptár kitöltött esemény-oldala, a kezdéstől az utolsó bulinap végéig
  // (másnap reggel 6). Engedély nem kell hozzá: a Google-ben a felhasználó maga menti el.
  function gcalLink(d) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE");
    u.searchParams.set("text", d.name);
    u.searchParams.set("dates", utcStamp(planStart(d.from, d.time)) + "/" + utcStamp(planEnd(d.to)));
    u.searchParams.set("details", "Másnapló: " + inviteUrl(d.code));
    if (d.place) u.searchParams.set("location", d.place);
    return u.toString();
  }
  // Naptárfájl (.ics, RFC 5545) az Apple Naptárhoz és a többi naptárhoz: a telefon menti le, a naptár nyitja meg.
  // Nem megy át szerveren: a fájl tartalma a link maga.
  function icsText(d) {
    const esc = (v) => String(v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const url = inviteUrl(d.code);
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Masnaplo//Masnaplo//HU", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      "UID:" + d.code + "@masnaplo", "DTSTAMP:" + utcStamp(new Date()),
      "DTSTART:" + utcStamp(planStart(d.from, d.time)), "DTEND:" + utcStamp(planEnd(d.to)), "SUMMARY:" + esc(d.name)];
    if (d.place) lines.push("LOCATION:" + esc(d.place));
    lines.push("DESCRIPTION:" + esc("Másnapló: " + url), "URL:" + url, "END:VEVENT", "END:VCALENDAR");
    return lines.map(icsFold).join("\r\n") + "\r\n";
  }
  // A 75 bájtnál hosszabb sorok tördelése (a folytatósor szóközzel kezdődik; ékezetes betűt nem vág ketté).
  function icsFold(line) {
    const enc = new TextEncoder();
    let out = "", n = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (n + b > 75) { out += "\r\n "; n = 1; }
      out += ch;
      n += b;
    }
    return out;
  }
  function icsLink(d, cls, label) {
    const file = (cleanPartyName(d.name).replace(/[^\p{L}\p{N} _-]+/gu, "").replace(/\s+/g, " ").trim().slice(0, 40) || "buli") + ".ics";
    return el("a", { class: cls, href: "data:text/calendar;charset=utf-8," + encodeURIComponent(icsText(d)), download: file }, label);
  }
  // „Megnyitás a térképen”: a Google Térkép keresője a helyszín szövegével (telefonon a Térkép appban nyílik meg).
  function mapsLink(place) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place); }
  function placeLine(place) {
    return el("p", { class: "ev-place" }, "Helyszín: " + place + " ",
      el("a", { class: "map-link", href: mapsLink(place), target: "_blank", rel: "noopener" }, "Megnyitás a térképen"));
  }
  function planInfoBody(s) {
    const box = el("div", { class: "stack plan-info" }, el("p", { class: "muted", text: "Betöltés…" }));
    planInfoData(s.code).then((d) => {
      if (!S.sheet || S.sheet !== s) return;
      $("#sheetTitle").textContent = d.name;
      box.replaceChildren(...planInfoParts(d, s));
    });
    return box;
  }
  function planInfoParts(d, s) {
    const out = [];
    const t = todayKey();
    const going = !!d.ev;
    if (!d.exists) {
      out.push(el("p", { class: "note", text: d.unknown ? "Most nem érem el a szervert. Nézd meg a netet, és próbáld újra." : "Ezt a bulit lemondták, vagy már nincs meg." }));
      if (d.ev) out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => {
        S.events.delete("p_" + d.code); renderAll(); closeSheet();
        Promise.resolve().then(() => S.backend.deleteEvent("p_" + d.code)).catch(evErr);
      } }, "Eltávolítás a naptáramból"));
      if (d.inv && !d.unknown) out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => declinePInvite(d.code, true) }, "A meghívó eltávolítása"));
      return out;
    }
    out.push(el("p", { class: "eyebrow", text: d.inv && !going ? "Meghívó egy buliba" : "Bejelentett buli" }));
    out.push(el("p", { class: "ev-when", text: whenPlan(d.from, d.to, d.time) }));
    if (d.place) out.push(placeLine(d.place));
    const facts = el("dl", { class: "gi-meta" });
    if (!d.offline) facts.append(el("dt", { text: "Bejelentve" }), el("dd", { text: d.kid ? (kName(d.kid) ? "a(z) „" + kName(d.kid) + "” kocsmában" : "egy kocsmában") : "meghívó linkkel" }));
    if (d.by) facts.append(el("dt", { text: "Bejelentette" }), el("dd", { text: d.by === S.myId ? "te" : userName(d.by) }));
    if (d.inv && d.inv.by !== d.by) facts.append(el("dt", { text: "Meghívott" }), el("dd", { text: userName(d.inv.by) }));
    if (d.going) {
      const names = goingList(d.kid, { going: d.going }).map(u => (u === S.myId ? "te" : userName(u)));
      facts.append(el("dt", { text: "Jönnek" }), el("dd", { text: names.length ? names.length + " fő: " + names.join(", ") : "még senki" }));
    }
    out.push(facts);
    out.push(el("p", { class: "vote-result" + (going ? "" : " muted"), text: going ? "Ott leszel. A kezdéskor (" + tLabel(d.time) + ") a napod magától ehhez a bulihoz kerül." : (d.inv ? userName(d.inv.by) + " meghívott. Még nem válaszoltál." : "Még nem jelezted, hogy jössz.") }));
    const ended = d.to < t;
    if (going && pushConfigured() && planStart(d.from, d.time).getTime() > Date.now()) {
      const mine = pushMine();
      if (mine) out.push(el("p", { class: "muted small push-note", text: "Emlékeztetőt kapsz " + leadText(mine) + " a kezdés előtt (ezen a telefonon)." }));
      else if (pushSupport() === "ok" && S.push.loaded && canEdit()) {
        out.push(el("button", { type: "button", class: "btn secondary wide push-on", disabled: S.push.busy, onclick: () => enablePush(PUSH_LEAD_DEFAULT, s) }, "Emlékeztető 1 órával a kezdés előtt"));
      }
    }
    if (canEdit() && !ended) {
      out.push(el("button", { type: "button", class: going ? "btn secondary wide" : "btn wide", onclick: () => setGoing(d, !going, s) }, going ? "Mégsem jövök" : "Jövök"));
      if (d.inv && !going) out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => declinePInvite(d.code, true) }, "Nem megyek"));
      if (d.from <= t && t <= d.to && todayParty() !== d.code) {
        out.push(el("button", { type: "button", class: "btn wide", onclick: () => joinPlanToday(d) }, "Ma ott vagyok: csatlakozom most"));
      }
    }
    if (myPartyDays(d.code).length) out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => { closeSheet(); openParty(d.code); } }, "A buli megnyitása"));
    if (!ended) {
      if (canEdit() && S.friends.size) out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => openSheet({ type: "pInvite", code: d.code, info: d, back: { type: "planInfo", code: d.code } }) }, "Barát meghívása"));
      out.push(el("button", { type: "button", class: "btn secondary wide", onclick: () => invitePlan(d) }, "Meghívás linkkel"));
      out.push(el("div", { class: "btn-row cal-adds" },
        el("a", { class: "btn secondary gcal-link", href: gcalLink(d), target: "_blank", rel: "noopener" }, "Google Naptárba"),
        icsLink(d, "btn secondary ics-link", "Apple Naptárba (.ics)")));
    }
    if (d.by === S.myId && canEdit() && !ended) {
      out.push(el("div", { class: "btn-row" },
        el("button", { type: "button", class: "btn secondary", onclick: () => openSheet({ type: "plan", code: d.code, info: d, back: { type: "planInfo", code: d.code } }) }, "Módosítás"),
        el("button", { type: "button", class: "btn danger", onclick: () => cancelPlanAsk(d) }, "Lemondás")));
    } else if (d.kid && S.kocsmak.has(d.kid) && S.kocsmak.get(d.kid).owner === S.myId && canEdit()) {
      out.push(el("button", { type: "button", class: "link-btn", onclick: () => confirmSheet("Törlöd ezt a bejelentést a kocsmából (alapítóként)? A bulit ez nem törli, és akik jönnek, azoknak a naptárában megmarad.", "Törlöm",
        () => { Promise.resolve().then(() => S.backend.deleteKPlan(d.kid, d.code)).then(() => toast("A bejelentés törölve.")).catch(evErr); }) }, "A bejelentés törlése a kocsmából (alapító)"));
    }
    out.push(el("p", { class: "muted small", text: (d.kid ? "A bejelentést és azt, hogy ki jön, a kocsma tagjai látják." : "Akinek elküldöd a linket, az látja a buli nevét, időpontját és helyszínét, és jelezheti, hogy jön.") + " A Google Naptár gomb a Google oldalát nyitja meg kitöltve, ott te mented el; az Apple Naptár gomb naptárfájlt ment a telefonodra (más naptár is megnyitja)." }));
    return out;
  }
  // Bulimeghívó elutasítása (vagy egyszerűen eltüntetése).
  function declinePInvite(code, fromSheet) {
    const v = S.pinvites.get(code);
    S.pinvites.delete(code);
    if (fromSheet) closeSheet();
    renderAll();
    Promise.resolve().then(() => S.backend.dismissPInvite(code)).catch(() => {});
    if (v) toast("Elutasítva: „" + v.name + "”.");
  }
  // Barát meghívása egy bejelentett bulira (a barát a Kocsma fülön és a naptárában látja, egy koppintással jön).
  function pInviteBody(s) {
    const d = s.info;
    const wrap = el("div", { class: "settings" });
    wrap.append(el("p", { class: "muted", text: "„" + d.name + "”, " + whenPlan(d.from, d.to, d.time) + ". Kit hívsz meg? A barátod a Kocsma fülön és a naptárában látja a meghívót." }));
    const friends = [...S.friends.keys()].sort(byName);
    if (!friends.length) { wrap.append(el("p", { class: "muted", text: "Még nincs barátod. A Profil fülön jelölhetsz barátot." })); return wrap; }
    const ul = el("ul", { class: "party-list" });
    for (const fid of friends) {
      const comes = d.going && d.going.has(fid);
      const sent = S.pinvSent.has(d.code + "|" + fid);
      const right = comes ? el("span", { class: "gc-tag on", text: "Jön" })
        : sent ? el("span", { class: "gc-tag", text: "Elküldve" })
        : el("button", { type: "button", class: "btn small", disabled: !canEdit(), onclick: async (ev) => {
          ev.currentTarget.disabled = true;
          try {
            await S.backend.sendPInvite(fid, d.code, { name: d.name, from: d.from, to: d.to, time: planTime(d.time), place: d.place || "" });
            S.pinvSent.add(d.code + "|" + fid);
            toast("Meghívó elküldve " + userName(fid) + " számára.");
          } catch (e) {
            console.error(e);
            toast(errCode(e) === "permission-denied" ? "Nem sikerült: lehet, hogy már kapott meghívót erre a bulira, vagy már nem vagytok barátok." : "Nem sikerült. Nézd meg a netet.");
          }
          if (S.sheet === s) openSheet(Object.assign({}, s));
        } }, "Meghívom");
      ul.append(el("li", { class: "party-item" },
        el("span", { class: "party-open f-static" }, avatar(fid, userName(fid)), el("span", { class: "pi-name", text: userName(fid) })), right));
    }
    wrap.append(ul);
    return wrap;
  }
  async function setGoing(d, on, s) {
    if (!canEdit() || typeof S.backend.rsvp !== "function") return;
    const now = Date.now();
    const kid = d.kid && S.kocsmak.has(d.kid) ? d.kid : null;
    const ev = { title: d.name, from: d.from, to: d.to, time: planTime(d.time), note: "", place: d.place || "", src: "plan", party: d.code, kid, createdAt: now, updatedAt: now };
    try {
      await S.backend.rsvp(d.code, kid, on, ev);
      if (on) S.events.set("p_" + d.code, sanitizeEvent(ev)); else S.events.delete("p_" + d.code);
      S.pinvites.delete(d.code);
      const kp = kid ? S.kPlans.get(kid) : null;
      const p = kp && kp.map.get(d.code);
      if (p) { if (on) p.going.add(S.myId); else p.going.delete(S.myId); }
      toast(on ? "Bekerült a naptáradba: „" + d.name + "”." : "Kivettem a naptáradból.");
      if (on) scheduleAutoStart();
      renderAll();
      if (s && S.sheet === s) openSheet(Object.assign({}, s));
    } catch (e) {
      console.error(e);
      toast(errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült menteni. Nézd meg a netet.");
    }
  }
  // Ma van a buli, és most csatlakozom (a mai napom ide kerül; ha még nem jeleztem, a „jövök” is).
  async function joinPlanToday(d) {
    const cur = todayParty();
    const go = async () => {
      if (!d.ev && typeof S.backend.rsvp === "function") {
        const now = Date.now();
        const kid = d.kid && S.kocsmak.has(d.kid) ? d.kid : null;
        const ev = { title: d.name, from: d.from, to: d.to, time: planTime(d.time), note: "", place: d.place || "", src: "plan", party: d.code, kid, createdAt: now, updatedAt: now };
        try { await S.backend.rsvp(d.code, kid, true, ev); S.events.set("p_" + d.code, sanitizeEvent(ev)); S.pinvites.delete(d.code); } catch (e) { console.error(e); }
      }
      const done = autoLoad(); done[todayKey()] = d.code; autoSave(done);
      if (await assignDay(todayKey(), d.code)) {
        closeSheet();
        S.tab = "kocsma"; S.partyOpen = null; S.person = null;
        renderAll();
        window.scrollTo(0, 0);
        toast("A mai napod a(z) „" + d.name + "” bulihoz került.");
      }
    };
    if (cur && cur !== d.code) {
      openSheet({ type: "confirm", title: "Bejelentett buli", safe: true, label: "Átteszem",
        text: "A mai napod most a(z) „" + partyName(cur) + "” bulihoz tartozik. Átkerül ide: „" + d.name + "”.", action: go });
    } else go();
  }
  function cancelPlanAsk(d) {
    confirmSheet("Lemondod a(z) „" + d.name + "” bulit? A bejelentés eltűnik" + (d.kid ? " a kocsmából" : "") + " és a naptárakból (akik jönnek, a következő megnyitáskor látják, hogy elmaradt). A buli neve és a már hozzá rendelt napok megmaradnak.", "Lemondom", async () => {
      try {
        await S.backend.cancelPlan(d.code, d.kid && S.kocsmak.has(d.kid) ? d.kid : null);
        S.events.delete("p_" + d.code);
        renderAll();
        toast("A buli lemondva.");
      } catch (e) {
        console.error(e);
        toast(errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült. Nézd meg a netet.");
      }
    });
  }
  async function invitePlan(d) {
    const url = inviteUrl(d.code);
    const text = "Buli: „" + d.name + "”, " + whenPlan(d.from, d.to, d.time) + (d.place ? ", " + d.place : "") + ". Jelezd az appban, ha jössz!";
    if (navigator.share) {
      try { await navigator.share({ title: "Másnapló", text, url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(text + " " + url); toast("Meghívó kimásolva, küldd el a barátaidnak."); }
    catch (e) { toast("A meghívó link: " + url); }
  }

  /* ---------- Google Naptár importálása ----------
     A Google Identity Services csak ennél a lapnál töltődik be. A hozzáférés (csak olvasás) a telefon memóriájában marad,
     sehova nem mentjük; a kiválasztott események címét, napját és időpontját másoljuk át a saját naptáradba. */
  function googleClientId() {
    const v = window.MASNAPLO_GOOGLE_CLIENT_ID;
    return typeof v === "string" && /^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$/.test(v.trim()) ? v.trim() : "";
  }
  let gisLoading = null;
  function loadGis() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
    if (!gisLoading) {
      gisLoading = new Promise((resolve, reject) => {
        const sc = document.createElement("script");
        sc.src = GIS_SRC;
        sc.async = true;
        sc.onload = () => (window.google && window.google.accounts && window.google.accounts.oauth2 ? resolve() : reject(new Error("gis")));
        sc.onerror = () => reject(new Error("gis"));
        document.head.append(sc);
      }).catch((e) => { gisLoading = null; throw e; });
    }
    return gisLoading;
  }
  function gToken() { return S.gcal && S.gcal.exp > Date.now() + 30000 ? S.gcal.token : null; }
  async function gFetch(path, params) {
    const u = new URL(GCAL_API + path);
    for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
    const r = await fetch(u.toString(), { headers: { Authorization: "Bearer " + gToken() } });
    if (r.status === 401 || r.status === 403) { S.gcal = null; const e = new Error("gauth"); e.code = "gauth"; throw e; }
    if (!r.ok) { const e = new Error("gapi " + r.status); e.code = "gapi"; throw e; }
    return r.json();
  }
  // Egy Google-esemény a saját naptárunk formájában (egész napos: a záró nap a Google-ben kizáró).
  function gEventLocal(ev) {
    const s = ev && ev.start ? ev.start : {}, en = ev && ev.end ? ev.end : {};
    let from, to, time = null;
    if (typeof s.date === "string" && DAY_RE.test(s.date)) {
      from = s.date;
      to = typeof en.date === "string" && DAY_RE.test(en.date) ? shiftDay(en.date, -1) : from;
    } else if (typeof s.dateTime === "string") {
      const sd = new Date(s.dateTime);
      if (isNaN(sd.getTime())) return null;
      from = keyOf(sd);
      time = String(sd.getHours()).padStart(2, "0") + ":" + String(sd.getMinutes()).padStart(2, "0");
      const ed = typeof en.dateTime === "string" ? new Date(en.dateTime) : sd;
      to = isNaN(ed.getTime()) ? from : keyOf(new Date(Math.max(sd.getTime(), ed.getTime() - 1)));
    } else return null;
    if (!to || to < from) to = from;
    if (daySpan(from, to) > EV_SPAN_MAX) to = shiftDay(from, EV_SPAN_MAX - 1);
    return { title: cleanLine(typeof ev.summary === "string" ? ev.summary : "", EV_TITLE_MAX) || "(Nincs cím)", from, to, time };
  }
  async function gEventId(calId, evId) {
    const data = new TextEncoder().encode(calId + "|" + evId);
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
    return "g_" + Array.from(h.slice(0, 16), b => b.toString(16).padStart(2, "0")).join("");
  }
  function gImportBody() {
    const wrap = el("div", { class: "stack gimport" });
    const cid = googleClientId();
    if (!cid) {
      wrap.append(el("p", { class: "note", text: "A Google Naptár-import még nincs bekapcsolva ebben az appban: ehhez az üzemeltetőnek egyszer be kell állítania egy Google-bejelentkezési azonosítót (OAuth kliens)." }));
      if (S.isOwner) wrap.append(el("p", { class: "muted small", text: "Tulajdonosként: a README „Google Naptár-import beállítása” része lépésről lépésre leírja. A kapott azonosítót a config.js MASNAPLO_GOOGLE_CLIENT_ID sorába kell írni." }));
      wrap.append(el("p", { class: "muted small", text: "Addig az eseményeidet kézzel is felveheted a „+ Esemény” gombbal." }));
      return wrap;
    }
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const area = el("div", { class: "stack" });
    wrap.append(
      el("p", { text: "A Google Naptáradból kiválaszthatod, mely események kerüljenek a Másnapló naptáradba (az elmúlt " + GCAL_PAST + " napból és a következő fél évből)." }),
      el("ul", { class: "soon-list" },
        el("li", { text: "Az app csak olvasni kér, és csak most, amikor importálsz. A Google-hozzáférést nem mentjük el." }),
        el("li", { text: "Csak a kiválasztott események címe, napja és időpontja kerül át; a leírás, a helyszín és a résztvevők nem." }),
        el("li", { text: "Az importált eseményeket csak te látod. Ha újra importálod, a már átvettek frissülnek." })),
      area, msg);
    let tokenClient = null;
    const connect = el("button", { type: "button", class: "btn wide", disabled: true }, "Csatlakozás a Google Naptárhoz");
    const prep = () => {
      say("A Google-belépés betöltése…");
      loadGis().then(() => {
        tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: cid, scope: GCAL_SCOPE, prompt: "",
          callback: (resp) => {
            if (!resp || resp.error || !resp.access_token) { say("A Google nem adott hozzáférést." + (resp && resp.error ? " (" + resp.error + ")" : ""), true); return; }
            const okScope = typeof window.google.accounts.oauth2.hasGrantedAllScopes !== "function" || window.google.accounts.oauth2.hasGrantedAllScopes(resp, GCAL_SCOPE);
            if (!okScope) { say("A naptár olvasásához hozzá kell járulnod. Próbáld újra, és pipáld be a naptár olvasását.", true); return; }
            S.gcal = { token: resp.access_token, exp: Date.now() + (Number(resp.expires_in) || 3600) * 1000 };
            gLoad(area, say);
          },
          error_callback: (err) => { say(err && err.type === "popup_closed" ? "Bezártad a Google ablakát." : "A Google-belépés nem sikerült. Ha a böngésző letiltotta a felugró ablakot, engedélyezd.", true); },
        });
        connect.disabled = false;
        say("");
      }).catch(() => say("Nem sikerült betölteni a Google-belépést. Nézd meg a netet, és nyisd meg újra ezt a lapot.", true));
    };
    connect.addEventListener("click", () => { if (tokenClient) { say("Várakozás a Google-re…"); tokenClient.requestAccessToken(); } });
    if (gToken()) gLoad(area, say);
    else { area.append(connect); prep(); }
    wrap.append(el("p", { class: "muted small", text: "A Google-hozzáférést bármikor visszavonhatod a Google-fiókodban (myaccount.google.com → Biztonság → Harmadik féltől származó alkalmazások)." }));
    return wrap;
  }
  async function gLoad(area, say) {
    area.replaceChildren(el("p", { class: "muted", text: "A naptáraid betöltése…" }));
    say("");
    try {
      const cals = await gFetch("users/me/calendarList", { minAccessRole: "reader", maxResults: "50" });
      const list = (Array.isArray(cals.items) ? cals.items : []).filter(c => c && typeof c.id === "string" && c.selected !== false && !c.deleted);
      const t = calToday();
      const timeMin = keyDate(shiftDay(t, -GCAL_PAST)); timeMin.setHours(0, 0, 0, 0);
      const timeMax = keyDate(shiftDay(t, GCAL_AHEAD)); timeMax.setHours(23, 59, 59, 0);
      const rows = [];
      for (const c of list.slice(0, 20)) {
        const r = await gFetch("calendars/" + encodeURIComponent(c.id) + "/events", {
          timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), singleEvents: "true", orderBy: "startTime", maxResults: "250",
        });
        for (const ev of Array.isArray(r.items) ? r.items : []) {
          if (!ev || typeof ev.id !== "string" || ev.status === "cancelled") continue;
          const loc = gEventLocal(ev);
          if (!loc) continue;
          rows.push({ id: await gEventId(c.id, ev.id), cal: cleanLine(c.summaryOverride || c.summary || "", 60), ...loc });
        }
        if (rows.length >= 400) break;
      }
      rows.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.time || "") < (b.time || "") ? -1 : 1));
      gPick(area, rows.slice(0, 400), say, list.length > 1);
    } catch (e) {
      console.error(e);
      if (e && e.code === "gauth") {
        area.replaceChildren(el("button", { type: "button", class: "btn wide", onclick: () => openSheet({ type: "gImport" }) }, "Újracsatlakozás"));
        say("Lejárt vagy visszavonták a Google-hozzáférést. Csatlakozz újra.", true);
      } else {
        area.replaceChildren();
        say("Nem sikerült lekérni a Google Naptárat. Nézd meg a netet, és próbáld újra.", true);
      }
    }
  }
  function gPick(area, rows, say, multi) {
    if (!rows.length) { area.replaceChildren(el("p", { class: "muted", text: "Ebben az időszakban nincs esemény a Google Naptáradban." })); return; }
    const chosen = new Set();
    const list = el("ul", { class: "g-list" });
    const btn = el("button", { type: "button", class: "btn wide", disabled: true }, "Importálás");
    const sync = () => {
      btn.disabled = !chosen.size;
      btn.textContent = chosen.size ? "Importálás (" + chosen.size + ")" : "Importálás";
      all.textContent = chosen.size === rows.length ? "Egyiket sem" : "Mind kijelölése";
    };
    const boxes = [];
    for (const r of rows) {
      const cb = el("input", { type: "checkbox", id: "g-" + r.id });
      boxes.push([cb, r]);
      cb.addEventListener("change", () => { if (cb.checked) chosen.add(r.id); else chosen.delete(r.id); sync(); });
      const had = S.events.has(r.id);
      list.append(el("li", {}, el("label", { class: "check block g-row", for: "g-" + r.id }, cb,
        el("span", { class: "g-text" },
          el("span", { class: "g-title", text: r.title }),
          el("span", { class: "g-sub", text: whenText(r.from, r.to, r.time) + (multi && r.cal ? " · " + r.cal : "") + (had ? " · már importálva" : "") })))));
    }
    const all = el("button", { type: "button", class: "link-btn" }, "Mind kijelölése");
    all.addEventListener("click", () => {
      const on = chosen.size !== rows.length;
      for (const [cb, r] of boxes) { cb.checked = on; if (on) chosen.add(r.id); else chosen.delete(r.id); }
      sync();
    });
    btn.addEventListener("click", async () => {
      const now = Date.now();
      const pick = rows.filter(r => chosen.has(r.id)).map(r => {
        const old = S.events.get(r.id);
        return { id: r.id, data: { title: r.title, from: r.from, to: r.to, time: r.time, note: old ? old.note : "", place: old ? old.place : "", src: "google", party: null, kid: null,
          createdAt: old && old.createdAt ? old.createdAt : now, updatedAt: now } };
      });
      btn.disabled = true;
      say("Importálás…");
      try {
        await S.backend.importEvents(pick);
        for (const x of pick) S.events.set(x.id, sanitizeEvent(x.data));
        closeSheet();
        if (pick.length) { S.calSel = pick[0].data.from; S.calMonth = S.calSel.slice(0, 7); }
        renderAll();
        toast(pick.length + " esemény bekerült a naptáradba.");
      } catch (e) {
        console.error(e);
        btn.disabled = false;
        say(errCode(e) === "permission-denied" ? RULES_MSG : "Nem sikerült menteni. Nézd meg a netet.", true);
      }
    });
    area.replaceChildren(el("p", { class: "muted small", text: rows.length + " esemény. Jelöld ki, amelyeket át szeretnél venni." }), all, list, btn,
      el("button", { type: "button", class: "link-btn", onclick: () => {
        const tok = S.gcal && S.gcal.token;
        S.gcal = null;
        try { if (tok && window.google && window.google.accounts.oauth2.revoke) window.google.accounts.oauth2.revoke(tok, () => {}); } catch (e) {}
        closeSheet();
        toast("A Google-hozzáférést visszavontam.");
      } }, "Google-hozzáférés visszavonása"));
  }

  /* ---------- strigulák ---------- */
  function jit(i) { return (((i * 7919) % 11) - 5) * 0.18; }
  function tally(n, fresh) {
    const box = el("span", { class: "tally", "aria-hidden": "true" });
    if (n <= 0) { box.append(el("span", { class: "tally-empty", text: "még semmi" })); return box; }
    const MAX = 30;
    const shown = Math.min(n, MAX);
    for (let g = 0; g * 5 < shown; g++) {
      const inGroup = Math.min(5, shown - g * 5);
      const svg = svgEl("svg", { viewBox: "0 0 36 28", width: 36, height: 28 });
      for (let i = 0; i < inGroup; i++) {
        const idx = g * 5 + i;
        const j = jit(idx);
        const line = i < 4
          ? svgEl("line", { x1: (6 + i * 7.5 + j).toFixed(2), y1: (3 + Math.abs(j)).toFixed(2), x2: (6 + i * 7.5 - j * 0.6).toFixed(2), y2: (25 - Math.abs(j) * 0.5).toFixed(2) })
          : svgEl("line", { x1: 1, y1: (21 + j).toFixed(2), x2: 35, y2: (7 - j).toFixed(2) });
        if (fresh && n <= MAX && idx === shown - 1) line.setAttribute("class", "fresh");
        svg.append(line);
      }
      box.append(svg);
    }
    if (n > MAX) box.append(el("span", { class: "tally-more cond", text: "+" + (n - MAX) }));
    return box;
  }
  function heroMark() {
    const svg = svgEl("svg", { viewBox: "0 0 512 512", width: 96, height: 96, class: "hero-mark", "aria-hidden": "true" });
    svg.append(
      svgEl("rect", { width: 512, height: 512, rx: 112, fill: "#18231F" }),
      svgEl("path", { class: "echo", fill: "#F2A24E", d: "M144,380 L144,156 L208,156 L268,272 L328,156 L392,156 L392,380 L338,380 L338,258 L288,352 L248,352 L198,258 L198,380 Z" }),
      svgEl("path", { fill: "#ECEDE4", d: "M124,360 L124,136 L188,136 L248,252 L308,136 L372,136 L372,360 L318,360 L318,238 L268,332 L228,332 L178,238 L178,360 Z" }));
    return svg;
  }


  /* ---------- grafikon ---------- */
  function niceStep(max) {
    for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (max / s <= 4) return s;
    return Math.ceil(max / 4);
  }
  function chartView(owner, st) {
    const box = el("div", { class: "chart-box" });
    const days = Object.entries(st.days)
      .map(([k, c]) => [k, c, CATS.reduce((s, cat) => s + Math.max(0, c[cat.id]), 0)])
      .filter(x => x[2] > 0)
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      .slice(-60);
    if (!days.length) {
      box.append(el("p", { class: "muted chart-empty", text: "Az első felírás után itt látod naponta, mit és mennyit ittál." }));
      return box;
    }
    const max = Math.max(...days.map(d => d[2]));
    const step = niceStep(max);
    const top = Math.max(step, Math.ceil(max / step) * step);
    const H = 200, PT = 12, PB = 30, PH = H - PT - PB, BW = 28, GAP = 18, PL = 12;
    const W = PL + days.length * (BW + GAP) - GAP + PL;
    const yOf = (v) => PT + PH - (v / top) * PH;

    const axis = svgEl("svg", { class: "chart-axis", width: 30, height: H, "aria-hidden": "true" });
    const plot = svgEl("svg", { class: "chart-plot", width: "100%", height: H, role: "group",
      "aria-label": "Fogyasztás naponta, " + days.length + " nap. Koppints egy színre a részletekért." });
    for (let t = 0; t <= top; t += step) {
      const t1 = svgEl("text", { x: 26, y: (yOf(t) + 4).toFixed(1), "text-anchor": "end" });
      t1.textContent = String(t);
      axis.append(t1);
      plot.append(svgEl("line", { x1: 0, x2: 4000, y1: yOf(t).toFixed(1), y2: yOf(t).toFixed(1), class: t === 0 ? "chart-base" : "chart-grid" }));
    }
    const inner = el("div", { class: "chart-inner", style: "width:" + W + "px" });
    const showTip = (key, cat, n, x, mid) => {
      inner.querySelectorAll(".chart-tip").forEach(t => t.remove());
      const TW = 156;
      const right = x + BW + 8;
      const left = (right + TW > Math.max(W, 300) && x - 8 - TW >= 0) ? x - 8 - TW : right;
      const tip = el("div", { class: "chart-tip", role: "status", style: "left:" + left + "px;top:" + Math.min(Math.max(0, mid - 26), H - 60) + "px" },
        el("span", { class: "tip-dot", style: "background: var(--" + cat.id + ")" }),
        el("span", { class: "tip-main", text: cat.name + ": " + n + " db" }),
        el("span", { class: "tip-sub", text: dayLabel(key) + ", " + fmtVol(n * cat.ml) }));
      inner.append(tip);
    };
    days.forEach(([key, c], i) => {
      const x = PL + i * (BW + GAP);
      let cum = 0;
      for (const cat of CATS) {
        const n = Math.max(0, c[cat.id]);
        if (!n) continue;
        const y1 = yOf(cum + n), y0 = yOf(cum);
        const mid = (y0 + y1) / 2;
        const seg = svgEl("rect", { x, y: y1.toFixed(1), width: BW, height: Math.max(1, y0 - y1).toFixed(1), rx: 2,
          class: "chart-seg", style: "fill: var(--" + cat.id + ")", tabindex: 0, role: "button",
          "aria-label": dayLabel(key) + ": " + cat.name + ", " + n + " darab" });
        const toggle = () => {
          const same = S.chartTip && S.chartTip.owner === owner && S.chartTip.day === key && S.chartTip.cat === cat.id;
          if (same) { S.chartTip = null; inner.querySelectorAll(".chart-tip").forEach(t => t.remove()); return; }
          S.chartTip = { owner, day: key, cat: cat.id };
          showTip(key, cat, n, x, mid);
        };
        seg.addEventListener("click", toggle);
        seg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
        plot.append(seg);
        if (S.chartTip && S.chartTip.owner === owner && S.chartTip.day === key && S.chartTip.cat === cat.id) {
          setTimeout(() => showTip(key, cat, n, x, mid), 0);
        }
        cum += n;
      }
      const lbl = svgEl("text", { x: (x + BW / 2).toFixed(1), y: H - 10, "text-anchor": "middle", class: "chart-x" });
      lbl.textContent = dayLabel(key);
      plot.append(lbl);
    });
    inner.append(plot);
    box.append(el("div", { class: "chart" }, axis, el("div", { class: "chart-scroll", "data-owner": owner }, inner)));
    box.append(el("div", { class: "chart-legend", "aria-hidden": "true" },
      ...CATS.map(c => el("span", {}, el("i", { style: "background: var(--" + c.id + ")" }), c.name))));
    return box;
  }
  document.addEventListener("click", (e) => {
    if (!S.chartTip) return;
    const t = e.target;
    if (t && t.closest && t.closest(".chart-seg, .chart-tip")) return;
    S.chartTip = null;
    document.querySelectorAll(".chart-tip").forEach(n => n.remove());
  });


  /* ---------- alsó lapok ---------- */
  const DYNAMIC_SHEETS = ["add", "day", "daycat", "pcat"];
  function updateLock() { document.body.classList.toggle("locked", !!S.sheet); }
  function openSheet(sheet) {
    S.sheet = sheet;
    const root = $("#sheetRoot");
    root.replaceChildren();
    const close = el("button", { type: "button", class: "icon-btn", "aria-label": "Bezárás", onclick: closeSheet });
    close.innerHTML = ICON_CLOSE;
    const title = el("h2", { id: "sheetTitle", class: "sheet-title cond" });
    const body = el("div", { id: "sheetBody", class: "sheet-body" });
    const head = el("div", { class: "sheet-head" });
    if (sheet.back) {
      const b = el("button", { type: "button", class: "icon-btn sheet-back", "aria-label": "Vissza", onclick: () => openSheet(sheet.back) });
      b.innerHTML = ICON_BACK;
      head.append(b);
    }
    head.append(title, close);
    const panel = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "sheetTitle" },
      el("div", { class: "grab", "aria-hidden": "true" }), head, body);
    let focus = null;
    switch (sheet.type) {
      case "daycat":
        panel.style.setProperty("--c", "var(--" + sheet.cid + ")");
        if (canEdit()) { const f = addForm(sheet.day, sheet.cid); panel.append(f.row); if (sheet.focus) focus = f.input; }
        break;
      case "pcat":
        panel.style.setProperty("--c", "var(--" + sheet.cid + ")");
        break;
      case "daysPick":
        title.textContent = "Melyik napod?";
        body.append(daysPickBody(sheet));
        break;
      case "join":
        title.textContent = sheet.invite ? "Meghívó" : (sheet.day === todayKey() ? "Mai buli" : "Buliba rendelés");
        body.append(joinBody(sheet));
        break;
      case "partyName":
        title.textContent = "A buli neve";
        body.append(partyNameBody());
        break;
      case "otherDay":
        title.textContent = "Másik nap";
        body.append(otherDayBody());
        break;
      case "game":
        title.textContent = sheet.id ? "Játék" : "Új játék";
        body.append(gameBody(sheet));
        break;
      case "badges":
        title.textContent = "Jelvényeim";
        panel.classList.add("sheet-badges");
        body.append(badgesBody());
        break;
      case "gameInfo":
        title.textContent = BUILTIN_BY_ID[sheet.gid] ? BUILTIN_BY_ID[sheet.gid].name : "Játék";
        body.append(gameInfoBody(sheet.gid));
        break;
      case "sharedGame":
        title.textContent = (S.sharedGames.get(sheet.gid) || {}).name || "Játék";
        body.append(sharedGameBody(sheet.gid));
        break;
      case "account":
        title.textContent = "Fiók és e-mail";
        body.append(accountBody());
        break;
      case "owner":
        title.textContent = "Tulajdonos";
        body.append(ownerBody());
        break;
      case "ownerUser":
        title.textContent = displayName(sheet.uid, S.docs.get(sheet.uid));
        body.append(ownerUserBody(sheet.uid));
        break;
      case "privacy":
        title.textContent = "Adatkezelési tájékoztató";
        body.append(privacyContent());
        break;
      case "terms":
        title.textContent = "Felhasználási feltételek";
        body.append(termsContent());
        break;
      case "ev":
        title.textContent = sheet.id ? "Esemény szerkesztése" : "Új esemény";
        body.append(evBody(sheet));
        break;
      case "evInfo":
        title.textContent = (S.events.get(sheet.id) || {}).title || "Esemény";
        body.append(evInfoBody(sheet));
        break;
      case "plan":
        title.textContent = sheet.code ? "A bejelentés módosítása" : "Buli bejelentése";
        body.append(planBody(sheet));
        break;
      case "planInfo":
        title.textContent = partyName(sheet.code);
        body.append(planInfoBody(sheet));
        break;
      case "gImport":
        title.textContent = "Google Naptár";
        body.append(gImportBody());
        break;
      case "pInvite":
        title.textContent = "Barát meghívása";
        body.append(pInviteBody(sheet));
        break;
      case "kList":
        title.textContent = "Kocsmáim";
        body.append(kListBody());
        break;
      case "kNew":
        title.textContent = "Új kocsma";
        body.append(kNewBody());
        break;
      case "kJoin":
        title.textContent = sheet.from ? "Meghívó" : "Belépés kocsmába";
        body.append(kJoinBody(sheet));
        break;
      case "kSet":
        title.textContent = "A kocsma";
        body.append(kSetBody());
        break;
      case "kInvite":
        title.textContent = "Meghívás";
        body.append(kInviteBody());
        break;
      case "kPick":
        title.textContent = "Melyik kocsmába?";
        body.append(kPickBody(sheet));
        break;
      case "fAdd":
        title.textContent = "Barát hozzáadása";
        body.append(fAddBody());
        break;
      case "ownerKocsmak":
        title.textContent = "Kocsmák";
        body.append(ownerKocsmakBody());
        break;
      case "ownerReset":
        title.textContent = "Nullázás";
        body.append(ownerResetBody());
        break;
      case "ownerKocsma":
        title.textContent = "Kocsma";
        body.append(ownerKocsmaBody(sheet));
        break;
      case "delete": {
        title.textContent = "Fiók törlése";
        const pw = el("input", { id: "delPw", class: "field", type: "password", maxlength: 128, autocomplete: "current-password", enterkeyhint: "done" });
        const msg = el("p", { class: "msg", role: "status" });
        const btn = el("button", { type: "button", class: "btn danger wide" }, "Fiókom végleges törlése");
        btn.addEventListener("click", () => doDelete(pw.value, msg, btn));
        pw.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doDelete(pw.value, msg, btn); } });
        body.append(el("div", { class: "stack" },
          el("p", { class: "confirm-text", text: "Ezzel végleg törlöd a fiókodat, a felhasználónevedet, a statisztikádat, a napi naplódat, a naptáradat (az általad bejelentett bulik elmaradnak), az emlékeztetőidet, az ivós játékaidat, a buli-összesítéseidet és a szavazataidat minden buliból, a chat-üzeneteidet, a barátságaidat és a barátkéréseidet. A kocsmáidból kilépsz: ahol alapító vagy, a kocsmát a legrégebbi tag kapja meg; ahol te vagy az utolsó tag, a kocsma törlődik. Ezt nem lehet visszavonni." }),
          el("label", { class: "lbl", for: "delPw", text: "A jelszavad a megerősítéshez" }), pw, btn, msg,
          el("button", { type: "button", class: "btn secondary wide", onclick: closeSheet }, "Mégse")));
        break;
      }
      case "confirm":
        title.textContent = sheet.title || "Biztos?";
        body.append(
          el("p", { class: "confirm-text", text: sheet.text }),
          el("div", { class: "btn-row" },
            el("button", { type: "button", class: "btn secondary", onclick: closeSheet }, "Mégse"),
            el("button", { type: "button", class: sheet.safe ? "btn" : "btn danger", onclick: () => { const a = sheet.action; closeSheet(); a(); } }, sheet.label)));
        break;
    }
    // A jelvényeknél a háttér elhomályosodik.
    root.append(el("div", { class: "backdrop" + (sheet.type === "badges" ? " blur" : ""), onclick: closeSheet }), panel);
    updateLock();
    renderSheet();
    try { (focus || close).focus({ preventScroll: true }); } catch (e) {}
    navSync();
  }
  function closeSheet() {
    if (!S.sheet) return;
    S.sheet = null;
    $("#sheetRoot").replaceChildren();
    updateLock();
    navSync();
  }
  function confirmSheet(text, lbl, action) { openSheet({ type: "confirm", text, label: lbl, action }); }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.sheet) closeSheet(); });

  function renderSheet() {
    const s = S.sheet;
    if (!s || !DYNAMIC_SHEETS.includes(s.type)) return;
    if (S.phase !== "ready") { closeSheet(); return; }
    if (s.type === "add") renderAddSheet();
    else if (s.type === "day") renderDaySheet(s);
    else if (s.type === "daycat") renderDayCatSheet(s);
    else if (s.type === "pcat") renderPartyCatSheet(s);
  }
  // A jobb alsó + gomb lapja: a mai napra, fajtánként egy koppintással.
  function renderAddSheet() {
    const key = todayKey();
    const day = getDay(key) || emptyDay();
    $("#sheetTitle").textContent = "Mit iszol?";
    const body = $("#sheetBody");
    const keep = body.scrollTop;
    const out = [el("p", { class: "muted small sheet-sub", text: "Ma, " + dayLabel(key) + (day.party ? " · " + partyName(day.party) : "") + ". Koppints egy italra, és felírom." })];
    for (const cat of CATS) {
      const sec = el("section", { class: "pick", style: "--c: var(--" + cat.id + ")" });
      sec.append(el("h3", { class: "pick-title" },
        el("span", { class: "pick-name" }, catIcon(cat.id, "pick-ico"), cat.name),
        el("span", { class: "pick-total cond", text: String(dayCount(day, cat.id)) })));
      const chips = el("div", { class: "chips" });
      const quick = quickOf(cat.id);
      for (const d of drinkList(day, cat)) {
        chips.append(el("button", { type: "button", class: "chip" + (d.n ? " has" : "") + (d.name === quick ? " quick" : ""), disabled: !canEdit(),
          "aria-label": label(cat.id, d.name) + " felírása. Ma eddig: " + d.n,
          onclick: () => addDrink(key, cat.id, d.name) },
          el("span", { class: "chip-name", text: d.name }), d.n ? el("span", { class: "chip-n", text: String(d.n) }) : null));
      }
      chips.append(el("button", { type: "button", class: "chip more", disabled: !canEdit(),
        onclick: () => openSheet({ type: "daycat", day: key, cid: cat.id, back: { type: "add" }, focus: true }) }, "Más…"));
      sec.append(chips);
      out.push(sec);
    }
    body.replaceChildren(...out);
    body.scrollTop = keep;
  }
  function renderDaySheet(s) {
    const key = s.day;
    const day = getDay(key) || emptyDay();
    const isToday = key === todayKey();
    $("#sheetTitle").textContent = isToday ? "Ma" : dayLabel(key);
    const body = $("#sheetBody");
    const keep = body.scrollTop;
    const c = dayCounts(day);
    const out = [
      el("p", { class: "muted sheet-sub", text: dayLong(key) }),
      el("p", { class: "day-sum", text: alcOf(c) + " alkoholos ital (" + fmtVol(alcMlOf(c)) + "), " + c.water + " víz vagy üdítő (" + fmtVol(c.water * CAT_BY_ID.water.ml) + ")." }),
    ];
    for (const cat of CATS) {
      const n = c[cat.id];
      const hint = Object.entries(day.cats[cat.id]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([nm, k]) => nm + " " + k).join(", ");
      out.push(el("div", { class: "cat" + (cat.quiet ? " quiet" : ""), style: "--c: var(--" + cat.id + ")" },
        el("button", { type: "button", class: "cat-open", "aria-label": cat.name + ": " + n + " darab. Javítás",
          onclick: () => openSheet({ type: "daycat", day: key, cid: cat.id, back: { type: "day", day: key } }) },
          el("span", { class: "cat-title" }, catIcon(cat.id, "cat-big"), el("span", { text: cat.name })),
          el("span", { class: "cat-num cond", text: String(n) }),
          tally(n, S.fresh === key + "|" + cat.id),
          el("span", { class: "cat-hint", text: hint || (canEdit() ? "Koppints a javításhoz" : "") }),
          el("span", { class: "cat-vol", text: fmtVol(n * cat.ml) }))));
    }
    if (!isToday) out.push(el("p", { class: "help", text: "Múltbeli nap: amit itt javítasz, azt a statisztikádban és a buli összesítésében is átvezetem." }));
    const ps = el("section", { class: "day-party" });
    ps.append(el("h3", { class: "feed-title cond", text: "Buli" }));
    if (day.party) {
      const code = day.party;
      ps.append(el("p", {}, "Ez a nap ehhez a bulihoz tartozik: ", el("strong", { text: partyName(code) })),
        el("div", { class: "stack" },
          el("button", { type: "button", class: "btn wide", onclick: () => openParty(code) }, "A buli megnyitása"),
          el("button", { type: "button", class: "btn secondary wide", disabled: !canEdit(),
            onclick: () => openSheet({ type: "join", day: key, back: { type: "day", day: key } }) }, "Másik buliba teszem"),
          el("button", { type: "button", class: "btn secondary wide", disabled: !canEdit(),
            onclick: () => confirmSheet("Ez a nap kikerül a(z) „" + partyName(code) + "” buliból. Az italaid a napi naplódban maradnak.", "Kiveszem", () => assignDay(key, null)) },
            "Kiveszem a buliból")));
    } else {
      ps.append(el("p", { class: "muted", text: "Ez a nap nincs bulihoz rendelve. Ha buliban voltál, rendeld hozzá: így a többiek is látják, és beszámít a versenybe." }),
        el("button", { type: "button", class: "btn wide", disabled: !canEdit(),
          onclick: () => openSheet({ type: "join", day: key, back: { type: "day", day: key } }) }, "Buliba rendelés"));
    }
    out.push(ps);
    body.replaceChildren(...out);
    body.scrollTop = keep;
  }
  function renderDayCatSheet(s) {
    const cat = CAT_BY_ID[s.cid];
    const key = s.day;
    const day = getDay(key) || emptyDay();
    const editable = canEdit();
    const total = dayCount(day, cat.id);
    $("#sheetTitle").replaceChildren(
      catIcon(cat.id, "title-ico"), document.createTextNode(cat.name + " "),
      el("span", { class: "sheet-total", text: String(total) }),
      el("span", { class: "sheet-vol", text: " " + fmtVol(total * cat.ml) }));
    const body = $("#sheetBody");
    const keep = body.scrollTop;
    const isToday = key === todayKey();
    const sub = el("p", { class: "muted small sheet-sub", text: (isToday ? "Ma, " + dayLabel(key) : dayLong(key)) + (day.party ? " · " + partyName(day.party) : "") });
    const quick = quickOf(cat.id);
    const ul = el("ul", { class: "drinks" });
    for (const d of drinkList(day, cat)) {
      const li = el("li", { class: "drink" + (d.n > 0 ? " has" : "") });
      li.append(el("span", { class: "d-name" },
        el("span", { class: "nm", text: d.name }),
        editable && isToday && d.name === quick ? el("span", { class: "q-tag", text: "+1 gomb" }) : null));
      if (editable) {
        if (d.custom && d.n === 0) {
          li.append(el("button", { type: "button", class: "del", "aria-label": d.name + " törlése a listából", onclick: () => removeCustom(key, cat.id, d.name) }, "×"));
        }
        li.append(el("span", { class: "d-actions" },
          el("button", { type: "button", class: "mini", "aria-label": "Egy " + d.name + " levonása", disabled: d.n === 0,
            onclick: () => removeDrink(key, cat.id, d.name) }, "−"),
          el("span", { class: "d-n cond", text: String(d.n) }),
          el("button", { type: "button", class: "mini mini-plus", "aria-label": "Még egy " + d.name, onclick: () => addDrink(key, cat.id, d.name) }, "+")));
      } else {
        li.append(el("span", { class: "d-n cond", text: String(d.n) }));
      }
      ul.append(li);
    }
    const out = [sub];
    if (!isToday) out.push(el("p", { class: "note small", text: "Múltbeli nap: a javítás a statisztikádat és a buli összesítését is frissíti." }));
    out.push(ul);
    body.replaceChildren(...out);
    body.scrollTop = keep;
  }
  function addForm(key, cid) {
    const cat = CAT_BY_ID[cid];
    const input = el("input", { id: "customInput", class: "field", type: "text", maxlength: NAME_MAX, placeholder: cat.placeholder,
      autocomplete: "off", enterkeyhint: "done" });
    const btn = el("button", { type: "button", class: "btn" }, "Felírom");
    const go = () => {
      if (!cleanName(input.value)) { input.focus(); return; }
      if (addCustom(key, cid, input.value)) { input.value = ""; input.blur(); }
    };
    btn.addEventListener("click", go);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    const row = el("div", { class: "add-row" },
      el("label", { class: "lbl", for: "customInput", text: "Nincs a listán? Írd be, és felírom:" }),
      el("div", { class: "add-inline" }, input, btn));
    return { row, input };
  }
  // A buli egy résztvevőjének egy kategóriája (csak nézni lehet; a tulajdonos javíthat).
  function partyDrinkList(doc, cat) {
    const cd = doc.cats[cat.id];
    const names = cat.defaults.filter(n => n !== "Egyéb");
    const push = (n) => { if (n !== "Egyéb" && !names.includes(n)) names.push(n); };
    cd.custom.forEach(push);
    cd.items.forEach(i => push(i.name));
    if (cat.defaults.includes("Egyéb") || cd.items.some(i => i.name === "Egyéb")) names.push("Egyéb");
    return names.map(n => { const it = cd.items.find(i => i.name === n); return { name: n, n: it ? it.n : 0 }; });
  }
  function renderPartyCatSheet(s) {
    const cat = CAT_BY_ID[s.cid];
    const doc = S.docs.get(s.pid);
    if (!doc) { closeSheet(); return; }
    const mine = s.pid === S.myId;
    const ownerEdit = !mine && S.isOwner && ownerUnlocked();
    const total = catTotal(doc, cat);
    $("#sheetTitle").replaceChildren(
      catIcon(cat.id, "title-ico"), document.createTextNode(cat.name + " "),
      el("span", { class: "sheet-total", text: String(total) }),
      el("span", { class: "sheet-vol", text: " " + fmtVol(total * cat.ml) }));
    const body = $("#sheetBody");
    const keep = body.scrollTop;
    let list = partyDrinkList(doc, cat);
    if (!ownerEdit) list = list.filter(d => d.n > 0).sort((a, b) => b.n - a.n);
    const who = mine
      ? el("p", { class: "muted", text: "A bulihoz rendelt napjaid összege. Javítani a napodnál tudsz (Profil, Napjaim)." })
      : ownerEdit
        ? el("p", { class: "note", text: "Tulajdonosként javítod " + displayName(s.pid, doc) + " számlálóját. A napi naplójában és a statisztikájában is átvezetem, és a napló rögzíti." })
        : el("p", { class: "muted", text: displayName(s.pid, doc) + " számlálója, csak nézheted." });
    if (!list.length) {
      body.replaceChildren(who, el("p", { class: "empty", text: "Ebből még nincs semmi felírva." }));
      return;
    }
    const ul = el("ul", { class: "drinks" });
    for (const d of list) {
      const li = el("li", { class: "drink" + (d.n > 0 ? " has" : "") });
      li.append(el("span", { class: "d-name" }, el("span", { class: "nm", text: d.name })));
      if (ownerEdit) {
        li.append(el("span", { class: "d-actions" },
          el("button", { type: "button", class: "mini", "aria-label": "Egy " + d.name + " levonása", disabled: d.n === 0,
            onclick: () => ownerBump(s.pid, cat.id, d.name, -1) }, "−"),
          el("span", { class: "d-n cond", text: String(d.n) }),
          el("button", { type: "button", class: "mini mini-plus", "aria-label": "Még egy " + d.name, onclick: () => ownerBump(s.pid, cat.id, d.name, +1) }, "+")));
      } else {
        li.append(el("span", { class: "d-n cond", text: String(d.n) }));
      }
      ul.append(li);
    }
    body.replaceChildren(who, ul);
    body.scrollTop = keep;
  }
  function daysPickBody(s) {
    const wrap = el("div", { class: "settings" });
    const days = myPartyDays(s.code).reverse();
    if (!days.length) { wrap.append(el("p", { class: "muted", text: "Ehhez a bulihoz nincs napod." })); return wrap; }
    const ul = el("ul", { class: "day-list" });
    for (const k of days) {
      const d = getDay(k);
      ul.append(el("li", {}, el("button", { type: "button", class: "day-row", onclick: () => openSheet({ type: "day", day: k, back: s }) },
        el("span", { class: "dr-date" }, el("span", { class: "dr-day cond", text: dayLabel(k) }), el("span", { class: "dr-wd", text: dayRel(k) })),
        el("span", { class: "dr-main" }, dayCountsEl(d)),
        iconSpan(ICON_NEXT, "dr-chev"))));
    }
    wrap.append(ul);
    return wrap;
  }
  // Egy nap buliba rendelése: kóddal, új bulival vagy egy meglévő bulimmal.
  function joinBody(s) {
    const key = s.day;
    const isToday = key === todayKey();
    const cur = getDay(key) ? getDay(key).party : null;
    const wrap = el("div", { class: "settings join" });
    const msg = el("p", { class: "msg", role: "status" });
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    const done = (code) => {
      if (s.back && !isToday) openSheet(s.back);
      else closeSheet();
      if (isToday) { S.tab = "kocsma"; S.partyOpen = null; S.person = null; renderAll(); window.scrollTo(0, 0); }
      toast((isToday ? "A mai napod" : dayLabel(key)) + " a(z) „" + partyName(code) + "” bulihoz került.");
    };
    const busy = (btns, on) => { for (const b of btns) b.disabled = on; };
    wrap.append(el("p", { class: "muted", text: (isToday ? "A mai napod (" + dayLabel(key) + ")" : dayLong(key)) + " ebbe a buliba kerül. Egy naphoz egy buli tartozik." }));
    if (cur) wrap.append(el("p", { class: "note", text: "Most a(z) „" + partyName(cur) + "” bulihoz tartozik. Ha másikat választasz, átkerül oda." }));

    // Kóddal (vagy meghívóval)
    const code = el("input", { id: "joinCode", class: "field big", type: "text", maxlength: 40, autocomplete: "off",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "go", placeholder: "pl. buli-k7m2p9qa" });
    if (s.code) code.value = s.code;
    const preview = el("p", { class: "party-hint", "aria-live": "polite" });
    const codeBtn = el("button", { type: "button", class: "btn wide" }, s.invite ? "Belépek" : "Belépek a kóddal");
    let pt = null, asked = "";
    const look = () => {
      const c = cleanParty(code.value);
      if (!c) { preview.textContent = ""; return; }
      if (c === asked) return;
      asked = c;
      Promise.resolve().then(() => S.backend.getPartyMeta(c)).then((m) => {
        if (cleanParty(code.value) !== c) return;
        const nm = m && typeof m.name === "string" ? cleanPartyName(m.name) : "";
        preview.textContent = nm ? "Buli: " + nm : "Ezzel a kóddal még nincs elnevezett buli. Ha a barátod most indította, így is beléphetsz.";
      }).catch(() => { preview.textContent = ""; });
    };
    code.addEventListener("input", () => { clearTimeout(pt); pt = setTimeout(look, 350); });
    const goCode = async () => {
      const c = cleanParty(code.value);
      if (!c) { say("A buli kódja legalább 3 betű vagy szám legyen.", true); code.focus(); return; }
      if (c === cur) { done(c); return; }
      busy(allBtns, true);
      say("Csatlakozás…");
      const ok = await assignDay(key, c);
      busy(allBtns, false);
      if (ok) done(c); else say("");
    };
    codeBtn.addEventListener("click", goCode);
    code.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); goCode(); } });
    const codeSec = el("div", { class: "stack" },
      el("h3", { class: "settings-sub cond", text: s.invite ? "Meghívtak egy buliba" : "Belépés kóddal" }),
      el("label", { class: "lbl", for: "joinCode", text: "A buli kódja" }), code, preview, codeBtn);

    // Új buli
    const pname = el("input", { id: "joinName", class: "field", type: "text", maxlength: PARTY_NAME_MAX, autocomplete: "off",
      enterkeyhint: "go", placeholder: "pl. Szilveszter 2026" });
    const newBtn = el("button", { type: "button", class: "btn wide" }, "Új buli indítása");
    const goNew = async () => {
      busy(allBtns, true);
      say("Indítás…");
      const ok = await createParty(key, pname.value);
      busy(allBtns, false);
      const now = getDay(key) ? getDay(key).party : null;
      if (ok && now) done(now); else say("");
    };
    newBtn.addEventListener("click", goNew);
    pname.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); goNew(); } });
    const newSec = el("div", { class: "stack" },
      el("h3", { class: "settings-sub cond", text: "Új buli" }),
      el("label", { class: "lbl", for: "joinName", text: "A buli neve" }), pname,
      el("p", { class: "hint", text: "Ha üresen hagyod: „" + defaultPartyName(key) + "”. Később át is nevezheted. Indítás után a Meghívás gombbal küldheted el a barátaidnak." }),
      newBtn);

    // Meglévő bulijaim
    const mine = loadParties().filter(p => p.code !== cur).slice(0, 30);
    const listSec = el("div", { class: "stack" }, el("h3", { class: "settings-sub cond", text: "Meglévő bulijaim" }));
    const listBtns = [];
    if (!mine.length) listSec.append(el("p", { class: "muted", text: "Még nincs korábbi bulid." }));
    else {
      const ul = el("ul", { class: "party-list" });
      for (const p of mine) {
        const days = myPartyDays(p.code);
        const b = el("button", { type: "button", class: "party-open",
          onclick: async () => {
            busy(allBtns, true);
            say("Csatlakozás…");
            const ok = await assignDay(key, p.code);
            busy(allBtns, false);
            if (ok) done(p.code); else say("");
          } },
          el("span", { class: "pi-name", text: partyName(p.code) }),
          el("span", { class: "pi-sub", text: days.length ? daysText(days) : (p.created ? "Indult: " + fmtDate(p.created) : "") }));
        listBtns.push(b);
        ul.append(el("li", { class: "party-item" }, b));
      }
      listSec.append(ul);
    }
    const allBtns = [codeBtn, newBtn, ...listBtns];
    const order = s.mode === "new" ? [newSec, codeSec, listSec] : s.mode === "code" ? [codeSec, newSec, listSec] : [listSec, codeSec, newSec];
    wrap.append(msg, ...order);
    if (s.code) look();
    return wrap;
  }
  function partyNameBody() {
    const wrap = el("div", { class: "stack" });
    const input = el("input", { id: "partyNameInput", class: "field", type: "text", maxlength: PARTY_NAME_MAX, autocomplete: "off",
      enterkeyhint: "done", placeholder: "pl. Szilveszter 2026" });
    input.value = S.partyMeta && S.partyMeta.name ? S.partyMeta.name : "";
    const btn = el("button", { type: "button", class: "btn wide" }, "Mentés");
    const go = () => {
      if (!savePartyName(input.value)) { input.focus(); return; }
      closeSheet();
      toast("A buli neve elmentve.");
    };
    btn.addEventListener("click", go);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    wrap.append(el("label", { class: "lbl", for: "partyNameInput", text: "A buli neve" }), input,
      el("p", { class: "hint", text: "Mindenki ezt a nevet látja. A buli kódja ettől nem változik: " + (S.party || "") }), btn);
    return wrap;
  }
  function otherDayBody() {
    const wrap = el("div", { class: "stack" });
    const t = todayKey();
    const input = el("input", { id: "otherDay", class: "field", type: "date", max: t, min: "2000-01-01" });
    input.value = shiftDay(t, -1);
    const msg = el("p", { class: "msg", role: "status" });
    const btn = el("button", { type: "button", class: "btn wide" }, "Megnyitás");
    btn.addEventListener("click", () => {
      const k = String(input.value || "");
      if (!DAY_RE.test(k) || k > t || k < "2000-01-01") { msg.textContent = "Válassz egy napot, legkésőbb a mait."; msg.classList.add("err"); return; }
      openSheet({ type: "day", day: k });
    });
    wrap.append(el("p", { class: "muted", text: "Melyik napot szeretnéd felírni vagy javítani? Egy nap hajnali 6-tól másnap hajnali 6-ig tart." }),
      el("label", { class: "lbl", for: "otherDay", text: "Nap" }), input, btn, msg);
    return wrap;
  }
  function gameBody(s) {
    const g = s.id ? S.games.get(s.id) : null;
    const wrap = el("div", { class: "stack" });
    const field = (id, lbl, attrs, value, area) => {
      const input = area ? el("textarea", Object.assign({ id, class: "field area" }, attrs)) : el("input", Object.assign({ id, class: "field", type: "text" }, attrs));
      input.value = value || "";
      wrap.append(el("label", { class: "lbl", for: id, text: lbl }), input);
      return input;
    };
    const name = field("gName", "Játék neve (nem kötelező)", { maxlength: GAME_MAX.name, autocomplete: "off", placeholder: "pl. Királyos" }, g && g.name);
    const players = field("gPlayers", "Személyek száma", { maxlength: GAME_MAX.players, autocomplete: "off", placeholder: "pl. 3–8" }, g && g.players);
    const tools = field("gTools", "Szükséges eszközök", { maxlength: GAME_MAX.tools, autocomplete: "off", placeholder: "pl. kártyapakli, poharak" }, g && g.tools);
    const desc = field("gDesc", "Rövid leírás", { maxlength: GAME_MAX.desc, rows: 5, placeholder: "Röviden a szabályok…" }, g && g.desc, true);
    const share = el("input", { type: "checkbox", id: "gShare" });
    share.checked = !!(g && g.shared);
    wrap.append(el("label", { class: "check block", for: "gShare" }, share,
      el("span", { text: "Megosztom a többi felhasználóval (a „Felhasználók játékai” fülön mindenki látja, a felhasználónevemmel együtt)." })));
    const msg = el("p", { class: "msg", role: "status" });
    const btn = el("button", { type: "button", class: "btn wide" }, g ? "Mentés" : "Hozzáadás");
    btn.addEventListener("click", () => {
      const data = {
        name: cleanLine(name.value, GAME_MAX.name), players: cleanLine(players.value, GAME_MAX.players),
        tools: cleanLine(tools.value, GAME_MAX.tools), desc: cleanText(desc.value, GAME_MAX.desc),
        shared: share.checked,
      };
      if (!data.name && !data.desc) { msg.textContent = "Adj meg legalább egy nevet vagy egy rövid leírást."; msg.classList.add("err"); return; }
      if (!canEdit() || typeof S.backend.saveGame !== "function") { msg.textContent = "Most nem lehet menteni."; msg.classList.add("err"); return; }
      const now = Date.now();
      data.createdAt = g && g.createdAt ? g.createdAt : now;
      data.updatedAt = now;
      let r;
      try { r = S.backend.saveGame(s.id || null, data); } catch (e) { onGameError(e); return; }
      Promise.resolve(r && r.done).catch(onGameError);
      closeSheet();
      if (S.gameTab !== "users") { S.gameTab = "users"; updateGames(); }
      toast((g ? "Elmentve." : "Hozzáadva: " + (data.name || "Névtelen játék")) + (data.shared ? " Mindenki látja." : ""));
    });
    wrap.append(btn, msg);
    if (g) {
      wrap.append(el("button", { type: "button", class: "btn danger wide",
        onclick: () => confirmSheet("Törlöd ezt a játékot: „" + (g.name || "Névtelen játék") + "”?", "Törlöm", () => {
          Promise.resolve().then(() => S.backend.deleteGame(s.id)).catch(onGameError);
          toast("A játék törölve.");
        }) }, "Törlés"));
    }
    wrap.append(el("p", { class: "muted small", text: "Ha nem osztod meg, a játékot csak te látod. A megosztott játékot a tulajdonos törölheti." }));
    return wrap;
  }
  function onGameError(e) {
    if (errCode(e) === "permission-denied") { S.gamesError = true; renderAll(); toast(RULES_MSG); }
    else toast("A játékot nem sikerült menteni. Nézd meg a netet.");
  }
  function accountBody() {
    const wrap = el("div", { class: "settings" });
    const uinput = el("input", { id: "setUser", class: "field", type: "text", maxlength: 20, autocomplete: "username",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "done" });
    uinput.value = S.username;
    const usave = el("button", { type: "button", class: "btn" }, "Mentés");
    usave.addEventListener("click", () => saveUsername(uinput.value, uinput));
    uinput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveUsername(uinput.value, uinput); } });
    wrap.append(el("div", {},
      el("label", { class: "lbl", for: "setUser", text: "Felhasználónév" }),
      el("div", { class: "add-inline" }, uinput, usave),
      el("p", { class: "hint spaced", text: USERNAME_HINT })));
    wrap.append(emailSettings());
    const uidCopy = el("button", { type: "button", class: "btn secondary" }, "Másolás");
    uidCopy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(S.myId); toast("Fiókazonosító kimásolva."); } catch (e) { toast(S.myId); } });
    wrap.append(el("div", {}, el("p", { class: "muted small" }, "Fiókazonosító (UID): ", el("span", { class: "code", text: S.myId })), uidCopy));
    return wrap;
  }

  /* ---------- belépés, regisztráció ---------- */
  function consentBoxes() {
    const adult = el("input", { type: "checkbox", id: "cAdult" });
    const terms = el("input", { type: "checkbox", id: "cTerms" });
    const agree = el("input", { type: "checkbox", id: "cAgree" });
    const box = el("div", { class: "consents" },
      el("button", { type: "button", class: "link-btn inline", onclick: () => openSheet({ type: "terms" }) }, "A Felhasználási feltételek elolvasása"),
      el("button", { type: "button", class: "link-btn inline", onclick: () => openSheet({ type: "privacy" }) }, "Az adatkezelési tájékoztató elolvasása"),
      el("label", { class: "check block", for: "cAdult" }, adult, el("span", { text: "Elmúltam 18 éves." })),
      el("label", { class: "check block", for: "cTerms" }, terms,
        el("span", { text: "Elolvastam és elfogadom a Felhasználási feltételeket, és tudomásul veszem, hogy az appot a saját felelősségemre használom." })),
      el("label", { class: "check block", for: "cAgree" }, agree,
        el("span", { text: "Elolvastam az adatkezelési tájékoztatót, és kifejezetten hozzájárulok, hogy az app tárolja a napi naplómat (az általam felírt italokat), és a többi felhasználónak megmutassa a statisztikámat, a bulikon felírt italaimat, a pontjaimat, a rólam szóló szavazatokat és a megosztott ivós játékaimat, a kocsmáim tagjainak pedig a havi pontjaimat (benne a bulikon megszavazott hányásaim számát) és a chat-üzeneteimet." })));
    return { box, adult, terms, agree };
  }
  function authView() {
    const mode = S.authMode === "login" || S.authMode === "reset" ? S.authMode : "signup";
    const signup = mode === "signup";
    const sec = el("section", { class: "onboard auth" });
    sec.append(heroMark());
    const heads = {
      signup: ["Szia!", "Hozz létre egy fiókot. Egy egyedi felhasználónév és egy jelszó kell hozzá, az e-mail-cím nem kötelező."],
      login: ["Üdv újra!", "Lépj be a felhasználóneveddel vagy, ha megadtál, az e-mail-címeddel."],
      reset: ["Új jelszó", "Add meg a fiókodhoz tartozó e-mail-címet, és küldünk egy levelet, amellyel új jelszót állíthatsz be."],
    };
    sec.append(el("h2", { class: "hero cond", text: heads[mode][0] }));
    sec.append(el("p", { class: "lead", text: heads[mode][1] }));
    const go = (m) => { S.authMode = m; $("#main").dataset.screen = ""; renderMain(); window.scrollTo(0, 0); };
    const msg = el("p", { id: "authMsg", class: "msg", role: "status" });

    if (mode === "reset") {
      const em = el("input", { id: "resetEmail", class: "field big", type: "email", maxlength: 120, autocomplete: "email",
        autocapitalize: "none", spellcheck: "false", enterkeyhint: "send", placeholder: "pl. nev@gmail.com" });
      const btn = el("button", { type: "button", class: "btn big wide" }, "Levél küldése");
      btn.addEventListener("click", () => doReset(em.value, msg, btn));
      em.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doReset(em.value, msg, btn); } });
      sec.append(el("div", { class: "stack" }, el("label", { class: "lbl", for: "resetEmail", text: "E-mail-cím" }), em, btn), msg,
        el("p", { class: "hint", text: "Ha a fiókodhoz nem adtál meg e-mail-címet, a jelszót sajnos nem lehet visszaállítani. Ilyenkor hozz létre új fiókot." }),
        el("button", { type: "button", class: "link-btn", onclick: () => go("login") }, "Vissza a belépéshez"));
      return sec;
    }

    const tabBtn = (m, text) => el("button", { type: "button", class: "seg-btn", role: "tab", "aria-selected": mode === m ? "true" : "false",
      onclick: () => { if (mode !== m) go(m); } }, text);
    sec.append(el("div", { class: "seg", role: "tablist", "aria-label": "Fiók" }, tabBtn("signup", "Fiók létrehozása"), tabBtn("login", "Belépés")));
    if (S.legacy) {
      sec.append(el("p", { class: "note", text: signup
        ? "Ezen a telefonon már vannak adataid. Ha itt hozod létre a fiókodat, minden megmarad."
        : "Figyelem: ezen a telefonon már vannak adataid. Ha egy meglévő fiókba lépsz be, azok nem kerülnek át. Ha még nincs fiókod, inkább hozz létre egyet." }));
    }
    const user = el("input", { id: "authUser", class: "field big", type: "text", maxlength: signup ? 20 : 120, autocomplete: "username",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "next", placeholder: signup ? "pl. zsombi" : "felhasználónév vagy e-mail" });
    const email = signup ? el("input", { id: "authEmail", class: "field", type: "email", maxlength: 120, autocomplete: "email",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "next", placeholder: "nem kötelező" }) : null;
    const pw = el("input", { id: "authPw", class: "field", type: "password", maxlength: 128,
      autocomplete: signup ? "new-password" : "current-password", enterkeyhint: signup ? "next" : "go" });
    const pw2 = signup ? el("input", { id: "authPw2", class: "field", type: "password", maxlength: 128, autocomplete: "new-password", enterkeyhint: "done" }) : null;
    const showCb = el("input", { type: "checkbox", id: "authShow" });
    showCb.addEventListener("change", () => { const t = showCb.checked ? "text" : "password"; pw.type = t; if (pw2) pw2.type = t; });
    const cons = signup ? consentBoxes() : null;
    const btn = el("button", { type: "button", class: "btn big wide" }, signup ? "Fiók létrehozása" : "Belépés");
    const submit = () => signup
      ? doSignup(user.value, email.value, pw.value, pw2.value, cons.adult.checked, cons.terms.checked, cons.agree.checked, msg, btn)
      : doLogin(user.value, pw.value, msg, btn);
    btn.addEventListener("click", submit);
    user.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); (email || pw).focus(); } });
    if (email) email.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pw.focus(); } });
    pw.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (pw2) pw2.focus(); else submit(); } });
    if (pw2) pw2.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pw2.blur(); } });

    const fields = [el("label", { class: "lbl", for: "authUser", text: signup ? "Felhasználónév" : "Felhasználónév vagy e-mail-cím" }), user];
    if (signup) {
      fields.push(el("p", { class: "hint", text: USERNAME_HINT }),
        el("label", { class: "lbl", for: "authEmail", text: "E-mail-cím (nem kötelező)" }), email,
        el("p", { class: "hint", text: "Csak az elfelejtett jelszó visszaállításához kell, senki más nem látja. Ha megadod, a belépésnél is ezt használd." }));
    }
    fields.push(el("label", { class: "lbl", for: "authPw", text: "Jelszó" }), pw);
    if (signup) {
      const items = [["len", "Legalább 8 karakter"], ["lower", "Kisbetű"], ["upper", "Nagybetű"], ["digit", "Szám"]];
      const list = el("ul", { class: "pw-checks" }, ...items.map(([k, t]) =>
        el("li", { "data-k": k, "data-t": t }, el("span", { class: "ck", "aria-hidden": "true", text: "•" }), el("span", { text: t }))));
      const upd = () => {
        const c = passwordChecks(pw.value);
        for (const li of list.children) {
          const ok = !!c[li.dataset.k];
          li.classList.toggle("ok", ok);
          li.querySelector(".ck").textContent = ok ? "✓" : "•";
          li.setAttribute("aria-label", li.dataset.t + (ok ? ": rendben" : ": még hiányzik"));
        }
      };
      pw.addEventListener("input", upd);
      upd();
      fields.push(list, el("label", { class: "lbl", for: "authPw2", text: "Jelszó még egyszer" }), pw2);
    }
    fields.push(el("label", { class: "check", for: "authShow" }, showCb, "Jelszó mutatása"));
    if (cons) fields.push(cons.box);
    fields.push(btn);
    sec.append(el("div", { class: "stack" }, ...fields), msg);
    if (signup) sec.append(el("p", { class: "hint", text: "Ha nem adsz meg e-mail-címet, jegyezd meg jól a jelszavad: e-mail nélkül elfelejtett jelszót nem lehet visszaállítani." }));
    else sec.append(el("button", { type: "button", class: "link-btn", onclick: () => go("reset") }, "Elfelejtettem a jelszavam"));
    return sec;
  }
  function consentView() {
    const sec = el("section", { class: "onboard" });
    sec.append(el("h2", { class: "hero cond", text: "Feltételek" }));
    sec.append(el("p", { class: "lead", text: "Frissült az app: megjött a Naptár. Felvehetsz saját eseményeket, bármennyire előre bejelenthetsz bulikat kezdési időponttal és helyszínnel (a kocsmádban is), a barátaidat egy koppintással meghívhatod rájuk, a bulit a Google vagy az Apple Naptáradba is elmentheted, kérhetsz emlékeztetőt a kezdés előtt, és ha szeretnéd, a Google Naptáradból is átvehetsz eseményeket. Mielőtt folytatod, kérjük, olvasd el a frissített adatkezelési tájékoztatót és a Felhasználási feltételeket, fogadd el a feltételeket, és járulj hozzá az adataid kezeléséhez." }));
    sec.append(el("p", { class: "note", text: "Röviden: az app a felhasználónevedet, a napi naplódat (a felírt italaidat) és a naptáradat tárolja. A napi naplód részleteit, a naptáradat és a barátlistádat csak te látod; a statisztikádat, a bulikon felírt italaidat, a pontjaidat, a rólad szóló szavazatokat és a megosztott ivós játékaidat a többi felhasználó is látja, a kocsmád chatjét, tagjait, a havi ranglistát (benne a megszavazott hányásaid számát), a kocsmában bejelentett bulikat és azt, hogy jössz-e, pedig a kocsma tagjai; a bulimeghívót az, aki küldte. A Google Naptáradhoz csak akkor fér hozzá az app, ha te kéred, és csak olvasásra. Nem adjuk el és nem adjuk át senkinek. A fiókodat bármikor törölheted a Profil fülön." }));
    const cons = consentBoxes();
    const msg = el("p", { class: "msg", role: "status" });
    const btn = el("button", { type: "button", class: "btn big wide" }, "Elfogadom és folytatom");
    btn.addEventListener("click", () => doConsent(cons.adult.checked, cons.terms.checked, cons.agree.checked, msg));
    sec.append(el("div", { class: "stack" }, cons.box, btn), msg,
      el("button", { type: "button", class: "link-btn", onclick: () => openSheet({ type: "delete" }) }, "Inkább törlöm a fiókomat"),
      el("button", { type: "button", class: "link-btn", onclick: logout }, "Kijelentkezés"));
    return sec;
  }
  function privacyContent() {
    const p = privacyInfo();
    const h = (t) => el("h3", { class: "cond", text: t });
    const para = (t) => el("p", { text: t });
    const list = (...items) => el("ul", {}, ...items.map(t => el("li", { text: t })));
    return el("div", { class: "privacy" },
      el("p", { class: "muted small", text: "Utolsó módosítás: " + PRIVACY_DATE }),
      h("Ki kezeli az adataidat?"),
      para("A Másnapló egy baráti társaság saját, nem kereskedelmi alkalmazása. Adatkezelő: " + p.controller + ". Elérhetőség: " + p.contact + "."),
      h("Milyen adatokat tárolunk?"),
      list(
        "A felhasználónevedet és a jelszavadat. A jelszót a Google Firebase olvashatatlan formában (lenyomatként) tárolja, az adatkezelő sem látja.",
        "Az e-mail-címedet, ha megadod.",
        "A napi naplódat: amit felírsz, napokra bontva (az ital fajtáját és darabszámát, a napközben felírt italoknál az időpontot is), és azt, hogy melyik napod melyik bulihoz tartozik.",
        "A bulikat, amelyekben részt veszel: a buli nevét és kódját, a buliba rendelt napjaid összesítését és a hányás-szavazatokat.",
        "Az ezekből számolt statisztikát (éves, összesített és napi) és a pontjaidat.",
        "A saját ivós játékaidat (név, létszám, eszközök, leírás), ha felveszel ilyet, és hogy megosztod-e őket a többiekkel.",
        "A barátaidat és a barátkéréseket (ki kit jelölt barátnak, és mikor), valamint a barátaidtól kapott kocsma-meghívókat.",
        "A kocsmáidat: a kocsma nevét, profilképét, meghívókódját és alapítóját, a tagokat és a belépésük idejét, a kocsmás buli kódját és napját, a kocsma chatjébe írt üzeneteidet (a szöveget és az időpontot), valamint a tagságodnál a havi ranglistához, hogy melyik hónapban hány hányásodat szavazták meg a bulijaid résztvevői.",
        "A naptáradat: a saját eseményeidet (megnevezés, első és utolsó nap, időpont, helyszín, megjegyzés), a Google Naptáradból általad kiválasztott eseményeket (csak a címüket, a napjukat és az időpontjukat), és azokat a bejelentett bulikat, amelyekre jelezted, hogy jössz.",
        "Az általad előre bejelentett bulikat: a buli nevét, az első és az utolsó napját, a kezdési időpontját (ha nem adtad meg, reggel 6:00), a helyszínét (ha megadtad), hogy te jelentetted be, és ha egy kocsmában jelentetted be, a kocsmát; a kocsmás bejelentéseknél azt is, hogy a tagok közül ki jelezte, hogy jön.",
        "A bulimeghívókat: ha egy barátod meghív egy bejelentett bulira, a meghívó (a buli neve, napjai, kezdési időpontja, helyszíne, és hogy ki hívott) a te fiókodnál tárolódik, amíg nem válaszolsz rá, vagy amíg a buli el nem múlik.",
        "Ha bekapcsolod az emlékeztetőt: a telefonod értesítési azonosítóját (ezt a Google Firebase Cloud Messaging adja, ezzel lehet a telefonodra értesítést küldeni), hogy hány perccel a kezdés előtt kérsz értesítést, és azoknak a bejelentett buliknak a nevét, helyszínét és kezdési idejét, amelyekre jössz, valamint hogy melyikről küldtünk már értesítést.",
        "A saját italneveidet, és hogy kategóriánként melyik fajtát választottad utoljára (ezt írja fel a +1 gomb).",
        "Azoknak a buliknak a kódját, amelyekben részt vettél. Ezt csak te látod, és azért tároljuk, hogy a fiókod törlésekor minden buliból törölhessük az adataidat.",
        "Azoknak a kocsmáknak az azonosítóját, amelyeknek tagja vagy vagy voltál. Ezt csak te látod, és azért tároljuk, hogy a fiókod törlésekor minden kocsmából törölhessük az üzeneteidet és a tagságodat.",
        "A hozzájárulásod és a Felhasználási feltételek elfogadásának időpontját.",
        "A telefonodon, a böngésző tárhelyén a mértékegység és a megjelenés (világos, sötét vagy automatikus) beállítását, a korábbi bulijaid listáját, a legutóbb választott kocsmát, hogy a chatben meddig olvastál, a bulijaidból számolt hányásszámot, és hogy azt melyik kocsmádba írtuk már be, a tulajdonos legutóbbi nullázásának idejét, hogy mely korábbi kocsmáidat ellenőrizte már az app, hogy melyik napon indította el az app a bejelentett bulidat, hogy a kocsmáid bejelentett bulijai közül meddig láttad az újakat, és ha bekapcsoltad az emlékeztetőt, ennek a telefonnak az értesítési azonosítóját (annak lenyomatát)."),
      h("Emlékeztetők"),
      para("Az emlékeztető alapból ki van kapcsolva; telefononként kapcsolhatod be (Profil, Beállítások, vagy a buli lapján), és a telefon engedélyt kér az értesítésekhez. Ilyenkor a telefonod értesítési azonosítót kap a Google Firebase Cloud Messaging szolgáltatásától, és az app a fent felsorolt adatokat a szerveren tárolja. Az értesítéseket egy ütemezett program küldi ki, amely az adatkezelő GitHub-fiókjában fut (GitHub Actions, a GitHub Inc. szolgáltatása); a program a küldéshez beolvassa az emlékeztetőt, a buli bejelentését, azt, hogy jössz-e még, és a telefonod azonosítóját, és ezeket a Google-nek adja át az értesítés kézbesítéséhez. A program az adatokat nem menti el máshová."),
      para("Ha kikapcsolod az emlékeztetőt vagy kijelentkezel, a telefonod azonosítója törlődik; ha a fiókodhoz már egy telefonon sincs bekapcsolva, az emlékeztetőid is. A már elkezdődött bulik emlékeztetőit a program egy napon belül törli. Az értesítés szövege (a buli neve, kezdése és helyszíne) a telefonod értesítései között jelenik meg, ezért a zárolt képernyőn is látszhat."),
      h("Google Naptár, Apple Naptár, térkép"),
      para("A bejelentett bulik lapján a „Google Naptárba” gomb a Google Naptár oldalát nyitja meg a buli nevével, kezdésével, napjaival, helyszínével és a meghívó linkjével kitöltve. Ezeket az adatokat így a Google megkapja (erre a Google adatvédelmi szabályai vonatkoznak); a Google Naptáradba csak akkor kerül, ha ott te elmented. Ehhez az app nem kér hozzáférést a Google-fiókodhoz."),
      para("Az „Apple Naptárba (.ics)” gomb ugyanezekből az adatokból naptárfájlt készít a telefonodon, és oda menti; a fájl nem megy át semmilyen szerveren, és csak akkor kerül a naptáradba, ha ott te hozzáadod."),
      para("A helyszín melletti „Megnyitás a térképen” link a Google Térképet nyitja meg a helyszín szövegével; ilyenkor a helyszín szövegét a Google megkapja (erre a Google adatvédelmi szabályai vonatkoznak). A tartózkodási helyedet az app nem kéri és nem kezeli."),
      para("Ha a Naptár fülön a Google Naptár importálását választod, a Google bejelentkezési ablakában te adsz az appnak csak olvasási hozzáférést a naptáraidhoz (Google Identity Services). Az app ezzel a hozzáféréssel, közvetlenül a telefonodról lekéri az eseményeidet az elmúlt 30 napból és a következő fél évből, és megmutatja őket; csak azokat menti el a naptáradba, amelyeket kiválasztasz, és azoknak is csak a címét, a napját és az időpontját (a leírásukat, a helyszínüket és a résztvevőiket nem). A hozzáférést (a Google által adott, legfeljebb egy óráig érvényes kulcsot) nem mentjük el, csak a telefon memóriájában van, amíg az app nyitva van. A hozzáférést az appban vagy a Google-fiókodban (myaccount.google.com) bármikor visszavonhatod. Ehhez a Google megkapja a bejelentkezésedhez szükséges adatokat; erre a Google adatvédelmi szabályai vonatkoznak."),
      h("Mire használjuk?"),
      para("Kizárólag az app működéséhez: hogy a napi napló, a számlálók, a statisztika, a grafikon, a verseny, a barátok, a kocsmák, a chat és a havi ranglista működjön, és a buli résztvevői lássák egymás italait. Az e-mail-címet csak a jelszó visszaállításához és a cím megerősítéséhez használjuk. Nincs reklám, az adataidat nem adjuk el és nem adjuk át senkinek, és más célra nem használjuk."),
      h("Mi a jogalap?"),
      para("A hozzájárulásod (GDPR 6. cikk (1) bekezdés a) pont). Mivel az italfogyasztásra vonatkozó adatok egészségügyi jellegűnek is tekinthetők, ezekhez kifejezett hozzájárulást kérünk (GDPR 9. cikk (2) bekezdés a) pont). A hozzájárulásodat bármikor visszavonhatod a fiókod törlésével; ez nem érinti a korábbi adatkezelés jogszerűségét."),
      h("Ki látja az adataidat?"),
      para("A napi naplód részleteit (hogy melyik napon pontosan mit ittál, és melyik napod melyik bulihoz tartozik), a naptáradat, a saját italneveidet, a meg nem osztott ivós játékaidat és a barátlistádat csak te látod. Egy barátkérést a küldője és a címzettje lát; ha egy barátodat meghívod egy kocsmába, ő látja a meghívót (a kocsma nevét, képét és meghívókódját)."),
      para("A többi bejelentkezett felhasználó látja a felhasználónevedet, a statisztikádat (kategóriánként: éves, összesített és napi bontásban) és a grafikonodat. Egy bulin a résztvevők látják a buliba rendelt napjaid összesítését fajtánként, a legutóbbi italaidat az időpontjukkal, a pontjaidat és a rólad szóló szavazatokat. Egy buli adatait az láthatja, akinek van fiókja és ismeri a buli kódját. Az ivós játékaid közül azokat, amelyeket megosztasz, minden bejelentkezett felhasználó látja a felhasználóneveddel együtt. Az e-mail-címedet és a jelszavadat senki más nem látja."),
      para("Egy előre bejelentett buli nevét, napjait, kezdési időpontját, helyszínét és bejelentőjét az láthatja, akinek van fiókja és ismeri a buli kódját (például megkapta a meghívó linket). Ha egy kocsmában jelented be, a kocsma tagjai látják, és azt is, hogy a tagok közül ki jelezte, hogy jön; ha egy kocsmás bulira jelzed, hogy jössz, ezt a kocsma tagjai látják. Egy bulimeghívót a címzettje és a küldője lát; ha a meghívott elfogadja vagy elutasítja, a meghívó törlődik."),
      para("Egy kocsma nevét, profilképét és tagjainak listáját az láthatja, akinek van fiókja és megvan a kocsma meghívókódja vagy meghívó linkje. A kocsma chatjét, a tagok belépési idejét, az alapítót, a meghívókódot és a kocsmás bulit csak a kocsma tagjai látják. A havi ranglistán a kocsma tagjai a havi pontjaidat, italaid számát és azt is látják, hogy abban a hónapban hány hányásodat szavazták meg a bulijaid résztvevői. Az italok a statisztikádból számolódnak, amelyet a többi felhasználó egyébként is lát; a hányások számát a telefonod számolja ki a bulijaid szavazataiból (ugyanazzal a szabállyal, mint a buli versenyében), és beírja a kocsmáidba."),
      para("Adatfeldolgozó a Google (Firebase szolgáltatás, az emlékeztetőknél a Firebase Cloud Messaging is) és az emlékeztetők kiküldésénél a GitHub (GitHub Actions). Az adatbázis európai szervereken van; a bejelentkezési adatokat a Google az EU–USA adatvédelmi keretrendszer és szerződéses garanciák alapján az Egyesült Államokban is kezelheti. Az oldal betöltésekor a GitHub (a tárhely) és a Google (betűtípusok, Firebase) a működéshez szükséges technikai adatokat, például az IP-címedet is megkapja."),
      h("A tulajdonos jogosultságai"),
      para("Az app tulajdonosa (az adatkezelő) a visszaélések kezelése és a hibák javítása érdekében átnevezhet felhasználókat, javíthatja vagy nullázhatja a buli-számlálókat (ilyenkor a buliba rendelt napjaidat is), mindenkinél egyszerre nullázhatja a fogyasztást (a napi naplóban felírt italokat, a statisztikát, a buli-összesítéseket és a hányás-szavazatokat), törölhet szavazatokat, bulikat és felhasználói adatokat, és letilthat fiókokat. Ehhez a saját fiókjával, a jelszava újbóli megadása után fér hozzá, és minden ilyen műveletet naplózunk. Ugyanígy kocsmákat törölhet, tagot távolíthat el egy kocsmából, chat-üzeneteket és megosztott ivós játékokat törölhet. Ehhez a tulajdonos a bulik és a kocsmáid listáját, a barátlistádat, a hozzájárulásod időpontját, a napi naplódat, a naptáradat, valamint a kocsmák adatait, bejelentett bulijait és üzeneteit is láthatja. A tulajdonos a Firebase kezelőfelületén keresztül is hozzáfér az adatokhoz."),
      h("Meddig tároljuk?"),
      para("Amíg a fiókod létezik. A naptári eseményeidet addig, amíg nem törlöd őket; a bejelentett bulit a bejelentője lemondhatja, a kocsmás bejelentést a kocsma alapítója is törölheti. A chat-üzeneteket addig tároljuk, amíg a szerzőjük, a kocsma alapítója vagy a tulajdonos nem törli őket, vagy amíg a kocsma meg nem szűnik; ha kilépsz egy kocsmából, az üzeneteid ott maradnak. Ha törlöd a fiókodat, a profilod, a felhasználóneved, a statisztikád, a napi naplód, a naptárad, az ivós játékaid, a barátságaid és a barátkéréseid, minden chat-üzeneted, az általad bejelentett bulik bejelentése (ezek elmaradnak), a „jövök” jelzéseid, a neked küldött és az általad küldött, még meg nem válaszolt bulimeghívók, az emlékeztetőid és a telefonjaid értesítési azonosítói, valamint a buli-összesítéseid és a szavazataid minden olyan buliból azonnal törlődnek, amelyről az app tud (amelyet bármelyik eszközödön megnyitottál ezzel a fiókkal, vagy amelyhez napot rendeltél). A kocsmáidból kilépsz: ahol alapító vagy, a kocsmát a legrégebbi tag kapja meg; ahol te vagy az utolsó tag, a kocsma minden adatával törlődik. Ha egy régebbi buliban mégis maradna adatod, például egy azóta nem használt telefonról, az adatkezelő kérésre törli. A mások által rólad leadott szavazatokban csak egy azonosító marad, ami már senkihez sem köthető. A bulik neve a bulihoz tartozik, ezért az megmarad."),
      h("Milyen jogaid vannak?"),
      para("Jogod van hozzáférni az adataidhoz (ezek nagy részét az appban látod), helyesbíteni őket (a napi naplód bármelyik napja és a felhasználóneved az appban módosítható), törölni őket (Profil, Fiókom törlése), kérni az adataid másolatát, és visszavonni a hozzájárulásodat. Kérésekkel az adatkezelőhöz fordulhatsz a fenti elérhetőségen. Panaszt a Nemzeti Adatvédelmi és Információszabadság Hatóságnál tehetsz (NAIH, 1055 Budapest, Falk Miksa utca 9–11., www.naih.hu)."),
      h("Új funkciók"),
      para("Az appba később új funkciók kerülhetnek (például térkép). Ha egy új funkció új adatot kezelne, előbb frissítjük ezt a tájékoztatót, és újra kérjük a hozzájárulásodat."),
      h("Korhatár"),
      para("Az appot csak 18. életévüket betöltött személyek használhatják."),
      h("Felhasználási feltételek"),
      el("p", {}, "Az app használatának szabályairól és a felelősség kizárásáról a ",
        el("button", { type: "button", class: "link-in", onclick: () => openSheet({ type: "terms", back: { type: "privacy" } }) }, "Felhasználási feltételek"),
        " szólnak."));
  }
  // A Felhasználási feltételek lap szövege (a FEJLESZTES.md-ben rögzített szöveg; a nevet és az elérhetőséget a config.js adja).
  function termsContent() {
    const p = privacyInfo();
    const h = (t) => el("h3", { class: "cond", text: t });
    const para = (t) => el("p", { text: t });
    return el("div", { class: "privacy terms" },
      el("p", { class: "muted small", text: "Utolsó módosítás: " + TERMS_DATE }),
      h("1. Az app és az üzemeltető"),
      para("A Másnapló egy baráti társaság saját, ingyenes, nem kereskedelmi alkalmazása, amely a felhasználók által beírt adatok alapján nyilvántartja és megjeleníti az italfogyasztást. Az app fejlesztője, tulajdonosa és üzemeltetője: " + p.controller + " (a továbbiakban: üzemeltető). Elérhetőség: " + p.contact + ". Az app használatáért az üzemeltető semmilyen díjat vagy más ellenszolgáltatást nem kér és nem kap."),
      h("2. Ki használhatja?"),
      para("Az appot csak 18. életévét betöltött személy használhatja. A regisztrációval, illetve a feltételek elfogadásával kijelented, hogy elmúltál 18 éves, és ezeket a feltételeket elfogadod. Ha nem fogadod el őket, ne használd az appot; a fiókodat bármikor törölheted."),
      h("3. Felelős alkoholfogyasztás"),
      para("Az app nem ösztönöz alkoholfogyasztásra. A pontok, a verseny, a rangsorok és az ivós játékok kizárólag szórakoztató jellegűek, nem célok és nem elvárások. Mindenki maga dönt arról, iszik-e és mennyit, és maga felel a saját egészségéért, biztonságáért és magatartásáért. Ittasan ne vezess, és ne végezz olyan tevékenységet, amelyhez józanság kell. Senkit ne biztass és ne kényszeríts ivásra. Ha úgy érzed, hogy az alkoholfogyasztásod gondot okoz, fordulj orvoshoz vagy más szakemberhez."),
      h("4. Az app nem orvosi és nem mérőeszköz"),
      para("Az appban megjelenő mennyiségek (például egy rövid 4 cl, egy sör 5 dl) becslések, a felhasználók által beírt adatokon alapulnak, és eltérhetnek a valóságtól. Az app nem méri és nem becsüli a véralkoholszintet, nem nyújt orvosi tanácsot, és nem alkalmas annak megítélésére, hogy valaki vezethet-e, dolgozhat-e, vagy hogy egészségügyi szempontból mennyi alkohol biztonságos számára."),
      h("5. Ivós játékok és a felhasználók által beírt tartalom"),
      para("Az appban kétféle ivós játék van: az app saját játékai, és azok, amelyeket a felhasználók készítenek (és megoszthatnak egymással). A felhasználók által készített ivós játékokat az üzemeltető nem ellenőrzi és nem ajánlja. Az üzemeltető egyik ivós játékért sem vállal felelősséget, sem az app saját játékaiért, sem a felhasználók által készítettekért, és az ezekből eredő károkért vagy személyi sérülésekért sem, a 7. pontban leírt keretek között. Minden játékot mindenki a saját felelősségére játszik; tartsátok be a jogszabályokat és a helyszín szabályait, és vegyétek figyelembe egymás egészségét és határait. Mindenki maga felel azért, amit az appba beír (italok, nevek, szavazatok, játékok, kocsmák, chat-üzenetek, naptári események és bejelentett bulik). Tilos jogsértő, mások jogait vagy jó hírnevét sértő, illetve bántó tartalmat beírni. Az üzemeltető az ilyen tartalmat eltávolíthatja, a fiókot letilthatja."),
      h("6. Az app „ahogy van” működik"),
      para("Az app egy baráti társaság szabadidős, ingyenes fejlesztése. Az üzemeltető nem vállal kötelezettséget és nem ad garanciát arra, hogy az app hibátlanul vagy megszakítás nélkül működik, hogy az adatok pontosak, teljesek vagy mindig elérhetők, illetve hogy nem vesznek el. Az üzemeltető az appot bármikor módosíthatja, szüneteltetheti vagy megszüntetheti. Az app külső szolgáltatásokat használ (Google Firebase, GitHub); ezek működéséért az üzemeltető nem felel."),
      h("7. A felelősség kizárása"),
      para("Az appot mindenki a saját felelősségére használja. Az üzemeltető a jogszabályok által megengedett legteljesebb mértékben kizárja a felelősségét minden olyan kárért, ideértve különösen a vagyoni kárt, az elmaradt hasznot, az adatvesztést, a nem vagyoni sérelmet és a személyi sérülést is, amely"),
      el("ul", { class: "dash" },
        el("li", { text: "az app használatából vagy a használat lehetetlenségéből," }),
        el("li", { text: "az appban megjelenő adatokra, számokra vagy tartalmakra való hagyatkozásból," }),
        el("li", { text: "az alkoholfogyasztásból, az ivós játékokból, illetve a felhasználók egymás közötti vagy az appon kívüli magatartásából, vagy" }),
        el("li", { text: "a külső szolgáltatások hibájából vagy kieséséből" })),
      para("ered."),
      para("Ez a kizárás nem vonatkozik azokra az esetekre, amelyekben a felelősség kizárását vagy korlátozását jogszabály tiltja, így különösen a szándékosan okozott kárra, valamint az emberi életet, testi épséget vagy egészséget megkárosító kárra; ezekben az esetekben az üzemeltető a jogszabályok szerint felel."),
      h("8. A felhasználó felelőssége"),
      para("A felhasználó felel azért a kárért, amelyet e feltételek megszegésével, illetve jogsértő tartalom beírásával vagy jogsértő magatartással másoknak vagy az üzemeltetőnek okoz."),
      h("9. Módosítás"),
      para("Az üzemeltető ezeket a feltételeket módosíthatja. Lényeges módosítás esetén az app a következő megnyitáskor megmutatja az új feltételeket, és a további használathoz újra el kell fogadni őket."),
      h("10. Egyéb rendelkezések"),
      el("p", {}, "Ezekre a feltételekre a magyar jog az irányadó. Ha valamelyik rendelkezésük érvénytelen vagy végrehajthatatlan, az a többi rendelkezés érvényességét nem érinti; az érvénytelen rendelkezés helyett a jogszabályok által megengedett, ahhoz legközelebb álló szabályt kell alkalmazni. Az adataid kezeléséről az ",
        el("button", { type: "button", class: "link-in", onclick: () => openSheet({ type: "privacy", back: { type: "terms" } }) }, "Adatkezelési tájékoztató"),
        " szól."));
  }
  function pickView() {
    const sec = el("section", { class: "onboard" });
    sec.append(el("h2", { class: "hero cond", text: "Még egy lépés" }));
    sec.append(el("p", { class: "lead", text: "A fiókod megvan, már csak egy egyedi felhasználónév hiányzik." }));
    if (S.pickMsg) sec.append(el("p", { class: "note", text: S.pickMsg }));
    const msg = el("p", { class: "msg", role: "status" });
    const user = el("input", { id: "pickUser", class: "field big", type: "text", maxlength: 20, autocomplete: "username",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "go", placeholder: "pl. zsombi" });
    const btn = el("button", { type: "button", class: "btn big wide" }, "Mentés");
    btn.addEventListener("click", () => doPickname(user.value, msg, btn));
    user.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doPickname(user.value, msg, btn); } });
    sec.append(el("div", { class: "stack" },
      el("label", { class: "lbl", for: "pickUser", text: "Felhasználónév" }), user,
      el("p", { class: "hint", text: USERNAME_HINT }), btn), msg,
      el("button", { type: "button", class: "link-btn", onclick: logout }, "Kijelentkezés"));
    return sec;
  }

  /* ---------- tulajdonosi menü ---------- */
  function ownerUnlocked() { return S.isOwner && S.ownerUntil > Date.now(); }
  function ownerStatsDay() {
    const t = (S.partyMeta && S.partyMeta.createdAt) || guessStart();
    return dayKey(t);
  }
  function ownerErrorText(e) {
    const c = errCode(e);
    if (c === "permission-denied") return "A szerver nem engedte. Lehet, hogy lejárt a feloldás, vagy a tulajdonosi azonosító nincs beírva a Firestore szabályokba.";
    if (c === "app/taken") return "Ez a felhasználónév már foglalt.";
    if (c === "app/no-player") return "Ez a résztvevő már nincs a buliban.";
    if (c === "aborted" || c === "failed-precondition") return "Közben változtak az adatok. Próbáld újra.";
    return authErrorText(e);
  }
  async function ownerAction(fn, okText, after) {
    if (!ownerUnlocked()) { S.ownerUntil = 0; toast("Lejárt a feloldás. Add meg újra a jelszavadat."); openSheet({ type: "owner" }); return false; }
    if (navigator.onLine === false) { toast("Ehhez internet kell."); return false; }
    try {
      await fn();
      if (okText) toast(okText);
      if (after) after();
      return true;
    } catch (e) {
      console.error(e);
      if (errCode(e) === "permission-denied") S.ownerUntil = 0;
      toast(ownerErrorText(e));
      return false;
    }
  }
  async function doOwnerUnlock(pw, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    if (!pw) { say("Add meg a jelszavadat.", true); return; }
    btn.disabled = true;
    say("Ellenőrzés…");
    try {
      await S.backend.ownerUnlock(pw);
      S.ownerUntil = Date.now() + OWNER_WINDOW_MS;
      openSheet({ type: "owner" });
    } catch (e) {
      console.error(e);
      btn.disabled = false;
      const c = errCode(e);
      say(["auth/invalid-credential", "auth/wrong-password", "auth/invalid-login-credentials"].includes(c) ? "Hibás jelszó." : authErrorText(e), true);
    }
  }
  function ownerBump(uid, cid, name, delta) {
    if (!S.party) return;
    const party = S.party;
    ownerAction(() => S.backend.adminEditPlayer(party, uid, [{ type: "bump", cid, name, delta }], ownerStatsDay(),
      displayName(uid, S.docs.get(uid)) + ": " + name + " " + (delta > 0 ? "+1" : "−1")));
  }
  function ownerLogText(e) {
    const who = e.target ? displayName(e.target, S.docs.get(e.target)) : "";
    const names = { rename: "Átnevezés", ban: "Letiltás", unban: "Letiltás feloldása", wipe: "Adatok törlése", edit: "Számláló javítása",
      reset: "Számlálók nullázása", resetall: "Minden fogyasztás nullázása", clearvotes: "Szavazatok törlése", deleteparty: "Buli törlése",
      kdelete: "Kocsma törlése", kmsg: "Üzenet törlése", kkick: "Kocsmatag eltávolítása", gdelete: "Megosztott játék törlése" };
    const parts = [names[e.action] || e.action];
    if (e.detail) parts.push(e.detail); else if (who) parts.push(who);
    if (e.party) parts.push("(" + e.party + ")");
    return parts.join(": ").replace(": (", " (");
  }
  function ownerBody() {
    const wrap = el("div", { class: "settings" });
    const missing = privacyMissingText();
    if (missing) wrap.append(el("p", { class: "note warn", text: missing }));
    if (!ownerUnlocked()) {
      const pw = el("input", { id: "ownerPw", class: "field", type: "password", maxlength: 128, autocomplete: "current-password", enterkeyhint: "done" });
      const msg = el("p", { class: "msg", role: "status" });
      const btn = el("button", { type: "button", class: "btn wide" }, "Feloldás");
      btn.addEventListener("click", () => doOwnerUnlock(pw.value, msg, btn));
      pw.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doOwnerUnlock(pw.value, msg, btn); } });
      wrap.append(
        el("p", { text: "A tulajdonosi műveletekhez add meg újra a jelszavadat. A feloldás kb. 15 percig érvényes, utána a szerver újra kéri." }),
        el("label", { class: "lbl", for: "ownerPw", text: "Jelszó" }), pw, btn, msg);
      return wrap;
    }
    const mins = Math.max(1, Math.round((S.ownerUntil - Date.now()) / 60000));
    wrap.append(el("p", { class: "note", text: "Feloldva még kb. " + mins + " percig. Minden tulajdonosi művelet bekerül a naplóba." }));

    wrap.append(el("h3", { class: "settings-sub cond first", text: "Felhasználók" }));
    const users = [...S.stats.entries()].filter(([, st]) => st.username)
      .sort((a, b) => a[1].username.localeCompare(b[1].username, "hu", { sensitivity: "base" }));
    if (!users.length) wrap.append(el("p", { class: "muted", text: "Még nincs felhasználó." }));
    const ul = el("ul", { class: "owner-users" });
    for (const [uid, st] of users) {
      const flags = [];
      if (uid === S.myId) flags.push("te");
      if (S.bans.has(uid)) flags.push("letiltva");
      if (S.docs.has(uid)) flags.push("ezen a bulin");
      ul.append(el("li", {}, el("button", { type: "button", class: "owner-user", onclick: () => openSheet({ type: "ownerUser", uid }) },
        el("span", { class: "dot", style: "background:" + colorFor(uid), "aria-hidden": "true" }),
        el("span", { class: "ou-name", text: st.username }),
        flags.length ? el("span", { class: "ou-flags" + (S.bans.has(uid) ? " bad" : ""), text: flags.join(", ") }) : null)));
    }
    wrap.append(ul);

    if (S.party && S.phase === "ready") {
      const party = S.party;
      const title = partyName(party);
      wrap.append(el("h3", { class: "settings-sub cond", text: "Ez a buli" }),
        el("p", { class: "muted", text: "Egy ember számlálóját a buliban a nevére, majd a kategóriájára koppintva javíthatod, amíg a tulajdonosi mód fel van oldva." }),
        el("button", { type: "button", class: "btn danger wide",
          onclick: () => confirmSheet("A(z) „" + title + "” buli minden adata (minden résztvevő buli-összesítése, a szavazatok és a buli neve) véglegesen törlődik. A résztvevők napi naplója és statisztikája megmarad, a napjaik csak már nem tartoznak ehhez a bulihoz.", "Törlöm a bulit",
            () => ownerAction(() => S.backend.adminDeleteParty(party, title), "A buli törölve.", () => { forgetParty(party); closeSheet(); backToToday(); })) },
          "A buli törlése"));
    }

    wrap.append(el("h3", { class: "settings-sub cond", text: "Kocsmák" }),
      el("button", { type: "button", class: "btn secondary wide", onclick: () => openSheet({ type: "ownerKocsmak", back: { type: "owner" } }) }, "Kocsmák kezelése"));

    wrap.append(el("h3", { class: "settings-sub cond", text: "Újrakezdés" }),
      el("p", { class: "muted", text: "Mindenkinél nulláról indul minden fogyasztás. A fiókok, a barátok, a kocsmák, a chat, a bulik és az ivós játékok megmaradnak." }),
      el("button", { type: "button", class: "btn danger wide", onclick: () => openSheet({ type: "ownerReset", back: { type: "owner" } }) }, "Minden fogyasztás nullázása"));

    wrap.append(el("h3", { class: "settings-sub cond", text: "Napló" }));
    const logBox = el("div", { class: "owner-log" }, el("p", { class: "muted", text: "Betöltés…" }));
    wrap.append(logBox);
    if (typeof S.backend.adminLog === "function") {
      S.backend.adminLog(20).then((rows) => {
        logBox.replaceChildren();
        if (!rows.length) { logBox.append(el("p", { class: "muted", text: "Még nincs bejegyzés." })); return; }
        const list = el("ol", { class: "feed" });
        for (const r of rows) {
          let when = "";
          try { when = new Date(r.at).toLocaleString("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) {}
          list.append(el("li", {}, el("span", { text: ownerLogText(r) }), el("span", { class: "f-when", text: when })));
        }
        logBox.append(list);
      }).catch(() => { logBox.replaceChildren(el("p", { class: "muted", text: "A napló nem tölthető be." })); });
    }
    return wrap;
  }
  const RESET_WORD = "NULLÁZÁS";
  function ownerResetBody() {
    const wrap = el("div", { class: "stack" });
    if (!ownerUnlocked()) {
      wrap.append(el("p", { text: "Lejárt a feloldás." }),
        el("button", { type: "button", class: "btn wide", onclick: () => openSheet({ type: "owner" }) }, "Feloldás"));
      return wrap;
    }
    const input = el("input", { id: "resetWord", class: "field", type: "text", maxlength: 20, autocomplete: "off",
      autocapitalize: "characters", spellcheck: "false", enterkeyhint: "done" });
    const msg = el("p", { class: "msg", role: "status" });
    const btn = el("button", { type: "button", class: "btn danger wide" }, "Nullázom");
    const go = () => doOwnerReset(input.value, msg, btn);
    btn.addEventListener("click", go);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    wrap.append(
      el("p", { class: "confirm-text", text: "Mindenkinél törlődik minden felírt ital: a napi napló italai, a statisztika (éves, összesített, napi), minden buli-összesítés és minden hányás-szavazat, így a havi ranglisták is nulláról indulnak. Megmaradnak: a fiókok, a barátok, a kocsmák és a chat, a bulik (a nevük, és hogy kinek melyik napja tartozik hozzájuk), a saját italnevek és az ivós játékok. Ezt nem lehet visszavonni." }),
      el("label", { class: "lbl", for: "resetWord", text: "A megerősítéshez írd be: " + RESET_WORD }), input, btn, msg);
    return wrap;
  }
  async function doOwnerReset(word, msg, btn) {
    const say = (t, err) => { msg.textContent = t; msg.classList.toggle("err", !!err); };
    if (String(word || "").trim().toLocaleUpperCase("hu-HU") !== RESET_WORD) { say("A megerősítéshez írd be: " + RESET_WORD, true); return; }
    if (typeof S.backend.adminResetConsumption !== "function") return;
    btn.disabled = true;
    say("Nullázás…");
    let sum = null;
    const ok = await ownerAction(async () => { sum = await S.backend.adminResetConsumption((t) => say("Nullázás: " + t)); }, null, null);
    btn.disabled = false;
    if (!ok || !sum) { say("Nem sikerült befejezni. Nézd meg a netet, és indítsd újra (nyugodtan újra lehet futtatni).", true); return; }
    say("Kész: " + sum.users + " felhasználó, " + sum.days + " nap, " + sum.players + " buli-összesítés és " + sum.votes + " szavazat nullázva."
      + (sum.failed ? " " + sum.failed + " régi dokumentumot nem sikerült (a konzolon látszik, melyiket)." : ""), !!sum.failed);
    toast("Minden fogyasztás nullázva.");
  }
  function ownerUserBody(uid) {
    const wrap = el("div", { class: "settings" });
    const st = S.stats.get(uid) || {};
    const name = st.username || displayName(uid, S.docs.get(uid));
    const self = uid === S.myId;
    const banned = S.bans.has(uid);
    if (!ownerUnlocked()) {
      wrap.append(el("p", { text: "Lejárt a feloldás." }),
        el("button", { type: "button", class: "btn wide", onclick: () => openSheet({ type: "owner" }) }, "Feloldás"));
      return wrap;
    }
    const copyBtn = el("button", { type: "button", class: "btn secondary" }, "Másolás");
    copyBtn.addEventListener("click", async () => { try { await navigator.clipboard.writeText(uid); toast("Fiókazonosító kimásolva."); } catch (e) { toast(uid); } });
    wrap.append(el("p", { class: "muted" }, "Fiókazonosító: ", el("span", { class: "code", text: uid })), copyBtn,
      el("p", { class: banned ? "vote-result bad" : "muted", text: banned ? "Ez a fiók le van tiltva." : "A fiók aktív." }));

    const input = el("input", { id: "ownerRename", class: "field", type: "text", maxlength: 20, autocomplete: "off",
      autocapitalize: "none", spellcheck: "false", enterkeyhint: "done" });
    input.value = name;
    const rbtn = el("button", { type: "button", class: "btn" }, "Mentés");
    const doRename = () => {
      const username = input.value.trim();
      if (!USERNAME_RE.test(username)) { toast("A felhasználónév: " + USERNAME_HINT); return; }
      if (username === name) return;
      const oldKey = st.username ? st.username.toLowerCase() : null;
      ownerAction(() => S.backend.adminRename(uid, username, username.toLowerCase(), oldKey), "Átnevezve: " + username, () => {
        if (self) { S.username = username; S.usernameKey = username.toLowerCase(); checkMyParty(); }
        openSheet({ type: "ownerUser", uid });
      });
    };
    rbtn.addEventListener("click", doRename);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doRename(); } });
    wrap.append(el("div", {}, el("label", { class: "lbl", for: "ownerRename", text: "Felhasználónév átírása" }), el("div", { class: "add-inline" }, input, rbtn)));

    if (S.party && S.phase === "ready" && S.docs.has(uid)) {
      const party = S.party;
      wrap.append(el("h3", { class: "settings-sub cond", text: "Ezen a bulin" }),
        el("button", { type: "button", class: "btn secondary wide",
          onclick: () => confirmSheet(name + " összes számlálója nullára áll ezen a bulin (a buliba tartozó napjain is), és a statisztikájából is levonódik.", "Nullázom",
            () => ownerAction(() => S.backend.adminEditPlayer(party, uid, [{ type: "reset" }], ownerStatsDay(), name), "Nullázva.", () => openSheet({ type: "ownerUser", uid }))) },
          "Számlálóinak nullázása"),
        el("button", { type: "button", class: "btn secondary wide",
          onclick: () => confirmSheet("Minden róla szóló hányás-szavazat törlődik ezen a bulin.", "Törlöm",
            () => ownerAction(() => S.backend.adminClearVotesAbout(party, uid, name), "A szavazatok törölve.", () => openSheet({ type: "ownerUser", uid }))) },
          "A róla szóló hányás-szavazatok törlése"));
    }

    if (!self) {
      wrap.append(el("h3", { class: "settings-sub cond", text: "Fiók" }),
        el("button", { type: "button", class: "btn secondary wide",
          onclick: () => confirmSheet(banned ? name + " újra használhatja az appot." : name + " ezután semmit nem lát és nem írhat az appban, de a saját fiókját törölheti.",
            banned ? "Feloldom" : "Letiltom",
            () => ownerAction(() => S.backend.adminBan(uid, !banned, name), banned ? "A letiltás feloldva." : "Letiltva.", () => {
              if (banned) S.bans.delete(uid); else S.bans.add(uid);
              openSheet({ type: "ownerUser", uid });
            })) },
          banned ? "Letiltás feloldása" : "Letiltás"),
        el("button", { type: "button", class: "btn danger wide",
          onclick: () => confirmSheet(name + " profilja, felhasználóneve, statisztikája, napi naplója, ivós játékai, számlálói és szavazatai minden ismert buliból, chat-üzenetei, barátságai és barátkérései véglegesen törlődnek, és kikerül a kocsmáiból (ahol alapító, ott a legrégebbi tag kapja meg a kocsmát). Ha nem szeretnéd, hogy újra regisztráljon ezzel a fiókkal, előbb tiltsd le.", "Törlöm",
            () => ownerAction(() => S.backend.adminWipe(uid, [...new Set([...loadParties().map(p => p.code), ...(S.party ? [S.party] : [])])], name), "Az adatai törölve.", () => openSheet({ type: "owner" }))) },
          "Összes adatának törlése"),
        el("p", { class: "muted small", text: "A belépési rekordot (a Firebase-fiókot) csak a Firebase konzolban lehet törölni: Authentication, Users, majd keresd meg a fenti fiókazonosítót." }));
    }
    return wrap;
  }
  function bannedView() {
    return el("section", { class: "onboard" },
      el("h2", { class: "hero cond", text: "Letiltva" }),
      el("p", { class: "lead", text: "Az app tulajdonosa letiltotta a fiókodat, ezért most nem használhatod az appot. Ha szerinted ez tévedés, keresd az adatkezelőt." }),
      el("p", { class: "muted", text: "Adatkezelő: " + privacyInfo().controller + ". Elérhetőség: " + privacyInfo().contact + "." }),
      el("button", { type: "button", class: "link-btn", onclick: () => openSheet({ type: "terms" }) }, "Felhasználási feltételek"),
      el("button", { type: "button", class: "link-btn", onclick: () => openSheet({ type: "privacy" }) }, "Adatkezelési tájékoztató"),
      el("button", { type: "button", class: "link-btn", onclick: () => openSheet({ type: "delete" }) }, "Fiókom törlése"),
      el("button", { type: "button", class: "link-btn", onclick: logout }, "Kijelentkezés"));
  }

  function emailSettings() {
    const box = el("div", { class: "stack" });
    if (S.emailReal) {
      box.append(el("p", {}, "E-mail-cím: ", el("strong", { class: "code", text: S.email })),
        el("p", { class: "muted small", text: (S.emailVerified ? "Megerősítve. " : "Még nincs megerősítve. ") + "Ezzel lépsz be, és erre kérhetsz új jelszót. Senki más nem látja." }));
      if (!S.emailVerified) {
        const rb = el("button", { type: "button", class: "btn secondary wide" }, "Megerősítő levél újraküldése");
        rb.addEventListener("click", () => doResend(rb));
        box.append(rb);
      }
      return box;
    }
    const pending = lsGet("strigula-pending-email");
    const em = el("input", { id: "setEmail", class: "field", type: "email", maxlength: 120, autocomplete: "email",
      autocapitalize: "none", spellcheck: "false", placeholder: "pl. nev@gmail.com" });
    const pw = el("input", { id: "setEmailPw", class: "field", type: "password", maxlength: 128, autocomplete: "current-password" });
    const msg = el("p", { class: "msg", role: "status" });
    const btn = el("button", { type: "button", class: "btn wide" }, "E-mail-cím hozzáadása");
    btn.addEventListener("click", () => doAddEmail(em.value, pw.value, msg, btn));
    if (pending) box.append(el("p", { class: "note", text: "Megerősítésre vár: " + pending + ". Kattints a levélben lévő linkre, utána ezzel az e-mail-címmel lépj be." }));
    box.append(
      el("label", { class: "lbl", for: "setEmail", text: "E-mail-cím hozzáadása (nem kötelező)" }), em,
      el("p", { class: "hint", text: "Csak az elfelejtett jelszó visszaállításához kell, senki más nem látja. Ha megadod, utána a belépésnél ezt használd." }),
      el("label", { class: "lbl", for: "setEmailPw", text: "A jelszavad a megerősítéshez" }), pw, btn, msg);
    return box;
  }

  /* ---------- értesítés ---------- */
  let toastTimer = null;
  function toast(text, undo) {
    $("#toastText").textContent = text;
    const u = $("#toastUndo");
    u.hidden = !undo;
    u.onclick = undo ? () => { hideToast(); undo(); } : null;
    $("#toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, undo ? 5000 : 4000);
  }
  function hideToast() { $("#toast").hidden = true; clearTimeout(toastTimer); }

  /* ---------- telepítés, offline héj ---------- */
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    S.installPrompt = e;
    if (S.phase === "ready") renderAll();
  });
  window.addEventListener("appinstalled", () => { S.installPrompt = null; if (S.phase === "ready") renderAll(); });
  // Értesítésre koppintva a már nyitott app a service workertől kapja meg a buli kódját.
  if ("serviceWorker" in navigator) {
    try {
      navigator.serviceWorker.addEventListener("message", (e) => {
        const d = e && e.data;
        if (d && d.type === "masnaplo-open" && typeof d.code === "string") openFromPush(d.code);
      });
    } catch (e) {}
  }
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }

  /* ---------- indulás ---------- */
  const bootTimer = setTimeout(() => { if (!S.started) { S.phase = "bootfail"; renderAll(); } }, 20000);
  window.strigulaStart = async function (backend, problem) {
    if (S.started) return;
    S.started = true;
    clearTimeout(bootTimer);
    if (!backend) { S.phase = problem || "error"; renderAll(); return; }
    S.backend = backend;
    S.myId = backend.uid;
    S.email = backend.email || "";
    S.emailReal = !!backend.emailIsReal;
    S.emailVerified = !!backend.emailVerified;
    if (S.emailReal) lsSet("strigula-pending-email", null);
    S.isOwner = !backend.isAnonymous && !!OWNER_UID && backend.uid === OWNER_UID;
    if (!backend.isAnonymous && typeof backend.isBanned === "function") {
      try { if (await backend.isBanned()) { S.phase = "banned"; renderAll(); return; } } catch (e) {}
    }
    if (backend.isAnonymous) {
      S.phase = "auth";
      renderAll();
      let legacy = false;
      try { legacy = typeof backend.hasLegacyData === "function" ? !!(await backend.hasLegacyData()) : false; } catch (e) {}
      if (!legacy) legacy = loadParties().length > 0;
      if (legacy && S.phase === "auth") {
        S.legacy = true;
        $("#main").dataset.screen = "";
        renderAll();
      }
      return;
    }
    let prof = null;
    try { prof = await backend.getMyProfile(); }
    catch (e) {
      console.error(e);
      S.phase = errCode(e) === "permission-denied" ? "rulesold" : "offline";
      renderAll();
      return;
    }
    const u = prof && typeof prof.username === "string" ? prof.username : "";
    if (!USERNAME_RE.test(u)) { S.phase = "pickname"; renderAll(); return; }
    S.username = u;
    S.usernameKey = typeof prof.usernameKey === "string" && prof.usernameKey ? prof.usernameKey : u.toLowerCase();
    let consentOk = false;
    if (typeof backend.getPrivate === "function") {
      try {
        const priv = await backend.getPrivate();
        consentOk = consentValid(priv && priv.consent);
        S.privParties = priv && priv.parties && typeof priv.parties === "object" ? priv.parties : null;
        S.migrated = priv && Number(priv.migrated) > 0 ? Number(priv.migrated) : 0;
        if (priv && priv.kocsmak && typeof priv.kocsmak === "object") {
          S.privK = {};
          for (const [kid, at] of Object.entries(priv.kocsmak)) if (KID_RE.test(kid)) S.privK[kid] = num(at) || 1;
        }
        S.prefs = sanitizePrefs(priv && priv.drinks);
      } catch (e) {
        console.error(e);
        if (errCode(e) === "permission-denied") { S.phase = "rulesold"; renderAll(); return; }
      }
    } else consentOk = true;
    if (!consentOk) { S.phase = "consent"; renderAll(); return; }
    startData();
  };
  // Félpercenként: frissülnek az „x perce” feliratok, és reggel 6-kor átvált a „Ma”.
  setInterval(() => {
    if (S.phase !== "ready" || document.hidden) return;
    if (!S.migrationDone && !S.migrating) runMigration();
    renderAll();
    autoStartPlans();
  }, 30000);
  renderAll();
  if (window.strigulaPending) window.strigulaStart(window.strigulaPending[0], window.strigulaPending[1]);
})();
