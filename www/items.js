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
       },
    {
    id: 123,
    name: 'Void Morte Wings',
    slot: 'wing',                  // sayap bawaan otomatis disembunyikan saat dipakai
    price: 14000,
    doubleJump: true,              // pemakai bisa double jump
    sheet: 'assets/void_morte_wings.png',
    cols: 4, rows: 2, frames: 8,   // frame 0-5 = IDLE_01..06 | frame 6-7 = JUMP_01..02 (ledakan void, dipakai efek double jump)
    fps: 6,
    states: {
      idle: { f: [0, 1, 2, 3, 4, 5], fps: 5 },    // diam / jalan: sayap void berdenyut
      jump: { f: [0, 1, 2, 3, 4, 5], fps: 8 },    // lompat biasa: kepakan lebih cepat
      dj:   { f: [2, 4, 2, 4], fps: 12 }          // setelah double jump: sayap terentang, kepak cepat
    },
    djFx: {                        // ledakan void sekali saat double jump dimulai (frame 6 lalu 7 pada sheet)
      atlas: 'assets/void_morte_wings.png',
      rects: [[256, 128, 128, 128, 64, 64], [384, 128, 128, 128, 64, 64]],
      times: [0, 0.14], dur: 0.42, scale: 1.2
    },
    fxp: {                         // partikel void melayang di sekitar sayap (14 frame, hanya VOID_PARTICLES)
      sheet: 'assets/void_particles.png', cols: 7, rows: 2,
      count: 4, size: 44, spread: [58, 40], fps: 3
    },
    scale: 0.7,
    anchor: [0.5, 0.46],
    offset: [0, -3],
    layer: 'back',
    trail: 'none'
    },
    {
    id: 130,
    name: 'Obsidian Sword',
    slot: 'hand',                  // slot hand = senjata. Satu senjata dipakai sekaligus
    price: 4500,
    weapon: true,                  // digambar & diayunkan oleh sistem senjata (game.js)
    dmg: 25,                       // kerusakan ke monster (tangan kosong = 10; goblin 30 HP, skeleton 55, imp 35, orc 110)
    slash: 'assets/obsidian_slash.png', slashCols: 5, slashCw: 310, slashCh: 200,   // efek tebasan
    sheet: 'assets/obsidian_sword.png',
    cols: 8, rows: 1, frames: 8,   // 8 frame idle (asap ungu bergerak)
    fps: 8,
    scale: 0.27,
    anchor: [0.27, 0.86],          // titik genggaman pada frame (gagang pedang)
    offset: [0, 0],
    layer: 'front',
    trail: 'none'
   },
    {
    id: 131,
    name: 'Drakenkroon Sword',
    slot: 'hand',
    price: 9000,
    weapon: true,
    style: 'drake',                // diam: melayang di samping | jalan: jadi skateboard | serang: terbang ke target
    dmg: 38,
    sheet: 'assets/drake_idle.png', cols: 1, rows: 1, frames: 1, fps: 1,   // sprite diam (juga ikon inventory)
    board: 'assets/drake_board.png', boardCw: 199, boardCh: 89,            // 4 frame perubahan pedang -> skateboard
    fly: 'assets/drake_fly.png',                                           // pedang saat terbang menuju target
    hit: 'assets/drake_hit.png', hitCols: 3, hitCw: 175, hitCh: 97,        // efek ledakan saat kena
    scale: 1, anchor: [0.5, 0.5], offset: [0, 0], layer: 'front', trail: 'none'
   },
    {
    id: 132,
    name: 'The Mammon Scythe',
    slot: 'hand',
    price: 11000,
    weapon: true,
    dmg: 45,
    slash: 'assets/Leviathan_slash.png', slashCols: 5, slashCw: 136, slashCh: 74,   // efek tebasan hijau-gelap (5 frame)
    sheet: 'assets/Leviathan_scythe.png',
    cols: 4, rows: 1, frames: 4,   // 4 frame idle (aura hijau berdenyut)
    fps: 6,
    scale: 0.5,
    anchor: [0.3, 0.72],           // titik genggaman pada gagang sabit
    offset: [0, 0],
    layer: 'front',
    trail: 'none'
   },
    {
    id: 133,
    name: 'Belphegor Lizard',
    slot: 'hand',                  // slot hand (satu per slot, menggantikan senjata lain)
    price: 15000,
    weapon: true,
    style: 'mount',                // tunggangan: pemain menaiki kadal. Serangan 1-2 lidah (x1), 3-4 ekor (x1.4), 5-6 ludah (x2), lalu mengulang
    dmg: 30,                       // damage dasar; dikali pengganda serangan di atas
    sheet: 'assets/belphegor_icon.png', cols: 1, rows: 1, frames: 1,   // hanya untuk ikon Shop / Backpack
    scale: 1, anchor: [0.5, 0.5], offset: [0, 0], layer: 'front', trail: 'none',
    mount: {
      atlas: 'assets/belphegor_lizard.png',   // atlas semua frame kadal
      ppt: 84,                     // piksel gambar per 1 blok (naikkan = kadal lebih kecil)
      seat: [-6, 42],              // titik duduk penunggang: [geser maju(+)/mundur(-), tinggi dari tanah] dalam piksel gambar
      seatAdj: { F10: [12, -8], F8: [3, 0], F18: [0, -5] },   // koreksi posisi duduk per frame
      tip: [195, 42],              // ujung lidah (efek HIT)
      mouth: [65, 46],             // mulut (awal bola ludah)
      idle: ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'],
      rects: {F1:[0,0,149,72,77,68],F2:[151,0,149,72,77,68],F3:[302,0,150,72,78,68],F4:[454,0,149,72,78,68],F5:[605,0,147,72,76,68],F6:[754,0,150,72,79,68],F7:[906,0,149,72,77,67],F8:[1057,0,156,72,78,67],F10:[1215,0,282,85,87,80],F11:[0,87,80,72,42,38],F12:[82,87,149,72,77,67],F13:[233,87,150,72,77,67],F14:[385,87,155,76,81,71],F15:[542,87,154,76,80,71],F17:[698,87,173,107,76,102],F17o:[873,87,173,107,76,102],F18:[1048,87,153,111,79,105],F18o:[1203,87,153,111,79,105],F19:[0,200,148,76,79,71],F20:[150,200,139,88,76,85],F21:[291,200,126,88,68,85],F22:[419,200,129,88,69,85],F23:[550,200,140,95,69,92],F23o:[692,200,140,95,69,92],F24:[834,200,140,88,74,85],F25:[976,200,137,50,66,29],F26:[1115,200,137,105,66,50]}   // frame: [x, y, lebar, tinggi, titik-x, titik-tanah-y] di atlas
    }
   },
    {
    id: 134,
    name: 'Gluttony',
    slot: 'hand',
    price: 20000,
    weapon: true,
    dmg: 40,
    sheet: 'assets/gluttony.png', cols: 4, rows: 1, frames: 4,   // pose siap / dipegang (looping), tanpa animasi ayunan
    fps: 6,
    scale: 0.36,
    anchor: [0.182, 0.797],       // titik genggaman pada gagang golok
    rot: -0.35,                   // koreksi sudut saat dipegang
    offset: [0, 0],
    layer: 'front',
    trail: 'none',
    hit: {                        // saat menyerang: TIDAK mengayun. Golok berubah jadi rahang raksasa dan menyemburkan daging
      atlas: 'assets/gluttony_hit.png',
      rects: [[0, 0, 160, 72, 24, 38], [162, 0, 163, 78, 19, 38], [327, 0, 137, 86, 18, 44], [466, 0, 302, 98, 21, 57]],   // [x, y, lebar, tinggi, titik-genggam-x, titik-genggam-y]
      times: [0, 0.14, 0.34, 0.56],   // kapan tiap frame mulai (0-1 dari durasi)
      dur: 0.5,                   // durasi serangan (detik)
      scale: 1.2                  // ukuran golok saat menyerang (dikali scale)
    }
   },
    {
    id: 135,
    name: 'Lucifer Great Sword',
    slot: 'hand',
    price: 30000,
    weapon: true,
    dmg: 65,
    sheet: 'assets/lucifer_sword.png', cols: 5, rows: 1, frames: 5,   // pedang dipegang (looping)
    fps: 6,
    scale: 0.7,
    anchor: [0.196, 0.233],
    rot: -1.87,                    // sudut pegang (sprite aslinya menghadap kanan-bawah)
    offset: [0, 0],
    layer: 'front',
    trail: 'none',
    slash: 'assets/lucifer_slash.png', slashCols: 3, slashCw: 146, slashCh: 136,   // busur tebasan (3 frame)
    hit: {                         // tebasan berat dan lambat (tanpa ayunan lengan): pose pedang per frame
      atlas: 'assets/lucifer_hit.png',
      rects: [[0, 0, 70, 61, 11, 10], [72, 0, 81, 58, 22, 11], [155, 0, 74, 67, 10, 54], [231, 0, 73, 56, 11, 44]],   // windup, swing start, follow-through, retract: [x, y, lebar, tinggi, genggam-x, genggam-y]
      times: [0, 0.16, 0.38, 0.7],
      dur: 0.62,
      hitAt: 0.3,                  // damage mengenai saat tebasan besar (detik)
      scale: 1
    },
    impact: { atlas: 'assets/lucifer_impact.png', rects: [[0, 0, 121, 120, 60, 66], [123, 0, 116, 107, 58, 58], [241, 0, 138, 89, 69, 48]], times: [0, 0.12, 0.26], dur: 0.45, scale: 1.7 },   // efek benturan di sasaran
    lwing: {                       // MODE SAYAP: bila diam, pedang menghilang jadi sayap & sayap yang sedang dipakai disembunyikan
      sheet: 'assets/lucifer_wing.png', cols: 8, rows: 1, frames: 8, fps: 6,
      scale: 0.65, anchor: [0.935, 0.6], offset: [-3, -6],
      after: 1.5                   // detik diam sebelum berubah jadi sayap
    }
   },
  {
    id: 136, name: 'Colère Leviàthan', slot: 'hand', price: 18000, weapon: true, dmg: 50,
    // pedang ular hijau. Efek tebasan memilih arah otomatis (atas/bawah/lurus/silang) dan muncul di pemain, blok, gua, NPC
    base: 0, sheet: 'assets/envy_sword.png', cols: 1, rows: 1, frames: 1, fps: 1,
    scale: 0.166, anchor: [0.22, 0.5], offset: [0, 0], layer: 'front', trail: 'none',
    slash: 'assets/envy_slash.png', slashCols: 8, slashCw: 230, slashCh: 124, slashDir: true
  },
  {
    id: 137, name: 'Treasure Mammon Spear', slot: 'hand', price: 16000, weapon: true, dmg: 48,
    // diam = animasi aura | jalan = tombak dibawa mendatar | serang = tebasan emas (juga muncul di sasaran)
    base: -0.97, sheet: 'assets/spear_aura.png', cols: 5, rows: 1, frames: 5, fps: 8,
    scale: 0.6, anchor: [0.36, 0.8], offset: [0, 0], layer: 'front', trail: 'none',
    behind: true,                  // aura & efek tebasan digambar DI BELAKANG pemain (tidak menutupi badan/wajah); tangan tetap di depan
    walk: { sheet: 'assets/spear_held.png', scale: 0.66, anchor: [0.5, 0.5], rot: 0.12 },
    slash: 'assets/spear_swing.png', slashCols: 5, slashCw: 123, slashCh: 108,
    impact: { atlas: 'assets/spear_swing.png', rects: [[0,0,123,108,61,54],[123,0,123,108,61,54],[246,0,123,108,61,54],[369,0,123,108,61,54],[492,0,123,108,61,54]],
      times: [0, 0.08, 0.16, 0.27, 0.38], dur: 0.55, scale: 1.2 }
  },
  {
    id: 138, name: "Satan's Glove", slot: 'hand', price: 22000, weapon: true, dmg: 55, punch: true,
    hand: 'left',   // dipakai di tangan kiri saja
    // memakai mahkota api otomatis. Serang = Attack 2 (tinju api melesat ke sasaran) + hit effect membekas lalu memudar
    base: -1.5708, sheet: 'assets/glove_idle.png', cols: 2, rows: 1, frames: 1, fps: 1,
    scale: 0.23, anchor: [0.5, 0.62], offset: [0, 0], layer: 'front', trail: 'none',   // titik pegang = ujung manset sarung tangan (menempel di tangan pemain)
    nofist: true,                  // tangan tertutup sarung tangan (kepalan kulit tidak digambar)
    idle: { rot: 3.1416, phi: 2.2 },   // diam: sarung tangan TEGAK (tidak miring) di ujung lengan. rot = sudut (radian), phi = posisi tangan
    crown: { sheet: 'assets/glove_crown.png', cols: 8, fps: 10, scale: 0.27, y: 48 },   // y = tinggi mahkota di atas kepala (makin besar = makin melayang)
    proj: { atlas: 'assets/glove_attack.png', cw: 194, ch: 92, seq: [2, 3, 4], scale: 0.75 },
    impact: { atlas: 'assets/glove_hit.png', rects: [[0,0,117,96,58,48],[117,0,117,96,58,48],[234,0,117,96,58,48]],
      times: [0, 0.12, 0.28], dur: 0.75, scale: 1.1 }
  },
  {
    id: 139, name: 'Asmodeus LoveWhip', slot: 'hand', price: 17000, weapon: true, dmg: 42,
    // animasi serang = charge heavy hit (basic hit dihapus). Dampak: ledakan hati di sasaran
    sheet: 'assets/whip_idle.png', cols: 3, rows: 1, frames: 3, fps: 5,
    scale: 0.44, anchor: [0.171, 0.288], rot: -0.85, offset: [0, 0], layer: 'front', trail: 'none',
    hit: { atlas: 'assets/whip_hit.png',
      rects: [[0,0,160,106,19,69],[160,0,160,106,14,70],[320,0,160,106,9,67],[480,0,160,106,24,49],[640,0,160,106,22,52]],
      times: [0, 0.13, 0.26, 0.4, 0.5], dur: 0.66, hitAt: 0.28, scale: 1 },
    impact: { atlas: 'assets/whip_impact.png', rects: [[0,0,136,112,68,56],[136,0,136,112,68,56],[272,0,136,112,68,56]],
      times: [0, 0.14, 0.32], dur: 0.6, scale: 0.9 }
  },
  {
    id: 140, name: 'The Caelus', slot: 'hand', price: 40000, weapon: true, dmg: 70, style: 'caelus',
    // Sang Caelus: dua pedang (cahaya & gelap). Diam -> terbelah melayang di samping player (warna beda tiap sisi).
    // Serang -> pedang terbang ke sasaran, hit effect berganti cahaya/gelap. Tombol di layar = ganti warna (Dual / Cahaya / Gelap)
    sheet: 'assets/caelus_blade.png', cols: 2, rows: 1, frames: 1, fps: 1,
    scale: 1, anchor: [0.5, 0.5], offset: [0, 0], layer: 'front', trail: 'none',
    cael: { fx: 'assets/caelus_fx.png', pos: {"sD1":[0,0,74,69],"sD2":[76,0,71,69],"sL3":[149,0,68,69],"sD3":[219,0,70,69],"impL":[291,0,92,69],"impD":[385,0,88,69],"impC":[475,0,112,69],"sL1":[589,0,74,65],"sL2":[665,0,62,65],"dL_left":[729,0,62,54],"dL_upright":[793,0,66,54],"dL_upleft":[0,71,62,54],"dL_downright":[64,71,62,54],"dL_downleft":[128,71,70,52],"dD_right":[200,71,66,48],"dD_left":[268,71,62,48],"dD_upright":[332,71,66,48],"dD_upleft":[400,71,62,48],"dD_downright":[464,71,62,48],"dD_downleft":[528,71,70,48],"dL_right":[600,71,66,47]} }
  },
  {
    id: 141, name: 'Sakura Tessen', slot: 'hand', price: 14000, weapon: true, dmg: 38,
    // kipas perang bunga sakura: dipegang terbuka (berkibar pelan). Serang = tebasan bulan sabit merah muda + kelopak sakura di sasaran
    base: -1.5708, sheet: 'assets/fan_idle.png', cols: 6, rows: 1, frames: 6, fps: 6,
    scale: 0.33, anchor: [0.5, 0.62], offset: [0, 0], layer: 'front', trail: 'none',
    slash: 'assets/fan_slash.png', slashCols: 3, slashCw: 241, slashCh: 169, slashFlip: true,
    impact: { atlas: 'assets/fan_impact.png', rects: [[211,0,211,122,105,61],[422,0,211,122,105,61],[844,0,211,122,105,61],[1055,0,211,122,105,61]],
      times: [0, 0.07, 0.16, 0.28], dur: 0.5, scale: 0.8 }
  }

   

   

  /* ---- item bergaya Growtopia (topi) ---- */
  ,{ id: 150, name: 'Cowboy Hat', slot: 'hat', price: 1200, sheet: 'assets/cowboy_hat.png',
     cols: 1, rows: 1, frames: 1, scale: 0.12, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }
  ,{ id: 151, name: 'Wizard Hat', slot: 'hat', price: 1800, sheet: 'assets/wizard_hat.png',
     cols: 1, rows: 1, frames: 1, scale: 0.12, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }
  ,{ id: 152, name: 'Party Hat', slot: 'hat', price: 900, sheet: 'assets/party_hat.png',
     cols: 1, rows: 1, frames: 1, scale: 0.14, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }
  ,{ id: 153, name: 'Devil Horns', slot: 'hat', price: 1500, sheet: 'assets/devil_horns.png',
     cols: 1, rows: 1, frames: 1, scale: 0.11, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }
  ,{ id: 154, name: 'Angel Halo', slot: 'hat', price: 2500, sheet: 'assets/angel_halo.png',
     cols: 1, rows: 1, frames: 1, scale: 0.12, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }
  ,{ id: 155, name: 'Top Hat', slot: 'hat', price: 1400, sheet: 'assets/top_hat.png',
     cols: 1, rows: 1, frames: 1, scale: 0.12, anchor: [0.5, 0.82], layer: 'front', trail: 'none' }

  /* ---- item bergaya Growtopia: sayap (double jump), aura, pickaxe (dig = pengali waktu menghancurkan; makin kecil makin cepat), cape ---- */
  ,{ id: 160, name: 'Angel Wings', slot: 'wing', price: 6000, doubleJump: true, sheet: 'assets/angel_wings.png',
     cols: 3, rows: 2, frames: 6, fps: 6,
     states: { idle: { f: [0, 1], fps: 2.5 }, jump: { f: [2, 3], fps: 8 }, dj: { f: [4, 5], fps: 10 } },
     scale: 0.26, anchor: [0.5, 0.5], offset: [0, -4], layer: 'back', trail: 'none' }
  ,{ id: 161, name: 'Fairy Wings', slot: 'wing', price: 7500, doubleJump: true, sheet: 'assets/fairy_wings.png',
     cols: 3, rows: 2, frames: 6, fps: 6,
     states: { idle: { f: [0, 1], fps: 2.5 }, jump: { f: [2, 3], fps: 8 }, dj: { f: [4, 5], fps: 10 } },
     scale: 0.26, anchor: [0.5, 0.5], offset: [0, -4], layer: 'back', trail: 'none' }
  ,{ id: 162, name: 'Golden Wings', slot: 'wing', price: 12000, doubleJump: true, sheet: 'assets/golden_wings.png',
     cols: 3, rows: 2, frames: 6, fps: 6,
     states: { idle: { f: [0, 1], fps: 2.5 }, jump: { f: [2, 3], fps: 8 }, dj: { f: [4, 5], fps: 10 } },
     scale: 0.26, anchor: [0.5, 0.5], offset: [0, -4], layer: 'back', trail: 'none' }
  ,{ id: 170, name: 'Fire Aura', slot: 'aura', attach: 'body', price: 9000, speed: 1.1, sheet: 'assets/fire_aura.png',
     cols: 4, rows: 1, frames: 4, fps: 8, scale: 0.3, anchor: [0.5, 0.5], offset: [0, 0], layer: 'back', trail: 'none' }
  ,{ id: 171, name: 'Ice Aura', slot: 'aura', attach: 'body', price: 9000, sheet: 'assets/ice_aura.png',
     cols: 4, rows: 1, frames: 4, fps: 8, scale: 0.3, anchor: [0.5, 0.5], offset: [0, 0], layer: 'back', trail: 'none' }
  ,{ id: 172, name: 'Golden Aura', slot: 'aura', attach: 'body', price: 15000, sheet: 'assets/gold_aura.png',
     cols: 4, rows: 1, frames: 4, fps: 8, scale: 0.3, anchor: [0.5, 0.5], offset: [0, 0], layer: 'back', trail: 'none' }
  ,{ id: 180, name: 'Golden Pickaxe', slot: 'hand', price: 3500, dig: 0.5, sheet: 'assets/golden_pickaxe.png',
     cols: 1, rows: 1, frames: 1, scale: 0.14, anchor: [0.18, 0.85], offset: [0, 0], layer: 'front', trail: 'left' }
  ,{ id: 181, name: 'Diamond Pickaxe', slot: 'hand', price: 9000, dig: 0.4, sheet: 'assets/diamond_pickaxe.png',
     cols: 1, rows: 1, frames: 1, scale: 0.14, anchor: [0.18, 0.85], offset: [0, 0], layer: 'front', trail: 'left' }
  ,{ id: 182, name: 'Lava Pickaxe', slot: 'hand', price: 20000, dig: 0.3, sheet: 'assets/lava_pickaxe.png',
     cols: 1, rows: 1, frames: 1, scale: 0.14, anchor: [0.18, 0.85], offset: [0, 0], layer: 'front', trail: 'left' }
  ,{ id: 190, name: 'Red Cape', slot: 'back', price: 2200, sheet: 'assets/red_cape.png',
     cols: 1, rows: 1, frames: 1, scale: 0.13, anchor: [0.9, 0.1], offset: [0, -6], layer: 'back', trail: 'left' }

  /* SKIN NARUTO: mengganti seluruh tubuh karakter. Sheet 11 sel 100x100: idle, lari, lompat, pukul A, tendang A, pukul B, tendang B,
     kena hit 1, kena hit 2, tubuh bersinar, jubah Kyubi. Animasi, efek dan bentuk spesial (kill 100) ditangani di game.js (fungsi drawNaruto). */
  ,{ id: 369, name: 'Naruto Skin', slot: 'skin', skin: 'naruto', naruto: true, doubleJump: true, sheet: 'assets/naruto.png',
     cols: 11, rows: 1, frames: 11, scale: 0.15 }   // tanpa price = tidak dijual; didapat dari blok Gacha Anime Suit
  /* SKIN KANEKI (Tokyo Ghoul): sheet 8x4 sel 256x200. Idle 4 frame, lari 5 frame, serangan kagune, bentuk Kakuja (kill 100). */
  ,{ id: 370, name: 'Kaneki Skin', slot: 'skin', skin: 'kaneki', sheet: 'assets/kaneki.png',
     cols: 8, rows: 4, frames: 32, scale: 0.15 }
  /* SKIN ANOS (sheet 8x3 sel 200x143, 23 frame). Bentuk spesial DEMON KING (kill 100). Tanpa skill. */
  ,{ id: 371, name: 'Anos Skin', slot: 'skin', skin: 'anos', sheet: 'assets/anos.png',
     cols: 8, rows: 3, frames: 23, scale: 0.15 }
  /* SKIN ASTA (sheet 6x3 sel 328x123, 17 frame; lompat = set sayap, jalan = frame lari) dan KILLUA (sheet 10x4 sel 148x114, 38 frame; ada skateboard & sinar yo-yo). Bentuk spesial kill 100: DEMON UNION / GODSPEED. */
  ,{ id: 372, name: 'Asta Skin', slot: 'skin', skin: 'asta', sheet: 'assets/asta.png',
     cols: 6, rows: 3, frames: 17, scale: 0.15 }
  ,{ id: 373, name: 'Killua Skin', slot: 'skin', skin: 'killua', doubleJump: true, sheet: 'assets/killua.png',
     cols: 10, rows: 4, frames: 38, scale: 0.15 }
  /* TENGEN UZUI (8x4, 32 frame, lompat ganda), SHINOBU KOCHO (10x4, 31 frame, sinar kupu-kupu), YUJI ITADORI (10x4, 35 frame, beam Black Flash). Bentuk spesial kill 100. */
  ,{ id: 374, name: 'Tengen Uzui Skin', slot: 'skin', skin: 'tengen', doubleJump: true, sheet: 'assets/tengen.png',
     cols: 8, rows: 4, frames: 32, scale: 0.15 }
  ,{ id: 375, name: 'Shinobu Kocho Skin', slot: 'skin', skin: 'shinobu', sheet: 'assets/shinobu.png',
     cols: 10, rows: 4, frames: 31, scale: 0.15 }
  ,{ id: 376, name: 'Yuji Itadori Skin', slot: 'skin', skin: 'yuji', sheet: 'assets/yuji.png',
     cols: 10, rows: 4, frames: 35, scale: 0.15 }
  /* PET pengikut (slot 'pet', pet: true): 2 frame 32x32, mengikuti pemain dan terlihat oleh pemain lain. Pakai lewat Style > Items. */
  ,{ id: 380, name: 'Baby Slime', slot: 'pet', pet: true, price: 3000, sheet: 'assets/pet_slime.png', cols: 2, rows: 1, frames: 2, scale: 0.15 }
  ,{ id: 381, name: 'Kitty', slot: 'pet', pet: true, price: 4000, sheet: 'assets/pet_cat.png', cols: 2, rows: 1, frames: 2, scale: 0.15 }
  ,{ id: 382, name: 'Baby Dragon', slot: 'pet', pet: true, price: 8000, sheet: 'assets/pet_dragon.png', cols: 2, rows: 1, frames: 2, scale: 0.15 }
  ,{ id: 383, name: 'Little Ghost', slot: 'pet', pet: true, price: 6000, sheet: 'assets/pet_ghost.png', cols: 2, rows: 1, frames: 2, scale: 0.15 }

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
  { id: 82, name: 'Gacha Anime Suit', hard: 4, price: 4000, qty: 1, gacha: true, color: '#7a3cff',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#3a1f78'); sp(x, r, ['#4b2a9a', '#2c1760'], 22);
      F(x, 0, 0, 16, 2, '#ff5ca8'); F(x, 0, 14, 16, 2, '#ff5ca8'); F(x, 0, 0, 2, 16, '#ff5ca8'); F(x, 14, 0, 2, 16, '#ff5ca8');
      F(x, 2, 2, 12, 1, '#ffd34a'); F(x, 2, 13, 12, 1, '#ffd34a');
      F(x, 5, 3, 6, 2, '#ffffff'); F(x, 9, 5, 2, 2, '#ffffff'); F(x, 7, 7, 3, 2, '#ffffff'); F(x, 7, 10, 2, 2, '#ffffff');
      F(x, 5, 3, 6, 1, '#fff2a8'); F(x, 3, 4, 1, 1, '#ffd34a'); F(x, 12, 11, 1, 1, '#ffd34a'); F(x, 12, 4, 1, 1, '#9be7ff'); F(x, 3, 11, 1, 1, '#9be7ff');
      bevel(x);
    } },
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
   { id: 72, name: 'Chest', hard: 4, price: 250, qty: 1, container: 'chest', slots: 20, color: '#8a5a2b',
    // Chest: isi tersembunyi, aman dari auto clear, hanya owner dunia yang bisa membuka (pakai Wrench). Maks 20 jenis item.
    art(x, F, sp, bevel, r) {
      F(x, 1, 5, 14, 10, '#8a5a2b'); F(x, 2, 2, 12, 4, '#a5703c'); F(x, 3, 1, 10, 1, '#a5703c'); F(x, 2, 2, 12, 1, '#c8914f');
      F(x, 1, 5, 14, 1, '#5e3b1d'); F(x, 1, 14, 14, 1, '#5e3b1d'); F(x, 1, 5, 1, 10, '#5e3b1d'); F(x, 14, 5, 1, 10, '#5e3b1d');
      F(x, 4, 2, 2, 13, '#5c6672'); F(x, 10, 2, 2, 13, '#5c6672'); F(x, 4, 2, 1, 13, '#a3aebc'); F(x, 10, 2, 1, 13, '#a3aebc');
      F(x, 6, 6, 4, 4, '#d9a62a'); F(x, 7, 7, 2, 2, '#5a3a0a'); F(x, 6, 6, 4, 1, '#f2c94c');
    } },
  { id: 73, name: 'Display Box', hard: 3, price: 180, qty: 1, container: 'display', slots: 5, color: '#b8d8e8',
    // Display Box: isi terlihat di blok, aman dari auto clear, hanya owner dunia yang bisa mengambil. Maks 5 slot.
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#8a5a2b'); F(x, 1, 1, 14, 14, '#a5703c');
      F(x, 2, 2, 12, 12, '#2a3b4a'); F(x, 2, 2, 12, 1, '#12202c'); F(x, 2, 2, 1, 12, '#12202c');
      F(x, 3, 3, 1, 4, 'rgba(255,255,255,.35)'); F(x, 4, 3, 3, 1, 'rgba(255,255,255,.35)');
      F(x, 0, 0, 16, 1, '#c8914f'); F(x, 0, 15, 16, 1, '#5e3b1d'); F(x, 15, 0, 1, 16, '#6e4521');
    } },
  { id: 58, name: 'Cloud', hard: 1, solid: false, price: 25, qty: 10, color: '#f4f9ff',
    art(x, F) {
      F(x, 3, 8, 11, 5, '#f4f9ff'); F(x, 5, 5, 6, 4, '#ffffff'); F(x, 9, 6, 4, 3, '#ffffff'); F(x, 2, 10, 2, 3, '#e3eefa'); F(x, 4, 12, 10, 1, '#cfe0f2');
    } },

  /* ---- blok bergaya Growtopia ---- */
  { id: 74, name: 'Cave Dirt', hard: 2, price: 20, qty: 10, gem: [.15, 1, 1], color: '#4a3326',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#4a3326'); sp(x, r, ['#3b2820', '#5a3f30', '#2e1f18'], 46);
      F(x, 3, 4, 2, 2, '#6b4d3a'); F(x, 10, 9, 3, 2, '#6b4d3a'); F(x, 6, 12, 2, 1, '#2e1f18'); bevel(x);
    } },
  { id: 75, name: 'Red Brick', hard: 5, price: 60, qty: 10, gem: [.3, 1, 2], color: '#a63a32',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#a63a32'); sp(x, r, ['#8f2f28', '#b94a40'], 24);
      for (let k = 0; k < 4; k++) { const y = k * 4; F(x, 0, y + 3, 16, 1, '#4a2420'); for (let j = 0; j < 2; j++) F(x, ((k % 2) * 4 + j * 8) % 16, y, 1, 3, '#4a2420'); }
      bevel(x);
    } },
  { id: 76, name: 'Sign', hard: 1, solid: false, price: 30, qty: 5, color: '#a5703c',
    art(x, F) {
      F(x, 7, 9, 2, 7, '#7a4f2a'); F(x, 2, 2, 12, 8, '#c28a4a'); F(x, 2, 2, 12, 1, '#e0a964'); F(x, 2, 9, 12, 1, '#7d5128');
      F(x, 2, 2, 1, 8, '#8d5d31'); F(x, 13, 2, 1, 8, '#8d5d31');
      F(x, 4, 4, 8, 1, '#5a3a1b'); F(x, 4, 6, 6, 1, '#5a3a1b');
    } },
  { id: 77, name: 'Neon Light', hard: 2, price: 120, qty: 5, color: '#ff4fd8',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#1a1226'); F(x, 2, 2, 12, 12, '#ff4fd8'); F(x, 4, 4, 8, 8, '#ff9cec'); F(x, 6, 6, 4, 4, '#ffffff');
      F(x, 0, 0, 16, 1, '#3a2a55'); F(x, 0, 15, 16, 1, '#0d0816');
    } },
  { id: 78, name: 'Mailbox', hard: 2, solid: false, price: 80, qty: 1, color: '#2f6fd0',
    art(x, F) {
      F(x, 7, 10, 2, 6, '#7a4f2a'); F(x, 2, 3, 12, 8, '#2f6fd0'); F(x, 3, 2, 10, 2, '#4a8ae8'); F(x, 2, 10, 12, 1, '#1d4a94');
      F(x, 5, 6, 6, 1, '#0f2f66'); F(x, 12, 1, 2, 4, '#d92f2f'); F(x, 12, 1, 3, 1, '#d92f2f');
    } },
  { id: 79, name: 'Vending Machine', hard: 4, price: 300, qty: 1, color: '#d03a3a',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#d03a3a'); F(x, 2, 2, 9, 9, '#1b2a3a'); F(x, 3, 3, 7, 7, '#9fd8f0');
      for (const [a, b, c] of [[3, 3, '#ffd84a'], [6, 3, '#6fe06f'], [8, 3, '#ff7ac8'], [3, 7, '#ff9a3a'], [6, 7, '#4fd8ff'], [8, 7, '#ffd84a']]) F(x, a, b, 2, 3, c);
      F(x, 12, 3, 2, 2, '#ffd84a'); F(x, 12, 6, 2, 2, '#c9d4f2'); F(x, 3, 12, 8, 2, '#14202c'); bevel(x);
    } },
  { id: 80, name: 'Gravestone', hard: 3, solid: false, price: 50, qty: 3, color: '#8a8f9c',
    art(x, F) {
      F(x, 3, 3, 10, 13, '#8a8f9c'); F(x, 4, 2, 8, 1, '#8a8f9c'); F(x, 5, 1, 6, 1, '#8a8f9c'); F(x, 3, 3, 1, 13, '#a6abb8'); F(x, 12, 3, 1, 13, '#6e7380');
      F(x, 7, 4, 2, 6, '#4e525c'); F(x, 5, 6, 6, 2, '#4e525c'); F(x, 1, 14, 14, 2, '#4f8f2e');
    } },
  { id: 81, name: 'Bookshelf', hard: 3, price: 90, qty: 5, color: '#8a5a2b',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#7a4f2a'); F(x, 1, 1, 14, 6, '#4a2f18'); F(x, 1, 9, 14, 6, '#4a2f18');
      const cols = ['#d03a3a', '#2f6fd0', '#e0b341', '#3fa648', '#8a4fd0'];
      for (let i = 0; i < 6; i++) { F(x, 2 + i * 2, 2, 2, 5, cols[i % 5]); F(x, 2 + i * 2, 10, 2, 5, cols[(i + 2) % 5]); }
      F(x, 0, 7, 16, 2, '#a5703c'); F(x, 0, 0, 16, 1, '#a5703c'); bevel(x);
    } },
  { id: 82, name: 'Cobblestone', hard: 4, price: 35, qty: 10, gem: [.2, 1, 2], color: '#7d8088',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#5a5d66');
      for (const [a, b, w, h] of [[1, 1, 6, 4], [8, 1, 7, 4], [1, 6, 4, 4], [6, 6, 5, 4], [12, 6, 3, 4], [1, 11, 7, 4], [9, 11, 6, 4]]) { F(x, a, b, w, h, '#8a8d96'); F(x, a, b, w, 1, '#a2a5ae'); F(x, a, b + h - 1, w, 1, '#6b6e77'); }
      bevel(x);
    } },
  { id: 83, name: 'Ice Block', hard: 2, price: 50, qty: 10, color: '#a8e4ff',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#9fdcf8'); sp(x, r, ['#c4f0ff', '#84c8ea'], 28);
      F(x, 2, 2, 4, 1, '#ffffff'); F(x, 2, 3, 1, 3, '#ffffff'); F(x, 9, 10, 4, 1, '#e8fbff'); F(x, 12, 8, 1, 3, '#e8fbff'); bevel(x);
    } },
  { id: 84, name: 'Snow Block', hard: 1, price: 30, qty: 10, color: '#f2f8ff',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#f2f8ff'); sp(x, r, ['#ffffff', '#dbe8f6', '#e6eff9'], 34); F(x, 0, 12, 16, 4, '#dbe8f6'); bevel(x);
    } },
  { id: 85, name: 'Gold Block', hard: 7, price: 600, qty: 5, gem: [.6, 3, 8], color: '#f2c94c',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#e0b232'); sp(x, r, ['#f6d765', '#c99a22'], 30);
      F(x, 2, 2, 5, 1, '#fff2a8'); F(x, 2, 2, 1, 4, '#fff2a8'); F(x, 8, 9, 6, 1, '#fff2a8'); F(x, 13, 9, 1, 4, '#fff2a8');
      F(x, 0, 7, 16, 1, '#b88a16'); bevel(x);
    } },
  { id: 86, name: 'Crystal Block', hard: 5, price: 320, qty: 5, gem: [.5, 2, 6], lit: true, color: '#b06cff',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#5a2fa0'); sp(x, r, ['#7a48c8', '#46247f'], 26);
      F(x, 7, 2, 2, 12, '#d9a8ff'); F(x, 5, 5, 6, 6, '#b06cff'); F(x, 6, 6, 4, 4, '#e6c4ff'); F(x, 3, 8, 2, 5, '#9a58e8'); F(x, 11, 7, 2, 6, '#9a58e8');
      F(x, 7, 3, 1, 3, '#ffffff'); bevel(x);
    } },
  { id: 87, name: 'Torch', hard: 1, solid: false, price: 25, qty: 5, lit: true, color: '#ffb347',
    art(x, F) {
      F(x, 7, 8, 2, 8, '#7a4f2a'); F(x, 7, 8, 1, 8, '#a5703c');
      F(x, 6, 3, 4, 5, '#ff8a2a'); F(x, 7, 1, 2, 3, '#ffb347'); F(x, 7, 4, 2, 3, '#ffe08a'); F(x, 5, 6, 1, 2, '#ff6a1a'); F(x, 10, 6, 1, 2, '#ff6a1a');
    } },
  { id: 88, name: 'Chandelier', hard: 2, solid: false, price: 220, qty: 1, lit: true, color: '#f2c94c',
    art(x, F) {
      F(x, 7, 0, 2, 4, '#8a6a1c'); F(x, 2, 4, 12, 2, '#d9a62a'); F(x, 2, 4, 12, 1, '#f6d765'); F(x, 6, 6, 4, 3, '#d9a62a');
      for (const a of [2, 7, 12]) { F(x, a, 2, 2, 2, '#ffe08a'); F(x, a, 1, 2, 1, '#ff9a3a'); F(x, a, 6, 1, 4, '#d9a62a'); }
      F(x, 4, 10, 8, 1, '#d9a62a'); F(x, 7, 11, 2, 2, '#fff2b0');
    } },
  { id: 89, name: 'Fireplace', hard: 4, solid: false, price: 260, qty: 1, lit: true, color: '#8a4a3a',
    art(x, F, sp, bevel, r) {
      F(x, 0, 0, 16, 16, '#7d3f32'); for (let k = 0; k < 4; k++) { F(x, 0, k * 4 + 3, 16, 1, '#4a2420'); }
      F(x, 3, 5, 10, 11, '#1a0e0c'); F(x, 3, 5, 10, 1, '#4a2420');
      F(x, 5, 10, 6, 6, '#ff7a1a'); F(x, 6, 8, 4, 4, '#ffb347'); F(x, 7, 11, 2, 3, '#ffe08a'); F(x, 0, 0, 16, 2, '#a5604a');
    } },
  { id: 90, name: 'Disco Ball', hard: 2, solid: false, price: 400, qty: 1, lit: true, color: '#c9d4f2',
    art(x, F) {
      F(x, 7, 0, 2, 3, '#8a93b8');
      for (let yy = 0; yy < 11; yy++) for (let xx = 0; xx < 12; xx++) { const dd = (xx - 5.5) ** 2 + (yy - 5) ** 2; if (dd <= 30) F(x, 2 + xx, 3 + yy, 1, 1, ['#e8eeff', '#9fb4e8', '#ff9cec', '#9cfff0'][(xx * 3 + yy * 5) % 4]); }
      F(x, 5, 5, 2, 1, '#ffffff'); F(x, 9, 9, 1, 1, '#ffffff');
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


/* =====================================================================
   MONSTER WORLD "HUTAN" (PR_NPCS)  [dmg monster = pengurang darah pemain dari 100 HP: dmg 25 = sisa 75] - hanya ada di world HUTAN.
   World HUTAN hanya bisa dimiliki (dikunci) oleh moderator / developer, pemain biasa tidak bisa membangun di sana.
   Tiap monster: hp (darah), dmg (kerusakan ke pemain; pemain punya 5 HP), speed, range (jarak serang),
   aggro (jarak mulai mengejar), atkT (lama animasi serang), atkCd (jeda antar serangan), count (jumlah di map),
   respawn [min,maks detik], gems [min, maks, peluang 0-1],
   custom [[id item, peluang], ...]  <- item custom langka (peluang kecil, mis. 0.01 = 1%).
   Pukulan pemain = 10 damage. fly:true = terbang & menembakkan bola api (fire = kecepatan bola api).
   Sprite sheet: 13 frame sejajar (idle 3, walk 4, attack 4, die 2) menghadap kanan. cw/ch = ukuran 1 frame,
   body = tinggi badan di frame idle (px), h = tinggi di dunia (dalam petak), w = lebar hitbox (petak).
   ===================================================================== */
window.PR_NPCS = [
  { id: 'goblin', name: 'Goblin', sheet: 'assets/npc_goblin.png', cw: 110, ch: 76, body: 62, h: 1.5, w: .7,
    hp: 30, dmg: 10, speed: 3.4, range: 1.0, aggro: 9, atkT: .5, atkCd: 1.1, count: 2, respawn: [20, 30],
    gems: [2, 6, .85], custom: [[112, .015], [102, .015]] },
  { id: 'skeleton', name: 'Skeleton', sheet: 'assets/npc_skeleton.png', cw: 70, ch: 87, body: 85, h: 2.0, w: .8,
    hp: 55, dmg: 15, speed: 2.4, range: 1.4, aggro: 9, atkT: .6, atkCd: 1.3, count: 1, respawn: [25, 35],
    gems: [4, 10, .85], custom: [[104, .012], [107, .012], [130, .003]] },
  { id: 'imp', name: 'Imp', sheet: 'assets/npc_imp.png', cw: 120, ch: 59, body: 51, h: 1.3, w: .8, fly: true,
    hp: 35, dmg: 12, speed: 3.2, range: 8, hover: 4.5, fire: 8, aggro: 12, atkT: .55, atkCd: 2.4, atkHit: 2, count: 1, respawn: [25, 35],
    gems: [5, 12, .85], custom: [[122, .008], [100, .01]] },
  { id: 'orc', name: 'Orc', sheet: 'assets/npc_orc.png', cw: 100, ch: 82, body: 76, h: 2.1, w: .95,
    hp: 110, dmg: 25, speed: 2.0, range: 1.6, aggro: 9, atkT: .7, atkCd: 1.7, count: 1, respawn: [35, 50],
    gems: [10, 24, .9], custom: [[120, .005], [121, .004], [109, .01], [130, .008]] }
  ,
  /* BOSS (boss: true): sangat langka (1 per jenis, jauh dari titik awal), HP besar, bar darah di atas layar, enrage di bawah 30 persen HP.
     Sheet 14 frame: idle 3, walk 4, attack 4, die 2, hit 1 (hitFrame). shoot: true = menembak bola (orb = warna [rgba, tepi, inti]).
     drops: [[id blok, peluang, jumlah]] -> blok jatuh ke tanah (mis. 82 = Gacha Anime Suit). Skin collab hanya dari gacha. */
  { id: 'boss_aberration', name: 'Cursed Aberration', boss: true, hitFrame: true, sheet: 'assets/boss_aberration.png', cw: 220, ch: 110, body: 107, h: 3.4, w: 1.5,
    hp: 700, dmg: 28, speed: 2.1, range: 9, shoot: true, fire: 7.5, orb: ['180,80,255', '#b45cff', '#f0d0ff'], aggro: 16, atkT: .9, atkCd: 2.4, atkHit: 2, kb: 1.2, count: 1, respawn: [240, 360],
    gems: [150, 420, 1], drops: [[82, .5, 1]] },
  { id: 'boss_flame', name: 'Flame-Spawn Fiend', boss: true, hitFrame: true, sheet: 'assets/boss_flame.png', cw: 228, ch: 117, body: 113, h: 3.4, w: 1.5,
    hp: 900, dmg: 35, speed: 2.4, range: 8, shoot: true, fire: 9, aggro: 16, atkT: .9, atkCd: 2.0, atkHit: 2, kb: 1.2, count: 1, respawn: [240, 360],
    gems: [200, 520, 1], drops: [[82, .55, 1]] },
  { id: 'boss_stalker', name: 'Shadow Stalker', boss: true, hitFrame: true, sheet: 'assets/boss_stalker.png', cw: 238, ch: 97, body: 74, h: 2.0, w: 1.4,
    hp: 650, dmg: 30, speed: 6.5, range: 1.9, aggro: 18, atkT: .6, atkCd: 1.0, atkHit: 2, kb: 1.5, count: 1, respawn: [240, 360],
    gems: [180, 460, 1], drops: [[82, .5, 1]] },
  { id: 'boss_golem', name: 'Gore Golem', boss: true, hitFrame: true, sheet: 'assets/boss_golem.png', cw: 196, ch: 126, body: 106, h: 3.6, w: 1.7,
    hp: 1600, dmg: 45, speed: 1.7, range: 2.6, aggro: 14, atkT: 1.0, atkCd: 2.4, atkHit: 2, kb: .8, count: 1, respawn: [300, 420],
    gems: [320, 800, 1], drops: [[82, .8, 1]] }
];

/* SKIN: ganti tampilan blok/item bawaan dengan gambar sendiri (PNG latar transparan).
   id bawaan: 40 = Gold Lock, 41 = Diamond Lock, 43 = Pickaxe, 44 = Wing, 45 = Speed Boots, 31 = Pepper, dst. */
window.PR_SKINS = [
  { id: 40, src: 'assets/gold_lock.png' },
  { id: 41, src: 'assets/diamond_lock.png' }
];
