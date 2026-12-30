# Mutfak

**🌐 Dil / Language:** [🇹🇷 Türkçe](#-türkçe) · [🇬🇧 English](#-english)

![JavaScript](https://img.shields.io/badge/JavaScript-ES2020+-F7DF1E?logo=javascript&logoColor=111)
![HTML5 & CSS3](https://img.shields.io/badge/HTML5%20%2F%20CSS3-SVG%20UI-E34F26?logo=html5&logoColor=fff)
![Capacitor Android](https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=fff)
![CI](https://github.com/cerenyalcnkaya01/mutfak/actions/workflows/ci.yml/badge.svg)
![GitHub Pages](https://github.com/cerenyalcnkaya01/mutfak/actions/workflows/pages.yml/badge.svg)
![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red)

---

## Ekran Görüntüleri / Screenshots

| Mutfağım (Koyu / Dark) | Mutfağım (Açık / Light) | Buzdolabı / Fridge | Cihazlar / Appliances |
| :---: | :---: | :---: | :---: |
| <img src="docs/ekran/asama1/01-mutfagim-koyu-dolu.jpg" width="210" alt="Mutfağım koyu tema"> | <img src="docs/ekran/asama1/02-mutfagim-acik-dolu.jpg" width="210" alt="Mutfağım açık tema"> | <img src="docs/ekran/asama1/05-buzdolabi-koyu.jpg" width="210" alt="Buzdolabı envanter paneli"> | <img src="docs/ekran/asama1/07-cihazlar-koyu.jpg" width="210" alt="Mutfak cihazları paneli"> |

---

## 🇹🇷 Türkçe

**Mutfak**, tamamen çevrimdışı (offline-first) çalışan, sıfır bağımlılıklı bir web/PWA ve **Capacitor Android** uygulamasıdır. Evdeki malzemeleri ve mutfak cihazlarını görsel bir sahne üzerinde takip etmenizi, eldekilerle hemen yapabileceğiniz tarifleri bulmanızı, haftalık öğün planı oluşturmanızı ve eksik malzemeler için market fiyatlarını karşılaştırmanızı sağlar.

### Öne Çıkan Özellikler

- **Çevrimdışı Mutfak Envanteri:** Buzdolabı, kiler, baharatlık ve mutfak cihazları etkileşimli vektörel mutfak sahnesi üzerinden yönetilir. Veriler tamamen cihazda (`localStorage`) saklanır; sunucu veya hesap gerekmez.
- **290+ Tarif ve Akıllı Eşleştirme:** 232 malzeme ve Türk / dünya mutfağından **290 tarif** arasından eldeki malzemelere ve cihazlara göre tam eşleşen veya az eksiği olan tarifleri sıralar; kalori bilgisi sunar.
- **7 Günlük Yemek Planlayıcı:** Kahvaltı, öğle ve akşam öğünlerini haftalık takvimde planlayıp eksik malzemeleri tek dokunuşla alışveriş listesine aktarır.
- **6 Market Fiyat Kıyaslaması:** **BİM, A101, ŞOK, İyaş, Seçen Gross ve Migros** arasında sepet ve ürün bazlı tahmini fiyat karşılaştırması yapar.
- **Koyu & Açık Tema + Yerel Tipografi:** Gece ve gündüz modları arasında anında geçiş; gömülü `Fraunces` ve `Instrument Sans` yazı tipleri ile internet olmadan da tutarlı görünüm.

### Canlı Demo ve İndirme

- **Web / PWA:** [cerenyalcnkaya01.github.io/mutfak](https://cerenyalcnkaya01.github.io/mutfak/)
- **Android APK:** En güncel derlemeyi [GitHub Releases](https://github.com/cerenyalcnkaya01/mutfak/releases) sayfasından indirebilirsiniz.

### Proje Yapısı

```text
www/                 # Web / PWA kaynak dosyaları (sıfır build adımı)
  css/app.css        # Tasarım sistemi, koyu/açık tema ve düzen
  font/              # Gömülü yerel fontlar
  img/               # Uygulama ve PWA simgeleri
  js/                # Veri setleri, depolama, SVG sahne ve ekran modülleri
  index.html         # Ana giriş noktası
  manifest.json      # PWA bildirimi
android/             # Capacitor Android projesi
tools/               # Yardımcı geliştirici betikleri (ikon üretimi vb.)
```

### Yerel Çalıştırma ve Doğrulama

```bash
# Sözdizimi ve manifest doğrulaması
npm test

# Capacitor ile Android projesini eşitleme
npm run sync

# Android debug APK derleme (Windows / Android SDK gerektirir)
npm run apk
```

### Lisans

**All Rights Reserved** — Bu kaynak kodu yalnızca portföy incelemesi amacıyla herkese açık olarak görüntülenebilir. Yazılı izin olmaksızın kopyalanamaz, değiştirilemez, yeniden dağıtılamaz veya kullanılamaz. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

---

## 🇬🇧 English

**Mutfak** is an offline-first, zero-runtime-dependency web/PWA and **Capacitor Android** application for everyday kitchen management. Track your ingredients and appliances inside an interactive illustrated kitchen scene, match what you can cook right now, plan a full week of meals, and compare supermarket prices for missing items.

### Key Features

- **Offline-First Kitchen Inventory:** Manage fridge, pantry, spices, and kitchen appliances directly through an interactive SVG kitchen scene. All state stays locally on the device (`localStorage`) with no backend or account required.
- **290+ Recipes & Smart Matching:** Filter and rank **290 Turkish and world recipes** across 232 ingredients based on what you actually have in your kitchen and which appliances you own, complete with calorie estimates.
- **7-Day Meal Planner:** Organize breakfast, lunch, and dinner across the week and turn missing ingredients into a shopping list.
- **6-Supermarket Price Comparison:** Compare estimated basket and item totals across **BİM, A101, ŞOK, İyaş, Seçen Gross, and Migros**.
- **Light & Dark Themes with Local Fonts:** Instant theme switching paired with bundled `Fraunces` and `Instrument Sans` webfonts for consistent offline rendering.

### Live Demo & Download

- **Web / PWA:** [cerenyalcnkaya01.github.io/mutfak](https://cerenyalcnkaya01.github.io/mutfak/)
- **Android APK:** Download builds from the [GitHub Releases](https://github.com/cerenyalcnkaya01/mutfak/releases) page.

### Repository Structure

```text
www/                 # Web / PWA source files (no build step required)
  css/app.css        # Design system, light/dark themes, and layout
  font/              # Bundled local webfonts
  img/               # App and PWA icons
  js/                # Datasets, local store, SVG scene, and screen modules
  index.html         # App entry point
  manifest.json      # Web app manifest
android/             # Capacitor Android project
tools/               # Developer utility scripts (icon generation, etc.)
```

### Local Verification & Android Build

```bash
# Syntax checks for JS files and manifest.json validation
npm test

# Sync web assets to the Android project
npm run sync

# Build a debug APK (Windows with Android SDK configured)
npm run apk
```

### License

**All Rights Reserved** — This repository is publicly visible solely for portfolio review. Copying, modifying, redistributing, or using this software without explicit written permission is prohibited. See [LICENSE](LICENSE) for details.
