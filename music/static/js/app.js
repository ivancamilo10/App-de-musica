// ============================================
// CONFIG
// ============================================
const ITUNES_API = 'https://itunes.apple.com/search';

// ============================================
// FETCH HELPER - iTunes Search API
// ============================================
async function fetchTracksFromItunes(term, limit = 20) {
  const url = `${ITUNES_API}?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.results
      .filter(item => item.previewUrl)
      .map(item => ({
        title: item.trackName,
        artist: item.artistName,
        cover: item.artworkUrl100.replace('100x100', '300x300'),
        previewUrl: item.previewUrl,
        album: item.collectionName
      }));
  } catch (err) {
    console.error('Error consultando iTunes API:', err);
    showToast('No se pudo conectar con el servicio de música', 'error');
    return [];
  }
}

// ============================================
// SECCIONES INICIALES (dinámicas)
// ============================================
const HOME_SECTIONS = [
  { containerId: 'top-tracks',          term: 'top hits 2026' },
  { containerId: 'pop-playlist',        term: 'pop' },
  { containerId: 'rock-playlist',       term: 'rock classics' },
  { containerId: 'hiphop-playlist',     term: 'hip hop' },
  { containerId: 'electronic-playlist', term: 'electronic dance' }
];

async function loadHomeSections() {
  for (const section of HOME_SECTIONS) {
    const tracks = await fetchTracksFromItunes(section.term, 8);
    renderTracks(section.containerId, tracks);
  }
}

// ============================================
// RENDER TRACKS
// ============================================
function renderTracks(containerId, tracks) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!tracks.length) {
    container.innerHTML = `<p style="color: var(--text-secondary);">Sin resultados</p>`;
    return;
  }

  let html = '';
  tracks.forEach((track, index) => {
    html += `
      <div class="card">
        <div class="card-image-wrapper">
          <img class="card-image" src="${track.cover}" alt="${track.title}" loading="lazy">
          <button class="card-play-btn" aria-label="Play ${track.title}" data-index="${index}">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5v14l11-7z" fill="currentColor"/>
            </svg>
          </button>
        </div>
        <h4 class="card-title">${track.title}</h4>
        <p class="card-subtitle">${track.artist}</p>
      </div>
    `;
  });
  container.innerHTML = html;
  container._trackList = tracks;

  container.querySelectorAll('.card-play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const index = parseInt(btn.dataset.index);
      const trackList = container._trackList;
      playerState.queue = trackList;
      playerState.currentIndex = index;
      loadTrack(trackList[index]);
      playAudio();
    });
  });
}

// ============================================
// PLAYER STATE (audio HTML5 en vez de YouTube)
// ============================================
const playerState = {
  isPlaying: false,
  currentTrack: null,
  queue: [],
  currentIndex: 0,
  volume: 70,
  isShuffle: false,
  isRepeat: false,
  isRepeatOne: false,
  audioEl: null
};

function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showToast(message, type = 'success') {
  const container = document.querySelector('.toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function updatePlayButton() {
  const btn = document.getElementById('play-btn');
  if (!btn) return;
  btn.innerHTML = playerState.isPlaying
    ? `<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" fill="currentColor"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`;
}

function updatePlayerUI() {
  const track = playerState.currentTrack;
  if (!track) return;
  document.querySelector('.player-cover')?.setAttribute('src', track.cover);
  const title = document.querySelector('.player-title');
  const artist = document.querySelector('.player-artist');
  if (title) title.textContent = track.title;
  if (artist) artist.textContent = track.artist;
}

function updateProgressUI() {
  const audio = playerState.audioEl;
  if (!audio) return;
  document.getElementById('current-time')?.replaceChildren(document.createTextNode(formatTime(audio.currentTime)));
  document.getElementById('duration')?.replaceChildren(document.createTextNode(formatTime(audio.duration)));
  const progressFill = document.getElementById('progress-fill');
  if (progressFill && audio.duration > 0) {
    progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  }
}

function loadTrack(track) {
  playerState.currentTrack = track;
  updatePlayerUI();
  if (!playerState.audioEl) playerState.audioEl = createAudioElement();
  playerState.audioEl.src = track.previewUrl;
  playerState.audioEl.volume = playerState.volume / 100;
}

function createAudioElement() {
  const audio = document.createElement('audio');
  audio.id = 'audio-player';
  audio.addEventListener('timeupdate', updateProgressUI);
  audio.addEventListener('ended', handleTrackEnd);
  audio.addEventListener('play', () => { playerState.isPlaying = true; updatePlayButton(); });
  audio.addEventListener('pause', () => { playerState.isPlaying = false; updatePlayButton(); });
  document.body.appendChild(audio);
  return audio;
}

function playAudio() {
  playerState.audioEl?.play().catch(err => {
    console.error('Error al reproducir:', err);
    showToast('No se pudo reproducir esta canción', 'error');
  });
}

