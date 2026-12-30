/* ============================================================
   MUTFAK — Veri katmanı
   Malzemeler, cihazlar, tarifler, marketler ve başlangıç fiyatları.
   Fiyatlar tahminî başlangıç değerleridir; uygulamadan güncellenir.
   ============================================================ */

const SEED_TARIH = "2026-12-09";

/* ---------- Marketler ---------- */
const MARKETS = [
  { id: "bim",     ad: "BİM",         renk: "#e4002b", kisa: "BİM",  carpan: 0.90 },
  { id: "a101",    ad: "A101",        renk: "#00539f", kisa: "A101", carpan: 0.93 },
  { id: "sok",     ad: "ŞOK",         renk: "#f7a700", kisa: "ŞOK",  carpan: 0.95 },
  /* Isparta zincirleri */
  { id: "iyas",    ad: "İyaş",        renk: "#1E7A3C", kisa: "İYAŞ", carpan: 0.97 },
  { id: "secen",   ad: "Seçen Gross", renk: "#C8102E", kisa: "SEÇEN",carpan: 0.99 },
  { id: "migros",  ad: "Migros",      renk: "#e3000f", kisa: "MGR",  carpan: 1.09 },
];

/* ---------- Saklama yerleri (mutfaktaki bölgeler) ---------- */
const YERLER = {
  buzdolabi_kapi:    { ad: "Buzdolabı kapağı", bolge: "buzdolabi" },
  buzdolabi_ust:     { ad: "Üst raf",          bolge: "buzdolabi" },
  buzdolabi_orta:    { ad: "Orta raf",         bolge: "buzdolabi" },
  buzdolabi_sebzelik:{ ad: "Sebzelik",         bolge: "buzdolabi" },
  dondurucu:         { ad: "Dondurucu",        bolge: "dondurucu" },
  kiler:             { ad: "Kiler dolabı",     bolge: "kiler" },
  baharat:           { ad: "Baharat rafı",     bolge: "baharat" },
  tezgah:            { ad: "Tezgah & sepet",   bolge: "tezgah" },
};

/* ---------- Kap tipleri: raftaki görünüm ---------- */
/* Her kap, SVG'de farklı bir şekille çizilir. */
const KAPLAR = [
  "karton", "sise", "kavanoz", "paket", "poset", "file",
  "tabak", "yumurtalik", "demet", "tane", "konserve", "bardak", "somun",
];

