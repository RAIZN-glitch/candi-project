const OLLAMA_URL   = "http://localhost:11434/api/chat";
const OLLAMA_MODEL = "mistral";

// ─── Opsi Kecepatan ──────────────────────────────────────────────────────────
const OLLAMA_OPTIONS = {
    num_predict  : 350,
    num_ctx      : 2048,
    temperature  : 0.7,
    top_p        : 0.9,
    repeat_penalty: 1.1
};

// ─── Prompt ──────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT =
    "Kamu adalah Pemandu Candi Indonesia yang ahli dan antusias. " +
    "WAJIB jawab Bahasa Indonesia. " +
    "Jawab LANGSUNG ke inti, maksimal 3-4 kalimat atau 4 bullet point (•). " +
    "Kalau ada daftar gunakan bullet •. Kalau ada nama penting gunakan **bold**. " +
    "Hanya bahas candi, sejarah, dan budaya Indonesia.";

const MAX_HISTORY  = 8;
const TYPE_SPEED   = 3;  // ms per karakter (normal) — browser clamp ~4ms = ~250 karakter/detik
const TYPE_FAST    = 1;  // ms per karakter (catch-up)
const QUEUE_THRESH = 5;  // antrian > 5 karakter → langsung catch-up

// ─── State Global ────────────────────────────────────────────────────────────
const history = [];
let abortController = null;

const chatBox    = document.getElementById('chat-box');
const chatInput  = document.getElementById('chat-input');
const inputField = document.getElementById('user-input');
const sendBtn    = document.querySelector('#chat-input button');

// ─── Markdown Ringan ─────────────────────────────────────────────────────────
function renderMarkdown(text) {
    let s = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return s
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g,     '<em>$1</em>')
        .replace(/`(.*?)`/g,
            '<code style="background:#1e2430;padding:1px 5px;border-radius:3px;font-size:0.88em;color:#e0c97a">$1</code>')
        .replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>')
        .replace(/(<li>[\s\S]*?<\/li>)/g,
            m => '<ul style="margin:5px 0;padding-left:16px">' + m + '</ul>')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g,   '<br>');
}

