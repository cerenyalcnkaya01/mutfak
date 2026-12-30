/* ============================================================
   MUTFAK — "Hafta" ekranı
   7 günlük yemek planı + haftalık bütçe çubuğu
   ============================================================ */

function butceHesap() {
  const liste = alisverisListesi();
  const karisik = karisikSepet(liste);
  const tekler = sepetToplamlari(liste);
  const tamTekler = tekler.filter((t) => t.bulunmayan.length === 0);
  return {
    liste,
    karisik,
    tekler,
    enIyiTek: tamTekler[0] || tekler[0] || null,
    tutar: karisik.toplam,
  };
}

/* O günün planındaki yemeklerin kişi başı kalorileri toplamı */
function gunKalori(i) {
  return (S.hafta[i] || []).reduce((t, rid) => {
    const r = tarifAl(rid);
    return r ? t + tarifKalori(r).kisiBasi : t;
  }, 0);
}

function haftaKalori() {
  const gunler = GUNLER.map((_, i) => gunKalori(i));
  const dolu = gunler.filter((x) => x > 0);
  return {
    gunler,
    ortalama: dolu.length ? Math.round(dolu.reduce((a, b) => a + b, 0) / dolu.length) : 0,
    doluGun: dolu.length,
    enYuksek: Math.max(1, ...gunler),
  };
}

function bugunIndeksi() {
  const basi = new Date(S.haftaBasi + "T00:00:00");
  const fark = Math.floor((Date.now() - basi.getTime()) / 86400000);
  return fark >= 0 && fark < 7 ? fark : -1;
}

