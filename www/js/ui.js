/* ============================================================
   MUTFAK — Arayüz yardımcıları
   ============================================================ */

const $  = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => Array.from(k.querySelectorAll(s));

function kacar(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* Para: rakamlar tabular, ₺ bir kademe küçük ve ikincil renkte.
   tl() düz metin döndürür (textContent için), tlHTML() işaretli. */
function tlSayi(n) {
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n || 0);
}
function tl(n) { return tlSayi(n) + " ₺"; }
function tlHTML(n) { return `<span class="sayisal">${tlSayi(n)}</span><span class="pb">₺</span>`; }

function tlKisaSayi(n) {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(Math.round(n || 0));
}
function tlKisa(n) { return tlKisaSayi(n) + " ₺"; }
function tlKisaHTML(n) { return `<span class="sayisal">${tlKisaSayi(n)}</span><span class="pb">₺</span>`; }

const azHareket = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* biçimlendirici işaretli metin döndürüyorsa innerHTML kullan */
function yazdir(elm, metin) {
  if (metin.indexOf("<") >= 0) elm.innerHTML = metin;
  else elm.textContent = metin;
}

/* ---------- Sayı sayarak artsın ---------- */
function sayiCanlandir(elm, hedef, bicim = tl, sure = 850) {
  const bas = Number(elm.dataset.deger || 0);
  if (azHareket() || bas === hedef) {
    elm.dataset.deger = hedef;
    yazdir(elm, bicim(hedef));
    return;
  }
  const t0 = performance.now();
  function adim(t) {
    const k = Math.min(1, (t - t0) / sure);
    const e = 1 - Math.pow(1 - k, 3);
    const simdi = bas + (hedef - bas) * e;
    yazdir(elm, bicim(simdi));
    if (k < 1) requestAnimationFrame(adim);
    else { elm.dataset.deger = hedef; yazdir(elm, bicim(hedef)); }
  }
  requestAnimationFrame(adim);
}

/* ---------- Toast ---------- */
function toast(metin, ikonAd = "tik") {
  const kap = $("#toastlar");
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `${ikon(ikonAd, 15)}<span>${kacar(metin)}</span>`;
  kap.appendChild(t);
  setTimeout(() => {
    t.classList.add("cikis");
    setTimeout(() => t.remove(), 260);
  }, 2000);
}

/* ---------- Alt panel (bottom sheet) ---------- */
let _panelKapat = null;

function panelAc({ baslik, altYazi = "", govde, acildiktanSonra, kapanista }) {
  panelKapatZorla();
  const kat = document.createElement("div");
  kat.className = "ic-katman";
  kat.innerHTML = `
    <div class="ic-kapak-alani" data-kapat></div>
    <div class="ic-panel" role="dialog" aria-modal="true">
      <div class="ic-tutamac"></div>
      <div class="ic-bas">
        <div style="flex:1;min-width:0">
          <h2>${kacar(baslik)}</h2>
          ${altYazi ? `<span class="ic-alt">${kacar(altYazi)}</span>` : ""}
        </div>
        <button class="ic-kapat" data-kapat aria-label="Kapat">${ikon("kapat", 14)}</button>
      </div>
      <div class="ic-govde"></div>
    </div>`;
  $(".ic-govde", kat).innerHTML = govde;
  document.body.appendChild(kat);
  try { history.pushState({ panel: Date.now() }, ""); } catch (e) {}
  requestAnimationFrame(() => {
    kat.classList.add("acik");
    if (acildiktanSonra) acildiktanSonra(kat);
  });

  let kapandi = false;
  const kapat = () => {
    if (kapandi) return;
    kapandi = true;
    kat.classList.remove("acik");
    setTimeout(() => kat.remove(), 430);
    if (_panelKapat === kapat) _panelKapat = null;
    if (kapanista) kapanista();
  };
  _panelKapat = kapat;
  kat.addEventListener("click", (e) => {
    if (e.target.closest("[data-kapat]")) kapat();
  });
  return { kat, govde: $(".ic-govde", kat), kapat };
}

function panelKapatZorla() {
  if (_panelKapat) _panelKapat();
}


/* ============================================================
   Metin yardımcıları — kendi tariflerini eklemek için
   ============================================================ */

