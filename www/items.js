/* =====================================================================
   PIXEL REALM - ITEM KUSTOM (items.js)
   Cara menambah item baru, TANPA menyentuh game.js:
     1. Taruh sprite sheet PNG (latar transparan) di folder  www/assets/
     2. Tambahkan 1 blok { ... } di PR_ITEMS di bawah ini
     3. Simpan, deploy. Item otomatis: muncul di Shop, masuk backpack saat dibeli,
        bisa dipakai/dilepas (ketuk item di Backpack), tampil animasi di karakter
        dan terlihat oleh pemain lain.
   Uji cepat tanpa beli: buka game dengan  ?give=100  di URL (akun biasa: hanya
   moderator/developer; mode guest: bebas). Pisahkan beberapa id dengan koma.
   ===================================================================== */
window.PR_ITEMS = [
  {
    id: 100,                       // nomor unik, mulai dari 100 (jangan dipakai ulang)
    name: 'Malevolent Hair',       // nama di Shop / Backpack
    slot: 'hair',                  // satu item per slot dipakai sekaligus (hair, hat, back, face, ...)
    price: 5000,                   // harga gems di Shop. Hapus baris ini = tidak dijual
    sheet: 'assets/Malevolent_Hair_Animated.png',
    cols: 4, rows: 3, frames: 12,  // susunan sprite sheet (kolom x baris) dan jumlah frame yang dipakai
    fps: 10,                       // kecepatan animasi (frame per detik). 12 frame / 10 fps = 1,2 detik per putaran
    scale: 0.22,                   // ukuran: 1 px gambar = 0.22 px sprite karakter (naikkan = lebih besar)
    anchor: [                      // titik pada frame (0..1) yang menempel di kepala; 1 pasang untuk semua frame, atau 1 pasang per frame
      [0.62, 0.57], [0.63, 0.575], [0.64, 0.57], [0.66, 0.57],
      [0.68, 0.58], [0.69, 0.55], [0.69, 0.53], [0.67, 0.54],
      [0.68, 0.54], [0.67, 0.53], [0.67, 0.535], [0.70, 0.54]
    ],
    offset: [2.5, -1.5],           // geser manual (px sprite): [maju(+)/mundur(-), turun(+)/naik(-)]
    faceCut: [6.2, 5.1, 1.5, 4.5], // 'jendela wajah' agar wajah tidak tertutup: [lebar, tinggi, geser x, geser y] px sprite dari titik anchor. Hapus baris ini = tidak dilubangi
    layer: 'front',                // 'front' = dipakai di atas kepala/badan, 'back' = di belakang badan
    trail: 'left',                 // arah gambar mengalir: 'left' | 'right' | 'none'. Otomatis dicerminkan agar selalu di belakang karakter
    hideBaseHair: true             // true = sembunyikan rambut bawaan saat dipakai
  },
       {
    id: 102,
    name: 'Snapback PixelRealm',
    slot: 'hat',
    price: 700,
    sheet: 'assets/snapback.png',
    cols: 1, rows: 1, frames: 1, 
    scale: 0.06,
    anchor: [0.55, 0.85],
    layer: 'front',
    trail: 'left'
  },
     {
    id: 103,
    name: 'Malevolent Hair',
    slot: 'hair',
    price: 1500,
    sheet: 'assets/malevolent_hair.png',
    cols: 1,
    rows: 1,
    frames: 1,
    scale: 0.055,
    anchor: [0.5, 0.55],
    layer: 'front',
    trail: 'left',
    hideBaseHair: true
     },
    {
    id: 104,
    name: 'Silver Spiky Hair',
    slot: 'hair',
    price: 1800,
    sheet: 'assets/silver_spiky_hair.png',
    cols: 1,
    rows: 1,
    frames: 1,
    scale: 0.055,
    anchor: [0.55, 0.75],
    layer: 'front',
    trail: 'right',
    hideBaseHair: true
    }  ,{
    id: 107,
    name: 'Gamer Hair',
    slot: 'hair',
    price: 1600,
    sheet: 'assets/gamer_undercut_hair.png',
    cols: 1,
    rows: 1,
    frames: 1,
    scale: 0.065,
    anchor: [0.47, 0.60],
    layer: 'front',
    trail: 'left',
       hideBaseHair: true
    }  ,{
    id: 109,
    name: 'Dias Hair',
    slot: 'hair',
    price: 2300,
    sheet: 'assets/curly_brown_hair.png',
    cols: 1,
    rows: 1,
    frames: 1,
    scale: 0.070,
    anchor: [0.53, 0.55],
    layer: 'front',
    trail: 'right',
       hideBaseHair: true
    }  ,{
    id: 112,
    name: 'Beanie PixelRealm',
    slot: 'hat',
    price: 2100,
    sheet: 'assets/beanie_pr.png',
    cols: 1,
    rows: 1,
    frames: 1,
    scale: 0.030,
    anchor: [0.51, 0.79],
    layer: 'front',
    trail: 'left'
    },
    {
    id: 120,
    name: 'Phoenix Wings',
    slot: 'wing',                  // slot wing = sayap bawaan otomatis disembunyikan saat dipakai
    price: 8000,
    doubleJump: true,              // pemakai bisa double jump
    sheet: 'assets/phoenix_wings.png',
    cols: 3, rows: 2, frames: 6,   // 6 pose sepasang sayap (kiri+kanan sudah simetris dalam 1 frame)
    fps: 6,
    states: {                      // pose sayap mengikuti keadaan karakter (frame dihitung dari 0)
      idle: { f: [0, 1], fps: 2.5 },   // diam / jalan
      jump: { f: [2, 3], fps: 8 },     // lompat biasa
      dj:   { f: [4, 5], fps: 10 }     // setelah double jump
    },
    scale: 0.28,
    anchor: [0.5, 0.496],          // titik tengah sepasang sayap = menempel di punggung
    offset: [0, -4],               // naik sedikit ke bahu
    layer: 'back',                 // di belakang badan
    trail: 'none'                  // simetris, tidak perlu dicerminkan
    },
      {
    id: 121,
    name: 'Diamond Peacock Wing',
    slot: 'wing',                  // sayap bawaan otomatis disembunyikan saat dipakai
    price: 12000,
    doubleJump: true,
    sheet: 'assets/diamond_peacock_wing.png',
    cols: 3, rows: 2, frames: 6,   // frame 0-1 = diam, 2-5 = jump / double jump (terbentang)
    fps: 6,
    states: {
      idle: { f: [0, 1], fps: 2.5 },   // diam / jalan (statis)
      jump: { f: [2, 3], fps: 7 },     // lompat biasa
      dj:   { f: [4, 5], fps: 7 }      // double jump (kipas merak terbuka)
    },
    scale: 0.30,
    anchor: [0.5, 0.669],
    offset: [0, -3],
    layer: 'back',
    trail: 'none'
      },
       {
    id: 122,
    name: 'Demon Wing',
    slot: 'wing',                  // sayap bawaan otomatis disembunyikan saat dipakai
    price: 10000,
    doubleJump: true,
    sheet: 'assets/demon_wing.png',
    cols: 3, rows: 1, frames: 3,   // 0 = diam (terlipat), 1 = lompat, 2 = double jump (terbentang)
    fps: 6,
    states: {
      idle: { f: [0], fps: 1 },
      jump: { f: [1], fps: 1 },
      dj:   { f: [2], fps: 1 }
    },
    scale: 0.30,
    anchor: [0.5, 0.5],
    offset: [0, -3],
    layer: 'back',
    trail: 'none'
       }
   
   
   
   

   

  /* CONTOH item tidak beranimasi (cukup 1 frame):
  ,{ id: 101, name: 'Topi Merah', slot: 'hat', price: 800,
     sheet: 'assets/topi_merah.png', cols: 1, rows: 1, frames: 1,
     scale: 0.12, anchor: [0.5, 0.85], layer: 'front', trail: 'none' }
  */
];

