(() => {
  const cfg = window.WEDDING || {};
  const $ = s => document.querySelector(s);
  const intro = $('#intro');
  let started = false;
  const theme = document.documentElement.dataset.theme;
  document.querySelectorAll('img[src*="/emerald/"]').forEach(i => i.src = i.getAttribute('src').replace('/emerald/', `/${theme}/`));
  if (theme === 'silver') $('meta[name="theme-color"]').content = '#b8c8da';

  /* ── music (starts on the guest's tap; browsers block sound before that) ── */
  const song = $('#song'), mute = $('#mute');
  let wanted = true, reading = false, watching = false, missing = false;
  song.addEventListener('error', () => { missing = true; mute.hidden = true; });
  song.addEventListener('loadedmetadata', () => { if (cfg.musicStartAt) song.currentTime = cfg.musicStartAt; });
  if (cfg.music) song.src = cfg.music; else missing = true;
  function sync() {
    if (missing) return;
    if (wanted && started && !document.hidden && !reading && !watching) song.play().catch(() => {});
    else song.pause();
  }
  song.addEventListener('playing', () => { mute.hidden = false; });
  mute.addEventListener('click', () => {
    wanted = !wanted;
    mute.setAttribute('aria-pressed', !wanted);
    mute.setAttribute('aria-label', wanted ? 'Pause music' : 'Play music');
    sync();
  });
  document.addEventListener('visibilitychange', sync);

  /* ── Our Story video: plays inside the page; music pauses meanwhile ── */
  const box = $('#video');
  const playing = on => { watching = on; sync(); };
  function youtube() {
    if (location.protocol === 'file:') {   // YouTube only plays on a page that is online
      box.replaceChildren(Object.assign(document.createElement('p'),
        { className: 'notice', textContent: 'Our video will play here once this invitation is online.' }));
      return;
    }
    const frame = Object.assign(document.createElement('iframe'), {
      title: 'Our story', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin',
      allow: 'autoplay; encrypted-media; picture-in-picture',
      src: `https://www.youtube-nocookie.com/embed/${cfg.youtubeId}?rel=0&playsinline=1&enablejsapi=1`
    });
    box.replaceChildren(frame);
    window.onYouTubeIframeAPIReady = () => new YT.Player(frame, {
      events: { onStateChange: e => playing(e.data === 1 || e.data === 3) }
    });
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api' }));
  }
  if (cfg.storyVideo) {                    // your own video file, if you add one, is used first
    const v = Object.assign(document.createElement('video'), { controls: true, playsInline: true, preload: 'metadata' });
    v.addEventListener('error', youtube, { once: true });
    v.addEventListener('play', () => playing(true));
    ['pause', 'ended'].forEach(n => v.addEventListener(n, () => playing(false)));
    v.src = cfg.storyVideo;
    box.append(v);
  } else youtube();

  /* ── Quran verses, looping ── */
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  let current = 0, turn, inView = false;
  const slides = (window.VERSES || []).map((v, i) => {
    const el = make('article', 'slide', '');
    const ar = make('p', 'ar', `﴿ ${v.ar} ﴾`); ar.lang = 'ar'; ar.dir = 'rtl';
    el.append(ar, make('p', 'en', v.en), make('p', 'plain', `In plain words: ${v.plain}`),
              make('p', 'ref', `Quran ${v.ref}${v.part ? ' (excerpt)' : ''}`));
    $('#slides').append(el);
    const dot = make('button', '', ''); dot.type = 'button';
    dot.setAttribute('aria-label', `Verse ${v.ref}`);
    dot.addEventListener('click', () => show(i));
    $('#dots').append(dot);
    return el;
  });
  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('on', n === current));
    [...$('#dots').children].forEach((d, n) => d.setAttribute('aria-current', n === current));
    clearTimeout(turn);
    // longer verses stay on screen longer
    if (inView) turn = setTimeout(() => show(current + 1), 7000 + window.VERSES[current].en.length * 35);
  }
  if (slides.length) show(0);
  if ('IntersectionObserver' in window && slides.length) {
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      reading = !!cfg.quietDuringVerses && e.intersectionRatio > .4;
      show(current); sync();
    }, { threshold: [0, .4, .5] }).observe($('.verses'));
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── opening sequence (times in ms) ── */
  function open() {
    if (started) return;
    started = true;
    sync();                                            // must run inside the tap
    const at = (ms, fn) => setTimeout(fn, calm ? 0 : ms);
    intro.classList.add('opening');                    // wax seal + flap
    at(1400, () => intro.classList.add('peek'));       // card lifts, ribbon shows
    at(2900, () => intro.classList.add('untie'));      // ribbon unties and separates
    at(4300, () => intro.classList.add('rise'));       // card rises out, envelope drops
    at(5700, () => {
      intro.classList.add('done');
      document.body.classList.remove('locked');
      $('.card').classList.add('revealed');
      at(700, () => intro.remove());
    });
  }
  scrollTo(0, 0);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  $('.stage').addEventListener('click', open);         // tap anywhere (seal is keyboard-focusable)

  /* ── personal greeting: index.html?to=Dato%27%20Ahmad ── */
  const guest = new URLSearchParams(location.search).get('to');
  if (guest) $('#guest').textContent = guest.slice(0, 80);

  /* ── countdown ── */
  const target = new Date(cfg.dateTime || '2027-03-20T00:00:00+08:00').getTime();
  const nums = Object.fromEntries([...document.querySelectorAll('.num')].map(n => [n.dataset.unit, n]));
  let timer;
  function update() {
    const left = Math.max(0, target - Date.now());
    const s = Math.floor(left / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const text = k === 'd' ? String(v[k]) : String(v[k]).padStart(2, '0');
      const el = nums[k];
      if (el.textContent === text) continue;
      el.textContent = text;
      el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    }
    $('#summary').textContent = `${v.d} days until the wedding`;
    if (!left) { $('#tagline').textContent = 'the celebration has begun'; clearInterval(timer); }
  }
  timer = setInterval(update, 1000);
  update();

  /* ── venue + directions ── */
  if (cfg.venueName) $('#venue-name').textContent = cfg.venueName;
  if (cfg.venueAddress) { $('#venue-address').textContent = cfg.venueAddress; $('#venue-address').hidden = false; }
  if (/^https:\/\//.test(cfg.mapsUrl || '')) {
    const a = $('#directions');
    a.href = cfg.mapsUrl; a.target = '_blank'; a.rel = 'noopener';
    a.removeAttribute('aria-disabled');
    a.textContent = 'Get Directions';
  }

  /* ── scroll reveals ── */
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) return items.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  items.forEach(e => io.observe(e));
})();
