/* ============================================================
   data-kalori.js — kalori tablosu
   Değerler "bir satış birimi" başınadır:
     kg ürünlerde   → kcal / kg
     adet ürünlerde → kcal / adet (kavanoz, konserve, somun, bütün meyve…)
     demet          → kcal / demet
     lt             → kcal / litre
     paket          → kcal / paket
   Tarif malzemelerindeki `al` değeri de aynı birimin kesri olduğu için
   kalori = Σ (al × KALORI[id]) ile doğrudan çıkar.
   Yaklaşık değerlerdir; diyet değil fikir vermek içindir.
   ============================================================ */

const KALORI = {
  /* ---- kg ---- */
  sogan:400, kirmizisogan:400, patates:770, tatlipatates:860,
  elma:520, muz:890, portakal:470, limon:290, mandalina:530, greyfurt:420,
  domates:180, salatalik:150, biber:200, kirmizibiber:310, sivribiber:200,
  carliston:200, dolmalikbiber:200, kapya:310,
  havuc:410, patlican:250, kabak:170, mantar:220, brokoli:340, ispanak:230,
  tazefasulye:310, pirasa:610, lahana:250, kirmizilahana:310, karnabahar:250,
  bezelye:810, bakla:880, bamya:330, kereviz:420, balkabagi:260, pancar:430,
  cilek:320, uzum:690, seftali:390, kayisi:480, erik:460, armut:570, nar:830,
  incir:740, kivi:610, ayva:570, trabzonhurma:700,
  yogurt:610, suzmeyogurt:970, beyazpeynir:2640, kasar:3700, lor:970,
  tulum:3600, mozzarella:2800, parmesan:4310, cokelek:1200,
  tereyagi:7170, margarin:7170,
  tavukgogsu:1650, tavukbut:2090, tavukkanat:2030, tavukkiyma:1700,
  kiyma:2500, kusbasi:2500, danabiftek:2500, bonfile:1430, kuzupirzola:2820,
  sucuk:4600, pastirma:2400, ciger:1350,
  hamsi:1310, somon:2080, levrek:970, cipura:1150, uskumru:2050,
  karides:990, midye:860, kalamar:920, sardalya:2080,
  zeytin:1150, yesilzeytin:1150,
  pirinc:3600, bulgur:3420, koftelikbulgur:3420, mercimek:3530, yesilmercimek:3530,
  nohut:3780, kurufasulye:3330, barbunya:3330, tarhana:3500,
  un:3640, tambugdayunu:3400, seker:3870, irmik:3600, salca:820, bal:3040, tuz:0,
  ceviz:6540, findik:6280, badem:5790, antepfistigi:5600, yerfistigi:5670,
  kuruuzum:2990, kurukayisi:2410, hurma:2820,

  /* ---- adet ---- */
  sarimsak:75, tazesarimsak:60, ekmek:920, tamekmek:850, simit:280, bazlama:300,
  marul:45, kivircik:50, enginar:60, tazemisir:125, avokado:240,
  karpuz:1200, kavun:680, ananas:450,
  yumurta:720,           /* 10'luk viyol */
  krema:640, labne:1000, kaymak:1400, ayran:110, kefir:250,
  madensuyu:0, soda:0,
  ketcap:500, mayonez:2800, hardal:300, acisos:150, barbekusos:800,
  soyasosu:250, nareksisi:1300, kapari:60, tursu:150, recel:1030,
  tonbaligi:300, misir:340, nohutkons:480, domateskonserve:130,
  bezelyekonserve:290, barbunyakonserve:380,
  tahin:1800, pekmez:1050, susamyagi:2200, findikezmesi:2000, dondurma:1600,

  /* ---- demet ---- */
  maydanoz:40, semizotu:25, pazi:25, roka:30, tere:35, dereotu:45,
  feslegen:25, tazenane:50, sapkereviz:25, turp:20, tazesogan:35,

  /* ---- lt ---- */
  sut:640, meyvesuyu:450, zeytinyagi:8840, aycicekyagi:8840,
  sirke:190, elmasirkesi:220,

  /* ---- paket ---- */
  sosis:1150, salam:600, hellim:800,
  donmusbezelye:365, donmussebze:300, donmuspatates:1500, donmusborek:1400,
  donmuspizza:900, donmusmeyve:250, donmusbalik:500, manti:1600, yufka:1200,
  lavas:1000, cherrydomates:45, yabanmersini:70,
  makarna:1750, spagetti:1750, eriste:1750, sehriye:1750, arpasehriye:1750,
  kuskus:1750, kinoa:1850, yulaf:1890, misirgevregi:1850,
  galetaunu:1500, misirunu:1450, nohutunu:1450, pudraseker:1550, nisasta:760,
  susam:1150, cekirdek:1170, hindistancevizi:1000,
  bitter:550, damlacikolata:500, cikolata:160, puding:380, biskuvi:950,
  maya:30, kabartmatozu:0, vanilya:0, cay:0, kahve:0, bitkicay:0, turkkahve:0,
  /* baharatlar — tarifte kullanılan miktar zaten çok küçük */
  karabiber:250, pulbiber:250, kimyon:250, kekik:250, nane:250, tarcin:250,
  sumak:250, kirmizitoz:250, kari:250, zerdecal:250, zencefil:250, defne:250,
  biberiye:250, kisnis:250, yenibahar:250, karanfil:250, isot:250, kakule:250,
  tavukbaharat:250, koftebaharat:250,
};

/* Tarifin toplam ve kişi başı kalorisi.
   Tanımadığı malzemeyi (kendi tarifindeki serbest satırlar) atlar. */
function tarifKalori(r) {
  if (!r) return { toplam: 0, kisiBasi: 0, kapsam: 0 };
  let toplam = 0, bilinen = 0, hepsi = 0;
  for (const m of r.m || []) {
    if (!m.id) { hepsi++; continue; }
    hepsi++;
    const k = KALORI[m.id];
    if (k === undefined) continue;
    bilinen++;
    toplam += (m.al || 0) * k;
  }
  const kisi = Math.max(1, r.kisi || 1);
  return {
    toplam: Math.round(toplam),
    kisiBasi: Math.round(toplam / kisi),
    kapsam: hepsi ? bilinen / hepsi : 1,
  };
}

/* "520 kcal" gibi kısa yazım */
function kcalYaz(n) {
  if (!n) return "—";
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",")} bin kcal` : `${n} kcal`;
}
