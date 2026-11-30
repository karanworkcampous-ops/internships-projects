/**
 * PulseTune &bull; Modern Audio Player Controller
 * Audio controls, custom scrubbers, volume, playlist management & local song loader.
 */

document.addEventListener('DOMContentLoaded', () => {

  // Default Curated Playlist (High Quality Royalty-Free Sample Audio & Covers)
  let playlist = [
    {
      title: "Neon Cyberdrive",
      artist: "Synthwave Pulse",
      src: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
      cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Midnight Chillhop",
      artist: "Lofi Cafe &bull; Beats to Relax",
      src: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=chill-abstract-intention-12099.mp3",
      cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Crimson Horizon",
      artist: "Deep Resonance &bull; Electronic",
      src: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=electronic-future-beats-117997.mp3",
      cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80"
    },
    {
      title: "Urban Midnight Groove",
      artist: "Nightfall Express",
      src: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_9a36be5a57.mp3?filename=tvari-tokyo-cafe-159065.mp3",
      cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80"
    }
  ];

  // State Variables
  let currentTrackIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let isRepeat = false;
  let isAutoplay = true;
  let previousVolume = 0.85;

  // DOM Elements
  const audio = document.getElementById('audioElement');
  const songTitle = document.getElementById('songTitle');
  const songArtist = document.getElementById('songArtist');
  const albumArt = document.getElementById('albumArt');
  const vinylDisc = document.getElementById('vinylDisc');
  const audioWaves = document.getElementById('audioWaves');

  const playBtn = document.getElementById('playBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const repeatBtn = document.getElementById('repeatBtn');

  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');

  const currentTimeLabel = document.getElementById('currentTime');
  const totalDurationLabel = document.getElementById('totalDuration');
  const seekSlider = document.getElementById('seekSlider');
  const progressFill = document.getElementById('progressFill');

  const volumeSlider = document.getElementById('volumeSlider');
  const volumeFill = document.getElementById('volumeFill');
  const volumeBtn = document.getElementById('volumeBtn');
  const autoplayToggle = document.getElementById('autoplayToggle');

  const playlistList = document.getElementById('playlistList');
  const trackCount = document.getElementById('trackCount');
  const localFileInput = document.getElementById('localFileInput');
  const playlistToggleBtn = document.getElementById('playlistToggleBtn');
  const playlistCard = document.getElementById('playlistCard');

  // Initialize
  audio.volume = previousVolume;
  renderPlaylist();
  loadTrack(currentTrackIndex);

  /* ──────────────────────────────────────────────
     TRACK LOADING & PLAYBACK ENGINE
  ─────────────────────────────────────────────── */
  function loadTrack(index) {
    currentTrackIndex = index;
    const track = playlist[currentTrackIndex];

    songTitle.textContent = track.title;
    songArtist.textContent = track.artist;
    albumArt.src = track.cover;
    audio.src = track.src;

    // Reset scrubber
    seekSlider.value = 0;
    progressFill.style.width = '0%';
    currentTimeLabel.textContent = '0:00';

    updatePlaylistActiveState();
  }

  function playTrack() {
    isPlaying = true;
    audio.play().catch(e => {
      console.log("Autoplay was prevented by browser policy:", e);
    });

    iconPlay.style.display = 'none';
    iconPause.style.display = 'block';
    vinylDisc.classList.add('playing');
    audioWaves.classList.add('active');
    updatePlaylistActiveState();
  }

  function pauseTrack() {
    isPlaying = false;
    audio.pause();

    iconPlay.style.display = 'block';
    iconPause.style.display = 'none';
    vinylDisc.classList.remove('playing');
    audioWaves.classList.remove('active');
    updatePlaylistActiveState();
  }

  function togglePlay() {
    if (isPlaying) {
      pauseTrack();
    } else {
      playTrack();
    }
  }

  function nextTrack() {
    if (isShuffle) {
      let randomIndex;
      do {
        randomIndex = Math.floor(Math.random() * playlist.length);
      } while (playlist.length > 1 && randomIndex === currentTrackIndex);
      currentTrackIndex = randomIndex;
    } else {
      currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    }
    loadTrack(currentTrackIndex);
    playTrack();
  }

  function prevTrack() {
    // If played more than 3 seconds, restart current track
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIndex);
    playTrack();
  }

  /* ──────────────────────────────────────────────
     PROGRESS & TIME FORMATTING
  ─────────────────────────────────────────────── */
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  audio.addEventListener('loadedmetadata', () => {
    totalDurationLabel.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const progressPercent = (audio.currentTime / audio.duration) * 100;
    seekSlider.value = progressPercent;
    progressFill.style.width = `${progressPercent}%`;
    currentTimeLabel.textContent = formatTime(audio.currentTime);
  });

  // Seeking on progress bar
  seekSlider.addEventListener('input', () => {
    if (!audio.duration) return;
    const seekTime = (seekSlider.value / 100) * audio.duration;
    progressFill.style.width = `${seekSlider.value}%`;
    currentTimeLabel.textContent = formatTime(seekTime);
  });

  seekSlider.addEventListener('change', () => {
    if (!audio.duration) return;
    audio.currentTime = (seekSlider.value / 100) * audio.duration;
  });

  /* ──────────────────────────────────────────────
     VOLUME & MUTE
  ─────────────────────────────────────────────── */
  function updateVolume(val) {
    audio.volume = val;
    volumeSlider.value = val;
    volumeFill.style.width = `${val * 100}%`;
  }

  volumeSlider.addEventListener('input', (e) => {
    updateVolume(parseFloat(e.target.value));
    if (audio.volume > 0) previousVolume = audio.volume;
  });

  volumeBtn.addEventListener('click', () => {
    if (audio.volume > 0) {
      previousVolume = audio.volume;
      updateVolume(0);
    } else {
      updateVolume(previousVolume || 0.85);
    }
  });

  /* ──────────────────────────────────────────────
     AUTOPLAY, SHUFFLE & REPEAT MODES
  ─────────────────────────────────────────────── */
  autoplayToggle.addEventListener('change', (e) => {
    isAutoplay = e.target.checked;
  });

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
  });

  repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
  });

  // Track ended trigger
  audio.addEventListener('ended', () => {
    if (isRepeat) {
      audio.currentTime = 0;
      playTrack();
    } else if (isAutoplay) {
      nextTrack();
    } else {
      pauseTrack();
    }
  });

  /* ──────────────────────────────────────────────
     PLAYLIST RENDERING & CLICK-TO-PLAY
  ─────────────────────────────────────────────── */
  function renderPlaylist() {
    playlistList.innerHTML = '';
    trackCount.textContent = `${playlist.length} Tracks`;

    playlist.forEach((track, index) => {
      const li = document.createElement('li');
      li.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
      li.innerHTML = `
        <img src="${track.cover}" class="item-thumb" alt="${track.title}" />
        <div class="item-info">
          <div class="item-title">${track.title}</div>
          <div class="item-artist">${track.artist}</div>
        </div>
        <div class="item-playing-icon">♫</div>
      `;

      li.addEventListener('click', () => {
        if (index === currentTrackIndex && isPlaying) {
          pauseTrack();
        } else {
          loadTrack(index);
          playTrack();
        }
      });

      playlistList.appendChild(li);
    });
  }

  function updatePlaylistActiveState() {
    const items = playlistList.querySelectorAll('.playlist-item');
    items.forEach((item, idx) => {
      if (idx === currentTrackIndex) {
        item.classList.add('active');
        if (isPlaying) {
          item.classList.add('playing');
        } else {
          item.classList.remove('playing');
        }
      } else {
        item.classList.remove('active', 'playing');
      }
    });
  }

  /* ──────────────────────────────────────────────
     LOCAL AUDIO FILE UPLOADER
  ─────────────────────────────────────────────── */
  localFileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach(file => {
      const fileUrl = URL.createObjectURL(file);
      // Clean filename for title
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "");

      playlist.push({
        title: cleanTitle,
        artist: "Local Device Audio",
        src: fileUrl,
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"
      });
    });

    renderPlaylist();
    // Switch to newly added track & play
    loadTrack(playlist.length - files.length);
    playTrack();
  });

  /* ──────────────────────────────────────────────
     KEYBOARD SHORTCUTS
  ─────────────────────────────────────────────── */
  document.addEventListener('keydown', (e) => {
    // Avoid interfering if user is focused on an input element
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlay();
        break;
      case 'ArrowRight':
        e.preventDefault();
        // Seek forward 5s
        audio.currentTime = Math.min(audio.currentTime + 5, audio.duration);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        // Seek backward 5s
        audio.currentTime = Math.max(audio.currentTime - 5, 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        updateVolume(Math.min(audio.volume + 0.05, 1));
        break;
      case 'ArrowDown':
        e.preventDefault();
        updateVolume(Math.max(audio.volume - 0.05, 0));
        break;
      case 'KeyM':
        e.preventDefault();
        volumeBtn.click();
        break;
    }
  });

  // Controls event listeners
  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', nextTrack);
  prevBtn.addEventListener('click', prevTrack);

  // Toggle playlist visibility for compact/mobile view
  playlistToggleBtn.addEventListener('click', () => {
    playlistCard.classList.toggle('active');
  });

});