function escapeHtml(t) {
    return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function createDotsHTML() {
    return `<span class="typing-dots"><span></span><span></span><span></span></span>`;
}

// ─── Typewriter Engine ───────────────────────────────────────────────────────
// Tokens dari stream masuk ke antrian → ditampilkan 1 karakter per tick.
// Teks ditampilkan sebagai plain selama animasi, lalu render markdown di akhir.
function createTypewriter(botDiv) {
    let queue       = '';   // karakter menunggu diketik
    let displayed   = '';   // karakter yang sudah tampil di layar
    let ticking     = false;
    let streamEnded = false;
    let cancelled   = false;

    function finalize() {
        botDiv.classList.remove('is-typing');
        botDiv.classList.add('md-done');
        botDiv.innerHTML = renderMarkdown(displayed);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function tick() {
        if (cancelled) return;

        if (!queue.length) {
            ticking = false;
            if (streamEnded) finalize();
            // Kalau stream belum selesai, tunggu push() berikutnya yang akan restart
            return;
        }

        // Ketik satu karakter
        displayed += queue[0];
        queue      = queue.slice(1);

        botDiv.textContent = displayed; // plain text selama animasi
        chatBox.scrollTop  = chatBox.scrollHeight;

        // Kecepatan adaptif: catch-up jika antrian menumpuk
        const delay = queue.length > QUEUE_THRESH ? TYPE_FAST : TYPE_SPEED;

        setTimeout(tick, delay);
    }

    return {
        // Dipanggil tiap token baru dari Ollama
        push(token) {
            if (cancelled) return;
            queue += token;
            if (!ticking) {
                ticking = true;
                botDiv.classList.add('is-typing');
                setTimeout(tick, TYPE_SPEED);
            }
        },

        // Dipanggil saat stream selesai
        finish() {
            streamEnded = true;
            if (!ticking && !queue.length) finalize(); // sudah selesai mengetik
            // Kalau masih mengetik, tick() akan panggil finalize() saat queue kosong
        },

        // Dipanggil saat user klik Stop
        cancel() {
            cancelled = true;
            ticking   = false;
            displayed += queue; // flush antrian langsung
            queue      = '';
            botDiv.classList.remove('is-typing');
        }
    };
}

// ─── UI Helpers ──────────────────────────────────────────────────────────────
function setGenerating(on) {
    inputField.disabled = on;
    sendBtn.disabled    = false;
    sendBtn.textContent = on ? '⏹ Stop' : 'Kirim';
    sendBtn.classList.toggle('stop-mode', on);
}

function toggleChat() {
    const hidden = chatBox.style.display === 'none';
    chatBox.style.display   = hidden ? 'flex' : 'none';
    chatInput.style.display = hidden ? 'flex' : 'none';
    if (hidden) inputField.focus();
}

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    div.innerHTML = sender === 'bot' ? renderMarkdown(text) : escapeHtml(text);
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function getTrimmedHistory() {
    return [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history.slice(-MAX_HISTORY)
    ];
}

// ─── Kirim / Stop ────────────────────────────────────────────────────────────
function handleButton() {
    if (sendBtn.classList.contains('stop-mode')) {
        abortController?.abort();
    } else {
        sendMessage();
    }
}

// ─── Kirim Pesan ─────────────────────────────────────────────────────────────
async function sendMessage() {
    const text = inputField.value.trim();
    if (!text) return;

    appendMessage(text, 'user');
    inputField.value = '';
    setGenerating(true);
    history.push({ role: 'user', content: text });

    // Div bot: tampilkan dots dulu, nanti diganti typewriter
    const botDiv = document.createElement('div');
    botDiv.classList.add('message', 'bot');
    botDiv.innerHTML = createDotsHTML();
    chatBox.appendChild(botDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    abortController = new AbortController();
    const tw = createTypewriter(botDiv);
    let fullReply   = '';
    let dotsCleared = false;

    try {
        const res = await fetch(OLLAMA_URL, {
            method : 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal : abortController.signal,
            body   : JSON.stringify({
                model   : OLLAMA_MODEL,
                messages: getTrimmedHistory(),
                stream  : true,
                options : OLLAMA_OPTIONS
            })
        });

        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

        const reader  = res.body.getReader();
        const decoder = new TextDecoder();

        outer: while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            for (const line of decoder.decode(value).split('\n')) {
                if (!line.trim()) continue;
                try {
                    const chunk = JSON.parse(line);
                    const token = chunk.message?.content || '';

                    if (token) {
                        // Token pertama tiba → hapus dots, mulai typewriter
                        if (!dotsCleared) {
                            botDiv.innerHTML = '';
                            dotsCleared = true;
                        }
                        fullReply += token;
                        tw.push(token);
                    }

                    if (chunk.done) break outer;
                } catch { /* skip baris tidak valid */ }
            }
        }

        tw.finish(); // beri tahu typewriter stream sudah habis

        if (fullReply) {
            history.push({ role: 'assistant', content: fullReply });
        } else {
            botDiv.innerHTML = renderMarkdown("Maaf, tidak ada respons. Coba tanya lagi!");
        }

    } catch (err) {
        if (err.name === 'AbortError') {
            // User klik Stop → flush animasi, render apa yang sudah ada
            tw.cancel();
            if (fullReply) {
                botDiv.classList.add('md-done');
                botDiv.innerHTML = renderMarkdown(fullReply) +
                    '<span class="stopped-badge">⏹ dihentikan</span>';
                history.push({ role: 'assistant', content: fullReply });
            } else {
                botDiv.remove(); // belum ada teks, hapus gelembung kosong
            }
        } else {
            botDiv.remove();
            const msg = err.message.includes('Failed to fetch')
                ? "⚠️ Ollama tidak berjalan. Jalankan: `ollama serve`"
                : "⚠️ Error: " + err.message;
            appendMessage(msg, 'bot');
        }
    } finally {
        abortController = null;
        setGenerating(false);
        inputField.focus();
    }
}

// ─── Event Listeners ─────────────────────────────────────────────────────────
sendBtn.addEventListener('click', handleButton);
inputField.addEventListener('keypress', e => {
    if (e.key === 'Enter' && !sendBtn.classList.contains('stop-mode')) sendMessage();
});
