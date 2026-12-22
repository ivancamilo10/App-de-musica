// Cola, escuchadas hace poco, temporizador para dormir y atajos de teclado

let recent = readStore('moodpy.recent', []);
let sleepTimer;

// ---------- Cada vez que empieza una canción ----------
function onTrackStart(track) {
  recent = [track, ...recent.filter((t) => t.previewUrl !== track.previewUrl)].slice(0, 20);
  writeStore('moodpy.recent', JSON.stringify(recent));
  renderRecent();
  if ($('queue').open) renderQueue();

  // Muestra la canción en los controles del sistema (teclas multimedia, notificación)
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      artwork: [{ src: track.cover, sizes: '300x300' }],
    });
  }
}

function renderRecent() {
  const list = $('recent-list');
  if (!list) return;
  $('recent').hidden = !recent.length;
  renderTracks(list, recent);
}

// ---------- Cola ----------
function addToQueue(track, next) {
  if (!state.track) return playFrom([track], 0);
  if (next) state.queue.splice(state.index + 1, 0, track);
  else state.queue.push(track);
  showToast(next ? 'Sonará a continuación' : 'Añadida a la cola');
}

function renderQueue() {
  const upcoming = state.queue.slice(state.index + 1);
  $('queue-empty').hidden = upcoming.length > 0;
  $('queue-list').replaceChildren(...upcoming.map((track, i) => {
    const position = state.index + 1 + i;
    const row = el('li', 'queue-row');
    const play = el('button', 'queue-play');
    play.type = 'button';
    play.append(el('span', 'track-title', track.title), el('span', 'track-artist', track.artist));
    play.addEventListener('click', () => {
      state.index = position;
      loadTrack(state.queue[position]);
    });
    const remove = el('button', 'icon-btn', '×');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Quitar ${track.title} de la cola`);
    remove.addEventListener('click', () => {
      state.queue.splice(position, 1);
      renderQueue();
    });
    row.append(play, remove);
    return row;
  }));
}

// ---------- Temporizador ----------
function setSleep(minutes) {
  clearTimeout(sleepTimer);
  if (!minutes) return;
  sleepTimer = setTimeout(() => {
    if (engine === 'youtube') yt.pauseVideo();
    else audio.pause();
    $('sleep').value = '0';
    showToast('Música en pausa por el temporizador');
  }, minutes * 60000);
  showToast(`La música se pausará en ${minutes} minutos`);
}

// ---------- Atajos ----------
function handleShortcut(e) {
  if (!state.track || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest('input, select, textarea, button, a') || document.querySelector('dialog[open]')) return;
  const jump = (seconds) => {
    const current = engine === 'youtube' ? yt.getCurrentTime() : audio.currentTime;
    const total = engine === 'youtube' ? yt.getDuration() : audio.duration;
    if (total) seekTo(Math.min(1, Math.max(0, (current + seconds) / total)));
  };
  const actions = {
    ' ': togglePlay,
    ArrowRight: () => jump(5),
    ArrowLeft: () => jump(-5),
    n: () => step(1),
    p: () => step(-1),
  };
  const action = actions[e.key];
  if (!action) return;
  e.preventDefault();
  action();
}

function initExtras() {
  $('queue-btn').addEventListener('click', () => { renderQueue(); $('queue').showModal(); });
  $('queue-close').addEventListener('click', () => $('queue').close());
  $('sleep').addEventListener('change', (e) => setSleep(Number(e.target.value)));
  $('add-next').addEventListener('click', () => { addToQueue(trackToAdd, true); $('add').close(); });
  $('add-queue').addEventListener('click', () => { addToQueue(trackToAdd, false); $('add').close(); });
  document.addEventListener('keydown', handleShortcut);

  if ('mediaSession' in navigator) {
    const handlers = { play: togglePlay, pause: togglePlay, previoustrack: () => step(-1), nexttrack: () => step(1) };
    Object.entries(handlers).forEach(([name, fn]) => navigator.mediaSession.setActionHandler(name, fn));
  }
}

// ---------- Acceso directo en la pantalla de inicio ----------
let installPrompt = null;
const isInstalled = matchMedia('(display-mode: standalone)').matches;

// Chrome avisa cuando la app se puede instalar; se guarda para lanzarlo con el botón
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  $('install').hidden = false;
});
window.addEventListener('appinstalled', () => { $('install').hidden = true; });

// En Android se muestra siempre: si Chrome no ofrece el diálogo, explica cómo hacerlo
if (!isInstalled && /Android/i.test(navigator.userAgent)) $('install').hidden = false;

$('install').addEventListener('click', async () => {
  if (!installPrompt) return showToast('Abre el menú ⋮ de Chrome y toca «Añadir a pantalla de inicio»');
  const prompt = installPrompt;
  installPrompt = null; // cada aviso solo se puede usar una vez
  prompt.prompt();
  const { outcome } = await prompt.userChoice;
  if (outcome === 'accepted') $('install').hidden = true;
});
