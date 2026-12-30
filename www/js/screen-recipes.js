/* ============================================================
   MUTFAK — "Tarifler" ekranı
   Hazır tarif kütüphanesi + kendi eklediğin tarifler.
   Dolabına ve cihazlarına göre süzülür.
   ============================================================ */

let tarifFiltre = "yapilabilir";
let tarifArama = "";

const etiketli = (e) => (r) => (r.etiket || []).includes(e);

const FILTRELER = [
  { id: "yapilabilir", ad: "Şimdi yapabilirim", sz: (r) => tarifDurumu(r).yapilabilir },
  { id: "yakin",       ad: "1-2 eksik",         sz: (r) => tarifDurumu(r).yakin },
  { id: "hepsi",       ad: "Hepsi",             sz: () => true },
  { id: "kendi",       ad: "Kendi tariflerim",  sz: (r) => !!r.ozel },
  { id: "airfryer",    ad: "Airfryer",          sz: (r) => (r.ek || []).includes("airfryer") },
  { id: "hizli",       ad: "20 dk altı",        sz: (r) => r.sure <= 20 },
  { id: "dunya",       ad: "Dünya mutfağı",     sz: (r) => (r.etiket || []).includes("dünya") },
  { id: "hafif",       ad: "Hafif (450 kcal↓)", sz: (r) => { const k = tarifKalori(r).kisiBasi; return k > 0 && k <= 450; } },
  { id: "doyurucu",    ad: "Doyurucu (700+)",   sz: (r) => tarifKalori(r).kisiBasi >= 700 },
  { id: "ekonomik",    ad: "Ekonomik",          sz: etiketli("ekonomik") },
  { id: "firin",       ad: "Fırın",             sz: (r) => (r.ek || []).includes("firin") },
  { id: "corba",       ad: "Çorba",             sz: etiketli("çorba") },
  { id: "anayemek",    ad: "Ana yemek",         sz: etiketli("ana yemek") },
  { id: "makarna",     ad: "Makarna",           sz: etiketli("makarna") },
  { id: "pilav",       ad: "Pilav & garnitür",  sz: etiketli("garnitür") },
  { id: "sebze",       ad: "Sebze",             sz: etiketli("sebze") },
  { id: "zeytinyagli", ad: "Zeytinyağlı",       sz: etiketli("zeytinyağlı") },
  { id: "salata",      ad: "Salata",            sz: etiketli("salata") },
  { id: "kahvalti",    ad: "Kahvaltı",          sz: etiketli("kahvaltı") },
  { id: "hamur",       ad: "Hamur işi",         sz: etiketli("hamur işi") },
  { id: "tatli",       ad: "Tatlı",             sz: etiketli("tatlı") },
  { id: "atistirmalik",ad: "Atıştırmalık",      sz: etiketli("atıştırmalık") },
  { id: "deniz",       ad: "Deniz ürünü",       sz: etiketli("deniz") },
  { id: "vegan",       ad: "Vegan",             sz: etiketli("vegan") },
  { id: "vejetaryen",  ad: "Vejetaryen",        sz: (r) => (r.etiket || []).some((e) => e === "vejetaryen" || e === "vegan") },
  { id: "tektepsi",    ad: "Tek tepsi",         sz: etiketli("tek tepsi") },
];

const FILTRE_BY_ID = Object.fromEntries(FILTRELER.map((f) => [f.id, f]));

function tarifleriSuz() {
  let liste = tumTarifler();

  if (tarifArama.trim()) {
    const q = sadeMetin(tarifArama);
    liste = liste.filter(
      (r) =>
        sadeMetin(r.ad).includes(q) ||
        (r.etiket || []).some((e) => sadeMetin(e).includes(q)) ||
        (r.m || []).some((m) => ING_BY_ID[m.id] && sadeMetin(ING_BY_ID[m.id].ad).includes(q))
    );
  }

  const f = FILTRE_BY_ID[tarifFiltre];
  if (f) liste = liste.filter(f.sz);

  return liste.sort((a, b) => {
    const da = tarifDurumu(a), db = tarifDurumu(b);
    const p = (d) => (d.yapilabilir ? 0 : d.eksikCihaz.length ? 2 : 1);
    if (p(da) !== p(db)) return p(da) - p(db);
    if (da.eksik.length !== db.eksik.length) return da.eksik.length - db.eksik.length;
    return a.ad.localeCompare(b.ad, "tr");
  });
}