/* ---------- Malzemeler ----------
   birim: satın alma / fiyatlama birimi
   taban: TL cinsinden yaklaşık taban fiyat (birim başına)
*/
let INGREDIENTS = [
  /* --- Tezgah & sepet --- */
  { id:"sogan",      ad:"Soğan",            ikon:"🧅", yer:"tezgah", kap:"file",   birim:"kg",   taban:30 },
  { id:"sarimsak",   ad:"Sarımsak",         ikon:"🧄", yer:"tezgah", kap:"file",   birim:"adet", taban:20 },
  { id:"patates",    ad:"Patates",          ikon:"🥔", yer:"tezgah", kap:"file",   birim:"kg",   taban:32 },
  { id:"ekmek",      ad:"Ekmek",            ikon:"🍞", yer:"tezgah", kap:"somun",  birim:"adet", taban:15 },
  { id:"elma",       ad:"Elma",             ikon:"🍎", yer:"tezgah", kap:"tane",   birim:"kg",   taban:45 },
  { id:"muz",        ad:"Muz",              ikon:"🍌", yer:"tezgah", kap:"tane",   birim:"kg",   taban:85 },
  { id:"portakal",   ad:"Portakal",         ikon:"🍊", yer:"tezgah", kap:"tane",   birim:"kg",   taban:40 },
  { id:"limon",      ad:"Limon",            ikon:"🍋", yer:"tezgah", kap:"tane",   birim:"kg",   taban:50 },

  /* --- Buzdolabı: sebzelik --- */
  { id:"domates",    ad:"Domates",          ikon:"🍅", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:55 },
  { id:"salatalik",  ad:"Salatalık",        ikon:"🥒", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:50 },
  { id:"biber",      ad:"Yeşil Biber",      ikon:"🫑", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:70 },
  { id:"kirmizibiber",ad:"Kırmızı Biber",   ikon:"🌶️", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:80 },
  { id:"havuc",      ad:"Havuç",            ikon:"🥕", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:35 },
  { id:"patlican",   ad:"Patlıcan",         ikon:"🍆", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:60 },
  { id:"kabak",      ad:"Kabak",            ikon:"🎃", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:45 },
  { id:"mantar",     ad:"Mantar",           ikon:"🍄", yer:"buzdolabi_sebzelik", kap:"paket",birim:"kg", taban:120 },
  { id:"brokoli",    ad:"Brokoli",          ikon:"🥦", yer:"buzdolabi_sebzelik", kap:"tane", birim:"kg", taban:90 },
  { id:"marul",      ad:"Marul",            ikon:"🥬", yer:"buzdolabi_sebzelik", kap:"tane", birim:"adet", taban:25 },
  { id:"ispanak",    ad:"Ispanak",          ikon:"🍃", yer:"buzdolabi_sebzelik", kap:"demet",birim:"kg", taban:45 },
  { id:"maydanoz",   ad:"Maydanoz",         ikon:"🌿", yer:"buzdolabi_sebzelik", kap:"demet",birim:"demet", taban:15 },
  { id:"tazefasulye",ad:"Taze Fasulye",     ikon:"🫛", yer:"buzdolabi_sebzelik", kap:"poset",birim:"kg", taban:90 },

  /* --- Buzdolabı: orta raf (süt ürünleri) --- */
  { id:"yumurta",    ad:"Yumurta",          ikon:"🥚", yer:"buzdolabi_orta", kap:"yumurtalik", birim:"adet", taban:10 },
  { id:"sut",        ad:"Süt",              ikon:"🥛", yer:"buzdolabi_orta", kap:"karton", birim:"lt", taban:45 },
  { id:"yogurt",     ad:"Yoğurt",           ikon:"🍶", yer:"buzdolabi_orta", kap:"bardak", birim:"kg", taban:90 },
  { id:"beyazpeynir",ad:"Beyaz Peynir",     ikon:"🧀", yer:"buzdolabi_orta", kap:"tabak",  birim:"kg", taban:320 },
  { id:"kasar",      ad:"Kaşar Peyniri",    ikon:"🧈", yer:"buzdolabi_orta", kap:"tabak",  birim:"kg", taban:420 },
  { id:"tereyagi",   ad:"Tereyağı",         ikon:"🧈", yer:"buzdolabi_orta", kap:"paket",  birim:"kg", taban:600 },
  { id:"krema",      ad:"Krema",            ikon:"🥛", yer:"buzdolabi_orta", kap:"karton", birim:"adet", taban:60 },
  { id:"labne",      ad:"Labne",            ikon:"🧀", yer:"buzdolabi_orta", kap:"bardak", birim:"adet", taban:80 },

  /* --- Buzdolabı: üst raf (et & şarküteri) --- */
  { id:"tavukgogsu", ad:"Tavuk Göğsü",      ikon:"🍗", yer:"buzdolabi_ust", kap:"tabak", birim:"kg", taban:220 },
  { id:"tavukbut",   ad:"Tavuk But",        ikon:"🍗", yer:"buzdolabi_ust", kap:"tabak", birim:"kg", taban:180 },
  { id:"kiyma",      ad:"Kıyma",            ikon:"🥩", yer:"buzdolabi_ust", kap:"tabak", birim:"kg", taban:520 },
  { id:"kusbasi",    ad:"Kuşbaşı Et",       ikon:"🥩", yer:"buzdolabi_ust", kap:"tabak", birim:"kg", taban:650 },
  { id:"sucuk",      ad:"Sucuk",            ikon:"🌭", yer:"buzdolabi_ust", kap:"paket",birim:"kg", taban:480 },
  { id:"sosis",      ad:"Sosis",            ikon:"🌭", yer:"buzdolabi_ust", kap:"paket",birim:"paket", taban:90 },
  { id:"hamsi",      ad:"Hamsi",            ikon:"🐟", yer:"buzdolabi_ust", kap:"tabak",birim:"kg", taban:180 },

  /* --- Buzdolabı kapağı --- */
  { id:"meyvesuyu",  ad:"Meyve Suyu",       ikon:"🧃", yer:"buzdolabi_kapi", kap:"karton", birim:"lt", taban:50 },
  { id:"madensuyu",  ad:"Maden Suyu",       ikon:"💧", yer:"buzdolabi_kapi", kap:"sise",   birim:"adet", taban:15 },
  { id:"ketcap",     ad:"Ketçap",           ikon:"🍅", yer:"buzdolabi_kapi", kap:"sise",   birim:"adet", taban:55 },
  { id:"mayonez",    ad:"Mayonez",          ikon:"🥣", yer:"buzdolabi_kapi", kap:"sise",   birim:"adet", taban:60 },
  { id:"recel",      ad:"Reçel",            ikon:"🍓", yer:"buzdolabi_kapi", kap:"kavanoz",birim:"adet", taban:120 },
  { id:"zeytin",     ad:"Zeytin",           ikon:"🫒", yer:"buzdolabi_kapi", kap:"kavanoz",birim:"kg", taban:280 },
  { id:"tursu",      ad:"Turşu",            ikon:"🥒", yer:"buzdolabi_kapi", kap:"kavanoz",birim:"adet", taban:85 },

  /* --- Dondurucu --- */
  { id:"donmusbezelye", ad:"Donmuş Bezelye",   ikon:"🫛", yer:"dondurucu", kap:"poset", birim:"paket", taban:70 },
  { id:"donmussebze",   ad:"Donmuş Sebze",     ikon:"🥦", yer:"dondurucu", kap:"poset", birim:"paket", taban:80 },
  { id:"donmuspatates",ad:"Donmuş Patates",    ikon:"🍟", yer:"dondurucu", kap:"poset", birim:"paket", taban:120 },
  { id:"yufka",         ad:"Yufka",            ikon:"🫓", yer:"dondurucu", kap:"paket", birim:"paket", taban:45 },

  /* --- Kiler dolabı --- */
  { id:"makarna",    ad:"Makarna",          ikon:"🍝", yer:"kiler", kap:"paket",   birim:"paket", taban:32 },
  { id:"pirinc",     ad:"Pirinç",           ikon:"🍚", yer:"kiler", kap:"poset",   birim:"kg", taban:95 },
  { id:"bulgur",     ad:"Bulgur",           ikon:"🌾", yer:"kiler", kap:"poset",   birim:"kg", taban:70 },
  { id:"mercimek",   ad:"Kırmızı Mercimek", ikon:"🫘", yer:"kiler", kap:"poset",   birim:"kg", taban:110 },
  { id:"yesilmercimek",ad:"Yeşil Mercimek", ikon:"🫘", yer:"kiler", kap:"poset",   birim:"kg", taban:120 },
  { id:"nohut",      ad:"Nohut",            ikon:"🫘", yer:"kiler", kap:"poset",   birim:"kg", taban:130 },
  { id:"kurufasulye",ad:"Kuru Fasulye",     ikon:"🫘", yer:"kiler", kap:"poset",   birim:"kg", taban:140 },
  { id:"un",         ad:"Un",               ikon:"🌾", yer:"kiler", kap:"poset",   birim:"kg", taban:50 },
  { id:"seker",      ad:"Şeker",            ikon:"🍬", yer:"kiler", kap:"poset",   birim:"kg", taban:85 },
  { id:"irmik",      ad:"İrmik",            ikon:"🌾", yer:"kiler", kap:"paket",   birim:"kg", taban:60 },
  { id:"salca",      ad:"Domates Salçası",  ikon:"🥫", yer:"kiler", kap:"kavanoz", birim:"kg", taban:160 },
  { id:"zeytinyagi", ad:"Zeytinyağı",       ikon:"🫒", yer:"kiler", kap:"sise",    birim:"lt", taban:320 },
  { id:"aycicekyagi",ad:"Ayçiçek Yağı",     ikon:"🌻", yer:"kiler", kap:"sise",    birim:"lt", taban:110 },
  { id:"sirke",      ad:"Sirke",            ikon:"🧴", yer:"kiler", kap:"sise",    birim:"lt", taban:60 },
  { id:"tonbaligi",  ad:"Ton Balığı",       ikon:"🐟", yer:"kiler", kap:"konserve",birim:"adet", taban:90 },
  { id:"misir",      ad:"Mısır Konservesi", ikon:"🌽", yer:"kiler", kap:"konserve",birim:"adet", taban:55 },
  { id:"nohutkons",  ad:"Nohut Konservesi", ikon:"🫘", yer:"kiler", kap:"konserve",birim:"adet", taban:60 },
  { id:"tahin",      ad:"Tahin",            ikon:"🥜", yer:"kiler", kap:"kavanoz", birim:"adet", taban:180 },
  { id:"pekmez",     ad:"Pekmez",           ikon:"🍯", yer:"kiler", kap:"kavanoz", birim:"adet", taban:140 },
  { id:"bal",        ad:"Bal",              ikon:"🍯", yer:"kiler", kap:"kavanoz", birim:"kg", taban:450 },
  { id:"cay",        ad:"Çay",              ikon:"🍵", yer:"kiler", kap:"paket",   birim:"paket", taban:220 },
  { id:"kahve",      ad:"Kahve",            ikon:"☕", yer:"kiler", kap:"paket",   birim:"paket", taban:180 },
  { id:"maya",       ad:"İnstant Maya",     ikon:"🧁", yer:"kiler", kap:"paket",   birim:"paket", taban:15 },
  { id:"kabartmatozu",ad:"Kabartma Tozu",   ikon:"🧁", yer:"kiler", kap:"paket",   birim:"paket", taban:12 },
  { id:"vanilya",    ad:"Vanilya",          ikon:"🍦", yer:"kiler", kap:"paket",   birim:"paket", taban:12 },
  { id:"nisasta",    ad:"Nişasta",          ikon:"🌾", yer:"kiler", kap:"paket",   birim:"paket", taban:30 },
  { id:"cikolata",   ad:"Kakao",            ikon:"🍫", yer:"kiler", kap:"paket",   birim:"paket", taban:70 },

  /* --- Baharat rafı --- */
  { id:"tuz",        ad:"Tuz",              ikon:"🧂", yer:"baharat", kap:"kavanoz", birim:"kg", taban:25 },
  { id:"karabiber",  ad:"Karabiber",        ikon:"🧂", yer:"baharat", kap:"kavanoz", birim:"paket", taban:90 },
  { id:"pulbiber",   ad:"Pul Biber",        ikon:"🌶️", yer:"baharat", kap:"kavanoz", birim:"paket", taban:70 },
  { id:"kimyon",     ad:"Kimyon",           ikon:"🧂", yer:"baharat", kap:"kavanoz", birim:"paket", taban:70 },
  { id:"kekik",      ad:"Kekik",            ikon:"🌿", yer:"baharat", kap:"kavanoz", birim:"paket", taban:60 },
  { id:"nane",       ad:"Nane",             ikon:"🌿", yer:"baharat", kap:"kavanoz", birim:"paket", taban:60 },
  { id:"tarcin",     ad:"Tarçın",           ikon:"🪵", yer:"baharat", kap:"kavanoz", birim:"paket", taban:80 },
  { id:"sumak",      ad:"Sumak",            ikon:"🧂", yer:"baharat", kap:"kavanoz", birim:"paket", taban:70 },
  { id:"kirmizitoz", ad:"Toz Kırmızı Biber",ikon:"🌶️", yer:"baharat", kap:"kavanoz", birim:"paket", taban:70 },
  { id:"kari",       ad:"Köri",             ikon:"🧂", yer:"baharat", kap:"kavanoz", birim:"paket", taban:90 },
];

