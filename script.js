const OLLAMA_URL = "http://localhost:11434/api/chat";
const OLLAMA_MODEL = "mistral";

const chatBox = document.getElementById('chat-box');
const chatInput = document.getElementById('chat-input');
const inputField = document.getElementById('user-input');
const sendBtn = document.querySelector('#chat-input button');

const SYSTEM_PROMPT = "Kamu adalah AI Pemandu Wisata khusus Candi di Indonesia yang ramah. SELALU jawab dalam Bahasa Indonesia, apapun bahasa yang digunakan pengguna. Jawablah secara singkat, padat, dan menarik.";

const history = [{ role: "system", content: SYSTEM_PROMPT }];

function toggleChat() {
    const isHidden = chatBox.style.display === 'none';
    chatBox.style.display = isHidden ? 'flex' : 'none';
    chatInput.style.display = isHidden ? 'flex' : 'none';
    if (isHidden) inputField.focus();
}

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function setLoading(loading) {
    inputField.disabled = loading;
    sendBtn.disabled = loading;
}

async function sendMessage() {
    const text = inputField.value.trim();
    if (!text) return;

    appendMessage(text, 'user');
    inputField.value = '';
    setLoading(true);

    history.push({ role: "user", content: text });

    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'bot');
    loadingDiv.id = 'loading-msg';
    loadingDiv.textContent = "Mengingat-ingat sejarah candi...";
    chatBox.appendChild(loadingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const res = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: OLLAMA_MODEL, messages: history, stream: false })
        });

        const data = await res.json();
        document.getElementById('loading-msg').remove();

        if (data.error) throw new Error(data.error);

        const reply = data.message?.content;
        if (reply) {
            history.push({ role: "assistant", content: reply });
            appendMessage(reply, 'bot');
        } else {
            appendMessage("Maaf, tidak ada respons. Coba tanya lagi!", 'bot');
        }
    } catch (err) {
        document.getElementById('loading-msg')?.remove();
        const msg = err.message.includes('Failed to fetch')
            ? "Ollama tidak berjalan. Jalankan: ollama serve"
            : "Error: " + err.message;
        appendMessage(msg, 'bot');
    } finally {
        setLoading(false);
        inputField.focus();
    }
}

inputField.addEventListener('keypress', e => e.key === 'Enter' && sendMessage());