function tarifKartHTML(r) {
  const d = tarifDurumu(r);
  const sinif = d.yapilabilir ? "yapilabilir" : d.eksikCihaz.length ? "kilitli" : "";
  const rozetler = [];

  if (d.yapilabilir) rozetler.push(`<span class="rozet yesil">Hazır</span>`);
  else if (d.eksikCihaz.length)
    rozetler.push(`<span class="rozet">${kacar(d.eksikCihaz.map((e) => EQ_BY_ID[e].ad).join(", "))} yok</span>`);
  else
    rozetler.push(`<span class="rozet sari">${d.eksik.length} malzeme eksik</span>`);

  if (d.azalan.length) rozetler.push(`<span class="rozet">${d.azalan.length} azalmış</span>`);
  (r.etiket || []).slice(0, 2).forEach((e) => rozetler.push(`<span class="rozet">${kacar(e)}</span>`));

  const eksikAdlar = d.eksik.slice(0, 3).map((id) => ING_BY_ID[id].ad).join(", ");

  return `
    <div class="tarif-kart ${sinif}" data-tarif="${r.id}">
      <div class="tk-gorsel">${tarifGorsel(r)}</div>
      <div class="tk-orta">
        <h3>${kacar(r.ad)}</h3>
        <div class="tk-meta">${r.sure} dk · ${r.kisi} kişi · ${tarifKalori(r).kisiBasi} kcal</div>
        ${!d.yapilabilir && d.eksik.length
          ? `<div class="tk-eksik">Eksik: ${kacar(eksikAdlar)}${d.eksik.length > 3 ? "…" : ""}</div>`
          : ""}
        <div class="tk-rozetler">${rozetler.join("")}</div>
      </div>
    </div>`;
}

function ekranTarifler() {
  const liste = tarifleriSuz();
  const sayi = (id) => tumTarifler().filter(FILTRE_BY_ID[id].sz).length;

  return `
    <div class="kart" style="padding:13px">
      <input id="tarif-ara" class="sayi-giris" type="search" inputmode="search"
             placeholder="Tarif veya malzeme ara…" value="${kacar(tarifArama)}"
             style="width:100%;text-align:left;font-size:15px;margin-bottom:11px"
             autocomplete="off">
      <div class="cipler kaydir">
        ${FILTRELER.map((f) => {
          const say = ["yapilabilir", "yakin", "hepsi", "kendi", "airfryer"].includes(f.id)
            ? ` (${sayi(f.id)})` : "";
          return `<button class="cip ${tarifFiltre === f.id ? "secili" : ""}"
                   data-filtre="${f.id}">${kacar(f.ad)}${say}</button>`;
        }).join("")}
      </div>
    </div>

    <button class="btn bakir blok" id="tarif-ekle-btn" style="margin-bottom:14px">
      ${ikon("arti", 16)} Instagram'dan / elden tarif ekle
    </button>

    ${liste.length
      ? liste.map(tarifKartHTML).join("")
      : `<div class="bos-durum">
           Bu süzgece uyan tarif yok.<br>
           ${tarifFiltre === "yapilabilir"
             ? "Mutfağım ekranından dolabına birkaç malzeme ekle."
             : tarifFiltre === "kendi"
               ? "Yukarıdaki düğmeyle ilk tarifini ekleyebilirsin."
               : "Başka bir süzgeç dene."}
         </div>`}
  `;
}

