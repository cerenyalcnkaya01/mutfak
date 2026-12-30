/* ============================================================
   MUTFAK — "Mutfağım" ekranı
   Tıklanabilir mutfak. Bir bölgeye dokununca kapağı açılır ve
   içinde gerçekten envanterde olan malzemeler raflarda durur.
   ============================================================ */

/* Buzdolabının rafları (yukarıdan aşağı) */
const BUZDOLABI_RAFLAR = [
  { yer: "buzdolabi_ust",      ad: "Üst raf · et & deniz" },
  { yer: "buzdolabi_orta",     ad: "Orta raf · süt ürünleri" },
  { yer: "buzdolabi_kapi",     ad: "Kapak rafı · sos & kavanoz" },
  { yer: "buzdolabi_sebzelik", ad: "Sebzelik" },
];

/* Kiler dolabının rafları */
const KILER_RAFLAR = [
  { ad: "Bakliyat & tahıl", ids: [
    "pirinc","bulgur","koftelikbulgur","mercimek","yesilmercimek","nohut",
    "kurufasulye","barbunya","kinoa","yulaf","irmik","tarhana"] },
  { ad: "Makarna & erişte", ids: [
    "makarna","spagetti","eriste","sehriye","arpasehriye","kuskus","misirgevregi"] },
  { ad: "Yağ · salça · konserve", ids: [
    "zeytinyagi","aycicekyagi","susamyagi","sirke","elmasirkesi","salca",
    "tonbaligi","misir","nohutkons","domateskonserve","bezelyekonserve","barbunyakonserve"] },
  { ad: "Kahvaltılık & içecek", ids: [
    "bal","pekmez","tahin","findikezmesi","cay","bitkicay","kahve","turkkahve","soda"] },
  { ad: "Kuruyemiş & kurutulmuş", ids: [
    "ceviz","findik","badem","antepfistigi","yerfistigi","kuruuzum","kurukayisi",
    "hurma","susam","cekirdek","hindistancevizi"] },
  { ad: "Pastacılık", ids: [
    "un","tambugdayunu","misirunu","nohutunu","galetaunu","seker","pudraseker",
    "maya","kabartmatozu","vanilya","nisasta","cikolata","bitter","damlacikolata","puding"] },
];

/* ---------------- Ekran ---------------- */

function ekranMutfak() {
  const toplamVar = INGREDIENTS.filter((i) => durum(i.id) !== "yok").length;
  const cihazSayi = EQUIPMENT.filter((e) => cihazVar(e.id)).length;
  const bos = toplamVar === 0;
  const azalanlar = INGREDIENTS.filter((i) => durum(i.id) === "az");

  /* --- Mutfak henüz boşken: tek bir ilk adım --- */
  if (bos) {
    return `
      ${mutfakSahnesi()}

      <div class="kart ilk-adim">
        <h3>Mutfağın henüz boş</h3>
        <p>Birkaç temel malzeme ekle, sana yapabileceklerini gösterelim.</p>
        <button class="btn birincil blok" data-bolge-ac="buzdolabi">Buzdolabını aç</button>
        <button class="btn sessiz blok" data-bolge-ac="cihazlar">Cihazlarımı işaretle</button>
      </div>
    `;
  }

  /* --- Dolu hal: tek büyük sayı, tek satır bağlam, tek birincil eylem --- */
  const yakin = tumTarifler().filter((r) => tarifDurumu(r).yakin).length;

  return `
    ${mutfakSahnesi()}

    <div class="kart ozet">
      <div class="ozet-sayi">
        <span class="buyuk-sayi" id="sayac-yapilabilir" data-deger="0">0</span>
        <span class="ozet-etiket">tarif hazır</span>
      </div>
      <p class="ozet-satir">
        <b class="sayisal">${toplamVar}</b> çeşit malzeme, <b class="sayisal">${cihazSayi}</b> cihaz işaretli.
        <b class="sayisal">${yakin}</b> tarife 1–2 malzeme kaldı.
      </p>
      <button class="btn birincil blok" data-git="tarifler">Tarifleri gör</button>
    </div>

    ${azalanlar.length ? `
    <div class="kart">
      <div class="kart-baslik">${ikon("uyari", 17)}<span>Azalanlar</span>
        <span class="sag">${azalanlar.length} ürün</span></div>
      <div class="cipler">
        ${azalanlar.map((i) => `<span class="cip" data-az-ekle="${i.id}">${kacar(i.ad)}</span>`).join("")}
      </div>
      <div class="butce-not">Dokununca alışveriş listesine eklenir.</div>
    </div>` : ""}
  `;
}

