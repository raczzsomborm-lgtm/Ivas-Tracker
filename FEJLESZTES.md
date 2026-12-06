# Másnapló – fejlesztési leírás (átadás új beszélgetéshez)

Ez a fájl minden eddigi döntést és a következő fejlesztési ütemek tervét tartalmazza.
Új beszélgetésben ezt, a teljes projektmappát és a tesztcsomagot (`masnaplo-tesztek.zip`) kell átadni, és innen lehet folytatni.

## 1. A jelenlegi állapot (v17: emlékeztető a bulik előtt – push értesítés, GitHub Actions küldővel; v16: kezdési időpont a bejelentett bulin – alapból 6:00 –, indulás a kezdéskor, „Megnyitás a térképen”, Apple Naptár (.ics), időpontos Google Naptár gomb, bármennyire előre; v15: bulimeghívó barátoknak, helyszín, „Holnap” kártya, Google Naptár gomb, egy évre előre; v14: a 2. ütem – naptár – és a telefon vissza gombja kész; v13: megosztott játékok, világos/sötét mód; v12: beépített ivós játékok, ital-ikonok, Jelvényeim; v11: kocsma-javítás, minden fogyasztás nullázása; v10: hányás a havi ranglistában; az 1a., az 1b. ütem és a Felhasználási feltételek kész)

**Hosting:** GitHub Pages (repó: „Ivas Tracker”), Firebase projekt: `ivas-tracker` (Spark, ingyenes).
**Firebase:** Authentication (Anonymous + Email/Password), Firestore (`(default)`, európai hely).

### Fájlok
- `index.html` – teljes CSS, fejléc (MÁSNAPLÓ logó + dőlt mottó), alsó sáv (`#nav`), lebegő gombok (`#fab`, `#gameFab`),
  `app.js?v=17`, `backend.js?v=17`. A naptár stílusai a „Naptár” részben; a naptár állapot-osztályai `c-` előtagot
  kapnak (`c-today`, `c-sel`, `c-past`, `c-we`), a pöttyök `d-` előtagot (`d-ev`, `d-party`, `d-plan`, `d-drink`), mert a
  `.today`, `.past`, `.drink`, `.party` osztálynév már foglalt (Ma sáv, Korábbi bulijaim, italsor, buli) – új osztálynál
  mindig ellenőrizd, hogy nincs-e már ilyen.
- `app.js` – egy IIFE, állapot az `S` objektumban. Fázisok: `boot | auth | pickname | consent | banned | loading | ready | …`.
  Statikus nézetek (nem rajzolódnak újra adatfrissítéskor): auth, pickname, consent, banned.
  `ready` fázisban fülek: `S.tab` = `games | calendar | kocsma | map | profile`. Az Ivós játékok fül kulcsolt nézet
  (a keresőmező megmarad, csak a lista frissül). Lapok (`openSheet`): dinamikusak (`add`, `day`, `daycat`, `pcat`) és
  statikusak (űrlapok: `join`, `partyName`, `otherDay`, `game`, `account`, `owner`, `ownerUser`, `privacy`, `terms`, `delete`, `confirm`, `daysPick`,
  és az 1b-ben: `kList`, `kNew`, `kJoin`, `kSet`, `kInvite`, `kPick`, `fAdd`, `ownerKocsmak`, `ownerKocsma`;
  a 2. ütemben: `ev` (új/szerkesztett esemény), `evInfo`, `plan` (bejelentés vagy a bejelentő módosítása), `planInfo`
  (egy bejelentett buli: Jövök, Meghívás, Módosítás, Lemondás), `gImport` (Google Naptár); v15: `pInvite` (barát
  meghívása egy bejelentett bulira)).
  Egy lap `back` mezővel vissza gombot kap (pl. a `terms` és a `privacy` egymásra hivatkozik, és vissza lehet lépni).
  A `confirm` lap `title` és `safe` (nem piros gomb) mezőt is kaphat.
  A Kocsma fülön a chat kulcsolt nézet (`S.kScreen = "chat"`; a beviteli mező megmarad, csak az üzenetek frissülnek: `updateChat`).
  Gépelés közben (`body.chat-typing`) az alsó sáv eltűnik, és a beviteli sáv a billentyűzet fölé kerül: Androidon a
  `interactive-widget=resizes-content` (viewport meta), iOS-en a `visualViewport` alapján számolt `--kb` CSS-változó.
  Egy felhasználó profilja (`userView`): a Kocsma fülön `S.kUser`, a Profil fülön `S.profUser`.
  **A telefon vissza gombja (v14):** a `HIST` objektum és a `navSync` (minden `renderAll`, `openSheet`, `closeSheet`
  végén). A `HIST.stack` a saját history-bejegyzéseink: `{k:"tab", prev, tab}`, `{k:"sub", tab}` (alképernyő),
  `{k:"sheet"}` (lap; egymásra nyíló lapnál – `back` mező – lapból annyi, ahány szint). A `navWant` az app állapotából
  kiszámolja, mi kellene: a fülön belüli alképernyők száma a `subDepth` (Kocsma: chat, megnyitott buli, ember, tag
  profilja; Profil: barát profilja), a visszalépés a `subBack` (ugyanabban a sorrendben, mint a képernyőn lévő Vissza
  gombok). Ha mélyebbre mentünk: `pushState({mnav})` (a koppintás közben, így a Chrome nem hagyja ki); ha a képernyőn
  lévő gombbal léptünk vissza (×, Mégse, Esc, Vissza gomb): `history.go(-n)`, és a `popstate`-ben (`HIST.expect`) csak
  nyugtázzuk. A vissza gomb (`popstate`) a fölösleges bejegyzéseket a `navUndo`-val vonja vissza (lap bezárása vagy
  a `back` lapra lépés, `subBack`, előző fül). Újratöltés után a régi bejegyzések (`HIST.base` alattiak) átugródnak.
  Amíg a felhasználó egyszer sem koppintott (`navigator.userActivation.hasBeenActive`), nem teszünk fel bejegyzést
  (a Chrome az érintés nélküli bejegyzéseket kihagyja). A legelején (üres verem) a vissza gomb kilép az appból.
  **Új alképernyőnél** a `subDepth`-et és a `subBack`-et is bővíteni kell, különben a vissza gomb átugorja.
- `backend.js` – Firebase modular SDK 10.12.2 dinamikus importtal (gstatic), `hand(backendObj)` adja át az appnak.
  Offline gyorsítótár (persistentLocalCache). Minden adatművelet itt van függvényként.
- `config.js` – `STRIGULA_FIREBASE`, `MASNAPLO_PRIVACY` (`controller: "Rácz Zsombor Marcell"`, `contact: "racz.zsomborm@gmail.com"`),
  `MASNAPLO_OWNER_UID = "3hTaBCw1TYdBJt4mfVm3w0mEm7y1"`. A felhasználó kérésére mindig az ő adatai állnak benne.
  v14: `MASNAPLO_GOOGLE_CLIENT_ID` (a Google Naptár-importhoz a Google Cloud-ban létrehozott webes OAuth-kliens
  azonosítója, `…apps.googleusercontent.com`). **Még üres**, mert a felhasználónak előbb létre kell hoznia (README:
  „Google Naptár-import beállítása”); ha megadta, ide az ő azonosítója kerüljön.
- `firestore.rules` – a szerveroldali védelem. Az `ownerUid()` függvényben a tulajdonos UID-ja áll (a repóban minta szöveg).
- `sw.js` – service worker; saját fájlok: előbb hálózat; Firebase/betűk: előbb gyorsítótár. Cache: `masnaplo-v17`
  (a Google-címeket – accounts.google.com, googleapis.com – nem kezeli)
  (a 10 kocsma-profilképet is előre menti).
- v17: `sw.js` „push” (a Firebase Cloud Messaging üzenetéből értesítés: `data.title/body/code/tag`, vagy `notification`)
  és „notificationclick” (nyitott appnál `focus` + `postMessage({type: "masnaplo-open", code})`, különben
  `openWindow(scope + "?buli=kód")`).
- `tools/emlekezteto/` (v17) – a kiküldő program: `logic.mjs` (a döntések, Firebase nélkül tesztelhető), `send.mjs`
  (firebase-admin: Firestore + Messaging, a `FIREBASE_SERVICE_ACCOUNT` környezeti változóból), `package.json`
  (`firebase-admin ^14`, Node 22+). `.github/workflows/emlekezteto.yml`: `cron: "3,13,23,33,43,53 * * * *"`, kézzel is
  indítható, `concurrency` (egyszerre egy), `TZ=Europe/Budapest`, Node 24, `actions/checkout@v5`, `setup-node@v5`.
  A repó gyökerébe kerülnek (a GitHub Pages ezeket is kiszolgálja, de titkot nem tartalmaznak). A munkafolyamat
  másolata `tools/emlekezteto/emlekezteto.yml` is (a felhasználó gépén a `.github` mappába a távoli eszközök nem
  írhatnak, és a GitHub webes feltöltése sem viszi mindig): GitHubon „Create new file” → `.github/workflows/emlekezteto.yml`.
  Ha a munkafolyamatot módosítod, mindkét helyen frissítsd (a t19 ellenőrzi, hogy egyeznek).
- `config.js` v17: `MASNAPLO_VAPID_KEY` – a Firebase webes értesítési kulcsa (nyilvános), **ki van töltve** a felhasználó
  ivas-tracker projektjének kulcsával (Cloud Messaging → Web Push certificates). Ha üres, az emlékeztető nem látszik
  (a tulajdonos a Profilban figyelmeztetést lát). A tesztek a saját hamis kulcsukat teszik be (`testConfig({vapid})`).
- `manifest.webmanifest`, `icons/masnaplo-*.png`, `icons/kocsma/*.svg` (a 10 kocsma-profilkép; azonosítójuk `01`…`10`, `KICONS`).

### Adatmodell (Firestore)
- `usernames/{kisbetus_nev}` – `{uid, email?, hasEmail?, emailPending?, username, createdAt}` (változatlan).
- `users/{uid}` – `{v, username, usernameKey, total{kat:db}, years{ÉÉÉÉ:{kat:db}}, days{ÉÉÉÉ-HH-NN:{kat:db}}, updatedAt}`.
  Mindenki olvashatja (statisztika, grafikon). Növelés atomikusan (`increment`), a felírás napjára.
- **`users/{uid}/days/{ÉÉÉÉ-HH-NN}` – napi napló** (csak a felhasználó és friss jelszóval a tulajdonos látja):
  `{v: 2, cats: {shot: {"Unicum": 2}, wine: {}, beer: {}, water: {}}, recent: [{c, d, t}] (≤10), party: kód|null, mig?: [kódok], updatedAt}`.
  **Eltérés a tervtől:** a `cats` nem a player-féle `items` lista, hanem név → darab térkép, mert így minden felírás
  atomikus `increment` (két telefon vagy offline sorban álló írás sem írja felül egymást). A `mig` lista az átállás
  ismételhetőségét jelzi. Az italnevek mezőnevek: `__x__` alakú név nem lehet (a `cleanName` átalakítja),
  és a kódban prototípus nélküli objektumokat használunk (`Object.create(null)`), hogy pl. „constructor” is működjön.
