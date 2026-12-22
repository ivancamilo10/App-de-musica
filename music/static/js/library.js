// Playlists propias (guardadas en el navegador) y navegación sin cortar la música

let playlists = readStore('moodpy.lists', []);
let trackToAdd = null;

const savePlaylists = () => writeStore('moodpy.lists', JSON.stringify(playlists));
const contains = (list, track) => list.tracks.some((t) => t.previewUrl === track.previewUrl);

// ---------- Añadir a playlist ----------
function openAdd(track) {
  trackToAdd = track;
  $('add-song').textContent = `${track.title}, de ${track.artist}`;
  renderChoices();
  $('add').showModal();
}

function renderChoices() {
  $('add-choices').replaceChildren(...playlists.map((list) => {
    const label = el('label', 'choice');
    const box = el('input');
    box.type = 'checkbox';
    box.checked = contains(list, trackToAdd);
    box.addEventListener('change', () => {
      list.tracks = box.checked
        ? [...list.tracks, trackToAdd]
        : list.tracks.filter((t) => t.previewUrl !== trackToAdd.previewUrl);
      savePlaylists();
      renderPlaylists();
    });
    label.append(box, ` ${list.name}`);
    return label;
  }));
}

function createPlaylist(name) {
  playlists.push({ id: Date.now(), name, tracks: trackToAdd ? [trackToAdd] : [] });
  savePlaylists();
  renderPlaylists();
}

// ---------- Página de playlists ----------
function renderPlaylists() {
  const container = $('lists');
  if (!container) return;
  $('lists-empty').hidden = playlists.length > 0;

  container.replaceChildren(...playlists.map((list) => {
    const section = el('section', 'list');
    const head = el('div', 'list-head');
    const play = el('button', 'pill', 'Reproducir');
    play.type = 'button';
    play.disabled = !list.tracks.length;
    play.addEventListener('click', () => playFrom(list.tracks, 0));
    const remove = el('button', 'link', 'Borrar');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      if (!confirm(`¿Borrar la playlist “${list.name}”?`)) return;
      playlists = playlists.filter((p) => p.id !== list.id);
      savePlaylists();
      renderPlaylists();
    });
    head.append(el('h2', '', list.name), play, remove);

    const tracks = el('ul', 'tracks');
    section.append(head, tracks);
    if (list.tracks.length) renderTracks(tracks, list.tracks);
    else showMessage(tracks, 'Vacía. Usa el botón + de cualquier canción para añadirla.');
    return section;
  }));
}

// ---------- Navegación sin recargar ----------
const PAGES = ['/', '/biblioteca/', '/playlists/'];
let navigation = 0;

async function goTo(path, push = true) {
  const request = ++navigation;
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const page = new DOMParser().parseFromString(await res.text(), 'text/html');
    if (request !== navigation) return;
    $('content').innerHTML = page.getElementById('content').innerHTML;
    document.title = page.title;
  } catch {
    location.assign(path); // si falla, navegación normal
    return;
  }
  if (push) history.pushState({}, '', path);
  document.querySelectorAll('.nav a').forEach((a) => {
    if (a.pathname === location.pathname) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('search-input').value = '';
  runSearch('');
  scrollTo(0, 0);
  initPage();
}

function initLibrary() {
  $('add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('add-name').value.trim();
    if (!name) return;
    createPlaylist(name);
    $('add-name').value = '';
    renderChoices();
  });
  $('add-close').addEventListener('click', () => $('add').close());

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (link.origin !== location.origin || !PAGES.includes(link.pathname)) return;
    e.preventDefault();
    goTo(link.pathname);
  });
  addEventListener('popstate', () => goTo(location.pathname, false));

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(console.error);
}