function ekranHafta() {
  const h = butceHesap();
  const limit = S.butceLimit || 0;
  const oran = limit > 0 ? Math.min(100, (h.tutar / limit) * 100) : 0;
  const barSinif = oran >= 100 ? "asti" : oran >= 75 ? "orta" : "";
  const basi = new Date(S.haftaBasi + "T00:00:00");
  const bugun = bugunIndeksi();
  const ogun = planToplamOgun();
  const kh = haftaKalori();
  const hedef = S.kaloriHedef || 2000;
  const kOran = hedef > 0 ? Math.min(100, Math.round((kh.ortalama / hedef) * 100)) : 0;
  const kBarSinif = kOran >= 100 ? "asti" : kOran >= 85 ? "orta" : "";

  const gunler = GUNLER.map((g, i) => {
    const t = new Date(basi); t.setDate(t.getDate() + i);
    const yemekler = S.hafta[i] || [];
    return `
      <div class="gun-kart ${i === bugun ? "bugun" : ""}">
        <div class="gun-bas">
          <span>${GUN_KISA[i]}</span>
          <span>${g}</span>
          ${i === bugun ? `<span class="rozet kirmizi" style="font-size:9.5px">bugün</span>` : ""}
          <span class="gun-tarih">${gunKalori(i) ? `${gunKalori(i).toLocaleString("tr-TR")} kcal · ` : ""}${t.getDate()}.${String(t.getMonth() + 1).padStart(2, "0")}</span>
        </div>
        <div class="gun-ogunler">
          ${yemekler.map((rid, idx) => {
            const r = tarifAl(rid);
            if (!r) return "";
            const d = tarifDurumu(r);
            return `
              <div class="ogun" style="animation-delay:${idx * 50}ms">
                ${tarifGorsel(r)}
                <span class="o-ad">${kacar(r.ad)}
                  ${d.yapilabilir
                    ? `<span style="display:block;font-size:11px;font-weight:700;color:var(--olumlu)">malzemesi tam · ${tarifKalori(r).kisiBasi} kcal</span>`
                    : `<span style="display:block;font-size:11px;font-weight:700;color:var(--metin-2)">${d.eksik.length} malzeme alınacak · ${tarifKalori(r).kisiBasi} kcal</span>`}
                </span>
                <button class="o-sil" data-sil="${i}|${idx}" aria-label="Çıkar">${ikon("kapat", 11)}</button>
              </div>`;
          }).join("")}
          <button class="gun-ekle" data-ekle-gun="${i}">+ yemek ekle</button>
        </div>
      </div>`;
  }).join("");

  return `
    <div class="kart butce-kart">
      <div class="kart-baslik">
        ${ikon("para", 17)}<span>Bu haftanın market tahmini</span>
        <span class="sag">${ogun} öğün planlı</span>
      </div>
      <div class="butce-ust">
        <span class="butce-tutar" id="butce-sayac" data-deger="0">0 ₺</span>
        <span class="butce-limit">/ ${tlKisaHTML(limit)} limit</span>
      </div>
      <div class="butce-bar-dis ${barSinif}" id="butce-bar">
        <div class="butce-bar-ic" id="butce-bar-ic"></div>
      </div>
      <div class="butce-alt">
        <span>${oran >= 100
          ? `Limiti ${tlKisa(h.tutar - limit)} aştın`
          : `${tlKisa(limit - h.tutar)} payın kaldı`}</span>
      </div>
      <div style="font-size:12px;font-weight:700;color:var(--metin-2);margin-top:8px">
        ${h.liste.length
          ? `En ucuz kombinasyon ile. ${h.enIyiTek
              ? `Tek markette en ucuz: <b>${kacar(h.enIyiTek.market.ad)}</b> ${tlHTML(h.enIyiTek.toplam)}`
              : ""}`
          : "Plana yemek ekledikçe burada tahmin oluşur."}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn kucuk" data-limit-degistir style="flex:1">Limiti değiştir</button>
        <button class="btn kucuk birincil" data-git="market" style="flex:1">Market listesi</button>
      </div>
    </div>

    <div class="kart">
      <div class="kart-baslik">
        ${ikon("kalori", 17)}<span>Günlük kalori</span>
        <span class="sag">${kh.doluGun ? `${kh.doluGun} gün planlı` : "plan yok"}</span>
      </div>
      <div class="butce-ust">
        <span class="butce-tutar">${kh.ortalama ? kh.ortalama.toLocaleString("tr-TR") : 0}</span>
        <span class="butce-limit">/ ${hedef.toLocaleString("tr-TR")} kcal hedef</span>
      </div>
      <div class="butce-bar-dis ${kBarSinif}">
        <div class="butce-bar-ic" style="width:${kOran}%"></div>
      </div>
      <div class="butce-alt">
        <span>${!kh.doluGun
          ? "Plana yemek ekledikçe günlük ortalaman burada çıkar."
          : kh.ortalama > hedef
            ? `Günlük ortalaman hedefin <b>${(kh.ortalama - hedef).toLocaleString("tr-TR")} kcal</b> üstünde`
            : `Günlük ortalaman hedefin <b>${(hedef - kh.ortalama).toLocaleString("tr-TR")} kcal</b> altında`}</span>
      </div>

      <div class="kal-gunler">
        ${GUNLER.map((g, i) => {
          const k = kh.gunler[i];
          const y = Math.round((k / kh.enYuksek) * 100);
          const asti = hedef > 0 && k > hedef;
          return `
            <div class="kal-gun ${i === bugun ? "bugun" : ""}" title="${g}: ${k ? k + " kcal" : "boş"}">
              <div class="kal-cubuk-dis">
                <div class="kal-cubuk ${asti ? "asti" : ""}" style="height:${k ? Math.max(6, y) : 0}%"></div>
              </div>
              <span class="kal-gun-ad">${GUN_KISA[i]}</span>
              <span class="kal-gun-sayi">${k ? Math.round(k / 100) / 10 : "–"}</span>
            </div>`;
        }).join("")}
      </div>
      <div class="butce-not" style="margin:10px 0 0">
        Kişi başı bir porsiyon üzerinden, malzemelerin yaklaşık değerleriyle hesaplanır.
      </div>
      <div style="display:flex;gap:8px;margin-top:11px">
        <button class="btn kucuk" data-kalori-hedef style="flex:1">Hedefi değiştir</button>
      </div>
    </div>

    ${ogun === 0 ? `
    <div class="kart">
      <div class="kart-baslik">${ikon("sef", 17)}<span>Hızlı başlangıç</span></div>
      <div style="font-size:13.5px;font-weight:600;color:var(--metin-2);margin-bottom:11px">
        Dolabındaki malzemelerle yapabileceğin yemeklerden haftayı doldurayım mı?
      </div>
      <button class="btn yesil blok" data-otomatik-doldur>Haftayı benim için doldur</button>
    </div>` : ""}

    <div class="kart-baslik" style="margin:4px 2px 10px;font-size:16px">
      ${ikon("hafta", 17)}<span>${basi.getDate()}.${basi.getMonth() + 1} haftası</span>
      ${ogun ? `<span class="sag" data-hafta-temizle style="cursor:pointer;text-decoration:underline">temizle</span>` : ""}
    </div>

    <div class="gun-listesi">${gunler}</div>
  `;
}

