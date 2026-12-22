const CATALOG_API = '/catalogo/';

// Artistas de cada estado de ánimo: cambia esta lista para cambiar la música
const MOODS = {
  tranqui:   { title: 'Para bajar el ritmo', artists: ['Jack Johnson', 'Norah Jones', 'Natalia Lafourcade'] },
  arriba:    { title: 'Para subir el ánimo', artists: ['Dua Lipa', 'Bruno Mars', 'Juanes'] },
  fuerza:    { title: 'Para darlo todo',     artists: ['Imagine Dragons', 'Foo Fighters', 'Eminem'] },
  nostalgia: { title: 'Para recordar',       artists: ['Adele', 'Mon Laferte', 'Coldplay'] },
  fiesta:    { title: 'Para bailar',         artists: ['Bad Bunny', 'Karol G', 'David Guetta'] },
};

const $ = (id) => document.getElementById(id);

// Almacenamiento local (puede estar bloqueado en modo privado)
function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, value); } catch { /* sin almacenamiento */ }
}

let saved = readStore('moodpy.saved', []);
const prefs = readStore('moodpy.prefs', {});
prefs.moods ??= {};

const SWATCHES = ['#a875ff', '#8f94f7', '#c455f5', '#e56ad8', '#b0a0dc', '#6fc4d9', '#e8b95a', '#e4735a'];
const artistsFor = (mood) => (prefs.moods[mood]?.artists?.length ? prefs.moods[mood].artists : MOODS[mood].artists);
const savePrefs = () => writeStore('moodpy.prefs', JSON.stringify(prefs));