- **Beépített ivós játékok (v12):** nem az adatbázisban vannak, hanem az `app.js`-ben (`BUILTIN_GAMES`: `{id, name, aka,
  players, tools, desc}`; `aka` = eredeti név, a kereső erre is keres; `gameKey`: ékezet, kisbetű, aposztróf nélkül).
  Az Ivós játékok fülön a „Saját játékaim” alatt „Az app játékai” rész; a kártya (`.game-card.builtin`) a `gameInfo`
  lapot nyitja (csak olvasható). A forrás a felhasználó által adott angol lista fordítása (14 játék). Kimaradt: „Cold
  winter” (a játék célja az önkontroll elvesztéséig inni). A „Páros-páratlan” (Evens and Odds) v13-ban a felhasználó kérésére
  visszakerült, az orgia-javaslat nélkül (a tóba ugrás és a „részegen már senkit nem érdekel a meztelenség” mondat sem
  maradt benne), az önkéntességről szóló mondattal. A „Drunk Driving Disclaimer” neve „Boxkiállás”, és kiírja: csak
  videójátékban, ittasan ne vezess; a Tuskónál és a Torpedónál biztonsági megjegyzés van.
- **`games/{id}` (v13)** – a felhasználók ivós játékai: `{uid, name ≤60, players ≤30, tools ≤300, desc ≤2000, shared: bool,
  createdAt, updatedAt}`. Olvasás: a készítő, a megosztottat (`shared == true`) minden tag, a tulajdonos friss jelszóval;
  lekérdezés `where(uid == én)` vagy `where(shared == true)`. Írás: csak a készítő (az `uid` és a `createdAt` nem
  változhat); törlés: a készítő vagy a tulajdonos (`adminDeleteGame`, napló: `gdelete`). Fióktörléskor és a tulajdonosi
  „összes adat törlése”-kor `where(uid == …)` alapján törlődnek. **Átköltöztetés:** `migrateGames` (indításkor, egyszer
  munkamenetenként) a régi `users/{uid}/games` dokumentumokat `games/{uid}_{régi id}` alá teszi (`shared: false`), és a régit
  törli, egy kötegben; a determinisztikus azonosító miatt két telefon sem duplikálja.
- **`users/{uid}/games/{id}`** – régi hely (v12-ig) – saját ivós játék: `{name ≤60, players ≤30, tools ≤300, desc ≤2000, createdAt, updatedAt}` (csak a felhasználó látja).
- `private/{uid}` – csak a tulajdonos olvassa: `{consent{v,at,adult,health,terms}, parties{kód:időbélyeg}, drinks{kat:{custom[], quick}}, migrated: 1, updatedAt}`.
  `consent.terms: true`: a Felhasználási feltételek elfogadása (v8 óta; a szabály a `consent`-et csak map-ként ellenőrzi).
  `drinks`: a saját italnevek és kategóriánként az utoljára választott fajta (ezt írja fel a +1). `migrated`: az átállás kész.
- `parties/{kód}` – `{name, createdAt, updatedAt}`.
- `parties/{kód}/players/{uid}` – `{v:1, name, cats{kat:{items[{name,n}], custom[], quick}}, recent[≤8], updatedAt}`.
  **Ez most származtatott:** a felhasználó azon napjainak összege, amelyek ehhez a bulihoz tartoznak
  (`deriveParty` az app.js-ben, `deriveFromDays` a backend.js-ben – a kettőnek egyeznie kell).
  Írás csak akkor, ha a napok a szerverről is megjöttek (`daysSynced`) és az átállás kész (`migrationDone`).
  Önjavítás: a megnyitott buliban, ha a saját összesítés eltér a napoktól, újraírja (`checkMyParty`).
  Ha egy bulihoz nincs napom („régi buli”), a dokumentumhoz nem nyúl. Ha az utolsó napomat kiveszem egy buliból, törli.
- `parties/{kód}/votes/{uid}` – hányás-szavazás (változatlan).
- `meta/app` – `{resetAt}` (v11): a tulajdonos legutóbbi „minden fogyasztás nullázása” ideje. Mindenki olvassa, csak a
  tulajdonos írja. A telefonok ebből tudják, hogy a helyben tárolt hányás-számításukat el kell dobniuk (`subscribeMeta`).
- `banned/{uid}` (változatlan), `adminlog/{id}` – `{at, action, target?, party?, kocsma?, detail?}` (v9: `kocsma` mező;
  új műveletek: `kdelete` kocsma törlése, `kmsg` üzenet törlése, `kkick` tag eltávolítása; v11: `resetall` minden fogyasztás nullázása).
- **Barátok (v9):**
  - `friendReqs/{küldő}_{címzett}` – `{from, to, at}`. Csak a két érintett látja (lekérdezés `where(from|to == én)`).
    Létrehozás: csak a saját nevében, létező felhasználónak, aki még nem barátja; módosítani nem lehet; a két érintett törölheti.
  - `users/{uid}/friends/{fid}` – `{at, invite?}`. Csak a felhasználó látja. Létrejön, ha a címzett elfogadja a kérést:
    egy kötegben írja mindkét oldalt és törli a kérést (a szabály a kérés meglétét nézi). Barát törlése: mindkét oldal.
  - **Kocsma-meghívó:** a barát dokumentumában (`users/{címzett}/friends/{küldő}.invite = {kid, code, name, icon, at}`),
    a küldő írja (csak ha tagja a kocsmának, és az érvényes kódot küldi), a címzett törli. Így barát törlésekor vagy
    fióktörléskor a meghívók is eltűnnek.
- **Kocsmák (v9):**
  - `kocsmak/{kid}` – `{name ≤40, icon "01"…"10", code, owner, party?: {code, day, by} | null, createdAt, updatedAt}`.
    Csak a tagok olvassák (v11: és az alapítója, ha kiesett belőle). Az alapító (`owner`) módosíthat mindent (más tagnak adhatja, kódot cserélhet a kód dokumentumával
    együtt); bármelyik tag csak a `party` mezőt (kocsmás buli). Ha az alapító már nem tag, bármelyik tag átveheti
    (`claimKocsma`; az app a legrégebbi tag telefonján, 3 mp várakozás után teszi meg).
  - `kocsmak/{kid}/members/{uid}` – `{at, code, v?}`. Csak a tagok látják. Belépni csak az érvényes kóddal lehet, és ugyanabban a
    kötegben a kód dokumentumába is be kell írni magát. Kilépni bárki tud; az alapító bárkit eltávolíthat.
    **v10:** `v: {"ÉÉÉÉ-HH": db}` – a tag megszavazott hányásai hónaponként (a havi ranglistához). Csak ő maga írhatja
    (`updateDoc`, a szabály szerint csak a `v` változhat, térkép, legfeljebb 120 kulcs); 0-s hónap nincs benne.
    A tulajdonos (v11, nullázáskor) a `v` mezőt törölheti.
  - `kocsmak/{kid}/messages/{id}` – `{uid, text 1–500, at}`. Csak a tagok olvassák és írják; a saját üzenetét bárki törölheti
    (kilépés után is, ezért a saját üzeneteit `where(uid == én)` lekérdezheti), az alapító bármelyiket.
  - `kocsmaCodes/{kód}` – `{kid, name, icon, m: {uid: belépés ideje}}` (≤100 tag). Bárki olvashatja, akinek fiókja van és
    ismeri a kódot (belépés előtti előnézet); listázni nem lehet. A kód 8 kisbetű/szám. Kódcserekor (új kód vagy tag
    eltávolítása) a régi dokumentum törlődik, az új a mostani tagokkal készül. Az alapító munkamenetenként egyszer
    rendbe teszi az `m`-et (`repairKCode`), ha olyan tag maradt benne, aki már nem tag.
  - `private/{uid}` bővül: `kocsmak{kid: belépés}` (a kocsmáim; élőben figyeljük, több telefon között is), és
    `kmsg{kid: idő}` (minden kocsma, aminek valaha tagja volt; fióktörléskor ebből tudjuk, hol vannak üzenetei).
- **Naptár (v14, 2. ütem):**
  - `users/{uid}/events/{id}` – saját esemény: `{title 1–80, from, to (ÉÉÉÉ-HH-NN), time "óó:pp"|null, note ≤500,
    src: "app"|"google"|"plan", party: kód|null, kid: kocsma|null, createdAt, updatedAt}`. Csak a felhasználó (és friss
    jelszóval a tulajdonos) látja. Azonosító: kézi eseménynél automatikus; Google-eseménynél `g_` + a
    `naptár|esemény` SHA-256 lenyomatának első 16 bájtja hexában (az újraimportálás így frissít); bejelentett bulinál,
    amire jön: `p_{kód}` (`src: "plan"`, ebből indul reggel 6-kor a buli).
  - `parties/{kód}.plan` – a buli előre bejelentett időpontja: `{from, to, time?, by, kid?, place?}` (legfeljebb 14 nap). A nevet
    bárki átírhatja (mint eddig), a `plan`-t csak a bejelentője adhatja meg, módosíthatja vagy törölheti (vagy friss
    jelszóval a tulajdonos). **A `setPartyMeta` v14 óta összefésüléssel ír** (`merge`), hogy az átnevezés ne törölje a
    `plan`-t. Egy régi (v13) app a teljes felülírással a `plan`-t törölné: ezt a szabály nem engedi (hacsak nem a
    bejelentő az), ezért náluk egy bejelentett buli átnevezése nem sikerül, amíg nem frissül az appjuk.
  - `kocsmak/{kid}/plans/{kód}` – bejelentés egy kocsmában: `{name, from, to, time?, by, at, going: {uid: true}, place?}`. A tagok
    olvassák (és a bejelentő kilépés után is a sajátját, fióktörléshez). Létrehozás: tag, a saját nevében, és csak magát
    jelölheti (`going` = {saját uid}). Módosítás: a `by` és az `at` nem változhat, a `going`-ban mindenki csak a saját
    kulcsát (értéke csak `true`); a bejelentő a nevet és a napokat is, a többiek csak a `going`-ot. Törlés: a bejelentő,
    a kocsma alapítója, a tulajdonos. A kocsma törlésekor (`wipeKocsma`) a bejelentések is törlődnek; kilépéskor
    (`removeFromKocsma`) a kilépő „jövök” jelzései (előbb, amíg még tag). Kirúgott tag jelzése megmarad, de a felület
    csak a mostani tagokat számolja (`goingList`).
  - **„Jövök”** (`rsvp`): egy kötegben a kocsma `going.{uid}` mezője (ha tagja vagyok) és a saját `p_{kód}` eseményem.
    A bejelentő automatikusan jön. **Lemondás** (`cancelPlan`): a `plan` mező törlése, a kocsmai bejelentés és a saját
    eseménye törlése; a buli (név, már hozzá rendelt napok) megmarad. A többiek telefonja a saját `p_` eseményét a
    `syncRsvps` igazítja: kocsmás bulinál a kocsma élő adataiból (módosult név/nap → frissíti; eltűnt → a buli
    dokumentumából ellenőrzi), egyébként munkamenetenként egyszer a buli dokumentumából (`getPartyMetaFresh`); ha a
    `plan` már nincs meg, törli és értesít („Elmaradt”).
  - **Reggel 6-os indulás** (`autoStartPlans`, `masnaplo-autostart` = `{uid, d: {nap: kód}}`): ha a mai buli-napon
    (`todayKey`, hajnali 6-tól) van `p_` eseményem, és a mai napom még nem tartozik bulihoz, a mai nap a bulihoz kerül
    (`assignDay`), értesítéssel. Naponta egyszer próbálja (a `d` jelzi), így ha kilépek belőle, nem rakja vissza. Ha már
    másik buliban vagyok, nem írja felül: a Kocsma fülön a `planTodayCards` felajánlja (Csatlakozom → megerősítés). A
    kocsma mai bejelentése azoknak is felajánlódik, akik nem jelezték, hogy jönnek (Csatlakozom = „jövök” + a mai nap).
    Hívódik: induláskor, a napok/események szerverről jövő frissítésekor, az átállás végén és a félperces időzítőben.
  - **Meghívó link (`?buli=kód`):** ha a bulinak van `plan`-je, és még nem kezdődött el, a `planInfo` lap nyílik (Jövök),
    különben a régi csatlakozás (`openInvite`).
  - **Google Naptár** (`gImportBody`, `gLoad`, `gPick`): a Google Identity Services (`accounts.google.com/gsi/client`)
    csak a lap megnyitásakor töltődik be; `initTokenClient({client_id, scope: calendar.readonly})`, a token csak
    memóriában (`S.gcal`, lejárat előtt 30 mp-cel eldobjuk). Lekérés közvetlenül a telefonról:
    `users/me/calendarList` (a Google-ben elrejtett naptárak nélkül, legfeljebb 20), majd naptáranként `events`
    (`singleEvents=true`, `orderBy=startTime`, −30…+180 nap, legfeljebb 250/naptár, összesen 400). A törölt események
    kimaradnak; egész napos eseménynél a záró nap a Google-ben kizáró (−1 nap); időpontos eseménynél a kezdés helyi napja
    és ideje, a vége az utolsó érintett nap; legfeljebb 60 napos. Alapból semmi nincs kijelölve; csak a cím, a nap és az
    időpont kerül át (`importEvents`, 400-as kötegek). A hozzáférés az import lapján visszavonható (`revoke`).
  - **Naptár fül** (`calendarView`): `S.calView` = `month | week`, `S.calSel` (kijelölt nap, alapból a mai naptári
    nap: `calToday`, éjfélkor vált – a buli-nap hajnali 6-kor), `S.calMonth`. Elemek (`calItems`): saját események
    (kék), bulik, amelyekre jövök (narancs), a kocsmáim bejelentései, amelyekre még nem jelentkeztem (szaggatott
    narancs), és a napi napló sora (bordó, szaggatott keret; a nap lapját nyitja). Pöttyök: `calMarks`. Közelgő: 60 nap,
    legfeljebb 8. A Naptár gombon pötty, ha a kocsmáimban új bejelentés van, amit még nem láttam (`masnaplo-plans-seen`,
    a Naptár megnyitásakor frissül).
  - Kocsma fül: `kPlansSection` (a mai és a későbbi bejelentések, Bejelentés gomb, „Jövök” / „Jössz”) a havi ranglista
    előtt; a `planTodayCards` a „Ma” sáv és a kocsmás buli kártyája után.
  - A kocsma bejelentéseit (`watchKPlans`) a kocsma első sikeres pillanatképe után kezdjük figyelni; ha a szerver
    elutasítja (pl. a belépés még úton volt), a kocsma következő frissítésekor újraindul, legfeljebb 4×, utána
    `S.plansError` (RULES_MSG). A `stopK`/`restartK` a bejelentések figyelését is kezeli.
  - Fióktörlés és tulajdonosi „összes adat törlése”: a naptár (minden esemény), a kocsmákban általa bejelentett bulik
    (minden kocsmában, ahol valaha tag volt: `where(by == uid)`), a „jövök” jelzései a mostani kocsmáiban
    (`where("going.uid" == true)`), és a `parties` dokumentumokban az általa bejelentett `plan` (`where("plan.by" == uid)`)
    – mind a kocsmákból való kilépés előtt (`planTraces`). Letiltott felhasználó csak a saját bejelentéseit törli (a
    kocsmát és a bulikat nem olvashatja); a „jövök” jelzése egy azonosítóként marad, de sehol nem látszik.
  - A tulajdonosi buli-törlés (`adminDeleteParty`) a kocsmai bejelentést is törli (a `plan.kid` alapján).