function togglePlay() {
  if (!playerState.audioEl || !playerState.currentTrack) {
    showToast('Selecciona una canción primero', 'error');
    return;
  }
  playerState.isPlaying ? playerState.audioEl.pause() : playAudio();
}

function handleTrackEnd() {
  if (playerState.isRepeatOne) {
    playerState.audioEl.currentTime = 0;
    playAudio();
    return;
  }
  if (playerState.queue.length > 0) {
    playerState.currentIndex = playerState.isShuffle
      ? Math.floor(Math.random() * playerState.queue.length)
      : (playerState.currentIndex + 1) % playerState.queue.length;

    if (playerState.currentIndex === 0 && !playerState.isRepeat && !playerState.isShuffle) return;

    loadTrack(playerState.queue[playerState.currentIndex]);
    playAudio();
  }
}

function playNext() {
  if (!playerState.queue.length) return;
  playerState.currentIndex = playerState.isShuffle
    ? Math.floor(Math.random() * playerState.queue.length)
    : (playerState.currentIndex + 1) % playerState.queue.length;
  loadTrack(playerState.queue[playerState.currentIndex]);
  playAudio();
}

function playPrev() {
  if (!playerState.queue.length) return;
  playerState.currentIndex = playerState.isShuffle
    ? Math.floor(Math.random() * playerState.queue.length)
    : (playerState.currentIndex - 1 + playerState.queue.length) % playerState.queue.length;
  loadTrack(playerState.queue[playerState.currentIndex]);
  playAudio();
}

function toggleShuffle() {
  playerState.isShuffle = !playerState.isShuffle;
  document.getElementById('shuffle-btn')?.classList.toggle('active', playerState.isShuffle);
  showToast(playerState.isShuffle ? 'Aleatorio activado' : 'Aleatorio desactivado');
}

function toggleRepeat() {
  if (!playerState.isRepeat) { playerState.isRepeat = true; playerState.isRepeatOne = false; }
  else if (!playerState.isRepeatOne) { playerState.isRepeatOne = true; playerState.isRepeat = true; }
  else { playerState.isRepeat = false; playerState.isRepeatOne = false; }

  const btn = document.getElementById('repeat-btn');
  btn?.classList.remove('active');
  if (playerState.isRepeat || playerState.isRepeatOne) btn?.classList.add('active');
}

function handleProgressClick(e) {
  if (!playerState.audioEl?.duration) return;
  const rect = document.getElementById('progress-bar').getBoundingClientRect();
  playerState.audioEl.currentTime = ((e.clientX - rect.left) / rect.width) * playerState.audioEl.duration;
}

function handleVolumeClick(e) {
  const rect = document.getElementById('volume-bar').getBoundingClientRect();
  playerState.volume = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const volumeFill = document.getElementById('volume-fill');
  if (volumeFill) volumeFill.style.width = `${playerState.volume}%`;
  if (playerState.audioEl) playerState.audioEl.volume = playerState.volume / 100;
}

// ============================================
// SEARCH (contra la API real, con debounce)
// ============================================
function initSearch() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;
  let debounceTimer;
  searchInput.addEventListener('keyup', (e) => {
    const query = searchInput.value.trim();
    if (e.key === 'Enter' && query.length > 0) { performSearch(query); return; }
    clearTimeout(debounceTimer);
    if (query.length >= 2) debounceTimer = setTimeout(() => performSearch(query), 400);
  });
}

async function performSearch(query) {
  showToast(`Buscando "${query}"...`, 'success');
  const results = await fetchTracksFromItunes(query, 25);
  showSearchResults(results, query);
}

function showSearchResults(tracks, query) {
  const firstSection = document.querySelectorAll('.content-section')[0];
  if (!firstSection) return;

  if (tracks.length === 0) {
    firstSection.innerHTML = `<h2>Sin resultados para "${query}"</h2>`;
    return;
  }

  firstSection.innerHTML = `
    <h2 style="font-size: 32px; font-weight: 700; margin-bottom: 24px;">Resultados para "${query}" (${tracks.length})</h2>
    <div class="cards-grid" id="search-results-grid"></div>
  `;
  renderTracks('search-results-grid', tracks);
}

// ============================================
// INIT
// ============================================
function initEventListeners() {
  document.getElementById('play-btn')?.addEventListener('click', togglePlay);
  document.getElementById('next-btn')?.addEventListener('click', playNext);
  document.getElementById('prev-btn')?.addEventListener('click', playPrev);
  document.getElementById('shuffle-btn')?.addEventListener('click', toggleShuffle);
  document.getElementById('repeat-btn')?.addEventListener('click', toggleRepeat);
  document.getElementById('progress-bar')?.addEventListener('click', handleProgressClick);
  document.getElementById('volume-bar')?.addEventListener('click', handleVolumeClick);
}

document.addEventListener('DOMContentLoaded', () => {
  initSearch();
  initEventListeners();
  loadHomeSections();
});