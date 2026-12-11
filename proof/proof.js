/* HiROQUEST proof · scene 01 The Call + scene 02 Rip a pack
   Hiro is frame-by-frame animation (Higgsfield clips keyed in Blender), drawn to canvas.
   The world is layered painting, animated live. Cards are real Double Helix art in 3D layers. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth < 900;
  const F = window.HIRO_FRAMES;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- assets ---------- */
  const load = src => new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = i.onerror = () => res(i); i.src = src; });
  const seq = (name, n) => Array.from({ length: n }, (_, i) => `hiro/${name}/${String(i).padStart(3, '0')}.webp`);
  const frames = { idle: [], leap: [], rip: [] };
  const CARDS = {
    main:  { base: 'cards/p-chrome.webp', pop: 'cards/p-pop.webp', tag: 'Hiro · Chrome' },
    fan: [
      { base: 'cards/gothholly.webp', pop: 'cards/gothholly-pop.webp', tag: 'Goth Holly · Base' },
      { base: 'cards/p-yellow.webp', pop: 'cards/p-pop.webp', tag: 'Hiro · Yellow /77' },
      { base: 'cards/kong.webp', pop: 'cards/kong-pop.webp', tag: 'Kong · Base' },
      { base: 'cards/p-gold.webp', pop: null, tag: 'Steve Aoki 1 of 1 · 1 in 120,000 packs' },
      { base: 'cards/hyro.webp', pop: 'cards/hyro-pop.webp', tag: 'Hyro · Base' },
      { base: 'cards/p-purple.webp', pop: 'cards/p-pop.webp', tag: 'Hiro · Purple /10' },
      { base: 'cards/hiro.webp', pop: 'cards/hiro-pop.webp', tag: 'Hiro · Base' }
    ]
  };
  const PARALLELS = [
    ['chrome', '#cfd6e0', 'Chrome · unnumbered'], ['yellow', '#ffd23a', 'Yellow · numbered /77'], ['green', '#2fbf6b', 'Green · numbered /50'],
    ['orange', '#ff8a2a', 'Orange · numbered /25'], ['purple', '#9b5cff', 'Purple · numbered /10'], ['black', '#1b1b22', 'Black · one of one']
  ];

  const critical = ['img/sky.webp', 'img/land.webp', 'img/cliff.webp', 'img/cloud1.webp', 'img/cloud2.webp', 'img/cloud3.webp', ...seq('idle', F.idle.n)];
  const later = [...seq('leap', F.leap.n), ...seq('rip', F.rip.n)];
  const bar = $('#loadbar');
  let done = 0;
  const loadAll = list => Promise.all(list.map(s => load(s).then(i => { done++; bar.style.width = Math.round(done / critical.length * 100) + '%'; return i; })));

  /* ---------- canvas frame player ---------- */
  const cv1 = $('#hiro1'), cv2 = $('#hiro2');
  const ctx1 = cv1.getContext('2d'), ctx2 = cv2.getContext('2d');
  const DPR = Math.min(2, devicePixelRatio || 1);
  const sizeCanvas = (cv, w, h) => { cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); };
  const draw = (ctx, img) => { if (!img || !img.naturalWidth) return; ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height); };

  /* ---------- scene 01 layout: Hiro stands on the cliff top ---------- */
  const cliff = $('#cliff'), cliffWrap = $('.cliffwrap');
  cliffWrap.appendChild(cv1); // Hiro moves with the cliff layer
  const layout1 = () => {
    cliff.style.bottom = '';
    let r = cliff.getBoundingClientRect(); const wr = cliffWrap.getBoundingClientRect();
    const hh = small() ? Math.min(innerHeight * .32, 300) : Math.min(innerHeight * .5, 600);
    const ww = hh * F.idle.w / F.idle.h;
    sizeCanvas(cv1, ww, hh);
    // keep his head (9% down the frame) clear of the header on every screen: lower the cliff if it rides too high
    const bar = document.querySelector('.bar'), safe = (bar ? bar.offsetHeight : 70) + innerHeight * .025;
    // on phones and portrait tablets the copy sits on top, so he stands below it
    const copyEl = document.querySelector('#s1copy'), copyB = small() && copyEl ? copyEl.getBoundingClientRect().bottom - wr.top + 14 : 0;
    const need = Math.max(safe, copyB) + hh * (.93 - .09), top0 = r.top - wr.top + r.height * .155;
    if (top0 < need) { cliff.style.bottom = (parseFloat(getComputedStyle(cliff).bottom) - (need - top0)) + 'px'; r = cliff.getBoundingClientRect(); }
    const fx = r.left - wr.left + r.width * (small() ? .2 : .24), fy = r.top - wr.top + r.height * .155;
    gsap.set(cv1, { x: fx - ww * .41, y: fy - hh * .93 }); // his feet sit at 41% of the clip width (the cape needs room on the right)
    // phones: the mystery chest sits on the cliff beside his feet, clear of him and the copy
    const mb = document.querySelector('#mbox');
    if (mb) { if (small()) { const ch = mb.offsetHeight || 110; mb.style.bottom = 'auto'; mb.style.top = Math.min(fy - ch * .55, innerHeight - ch - 24) + 'px'; } else { mb.style.top = ''; mb.style.bottom = ''; } }
  };
  const layout2 = () => {
    const hh = small() ? Math.min(innerHeight * .5, 480) : Math.min(innerHeight * .78, 860);
    sizeCanvas(cv2, hh * F.rip.w / F.rip.h, hh);
    gsap.set(cv2, { xPercent: -50 });
  };

  /* idle loop at 12 fps, anime "on twos" */
  let idleOn = true, idleI = 0, leapI = 0, lastT = 0;
  const tickIdle = t => {
    if (idleOn && !reduce && leapI === 0 && t - lastT > 83) { lastT = t; idleI = (idleI + 1) % F.idle.n; draw(ctx1, frames.idle[idleI]); }
    requestAnimationFrame(tickIdle);
  };

  /* ---------- ambient world ---------- */
  const ambient = () => {
    if (reduce) return;
    // clouds drift across, each at its own speed
    $$('.clouds .cloud').forEach((c, i) => gsap.to(c, { x: () => innerWidth * (.18 + i * .05), duration: 60 + i * 22, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    // the sun keeps rising slowly
    gsap.to('#sun', { top: '62%', duration: 40, ease: 'sine.out' });
    // pointer parallax per layer depth
    const layers = $$('[data-depth]');
    addEventListener('pointermove', e => {
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      layers.forEach(l => gsap.to(l, { x: -dx * 40 * l.dataset.depth, y: -dy * 16 * l.dataset.depth, duration: 1.2, ease: 'power2.out', overwrite: 'auto' }));
      wind = dx * 1.4;
    }, { passive: true });
  };

  /* dust and petals in the dawn wind */
  let wind = 0;
  const dust = () => {
    const cv = $('#dust'), c = cv.getContext('2d');
    let W, H, P = [];
    const size = () => { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 2.2, s: .2 + Math.random() * .8, p: Math.random() * 6, petal: Math.random() < .25 });
    const frame = () => {
      if (s1Visible) {
        c.clearRect(0, 0, W, H);
        P.forEach(p => {
          p.x += (.0006 + wind * .0008) * p.s; p.y += Math.sin(p.p += .01) * .0004 - .00012 * p.s;
          if (p.x > 1.05) p.x = -.05; if (p.x < -.05) p.x = 1.05; if (p.y < -.05) p.y = 1.05;
          c.fillStyle = p.petal ? 'rgba(255,170,200,.75)' : 'rgba(255,236,200,.55)';
          c.beginPath();
          if (p.petal) c.ellipse(p.x * W, p.y * H, p.r * 2.2 * DPR, p.r * DPR, p.p, 0, 7); else c.arc(p.x * W, p.y * H, p.r * DPR, 0, 7);
          c.fill();
        });
      }
      requestAnimationFrame(frame);
    };
    if (!reduce) frame();
  };
  let s1Visible = true;

  /* ---------- subtitles + voice ---------- */
  const LINES = {
    hero: ['Hei! Jeg er Hiro. Ti ringer, ti verdener. Er du klar for eventyret?', "Hi! I'm Hiro. Ten rings, ten worlds. Ready for the quest?"],
    packs: ['Åpne en pakke. Hvem vet hva du finner?', "Open a pack. Who knows what you'll find?"]
  };
  let soundOn = false, said = new Set(), subT = null, audio = null;
  const soundBtn = $('#soundBtn');
  soundBtn.addEventListener('click', () => { soundOn = !soundOn; soundBtn.setAttribute('aria-pressed', soundOn); if (!soundOn && audio) audio.pause(); });
  const say = (key, force) => {
    if (said.has(key) && !force) return; said.add(key);
    const [no, en] = LINES[key];
    $('#subNo').textContent = no; $('#subEn').textContent = en;
    gsap.fromTo('#subs', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4 });
    clearTimeout(subT);
    let dur = Math.max(3800, no.length * 75);
    if (soundOn) { audio?.pause(); audio = new Audio(`voice/${key}.mp3`); audio.play().catch(() => {}); audio.onloadedmetadata = () => { clearTimeout(subT); subT = setTimeout(hideSub, audio.duration * 1000 + 900); }; }
    subT = setTimeout(hideSub, dur);
  };
  const hideSub = () => gsap.to('#subs', { autoAlpha: 0, duration: .4 });

  /* ---------- cards ---------- */
  const fan = $('#fan');
  let fp = null;
  const makeCard = (d, main) => {
    const el = document.createElement('div');
    el.className = 'card' + (main ? ' card--main' : '');
    el.innerHTML = `<div class="card__float"><div class="card__in"><img class="card__base" src="${d.base}" alt="${d.tag}" draggable="false">${d.pop ? `<img class="card__pop" src="${d.pop}" alt="" draggable="false">` : ''}<div class="card__foil"></div><div class="card__glare"></div></div></div><span class="card__tag">${d.tag}</span>`;
    el.tabIndex = 0;
    fan.appendChild(el);
    return el;
  };
  const fanCards = CARDS.fan.map(d => makeCard(d));
  const mainCard = makeCard(CARDS.main, true);
  const allCards = [...fanCards, mainCard];

  // tilt, foil and glare follow the pointer; the character layer lifts off the card
  allCards.forEach(card => {
    const inn = $('.card__in', card), pop = $('.card__pop', card);
    const move = e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inn.style.transform = `translateZ(40px) rotateY(${(x - .5) * 28}deg) rotateX(${(.5 - y) * 24}deg)`;
      card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%');
      card.style.setProperty('--fx', x * 100 + '%'); card.style.setProperty('--fy', y * 100 + '%');
      if (pop) pop.style.transform = `translateZ(70px) scale(.94) translate(${(x - .5) * -10}px,${(y - .5) * -10}px)`;
    };
    card._tilt = move;
    card._untilt = () => { inn.style.transform = ''; if (pop) pop.style.transform = ''; };
  });

  // hover: whichever card the pointer is over (judged from the cards' resting spots, so nothing
  // flickers as cards slide) comes forward full size and straightens; the others make room
  const fanLeft = Math.ceil(fanCards.length / 2);
  const fanOrder = [...fanCards.slice(0, fanLeft), mainCard, ...fanCards.slice(fanLeft)];
  const poseOf = c => fp[allCards.indexOf(c)];
  let fanLive = false, act = -1;
  const fanSpread = h => {
    if (h === act) return; act = h;
    const cw = parseFloat(mainCard.style.getPropertyValue('--cw')) || 200;
    fanOrder.forEach((c, k) => {
      const p = poseOf(c); c.classList.toggle('is-hover', k === h);
      const fl = c.firstElementChild;
      if (h < 0) { c.style.translate = fl.style.scale = fl.style.rotate = ''; c.style.removeProperty('--ts'); c.style.removeProperty('--tr'); c._untilt(); return; }
      const d = k - h;
      if (d === 0) {
        // bring it forward to z 160 but keep it where it sits on screen (perspective 1400 would push it out and up)
        const P = 1400, zt = 260, m = poseOf(mainCard), k1 = (P - zt) / P;
        const sx = p.x * P / (P - p.z), sy = m.y * P / (P - m.z) + cw * .08;
        c.style.translate = `${(sx * k1 - p.x).toFixed(1)}px ${(sy * k1 - p.y).toFixed(1)}px ${zt - p.z}px`;
        const S = ((c === mainCard ? 1.1 : 1.08) * m.scale * (P - zt) / (P - m.z) / p.scale).toFixed(3); fl.style.scale = S; c.style.setProperty('--ts', S); c.style.setProperty('--tr', -p.rotation + 'deg'); fl.style.rotate = -p.rotation + 'deg'; return;
      }
      c._untilt();
      const push = Math.sign(d) * cw * (.5 - Math.min(Math.abs(d) - 1, 3) * .09);
      if (c === mainCard) {
        // the middle card steps back to the same depth and size as its neighbours
        const nb = poseOf(fanOrder[fanLeft - 1]), m = poseOf(mainCard);
        c.style.translate = `${push}px ${(nb.y - m.y).toFixed(1)}px ${nb.z - m.z}px`; fl.style.scale = (nb.scale / m.scale).toFixed(3);
      } else { c.style.translate = `${push}px 0 0px`; fl.style.scale = ''; } fl.style.rotate = ''; c.style.removeProperty('--ts'); c.style.removeProperty('--tr');
    });
  };
  const stage2 = $('.s2__stage');
  stage2.addEventListener('pointermove', e => {
    if (!fanLive || !fp) return;
    const r = fan.getBoundingClientRect(), cw = parseFloat(mainCard.style.getPropertyValue('--cw')) || 200;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    let best = -1, bd = 1e9;
    fanOrder.forEach((c, k) => { const p = poseOf(c), hw = cw * p.scale * .5, hh = cw * 1.386 * p.scale * .5 + 20;
      const ex = Math.abs(dx - p.x); if (ex < hw && Math.abs(dy - p.y) < hh) { const sc = ex - (k === act ? cw * .12 : 0) - (c === mainCard ? cw * .15 : 0); if (sc < bd) { bd = sc; best = k; } } });
    fanSpread(best);
    if (best >= 0) fanOrder[best]._tilt(e);
  });
  stage2.addEventListener('pointerleave', () => fanSpread(-1));
  allCards.forEach(c => { c.addEventListener('focus', () => fanLive && fanSpread(fanOrder.indexOf(c))); c.addEventListener('blur', () => fanSpread(-1)); });

  // parallel switch on the main card
  const par = $('#par');
  PARALLELS.forEach(([k, c, label], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === 0); b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      $$('button', par).forEach(x => x.setAttribute('aria-checked', x === b));
      $('#parlbl').textContent = label;
      const inn = $('.card__in', mainCard);
      inn.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)', offset: .5 }, { transform: 'rotateY(360deg)' }], { duration: reduce ? 1 : 700, easing: 'cubic-bezier(.5,0,.3,1)' });
      setTimeout(() => { $('.card__base', mainCard).src = `cards/p-${k}.webp`; $('.card__tag', mainCard).textContent = 'Hiro · ' + label.split(' · ')[0]; }, reduce ? 0 : 350);
    });
    par.appendChild(b);
  });

  /* fan geometry: final resting place of each card */
  const fanPose = () => {
    const sm = small();
    let cw = sm ? Math.min(innerWidth * .27, innerHeight * .17, 200) : 0;
    // centred in the frame; the copy sits centred underneath
    // desktop: fan and copy form one tight group, centred in the space under the nav
    let cy = -innerHeight * .16;
    const cx = 0;
    if (!sm) {
      // the main card sits at z 120, so perspective (1400) draws it 1.094x larger and further from the centre
      const copy = $('#s2copy'), copyH = copy.offsetHeight, gap = Math.max(18, innerHeight * .028), nav = 78, pz = 1400 / 1280;
      const room = innerHeight - nav - copyH - gap - Math.max(40, innerHeight * .055);
      cw = Math.max(110, Math.min(innerWidth * .12, room / (1.386 * 1.16 * pz * 1.08 + .22) * .72, 230));
      const mainH = cw * 1.386 * 1.16 * pz, fanH = mainH * 1.08 + cw * .22;
      const top = nav + Math.max(0, (room - fanH) / 2) + mainH * .04;
      cy = (top + mainH / 2 - innerHeight / 2) / pz + 14;
      copy.style.top = (top - mainH * .04 + fanH + gap) + 'px';
    }
    allCards.forEach(c => c.style.setProperty('--cw', cw + 'px'));
    // three cards each side of the big one, each stepping out far enough to show itself
    const n = fanCards.length, left = Math.ceil(n / 2);
    const poses = fanCards.map((c, i) => {
      const side = i < left ? -1 : 1, j = i < left ? left - i : i - left + 1;
      const x0 = sm ? .62 : .6, st = sm ? .3 : .34;
      return { x: cx + side * cw * (x0 + (j - 1) * st), y: cy + j ** 1.5 * (sm ? 5 : 7) + (sm ? 8 : 12), rotation: side * j * (sm ? 6 : 5), z: -j * 40 - 30, scale: sm ? .92 - j * .02 : .97 - j * .03 };
    });
    poses.push({ x: cx, y: cy - (sm ? 6 : 14), rotation: 0, z: 120, scale: 1.16 });
    return poses;
  };
  const burstPose = () => allCards.map((c, i) => {
    const a = (i / allCards.length) * Math.PI * 2 + .4;
    return { x: Math.cos(a) * innerWidth * (.3 + (i % 3) * .06), y: Math.sin(a) * innerHeight * .3 - innerHeight * .05, z: 260 + (i % 4) * 120, rotation: (i % 2 ? 1 : -1) * (20 + i * 9), rotationY: (i % 2 ? -1 : 1) * 40 };
  });

  /* ---------- virtual pack (real odds) ---------- */
  const ODDS = [ // per pack, rarest first
    ['aa', 120000, 'Steve Aoki 1 of 1', 'cards/p-gold.webp'],
    ['fw', 480, "Founder's Words", 'cards/hiro.webp'],
    ['oneone', 273, 'Black 1/1', 'cards/p-black.webp'],
    ['auto', 258, 'Autograph', 'cards/hyro.webp'],
    ['n5', 110, 'Red /5', 'cards/p-orange.webp'],
    ['n10', 55, 'Purple /10', 'cards/p-purple.webp'],
    ['n25', 22, 'Orange /25', 'cards/p-orange.webp'],
    ['n50', 11, 'Green /50', 'cards/p-green.webp'],
    ['n77', 7.2, 'Yellow /77', 'cards/p-yellow.webp']
  ];
  const BASES = [['Hiro', 'cards/hiro.webp'], ['Hyro', 'cards/hyro.webp'], ['Kong', 'cards/kong.webp'], ['Goth Holly', 'cards/gothholly.webp']];
  const openPack = () => {
    const hits = ODDS.filter(o => Math.random() < 1 / o[1]);
    const cards = [];
    for (let i = 0; i < 8 - Math.min(hits.length, 2) - 1; i++) { const b = BASES[Math.random() * 4 | 0]; cards.push({ img: b[1], label: b[0] + ' · Base' }); }
    cards.push({ img: 'cards/p-chrome.webp', label: 'Hiro · Chrome' });
    hits.slice(0, 2).reverse().forEach(h => cards.push({ img: h[3], label: h[2], hit: true, odds: h[1] }));
    while (cards.length < 8) cards.splice(0, 0, { img: BASES[0][1], label: 'Hiro · Base' });
    const wrap = $('#vpCards'); wrap.innerHTML = '';
    let opened = 0;
    cards.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'vcard' + (c.hit ? ' hit' : '');
      b.setAttribute('aria-label', 'Flip card ' + (i + 1));
      b.innerHTML = `<span class="vcard__back"><img src="../assets/media/loader-logo.png" alt=""></span><span class="vcard__front"><img src="${c.img}" alt=""><b>${c.label}</b></span>`;
      b.addEventListener('click', () => {
        if (b.classList.contains('is-open')) return;
        b.classList.add('is-open'); b.setAttribute('aria-label', c.label);
        if (++opened === 8) {
          const best = hits[0];
          $('#vpBest').textContent = best ? `Best pull: ${best[2]}. Real odds: about 1 in ${best[1].toLocaleString('en-US')} packs.` : 'No numbered card this time. Every real box has at least one card numbered /50 or rarer.';
          $('#vpFoot').classList.add('is-on');
        }
      });
      wrap.appendChild(b);
      if (!reduce) gsap.from(b, { y: -60, rotation: (i - 3.5) * 6, opacity: 0, duration: .6, delay: i * .07, ease: 'back.out(1.4)' });
    });
    $('#vpFoot').classList.remove('is-on');
    $('#vpack').hidden = false; $('#vpClose').focus();
  };
  $('#packBtn').addEventListener('click', openPack);
  $('#vpClose').addEventListener('click', () => { $('#vpack').hidden = true; $('#packBtn').focus(); });

  /* ---------- cart (prototype; build connects to Shopify) ---------- */
  const PRODUCTS = {
    box: { name: 'Double Helix Collector Box', price: 180, img: 'img/box-thumb.webp', note: 'Presale · ships mid-December · limit 10', max: 10, url: 'https://hiroquest.com/product/hiroquest-double-helix-collector-box' },
    case: { name: 'Double Helix Case (10 boxes)', price: 1800, img: 'img/p-dh-case.webp', note: 'Presale · ships mid-December · limit 1', max: 1, url: 'https://hiroquest.com/product/hiroquest-double-helix-case' }
  };
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('hq-cart') || '{}'); } catch {}
  const money = n => '$' + n.toLocaleString('en-US');
  const renderCart = () => {
    const items = Object.entries(cart).filter(([, q]) => q > 0);
    $('#cartCount').textContent = items.reduce((a, [, q]) => a + q, 0);
    $('#cartItems').innerHTML = items.length ? items.map(([k, q]) => { const p = PRODUCTS[k]; return `<div class="ci"><img src="${p.img}" alt=""><div><b>${p.name}</b><small>${p.note}</small><div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="One less">−</button><span>${q}</span><button type="button" data-q="${k}" data-d="1" aria-label="One more">+</button></div></div><b>${money(p.price * q)}</b></div>`; }).join('') : '<p class="cart__empty">Your cart is empty.</p>';
    $('#cartMore').innerHTML = `<p>Also in the presale</p>` + (cart.case ? '' : `<div class="up"><img src="img/box-thumb.webp" alt=""><div><b>Case of 10 boxes</b><small>$1,800 · at least one 1/1, autograph or Founder's Words</small></div><button type="button" data-add="case">Add</button></div>`) +
      `<div class="up" style="margin-top:8px"><img src="img/blister.webp" alt=""><div><b>3-Pack Blister</b><small>$40 · pre-order opens in December</small></div><button type="button" disabled style="opacity:.5">Soon</button></div>`;
    $('#cartTotal').textContent = money(items.reduce((a, [k, q]) => a + PRODUCTS[k].price * q, 0));
    $('#checkout').href = items.length === 1 ? PRODUCTS[items[0][0]].url : items.every(([k]) => k === 'box' || k === 'case') ? 'https://hiroquest.com/double-helix#dh-preorder' : 'https://hiroquest.com/products';
    try { localStorage.setItem('hq-cart', JSON.stringify(cart)); } catch {}
  };
  const openCart = on => { $('#cart').classList.toggle('is-open', on); $('#cart').setAttribute('aria-hidden', !on); $('#scrim').classList.toggle('is-on', on); if (on) $('#cartClose').focus(); };
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { const k = add.dataset.add, p = PRODUCTS[k]; if (!p) return; cart[k] = Math.min(p.max, (cart[k] || 0) + 1); renderCart(); openCart(true); const cb = $('#cartBtn'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
    const q = e.target.closest('[data-q]');
    if (q) { const k = q.dataset.q; cart[k] = Math.max(0, Math.min(PRODUCTS[k].max, (cart[k] || 0) + +q.dataset.d)); renderCart(); }
  });
  $('#cartBtn').addEventListener('click', () => openCart(true));
  $('#cartClose').addEventListener('click', () => openCart(false));
  $('#scrim').addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); $('#vpack').hidden = true; closeTrailer(); } });
  renderCart();

  /* ---------- trailer ---------- */
  const trailer = $('#trailer'), vid = $('#trailerVid');
  const closeTrailer = () => { if (trailer.hidden) return; trailer.hidden = true; vid.pause(); };
  $('#trailerBtn').addEventListener('click', () => { trailer.hidden = false; vid.play().catch(() => {}); });
  $('[data-close]', trailer).addEventListener('click', closeTrailer);

  /* ---------- scroll choreography ---------- */
  const lenis = reduce ? null : new Lenis({ lerp: .09, smoothWheel: true });
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

  const progSun = $('#progSun');
  const setProg = (n, name) => { $('#progNum').textContent = n; $('#progName').textContent = name; };
  ScrollTrigger.create({ trigger: document.body, start: 0, end: 'max', onUpdate: s => {
    const a = Math.PI * (1 - Math.min(1, s.progress * .96 + .02)); // dawn at the top of the page, night at the bottom
    progSun.setAttribute('cx', 32 + 28 * Math.cos(a)); progSun.setAttribute('cy', 31 - 28 * Math.sin(a));
  } });

  const build = () => {
    layout1(); layout2();
    draw(ctx1, frames.idle[0]);
    draw(ctx2, frames.rip[0]);

    /* 01: Hiro crouches and leaps out of frame, the camera follows him up into the sky */
    const st1 = { leap: 0 };
    const tl1 = gsap.timeline({ defaults: { ease: 'none' } });
    tl1.to('#cue', { autoAlpha: 0, duration: .06 }, 0)
      .to('#mbox', { autoAlpha: 0, scale: .6, duration: .12 }, .04)
      .to(st1, { leap: F.leap.n - 1, duration: .5, onUpdate: () => { const i = Math.round(st1.leap); leapI = i; draw(ctx1, i === 0 ? frames.idle[idleI] : frames.leap[i]); } }, .06)
      .to('#s1copy', { y: -80, autoAlpha: 0, duration: .16, ease: 'power1.in' }, .42)
      .to('.s1 .land', { yPercent: 90, duration: .36, ease: 'power2.in' }, .48)
      .to('.s1 .land', { autoAlpha: 0, duration: .2, ease: 'power1.in' }, .64)
      .to('.s1 .cliffwrap', { yPercent: 110, duration: .32, ease: 'power2.in' }, .48)
      .to('.s1 .sky img', { yPercent: 20, duration: .4 }, .48)
      .to('#sun', { yPercent: 80, duration: .4 }, .48)
      .to('.s1 .clouds', { yPercent: 70, autoAlpha: 0, duration: .4, ease: 'power1.in' }, .48)
      .to('.s1__stage', { backgroundColor: '#2f63c9', duration: .22 }, .7)
      .to('.s1 .sky', { autoAlpha: 0, duration: .22 }, .7)
      .fromTo('.s1fade', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, .55);
    ScrollTrigger.create({ trigger: '.s1', start: 'top top', end: '+=150%', pin: true, scrub: reduce ? true : .6, animation: tl1,
      onToggle: s => { s1Visible = s.isActive || s.progress < 1; if (s.isActive) setProg('01', 'The Call'); } });

    /* 02: Hiro rips the pack, cards burst out toward you and settle into a fan */
    const st2 = { rip: 0 };
    fp = fanPose(); let bp = burstPose();
    ScrollTrigger.addEventListener('refreshInit', () => { fanSpread(-1); fp = fanPose(); bp = burstPose(); });
    const tl2 = gsap.timeline({ defaults: { ease: 'none' } });
    tl2.from(cv2, { yPercent: 30, autoAlpha: 0, duration: .08, ease: 'power2.out' }, 0)
      .to(st2, { rip: F.rip.n - 1, duration: .28, onUpdate: () => draw(ctx2, frames.rip[Math.round(st2.rip)]), onComplete: () => say('packs') }, .04)
      .fromTo('#flash', { scale: 0, autoAlpha: 0 }, { scale: 160, autoAlpha: 1, duration: .05, ease: 'power2.out' }, .3)
      .to('#flash', { autoAlpha: 0, duration: .08 }, .35);
    allCards.forEach((c, i) => {
      tl2.fromTo(c, { x: 0, y: () => innerHeight * .1, z: 0, scale: .15, rotation: 0, rotationY: 0, opacity: 0 },
        { x: () => bp[i].x, y: () => bp[i].y, z: () => bp[i].z, scale: 1, rotation: () => bp[i].rotation, rotationY: () => bp[i].rotationY, opacity: 1, duration: .16, ease: 'power3.out' }, .31 + i * .006)
        .to(c, { x: () => fp[i].x, y: () => fp[i].y, z: () => fp[i].z, scale: () => fp[i].scale, rotation: () => fp[i].rotation, rotationY: 0, duration: .2, ease: 'power2.inOut' }, .5 + i * .01);
    });
    tl2.to(cv2, { x: () => small() ? 0 : -innerWidth * .36, y: () => small() ? innerHeight * .2 : 0, scale: small() ? .55 : .62, duration: .2, ease: 'power2.inOut' }, .48)
      .to(cv2, { autoAlpha: 0, yPercent: 25, duration: .12, ease: 'power2.in' }, .56)
      .to('#s2copy', { autoAlpha: 1, duration: .1 }, .68)
      .call(() => { if (!small()) hideSub(); }, null, .66)
      .from('#s2copy > *', { y: 30, autoAlpha: 0, stagger: .015, duration: .08, ease: 'power2.out' }, .68)
      .to('.fan', { y: -30, duration: .2 }, .8);
    const st2t = ScrollTrigger.create({ trigger: '.s2', start: 'top top', end: '+=200%', pin: true, scrub: reduce ? true : .6, animation: tl2, invalidateOnRefresh: true,
      onUpdate: s => { const live = s.progress > .72; if (live === fanLive) return; fanLive = live; if (!live) fanSpread(-1); allCards.forEach(c => { c.classList.toggle('is-live', live); c.style.pointerEvents = live ? 'auto' : 'none'; }); fan.style.pointerEvents = 'none'; },
      onToggle: s => { if (s.isActive) setProg('02', 'Rip a pack'); } });
    window.HQ = { $, $$, gsap, small, reduce, DPR, F, say, hideSub, LINES, PRODUCTS, renderCart, setProg, lenis, load };
    if (window.HQ_SCENES) window.HQ_SCENES();
    ScrollTrigger.refresh();
  };

  /* ---------- start ---------- */
  const start = async () => {
    frames.idle = (await loadAll(critical)).slice(6);
    $('#loader').classList.add('is-done');
    ambient(); dust();
    requestAnimationFrame(tickIdle);
    // first visit: the intro, then Hiro says hello
    if (!reduce) gsap.from('#s1copy > *', { y: 40, autoAlpha: 0, stagger: .1, duration: 1, ease: 'power3.out', delay: .2 });
    setTimeout(() => say('hero'), 1600);
    [frames.leap, frames.rip] = await Promise.all([Promise.all(seq('leap', F.leap.n).map(load)), Promise.all(seq('rip', F.rip.n).map(load))]);
    build();
  };
  addEventListener('resize', () => { layout1(); layout2(); });
  start();
})();

