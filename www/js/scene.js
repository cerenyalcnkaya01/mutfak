/* ============================================================
   MUTFAK — Çizim katmanı
   Mutfak sahnesi, ambalajlar, cihazlar ve arayüz ikonları.
   Dokular SVG filtreleriyle üretilir (feTurbulence); dış görsel yok.
   ============================================================ */

/* Kontursuz çizimde beyaza çok yakın renk raf zemininde kaybolur:
   parlaklığı bir tavana kadar aşağı çek. Yalnızca görsel katman. */
function tonTavani(h, tavan = 0.82) {
  const m = /^#([0-9a-fA-F]{6})$/.exec(h || "");
  if (!m) return h;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (L <= tavan) return h;
  const k = tavan / L, f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return "#" + (((f(r) << 16) | (f(g) << 8) | f(b)) >>> 0).toString(16).padStart(6, "0");
}

function urunRengi(ing) {
  return tonTavani(URUN_RENK[ing.id] || "#9A8F84");
}

/* ---------- Kabın iç parçaları ---------- */
const KAP_PARCALARI = {
  kavanoz:    `<i class="icerik"></i><i class="etiket"></i><i class="kapak"></i><i class="silindir"></i>`,
  sise:       `<i class="govde"></i><i class="boyun"></i><i class="etiket"></i><i class="silindir"></i>`,
  karton:     `<i class="govde"></i><i class="etiket"></i>`,
  paket:      `<i class="govde"></i><i class="etiket"></i>`,
  poset:      `<i class="govde"></i><i class="etiket"></i>`,
  file:       `<i class="govde"></i><i class="etiket"></i>`,
  tabak:      `<i class="govde"></i><i class="silindir"></i>`,
  yumurtalik: `<i class="govde"></i><i class="icerik"></i>`,
  demet:      `<i class="govde"></i><i class="icerik"></i><i class="etiket"></i>`,
  tane:       `<i class="govde"></i><i class="sap"></i>`,
  konserve:   `<i class="govde"></i><i class="etiket"></i><i class="silindir"></i>`,
  bardak:     `<i class="govde"></i><i class="etiket"></i><i class="kapak"></i><i class="silindir"></i>`,
  somun:      `<i class="govde"></i>`,
};

function urunHTML(ing) {
  const d = durum(ing.id);
  const bicim = (typeof URUN_BICIM !== "undefined") ? URUN_BICIM[ing.id] : null;
  const govde = bicim && SEKIL_CIZIM[bicim]
    ? `<span class="sekil" style="--renk:${urunRengi(ing)}">
         <svg viewBox="0 0 40 44" width="40" height="44" aria-hidden="true">${SEKIL_CIZIM[bicim]}</svg>
       </span>`
    : `<span class="kap ${KAP_PARCALARI[ing.kap] ? ing.kap : "paket"}" style="--renk:${urunRengi(ing)}">${
         KAP_PARCALARI[KAP_PARCALARI[ing.kap] ? ing.kap : "paket"]}</span>`;
  return `
    <button class="urun ${d === "az" ? "az" : ""}" data-urun="${ing.id}"
            title="${kacar(ing.ad)}" aria-label="${kacar(ing.ad)}">
      ${govde}
      <span class="urun-ad">${kacar(ing.ad)}</span>
    </button>`;
}

/* ============================================================
   Ortak SVG tanımları
   Gradyan ve doku filtresi yok: görsel dil düz renk bloklarına
   dayanıyor. Burada yalnızca zemine serilen ince tanecik kalır.
   ============================================================ */

const ORTAK_DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <clipPath id="k-dolap-ust"><rect x="126" y="12" width="76" height="88" rx="5"/></clipPath>
  <clipPath id="k-kiler"><rect x="208" y="12" width="174" height="88" rx="5"/></clipPath>