/* =====================================================================
   BLOK BARU (PR_BLOCKS) - id 50-99 (id blok disimpan di dunia, maksimal 255)
   Kolom: id, name, hard (berapa kali dipukul), solid (false = bisa dilewati),
          price + qty (harga gems & jumlah per pembelian di Shop; hapus price = tidak dijual),
          gem [peluang, min, max] (drop gems saat dihancurkan), color,
          art(x, F, sp, bevel, r) = gambar 16x16 piksel (opsional; tanpa art = warna polos + bintik)
          F(x,kiri,atas,lebar,tinggi,warna)  sp(x,r,[warna],jumlah)  bevel(x)  r() = acak
   TANAMAN (PR_CROPS): seed -> sprout -> tree. Tanam di rumput/tanah, tumbuh sendiri,
          Fertilizer mempercepat. Saat tree dipanen: gems + seed + produce (blok id 5x).
   ===================================================================== */
window.PR_BLOCKS = [
  { id: 50, name: 'Steel Block', hard: 6, price: 90, qty: 10, gem: [.35, 1, 3], color: '#8d99a8',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#8d99a8'); sp(x, r, ['#a3aebc', '#7b8794'], 26);
      F(x, 0, 7, 16, 2, '#6b7684'); F(x, 0, 7, 16, 1, '#b7c1cd');
      for (const [a, b] of [[2, 2], [13, 2], [2, 12], [13, 12]]) { F(x, a, b, 2, 2, '#5c6672'); F(x, a, b, 1, 1, '#d0d8e2'); }
      bevel(x);
    } },
  { id: 51, name: 'Obsidian', hard: 9, price: 180, qty: 10, gem: [.45, 2, 4], color: '#2a1f40',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#231a35'); sp(x, r, ['#2f2347', '#1a1229', '#3b2c5c'], 40);
      F(x, 3, 2, 1, 5, '#5a45a0'); F(x, 4, 2, 3, 1, '#7a64c8'); F(x, 10, 9, 1, 4, '#5a45a0'); F(x, 11, 12, 3, 1, '#7a64c8');
      bevel(x);
    } },
  { id: 52, name: 'Marble', hard: 5, price: 80, qty: 10, gem: [.3, 1, 3], color: '#e6e4ee',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#e6e4ee'); sp(x, r, ['#f6f5fb', '#d3d0de'], 24);
      F(x, 2, 3, 3, 1, '#a9a5bb'); F(x, 4, 4, 3, 1, '#a9a5bb'); F(x, 6, 5, 2, 2, '#a9a5bb');
      F(x, 9, 9, 3, 1, '#b8b4c9'); F(x, 11, 10, 3, 1, '#b8b4c9'); F(x, 8, 8, 1, 1, '#b8b4c9');
      bevel(x);
    } },
  { id: 53, name: 'Cheese Block', hard: 2, price: 40, qty: 10, gem: [.2, 1, 2], color: '#f2c94c',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#f2c94c'); sp(x, r, ['#f8dc7a', '#e0b13a'], 22);
      for (const [a, b, w] of [[3, 3, 3], [10, 5, 2], [5, 10, 2], [11, 11, 3]]) { F(x, a, b, w, w, '#d59a22'); F(x, a, b, w, 1, '#b97f14'); }
      bevel(x);
    } },
  { id: 54, name: 'Hay Block', hard: 2, price: 30, qty: 10, color: '#d9b84a',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#d9b84a');
      for (let i = 0; i < 40; i++) F(x, r() * 14 | 0, r() * 16 | 0, 2 + (r() * 3 | 0), 1, ['#efd36e', '#b8993a', '#c9a73f'][r() * 3 | 0]);
      F(x, 0, 5, 16, 1, '#8a6d22'); F(x, 0, 10, 16, 1, '#8a6d22'); bevel(x);
    } },
  { id: 55, name: 'Pumpkin Block', hard: 2, price: 45, qty: 10, color: '#e0782a',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#e0782a'); sp(x, r, ['#f08c3a', '#c8651c'], 24);
      for (const a of [3, 7, 11]) F(x, a, 1, 1, 14, '#b85a16');
      F(x, 7, 0, 2, 2, '#4f8f2e'); bevel(x);
    } },
  { id: 56, name: 'Cotton Block', hard: 1, price: 35, qty: 10, color: '#f4f4fa',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#f4f4fa'); sp(x, r, ['#ffffff', '#dfe3f0', '#e8ebf5'], 40);
      F(x, 0, 14, 16, 2, '#cfd5e8'); F(x, 14, 0, 2, 16, '#d8ddee'); bevel(x);
    } },
  { id: 57, name: 'Wooden Fence', hard: 2, solid: false, price: 15, qty: 10, color: '#a5703c',
    art(x, F) {
      F(x, 2, 2, 3, 14, '#a5703c'); F(x, 11, 2, 3, 14, '#a5703c'); F(x, 2, 2, 1, 14, '#c28a4a'); F(x, 11, 2, 1, 14, '#c28a4a');
      F(x, 0, 5, 16, 2, '#8d5d31'); F(x, 0, 10, 16, 2, '#8d5d31'); F(x, 0, 5, 16, 1, '#b98349'); F(x, 0, 10, 16, 1, '#b98349');
    } },
  { id: 59, name: 'Wooden Platform', hard: 2, platform: true, price: 20, qty: 10, color: '#a5703c',
    // platform: bisa ditembus dari bawah, dipijak dari atas. Tahan S / panah bawah untuk turun menembusnya.
    art(x, F) {
      F(x, 0, 0, 16, 4, '#a5703c'); F(x, 0, 0, 16, 1, '#c8914f'); F(x, 0, 3, 16, 1, '#6e4521');
      for (const a of [4, 8, 12]) F(x, a, 1, 1, 2, '#7d5128');
      F(x, 0, 0, 1, 4, '#7d5128'); F(x, 15, 0, 1, 4, '#7d5128');
      F(x, 1, 4, 2, 2, '#7d5128'); F(x, 13, 4, 2, 2, '#7d5128');
    } },
  { id: 58, name: 'Cloud', hard: 1, solid: false, price: 25, qty: 10, color: '#f4f9ff',
    art(x, F) {
      F(x, 3, 8, 11, 5, '#f4f9ff'); F(x, 5, 5, 6, 4, '#ffffff'); F(x, 9, 6, 4, 3, '#ffffff'); F(x, 2, 10, 2, 3, '#e3eefa'); F(x, 4, 12, 10, 1, '#cfe0f2');
    } }
];

