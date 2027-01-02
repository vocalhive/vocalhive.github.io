(function () {
  const FEATURED_IDS = ["02", "03", "04", "19", "01", "11"];
  const VIDEOS = [
    {
      id: "JKb6rkLMBPs",
      title: "Free Me",
      artist: "Sia",
      kind: "Cover",
      credit: "Sia cover",
      featured: true,
    },
    {
      id: "MrM_u9oFQWE",
      title: "I Get To Decide",
      artist: "Melissa Cuevas",
      kind: "Original",
      credit: "Official music video. Melissa's original song, produced with Dave Zimmerman at Noisebox Studios (2020)",
    },
    {
      id: "3gQkrXmwFHg",
      title: "If the World Was Ending",
      artist: "JP Saxe ft. Julia Michaels",
      kind: "Cover",
      credit: "JP Saxe ft. Julia Michaels cover",
    },
    {
      id: "3waSEq7kpu0",
      title: "Dust My Shoulders Off",
      artist: "Jane Zhang",
      kind: "Cover",
      credit: "Jane Zhang cover",
    },
    {
      id: "S6yW5MITlwc",
      title: "Ain't It Fun",
      artist: "Paramore",
      kind: "Cover",
    },
    {
      id: "CpRCJfMwpPI",
      title: "Creep",
      artist: "Radiohead",
      kind: "Cover",
      embeddable: false,
    },
    {
      id: "tnn2MCOwJMc",
      title: "At Last",
      artist: "Etta James",
      kind: "Cover Duet",
    },
    // Add more videos here:
    // { id: "YOUTUBE_ID", title: "Song Title", artist: "Original Artist", kind: "Cover" },
  ];

  const GROUPS = [
    { id: "spanish", title: "SPANISH & BILINGUAL", filterLabel: "SPANISH & BILINGUAL" },
    { id: "power", title: "POWER VOCALS", filterLabel: "POWER VOCALS" },
    { id: "pop", title: "POP & EMOTIONAL SOUNDALIKES", filterLabel: "POP SOUNDALIKES" },
    { id: "dance", title: "DANCE & ELECTRONIC", filterLabel: "DANCE & ELECTRONIC" },
    { id: "narration", title: "NARRATION & VOICEOVER", filterLabel: "NARRATION & VOICEOVER" },
  ];

  const NARRATION = {
    vimeoId: "784901817",
    start: 27,
    end: 140,
    duration: 113,
    thumb: "./images/thumb-estela-67.jpg",
  };

  const THUMBS = {
    spanish: {
      src: "./images/thumb-singing-hand-wave.jpg",
      className: "thumb-singing-hand-wave",
    },
    power: {
      src: "./images/thumb-singing-hands.jpg",
      className: "thumb-singing-hands",
    },
    pop: {
      src: "./images/thumb-singing-eyes-closed.jpg",
      className: "thumb-singing-eyes-closed",
    },
    dance: {
      src: "./images/thumb-singing-fist.jpg",
      className: "thumb-singing-fist",
    },
  };

  // ALL-view order. A clip stays in one section here, and filter tags can place it in more than one tab.
  const CASTING = [
    { id: "02", section: "spanish", tags: ["spanish", "power"] },
    { id: "11", section: "spanish", tags: ["spanish", "power"] },
    { id: "07", section: "spanish", tags: ["spanish"] },
    { id: "03", section: "spanish", tags: ["spanish", "bilingual"] },
    { id: "04", section: "spanish", tags: ["spanish", "bilingual"] },
    { id: "14", section: "spanish", tags: ["spanish", "bilingual"] },
    { id: "23", section: "spanish", tags: ["spanish", "bilingual"] },
    { id: "24", section: "power", tags: ["power"] },
    { id: "19", section: "power", tags: ["power"] },
    { id: "18", section: "power", tags: ["power"] },
    { id: "01", section: "power", tags: ["power"] },
    { id: "06", section: "power", tags: ["power"] },
    { id: "08", section: "power", tags: ["power"] },
    { id: "09", section: "power", tags: ["power"] },
    { id: "10", section: "power", tags: ["power"] },
    { id: "25", section: "power", tags: ["power"] },
    { id: "05", section: "pop", tags: ["pop"] },
    { id: "13", section: "pop", tags: ["pop"] },
    { id: "21", section: "pop", tags: ["pop", "power"] },
    { id: "22", section: "pop", tags: ["pop"] },
    { id: "17", section: "pop", tags: ["pop"] },
    { id: "26", section: "pop", tags: ["pop"] },
    { id: "27", section: "pop", tags: ["pop"] },
    { id: "15", section: "dance", tags: ["dance"] },
    { id: "20", section: "dance", tags: ["dance"] },
    { id: "28", section: "dance", tags: ["dance"] },
  ];

  const audio = new Audio();
  audio.preload = "none";

  const state = {
    clips: [],
    currentId: null,
    filter: "all",
    seeking: false,
  };

  const playback = {
    wantPlaying: false,
    token: 0,
    playInFlight: false,
  };

  const els = {
    featured: document.getElementById("featured-demos"),
    sections: document.getElementById("demo-sections"),
    videos: document.getElementById("video-grid"),
    filters: document.querySelectorAll(".filter-btn"),
    navToggle: document.getElementById("nav-toggle"),
    nav: document.getElementById("site-nav"),
    miniPlay: document.getElementById("mini-play"),
    miniTitle: document.getElementById("mini-title"),
    miniStyle: document.getElementById("mini-style"),
    miniProgress: document.getElementById("mini-progress"),
    miniTime: document.getElementById("mini-time"),
    form: document.getElementById("contact-form"),
    formStatus: document.getElementById("form-status"),
    narrationModal: document.getElementById("narration-modal"),
    narrationFrame: document.getElementById("narration-frame"),
    narrationClose: document.getElementById("narration-close"),
  };

  const narrationState = {
    player: null,
    playing: false,
    wantPlaying: false,
    playInFlight: false,
    current: 0,
    token: 0,
  };

  function languagePill(clip) {
    const tags = clip.tags || [];
    if (tags.indexOf("bilingual") !== -1) return "Bilingual";
    if (tags.indexOf("spanish") !== -1) return "Spanish";
    return "";
  }

  function matchesFilter(clip, filter) {
    if (filter === "all") return true;
    return (clip.tags || []).indexOf(filter) !== -1;
  }

  function clipsForFilter(filter) {
    const matches = state.clips.filter(function (clip) {
      return matchesFilter(clip, filter);
    });
    if (filter === "all") return matches;
    return matches.filter(function (clip) {
      return clip.section === filter;
    }).concat(matches.filter(function (clip) {
      return clip.section !== filter;
    }));
  }

  function thumbFor(clip) {
    return THUMBS[clip.section] || THUMBS.spanish;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = String(total % 60).padStart(2, "0");
    return mins + ":" + secs;
  }

  function clipDuration(clip) {
    if (state.currentId === clip.id && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    return clip.duration_sec || 0;
  }

  function clipSrc(clip) {
    const src = "./assets/clips/" + clip.filename;
    if (clip.id === "18" || clip.id === "26" || clip.id === "27") return src + "?v=2";
    return src;
  }

  function currentClip() {
    return state.clips.find(function (clip) {
      return clip.id === state.currentId;
    }) || null;
  }

  function nowPlayingArtwork() {
    return [
      {
        src: new URL("./assets/photos/now-playing-512.jpg", document.baseURI).href,
        sizes: "512x512",
        type: "image/jpeg",
      },
      {
        src: new URL("./assets/photos/now-playing-1024.jpg", document.baseURI).href,
        sizes: "1024x1024",
        type: "image/jpeg",
      },
    ];
  }

  function setMediaSessionMetadata(title) {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: title,
      artist: "Melissa Cuevas",
      album: "Melissa Cuevas Demos",
      artwork: nowPlayingArtwork(),
    });
  }

  function setMediaSessionPlayback(playing) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }

  function clipShowsPlaying() {
    const clip = currentClip();
    if (!clip || audio.ended) return false;
    return playback.wantPlaying || !audio.paused;
  }

  function pauseClipAudio() {
    playback.token += 1;
    playback.wantPlaying = false;
    playback.playInFlight = false;
    audio.pause();
    if (!narrationState.wantPlaying) setMediaSessionPlayback(false);
    syncUi();
  }

  function playClipAudio(clip) {
    const token = ++playback.token;
    playback.wantPlaying = true;
    playback.playInFlight = true;
    if (clip) setMediaSessionMetadata(displayTitle(clip));
    syncUi();
    const attempt = audio.play();
    if (!attempt || typeof attempt.then !== "function") {
      playback.playInFlight = false;
      playback.wantPlaying = !audio.paused;
      syncUi();
      return Promise.resolve();
    }
    return attempt.then(function () {
      if (token !== playback.token) return;
      playback.playInFlight = false;
      playback.wantPlaying = !audio.paused && !audio.ended;
      syncUi();
    }).catch(function (error) {
      if (token !== playback.token) return;
      playback.playInFlight = false;
      if (error && error.name === "AbortError") {
        syncUi();
        return;
      }
      playback.wantPlaying = false;
      console.error("Unable to play demo", clip && clip.filename, error);
      syncUi();
    });
  }

  function playAdjacentClip(step) {
    if (!state.clips.length) return;
    pauseNarration();
    const index = state.clips.findIndex(function (clip) {
      return clip.id === state.currentId;
    });
    const nextIndex = index < 0
      ? (step > 0 ? 0 : state.clips.length - 1)
      : (index + step + state.clips.length) % state.clips.length;
    const next = state.clips[nextIndex];
    if (state.currentId !== next.id) {
      audio.pause();
      state.currentId = next.id;
      audio.src = clipSrc(next);
    }
    playClipAudio(next);
  }

  function setupMediaSession() {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.setActionHandler("play", function () {
      if (!els.narrationModal.hidden && narrationState.player) {
        narrationState.player.play().catch(function () {});
        return;
      }
      if (!state.currentId) return;
      const clip = currentClip();
      if (clip) playClipAudio(clip);
    });
    navigator.mediaSession.setActionHandler("pause", function () {
      if (narrationState.wantPlaying || narrationState.playing) {
        pauseNarration();
        return;
      }
      pauseClipAudio();
    });
    navigator.mediaSession.setActionHandler("previoustrack", function () {
      playAdjacentClip(-1);
    });
    navigator.mediaSession.setActionHandler("nexttrack", function () {
      playAdjacentClip(1);
    });
  }

  function displayTitle(clip) {
    const sameTitle = state.clips.filter(function (item) {
      return item.title === clip.title;
    });
    if (sameTitle.length < 2) return clip.title;
    const index = sameTitle.findIndex(function (item) {
      return item.id === clip.id;
    }) + 1;
    return clip.title + " · Clip " + index;
  }

  function cardMarkup(clip) {
    const duration = formatTime(clip.duration_sec);
    const title = displayTitle(clip);
    const playLabel = "Play Melissa voicing " + clip.original_artist + ", " + title;
    const thumb = thumbFor(clip);
    const pill = languagePill(clip);
    return (
      '<article class="demo-card" data-clip-id="' + clip.id + '">' +
        '<div class="demo-card-main">' +
          '<img class="demo-thumb ' + thumb.className + '" src="' + thumb.src + '" width="60" height="60" alt="Melissa Cuevas" />' +
          '<div class="demo-card-copy">' +
            '<div class="demo-card-top">' +
              '<p class="voicing-label">Melissa voicing</p>' +
              (pill ? '<span class="lang-badge">' + escapeHtml(pill) + "</span>" : "") +
            "</div>" +
            "<h3>" + escapeHtml(clip.original_artist) + "</h3>" +
            '<p class="song-title">"' + escapeHtml(title) + '"</p>' +
          "</div>" +
        "</div>" +
        '<div class="player-row">' +
          '<button class="play-btn" type="button" data-play="' + clip.id + '" aria-pressed="false" aria-label="' + escapeHtml(playLabel) + '">' +
            '<span class="icon-play" aria-hidden="true"></span>' +
          "</button>" +
          '<input type="range" min="0" max="1000" value="0" data-seek="' + clip.id + '" aria-label="Seek ' + escapeHtml(title) + '" />' +
          '<span class="card-time" data-time="' + clip.id + '">0:00 / ' + duration + "</span>" +
        "</div>" +
      "</article>"
    );
  }

  function categoryBar(title) {
    return '<div class="demo-category-bar"><h3>' + escapeHtml(title) + "</h3></div>";
  }

  function narrationCardMarkup() {
    return (
      '<article class="demo-card narration-card" data-narration-card>' +
        '<div class="demo-card-main">' +
          '<img class="demo-thumb thumb-estela" src="' + NARRATION.thumb + '" width="60" height="60" alt="Estela 67 stone monument" />' +
          '<div class="demo-card-copy">' +
            '<div class="demo-card-top">' +
              '<p class="voicing-label">Melissa narrating</p>' +
            "</div>" +
            "<h3>Documentary Voiceover (Spanish)</h3>" +
            '<p class="song-title">Estela 67: El Monumento a la Migración</p>' +
            '<p class="narration-credit">Ancient America Foundation</p>' +
          "</div>" +
        "</div>" +
        '<div class="player-row">' +
          '<button class="play-btn" type="button" data-narration-play aria-pressed="false" aria-label="Play Melissa narrating Documentary Voiceover (Spanish)">' +
            '<span class="icon-play" aria-hidden="true"></span>' +
          "</button>" +
          '<input type="range" min="0" max="1000" value="0" data-narration-seek aria-label="Seek documentary narration" />' +
          '<span class="card-time" data-narration-time>0:00 / 1:53</span>' +
        "</div>" +
      "</article>"
    );
  }

  function narrationGroupMarkup() {
    return (
      '<div class="demo-group" id="group-narration">' +
        categoryBar("NARRATION & VOICEOVER") +
        '<div class="demo-grid">' + narrationCardMarkup() + "</div>" +
      "</div>"
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFeatured() {
    const featured = FEATURED_IDS.map(function (id) {
      return state.clips.find(function (clip) { return clip.id === id; });
    }).filter(Boolean);
    els.featured.innerHTML = featured.map(cardMarkup).join("");
  }

  function renderDemos() {
    if (state.filter === "narration") {
      els.sections.innerHTML = narrationGroupMarkup();
    } else if (state.filter !== "all") {
      const clips = clipsForFilter(state.filter);
      const group = GROUPS.find(function (item) { return item.id === state.filter; });
      els.sections.innerHTML =
        '<div class="demo-group" id="group-' + group.id + '">' +
          categoryBar(group.title) +
          '<div class="demo-grid">' + clips.map(cardMarkup).join("") + "</div>" +
        "</div>";
    } else {
      els.sections.innerHTML = GROUPS.map(function (group) {
        if (group.id === "narration") return narrationGroupMarkup();
        const clips = state.clips.filter(function (clip) {
          return clip.section === group.id;
        });
        return (
          '<div class="demo-group" id="group-' + group.id + '">' +
            categoryBar(group.title) +
            '<div class="demo-grid">' + clips.map(cardMarkup).join("") + "</div>" +
          "</div>"
        );
      }).join("");
    }
    syncUi();
  }

  function renderFilterCounts() {
    els.filters.forEach(function (button) {
      const filter = button.getAttribute("data-filter");
      const count = filter === "narration"
        ? 1
        : clipsForFilter(filter).length + (filter === "all" ? 1 : 0);
      if (filter === "all") {
        button.textContent = "ALL (" + count + ")";
        return;
      }
      const group = GROUPS.find(function (item) { return item.id === filter; });
      button.textContent = group.filterLabel + " (" + count + ")";
    });
  }

  function videoWatchUrl(video) {
    return "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id);
  }

  function videoCredit(video) {
    return video.credit || video.artist + " · " + video.kind;
  }

  function videoLabel(video) {
    return video.title + ", " + videoCredit(video);
  }

  function renderVideos() {
    els.videos.innerHTML = VIDEOS.map(function (video) {
      const watchUrl = videoWatchUrl(video);
      const label = videoLabel(video);
      const media = video.embeddable === false
        ? '<a class="video-thumb" href="' + watchUrl + '" target="_blank" rel="noopener noreferrer">' +
            '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/hqdefault.jpg" alt="' + escapeHtml(label) + '" />' +
            '<span class="video-thumb-play">Watch on YouTube</span>' +
          "</a>"
        : '<button class="video-thumb" type="button" data-embed="' + escapeHtml(video.id) + '" aria-label="Play ' + escapeHtml(label) + '">' +
            '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/hqdefault.jpg" alt="" />' +
            '<span class="video-thumb-play" aria-hidden="true"></span>' +
          "</button>";
      return (
        '<article class="video-card' + (video.featured ? " is-featured" : "") + '">' +
          '<div class="video-frame">' + media + "</div>" +
          '<div class="video-card-body">' +
            "<h3>" + escapeHtml(video.title) + "</h3>" +
            "<p>" + escapeHtml(videoCredit(video)) + "</p>" +
            '<a class="text-link" href="' + watchUrl + '" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>' +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function embedVideo(button) {
    const id = button.getAttribute("data-embed");
    const frame = button.parentElement;
    const video = VIDEOS.find(function (item) { return item.id === id; });
    if (!id || !frame || !video || frame.querySelector("iframe")) return;
    frame.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1" title="' +
      escapeHtml(videoLabel(video)) +
      '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }

  function setPlayIcon(button, playing) {
    if (!button) return;
    const next = playing ? "pause" : "play";
    button.setAttribute("aria-pressed", playing ? "true" : "false");
    if (button.getAttribute("data-icon") === next) return;
    button.setAttribute("data-icon", next);
    button.innerHTML = playing
      ? '<span class="icon-pause" aria-hidden="true"></span>'
      : '<span class="icon-play" aria-hidden="true"></span>';
  }

  function syncUi() {
    const clip = currentClip();
    const playing = clipShowsPlaying();
    const duration = clip ? clipDuration(clip) : 0;
    const current = clip ? audio.currentTime || 0 : 0;
    const progress = duration ? Math.round((current / duration) * 1000) : 0;

    document.querySelectorAll(".demo-card").forEach(function (card) {
      const id = card.getAttribute("data-clip-id");
      const isCurrent = id === state.currentId;
      card.classList.toggle("is-playing", isCurrent && playing);
      const playBtn = card.querySelector("[data-play]");
      const seek = card.querySelector("[data-seek]");
      const time = card.querySelector("[data-time]");
      const cardClip = state.clips.find(function (item) { return item.id === id; });
      if (playBtn) {
        setPlayIcon(playBtn, isCurrent && playing);
        if (cardClip) {
          playBtn.setAttribute(
            "aria-label",
            (isCurrent && playing ? "Pause" : "Play") + " Melissa voicing " + cardClip.original_artist + ", " + displayTitle(cardClip)
          );
        }
      }
      if (seek && !state.seeking) seek.value = isCurrent ? String(progress) : "0";
      if (time && cardClip) {
        const shownDuration = isCurrent ? duration : cardClip.duration_sec;
        const shownCurrent = isCurrent ? current : 0;
        time.textContent = formatTime(shownCurrent) + " / " + formatTime(shownDuration);
      }
    });

    els.miniPlay.disabled = !clip;
    els.miniProgress.disabled = !clip;
    setPlayIcon(els.miniPlay, playing);
    els.miniPlay.setAttribute("aria-label", playing ? "Pause selected demo" : "Play selected demo");
    if (clip) {
      els.miniTitle.textContent = clip.original_artist;
      els.miniStyle.textContent = 'Melissa voicing · "' + displayTitle(clip) + '"';
      if (!state.seeking) els.miniProgress.value = String(progress);
      els.miniTime.textContent = formatTime(current) + " / " + formatTime(duration);
    } else {
      els.miniTitle.textContent = "Select a demo to listen";
      els.miniStyle.textContent = "Artist name first, then the song";
      els.miniProgress.value = "0";
      els.miniTime.textContent = "0:00 / 0:00";
    }

    syncNarrationCard();
    syncHeroDemos();
  }

  function setHeroToggle(row, playing) {
    const toggle = row.querySelector(".hero-demo-toggle");
    if (!toggle) return;
    const next = playing ? "pause" : "play";
    if (toggle.getAttribute("data-icon") === next) return;
    toggle.setAttribute("data-icon", next);
    toggle.innerHTML = playing
      ? '<span class="icon-pause" aria-hidden="true"></span>'
      : '<span class="icon-play" aria-hidden="true"></span>';
  }

  function syncHeroDemos() {
    const playing = clipShowsPlaying();

    document.querySelectorAll("[data-hero-play]").forEach(function (row) {
      const id = row.getAttribute("data-hero-play");
      const isPlaying = id === state.currentId && playing;
      const artist = row.querySelector(".hero-demo-artist");
      const title = row.querySelector(".hero-demo-title");
      const name = (artist ? artist.textContent : "demo") + (title ? ", " + title.textContent : "");
      row.classList.toggle("is-playing", isPlaying);
      row.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      row.setAttribute("aria-label", (isPlaying ? "Pause " : "Play ") + name);
      setHeroToggle(row, isPlaying);
    });

    const narrationRow = document.querySelector("[data-hero-narration]");
    if (!narrationRow) return;
    const narrationPlaying = narrationState.playing || narrationState.wantPlaying;
    narrationRow.classList.toggle("is-playing", narrationPlaying);
    narrationRow.setAttribute("aria-pressed", narrationPlaying ? "true" : "false");
    narrationRow.setAttribute(
      "aria-label",
      (narrationPlaying ? "Pause " : "Play ") + "documentary narration, Estela 67: El Monumento a la Migración"
    );
    setHeroToggle(narrationRow, narrationPlaying);
  }

  function syncNarrationCard() {
    syncHeroDemos();
    const card = document.querySelector("[data-narration-card]");
    if (!card) return;
    const narrationPlaying = narrationState.playing || narrationState.wantPlaying;
    card.classList.toggle("is-playing", narrationPlaying);
    const playBtn = card.querySelector("[data-narration-play]");
    if (playBtn) setPlayIcon(playBtn, narrationPlaying);
    const seek = card.querySelector("[data-narration-seek]");
    const time = card.querySelector("[data-narration-time]");
    const elapsed = Math.max(0, Math.min(NARRATION.duration, narrationState.current));
    if (seek && !state.seeking) seek.value = String(Math.round((elapsed / NARRATION.duration) * 1000));
    if (time) time.textContent = formatTime(elapsed) + " / 1:53";
  }

  function pauseNarration() {
    narrationState.token += 1;
    narrationState.wantPlaying = false;
    narrationState.playing = false;
    narrationState.playInFlight = false;
    if (narrationState.player) {
      narrationState.player.pause().catch(function () {});
    }
    if (!playback.wantPlaying) setMediaSessionPlayback(false);
    syncNarrationCard();
  }

  function narrationElapsed(seconds) {
    return Math.max(0, Math.min(NARRATION.duration, seconds - NARRATION.start));
  }

  function ensureNarrationPlayer() {
    if (narrationState.player) return Promise.resolve(narrationState.player);
    if (!window.Vimeo || !window.Vimeo.Player) {
      return Promise.reject(new Error("Vimeo player API is unavailable"));
    }
    els.narrationFrame.innerHTML =
      '<iframe src="https://player.vimeo.com/video/' + NARRATION.vimeoId + '" title="Estela 67: El Monumento a la Migración" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    const iframe = els.narrationFrame.querySelector("iframe");
    const player = new window.Vimeo.Player(iframe);
    narrationState.player = player;
    player.on("timeupdate", function (data) {
      narrationState.current = narrationElapsed(data.seconds);
      if (data.seconds >= NARRATION.end) {
        player.pause().catch(function () {});
        narrationState.playing = false;
        narrationState.current = NARRATION.duration;
      }
      syncNarrationCard();
    });
    player.on("pause", function () {
      narrationState.playing = false;
      if (narrationState.playInFlight && narrationState.wantPlaying) {
        syncNarrationCard();
        return;
      }
      narrationState.wantPlaying = false;
      if (!playback.wantPlaying) setMediaSessionPlayback(false);
      syncNarrationCard();
    });
    player.on("play", function () {
      narrationState.playing = true;
      narrationState.wantPlaying = true;
      narrationState.playInFlight = false;
      pauseClipAudio();
      setMediaSessionMetadata("Estela 67: El Monumento a la Migración");
      setMediaSessionPlayback(true);
      syncUi();
    });
    player.on("ended", function () {
      narrationState.playing = false;
      narrationState.wantPlaying = false;
      syncNarrationCard();
    });
    return player.ready().then(function () {
      return player;
    });
  }

  function openNarration() {
    const token = ++narrationState.token;
    narrationState.wantPlaying = true;
    narrationState.playInFlight = true;
    pauseClipAudio();
    els.narrationModal.hidden = false;
    document.body.style.overflow = "hidden";
    syncUi();
    ensureNarrationPlayer()
      .then(function (player) {
        if (token !== narrationState.token || !narrationState.wantPlaying) return null;
        return player.getCurrentTime().then(function (seconds) {
          if (seconds < NARRATION.start || seconds >= NARRATION.end) {
            return player.setCurrentTime(NARRATION.start);
          }
          return seconds;
        });
      })
      .then(function () {
        if (token !== narrationState.token || !narrationState.wantPlaying || !narrationState.player) return null;
        return narrationState.player.play();
      })
      .catch(function (error) {
        if (token !== narrationState.token) return;
        narrationState.wantPlaying = false;
        narrationState.playing = false;
        narrationState.playInFlight = false;
        console.error("Unable to play narration", error);
        syncUi();
      });
  }

  function closeNarration() {
    pauseNarration();
    els.narrationModal.hidden = true;
    document.body.style.overflow = "";
  }

  function toggleNarration() {
    if (narrationState.wantPlaying || narrationState.playing) {
      pauseNarration();
      return;
    }
    openNarration();
  }

  function playClip(id) {
    const clip = state.clips.find(function (item) { return item.id === id; });
    if (!clip) return;
    pauseNarration();

    if (state.currentId === id) {
      if (playback.wantPlaying || !audio.paused) pauseClipAudio();
      else playClipAudio(clip);
      return;
    }

    audio.pause();
    state.currentId = id;
    audio.src = clipSrc(clip);
    playClipAudio(clip);
  }

  function seekClip(id, ratio) {
    const clip = state.clips.find(function (item) { return item.id === id; });
    if (!clip) return;
    if (state.currentId !== id) {
      state.currentId = id;
      audio.src = clipSrc(clip);
    }
    const duration = clipDuration(clip);
    if (duration) audio.currentTime = Math.max(0, Math.min(duration, ratio * duration));
    syncUi();
  }

  function bindDemoEvents(root) {
    root.addEventListener("click", function (event) {
      if (event.target.closest("input")) return;
      const narrationCard = event.target.closest("[data-narration-card]");
      if (narrationCard) {
        toggleNarration();
        return;
      }
      const card = event.target.closest(".demo-card");
      if (!card) return;
      const id = card.getAttribute("data-clip-id");
      if (id) playClip(id);
    });

    root.addEventListener("input", function (event) {
      const narrationSeek = event.target.closest("[data-narration-seek]");
      if (narrationSeek) {
        state.seeking = true;
        const elapsed = (Number(narrationSeek.value) / 1000) * NARRATION.duration;
        narrationState.current = elapsed;
        if (narrationState.player) {
          narrationState.player.setCurrentTime(NARRATION.start + elapsed).catch(function () {});
        }
        syncNarrationCard();
        return;
      }
      const seek = event.target.closest("[data-seek]");
      if (!seek) return;
      state.seeking = true;
      seekClip(seek.getAttribute("data-seek"), Number(seek.value) / 1000);
    });

    root.addEventListener("change", function (event) {
      if (event.target.closest("[data-seek]")) state.seeking = false;
    });
  }

  function setupHeroDemos() {
    const panel = document.querySelector(".hero-demos");
    if (!panel) return;
    panel.addEventListener("click", function (event) {
      const narrationRow = event.target.closest("[data-hero-narration]");
      if (narrationRow) {
        toggleNarration();
        return;
      }
      const row = event.target.closest("[data-hero-play]");
      if (row) playClip(row.getAttribute("data-hero-play"));
    });
  }

  function setupNav() {
    els.navToggle.addEventListener("click", function () {
      const open = els.nav.classList.toggle("is-open");
      els.navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    els.nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        els.nav.classList.remove("is-open");
        els.navToggle.setAttribute("aria-expanded", "false");
      });
    });

    const sections = ["home", "demos", "videos", "bio", "contact"].map(function (id) {
      return document.getElementById(id);
    });

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          document.querySelectorAll("[data-nav]").forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
    );

    sections.forEach(function (section) {
      if (section) observer.observe(section);
    });
  }

  function setupPressedState() {
    function controlFromEvent(event) {
      return event.target.closest(".hero-demo-row, .demo-card, .play-btn, .mini-play, .video-thumb");
    }

    function clearPressed() {
      document.querySelectorAll(".is-pressed").forEach(function (node) {
        node.classList.remove("is-pressed");
      });
    }

    document.addEventListener("pointerdown", function (event) {
      const control = controlFromEvent(event);
      if (!control || control.disabled) return;
      if (event.target.closest("input")) return;
      control.classList.add("is-pressed");
    });
    document.addEventListener("pointerup", clearPressed);
    document.addEventListener("pointercancel", clearPressed);
    document.addEventListener("pointerleave", clearPressed);
  }

  function setupMiniPlayer() {
    els.miniPlay.addEventListener("click", function () {
      if (state.currentId) playClip(state.currentId);
    });

    els.narrationClose.addEventListener("click", closeNarration);
    els.narrationModal.addEventListener("click", function (event) {
      if (event.target === els.narrationModal) closeNarration();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !els.narrationModal.hidden) closeNarration();
    });

    els.miniProgress.addEventListener("input", function () {
      if (!state.currentId) return;
      state.seeking = true;
      seekClip(state.currentId, Number(els.miniProgress.value) / 1000);
    });

    els.miniProgress.addEventListener("change", function () {
      state.seeking = false;
    });
  }

  function setupFilters() {
    els.filters.forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter");
        els.filters.forEach(function (item) {
          item.classList.toggle("is-active", item === button);
        });
        renderDemos();
      });
    });
  }

  function setupContactEmail() {
    const target = document.getElementById("contact-email");
    if (!target) return;

    const user = ["mel", "issa"].join("");
    const domain = ["vocalhive", "studio", ".com"].join("");
    const address = user + "@" + domain;
    const link = document.createElement("a");
    link.href = "mailto:" + address;
    link.textContent = address;

    target.replaceChildren("Prefer email? Write to me directly at ", link, ".");
    target.hidden = false;
  }

  function setupForm() {
    const config = window.MELISSA_SITE || {};
    if (config.formEndpoint) {
      els.form.setAttribute("action", config.formEndpoint);
    }

    els.form.addEventListener("submit", function (event) {
      const data = new FormData(els.form);
      if (String(data.get("_honey") || "").trim()) {
        event.preventDefault();
        return;
      }

      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const service = String(data.get("service") || "").trim();
      const message = String(data.get("message") || "").trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !service || !message) {
        event.preventDefault();
        els.formStatus.textContent = "Please complete every field before sending.";
        return;
      }

      if (!emailOk) {
        event.preventDefault();
        els.formStatus.textContent = "Please enter a valid email address.";
        return;
      }

      els.formStatus.textContent = "Sending your inquiry.";
    });
  }

  function setupAudio() {
    audio.addEventListener("timeupdate", syncUi);
    audio.addEventListener("play", function () {
      playback.wantPlaying = true;
      playback.playInFlight = false;
      const clip = currentClip();
      if (clip) setMediaSessionMetadata(displayTitle(clip));
      setMediaSessionPlayback(true);
      syncUi();
    });
    audio.addEventListener("playing", function () {
      playback.wantPlaying = true;
      playback.playInFlight = false;
      setMediaSessionPlayback(true);
      syncUi();
    });
    audio.addEventListener("pause", function () {
      if (playback.playInFlight) {
        syncUi();
        return;
      }
      playback.wantPlaying = false;
      if (!narrationState.wantPlaying) setMediaSessionPlayback(false);
      syncUi();
    });
    audio.addEventListener("ended", function () {
      playback.wantPlaying = false;
      playback.playInFlight = false;
      audio.currentTime = 0;
      syncUi();
    });
    audio.addEventListener("loadedmetadata", syncUi);
    audio.addEventListener("error", function () {
      console.error("Audio failed to load", audio.src);
    });
  }

  function loadCatalog() {
    return fetch("./assets/demo-catalog.json")
      .then(function (response) {
        if (!response.ok) throw new Error("Could not load demo catalog");
        return response.json();
      })
      .then(function (catalog) {
        const byId = {};
        (catalog.clips || []).forEach(function (clip) {
          byId[clip.id] = clip;
        });
        state.clips = CASTING.map(function (entry) {
          const clip = byId[entry.id];
          if (!clip) return null;
          return Object.assign({}, clip, { section: entry.section, tags: entry.tags.slice() });
        }).filter(Boolean);
        if (state.clips.length !== 21) {
          console.warn("Expected 26 demo clips, found", state.clips.length);
        }
        renderFilterCounts();
        renderFeatured();
        renderDemos();
      });
  }

  els.videos.addEventListener("click", function (event) {
    const button = event.target.closest("[data-embed]");
    if (button) embedVideo(button);
  });

  bindDemoEvents(els.featured);
  bindDemoEvents(els.sections);
  setupHeroDemos();
  setupNav();
  setupPressedState();
  setupMiniPlayer();
  setupFilters();
  setupContactEmail();
  setupForm();
  setupAudio();
  setupMediaSession();
  renderVideos();
  loadCatalog().catch(function (error) {
    console.error(error);
    els.sections.innerHTML = "<p>The demo catalog could not be loaded.</p>";
  });
})();