function ekranHaftaBagla(kok) {
  const h = butceHesap();
  const limit = S.butceLimit || 0;
  const oran = limit > 0 ? Math.min(100, (h.tutar / limit) * 100) : 0;

  const sayac = $("#butce-sayac", kok);
  if (sayac) sayiCanlandir(sayac, h.tutar, tlKisa, 900);
  const bar = $("#butce-bar-ic", kok);
  if (bar) requestAnimationFrame(() => { bar.style.width = oran + "%"; });

  $$("[data-sil]", kok).forEach((b) =>
    b.addEventListener("click", () => {
      const [g, idx] = b.dataset.sil.split("|").map(Number);
      const ad = tarifAl((S.hafta[g] || [])[idx])?.ad || "Yemek";
      gundenCikar(g, idx);
      toast(`${ad} plandan çıkarıldı`, "kapat");
      ekranYenile("hafta"); ekranYenile("market"); sekmeNoktaGuncelle();
    })
  );

  $$("[data-ekle-gun]", kok).forEach((b) =>
    b.addEventListener("click", () => tarifSecPaneli(Number(b.dataset.ekleGun)))
  );

  const lim = $("[data-limit-degistir]", kok);
  if (lim) lim.addEventListener("click", limitPaneli);

  const kal = $("[data-kalori-hedef]", kok);
  if (kal) kal.addEventListener("click", kaloriHedefPaneli);

  const dold = $("[data-otomatik-doldur]", kok);
  if (dold) dold.addEventListener("click", otomatikDoldur);

  const tem = $("[data-hafta-temizle]", kok);
  if (tem) tem.addEventListener("click", () => {
    S.hafta = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    kaydet();
    toast("Hafta temizlendi", "tik");
    ekranYenile("hafta"); ekranYenile("market"); sekmeNoktaGuncelle();
  });

  $$("[data-git]", kok).forEach((b) =>
    b.addEventListener("click", () => sekmeyeGit(b.dataset.git))
  );
}

/* ---------------- Güne tarif seç ---------------- */

function tarifSecPaneli(gun) {
  const yapilabilir = tumTarifler().filter((r) => tarifDurumu(r).yapilabilir);
  const digerleri = tumTarifler().filter((r) => !tarifDurumu(r).yapilabilir);

  const satir = (r) => {
    const d = tarifDurumu(r);
    return `
      <div class="mlz-satir" data-sec="${r.id}">
        <span class="mlz-nokta" style="--renk:var(--olumlu)"></span>
        <span class="mlz-ad">${kacar(r.ad)}
          <span class="mlz-not">${r.sure} dk · ${
            d.yapilabilir ? "malzemesi tam"
            : d.eksikCihaz.length ? EQ_BY_ID[d.eksikCihaz[0]].ad + " gerekiyor"
            : d.eksik.length + " malzeme alınacak"}</span>
        </span>
        <span class="btn kucuk ${d.yapilabilir ? "yesil" : ""}">Ekle</span>
      </div>`;
  };

  const p = panelAc({
    baslik: `${GUNLER[gun]} için yemek`,
    altYazi: "Önce dolabınla yapabileceklerin",
    govde: `
      ${yapilabilir.length ? `
        <div class="td-bolum">
          <h4>Şimdi yapabilirsin (${yapilabilir.length})</h4>
          <div class="mlz-liste">${yapilabilir.map(satir).join("")}</div>
        </div>` : ""}
      <div class="td-bolum">
        <h4>Diğer tarifler (${digerleri.length})</h4>
        <div class="mlz-liste">${digerleri.map(satir).join("")}</div>
      </div>`,
  });

  $$("[data-sec]", p.kat).forEach((s) =>
    s.addEventListener("click", () => {
      gunePlanEkle(gun, s.dataset.sec);
      toast(`${tarifAl(s.dataset.sec).ad} → ${GUNLER[gun]}`, "hafta");
      p.kapat();
      ekranYenile("hafta"); ekranYenile("market"); sekmeNoktaGuncelle();
    })
  );
}

