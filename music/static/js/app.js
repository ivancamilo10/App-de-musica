
// ============================================
// SAMPLE TRACKS WITH YOUTUBE IDS AND COVERS
// ============================================
const topTracks = [
  { title: "Blinding Lights", artist: "The Weeknd", cover: "https://e-cdns-images.dzcdn.net/images/cover/6e49b6b2702374069b54137082866a57/250x250-000000-80-0-0.jpg", youtube_id: "4NRXx6U8ABQ" },
  { title: "Levitating", artist: "Dua Lipa", cover: "https://e-cdns-images.dzcdn.net/images/cover/1e0e68780981759d9e9a74c0b972c841/250x250-000000-80-0-0.jpg", youtube_id: "TUVcZfQe-Kw" },
  { title: "Shape of You", artist: "Ed Sheeran", cover: "https://e-cdns-images.dzcdn.net/images/cover/ba5c57e6c9c95f6c86c31fb0c6d2466d/250x250-000000-80-0-0.jpg", youtube_id: "JGwWNGJdvx8" },
  { title: "Starboy", artist: "The Weeknd", cover: "https://e-cdns-images.dzcdn.net/images/cover/ea4106a794b82821ef10e0cc7f9b92b6/250x250-000000-80-0-0.jpg", youtube_id: "34Na4j8AVgA" },
  { title: "Bad Guy", artist: "Billie Eilish", cover: "https://e-cdns-images.dzcdn.net/images/cover/8b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "DyDfgMOUjCI" },
  { title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", cover: "https://e-cdns-images.dzcdn.net/images/cover/5b08f5f76613a4da6e1c2e9a66567473/250x250-000000-80-0-0.jpg", youtube_id: "OPf0YbXqDm0" },
  { title: "Dance Monkey", artist: "Tones and I", cover: "https://e-cdns-images.dzcdn.net/images/cover/036d48a71f7b80b60f5198e5930b04b0/250x250-000000-80-0-0.jpg", youtube_id: "q0hyYWKXF0Q" },
  { title: "Watermelon Sugar", artist: "Harry Styles", cover: "https://e-cdns-images.dzcdn.net/images/cover/43279030573a0040d7da28d809d70635/250x250-000000-80-0-0.jpg", youtube_id: "E07s5ZYygMg" }
];

const popPlaylist = [
  { title: "Flowers", artist: "Miley Cyrus", cover: "https://e-cdns-images.dzcdn.net/images/cover/e5c3f485a07913c900d333596305770d/250x250-000000-80-0-0.jpg", youtube_id: "G7KNmW9a75Y" },
  { title: "As It Was", artist: "Harry Styles", cover: "https://e-cdns-images.dzcdn.net/images/cover/b3f9d39f4531497b14626f3a0e161a01/250x250-000000-80-0-0.jpg", youtube_id: "H5v3kku4y6Q" },
  { title: "About Damn Time", artist: "Lizzo", cover: "https://e-cdns-images.dzcdn.net/images/cover/1a7b46e50106658293d44503442c6089/250x250-000000-80-0-0.jpg", youtube_id: "P30sk5wzfW8" },
  { title: "Running Up That Hill", artist: "Kate Bush", cover: "https://e-cdns-images.dzcdn.net/images/cover/1a1b48d21c3e9e979b118a727f9b0f10/250x250-000000-80-0-0.jpg", youtube_id: "wp43EZjDCpY" },
  { title: "Cuff It", artist: "Beyoncé", cover: "https://e-cdns-images.dzcdn.net/images/cover/35a243ee0d1c2be27503f63025e9500d/250x250-000000-80-0-0.jpg", youtube_id: "pBnELo0dD1I" },
  { title: "Anti-Hero", artist: "Taylor Swift", cover: "https://e-cdns-images.dzcdn.net/images/cover/2494d708e3e9b1504711779715f4eb27/250x250-000000-80-0-0.jpg", youtube_id: "b1kbLwvzFkk" },
  { title: "Unholy", artist: "Sam Smith ft. Kim Petras", cover: "https://e-cdns-images.dzcdn.net/images/cover/2494d708e3e9b1504711779715f4eb27/250x250-000000-80-0-0.jpg", youtube_id: "0uSs9mB3WgM" },
  { title: "Vampire", artist: "Olivia Rodrigo", cover: "https://e-cdns-images.dzcdn.net/images/cover/8b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "Rf8I14R6p_c" }
];

const rockPlaylist = [
  { title: "Bohemian Rhapsody", artist: "Queen", cover: "https://e-cdns-images.dzcdn.net/images/cover/e3f9f9a2c0c4868b2a166731347524c4/250x250-000000-80-0-0.jpg", youtube_id: "fJ9rUzIMcZQ" },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", cover: "https://e-cdns-images.dzcdn.net/images/cover/3a484431474d141d9339400be12b4e7e/250x250-000000-80-0-0.jpg", youtube_id: "1w7OgIMMRc4" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", cover: "https://e-cdns-images.dzcdn.net/images/cover/15773302856f5b8245733681/250x250-000000-80-0-0.jpg", youtube_id: "D9ioyEvdggk" },
  { title: "Back In Black", artist: "AC/DC", cover: "https://e-cdns-images.dzcdn.net/images/cover/33cde8b7c8267b0f9c90e6e95f7e7c51/250x250-000000-80-0-0.jpg", youtube_id: "pAgnJDJN4VA" },
  { title: "Smells Like Teen Spirit", artist: "Nirvana", cover: "https://e-cdns-images.dzcdn.net/images/cover/0b6964ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "hTWKbfoikeg" },
  { title: "Seven Nation Army", artist: "The White Stripes", cover: "https://e-cdns-images.dzcdn.net/images/cover/9b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "0J2QdDbelmY" },
  { title: "Enter Sandman", artist: "Metallica", cover: "https://e-cdns-images.dzcdn.net/images/cover/1b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "CD-E-LDc384" },
  { title: "Highway to Hell", artist: "AC/DC", cover: "https://e-cdns-images.dzcdn.net/images/cover/3cde8b7c8267b0f9c90e6e95f7e7c51/250x250-000000-80-0-0.jpg", youtube_id: "l4821tQcVhY" }
];

const hipHopPlaylist = [
  { title: "Lose Yourself", artist: "Eminem", cover: "https://e-cdns-images.dzcdn.net/images/cover/7b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "_Yhyp-_hX2s" },
  { title: "HUMBLE.", artist: "Kendrick Lamar", cover: "https://e-cdns-images.dzcdn.net/images/cover/2b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "tvTRZJ-4EyI" },
  { title: "SICKO MODE", artist: "Travis Scott", cover: "https://e-cdns-images.dzcdn.net/images/cover/3b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "6ONRf7h3Mfc" },
  { title: "God's Plan", artist: "Drake", cover: "https://e-cdns-images.dzcdn.net/images/cover/4b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "xpVfcZ0ZcFM" },
  { title: "Rockstar", artist: "Post Malone ft. 21 Savage", cover: "https://e-cdns-images.dzcdn.net/images/cover/5b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "UceaB4D0jpo" },
  { title: "Lucid Dreams", artist: "Juice WRLD", cover: "https://e-cdns-images.dzcdn.net/images/cover/6b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "mzB1VGEGcSU" },
  { title: "Sunflower", artist: "Post Malone ft. Swae Lee", cover: "https://e-cdns-images.dzcdn.net/images/cover/7b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "ApXoWvfEYVU" },
  { title: "STARGAZING", artist: "Travis Scott", cover: "https://e-cdns-images.dzcdn.net/images/cover/8b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "tx9JhL74F8Y" }
];

const electronicPlaylist = [
  { title: "Titanium", artist: "David Guetta ft. Sia", cover: "https://e-cdns-images.dzcdn.net/images/cover/9b6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "JRfuAukYTKg" },
  { title: "Faded", artist: "Alan Walker", cover: "https://e-cdns-images.dzcdn.net/images/cover/0c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "60ItHLz5WEA" },
  { title: "Alone", artist: "Alan Walker", cover: "https://e-cdns-images.dzcdn.net/images/cover/1c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "1-xGEr2hkXk" },
  { title: "The Nights", artist: "Avicii", cover: "https://e-cdns-images.dzcdn.net/images/cover/2c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "UtF6Jej8yb4" },
  { title: "Wake Me Up", artist: "Avicii", cover: "https://e-cdns-images.dzcdn.net/images/cover/3c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "IcrbJMmGllc" },
  { title: "Lean On", artist: "Major Lazer ft. MØ", cover: "https://e-cdns-images.dzcdn.net/images/cover/4c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "YqeW9_5kURI" },
  { title: "Closer", artist: "The Chainsmokers ft. Halsey", cover: "https://e-cdns-images.dzcdn.net/images/cover/5c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "0zGtq78q2G0" },
  { title: "Don't Let Me Down", artist: "The Chainsmokers ft. Daya", cover: "https://e-cdns-images.dzcdn.net/images/cover/6c6f64ed4e103c84b97735c2798396c0/250x250-000000-80-0-0.jpg", youtube_id: "Io0fBr1XBUA" }
];

// Combine all tracks
const allTracks = [
  ...topTracks,
  ...popPlaylist,
  ...rockPlaylist,
  ...hipHopPlaylist,
  ...electronicPlaylist
];

// ============================================
// RENDER TRACKS FUNCTION
// ============================================
function renderTracks(containerId, tracks) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let html = '';
  tracks.forEach((track, index) => {
    html += `
      <div class="card">
        <div class="card-image-wrapper">
          <img class="card-image" src="${track.cover}" alt="${track.title}" loading="lazy">
          <button class="card-play-btn" aria-label="Play ${track.title}" data-container="${containerId}" data-index="${index}">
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

  // Add event listeners to play buttons
  container.querySelectorAll('.card-play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const containerId = btn.dataset.container;
      const index = parseInt(btn.dataset.index);
      let trackList;

      if (containerId === 'top-tracks') trackList = topTracks;
      else if (containerId === 'pop-playlist') trackList = popPlaylist;
      else if (containerId === 'rock-playlist') trackList = rockPlaylist;
      else if (containerId === 'hiphop-playlist') trackList = hipHopPlaylist;
      else if (containerId === 'electronic-playlist') trackList = electronicPlaylist;
      else trackList = tracks; // Search results

      if (trackList) {
        playerState.queue = trackList;
        playerState.currentIndex = index;
        loadTrack(trackList[index]);
        if (playerState.youtubePlayer && playerState.isPlayerReady) {
          playerState.youtubePlayer.playVideo();
        }
      }
    });
  });
}

// ============================================
// PLAYER STATE & FUNCTIONS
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
  youtubePlayer: null,
  isPlayerReady: false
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
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z" fill="currentColor"/>
    </svg>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function updatePlayButton() {
  const btn = document.getElementById('play-btn');
  if (!btn) return;

  btn.innerHTML = playerState.isPlaying 
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
         <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" fill="currentColor"/>
       </svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
         <path d="M8 5v14l11-7z" fill="currentColor"/>
       </svg>`;
}

function updatePlayerUI() {
  const track = playerState.currentTrack;
  if (!track) return;

  const cover = document.querySelector('.player-cover');
  const title = document.querySelector('.player-title');
  const artist = document.querySelector('.player-artist');

  if (cover) cover.src = track.cover;
  if (title) title.textContent = track.title;
  if (artist) artist.textContent = track.artist;
}

function updateProgressUI() {
  if (!playerState.youtubePlayer || !playerState.isPlayerReady) return;

  const currentTime = playerState.youtubePlayer.getCurrentTime();
  const duration = playerState.youtubePlayer.getDuration();

  const currentTimeEl = document.getElementById('current-time');
  const durationEl = document.getElementById('duration');
  const progressFill = document.getElementById('progress-fill');

  if (currentTimeEl) currentTimeEl.textContent = formatTime(currentTime);
  if (durationEl) durationEl.textContent = formatTime(duration);
  if (progressFill && duration > 0) {
    const percent = (currentTime / duration) * 100;
    progressFill.style.width = `${percent}%`;
  }
}

window.onYouTubeIframeAPIReady = function() {
  console.log('YouTube API ready');
  playerState.youtubePlayer = new YT.Player('youtube-player', {
    height: '0',
    width: '0',
    videoId: '',
    playerVars: {
      'autoplay': 0,
      'controls': 0,
      'rel': 0,
      'showinfo': 0,
      'modestbranding': 1,
      'iv_load_policy': 3,
      'fs': 0
    },
    events: {
      'onReady': onPlayerReady,
      'onStateChange': onPlayerStateChange
    }
  });
};

function onPlayerReady() {
  console.log('Player ready');
  playerState.isPlayerReady = true;
  if (playerState.youtubePlayer) {
    playerState.youtubePlayer.setVolume(playerState.volume);
  }
}

function onPlayerStateChange(event) {
  console.log('Player state:', event.data);
  if (event.data === YT.PlayerState.ENDED) {
    handleTrackEnd();
  }

  if (event.data === YT.PlayerState.PLAYING) {
    playerState.isPlaying = true;
    updatePlayButton();
    if (playerState.progressInterval) clearInterval(playerState.progressInterval);
    playerState.progressInterval = setInterval(updateProgressUI, 500);
  } else if (event.data === YT.PlayerState.PAUSED) {
    playerState.isPlaying = false;
    updatePlayButton();
    if (playerState.progressInterval) clearInterval(playerState.progressInterval);
  }
}

function loadTrack(track) {
  console.log('Loading track:', track.title);
  playerState.currentTrack = track;
  updatePlayerUI();

  if (playerState.youtubePlayer && playerState.isPlayerReady && track.youtube_id) {
    console.log('Loading YouTube video:', track.youtube_id);
    playerState.youtubePlayer.loadVideoById(track.youtube_id);
  } else {
    console.log('Player not ready or missing YouTube ID');
  }
}

function togglePlay() {
  if (!playerState.youtubePlayer || !playerState.isPlayerReady) {
    showToast('Espera a que el reproductor esté listo', 'error');
    return;
  }

  if (playerState.isPlaying) {
    playerState.youtubePlayer.pauseVideo();
  } else {
    playerState.youtubePlayer.playVideo();
  }
}

function handleTrackEnd() {
  if (playerState.isRepeatOne) {
    playerState.youtubePlayer.seekTo(0);
    playerState.youtubePlayer.playVideo();
    return;
  }

  if (playerState.queue.length > 0) {
    if (playerState.isShuffle) {
      playerState.currentIndex = Math.floor(Math.random() * playerState.queue.length);
    } else {
      playerState.currentIndex = (playerState.currentIndex + 1) % playerState.queue.length;
    }
    
    if (playerState.currentIndex < playerState.queue.length) {
      loadTrack(playerState.queue[playerState.currentIndex]);
      playerState.youtubePlayer.playVideo();
      return;
    }
  }

  if (playerState.isRepeat && playerState.currentTrack) {
    playerState.youtubePlayer.seekTo(0);
    playerState.youtubePlayer.playVideo();
  }
}

function playNext() {
  if (!playerState.queue.length) return;

  if (playerState.isShuffle) {
    playerState.currentIndex = Math.floor(Math.random() * playerState.queue.length);
  } else {
    playerState.currentIndex = (playerState.currentIndex + 1) % playerState.queue.length;
  }

  loadTrack(playerState.queue[playerState.currentIndex]);
  playerState.youtubePlayer.playVideo();
}

function playPrev() {
  if (!playerState.queue.length) return;

  if (playerState.isShuffle) {
    playerState.currentIndex = Math.floor(Math.random() * playerState.queue.length);
  } else {
    playerState.currentIndex = (playerState.currentIndex - 1 + playerState.queue.length) % playerState.queue.length;
  }

  loadTrack(playerState.queue[playerState.currentIndex]);
  playerState.youtubePlayer.playVideo();
}

function toggleShuffle() {
  playerState.isShuffle = !playerState.isShuffle;
  const btn = document.getElementById('shuffle-btn');
  if (btn) {
    btn.classList.toggle('active', playerState.isShuffle);
  }
  showToast(playerState.isShuffle ? 'Aleatorio activado' : 'Aleatorio desactivado');
}

function toggleRepeat() {
  if (!playerState.isRepeat) {
    playerState.isRepeat = true;
    playerState.isRepeatOne = false;
  } else if (!playerState.isRepeatOne) {
    playerState.isRepeatOne = true;
    playerState.isRepeat = true;
  } else {
    playerState.isRepeat = false;
    playerState.isRepeatOne = false;
  }

  const btn = document.getElementById('repeat-btn');
  if (btn) {
    btn.classList.remove('active');
    if (playerState.isRepeatOne) {
      btn.classList.add('active');
    } else if (playerState.isRepeat) {
      btn.classList.add('active');
    }
  }

  let message = 'Repetición desactivada';
  if (playerState.isRepeatOne) message = 'Repetir una canción';
  else if (playerState.isRepeat) message = 'Repetir todo';
  showToast(message);
}

function handleProgressClick(e) {
  if (!playerState.youtubePlayer || !playerState.isPlayerReady) return;

  const progressBar = document.getElementById('progress-bar');
  const rect = progressBar.getBoundingClientRect();
  const percent = (e.clientX - rect.left) / rect.width;
  const duration = playerState.youtubePlayer.getDuration();
  const seekTime = percent * duration;

  playerState.youtubePlayer.seekTo(seekTime);
}

function handleVolumeClick(e) {
  const volumeBar = document.getElementById('volume-bar');
  const rect = volumeBar.getBoundingClientRect();
  const percent = (e.clientX - rect.left) / rect.width;
  playerState.volume = Math.max(0, Math.min(100, percent * 100));

  const volumeFill = document.getElementById('volume-fill');
  if (volumeFill) {
    volumeFill.style.width = `${playerState.volume}%`;
  }

  if (playerState.youtubePlayer && playerState.isPlayerReady) {
    playerState.youtubePlayer.setVolume(playerState.volume);
  }
}

function initTopBar() {
  const topBar = document.querySelector('.top-bar');
  const mainContent = document.querySelector('.main-content');

  if (!topBar || !mainContent) return;

  mainContent.addEventListener('scroll', () => {
    if (mainContent.scrollTop > 50) {
      topBar.classList.add('scrolled');
    } else {
      topBar.classList.remove('scrolled');
    }
  });
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================
function initSearch() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;

  searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim().toLowerCase();
      if (query.length > 0) {
        performSearch(query);
      }
    }
  });
}

function performSearch(query) {
  console.log('Searching for:', query);
  showToast(`Buscando "${query}"...`, 'success');
  
  const results = allTracks.filter(track => 
    track.title.toLowerCase().includes(query) || 
    track.artist.toLowerCase().includes(query)
  );
  
  console.log('Search results:', results);
  showSearchResults(results);
}

function showSearchResults(tracks) {
  const contentSections = document.querySelectorAll('.content-section');
  if (contentSections.length === 0) return;
  
  // Keep only the first section and clear it
  const firstSection = contentSections[0];
  
  if (tracks.length === 0) {
    firstSection.innerHTML = `
      <h2 style="font-size: 32px; font-weight: 700; margin-bottom: 24px;">No se encontraron resultados</h2>
      <p style="color: var(--text-secondary);">Intenta con otra canción o artista</p>
    `;
    return;
  }
  
  let resultsHTML = `
    <h2 style="font-size: 32px; font-weight: 700; margin-bottom: 24px;">Resultados de búsqueda (${tracks.length})</h2>
    <div class="cards-grid">
  `;
  
  tracks.forEach((track, index) => {
    resultsHTML += `
      <div class="card">
        <div class="card-image-wrapper">
          <img class="card-image" src="${track.cover}" alt="${track.title}" loading="lazy">
          <button class="card-play-btn" aria-label="Play ${track.title}" data-container="search" data-index="${index}">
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
  
  resultsHTML += `</div>`;
  firstSection.innerHTML = resultsHTML;
  
  // Re-attach event listeners
  firstSection.querySelectorAll('.card-play-btn').forEach((btn, index) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const track = tracks[index];
      playerState.queue = tracks;
      playerState.currentIndex = index;
      loadTrack(track);
      if (playerState.youtubePlayer && playerState.isPlayerReady) {
        playerState.youtubePlayer.playVideo();
      }
    });
  });
}

// ============================================
// EVENT LISTENERS & INIT
// ============================================
function initEventListeners() {
  const playBtn = document.getElementById('play-btn');
  if (playBtn) playBtn.addEventListener('click', togglePlay);

  const nextBtn = document.getElementById('next-btn');
  if (nextBtn) nextBtn.addEventListener('click', playNext);

  const prevBtn = document.getElementById('prev-btn');
  if (prevBtn) prevBtn.addEventListener('click', playPrev);

  const shuffleBtn = document.getElementById('shuffle-btn');
  if (shuffleBtn) shuffleBtn.addEventListener('click', toggleShuffle);

  const repeatBtn = document.getElementById('repeat-btn');
  if (repeatBtn) repeatBtn.addEventListener('click', toggleRepeat);

  const progressBar = document.getElementById('progress-bar');
  if (progressBar) progressBar.addEventListener('click', handleProgressClick);

  const volumeBar = document.getElementById('volume-bar');
  if (volumeBar) volumeBar.addEventListener('click', handleVolumeClick);
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('App loaded - Initializing...');
  initTopBar();
  initSearch();
  initEventListeners();

  // Render all playlists once DOM is ready
  renderTracks('top-tracks', topTracks);
  renderTracks('pop-playlist', popPlaylist);
  renderTracks('rock-playlist', rockPlaylist);
  renderTracks('hiphop-playlist', hipHopPlaylist);
  renderTracks('electronic-playlist', electronicPlaylist);
});