- **v15 kiegészítések a naptárhoz:**
  - **Egy évre előre (a v16-ban megszűnt):** `PLAN_AHEAD_MAX = 365` (a bejelentés első napja legfeljebb ma + 365 nap; a dátumválasztó `max`
    attribútuma is). A `PLAN_SPAN_MAX = 14` a buli hossza. A szabály a dátumot nem korlátozza (a mai napot nem ismeri
    szövegként), csak az app. A „Közelgő” a bulikat (rsvp, bejelentés, meghívó) 365 napra, az eseményeket 60 napra mutatja.
  - **Helyszín** (`place`, szöveg, ≤ 100, `PLACE_MAX`): `parties/{kód}.plan.place`, `kocsmak/{kid}/plans/{kód}.place`,
    `users/{uid}/events/{id}.place` (saját eseménynél is; a Google-importnál nem), `users/{uid}/pinvites/{kód}.place`.
    A bejelentő módosításakor üresre állítva a mező törlődik (`deleteField`). A `syncRsvps` a helyszínt is igazítja.
  - **Bulimeghívó** (`users/{címzett}/pinvites/{kód}`: `{by, name, from, to, time?, place?, at}`): a címzett és a küldő
    olvassa; csak az küldhet, aki a címzett barátlistáján van (`users/{címzett}/friends/{küldő}` létezik), csak a saját
    nevében, csak bejelentett bulira (`parties/{kód}.plan` létezik); a küldő frissítheti a sajátját; törölheti a címzett,
    a küldő, a tulajdonos. Bulinként egy dokumentum: ha már más meghívta ugyanarra, a második küldés elutasítódik
    (az app ezt szövegesen jelzi). A „Jövök” köteg (`rsvp`) a meghívót is törli; a „Nem megyek” / × `dismissPInvite`.
    A már megválaszolt (van `p_` esemény) és a lejárt meghívókat a `tidyPInvites` csendben törli; a lemondott buli
    meghívóját a `syncRsvps` (munkamenetenként egyszer a buli dokumentumából) törli és értesít, a módosult bulinál a
    friss adatokat csak a memóriában mutatja (a dokumentumot csak a küldő írhatja). Megjelenik: Kocsma fül
    (`pInvitesCard`, mint a kocsma-meghívók), naptár (`calItems` „inv” elem, szaggatott narancs), Naptár-pötty
    (`newPlansCount`). Küldés: a buli lapján „Barát meghívása” → `pInviteBody` (a barátok listája; „Jön”, ha a kocsmás
    bejelentésen jelezte; „Elküldve” csak ebben a munkamenetben). Fióktörlés/tulajdonosi törlés (`socialRefs`): a neki
    küldött meghívók, és barátonként az általa küldöttek (`where(by == uid)` a barát meghívói között).
  - **„Holnap” kártya** (`tomorrowCards`, a Kocsma fülön a meghívók után): holnap (`todayKey()` + 1) kezdődő buli, amire
    jövök (Google Naptárba gomb), vagy a kocsmában bejelentett holnapi buli, amire még nem jelentkeztem (Jövök gomb).
  - **Google Naptár gomb** (`gcalLink`): `calendar.google.com/calendar/render?action=TEMPLATE&text&dates=ÉÉÉÉHHNN/ÉÉÉÉHHNN`
    (egész napos, a záró nap kizáró) `&details` (a meghívó link) `&location`; `<a target="_blank" rel="noopener">`.
    Nem kell hozzá OAuth.
  - A bejelentés vagy módosítás után a buli lapja csak akkor nyílik meg, ha a felhasználó közben nem zárta be az űrlapot.
  - **Tulajdonosi kocsmatörlés sorrendje (javítás):** a `wipeKocsma` tulajdonosként előbb a kocsmát és a kódját törli
    (naplóval), utána a bejelentéseket, a tagokat és az üzeneteket. A régi sorrendben (tagok → … → kocsma) az alapító
    appja a tagság nélkül maradt, még létező kocsmát „orphan”-nak látta, és a `reclaimKocsma` visszaírta a tagságát
    (ritka, a t9 párhuzamos futásnál 4-ből 1-szer, a v13-ban is). Az alapító saját törlésénél marad a régi sorrend (a
    szabály a kocsma alapítóját a kocsma dokumentumából ellenőrzi), de a bejelentések a tagok előtt törlődnek.
- **v16 kiegészítések a naptárhoz:**
  - **Kezdési időpont** (`time`, „óó:pp”, `TIME_RE`; a szabályban `validTime`): `parties/{kód}.plan.time`,
    `kocsmak/{kid}/plans/{kód}.time`, `users/{uid}/events/p_{kód}.time` (a „jövök” eseményben is),
    `users/{uid}/pinvites/{kód}.time`. Az új app mindig ír időpontot: az űrlapon (`#planTime`, `type="time"`) alapból
    `PLAN_TIME_DEFAULT = "06:00"`, üresen hagyva is ez; a backend (`planTimeOf`) a hiányzó/hibás értéket is 06:00-ra
    cseréli. A szabályban a mező nem kötelező (a régi bejelentéseknél nincs), olvasáskor a `planTime()` adja a 06:00-t.
  - **Jelentése:** a bulinap reggel 6-tól másnap reggel 6-ig tart, ezért a `planStart(from, time)` a 6 előtti időpontot
    a következő naptári napra teszi (péntek 01:30 = szombat 01:30, a felületen „éjjel 01:30”: `tLabel`). A buli vége
    (`planEnd(to)`): az utolsó bulinap vége, másnap 06:00. Kiírás: `whenPlan(from, to, time)` („péntek · 20:00”, több
    napnál „péntek · 20:00 – vasárnap”) a buli lapján, a kocsma bejelentéseinél, a naptárban (`calItemBtn`; a napi
    listában és a Közelgőben a kezdés szerint is rendez), a meghívó kártyán, a barátválasztón, a „Holnap” és a „Ma”
    kártyán, a linkes meghívó szövegében.
  - **Indulás a kezdéskor** (`autoStartPlans`): az első napon csak az a buli számít, amelyiknek a kezdése már elmúlt
    (`planStart <= most`), a későbbi napokon reggel 6-tól. A kezdés előtt a napot nem jelöli késznek (`masnaplo-autostart`),
    így a félperces időzítő vagy a következő megnyitás a kezdéskor beteszi. A `rsvpsOn` a kezdés szerint is rendez.
  - **Szinkron:** a `syncRsvps` a kezdést is igazítja (kocsmás bulinál élőben, linkesnél munkamenetenként egyszer), a
    meghívókban a memóriában.
  - **Google Naptár gomb** (`gcalLink`): időpontos esemény UTC-ben (`utcStamp`: ÉÉÉÉHHNNTóóppmmZ), a kezdéstől az
    utolsó bulinap végéig.
  - **Apple Naptár** (`icsLink`, `icsText`, `icsFold`): `<a download="Név.ics" href="data:text/calendar;charset=utf-8,…">`,
    RFC 5545: CRLF, `UID:kód@masnaplo`, `DTSTAMP`, `DTSTART`/`DTEND` UTC-ben, `SUMMARY`, `LOCATION`, `DESCRIPTION`,
    `URL` (a meghívó link); a `\ ; ,` és az új sor escape-elve; a 75 bájtnál hosszabb sorok tördelve (UTF-8 betűt nem
    vág ketté). Szerver nem kell hozzá.
  - **Megnyitás a térképen** (`placeLine`, `mapsLink`): `https://www.google.com/maps/search/?api=1&query=<helyszín>`, a
    buli lapján és a saját esemény lapján; engedély nem kell, a helyadat nem kerül sehova.
  - **Bármennyire előre:** a `PLAN_AHEAD_MAX` megszűnt; a dátumválasztó `max="9999-12-31"` (csak hogy az évszám négyjegyű
    maradjon), a „Közelgő” a bulikat időbeli korlát nélkül mutatja (legfeljebb 10 sor). A `PLAN_SPAN_MAX = 14` marad.