function ekranTariflerBagla(kok) {
  $$("[data-filtre]", kok).forEach((c) =>
    c.addEventListener("click", () => {
      tarifFiltre = c.dataset.filtre;
      ekranYenile("tarifler");
    })
  );

  const ara = $("#tarif-ara", kok);
  if (ara) {
    let z;
    ara.addEventListener("input", () => {
      clearTimeout(z);
      z = setTimeout(() => {
        tarifArama = ara.value;
        const konum = ara.selectionStart;
        ekranYenile("tarifler");
        const yeni = $("#tarif-ara");
        if (yeni) { yeni.focus(); try { yeni.setSelectionRange(konum, konum); } catch (e) {} }
      }, 260);
    });
  }

  $("#tarif-ekle-btn", kok)?.addEventListener("click", () => tarifEklePaneli());

  $$("[data-tarif]", kok).forEach((k) =>
    k.addEventListener("click", () => tarifAc(k.dataset.tarif))
  );
}

/* ---------------- Tarif detayı ---------------- */

function tarifAc(id) {
  const r = tarifAl(id);
  if (!r) return;
  const d = tarifDurumu(r);

  const maliyet = (r.m || []).reduce((a, m) => {
    const f = enUcuzFiyat(m.id);
    return a + (f !== null ? f * (m.al || 0) : 0);
  }, 0);

  const kaynak = r.kaynak ? kaynakBilgi(r.kaynak) : null;

  const cihazlar = (r.ek || []).length
    ? `<div class="td-bolum">
         <h4>Gereken cihazlar</h4>
         <div class="cipler">
           ${r.ek.filter((e) => EQ_BY_ID[e]).map((e) => `
             <span class="cip ${cihazVar(e) ? "secili" : ""}">${kacar(EQ_BY_ID[e].ad)}</span>`).join("")}
         </div>
       </div>`
    : "";

  const serbestler = (r.m || []).filter((m) => m.serbest);
  const kal = tarifKalori(r);

  const govde = `
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:15px">
      <span class="rozet">${r.sure} dk</span>
      <span class="rozet">${r.kisi} kişi</span>
      <span class="rozet">yaklaşık ${tlHTML(maliyet)}</span>
      <span class="rozet">${kal.kisiBasi.toLocaleString("tr-TR")} kcal / kişi</span>
      ${d.yapilabilir ? `<span class="rozet yesil">Her şey var</span>` : ""}
    </div>

    ${kaynak ? `
      <button class="btn blok" data-kaynak="${kacar(kaynak.url)}" style="margin-bottom:16px">
        ${kacar(kaynak.ad)} kaynağını aç
      </button>` : ""}

    ${cihazlar}

    <div class="td-bolum">
      <h4>Malzemeler</h4>
      <div class="td-mlz">
        ${(r.m || []).filter((m) => !m.serbest).map((m) => {
          const ing = ING_BY_ID[m.id];
          if (!ing) return "";
          const dd = durum(m.id);
          const sinif = dd === "yok" ? "eksik" : dd === "az" ? "az" : "";
          return `
            <div class="td-mlz-satir ${sinif}">
              <span class="mlz-nokta" style="--renk:${urunRengi(ing)}"></span>
              <span class="m-ad">${kacar(ing.ad)}</span>
              <span class="m-olcu">${kacar(m.miktar)}</span>
              ${dd === "yok" ? `<span class="rozet kirmizi">yok</span>`
                : dd === "az" ? `<span class="rozet sari">az</span>` : ""}
            </div>`;
        }).join("")}
        ${serbestler.map((m) => `
          <div class="td-mlz-satir">
            <span class="mlz-nokta" style="--renk:#6B7682"></span>
            <span class="m-ad">${kacar(m.serbest)}</span>
            <span class="m-olcu">listede yok</span>
          </div>`).join("")}
      </div>
      ${d.eksik.length
        ? `<button class="btn bakir blok" data-eksikleri-at="${r.id}" style="margin-top:11px">
             Eksik ${d.eksik.length} malzemeyi listeye at
           </button>`
        : ""}
    </div>

    <div class="td-bolum">
      <h4>Nasıl yapılır</h4>
      ${(r.adim || []).length
        ? `<div class="td-adimlar">
             ${r.adim.map((a) => `<div class="td-adim"><span>${kacar(a)}</span></div>`).join("")}
           </div>`
        : `<div class="butce-not" style="margin:0">Adım yazılmamış.</div>`}
    </div>

    <button class="btn birincil blok" data-haftaya="${r.id}">Haftalık plana ekle</button>

    ${r.ozel ? `
      <div style="display:flex;gap:9px;margin-top:10px">
        <button class="btn" style="flex:1" data-duzenle="${r.id}">Düzenle</button>
        <button class="btn" style="flex:1" data-sil="${r.id}">Sil</button>
      </div>` : ""}
  `;

  const p = panelAc({ baslik: r.ad, altYazi: (r.etiket || []).join(" · "), govde });

  $$("[data-haftaya]", p.kat).forEach((b) =>
    b.addEventListener("click", () => gunSecPaneli(r.id))
  );
  $$("[data-kaynak]", p.kat).forEach((b) =>
    b.addEventListener("click", () => {
      window.open(b.dataset.kaynak, "_blank", "noopener,noreferrer");
    })
  );
  $$("[data-eksikleri-at]", p.kat).forEach((b) =>
    b.addEventListener("click", () => {
      for (const id of d.eksik) S.ekListe[id] = (S.ekListe[id] || 0) + 1;
      kaydet();
      toast(`${d.eksik.length} malzeme listeye eklendi`, "market");
      sekmeNoktaGuncelle();
      b.disabled = true;
      b.textContent = "Listeye eklendi";
    })
  );
  $$("[data-duzenle]", p.kat).forEach((b) =>
    b.addEventListener("click", () => { p.kapat(); tarifEklePaneli(r); })
  );
  $$("[data-sil]", p.kat).forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.onay) {
        ozelTarifSil(r.id);
        toast(`${r.ad} silindi`, "kapat");
        p.kapat();
        hepsiniYenile();
        return;
      }
      b.dataset.onay = "1";
      b.textContent = "Silmek için tekrar dokun";
    })
  );
}

