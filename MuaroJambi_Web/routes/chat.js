const express = require('express');
const axios   = require('axios');
const router  = express.Router();

const OLLAMA_URL = 'http://localhost:11434/api/chat';
const MODEL      = 'mistral';
const SYSTEM     = 'Kamu adalah AI Pemandu Wisata khusus Candi di Indonesia yang ramah. SELALU jawab dalam Bahasa Indonesia, apapun bahasa yang digunakan pengguna. Jawablah secara singkat, padat, dan menarik.';

router.post('/ask', async (req, res) => {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ status: 'error', answer: 'Format pesan tidak valid.' });
    }

    const fullMessages = [
        { role: 'system', content: SYSTEM },
        ...messages
    ];

    try {
        const response = await axios.post(OLLAMA_URL, {
            model: MODEL,
            messages: fullMessages,
            stream: false
        });

        const answer = response.data.message?.content;
        if (!answer) throw new Error('Respons kosong dari Ollama');

        res.json({ status: 'success', answer });

    } catch (err) {
        const isOffline = err.code === 'ECONNREFUSED';
        res.status(isOffline ? 503 : 500).json({
            status: 'error',
            answer: isOffline
                ? 'Ollama tidak berjalan. Jalankan: ollama serve'
                : 'Gagal mendapat respons: ' + err.message
        });
    }
});

module.exports = router;