function applyLook() {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme === 'claro' ? 'claro' : 'oscuro';
  const color = prefs.moods[root.dataset.mood]?.color;
  if (/^#[0-9a-f]{6}$/i.test(color)) root.style.setProperty('--mood', color);
  else root.style.removeProperty('--mood');
}

const audio = new Audio();
audio.volume = 0.7;

const state = { queue: [], index: 0, track: null, shuffle: false, repeat: 'off' };

// ---------- Datos ----------
async function searchTracks(term, limit, extra = '') {
  const url = `${CATALOG_API}?term=${encodeURIComponent(term)}&limit=${limit}${extra}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return toTracks(data.results);
}

function toTracks(results) {
  return results
    .filter((item) => item.previewUrl)
    .map((item) => ({
      title: item.trackName,
      artist: item.artistName,
      cover: item.artworkUrl100.replace('100x100', '300x300'),
      previewUrl: item.previewUrl,
    }));
}

// Mezcla los artistas intercalados: a1, b1, c1, a2, b2, c2...
async function moodTracks(mood) {
  const lists = await Promise.all(
    artistsFor(mood).map((artist) => searchTracks(artist, 5, '&attribute=artistTerm'))
  );
  const mixed = [];
  for (let i = 0; i < 5; i++) lists.forEach((list) => list[i] && mixed.push(list[i]));
  return mixed;
}

// ---------- Listas ----------
const isSaved = (track) => saved.some((t) => t.previewUrl === track.previewUrl);

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1 7.8 7.7 7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Los textos se insertan con textContent: nada de lo que llega de fuera se ejecuta
function renderTracks(list, tracks) {
  list.replaceChildren(...tracks.map((track, index) => {
    const row = el('li', 'track');
    row.dataset.url = track.previewUrl;

    const play = el('button', 'track-play');
    play.type = 'button';
    const cover = el('img');
    cover.src = track.cover;
    cover.alt = '';
    cover.loading = 'lazy';
    const text = el('span', 'track-text');
    text.append(el('span', 'track-title', track.title), el('span', 'track-artist', track.artist));
    play.append(cover, text);
    // Una playlist se respeta en su orden; en las demás listas siguen canciones parecidas
    play.addEventListener('click', () => (play.closest('#lists') ? playFrom(tracks, index) : playSimilar(track)));

    const like = el('button', 'icon-btn like-btn');
    like.type = 'button';
    like.innerHTML = HEART;
    like.addEventListener('click', () => toggleSaved(track));

    const add = el('button', 'icon-btn add-btn');
    add.type = 'button';
    add.setAttribute('aria-label', 'Añadir a una playlist');
    add.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    add.addEventListener('click', () => openAdd(track));

    row.append(play, add, like);
    return row;
  }));
  refreshMarks(tracks);
}

// Marca la canción que suena y los corazones guardados en todas las listas
function refreshMarks() {
  document.querySelectorAll('.track').forEach((row) => {
    const url = row.dataset.url;
    const liked = saved.some((t) => t.previewUrl === url);
    const like = row.querySelector('.like-btn');
    like.setAttribute('aria-pressed', String(liked));
    like.setAttribute('aria-label', liked ? 'Quitar de guardadas' : 'Guardar canción');
    row.classList.toggle('current', state.track?.previewUrl === url);
  });
  if (state.track) {
    const liked = isSaved(state.track);
    $('now-like').setAttribute('aria-pressed', String(liked));
    $('now-like').setAttribute('aria-label', liked ? 'Quitar de guardadas' : 'Guardar canción');
  }
}

function toggleSaved(track) {
  saved = isSaved(track)
    ? saved.filter((t) => t.previewUrl !== track.previewUrl)
    : [track, ...saved];
  writeStore('moodpy.saved', JSON.stringify(saved));
  renderSaved();
  refreshMarks();
}

function renderSaved() {
  const list = $('saved-list');
  if (!list) return;
  renderTracks(list, saved);
  $('saved-empty').hidden = saved.length > 0;
}

function showMessage(list, message, retry) {
  const item = el('li', 'empty', message);
  if (retry) {
    const button = el('button', '', 'Reintentar');
    button.type = 'button';
    button.addEventListener('click', retry);
    item.append(button);
  }
  list.replaceChildren(item);
}

// ---------- Ánimo ----------
let moodRequest = 0;
let mix = [];
const moodCache = new Map(); // evita volver a buscar al regresar a Inicio

async function chooseMood(mood) {
  if (!MOODS[mood]) mood = 'arriba';
  document.documentElement.dataset.mood = mood;
  writeStore('moodpy.mood', mood);
  applyLook();

  const list = $('mix-list');
  if (!list) return;
  document.querySelectorAll('.mood').forEach((b) => {
    const active = b.dataset.mood === mood;
    b.setAttribute('aria-pressed', String(active));
    if (active) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.offsetLeft - 16, behavior: 'smooth' });
  });
  $('mix-title').textContent = MOODS[mood].title;
  $('play-mix').disabled = true;
  showMessage(list, 'Buscando canciones…');

  const request = ++moodRequest; // ignora respuestas de un ánimo anterior
  try {
    const cacheKey = `${mood}:${artistsFor(mood).join('|')}`;
    const tracks = moodCache.get(cacheKey) ?? await moodTracks(mood);
    if (tracks.length) moodCache.set(cacheKey, tracks);
    if (request !== moodRequest) return;
    mix = tracks;
    if (!tracks.length) return showMessage(list, 'No encontramos canciones.', () => chooseMood(mood));
    renderTracks(list, tracks);
    $('play-mix').disabled = false;
  } catch (err) {
    if (request !== moodRequest) return;
    console.error(err);
    showMessage(list, 'No se pudo conectar con el servicio de música. Revisa tu conexión.', () => chooseMood(mood));
  }
}

// ---------- Éxitos del momento (lo que sale al abrir Inicio) ----------
let topCache = null;

async function showTop() {
  const list = $('mix-list');
  if (!list) return;
  const request = ++moodRequest;
  document.querySelectorAll('.mood').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  $('mix-title').textContent = 'Lo que está sonando';
  $('play-mix').disabled = true;
  showMessage(list, 'Buscando canciones…');
  try {
    if (!topCache) {
      const res = await fetch('/exitos/');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { tracks } = await res.json();
      if (tracks.length) topCache = tracks;
    }
    if (request !== moodRequest) return;
    mix = topCache ?? [];
    if (!mix.length) return showMessage(list, 'No encontramos canciones.', showTop);
    renderTracks(list, mix);
    $('play-mix').disabled = false;
  } catch (err) {
    if (request !== moodRequest) return;
    console.error(err);
    showMessage(list, 'No se pudo conectar con el servicio de música. Revisa tu conexión.', showTop);
  }
}

// ---------- Al azar ----------
const RANDOM_ARTISTS = [
  'Shakira', 'Juanes', 'Karol G', 'Bad Bunny', 'Carlos Vives', 'Maluma', 'Soda Stereo', 'Maná',
  'Luis Miguel', 'Celia Cruz', 'Joe Arroyo', 'Silvestre Dangond', 'Morat', 'Rosalía', 'Queen',
  'The Beatles', 'Michael Jackson', 'Coldplay', 'The Weeknd', 'Taylor Swift', 'Daft Punk',
  'Bob Marley', 'Adele', 'Arctic Monkeys', 'Metallica', 'Billie Eilish', 'Kendrick Lamar',
];

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function playRandom() {
  const list = $('mix-list');
  if (!list) return;
  const request = ++moodRequest;
  document.querySelectorAll('.mood').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  $('mix-title').textContent = 'Al azar';
  $('play-mix').disabled = true;
  showMessage(list, 'Buscando canciones…');
  try {
    const lists = await Promise.all(shuffled(RANDOM_ARTISTS).slice(0, 6)
      .map((artist) => searchTracks(artist, 15, '&attribute=artistTerm')));
    if (request !== moodRequest) return;
    mix = shuffled(lists.flatMap((tracks) => shuffled(tracks).slice(0, 3)));
    if (!mix.length) return showMessage(list, 'No encontramos canciones.', playRandom);
    renderTracks(list, mix);
    $('play-mix').disabled = false;
    playFrom(mix, 0);
  } catch (err) {
    if (request !== moodRequest) return;
    console.error(err);
    showMessage(list, 'No se pudo conectar con el servicio de música. Revisa tu conexión.', playRandom);
  }
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#random-mix')) playRandom();
});

// ---------- Personalizar ----------
function initCustomize() {
  const dialog = $('custom');
  const inputs = [...dialog.querySelectorAll('.artist')];
  const mood = () => document.documentElement.dataset.mood;
  const entry = () => (prefs.moods[mood()] ??= {});
  let before = '';

  const swatches = SWATCHES.map((color) => {
    const button = el('button', 'swatch');
    button.type = 'button';
    button.style.background = color;
    button.dataset.color = color;
    button.setAttribute('aria-label', `Color ${color}`);
    button.addEventListener('click', () => setColor(color));
    return button;
  });
  $('swatches').prepend(...swatches);

  function markColor() {
    const current = getComputedStyle(document.documentElement).getPropertyValue('--mood').trim().toLowerCase();
    swatches.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === current)));
    $('custom-color').value = current;
  }

  function setColor(color) {
    entry().color = color;
    savePrefs();
    applyLook();
    markColor();
  }

  function fill() {
    $('custom-mood').value = mood();
    inputs.forEach((input, i) => { input.value = artistsFor(mood())[i] ?? ''; });
    dialog.querySelector(`[name="theme"][value="${document.documentElement.dataset.theme}"]`).checked = true;
    markColor();
    before = JSON.stringify(artistsFor(mood()));
  }

  // Guarda los artistas escritos y vuelve a buscar solo si cambiaron
  function commitArtists() {
    const artists = inputs.map((input) => input.value.trim()).filter(Boolean);
    if (JSON.stringify(artists) === before) return;
    entry().artists = artists;
    savePrefs();
    before = JSON.stringify(artistsFor(mood()));
    chooseMood(mood());
  }

  $('custom-open').addEventListener('click', () => { fill(); dialog.showModal(); });
  $('custom-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', commitArtists);
  dialog.querySelectorAll('[name="theme"]').forEach((radio) => radio.addEventListener('change', () => {
    prefs.theme = radio.value;
    savePrefs();
    applyLook();
  }));
  $('custom-mood').addEventListener('change', (e) => {
    const next = e.target.value;
    commitArtists();
    chooseMood(next);
    fill();
  });
  $('custom-color').addEventListener('input', (e) => setColor(e.target.value));
  $('custom-reset').addEventListener('click', () => {
    delete prefs.moods[mood()];
    savePrefs();
    chooseMood(mood());
    fill();
  });
}

// ---------- Búsqueda ----------
let searchRequest = 0;
let searchTimer;

async function runSearch(query) {
  const request = ++searchRequest;
  const searching = query.length >= 2;
  $('results').hidden = !searching;
  $('content').hidden = searching;
  if (!searching) return;

  const list = $('results-list');
  $('results-title').textContent = `Buscando “${query}”`;
  list.replaceChildren();
  try {
    const tracks = await searchTracks(query, 25);
    if (request !== searchRequest) return;
    $('results-title').textContent = tracks.length ? `Resultados de “${query}”` : `Sin resultados para “${query}”`;
    if (tracks.length) renderTracks(list, tracks);
    else showMessage(list, 'Prueba con otro nombre de canción o artista.');
  } catch (err) {
    if (request !== searchRequest) return;
    console.error(err);
    $('results-title').textContent = 'La búsqueda falló';
    showMessage(list, 'Revisa tu conexión.', () => runSearch(query));
  }
}

// ---------- Reproductor ----------
let toastTimer;
function showToast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3000);
}

const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Dos motores: YouTube (canción completa) y la vista previa de iTunes como respaldo
let engine = null; // 'youtube' | 'preview' | null mientras se busca
let youtubeConfigured = true;
let ytReady = null;
let yt = null;
let ytIds = [];
let loadRequest = 0;

async function findVideos(track) {
  const params = new URLSearchParams({ title: track.title, artist: track.artist });
  const res = await fetch(`/youtube/?${params}`);
  return res.json();
}

function loadYouTube() {
  ytReady ??= new Promise((resolve, reject) => {
    const fail = () => { ytReady = null; reject(new Error('YouTube no cargó')); };
    const timer = setTimeout(fail, 8000);
    window.onYouTubeIframeAPIReady = () => {
      const player = new YT.Player('yt-frame', {
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => { clearTimeout(timer); player.setVolume(Number($('volume').value)); player.getIframe().tabIndex = -1; resolve(player); },
          onStateChange: onYouTubeState,
          onError: onYouTubeError,
        },
      });
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { clearTimeout(timer); script.remove(); fail(); };
    document.head.append(script);
  });
  return ytReady;
}

function showVideo(visible) {
  $('video').hidden = !visible;
}

function onYouTubeState(event) {
  if (engine !== 'youtube') return;
  if (event.data === YT.PlayerState.PLAYING) setPlaying(true);
  else if (event.data === YT.PlayerState.ENDED) { setPlaying(false); handleEnded(); }
  else if (event.data !== YT.PlayerState.BUFFERING) setPlaying(false);
}

// Algunos videos no se dejan insertar: probar el siguiente resultado
function onYouTubeError() {
  if (engine !== 'youtube') return;
  ytIds.shift();
  if (ytIds.length) yt.loadVideoById(ytIds[0]);
  else playPreview('Ese video no se puede reproducir aquí: suena la vista previa');
}

function setSourceNote(text) {
  if ($('source-note')) $('source-note').textContent = text;
}

function stopAll() {
  engine = null;
  audio.pause();
  yt?.stopVideo();
  setPlaying(false);
  $('seek').value = 0;
  $('current-time').textContent = '0:00';
}

function playPreview(message) {
  stopAll();
  showVideo(false);
  engine = 'preview';
  audio.src = state.track.previewUrl;
  playAudio();
  if (message) showToast(message);
}

async function startTrack(track) {
  const request = ++loadRequest;
  stopAll();
  // Sin clave se reproduce al momento, sin esperar al servidor
  if (!youtubeConfigured) return playPreview();
  try {
    const data = await findVideos(track);
    if (request !== loadRequest) return;
    if (!data.configured) {
      youtubeConfigured = false;
      return playPreview();
    }
    if (data.reason === 'key') {
      youtubeConfigured = false; // no insistir con una clave rechazada
      return playPreview('YouTube rechazó la clave: suena la vista previa');
    }
    if (!data.ids.length) {
      return playPreview(data.reason === 'quota'
        ? 'Se acabaron las búsquedas de YouTube por hoy: suena la vista previa'
        : 'No la encontramos en YouTube: suena la vista previa');
    }
    showVideo(true);
    const player = await loadYouTube();
    if (request !== loadRequest) return;
    yt = player;
    ytIds = [...data.ids];
    engine = 'youtube';
    setSourceNote('Las canciones suenan completas.');
    yt.loadVideoById(ytIds[0]);
  } catch (err) {
    if (request !== loadRequest) return;
    console.error(err);
    playPreview('No se pudo conectar con YouTube: suena la vista previa');
  }
}

function togglePlay() {
  if (engine === 'youtube') {
    if (yt.getPlayerState() === YT.PlayerState.PLAYING) yt.pauseVideo();
    else yt.playVideo();
  } else if (engine === 'preview') {
    if (audio.paused) playAudio();
    else audio.pause();
  }
}

function seekTo(fraction) {
  if (engine === 'youtube') yt.seekTo(fraction * yt.getDuration(), true);
  else if (engine === 'preview' && audio.duration) audio.currentTime = fraction * audio.duration;
}

function showProgress(current, duration) {
  if (!duration) return;
  $('current-time').textContent = formatTime(current);
  $('duration').textContent = formatTime(duration);
  $('seek').value = (current / duration) * 1000;
}

function playAudio() {
  audio.play().catch((err) => {
    if (err.name === 'AbortError') return; // se cambió de canción antes de empezar
    console.error(err);
    showToast('No se pudo reproducir esta canción');
  });
}

function loadTrack(track) {
  state.track = track;
  $('now-cover').src = track.cover;
  $('now-title').textContent = track.title;
  $('now-artist').textContent = track.artist;
  document.querySelector('.player').hidden = false;
  document.body.classList.add('has-track');
  refreshMarks();
  onTrackStart(track);
  startTrack(track);
}

// ---------- Parecidas ----------
let radio = false;      // true: la cola se va llenando con canciones parecidas
let extending = null;   // cola que ya está pidiendo más canciones

const songKey = (track) => `${track.title}|${track.artist}`.toLowerCase().replace(/\s*[([].*?[)\]]/g, '');

async function extendRadio() {
  const queue = state.queue;
  const seed = queue[state.index];
  if (!radio || !seed || extending === queue) return;
  extending = queue;
  try {
    const res = await fetch(`/similares/?${new URLSearchParams({ artist: seed.artist })}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const found = toTracks((await res.json()).results);
    if (state.queue !== queue) return; // ya se eligió otra canción
    const seen = new Set(queue.map(songKey));
    found.forEach((track) => {
      if (!seen.has(songKey(track))) { seen.add(songKey(track)); queue.push(track); }
    });
    if ($('queue').open) renderQueue();
  } catch (err) {
    console.error(err);
  } finally {
    if (extending === queue) extending = null;
  }
}