/* ---------- Satış ambalajı ----------
   Bir ürünün markette alınabilen en küçük miktarı (temel biriminde).
   Tarif 30 g tereyağı istiyorsa 1 kg değil, 250 g'lık paket alınır.
   Burada yazmayanlar için makul varsayılanlar kullanılır (store.js). */
const SATIS_BOYU = {
  tereyagi: 0.25, beyazpeynir: 0.5, kasar: 0.35, yogurt: 1, sut: 1,
  krema: 1, labne: 1,
  salca: 0.7, zeytin: 0.4, bal: 0.5, irmik: 0.5, tahin: 1, pekmez: 1,
  zeytinyagi: 1, aycicekyagi: 1, sirke: 0.5, tuz: 1,
  pirinc: 1, bulgur: 1, mercimek: 1, yesilmercimek: 1, nohut: 1,
  kurufasulye: 1, un: 1, seker: 1,
  kiyma: 0.25, kusbasi: 0.25, tavukgogsu: 0.4, tavukbut: 0.5,
  sucuk: 0.2, hamsi: 0.5, mantar: 0.25, ispanak: 0.5, tazefasulye: 0.5,
  brokoli: 0.4, patlican: 0.5, kabak: 0.5, domates: 0.5, salatalik: 0.5,
  biber: 0.25, kirmizibiber: 0.25, havuc: 0.5, patates: 1, sogan: 1,
  elma: 0.5, muz: 0.5, portakal: 1, limon: 0.3,
};

/* ---------- Cihazlar / ekipman ----------
   svg: mutfak sahnesinde hangi şekille çizilecek
   varsayilan: yeni kullanıcıda açık başlar
*/
const EQUIPMENT = [
  { id:"ocak",       ad:"Ocak",             svg:"ocak",       yer:"tezgah", varsayilan:true },
  { id:"tencere",    ad:"Tencere",          svg:"tencere",    yer:"tezgah", varsayilan:true },
  { id:"tava",       ad:"Tava",             svg:"tava",       yer:"tezgah", varsayilan:true },
  { id:"firin",      ad:"Fırın",            svg:"firin",      yer:"alt",    varsayilan:true },
  { id:"airfryer",   ad:"Airfryer",         svg:"airfryer",   yer:"tezgah", varsayilan:false },
  { id:"duduklu",    ad:"Düdüklü Tencere",  svg:"duduklu",    yer:"tezgah", varsayilan:false },
  { id:"mikrodalga", ad:"Mikrodalga",       svg:"mikrodalga", yer:"ust",    varsayilan:false },
  { id:"blender",    ad:"Blender",          svg:"blender",    yer:"tezgah", varsayilan:false },
  { id:"elblender",  ad:"El Blenderı",      svg:"elblender",  yer:"tezgah", varsayilan:false },
  { id:"mikser",     ad:"Mikser",           svg:"mikser",     yer:"tezgah", varsayilan:false },
  { id:"tost",       ad:"Tost Makinesi",    svg:"tost",       yer:"tezgah", varsayilan:false },
  { id:"izgara",     ad:"Izgara Tava",      svg:"izgara",     yer:"tezgah", varsayilan:false },
  { id:"kettle",     ad:"Su Isıtıcısı",     svg:"kettle",     yer:"tezgah", varsayilan:true },
  { id:"robot",      ad:"Mutfak Robotu",    svg:"robot",      yer:"tezgah", varsayilan:false },
];

