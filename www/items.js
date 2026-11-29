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

/* SKIN: ganti tampilan blok/item bawaan dengan gambar sendiri (PNG latar transparan).
   id bawaan: 40 = Gold Lock, 41 = Diamond Lock, 43 = Pickaxe, 44 = Wing, 45 = Speed Boots, 31 = Pepper, dst. */
window.PR_SKINS = [
  { id: 40, src: 'assets/gold_lock.png' },
  { id: 41, src: 'assets/diamond_lock.png' }
];