/* "Nasıl çalışır" artık başlığın yanındaki (?) butonunda */
function mutfakYardimPaneli() {
  panelAc({
    baslik: "Nasıl çalışır",
    altYazi: "Üç adım",
    govde: `
      <div class="yardim-liste">
        <div><b>Dolaplara dokun.</b> Buzdolabı, dondurucu, kiler, baharat rafı ve sepet
          ayrı ayrı açılır; içinde gerçekten sende olan malzemeler durur.</div>
        <div><b>Malzemeyi işaretle.</b> Her malzemeyi var, az ya da yok olarak işaretle.
          "Az" olanlar alışveriş listesine tek dokunuşla girer.</div>
        <div><b>Cihazlarını seç.</b> Tezgahtaki cihazlara dokunup sahip olduklarını işaretle;
          tarifler buna göre süzülür.</div>
      </div>`,
  });
}

function ekranMutfakBagla(kok) {
  const sayac = $("#sayac-yapilabilir", kok);
  if (sayac) {
    const n = tumTarifler().filter((r) => tarifDurumu(r).yapilabilir).length;
    sayiCanlandir(sayac, n, (v) => String(Math.round(v)), 700);
  }

  $$("[data-bolge]", kok).forEach((b) => {
    const ac = (e) => { e.stopPropagation(); bolgeAc(b.dataset.bolge); };
    b.addEventListener("click", ac);
  });

  $$("[data-az-ekle]", kok).forEach((c) => {
    c.addEventListener("click", () => {
      const id = c.dataset.azEkle;
      S.ekListe[id] = (S.ekListe[id] || 0) + 1;
      kaydet();
      toast(`${ING_BY_ID[id].ad} listeye eklendi`, "market");
      sekmeNoktaGuncelle();
    });
  });

  $$("[data-git]", kok).forEach((b) =>
    b.addEventListener("click", () => sekmeyeGit(b.dataset.git))
  );

  $$("[data-bolge-ac]", kok).forEach((b) =>
    b.addEventListener("click", () => bolgeAc(b.dataset.bolgeAc))
  );
}

/* ---------------- Bölgeler ---------------- */

function bolgeAc(bolge) {
  if (bolge === "buzdolabi") return buzdolabiAc();
  if (bolge === "kiler") return kilerAc();
  if (bolge === "cihazlar" || bolge === "firin") return cihazlarAc();
  if (bolge === "dondurucu") return tekBolgeAc({
    yer: "dondurucu", baslik: "Dondurucu",
    kapiYazi: "DONDURUCU", sinif: "", rafAdi: "Dondurucu çekmeceleri",
  });
  if (bolge === "baharat") return tekBolgeAc({
    yer: "baharat", baslik: "Baharat rafı",
    kapiYazi: null, sinif: "ahsap", rafAdi: "Baharatlar",
  });
  if (bolge === "tezgah") return tekBolgeAc({
    yer: "tezgah", baslik: "Tezgah & sepet",
    kapiYazi: null, sinif: "ahsap", rafAdi: "Tezgahta ve sepette",
  });
}

