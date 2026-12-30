/* ============================================================
   MUTFAK — "Market" ekranı
   Alışveriş listesi, market fiyat kıyaslaması, fiyat güncelleme
   ============================================================ */

let marketGorunum = "karisik";   // "karisik" | market id

function ekranMarket() {
  const liste = alisverisListesi();
  const tekler = sepetToplamlari(liste);
  const karisik = karisikSepet(liste);
  const eskiFiyatlar = liste.filter((s) => fiyatTazeligi(s.id) > 21);

  /* Market kıyas çubukları */
  const enYuksek = Math.max(karisik.toplam, ...tekler.map((t) => t.toplam), 1);
  const kazanan = tekler.find((t) => t.bulunmayan.length === 0) || tekler[0];

  const kiyas = liste.length
    ? `
    <div class="market-kiyas">
      <div class="mk-satir ${marketGorunum === "karisik" ? "kazanan" : ""}" data-gorunum="karisik">
        <div class="mk-dolgu" data-oran="${(karisik.toplam / enYuksek) * 100}"></div>
        <div class="mk-rozet" style="--mrenk:var(--olumlu)">MIX</div>
        <div class="mk-orta">
          <div class="mk-ad">Karışık sepet</div>
          <div class="mk-not">her ürün en ucuz olduğu marketten</div>
        </div>
        <div style="text-align:right">
          <div class="mk-tutar">${tlHTML(karisik.toplam)}</div>
          <div class="mk-fark" style="color:var(--olumlu)">en ucuz yol</div>
        </div>
      </div>

      ${tekler.map((t, i) => {
        const fark = t.toplam - karisik.toplam;
        const birinci = kazanan && t.market.id === kazanan.market.id;
        return `
        <div class="mk-satir ${marketGorunum === t.market.id ? "kazanan" : ""}" data-gorunum="${t.market.id}">
          <div class="mk-dolgu" data-oran="${(t.toplam / enYuksek) * 100}"></div>
          <div class="mk-rozet" style="--mrenk:${t.market.renk}">${kacar(t.market.kisa)}</div>
          <div class="mk-orta">
            <div class="mk-ad">${kacar(t.market.ad)}
              ${birinci ? `<span class="rozet yesil" style="font-size:9.5px;margin-left:4px">tek markette en ucuz</span>` : ""}
            </div>
            <div class="mk-not">${t.bulunmayan.length
              ? `${t.bulunmayan.length} ürün bulunmuyor`
              : `listedeki ${liste.length} ürünün hepsi bulunuyor`}</div>
          </div>
          <div style="text-align:right">
            <div class="mk-tutar">${tlHTML(t.toplam)}</div>
            ${fark > 0.5 ? `<div class="mk-fark">+${tlKisaHTML(fark)}</div>` : ""}
          </div>
        </div>`;
      }).join("")}
    </div>`
    : `<div class="bos-durum">
         
         Alışveriş listen boş.<br>Hafta sekmesinden yemek planla ya da aşağıdan ürün ekle.
       </div>`;

  /* Liste satırları */
  const satirlar = liste.map((s) => {
    const alindi = !!S.alinanlar[s.id];
    let tutar = null, marketEtiket = "";
    if (marketGorunum === "karisik") {
      const k = karisik.satirlar.find((x) => x.id === s.id);
      if (k && k.enIyi) {
        tutar = k.tutar;
        marketEtiket = `<span class="ls-market" style="background:${k.enIyi.market.renk}">${kacar(k.enIyi.market.ad)}</span>`;
      }
    } else {
      const f = fiyatAl(s.id, marketGorunum);
      if (f !== null) tutar = +(f * s.alinacak).toFixed(2);
    }
    const eski = fiyatTazeligi(s.id) > 21;

    return `
      <div class="liste-satir ${alindi ? "alindi" : ""}" data-satir="${s.id}">
        <button class="ls-kutu" data-isaretle="${s.id}" aria-label="Aldım">${alindi ? ikon("tik", 12) : ""}</button>
        <span class="mlz-nokta" style="--renk:${urunRengi(s.ing)}"></span>
        <div class="ls-orta">
          <div class="ls-ad">${kacar(s.ing.ad)} ${s.azaldi ? `<span class="rozet sari" style="font-size:9px">azalmış</span>` : ""}</div>
          <div class="ls-alt">
            ${birimYaz(s.ing, s.alinacak)} alınacak
            ${s.gereken < s.alinacak && s.gereken >= s.alinacak * 0.25
              ? ` · ${birimYaz(s.ing, +s.gereken.toFixed(2))} gerekiyor` : ""}
            ${eski ? ` · <span style="color:var(--uyari)">fiyat eski</span>` : ""}
          </div>
        </div>
        <div style="text-align:right">
          <div class="ls-tutar">${tutar !== null ? tlHTML(tutar) : "—"}</div>
          ${marketEtiket}
        </div>
      </div>`;
  }).join("");

  return `
    <div class="kart">
      <div class="kart-baslik">${ikon("magaza", 17)}<span>Kıyasladığın marketler</span></div>
      <div class="cipler">
        ${MARKETS.map((m) => `
          <button class="cip ${S.secilenMarketler.includes(m.id) ? "secili" : ""}"
                  data-market-sec="${m.id}"
                  style="${S.secilenMarketler.includes(m.id)
                    ? `background:${m.renk};border-color:${m.renk};color:#fff` : ""}">
            ${kacar(m.ad)}
          </button>`).join("")}
      </div>
    </div>

    ${kiyas}

    ${eskiFiyatlar.length ? `
    <div class="kart" style="background:color-mix(in srgb, var(--uyari) 16%, var(--yuzey))">
      <div class="kart-baslik">${ikon("uyari", 17)}<span>Fiyatlar eskimiş</span></div>
      <div style="font-size:13.5px;font-weight:600;margin-bottom:11px">
        ${eskiFiyatlar.length} ürünün fiyatı 3 haftadan eski. Markette gördüğün fiyatları
        girersen kıyas doğru çalışır.
      </div>
      <button class="btn sari blok" data-fiyat-duzenle>Fiyatları güncelle</button>
    </div>` : ""}

    <div class="kart">
      <div class="kart-baslik">
        ${ikon("liste", 17)}<span>Alışveriş listesi</span>
        <span class="sag">${liste.length} ürün${
          liste.length ? ` · ${Object.keys(S.alinanlar).filter((k) => liste.some((l) => l.id === k)).length} alındı` : ""}</span>
      </div>
      ${liste.length ? satirlar : `<div class="bos-durum" style="padding:14px">Liste boş.</div>`}
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="btn kucuk" data-urun-ekle style="flex:1 1 46%">+ Ürün ekle</button>
        <button class="btn kucuk" data-fiyat-duzenle style="flex:1 1 46%">Fiyatları düzenle</button>
        ${liste.length ? `<button class="btn kucuk hayalet blok" data-liste-sifirla>İşaretleri temizle</button>` : ""}
      </div>
    </div>

    <div class="kart">
      <div class="kart-baslik">${ikon("ayar", 17)}<span>Ayarlar & yedek</span></div>
      <div class="ayar-satir">
        <div class="as-orta">
          <div class="as-ad">Haftalık limit</div>
          <div class="as-not">Bütçe çubuğu buna göre dolar</div>
        </div>
        <input class="sayi-giris" id="ayar-limit" type="number" min="0" step="50" value="${S.butceLimit || 0}">
      </div>
      <div class="ayar-satir">
        <div class="as-orta">
          <div class="as-ad">Tema</div>
          <div class="as-not">Şu an: ${{ oto: "sistem", acik: "açık", koyu: "koyu" }[S.tema || "oto"]}</div>
        </div>
        <div class="cipler">
          ${[["oto","Oto"],["acik","Açık"],["koyu","Koyu"]].map(
            ([v, ad]) => `<button class="cip ${(S.tema || "oto") === v ? "secili" : ""}" data-tema="${v}">${ad}</button>`
          ).join("")}
        </div>
      </div>
      <div class="ayar-satir">
        <div class="as-orta">
          <div class="as-ad">Verini yedekle</div>
          <div class="as-not">Dolabın, planın ve fiyatların tek dosyada</div>
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn kucuk" data-yedek-al style="flex:1">Yedek al</button>
        <button class="btn kucuk" data-yedek-yukle style="flex:1">Geri yükle</button>
      </div>
      <button class="btn kucuk hayalet blok" data-sifirla style="margin-top:9px;color:var(--tehlike)">
        Her şeyi sıfırla
      </button>
    </div>
  `;
}

