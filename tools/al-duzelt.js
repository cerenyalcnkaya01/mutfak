/* tools/al-duzelt.js
   Tariflerdeki `al` (satış biriminden tüketilen pay) değerlerini
   `miktar` metniyle tutarlı hale getirir.

   Kural:
     kg satılan ürün, miktar "200 g"   → al 0.2
     kg satılan ürün, miktar "1,5 kg"  → al 1.5
     adet satılan ürün, miktar "4 adet"→ al 4
     yumurta özel: 10'luk viyol satılır → "3 adet" → al 0.3

   Sadece yukarıdaki kalıba uyan ve mevcut değeri açıkça tutarsız
   olan satırlara dokunur; "1 su bardağı" gibi ölçüler elden geçmez.
*/
const fs = require("fs");
const path = require("path");

const KOK = path.join(__dirname, "..");
const VERI = ["data.js", "data-extra.js", "data-tarifler.js", "data-kalori.js", "data-dunya.js"]
  .map((f) => path.join(KOK, "www", "js", f));

/* Malzeme birimlerini öğren */
let src = "";
for (const f of VERI) src += fs.readFileSync(f, "utf8") + "\n";
fs.writeFileSync(path.join(process.env.TEMP || ".", "al-veri.js"), src + "\nmodule.exports={ING_BY_ID};");
const { ING_BY_ID } = require(path.join(process.env.TEMP || ".", "al-veri.js"));

const SATIR = /\{\s*id:\s*"([a-z0-9]+)"\s*,\s*miktar:\s*"([^"]*)"\s*,\s*al:\s*([\d.]+)\s*\}/g;

function beklenen(id, miktar) {
  const ing = ING_BY_ID[id];
  if (!ing) return null;
  const g = /(\d+)\s*g\b/.exec(miktar);
  const kg = /([\d,]+)\s*kg\b/.exec(miktar);
  const adet = /(\d+)\s*adet/.exec(miktar);
  if (id === "yumurta") return adet ? +adet[1] / 10 : null;   // 10'luk viyol
  if (ing.birim === "kg") {
    if (g) return +g[1] / 1000;
    if (kg) return +kg[1].replace(",", ".");
    return null;
  }
  if (ing.birim === "adet" && adet) return +adet[1];
  return null;
}

let toplam = 0;
for (const dosya of VERI) {
  let metin = fs.readFileSync(dosya, "utf8");
  let sayac = 0;
  metin = metin.replace(SATIR, (tam, id, miktar, al) => {
    const b = beklenen(id, miktar);
    if (b == null) return tam;
    const oran = Number(al) / b;
    if (oran >= 0.45 && oran <= 2.2) return tam;            // makul, dokunma
    sayac++;
    const yeni = Math.round(b * 1000) / 1000;
    return `{id:"${id}",miktar:"${miktar}",al:${yeni}}`;
  });
  if (sayac) {
    fs.writeFileSync(dosya, metin);
    console.log(path.basename(dosya) + ": " + sayac + " düzeltme");
    toplam += sayac;
  }
}
console.log("toplam " + toplam + " düzeltme");