- **v17 – emlékeztetők a bulik előtt:**
  - **Adatok:** `pushTokens/{tid}` – `{uid, token, lead, at}`; `tid` = SHA-256(uid + "|" + token) első 40 hexa jegye
    (fiókonként külön, így két fiók ugyanazon a telefonon nem ütközik); `lead` ∈ {30, 60, 120} perc, telefononként.
    `reminders/{uid}_{kód}` – `{uid, code, name, place, start (ms), sent?: {tid: start}}`. Felső szintű gyűjtemények,
    hogy a küldő index-beállítás nélkül kérdezhesse le őket (`start` tartomány, `uid ==`, `token ==`: egymezős indexek).
    Szabály: csak a gazdájuk olvassa/írja (`uid == auth.uid`), a tulajdonos friss jelszóval; nem létező dokumentum
    törlése engedett (kétszeri kikapcsolás ne legyen hiba); a `sent`-et a küldő írja (szerveroldali kulccsal).
  - **Kliens** (`app.js` „emlékeztetők (v17)” rész): `pushConfigured` (VAPID-kulcs), `pushSupport` („ok” | „ios” – nem
    Főképernyőről nyitott iPhone | „no”), `startPush` (a fiókom tokenjei élőben: `watchPushTokens`; ha egy másik telefonon
    kapcsolják be, ez a telefon is írja az emlékeztetőket), `refreshPush` (induláskor: új token → új dokumentum, a régi
    törlődik; letiltott engedély → kikapcsol; hetente „még él” mentés), `enablePush` (engedély → `pushSupported` →
    service worker regisztráció → `getToken(vapidKey, reg)` → **előbb a helyi jelzés** (`masnaplo-push`: `{uid, tid}`),
    aztán a dokumentum), `changePushLead`, `disablePush` (dokumentum törlése, `deleteToken`), `pushForget`
    (kijelentkezéskor; utolsó telefonnál az emlékeztetők is), `syncReminders` (a jövőbeli `src: "plan"` eseményekből a
    kívánt emlékeztetők: írás, ha új vagy változott, törlés, ha már nem kell; csak ha a fióknak van tokenje, vagy most
    lett nulla – `clean`), `openFromPush` (a service worker üzenete → `S.invite` → `maybeInvite`). A Messaging modul
    (`firebase-messaging.js`) csak bekapcsoláskor vagy bekapcsolt telefonon töltődik be (`backend.js` `fcm()`).
    UI: Profil → Beállítások `pushBlock` (Ki / 30 perc / 1 óra / 2 óra), buli lapja (Jövök után gomb vagy tájékoztatás).
  - **Küldő** (`tools/emlekezteto/logic.mjs` `run`): minden futáskor a következő 26 órában kezdődő emlékeztetők, a 10.
    perc előtti futáskor (óránként) az összes jövőbeli; a kezdést mindig a `parties/{kód}.plan`-ből számolja (a 6 előtti
    időpont a következő naptári nap), eltérésnél javít és a `sent`-et üríti; egy token akkor kap üzenetet, ha
    `most >= kezdés − lead` és erre a kezdésre még nem kapott, és még nem kezdődött el; esedékességkor ellenőrzi a
    letiltást (`banned`) és hogy jön-e még (`users/{uid}/events/p_{kód}`); a nem élő tokent
    (`messaging/registration-token-not-registered`, `invalid-registration-token`) törli; ha ugyanaz a token egy újabb
    `at`-tal másik fióknál is megvan, a régi bejegyzést törli; a több mint egy napja elkezdődött emlékeztetőket törli.
    Üzenet: csak `data` (`title`, `body`, `code`, `url`, `tag`, mind szöveg), `webpush.headers` `TTL` = a kezdésig,
    `Urgency: high`. Titok nélkül figyelmeztet és 0-val lép ki (ne bukjon el 10 percenként), hibás titoknál 1-gyel.
- localStorage: `strigula-parties`, `strigula-hidden-parties`, `strigula-units`, `strigula-install-hidden`,
  `strigula-pending-email` (a `strigula-party` az átállás után törlődik), `masnaplo-kocsma` (az aktív kocsma),
  `masnaplo-chat-read` (kocsmánként meddig olvasott a chatben), `masnaplo-vomits` (`{uid, p: {buliKód: hányások}}`, a saját,
  bulinként kiszámolt hányásszám), `masnaplo-vsent` (`{uid, s: {kid: érték}}`, melyik kocsmába mit írt már be),
  `masnaplo-reset` (a legutóbb feldolgozott `meta/app.resetAt`), `masnaplo-kchecked` (`{uid, ids}`: a már megnézett,
  vissza nem állítható korábbi kocsmák), v14: `masnaplo-autostart` (`{uid, d: {nap: kód}}`, a reggel 6-os indulás
  naponta egyszer), `masnaplo-plans-seen` (`{uid, t}`, a Naptár-pöttyhöz), v17: `masnaplo-push` (`{uid, tid}`: ezen a
  telefonon be van kapcsolva az emlékeztető). Kijelentkezéskor és fióktörléskor törlődnek.

### Szabályok és logika röviden
- Buli-nap: hajnali 6-tól másnap hajnali 6-ig (`DAY_START_HOUR = 6`). A „Ma” félpercenként újraszámolódik.
- Egy naphoz egy buli. Egy buli több napból is állhat (többnapos buli: „Folytatom a tegnapi bulit”).
- Adagok, pontok, hányás-szavazás, fiókszabályok: változatlanok (rövid 4 cl/+5, bor 1 dl/+3, sör 5 dl/+2, víz 3 dl/+0,25; hányás −20).
- Hozzájárulás: `CONSENT_V = "2026-12-05d"` (v17: az emlékeztetők – a tájékoztató „Emlékeztetők” része, az adatok
  listája, a megőrzés, az adatfeldolgozók: Firebase Cloud Messaging és GitHub Actions; korábban `"2026-12-05c"`, v16: kezdési időpont, „Megnyitás a térképen”, Apple Naptár fájl – a
  tájékoztató „Google Naptár, Apple Naptár, térkép” része; korábban `"2026-12-05b"`, v15: helyszín, bulimeghívók, a
  Google Naptár gomb a tájékoztatóban; előtte `"2026-12-05"`, v14: naptár, bejelentett bulik, Google Naptár – a tájékoztatóban új
  „Google Naptár” rész, a feltételek 5. pontjában a naptári események és a bejelentett bulik; `TERMS_DATE`,
  `PRIVACY_DATE` = 2026. december 5.; korábban `"2026-11-27c"`; v7: `"2026-11-26"`, v8: `"2026-11-26b"`, v9: `"2026-11-27"`, v10: `"2026-11-27b"`
  – hányás a havi ranglistában; v13: a feltételek 5. pontja az ivós játékokról, és a tájékoztató a megosztott játékokról). Érvényes, ha `consent.v === CONSENT_V` és
  `consent.terms === true` (`consentValid`); különben a hozzájárulási képernyő jön. A tájékoztató 1b-re frissítve (barátok,
  kocsmák, chat, havi ranglista, tulajdonosi jogok, törlés); a feltételek 5. pontja a kocsmákkal és a chat-üzenetekkel bővült.
  A későbbi funkciókhoz (térkép) a tájékoztatót bővíteni és `CONSENT_V`-t emelni kell.
- **Felhasználási feltételek (v8):** a lap szövege az `app.js` `termsContent()` függvényében (a 3/b. pontban rögzített szöveg),
  a dátumok az `app.js` elején: `TERMS_DATE`, `PRIVACY_DATE`. A [Név] és az [Elérhetőség] a `privacyInfo()`-ból jön
  (`config.js` → `MASNAPLO_PRIVACY`); a `privacyInfo().missing` mondja meg, mi nincs kitöltve, ilyenkor a Tulajdonos sor és
  a Tulajdonos menü figyelmeztet (`privacyMissingText`). Elfogadás: `consentBoxes()` három jelölőnégyzete (`cAdult`,
  `cTerms`, `cAgree`) a regisztrációnál (`doSignup`) és a hozzájárulási képernyőn (`doConsent`); a `consentRecord()` a
  `terms: true`-t is menti. A lap a Profil → Beállításokból, a regisztrációs, a hozzájárulási és a Letiltva képernyőről nyílik.
- **Átállás (`runMigration`, `MIGRATION_V = 1`):** kódok forrása: `private.parties` + helyi lista + `strigula-party`.
  Minden buliból a saját player-dokumentum (`getDocFromServer`) → a buli napjára (`createdAt`, különben a legkorábbi `recent`,
  különben `updatedAt`), tranzakcióban (`migrateParty`): ha a napon már ott a kód a `mig`-ben → kész; ha a nap másik bulié
  → ütközés, a régi buli érintetlen marad; ha a napon volt bulihoz nem rendelt ital → összefésül, és a buli-összesítést
  újraszámolja. A nagyobb buli kapja a napot. A statisztikához nem nyúl. Hibánál (offline) a felület elindul,
  figyelmeztet, és `online` eseményre / félpercenként újrapróbálja. Az átállás előtt a buli-összesítés nem íródik.
- Régi buliba (ahol régi, napokhoz nem rendelt számláló van) nem rendelhető új nap (különben felülírnánk).
- Tulajdonosi javítás (`adminEditPlayer`): ha a résztvevőnek vannak napjai az adott bulihoz, a napjait javítja
  (+1 az utolsó napra, −1 a legutolsó olyan napról, ahol van ilyen ital), a statisztikát a napra vezeti, és tranzakcióban
  újraszámolja a buli-összesítést; ha nincsenek (még át nem állt felhasználó), a régi módon a player-dokumentumot.
  Buli törlése (`adminDeleteParty`): a résztvevők napjaiban `party: null`, a napló megmarad.
- Fióktörlés és tulajdonosi „összes adat törlése”: a napokat és a játékokat is törli, a napokból kiolvasott bulikkal együtt.
  v9: a kocsmákból kilép (`removeFromKocsma`: alapítóként a legrégebbi tag kapja meg, utolsó tagként a kocsma minden adatával
  törlődik), törli az üzeneteit minden kocsmában a `kocsmak` és a `kmsg` alapján, a barátságait mindkét oldalon és a
  barátkéréseit. Letiltott felhasználó a kocsmát nem olvashatja: ilyenkor csak a saját tagságát és üzeneteit törli, a kocsmát
  a legrégebbi tag veszi át.
- **A szabályok get/exists korlátja:** egy írásban legfeljebb 10, egy kötegben legfeljebb 20 hívás. Ezért ahol a szabály
  dokumentumot olvas (pl. az alapító jogát nézi), kis kötegekkel törlünk (`deleteRefs(…, 8)`), a tulajdonosi ágak
  (`ownerFresh()`) pedig elöl állnak, hogy ne hívjanak semmit. A tesztszerver ezt a korlátot szigorúbban is ellenőrzi.
- **Kocsmák a felületen:** fejléc (profilkép, név, taglétszám; koppintásra váltás / új kocsma / belépés), Chat · Buli ·
  Meghívás · Kezelés gomb, „Ma” sáv, kocsmás buli kártya, mai buli, havi ranglista (hónap váltható), Korábbi bulijaim,
  Mindenki együtt. Kocsma nélkül egy bemutató kártya („Kocsma alapítása”, „Belépés kocsmába”). Meghívó link: `?kocsma=kód`.
  Jelzőpötty az alsó sávon: új barátkérés (Profil), meghívó vagy olvasatlan üzenet (Kocsma).