function ekranMarketBagla(kok) {
  /* kıyas çubuklarını doldur */
  requestAnimationFrame(() => {
    $$(".mk-dolgu", kok).forEach((d) => { d.style.width = (d.dataset.oran || 0) + "%"; });
  });

  /* en ucuz market bulunduğunda kıvılcım (bir kez) */
  const liste = alisverisListesi();

  $$("[data-market-sec]", kok).forEach((c) =>
    c.addEventListener("click", () => {
      const id = c.dataset.marketSec;
      const i = S.secilenMarketler.indexOf(id);
      if (i >= 0) {
        if (S.secilenMarketler.length <= 1) { toast("En az bir market seçili kalmalı", "uyari"); return; }
        S.secilenMarketler.splice(i, 1);
        if (marketGorunum === id) marketGorunum = "karisik";
      } else {
        S.secilenMarketler.push(id);
      }
      kaydet();
      ekranYenile("market"); ekranYenile("hafta");
    })
  );

  $$("[data-gorunum]", kok).forEach((s) =>
    s.addEventListener("click", () => {
      marketGorunum = s.dataset.gorunum;
      ekranYenile("market");
    })
  );

  $$("[data-isaretle]", kok).forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.dataset.isaretle;
      if (S.alinanlar[id]) delete S.alinanlar[id];
      else S.alinanlar[id] = true;
      kaydet();
      const satir = b.closest(".liste-satir");
      satir.classList.toggle("alindi", !!S.alinanlar[id]);
      b.innerHTML = S.alinanlar[id] ? ikon("tik", 12) : "";
    })
  );

  const sif = $("[data-liste-sifirla]", kok);
  if (sif) sif.addEventListener("click", () => {
    S.alinanlar = {}; kaydet();
    toast("İşaretler temizlendi", "tik");
    ekranYenile("market");
  });

  $$("[data-fiyat-duzenle]", kok).forEach((b) =>
    b.addEventListener("click", fiyatPaneli)
  );

  const ue = $("[data-urun-ekle]", kok);
  if (ue) ue.addEventListener("click", listeyeUrunEkle);

  const lim = $("#ayar-limit", kok);
  if (lim) lim.addEventListener("change", () => {
    const v = Number(lim.value);
    S.butceLimit = Number.isFinite(v) && v >= 0 ? v : 0;
    kaydet(); toast("Limit kaydedildi", "para");
    ekranYenile("hafta");
  });

  $$("[data-tema]", kok).forEach((c) =>
    c.addEventListener("click", () => {
      S.tema = c.dataset.tema; kaydet();
      temaUygula();
      ekranYenile("market");
    })
  );

  const ya = $("[data-yedek-al]", kok);
  if (ya) ya.addEventListener("click", yedekIndir);
  const yy = $("[data-yedek-yukle]", kok);
  if (yy) yy.addEventListener("click", yedekSec);

  const sf = $("[data-sifirla]", kok);
  if (sf) sf.addEventListener("click", () => {
    const p = panelAc({
      baslik: "Her şeyi sıfırla?",
      altYazi: "Bu geri alınamaz",
      govde: `
        <div style="font-size:14.5px;font-weight:600;color:var(--metin-2);margin-bottom:16px">
          Dolabındaki malzemeler, cihazların, haftalık planın ve girdiğin bütün fiyatlar
          silinir; uygulama ilk günkü haline döner.
        </div>
        <button class="btn blok" data-kapat style="margin-bottom:9px">Vazgeç</button>
        <button class="btn blok" data-onay style="background:var(--tehlike);color:#fff">
          Evet, sıfırla
        </button>`,
    });
    $("[data-onay]", p.kat).addEventListener("click", () => {
      sifirla(); p.kapat();
      toast("Sıfırlandı", "tik");
      temaUygula(); hepsiniYenile(); sekmeyeGit("mutfak");
    });
  });
}