/* Türkçe karakterleri sadeleştirip karşılaştırmaya hazırlar */
function sadeMetin(s) {
  return String(s || "")
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i").replace(/İ/g, "i")
    .replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* Malzeme adlarını uzundan kısaya arama indeksi */
let _ADES = null;
function _adIndeksi() {
  if (_ADES) return _ADES;
  _ADES = INGREDIENTS
    .map((i) => ({ id: i.id, anahtar: sadeMetin(i.ad) }))
    .sort((a, b) => b.anahtar.length - a.anahtar.length);
  return _ADES;
}

/* Bir satırdaki malzemeyi tanımaya çalışır: "2 adet soğan" → sogan */
function malzemeTani(satir) {
  const s = sadeMetin(satir);
  if (!s) return null;
  for (const k of _adIndeksi()) {
    if (k.anahtar && s.includes(k.anahtar)) return k.id;
  }
  // tek kelimelik eşleşmeler: "sogan", "domates"
  for (const kelime of s.split(" ")) {
    if (kelime.length < 4) continue;
    const bul = _adIndeksi().find((k) => k.anahtar === kelime);
    if (bul) return bul.id;
  }
  return null;
}

/* Ölçü metninden satın alma birimi karşılığını tahmin eder */
const KASIK = { "yemek kasigi": 0.015, "tatli kasigi": 0.007, "cay kasigi": 0.004 };

function olcuCevir(satir, ing) {
  const s = sadeMetin(satir);
  const sayiEslesme = s.match(/(\d+[.,]?\d*)/);
  const sayi = sayiEslesme ? parseFloat(sayiEslesme[1].replace(",", ".")) : 1;

  if (/\bkg\b|kilo/.test(s)) return sayi;
  if (/\bgr\b|\bg\b|gram/.test(s)) return +(sayi / 1000).toFixed(3);
  if (/\bml\b|mililitre/.test(s)) return +(sayi / 1000).toFixed(3);
  if (/\blt\b|\bl\b|litre/.test(s)) return sayi;
  if (/su bardagi|bardak/.test(s)) return +(sayi * 0.18).toFixed(3);
  for (const [k, v] of Object.entries(KASIK)) {
    if (s.includes(k)) return +(sayi * v).toFixed(3);
  }
  if (/\bkasik\b/.test(s)) return +(sayi * 0.015).toFixed(3);
  if (/tutam|cimdik/.test(s)) return 0.004;
  if (/demet/.test(s)) return sayi;
  if (/paket|kutu|konserve/.test(s)) return sayi;
  if (/dis\b/.test(s)) return +(sayi * 0.1).toFixed(3);
  if (/dilim/.test(s)) return +(sayi * 0.05).toFixed(3);
  if (/adet|tane|bas\b|baş/.test(s)) {
    if (ing && (ing.birim === "adet" || ing.birim === "paket")) return sayi;
    return +(sayi * 0.15).toFixed(3);
  }
  if (ing && (ing.birim === "adet" || ing.birim === "paket" || ing.birim === "demet")) return sayi;
  return 0.15;
}

/* Yapıştırılan serbest metni tarife çevirir */
/* Yemek sitelerinden (yemek.com, nefis tarifler, bloglar) kopyalanan metni
   ad / süre / kişi / malzeme / adım olarak ayırır. */
function tarifMetniAyikla(metin) {
  const hamSatirlar = String(metin || "").split(/\r?\n/).map((x) => x.trim());

  /* "Püf noktası", "Afiyet olsun", yorumlar gibi kuyruk bölümlerini at */
  const kuyruk = /^(püf|puf|afiyet|servis öneri|servis oneri|besin de|kalori|benzer tarif|yorum|etiket|paylaş|paylas|kaynak|bunlar da|ilgili tarif|videolu|tarif puan)/i;
  const satirlar = [];
  for (const h of hamSatirlar) {
    if (!h) continue;
    if (kuyruk.test(h) && h.length < 46) break;
    satirlar.push(h);
  }

  /* süre ve kişi bilgisini metinden yakala */
  let sure = null, kisi = null;
  const tumu = satirlar.join(" ");
  const mSure = tumu.match(/(\d{1,3})\s*(dakika|dk\b|dakikada)/i);
  if (mSure) sure = parseInt(mSure[1], 10);
  const mSaat = tumu.match(/(\d{1,2})\s*saat/i);
  if (mSaat) sure = (sure || 0) + parseInt(mSaat[1], 10) * 60;
  const mKisi = tumu.match(/(\d{1,2})\s*(kişilik|kisilik|kişi|kisi|porsiyon)/i);
  if (mKisi) kisi = parseInt(mKisi[1], 10);

  /* başlık: "... Tarifi" ile biten ilk kısa satır, yoksa ilk satır */
  let ad = "", adSatiri = "";
  for (const sat of satirlar.slice(0, 6)) {
    if (sat.length > 60) continue;
    if (/tarifi?\s*$/i.test(sat)) { ad = sat; adSatiri = sat; break; }
  }
  if (!ad && satirlar.length && satirlar[0].length <= 60) { ad = satirlar[0]; adSatiri = satirlar[0]; }
  ad = ad.replace(/\s*tarifi?\s*$/i, "").replace(/\s*\(.*?\)\s*$/, "").trim();

  const malzemeler = [];
  const adimlar = [];
  let bolum = "bilinmiyor";

  const adimBaslik = /^(hazırlan|hazirlan|yapılış|yapilis|yapılis|pişir|pisir|adım|adim|nasıl yap|nasil yap|tarifin yap|tarifin haz|yapımı|yapimi)/i;
  /* "... Nasıl Yapılır?" gibi satır ortasında geçen başlıklar */
  const adimBaslikIcinde = /(nasıl yapılır|nasil yapilir|hazırlanışı|hazirlanisi|yapılışı|yapilisi|yapılış tarifi|tarifin yapılışı)/i;
  const malzemeBaslik = /^(malzeme|içindekiler|icindekiler|gerekli)/i;
  /* ölçü kelimesi geçen satır büyük ihtimalle malzemedir */
  const olculu = /(\d|yarım|yarim|çeyrek|ceyrek|bir|iki|üç|dört|dort|beş|bes)\s*(adet|gr\b|g\b|kg\b|ml\b|lt\b|litre|su bardağı|su bardagi|çay bardağı|cay bardagi|yemek kaşığı|yemek kasigi|tatlı kaşığı|tatli kasigi|çay kaşığı|cay kasigi|paket|demet|diş|dis|dilim|tutam|kase|fincan|avuç|avuc|kutu|konserve)/i;
  const olcuBasi = /^(\d+([.,]\d+)?|yarım|yarim|çeyrek|ceyrek)\s/i;

  for (const satir of satirlar) {
    const temiz = satir
      .replace(/^[-*•·–—□▢☐✓\s]+/, "")
      .replace(/^\d+\s*[.)\-]\s+/, "")
      .replace(/^adım\s*\d+\s*[:.\-]?\s*/i, "")
      .trim();
    if (!temiz) continue;
    /* sayfa başlığı ("... Tarifi") malzeme sanılmasın */
    if (bolum === "bilinmiyor" && temiz.length < 60 && /tarifi?\s*[:?]?\s*$/i.test(temiz)) continue;
    if (bolum === "bilinmiyor" && adSatiri && temiz === adSatiri) continue;
    if (/^(kolay|orta|zor)$/i.test(temiz)) continue;
    if (/^\d+\s*(kişilik|kisilik|porsiyon|dakika|dk)\b/i.test(temiz) && temiz.length < 30) continue;

    if (malzemeBaslik.test(temiz) && temiz.length < 40) { bolum = "malzeme"; continue; }
    if (adimBaslik.test(temiz) && temiz.length < 60) { bolum = "adim"; continue; }
    if (adimBaslikIcinde.test(temiz) && temiz.length < 70) { bolum = "adim"; continue; }

    const olcuVar = olculu.test(temiz) || olcuBasi.test(temiz);
    const kelime = temiz.split(/\s+/).length;
    const cumleMi = temiz.length > 85 || (/[.!?]$/.test(temiz) && kelime > 6) || kelime > 12;

    if (bolum === "bilinmiyor") bolum = (olcuVar && !cumleMi) ? "malzeme" : (cumleMi ? "adim" : "malzeme");
    else if (bolum === "malzeme" && cumleMi) bolum = "adim";

    if (bolum === "malzeme") malzemeler.push(temiz);
    else adimlar.push(temiz);
  }

  /* Hiç adım ayrılmadıysa: ölçüsüz uzun satırları adıma taşı */
  if (!adimlar.length && malzemeler.length) {
    for (let k = malzemeler.length - 1; k >= 0; k--) {
      if (malzemeler[k].length > 70 && !olculu.test(malzemeler[k])) adimlar.unshift(malzemeler.splice(k, 1)[0]);
    }
  }
  return { ad, sure, kisi, malzemeler, adimlar };
}

/* Metin satırlarını tarif malzemelerine çevirir */
function malzemeSatirlariCoz(satirlar) {
  return satirlar.map((satir) => {
    const id = malzemeTani(satir);
    if (!id) return { serbest: satir };
    const ing = ING_BY_ID[id];
    return { id, miktar: satir, al: olcuCevir(satir, ing) };
  });
}

/* Dışarıdan gelen bağlantıyı doğrular ve kaynağını adlandırır */
function kaynakBilgi(url) {
  const t = String(url || "").trim();
  if (!t) return null;
  let u;
  try { u = new URL(t.startsWith("http") ? t : "https://" + t); } catch (e) { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  const h = u.hostname.replace(/^www\./, "");
  const adlar = {
    "instagram.com": "Instagram", "tiktok.com": "TikTok",
    "youtube.com": "YouTube", "youtu.be": "YouTube",
    "pinterest.com": "Pinterest", "facebook.com": "Facebook",
  };
  const ad = Object.keys(adlar).find((k) => h === k || h.endsWith("." + k));
  return { url: u.href, alan: h, ad: ad ? adlar[ad] : h };
}