- **Kocsmás buli:** a Buli gomb a kocsma nevével és a dátummal indít egy közönséges bulit (a mai nap oda kerül), és a kocsmába
  beírja (`party: {code, day, by}`). A többi tag a Kocsma fülön egy „Csatlakozom” gombbal lép be (ha máshol volt, rákérdez).
  Senki napja nem kerül be magától.
- Meghívó link (`?buli=kód`): ismeretlen kódnál meghívó lap (előnézettel), ismert kódnál csak megnyitja a bulit.
- **Ivós játékok fül (v13):** `S.gameTab` = `app | users` (fül-sáv: `.game-tabs`, `role=tab`). Az `app` fülön a
  `BUILTIN_GAMES`, a `users` fülön a figyelmeztetés („nem ellenőrizzük”), a „Saját játékaim” (`S.games`, jelölés:
  Megosztva / Csak te látod) és a „Mások játékai” (`S.sharedGames` a sajátjaim nélkül, `.game-card.shared`, a `sharedGame`
  lapot nyitja; feloldott tulajdonosnak Törlés gomb). Új játék mentése után a `users` fül nyílik meg. A kereső a megnyitott
  fülön keres.
- **Megjelenés (v13):** `masnaplo-theme` (localStorage, `light | dark`, hiányzik = automatikus). Az `index.html` fejében
  egy kis szkript már az első rajzolás előtt beállítja a `data-theme`-et és a `theme-color` metákat; a CSS-ben
  `:root[data-theme="dark"]` és `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`. A Profil
  Beállítások részében „Megjelenés”: Világos · Sötét · Automatikus (`setTheme`, `applyTheme`). Fióktörléskor törlődik.
- **Ital-ikonok (v12):** a `CATS` elemeiben már nincs `emoji`; a rajzok a `CAT_SVG`-ben (24×24, vonalas, a folyadék 30%-os
  kitöltéssel, `currentColor`). `catIcon(cid, cls)` a kategória színével (`var(--shot)` stb.) adja; `countsLine(get, vomits,
  cls, cats)` a darabszám-sorokat (ranglisták, Napjaim; tördelhető `.cnts`). A 🤮 a hányásnál megmaradt.
- **Jelvényeim (v12, fejlesztés alatt):** a saját profilon `badgeEntry()` gomb → `openSheet({type: "badges"})`: a lap
  középre kerül (`.sheet-badges`), a háttér elhomályosodik (`.backdrop.blur`, `backdrop-filter: blur`). A jelvények a
  `BADGES` listában lesznek (`{id, name, desc, icon?, earned: (ctx) => bool}`, a `ctx`-ben a statisztika és a napok);
  amíg üres, `BADGE_SLOTS` (9) „Hamarosan” helyőrző látszik. Más profilján nincs. Adatbázis nem kell hozzá (még).
- **A kocsma figyelése és a függő írások (v11, hibajavítás):** a valódi Firestore-ban egy figyelés (onSnapshot) a saját,
  még úton lévő írásunk előtt is a szerverre érhet (a figyelés és az írás külön csatornán megy), és a szerver ilyenkor
  elutasítja (a kocsma olvasásához tagság kell, ami még nincs a szerveren). A v9–v10 ezt kikerülésnek vette (`lostKocsma`
  → `cleanupKocsma` törölte a saját tagságot és a listáról is levette): alapítás/belépés után a kocsma eltűnt. Javítás:
  (1) a `watchPrivate` `includeMetadataChanges`-szel figyel, és egy még függő (helyi) pillanatképből új kocsmát nem kezd
  figyelni (az alapítás/belépés a sikeres mentés után maga veszi fel); (2) minden kocsma-, tag- és chatfigyelés hibája,
  a szervertől jövő „nincs ilyen” és a tagok közül hiányzó saját sor után `verifyKocsma` jön: a `kocsmaStatus` megvárja a
  függő írásokat (`waitForPendingWrites`), majd a szerverről olvas: `ok` → a figyelés újraindul (`restartK`, legfeljebb 5×),
  `gone` → `lostKocsma` (takarítás, értesítés), `orphan` (alapító, de nincs tagsága) → `reclaimKocsma` (újra belép a kóddal),
  `banned` → csak helyben engedi el, hiba/offline → 30 mp múlva újra. A gyorsítótárból jövő „nincs ilyen” nem számít.
  (3) `maybeScanOrphans`: indításkor egyszer, a `private.kmsg`-ben szereplő, de a listán nem lévő kocsmák közül ahol én
  vagyok az alapító (vagy megvan a tagságom), visszaveszi; a többit megjegyzi (`masnaplo-kchecked`). Ehhez a szabály: a
  kocsma dokumentumát az alapítója tagság nélkül is olvashatja.
- **Minden fogyasztás nullázása (v11, tulajdonos, `adminResetConsumption`):** a felhasználó döntése: csak a fogyasztás
  (a bulik megmaradnak). Sorrend: (1) minden felhasználó napjai: buliba rendelt nap → üres `cats`, üres `recent` (a `party`
  és a `mig` marad), buli nélküli nap → törlés; statisztika (`total`, `years`, `days`) → üres (5-ös kötegek, mert a szabály
  a felhasználónevet is olvassa); (2) minden buli-összesítés nullára (név, saját italnevek, „quick” marad) és minden
  szavazat törlése — gyűjteménycsoport-lekérdezéssel (`collectionGroup("players"|"votes")`, szabály:
  `match /{path=**}/players|votes/{uid} { allow list: if ownerFresh(); }`), így a név-dokumentum nélküli régi bulik is
  benne vannak; ha ez nem megy, tartalék: a `parties` lista + a napokból és a `private.parties`-ből ismert kódok;
  (3) a kocsmatagok `v` mezőjének törlése (a szabály a tulajdonosnak csak ezt engedi); (4) `meta/app.resetAt` és napló.
  A napok előbb nullázódnak, mint a buli-összesítések, hogy a nyitott telefonok önjavítása (`checkMyParty`) a nullázott
  napokból számoljon. Az elutasított köteget egyenként újrapróbálja, a hibás régi dokumentumokat megszámolja.
  Ismételhető. A telefonok a `meta/app` jelzésére eldobják a `masnaplo-vomits`/`masnaplo-vsent` tárolót, és mindent
  újraszámolnak (`S.vGen`: a közben futó régi számítás eredménye elvész).
- **Hányás a havi ranglistában (v10):** havi pont = a hónap napjainak italpontja − 20 × a hónapban megszavazott hányások.
  Egy buli hányásai annak a hónapnak számítanak, amelyikben a tag **első, ehhez a bulihoz rendelt napja** van (egyszer, nem
  naponként). A számolás ugyanaz, mint a buli versenyében (`vomitCalc`: szavaz mindenki a buli résztvevői közül az érintetten
  kívül, kell a többség, egyező számoknál annyi, különben 1). Mivel a kocsma tagjai nem feltétlenül tagjai a bulinak, és a
  szavazatokat egyenként nem kell letölteniük, **az érintett telefonja számol**: `refreshMyVomits` a saját napjaiból
  (`myPartyFirstDays`) veszi a bulikat, a megnyitott buliban az élő adatokból (`liveVomits`, ha a szerverről jöttek), máshol a
  szerverről (`getPartyRoster`, `getDocsFromServer` – hiányos gyorsítótárból nem számol) számol, az eredményt bulinként tárolja
  (`masnaplo-vomits`), és hónaponként beírja minden kocsmája tagsági dokumentumába (`syncKVomits` → `setKVomits`; csak ha
  eltér, munkamenetenként kocsmánként egy értéket legfeljebb egyszer, hogy két telefon ne írja felül egymást oda-vissza).
  Újraszámolás: induláskor az aktuális és az előző havi bulik a szerverről (`scheduleVomits("all")`), a megnyitott buliban
  szavazat- vagy résztvevő-változáskor (`partyVomitsChanged`), ha a napjaim bulijai változnak, az átállás végén és `online`
  eseményre; a régebbi bulik a tárolt eredményből. A saját sort a saját számolásból, a többiekét a tagsági dokumentumukból
  (`monthVomits`) mutatja. Ugyanúgy önbevalláson alapul, mint az italok (azokat is mindenki maga írja fel).

