/* HiROQUEST: Hiro companion (2D, pose-rigged)
   Loads after site.js and reuses its GSAP + ScrollTrigger setup.

   Behaviour map (desktop):
     Hero ........ the hero artwork is Hiro; the companion stays out of frame
     end of Hero . portrait pops in and says hello
     01 Mission .. portrait, one line
     02 Duality .. portrait, one line about Hyro
     03 Film ..... hidden (nothing on top of the trailer)
     04 Worlds ... full body: flies across while the ten worlds scroll sideways
     05 Cast ..... hidden (Hiro is already in the cast list)
     06 Helix .... full body: points at the pre-order button in the last beat
     07 Unboxed .. hidden
     08 Bounty ... portrait, one line
     09 Sound .... full body: fist pump in the empty half of the screen
     10 Collabs .. hidden (partners get clean space)
     11 Finale ... portrait says goodbye (the crew art already includes Hiro)

   Rules: one Hiro on screen, one line at a time, each line plays once per visit.
   Voice is off until the visitor turns it on. Lines are Norwegian, with English subtitles. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const $ = (s, c = document) => c.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => innerWidth >= 1025;
  const isMobile = () => innerWidth < 768;

  const IMG = 'assets/hiro/', VOICE = 'assets/voice/';
  const LINES = {
    hero:    ['Hei! Jeg er Hiro. Ti ringer, ti verdener. Er du klar for eventyret?', "Hi! I'm Hiro. Ten rings, ten worlds. Ready for the quest?"],
    mission: ['Jeg ble skapt for å redde menneskeheten. Men jeg klarer det ikke alene.', "I was created to save humanity. But I can't do it alone."],
    duality: ['Hyro… Han ser ut som meg. Men han er ikke meg.', "Hyro… He looks like me. But he isn't me."],
    worlds:  ['Hold deg fast! Neste verden, her kommer vi!', 'Hold on tight! Next world, here we come!'],
    helix:   ['Double Helix er her. Sikre deg ditt eksemplar før det er borte!', "Double Helix is here. Grab your copy before it's gone!"],
    bounty:  ['Et nytt oppdrag venter. Tør du?', 'A new quest awaits. Do you dare?'],
    music:   ['Skru opp lyden! Dette er kampsangen min.', 'Turn it up! This is my battle anthem.'],
    finale:  ['Takk for at du ble med. Eventyret fortsetter. Ha det!', 'Thanks for joining. The quest continues. See you!'],
    poke1:   ['Hei, det kiler!', 'Hey, that tickles!'],
    poke2:   ['Klar når du er!', 'Ready when you are!'],
    poke3:   ['Fokus! Ringene venter.', 'Focus! The rings are waiting.']
  };

  /* ---------------- build ---------------- */
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };
  const icon = on => on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4zM14 3.2v2.1a7 7 0 010 13.4v2.1a9 9 0 000-17.6z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.6 3l2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>';

  const dock = el('div', 'hiro-dock');
  const ctrl = el('div', 'hiro-ctrl');
  const soundBtn = el('button', 'hiro-btn hiro-sound');
  soundBtn.type = 'button';
  const minBtn = el('button', 'hiro-btn hiro-min', '<span>Hide</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v2H5z"/></svg>');
  minBtn.type = 'button'; minBtn.setAttribute('aria-label', 'Hide Hiro');
  ctrl.append(soundBtn, minBtn);
  const avatar = el('button', 'hiro-avatar',
    `<span class="hiro-avatar__face"><img class="f-base" src="${IMG}hiro-bust.webp" alt=""><img class="f-talk" src="${IMG}hiro-bust-talk.webp" alt=""><img class="f-blink" src="${IMG}hiro-bust-blink.webp" alt=""></span><span class="hiro-avatar__ring"></span>`);
  avatar.type = 'button'; avatar.setAttribute('aria-label', 'Talk to Hiro');
  dock.append(ctrl, avatar);

  const say = el('div', 'hiro-say', '<p class="hiro-say__name"><i></i>Hiro</p><p class="hiro-say__no" lang="nb"></p><p class="hiro-say__en"></p>');
  say.setAttribute('role', 'status'); say.setAttribute('aria-live', 'polite');
  const sayNo = $('.hiro-say__no', say), sayEn = $('.hiro-say__en', say);

  const actor = (name, src) => { const a = el('div', `hiro-actor hiro-actor--${name}`, `<img src="${IMG}${src}" alt="" draggable="false">`); a.setAttribute('aria-hidden', 'true'); return a; };
  const fly = actor('fly', 'hiro-fly.webp'), point = actor('point', 'hiro-point.webp'), fist = actor('fist', 'hiro-fist.webp');
  document.body.append(fly, point, fist, dock, say);

  /* ---------------- state ---------------- */
  const store = (k, v) => { try { v === undefined ? 0 : sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch { return null; } };
  let soundOn = store('hiro-sound') === '1';
  let minimized = store('hiro-min') === '1';
  let mode = 'none', pointReady = false, flyActive = false, flyP = 0;
  const shown = { dock: false, point: false, fist: false, fly: false };
  const said = new Set();
  let speaking = null; // { key, speaker, audio, until }

  const renderSound = () => {
    soundBtn.setAttribute('aria-pressed', soundOn);
    soundBtn.setAttribute('aria-label', soundOn ? "Turn Hiro's voice off" : "Turn Hiro's voice on");
    soundBtn.innerHTML = icon(soundOn) + `<span>${soundOn ? 'Voice on' : 'Voice off'}</span>`;
  };
  renderSound();
  dock.classList.toggle('is-min', minimized);

  /* ---------------- show / hide ---------------- */
  const tweenIn = {
    dock:  n => gsap.to(n, { autoAlpha: 1, y: 0, duration: reduce ? .2 : .7, ease: 'back.out(1.6)', overwrite: true }),
    point: n => gsap.fromTo(n, { autoAlpha: 0, x: reduce ? 0 : -80 }, { autoAlpha: 1, x: 0, duration: reduce ? .2 : .8, ease: 'expo.out', overwrite: true }),
    fist:  n => gsap.fromTo(n, { autoAlpha: 0, y: reduce ? 0 : 90, scale: reduce ? 1 : .82, rotation: reduce ? 0 : 4 }, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: reduce ? .2 : .9, ease: 'back.out(1.4)', overwrite: true }),
    fly:   n => gsap.to(n, { autoAlpha: 1, duration: .25, overwrite: 'auto' })
  };
  const tweenOut = {
    dock:  n => gsap.to(n, { autoAlpha: 0, y: 24, duration: .35, ease: 'power2.in', overwrite: true }),
    point: n => gsap.to(n, { autoAlpha: 0, x: -60, duration: .4, ease: 'power2.in', overwrite: true }),
    fist:  n => gsap.to(n, { autoAlpha: 0, y: 60, duration: .4, ease: 'power2.in', overwrite: true }),
    fly:   n => gsap.to(n, { autoAlpha: 0, duration: .25, overwrite: 'auto' })
  };
  const nodes = { dock, point, fist, fly };
  const setShown = (k, v) => { if (shown[k] === v) return; shown[k] = v; (v ? tweenIn : tweenOut)[k](nodes[k]); if (!v && speaking?.speaker === k) stop(); };

  const apply = () => {
    const actors = !minimized;
    setShown('dock', mode === 'dock' || (minimized && mode !== 'none'));
    setShown('point', actors && mode === 'point' && pointReady);
    setShown('fist', actors && mode === 'fist');
    setShown('fly', actors && mode === 'fly' && flyActive);
  };

  /* ---------------- voice ---------------- */
  let actx = null, analyser = null, buf = null;
  const sources = new WeakMap(), audios = {};
  const ensureAudio = () => {
    if (actx) { actx.state === 'suspended' && actx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC(); analyser = actx.createAnalyser(); analyser.fftSize = 512;
    buf = new Uint8Array(analyser.fftSize); analyser.connect(actx.destination);
  };
  const clip = key => {
    let a = audios[key];
    if (!a) { a = audios[key] = new Audio(VOICE + key + '.mp3'); a.preload = 'auto'; }
    if (actx && !sources.has(a)) { try { const s = actx.createMediaElementSource(a); s.connect(analyser); sources.set(a, s); } catch {} }
    return a;
  };
  const level = () => {
    if (!analyser) return 0;
    analyser.getByteTimeDomainData(buf);
    let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    return Math.sqrt(sum / buf.length);
  };

  /* ---------------- dialogue ---------------- */
  let typeTween = null, hideCall = null;
  const stop = () => {
    if (!speaking) return;
    speaking.audio?.pause();
    typeTween?.kill(); hideCall?.kill();
    speaking = null; avatar.classList.remove('is-talk'); say.classList.remove('is-typing');
    gsap.to(say, { autoAlpha: 0, y: 8, duration: .25, overwrite: true });
  };
  const speak = (key, speaker, force) => {
    if (minimized || !LINES[key]) return;
    if (said.has(key) && !force) return;
    said.add(key); stop();
    const [no, en] = LINES[key];
    speaking = { key, speaker, audio: null, start: performance.now() };
    sayEn.textContent = en; sayNo.textContent = reduce ? no : '';
    place(true);
    gsap.fromTo(say, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power3.out', overwrite: true });
    const typeDur = reduce ? 0 : Math.min(2.2, no.length * .032);
    if (!reduce) {
      say.classList.add('is-typing');
      const t = { n: 0 };
      typeTween = gsap.to(t, { n: no.length, duration: typeDur, ease: 'none', onUpdate: () => { sayNo.textContent = no.slice(0, Math.round(t.n)); },
        onComplete: () => say.classList.remove('is-typing') });
    }
    const done = extra => { hideCall = gsap.delayedCall(extra, () => { if (speaking?.key === key) stop(); }); };
    if (soundOn) {
      ensureAudio();
      const a = clip(key); a.currentTime = 0; speaking.audio = a;
      a.onended = () => speaking?.key === key && done(1.4);
      a.play().catch(() => { speaking && (speaking.audio = null); done(Math.max(3, no.length * .07)); });
    } else {
      speaking.flapUntil = performance.now() + Math.max(1400, typeDur * 1000 + 300);
      done(Math.max(3.4, no.length * .075));
    }
    if (speaker !== 'dock' && !reduce) gsap.fromTo(nodes[speaker].firstElementChild, { scale: 1 }, { scale: 1.03, duration: .18, yoyo: true, repeat: 3, transformOrigin: '50% 100%', ease: 'sine.inOut' });
  };

  /* bubble placement: near whoever is talking, never off screen */
  const place = force => {
    if (!speaking && !force) return;
    const who = speaking?.speaker || 'dock';
    const W = innerWidth, H = innerHeight, bw = say.offsetWidth, bh = say.offsetHeight, gap = 14;
    let x, y;
    if (who === 'dock') { const r = avatar.getBoundingClientRect(); x = r.right - bw; y = r.top - bh - gap; }
    else {
      const r = nodes[who].getBoundingClientRect();
      if (who === 'fly')   { x = r.left + r.width * .62 - bw * .5; y = r.top - bh - gap * .5; }
      if (who === 'point') { x = Math.max(r.left, 48); y = Math.min(r.top - bh - gap, H * .4 - bh); }
      if (who === 'fist')  { x = r.right - bw; y = r.top - bh - gap; }
    }
    x = Math.max(12, Math.min(W - bw - 12, x)); y = Math.max(16, Math.min(H - bh - 12, y));
    gsap.set(say, { x, y });
  };

  /* ---------------- per-frame: lip flap, fly path, bubble follow ---------------- */
  let tiltX = 0, tiltTarget = 0;
  const face = $('.hiro-avatar__face', avatar);
  gsap.ticker.add(() => {
    if (speaking && (speaking.speaker === 'dock')) {
      let open = false;
      if (speaking.audio && !speaking.audio.paused && analyser) open = level() > .035;
      else if (speaking.audio && !speaking.audio.paused) open = (performance.now() / 110 | 0) % 2 === 0;
      else if (speaking.flapUntil && performance.now() < speaking.flapUntil) open = (performance.now() / 120 | 0) % 2 === 0;
      avatar.classList.toggle('is-talk', open);
    }
    if (!reduce) { tiltX += (tiltTarget - tiltX) * .08; face.style.transform = `rotate(${tiltX.toFixed(2)}deg)`; }
    if (flyActive && !reduce && isDesktop()) {
      const W = innerWidth, H = innerHeight, w = fly.offsetWidth || 400;
      const x = -w * 1.05 + flyP * (W + w * 2.1);
      const y = H * .25 + Math.sin(flyP * Math.PI * 3) * H * .035;
      gsap.set(fly, { x, y, rotation: Math.cos(flyP * Math.PI * 3) * 3 });
    }
    if (speaking) place();
  });
  addEventListener('pointermove', e => { tiltTarget = (e.clientX / innerWidth - .5) * 8; }, { passive: true });

  /* blink every few seconds */
  const blink = () => { avatar.classList.add('is-blink'); gsap.delayedCall(.13, () => avatar.classList.remove('is-blink')); gsap.delayedCall(2.4 + Math.random() * 3.6, blink); };
  if (!reduce) gsap.delayedCall(2, blink);
  /* full-body actors breathe */
  if (!reduce) [point, fist].forEach((n, i) => gsap.to(n.firstElementChild, { scaleY: 1.012, scaleX: .996, transformOrigin: '50% 100%', duration: 2.1 + i * .3, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

  /* ---------------- controls ---------------- */
  let hinted = false;
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn; store('hiro-sound', soundOn ? '1' : '0'); renderSound(); soundBtn.classList.remove('is-hint');
    if (soundOn) { ensureAudio(); const k = speaking?.key; if (k) { const sp = speaking.speaker; speak(k, sp, true); } else speak('poke2', 'dock', true); }
    else if (speaking?.audio) { speaking.audio.pause(); }
  });
  minBtn.addEventListener('click', () => { minimized = true; store('hiro-min', '1'); dock.classList.add('is-min'); stop(); apply(); });
  const pokes = ['poke1', 'poke2', 'poke3']; let pk = 0;
  avatar.addEventListener('click', () => {
    if (minimized) { minimized = false; store('hiro-min', '0'); dock.classList.remove('is-min'); apply(); speak('poke2', 'dock', true); return; }
    if (!reduce) gsap.fromTo(avatar, { y: 0 }, { y: -14, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' });
    speak(pokes[pk++ % pokes.length], 'dock', true);
  });
  addEventListener('pointerdown', () => { if (soundOn) ensureAudio(); }, { once: true });

  /* ---------------- choreography ---------------- */
  const plan = {
    prologue: () => ['dock', 'mission'],
    duality:  () => ['dock', 'duality'],
    film:     () => ['none'],
    worlds:   () => [isDesktop() && !reduce ? 'fly' : 'dock', 'worlds'],
    cast:     () => ['none'],
    helix:    () => isDesktop() ? ['point', 'helix'] : ['none'],
    reel:     () => ['none'],
    bounty:   () => ['dock', 'bounty'],
    music:    () => [isDesktop() ? 'fist' : 'dock', 'music'],
    collabs:  () => ['none'],
    finale:   () => ['dock', 'finale']
  };
  let heroDone = false;
  const enter = id => {
    chapter = id;
    const [m, line] = plan[id]();
    mode = m; apply();
    if (!line) return;
    if (m === 'dock') gsap.delayedCall(.5, () => mode === 'dock' && speak(line, 'dock'));
    if (m === 'fist') gsap.delayedCall(.7, () => mode === 'fist' && speak(line, 'fist'));
    if (m === 'dock' && id === 'worlds' && isMobile() && !reduce) flyBy();
  };

  /* reuse the timing of the pinned scenes site.js already built */
  const pinOf = sel => { const n = $(sel); return ScrollTrigger.getAll().find(t => t.pin && (t.trigger === n || t.pin === n)); };
  const span = (sel, fallback) => {
    const st = pinOf(sel);
    return st ? { start: () => st.start, end: () => st.end } : fallback;
  };
  let chapter = 'hero';
  const build = () => {
    /* end of the hero: the artwork hands over to the companion */
    ScrollTrigger.create({
      ...span('.hero', { trigger: '.hero', start: 'top top', end: '+=110%' }), refreshPriority: -1,
      onUpdate: s => {
        const past = s.progress > .62;
        if (past !== heroDone) { heroDone = past; mode = past ? 'dock' : 'none'; apply(); if (past) { gsap.delayedCall(.6, () => mode === 'dock' && chapter === 'hero' && speak('hero', 'dock')); if (!soundOn && !hinted) { hinted = true; soundBtn.classList.add('is-hint'); } } }
      }
    });
    Object.keys(plan).forEach(id => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', refreshPriority: -1, onToggle: s => s.isActive && enter(id), onLeaveBack: s => { if (id === 'prologue') chapter = 'hero'; } });
    });
    ScrollTrigger.create({ trigger: '.footer', start: 'top 85%', refreshPriority: -1, onEnter: () => { mode = 'dock'; apply(); }, onLeaveBack: () => enter('finale') });

    /* 04 Worlds: Hiro flies across in step with the horizontal track */
    if (isDesktop() && !reduce) {
      const track = $('.worlds__track');
      ScrollTrigger.create({
        ...span('.worlds', { trigger: '.worlds', start: 'top top', end: () => '+=' + Math.max(1, track.scrollWidth - innerWidth) }), invalidateOnRefresh: true, refreshPriority: -1,
        onToggle: s => { flyActive = s.isActive; apply(); },
        onUpdate: s => { flyP = s.progress; if (flyP > .1 && shown.fly) speak('worlds', 'fly'); }
      });
    }
    /* 06 Helix: Hiro steps in for the last beat, when the offer arrives */
    ScrollTrigger.create({
      ...span('.helix', { trigger: '.helix', start: 'top top', end: '+=200%' }), refreshPriority: -1,
      onUpdate: s => { const r = s.progress > .62; if (r !== pointReady) { pointReady = r; apply(); if (r && shown.point) gsap.delayedCall(.5, () => shown.point && speak('helix', 'point')); } }
    });
  };

  /* mobile and tablet: a quick fly-by over the worlds list */
  let flewBy = false;
  const flyBy = () => {
    if (flewBy || minimized) return; flewBy = true;
    const W = innerWidth, H = innerHeight, w = Math.min(W * .7, 320);
    gsap.set(fly, { height: 'auto', width: w });
    gsap.timeline()
      .set(fly, { autoAlpha: 1, x: -w, y: H * .18, rotation: -4 })
      .to(fly, { x: W + w * .2, y: H * .12, rotation: 3, duration: 2.2, ease: 'power1.inOut' })
      .set(fly, { autoAlpha: 0 });
  };

  /* site.js builds its pinned scenes first; ours measure after them */
  build();
  ScrollTrigger.refresh();
})();
