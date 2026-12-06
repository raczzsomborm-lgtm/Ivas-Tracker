/*
  A Firebase projekt (ivas-tracker) beállításai.
  Ezek az adatok nem titkosak, a védelmet a firestore.rules szabályai adják.
*/
window.STRIGULA_FIREBASE = {
  apiKey: "AIzaSyBr0jjnI3gAACGwK7OLsEWRB842GF5LfYo",
  authDomain: "ivas-tracker.firebaseapp.com",
  projectId: "ivas-tracker",
  storageBucket: "ivas-tracker.firebasestorage.app",
  messagingSenderId: "717444729718",
  appId: "1:717444729718:web:757d3cc99fff460bcdc857"
};

/*
  Az üzemeltető (adatkezelő) neve és elérhetősége: ez jelenik meg a Felhasználási feltételekben és az
  adatkezelési tájékoztatóban.
*/
window.MASNAPLO_PRIVACY = {
  controller: "Rácz Zsombor Marcell",
  contact: "racz.zsomborm@gmail.com"
};

/*
  A tulajdonos fiókazonosítója (UID). Ugyanez áll a firestore.rules fájl elején lévő ownerUid() részben is.
  Ez itt csak a Tulajdonos menüt jeleníti meg; a jogot a szerver adja a szabályok alapján.
*/
window.MASNAPLO_OWNER_UID = "3hTaBCw1TYdBJt4mfVm3w0mEm7y1";

/*
  Google Naptár-import (nem kötelező): a Google Cloud Console-ban létrehozott OAuth-kliens azonosítója
  (Webes alkalmazás, …apps.googleusercontent.com). Amíg üres, a Naptár fülön az import nem érhető el,
  minden más működik. A beállítás lépései a README „Google Naptár-import beállítása” részében vannak.
*/
window.MASNAPLO_GOOGLE_CLIENT_ID = "";

/*
  Emlékeztetők a bulik előtt (nem kötelező): a Firebase projekt webes értesítési kulcsa (VAPID, nyilvános kulcs).
  Firebase konzol → Projektbeállítások (fogaskerék) → Cloud Messaging → Webes konfiguráció → Web Push-tanúsítványok →
  Kulcspár létrehozása, és a „Kulcspár” oszlopban lévő hosszú szöveg jön ide. Amíg üres, az emlékeztető nem látszik
  az appban, minden más működik. A kiküldéshez a GitHubon is kell egy beállítás: README „Emlékeztetők beállítása”.
*/
window.MASNAPLO_VAPID_KEY = "BE4zfzb3K44aWUnhrn6GlTzTkHAo1prUwCcfg3Sg4LoCGIGecoXCncSA7rofM7XW3Gv2yDymA5-6F_ZQ0g-Zxl0";