### Tesztelés (így készült a v7–v17)
- `masnaplo-tesztek.zip`: hamis Firebase SDK modulok (`fakefb/`: app, auth, firestore – a gstatic címeket Playwright
  útvonallal ezekre cseréljük), egy Node-oldali hamis szerver (`store.js`) a `firestore.rules` kézzel írt tükrével
  (minden írást és olvasást ellenőriz, az elutasítottakat gyűjti), és Playwright Chromium tesztek 390×844-es telefonméretben:
  - `t1_migration.js` – v6-os adatokból átállás, ütközés, üres buli, ismételhetőség, összefésülés, régi `?buli=` cím.
  - `t2_flows.js` – Ma sáv, + gomb, visszavonás, saját ital, új buli, meghívó, élő frissítés, szavazás, Napjaim,
    múltbeli nap javítása, kivétel és visszarendelés, régi buli védelme, kilépés, névváltozás.
  - `t3_owner_games.js` – tulajdonosi javítás (napi naplós és régi felhasználónál), nullázás, buli törlése, ivós játékok,
    naptár/térkép, fióktörlés, regisztráció, letiltás.
  - `t4_edges.js` – megszakadt átállás és folytatás, elavult szabályok, hajnali 6-os napváltás, többnapos buli,
    két telefon egyszerre, különleges italnevek, régebbi nap felírása.
  - `t5_oldclient.js` – egy még régi (v6) appot használó barát és az új app ugyanabban a buliban.
  - `t6_terms.js` – Felhasználási feltételek: a lap tartalma (név, elérhetőség, dátum, 10 pont), kereszthivatkozások,
    elfogadás nélkül nem lehet továbblépni (hozzájárulási képernyő és regisztráció), `consent.terms` mentése, régi és
    hiányos hozzájárulás, elérhetőség a Profilból / regisztrációból / Letiltva képernyőről, emlékeztetők, tulajdonosi
    figyelmeztetés hiányzó `MASNAPLO_PRIVACY` adatnál.
  - `t7_friends.js` – barátkérés (hibás, saját, ismeretlen, dupla), elfogadás, kölcsönös jelölés, elutasítás, visszavonás,
    barát törlése és újra jelölés, egy barát profilja, és 14 nyers (az appot megkerülő) írás, amit a szabály nem enged.
  - `t8_kocsma.js` – alapítás, belépés kóddal/linkkel/baráti meghívóval előnézettel, chat (élő, olvasatlan, törlés, 500
    karakter, korábbi üzenetek), kocsmás buli, havi ranglista, hányás a havi ranglistában (szavazás → az érintett telefonja
    beírja; megadott szám; átszavazás; előző havi buli a buli első napjának hónapjában; újratöltés után nincs fölösleges írás;
    új kocsmába is beírja), kezelés (átnevezés, kép, új kód, tag eltávolítása), több kocsma és váltás, kilépés (alapítói
    szerep átadása, utolsó tag), a kocsma törlése sok üzenettel, és 26 nyers művelet.
  - `t10_kocsma_race.js` – a v11-es hiba: alapítás és belépés, miközben a szerver a korai figyelést elutasítja
    (`server.listenRace`); a tagság megmarad, a kocsma látszik, a chat él; a hiba miatt kiesett alapító visszakerül, a nem
    visszaállítható kocsmát megjegyzi; a valódi kikerülés továbbra is működik. (A v10-es appon ez a teszt elbukik.)
  - `t11_reset.js` – a tulajdonosi nullázás: rossz megerősítő szó, utána minden statisztika, nap, buli-összesítés,
    szavazat és havi hányásszám nulla, a bulik, kocsmák, chat, barátok, játékok megmaradnak; a telefonok nem írják vissza a
    régi hányásokat (előző havi buli a gyorsítótárban), újratöltés után is nulla, utána újra lehet inni.
    `NO_GROUP=1`-gyel a tartalék út (csoportos lekérdezés nélkül).
  - `t12_games_icons_badges.js` – az app 13 játéka (magyar nevek, ábécérend, létszám, eszközök, leírás, keresés a magyar
    és az eredeti névre, teljes leírás lap, nem szerkeszthető, a saját játékok mellett), az ital-ikonok (sehol nincs
    ital-emoji a Kocsma és a Profil fülön, a lapokon; a kategória színe), és a Jelvényeim (elhomályosított háttér,
    9 helyőrző, bezárás ×-szel és a háttérre koppintva, más profilján nincs).
  - `t13_shared_theme.js` – a régi játék átköltöztetése (egyszer, adatai megmaradnak), megosztás (alapból nincs bejelölve,
    a másik látja a készítő nevével, a nem megosztottat nem), keresés, 8 nyers művelet, amit a szabály nem enged, a
    megosztás visszavonása élőben, tulajdonosi törlés naplózva; Világos/Sötét/Automatikus (háttér, böngészősáv, újratöltés
    előtti beállítás, telefononként); a Felhasználási feltételek új mondatai.
  - `t14_calendar.js` (v14) – saját esemény (felvétel, ellenőrzések, szerkesztés, többnapos, heti nézet, törlés), a napi
    napló a naptárban, bejelentés kocsmában (múlt/14 nap ellenőrzése, a három dokumentum), a tag látja (Naptár-pötty),
    Jövök / Mégsem jövök / újra a listából, a bejelentő módosít → a tag naptára szinkronban, 18 nyers művelet, amit a
    szabály nem enged (és 3, amit igen), bejelentés linkkel és a meghívó (bejelentést mutat, nem csatlakozást), reggel 6
    (fix órával: 5:30-kor nem, 6:05-kor igen; kilépés után nem rakja vissza, de felajánlja), mai kocsmás bejelentés (a
    bejelentő indul, a tag felajánlást kap; másik buliban lévőt nem ír felül, megerősítés után átteszi), lemondás (a tag
    telefonja kiveszi és értesít), Google Naptár hamis Google-lel (token, elrejtett naptár, törölt esemény, egész napos
    és éjfélen átnyúló esemény, csak a kiválasztottak, újraimportálás duplikáció nélkül, visszavonás, azonosító nélkül),
    fióktörlés és tulajdonosi törlés a naptári nyomokkal.
  - `t15_back.js` (v14) – a vissza gomb: fülek, lap, egymásra nyíló lapok, a képernyőn bezárt lap (×, Mégse, Esc) után
    nincs fölösleges lépés, chat, tag profilja, buli és ember, a képernyőn lévő Vissza után, barát profilja, a legelején
    kilép, újratöltés után egy vissza kilép, a belépő képernyőn nyitott lap.
  - `t16_plans_extra.js` (v15, v16) – bármennyire előre (v15-ben: egy évre), helyszín (bejelentés, buli lapja, naptár, saját
    esemény, módosítás és szinkron, törlés), Google Naptár link (paraméterek), barát meghívása (csak barátok, a
    meghívott Kocsma fülén és naptárában, Jövök, elutasítás), 10 nyers művelet, amit a szabály nem enged (és 4, amit
    igen), „Holnap” kártya (a bejelentőnél és a tagnál, Jövök), lemondott buli meghívója, fióktörlés a meghívókkal.
  - `t17_time.js` (v16) – kezdési időpont: alapból 06:00, egyéni (20:30), üresen hagyva 06:00, éjféli (01:30 = az első
    nap utáni éjszaka, „éjjel 01:30”); tárolás a bulin, a kocsmában, a naptárban, a meghívóban; kiírás (buli lapja,
    kocsma, Közelgő, meghívó kártya, barátválasztó, „Ma” kártya); módosítás és szinkron (tag élőben, meghívott a
    következő megnyitáskor); indulás a kezdéskor fix órával (6:05 és 19:55 nem, 20:01 igen; éjjel 02:00-s buli 23:00-kor
    nem, másnap 02:05-kor igen az első bulinapra; több napos buli második napja reggel 6 után); régi bejelentés időpont
    nélkül; térkép link (buli és saját esemény); időpontos Google Naptár link; .ics (keret, CRLF, UID, kezdés, vég,
    escape, 75 bájtos tördelés ékezettel, fájlnév); 4 nyers művelet, amit a szabály nem enged (és 2, amit igen).
    A t16 a v16-ban: 3 évre előre (nincs érdemi felső határ), a `plan` és a meghívó `time` mezővel, időpontos
    Google-link; a t14 két `plan`-elvárása `time: "06:00"`-val.
  - `t18_push.js` (v17) – az emlékeztetők kliens oldala: beállítás nélkül nem látszik (a tulajdonos figyelmeztetést
    lát, a Messaging be sem töltődik); bekapcsolás a Profilban (token, `tid`, helyi jelzés, VAPID-kulcs és service
    worker a `getToken`-ben) és a buli lapján; emlékeztető a bejelentésből, Jövök / Mégsem jövök, a kezdés módosítása
    (bejelentő azonnal, vendég a következő megnyitáskor); 30 percre állítás; második telefon (a kikapcsolt is írja az
    emlékeztetőt), kikapcsolás az utolsó telefonon (token és emlékeztetők törlődnek, leiratkozás), bekapcsolás a másikon;
    token-frissítés; értesítésre koppintás (service worker üzenete, nyitott lap mellett is, érvénytelen kód); megtagadott,
    majd utólag letiltott engedély; nem támogatott böngésző és iPhone; 12 nyers művelet, amit a szabály nem enged (és 3,
    amit igen); kijelentkezés és fióktörlés; a `sw.js` push és notificationclick kezelője Node `vm`-ben.
    A hamis Messaging: `fakefb/firebase-messaging.js` (a token a böngésző tárhelyén; `__fcmCalls`, `__fcmNextToken`);
    a service worker regisztrációját és az értesítési engedélyt a teszt `addInitScript`-tel utánozza.
  - `t19_sender.mjs` (v17) – a küldő: a `logic.mjs` memóriabeli adatbázissal (esedékesség, több telefon különböző
    idővel, késve futó ütemezés, módosított és előrébb hozott kezdés, lemondott buli, „mégsem jövök”, letiltott fiók,
    nem élő token, átmeneti hiba, más fiókhoz került telefon, éjféli kezdés, régi emlékeztetők, szövegek), és a
    `send.mjs` külön folyamatként, rögzített órával, hamis firebase-admin csomaggal (`fakeadmin/`): lekérdezések,
    `sent.<tid>` írás, az FCM-üzenet alakja, hiányzó/hibás titok, rossz időzóna; és a munkafolyamat fájl.
    A `send.mjs`-t a valódi firebase-admin 14.5.1-gyel is elindítottuk (a betöltés és az indítás rendben, a hálózat
    ebben a környezetben nem elérhető).
  - `shots_emlekezteto.js` – képernyőképek az emlékeztetőről (`kepek-naptar/`, a 20–24. képek).
  - `shots_naptar.js` – képernyőképek a naptárról világos és sötét módban (`kepek-naptar/`).
  - `t9_kocsma_admin.js` – a tulajdonos a kocsmákban (üzenet, tag, kocsma törlése, naplózva), fióktörlés kocsmákkal,
    üzenetekkel és barátokkal (semmi nem marad, ami a felhasználóhoz kötődne), letiltott alapító fióktörlése és a kocsma
    átvétele, tulajdonosi „összes adat törlése”.
  - `social.js` – segédek: kész fiók (`addAccount`), nyers Firestore-műveletek a lapon belül (`raw`), kocsma-lépések.
  - `shots.js` – képernyőképek világos és sötét módban (benne a hozzájárulási képernyő, a regisztráció, a Felhasználási
    feltételek lap, a tulajdonosi figyelmeztetés, a kocsma, a chat, a meghívók, a ranglista és a barátok is).
  A hamis SDK v11 óta: `collectionGroup`, valódi `waitForPendingWrites` (az úton lévő írások végét várja), a
  `getDocFromServer` elutasítását a szerver `probe: true`-val jelöli (a kikerülés ellenőrzése; a tesztek ezeket külön
  kezelik), `server.listenRace(path, auth)` a korai figyelés utánzására, `server.noGroup` a tartalék út próbájára.
  A `harness.js` `appConst("CONSENT_V")` az app.js-ből olvassa ki az állandót, így a tesztet nem kell minden emeléskor átírni.
  **v14-es változások a tesztcsomagban** (a v14-es beszélgetésben a projektmappában csak a v9 kori tesztcsomag volt meg,
  a t10–t13 hiányzott; ezt a tesztcsomagot hoztuk a v13/v14 szintjére, és a t1–t9 ezzel újra mind lefut):
  a hamis SDK-ban `getDocsFromServer`, `collectionGroup`, valódi `waitForPendingWrites`, a `getDocFromServer`
  elutasítása `probe`-ként jelölve (a tesztek ezeket nem számolják hibának), a figyelők hibája a konzolra kerül;
  a `store.js` tükrében a v10–v14 szabályai (games, meta, csoportos lekérdezés, a kocsma alapítójának olvasása, a tagság
  `v` mezője, az események, a `plan`, a kocsmai bejelentések) és pontozott mezőnevű `where` (pl. `plan.by`); a régi
  dokumentum figyelőit a szerver akkor dobja el, amikor a lap új dokumentuma jelentkezik (a `framenavigated` a
  `pushState`-nél is jön, ott nem szabad); `harness.testConfig({owner, controller, contact, google})` a config.js-ből
  mindig mintapéldányt készít (alapból helyőrzőkkel), és a `newClient` ezt adja, ha a teszt nem ad mást. A t3, t4, t8,
  t9 néhány elavult elvárása (játékok helye, a „Naptár: hamarosan”, novemberi dátum, időzítés) frissült.
  Futtatás: Node 18+ és Playwright (Chromium) kell, más nem. A tesztcsomagot a projektmappa mellé kell kibontani, majd
  pl. `cd masnaplo-tesztek && TZ=Europe/Budapest node t1_migration.js`. Az `APP_DIR` mondja meg, melyik mappát szolgálja ki
  (alapból `../masnaplo`), az `OLD_DIR` a régi (v6) változatot (alapból a csomagban lévő `regi-v6`).
- **Korlát:** a valódi Firestore-emulátor ebben a környezetben nem volt elérhető, ezért a szabályokat a tükör teszteli.
  A `firestore.rules` szintaxisát a Firebase hivatalos szabály-nyelvtanával (`@firebase/eslint-plugin-security-rules`
  értelmezője) ellenőriztük; a Firebase konzol a Publish-kor is ellenőrzi. Új szabálynál a tükröt (`store.js` `rule()`)
  is frissíteni kell. A tükör a lekérdezéseknél a `where` feltételből dönt (mint a valódi szabálymotor), és számolja a
  get/exists hívásokat.

## 2. A felhasználó döntései (érvényesek)