/* ---------------- Listeye ürün ekle ---------------- */

function listeyeUrunEkle() {
  const gruplar = Object.keys(YERLER);
  const p = panelAc({
    baslik: "Listeye ürün ekle",
    altYazi: "Plan dışında almak istediklerin",
    govde: gruplar.map((y) => {
      const mlz = yerdekiMalzemeler(y);
      if (!mlz.length) return "";
      return `
        <div class="td-bolum">
          <h4>${kacar(YERLER[y].ad)}</h4>
          <div class="cipler">
            ${mlz.map((i) => `
              <button class="cip" data-listeye="${i.id}">
                ${kacar(i.ad)}${S.ekListe[i.id] ? ` ×${S.ekListe[i.id]}` : ""}
              </button>`).join("")}
          </div>
        </div>`;
    }).join(""),
  });

  $$("[data-listeye]", p.kat).forEach((c) =>
    c.addEventListener("click", () => {
      const id = c.dataset.listeye;
      S.ekListe[id] = (S.ekListe[id] || 0) + 1;
      kaydet();
      c.innerHTML = `${kacar(ING_BY_ID[id].ad)} ×${S.ekListe[id]}`;
      c.classList.add("secili");
      toast(`${ING_BY_ID[id].ad} eklendi`, "market");
      ekranYenile("market"); ekranYenile("hafta"); sekmeNoktaGuncelle();
    })
  );
}

