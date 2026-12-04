/* =========================================================
   VERTEXMONK — editable content
   Everything the sections render from lives here.
   ========================================================= */
window.VM = window.VM || {};

VM.data = {
  /* ---------- Section 3: process stages ----------
     Times and percentages are placeholders — edit freely.
     `img` is a base path: "@1x.webp", "@2x.webp" and "-thumb.webp" are appended. */
  stages: [
    {
      num: '01', word: 'SILHOUETTE', label: 'Silhouette', code: 'STG-01',
      img: 'assets/process/stage-01-silhouette',
      tool: 'CONCEPT / PHOTOSHOP', output: 'READABLE SHAPE', time: '~6 HRS',
      form: 30, detail: 5, ready: 5,
      desc: 'Every character starts as a shape. If the silhouette reads at a glance, the design works.'
    },
    {
      num: '02', word: 'SCULPT', label: 'Sculpt', code: 'STG-02',
      img: 'assets/process/stage-02-sculpt',
      tool: 'ZBRUSH', output: 'HIGH-RES SCULPT', time: '~40 HRS',
      form: 85, detail: 60, ready: 15,
      desc: 'Form, anatomy and every strap and seam, built in clay first.'
    },
    {
      num: '03', word: 'TOPOLOGY', label: 'Topology', code: 'STG-03',
      img: 'assets/process/stage-03-topology',
      tool: 'MAYA', output: 'GAME-READY MESH', time: '~24 HRS',
      form: 95, detail: 75, ready: 60,
      desc: 'A clean, animation-ready mesh. The part tech artists check first.'
    },
    {
      num: '04', word: 'FINAL', label: 'Final', code: 'STG-04',
      img: 'assets/process/stage-04-final',
      tool: 'SUBSTANCE / UNREAL', output: '4K PBR · IN-ENGINE', time: '~36 HRS',
      form: 100, detail: 100, ready: 100,
      desc: 'Textured, groomed, lit and in-engine. Ready to ship.'
    }
  ],

  /* ---------- Section 4: portfolio rows ----------
     IMPORTANT: real Call of Duty artwork is Activision's IP and must not go live
     without written permission. Every row uses the same placeholder image for now;
     swap `img` per row once cleared assets are supplied.
     PLACEHOLDER: the Modern Warfare 4 credit is unannounced — confirm before launch. */
  portfolio: [
    { title: 'MODERN WARFARE 4', year: '2026', studio: 'INFINITY WARD', status: 'PENDING CLEARANCE', img: 'assets/portfolio/preview-placeholder' },
    { title: 'BLACK OPS 7', year: '2025', studio: 'TREYARCH', status: 'SHIPPED · 2025', img: 'assets/portfolio/preview-placeholder' },
    { title: 'BLACK OPS 6', year: '2024', studio: 'TREYARCH', status: 'SHIPPED · 2024', img: 'assets/portfolio/preview-placeholder' },
    { title: 'MODERN WARFARE 3', year: '2023', studio: 'INFINITY WARD + SHG', status: 'SHIPPED · 2023', img: 'assets/portfolio/preview-placeholder' },
    { title: 'WARZONE', year: '2023', studio: 'INFINITY WARD', status: 'LIVE SINCE 2020', img: 'assets/portfolio/preview-placeholder' },
    { title: 'BLACK OPS 4', year: '2018', studio: 'TREYARCH', status: 'SHIPPED · 2018', img: 'assets/portfolio/preview-placeholder' },
    { title: 'WWII', year: '2017', studio: 'SLEDGEHAMMER', status: 'SHIPPED · 2017', img: 'assets/portfolio/preview-placeholder' }
  ],
  // Placeholder copy for the expanded detail view (same for every title until real copy exists).
  portfolioBlurb: 'Placeholder copy. Vertexmonk contributed character art to this title inside the partner studio’s pipeline — heads, hair, gear and clothing built to their standards and delivered on their milestones. Specifics remain under NDA.',

  /* ---------- Section 5: base intel + stat chips ---------- */
  intel: [
    ['HQ', 'GUWAHATI, ASSAM'],
    ['COORDS', '26.14°N · 91.73°E'],
    ['ESTABLISHED', '2014'],
    ['TEAM', 'SENIOR · BOUTIQUE'],
    ['TIMEZONE', 'IST · UTC+5:30'],
    ['STATUS', 'ACCEPTING PROJECTS']
  ],
  stats: [
    { value: 11, pad: 2, suffix: ' +', label: 'Titles shipped' },
    { value: 12, pad: 2, suffix: '', label: 'Years in production' },
    { value: 3, pad: 2, suffix: '', label: 'AAA studios served' }
  ]
};
