// Semua konten undangan ada di sini. Semua nilai adalah PLACEHOLDER — ganti dengan data Anda.
// Jangan commit nomor rekening asli ke repo publik (lihat README).
window.WEDDING_CONFIG = {
  siteUrl: "https://USERNAME.github.io/wedding-invitation/",
  title: "The Wedding of Nama Pria & Nama Wanita",
  description: "Kami mengundang Anda untuk hadir di hari bahagia kami.",
  ogImage: "assets/placeholder.svg",

  // URL Web App Google Apps Script (hasil Deploy). Kosongkan untuk mode demo (data disimpan lokal di browser).
  scriptUrl: "",
  // Opsional: ?to=slug -> nama tampilan dari sheet "Guests" (lihat README).
  useGuestList: false,

  // Opsional: ID folder Google Drive publik ("Anyone with the link"). Jika diisi (dan scriptUrl ada),
  // galeri dimuat dari folder itu via Apps Script; daftar `gallery` di bawah jadi cadangan.
  driveFolderId: "",
  // Foto lain (hero, mempelai, galeri) boleh berupa "drive:FILE_ID" atau URL berbagi Drive.

  music: "assets/music.mp3", // opsional; taruh file sendiri (bebas hak cipta)

  couple: {
    groom: {
      name: "Nama Pria",
      full: "Nama Lengkap Pria, S.T.",
      parents: "Putra dari Bapak Nama Ayah & Ibu Nama Ibu",
      photo: "assets/placeholder.svg"
    },
    bride: {
      name: "Nama Wanita",
      full: "Nama Lengkap Wanita, S.Pd.",
      parents: "Putri dari Bapak Nama Ayah & Ibu Nama Ibu",
      photo: "assets/placeholder.svg"
    }
  },

  heroPhoto: "assets/placeholder.svg",
  heroTagline: "Kami akan menikah",

  quote: {
    text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, agar kamu merasa tenteram kepadanya.",
    source: "Contoh Kutipan 0:0"
  },

  // Format ISO dengan zona waktu (WIB = +07:00). Event pertama dipakai untuk hitung mundur.
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      start: "2027-01-10T08:00:00+07:00",
      end: "2027-01-10T10:00:00+07:00",
      venue: "Nama Gedung / Masjid",
      address: "Jl. Contoh No. 1, Kota Contoh",
      mapsUrl: "https://maps.google.com/?q=Monas+Jakarta"
    },
    {
      id: "resepsi",
      title: "Resepsi",
      start: "2027-01-10T11:00:00+07:00",
      end: "2027-01-10T14:00:00+07:00",
      venue: "Nama Gedung Resepsi",
      address: "Jl. Contoh No. 2, Kota Contoh",
      mapsUrl: "https://maps.google.com/?q=Monas+Jakarta"
    }
  ],

  gift: {
    intro: "Doa restu Anda adalah hadiah terbaik. Namun jika ingin memberi tanda kasih, dapat melalui:",
    accounts: [
      { bank: "Bank Contoh", number: "0000000000", name: "a.n. Nama Pria" },
      { bank: "E-Wallet Contoh", number: "0800000000", name: "a.n. Nama Wanita" }
    ],
    address: {
      label: "Kirim hadiah ke alamat",
      recipient: "Nama Penerima",
      text: "Jl. Contoh No. 3, Kota Contoh, 12345"
    }
  },

  gallery: [
    { src: "assets/placeholder.svg", alt: "Foto 1" },
    { src: "assets/placeholder.svg", alt: "Foto 2" },
    { src: "assets/placeholder.svg", alt: "Foto 3" },
    { src: "assets/placeholder.svg", alt: "Foto 4" },
    { src: "assets/placeholder.svg", alt: "Foto 5" },
    { src: "assets/placeholder.svg", alt: "Foto 6" }
  ],

  closing: "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  footer: "Dibuat dengan cinta"
};