/* ---------------- Kendi tarifini ekle ---------------- */

function tarifEklePaneli(mevcut = null) {
  const duzenle = !!mevcut;
  const malzemeMetni = duzenle
    ? (mevcut.m || []).map((m) => m.serbest || m.miktar || "").join("\n")
    : "";
  const adimMetni = duzenle ? (mevcut.adim || []).join("\n") : "";

  const cihazSecim = EQUIPMENT.map((e) => `
    <button class="cip ${duzenle && (mevcut.ek || []).includes(e.id) ? "secili" : ""}"
            data-ek="${e.id}" type="button">${kacar(e.ad)}</button>`).join("");

  const govde = `
    <div class="butce-not" style="margin:0 0 16px">
      Instagram'da, TikTok'ta ya da bir blogda gördüğün tarifi buraya yapıştır.
      Malzemeleri tanıdıklarıyla eşleştirip maliyetini hesaplar, dolabınla karşılaştırır.
    </div>

    <div class="td-bolum">
      <h4>Tarif adı</h4>
      <input id="t-ad" class="sayi-giris" style="width:100%;text-align:left"
             placeholder="Örn. Fırında kremalı tavuk" value="${duzenle ? kacar(mevcut.ad) : ""}">
    </div>

    <div class="td-bolum">
      <h4>Kaynak bağlantısı <span style="font-weight:400;color:var(--metin-2)">(isteğe bağlı)</span></h4>
      <input id="t-kaynak" class="sayi-giris" type="url" inputmode="url"
             style="width:100%;text-align:left" placeholder="instagram.com/p/..."
             value="${duzenle && mevcut.kaynak ? kacar(mevcut.kaynak) : ""}">
    </div>

    <div class="td-bolum">
      <h4>Hepsini buraya yapıştır</h4>
      <textarea id="t-yapistir" rows="5" class="sayi-giris"
        style="width:100%;text-align:left;font-size:14px;line-height:1.55;resize:vertical"
        placeholder="Tarifin tamamını yapıştır — malzemeleri ve adımları ayırmayı denerim."></textarea>
      <button class="btn kucuk blok" id="t-ayikla" style="margin-top:8px" type="button">
        Yapıştırdığımı ayır
      </button>
    </div>

    <div class="td-bolum">
      <h4>Malzemeler <span style="font-weight:400;color:var(--metin-2)">(her satıra bir tane)</span></h4>
      <textarea id="t-malzeme" rows="7" class="sayi-giris"
        style="width:100%;text-align:left;font-size:14px;line-height:1.6;resize:vertical"
        placeholder="2 adet soğan&#10;500 g tavuk göğsü&#10;1 paket krema">${kacar(malzemeMetni)}</textarea>
      <div id="t-eslesme" class="butce-not" style="margin-top:8px"></div>
    </div>

    <div class="td-bolum">
      <h4>Adımlar <span style="font-weight:400;color:var(--metin-2)">(her satıra bir tane)</span></h4>
      <textarea id="t-adim" rows="6" class="sayi-giris"
        style="width:100%;text-align:left;font-size:14px;line-height:1.6;resize:vertical"
        placeholder="Soğanı kavur.&#10;Tavuğu ekle, mühürle.">${kacar(adimMetni)}</textarea>
    </div>

    <div class="td-bolum">
      <h4>Süre ve kişi</h4>
      <div style="display:flex;gap:10px">
        <label style="flex:1">
          <span class="as-not">Dakika</span>
          <input id="t-sure" class="sayi-giris" type="number" min="1" max="600"
                 style="width:100%" value="${duzenle ? mevcut.sure : 30}">
        </label>
        <label style="flex:1">
          <span class="as-not">Kaç kişi</span>
          <input id="t-kisi" class="sayi-giris" type="number" min="1" max="20"
                 style="width:100%" value="${duzenle ? mevcut.kisi : 2}">
        </label>
      </div>
    </div>

    <div class="td-bolum">
      <h4>Gereken cihazlar</h4>
      <div class="cipler" id="t-ekler">${cihazSecim}</div>
    </div>

    <button class="btn birincil blok" id="t-kaydet">
      ${duzenle ? "Değişiklikleri kaydet" : "Tarifi kaydet"}
    </button>
  `;

  const p = panelAc({
    baslik: duzenle ? "Tarifi düzenle" : "Tarif ekle",
    altYazi: duzenle ? mevcut.ad : "Gördüğün tarifi kendi mutfağına taşı",
    govde,
  });

  const kat = p.kat;
  const malzemeAlani = $("#t-malzeme", kat);
  const eslesmeAlani = $("#t-eslesme", kat);

  /* eşleşme önizlemesi */
  const eslesmeGoster = () => {
    const satirlar = malzemeAlani.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!satirlar.length) { eslesmeAlani.textContent = ""; return; }
    const cozum = malzemeSatirlariCoz(satirlar);
    const tanilan = cozum.filter((m) => m.id);
    const bilinmeyen = cozum.filter((m) => m.serbest);
    eslesmeAlani.innerHTML =
      `<b>${tanilan.length}</b> malzeme tanındı` +
      (bilinmeyen.length
        ? ` · ${bilinmeyen.length} tanesi listede yok (maliyete girmez): ` +
          kacar(bilinmeyen.map((m) => m.serbest).slice(0, 4).join(", "))
        : " · hepsi maliyete giriyor");
  };
  malzemeAlani.addEventListener("input", eslesmeGoster);
  eslesmeGoster();

  /* yapıştırılanı ayır */
  $("#t-ayikla", kat).addEventListener("click", () => {
    const metin = $("#t-yapistir", kat).value;
    if (!metin.trim()) { toast("Önce bir şey yapıştır", "uyari"); return; }
    const { ad, sure, kisi, malzemeler, adimlar } = tarifMetniAyikla(metin);
    if (malzemeler.length) malzemeAlani.value = malzemeler.join("\n");
    if (adimlar.length) $("#t-adim", kat).value = adimlar.join("\n");
    /* boş alanları metinden doldur, doluysa dokunma */
    const adAlani = $("#t-ad", kat);
    if (ad && !adAlani.value.trim()) adAlani.value = ad;
    const sureAlani = $("#t-sure", kat);
    if (sure && sure >= 5 && sure <= 600 && !sureAlani.value.trim()) sureAlani.value = sure;
    const kisiAlani = $("#t-kisi", kat);
    if (kisi && kisi >= 1 && kisi <= 20 && !kisiAlani.value.trim()) kisiAlani.value = kisi;

    eslesmeGoster();
    toast(`${malzemeler.length} malzeme, ${adimlar.length} adım ayrıldı`, "tik");
  });

  /* cihaz seçimi */
  $$("[data-ek]", kat).forEach((b) =>
    b.addEventListener("click", () => b.classList.toggle("secili"))
  );

  /* kaydet */
  $("#t-kaydet", kat).addEventListener("click", () => {
    const ad = $("#t-ad", kat).value.trim();
    if (!ad) { toast("Tarife bir ad ver", "uyari"); $("#t-ad", kat).focus(); return; }

    const malzemeSatirlari = malzemeAlani.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!malzemeSatirlari.length) { toast("En az bir malzeme yaz", "uyari"); return; }

    const kaynakMetni = $("#t-kaynak", kat).value.trim();
    const kaynak = kaynakMetni ? kaynakBilgi(kaynakMetni) : null;
    if (kaynakMetni && !kaynak) { toast("Bağlantı anlaşılmadı, boş bırakabilirsin", "uyari"); return; }

    const kayit = ozelTarifKaydet({
      ad,
      sure: $("#t-sure", kat).value,
      kisi: $("#t-kisi", kat).value,
      ek: $$("[data-ek].secili", kat).map((b) => b.dataset.ek),
      m: malzemeSatirlariCoz(malzemeSatirlari),
      adim: $("#t-adim", kat).value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
      kaynak: kaynak ? kaynak.url : null,
      etiket: kaynak ? [kaynak.ad] : [],
    }, duzenle ? mevcut.id : null);

    toast(duzenle ? "Tarif güncellendi" : `${kayit.ad} eklendi`, "tik");
    p.kapat();
    tarifFiltre = "kendi";
    hepsiniYenile();
  });
}

