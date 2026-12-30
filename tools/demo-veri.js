/* tools/demo-veri.js — ekran görüntüsü için örnek durum.
   Tarayıcı konsoluna yapıştırılır; localStorage'ı geçici doldurur. */
(function () {
  const DOLU = [
    "domates","salatalik","sogan","patates","sarimsak","havuc","biber","limon",
    "yumurta","sut","yogurt","beyazpeynir","kasar","tereyagi","tavukgogsu","kiyma",
    "pirinc","bulgur","makarna","mercimek","nohut","un","seker","tuz","salca",
    "zeytinyagi","aycicekyagi","karabiber","pulbiber","kimyon","kekik","nane",
    "ekmek","maydanoz","ispanak","mantar","elma","muz",
  ];
  const AZ = ["sut", "tereyagi", "yumurta"];
  const CIHAZ = ["ocak", "tencere", "tava", "firin", "airfryer", "blender", "tost"];
  localStorage.removeItem("mutfak.v1");
  yukle();
  S.ilkAcilis = false;
  for (const id of DOLU) durumAyarla(id, "var");
  for (const id of AZ) durumAyarla(id, "az");
  for (const e of EQUIPMENT) S.cihaz[e.id] = CIHAZ.includes(e.id);
  S.butceLimit = 2000;
  S.kaloriHedef = 2000;
  otomatikDoldur();
  kaydet();
  hepsiniYenile();
})();