function playSimilar(track) {
  playFrom([track], 0);
  radio = true;
  extendRadio();
}

function playFrom(tracks, index) {
  radio = false;
  state.queue = [...tracks];
  state.index = index;
  loadTrack(state.queue[index]);
}

function step(direction) {
  const n = state.queue.length;
  if (!n) return;
  if (state.shuffle && n > 1) {
    let next;
    do next = Math.floor(Math.random() * n); while (next === state.index);
    state.index = next;
  } else {
    state.index = (state.index + direction + n) % n;
  }
  loadTrack(state.queue[state.index]);
  if (state.index >= state.queue.length - 2) extendRadio();
}

function handleEnded() {
  if (state.repeat === 'one') { seekTo(0); togglePlay(); return; }
  const atEnd = state.index === state.queue.length - 1;
  if (atEnd && state.repeat === 'off' && !state.shuffle) return;
  step(1);
}

function cycleRepeat() {
  state.repeat = { off: 'all', all: 'one', one: 'off' }[state.repeat];
  const btn = $('repeat-btn');
  btn.setAttribute('aria-pressed', String(state.repeat !== 'off'));
  btn.setAttribute('aria-label', { off: 'Repetir: no', all: 'Repetir: la lista', one: 'Repetir: esta canción' }[state.repeat]);
  btn.classList.toggle('one', state.repeat === 'one');
}

