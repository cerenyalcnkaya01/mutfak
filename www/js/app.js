/* ============================================================
   MUTFAK — Uygulama kabuğu: sekmeler, yönlendirme, tema
   ============================================================ */

const SEKMELER = [
  { id: "mutfak",   ad: "Mutfağım", ik: "mutfak", baslik: "Mutfağım",
    alt: "Dolabına dokun, içinde ne var gör" },
  { id: "tarifler", ad: "Tarifler", ik: "tarif", baslik: "Tarifler",
    alt: "Elindekiyle ne yapabilirsin" },
  { id: "hafta",    ad: "Hafta",    ik: "hafta", baslik: "Haftalık plan",
    alt: "Yemek planı ve bütçe" },
  { id: "market",   ad: "Market",   ik: "market", baslik: "Market",
    alt: "Liste ve fiyat kıyaslama" },
];

const CIZICILER = {
  mutfak:   { ciz: ekranMutfak,   bagla: ekranMutfakBagla },
  tarifler: { ciz: ekranTarifler, bagla: ekranTariflerBagla },
  hafta:    { ciz: ekranHafta,    bagla: ekranHaftaBagla },
  market:   { ciz: ekranMarket,   bagla: ekranMarketBagla },
};

let aktifSekme = "mutfak";
const cizildi = {};

/* ---------------- Tema ---------------- */

function temaUygula() {
  const t = S.tema || "oto";
  if (t === "oto") document.documentElement.removeAttribute("data-tema");
  else document.documentElement.setAttribute("data-tema", t);

  const koyu = t === "koyu" ||
    (t === "oto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", koyu ? "#15181C" : "#EFEDE8");
}

/* ---------------- Çizim ---------------- */

function ekranYenile(id) {
  const kap = document.getElementById("ekran-" + id);
  if (!kap) return;
  const ciz = CIZICILER[id];
  if (!ciz) return;
  const scroll = kap.scrollTop;
  kap.innerHTML = ciz.ciz();
  ciz.bagla(kap);
  kap.scrollTop = scroll;
  cizildi[id] = true;
}

function hepsiniYenile() {
  Object.keys(CIZICILER).forEach(ekranYenile);
  sekmeNoktaGuncelle();
}

function sekmeyeGit(id) {
  if (!CIZICILER[id]) return;
  const eski = aktifSekme;
  aktifSekme = id;

  const eskiKap = document.getElementById("ekran-" + eski);
  if (eskiKap && eski !== id) {
    const eskiIdx = SEKMELER.findIndex((s) => s.id === eski);
    const yeniIdx = SEKMELER.findIndex((s) => s.id === id);
    eskiKap.classList.toggle("cikis-sol", yeniIdx > eskiIdx);
    eskiKap.classList.remove("aktif");
  }

  /* ekran ilk kez açılıyorsa ya da bayatlamışsa yeniden çiz */
  ekranYenile(id);
  const kap = document.getElementById("ekran-" + id);
  kap.classList.remove("cikis-sol");
  /* Hızlı sekme değişiminde eski bir rAF geri gelip yanlış ekranı
     açık bırakmasın: her zaman güncel sekmeye göre karar ver. */
  requestAnimationFrame(() => {
    SEKMELER.forEach((x) => {
      const e = document.getElementById("ekran-" + x.id);
      if (e) e.classList.toggle("aktif", x.id === aktifSekme);
    });
  });

  $$(".tab").forEach((t) => t.classList.toggle("aktif", t.dataset.sekme === id));
  const s = SEKMELER.find((x) => x.id === id);
  $("#ust-baslik").textContent = s.baslik;
  $("#ust-alt").textContent = s.alt;
  ustEylemGuncelle(id);
}

/* Başlığın sağındaki ikon butonu, sekmeye göre */
function ustEylemGuncelle(id) {
  const kap = $("#ust-eylem");
  if (!kap) return;
  if (id === "mutfak") {
    kap.innerHTML = `<button class="ikon-btn" id="mutfak-yardim"
      aria-label="Nasıl çalışır">${ikon("soru", 19)}</button>`;
    $("#mutfak-yardim").addEventListener("click", mutfakYardimPaneli);
  } else {
    kap.innerHTML = "";
  }
}