/* Çok ürünlü bölgeleri birkaç rafa böl */
function raflaraBol(malzemeler, rafAdi, rafBasina = 7) {
  const varlar = malzemeler.filter((i) => durum(i.id) !== "yok");
  if (varlar.length <= rafBasina) return [{ ad: rafAdi, malzemeler }];
  const raflar = [];
  for (let i = 0; i < varlar.length; i += rafBasina) {
    raflar.push({
      ad: raflar.length === 0 ? rafAdi : "",
      malzemeler: varlar.slice(i, i + rafBasina),
    });
  }
  return raflar;
}

function rafHTML(ad, malzemeler, ekleYer, ekleDugmesi = true) {
  const varlar = malzemeler.filter((i) => durum(i.id) !== "yok");
  return `
    <div class="raf">
      ${ad ? `<div class="raf-ad">${kacar(ad)}</div>` : ""}
      <div class="raf-tahta">
        ${varlar.length ? varlar.map(urunHTML).join("") : `<span class="raf-bos">boş…</span>`}
        ${ekleDugmesi ? `<button class="urun-ekle" data-ekle="${ekleYer}"
            aria-label="Malzeme ekle">${ikon("arti", 15)}</button>` : ""}
      </div>
    </div>`;
}

function sahneHTML({ raflar, kapiYazi, sinif = "", ciftKapi = false, yerId }) {
  const kapilar = kapiYazi === null ? "" : ciftKapi
    ? `<div class="ic-kapi sol">${dolapKapagiSVG(null, true)}</div>
       <div class="ic-kapi sag">${dolapKapagiSVG(null, true)}</div>`
    : `<div class="ic-kapi">${dolapKapagiSVG(kapiYazi, false)}</div>`;

  return `
    <div class="ic-sahne ${sinif}">
      <div class="dolap-ic">
        ${raflar.map((r) => rafHTML(r.ad, r.malzemeler, r.yer || yerId)).join("")}
      </div>
      ${kapilar}
    </div>`;
}