</defs></svg>`;

const SAHNE_G = 390, SAHNE_Y = 330;

/* Tezgaha konacak cihazlar: sahip olunanlardan ilk üçü */
function tezgahCihazlari() {
  const sira = ["airfryer", "kettle", "blender", "tost", "mikrodalga", "robot", "duduklu", "mikser", "elblender", "izgara"];
  return sira.filter((id) => cihazVar(id)).slice(0, 3);
}

/* ============================================================
   Mutfak sahnesi
   Düz renk blokları, kontursuz. Derinlik yumuşak geçişle değil,
   her yüzeyin keskin kenarlı tek bir koyu ton dilimiyle verilir.
   Yedi bölge <g class="bolge"> olarak tıklanabilir; geri kalan
   her şey süstür ve CSS'teki pointer-events kuralıyla dokunma
   almaz.
   ============================================================ */

function mutfakSahnesi() {
  const bdSayi = BUZDOLABI_RAFLAR.reduce((a, r) => a + yerdekiVarOlanlar(r.yer).length, 0);
  const dondSayi = yerdekiVarOlanlar("dondurucu").length;
  const kilerSayi = yerdekiVarOlanlar("kiler").length;
  const baharatSayi = yerdekiVarOlanlar("baharat").length;
  const tezgahVar = yerdekiVarOlanlar("tezgah");
  const cihazSayi = EQUIPMENT.filter((e) => cihazVar(e.id)).length;

  /* Baharat dolabının camının ardındaki kavanozlar — düz, kontursuz */
  const bahKavanoz = yerdekiVarOlanlar("baharat").slice(0, 12).map((ing, i) => {
    const x = 136 + (i % 6) * 10;
    const y = i < 6 ? 44 : 72;
    return `<rect x="${x}" y="${y - 13}" width="7.5" height="13" fill="${urunRengi(ing)}"/>
            <rect x="${x}" y="${y - 4}" width="7.5" height="4" fill="rgba(0,0,0,.22)"/>
            <rect x="${x - 0.5}" y="${y - 15.5}" width="8.5" height="2.5" fill="var(--sahne-metal)"/>`;
  }).join("");

  /* Sepetteki meyve-sebze — düz daireler, parlama yok */
  const sepetTane = tezgahVar.slice(0, 7).map((ing, i) => {
    const x = 310 + (i % 4) * 16;
    const y = i > 3 ? 157 : 167;
    return `<circle cx="${x + (i > 3 ? 8 : 0)}" cy="${y}" r="8" fill="${urunRengi(ing)}"/>
            <path d="M${x + (i > 3 ? 8 : 0) - 8} ${y} a8 8 0 0 0 16 0 Z" fill="rgba(0,0,0,.18)"/>`;
  }).join("");

  /* Tezgah üstü cihazlar */
  const cihazlar = tezgahCihazlari().map((id, i) => {
    const x = 132 + i * 42;
    return `<svg x="${x}" y="142" width="46" height="46" viewBox="0 0 56 56" overflow="visible">
              ${CIHAZ_CIZIM[EQ_BY_ID[id].svg] || ""}
            </svg>`;
  }).join("");

  const sayi = (n) => (n === 0 ? `<span class="sayi bos">boş</span>` : `<span class="sayi">${n}</span>`);
  const dolu = (n) => (n === 0 ? "" : " dolu");

  return `
  <div class="sahne-sarmal">
    <svg class="sahne" viewBox="0 0 ${SAHNE_G} ${SAHNE_Y}" role="img"
         aria-label="Mutfak: buzdolabı, dolaplar, tezgah ve fırın">

      <!-- ===== duvar ve zemin ===== -->
      <rect x="0" y="0" width="390" height="330" fill="var(--sahne-duvar)"/>
      <rect x="112" y="105" width="278" height="91" fill="var(--sahne-fayans)"/>
      <rect x="0" y="306" width="390" height="24" fill="var(--sahne-zemin)"/>

      <!-- duvarda kulp askısı: süs -->
      <rect x="136" y="116" width="92" height="2.5" fill="var(--sahne-metal)"/>
      <g fill="var(--sahne-metal)">
        <rect x="148" y="118" width="2.5" height="7"/>
        <path d="M143 125h12.5l-1.6 11h-9.3z"/>
        <rect x="176" y="118" width="2.5" height="7"/>
        <ellipse cx="177" cy="131" rx="6" ry="6.5"/>
        <rect x="204" y="118" width="2.5" height="12"/>
        <path d="M199 130h12.5v3.5a6 6 0 0 1-12.5 0z"/>
      </g>

      <!-- ===== ÜST DOLAPLAR ===== -->

      <!-- baharat dolabı: camlı kapak -->
      <g class="bolge" data-bolge="baharat">
        <rect x="126" y="12" width="76" height="88" rx="5" fill="var(--sahne-dolap)"/>
        <rect x="132" y="18" width="64" height="60" fill="var(--sahne-dolap-golge)"/>
        <rect x="132" y="18" width="64" height="60" fill="#000" opacity=".3"/>
        ${bahKavanoz}
        <rect x="132" y="44" width="64" height="2" fill="var(--sahne-dolap-golge)"/>
        <rect x="132" y="72" width="64" height="2" fill="var(--sahne-dolap-golge)"/>
        <rect x="132" y="78" width="64" height="4" fill="var(--sahne-dolap-golge)"/>
        <rect x="150" y="92" width="28" height="3" rx="1.5" fill="var(--sahne-metal)"/>
        <rect class="vurgu" x="126" y="12" width="76" height="88" rx="5"/>
      </g>

      <!-- kiler dolabı: iki kapak -->
      <g class="bolge" data-bolge="kiler">
        <rect x="208" y="12" width="174" height="88" rx="5" fill="var(--sahne-dolap)"/>
        <rect x="213" y="17" width="80" height="78" fill="var(--sahne-dolap)"/>
        <rect x="297" y="17" width="80" height="78" fill="var(--sahne-dolap)"/>
        <rect x="293" y="12" width="4" height="88" fill="var(--sahne-dolap-golge)"/>
        <rect x="213" y="89" width="80" height="6" fill="var(--sahne-dolap-golge)"/>
        <rect x="297" y="89" width="80" height="6" fill="var(--sahne-dolap-golge)"/>
        <rect x="283" y="44" width="3.5" height="26" rx="1.75" fill="var(--sahne-metal)"/>
        <rect x="303" y="44" width="3.5" height="26" rx="1.75" fill="var(--sahne-metal)"/>
        <rect class="vurgu" x="208" y="12" width="174" height="88" rx="5"/>
      </g>

      <!-- üst dolapların altındaki keskin gölge dilimi -->
      <rect x="126" y="100" width="256" height="5" fill="var(--sahne-dolap-golge)"/>

      <!-- ===== TEZGAH ÜSTÜ ===== -->

      <!-- kesme tahtası: süs -->
      <rect x="258" y="146" width="34" height="50" rx="3" fill="var(--sahne-dolap)"/>
      <rect x="258" y="184" width="34" height="12" rx="3" fill="var(--sahne-dolap-golge)"/>
      <circle cx="275" cy="154" r="3" fill="var(--sahne-duvar-golge)"/>

      <!-- cihazlar -->
      <g class="bolge" data-bolge="cihazlar">
        <rect class="vurgu" x="124" y="136" width="130" height="60" rx="5"/>
        ${cihazlar}
      </g>

      <!-- meyve sepeti -->
      <g class="bolge" data-bolge="tezgah">
        <rect class="vurgu" x="298" y="138" width="82" height="58" rx="5"/>
        ${sepetTane}
        <path d="M300 163h76l-7 24h-62z"
              fill="${tezgahVar.length ? "var(--ikincil-vurgu)" : "var(--sahne-dolap)"}"/>
        <path d="M303 177h70l-3 10h-64z" fill="rgba(0,0,0,.22)"/>
      </g>

      <!-- ===== TEZGAH TABLASI ===== -->
      <rect x="112" y="196" width="278" height="12" fill="var(--sahne-tezgah)"/>
      <rect x="112" y="208" width="278" height="5" fill="var(--sahne-tezgah-golge)"/>

      <!-- ===== ALT SIRA ===== -->
      <rect x="112" y="213" width="278" height="95" fill="var(--sahne-dolap)"/>

      <!-- fırın -->
      <g class="bolge" data-bolge="firin">
        <rect x="122" y="218" width="130" height="88" rx="4" fill="var(--sahne-esya)"/>
        <rect x="122" y="218" width="130" height="20" rx="4" fill="var(--sahne-esya-golge)"/>
        <circle cx="136" cy="228" r="4.5" fill="var(--sahne-metal)"/>
        <circle cx="151" cy="228" r="4.5" fill="var(--sahne-metal)"/>
        <rect x="206" y="224" width="36" height="8" rx="2" fill="var(--sahne-cam)"/>
        <rect x="210" y="227" width="12" height="2" fill="var(--sahne-metal)"/>
        <rect x="130" y="242" width="114" height="5" rx="2.5" fill="var(--sahne-metal)"/>
        <rect x="130" y="254" width="114" height="32" fill="var(--sahne-cam)"/>
        ${cihazVar("firin")
          ? `<rect x="130" y="270" width="114" height="16" fill="var(--ikincil-vurgu)" opacity=".16"/>`
          : ""}
        <rect x="130" y="286" width="114" height="4" fill="var(--sahne-esya-golge)"/>
        <rect class="vurgu" x="122" y="218" width="130" height="88" rx="4"/>
      </g>

      <!-- alt çekmeceler: süs -->
      <g>
        <rect x="258" y="218" width="124" height="27" rx="3" fill="var(--sahne-dolap)"/>
        <rect x="258" y="239" width="124" height="6" rx="3" fill="var(--sahne-dolap-golge)"/>
        <rect x="258" y="249" width="124" height="27" rx="3" fill="var(--sahne-dolap)"/>
        <rect x="258" y="270" width="124" height="6" rx="3" fill="var(--sahne-dolap-golge)"/>
        <rect x="258" y="280" width="124" height="26" rx="3" fill="var(--sahne-dolap)"/>
        <rect x="258" y="300" width="124" height="6" rx="3" fill="var(--sahne-dolap-golge)"/>
        <g fill="var(--sahne-metal)">
          <rect x="302" y="228" width="36" height="3" rx="1.5"/>
          <rect x="302" y="259" width="36" height="3" rx="1.5"/>
          <rect x="302" y="289" width="36" height="3" rx="1.5"/>
        </g>
      </g>

      <!-- ===== BUZDOLABI ===== -->
      <rect x="8" y="22" width="104" height="286" rx="6" fill="var(--sahne-esya-golge)"/>

      <!-- dondurucu: üst kapak -->
      <g class="bolge" data-bolge="dondurucu">
        <rect x="12" y="26" width="96" height="86" rx="4" fill="var(--sahne-esya)"/>
        <rect x="12" y="104" width="96" height="8" rx="4" fill="var(--sahne-esya-golge)"/>
        <rect x="98" y="60" width="5" height="40" rx="2.5" fill="var(--sahne-metal)"/>
        <rect x="24" y="36" width="34" height="13" rx="2" fill="var(--sahne-cam)"/>
        <text x="41" y="45.5" font-size="7.5" fill="var(--sahne-metal)" text-anchor="middle"
              font-family="var(--gov)" font-weight="600">-18°</text>
        <rect class="vurgu" x="12" y="26" width="96" height="86" rx="4"/>
      </g>

      <!-- buzdolabı: alt kapak -->
      <g class="bolge" data-bolge="buzdolabi">
        <rect x="12" y="118" width="96" height="186" rx="4" fill="var(--sahne-esya)"/>
        <rect x="12" y="296" width="96" height="8" rx="4" fill="var(--sahne-esya-golge)"/>
        <rect x="98" y="132" width="5" height="54" rx="2.5" fill="var(--sahne-metal)"/>
        <!-- buzdolabı kapağındaki not kağıdı: süs -->
        <rect x="26" y="132" width="26" height="30" rx="1.5" fill="var(--sahne-dolap)"/>
        <g fill="var(--sahne-dolap-golge)">
          <rect x="30" y="139" width="18" height="2"/>
          <rect x="30" y="145" width="18" height="2"/>
          <rect x="30" y="151" width="11" height="2"/>
        </g>
        <circle cx="39" cy="130" r="3.5" fill="var(--ikincil-vurgu)"/>
        <rect class="vurgu" x="12" y="118" width="96" height="186" rx="4"/>
      </g>
    </svg>

    <div class="sahne-etiketler">
      <span class="sahne-etiket${dolu(dondSayi)}"    style="left:15.4%;top:28%">Dondurucu ${sayi(dondSayi)}</span>
      <span class="sahne-etiket${dolu(bdSayi)}"      style="left:15.4%;top:86.7%">Buzdolabı ${sayi(bdSayi)}</span>
      <span class="sahne-etiket${dolu(baharatSayi)}" style="left:42.1%;top:26.7%">Baharat ${sayi(baharatSayi)}</span>
      <span class="sahne-etiket${dolu(kilerSayi)}"   style="left:75.6%;top:26.7%">Kiler ${sayi(kilerSayi)}</span>
      <span class="sahne-etiket${dolu(cihazSayi)}"   style="left:48.2%;top:61.2%">Cihazlar ${sayi(cihazSayi)}</span>
      <span class="sahne-etiket${dolu(tezgahVar.length)}" style="left:87.2%;top:61.2%">Sepet ${sayi(tezgahVar.length)}</span>
      <span class="sahne-etiket dolu"                style="left:47.9%;top:89.7%">Fırın</span>
    </div>
  </div>`;
}

/* ============================================================
   Cihaz çizimleri — 56×56 kutu
   Düz renk, kontur yok. Gövde açık ton, altında ya da bir
   yanında keskin kenarlı tek koyu dilim.
   ============================================================ */

const CIHAZ_CIZIM = {
  ocak: `
    <rect x="4" y="30" width="48" height="16" rx="2" fill="var(--sahne-esya)"/>
    <rect x="4" y="42" width="48" height="4" rx="2" fill="var(--sahne-esya-golge)"/>
    <ellipse cx="18" cy="35" rx="8" ry="3.2" fill="var(--sahne-cam)"/>
    <ellipse cx="38" cy="35" rx="8" ry="3.2" fill="var(--sahne-cam)"/>
    <path d="M16 34c0-2.6 2.2-3.6 1.6-6 2.6 1.7 4 3.9 4 6z" fill="var(--ikincil-vurgu)"/>
    <circle cx="11" cy="50" r="2.4" fill="var(--sahne-metal)"/>
    <circle cx="45" cy="50" r="2.4" fill="var(--sahne-metal)"/>`,

  tencere: `
    <path d="M12 24h32v17a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="var(--sahne-esya)"/>
    <path d="M12 38h32v3a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="var(--sahne-esya-golge)"/>
    <rect x="9" y="19" width="38" height="5" rx="2.5" fill="var(--sahne-metal)"/>
    <rect x="25" y="14" width="6" height="5" rx="2" fill="var(--sahne-cam)"/>
    <rect x="4" y="28" width="7" height="3.5" rx="1.75" fill="var(--sahne-metal)"/>
    <rect x="45" y="28" width="7" height="3.5" rx="1.75" fill="var(--sahne-metal)"/>`,

  tava: `
    <ellipse cx="24" cy="36" rx="17" ry="7" fill="var(--sahne-esya)"/>
    <path d="M7 36c0 3.9 7.6 7 17 7s17-3.1 17-7v3c0 3.9-7.6 7-17 7S7 42.9 7 39z" fill="var(--sahne-esya-golge)"/>
    <ellipse cx="24" cy="36" rx="12" ry="4.6" fill="var(--sahne-cam)"/>
    <rect x="39" y="31" width="15" height="4" rx="2" fill="var(--sahne-metal)" transform="rotate(-12 39 31)"/>`,

  firin: `
    <rect x="8" y="12" width="40" height="38" rx="3" fill="var(--sahne-esya)"/>
    <rect x="8" y="12" width="40" height="9" rx="3" fill="var(--sahne-esya-golge)"/>
    <circle cx="15" cy="16.5" r="2.2" fill="var(--sahne-metal)"/>
    <circle cx="21" cy="16.5" r="2.2" fill="var(--sahne-metal)"/>
    <rect x="12" y="24" width="32" height="4" rx="2" fill="var(--sahne-metal)"/>
    <rect x="12" y="31" width="32" height="14" fill="var(--sahne-cam)"/>
    <rect x="12" y="39" width="32" height="6" fill="var(--ikincil-vurgu)" opacity=".3"/>`,

  airfryer: `
    <path d="M14 14h28l-2.5 28a6 6 0 0 1-6 5H22.5a6 6 0 0 1-6-5z" fill="var(--sahne-esya)"/>
    <path d="M15.6 36h24.8l-.9 6a6 6 0 0 1-6 5H22.5a6 6 0 0 1-6-5z" fill="var(--sahne-esya-golge)"/>
    <rect x="16" y="8" width="24" height="7" rx="3" fill="var(--sahne-esya-golge)"/>
    <rect x="21" y="20" width="14" height="8" rx="2" fill="var(--sahne-cam)"/>
    <circle cx="28" cy="24" r="1.8" fill="var(--olumlu)"/>
    <rect x="22" y="39" width="12" height="3" rx="1.5" fill="var(--sahne-metal)"/>`,

  duduklu: `
    <path d="M12 24h32v16a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="var(--sahne-esya)"/>
    <path d="M12 37h32v3a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="var(--sahne-esya-golge)"/>
    <rect x="9" y="19" width="38" height="5" rx="2.5" fill="var(--sahne-metal)"/>
    <rect x="25" y="12" width="6" height="8" rx="2" fill="var(--sahne-metal)"/>
    <circle cx="28" cy="10" r="3.2" fill="var(--tehlike)"/>
    <rect x="4" y="28" width="8" height="3.5" rx="1.75" fill="var(--sahne-cam)"/>
    <rect x="44" y="28" width="8" height="3.5" rx="1.75" fill="var(--sahne-cam)"/>`,

  mikrodalga: `
    <rect x="3" y="16" width="50" height="26" rx="3" fill="var(--sahne-esya)"/>
    <rect x="3" y="36" width="50" height="6" rx="3" fill="var(--sahne-esya-golge)"/>
    <rect x="7" y="20" width="30" height="18" fill="var(--sahne-cam)"/>
    <rect x="41" y="20" width="9" height="5" rx="1.5" fill="var(--sahne-cam)"/>
    <circle cx="45.5" cy="33" r="3.6" fill="var(--sahne-metal)"/>`,

  blender: `
    <path d="M18 8h20l-2.5 24h-15z" fill="var(--sahne-esya)"/>
    <path d="M21.6 22h12.8l-.9 10h-11z" fill="var(--olumlu)"/>
    <path d="M20.4 32h15.2l.9 5H19.5z" fill="var(--sahne-metal)"/>
    <rect x="16" y="37" width="24" height="10" rx="3" fill="var(--sahne-esya)"/>
    <rect x="16" y="43" width="24" height="4" rx="2" fill="var(--sahne-esya-golge)"/>
    <circle cx="28" cy="41" r="2.2" fill="var(--tehlike)"/>`,

  elblender: `
    <rect x="22" y="6" width="12" height="20" rx="5" fill="var(--sahne-esya)"/>
    <rect x="22" y="20" width="12" height="6" rx="3" fill="var(--sahne-esya-golge)"/>
    <rect x="24.5" y="10" width="7" height="3" rx="1.5" fill="var(--olumlu)"/>
    <rect x="25" y="26" width="6" height="13" fill="var(--sahne-metal)"/>
    <path d="M21 39h14l-2 9H23z" fill="var(--sahne-metal)"/>`,

  mikser: `
    <path d="M10 14h26a7 7 0 0 1 7 7v6H10a6.5 6.5 0 0 1 0-13z" fill="var(--ikincil-vurgu)"/>
    <path d="M10 23h33v4H10z" fill="rgba(0,0,0,.2)"/>
    <rect x="42" y="18" width="9" height="4" rx="2" fill="var(--sahne-metal)"/>
    <rect x="19" y="27" width="2.6" height="7" fill="var(--sahne-metal)"/>
    <rect x="27" y="27" width="2.6" height="7" fill="var(--sahne-metal)"/>
    <path d="M15 34c0 6 2.6 10 5.3 10s5.3-4 5.3-10z" fill="var(--sahne-metal)"/>
    <path d="M23 34c0 6 2.6 10 5.3 10s5.3-4 5.3-10z" fill="var(--sahne-metal)"/>`,

  tost: `
    <path d="M7 28h42v8a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6z" fill="var(--sahne-esya)"/>
    <path d="M7 36h42a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6z" fill="var(--sahne-esya-golge)"/>
    <path d="M7 28l3-11a5 5 0 0 1 5-4h26a5 5 0 0 1 5 4l3 11z" fill="var(--sahne-esya)"/>
    <rect x="12" y="26" width="32" height="2.5" fill="var(--sahne-metal)"/>
    <circle cx="44" cy="35" r="2.2" fill="var(--olumlu)"/>`,

  izgara: `
    <ellipse cx="24" cy="36" rx="17" ry="7" fill="var(--sahne-cam)"/>
    <path d="M7 36c0 3.9 7.6 7 17 7s17-3.1 17-7v3c0 3.9-7.6 7-17 7S7 42.9 7 39z" fill="var(--sahne-esya-golge)"/>
    <g stroke="var(--sahne-metal)" stroke-width="2" stroke-linecap="round">
      <path d="M14 34h20"/><path d="M15 38h18"/>
    </g>
    <rect x="39" y="31" width="15" height="4" rx="2" fill="var(--sahne-metal)" transform="rotate(-12 39 31)"/>`,

  kettle: `
    <path d="M16 18h24l2 22a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill="var(--sahne-esya)"/>
    <path d="M15.2 36h25.6l.2 4a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill="var(--sahne-esya-golge)"/>
    <rect x="18" y="12" width="20" height="6" rx="3" fill="var(--sahne-metal)"/>
    <path d="M41 24c6 1.5 6 11 0 12.5" fill="none" stroke="var(--sahne-metal)" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="22" y="28" width="11" height="9" fill="var(--sahne-cam)"/>
    <circle cx="27" cy="42" r="1.8" fill="var(--olumlu)"/>`,

  robot: `
    <rect x="14" y="32" width="28" height="14" rx="4" fill="var(--sahne-esya)"/>
    <rect x="14" y="40" width="28" height="6" rx="3" fill="var(--sahne-esya-golge)"/>
    <path d="M17 10h22v22H17z" fill="var(--sahne-esya)"/>
    <path d="M17 24h22v8H17z" fill="var(--sahne-esya-golge)"/>
    <rect x="15" y="6" width="26" height="5" rx="2.5" fill="var(--sahne-metal)"/>
    <path d="M28 14v16M21 27l14-10" stroke="var(--sahne-metal)" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="28" cy="39" r="2.2" fill="var(--ikincil-vurgu)"/>`,
};

function cihazCiz(svgAdi, boy = 56) {
  return `<svg viewBox="0 0 56 56" width="${boy}" height="${boy}" aria-hidden="true">
            ${CIHAZ_CIZIM[svgAdi] || CIHAZ_CIZIM.tencere}
          </svg>`;
}

/* ============================================================
   Tarif görselleri — tabakta yemek
   ============================================================ */

const TARIF_RENK = {
  "çorba": ["#D9772E", "#B9561C"], "ana yemek": ["#B8452E", "#8A2F1E"],
  "salata": ["#6FA347", "#3F7A33"], "tatlı": ["#C9915A", "#8A5A2E"],
  "kahvaltı": ["#E8B23C", "#C2832A"], "garnitür": ["#DCC48A", "#B59656"],
  "atıştırmalık": ["#D9A24A", "#A8732A"], "sebze": ["#6E9A45", "#45702F"],
};

function tarifGorsel(r) {
  const etiket = (r.etiket || []).find((e) => TARIF_RENK[e]) || "ana yemek";
  const [ust, alt] = TARIF_RENK[etiket];
  const id = "tg" + r.id.replace(/[^a-z0-9]/gi, "");
  return `
    <svg viewBox="0 0 56 56" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="40%" cy="32%" r="72%">
          <stop offset="0%" stop-color="${ust}"/>
          <stop offset="100%" stop-color="${alt}"/>
        </radialGradient>
      </defs>
      <ellipse cx="28" cy="34" rx="22" ry="15" fill="#E8EDF0"/>
      <ellipse cx="28" cy="33" rx="22" ry="15" fill="#FAFCFD"/>
      <ellipse cx="28" cy="32" rx="15.5" ry="10.5" fill="url(#${id})"/>
      <ellipse cx="22" cy="28" rx="5" ry="3" fill="#ffffff" opacity="0.2"/>
      <path d="M8 34a20 20 0 0 0 40 0" fill="none" stroke="#C7D1D8" stroke-width="1.2" opacity="0.8"/>
      <path d="M20 18c2-4 6-5 8-3" fill="none" stroke="#ffffff" stroke-width="1.6"
            stroke-linecap="round" opacity="0.35"/>
      <path d="M28 15c2-4 6-5 8-3" fill="none" stroke="#ffffff" stroke-width="1.6"
            stroke-linecap="round" opacity="0.26"/>
    </svg>`;
}

/* ============================================================
   Arayüz ikonları
   ============================================================ */

const IKON = {
  mutfak: `<path d="M4 20V9.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V20" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M4 13h16M9 7.5V4M15 7.5V4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
           <circle cx="12" cy="16.5" r="1.4" fill="currentColor"/>`,
  tarif:  `<path d="M5 4.5h11a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
           <path d="M5 17.5h13M9 8.5h6M9 12h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  hafta:  `<rect x="3.5" y="5.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M3.5 10h17M8 3.5v4M16 3.5v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
           <circle cx="8.5" cy="14" r="1.1" fill="currentColor"/><circle cx="12" cy="14" r="1.1" fill="currentColor"/>`,
  market: `<path d="M3 4.5h2.2l2.2 10.5h9.4l2-7.5H6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="9.2" cy="19" r="1.5" fill="currentColor"/><circle cx="16.4" cy="19" r="1.5" fill="currentColor"/>`,
  kalori: `<path d="M10 2.5c.6 3-1.2 4.2-2.6 5.6C5.8 9.7 4.5 11.4 4.5 13.4c0 3.1 2.5 5.1 5.5 5.1s5.5-2 5.5-5.1c0-2.6-1.6-4-2.9-6.2-.4 1-1.1 1.8-2 2.4.4-2.6-.1-5-.6-7.1z"
                 fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
           <path d="M10 18.5c-1.7 0-2.9-1.1-2.9-2.6 0-1.6 1.6-2.3 2-4 1.3 1.2 3.8 2.3 3.8 4 0 1.5-1.2 2.6-2.9 2.6z"
                 fill="currentColor" opacity=".55"/>`,
  soru:   `<circle cx="10" cy="10.5" r="7.4" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M7.7 8.2c0-1.4 1-2.4 2.4-2.4s2.3 1 2.3 2.2c0 1.5-1.4 1.8-2.1 2.6-.3.4-.4.8-.4 1.3"
                 fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="10" cy="14.6" r="1.05" fill="currentColor"/>`,
  kapat:  `<path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  arti:   `<path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  tik:    `<path d="M3 8.5l3.6 3.6L13 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  uyari:  `<path d="M10 3.2l7.2 13.2H2.8L10 3.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
           <path d="M10 8v3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
           <circle cx="10" cy="13.8" r="1" fill="currentColor"/>`,
  sure:   `<circle cx="10" cy="10.5" r="7" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M10 6.5v4.4l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  para:   `<circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M7.4 9.6l5-2.4M7.4 12.2l5-2.4M9 5.6v7.2c0 1.1.9 1.8 2 1.8h2.2"
                 fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  dolap:  `<rect x="3.5" y="3.5" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M10 3.5v13M7.6 8.5v3M12.4 8.5v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  ayar:   `<circle cx="10" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/>
           <path d="M10 2.4v2.2M10 15.4v2.2M2.4 10h2.2M15.4 10h2.2M4.6 4.6l1.6 1.6M13.8 13.8l1.6 1.6M15.4 4.6l-1.6 1.6M6.2 13.8l-1.6 1.6"
                 stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  liste:  `<path d="M7 5.5h10M7 10h10M7 14.5h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
           <circle cx="3.6" cy="5.5" r="1.2" fill="currentColor"/><circle cx="3.6" cy="10" r="1.2" fill="currentColor"/>
           <circle cx="3.6" cy="14.5" r="1.2" fill="currentColor"/>`,
  magaza: `<path d="M3 7.5l1.4-4h11.2l1.4 4v1.2a2.2 2.2 0 0 1-4.4 0 2.2 2.2 0 0 1-4.4 0 2.2 2.2 0 0 1-4.4 0z"
                 fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
           <path d="M4.4 11v5.5h11.2V11" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  sef:    `<path d="M6 11.5a3.4 3.4 0 1 1 1.4-6.5 3.3 3.3 0 0 1 5.2 0A3.4 3.4 0 1 1 14 11.5z"
                 fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
           <path d="M6 11.5v4.2h8v-4.2" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
};

function ikon(ad, boy = 18) {
  return `<svg viewBox="0 0 20 21" width="${boy}" height="${boy}" aria-hidden="true"
            fill="none">${IKON[ad] || ""}</svg>`;
}
