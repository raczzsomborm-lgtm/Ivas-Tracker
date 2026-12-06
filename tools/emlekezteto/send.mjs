// Másnapló – emlékeztetők kiküldése. A GitHub Actions futtatja 10 percenként (.github/workflows/emlekezteto.yml).
// Kell hozzá a FIREBASE_SERVICE_ACCOUNT titok (a Firebase szolgáltatásfiók JSON kulcsa) és a TZ=Europe/Budapest.
// Kézzel (teszthez): FIREBASE_SERVICE_ACCOUNT="$(cat kulcs.json)" TZ=Europe/Budapest node send.mjs
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { run } from "./logic.mjs";

const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw || !raw.trim()) {
  console.log("::warning::Nincs beállítva a FIREBASE_SERVICE_ACCOUNT titok, ezért nem küldök emlékeztetőt (README: Emlékeztetők beállítása).");
  process.exit(0);
}
let account;
try { account = JSON.parse(raw); } catch (e) {
  console.log("::error::A FIREBASE_SERVICE_ACCOUNT titok nem érvényes JSON. A letöltött kulcsfájl teljes tartalmát másold be.");
  process.exit(1);
}
if (process.env.TZ !== "Europe/Budapest") console.log("::warning::A TZ nem Europe/Budapest, a kezdési időpontok eltolódhatnak.");

initializeApp({ credential: cert(account) });
const db = getFirestore();
const fcm = getMessaging();
const ids = (s) => s.docs.map((d) => Object.assign({ id: d.id }, d.data()));

const store = {
  async reminders(after, before) {
    let q = db.collection("reminders").where("start", ">", after);
    if (before != null) q = q.where("start", "<=", before);
    return ids(await q.get());
  },
  async party(code) { const s = await db.doc("parties/" + code).get(); return s.exists ? s.data() : null; },
  async tokens(uid) { return ids(await db.collection("pushTokens").where("uid", "==", uid).get()); },
  async tokenOwners(token) { return ids(await db.collection("pushTokens").where("token", "==", token).get()); },
  async isBanned(uid) { return (await db.doc("banned/" + uid).get()).exists; },
  async eventExists(uid, code) { return (await db.doc("users/" + uid + "/events/p_" + code).get()).exists; },
  async updateReminder(id, fields) { await db.doc("reminders/" + id).update(fields); },
  async markSent(id, tid, start) { await db.doc("reminders/" + id).update({ ["sent." + tid]: start }); },
  async deleteReminder(id) { await db.doc("reminders/" + id).delete(); },
  async deleteToken(id) { await db.doc("pushTokens/" + id).delete(); },
  async oldReminders(before, limit) { return (await db.collection("reminders").where("start", "<", before).limit(limit).get()).docs.map((d) => d.id); },
  async send(token, data, ttlSec) {
    return fcm.send({ token, data, webpush: { headers: { TTL: String(ttlSec), Urgency: "high" } } });
  },
};

try {
  const st = await run(store, { log: (m) => console.log(m) });
  console.log("Kész:", JSON.stringify(st));
  process.exit(0);
} catch (e) {
  console.log("::error::" + ((e && e.message) || e));
  console.error(e);
  process.exit(1);
}