/* ---------------- Fiyat düzenleme ---------------- */

function fiyatPaneli() {
  const liste = alisverisListesi();
  const oncelikli = new Set(liste.map((s) => s.id));
  /* listede olanlar üstte, sonra kalanlar */
  const sirali = INGREDIENTS.slice().sort((a, b) => {
    const pa = oncelikli.has(a.id) ? 0 : 1, pb = oncelikli.has(b.id) ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return a.ad.localeCompare(b.ad, "tr");
  });
  const marketler = MARKETS.filter((m) => S.secilenMarketler.includes(m.id));

  const p = panelAc({
    baslik: "Fiyatları güncelle",
    altYazi: "Markette gördüğün fiyatı yaz — boş bırakırsan 'bulunmuyor' sayılır",
    govde: `
      <div style="font-size:12.5px;font-weight:700;color:var(--metin-2);margin-bottom:10px">
        Listendeki ${liste.length} ürün en üstte. Sarı kutular 3 haftadan eski.
      </div>
      <div class="fiyat-tablo">
        <table>
          <thead>
            <tr>
              <th>Ürün</th>
              ${marketler.map((m) => `<th style="color:${m.renk}">${kacar(m.ad)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${sirali.map((ing) => `
              <tr>
                <td>${kacar(ing.ad)}
                  <span style="display:block;font-size:10px;color:var(--metin-2)">${ing.birim} başına</span>
                </td>
                ${marketler.map((m) => {
                  const f = fiyatAl(ing.id, m.id);
                  const eski = gunFarki(fiyatTarihi(ing.id, m.id)) > 21;
                  return `<td><input type="number" inputmode="decimal" step="0.01" min="0"
                            class="${eski ? "eski" : ""}"
                            data-f="${ing.id}|${m.id}"
                            value="${f === null ? "" : f}"
                            placeholder="yok"></td>`;
                }).join("")}
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`,
  });

  $$("[data-f]", p.kat).forEach((inp) =>
    inp.addEventListener("change", () => {
      const [ing, mk] = inp.dataset.f.split("|");
      fiyatYaz(ing, mk, inp.value);
      inp.classList.remove("eski");
      ekranYenile("market"); ekranYenile("hafta");
    })
  );
}

/* ---------------- Yedek ---------------- */

function yedekIndir() {
  const veri = yedekAl();
  const tarih = gunStr();
  const blob = new Blob([veri], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mutfak-yedek-${tarih}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast("Yedek indirildi", "tik");
}

function yedekSec() {
  const inp = document.createElement("input");
  inp.type = "file";
  inp.accept = "application/json,.json";
  inp.addEventListener("change", () => {
    const dosya = inp.files && inp.files[0];
    if (!dosya) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        yedekYukle(String(fr.result));
        temaUygula();
        hepsiniYenile();
        toast("Yedek geri yüklendi", "tik");
        sekmeyeGit("mutfak");
      } catch (e) {
        toast("Dosya okunamadı", "uyari");
      }
    };
    fr.readAsText(dosya);
  });
  inp.click();
}