function setPlaying(playing) {
  $('play-btn').classList.toggle('playing', playing);
  $('play-btn').setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
}

// ---------- Inicio ----------
// Se repite cada vez que se cambia de página sin recargar
function initPage() {
  renderSaved();
  renderPlaylists();
  renderRecent();
  applyLook();
  showTop();
}

document.addEventListener('DOMContentLoaded', () => {
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', handleEnded);
  audio.addEventListener('timeupdate', () => {
    if (engine === 'preview') showProgress(audio.currentTime, audio.duration);
  });
  setInterval(() => {
    if (engine === 'youtube') showProgress(yt.getCurrentTime(), yt.getDuration());
  }, 500);

  $('play-btn').addEventListener('click', togglePlay);
  $('prev-btn').addEventListener('click', () => step(-1));
  $('next-btn').addEventListener('click', () => step(1));
  $('repeat-btn').addEventListener('click', cycleRepeat);
  $('shuffle-btn').addEventListener('click', () => {
    state.shuffle = !state.shuffle;
    $('shuffle-btn').setAttribute('aria-pressed', String(state.shuffle));
  });
  $('now-like').addEventListener('click', () => state.track && toggleSaved(state.track));
  $('seek').addEventListener('input', (e) => seekTo(e.target.value / 1000));
  $('volume').addEventListener('input', (e) => {
    audio.volume = e.target.value / 100;
    yt?.setVolume(Number(e.target.value));
  });

  const input = $('search-input');
  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runSearch(input.value.trim()), 400);
  });
  input.form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(searchTimer);
    runSearch(input.value.trim());
  });

  // Delegado: estos botones se reemplazan al cambiar de página
  $('content').addEventListener('click', (e) => {
    const mood = e.target.closest('.mood');
    if (mood) chooseMood(mood.dataset.mood);
    if (e.target.closest('#play-mix')) playFrom(mix, 0);
  });

  initCustomize();
  initLibrary();
  initExtras();
  initPage();
});
