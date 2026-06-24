# AI Assistant API

RESTful API AI Assistant berbasis **Node.js + ExpressJS + Gemini 2.5 Flash**.
API ini berfungsi sebagai asisten pribadi yang dapat:

- Menjawab pertanyaan umum
- Membantu belajar dan menjelaskan konsep
- Membuat ringkasan
- Memberikan ide dan brainstorming
- Membuat jadwal atau to-do list
- Menganalisis gambar, dokumen, dan audio

---

## Tech Stack

- **Node.js** (ES Module)
- **Express.js** — web framework
- **@google/genai** — SDK resmi untuk Gemini API
- **dotenv** — environment variable
- **multer** — upload file (gambar, dokumen, audio)

---

## Struktur Folder

```text
ai-assistant-api/
│
├── controllers/
│   └── chatbotController.js   # Logic setiap endpoint
├── routes/
│   └── chatbotRoutes.js       # Definisi route + konfigurasi multer
├── services/
│   └── geminiService.js       # Seluruh komunikasi dengan Gemini API
├── uploads/                   # Folder sementara hasil upload file
├── .env                       # Environment variable (API key, port)
├── .gitignore
├── package.json
├── index.js                   # Entry point Express server
└── README.md
```

---

## Instalasi

### 1. Clone / siapkan folder proyek

```bash
mkdir ai-assistant-api
cd ai-assistant-api
```

### 2. Inisialisasi proyek & install dependency

```bash
npm init -y
npm install express dotenv @google/genai multer
```

### 3. Aktifkan ES Module

Tambahkan baris berikut pada `package.json`:

```json
{
  "type": "module"
}
```

### 4. Konfigurasi environment variable

Buat file `.env` di root proyek:

```env
GEMINI_API_KEY=YOUR_API_KEY
PORT=3000
```