- **Kocsma-profilképek:** a 10 kiválasztott ikon (`icons/kocsma/01…10`).
- **Chat:** egyelőre **csak szöveges** (képek/videók később; videóhoz Firebase Blaze kellene).
- **Naptár-import:** **Google Naptár** (Google-belépés, `calendar.readonly`; egyszeri Google Cloud OAuth-beállítás kell).
- **A hónap ivója: KIMARAD** (a felhasználó döntése az 1b-nél). Helyette **pontos havi ranglista** a kocsmában
  (rövid 5, bor 3, sör 2, víz 0,25, helyezéssel). **A hányás is beleszámít (v10, a felhasználó kérése):** −20 minden
  megszavazott hányásért, ugyanazzal a szabállyal, mint a buli versenyében, a buli első napjának hónapjában.
  Megjegyzés: a Google Play szabályzata tiltja a versenyszerű ivás kedvező bemutatását; nyilvános Play-kiadásnál ezt újra kell gondolni.
- **Kocsmás buli (Buli gomb):** egy koppintással csatlakozás, senki napja nem kerül be magától.
- **Kocsma kezelése:** az alapító kezeli (átnevezés, kép, tag eltávolítása új kóddal, új kód, törlés); kilépéskor a legrégebbi
  tag örökli; bárki kiléphet és a saját üzenetét törölheti; a Tulajdonos friss jelszóval bármit törölhet, naplózva.
- **Barátok:** lista + kérések + barát profilja + egy koppintásos kocsma-meghívó (a meghívott előnézet után dönt).
- **Térkép helyadatai:** **csak a felhasználó látja** a sajátjait. Hely csak engedéllyel.
- **2. ütem (v14) – a felhasználó kérésére („válaszd a legjobb lehetőséget”) én döntöttem, a végén felsorolva neki:**
  reggel 6-kor csak annak a napja kerül a buliba, aki jelezte, hogy jön (nem mindenkié a kocsmából – összhangban az 1b-s
  „senki napja nem kerül be magától” döntéssel); bejelenteni kocsmában és/vagy linkkel lehet (barátonkénti meghívó
  nincs); a Google-ből csak a kiválasztott események, csak cím/nap/időpont, a token csak memóriában; a naptár csak a
  felhasználóé, a kocsmás bejelentést és a jelentkezőket a tagok látják; másik buliban lévő napot nem ír felül, csak
  felajánlja; módosítani/lemondani csak a bejelentő tud, a kocsma alapítója törölheti a bejelentést; a vissza gomb a
  teljes előzményen lép vissza (fülek is), és a legelején kilép az appból.
- **v15 – a felhasználó kérte:** a v14 után felajánlott ötletek közül az 1–4. (barát meghívása, „Holnap” kártya, Google
  Naptár gomb, helyszín), és hogy egy évre előre lehessen bejelenteni. Amit én döntöttem: a meghívók külön dokumentumok
  (bulinként egy, így egy barát több bulira is meghívhat; a kocsma-meghívó mintájára a barátlista egy mezője csak egyet
  engedne); csak barátot lehet meghívni; a helyszín szabad szöveg (koordináta nélkül), a saját eseményeknél is;
  a Google-gomb engedély nélküli link (nem az importnál használt hozzáférés); a „Holnap” kártya a Kocsma fülön van, a
  14 napos határ a buli hossza marad.
- **v16 – a felhasználó kérte:** kezdési időpont a bejelentett bulin (**ha nem állítja be, automatikusan 6:00**),
  „Megnyitás a térképen” link, Apple Naptár (.ics) mentés, és hogy bármennyire előre lehessen bulit bejelenteni.
  Amit én döntöttem: a 6 előtti kezdés az első nap utáni éjszaka (a bulinap-modellhez igazodva), „éjjel” jelzővel;
  a napod a kezdéskor kerül a buliba (a több napos buli további napjain reggel 6-kor); a kezdés mindig tárolódik
  (06:00 is), a régi bejelentések 06:00-nak számítanak; a Google Naptár gomb is időpontos lett (kezdés → az utolsó
  bulinap vége, másnap 6:00); a térkép link a Google Térkép keresője (engedély és koordináta nélkül); az .ics fájl a
  telefonon készül (data: link), szerver nélkül; a tájékoztató bővült, `CONSENT_V` emelve.
- **v17 – a felhasználó kérte:** emlékeztető a buli kezdése előtt azoknak, akik jönnek („írjon az app emlékeztetőt”).
  Amit én döntöttem: web push a Firebase Cloud Messaginggel (ingyenes), a kiküldő program a GitHub Actionsben fut
  10 percenként (a Cloud Functions Blaze csomagot igényelne); telefononként bekapcsolható, alapból ki; 30 perc, 1 óra
  (alapértelmezett) vagy 2 óra; csak azokról a bulikról, amelyekre a felhasználó jön; a kezdés után már nem küld; a
  szöveg a buli nevét, kezdését és helyszínét tartalmazza; koppintásra a buli lapja (vagy a csatlakozás); kijelentkezéskor
  a telefon azonosítója törlődik; a tájékoztató bővült, `CONSENT_V` emelve.
- **Kocsmák:** egy felhasználó **több kocsmának is tagja lehet, és válthat közöttük**.
- **Ital felírása:** a Kocsma fül tetején „Ma” sáv (4 kategória, +1), és lebegő + gomb minden fülön (kész).
  Az Ivós játékok fülön a „+ játék” buborék az ital-gomb fölött (kész).
- **Kocsma fül:** a tagok **egymás alatt**, a név előtt a **profilképükkel** (most színes monogram; felhasználói profilképek később).
- **Alsó sáv (balról jobbra):** Ivós játékok · Naptár · **Kocsma (középen, kiemelve)** · Térkép · Saját profilkép (→ Profil) (kész).

## 3. A fejlesztés terve

### 1a. ütem – új alap: KÉSZ (v7)
(A v8 ezen felül a Felhasználási feltételeket hozta, lásd 3/b.)
Napi napló, bulik napokhoz rendelése, átállás, alsó sáv és + gomb, Profil fül (statisztika, napi grafikon a napokból,
Napjaim, beállítások), Ivós játékok fül, Naptár/Térkép „hamarosan”, új tájékoztató és `CONSENT_V`. Részletek fent.
A Kocsma fül most: „Ma” sáv → mai buli (verseny, tagok monogrammal; egy emberre koppintva részletek és szavazás) vagy
„Új buli / Belépés kóddal” → Korábbi bulijaim → Mindenki együtt → „Hamarosan: kocsmák”.

### 1b. ütem – barátok és kocsmák: KÉSZ (v9)
A megvalósítás az 1. részben (adatmodell, szabályok, felület), a döntések a 2. részben. Eltérések a lenti eredeti tervtől:
a hónap ivója kimaradt; a havi ranglistába v10 óta a hányás is beleszámít; a barátkérések gyűjteménye `friendReqs`; a meghívókód előnézete a `kocsmaCodes`-ban van, a
tagok listája csak a tagoknak látszik (a kód előnézetében az `m` mezőből); a kocsma-meghívó a barátság dokumentumában van.
Az eredeti terv:
1. **Barátok:** jelölés felhasználónév alapján, elfogadás/elutasítás; `friendRequests`, `users/{uid}/friends/{uid}`.
2. **Kocsma:** alapítás (név, 10 ikonból profilkép), meghívókód; belépés kóddal **előnézettel** (név, profilkép, tagok listája egymás alatt);
   több kocsma, váltás közöttük. Javasolt: `kocsmak/{id}` (név, ikon, kód, tulajdonos), `kocsmak/{id}/members/{uid}`,
   `kocsmaCodes/{kód}` → előnézeti adat, amit belépés előtt is lehet olvasni.
3. **Kocsma fül:** fejléc (profilkép, név, taglétszám), Chat és Buli gomb, „Ma” sáv (megvan), a hónap ivója (előző hónap), havi ranglista
   (tagok egymás alatt, profilkép + név + pont), tagra koppintva a profilja (közérdekű adatok: fogyasztás, statisztika).
   A mai buli és a Korábbi bulijaim a kocsma alá kerülhet.
4. **Chat:** szöveges, `kocsmak/{id}/messages/{id}`, csak tagok olvashatják/írhatják.
5. **A hónap ivója:** KIMARADT (a felhasználó döntése). Eredetileg: havi pontok a `users/{uid}.days` alapján; kihirdetés a hónap után (`kocsmak/{id}/awards/{ÉÉÉÉ-HH}`).
6. Tájékoztató bővítése (barátok, kocsmatagság, chat, a hónap ivója), `CONSENT_V` emelése; fióktörléskor ezek törlése is.

### 2. ütem – naptár: KÉSZ (v14)
A megvalósítás az 1. részben (Naptár), a felhasználó helyett hozott döntések a 2. részben (v14). Az eredeti terv:
- Havi/heti naptár saját eseményekkel (`users/{uid}/events`).
- Google Naptár import engedéllyel (Google Identity Services, `calendar.readonly`). Ehhez a felhasználónak a Google Cloud Console-ban
  OAuth-hozzájárulási képernyőt és webes klienst kell beállítania (tesztfelhasználókkal, ellenőrzés nélkül max. 100 fő).
- **Buli előre bejelentése:** dátum vagy időszak; a kezdőnap reggel 6-kor „automatikusan indul”: amikor a meghívottak megnyitják az appot,
  az aznapi napjuk már ehhez a bulihoz tartozik (a napi napló `party` mezője ezt már tudja). Push értesítés szerver nélkül nem lehetséges.
- **Kocsmás buli:** a „Buli” gomb az 1b-ben elkészült (egy koppintásos csatlakozással). A naptárral jöhet az előre bejelentett
  kocsmás buli.

### 3. ütem – térkép
- MapLibre GL JS 5 földgömb-vetülettel + OpenFreeMap vektorcsempék (ingyenes, kulcs nélkül).
- Felíráskor (engedéllyel) a hely mentése a napi dokumentum italához (pl. a `recent` mellé egy `locs` lista; a szabályban
  a `validDay` kulcslistáját bővíteni kell); 40 m-en belüli ivások egy jelölőbe csoportosítva. A helyadatot csak a felhasználó láthatja.

## 3/b. Felhasználási feltételek felelősségkizárással – KÉSZ (v8)
A megvalósítás az 1. részben (Hozzájárulás, Felhasználási feltételek) és a README-ben. Az alábbi szöveg az appban lévő
szöveg forrása; ha az egyiket módosítod, a másikat is (és lényeges módosításnál a `TERMS_DATE`-et és a `CONSENT_V`-t).

A felhasználó kérése: az app mondja el egyértelműen, hogy a fejlesztő és tulajdonos (üzemeltető) a jogszabályok által
megengedett legteljesebb mértékben nem vállal felelősséget az app használatából eredő károkért. A magyar jog szerint
a szándékosan okozott, illetve az életet, testi épséget vagy egészséget megkárosító kárért a felelősség nem zárható ki,
ezért a szöveg ezt kifejezetten kiveszi (különben a kikötés ebben a részében semmis lenne). A beépítendő szöveg:

**Felhasználási feltételek** (az app „Felhasználási feltételek” lapjának szövege; a [Név] és az [Elérhetőség] helyére a `config.js` `MASNAPLO_PRIVACY` adatai kerülnek, a dátum a kiadás napja)

