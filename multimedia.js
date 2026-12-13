import { $ } from './utils.js';

export function initMultimedia() {
  initVideo();
  initAudio();
}

function initVideo() {
  const video = $('#main-video');
  const fileInput = $('#video-upload');
  const urlInput = $('#video-url');
  const loadBtn = $('#video-load-url');

  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file || !video) return;
    const url = URL.createObjectURL(file);
    video.src = url;
    video.load();
    video.play().catch(() => {});
  });

  loadBtn?.addEventListener('click', () => {
    const url = (urlInput?.value || '').trim();
    if (!url || !video) return;
    video.src = url;
    video.load();
  });
}

function initAudio() {
  const audio = $('#bg-audio');
  const playBtn = $('#audio-play');
  const muteBtn = $('#audio-mute');
  const volume = $('#audio-volume');
  const fileInput = $('#audio-upload');
  const title = $('#audio-title');
  const status = $('#audio-status');

  let isОйнатылуда = false;

  function updateUI() {
    if (status) status.textContent = isОйнатылуда ? 'Ойнатылуда' : 'Кідіртілген';
    if (playBtn) {
      playBtn.innerHTML = isОйнатылуда ? '<i data-lucide="pause"></i>' : '<i data-lucide="play"></i>';
      if (window.lucide) lucide.createIcons({ nodes: [playBtn] });
    }
  }

  playBtn?.addEventListener('click', () => {
    if (!audio?.src) {
      if (status) status.textContent = 'Алдымен трек жүктеңіз';
      return;
    }
    if (audio.paused) {
      audio.play().then(() => { isОйнатылуда = true; updateUI(); }).catch(() => {});
    } else {
      audio.pause();
      isОйнатылуда = false;
      updateUI();
    }
  });

  muteBtn?.addEventListener('click', () => {
    if (!audio) return;
    audio.muted = !audio.muted;
    muteBtn.innerHTML = audio.muted ? '<i data-lucide="volume-x"></i>' : '<i data-lucide="volume-2"></i>';
    if (window.lucide) lucide.createIcons({ nodes: [muteBtn] });
  });

  volume?.addEventListener('input', () => {
    if (audio) audio.volume = parseFloat(volume.value);
  });

  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file || !audio) return;
    const url = URL.createObjectURL(file);
    audio.src = url;
    audio.load();
    if (title) title.textContent = file.name;
    if (status) status.textContent = 'Дайын';
    isОйнатылуда = false;
    updateUI();
  });

  audio?.addEventListener('ended', () => {
    isОйнатылуда = false;
    updateUI();
  });

  // Set initial volume
  if (audio && volume) audio.volume = parseFloat(volume.value);
}
