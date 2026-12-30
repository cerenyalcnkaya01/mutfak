/* Uygulama ikonunu sıfırdan PNG olarak üretir (dış kütüphane yok).
   Kullanım: node tools/ikon.js
   Çıktı: www/img/icon-*.png ve (varsa) android mipmap klasörleri */

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

/* ---------- küçük PNG yazıcı ---------- */
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = c ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function parca(tip, veri) {
  const uzunluk = Buffer.alloc(4);
  uzunluk.writeUInt32BE(veri.length);
  const govde = Buffer.concat([Buffer.from(tip, "ascii"), veri]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(govde));
  return Buffer.concat([uzunluk, govde, crc]);
}
function pngYaz(gen, yuk, pikseller) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(gen, 0);
  ihdr.writeUInt32BE(yuk, 4);
  ihdr[8] = 8;    // bit derinliği
  ihdr[9] = 6;    // RGBA
  const satirlar = Buffer.alloc((gen * 4 + 1) * yuk);
  for (let y = 0; y < yuk; y++) {
    satirlar[y * (gen * 4 + 1)] = 0;
    pikseller.copy(satirlar, y * (gen * 4 + 1) + 1, y * gen * 4, (y + 1) * gen * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    parca("IHDR", ihdr),
    parca("IDAT", zlib.deflateSync(satirlar, { level: 9 })),
    parca("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------- çizim ---------- */
const RENK = {
  cizgi:   [0x2b, 0x1d, 0x16, 255],
  sari:    [0xff, 0xc5, 0x3d, 255],
  domates: [0xff, 0x5b, 0x3a, 255],
  beyaz:   [0xff, 0xfb, 0xf3, 255],
  celik:   [0xd8, 0xde, 0xe4, 255],
  yesil:   [0x2f, 0xbf, 0x71, 255],
  seffaf:  [0, 0, 0, 0],
};

function tuval(boyut) {
  const p = Buffer.alloc(boyut * boyut * 4);
  return {
    boyut, p,
    koy(x, y, renk) {
      if (x < 0 || y < 0 || x >= boyut || y >= boyut) return;
      const i = (y * boyut + x) * 4;
      const a = renk[3] / 255;
      if (a >= 1) { p[i] = renk[0]; p[i+1] = renk[1]; p[i+2] = renk[2]; p[i+3] = 255; return; }
      p[i]   = Math.round(renk[0] * a + p[i]   * (1 - a));
      p[i+1] = Math.round(renk[1] * a + p[i+1] * (1 - a));
      p[i+2] = Math.round(renk[2] * a + p[i+2] * (1 - a));
      p[i+3] = Math.max(p[i+3], renk[3]);
    },
  };
}

/* kenar yumuşatmalı dolgu: her piksel için 3x3 örnekleme */
function doldur(t, testi, renk) {
  const n = 3;
  for (let y = 0; y < t.boyut; y++) {
    for (let x = 0; x < t.boyut; x++) {
      let sayim = 0;
      for (let sy = 0; sy < n; sy++)
        for (let sx = 0; sx < n; sx++)
          if (testi(x + (sx + 0.5) / n, y + (sy + 0.5) / n)) sayim++;
      if (!sayim) continue;
      const a = sayim / (n * n);
      t.koy(x, y, [renk[0], renk[1], renk[2], Math.round(renk[3] * a)]);
    }
  }
}

const yuvarlakKare = (x0, y0, x1, y1, r) => (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const kx = Math.min(Math.max(x, x0 + r), x1 - r);
  const ky = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - kx) ** 2 + (y - ky) ** 2 <= r * r + 0.0001 ||
         (x >= x0 + r && x <= x1 - r) || (y >= y0 + r && y <= y1 - r);
};
const daire = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

function ikonCiz(boyut, { seffafZemin = false } = {}) {
  const t = tuval(boyut);
  const b = (k) => k * boyut;   // oransal yardımcı

  if (!seffafZemin) {
    /* zemin: yuvarlatılmış sarı kare */
    doldur(t, yuvarlakKare(0, 0, boyut - 1, boyut - 1, b(0.22)), RENK.sari);
    /* alt yarıda sıcak turuncu bant */
    doldur(t, (x, y) =>
      yuvarlakKare(0, 0, boyut - 1, boyut - 1, b(0.22))(x, y) && y > b(0.54),
      [0xff, 0x9f, 0x2b, 255]);
  }

  /* tencere gövdesi — önce koyu kontur, üstüne beyaz */
  const govdeK = yuvarlakKare(b(0.20), b(0.44), b(0.80), b(0.80), b(0.11));
  const govde  = yuvarlakKare(b(0.235), b(0.475), b(0.765), b(0.765), b(0.095));
  doldur(t, govdeK, RENK.cizgi);
  doldur(t, govde, RENK.domates);

  /* tencere parlaklığı */
  doldur(t, (x, y) => govde(x, y) && x < b(0.37) && y < b(0.70),
    [0xff, 0x8a, 0x6b, 150]);

  /* kulplar */
  doldur(t, yuvarlakKare(b(0.08), b(0.52), b(0.23), b(0.60), b(0.04)), RENK.cizgi);
  doldur(t, yuvarlakKare(b(0.77), b(0.52), b(0.92), b(0.60), b(0.04)), RENK.cizgi);

  /* kapak */
  doldur(t, yuvarlakKare(b(0.15), b(0.345), b(0.85), b(0.455), b(0.055)), RENK.cizgi);
  doldur(t, yuvarlakKare(b(0.18), b(0.375), b(0.82), b(0.43), b(0.028)), RENK.celik);

  /* kapak topuzu */
  doldur(t, daire(b(0.5), b(0.305), b(0.075)), RENK.cizgi);
  doldur(t, daire(b(0.5), b(0.305), b(0.05)), RENK.yesil);

  /* buhar: üç kısa çizgi */
  for (const [kx, ky, kh] of [[0.33, 0.13, 0.11], [0.5, 0.08, 0.13], [0.67, 0.13, 0.11]]) {
    doldur(t, yuvarlakKare(b(kx) - b(0.028), b(ky), b(kx) + b(0.028), b(ky + kh), b(0.028)),
      RENK.cizgi);
  }

  return pngYaz(boyut, boyut, t.p);
}

/* ---------- yaz ---------- */
function yaz(hedef, buf) {
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.writeFileSync(hedef, buf);
  console.log("  ✓", hedef, (buf.length / 1024).toFixed(1) + " KB");
}

console.log("İkonlar üretiliyor…");
for (const s of [192, 512]) yaz(`www/img/icon-${s}.png`, ikonCiz(s));
yaz("www/img/icon-maskable-512.png", ikonCiz(512));

/* Android mipmap klasörleri (Capacitor projesi varsa) */
const mip = {
  "mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96,
  "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192,
};
const resKok = "android/app/src/main/res";
if (fs.existsSync(resKok)) {
  for (const [klasor, s] of Object.entries(mip)) {
    const png = ikonCiz(s);
    yaz(path.join(resKok, klasor, "ic_launcher.png"), png);
    yaz(path.join(resKok, klasor, "ic_launcher_round.png"), png);
    yaz(path.join(resKok, klasor, "ic_launcher_foreground.png"), ikonCiz(s, { seffafZemin: true }));
  }
} else {
  console.log("  (android/ klasörü yok — mipmap atlandı)");
}
console.log("Bitti.");