function sekmeNoktaGuncelle() {
  const n = alisverisListesi().length;
  const nokta = $('.tab[data-sekme="market"] .tab-nokta');
  if (!nokta) return;
  if (n > 0) { nokta.textContent = n; nokta.style.display = ""; }
  else nokta.style.display = "none";
}

/* ---------------- Karşılama ---------------- */

function hosGeldinPaneli() {
  const p = panelAc({
    baslik: "Hoş geldin",
    altYazi: "Üç adımda hazırsın",
    govde: `
      <div class="hg-ust">
        <h2>Mutfağının dijital ikizi</h2>
        <p>Evdeki malzemeyi ve cihazları bir kez işaretle; gerisi kendiliğinden gelir.</p>
      </div>
      <div class="hg-adim">
        <span class="hg-no">1</span>
        <div><b>Dolabını doldur</b>
          <span>Buzdolabına, kiler dolabına, baharat rafına dokun. Kapağı açılır,
          içine ne koyduğunu işaretlersin.</span></div>
      </div>
      <div class="hg-adim">
        <span class="hg-no">2</span>
        <div><b>Cihazlarını seç</b>
          <span>Tezgahtaki cihazlara dokun: airfryer, fırın, düdüklü, blender…
          Sahip olmadıklarını kapat; o cihazı isteyen tarifler önerilmez.</span></div>
      </div>
      <div class="hg-adim">
        <span class="hg-no">3</span>
        <div><b>Haftayı planla, fiyatı kıyasla</b>
          <span>Tarifleri güne ata; alışveriş listesi kendiliğinden çıkar ve hangi
          markette kaça geleceğini görürsün.</span></div>
      </div>
      <div class="hg-not">
        Fiyatlar tahminî başlangıç değerleriyle gelir. Markette gördüğün fiyatı
        girdikçe kıyas gerçeğe yaklaşır — Market sekmesindeki
        <b>Fiyatları düzenle</b> bunun için var.
      </div>
      <button class="btn birincil blok" data-basla>Mutfağa gir</button>`,
  });
  $("[data-basla]", p.kat).addEventListener("click", () => {
    S.ilkAcilis = false;
    kaydet();
    p.kapat();
  });
}

/* ---------------- Başlat ---------------- */

function baslat() {
  yukle();
  temaUygula();

  if (!document.getElementById("ortak-defs")) {
    const kap = document.createElement("div");
    kap.id = "ortak-defs";
    kap.setAttribute("aria-hidden", "true");
    kap.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    kap.innerHTML = ORTAK_DEFS;
    document.body.insertBefore(kap, document.body.firstChild);
  }

  const app = $("#app");
  app.innerHTML = `
    <header class="ust-bar">
      <div style="flex:1;min-width:0">
        <h1 id="ust-baslik">Mutfağım</h1>
        <span class="alt-yazi" id="ust-alt">Dolabına dokun, içinde ne var gör</span>
      </div>
      <div class="ust-eylem" id="ust-eylem"></div>
    </header>

    <main class="ekranlar">
      ${SEKMELER.map((s) => `<section class="ekran" id="ekran-${s.id}"></section>`).join("")}
    </main>

    <nav class="tabbar">
      ${SEKMELER.map((s) => `
        <button class="tab" data-sekme="${s.id}">
          ${ikon(s.ik, 23)}
          <span>${s.ad}</span>
          ${s.id === "market" ? `<span class="tab-nokta" style="display:none">0</span>` : ""}
        </button>`).join("")}
    </nav>`;

  $$(".tab").forEach((t) =>
    t.addEventListener("click", () => sekmeyeGit(t.dataset.sekme))
  );

  sekmeyeGit("mutfak");
  sekmeNoktaGuncelle();

  if (S.ilkAcilis) setTimeout(hosGeldinPaneli, 420);

  /* sistem teması değişirse takip et */
  try {
    window.matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", () => { if ((S.tema || "oto") === "oto") temaUygula(); });
  } catch (e) {}

  /* Android geri tuşu / tarayıcı geri: açık paneli kapat */
  window.addEventListener("popstate", () => {
    if (document.querySelector(".ic-katman")) panelKapatZorla();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.querySelector(".ic-katman")) panelKapatZorla();
  });

  /* uygulama arka plandan dönerse hafta değişmiş olabilir */
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && haftaninPazartesisi() !== S.haftaBasi) {
      yukle(); hepsiniYenile();
    }
  });
}

document.addEventListener("DOMContentLoaded", baslat);
