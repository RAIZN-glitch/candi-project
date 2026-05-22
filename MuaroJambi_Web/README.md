# Ensiklopedia Candi Nusantara

Ensiklopedia interaktif candi-candi di Indonesia, dilengkapi AI Pemandu berbasis Ollama (Mistral + Llama 2).

## Struktur Proyek

```
web Candi/
├── server.js          # Entry point Express
├── package.json
├── .gitignore
├── routes/
│   └── chat.js        # Route API /api/ask (legacy)
└── public/            # File statis yang di-serve ke browser
    ├── index.html     # Halaman beranda
    ├── candi.html     # Halaman detail candi
    ├── sumatra.html   # Halaman candi Sumatra
    ├── css/
    │   └── style.css  # Semua styling
    └── js/
        ├── script.js       # Logika utama + AI widget
        └── temples-data.js # Data candi (array TEMPLES)
```

## Menjalankan Proyek

### Prasyarat
- [Node.js](https://nodejs.org) v18+
- [Ollama](https://ollama.com) dengan model `mistral` dan `llama2:13b`

### Langkah

```bash
# Install dependensi
npm install

# Pastikan model Ollama tersedia
ollama pull mistral
ollama pull llama2:13b

# Jalankan server
npm start
# atau mode development (auto-reload):
npm run dev
```

Buka browser di **http://localhost:5000**

## AI Widget

Widget AI di pojok kanan bawah menggunakan 3 fase:
1. **Fase 1** — Mistral & Llama 2 menjawab secara paralel (non-streaming)
2. **Fase 2** — Mistral mensintesis kedua jawaban menjadi satu
3. **Output** — Jawaban akhir ditampilkan dengan efek typewriter
