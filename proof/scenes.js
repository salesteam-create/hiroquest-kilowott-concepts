/* HiROQUEST · scenes 03 to 12
   Same engine as the opening: Hiro is frame animation drawn to canvas, the worlds are painted layers
   that move live, and every scene ends on something you can own. */
window.HQ_SCENES = () => {
  const { $, $$, gsap, small, reduce, DPR, F, say, LINES, PRODUCTS, renderCart, setProg, load } = window.HQ;

  /* ---------- lines, products ---------- */
  Object.assign(LINES, {
    helix: ['Double Helix er her. Sikre deg ditt eksemplar før det er borte!', "Double Helix is here. Grab your copy before it's gone!"],
    duality: ['Hyro… Han ser ut som meg. Men han er ikke meg.', "Hyro… He looks like me. But he isn't me."],
    worlds: ['Hold deg fast! Neste verden, her kommer vi!', 'Hold on tight! Next world, here we come!'],
    cast: ['Venner og fiender. Velg med omhu.', 'Friends and foes. Choose wisely.'],
    chase: ['Bare én av disse finnes i hele verden.', 'Only one of these exists in the whole world.'],
    bounty: ['Et nytt oppdrag venter. Tør du?', 'A new quest awaits. Do you dare?'],
    music: ['Skru opp lyden! Dette er kampsangen min.', 'Turn it up! This is my battle anthem.'],
    genesis: ['Det var her alt begynte.', 'This is where it all began.'],
    finale: ['Takk for at du ble med. Eventyret fortsetter. Ha det!', 'Thanks for joining. The quest continues. See you!']
  });
  const P = 'https://hiroquest.com/product/';
  const MERCH = {
    'hoodie-hiro': { name: 'Hiro portrait hoodie', price: 75, img: 'img/p-hoodie-hiro.webp', note: 'HiROQUEST x DIM MAK · promo card included', url: P + 'hiroquest-x-dim-mak-anime-expo-t-hoodie-hiro-copy' },
    'hoodie-hyro': { name: 'Hyro portrait hoodie', price: 75, img: 'img/p-hoodie-hyro.webp', note: 'HiROQUEST x DIM MAK · promo card included', url: P + 'hiroquest-x-dim-mak-anime-expo-t-hoodie-hyro' },
    'tee-hiro': { name: 'Hiro metal tee', price: 38, img: 'img/p-tee-hiro.webp', note: 'HiROQUEST x DIM MAK', url: 'https://hiroquest.com/products' },
    'tee-hyro': { name: 'Hyro metal tee', price: 38, img: 'img/p-tee-hyro.webp', note: 'HiROQUEST x DIM MAK', url: P + 'hiroquest-x-dim-mak-anime-expo-t-shirt-hyro' },
    clock: { name: 'Vinyl clock', price: 40, img: 'img/p-clock.webp', note: 'HiROQUEST album clock', url: P + 'hiroquest-vinyl-clock' },
    magnet: { name: 'Mystery fridge magnet', price: 5, img: 'img/p-magnet.webp', note: '1 of 10 designs', url: P + 'hiroquest-fridge-magnet' }
  };
  Object.entries(MERCH).forEach(([k, m]) => PRODUCTS[k] = { ...m, max: 5 });
  PRODUCTS.box.img = 'img/p-dh-box.webp';
  renderCart();

  /* ---------- frame clips: loaded when their scene gets close ---------- */
  const seq = (name, n) => Array.from({ length: n }, (_, i) => `hiro/${name}/${String(i).padStart(3, '0')}.webp`);
  const clips = {};
  const getClip = name => clips[name] || (clips[name] = { name, m: F[name], frames: [], p: null });
  const loadClip = c => c.p || (c.p = Promise.all(seq(c.name, c.m.n).map(load)).then(f => { c.frames = f; }));
  const players = [];
  const player = cv => {
    const c = getClip(cv.dataset.clip);
    const pl = { cv, c, ctx: cv.getContext('2d'), i: 0, on: false, loop: cv.hasAttribute('data-loop'), flip: cv.hasAttribute('data-flip') };
    pl.draw = i => {
      pl.i = i; const img = c.frames[i];
      if (!img || !img.naturalWidth) return;
      pl.ctx.setTransform(pl.flip ? -1 : 1, 0, 0, 1, pl.flip ? cv.width : 0, 0);
      pl.ctx.clearRect(0, 0, cv.width, cv.height); pl.ctx.drawImage(img, 0, 0, cv.width, cv.height);
    };
    pl.size = hPx => {
      const w = hPx * c.m.w / c.m.h;
      cv.style.width = w + 'px'; cv.style.height = hPx + 'px'; cv.width = Math.round(w * DPR); cv.height = Math.round(hPx * DPR);
      pl.draw(pl.i);
    };
    players.push(pl);
    return pl;
  };
  // one clock for every looping clip, 12 frames a second like hand-drawn anime on twos
  let last = 0;
  const tick = t => {
    if (t - last > 83) { last = t; players.forEach(p => { if (p.on && p.loop && p.c.frames.length && !reduce) p.draw((p.i + 1) % p.c.m.n); }); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* ---------- particles (dust, sparks, leaves, fireflies) ---------- */
  const particles = (cv, o) => {
    const c = cv.getContext('2d'); let W, H, on = false, P = [];
    const size = () => { W = cv.width = cv.clientWidth * DPR; H = cv.height = cv.clientHeight * DPR; };
    const spawn = (x, y) => ({ x: x ?? Math.random(), y: y ?? (o.rise ? 1 + Math.random() * .2 : Math.random()), r: o.r[0] + Math.random() * (o.r[1] - o.r[0]), s: .4 + Math.random(), p: Math.random() * 6, life: 1 });
    for (let i = 0; i < o.n; i++) P.push(spawn(undefined, Math.random()));
    const frame = () => {
      if (!on) return;
      c.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        p.p += .02;
        if (o.rise) { p.y -= .0022 * p.s; p.x += Math.sin(p.p) * .0006; p.life -= .004 * p.s; if (p.y < .2 || p.life <= 0) P[i] = spawn(o.x0 + (Math.random() - .5) * o.xw, 1.02); }
        else if (o.blow) { p.x += .0012 * p.s; p.y += .0006 * p.s + Math.sin(p.p) * .0005; if (p.x > 1.05 || p.y > 1.05) P[i] = spawn(-.05, Math.random() * .7); }
        else { p.x += Math.sin(p.p * .7) * .0005; p.y += Math.cos(p.p * .5) * .0004 - .0001; if (p.y < -.05) p.y = 1.05; }
        const a = o.blink ? (Math.sin(p.p * 2) * .5 + .5) : (o.rise ? Math.max(0, p.life) : .8);
        c.globalAlpha = a; c.fillStyle = o.color;
        if (o.glow) { c.shadowBlur = 12 * DPR; c.shadowColor = o.color; }
        c.beginPath();
        if (o.blow) c.ellipse(p.x * W, p.y * H, p.r * 2.4 * DPR, p.r * DPR, p.p, 0, 7); else c.arc(p.x * W, p.y * H, p.r * DPR, 0, 7);
        c.fill();
      });
      requestAnimationFrame(frame);
    };
    addEventListener('resize', size);
    return {
      start() { if (on || reduce) return; size(); on = true; frame(); }, stop() { on = false; },
      burst(x, n) { for (let i = 0; i < n; i++) P.push(spawn(x + (Math.random() - .5) * .05, .86)); P.splice(0, Math.max(0, P.length - o.n * 3)); }
    };
  };

  /* ---------- cover boxes: a painting that fills the screen, with things placed on it in % ---------- */
  const covers = $$('.cover');
  const fitCovers = () => covers.forEach(b => {
    const ar = +b.dataset.ar, W = innerWidth, H = innerHeight;
    const w = Math.max(W, H * ar), h = w / ar;
    Object.assign(b.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' });
  });

  /* ---------- 3D card helper ---------- */
  const tiltCard = card => {
    const inn = $('.card__in', card), pop = $('.card__pop', card);
    card.addEventListener('pointerenter', () => { card.classList.add('is-hover'); });
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inn.style.setProperty('--ry', (x - .5) * 30 + 'deg'); inn.style.setProperty('--rx', (.5 - y) * 26 + 'deg');
      card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%'); card.style.setProperty('--fx', x * 100 + '%'); card.style.setProperty('--fy', y * 100 + '%');
      if (pop) pop.style.transform = `translateZ(70px) scale(.94) translate(${(x - .5) * -12}px,${(y - .5) * -12}px)`;
    });
    card.addEventListener('pointerleave', () => { card.classList.remove('is-hover'); inn.style.setProperty('--ry', '0deg'); inn.style.setProperty('--rx', '0deg'); if (pop) pop.style.transform = ''; });
  };
  // product tiles (box, merch, Genesis): same tilt and glare as the cards
  const tiltTile = el => {
    const inn = $('.ptile__in', el);
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inn.style.transform = `rotateY(${(x - .5) * 26}deg) rotateX(${(.5 - y) * 22}deg) translateZ(20px)`;
      el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); el.classList.add('is-hover');
    });
    el.addEventListener('pointerleave', () => { inn.style.transform = ''; el.classList.remove('is-hover'); });
  };
  const cardHTML = (base, pop, alt) => `<div class="card__float"><div class="card__in"><img class="card__base" src="${base}" alt="${alt}" loading="lazy" draggable="false">${pop ? `<img class="card__pop" src="${pop}" alt="" loading="lazy" draggable="false">` : ''}<div class="card__foil"></div><div class="card__glare"></div></div></div>`;

  /* ---------- scene 03: Double Helix buy panel ---------- */
  const orbit = $('#s3orbit');
  for (let i = 0; i < 12; i++) { const im = document.createElement('img'); im.src = 'img/pack.webp'; im.alt = ''; im.loading = 'lazy'; orbit.appendChild(im); }
  const packs = $$('img', orbit), lent = $$('.s3box__lent span');
  tiltTile($('#boxTile')); tiltTile($('.gen__case'));
  const OPT = { box: ['box', 'Add the box to cart · $180'], case: ['case', 'Add the case to cart · $1,800'], blister: [null, 'Blister pre-order opens in December'] };
  $$('.opt').forEach(b => b.addEventListener('click', () => {
    $$('.opt').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
    const [k, label] = OPT[b.dataset.opt], btn = $('#buyBtn');
    btn.textContent = label; btn.disabled = !k; if (k) btn.dataset.add = k; else delete btn.dataset.add;
  }));

  /* ---------- scene 05: ten worlds ---------- */
  const WORLDS = [
    ['Astrals', 'Celestial rulers, worshipped by the near-numberless Kult.', '#b065ff', ''],
    ['Taurobons', 'A robot world where three machines learned to think.', '#ffb03a', ''],
    ['Bloodlins', 'Home of the Bloodlins, like the many-coloured Aurora Glitterwing.', '#ff2d55', 'bloodlins'],
    ['Diasos', 'Where the mutant virus got out. Kong will rule them all.', '#56ff9a', ''],
    ['Grembolds', 'Their ring is one of the ten Hiro must take.', '#ff6a2b', 'grembold'],
    ['Gravitons', 'A faction world with its own ring and its own keeper.', '#7ad7ff', ''],
    ['OIO', 'The ring that turned Nexus into something more.', '#00e1ff', 'oio'],
    ['Extant', 'Every ring taken costs Hiro a little more of himself.', '#d4ff3a', 'extant'],
    ['Protea', 'A world of its own faction, waiting for Hiro’s arrival.', '#ff5ccf', 'protea'],
    ['Shamasaya', 'Ten worlds in. Is it still Hiro collecting the rings?', '#ffd36b', 'shamasaya']
  ];
  const track = $('#s5track');
  WORLDS.forEach(([n, t, glow], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'world'; b.style.setProperty('--glow', glow); b.style.setProperty('--tex', `url(../assets/media/world-texture-${String(i + 2).padStart(2, '0')}.jpg)`);
    b.style.setProperty('--i', i);
    b.innerHTML = `<span class="world__p"></span><span class="world__n">${String(i + 1).padStart(2, '0')}</span><span class="world__name">${n}</span>`;
    b.setAttribute('aria-label', `World ${i + 1}: ${n}`);
    b.addEventListener('click', () => openWorld(i));
    track.appendChild(b);
  });
  const wp = $('#worldpop');
  const openWorld = i => {
    const [n, t, glow, slug] = WORLDS[i];
    $('#wpN').textContent = `World ${String(i + 1).padStart(2, '0')} of 10`; $('#wpName').textContent = n; $('#wpText').textContent = t;
    $('#wpLink').href = slug ? `https://hiroquest.com/worlds/${slug}` : 'https://hiroquest.com/cards';
    $('#wpLink').textContent = slug ? `Explore ${n} and its cards` : 'See the cards from this world';
    wp.style.setProperty('--glow', glow); wp.hidden = false;
    gsap.fromTo(wp, { autoAlpha: 0, y: 20, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .35, ease: 'power3.out' });
    $('.x', wp).focus();
  };
  $('.x', wp).addEventListener('click', () => { wp.hidden = true; });

  /* ---------- scene 06: the crew ---------- */
  const CREW = [
    ['Hiro', 'hiro', 'A genetically engineered hero, created to save humanity by collecting ten magical rings.'],
    ['Hyro', 'hyro', 'Hiro’s reflection. He grows stronger with every ring Hiro takes.'],
    ['Alora', 'alora', 'A thief and mercenary. She will help or hurt Hiro, if the price is right.'],
    ['Goth Holly', 'gothholly', 'A fragile yet resilient healer, bearing others’ pain.'],
    ['Black Obsidian', 'obsidian', 'Ruler of her world, given wings with eyes so she is always on guard.'],
    ['Techno Gaze', 'techno', 'A hovering fusion of AI and weaponry. Its vision burns cities.'],
    ['Morgana Grimfeather', 'morgana', 'As beautiful as she is dangerous. What is she afraid of?'],
    ['Kong', 'kong', 'Once an ape, now a mutated experiment from Diasos.']
  ];
  const crewEl = $('#crew');
  const crewCards = CREW.map(([n, k, d]) => {
    const el = document.createElement('div');
    el.className = 'card crewcard'; el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${n}. Flip the card`);
    el.innerHTML = cardHTML(`cards/${k}.webp`, `cards/${k}-pop.webp`, n).replace('<div class="card__glare"></div></div>', `<div class="card__glare"></div><div class="card__back"><b>${n}</b><p>${d}</p><small>In Double Helix packs</small></div></div>`) + `<span class="card__tag">${n}</span>`;
    const flip = () => el.classList.toggle('is-flipped');
    el.addEventListener('click', flip); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    crewEl.appendChild(el); tiltCard(el);
    return el;
  });
  const crewPose = () => {
    const sm = small(), n = crewCards.length;
    const cw = sm ? Math.min(innerWidth * .3, 140) : Math.min(innerWidth * .1, 170, innerHeight * .26);
    crewCards.forEach(c => c.style.setProperty('--cw', cw + 'px'));
    return crewCards.map((c, i) => {
      if (sm) { const row = i >> 2, col = i % 4; return { x: (col - 1.5) * cw * .72, y: innerHeight * (-.22 + row * .2), z: row ? -40 : 0, rotation: (col - 1.5) * 4, scale: .82 }; }
      const k = i - (n - 1) / 2;
      const row = i >> 2, col = i % 4; return { x: -innerWidth * .17 + (col - 1.5) * cw * 1.02 + row * cw * .3, y: (row - .5) * cw * 1.25 + innerHeight * .02, z: row ? -60 : 40, rotation: (col - 1.5) * 3, scale: row ? .9 : 1 };
    });
  };

  /* ---------- scene 07: chase cards on pedestals ---------- */
  const CHASE = [
    ['cards/p-orange.webp', 'Orange /25', '1 in 22 packs', 33.7],
    ['cards/p-purple.webp', 'Purple /10', '1 in 55 packs', 41.6],
    ['cards/p-gold.webp', 'Steve Aoki 1 of 1', '1 in 120,000 packs', 50],
    ['cards/p-black.webp', 'Black 1/1', '1 in 273 packs', 58.4],
    ['cards/hyro.webp', 'Autographs', '1 in 258 packs', 66.3]
  ];
  const peds = $('#peds');
  const chaseCards = CHASE.map(([img, n, odds], i) => {
    const ped = document.createElement('div'); ped.className = 'ped' + (i === 2 ? ' ped--top' : '');
    const el = document.createElement('div');
    el.className = 'card chase'; el.tabIndex = 0;
    el.innerHTML = cardHTML(img, null, n) + `<span class="card__tag">${n} · ${odds}</span>`;
    ped.innerHTML = `<span class="ped__beam"></span><span class="ped__base"></span><b>${n}</b><small>${odds}</small>`;
    ped.prepend(el); peds.appendChild(ped); tiltCard(el);
    return ped;
  });

  /* ---------- scene 08: bounty posters ---------- */
  const POSTERS = [
    ['cards/p-gold.webp', 'Aoki One of One', 30000],
    ['', 'Grembolds + Extant signed autos', 12000],
    ['cards/hiro.webp', 'Hiro base · B01K', 10000],
    ['', 'Hiro chibi · C01K', 7000],
    ['cards/hyro.webp', 'Hyro rare · R02K', 5000],
    ['', '121 more cards', null]
  ];
  const postersEl = $('#posters');
  const posters = POSTERS.map(([img, n, v]) => {
    const el = document.createElement('a');
    el.className = 'poster'; el.href = 'https://hiroquest.com/bounty';
    el.innerHTML = `<small>Wanted</small><span class="poster__img">${img ? `<img src="${img}" alt="" loading="lazy">` : '<i>?</i>'}</span><b>${n}</b><em>${v ? '$' + v.toLocaleString('en-US') : 'See the list'}</em>`;
    postersEl.appendChild(el);
    return el;
  });

  /* ---------- scene 09: merch rail + music ---------- */
  const rail = $('#rail');
  const merchEls = Object.entries(MERCH).map(([k, m], i) => {
    const el = document.createElement('div');
    el.className = 'merch ptile';
    el.innerHTML = `<div class="ptile__in"><img src="${m.img}" alt="${m.name}" loading="lazy"><div class="ptile__glare"></div></div><b>${m.name}</b><span>$${m.price}</span><button type="button" class="merch__add" data-add="${k}" aria-label="Add ${m.name} to cart">Add to cart</button>`;
    rail.appendChild(el); tiltTile(el);
    return el;
  });
  const lights = $('#lights');
  for (let i = 0; i < 70; i++) {
    const d = document.createElement('i');
    d.style.left = Math.random() * 100 + '%'; d.style.top = 48 + Math.random() * 42 + '%';
    d.style.setProperty('--c', ['#ffd36b', '#ff5ccf', '#3ddcff', '#ffffff'][i % 4]); d.style.animationDelay = Math.random() * -4 + 's';
    lights.appendChild(d);
  }
  let music = null, an = null, raf9 = 0;
  const playBtn = $('#playBtn');
  playBtn.addEventListener('click', () => {
    if (!music) {
      music = new Audio('../assets/media/asset-video.mp4'); music.loop = true;
      try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(music); an = ac.createAnalyser(); an.fftSize = 64; src.connect(an); an.connect(ac.destination); music._ac = ac; } catch {}
    }
    const on = music.paused;
    if (on) { music._ac?.resume(); music.play().catch(() => {}); pulse(); } else { music.pause(); cancelAnimationFrame(raf9); lights.style.setProperty('--beat', 0); }
    playBtn.setAttribute('aria-pressed', on); $('span', playBtn).textContent = on ? 'Pause the trailer track' : 'Play the trailer track';
  });
  const buf = new Uint8Array(32);
  const pulse = () => { if (an) { an.getByteFrequencyData(buf); lights.style.setProperty('--beat', (buf[2] + buf[3]) / 510); } raf9 = requestAnimationFrame(pulse); };

  /* ---------- scene 10: lanterns ---------- */
  const lan = $('.lanterns');
  [[18, 22], [31, 12], [44, 30], [57, 18], [70, 26], [83, 14]].forEach(([x, y], i) => { const l = document.createElement('i'); l.style.left = x + '%'; l.style.top = y + '%'; l.style.animationDelay = i * -.7 + 's'; lan.appendChild(l); });

  /* ---------- scene 11: fire, sign-up ---------- */
  const sparks = particles($('#sparks'), { n: 40, r: [.8, 2.2], color: '#ffb347', rise: true, glow: true, x0: .5, xw: .06 });
  $('#fire').addEventListener('click', () => sparks.burst(.5, 40));
  $('#news').addEventListener('submit', e => { e.preventDefault(); $('#newsMsg').textContent = 'Thanks! In the build this joins the HiROQUEST mailing list.'; e.target.reset(); });

  /* ambient particle layers */
  const motes = particles($('.s7 .motes'), { n: 50, r: [.6, 1.8], color: '#ffe7a8', glow: true });
  const leaves = particles($('.s8 .leaves'), { n: 14, r: [2, 4], color: '#d9822b', blow: true });
  const flies = particles($('.s12 .flies'), { n: 40, r: [1, 2.2], color: '#d8ff7a', glow: true, blink: true });

  /* ---------- layout ---------- */
  const pl = {};
  $$('canvas[data-clip]').forEach(cv => { pl[cv.dataset.clip] = player(cv); });
  const H = innerHeight;
  const SIZE = { // height of each Hiro clip on screen, as a share of the viewport height
    kneel: [.44, .3], ykneel: [.44, .3], fly: [.34, .2],
    point: [.66, .4], music: [.7, .42], walk: [.5, .3], wave: [.6, .36], away: [.62, .4]
  };
  const layout = () => {
    fitCovers();
    Object.entries(pl).forEach(([k, p]) => p.size(innerHeight * SIZE[k][small() ? 1 : 0]));
  };

  /* ---------- scroll choreography ---------- */
  const scene = (sel, len, build, opts = {}) => {
    const sec = $(sel), line = sec.dataset.line, mine = $$('canvas[data-clip]', sec).map(c => pl[c.dataset.clip]);
    // start loading this scene's animation a screen and a half before it arrives
    ScrollTrigger.create({ trigger: sec, start: 'top bottom+=150%', once: true, onEnter: () => mine.forEach(p => loadClip(p.c).then(() => p.draw(p.loop ? 0 : 0))) });
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    build(tl, sec);
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: '+=' + len + '%', pin: true, scrub: reduce ? true : .6, animation: tl,
      onToggle: s => { mine.forEach(p => p.on = s.isActive); opts.toggle?.(s.isActive); if (s.isActive) setProg(String($$('.s1, .s2, .sc').indexOf(sec) + 1).padStart(2, '0'), sec.dataset.name); },
      onUpdate: s => { if (line && s.progress > .12) say(line); opts.update?.(s.progress); }
    });
  };
  const scrubClip = (tl, p, at, dur) => { const o = { f: 0 }; tl.to(o, { f: () => p.c.m.n - 1, duration: dur, onUpdate: () => p.draw(Math.round(o.f)) }, at); };
  const copyIn = (tl, sel, at) => tl.from(sel + ' > *', { y: 36, autoAlpha: 0, stagger: .03, duration: .12, ease: 'power2.out' }, at);

  layout();

  // product stage: products float up through the sky, clouds and light drift at their own depth
  const prParallax = (tl, sec) => {
    tl.fromTo($$('.prbg__clouds img', sec), { y: () => innerHeight * .25 }, { y: () => -innerHeight * .15, duration: 1 }, 0)
      .fromTo($('.prbg__rays', sec), { rotation: -8 }, { rotation: 8, duration: 1 }, 0);
  };
  const panelIn = (tl, sel, at) => { tl.from(sel, { autoAlpha: 0, x: 60, duration: .08, ease: 'power2.out' }, at); copyIn(tl, sel, at + .02); };

  // 03 Hiro and Hyro (story): Hiro touches the water, the reflection turns into Hyro
  scene('.s4', 180, tl => {
    scrubClip(tl, pl.kneel, .04, .45);
    tl.fromTo('#water .hyro', { autoAlpha: .15, filter: 'saturate(.2) brightness(1.2)' }, { autoAlpha: .9, filter: 'saturate(1) brightness(.95)', duration: .35 }, .3)
      .to('#ripple feDisplacementMap', { attr: { scale: 22 }, duration: .2 }, .2)
      .to('#ripple feDisplacementMap', { attr: { scale: 8 }, duration: .3 }, .5);
    copyIn(tl, '.s4copy', .5);
  });
  if (!reduce) gsap.to('#ripple feTurbulence', { attr: { baseFrequency: '0.011 0.12' }, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  $('#water').closest('.sc__stage').addEventListener('pointermove', e => {
    if (e.clientY < innerHeight * .55) return;
    gsap.fromTo('#ripple feDisplacementMap', { attr: { scale: 30 } }, { attr: { scale: 8 }, duration: 1.4, ease: 'power2.out', overwrite: true });
  });

  // 04 Double Helix (product): the box rises, packs spiral out, the buy panel arrives
  scene('.s3', 200, (tl, sec) => {
    prParallax(tl, sec);
    tl.from('#s3box', { y: () => innerHeight * .45, scale: .7, rotation: -6, autoAlpha: 0, duration: .2, ease: 'power3.out' }, .02)
      .to('.s3box__img', { rotationY: 16, duration: .3 }, .22)
      .to('.s3box__img', { rotationY: -16, duration: .3 }, .52);
    packs.forEach((im, i) => {
      const a = i / 12 * Math.PI * 2;
      tl.fromTo(im, { x: 0, y: 0, scale: .3, autoAlpha: 0, rotation: 0 },
        { x: () => Math.cos(a) * Math.min(innerWidth * .17, 260), y: () => Math.sin(a) * Math.min(innerHeight * .3, 250), scale: 1, autoAlpha: 1, rotation: (i % 2 ? 1 : -1) * 18, duration: .22, ease: 'power2.out' }, .2 + i * .012);
    });
    tl.to(orbit, { rotation: 50, duration: .6 }, .4);
    panelIn(tl, '#buy', .12);
  }, { update: p => { const k = p < .38 ? 0 : p < .62 ? 1 : 2; lent.forEach((l, i) => l.classList.toggle('is-on', i === k)); $('#s3box').style.setProperty('--shine', (p * 300 % 200 - 50) + '%'); } });

  // 05 Ten worlds (story): vertical scroll flies the camera sideways past every world
  const trackW = () => track.scrollWidth - innerWidth * .55;
  scene('.s5', 440, tl => {
    tl.to(track, { x: () => -trackW(), duration: 1 }, 0)
      .to('#s5far', { x: () => -innerWidth * .9, duration: 1 }, 0)
      .to('#s5grass', { x: () => -innerWidth * 1.8, duration: 1 }, 0)
      .to('.s5sky', { backgroundPosition: '0% 100%', duration: 1 }, 0)
      .to('.s5copy', { autoAlpha: 0, y: -30, duration: .06 }, .12);
  }, { update: p => { $('#s5n').textContent = String(Math.min(10, 1 + Math.floor(p * 10))).padStart(2, '0'); gsap.to('.hiro--fly', { rotation: (p * 400 % 2 > 1 ? -1 : 1) * 2, y: Math.sin(p * 40) * 10, duration: .6, overwrite: 'auto' }); } });

  // 06 The crew (product): eight cards fly in at different depths
  scene('.s6', 200, (tl, sec) => {
    prParallax(tl, sec);
    crewCards.forEach((c, i) => {
      tl.fromTo(c, { x: () => (i % 2 ? 1 : -1) * innerWidth * .6, y: () => (i - 4) * 40 + innerHeight * .4, z: 400, rotation: (i % 2 ? 40 : -40), rotationY: 60, opacity: 0, scale: 1.3 },
        { x: () => crewPose()[i].x, y: () => crewPose()[i].y, z: () => crewPose()[i].z, rotation: () => crewPose()[i].rotation, rotationY: 0, opacity: 1, scale: () => crewPose()[i].scale, duration: .24, ease: 'power3.out' }, .04 + i * .03);
    });
    tl.to('#crew', { y: () => -innerHeight * .05, duration: .6 }, .4);
    panelIn(tl, '.s6 .prcopy', .2);
  }, { update: p => crewCards.forEach(c => c.classList.toggle('is-live', p > .3)) });

  // 07 Bounty board (story): posters swing in, the prize total counts up
  const bounty = { v: 0 };
  scene('.s8', 180, tl => {
    tl.from('#board', { y: () => -innerHeight, rotation: -6, duration: .18, ease: 'bounce.out' }, 0);
    posters.forEach((p, i) => tl.fromTo(p, { rotation: (i % 2 ? 1 : -1) * 70, y: -80, autoAlpha: 0 }, { rotation: [-1.8, 1.5, -.6, 2, -1.2, .8][i], y: 0, autoAlpha: 1, duration: .1, ease: 'back.out(2)', immediateRender: true }, .16 + i * .05));
    tl.to(bounty, { v: 273011, duration: .4, ease: 'power2.out', onUpdate: () => { $('#bountyN').textContent = Math.round(bounty.v).toLocaleString('en-US'); } }, .16)
      .from('.s8 .hiro', { x: () => -innerWidth * .3, autoAlpha: 0, duration: .14, ease: 'power2.out' }, .02);
    copyIn(tl, '.s8copy', .3);
  }, { toggle: on => on ? leaves.start() : leaves.stop() });

  // 08 The chase (product): the rarest cards rise onto beams of light, rarest last
  scene('.s7', 200, (tl, sec) => {
    prParallax(tl, sec);
    [3, 0, 4, 1, 2].forEach((i, k) => tl.fromTo(chaseCards[i], { y: () => innerHeight * .5, opacity: 0 }, { y: 0, opacity: 1, duration: .14, ease: 'power3.out', onStart: () => chaseCards[i].classList.add('is-lit'), onReverseComplete: () => chaseCards[i].classList.remove('is-lit') }, .04 + k * .06));
    panelIn(tl, '.s7copy', .3);
  }, { toggle: on => on ? motes.start() : motes.stop(), update: p => $$('.chase').forEach(c => c.classList.toggle('is-live', p > .35)) });

  // 09 Sound (story): the sun goes down, city lights come on
  scene('.s9', 160, tl => {
    tl.fromTo('#dusk', { opacity: 0 }, { opacity: .7, duration: 1 }, 0)
      .fromTo('#lights', { opacity: .1 }, { opacity: 1, duration: .6 }, .2)
      .from('.s9 .hiro', { y: () => innerHeight * .4, duration: .14, ease: 'power2.out' }, 0);
    copyIn(tl, '.s9copy', .08);
  });

  // 10 Merch (product)
  scene('.s9m', 170, (tl, sec) => {
    prParallax(tl, sec);
    tl.from('.merch', { y: () => innerHeight * .6, rotationX: 40, opacity: 0, stagger: .04, duration: .2, ease: 'power3.out' }, .02);
    panelIn(tl, '.s9m .prcopy', .2);
  });

  // 11 Where it began (story): Hiro walks past the Genesis box behind glass
  scene('.s10', 170, tl => {
    scrubClip(tl, pl.walk, .02, .8);
    tl.fromTo('.s10 .hiro', { x: () => -innerWidth * .1 }, { x: () => innerWidth * (small() ? .5 : .42), duration: .8 }, .02)
      .from('#glass', { autoAlpha: 0, y: 30, duration: .14 }, .04);
    copyIn(tl, '.s10copy', .14);
  });

  // 12 Genesis and allies (product)
  scene('.s10g', 170, (tl, sec) => {
    prParallax(tl, sec);
    tl.from('.gen__case', { y: () => innerHeight * .5, rotation: -8, opacity: 0, duration: .2, ease: 'power3.out' }, .02)
      .from('.ally', { y: () => innerHeight * .4, opacity: 0, stagger: .04, duration: .16, ease: 'power3.out' }, .12);
    panelIn(tl, '.s10g .prcopy', .2);
  });

  // 13 The camp (story)
  scene('.s11', 150, tl => {
    tl.from('.s11 .hiro', { autoAlpha: 0, x: -40, duration: .14 }, .02);
    copyIn(tl, '.s11copy', .1);
  }, { toggle: on => on ? sparks.start() : sparks.stop() });

  // Goodnight: Hiro walks off into the night
  scene('.s12', 90, tl => {
    scrubClip(tl, pl.away, 0, .9);
    tl.from('.foot', { y: 40, autoAlpha: 0, duration: .25 }, .05);
  }, { toggle: on => on ? flies.start() : flies.stop() });

  /* ---------- one continuous day: every scene dips into the same cloud bank as the next one ---------- */
  // colour of the sky between two scenes, from dawn to night
  const BRIDGE = [
    ['#6aa5ee', 1], ['#d4ebff', 1], ['#b5d8f5', 1], ['#9ccfff', 1], ['#a8dcff', 1], ['#ffdcae', 1],
    ['#f7c088', 1], ['#ee9a6a', .9], ['#7a3470', .55], ['#4a2440', .45], ['#2a1736', .38], ['#141a3a', .3], ['#070a18', .22]
  ];
  const SECS = $$('.s1, .s2, .sc');
  const all = ScrollTrigger.getAll().filter(t => t.pin);
  const pins = SECS.map(sec => all.find(t => t.trigger === sec || t.pin === sec)).filter(Boolean);
  pins.forEach((t, i) => {
    const sec = t.pin, veil = $('.veil', sec), tl = t.animation, cl = veil ? $$('img', veil) : [];
    if (!veil || !tl) return;
    if (tl.duration() < 1) tl.to({}, { duration: 1 - tl.duration() }); // every scene gets the same share of clouds
    if (i > 0) { // arrive out of the clouds
      const [c, b] = BRIDGE[i - 1];
      tl.fromTo(veil, { autoAlpha: 1, backgroundColor: c, '--cb': b }, { autoAlpha: 0, duration: .09, ease: 'power1.in', immediateRender: true }, 0)
        .fromTo(cl, { y: 0, scale: 1 }, { y: () => -innerHeight * .45, scale: 1.25, duration: .09, ease: 'power1.in', immediateRender: false }, 0);
    }
    if (i < pins.length - 1) { // leave into the clouds
      const [c, b] = BRIDGE[i], at = tl.duration();
      if (i === 0) { veil.style.backgroundColor = c; veil.style.setProperty('--cb', b); } // the hero's timeline is rebuilt on resize, so it keeps no tweened colour
      tl.fromTo(veil, i === 0 ? { autoAlpha: 0 } : { autoAlpha: 0, backgroundColor: c, '--cb': b }, { autoAlpha: 1, duration: .09, ease: 'power1.out', immediateRender: false }, at)
        .fromTo(cl, { y: () => innerHeight * .45, scale: 1.25 }, { y: 0, scale: 1, duration: .09, ease: 'power1.out', immediateRender: false }, at);
    }
  });
  // the next scene waits under the clouds until its turn, instead of sliding up over the one before
  const gate = self => { const y = self.scroll(); pins.forEach((t, i) => { if (i) t.pin.style.visibility = y >= t.start - 2 ? '' : 'hidden'; }); };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: gate, onRefresh: gate });
  if (!reduce) $$('.veil').forEach(v => v.classList.add('is-on'));
  addEventListener('resize', layout);
};