/* ---------------- Gün seçme ---------------- */

function gunSecPaneli(tarifId) {
  const basi = new Date(S.haftaBasi + "T00:00:00");
  const govde = `
    <div class="mlz-liste">
      ${GUNLER.map((g, i) => {
        const t = new Date(basi); t.setDate(t.getDate() + i);
        const dolu = (S.hafta[i] || []).length;
        return `
          <div class="mlz-satir" data-gun="${i}">
            <span class="mlz-nokta" style="--renk:var(--vurgu)"></span>
            <span class="mlz-ad">${g}
              <span class="mlz-not">${t.getDate()}.${t.getMonth() + 1} · ${dolu ? dolu + " yemek planlı" : "boş"}</span>
            </span>
            <span class="btn kucuk yesil">Ekle</span>
          </div>`;
      }).join("")}
    </div>`;

  const p = panelAc({ baslik: "Hangi güne?", altYazi: tarifAl(tarifId).ad, govde });

  $$("[data-gun]", p.kat).forEach((s) =>
    s.addEventListener("click", () => {
      const g = Number(s.dataset.gun);
      gunePlanEkle(g, tarifId);
      toast(`${tarifAl(tarifId).ad} → ${GUNLER[g]}`, "hafta");
      p.kapat();
      panelKapatZorla();
      ekranYenile("hafta");
      ekranYenile("market");
      sekmeNoktaGuncelle();
    })
  );
}
