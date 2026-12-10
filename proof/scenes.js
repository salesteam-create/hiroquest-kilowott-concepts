/* HiROQUEST · scenes 03 to 12
   Same engine as the opening: Hiro is frame animation drawn to canvas, the worlds are painted layers
   that move live, and every scene ends on something you can own. */
window.HQ_SCENES = () => {
  const { $, $$, gsap, small, reduce, DPR, F, say, hideSub, LINES, PRODUCTS, renderCart, setProg, load } = window.HQ;

  /* ---------- lines, products ---------- */
  Object.assign(LINES, {
    helix: ['Double Helix er her. Sikre deg ditt eksemplar før det er borte!', "Double Helix is here. Grab your copy before it's gone!"],
    worlds: ['Hold deg fast! Neste verden, her kommer vi!', 'Hold on tight! Next world, here we come!'],
    cast: ['Venner og fiender. Velg med omhu.', 'Friends and foes. Choose wisely.'],
    chase: ['Bare én av disse finnes i hele verden.', 'Only one of these exists in the whole world.'],
    bounty: ['Et nytt oppdrag venter. Tør du?', 'A new quest awaits. Do you dare?'],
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

  /* ---------- Double Helix: the box in front of its 12 packs, a live helix behind ---------- */
  const dhPacks = $('#dhPacks');
  const packs = Array.from({ length: 12 }, (_, i) => {
    const im = document.createElement('img'); im.src = 'img/pack.webp'; im.alt = ''; im.loading = 'lazy'; im.draggable = false;
    im.style.setProperty('--a', (i - 5.5) * 9 + 'deg'); im.style.setProperty('--i', i); dhPacks.appendChild(im);
    return im;
  });
  tiltTile($('#boxTile')); tiltTile($('.gen__case'));
  // the lenticular cover: the word flips between HIRO and HYRO as the pointer crosses the box
  const lentEl = $('#dhLent');
  $('#boxTile').addEventListener('pointermove', e => { const r = e.currentTarget.getBoundingClientRect(); lentEl.textContent = (e.clientX - r.left) / r.width > .5 ? 'HYRO' : 'HIRO'; });
  if (!reduce) setInterval(() => { if (!$('#boxTile').classList.contains('is-hover')) lentEl.textContent = lentEl.textContent === 'HIRO' ? 'HYRO' : 'HIRO'; }, 2200);
  const OPT = {
    box: ['box', 'Add the box to cart · $180', 'img/p-dh-box.webp', 'Every box has at least one card numbered /50 or rarer.', 1],
    case: ['case', 'Add the case to cart · $1,800', 'img/p-dh-case.webp', 'Every case has a 1/1, an autograph or a Founder’s Words card.', 0],
    blister: [null, 'Blister pre-order opens in December', 'img/p-dh-blister.webp', 'Three packs in a blister. Pre-order opens in December.', 0]
  };
  $$('.opt').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('is-on')) return;
    $$('.opt').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
    const [k, label, img, guar, showPacks] = OPT[b.dataset.opt], btn = $('#buyBtn');
    btn.textContent = label; btn.disabled = !k; if (k) btn.dataset.add = k; else delete btn.dataset.add;
    $('#dhGuar').textContent = guar;
    const im = $('#dhImg');
    if (reduce) { im.src = img; return; }
    gsap.timeline().to('#boxTile', { rotationY: 90, scale: .9, duration: .2, ease: 'power2.in' }).add(() => { im.src = img; })
      .fromTo('#boxTile', { rotationY: -90 }, { rotationY: 0, scale: 1, duration: .55, ease: 'back.out(1.6)' });
    gsap.to(packs, { autoAlpha: showPacks ? 1 : .25, duration: .4 });
  }));

  /* ---------- the crew: a clean grid of flip cards ---------- */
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
  const CREWC = { hiro: '#ffc23a', hyro: '#ff2d55', alora: '#56d46b', gothholly: '#ff8a3d', obsidian: '#3ddc84', techno: '#ff3a5c', morgana: '#7ad7ff', kong: '#c264ff' };
  const crewEl = $('#flowStage');
  const crewCards = CREW.map(([n, k, d], i) => {
    const el = document.createElement('div');
    el.className = 'card crewcard is-live'; el.tabIndex = -1; el.setAttribute('aria-label', n);
    el.innerHTML = cardHTML(`cards/${k}.webp`, `cards/${k}-pop.webp`, n).replace('<div class="card__glare"></div></div>', `<div class="card__glare"></div><div class="card__back"><b>${n}</b><p>${d}</p><small>In Double Helix packs</small></div></div>`);
    crewEl.appendChild(el); tiltCard(el);
    return el;
  });
  // a 3D carousel: one big card in front, the rest fanned out behind it
  let fa = 0, flowShown = reduce, flowHover = false, dragX = null, dragged = false;
  const flowPose = (i, a) => {
    const N = crewCards.length, d = ((i - a + N + N / 2) % N) - N / 2, ad = Math.abs(d), sg = Math.sign(d);
    const cw = crewCards[0].offsetWidth || 300;
    const k = small() ? [.22, .5] : [.4, .34];
    return { x: d * cw * k[0] + sg * cw * k[1], y: ad * 10, z: -ad * 170, rotationY: -sg * Math.min(60, 26 + ad * 8), scale: ad ? .86 - ad * .05 : 1,
      autoAlpha: ad >= 4 ? 0 : 1, filter: `brightness(${ad ? .55 - ad * .06 : 1}) saturate(${ad ? .8 : 1})`, zIndex: 20 - ad };
  };
  const flowGo = (a, instant) => {
    fa = (a + crewCards.length) % crewCards.length;
    crewCards.forEach((c, i) => { const p = flowPose(i, fa); c.classList.toggle('is-front', i === fa); if (i !== fa) c.classList.remove('is-flipped'); gsap.to(c, { ...p, rotationY: p.rotationY, duration: instant ? 0 : .8, ease: 'power3.out', overwrite: 'auto' }); });
    const [n, k, d] = CREW[fa]; $('#cards').style.setProperty('--crew', CREWC[k]);
    if (!instant) gsap.fromTo('.flow__info > :not(.flow__nav)', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .05, ease: 'power2.out', overwrite: true });
    $('#flowN').textContent = `${String(fa + 1).padStart(2, '0')} / 0${crewCards.length}`; $('#flowName').textContent = n; $('#flowBio').textContent = d;
  };
  crewCards.forEach((c, i) => c.addEventListener('click', () => { if (dragged) return; i === fa ? c.classList.toggle('is-flipped') : flowGo(i); }));
  $('#flowPrev').addEventListener('click', () => flowGo(fa - 1));
  $('#flowNext').addEventListener('click', () => flowGo(fa + 1));
  const flowBox = $('#crew');
  flowBox.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') flowGo(fa - 1); if (e.key === 'ArrowRight') flowGo(fa + 1); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); crewCards[fa].classList.toggle('is-flipped'); } });
  crewEl.addEventListener('pointerdown', e => { dragX = e.clientX; dragged = false; });
  addEventListener('pointerup', e => { if (dragX === null) return; const dx = e.clientX - dragX; dragX = null; if (Math.abs(dx) > 40) { dragged = true; flowGo(fa + (dx < 0 ? 1 : -1)); setTimeout(() => { dragged = false; }, 50); } });
  flowBox.addEventListener('pointerenter', () => { flowHover = true; }); flowBox.addEventListener('pointerleave', () => { flowHover = false; });
  let flowVis = false;
  ScrollTrigger.create({ trigger: flowBox, start: 'top bottom', end: 'bottom top', onToggle: s => { flowVis = s.isActive; } });
  if (!reduce) setInterval(() => { if (flowShown && flowVis && !flowHover && !crewCards[fa].classList.contains('is-flipped') && document.activeElement !== flowBox) flowGo(fa + 1); }, 3800);
  if (reduce) flowGo(0, true); else gsap.set(crewCards, { x: 0, y: 140, z: -500, rotationY: 180, autoAlpha: 0 });
  addEventListener('resize', () => { if (flowShown) flowGo(fa, true); });

  /* ---------- the chase: one huge card, every rarity a click away ---------- */
  const RAR = [
    ['Steve Aoki 1 of 1', '1 in 120,000 packs', 'cards/p-gold.webp', '#ffc23a', 'Only one exists'],
    ['Black 1/1', '1 in 273 packs', 'cards/p-black.webp', '#a99bff', 'One of one'],
    ['Purple /10', '1 in 55 packs', 'cards/p-purple.webp', '#c264ff', 'Numbered to 10'],
    ['Orange /25', '1 in 22 packs', 'cards/p-orange.webp', '#ff8a3d', 'Numbered to 25']
  ];
  const rarEl = $('#rarity'), chaseCard = $('#chaseCard');
  let ra = 0, chaseHover = false, chaseVis = false, chaseShown = reduce;
  const rows = RAR.map(([n, o, img, c], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'rar'; b.setAttribute('role', 'tab'); b.style.setProperty('--c', c);
    b.innerHTML = `<span class="rar__img"><img src="${img}" alt="" loading="lazy" draggable="false"></span><b>${n}</b><span>${o}</span>`;
    b.addEventListener('click', () => chaseGo(i)); rarEl.appendChild(b);
    return b;
  });
  const chaseGo = (i, instant) => {
    ra = (i + RAR.length) % RAR.length;
    const [n, , img, c, tag] = RAR[ra];
    rows.forEach((r, k) => { r.classList.toggle('is-on', k === ra); r.setAttribute('aria-selected', k === ra); });
    const swap = () => { $('#chaseOdds').textContent = RAR[ra][1].replace(' packs', ''); $('#chaseName').textContent = n; $('#chaseImg').src = img; $('#chaseImg').alt = n + ' card'; $('#chaseTag').textContent = tag; chaseCard.parentElement.style.setProperty('--c', c); };
    if (instant || reduce) { swap(); return; }
    gsap.timeline().to(chaseCard, { rotationY: 90, scale: .92, duration: .22, ease: 'power2.in', overwrite: 'auto' }).add(swap)
      .fromTo(chaseCard, { rotationY: -90 }, { rotationY: 0, scale: 1, duration: .6, ease: 'back.out(1.7)' });
  };
  chaseGo(0, true);
  tiltCard(chaseCard);
  $('.chase2').addEventListener('pointerenter', () => { chaseHover = true; }); $('.chase2').addEventListener('pointerleave', () => { chaseHover = false; });
  ScrollTrigger.create({ trigger: '.chase2', start: 'top bottom', end: 'bottom top', onToggle: s => { chaseVis = s.isActive; } });
  if (!reduce) setInterval(() => { if (chaseShown && chaseVis && !chaseHover) chaseGo(ra + 1); }, 3200);

  /* ---------- bounty wall ---------- */
  const POSTERS = [
    ['cards/p-gold.webp', 'Aoki One of One', 30000, 'Gold 1/1'],
    ['', 'Grembolds + Extant signed autos', 12000, 'Autograph'],
    ['cards/hiro.webp', 'Hiro base', 10000, 'B01K'],
    ['', 'Hiro chibi', 7000, 'C01K'],
    ['cards/hyro.webp', 'Hyro rare', 5000, 'R02K']
  ];
  const postersEl = $('#posters');
  const posters = POSTERS.map(([img, n, v, code], i) => {
    const el = document.createElement('a');
    el.className = 'bcard' + (i === 0 ? ' bcard--top' : ''); el.href = 'https://hiroquest.com/bounty';
    el.innerHTML = `<span class="bcard__art">${img ? `<img src="${img}" alt="" loading="lazy" draggable="false">` : `<span class="bcard__mystery"><i>?</i><small>${code}</small></span>`}<span class="bcard__shine"></span><span class="bcard__pill">Wanted</span></span>
      <span class="bcard__price">$${v.toLocaleString('en-US')}</span><b>${n}</b><small>${code}</small>`;
    postersEl.appendChild(el);
    const art = $('.bcard__art', el);
    el.addEventListener('pointermove', e => { const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; art.style.transform = `rotateY(${(x - .5) * 20}deg) rotateX(${(.5 - y) * 16}deg)`; el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); el.classList.add('is-hover'); });
    el.addEventListener('pointerleave', () => { art.style.transform = ''; el.classList.remove('is-hover'); });
    return el;
  });
  const more = document.createElement('a');
  more.className = 'bcard bcard--more'; more.href = 'https://hiroquest.com/bounty';
  more.innerHTML = '<span class="bcard__art"><span class="bcard__mystery"><i>+121</i><small>more cards</small></span></span><span class="bcard__price">See the list</span><b>Every live bounty</b><small>Updated weekly</small>';
  postersEl.appendChild(more); posters.push(more);

  /* ---------- merch as big trading cards on a shelf ---------- */
  const rail = $('#rail');
  const MC = { 'hoodie-hiro': ['#ffc23a', '#ff2d55', 'Promo card inside'], 'hoodie-hyro': ['#8b5cff', '#ff0088', 'Promo card inside'], 'tee-hiro': ['#ffd36b', '#ff6a2b', 'Metal tee'],
    'tee-hyro': ['#3ddcff', '#3b5bff', 'Metal tee'], clock: ['#ff5ccf', '#7a1d8f', 'Album edition'], magnet: ['#d4ff3a', '#1d9b5b', 'Mystery pull'] };
  const mcards = Object.entries(MERCH).map(([k, m], i) => {
    const [c1, c2, tag] = MC[k] || ['#ff0088', '#3b5bff', ''];
    const el = document.createElement('article');
    el.className = 'mcard'; el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2);
    el.innerHTML = `<div class="mcard__in"><div class="mcard__top"><span>No. ${String(i + 1).padStart(2, '0')}</span><b>$${m.price}</b></div><div class="mcard__art"><img src="${m.img}" alt="${m.name}" loading="lazy" draggable="false"></div><div class="mcard__plate"><b>${m.name}</b><small>${m.note}</small></div><div class="mcard__foot"><span>${tag}</span><button type="button" class="merch__add" data-add="${k}" aria-label="Add ${m.name} to cart">Add to cart</button></div><div class="mcard__shine"></div></div>`;
    rail.appendChild(el);
    const inn = $('.mcard__in', el);
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; inn.style.transform = `rotateY(${(x - .5) * 22}deg) rotateX(${(.5 - y) * 18}deg) translateZ(10px)`; el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); el.classList.add('is-hover'); });
    el.addEventListener('pointerleave', () => { inn.style.transform = ''; el.classList.remove('is-hover'); });
    return el;
  });
  const step = () => rail.clientWidth;
  const bar = () => { const max = rail.scrollWidth - rail.clientWidth; $('#shelfBar').style.width = (rail.clientWidth / rail.scrollWidth * 100) + '%'; $('#shelfBar').style.transform = `translateX(${max ? rail.scrollLeft / max * (rail.scrollWidth / rail.clientWidth - 1) * 100 : 0}%)`; };
  rail.addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar); bar();
  // desktop: the section pins and scrolling down slides the shelf sideways
  const mMax = () => rail.scrollWidth - rail.clientWidth, M_RATE = 1.3;
  let mPin = null;
  if (!reduce && !small()) {
    rail.classList.add('is-pinned');
    mPin = ScrollTrigger.create({
      trigger: '#merch', pin: true, invalidateOnRefresh: true,
      start: () => $('#merch').offsetHeight > innerHeight ? 'bottom bottom' : 'top top',
      end: () => '+=' + mMax() * M_RATE,
      onUpdate: s => { rail.scrollLeft = s.progress * mMax(); bar(); }
    });
  }
  const shelfGo = dir => {
    if (mPin && mPin.isActive || mPin && dir > 0 && mPin.progress === 0 || mPin && dir < 0 && mPin.progress === 1) {
      const y = Math.min(mPin.end, Math.max(mPin.start, scrollY + dir * step() * M_RATE));
      window.HQ?.lenis ? window.HQ.lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' });
    } else rail.scrollBy({ left: dir * step(), behavior: 'smooth' });
  };
  $('#shelfPrev').addEventListener('click', () => shelfGo(-1));
  $('#shelfNext').addEventListener('click', () => shelfGo(1));
  $('#news').addEventListener('submit', e => { e.preventDefault(); $('#newsMsg').textContent = 'Thanks! In the build this joins the HiROQUEST mailing list.'; e.target.reset(); });

  /* ambient particle layers */

  /* ---------- layout ---------- */
  const pl = {};
  $$('canvas[data-clip]').forEach(cv => { pl[cv.dataset.clip] = player(cv); });
  const SIZE = { // height of each Hiro clip on screen, as a share of the viewport height
    fly: [.34, .2], point: [.66, .4], wave: [.46, .3]
  };
  const layout = () => {
    fitCovers();
    Object.entries(pl).forEach(([k, p]) => p.size(Math.min(innerHeight * SIZE[k][small() ? 1 : 0], k === 'wave' ? 420 : 9999)));
  };
  layout();
  addEventListener('resize', layout);

  const SECS = $$('.s1, .s2, .sc, .pl');
  const num = sec => String(SECS.indexOf(sec) + 1).padStart(2, '0');
  const clipsOf = sec => $$('canvas[data-clip]', sec).map(c => pl[c.dataset.clip]);
  // every section: load its animation a screen and a half early, run its loops only while on screen, name it in the progress dial
  SECS.slice(2).forEach(sec => {
    const mine = clipsOf(sec), line = sec.dataset.line;
    ScrollTrigger.create({ trigger: sec, start: 'top bottom+=150%', once: true, onEnter: () => mine.forEach(p => loadClip(p.c).then(() => p.draw(0))) });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: s => mine.forEach(p => p.on = s.isActive) });
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) { setProg(num(sec), sec.dataset.name); if (line) say(line); else hideSub(); } } });
  });

  /* ---------- scroll-driven story scenes (pinned) ---------- */
  const pin = (sel, len, build, opts = {}) => {
    const sec = $(sel), tl = gsap.timeline({ defaults: { ease: 'none' } });
    build(tl);
    ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=' + len + '%', pin: true, scrub: reduce ? true : .6, animation: tl, onUpdate: s => opts.update?.(s.progress) });
  };
  const scrubClip = (tl, p, at, dur) => { const o = { f: 0 }; tl.to(o, { f: () => p.c.m.n - 1, duration: dur, onUpdate: () => p.draw(Math.round(o.f)) }, at); };
  const copyIn = (tl, sel, at) => tl.from(sel + ' > *', { y: 36, autoAlpha: 0, stagger: .03, duration: .12, ease: 'power2.out' }, at);

  // the menu bar gets a dark backing over the light sections so it stays readable
  $$('.pl--light').forEach(sec => ScrollTrigger.create({ trigger: sec, start: 'top 70px', end: 'bottom 70px', toggleClass: { targets: '.bar', className: 'is-solid' } }));

  /* ---------- everything else plays once when it comes into view ---------- */
  const reveal = (sel, build, start = 'top 70%') => {
    const el = $(sel); if (!el) return;
    const tl = gsap.timeline({ paused: true });
    build(tl);
    if (reduce) { tl.progress(1); return; }
    ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tl.play() });
  };
  const textIn = (tl, sel, at = 0) => tl.from($$(sel), { y: 30, autoAlpha: 0, stagger: .07, duration: .7, ease: 'power3.out' }, at);

  // Double Helix: the packs fan out behind the box, the numbers count up
  reveal('#dh', tl => {
    tl.from('#boxTile', { y: 120, rotationX: 30, scale: .7, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)' }, .1)
      .from(packs, { rotation: 0, y: 60, autoAlpha: 0, duration: .9, stagger: { each: .04, from: 'center' }, ease: 'back.out(1.6)' }, .5)
      .from('.opt', { y: 40, autoAlpha: 0, duration: .6, stagger: .08, ease: 'power3.out' }, .5);
    $$('.dh__stats dt').forEach(dt => { const o = { v: 0 }, to = +dt.dataset.to; tl.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { dt.textContent = Math.round(o.v).toLocaleString('en-US') + (dt.hasAttribute('data-plus') ? '+' : ''); } }, .4); });
    textIn(tl, '#buy > :not(.dh__opts)', .1);
  });
  // The cards: the deck fans out from the middle, then the carousel takes over
  reveal('#crew', tl => {
    tl.add(() => {
      // one card arrives on its own, charges up, then splits into the whole crew
      flowGo(0, true);
      const front = crewCards[0], rest = crewCards.slice(1);
      gsap.set(rest, { x: 0, y: 0, z: -20, rotationY: 0, rotation: 0, scale: 1, autoAlpha: 0, filter: 'brightness(1) saturate(1)' });
      const split = gsap.timeline({ onComplete: () => { flowShown = true; } });
      split.fromTo(front, { x: 0, y: 60, z: -600, scale: .4, rotationY: -180, autoAlpha: 0, filter: 'brightness(2) saturate(1)' },
          { y: 0, z: 0, scale: 1, rotationY: 0, autoAlpha: 1, filter: 'brightness(1) saturate(1)', duration: 1.1, ease: 'power3.out' })
        .to(front, { scale: 1.07, filter: 'brightness(1.35) saturate(1.2)', duration: .35, ease: 'power2.in' }, '+=.15')
        .set(rest, { autoAlpha: 1 })
        .to(front, { scale: 1, filter: 'brightness(1) saturate(1)', duration: .6, ease: 'elastic.out(1,.5)' })
        .fromTo('.flow__stage', { '--flash': 0 }, { '--flash': 1, duration: .08, yoyo: true, repeat: 1 }, '<');
      rest.map((c, k) => [c, k + 1, 20 - flowPose(k + 1, 0).zIndex]).sort((a, b) => a[2] - b[2]).forEach(([c, i, ad], n) => {
        const p = flowPose(i, 0);
        split.fromTo(c, { x: 0, y: 0, z: -20, rotationY: 0, rotation: (i % 2 ? 1 : -1) * 4, scale: 1, filter: 'brightness(1.4) saturate(1)' },
          { ...p, rotation: 0, duration: 1.1, ease: 'expo.out', overwrite: 'auto' }, n === 0 ? '<' : '<.06');
      });
    }, 0);
    textIn(tl, '.flow__info > *', .3);
  }, 'top 75%');
  reveal('.cardsec .pl__head', tl => textIn(tl, '.cardsec .pl__head > *'), 'top 80%');
  // The chase: the big card spins in out of the light
  reveal('.chase2', tl => {
    tl.from('.chase2__glow', { scale: .2, autoAlpha: 0, duration: 1, ease: 'power2.out' }, 0)
      .from(chaseCard, { y: 160, scale: .5, rotationY: 720, autoAlpha: 0, duration: 1.6, ease: 'power3.out' }, .1)
      .from('.rar', { x: 40, autoAlpha: 0, stagger: .08, duration: .5, ease: 'power3.out' }, .5)
      .add(() => { chaseShown = true; });
    textIn(tl, '.chase2__copy > :not(.rarity)', .2);
  });

  // Bounty wall: the total counts up, the cards drop onto the wall one by one
  const bounty = { v: 0 };
  reveal('#s8', tl => {
    textIn(tl, '.bounty__head > div > *, .bounty__side > *', 0);
    tl.from(posters, { y: 90, scale: .35, rotation: i => [-10, 8, -6, 9, -8, 6][i % 6], autoAlpha: 0, duration: .8, stagger: .1, ease: 'back.out(2.2)' }, .3)
      .from('.bcard__price', { scale: .4, autoAlpha: 0, duration: .5, stagger: .09, ease: 'back.out(2.4)' }, .8)
      .to(bounty, { v: 273011, duration: 2, ease: 'power3.out', onUpdate: () => { $('#bountyN').textContent = Math.round(bounty.v).toLocaleString('en-US'); } }, .1);
  }, 'top 65%');

  // Ten worlds: scrolling down flies sideways past every world, the counter says which one
  const wTrack = $('.wsec__track'), wCount = $('.wsec__count b'), wWorlds = $$('.wsec .world');
  if (reduce) { /* plain swipeable row */ }
  else if (!small()) {
    const wDist = () => wTrack.scrollWidth - innerWidth;
    const wTween = gsap.to(wTrack, { x: () => -wDist(), ease: 'none', scrollTrigger: { trigger: '#s5', start: 'top top', end: () => '+=' + wDist(), scrub: 1, pin: '.wsec__pin', invalidateOnRefresh: true } });
    gsap.to('.wsec__sky', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '#s5', start: 'top top', end: () => '+=' + wDist(), scrub: true } });
    wWorlds.forEach(w => {
      gsap.fromTo($('.planet', w), { scale: .55, rotate: -25, filter: 'brightness(.4)' }, { scale: 1, rotate: 0, filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: w, containerAnimation: wTween, start: 'left 105%', end: 'left 45%', scrub: true } });
      gsap.from($('.world__meta', w), { y: 48, opacity: 0, ease: 'none', scrollTrigger: { trigger: w, containerAnimation: wTween, start: 'left 85%', end: 'left 55%', scrub: true } });
      ScrollTrigger.create({ trigger: w, containerAnimation: wTween, start: 'left 60%', end: 'right 60%', onToggle: st => { if (st.isActive) wCount.textContent = $('.world__n', w).textContent; } });
    });
    ScrollTrigger.sort();
  } else {
    wTrack.addEventListener('scroll', () => { const i = Math.round(wTrack.scrollLeft / (wWorlds[1].offsetLeft - wWorlds[0].offsetLeft)); wCount.textContent = String(Math.min(10, i)).padStart(2, '0'); }, { passive: true });
  }

  // Genesis: the case tips into place, partners pop in
  reveal('#genesis', tl => {
    tl.from('.gen__case', { rotationY: 60, rotationZ: -8, y: 80, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.4)' }, 0)
      .from('.ally', { scale: .4, autoAlpha: 0, duration: .5, stagger: .08, ease: 'back.out(2.2)' }, .6);
    textIn(tl, '.gen__copy > :not(.allies)', .1);
  });

  // Merch: the cards are dealt onto the shelf from the right
  reveal('#merch', tl => {
    textIn(tl, '.merchsec .pl__head > *', 0);
    tl.from(mcards, { x: () => innerWidth * .6, y: -40, rotation: 14, rotationY: -50, autoAlpha: 0, duration: 1, stagger: .1, ease: 'power3.out' }, .1);
  });

  // Finale
  // Finale: Hiro flies in out of the distance as the footer arrives, the cards burst out from behind him
  const fin = $('#fin'), finCards = $$('.fin__card');
  const toCentre = (el, axis) => axis === 'x' ? fin.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2) : fin.offsetHeight * .55 - (el.offsetTop + el.offsetHeight / 2);
  // a played sequence, not scrubbed: Hiro streaks in from deep space top right, swoops across,
  // punches into frame with a flash and shockwave, then the cards burst out from behind him
  const finHiro = $('.fin__hiro'), ghosts = $$('.fin__ghost');
  const flight = () => {
    const W = innerWidth, H = innerHeight;
    return [
      { x: W * .42, y: -H * .62, scale: .03, rotation: -32, autoAlpha: 0, duration: 0 },
      { x: W * .3, y: -H * .5, scale: .08, rotation: -26, autoAlpha: 1, duration: .25, ease: 'none' },
      { x: -W * .16, y: -H * .28, scale: .34, rotation: 14, duration: .6, ease: 'sine.inOut' },
      { x: 0, y: 0, scale: 1.1, rotation: -2, duration: .45, ease: 'power3.in' },
      { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1,.55)' }
    ];
  };
  const finTl = gsap.timeline({ paused: true });
  finTl.fromTo('.fin__row--1 > span', { yPercent: 110 }, { yPercent: 0, duration: .8, ease: 'power4.out' }, 0)
    .fromTo('.fin__row--2 > span', { yPercent: 110 }, { yPercent: 0, duration: .8, ease: 'power4.out' }, .12)
    .fromTo('.fin__lines', { autoAlpha: 0, scale: 1.6 }, { autoAlpha: .55, scale: 1, duration: .9, ease: 'power2.in' }, .35)
    .to('.fin__lines', { autoAlpha: 0, scale: .7, duration: .5, ease: 'power2.out' }, 1.65)
    .set(finHiro, { filter: 'blur(3px)' }, .3)
    .to(finHiro, { keyframes: flight(), filter: 'blur(0px)' }, .3)
    .set(finHiro, { filter: 'blur(0px)' }, 1.6);
  ghosts.forEach((g, i) => {
    finTl.to(g, { keyframes: flight(), filter: 'blur(4px)' }, .3 + (i + 1) * .07)
      .set(g, { opacity: [.4, .2][i] }, .56 + (i + 1) * .07)
      .to(g, { opacity: 0, duration: .25 }, 1.62 + i * .04);
  });
  finTl.fromTo('.fin__flash', { autoAlpha: 0 }, { autoAlpha: .85, duration: .07, ease: 'none' }, 1.58)
    .to('.fin__flash', { autoAlpha: 0, duration: .6, ease: 'power2.out' }, 1.65)
    .fromTo('.fin__wave', { scale: .2, autoAlpha: .9 }, { scale: 2.6, autoAlpha: 0, duration: 1.1, ease: 'expo.out', immediateRender: false }, 1.6)
    .fromTo('.fin__halo', { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1, ease: 'expo.out' }, 1.6)
    .to('.fin__sky, .fin__type', { keyframes: { x: [0, -14, 11, -7, 4, 0], y: [0, 8, -6, 4, -2, 0] }, duration: .45, ease: 'none' }, 1.6);
  finCards.forEach((c, i) => {
    finTl.fromTo(c, { x: () => toCentre(c, 'x'), y: () => toCentre(c, 'y'), scale: .1, rotation: 0, rotationY: 0, autoAlpha: 0 },
      { x: 0, y: 0, scale: 1, rotation: [-12, 14, 8][i], rotationY: [16, -18, 10][i], autoAlpha: 1, duration: .9, ease: 'back.out(1.7)' }, 1.68 + i * .08);
  });
  finTl.fromTo('.fin__foot > *', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .1, ease: 'power3.out' }, 2.05);
  if (reduce) { finTl.progress(1); gsap.set('.fin__ghost, .fin__lines, .fin__flash, .fin__wave', { autoAlpha: 0 }); }
  else {
    finTl.progress(1).progress(0);
    ScrollTrigger.create({ trigger: fin, start: 'top 55%', onEnter: () => finTl.restart(), onLeaveBack: () => finTl.pause(0) });
  }
};
