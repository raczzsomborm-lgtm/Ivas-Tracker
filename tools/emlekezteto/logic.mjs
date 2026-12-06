// Másnapló – emlékeztetők a bulik előtt: a küldés logikája (a Firebase-től független, így tesztelhető).
// A send.mjs adja hozzá az adatbázist (firebase-admin) és a Firebase Cloud Messaginget.
//
// Adatok (az app írja őket, lásd FEJLESZTES.md):
//   reminders/{uid}_{kód}: { uid, code, name, place, start (ms), sent?: { tokenAzonosító: start } }
//   pushTokens/{tid}:     { uid, token, lead (perc: 30 | 60 | 120), at }
//   parties/{kód}.plan:   { from, to, time?, place?, … } – ebből számoljuk a valódi kezdést (a bejelentő módosíthatta)
//   users/{uid}/events/p_{kód}: ha megvan, a felhasználó még jön
//   banned/{uid}: letiltott fiók
// Az időpontok helyi (Europe/Budapest) idők: a program a TZ=Europe/Budapest környezeti változóval fut.

export const LEADS = [30, 60, 120];
export const MAX_LEAD_MIN = 120;
const DAY_START_HOUR = 6;
const TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const DAY_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const CODE_RE = /^[a-z0-9-]{3,40}$/;
const HOUR = 3600e3;

export function planTime(v) { return typeof v === "string" && TIME_RE.test(v) ? v : "06:00"; }
// A bulinap reggel 6-tól másnap reggel 6-ig tart: a 6 óra előtti kezdés az első nap utáni éjszaka.
export function planStart(from, time) {
  if (typeof from !== "string" || !DAY_RE.test(from)) return NaN;
  const p = from.split("-").map(Number);
  const hm = planTime(time).split(":").map(Number);
  return new Date(p[0], p[1] - 1, p[2] + (hm[0] < DAY_START_HOUR ? 1 : 0), hm[0], hm[1]).getTime();
}
export function tLabel(time) { const t = planTime(time); return (Number(t.slice(0, 2)) < DAY_START_HOUR ? "éjjel " : "") + t; }
// „45 perc múlva”, „1 óra múlva”, „1 óra 20 perc múlva”
export function relText(ms) {
  const min = Math.max(0, Math.round(ms / 60000));
  if (min <= 5) return "pár perc múlva";
  if (min < 60) return min + " perc múlva";
  const h = Math.floor(min / 60), m = min % 60;
  return m < 5 ? h + " óra múlva" : h + " óra " + m + " perc múlva";
}
export function message(name, place, time, start, now) {
  const title = name + " – hamarosan kezdődik";
  const body = "Kezdés: " + tLabel(time) + " (" + relText(start - now) + ")" + (place ? " · " + place : "");
  return { title: title.slice(0, 120), body: body.slice(0, 240) };
}
const cleanName = (v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 40) : "");
const DEAD_TOKEN = new Set(["messaging/registration-token-not-registered", "messaging/invalid-registration-token"]);

/* Egy futás. store: az adatbázis és a küldés (send.mjs vagy a teszt hamis változata).
   - minden futáskor a következő 26 órában kezdődő emlékeztetők, óránként egyszer (a 10. perc előtti futásnál) az összes
     jövőbeli: így a bejelentő által előrébb hozott bulit is észrevesszük;
   - a kezdést mindig a buli bejelentéséből számoljuk; ha eltér, az emlékeztetőt kijavítjuk (és újra küldhető);
   - egy telefon akkor kap értesítést, ha a kezdésig már legfeljebb annyi idő van hátra, amennyit kért, és erre a
     kezdésre még nem kapott; a kezdés után már nem küldünk;
   - a lemondott buli, a „mégsem jövök” és a letiltott fiók emlékeztetője törlődik, a már nem élő token is. */
export async function run(store, opts = {}) {
  const now = opts.now ?? Date.now();
  const log = opts.log || (() => {});
  const full = opts.full ?? (new Date(now).getMinutes() < 10);
  const st = { checked: 0, fixed: 0, removed: 0, sent: 0, tokensRemoved: 0, failed: 0, cleaned: 0 };
  const list = await store.reminders(now - HOUR, full ? null : now + 26 * HOUR);
  const parties = new Map();
  const tokensOf = new Map();
  const party = async (code) => { if (!parties.has(code)) parties.set(code, await store.party(code)); return parties.get(code); };
  const tokens = async (uid) => { if (!tokensOf.has(uid)) tokensOf.set(uid, await store.tokens(uid)); return tokensOf.get(uid); };

  for (const r of list) {
    st.checked++;
    if (!r || typeof r.uid !== "string" || !CODE_RE.test(r.code || "")) { await store.deleteReminder(r.id); st.removed++; continue; }
    const p = await party(r.code);
    const plan = p && p.plan;
    if (!plan || !DAY_RE.test(plan.from || "")) { await store.deleteReminder(r.id); st.removed++; log("lemondva: " + r.id); continue; }
    const start = planStart(plan.from, plan.time);
    const name = cleanName(p.name) || cleanName(r.name) || "Buli";
    const place = typeof plan.place === "string" ? plan.place.slice(0, 100) : "";
    if (start !== r.start || name !== r.name || place !== (r.place || "")) {
      const fix = { start, name, place };
      if (start !== r.start) fix.sent = {};
      await store.updateReminder(r.id, fix);
      Object.assign(r, fix);
      st.fixed++;
    }
    if (start <= now || start - now > MAX_LEAD_MIN * 60e3) continue;
    const sent = (r.sent && typeof r.sent === "object") ? r.sent : {};
    const due = (await tokens(r.uid)).filter((t) => t && typeof t.token === "string" && sent[t.id] !== start
      && now >= start - (LEADS.includes(t.lead) ? t.lead : 60) * 60e3);
    if (!due.length) continue;
    if (await store.isBanned(r.uid)) { await store.deleteReminder(r.id); st.removed++; continue; }
    if (!(await store.eventExists(r.uid, r.code))) { await store.deleteReminder(r.id); st.removed++; log("már nem jön: " + r.id); continue; }
    const msg = message(name, place, plan.time, start, now);
    const data = { title: msg.title, body: msg.body, code: r.code, url: "./?buli=" + r.code, tag: "buli-" + r.code };
    const ttl = Math.max(60, Math.floor((start - now) / 1000));
    for (const t of due) {
      // Ugyanazt a telefont azóta egy másik fiók használja (kijelentkezés nélkül): annak szól, ez a bejegyzés elavult.
      const owners = await store.tokenOwners(t.token);
      const latest = owners.reduce((a, b) => ((b.at || 0) > (a ? a.at || 0 : -1) ? b : a), null);
      if (latest && latest.uid !== r.uid) { await store.deleteToken(t.id); st.tokensRemoved++; continue; }
      try {
        await store.send(t.token, data, ttl);
        await store.markSent(r.id, t.id, start);
        st.sent++;
        log("elküldve: " + r.id + " → " + t.id.slice(0, 8));
      } catch (e) {
        const code = (e && (e.code || (e.errorInfo && e.errorInfo.code))) || "";
        if (DEAD_TOKEN.has(code)) { await store.deleteToken(t.id); st.tokensRemoved++; log("nem élő token: " + t.id.slice(0, 8)); }
        else { st.failed++; log("hiba: " + r.id + " " + code + " " + (e && e.message)); }
      }
    }
  }
  // A már elkezdődött bulik emlékeztetői egy nap után törlődnek.
  for (const id of await store.oldReminders(now - 24 * HOUR, 200)) { await store.deleteReminder(id); st.cleaned++; }
  return st;
}
