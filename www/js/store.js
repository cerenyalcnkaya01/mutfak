/* ============================================================
   MUTFAK — Durum (state) katmanı
   Her şey localStorage'da tutulur. Tek bir anahtar: "mutfak.v1"
   ============================================================ */

const KEY = "mutfak.v1";
const GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const GUN_KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

/* Yerel saate göre YYYY-AA-GG. toISOString() UTC'ye çevirdiği için
   Türkiye saatinde tarihi bir gün geri kaydırıyordu; bu yüzden elle biçimliyoruz. */
function gunStr(d = new Date()) {
  const a = String(d.getMonth() + 1).padStart(2, "0");
  const g = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${a}-${g}`;
}

function haftaninPazartesisi(d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const gun = (t.getDay() + 6) % 7; // Pazartesi = 0
  t.setDate(t.getDate() - gun);
  return gunStr(t);
}

function varsayilanDurum() {
  const eq = {};
  for (const e of EQUIPMENT) eq[e.id] = !!e.varsayilan;
  return {
    v: 1,
    ilkAcilis: true,
    kiler: {},                 // { malzemeId: "var" | "az" }  (yoksa = yok)
    cihaz: eq,
    hafta: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
    haftaBasi: haftaninPazartesisi(),
    butceLimit: 2000,
    fiyat: seedFiyatlar(),
    secilenMarketler: ["bim", "a101", "iyas", "secen"],
    kaloriHedef: 2000,
    ekListe: {},               // { malzemeId: adet } elle eklenen
    alinanlar: {},             // { malzemeId: true } alışverişte sepete atılan
    favori: {},
    ozelTarifler: [],          // kullanıcının eklediği tarifler
    tema: "oto",
  };
}

let S = null;

function yukle() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      S = Object.assign(varsayilanDurum(), d);
      // Yeni malzeme/cihaz eklenmişse eksikleri tamamla
      for (const e of EQUIPMENT) if (!(e.id in S.cihaz)) S.cihaz[e.id] = !!e.varsayilan;
      for (const i of INGREDIENTS) if (!S.fiyat[i.id]) S.fiyat[i.id] = seedFiyatlar()[i.id];
      for (let g = 0; g < 7; g++) if (!Array.isArray(S.hafta[g])) S.hafta[g] = [];
      if (!Array.isArray(S.ozelTarifler)) S.ozelTarifler = [];
      if (typeof S.kaloriHedef !== "number" || S.kaloriHedef <= 0) S.kaloriHedef = 2000;
      // Market listesi değiştiyse artık olmayanları ayıkla, hiç kalmazsa varsayılana dön
      if (Array.isArray(S.secilenMarketler)) {
        S.secilenMarketler = S.secilenMarketler.filter((m) => MARKETS.some((x) => x.id === m));
      }
      if (!S.secilenMarketler || !S.secilenMarketler.length) {
        S.secilenMarketler = ["bim", "a101", "iyas", "secen"];
      }
      // Hafta değiştiyse planı sıfırla
      const buHafta = haftaninPazartesisi();
      if (S.haftaBasi !== buHafta) {
        S.gecenHafta = S.hafta;
        S.hafta = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
        S.haftaBasi = buHafta;
        S.alinanlar = {};
      }
      return;
    }
  } catch (e) {
    console.warn("Kayıt okunamadı, sıfırdan başlanıyor.", e);
  }
  S = varsayilanDurum();
}

let _kayitZaman = null;
function kaydet() {
  clearTimeout(_kayitZaman);
  _kayitZaman = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
      console.warn("Kaydedilemedi", e);
    }
  }, 120);
}

/* ---------------- Kiler / envanter ---------------- */

function durum(ingId) {
  return S.kiler[ingId] || "yok";
}
function durumAyarla(ingId, yeni) {
  if (yeni === "yok") delete S.kiler[ingId];
  else S.kiler[ingId] = yeni;
  kaydet();
}
function durumSirala(ingId) {
  // var -> az -> yok -> var
  const sira = { var: "az", az: "yok", yok: "var" };
  const yeni = sira[durum(ingId)];
  durumAyarla(ingId, yeni);
  return yeni;
}
function yerdekiMalzemeler(yerId) {
  return INGREDIENTS.filter((i) => i.yer === yerId);
}
function yerdekiVarOlanlar(yerId) {
  return yerdekiMalzemeler(yerId).filter((i) => durum(i.id) !== "yok");
}

/* ---------------- Cihazlar ---------------- */

function cihazVar(id) {
  return !!S.cihaz[id];
}
function cihazDegistir(id) {
  S.cihaz[id] = !S.cihaz[id];
  kaydet();
  return S.cihaz[id];
}

/* ---------------- Tarif uygunluğu ---------------- */

/* Baharat ve tuz gibi "her evde vardır" sayılmayan ama eksikliği
   yemeği engellemeyen malzemeleri ayrı tutuyoruz: eksikse uyarırız,
   ama tarifi "yapılamaz" yapmazlar. */
const YUMUSAK_EKSIK = new Set(
  INGREDIENTS.filter((i) => i.yer === "baharat").map((i) => i.id)
);

function tarifDurumu(r) {
  const eksik = [];
  const azalan = [];
  const yumusak = [];
  for (const m of r.m || []) {
    if (!m.id || !ING_BY_ID[m.id]) continue;   // kendi tarifindeki serbest satırlar
    const d = durum(m.id);
    if (d === "yok") {
      if (YUMUSAK_EKSIK.has(m.id)) yumusak.push(m.id);
      else eksik.push(m.id);
    } else if (d === "az") {
      azalan.push(m.id);
    }
  }
  const eksikCihaz = (r.ek || []).filter((e) => !cihazVar(e));
  return {
    eksik,
    azalan,
    yumusak,
    eksikCihaz,
    yapilabilir: eksik.length === 0 && eksikCihaz.length === 0,
    yakin: eksik.length > 0 && eksik.length <= 2 && eksikCihaz.length === 0,
  };
}

/* ---------------- Hafta planı ---------------- */

function gunePlanEkle(gun, recipeId) {
  S.hafta[gun] = S.hafta[gun] || [];
  S.hafta[gun].push(recipeId);
  kaydet();
}
function gundenCikar(gun, index) {
  S.hafta[gun].splice(index, 1);
  kaydet();
}
function planToplamOgun() {
  return Object.values(S.hafta).reduce((a, g) => a + g.length, 0);
}

/* ---------------- Fiyat ---------------- */

function fiyatAl(ingId, marketId) {
  const k = S.fiyat[ingId] && S.fiyat[ingId][marketId];
  return k && typeof k.fiyat === "number" ? k.fiyat : null;
}
function fiyatTarihi(ingId, marketId) {
  const k = S.fiyat[ingId] && S.fiyat[ingId][marketId];
  return k ? k.tarih : null;
}
function fiyatYaz(ingId, marketId, deger) {
  if (!S.fiyat[ingId]) S.fiyat[ingId] = {};
  const bugun = gunStr();
  const sayi = deger === "" || deger === null ? null : Number(String(deger).replace(",", "."));
  S.fiyat[ingId][marketId] = {
    fiyat: Number.isFinite(sayi) && sayi > 0 ? +sayi.toFixed(2) : null,
    tarih: bugun,
  };
  kaydet();
}
function gunFarki(tarihStr) {
  if (!tarihStr) return 999;
  const d = new Date(tarihStr + "T00:00:00");
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}
/* Bir malzemenin fiyatı ne kadar eski? (seçili marketlerin en yenisi) */
function fiyatTazeligi(ingId) {
  let enYeni = 999;
  for (const mk of S.secilenMarketler) {
    const g = gunFarki(fiyatTarihi(ingId, mk));
    if (g < enYeni) enYeni = g;
  }
  return enYeni;
}

/* ---------------- Alışveriş listesi ---------------- */

/* Satın alınabilir en küçük miktara yuvarla.
   Kavanoz/şişe/karton/paket gibi kapalı ambalaj: tam birim alınır.
   File/tane/tabak gibi açık satılan: 0,25 adımlarla. */
function satisAdimi(ing) {
  if (SATIS_BOYU[ing.id]) return SATIS_BOYU[ing.id];
  if (["adet", "demet", "paket"].includes(ing.birim)) return 1;
  const kapali = ["sise", "kavanoz", "paket", "konserve", "karton", "bardak", "yumurtalik"];
  if (kapali.includes(ing.kap)) return 1;
  if (ing.kap === "poset") return 1;
  return 0.25;
}

function alinacakMiktar(ing, gereken) {
  const adim = satisAdimi(ing);
  const kac = Math.max(1, Math.ceil((gereken - 1e-9) / adim));
  return +(kac * adim).toFixed(3);
}

function birimYaz(ing, miktar) {
  const s = miktar % 1 === 0 ? String(miktar) : miktar.toFixed(2).replace(".", ",").replace(/,?0+$/, "");
  return `${s} ${ing.birim}`;
}

/* Haftalık plandan + elle eklenenlerden alışveriş listesi üret */
function alisverisListesi() {
  const gereken = {};
  for (let g = 0; g < 7; g++) {
    for (const rid of S.hafta[g] || []) {
      const r = tarifAl(rid);
      if (!r) continue;
      for (const m of r.m || []) {
        if (!m.id || !ING_BY_ID[m.id]) continue;
        if (durum(m.id) === "var") continue;    // dolapta bol var, alma
        gereken[m.id] = (gereken[m.id] || 0) + (m.al || 0);
      }
    }
  }
  for (const [id, adet] of Object.entries(S.ekListe)) {
    const ing = ING_BY_ID[id];
    if (!ing) continue;
    gereken[id] = (gereken[id] || 0) + Number(adet || 0);
  }
  return Object.entries(gereken)
    .map(([id, g]) => {
      const ing = ING_BY_ID[id];
      if (!ing) return null;
      return {
        id,
        ing,
        gereken: g,
        alinacak: alinacakMiktar(ing, g),
        elle: !!S.ekListe[id],
        azaldi: durum(id) === "az",
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.ing.yer.localeCompare(b.ing.yer) || a.ing.ad.localeCompare(b.ing.ad, "tr"));
}

/* Her market için sepet toplamı. Bulunmayan ürün varsa eksik sayılır. */
function sepetToplamlari(liste) {
  const sonuc = [];
  for (const mk of S.secilenMarketler) {
    const market = MARKET_BY_ID[mk];
    if (!market) continue;
    let toplam = 0;
    const bulunmayan = [];
    for (const sat of liste) {
      const f = fiyatAl(sat.id, mk);
      if (f === null) bulunmayan.push(sat.id);
      else toplam += f * sat.alinacak;
    }
    sonuc.push({ market, toplam: +toplam.toFixed(2), bulunmayan });
  }
  /* Ucuzdan pahalıya. Eksik ürünü olan market de listede kalır,
     ama "tek markette en ucuz" rozetini alamaz. */
  sonuc.sort((a, b) => a.toplam - b.toplam);
  return sonuc;
}

/* Her ürünü en ucuz olduğu marketten al: karışık sepet */
function karisikSepet(liste) {
  let toplam = 0;
  const satirlar = [];
  for (const sat of liste) {
    let enIyi = null;
    for (const mk of S.secilenMarketler) {
      const f = fiyatAl(sat.id, mk);
      if (f === null) continue;
      if (!enIyi || f < enIyi.fiyat) enIyi = { fiyat: f, market: MARKET_BY_ID[mk] };
    }
    if (enIyi) {
      toplam += enIyi.fiyat * sat.alinacak;
      satirlar.push({ ...sat, enIyi, tutar: +(enIyi.fiyat * sat.alinacak).toFixed(2) });
    } else {
      satirlar.push({ ...sat, enIyi: null, tutar: 0 });
    }
  }
  return { toplam: +toplam.toFixed(2), satirlar };
}

/* ---------------- Yedek ---------------- */

function yedekAl() {
  return JSON.stringify(S, null, 2);
}
function yedekYukle(metin) {
  const d = JSON.parse(metin);
  if (!d || typeof d !== "object") throw new Error("Geçersiz yedek");
  S = Object.assign(varsayilanDurum(), d);
  kaydet();
}
function sifirla() {
  S = varsayilanDurum();
  S.ilkAcilis = false;
  kaydet();
}

/* ============================================================
   Tarifler — hazır kütüphane + kullanıcının eklediği tarifler
   ============================================================ */

function tumTarifler() {
  return (S.ozelTarifler || []).concat(RECIPES);
}

function tarifAl(id) {
  return RECIPE_BY_ID[id] || (S.ozelTarifler || []).find((r) => r.id === id) || null;
}

function ozelTarifMi(id) {
  return (S.ozelTarifler || []).some((r) => r.id === id);
}

function _tarifIdUret(ad) {
  const kok = (sadeMetin(ad).replace(/ /g, "-") || "tarif").slice(0, 32);
  let id = "ozel-" + kok;
  let n = 2;
  while (tarifAl(id)) id = `ozel-${kok}-${n++}`;
  return id;
}

/* tarif: { ad, sure, kisi, ek, etiket, m, adim, kaynak } */
function ozelTarifKaydet(tarif, mevcutId = null) {
  const kayit = {
    id: mevcutId || _tarifIdUret(tarif.ad),
    ad: tarif.ad,
    sure: Number(tarif.sure) || 30,
    kisi: Number(tarif.kisi) || 2,
    ek: tarif.ek || [],
    etiket: ["kendi tarifim"].concat(tarif.etiket || []),
    m: tarif.m || [],
    adim: tarif.adim || [],
    kaynak: tarif.kaynak || null,
    eklendi: gunStr(),
    ozel: true,
  };
  if (!Array.isArray(S.ozelTarifler)) S.ozelTarifler = [];
  const i = S.ozelTarifler.findIndex((r) => r.id === kayit.id);
  if (i >= 0) S.ozelTarifler[i] = kayit;
  else S.ozelTarifler.unshift(kayit);
  kaydet();
  return kayit;
}

function ozelTarifSil(id) {
  S.ozelTarifler = (S.ozelTarifler || []).filter((r) => r.id !== id);
  for (let g = 0; g < 7; g++) {
    S.hafta[g] = (S.hafta[g] || []).filter((x) => x !== id);
  }
  kaydet();
}