window.PR_CROPS = [
  { name: 'Wooden Platform', seed: 69, sprout: 70, tree: 71, grow: 50, price: 20, qty: 3, color: '#a5703c',
    produce: 59, produceQty: [2, 4], gems: [1, 4], seeds: [1, 3],
    treeArt(x, F, sp, bevel, r) {
      F(x, 7, 8, 2, 8, '#7a4f2a'); F(x, 7, 8, 1, 8, '#5e3b1d');
      F(x, 3, 5, 10, 3, '#5aa032'); F(x, 5, 2, 6, 4, '#68b03e'); F(x, 6, 1, 4, 1, '#86cc54');
      F(x, 1, 10, 6, 2, '#a5703c'); F(x, 1, 10, 6, 1, '#c8914f'); F(x, 9, 12, 6, 2, '#a5703c'); F(x, 9, 12, 6, 1, '#c8914f');
    } },
  { name: 'Wheat', seed: 60, sprout: 61, tree: 62, grow: 75, price: 30, qty: 3, color: '#e6c14a',
    produce: 54, produceQty: [1, 3], gems: [3, 8], seeds: [1, 3],
    treeArt(x, F, sp, bevel, r) {
      for (const a of [3, 7, 11]) { F(x, a + 1, 5, 1, 11, '#7a9a3a'); F(x, a, 1, 3, 6, '#e6c14a'); F(x, a + 1, 0, 1, 1, '#f6dc7a'); F(x, a, 3, 1, 1, '#b8962a'); F(x, a + 2, 4, 1, 1, '#b8962a'); }
    } },
  { name: 'Pumpkin', seed: 63, sprout: 64, tree: 65, grow: 100, price: 45, qty: 3, color: '#e0782a',
    produce: 55, produceQty: [1, 2], gems: [4, 10], seeds: [1, 3],
    treeArt(x, F, sp, bevel, r) {
      F(x, 1, 3, 4, 2, '#3f8f3a'); F(x, 11, 2, 4, 2, '#3f8f3a'); F(x, 7, 2, 2, 3, '#4f8f2e');
      F(x, 3, 6, 10, 9, '#e0782a'); F(x, 2, 8, 12, 5, '#e0782a'); F(x, 5, 6, 1, 9, '#b85a16'); F(x, 8, 6, 1, 9, '#b85a16'); F(x, 11, 7, 1, 7, '#b85a16'); F(x, 4, 7, 2, 1, '#f5a050');
    } },
  { name: 'Cotton', seed: 66, sprout: 67, tree: 68, grow: 60, price: 25, qty: 3, color: '#f4f4fa',
    produce: 56, produceQty: [2, 4], gems: [2, 6], seeds: [1, 3],
    treeArt(x, F, sp, bevel, r) {
      F(x, 7, 7, 2, 9, '#5f8f3a'); F(x, 5, 9, 2, 1, '#5f8f3a'); F(x, 9, 8, 2, 1, '#5f8f3a');
      for (const [a, b] of [[3, 3], [8, 1], [10, 5], [2, 7]]) { F(x, a, b, 4, 4, '#f4f4fa'); F(x, a + 1, b - 1, 2, 1, '#ffffff'); F(x, a, b + 3, 4, 1, '#cfd5e8'); }
    } }
];


/* SKIN: ganti tampilan blok/item bawaan dengan gambar sendiri (PNG latar transparan).
   id bawaan: 40 = Gold Lock, 41 = Diamond Lock, 43 = Pickaxe, 44 = Wing, 45 = Speed Boots, 31 = Pepper, dst. */
window.PR_SKINS = [
  { id: 40, src: 'assets/gold_lock.png' },
  { id: 41, src: 'assets/diamond_lock.png' }
];
