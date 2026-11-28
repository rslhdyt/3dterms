// Bahasa Indonesia text, keyed by term id. Drawing captions stay in English.
const GROUPS_ID = {
  'Anatomy': 'Anatomi', 'Body types': 'Jenis body', 'Making shapes': 'Membuat bentuk',
  'Combine and copy': 'Gabung dan salin', 'Features': 'Fitur', 'Mesh and printing': 'Mesh dan cetak'
};
const t = (name, aka, def, note) => ({ name, aka, def, note });
const TERMS_ID = {
  vertex: t('Vertex (titik sudut)', 'titik, node', 'Satu titik di ruang 3D, disimpan sebagai koordinat x, y dan z. Sudut-sudut sebuah model adalah vertex.', 'Bentuk jamaknya dalam bahasa Inggris adalah "vertices". Menggeser satu vertex ikut menggeser semua edge dan face yang terhubung dengannya.'),
  edge: t('Edge (rusuk)', 'garis, segmen', 'Garis tempat dua face bertemu, membentang di antara dua vertex.', 'Fillet dan chamfer diterapkan pada edge.'),
  face: t('Face (bidang)', 'permukaan, sisi', 'Sepotong permukaan yang dibatasi oleh edge. Di CAD sebuah face bisa melengkung; di mesh, face selalu berupa poligon datar.', 'Kubus memiliki 6 face.'),
  triangle: t('Segitiga', 'tri, poligon', 'Face dengan tepat tiga vertex. Tiga titik selalu berada pada satu bidang datar, sehingga segitiga menjadi blok penyusun mesh yang paling sederhana.', 'File STL menggambarkan model hanya dengan segitiga.'),
  mesh: t('Mesh', 'polygon mesh, tesselasi', 'Bentuk yang didekati dengan banyak vertex, edge dan face datar. File STL, OBJ dan 3MF berisi mesh.', 'Mesh tidak menyimpan riwayat fitur, jadi yang diedit adalah titik, bukan radius atau jarak.'),
  normal: t('Normal', 'face normal', 'Arah yang menunjuk lurus keluar dari sebuah face, tegak lurus terhadapnya. Normal memberi tahu software sisi mana yang merupakan bagian luar.', 'Normal yang terbalik membuat permukaan tampak terbalik dalam-luar dan bisa membingungkan slicer.'),

  sheet: t('Sheet', 'surface body, sheet body', 'Body yang punya luas tetapi tidak punya ketebalan maupun volume. Siemens NX menyebutnya "sheet body"; banyak program lain menyebutnya "surface".', 'Berbeda dengan sheet metal, yang merupakan solid tipis. Sheet harus dipertebal atau ditutup menjadi solid sebelum bisa dicetak.'),
  solid: t('Solid', 'solid body, volume tertutup', 'Body tertutup yang melingkupi volume, sehingga ada bagian dalam dan luar yang jelas. Di Rhino, solid adalah surface atau polysurface tanpa celah.', 'Untuk mencetak, dibutuhkan solid atau mesh yang kedap (watertight).'),
  slab: t('Slab', 'pelat (informal)', 'Istilah informal untuk solid datar yang ketebalannya kecil dibanding panjang dan lebarnya.', 'Tidak ada definisi CAD yang baku. Di Rhino, Slab juga nama perintah yang meng-offset kurva lalu meng-extrude-nya menjadi solid.'),
  shell: t('Shell', 'berongga, dinding tipis', 'Solid yang dilubangi sehingga hanya tersisa dinding dengan ketebalan tertentu. Perintah CAD-nya sering juga bernama Shell.', 'Sebagian slicer memakai kata "shell" atau "perimeter" untuk garis dinding luar yang dicetak di setiap layer.'),
  primitive: t('Primitive', 'bentuk dasar', 'Bentuk awal siap pakai seperti kotak, silinder, kerucut, bola atau torus.', 'Banyak model berawal dari primitive yang kemudian dipotong, digabung atau dibulatkan.'),

  sketch: t('Sketch / profil', 'profil, penampang, garis luar', 'Garis luar 2D datar yang digambar pada sebuah bidang. Garis luar yang tertutup bisa diubah menjadi solid dengan extrude, revolve, sweep atau loft.', 'Bidang sketch bisa berupa face dari model atau datum plane.'),
  extrude: t('Extrude', 'pad, push/pull', 'Mendorong profil tertutup sepanjang arah lurus untuk memberinya tinggi.', 'Cut-extrude justru membuang material, bukan menambahkannya.'),
  revolve: t('Revolve', 'lathe, putar', 'Memutar profil mengelilingi sebuah sumbu untuk membuat bentuk bulat seperti vas, roda atau botol.', 'Profil sebaiknya berada di satu sisi sumbu saja.'),
  sweep: t('Sweep', 'pipe', 'Menggerakkan profil sepanjang sebuah lintasan. Lintasannya bisa lurus atau melengkung.', 'Cocok untuk pipa, pegangan dan rel.'),
  loft: t('Loft', 'blend', 'Membangun bentuk mulus di antara dua profil atau lebih yang berbeda.', 'Profilnya boleh berbeda bentuk, misalnya persegi di bawah dan lingkaran di atas.'),
  axes: t('Titik asal dan sumbu', 'sistem koordinat, XYZ', 'Titik asal (origin) adalah titik (0, 0, 0). Sumbu X, Y dan Z melewatinya dan memberi posisi pada setiap titik.', 'Program berbeda soal apakah Y atau Z yang mengarah ke atas, jadi periksa hal ini saat memindahkan model antar program. Merah, hijau dan biru untuk X, Y dan Z adalah konvensi warna yang umum.'),

  union: t('Union', 'join, gabung, add, merge', 'Operasi Boolean yang menyatukan dua body menjadi satu, dengan mempertahankan seluruh material keduanya.', 'Di bagian yang tumpang tindih, hasilnya menjadi satu solid.'),
  subtract: t('Subtract', 'cut, difference, kurangi', 'Operasi Boolean yang membuang volume satu body (tool) dari body lain.', 'Urutan berpengaruh: A dikurangi B tidak sama dengan B dikurangi A.'),
  intersect: t('Intersect', 'common, irisan', 'Operasi Boolean yang hanya menyisakan volume yang dimiliki bersama oleh dua body.', 'Berguna untuk memangkas satu bentuk mengikuti garis luar bentuk lain.'),
  mirror: t('Mirror', 'cermin, simetri', 'Membuat salinan terbalik dari sebuah fitur atau body terhadap sebuah bidang.', 'Di CAD parametrik, salinan mirror ikut berubah ketika bentuk aslinya diubah.'),
  linpattern: t('Linear pattern', 'array, rectangular pattern', 'Mengulang sebuah fitur dengan jarak yang sama sepanjang satu arah.', 'Atur jaraknya dan jumlah salinannya.'),
  circpattern: t('Circular pattern', 'polar array, radial pattern', 'Mengulang sebuah fitur dengan sudut yang sama mengelilingi sumbu pusat.', 'Deretan lubang baut melingkar pada flensa adalah contoh penggunaan yang umum.'),

  fillet: t('Fillet / round', 'round, blend, radius', 'Mengganti edge yang tajam dengan permukaan lengkung yang mulus dengan radius tertentu.', 'Sebagian program memakai "round" untuk edge luar (cembung) dan "fillet" untuk sudut dalam (cekung). Program lain, seperti SolidWorks dan Fusion, menyebut keduanya fillet.'),
  chamfer: t('Chamfer', 'bevel', 'Mengganti edge yang tajam dengan face datar yang miring, biasanya 45 derajat.', 'Chamfer di edge bawah hasil cetak adalah cara umum untuk menyamarkan layer pertama yang melebar (elephant foot).'),
  hole: t('Hole (lubang)', 'bore', 'Potongan bulat yang menembus body atau berhenti pada kedalaman tertentu.', 'Lubang yang berhenti sebelum sisi seberang disebut blind hole (lubang buta).'),
  counterbore: t('Counterbore', 'cbore', 'Lubang dengan ceruk lebih lebar berdasar datar di bagian atas, sehingga kepala baut berada di bawah permukaan.', 'Digambar di sini sebagai potongan penampang, seperti yang biasa dipakai di gambar teknik.'),
  countersink: t('Countersink', 'csk', 'Lubang dengan pelebaran berbentuk kerucut di bagian atas, sehingga baut kepala datar duduk rata dengan permukaan.', 'Sudut kerucutnya disesuaikan dengan kepala baut.'),
  pocket: t('Pocket (kantong)', 'ceruk, rongga, cut', 'Cekungan berbentuk yang dipotong turun dari sebuah face, dengan dinding dan dasar datar. Pocket tidak menembus sampai sisi seberang.', 'Di permesinan dan CAD, pocket adalah cut-extrude yang berhenti pada kedalaman tertentu.'),
  slot: t('Slot', 'lubang memanjang', 'Lubang panjang dengan ujung membulat, dipakai untuk pengencangan yang bisa disetel atau untuk bagian yang bergeser.', 'Ditentukan oleh panjang, lebar dan jarak pusat ke pusat kedua ujungnya.'),
  boss: t('Boss', 'standoff', 'Fitur menonjol, biasanya bulat, yang naik di atas permukaan, sering untuk menahan sekrup atau menempatkan bagian lain.', 'Di SolidWorks, "Boss" juga dipakai untuk setiap extrusion yang menambah material, yaitu arti kata yang lebih luas.'),
  rib: t('Rib (rusuk penguat)', 'web, gusset', 'Dinding tipis yang ditambahkan untuk memperkaku bagian tanpa menambah banyak material. Rib segitiga di sudut sering disebut gusset.', 'Rib memungkinkan dinding tetap tipis, sehingga menghemat waktu cetak dan material.'),
  draft: t('Draft angle (sudut draft)', 'taper, kemiringan', 'Kemiringan kecil pada face vertikal agar bagian hasil cetak injeksi atau cor bisa lepas dari cetakannya.', 'Draft sering sekitar 1 sampai 3 derajat. Gambar ini membesar-besarkan sudutnya supaya terlihat.'),

  manifold: t('Manifold', 'watertight, mesh tertutup', 'Mesh yang setiap edge-nya menghubungkan tepat dua face dan tidak ada lubang, sehingga jelas melingkupi sebuah volume.', 'Slicer mengharapkan mesh manifold untuk mengetahui bagian mana yang ada di dalam part.'),
  nonmanifold: t('Non-manifold', 'open edge, geometri rusak', 'Geometri di mana sebuah edge menyentuh lebih atau kurang dari dua face, misalnya tiga face berbagi satu edge atau satu edge terbuka sendirian. Bagian dalam dan luar menjadi tidak terdefinisi.', 'Alat perbaikan mesh di slicer dan program modeling sering bisa memperbaikinya.'),
  overhang: t('Overhang', 'permukaan tanpa penyangga', 'Bagian model yang menjorok di atas ruang kosong, sehingga printer akan meletakkan plastik di atas udara.', 'Patokan umum (rule of thumb): permukaan yang lebih miring dari sekitar 45 derajat dari vertikal memerlukan support. Batas sebenarnya tergantung printer, material dan pendinginan.'),
  bbox: t('Bounding box', 'envelope, extents', 'Kotak terkecil, sejajar dengan sumbu, yang memuat seluruh objek.', 'Ukuran X, Y dan Z-nya memberi tahu apakah sebuah part muat di bed printer.')
};
