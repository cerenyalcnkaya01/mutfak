/* ============================================================
   produce.js — sebze & meyve siluetleri
   Her ürün kendi şekliyle çizilir; kutu/paket arketipleri
   yalnızca gerçekten ambalajlı ürünler için kalır.
   scene.js'ten ÖNCE yüklenir.
   ============================================================ */

/* Ortak renkler: yaprak ve sap her üründe yeşil kalır. */
const Y1 = "#6E9E49";   /* yaprak açık  */
const Y2 = "#4C7733";   /* yaprak koyu  */
const Y3 = "#38592540"; /* yaprak gölge */
const SAP = "#7A5C33";  /* odunsu sap   */

/* gölge + parlama katmanları her şekilde aynı mantıkla */
/* Derinlik: tek, keskin kenarlı koyu dilim. Beyaz yansima yok. */
const GOLGE = (d) => `<path d="${d}" fill="#000" opacity=".22"/>`;
const PARLA = () => "";

/* viewBox 0 0 40 44 — ürün y=42 hizasında "durur" */
const SEKIL_CIZIM = {
  /* --- yuvarlak meyve/sebze: domates, nar, trabzon hurması --- */
  domates: `
    <circle cx="20" cy="27" r="13.5" fill="var(--renk)"/>
    ${GOLGE("M20 13.5a13.5 13.5 0 0 1 0 27 13.5 13.5 0 0 0 0-27z")}
    ${PARLA("M13 20a7 7 0 0 1 6-3 9 9 0 0 0-7.5 6.5c-.6 1.6 .8-2.3 1.5-3.5z")}
    <path d="M20 15c-3 0-5-2-7-3.4 2.6-.4 4.6.4 6 1.4-.6-1.6-.4-3.4.4-5
             .9 1.6 1.2 3.4.6 5 1.4-1 3.4-1.8 6-1.4C25 13 23 15 20 15z" fill="${Y2}"/>
    <rect x="19" y="8" width="2" height="5" rx="1" fill="${Y2}"/>`,

  /* --- elma / şeftali / kayısı / erik --- */
  elma: `
    <path d="M20 16c3-3 10-2 11.5 4 1.6 6.4-2.5 20-7 20-1.7 0-2.8-1-4.5-1s-2.8 1-4.5 1
             c-4.5 0-8.6-13.6-7-20C10 14 17 13 20 16z" fill="var(--renk)"/>
    ${GOLGE("M20 16c3-3 10-2 11.5 4 1.6 6.4-2.5 20-7 20-.8 0-1.5-.2-2.3-.5 3.9-1.4 7.2-13.4 5.7-19.3C26.9 16.6 23 15.4 20 16z")}
    ${PARLA("M13.6 19.6c1.3-1.8 3.4-2.6 5-2.4-2.6.7-4.6 2.8-5.4 5.6-.6 2-1-1.4.4-3.2z")}
    <rect x="19.2" y="9" width="1.8" height="7" rx=".9" fill="${SAP}"/>
    <path d="M21 12c2.5-3.5 6-3.6 7.5-3-.4 3-3 5.4-7.5 5z" fill="${Y1}"/>`,

  /* --- patlıcan --- */
  patlican: `
    <path d="M20 14c7 0 12 6 12 13 0 8-5.5 14-12 14S8 35 8 27c0-7 5-13 12-13z" fill="var(--renk)"/>
    ${GOLGE("M20 14c7 0 12 6 12 13 0 8-5.5 14-12 14-1 0-2-.1-3-.4 5.4-1.3 9-6.9 9-13.6 0-6-3.6-11.2-8.6-12.7.9-.2 1.7-.3 2.6-.3z")}
    ${PARLA("M13.5 21.5c1.6-2.6 3.8-4.2 5.4-4.4-2.6 1.4-4.6 4.2-5.4 7.6-.5 2-1-.6 0-3.2z")}
    <path d="M15 14c-1.5-2.5-1-4.5-.5-5.5 2 .5 3.5 2 4.5 4.5 1-2.5 2.5-4 4.5-4.5
             .5 1 1 3-.5 5.5-1.2 1.2-6.8 1.2-8 0z" fill="${Y2}"/>
    <rect x="19" y="5" width="2" height="5" rx="1" fill="${Y1}"/>`,

  /* --- sivri / çarliston / kapya biber --- */
  biber: `
    <path d="M24 14c4.5 2 7 7 6 13-1 6.5-5 14-10 14-4 0-7-3.5-6-8 .8-3.6 4-4.6 5.5-8
             1.2-2.8 .6-7 4.5-11z" fill="var(--renk)"/>
    ${GOLGE("M24 14c4.5 2 7 7 6 13-1 6.5-5 14-10 14-.9 0-1.7-.2-2.4-.5 4-1.3 7-7.8 7.9-13.5.8-5.2-.6-9.8-3-13 .5-.1 1-.1 1.5 0z")}
    ${PARLA("M22.5 18c1.6 1.8 2.4 4.4 2.3 6.6-.8-2.8-1.9-5-3.4-6.4-1-1 .5-1.2 1.1-.2z")}
    <path d="M23 14.5c-1-2.5.5-4.5 2-5.5.8 1.5.6 3.4-.4 4.8z" fill="${Y2}"/>
    <path d="M24.6 9.4c1.8-1 3.6-.6 4.4 0-1 1.6-2.8 2.2-4.4 1.8z" fill="${Y1}"/>`,

  /* --- dolmalık biber: köşeli, loblu --- */
  dolmalik: `
    <path d="M12 18c0-2 3-3 8-3s8 1 8 3c1.5 3 1.5 10 0 15-1 3-4 8-8 8s-7-5-8-8c-1.5-5-1.5-12 0-15z" fill="var(--renk)"/>
    ${GOLGE("M28 18c1.5 3 1.5 10 0 15-1 3-4 8-8 8-.7 0-1.4-.2-2-.5 3-1.2 5.3-5.3 6.2-7.9 1.4-4.4 1.5-10.4.4-13.6z")}
    <path d="M16.5 20c-.6 6-.6 12 .4 17-1.4-1.7-2.6-4.2-3.2-6.6-.9-3.8-.7-8 .6-10.9z" fill="#000" opacity=".12"/>
    ${PARLA("M15.5 19c1.4-.6 2.6-.5 3-.2-1.4.6-2.4 2.4-2.8 5-.3 1.8-1.2-3.8-.2-4.8z")}
    <path d="M17.5 15c-.6-2 .2-3.6 1-4.4.8 1 1 2.6.6 4z" fill="${Y2}"/>
    <path d="M18.5 10.6c1.8-.8 3.4-.3 4 .4-1 1.4-2.6 1.9-4 1.4z" fill="${Y1}"/>`,

  /* --- salatalık / kabak: uzun --- */
  uzun: `
    <path d="M14 8c3.5 0 6 3 6 8v18c0 5-2.5 8-6 8s-6-3-6-8V16c0-5 2.5-8 6-8z"
          transform="rotate(14 20 26) translate(6 0)" fill="var(--renk)"/>
    <g transform="rotate(14 20 26) translate(6 0)">
      ${GOLGE("M14 8c3.5 0 6 3 6 8v18c0 5-2.5 8-6 8-.6 0-1.2-.1-1.7-.3 2.5-1 4.2-3.8 4.2-7.7V16c0-3.9-1.7-6.7-4.2-7.7.5-.2 1.1-.3 1.7-.3z")}
      ${PARLA("M11 13c1-1.4 2.2-2 3-2-1.3 1.2-2 3-2 5.6v8c0 2-1.8-.4-1.8-3.6v-4c0-1.6.3-3 .8-4z")}
      <circle cx="13" cy="18" r=".9" fill="#fff" opacity=".35"/>
      <circle cx="16" cy="26" r=".8" fill="#fff" opacity=".3"/>
      <circle cx="12.5" cy="31" r=".8" fill="#fff" opacity=".3"/>
    </g>`,

  /* --- havuç --- */
  havuc: `
    <path d="M20 41c-2.5 0-6-14-6-19 0-4 2.6-6 6-6s6 2 6 6c0 5-3.5 19-6 19z" fill="var(--renk)"/>
    ${GOLGE("M20 16c3.4 0 6 2 6 6 0 5-3.5 19-6 19 2-4 3.5-13 3.5-18 0-3.2-1.4-5.4-3.5-6.4z")}
    <path d="M16 22h8M16.8 27h6.4M17.6 32h4.8" stroke="#fff" stroke-opacity=".3" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M20 16c-1-4-3.5-6-6-6.5 1 3 2.5 5 4.5 6.5zM20 16c1-4 3.5-6 6-6.5-1 3-2.5 5-4.5 6.5z" fill="${Y2}"/>
    <path d="M20 16c0-4.5 .5-7 1.5-9 1 2.5 1 6.5 .5 9z" fill="${Y1}"/>`,

  /* --- soğan --- */
  sogan: `
    <path d="M20 14c7.5 0 12 6 12 13s-5 14-12 14S8 34 8 27s4.5-13 12-13z" fill="var(--renk)"/>
    ${GOLGE("M20 14c7.5 0 12 6 12 13s-5 14-12 14c-1 0-2-.1-2.9-.3C22.6 39.4 27 33.8 27 27s-4.4-12.4-9.9-13.7c.9-.2 1.9-.3 2.9-.3z")}
    <path d="M20 14c-3 5-4.5 10-4.5 14.5S17 37 20 40M20 14c3 5 4.5 10 4.5 14.5S23 37 20 40"
          stroke="#000" stroke-opacity=".14" stroke-width="1.1" fill="none"/>
    ${PARLA("M12.5 21c1.6-2.8 3.6-4.4 5-4.6-2.4 1.6-4 4.4-4.6 7.8-.4 2-1.2-.6-.4-3.2z")}
    <path d="M20 14c-1-3-1.5-5-1-7 1.2 1.4 2 3 2.3 4.6.6-1.4 1.6-2.6 3-3.4-.3 2.4-1.6 4.4-3.3 5.8z"
          fill="#CFC2A6"/>`,

  /* --- sarımsak --- */
  sarimsak: `
    <path d="M20 16c6.5 0 11 5.5 11 12s-4.5 13-11 13S9 34.5 9 28s4.5-12 11-12z" fill="var(--renk)"/>
    <path d="M20 16c-2.6 4-4 8-4 12s1.4 9 4 13c-5.4-1.2-9-6.6-9-13s3.6-10.8 9-12z" fill="#000" opacity=".1"/>
    <path d="M20 16c2.6 4 4 8 4 12s-1.4 9-4 13c5.4-1.2 9-6.6 9-13s-3.6-10.8-9-12z" fill="#000" opacity=".16"/>
    ${PARLA("M14.5 22c1.4-2.4 3-3.8 4.2-4-2 1.4-3.4 3.8-4 6.6-.3 1.7-1-.5-.2-2.6z")}
    <path d="M20 16c-.8-3-1-5.5-.4-7.5 1.6 1.6 2.4 4 2.4 6.2z" fill="#CFC2A6"/>
    <path d="M20.5 15c1.2-2.6 2.6-4 3.8-4.4-.2 2.4-1.4 4.4-3 5.6z" fill="#BFB295"/>`,

  /* --- ıspanak / semizotu / pazı / roka: yapraklı --- */
  yaprak: `
    <path d="M20 41C10 38 5 29 7 19c8-1 13 4 14.5 11z" fill="${Y2}"/>
    <path d="M20 41c10-3 15-12 13-22-8-1-13 4-14.5 11z" fill="var(--renk)"/>
    <path d="M20 41c-4-6-4-14 0-21 4 7 4 15 0 21z" fill="${Y1}" opacity=".9"/>
    <path d="M20 40V21M20 30l-5-4M20 30l5-4M20 35l-4-3M20 35l4-3"
          stroke="#2F4D1F" stroke-opacity=".5" stroke-width="1" fill="none" stroke-linecap="round"/>`,

  /* --- lahana / marul / kıvırcık: top baş --- */
  lahana: `
    <circle cx="20" cy="27" r="14" fill="var(--renk)"/>
    ${GOLGE("M20 13a14 14 0 0 1 0 28 14 14 0 0 0 0-28z")}
    <path d="M20 13c-5 4-8 9-8 14s3 10 8 14M20 13c5 4 8 9 8 14s-3 10-8 14"
          stroke="#fff" stroke-opacity=".22" stroke-width="1.2" fill="none"/>
    <circle cx="20" cy="27" r="6" fill="#fff" opacity=".14"/>
    <path d="M20 13v28" stroke="#000" stroke-opacity=".12" stroke-width="1.1"/>`,

  /* --- brokoli --- */
  brokoli: `
    <rect x="17.5" y="26" width="5" height="15" rx="2.2" fill="#8DB06A"/>
    <circle cx="13" cy="22" r="6.5" fill="var(--renk)"/>
    <circle cx="27" cy="22" r="6.5" fill="var(--renk)"/>
    <circle cx="20" cy="17" r="8" fill="var(--renk)"/>
    <circle cx="20" cy="24" r="7" fill="var(--renk)"/>
    <g fill="#000" opacity=".16">
      <circle cx="25.5" cy="20" r="2.2"/><circle cx="16" cy="25" r="2"/>
      <circle cx="23" cy="26" r="1.8"/><circle cx="12" cy="24" r="1.8"/>
    </g>
    <g fill="#fff" opacity=".22">
      <circle cx="17" cy="14" r="2.3"/><circle cx="23.5" cy="15.5" r="1.8"/>
      <circle cx="11.5" cy="20" r="1.8"/><circle cx="28" cy="20.5" r="1.6"/>
    </g>`,

  /* --- karnabahar: krem çiçek + yeşil yaprak --- */
  karnabahar: `
    <path d="M8 33c-2-7-.5-13 3.5-17 1.5 6 .5 12-2 17zM32 33c2-7 .5-13-3.5-17-1.5 6-.5 12 2 17z" fill="${Y2}"/>
    <path d="M11 34c-2.5-6-2-11 1-14.5 1 5 .5 10-.5 14.5zM29 34c2.5-6 2-11-1-14.5-1 5-.5 10 .5 14.5z" fill="${Y1}" opacity=".75"/>
    <rect x="17.5" y="28" width="5" height="12" rx="2.2" fill="#9FB87C"/>
    <circle cx="13.5" cy="23" r="6.5" fill="var(--renk)"/>
    <circle cx="26.5" cy="23" r="6.5" fill="var(--renk)"/>
    <circle cx="20" cy="18" r="8.5" fill="var(--renk)"/>
    <circle cx="20" cy="25" r="7.5" fill="var(--renk)"/>
    <g fill="#000" opacity=".1">
      <circle cx="25" cy="21" r="2.4"/><circle cx="15.5" cy="26" r="2.2"/><circle cx="22" cy="27" r="2"/>
    </g>
    <g fill="#fff" opacity=".4">
      <circle cx="17" cy="15" r="2.6"/><circle cx="23.5" cy="16.5" r="2"/><circle cx="12" cy="21" r="2"/>
    </g>`,

  /* --- mantar --- */
  mantar: `
    <path d="M16 24h8v13c0 2-1.6 3.5-4 3.5s-4-1.5-4-3.5z" fill="#E3D6BE"/>
    <path d="M20 24h4v13c0 2-1.6 3.5-4 3.5z" fill="#000" opacity=".12"/>
    <path d="M20 10c7.5 0 13 5.5 13 11 0 2-1.5 3.5-4 3.5H11c-2.5 0-4-1.5-4-3.5 0-5.5 5.5-11 13-11z" fill="var(--renk)"/>
    ${GOLGE("M20 10c7.5 0 13 5.5 13 11 0 2-1.5 3.5-4 3.5h-4c2.5 0 4-1.5 4-3.5 0-4.8-4.2-9.7-10.4-10.9.5-.1 1-.1 1.4-.1z")}
    ${PARLA("M12 17c2-2.8 4.6-4.4 6.6-4.6-3.4 1.4-6 4-7.2 7.2-.7 1.8-1-.2.6-2.6z")}`,

  /* --- maydanoz / dereotu / nane / roka: demet --- */
  demet: `
    <g stroke="${Y2}" stroke-width="1.6" stroke-linecap="round" fill="none">
      <path d="M20 40V18M20 28 11 18M20 28l9-10M20 34l-7-6M20 34l7-6"/>
    </g>
    <g fill="var(--renk)">
      <ellipse cx="20" cy="14" rx="4.5" ry="5"/>
      <ellipse cx="10" cy="16" rx="4" ry="4.5" transform="rotate(-25 10 16)"/>
      <ellipse cx="30" cy="16" rx="4" ry="4.5" transform="rotate(25 30 16)"/>
      <ellipse cx="12.5" cy="26" rx="3.4" ry="3.8" transform="rotate(-30 12.5 26)"/>
      <ellipse cx="27.5" cy="26" rx="3.4" ry="3.8" transform="rotate(30 27.5 26)"/>
    </g>
    <g fill="#fff" opacity=".2">
      <ellipse cx="18.5" cy="12" rx="1.8" ry="2"/><ellipse cx="9" cy="14.5" rx="1.4" ry="1.6"/>
    </g>
    <rect x="15" y="33" width="10" height="4" rx="2" fill="#C9A26A"/>
    <rect x="15" y="33" width="10" height="1.4" rx=".7" fill="#fff" opacity=".35"/>`,

  /* --- pırasa / taze soğan / sap kereviz --- */
  pirasa: `
    <path d="M17 41c-2.5 0-4-1.5-4-4V24h14v13c0 2.5-1.5 4-4 4z" fill="#F0EBDC"/>
    <path d="M20 24h7v13c0 2.5-1.5 4-4 4h-3z" fill="#000" opacity=".1"/>
    <path d="M13 24c-2-6-4-10-7-13 4 0 8 3 11 8zM27 24c2-6 4-10 7-13-4 0-8 3-11 8z" fill="${Y2}"/>
    <path d="M16 24c-.5-7-.5-12 .5-16 1.5 4 2 9 2 16zM24 24c.5-7 .5-12-.5-16-1.5 4-2 9-2 16z" fill="var(--renk)"/>
    <path d="M13 28h14M13 33h14" stroke="#000" stroke-opacity=".1" stroke-width="1"/>`,

  /* --- patates / tatlı patates / kivi --- */
  patates: `
    <path d="M9 26c0-7 5-11 11.5-11C27 15 32 19 31.5 26 31 33 26 40 20 40S9 33 9 26z" fill="var(--renk)"/>
    ${GOLGE("M20.5 15C27 15 32 19 31.5 26 31 33 26 40 20 40c-.8 0-1.6-.1-2.3-.4 4.8-1.3 8.4-7.3 8.8-13.6.3-4.9-2.2-8.4-6.3-10 .1 0 .2 0 .3 0z")}
    ${PARLA("M12.5 22c1.6-2.8 3.8-4.4 5.4-4.6-2.6 1.6-4.6 4.4-5.4 7.6-.5 2-1-.6 0-3z")}
    <g fill="#000" opacity=".22">
      <ellipse cx="16" cy="24" rx="1.4" ry="1"/><ellipse cx="24" cy="21" rx="1.2" ry=".9"/>
      <ellipse cx="22" cy="31" rx="1.3" ry="1"/><ellipse cx="14" cy="32" rx="1.1" ry=".8"/>
    </g>`,

  /* --- bal kabağı --- */
  kabak: `
    <ellipse cx="20" cy="28" rx="16" ry="13" fill="var(--renk)"/>
    <path d="M20 15c-3 4-4.5 8-4.5 13S17 37 20 41M20 15c3 4 4.5 8 4.5 13S23 37 20 41
             M10 17c-1.6 3-2.5 7-2.5 11s.9 8 2.5 11M30 17c1.6 3 2.5 7 2.5 11s-.9 8-2.5 11"
          stroke="#000" stroke-opacity=".16" stroke-width="1.2" fill="none"/>
    ${PARLA("M8 22c1.6-2.8 3.4-4.4 4.6-4.6-2.2 1.8-3.6 4.4-4 7.4-.3 1.8-1.2-.4-.6-2.8z")}
    <rect x="18.4" y="9" width="3.2" height="7" rx="1.4" fill="#6B7A3A"/>
    <path d="M21.6 11c2.5-2.5 5-2.6 6.4-2-.6 2.4-2.8 4-6.4 4z" fill="${Y1}"/>`,

  /* --- taze mısır --- */
  misir: `
    <path d="M12 20c-3-5-6-8-9-9 1 5 3.5 9 7 11zM28 20c3-5 6-8 9-9-1 5-3.5 9-7 11z" fill="${Y2}"/>
    <path d="M20 8c4.5 0 7.5 4 7.5 11s-3 22-7.5 22-7.5-15-7.5-22S15.5 8 20 8z" fill="var(--renk)"/>
    ${GOLGE("M20 8c4.5 0 7.5 4 7.5 11s-3 22-7.5 22c2.6 0 4.4-15 4.4-22S22.6 8 20 8z")}
    <g fill="#000" opacity=".16">
      <path d="M14 16h12M13.5 21h13M13.5 26h13M14 31h12M15 36h10"/>
    </g>
    <g stroke="#000" stroke-opacity=".18" stroke-width=".9">
      <path d="M14 16h12M13.2 21h13.6M13.2 26h13.6M14 31h12M15.4 36h9.2"/>
      <path d="M17 10v30M20 8.5v32M23 10v30"/>
    </g>
    ${PARLA("M16 13c1-1.6 2-2.4 2.8-2.4-1.4 1.6-2.2 4.4-2.4 8-.1 2-1.4-3.6-.4-5.6z")}`,

  /* --- bakla / bezelye / taze fasulye / bamya: kapçık --- */
  bakla: `
    <path d="M28 8c3 2 4 7 1 14S18 36 12 40c-2-3-1-9 3-16S25 10 28 8z" fill="var(--renk)"/>
    ${GOLGE("M28 8c3 2 4 7 1 14S18 36 12 40c-.4-.6-.7-1.3-.9-2.2 5.4-4.3 11.9-12.3 14.2-18 1.2-3 1.5-6.1 1-8.6.6.2 1.2.5 1.7.8z")}
    <g fill="#000" opacity=".2">
      <ellipse cx="24" cy="14" rx="2.6" ry="2.2" transform="rotate(-40 24 14)"/>
      <ellipse cx="20" cy="22" rx="2.6" ry="2.2" transform="rotate(-40 20 22)"/>
      <ellipse cx="16" cy="30" rx="2.6" ry="2.2" transform="rotate(-40 16 30)"/>
    </g>
    ${PARLA("M26.5 10c1.2 1.6 1.4 4 .6 6.4-.3-2.4-1-4.2-2-5.4-.8-1 .8-2 1.4-1z")}
    <path d="M28 8c1-2.4 2.4-3.6 3.6-4-.2 2.2-1.4 3.8-2.8 4.8z" fill="${Y2}"/>`,

  /* --- enginar --- */
  enginar: `
    <rect x="18.5" y="30" width="3" height="11" rx="1.4" fill="#8DA05E"/>
    <path d="M20 8c7 0 11 6 11 12 0 7-5 13-11 13S9 27 9 20C9 14 13 8 20 8z" fill="var(--renk)"/>
    <g fill="#000" opacity=".18">
      <path d="M20 8c-3 3-4.5 7-4.5 12s1.5 9 4.5 13M20 8c3 3 4.5 7 4.5 12s-1.5 9-4.5 13"/>
    </g>
    <g stroke="#000" stroke-opacity=".2" stroke-width="1" fill="none">
      <path d="M20 8c-3 3-4.5 7-4.5 12s1.5 9 4.5 13M20 8c3 3 4.5 7 4.5 12s-1.5 9-4.5 13"/>
      <path d="M10 17h20M11.5 24h17M14 30h12"/>
    </g>
    ${PARLA("M13 15c1.6-2.6 3.4-4 4.6-4.2-2.2 1.6-3.8 4-4.4 7-.4 1.8-1.2-.4-.2-2.8z")}`,

  /* --- avokado --- */
  avokado: `
    <path d="M20 9c5 0 8 5 8 10 0 1.5 3 4 3 9 0 7-5 13-11 13S9 35 9 28c0-5 3-7.5 3-9 0-5 3-10 8-10z" fill="#3F5D27"/>
    <path d="M20 13c3.6 0 5.8 3.8 5.8 7.6 0 1.4 2.7 3.4 2.7 7.6 0 5.4-3.8 9.8-8.5 9.8s-8.5-4.4-8.5-9.8c0-4.2 2.7-6.2 2.7-7.6C14.2 16.8 16.4 13 20 13z" fill="var(--renk)"/>
    <ellipse cx="20" cy="28" rx="5" ry="5.5" fill="#8A5A2B"/>
    <ellipse cx="18.6" cy="26.4" rx="1.8" ry="2" fill="#fff" opacity=".25"/>
    ${PARLA("M14.5 20c1-2.4 2.2-3.6 3-3.8-1.6 1.6-2.6 4-2.8 7-.1 1.8-1-.8-.2-3.2z")}`,

  /* --- üzüm / yaban mersini: salkım --- */
  salkim: `
    <path d="M20 12v6" stroke="${SAP}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M21 13c3-3.5 6.5-3.6 8-3-.5 3-3.2 5.4-8 5z" fill="${Y1}"/>
    <g fill="var(--renk)">
      <circle cx="14" cy="21" r="4.3"/><circle cx="22" cy="20" r="4.3"/>
      <circle cx="18" cy="27" r="4.3"/><circle cx="26" cy="26" r="4.3"/>
      <circle cx="13" cy="30" r="4.3"/><circle cx="21.5" cy="34" r="4.3"/>
    </g>
    <g fill="#000" opacity=".2">
      <circle cx="24" cy="28" r="2"/><circle cx="19.5" cy="29" r="1.8"/><circle cx="15" cy="32" r="1.8"/>
    </g>
    <g fill="#fff" opacity=".32">
      <circle cx="12.6" cy="19.4" r="1.5"/><circle cx="20.6" cy="18.4" r="1.4"/><circle cx="16.6" cy="25.4" r="1.3"/>
    </g>`,

  /* --- limon / portakal / mandalina / greyfurt --- */
  turunc: `
    <circle cx="20" cy="27" r="13.5" fill="var(--renk)"/>
    ${GOLGE("M20 13.5a13.5 13.5 0 0 1 0 27 13.5 13.5 0 0 0 0-27z")}
    <g fill="#fff" opacity=".18">
      <circle cx="15" cy="22" r=".8"/><circle cx="24" cy="20" r=".7"/><circle cx="26" cy="30" r=".8"/>
      <circle cx="14" cy="32" r=".7"/><circle cx="20" cy="35" r=".7"/>
    </g>
    ${PARLA("M12.5 21c1.8-2.8 4-4.4 5.6-4.6-2.8 1.6-4.8 4.4-5.6 7.6-.5 2-1.2-.6 0-3z")}
    <circle cx="20" cy="14" r="2" fill="#000" opacity=".18"/>
    <path d="M21 13c2.6-3 5.6-3 7-2.4-.6 2.6-3 4.4-7 4z" fill="${Y1}"/>`,

  /* --- çilek --- */
  cilek: `
    <path d="M20 41c-6 0-11-6.5-11-13 0-5 5-8 11-8s11 3 11 8c0 6.5-5 13-11 13z" fill="var(--renk)"/>
    ${GOLGE("M20 20c6 0 11 3 11 8 0 6.5-5 13-11 13-.8 0-1.6-.1-2.3-.3 4.8-1.3 8.3-7 8.3-12.7 0-4.3-3.6-7.2-8.4-7.9.5 0 .9-.1 1.4-.1z")}
    <g fill="#F7E9A0">
      <ellipse cx="15" cy="26" rx=".9" ry="1.2"/><ellipse cx="21" cy="25" rx=".9" ry="1.2"/>
      <ellipse cx="26" cy="28" rx=".9" ry="1.2"/><ellipse cx="18" cy="31" rx=".9" ry="1.2"/>
      <ellipse cx="24" cy="34" rx=".9" ry="1.2"/><ellipse cx="14" cy="32" rx=".9" ry="1.2"/>
      <ellipse cx="20" cy="37" rx=".9" ry="1.2"/>
    </g>
    <path d="M20 21c-3 0-5.5-1.4-7.5-3 2.6-.8 4.8-.4 6.4.6-1-1.6-1.2-3.6-.6-5.4
             1.2 1.4 2 3 2.2 4.6.9-1.6 2.3-2.8 4-3.4-.2 1.8-1 3.4-2.2 4.6 1.6-1 3.8-1.4 6.4-.6
             C25.5 19.6 23 21 20 21z" fill="${Y2}"/>
    <rect x="19.2" y="8.5" width="1.8" height="5" rx=".9" fill="${Y1}"/>`,

  /* --- muz --- */
  muz: `
    <path d="M11 13c1 10 6 17 13.5 19.5 3.5 1.2 6 .5 7-1-1 4-5 7-10 6C13 36 8 27 8 16c0-2.5 2.5-4 3-3z" fill="var(--renk)"/>
    ${GOLGE("M24.5 32.5c3.5 1.2 6 .5 7-1-1 4-5 7-10 6-2-.3-3.8-1-5.4-2 2.6.3 5.6-.8 8.4-3z")}
    ${PARLA("M10.5 16c.4 6 2.6 11 6 14.4C12 28 9.6 22.6 9.4 16c0-1.4 1-1.4 1.1 0z")}
    <path d="M8 16c0-2.5 2.5-4 3-3l.3 2.6c-1.2-.6-2.4-.4-3.3.4z" fill="#6B5A2A"/>
    <path d="M28.5 36.5c1.6.4 2.6 1 3 1.8-1.4.6-2.8.5-4-.4z" fill="#6B5A2A"/>`,

  /* --- armut / ayva / incir --- */
  armut: `
    <path d="M20 13c2.5 0 4 2.5 4 5.5 0 3 5 5.5 5 11.5 0 6-4 11-9 11s-9-5-9-11c0-6 5-8.5 5-11.5 0-3 1.5-5.5 4-5.5z" fill="var(--renk)"/>
    ${GOLGE("M24 18.5c0 3 5 5.5 5 11.5 0 6-4 11-9 11-.8 0-1.6-.1-2.3-.4 3.9-1.2 6.8-5.7 6.8-10.6 0-5-3.5-7.8-4.6-10.3z")}
    ${PARLA("M14.5 26c1-2.2 2.2-3.4 3-3.6-1.6 1.6-2.6 4-2.8 7-.1 1.8-1-1-.2-3.4z")}
    <rect x="19.2" y="7" width="1.8" height="7" rx=".9" fill="${SAP}"/>
    <path d="M21 10c2.5-3 5.5-3 7-2.4-.6 2.6-3 4.4-7 4z" fill="${Y1}"/>`,

  /* --- karpuz / kavun --- */
  karpuz: `
    <circle cx="20" cy="26" r="15" fill="var(--renk)"/>
    <g stroke="#1F4722" stroke-opacity=".55" stroke-width="2.2" fill="none" stroke-linecap="round">
      <path d="M11 15c-1.5 6-1.5 13 0 21M20 11.5c-2 8-2 21 0 29M29 15c1.5 6 1.5 13 0 21"/>
    </g>
    ${GOLGE("M20 11a15 15 0 0 1 0 30 15 15 0 0 0 0-30z")}
    ${PARLA("M11 19c1.8-3 4-4.6 5.6-4.8-3 1.8-5 4.8-5.8 8.2-.5 2-1.2-.6.2-3.4z")}
    <path d="M20.5 11.5c.5-2.5 1.5-4 3-4.5-.3 2.5-1.3 4-3 4.5z" fill="${SAP}"/>`,

  /* --- pancar / turp / kereviz kökü --- */
  pancar: `
    <g stroke="${Y2}" stroke-width="1.6" fill="none" stroke-linecap="round">
      <path d="M20 20V9M20 20 13 11M20 20l7-9"/>
    </g>
    <g fill="${Y1}">
      <ellipse cx="20" cy="7" rx="3.4" ry="4"/>
      <ellipse cx="12" cy="9.5" rx="3" ry="3.6" transform="rotate(-28 12 9.5)"/>
      <ellipse cx="28" cy="9.5" rx="3" ry="3.6" transform="rotate(28 28 9.5)"/>
    </g>
    <path d="M20 18c6 0 10 4.5 10 10 0 6-4.5 10-10 10s-10-4-10-10c0-5.5 4-10 10-10z" fill="var(--renk)"/>
    ${GOLGE("M20 18c6 0 10 4.5 10 10 0 6-4.5 10-10 10-.8 0-1.6-.1-2.3-.3 4.4-1.1 7.5-5 7.5-9.7 0-4.9-2.9-8.6-7.4-9.8.7-.1 1.4-.2 2.2-.2z")}
    <path d="M20 38c.5 2 1 3.5 2 5-2-.5-3-2-3.4-4.6z" fill="var(--renk)"/>
    ${PARLA("M13.5 24c1.2-2.2 2.8-3.4 4-3.6-2 1.4-3.4 3.6-4 6.2-.4 1.6-1-.6 0-2.6z")}`,

  /* --- ananas --- */
  ananas: `
    <g fill="${Y2}">
      <path d="M20 16c-1-6-1-9 0-12 1 3 1 6 0 12z"/>
      <path d="M18 16c-3-5-5-7-8-8 1 4 3.5 7 8 8z"/>
      <path d="M22 16c3-5 5-7 8-8-1 4-3.5 7-8 8z"/>
    </g>
    <path d="M20 16c6 0 10 3.5 10 10s-3 15-10 15-10-9-10-15 4-10 10-10z" fill="var(--renk)"/>
    <g stroke="#000" stroke-opacity=".2" stroke-width=".9" fill="none">
      <path d="M11 22l18 10M11 32l18-10M11 27h18"/>
    </g>
    ${PARLA("M13.5 21c1.4-2.2 3-3.4 4.2-3.6-2.2 1.6-3.6 4-4.2 7-.4 1.8-1-1-.0-3.4z")}`,

  /* --- incir: damla --- */
  damla: `
    <path d="M20 12c1 4 10 7 10 16 0 7-4.5 13-10 13s-10-6-10-13c0-9 9-12 10-16z" fill="var(--renk)"/>
    ${GOLGE("M24 17.5c3.5 3 6 6.5 6 10.5 0 7-4.5 13-10 13-.8 0-1.6-.1-2.3-.4 4.3-1.2 7.5-6.2 7.5-12.6 0-4-1.5-7.5-3.5-10.5z")}
    ${PARLA("M14.5 24c1-2.2 2.2-3.6 3-3.8-1.6 1.8-2.6 4.2-2.8 7.2-.1 1.8-1-1-.2-3.4z")}
    <rect x="19.2" y="7" width="1.8" height="6" rx=".9" fill="${SAP}"/>
    <path d="M21 10c2.2-2.6 5-2.6 6.2-2-.5 2.4-2.6 4-6.2 3.6z" fill="${Y1}"/>`,
};