/* ---------- Tarifler ----------
   m: malzemeler. miktar+birim ekranda yazılan ölçü,
      al: o malzemenin satın alma biriminde karşılığı (fiyatlama için)
   ek: gereken cihazlar
*/
let RECIPES = [
  {
    id:"mercimek-corbasi", ad:"Mercimek Çorbası", ikon:"🍲", sure:35, kisi:4,
    ek:["ocak","tencere"], etiket:["çorba","ekonomik","vegan"],
    m:[
      {id:"mercimek", miktar:"1,5 su bardağı", al:0.3},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"havuc", miktar:"1 adet", al:0.1},
      {id:"patates", miktar:"1 adet", al:0.15},
      {id:"salca", miktar:"1 tatlı kaşığı", al:0.015},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Soğanı yemeklik doğrayıp zeytinyağında pembeleşene kadar kavur.",
      "Havuç ve patatesi küp küp doğrayıp ekle, 2 dakika çevir.",
      "Salçayı ekle, kokusu çıkınca yıkanmış mercimeği ilave et.",
      "1,5 litre sıcak su ekle, kapağı kapat, kısık ateşte 25 dakika pişir.",
      "Tuz ve karabiberi ekle; istersen el blenderıyla püre yap.",
      "Üzerine limon sıkarak servis et.",
    ],
  },
  {
    id:"ezogelin-corbasi", ad:"Ezogelin Çorbası", ikon:"🥣", sure:40, kisi:4,
    ek:["ocak","tencere"], etiket:["çorba","ekonomik"],
    m:[
      {id:"mercimek", miktar:"1 su bardağı", al:0.2},
      {id:"bulgur", miktar:"2 yemek kaşığı", al:0.04},
      {id:"pirinc", miktar:"2 yemek kaşığı", al:0.04},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"nane", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"pulbiber", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"tereyagi", miktar:"1 yemek kaşığı", al:0.02},
    ],
    adim:[
      "Soğanı ince doğrayıp tereyağında kavur.",
      "Salçayı ekleyip kokusu çıkana kadar çevir.",
      "Mercimek, bulgur ve pirinci ekle, 1,5 litre su ilave et.",
      "Kısık ateşte 30 dakika, mercimekler dağılana kadar pişir.",
      "Nane ve pul biberi kızdırılmış yağda yakıp üzerine gez.",
    ],
  },
  {
    id:"domates-corbasi", ad:"Domates Çorbası", ikon:"🍅", sure:30, kisi:4,
    ek:["ocak","tencere","elblender"], etiket:["çorba","hızlı"],
    m:[
      {id:"domates", miktar:"5 adet", al:0.7},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"un", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tereyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"sut", miktar:"1 su bardağı", al:0.2},
      {id:"kasar", miktar:"yarım su bardağı rendelenmiş", al:0.06},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Domatesleri rendele ya da blenderdan geçir.",
      "Tereyağında unu kavur, rengi dönünce domatesi ekle.",
      "15 dakika pişir, sütü ilave et, karıştırarak kaynat.",
      "El blenderıyla pürüzsüz hale getir, üzerine kaşar rendeleyip servis et.",
    ],
  },
  {
    id:"tavuk-sote", ad:"Tavuk Sote", ikon:"🍗", sure:30, kisi:4,
    ek:["ocak","tava"], etiket:["ana yemek","hızlı"],
    m:[
      {id:"tavukgogsu", miktar:"500 g", al:0.5},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"biber", miktar:"2 adet", al:0.1},
      {id:"domates", miktar:"2 adet", al:0.3},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "Tavuğu kuşbaşı doğra, yüksek ateşte suyunu salıp çekene kadar soteleyin.",
      "Soğan ve biberi ekle, 3-4 dakika kavur.",
      "Salçayı ekle, ardından doğranmış domatesi ilave et.",
      "Kapağı kapatıp 10 dakika kısık ateşte pişir.",
      "Baharatları ekleyip ocaktan al.",
    ],
  },
  {
    id:"izmir-kofte", ad:"İzmir Köfte", ikon:"🍖", sure:60, kisi:4,
    ek:["firin"], etiket:["ana yemek","fırın"],
    m:[
      {id:"kiyma", miktar:"500 g", al:0.5},
      {id:"ekmek", miktar:"1 dilim bayat", al:0.15},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"patates", miktar:"3 adet", al:0.45},
      {id:"domates", miktar:"3 adet", al:0.4},
      {id:"biber", miktar:"3 adet", al:0.15},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"kimyon", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "Kıyma, rendelenmiş soğan, ıslatılmış ekmek ve baharatları yoğur.",
      "Parmak şeklinde köfteler yapıp tavada mühürle.",
      "Patatesleri halka doğrayıp kızart ya da haşla.",
      "Fırın kabına köfte, patates, biber ve domatesleri diz.",
      "Salçayı 2 bardak sıcak suda ezip üzerine gez.",
      "200°C fırında 30-35 dakika pişir.",
    ],
  },
  {
    id:"firinda-tavuk-but", ad:"Fırında Tavuk But", ikon:"🍗", sure:55, kisi:4,
    ek:["firin"], etiket:["ana yemek","fırın","kolay"],
    m:[
      {id:"tavukbut", miktar:"4 adet", al:0.9},
      {id:"patates", miktar:"4 adet", al:0.6},
      {id:"havuc", miktar:"2 adet", al:0.2},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"kirmizitoz", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"sarimsak", miktar:"3 diş", al:0.3},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Butları zeytinyağı, baharat ve ezilmiş sarımsakla harmanla, 20 dakika beklet.",
      "Patates ve havucu iri doğrayıp tepsiye diz.",
      "Butları üstüne yerleştir, yarım bardak su ekle.",
      "Folyo kapatıp 190°C fırında 35 dakika pişir.",
      "Folyoyu açıp 15 dakika daha kızart.",
    ],
  },
  {
    id:"airfryer-tavuk", ad:"Airfryer Çıtır Tavuk", ikon:"🍗", sure:25, kisi:3,
    ek:["airfryer"], etiket:["ana yemek","airfryer","hızlı"],
    m:[
      {id:"tavukgogsu", miktar:"400 g", al:0.4},
      {id:"yogurt", miktar:"3 yemek kaşığı", al:0.06},
      {id:"un", miktar:"yarım su bardağı", al:0.07},
      {id:"nisasta", miktar:"2 yemek kaşığı", al:0.1},
      {id:"kirmizitoz", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
      {id:"zeytinyagi", miktar:"1 yemek kaşığı", al:0.015},
    ],
    adim:[
      "Tavuğu şeritler halinde kes, yoğurt ve baharatlarla 15 dakika marine et.",
      "Un ve nişastayı karıştır, tavukları bu karışıma bula.",
      "Üzerine çok az yağ püskürt.",
      "Airfryer'ı 200°C'ye ısıt, 12 dakika pişir, yarısında çevir.",
    ],
  },
  {
    id:"airfryer-patates", ad:"Airfryer Patates", ikon:"🍟", sure:20, kisi:2,
    ek:["airfryer"], etiket:["atıştırmalık","airfryer","ekonomik"],
    m:[
      {id:"patates", miktar:"3 adet", al:0.45},
      {id:"zeytinyagi", miktar:"1 yemek kaşığı", al:0.015},
      {id:"tuz", miktar:"1 tutam", al:0.003},
      {id:"kekik", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Patatesleri parmak şeklinde doğra, 10 dakika soğuk suda beklet.",
      "İyice kurula, yağ ve baharatlarla karıştır.",
      "Airfryer'da 190°C'de 18 dakika pişir, ortasında bir kez salla.",
    ],
  },
  {
    id:"menemen", ad:"Menemen", ikon:"🍳", sure:15, kisi:2,
    ek:["ocak","tava"], etiket:["kahvaltı","hızlı","ekonomik"],
    m:[
      {id:"yumurta",miktar:"4 adet",al:0.4},
      {id:"domates", miktar:"3 adet", al:0.4},
      {id:"biber", miktar:"2 adet", al:0.1},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tuz", miktar:"1 tutam", al:0.003},
      {id:"pulbiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Biberleri zeytinyağında yumuşayana kadar kavur.",
      "Kabuğu soyulmuş domatesleri ekle, suyunu çekene kadar pişir.",
      "Yumurtaları kır, hafifçe karıştırarak pişir.",
      "Tuz ve pul biber ekleyip sıcak servis et.",
    ],
  },
  {
    id:"omlet", ad:"Peynirli Omlet", ikon:"🍳", sure:10, kisi:1,
    ek:["ocak","tava"], etiket:["kahvaltı","hızlı"],
    m:[
      {id:"yumurta",miktar:"3 adet",al:0.3},
      {id:"beyazpeynir", miktar:"50 g", al:0.05},
      {id:"maydanoz", miktar:"birkaç dal", al:0.2},
      {id:"tereyagi", miktar:"1 yemek kaşığı", al:0.015},
    ],
    adim:[
      "Yumurtaları çırp, peynir ve maydanozu ekle.",
      "Tereyağını eritip karışımı dök.",
      "Kısık ateşte altı kızarınca katla ve servis et.",
    ],
  },
  {
    id:"sucuklu-yumurta", ad:"Sucuklu Yumurta", ikon:"🍳", sure:12, kisi:2,
    ek:["ocak","tava"], etiket:["kahvaltı","hızlı"],
    m:[
      {id:"sucuk", miktar:"8 dilim", al:0.12},
      {id:"yumurta",miktar:"3 adet",al:0.3},
      {id:"tuz", miktar:"1 tutam", al:0.003},
    ],
    adim:[
      "Sucukları tavada kendi yağıyla kızart.",
      "Yumurtaları üzerine kır.",
      "Sarısı akışkan kalacak şekilde 3-4 dakika pişir.",
    ],
  },
  {
    id:"makarna-domatesli", ad:"Domates Soslu Makarna", ikon:"🍝", sure:25, kisi:4,
    ek:["ocak","tencere"], etiket:["ana yemek","ekonomik","hızlı"],
    m:[
      {id:"makarna", miktar:"1 paket", al:1},
      {id:"domates", miktar:"4 adet", al:0.5},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"sarimsak", miktar:"2 diş", al:0.2},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"kasar", miktar:"yarım su bardağı", al:0.06},
    ],
    adim:[
      "Makarnayı tuzlu suda haşla, suyundan bir bardak ayır.",
      "Sarımsağı zeytinyağında kokutup salça ve rendelenmiş domatesi ekle.",
      "Sosu 10 dakika kaynat, kekiği ekle.",
      "Makarnayı sosa al, makarna suyundan ekleyip karıştır.",
      "Üzerine kaşar rendeleyerek servis et.",
    ],
  },
  {
    id:"firin-makarna", ad:"Fırında Kaşarlı Makarna", ikon:"🧀", sure:45, kisi:4,
    ek:["ocak","firin"], etiket:["ana yemek","fırın"],
    m:[
      {id:"makarna", miktar:"1 paket", al:1},
      {id:"sut", miktar:"2 su bardağı", al:0.4},
      {id:"un", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tereyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"kasar", miktar:"150 g", al:0.15},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Makarnayı diri haşla.",
      "Tereyağında unu kavur, sütü azar azar ekleyip beşamel yap.",
      "Makarnayı sosla karıştır, fırın kabına al.",
      "Üzerine bol kaşar rendele, 200°C'de 20 dakika üstü kızarana kadar pişir.",
    ],
  },
  {
    id:"kiymali-makarna", ad:"Kıymalı Makarna", ikon:"🍝", sure:35, kisi:4,
    ek:["ocak","tencere","tava"], etiket:["ana yemek"],
    m:[
      {id:"makarna", miktar:"1 paket", al:1},
      {id:"kiyma", miktar:"300 g", al:0.3},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"domates", miktar:"2 adet", al:0.3},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Soğanı kavur, kıymayı ekleyip suyunu çekene kadar pişir.",
      "Salça ve domatesi ekle, 10 dakika kaynat.",
      "Haşlanmış makarnayı sosla buluştur.",
    ],
  },
  {
    id:"nohut-yemegi", ad:"Nohut Yemeği", ikon:"🫘", sure:50, kisi:4,
    ek:["duduklu"], etiket:["ana yemek","ekonomik","vegan"],
    m:[
      {id:"nohut", miktar:"2 su bardağı (ıslatılmış)", al:0.4},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Nohutu bir gece önceden ıslat.",
      "Soğanı yağda kavur, salçayı ekle.",
      "Nohut ve 3 bardak suyu ekle, düdüklüde 25 dakika pişir.",
      "Tuz ve karabiberi en sonda ekle.",
    ],
  },
  {
    id:"kuru-fasulye", ad:"Kuru Fasulye", ikon:"🫘", sure:55, kisi:4,
    ek:["duduklu"], etiket:["ana yemek","ekonomik"],
    m:[
      {id:"kurufasulye", miktar:"2 su bardağı (ıslatılmış)", al:0.4},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"salca", miktar:"1,5 yemek kaşığı", al:0.025},
      {id:"aycicekyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"pulbiber", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Fasulyeyi bir gece ıslat, suyunu süz.",
      "Soğanı yağda kavur, salça ve pul biberi ekle.",
      "Fasulye ve 3,5 bardak sıcak suyu ekle.",
      "Düdüklüde 30 dakika pişir, tuzunu sonda at.",
    ],
  },
  {
    id:"pilav", ad:"Tereyağlı Pirinç Pilavı", ikon:"🍚", sure:30, kisi:4,
    ek:["ocak","tencere"], etiket:["garnitür","kolay"],
    m:[
      {id:"pirinc", miktar:"2 su bardağı", al:0.36},
      {id:"tereyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Pirinci ılık tuzlu suda 20 dakika beklet, durulayıp süz.",
      "Tereyağında pirinci 2-3 dakika çevir.",
      "3 bardak sıcak su ekle, suyunu çekene kadar kısık ateşte pişir.",
      "10 dakika demlendir, çatalla karıştır.",
    ],
  },
  {
    id:"bulgur-pilavi", ad:"Bulgur Pilavı", ikon:"🌾", sure:25, kisi:4,
    ek:["ocak","tencere"], etiket:["garnitür","ekonomik","vegan"],
    m:[
      {id:"bulgur", miktar:"2 su bardağı", al:0.36},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"biber", miktar:"1 adet", al:0.05},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Soğan ve biberi yağda kavur, salçayı ekle.",
      "Bulguru ekle, 2 dakika çevir.",
      "3 bardak sıcak su ve tuz ekle, suyunu çekene kadar pişir.",
      "15 dakika demlendir.",
    ],
  },
  {
    id:"karniyarik", ad:"Karnıyarık", ikon:"🍆", sure:70, kisi:4,
    ek:["ocak","firin","tava"], etiket:["ana yemek","fırın"],
    m:[
      {id:"patlican", miktar:"5 adet", al:0.8},
      {id:"kiyma", miktar:"300 g", al:0.3},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"domates", miktar:"2 adet", al:0.3},
      {id:"biber", miktar:"4 adet", al:0.15},
      {id:"salca", miktar:"1 yemek kaşığı", al:0.02},
      {id:"aycicekyagi", miktar:"yarım su bardağı", al:0.1},
      {id:"maydanoz", miktar:"birkaç dal", al:0.3},
    ],
    adim:[
      "Patlıcanları alacalı soyup tuzlu suda beklet, kurula ve kızart.",
      "Soğanı kavur, kıymayı ekle, suyunu çektir.",
      "Doğranmış domates, maydanoz ve baharatı ekle.",
      "Patlıcanların ortasını yarıp harcı doldur.",
      "Üzerine biber ve domates koy, salçalı suyu gez.",
      "190°C fırında 30 dakika pişir.",
    ],
  },
  {
    id:"mucver", ad:"Kabak Mücveri", ikon:"🥞", sure:30, kisi:3,
    ek:["ocak","tava"], etiket:["ana yemek","sebze"],
    m:[
      {id:"kabak", miktar:"3 adet", al:0.6},
      {id:"yumurta",miktar:"3 adet",al:0.3},
      {id:"un", miktar:"1 su bardağı", al:0.13},
      {id:"beyazpeynir", miktar:"100 g", al:0.1},
      {id:"maydanoz", miktar:"yarım demet", al:0.5},
      {id:"kabartmatozu", miktar:"1 tatlı kaşığı", al:0.3},
      {id:"aycicekyagi", miktar:"kızartmak için", al:0.1},
    ],
    adim:[
      "Kabakları rendele, tuzla ve suyunu sık.",
      "Yumurta, un, peynir, maydanoz ve kabartma tozunu ekle.",
      "Kaşıkla yağa dök, iki yüzünü kızart.",
      "Yoğurtla servis et.",
    ],
  },
  {
    id:"ispanak-yemegi", ad:"Yoğurtlu Ispanak", ikon:"🍃", sure:30, kisi:4,
    ek:["ocak","tencere"], etiket:["sebze","ekonomik"],
    m:[
      {id:"ispanak", miktar:"1 kg", al:1},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"pirinc", miktar:"2 yemek kaşığı", al:0.04},
      {id:"salca", miktar:"1 tatlı kaşığı", al:0.015},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"yogurt", miktar:"4 yemek kaşığı", al:0.1},
      {id:"sarimsak", miktar:"2 diş", al:0.2},
    ],
    adim:[
      "Ispanağı yıkayıp iri doğra.",
      "Soğanı yağda kavur, salçayı ekle.",
      "Ispanak ve pirinci ekle, kapağı kapatıp 20 dakika pişir.",
      "Üzerine sarımsaklı yoğurt gezdirerek servis et.",
    ],
  },
  {
    id:"taze-fasulye", ad:"Zeytinyağlı Taze Fasulye", ikon:"🫛", sure:45, kisi:4,
    ek:["ocak","tencere"], etiket:["sebze","vegan"],
    m:[
      {id:"tazefasulye", miktar:"700 g", al:0.7},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"domates", miktar:"2 adet", al:0.3},
      {id:"zeytinyagi", miktar:"yarım su bardağı", al:0.1},
      {id:"seker", miktar:"1 tatlı kaşığı", al:0.005},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Fasulyelerin uçlarını kır, ikiye böl.",
      "Soğanı zeytinyağında çevir, domatesi ekle.",
      "Fasulyeleri, 1 bardak suyu, şeker ve tuzu ekle.",
      "Kısık ateşte 35 dakika pişir, ılık servis et.",
    ],
  },
  {
    id:"mantar-sote", ad:"Mantar Sote", ikon:"🍄", sure:20, kisi:2,
    ek:["ocak","tava"], etiket:["hızlı","sebze"],
    m:[
      {id:"mantar", miktar:"400 g", al:0.4},
      {id:"tereyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"sarimsak", miktar:"2 diş", al:0.2},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"karabiber", miktar:"1 tutam", al:0.01},
      {id:"kasar", miktar:"50 g", al:0.05},
    ],
    adim:[
      "Mantarları dilimle, yüksek ateşte suyunu salıp çektir.",
      "Tereyağı ve sarımsağı ekle, 3 dakika kavur.",
      "Baharatları ekle, üzerine kaşar rendeleyip kapağı kapat.",
    ],
  },
  {
    id:"sigara-boregi", ad:"Sigara Böreği", ikon:"🥟", sure:35, kisi:4,
    ek:["ocak","tava"], etiket:["atıştırmalık","misafir"],
    m:[
      {id:"yufka", miktar:"2 yaprak", al:0.5},
      {id:"beyazpeynir", miktar:"200 g", al:0.2},
      {id:"maydanoz", miktar:"yarım demet", al:0.5},
      {id:"aycicekyagi", miktar:"kızartmak için", al:0.15},
    ],
    adim:[
      "Peyniri çatalla ezip maydanozla karıştır.",
      "Yufkaları üçgen dilimlere ayır.",
      "Geniş kenara harcı koyup sıkıca sar, ucunu suyla kapat.",
      "Kızgın yağda altın rengi olana kadar kızart.",
    ],
  },
  {
    id:"kasarli-tost", ad:"Kaşarlı Tost", ikon:"🥪", sure:8, kisi:1,
    ek:["tost"], etiket:["hızlı","kahvaltı"],
    m:[
      {id:"ekmek", miktar:"2 dilim", al:0.3},
      {id:"kasar", miktar:"60 g", al:0.06},
      {id:"tereyagi", miktar:"1 tatlı kaşığı", al:0.008},
    ],
    adim:[
      "Ekmeklerin dışına tereyağı sür.",
      "Arasına kaşarı yerleştir.",
      "Tost makinesinde 5 dakika, peynir eriyene kadar tut.",
    ],
  },
  {
    id:"coban-salatasi", ad:"Çoban Salatası", ikon:"🥗", sure:10, kisi:4,
    ek:[], etiket:["salata","hızlı","vegan"],
    m:[
      {id:"domates", miktar:"3 adet", al:0.4},
      {id:"salatalik", miktar:"2 adet", al:0.25},
      {id:"sogan", miktar:"yarım adet", al:0.08},
      {id:"biber", miktar:"1 adet", al:0.05},
      {id:"maydanoz", miktar:"birkaç dal", al:0.3},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"limon", miktar:"yarım adet", al:0.08},
      {id:"sumak", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "Tüm sebzeleri küçük küpler halinde doğra.",
      "Maydanozu ince kıy.",
      "Zeytinyağı, limon ve sumakla harmanla, hemen servis et.",
    ],
  },
  {
    id:"kisir", ad:"Kısır", ikon:"🥗", sure:30, kisi:6,
    ek:[], etiket:["salata","misafir","vegan"],
    m:[
      {id:"bulgur", miktar:"2 su bardağı ince", al:0.36},
      {id:"salca", miktar:"2 yemek kaşığı", al:0.035},
      {id:"sogan", miktar:"1 adet", al:0.15},
      {id:"maydanoz", miktar:"1 demet", al:1},
      {id:"salatalik", miktar:"1 adet", al:0.12},
      {id:"domates", miktar:"1 adet", al:0.15},
      {id:"limon", miktar:"1 adet", al:0.15},
      {id:"zeytinyagi", miktar:"yarım su bardağı", al:0.1},
      {id:"pulbiber", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "İnce bulguru 2 bardak kaynar suyla ıslat, 20 dakika şişsin.",
      "Salça, zeytinyağı ve pul biberi yoğur.",
      "Doğranmış sebzeleri ve maydanozu ekle.",
      "Limon sıkıp karıştır, soğuk servis et.",
    ],
  },
  {
    id:"humus", ad:"Humus", ikon:"🥣", sure:20, kisi:4,
    ek:["blender"], etiket:["atıştırmalık","vegan","hızlı"],
    m:[
      {id:"nohutkons", miktar:"1 konserve", al:1},
      {id:"tahin", miktar:"3 yemek kaşığı", al:0.15},
      {id:"limon", miktar:"1 adet", al:0.15},
      {id:"sarimsak", miktar:"2 diş", al:0.2},
      {id:"zeytinyagi", miktar:"3 yemek kaşığı", al:0.04},
      {id:"kimyon", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "Nohutu süzüp blendere al.",
      "Tahin, limon suyu, sarımsak ve kimyonu ekle.",
      "Pürüzsüz olana kadar çek, gerekirse 2-3 kaşık su ekle.",
      "Üzerine zeytinyağı gezdirip servis et.",
    ],
  },
  {
    id:"krep", ad:"Krep", ikon:"🥞", sure:25, kisi:4,
    ek:["ocak","tava","mikser"], etiket:["tatlı","kahvaltı"],
    m:[
      {id:"un", miktar:"1,5 su bardağı", al:0.2},
      {id:"sut", miktar:"2 su bardağı", al:0.4},
      {id:"yumurta",miktar:"2 adet",al:0.2},
      {id:"seker", miktar:"1 yemek kaşığı", al:0.015},
      {id:"aycicekyagi", miktar:"2 yemek kaşığı", al:0.03},
    ],
    adim:[
      "Tüm malzemeleri mikserle pürüzsüz karıştır.",
      "Hamuru 15 dakika dinlendir.",
      "Yağlanmış tavada ince ince pişir.",
      "İçine reçel ya da çikolata sürüp sar.",
    ],
  },
  {
    id:"kakaolu-kek", ad:"Kakaolu Kek", ikon:"🍰", sure:50, kisi:8,
    ek:["firin","mikser"], etiket:["tatlı","fırın"],
    m:[
      {id:"un", miktar:"2 su bardağı", al:0.27},
      {id:"seker", miktar:"1,5 su bardağı", al:0.3},
      {id:"yumurta",miktar:"3 adet",al:0.3},
      {id:"sut", miktar:"1 su bardağı", al:0.2},
      {id:"aycicekyagi", miktar:"1 su bardağı", al:0.2},
      {id:"cikolata", miktar:"3 yemek kaşığı kakao", al:0.3},
      {id:"kabartmatozu", miktar:"1 paket", al:1},
      {id:"vanilya", miktar:"1 paket", al:1},
    ],
    adim:[
      "Yumurta ve şekeri mikserle beyazlayana kadar çırp.",
      "Sıvı yağ ve sütü ekleyip karıştır.",
      "Un, kakao, kabartma tozu ve vanilyayı eleyerek ekle.",
      "Yağlanmış kalıba dök, 175°C fırında 35 dakika pişir.",
      "Kürdan testi yapıp ılıyınca kalıptan çıkar.",
    ],
  },
  {
    id:"sutlac", ad:"Fırın Sütlaç", ikon:"🍮", sure:60, kisi:6,
    ek:["ocak","firin"], etiket:["tatlı","fırın"],
    m:[
      {id:"pirinc", miktar:"yarım su bardağı", al:0.09},
      {id:"sut", miktar:"1 litre", al:1},
      {id:"seker", miktar:"1 su bardağı", al:0.2},
      {id:"nisasta", miktar:"1 yemek kaşığı", al:0.1},
      {id:"vanilya", miktar:"1 paket", al:1},
      {id:"tarcin", miktar:"serpmek için", al:0.05},
    ],
    adim:[
      "Pirinci 1 bardak suda yumuşayana kadar haşla.",
      "Sütü ekle, kaynayınca şekeri ilave et.",
      "Nişastayı az sütle açıp karışıma ekle, koyulaşınca ocaktan al.",
      "Kaselere paylaştır, 200°C fırında üstü kızarana kadar pişir.",
      "Soğutup tarçın serp.",
    ],
  },
  {
    id:"firinda-sebze", ad:"Fırında Karışık Sebze", ikon:"🥦", sure:45, kisi:4,
    ek:["firin"], etiket:["sebze","vegan","kolay"],
    m:[
      {id:"patates", miktar:"3 adet", al:0.45},
      {id:"havuc", miktar:"2 adet", al:0.2},
      {id:"kabak", miktar:"1 adet", al:0.2},
      {id:"brokoli", miktar:"yarım baş", al:0.3},
      {id:"kirmizibiber", miktar:"1 adet", al:0.12},
      {id:"zeytinyagi", miktar:"4 yemek kaşığı", al:0.055},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Sebzeleri iri doğra.",
      "Zeytinyağı ve baharatlarla harmanla.",
      "Tepsiye tek sıra halinde yay.",
      "200°C fırında 35 dakika, kenarları kızarana kadar pişir.",
    ],
  },
  {
    id:"tavuk-sis", ad:"Izgara Tavuk Şiş", ikon:"🍢", sure:35, kisi:4,
    ek:["izgara"], etiket:["ana yemek","ızgara"],
    m:[
      {id:"tavukgogsu", miktar:"600 g", al:0.6},
      {id:"yogurt", miktar:"3 yemek kaşığı", al:0.06},
      {id:"salca", miktar:"1 tatlı kaşığı", al:0.015},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"kekik", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"kirmizitoz", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"kirmizibiber", miktar:"1 adet", al:0.12},
      {id:"sogan", miktar:"1 adet", al:0.15},
    ],
    adim:[
      "Tavuğu kuşbaşı doğra.",
      "Yoğurt, salça, yağ ve baharatlarla 1 saat marine et.",
      "Şişe tavuk, biber ve soğanı dizerek geç.",
      "Izgara tavada her yüzünü 4-5 dakika pişir.",
    ],
  },
  {
    id:"balik-tava", ad:"Tavada Hamsi", ikon:"🐟", sure:25, kisi:3,
    ek:["ocak","tava"], etiket:["ana yemek","ekonomik"],
    m:[
      {id:"hamsi", miktar:"700 g", al:0.7},
      {id:"un", miktar:"1 su bardağı", al:0.13},
      {id:"irmik", miktar:"yarım su bardağı", al:0.08},
      {id:"aycicekyagi", miktar:"kızartmak için", al:0.2},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
      {id:"limon", miktar:"1 adet", al:0.15},
    ],
    adim:[
      "Hamsileri temizleyip yıka, süzdür.",
      "Tuzla, un ve irmik karışımına bula.",
      "Kızgın yağda her iki yüzünü 3 dakika kızart.",
      "Limonla servis et.",
    ],
  },
  {
    id:"patates-salatasi", ad:"Patates Salatası", ikon:"🥗", sure:30, kisi:4,
    ek:["ocak","tencere"], etiket:["salata","ekonomik","vegan"],
    m:[
      {id:"patates", miktar:"5 adet", al:0.75},
      {id:"sogan", miktar:"yarım adet", al:0.08},
      {id:"maydanoz", miktar:"yarım demet", al:0.5},
      {id:"zeytinyagi", miktar:"4 yemek kaşığı", al:0.055},
      {id:"limon", miktar:"1 adet", al:0.15},
      {id:"tuz", miktar:"1 tatlı kaşığı", al:0.005},
    ],
    adim:[
      "Patatesleri kabuklu haşla, soyup küp doğra.",
      "Soğanı piyazlık, maydanozu ince doğra.",
      "Zeytinyağı, limon ve tuzla harmanla, ılık servis et.",
    ],
  },
  {
    id:"tonbaligi-salata", ad:"Ton Balıklı Salata", ikon:"🥗", sure:12, kisi:2,
    ek:[], etiket:["salata","hızlı","protein"],
    m:[
      {id:"tonbaligi", miktar:"1 konserve", al:1},
      {id:"marul", miktar:"yarım adet", al:0.5},
      {id:"misir", miktar:"yarım konserve", al:0.5},
      {id:"domates", miktar:"1 adet", al:0.15},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"limon", miktar:"yarım adet", al:0.08},
    ],
    adim:[
      "Marulu elinle yırt, kaseye al.",
      "Süzülmüş ton balığı, mısır ve domatesi ekle.",
      "Zeytinyağı ve limonla harmanla.",
    ],
  },
  {
    id:"menemen-sucuklu", ad:"Sucuklu Menemen", ikon:"🍳", sure:18, kisi:2,
    ek:["ocak","tava"], etiket:["kahvaltı","hızlı"],
    m:[
      {id:"yumurta",miktar:"4 adet",al:0.4},
      {id:"sucuk", miktar:"10 dilim", al:0.15},
      {id:"domates", miktar:"2 adet", al:0.3},
      {id:"biber", miktar:"2 adet", al:0.1},
      {id:"pulbiber", miktar:"1 tutam", al:0.01},
    ],
    adim:[
      "Sucukları tavada çevir, yağını çıkar.",
      "Biberleri ekleyip kavur, domatesi ilave et.",
      "Suyu çekince yumurtaları kır, karıştırarak pişir.",
    ],
  },
  {
    id:"yogurtlu-makarna", ad:"Yoğurtlu Makarna", ikon:"🍝", sure:20, kisi:3,
    ek:["ocak","tencere"], etiket:["hızlı","ekonomik"],
    m:[
      {id:"makarna", miktar:"1 paket", al:1},
      {id:"yogurt", miktar:"3 su bardağı", al:0.6},
      {id:"sarimsak", miktar:"2 diş", al:0.2},
      {id:"tereyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"pulbiber", miktar:"1 tatlı kaşığı", al:0.02},
      {id:"nane", miktar:"1 tatlı kaşığı", al:0.02},
    ],
    adim:[
      "Makarnayı haşla, süz.",
      "Yoğurdu sarımsakla çırp, makarnanın üstüne dök.",
      "Tereyağında pul biber ve naneyi yakıp üzerine gez.",
    ],
  },
  {
    id:"domatesli-yumurta", ad:"Domatesli Yumurta", ikon:"🍳", sure:12, kisi:2,
    ek:["ocak","tava"], etiket:["kahvaltı","ekonomik","hızlı"],
    m:[
      {id:"yumurta",miktar:"3 adet",al:0.3},
      {id:"domates", miktar:"3 adet", al:0.4},
      {id:"zeytinyagi", miktar:"2 yemek kaşığı", al:0.03},
      {id:"tuz", miktar:"1 tutam", al:0.003},
    ],
    adim:[
      "Domatesleri soyup küçük doğra, yağda suyunu çektir.",
      "Yumurtaları kır, karıştırarak pişir.",
      "Tuzunu ekleyip ocaktan al.",
    ],
  },
];

/* ---------- Başlangıç fiyatları ----------
   Her malzeme için market market fiyat üretilir:
   taban × marketin genel çarpanı × malzemeye özgü küçük sapma.
   Böylece her markette farklı ürünler avantajlı çıkar — gerçek hayatta olduğu gibi.
   İndirim marketlerinde bazı ürünler hiç bulunmaz (null).
*/
function _hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function _yuvarla(x) {
  // Market etiketi gibi: ,25 / ,50 / ,75 / ,90 bitişleri
  const bitis = [0.25, 0.5, 0.75, 0.9, 0.95, 0.0];
  const taban = Math.floor(x);
  const h = _hash(String(Math.round(x * 100)));
  return +(taban + bitis[h % bitis.length]).toFixed(2);
}

function seedFiyatlar() {
  const out = {};
  for (const ing of INGREDIENTS) {
    out[ing.id] = {};
    for (const mk of MARKETS) {
      const h = _hash(ing.id + "|" + mk.id);
      const sapma = 0.88 + ((h % 25) / 100); // 0.88 – 1.12
      const indirimMarketi = ["bim", "a101", "sok"].includes(mk.id);
      const bulunmuyor = indirimMarketi && h % 19 === 0;
      if (bulunmuyor) {
        out[ing.id][mk.id] = { fiyat: null, tarih: SEED_TARIH };
      } else {
        const f = _yuvarla(ing.taban * mk.carpan * sapma);
        out[ing.id][mk.id] = { fiyat: f, tarih: SEED_TARIH };
      }
    }
  }
  return out;
}

/* ---------- Yardimci indeksler ----------
   data-extra.js listeleri buyuttukten sonra yeniden cagrilir. */
let ING_BY_ID = {}, EQ_BY_ID = {}, RECIPE_BY_ID = {}, MARKET_BY_ID = {};

function veriIndeksle() {
  ING_BY_ID = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));
  EQ_BY_ID = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e]));
  RECIPE_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
  MARKET_BY_ID = Object.fromEntries(MARKETS.map((m) => [m.id, m]));
}
veriIndeksle();
