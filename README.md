# Monopoli Negeri Konoha 11×11
> Simulasi Board Game Satir Ekonomi-Politik Indonesia Multi-Perangkat via Wi-Fi Lokal

[`react`](https://github.com/topics/react) • [`typescript`](https://github.com/topics/typescript) • [`tailwind`](https://github.com/topics/tailwind) • [`socket-io`](https://github.com/topics/socket-io) • [`nodejs`](https://github.com/topics/nodejs) • [`express`](https://github.com/topics/express) • [`vite`](https://github.com/topics/vite) • [`board-game`](https://github.com/topics/board-game) • [`multiplayer`](https://github.com/topics/multiplayer)

---

## 1. Tangkapan Layar

### Host Screen — Mode Terang (*Warm Matte*)
![Host Screen Light Mode](docs/screenshots/host-light.png)

### Host Screen — Mode Gelap
![Host Screen Dark Mode](docs/screenshots/host-dark.png)

### Kontroler Ponsel (`/play`)
![Mobile Controller](docs/screenshots/mobile-controller.png)

---

## 2. Ikhtisar Proyek

**Monopoli Negeri Konoha** adalah adaptasi papan monopoli digital $11 \times 11$ (40 petak keliling provinsi Indonesia) yang mengadopsi dinamika satir ekonomi-politik Indonesia. Proyek ini dirancang untuk dimainkan secara multi-perangkat melalui jaringan Wi-Fi lokal (*Local Area Network*) tanpa memerlukan instalasi aplikasi tambahan pada gawai pemain.

### Arsitektur Dual-View
1. **Host Screen (`/`):** Layar monitor utama (PC, laptop, atau Smart TV) yang menampilkan papan 11×11, animasi pion, panel konsol kanan (Kas APBN, dadu, QR Code pairing, klasemen, log aktivitas, zoom, dan pengatur tema terang/gelap), serta popup berita kartu (*Breaking News*).
2. **Mobile Controller (`/play`):** Antarmuka kendali ponsel cerdas berbasis sentuhan (*Thumb-Zone Optimized*), getaran haptik (*tactile vibration*), pengelolaan portofolio properti (bangun, jual bangunan, gadai/tebus), pelunasan jaminan rutan, lempar dadu (termasuk percobaan dadu kembar di penjara), dan pemulihan koneksi (*reconnect*) otomatis.

---

## 3. Fitur & Mekanisme Permainan

- **Geometri Papan 11×11 (40 Petak):**
  - **4 Sudut Khusus:** START (`+Rp 2jt`), RUTAN PENJARA, PARKIR BEBAS / APBN, dan OTT KPK.
  - **Sektor Properti Provinsi:** 22 provinsi Indonesia dalam 8 grup warna, dengan bonus sewa 2× saat menguasai satu grup penuh dan peningkatan bangunan hingga Tingkat 5.
  - **BUMN Transportasi & Utilitas:** Kereta Cepat, Pelabuhan Laut, Bandara Udara, Terminal Terpadu (sewa bertingkat sesuai jumlah aset BUMN Transportasi yang dimiliki), serta PLN Listrik dan PDAM Air.
  - **Pajak:** Pajak Penghasilan (`Rp 1jt`) dan Bea Cukai (`Rp 2jt`) yang langsung disetor ke Brankas Kas Negara.
- **Brankas Kas Negara (APBN Pool):**
  - Setiap pemain yang melewati atau mendarat di petak START dikenakan potongan otomatis 10% (`Rp 200.000`) untuk setoran Kas Negara (gaji bersih `Rp 1.800.000`).
  - Pembayaran pajak, denda kartu, dan potongan 20% sewa saat pemilik di sel KPK masuk ke dalam pool APBN.
  - Pemain yang mendarat tepat di petak **APBN / BEBAS (#20)** berhak menguras seluruh saldo Kas Negara yang terkumpul.
- **32 Kartu Event Satir (Dek Tumpukan Interaktif):**
  - 16 Kartu Kebijakan Pemerintah (Dana Umum).
  - 16 Kartu Lobi Orang Dalam (Kesempatan).
  - Logika dinamis berbasis kepemilikan aset sektor, sinergi utilitas/sawit, buff sewa 2×, teleportasi, hingga kartu sakti bebas Rutan KPK.
- **Gadai, Bangkrut & Kondisi Menang:**
  - Pemain dapat menjual bangunan (50% biaya bangun) atau menggadaikan properti kosong (50% harga beli) dan menebusnya kembali (55%), dengan deteksi otomatis kondisi bangkrut serta pemenang (`GAME_OVER`).
- **Pion Satir Khas Republik:**
  - Rubicon Hitam, Kursi Roda Sakit Mendadak, Truk Sawit ODOL, Motor Matic Emak-Emak, Koper Hitam Dana Taktis, dan Rompi Oranye KPK.
- **Zero External Assets Synthesizer:** Efek suara dadu, kas, sirine KPK, dan bel dibangkitkan langsung via Web Audio API browser.

---

## 4. Struktur Direktori

```text
monopoli-negeri-konoha/
├── client/                     # Frontend React 19 + TypeScript + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── components/
│   │   │   ├── controller/     # Layar kendali mobile (ActionPad, WalletCard, JoinRoom)
│   │   │   └── host/           # Layar monitor utama (BoardGrid, CenterBoardDeck, LeftSidebar, TileCell, BreakingNews)
│   │   ├── constants/          # Konfigurasi 40 petak dan 6 pion satir
│   │   ├── hooks/              # Socket.io client sync (dengan reconnect) & Web Audio API engine
│   │   └── types/              # Deklarasi antarmuka TypeScript lengkap
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Backend Node.js + Express + Socket.io authoritative engine
│   ├── src/
│   │   ├── constants/          # Master data 40 petak, 32 kartu, dan 6 token
│   │   ├── models/             # GameState, Player, dan CardResolver logic
│   │   ├── socket/             # Handler event real-time Socket.io
│   │   ├── config.js           # Deteksi IP lokal LAN & generator QR Code
│   │   └── index.js            # Express server & static asset server
│   ├── tests/                  # Unit tests & E2E multiplayer integration tests
│   └── package.json
├── docs/                       # PRD, rencana arsitektur, dan tangkapan layar terbaru
├── package.json                # Monorepo root scripts
└── README.md
```

---

## 5. Panduan Instalasi & Menjalankan

### Prasyarat
- Node.js versi 18 atau lebih baru.
- Seluruh perangkat (Host PC dan Ponsel Pemain) terhubung pada jaringan Wi-Fi / Hotspot lokal yang sama.

### Langkah Menjalankan

1. **Build Frontend:**
   ```bash
   cd monopoli-negeri-konoha
   npm run build
   ```

2. **Jalankan Server Monopoli:**
   ```bash
   npm start
   ```

3. **Akses Permainan:**
   - **Pada Komputer Host:** Buka browser di `http://localhost:3001` (atau `http://localhost:5173` dalam mode pengembangan).
   - **Pada Ponsel Pemain:** Pindai kode QR pada panel kanan layar Host, atau buka alamat IP yang tertera (contoh: `http://192.168.0.100:3001/play?room=KONOHA-01`).

---

## 6. Verifikasi & Pengujian

```bash
npm test
```

Hasil verifikasi:
```text
✔ Board 11x11 Constants Validation
✔ Satirical Event Cards Validation
✔ Satirical Tokens Validation
✔ E2E Multiplayer Socket.io Flow
✔ GameState - Player Management & Start Game
✔ GameState - Passing START with Tapera Cut
✔ GameState - Free Parking Drains Kas Negara Pool
✔ CardResolver - Dynamic Sector Penalty vs Fallback
✔ GameState - Rent in Jail has 20% Luxury Cell Cut
✔ CardResolver - GO_TO_JAIL sends player to tile 10 and UTILITY_INTERACTION uses PLN tile_12
✔ GameState - Transport and Utility rent scales with owned count
✔ GameState - Jail double escapes without extra turn
✔ GameState - Mortgage, bankruptcy, and GAME_OVER winner detection
ℹ tests 13
ℹ pass 13
ℹ fail 0
```

---

## 7. Lisensi

Hak Cipta (c) 2026 pranataa-labs. Didistribusikan di bawah Lisensi MIT.