/* ürün id → şekil */
const URUN_BICIM = {
  /* sebzelik */
  domates: "domates", cherrydomates: "domates",
  salatalik: "uzun", kabak: "uzun",
  biber: "biber", kirmizibiber: "biber", sivribiber: "biber", carliston: "biber", kapya: "biber",
  dolmalikbiber: "dolmalik",
  havuc: "havuc", patlican: "patlican", mantar: "mantar",
  brokoli: "brokoli", karnabahar: "karnabahar",
  marul: "lahana", kivircik: "lahana", lahana: "lahana", kirmizilahana: "lahana",
  ispanak: "yaprak", semizotu: "yaprak", pazi: "yaprak",
  maydanoz: "demet", dereotu: "demet", feslegen: "demet", tazenane: "demet",
  roka: "demet", tere: "demet",
  pirasa: "pirasa", tazesogan: "pirasa", sapkereviz: "pirasa", tazesarimsak: "pirasa",
  tazefasulye: "bakla", bezelye: "bakla", bakla: "bakla", bamya: "bakla",
  enginar: "enginar", balkabagi: "kabak", tatlipatates: "patates",
  tazemisir: "misir", pancar: "pancar", turp: "pancar", kereviz: "pancar",
  avokado: "avokado",
  /* tezgah */
  sogan: "sogan", kirmizisogan: "sogan", sarimsak: "sarimsak", patates: "patates",
  elma: "elma", seftali: "elma", kayisi: "elma", erik: "elma",
  armut: "armut", ayva: "armut", incir: "damla",
  muz: "muz", uzum: "salkim", yabanmersini: "salkim",
  portakal: "turunc", limon: "turunc", mandalina: "turunc", greyfurt: "turunc",
  cilek: "cilek", karpuz: "karpuz", kavun: "karpuz",
  nar: "domates", trabzonhurma: "domates", kivi: "patates", ananas: "ananas",
};