/* Açılan kapağın iç yüzü — düz, tek koyu dilimli */
function dolapKapagiSVG(yazi, ahsap) {
  if (ahsap) {
    return `
      <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="200" fill="var(--sahne-dolap)"/>
        <rect x="8" y="8" width="84" height="184" fill="var(--sahne-dolap-golge)"/>
        <rect x="14" y="14" width="72" height="172" fill="var(--sahne-dolap)"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="200" fill="var(--sahne-esya)"/>
      <rect x="6" y="14" width="88" height="40" fill="var(--sahne-esya-golge)"/>
      <rect x="6" y="64" width="88" height="40" fill="var(--sahne-esya-golge)"/>
      <rect x="6" y="114" width="88" height="40" fill="var(--sahne-esya-golge)"/>
      ${yazi ? `<text x="50" y="186" font-size="9" fill="var(--sahne-metal)"
                      text-anchor="middle" letter-spacing="2"
                      font-family="var(--gov)">${kacar(yazi)}</text>` : ""}
    </svg>`;
}

/* ---------------- "Ne var ne yok" listesi ---------------- */

function tumMalzemeListesiHTML(malzemeler) {
  return `
    <div class="td-bolum">
      <h4>Ne var ne yok</h4>
      <input class="sayi-giris" id="mlz-ara" type="search" placeholder="Malzeme ara…"
             style="width:100%;text-align:left;margin-bottom:9px" autocomplete="off">
      <div class="mlz-liste" id="mlz-liste">
        ${malzemeler.map(malzemeSatirHTML).join("")}
      </div>
    </div>`;
}

function malzemeSatirHTML(i) {
  const d = durum(i.id);
  const f = enUcuzFiyat(i.id);
  return `
    <div class="mlz-satir d-${d}" data-mlz="${i.id}" data-ara="${kacar(sadeMetin(i.ad))}">
      <span class="mlz-nokta" style="--renk:${urunRengi(i)}"></span>
      <span class="mlz-ad">${kacar(i.ad)}
        <span class="mlz-not">${f !== null ? tlHTML(f) + " / " + i.birim : "fiyat girilmedi"}</span>
      </span>
      <span class="durum-dugme">
        <button class="v ${d === "var" ? "on" : ""}" data-set="${i.id}|var">Var</button>
        <button class="a ${d === "az" ? "on" : ""}" data-set="${i.id}|az">Az</button>
        <button class="y ${d === "yok" ? "on" : ""}" data-set="${i.id}|yok">Yok</button>
      </span>
    </div>`;
}

function enUcuzFiyat(ingId) {
  let en = null;
  for (const mk of S.secilenMarketler) {
    const f = fiyatAl(ingId, mk);
    if (f !== null && (en === null || f < en)) en = f;
  }
  return en;
}

/* ---------------- Buzdolabı ---------------- */

function buzdolabiAc() {
  const raflar = BUZDOLABI_RAFLAR.flatMap((r) =>
    raflaraBol(yerdekiMalzemeler(r.yer), r.ad, 7).map((x) => ({ ...x, yer: r.yer }))
  );
  const tumu = BUZDOLABI_RAFLAR.flatMap((r) => yerdekiMalzemeler(r.yer));
  const varSayi = tumu.filter((i) => durum(i.id) !== "yok").length;

  const p = panelAc({
    baslik: "Buzdolabı",
    altYazi: varSayi ? `${varSayi} çeşit var · ${tumu.length} çeşit tanımlı` : "Şu an bomboş",
    govde: sahneHTML({ raflar, kapiYazi: "BUZDOLABI" }) + tumMalzemeListesiHTML(tumu),
    acildiktanSonra: (kat) => setTimeout(() => $(".ic-sahne", kat)?.classList.add("acildi"), 90),
  });
  bolgePanelBagla(p, buzdolabiAc);
}

/* ---------------- Kiler ---------------- */

function kilerAc() {
  const kullanilan = new Set(KILER_RAFLAR.flatMap((r) => r.ids));
  const digerleri = yerdekiMalzemeler("kiler").filter((i) => !kullanilan.has(i.id));

  const raflar = KILER_RAFLAR.flatMap((r) =>
    raflaraBol(r.ids.map((id) => ING_BY_ID[id]).filter(Boolean), r.ad, 7)
      .map((x) => ({ ...x, yer: "kiler" }))
  );
  if (digerleri.length) raflar.push({ ad: "Diğer", malzemeler: digerleri, yer: "kiler" });

  const tumu = yerdekiMalzemeler("kiler");
  const varSayi = tumu.filter((i) => durum(i.id) !== "yok").length;

  const p = panelAc({
    baslik: "Kiler dolabı",
    altYazi: varSayi ? `${varSayi} çeşit var · ${tumu.length} çeşit tanımlı` : "Şu an bomboş",
    govde: sahneHTML({ raflar, kapiYazi: "", ciftKapi: true, sinif: "ahsap" })
         + tumMalzemeListesiHTML(tumu),
    acildiktanSonra: (kat) => setTimeout(() => $(".ic-sahne", kat)?.classList.add("acildi"), 90),
  });
  bolgePanelBagla(p, kilerAc);
}

/* ---------------- Tek bölgeli dolaplar ---------------- */

function tekBolgeAc({ yer, baslik, kapiYazi, sinif, rafAdi }) {
  const tumu = yerdekiMalzemeler(yer);
  const varSayi = tumu.filter((i) => durum(i.id) !== "yok").length;
  const raflar = raflaraBol(tumu, rafAdi, 7).map((x) => ({ ...x, yer }));

  const p = panelAc({
    baslik,
    altYazi: varSayi ? `${varSayi} çeşit var · ${tumu.length} çeşit tanımlı` : "Şu an bomboş",
    govde: sahneHTML({ raflar, kapiYazi, sinif, yerId: yer }) + tumMalzemeListesiHTML(tumu),
    acildiktanSonra: (kat) => setTimeout(() => $(".ic-sahne", kat)?.classList.add("acildi"), 90),
  });
  bolgePanelBagla(p, () => tekBolgeAc({ yer, baslik, kapiYazi, sinif, rafAdi }));
}

/* ---------------- Cihazlar ---------------- */

function cihazlarAc() {
  const sayi = EQUIPMENT.filter((e) => cihazVar(e.id)).length;
  const govde = `
    <div class="butce-not" style="margin:0 0 14px">
      Evinde olan cihazlara dokun. Tarifler yalnızca işaretlediğin cihazlarla
      yapılabilecek şekilde süzülür.
    </div>
    <div class="cihaz-izgara">
      ${EQUIPMENT.map((e) => `
        <button class="cihaz-kart ${cihazVar(e.id) ? "var" : "yok"}" data-cihaz="${e.id}"
                aria-pressed="${cihazVar(e.id)}">
          <span class="tik">${ikon("tik", 9)}</span>
          ${cihazCiz(e.svg, 56)}
          <span class="ad">${kacar(e.ad)}</span>
        </button>`).join("")}
    </div>`;

  const p = panelAc({
    baslik: "Cihazlar",
    altYazi: `${sayi} / ${EQUIPMENT.length} cihaz işaretli`,
    govde,
  });

  $$("[data-cihaz]", p.kat).forEach((c) => {
    c.addEventListener("click", () => {
      const id = c.dataset.cihaz;
      const yeni = cihazDegistir(id);
      c.classList.toggle("var", yeni);
      c.classList.toggle("yok", !yeni);
      c.setAttribute("aria-pressed", String(yeni));
      const n = EQUIPMENT.filter((e) => cihazVar(e.id)).length;
      const alt = $(".ic-alt", p.kat);
      if (alt) alt.textContent = `${n} / ${EQUIPMENT.length} cihaz işaretli`;
      toast(`${EQ_BY_ID[id].ad} ${yeni ? "eklendi" : "çıkarıldı"}`, yeni ? "tik" : "kapat");
      ekranYenile("mutfak");
    });
  });
}

/* ---------------- Panel içi etkileşimler ---------------- */

function bolgePanelBagla(p, yenidenAc) {
  const kat = p.kat;

  $$("[data-urun]", kat).forEach((u) => {
    u.addEventListener("click", () => {
      const id = u.dataset.urun;
      const yeni = durumSirala(id);
      const ad = ING_BY_ID[id].ad;
      if (yeni === "az") toast(`${ad}: azaldı`, "uyari");
      else if (yeni === "yok") toast(`${ad} bitti`, "kapat");
      else toast(`${ad} geri kondu`, "tik");
      tazele(p, yenidenAc);
    });
  });

  $$("[data-ekle]", kat).forEach((b) => {
    b.addEventListener("click", () =>
      malzemeEklePaneli(b.dataset.ekle, () => tazele(p, yenidenAc)));
  });

  $$("[data-set]", kat).forEach((b) => {
    b.addEventListener("click", () => {
      const [id, d] = b.dataset.set.split("|");
      durumAyarla(id, d);
      tazele(p, yenidenAc);
    });
  });

  /* arama */
  const ara = $("#mlz-ara", kat);
  if (ara) {
    ara.addEventListener("input", () => {
      const q = sadeMetin(ara.value);
      $$("#mlz-liste [data-mlz]", kat).forEach((s) => {
        s.style.display = !q || s.dataset.ara.includes(q) ? "" : "none";
      });
    });
  }
}

/* Paneli yerinde yenile: kapak açık kalsın */
function tazele(p, yenidenAc) {
  const scroll = p.govde.scrollTop;
  const aramaDegeri = $("#mlz-ara", p.kat)?.value || "";
  p.kat.remove();
  _panelKapat = null;
  yenidenAc();
  const yeni = $(".ic-katman");
  if (!yeni) return;
  $(".ic-sahne", yeni)?.classList.add("acildi");
  const g = $(".ic-govde", yeni);
  if (g) g.scrollTop = scroll;
  const ara = $("#mlz-ara", yeni);
  if (ara && aramaDegeri) { ara.value = aramaDegeri; ara.dispatchEvent(new Event("input")); }
  ekranYenile("mutfak");
  sekmeNoktaGuncelle();
}

/* "Malzeme ekle": o bölgede şu an olmayanlar.
   Panel açık kalır — arka arkaya istediğin kadar ekleyebilirsin.
   Bölge paneli yalnızca bu panel kapanınca bir kez tazelenir. */
function malzemeEklePaneli(yerId, bitince) {
  const yoklar = yerdekiMalzemeler(yerId).filter((i) => durum(i.id) === "yok");
  let eklenen = 0;

  const satirHTML = (i) => `
    <div class="mlz-satir" data-koy="${i.id}" data-ara="${kacar(sadeMetin(i.ad))}">
      <span class="mlz-nokta" style="--renk:${urunRengi(i)}"></span>
      <span class="mlz-ad">${kacar(i.ad)}
        <span class="mlz-not">${i.birim}</span></span>
      <span class="btn kucuk yesil">Koy</span>
    </div>`;

  const govde = yoklar.length
    ? `<div id="ekle-sayac" class="butce-not" style="margin:0 0 10px">
         Eklemek istediklerine sırayla dokun, panel kapanmaz.
       </div>
       <input class="sayi-giris" id="ekle-ara" type="search" placeholder="Ara…"
             style="width:100%;text-align:left;margin-bottom:10px" autocomplete="off">
       <div class="mlz-liste" id="ekle-liste">${yoklar.map(satirHTML).join("")}</div>
       <div id="ekle-bitti" class="bos-durum" style="display:none">
         Bu bölgedeki her şey artık dolabında.
       </div>`
    : `<div class="bos-durum">Bu bölgedeki her şey zaten dolabında.</div>`;

  const p2 = panelAc({
    baslik: `${YERLER[yerId] ? YERLER[yerId].ad : "Malzeme"} — ekle`,
    altYazi: "Dolabına koyduğun her şeye dokun",
    govde,
    /* bölge panelini tek seferde, kapanırken tazele */
    kapanista: () => { if (eklenen && bitince) bitince(); },
  });

  const sayac = $("#ekle-sayac", p2.kat);
  const liste = $("#ekle-liste", p2.kat);

  const ara = $("#ekle-ara", p2.kat);
  if (ara) {
    ara.addEventListener("input", () => {
      const q = sadeMetin(ara.value);
      $$("[data-koy]", liste).forEach((s2) => {
        s2.style.display = !q || s2.dataset.ara.includes(q) ? "" : "none";
      });
    });
  }

  /* tek dinleyici: satırlar silinse de çalışır */
  if (liste) {
    liste.addEventListener("click", (e) => {
      const satir = e.target.closest("[data-koy]");
      if (!satir || satir.dataset.kondu) return;
      satir.dataset.kondu = "1";
      const id = satir.dataset.koy;

      durumAyarla(id, "var");
      eklenen++;
      toast(`${ING_BY_ID[id].ad} dolaba kondu`, "tik");

      satir.style.transition = "opacity .2s ease, transform .2s ease";
      satir.style.opacity = "0";
      satir.style.transform = "scale(.97)";
      setTimeout(() => {
        satir.remove();
        if (!$("[data-koy]", liste)) {
          liste.style.display = "none";
          if (ara) ara.style.display = "none";
          const bitti = $("#ekle-bitti", p2.kat);
          if (bitti) bitti.style.display = "";
        }
      }, 210);

      if (sayac) {
        sayac.innerHTML = `<b>${eklenen}</b> ürün dolaba kondu` +
          ` · <span style="color:var(--metin-2)">eklemeye devam edebilirsin</span>`;
      }

      /* arkadaki mutfak ekranı ve rozetler güncellensin; panel açık kalsın */
      ekranYenile("mutfak");
      sekmeNoktaGuncelle();
    });
  }
}