/* ---------------- Bütçe limiti ---------------- */

function limitPaneli() {
  const p = panelAc({
    baslik: "Haftalık market limiti",
    altYazi: "Bu haftaya ayırdığın para",
    govde: `
      <div style="padding:6px 0 14px">
        <input id="limit-giris" class="sayi-giris" type="number" inputmode="numeric"
               min="0" step="50" value="${S.butceLimit || 0}"
               style="width:100%;text-align:center;font-size:30px;padding:16px">
      </div>
      <div class="cipler" style="justify-content:center;margin-bottom:16px">
        ${[1000, 1500, 2000, 2500, 3000, 4000].map(
          (v) => `<button class="cip" data-hazir="${v}">${tlKisaHTML(v)}</button>`
        ).join("")}
      </div>
      <button class="btn birincil blok" data-kaydet-limit>Kaydet</button>`,
  });

  const giris = $("#limit-giris", p.kat);
  $$("[data-hazir]", p.kat).forEach((c) =>
    c.addEventListener("click", () => { giris.value = c.dataset.hazir; })
  );
  $("[data-kaydet-limit]", p.kat).addEventListener("click", () => {
    const v = Number(giris.value);
    S.butceLimit = Number.isFinite(v) && v >= 0 ? v : 0;
    kaydet();
    toast("Limit güncellendi", "para");
    p.kapat();
    ekranYenile("hafta");
  });
}

/* ---------------- Haftayı otomatik doldur ---------------- */

function otomatikDoldur() {
  const havuz = tumTarifler().filter((r) => tarifDurumu(r).yapilabilir);
  const yedek = tumTarifler().filter((r) => tarifDurumu(r).yakin);
  const kaynak = havuz.length >= 4 ? havuz : havuz.concat(yedek);

  if (!kaynak.length) {
    toast("Önce dolabına birkaç malzeme ekle", "uyari");
    sekmeyeGit("mutfak");
    return;
  }

  const karisik = kaynak.slice().sort(() => Math.random() - 0.5);
  for (let g = 0; g < 7; g++) {
    S.hafta[g] = [karisik[g % karisik.length].id];
  }
  kaydet();
  toast("Hafta dolduruldu — beğenmediğini değiştir", "tik");
  ekranYenile("hafta"); ekranYenile("market"); sekmeNoktaGuncelle();
}

function kaloriHedefPaneli() {
  const p = panelAc({
    baslik: "Günlük kalori hedefi",
    altYazi: "Bir günde almayı hedeflediğin kalori",
    govde: `
      <div style="padding:6px 0 14px">
        <input id="kal-giris" class="sayi-giris" type="number" inputmode="numeric"
               min="800" max="6000" step="50" value="${S.kaloriHedef || 2000}"
               style="width:100%;text-align:center;font-size:30px;padding:16px">
      </div>
      <div class="cipler" style="justify-content:center;margin-bottom:16px">
        ${[1500, 1800, 2000, 2200, 2500, 3000].map(
          (v) => `<button class="cip" data-hazir-kal="${v}">${v.toLocaleString("tr-TR")}</button>`
        ).join("")}
      </div>
      <div class="butce-not" style="margin:0 0 14px">
        Yetişkin bir kişi için kabaca 2.000 kcal esas alınır; yaşına, boyuna ve
        hareketine göre değişir. Buradaki sayılar fikir vermek içindir, diyet önerisi değildir.
      </div>
      <button class="btn birincil blok" data-kaydet-kal>Kaydet</button>`,
  });

  const giris = $("#kal-giris", p.kat);
  $$("[data-hazir-kal]", p.kat).forEach((c) =>
    c.addEventListener("click", () => { giris.value = c.dataset.hazirKal; })
  );
  $("[data-kaydet-kal]", p.kat).addEventListener("click", () => {
    const v = Number(giris.value);
    S.kaloriHedef = Number.isFinite(v) && v >= 500 ? Math.round(v) : 2000;
    kaydet();
    toast("Kalori hedefi güncellendi", "kalori");
    p.kapat();
    ekranYenile("hafta");
  });
}