> Utolsó módosítás: [a kiadás dátuma]
>
> **1. Az app és az üzemeltető**
> A Másnapló egy baráti társaság saját, ingyenes, nem kereskedelmi alkalmazása, amely a felhasználók által beírt adatok alapján nyilvántartja és megjeleníti az italfogyasztást. Az app fejlesztője, tulajdonosa és üzemeltetője: [Név] (a továbbiakban: üzemeltető). Elérhetőség: [Elérhetőség]. Az app használatáért az üzemeltető semmilyen díjat vagy más ellenszolgáltatást nem kér és nem kap.
>
> **2. Ki használhatja?**
> Az appot csak 18. életévét betöltött személy használhatja. A regisztrációval, illetve a feltételek elfogadásával kijelented, hogy elmúltál 18 éves, és ezeket a feltételeket elfogadod. Ha nem fogadod el őket, ne használd az appot; a fiókodat bármikor törölheted.
>
> **3. Felelős alkoholfogyasztás**
> Az app nem ösztönöz alkoholfogyasztásra. A pontok, a verseny, a rangsorok és az ivós játékok kizárólag szórakoztató jellegűek, nem célok és nem elvárások. Mindenki maga dönt arról, iszik-e és mennyit, és maga felel a saját egészségéért, biztonságáért és magatartásáért. Ittasan ne vezess, és ne végezz olyan tevékenységet, amelyhez józanság kell. Senkit ne biztass és ne kényszeríts ivásra. Ha úgy érzed, hogy az alkoholfogyasztásod gondot okoz, fordulj orvoshoz vagy más szakemberhez.
>
> **4. Az app nem orvosi és nem mérőeszköz**
> Az appban megjelenő mennyiségek (például egy rövid 4 cl, egy sör 5 dl) becslések, a felhasználók által beírt adatokon alapulnak, és eltérhetnek a valóságtól. Az app nem méri és nem becsüli a véralkoholszintet, nem nyújt orvosi tanácsot, és nem alkalmas annak megítélésére, hogy valaki vezethet-e, dolgozhat-e, vagy hogy egészségügyi szempontból mennyi alkohol biztonságos számára.
>
> **5. Ivós játékok és a felhasználók által beírt tartalom**
> (v13-tól, a felhasználó kérésére módosítva:) Az appban kétféle ivós játék van: az app saját játékai, és azok, amelyeket a felhasználók készítenek (és megoszthatnak egymással). A felhasználók által készített ivós játékokat az üzemeltető nem ellenőrzi és nem ajánlja. Az üzemeltető egyik ivós játékért sem vállal felelősséget, sem az app saját játékaiért, sem a felhasználók által készítettekért, és az ezekből eredő károkért vagy személyi sérülésekért sem, a 7. pontban leírt keretek között. Minden játékot mindenki a saját felelősségére játszik; tartsátok be a jogszabályokat és a helyszín szabályait, és vegyétek figyelembe egymás egészségét és határait. Mindenki maga felel azért, amit az appba beír (italok, nevek, szavazatok, játékok, kocsmák és chat-üzenetek). Tilos jogsértő, mások jogait vagy jó hírnevét sértő, illetve bántó tartalmat beírni. Az üzemeltető az ilyen tartalmat eltávolíthatja, a fiókot letilthatja.
>
> **6. Az app „ahogy van” működik**
> Az app egy baráti társaság szabadidős, ingyenes fejlesztése. Az üzemeltető nem vállal kötelezettséget és nem ad garanciát arra, hogy az app hibátlanul vagy megszakítás nélkül működik, hogy az adatok pontosak, teljesek vagy mindig elérhetők, illetve hogy nem vesznek el. Az üzemeltető az appot bármikor módosíthatja, szüneteltetheti vagy megszüntetheti. Az app külső szolgáltatásokat használ (Google Firebase, GitHub); ezek működéséért az üzemeltető nem felel.
>
> **7. A felelősség kizárása**
> Az appot mindenki a saját felelősségére használja. Az üzemeltető a jogszabályok által megengedett legteljesebb mértékben kizárja a felelősségét minden olyan kárért, ideértve különösen a vagyoni kárt, az elmaradt hasznot, az adatvesztést, a nem vagyoni sérelmet és a személyi sérülést is, amely
> – az app használatából vagy a használat lehetetlenségéből,
> – az appban megjelenő adatokra, számokra vagy tartalmakra való hagyatkozásból,
> – az alkoholfogyasztásból, az ivós játékokból, illetve a felhasználók egymás közötti vagy az appon kívüli magatartásából, vagy
> – a külső szolgáltatások hibájából vagy kieséséből
> ered.
> Ez a kizárás nem vonatkozik azokra az esetekre, amelyekben a felelősség kizárását vagy korlátozását jogszabály tiltja, így különösen a szándékosan okozott kárra, valamint az emberi életet, testi épséget vagy egészséget megkárosító kárra; ezekben az esetekben az üzemeltető a jogszabályok szerint felel.
>
> **8. A felhasználó felelőssége**
> A felhasználó felel azért a kárért, amelyet e feltételek megszegésével, illetve jogsértő tartalom beírásával vagy jogsértő magatartással másoknak vagy az üzemeltetőnek okoz.
>
> **9. Módosítás**
> Az üzemeltető ezeket a feltételeket módosíthatja. Lényeges módosítás esetén az app a következő megnyitáskor megmutatja az új feltételeket, és a további használathoz újra el kell fogadni őket.
>
> **10. Egyéb rendelkezések**
> Ezekre a feltételekre a magyar jog az irányadó. Ha valamelyik rendelkezésük érvénytelen vagy végrehajthatatlan, az a többi rendelkezés érvényességét nem érinti; az érvénytelen rendelkezés helyett a jogszabályok által megengedett, ahhoz legközelebb álló szabályt kell alkalmazni. Az adataid kezeléséről az Adatkezelési tájékoztató szól.

**Hova és hogyan került az appba (a feladat leírása, mind kész):**
1. **Új lap: „Felhasználási feltételek”** (a fenti szöveg, ugyanolyan stílusban, mint az Adatkezelési tájékoztató).
   A [Név] és az [Elérhetőség] a `privacyInfo()`-ból jöjjön (`config.js` → `MASNAPLO_PRIVACY`), a dátum a kiadás napja legyen.
   Elérhető legyen: a Profil fül Beállítások részéből (az Adatkezelési tájékoztató fölött), a regisztrációs képernyőről,
   a hozzájárulási képernyőről és a Letiltva képernyőről. Ha a `config.js`-ben a név vagy az elérhetőség nincs kitöltve,
   a Tulajdonos menü jelezze ezt, mert enélkül a feltételek nem nevezik meg az üzemeltetőt.
2. **Kötelező elfogadás:** a regisztrációnál és a hozzájárulási képernyőn egy új, külön jelölőnégyzet:
   „Elolvastam és elfogadom a Felhasználási feltételeket, és tudomásul veszem, hogy az appot a saját felelősségemre használom.”
   Elfogadás nélkül ne lehessen továbblépni. A hozzájárulási rekordba kerüljön bele (`consent.terms: true`; a `private.consent`
   már most is map, a szabályt nem kell módosítani). A `CONSENT_V` emelése, hogy mindenki egyszer elfogadja.
3. **Rövid emlékeztetők** (egy-egy mondat, nem tolakodóan):
   - Ivós játékok fül, a „fejlesztés alatt” felirat alatt: „Minden játékot a saját felelősségedre játszol. Senkit ne kényszeríts ivásra.”
   - A Profil grafikonja vagy statisztikája alatt: „A számok becslések: nem mérik a véralkoholszintet, és nem alkalmasak annak eldöntésére, hogy vezethetsz-e.”
4. Az Adatkezelési tájékoztató végére egy mondat utaljon a Felhasználási feltételekre (és fordítva, ahogy a 10. pont már teszi).
5. **Tesztek:** a `masnaplo-tesztek.zip`-ben a hozzájárulást és a regisztrációt kezelő segédeket (`ui.js` `acceptConsent`,
   `t3_owner_games.js` regisztráció) frissíteni kell az új jelölőnégyzettel, és új ellenőrzés kell arra, hogy elfogadás nélkül
   nem lehet továbblépni, hogy a `consent.terms` elmentődik, és hogy a lap a Profilból megnyílik. Minden teszt fusson le hibátlanul,
   és készüljenek képernyőképek (világos és sötét mód) az új lapról és a hozzájárulási képernyőről.
6. Frissítsd a README.md-t és a FEJLESZTES.md-t, emeld a `?v=` számot és a service worker cache nevét, és a végén írd le,
   mit és hol cseréljek le.

## 4. Adatkezelési tájékoztató és Felhasználási feltételek – még hátralévő változások
- Kész (v9): barátok, kocsmatagság, chat-üzenetek (ki látja, meddig tároljuk), havi ranglista, a tulajdonos moderálási joga a
  kocsmákra (naplózva), fióktörléskor ezek törlése; a feltételek 5. pontja a kocsmákkal és a chat-üzenetekkel bővült.
- Kész (v10): a havi ranglistába számító hányás (a kocsma tagjai látják a havi megszavazott hányásszámot; a telefon számolja a
  bulik szavazataiból és beírja a kocsmákba; a telefonon tárolt adatok listája is bővült).
- Kész (v14): naptári események, bejelentett bulik (ki látja, mi törlődik), Google Naptár-hozzáférés (csak olvasás, csak
  a felhasználó kérésére, a token nincs elmentve, visszavonható), a telefonon tárolt új adatok, a tulajdonos hozzáférése
  a naptárhoz; a feltételek 5. pontja.
- Hátra van: helyadatok (csak engedéllyel, csak a felhasználó látja), később a felhasználói profilképek.
- Ha a chat nyilvánosabb lesz, vagy az app a Google Playre kerül: a Play felhasználói tartalomra vonatkozó szabálya az appon
  belüli jelentést (és 1:1 kapcsolatnál tiltást) is kéri.

## 5. Fontos figyelmeztetések a folytatáshoz
- **A felhasználó kérése (v13 óta): mindig az ő adatai kerüljenek a fájlokba**, helyőrző soha: a `firestore.rules`
  `ownerUid()`-ba és a `config.js` `MASNAPLO_OWNER_UID`-ba a UID-ja: `3hTaBCw1TYdBJt4mfVm3w0mEm7y1`; a `config.js`
  `MASNAPLO_PRIVACY`-be a neve: `Rácz Zsombor Marcell`, az elérhetősége: `racz.zsomborm@gmail.com`. Így a szabályokat
  szerkesztés nélkül Publish-olhatja, és a `config.js` is feltölthető. A tesztek ettől függetlenek: a `harness.js`
  `testConfig({owner, controller, contact})` a config.js-ből mindig minta-példányt készít (alapból helyőrzőkkel), így a
  tesztek a valódi adatoktól függetlenül ugyanúgy futnak.
- Fájlverziók: a `?v=` számot és a service worker cache nevét minden kiadásnál emelni kell (most: 17).
- Emlékeztetők: ha új adatot írsz a bulihoz, ami az értesítésben is kell, a `tools/emlekezteto/logic.mjs`-t is frissítsd
  (a kezdést a `parties/{kód}.plan`-ből számolja, ugyanazzal a 6 órás szabállyal, mint az app `planStart`-ja).
- A meglévő felhasználók adatai (statisztika, napok, bulik, fiókok) nem veszhetnek el; minden átállást kliensoldali,
  ismételhető (idempotens) migrációval. Új migrációnál `MIGRATION_V` emelése és a `private.migrated` jelző használata.
- Ha a régi kliens (v6) egy ideig még fut valakinél, ugyanabban a buliban az új apppal együtt is működik (tesztelve).
