# KAHAWA BUI: SECOND CHANCE

"Setiap cangkir kopi membawa cerita. Setiap orang berhak mendapatkan kesempatan kedua."

KAHAWA BUI: SECOND CHANCE adalah website eksplorasi interaktif bertema pixel art 8-bit yang dirancang sebagai media promosi, edukasi, dan storytelling untuk Kahawa Bui, sebuah kafe unik di Lapas Kelas IIB Dompu yang dikelola oleh warga binaan.

## Fitur Utama

- **Eksplorasi Top-Down:** Jelajahi area Lapas Kelas IIB Dompu, mulai dari Gerbang hingga Indoor Kafe.
- **Storytelling Interaktif:** Berbicara dengan tim Kahawa Bui (Joshua, Bagus, Bima, dll.) untuk mendengar cerita dan fakta menarik seputar kopi.
- **Menu Dinamis:** Lihat menu kafe yang dimuat langsung dari file JSON.
- **Sistem Achievement:** Dapatkan penghargaan dengan menjelajahi area dan berinteraksi dengan tim.
- **Kompatibilitas Mobile:** Mendukung kontrol layar sentuh dengan virtual joystick.

## Struktur Proyek

```
.
├── data/               # Data konten berbasis JSON
│   ├── dialogues.json  # Dialog NPC dan informasi area
│   └── menu.json       # Daftar menu kafe
├── index.html          # File utama website
├── style.css           # Styling pixel art dan layout
├── game.js             # Logika permainan menggunakan Phaser.js
└── README.md           # Dokumentasi proyek
```

## Cara Menjalankan Secara Lokal

Karena proyek ini menggunakan file JSON eksternal, beberapa browser mungkin memblokir pemuatan file tersebut jika dibuka langsung melalui `file://`. Disarankan untuk menggunakan server lokal:

1. Jika Anda menggunakan VS Code, instal ekstensi **Live Server**.
2. Klik kanan pada `index.html` dan pilih **Open with Live Server**.
3. Website akan terbuka di browser Anda (biasanya di `http://127.0.0.1:5500`).

Atau menggunakan Python:
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

## Panduan Publikasi dengan GitHub Pages

1. Repositori sudah di-setup di `mejotamasoleng-xy/kahawagame`.
2. Buka **Settings** > **Pages**.
3. Pilih branch `main` dan folder `/ (root)`.
4. Klik **Save**.
5. Website akan tersedia di: `https://mejotamasoleng-xy.github.io/kahawagame/`

## Panduan Konten (JSON)

### Menambahkan Menu Baru (`data/menu.json`)
Tambahkan objek baru ke dalam kategori yang sesuai (`coffee`, `non_coffee`, atau `snacks`):
```json
{
  "name": "Nama Menu Baru",
  "price": "Rp 15.000",
  "description": "Deskripsi singkat menu."
}
```

### Menambahkan Dialog NPC (`data/dialogues.json`)
Edit objek di bawah kunci `npcs`. Gunakan array `dialogues` untuk menambahkan beberapa baris percakapan:
```json
"nama_id": {
  "name": "Nama Tampilan",
  "role": "Peran",
  "dialogues": [
    "Baris pertama dialog.",
    "Baris kedua dialog."
  ]
}
```

---

Dibuat dengan ❤️ untuk Kahawa Bui.
Setiap orang berhak mendapatkan kesempatan kedua.