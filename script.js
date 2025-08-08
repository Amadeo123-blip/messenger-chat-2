const chatBox = document.getElementById('chat-box');
const messageInput = document.getElementById('message-input');
const chatForm = document.getElementById('chat-form');
const recordBtn = document.getElementById('record-btn');

let mediaRecorder;
let audioChunks = [];

// Dodaj wiadomość do czatu
function appendMessage(content, type = 'text') {
  const message = document.createElement('div');
  message.classList.add('message', type);

  if (type === 'text') {
    message.textContent = content;
  } else if (type === 'audio') {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = content;
    message.appendChild(audio);
  }

  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Obsługa wysyłania wiadomości tekstowej
chatForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  appendMessage(text, 'text');
  messageInput.value = '';
});

// Obsługa nagrywania wiadomości głosowej
recordBtn.addEventListener('pointerdown', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) {
        audioChunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);
      appendMessage(audioUrl, 'audio');
    };

    mediaRecorder.start();
    recordBtn.classList.add('recording');
  } catch (err) {
    alert('Brak dostępu do mikrofonu lub błąd.');
    console.error(err);
  }
});

recordBtn.addEventListener('pointerup', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    recordBtn.classList.remove('recording');
  }
});

// Dla bezpieczeństwa: jeśli użytkownik przesunie palec poza przycisk podczas nagrywania
recordBtn.addEventListener('pointerleave', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    recordBtn.classList.remove('recording');
  }
});