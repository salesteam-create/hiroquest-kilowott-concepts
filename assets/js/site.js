/* HiROQUEST — scroll engine, v3 ("calm stage")
   GSAP 3.12 + ScrollTrigger + Lenis. Degrades to a static, readable page under
   prefers-reduced-motion or if the libraries fail to load.

   Motion rules: one moving idea per screen; ambient motion is slow and small;
   footage never shares the frame with copy. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = () => innerWidth < 768;

  if (!window.gsap || !window.ScrollTrigger) {
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- text splitting ---------------- */
  $$('.split').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => c === ' ' ? '&nbsp;' : `<span class="char">${c}</span>`).join('');
  });
  $$('[data-words]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
  });

  /* ---------------- film source: right file for the screen ---------------- */
  const film = $('.film video');
  if (film) {
    if (mobile() && film.dataset.srcMobile) { film.dataset.src = film.dataset.srcMobile; film.poster = film.dataset.posterMobile; }
    else if (film.dataset.srcHd && innerWidth * (devicePixelRatio || 1) > 1600) film.dataset.src = film.dataset.srcHd;
  }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = target => lenis ? lenis.scrollTo(target, { duration: 1.6 })
    : (typeof target === 'number' ? window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' }) : $(target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault(); closeMenu(); scrollTo(id);
  }));

  /* ---------------- quiet starfield: slow parallax points, no streaks ---------------- */
  const cvs = $('.stars'), ctx = cvs.getContext('2d');
  let W, H, DPR, stars = [];
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cvs.width = innerWidth * DPR; H = cvs.height = innerHeight * DPR;
    const n = Math.min(220, Math.floor(innerWidth * innerHeight / 7000));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, d: .2 + Math.random() * .8, t: Math.random() * 6.28, c: Math.random() < .08 ? '255,0,136' : Math.random() < .2 ? '150,170,255' : '255,255,255' }));
  };
  resize(); addEventListener('resize', resize);
  const drawStars = time => {
    ctx.clearRect(0, 0, W, H);
    const sy = scrollY * DPR;
    for (const s of stars) {
      const y = ((s.y - sy * s.d * .12) % H + H) % H;
      const a = (.18 + .5 * s.d) * (.65 + .35 * Math.sin(s.t + (time || 0) * .8 * s.d));
      ctx.fillStyle = `rgba(${s.c},${a})`;
      ctx.beginPath(); ctx.arc(s.x, y, s.d * 1.1 * DPR, 0, 6.283); ctx.fill();
    }
  };
  if (!reduce) gsap.ticker.add(drawStars); else drawStars(0);

  /* ---------------- holo cards: pointer sheen, gentle tilt where asked ---------------- */
  $$('.holo-card').forEach(card => {
    const tilt = card.hasAttribute('data-tilt') && fine && !reduce;
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
      if (tilt) gsap.to(card, { rotateY: (px - .5) * 12, rotateX: (.5 - py) * 12, duration: .5, ease: 'power3' });
    });
    card.addEventListener('pointerleave', () => tilt && gsap.to(card, { rotateX: 0, rotateY: 0, duration: 1, ease: 'elastic.out(1,.5)' }));
  });

  /* ---------------- menu ---------------- */
  const burger = $('.nav__burger'), menu = $('.menu');
  function closeMenu() { menu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); menu.setAttribute('aria-hidden', 'true'); }
  burger.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menu.setAttribute('aria-hidden', !open);
    if (open && !reduce) gsap.from($$('.menu a'), { yPercent: 120, opacity: 0, stagger: .06, duration: .8, ease: 'expo.out', delay: .2 });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { closeMenu(); burger.focus(); } });

  /* ---------------- film sound toggle ---------------- */
  const sound = $('.film__sound');
  sound?.addEventListener('click', () => {
    const on = film.muted;
    film.muted = !on;
    if (on) { if (!film.src) film.src = film.dataset.src; film.play().catch(() => {}); }
    sound.setAttribute('aria-pressed', on);
    $('.film__label', sound).textContent = on ? 'Sound on' : 'Sound off';
  });

  /* ---------------- wayfinding: nav, chapter rail, lazy video ----------------
     refreshPriority -1 so these measure after every pin exists. */
  const wayfinding = () => {
    const nav = $('.nav'), hud = $('.hud'), hudN = $('.hud__n'), hudT = $('.hud__t'), hudBar = $('.hud__bar i');
    ScrollTrigger.create({
      start: 0, end: 'max', refreshPriority: -1,
      onUpdate: self => {
        const y = self.scroll();
        nav.classList.toggle('is-solid', y > innerHeight * .6);
        nav.classList.toggle('is-hidden', self.direction === 1 && y > innerHeight * 1.2 && !menu.classList.contains('is-open'));
      }
    });
    $$('[data-chapter]').forEach(sec => {
      const [n, t] = sec.dataset.chapter.split('|');
      ScrollTrigger.create({
        trigger: sec, start: 'top 55%', end: 'bottom 55%', refreshPriority: -1,
        onToggle: s => { if (s.isActive) { hudN.textContent = n; hudT.textContent = t; } },
        onUpdate: s => gsap.set(hudBar, { scaleY: s.progress })
      });
    });
    ScrollTrigger.create({ trigger: '#prologue', start: 'top 60%', endTrigger: '.footer', end: 'top 90%', refreshPriority: -1, onToggle: s => hud.classList.toggle('is-on', s.isActive) });
    $$('[data-link]').forEach(a => {
      const sec = $(a.getAttribute('href'));
      ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', refreshPriority: -1, onToggle: s => a.classList.toggle('is-active', s.isActive) });
    });
    $$('video[data-src]').forEach(v => {
      ScrollTrigger.create({
        trigger: v.closest('section'), start: 'top 130%', end: 'bottom -30%', refreshPriority: -1,
        onEnter: () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); },
        onEnterBack: () => v.play().catch(() => {}),
        onLeave: () => v.pause(), onLeaveBack: () => v.pause()
      });
    });
  };

  /* ---------------- helix deck geometry (shared by motion + reduced fallback) ---------------- */
  const deck = $$('.helix__deck img'), mid = (deck.length - 1) / 2;
  const step = () => { const w = deck[0]?.offsetWidth || 240; return Math.min(w * .52, (innerWidth * .94 - w) / (deck.length - 1)); };
  const spread = { x: i => (i - mid) * step(), z: i => -Math.abs(i - mid) * 10, rotationY: -30, rotationX: 4, scale: 1, opacity: 1 };

  /* ---------------- loader → hero build (ref: layered reveal) ---------------- */
  const intro = () => {
    document.body.classList.remove('is-loading');
    lenis?.start();
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.loader__inner', { opacity: 0, scale: .96, duration: .4, ease: 'power2.in' })
      .to('.loader__half--top', { yPercent: -101, duration: 1.2, ease: 'expo.inOut' }, '<.2')
      .to('.loader__half--bot', { yPercent: 101, duration: 1.2, ease: 'expo.inOut' }, '<')
      .from('.hero__sky', { scale: 1.2, opacity: 0, duration: 2.4 }, '<.3')
      .from('.hero__row > span', { yPercent: 105, duration: 1.4, stagger: .12 }, '<.2')
      .from('.hero__halo', { scale: .6, opacity: 0, duration: 1.8 }, '<.2')
      .from('.hero__hiro', { yPercent: 18, opacity: 0, duration: 1.8 }, '<.1')
      .from('.hero__float img', { scale: .5, opacity: 0, duration: 1.4, stagger: .12 }, '<.4')
      .from('.hero__foot > *', { y: 24, opacity: 0, stagger: .1, duration: 1 }, '<.2')
      .from('.nav', { yPercent: -100, opacity: 0, duration: 1 }, '<')
      .add(() => $('.loader')?.remove());
    setTimeout(() => { if ($('.loader')) tl.progress(1); }, 5000); // safety net if frames are throttled
  };
  if (reduce) { $('.loader').remove(); document.body.classList.remove('is-loading'); }
  else {
    const rings = $$('.loader__rings i');
    const imgs = $$('img').filter(i => i.loading !== 'lazy');
    let loaded = 0, done = false;
    const paint = p => rings.forEach((r, i) => r.classList.toggle('on', p >= (i + 1) / rings.length - .001));
    const finish = () => { if (done) return; done = true; paint(1); setTimeout(intro, 450); };
    const bump = () => { loaded++; paint(loaded / imgs.length); if (loaded >= imgs.length) finish(); };
    gsap.to('.loader__logo', { opacity: 1, duration: .8, ease: 'power2.out' });
    imgs.forEach(i => i.complete ? bump() : (i.addEventListener('load', bump, { once: true }), i.addEventListener('error', bump, { once: true })));
    setTimeout(finish, 4000); // never hold the visitor hostage
  }

  if (reduce) {
    $$('.word').forEach(w => w.style.opacity = 1);
    gsap.set(deck, spread);
    wayfinding();
    return;
  }

  /* ================= SCROLL CHOREOGRAPHY ================= */
  const mm = gsap.matchMedia();

  /* ambient: the floating parallels bob, slowly, out of phase */
  $$('.hero__float img').forEach((img, i) => gsap.to(img, { y: i % 2 ? 14 : -14, rotation: i % 2 ? 3 : -3, duration: 3.6 + i * .7, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
  gsap.set('.hero__float--a', { rotation: -12 }); gsap.set('.hero__float--b', { rotation: 10 }); gsap.set('.hero__float--c', { rotation: -6 });

  /* HERO — the wordmark recedes, Hiro steps forward, the parallels drift off, then the stage goes dark */
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', scrub: 1, pin: true } })
    .to('.hero__type', { scale: .86, yPercent: -12, opacity: .0, ease: 'power1.in' }, 0)
    .to('.hero__hiro', { scale: 1.14, ease: 'none' }, 0)
    .to('.hero__halo', { scale: 1.5, opacity: 0, ease: 'none' }, 0)
    .to('.hero__sky', { scale: 1.12, yPercent: 4, ease: 'none' }, 0)
    .to('.hero__float--a', { xPercent: -160, yPercent: -80, opacity: 0, ease: 'power1.in' }, 0)
    .to('.hero__float--b', { xPercent: 160, yPercent: -120, opacity: 0, ease: 'power1.in' }, 0)
    .to('.hero__float--c', { xPercent: 120, yPercent: 60, opacity: 0, ease: 'power1.in' }, 0)
    .to('.hero__foot', { y: -40, opacity: 0, duration: .4, ease: 'power1.in' }, 0)
    .to('.hero__fade', { opacity: 1, duration: .35, ease: 'none' }, .65);

  /* 01 MISSION — the sentence lights word by word while the card rises into place */
  const pWords = $$('.about__lead .word');
  mm.add('(min-width: 768px)', () => {
    gsap.timeline({ scrollTrigger: { trigger: '.about', start: 'top top', end: '+=120%', scrub: .6, pin: true } })
      .to(pWords, { opacity: 1, stagger: .1, ease: 'none' })
      .fromTo('.about__card', { y: 120, rotation: 5, opacity: 0 }, { y: 0, rotation: -2, opacity: 1, duration: pWords.length * .06, ease: 'power2.out' }, 0)
      .to({}, { duration: .6 });
  });
  mm.add('(max-width: 767px)', () => {
    gsap.to(pWords, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.about__lead', start: 'top 80%', end: 'bottom 45%', scrub: .6 } });
    gsap.from('.about__card', { y: 80, rotation: 4, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.about__card', start: 'top 85%' } });
  });

  /* 02 DUALITY — Hiro, the seam passes, Hyro. One bio at a time. */
  gsap.set('.duality__img--hyro', { clipPath: 'polygon(108% 0,120% 0,112% 100%,100% 100%)' });
  gsap.timeline({ scrollTrigger: { trigger: '.duality', start: 'top top', end: '+=200%', scrub: .8, pin: '.duality__pin' } })
    .from('.duality__word > *', { yPercent: 100, opacity: 0, stagger: .05, duration: .5 })
    .from('.duality__bio--hiro', { y: 24, opacity: 0, duration: .4 }, '<.2')
    .fromTo('.duality__art', { scale: 1.15 }, { scale: 1, duration: 2.2, ease: 'none' }, 0)
    .to('.duality__bio--hiro', { y: -16, opacity: 0, duration: .25 }, .7)
    .to('.duality__img--hyro', { clipPath: 'polygon(-20% 0,100% 0,100% 100%,-8% 100%)', duration: 1.4, ease: 'power2.inOut' }, .7)
    .fromTo('.duality__seam', { left: '104%' }, { left: '-10%', duration: 1.4, ease: 'power2.inOut' }, .7)
    .to('.duality__swap .i', { yPercent: -40, opacity: 0, filter: 'blur(10px)', duration: .3 }, 1.25)
    .fromTo('.duality__swap .y', { yPercent: 40, opacity: 0, filter: 'blur(10px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: .3 }, 1.3)
    .to('.duality__word', { textShadow: '0 0 60px rgba(255,30,50,.95), 0 10px 60px rgba(0,0,0,.6)', duration: .3 }, 1.3)
    .fromTo('.duality__bio--hyro', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }, 1.7);

  /* 03 FILM — the heading leaves first, then the frame opens to full bleed */
  gsap.timeline({ scrollTrigger: { trigger: '.film', start: 'top top', end: '+=150%', scrub: 1, pin: '.film__pin' } })
    .to('.film__head', { y: -50, opacity: 0, duration: .3, ease: 'power1.in' }, .05)
    .to('.film__frame', { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.inOut' }, 0)
    .fromTo('.film__frame video', { scale: 1.2 }, { scale: 1, duration: 1, ease: 'power2.inOut' }, 0)
    .to('.film__sound', { opacity: 1, duration: .15 }, .95)
    .to({}, { duration: .5 });
  gsap.from('.film__frame', { y: 80, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.film', start: 'top 80%' } });

  /* 04 WORLDS — horizontal flight; the counter says which world */
  const wCount = $('.worlds__count b');
  mm.add('(min-width: 768px)', () => {
    const track = $('.worlds__track');
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.worlds', start: 'top top', end: () => '+=' + dist(), scrub: 1, pin: '.worlds__pin', invalidateOnRefresh: true } });
    gsap.to('.worlds__sky', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.worlds', start: 'top top', end: () => '+=' + dist(), scrub: true } });
    $$('.world').forEach(w => {
      gsap.fromTo(w.querySelector('.planet'), { scale: .55, rotate: -25, filter: 'brightness(.4)' }, { scale: 1, rotate: 0, filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: w, containerAnimation: tween, start: 'left 105%', end: 'left 45%', scrub: true } });
      gsap.from(w.querySelector('.world__meta'), { y: 48, opacity: 0, ease: 'none', scrollTrigger: { trigger: w, containerAnimation: tween, start: 'left 85%', end: 'left 55%', scrub: true } });
      ScrollTrigger.create({ trigger: w, containerAnimation: tween, start: 'left 60%', end: 'right 60%', onToggle: s => s.isActive && (wCount.textContent = w.querySelector('.world__n').textContent) });
    });
  });
  mm.add('(max-width: 767px)', () => {
    $$('.world').forEach(w => gsap.from(w.querySelector('.planet'), { scale: .6, rotate: -30, ease: 'none', scrollTrigger: { trigger: w, start: 'top 95%', end: 'top 45%', scrub: true } }));
  });

  /* 05 CAST — scroll deals the characters; list, portrait and bio stay in lockstep */
  const castData = [
    ['Hiro', 'A genetically engineered hero, created to save humanity by collecting ten magical rings from ten worlds.'],
    ['Hyro', 'No friend of Hiro, whose body he now inhabits. He seeks the Paragon Aura and raises an army to take it.'],
    ['Alora', 'A thief and mercenary, pure and simple. She will help or hurt Hiro, if the price is right.'],
    ['Goth Holly', 'A fragile yet resilient guide and healer, bearing others’ pain in a world steeped in suffering.'],
    ['Black Obsidian', 'Ruler of her world, given wings with eyes so she is always on guard. The eyes watch her, too.'],
    ['Techno Gaze', 'A hovering fusion of AI and weaponry. Its vision incinerates cities with a thought.'],
    ['Morgana Grimfeather', 'As beautiful as she is dangerous. She will stop Hiro at any cost — but what is she afraid of?'],
    ['Kong', 'Once an ape, now a mutated experiment from Diasos. Kong will rule them all.']
  ];
  const cImgs = $$('.cast__img'), cItems = $$('.cast__list li'), cName = $('.cast__name'), cDesc = $('.cast__desc'), cCount = $('.cast__count b');
  let cur = 0, z = 2;
  const showCast = i => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1; cur = i;
    cItems.forEach((li, k) => { li.classList.toggle('is-active', k === i); li.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    const img = cImgs[i]; img.style.zIndex = ++z;
    gsap.fromTo(img, { clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', scale: 1.15 }, { clipPath: 'inset(0% 0 0% 0)', scale: 1, duration: 1, ease: 'expo.out', overwrite: true });
    cCount.textContent = String(i + 1).padStart(2, '0');
    gsap.timeline().to([cName, cDesc], { y: -12, opacity: 0, duration: .18, stagger: .03 })
      .add(() => { cName.textContent = castData[i][0]; cDesc.textContent = castData[i][1]; })
      .fromTo([cName, cDesc], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'expo.out' });
  };
  let castST = null;
  mm.add('(min-width: 1025px)', () => {
    castST = ScrollTrigger.create({ trigger: '.cast', start: 'top top', end: '+=' + castData.length * 38 + '%', pin: '.cast__pin', scrub: true,
      onUpdate: s => showCast(Math.min(castData.length - 1, Math.floor(s.progress * castData.length))) });
    return () => { castST = null; };
  });
  cItems.forEach((li, i) => {
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const go = () => castST ? scrollTo(castST.start + (castST.end - castST.start) * ((i + .5) / castData.length)) : showCast(i);
    li.addEventListener('click', go);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  gsap.from('.cast__frame', { y: 100, rotate: 3, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.cast', start: 'top 70%' } });

  /* 06 DOUBLE HELIX — beat 1: one stack rises out of the dark.
                       beat 2: it fans into a row in depth.
                       beat 3: the offer arrives in its own row below. */
  gsap.timeline({ scrollTrigger: { trigger: '.helix', start: 'top top', end: '+=200%', scrub: 1, pin: '.helix__pin', invalidateOnRefresh: true } })
    .fromTo('.helix__head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .4 }, 0)
    .fromTo(deck, { x: i => (i - mid) * 3, y: 0, z: -600, rotationY: -30, rotationX: 4, scale: .4, opacity: 0 },
      { x: i => (i - mid) * 3, z: 0, scale: 1, opacity: 1, stagger: .04, duration: .7, ease: 'power3.out' }, .1)
    .to(deck, { x: spread.x, z: spread.z, duration: 1.1, ease: 'power2.inOut' }, 1)
    .fromTo('.helix__foot > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: .4 }, 2)
    .to({}, { duration: .5 });
  if (fine) deck.forEach(card => {
    card.addEventListener('pointerenter', () => gsap.to(card, { y: -22, duration: .45, ease: 'power3.out' }));
    card.addEventListener('pointerleave', () => gsap.to(card, { y: 0, duration: .6, ease: 'power3.out' }));
  });

  /* 07 REEL — frames unfold */
  $$('.reel__item').forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(14% 14% 14% 14% round 24px)', y: 48 }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 60%', scrub: true } });
  });

  /* 08 BOUNTY — the pot counts up, the one-of-one turns to face you */
  const countEl = $('.count'), to = +countEl.dataset.to, money = { v: 0 };
  ScrollTrigger.create({ trigger: '.bounty', start: 'top 65%', once: true, onEnter: () => {
    gsap.to(money, { v: to, duration: 2.4, ease: 'expo.out', onUpdate: () => countEl.textContent = Math.round(money.v).toLocaleString('en-US') });
    gsap.from('.bounty__list li', { x: -32, opacity: 0, stagger: .07, duration: 1, ease: 'expo.out', delay: .3 });
  } });
  gsap.from('.bounty__card', { rotateY: -70, rotateZ: 6, y: 100, opacity: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.bounty', start: 'top 60%' } });

  /* 09 MUSIC — the quote lights up */
  gsap.to('.music__quote .word', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.music', start: 'top 70%', end: 'center 45%', scrub: .6 } });

  /* 10 COLLABS */
  gsap.from('.collabs__logos img', { y: 24, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.collabs__logos', start: 'top 85%' } });
  gsap.fromTo('.collabs__photo img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.collabs__photo', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* 11 FINALE — the crew rises as silhouettes, then the lights come up */
  const crew = $$('.finale__crew img');
  gsap.timeline({ scrollTrigger: { trigger: '.finale', start: 'top top', end: '+=90%', scrub: 1, pin: '.finale__pin' } })
    .fromTo(crew, { yPercent: 45, filter: 'brightness(0) saturate(0)' }, { yPercent: 0, stagger: { each: .06, from: 'center' }, duration: .8, ease: 'power2.out' }, 0)
    .fromTo('.finale__title .char', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .03, duration: .5, ease: 'power3.out' }, .1)
    .fromTo('.finale__wrap .btn', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, .5)
    .to(crew, { filter: 'brightness(1) saturate(1)', stagger: { each: .06, from: 'center' }, duration: .6, ease: 'none' }, .7)
    .fromTo('.finale__glow', { opacity: .3 }, { opacity: 1, duration: .8, ease: 'none' }, .6);

  /* headings outside pinned scenes rise once */
  $$('.reel .h2, .collabs .h2').forEach(h => gsap.from(h, { y: 64, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));

  wayfinding();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