> Dapatkan `GEMINI_API_KEY` dari [Google AI Studio](https://aistudio.google.com/apikey).

### 5. Jalankan server

```bash
node index.js
```

Jika berhasil, akan tampil:

```text
🚀 AI Assistant API berjalan di http://localhost:3000
```

---

## Konfigurasi

### `.env`

| Variabel         | Keterangan                              | Contoh             |
|------------------|------------------------------------------|---------------------|
| `GEMINI_API_KEY` | API Key dari Google AI Studio            | `AIzaSy...`          |
| `PORT`           | Port server Express                      | `3000`               |

### `.gitignore`

```gitignore
node_modules
.env
package-lock.json
uploads
```

---

## Dokumentasi Endpoint

Base URL (lokal): `http://localhost:3000`

### 1. `POST /generate-text`

Menjawab pertanyaan umum, menjelaskan konsep, membuat ringkasan, brainstorming ide, hingga membuat jadwal/to-do list.

**Headers**

```text
Content-Type: application/json
```

**Request Body**

```json
{
  "prompt": "Buatkan jadwal belajar React selama 7 hari"
}
```

**Response 200 OK**

```json
{
  "success": true,
  "message": "Berhasil menghasilkan respons teks.",
  "data": {
    "prompt": "Buatkan jadwal belajar React selama 7 hari",
    "response": "Berikut adalah jadwal belajar React selama 7 hari:\n\nHari 1: ..."
  }
}
```

**Response 400 Bad Request** (prompt kosong)

```json
{
  "success": false,
  "message": "Field \"prompt\" wajib diisi dan harus berupa string."
}
```

---

### 2. `POST /generate-from-image`

Menganalisis dan mendeskripsikan isi gambar.

**Headers**

```text
Content-Type: multipart/form-data
```

**Form Data**

| Field    | Tipe   | Wajib | Keterangan                              |
|----------|--------|-------|-------------------------------------------|
| `image`  | File   | Ya    | Gambar (jpg, png, webp, dll.)             |
| `prompt` | Text   | Tidak | Instruksi tambahan, misal "Cari objek X"  |

**Response 200 OK**

```json
{
  "success": true,
  "message": "Berhasil menganalisis gambar.",
  "data": {
    "fileName": "kucing.jpg",
    "response": "Gambar ini menampilkan seekor kucing berwarna oranye yang sedang duduk di atas sofa..."
  }
}
```

**Response 400 Bad Request** (file tidak ada)

```json
{
  "success": false,
  "message": "File gambar tidak ditemukan. Gunakan field \"image\"."
}
```

---

### 3. `POST /generate-from-document`

Membaca, merangkum, dan menjawab pertanyaan berdasarkan isi dokumen.

**Headers**

```text
Content-Type: multipart/form-data
```

**Form Data**

| Field      | Tipe   | Wajib | Keterangan                                              |
|------------|--------|-------|------------------------------------------------------------|
| `document` | File   | Ya    | PDF, DOC, DOCX, TXT, atau CSV                              |
| `prompt`   | Text   | Tidak | Pertanyaan spesifik, misal "Apa kesimpulan dokumen ini?"   |

**Response 200 OK**

```json
{
  "success": true,
  "message": "Berhasil menganalisis dokumen.",
  "data": {
    "fileName": "laporan-keuangan.pdf",
    "response": "Dokumen ini membahas laporan keuangan kuartal pertama..."
  }
}
```

---

### 4. `POST /generate-from-audio`

Menganalisis, merangkum, dan mentranskripsikan audio.

**Headers**

```text
Content-Type: multipart/form-data
```

**Form Data**

| Field   | Tipe   | Wajib | Keterangan                          |
|---------|--------|-------|----------------------------------------|
| `audio` | File   | Ya    | mp3, wav, m4a, dll.                    |
| `prompt`| Text   | Tidak | Instruksi tambahan (opsional)          |

**Response 200 OK**

```json
{
  "success": true,
  "message": "Berhasil menganalisis audio.",
  "data": {
    "fileName": "rekaman-meeting.mp3",
    "response": "Transkrip:\n\"Selamat pagi semua, hari ini kita akan membahas...\"\n\nRingkasan:\nRapat membahas progres proyek..."
  }
}
```

---

## Format Response Error (Konsisten di Semua Endpoint)

```json
{
  "success": false,
  "message": "Pesan error yang menjelaskan masalah",
  "error": "Detail error (opsional, hanya muncul jika ada exception)"
}
```

| Status Code | Arti                                                            |
|--------------|------------------------------------------------------------------|
| `200`        | Berhasil                                                          |
| `400`        | Request tidak valid (prompt kosong, file tidak ada, format salah)|
| `404`        | Endpoint tidak ditemukan                                          |
| `500`        | Kesalahan internal server / error dari Gemini API                 |

---

## Panduan Testing dengan Postman

### 1. Test `POST /generate-text`

1. Buat request baru → method `POST` → URL: `http://localhost:3000/generate-text`
2. Tab **Body** → pilih `raw` → format `JSON`
3. Isi body:
   ```json
   {
     "prompt": "Jelaskan konsep closure di JavaScript dengan bahasa sederhana"
   }
   ```
4. Klik **Send** → respons akan muncul di bagian bawah.

### 2. Test `POST /generate-from-image`

1. Buat request baru → method `POST` → URL: `http://localhost:3000/generate-from-image`
2. Tab **Body** → pilih `form-data`
3. Tambahkan key:
   - `image` → ubah tipe menjadi **File** → pilih file gambar dari komputer
   - (opsional) `prompt` → tipe **Text** → isi instruksi tambahan
4. Klik **Send**.

### 3. Test `POST /generate-from-document`

1. Buat request baru → method `POST` → URL: `http://localhost:3000/generate-from-document`
2. Tab **Body** → pilih `form-data`
3. Tambahkan key:
   - `document` → tipe **File** → pilih file PDF/DOCX/TXT
   - (opsional) `prompt` → tipe **Text** → misal: "Ringkas dalam 3 poin utama"
4. Klik **Send**.

### 4. Test `POST /generate-from-audio`

1. Buat request baru → method `POST` → URL: `http://localhost:3000/generate-from-audio`
2. Tab **Body** → pilih `form-data`
3. Tambahkan key:
   - `audio` → tipe **File** → pilih file audio (mp3/wav)
   - (opsional) `prompt` → tipe **Text**
4. Klik **Send**.

> 💡 Tips: Simpan keempat request di atas dalam satu **Postman Collection** bernama "AI Assistant API" agar mudah diuji ulang.

---

## Catatan Implementasi

- Setiap fungsi di `geminiService.js` menggunakan `async/await` dan dipanggil di dalam blok `try/catch` pada controller.
- File yang diunggah disimpan sementara di folder `uploads/` lalu otomatis dihapus (`cleanup`) setelah berhasil diproses oleh Gemini.
- Validasi dasar diterapkan di level controller (cek field wajib) dan di level route (cek tipe file via `multer` `fileFilter`).
- Model yang digunakan: **`gemini-2.5-flash`**, cocok untuk respons cepat dan mendukung multimodal (teks, gambar, dokumen, audio).
- Pastikan `GEMINI_API_KEY` valid sebelum menjalankan server, karena seluruh request ke Gemini akan gagal tanpa API key yang sah.

---

## Lisensi

Proyek ini bebas digunakan dan dimodifikasi untuk keperluan pembelajaran maupun pengembangan lebih lanjut.
