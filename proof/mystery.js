/* Mystery chest: the chest on the cliff flies to the centre, bursts open, a sealed pack rises,
   the pack is ripped open and the gold 1/1 spins out, then stays in the middle to be spun by hand. */
(() => {
  const $ = s => document.querySelector(s);
  const btn = $('#mbox'), dlg = $('#mbx');
  if (!btn || !dlg || !window.gsap) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chest = $('#mbxChest'), closedImg = $('.mbx__closed', dlg), openImg = $('.mbx__open', dlg);
  const pack = $('#mbxPack'), wrap = $('#mbxWrap'), wtop = $('.mbx__wtop', dlg), wbody = $('.mbx__wbody', dlg), tear = $('.mbx__tear', dlg);
  const card = $('#mbxCard'), rays = $('.mbx__rays', dlg), hint = $('#mbxHint'), ui = $('#mbxUi'), stage = $('.mbx__stage', dlg);
  const veil = $('.mbx__veil', dlg);

  /* ---------- particles ---------- */
  const cv = $('#mbxFx'), cx = cv.getContext('2d');
  let parts = [], raf = 0, W = 0, H = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  const star = (r) => { cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .38 : r; cx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } cx.closePath(); cx.fill(); };
  const tick = () => {
    cx.clearRect(0, 0, W, H);
    parts = parts.filter(p => (p.t += 1) < p.life);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      const k = 1 - p.t / p.life; cx.save(); cx.globalAlpha = Math.min(1, k * 1.6); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      if (p.s === 'star') star(p.z * (.6 + k * .4));
      else if (p.s === 'shred') { cx.scale(1, Math.cos(p.t * .25)); cx.fillRect(-p.z, -p.z * .45, p.z * 2, p.z * .9); }
      else { cx.beginPath(); cx.arc(0, 0, p.z * k, 0, 7); cx.fill(); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  };
  const burst = (x, y, n, o = {}) => {
    if (reduce) return;
    const cols = o.cols || ['#ffd34d', '#fff3c4', '#ffb020', '#ff2d8a', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = (o.dir ?? -Math.PI / 2) + (Math.random() - .5) * (o.spread ?? Math.PI * 2), sp = (o.speed || 9) * (.35 + Math.random() * .9);
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g ?? .16, drag: o.drag ?? .965, t: 0, life: (o.life || 70) * (.6 + Math.random() * .7),
        z: (o.z || 5) * (.5 + Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], s: o.shape ? o.shape : (i % 3 ? 'star' : 'dot') });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

  /* ---------- card: drag to spin, tilt and shine ---------- */
  let ry = 0, rx = 0, vy = 0, drag = null, spinLive = false, inert = 0;
  const paint = () => {
    gsap.set(card, { rotationY: ry, rotationX: rx });
    const f = ((ry % 360) + 360) % 360;
    card.style.setProperty('--fx', (50 + Math.sin(f * Math.PI / 180) * 50) + '%');
    card.style.setProperty('--gx', (50 - Math.sin(f * Math.PI / 180) * 45) + '%');
  };
  const coast = () => { if (drag || !spinLive) return; vy *= .95; ry += vy; rx *= .9;
    if (Math.abs(vy) < .05) { const tgt = Math.round(ry / 360) * 360; gsap.to({ v: ry }, { v: tgt, duration: .9, ease: 'power3.out', onUpdate() { ry = this.targets()[0].v; paint(); } }); inert = 0; return; }
    paint(); inert = requestAnimationFrame(coast); };
  card.addEventListener('pointerdown', e => { if (!spinLive) return; cancelAnimationFrame(inert); gsap.killTweensOf(card); drag = { x: e.clientX, y: e.clientY, t: performance.now() }; card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e => {
    if (!spinLive) return;
    if (!drag) { const r = card.getBoundingClientRect(); card.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%'); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    vy = dx * .5; ry += dx * .5; rx = Math.max(-25, Math.min(25, rx - dy * .3)); paint();
  });
  const release = () => { if (!drag) return; drag = null; inert = requestAnimationFrame(coast); };
  card.addEventListener('pointerup', release); card.addEventListener('pointercancel', release);
  card.addEventListener('keydown', e => { if (!spinLive) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { vy = e.key === 'ArrowLeft' ? -14 : 14; cancelAnimationFrame(inert); inert = requestAnimationFrame(coast); } });

  /* ---------- sequence ---------- */
  let tl = null, phase = 'idle', lastFocus = null;
  const reset = () => {
    gsap.killTweensOf([chest, closedImg, openImg, pack, wtop, wbody, tear, card, rays, hint, ui, stage, veil]);
    gsap.set(chest, { clearProps: 'all' }); gsap.set(closedImg, { opacity: 1 }); gsap.set(openImg, { opacity: 0 });
    gsap.set(pack, { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: 0, pointerEvents: 'none' });
    gsap.set([wtop, wbody], { clearProps: 'transform,opacity' }); gsap.set(wrap, { display: 'block' }); gsap.set(tear, { opacity: 0 });
    gsap.set(card, { autoAlpha: 0, y: 0, scale: .9, rotationY: 180, rotationX: 0 }); ry = 180; rx = 0; spinLive = false; card.tabIndex = -1;
    gsap.set(rays, { opacity: 0 }); gsap.set(hint, { opacity: 0 }); gsap.set(ui, { autoAlpha: 0, y: 20 }); gsap.set(stage, { x: 0, y: 0 });
    parts = [];
  };

  const open = () => {
    if (phase !== 'idle') return;
    phase = 'chest'; lastFocus = document.activeElement;
    window.HQ?.lenis?.stop(); document.documentElement.style.overflow = 'hidden';
    dlg.hidden = false; size(); reset();
    const [bx, by, br] = centre(btn.querySelector('img'));
    btn.style.visibility = 'hidden';
    $('#mbxClose').focus({ preventScroll: true });
    if (reduce) { // straight to the card
      gsap.set(chest, { autoAlpha: 0 }); gsap.set(pack, { autoAlpha: 1, pointerEvents: 'auto' }); gsap.set(wrap, { display: 'none' });
      gsap.set(card, { autoAlpha: 1, scale: 1, rotationY: 0 }); ry = 0; spinLive = true; card.tabIndex = 0;
      gsap.set(ui, { autoAlpha: 1, y: 0 }); gsap.set(rays, { opacity: .5 }); phase = 'card'; return;
    }
    const [sx, sy, sr] = centre(chest);
    tl = gsap.timeline();
    tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .45 }, 0)
      // fly from the cliff to the centre on a little arc
      .fromTo(chest, { x: bx - sx, y: by - sy, scale: br.width / sr.width, rotation: -8 },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.inOut' }, 0)
      // the chest strains: shakes harder and harder, glowing brighter
      .to(chest, { keyframes: { rotation: [-3, 3, -4, 4, -6, 6, -7, 7, 0], scale: [1, 1.02, 1, 1.04, 1.02, 1.06, 1.04, 1.08, 1.1] }, duration: 1, ease: 'none' }, 1.05)
      .to(closedImg, { filter: 'drop-shadow(0 0 60px rgba(255,220,120,1)) brightness(1.25)', duration: 1 }, 1.05)
      .add(() => { const [x, y] = centre(chest); burst(x, y, 14, { speed: 3, g: -.03, life: 60, z: 4 }); }, 1.4)
      // BURST: flash, swap to the open chest, rays and a fountain of sparks
      .add(() => {
        flash(); const [x, y, r] = centre(chest);
        burst(x, y - r.height * .15, 90, { dir: -Math.PI / 2, spread: Math.PI * 1.1, speed: 15, z: 7, life: 90 });
        burst(x, y - r.height * .1, 40, { speed: 9, z: 5, cols: ['#ff2d8a', '#b065ff', '#3ddcff', '#ffd34d'], life: 70 });
      }, 2.05)
      .set(closedImg, { opacity: 0 }, 2.1).set(openImg, { opacity: 1 }, 2.1)
      .to(chest, { scale: 1, rotation: 0, duration: .5, ease: 'back.out(3)' }, 2.1)
      .to(stage, { keyframes: { x: [10, -8, 6, -3, 0], y: [-6, 5, -3, 0] }, duration: .45, ease: 'none' }, 2.1)
      .to(rays, { opacity: 1, duration: .8, ease: 'power2.out' }, 2.1)
      // the sealed pack rises out of the light while the chest sinks away
      .fromTo(pack, { autoAlpha: 0, y: () => sr.height * .02, scale: .25, rotation: -8 },
        { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.3, ease: 'power3.out' }, 2.35)
      .to(chest, { y: () => innerHeight * .42, scale: .7, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 2.6)
      .to(rays, { opacity: .55, duration: 1 }, 3.2)
      .add(() => { phase = 'pack'; gsap.set(pack, { pointerEvents: 'auto' }); wrap.focus({ preventScroll: true }); packIdle(); }, 3.5)
      .to(hint, { opacity: 1, duration: .4 }, 3.5);
  };
  let idleTw = null;
  const packIdle = () => { idleTw = gsap.to(pack, { y: -10, rotation: 1.5, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }); };
  const flash = () => {
    const f = document.createElement('div');
    f.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 50% 45%,#fff,rgba(255,240,200,.85) 30%,rgba(255,200,80,.3) 60%,transparent 80%)';
    dlg.appendChild(f); gsap.fromTo(f, { opacity: 0 }, { opacity: 1, duration: .08, yoyo: true, repeat: 1, onComplete: () => gsap.to(f, { opacity: 0, duration: .5, onComplete: () => f.remove() }) });
  };

  const rip = () => {
    if (phase !== 'pack') return;
    phase = 'rip'; idleTw?.kill(); gsap.to(hint, { opacity: 0, duration: .2 });
    const [x, y, r] = centre(wrap), ty = r.top + r.height * .18;
    const t = gsap.timeline();
    t.to(pack, { rotation: 0, y: 0, duration: .15 }, 0)
      .to(wrap, { keyframes: { x: [-4, 4, -3, 0] }, duration: .25 }, 0)
      .to(tear, { opacity: 1, duration: .12 }, .2)
      .add(() => { burst(x, ty, 36, { speed: 9, z: 6, shape: 'shred', cols: ['#e9e4ff', '#b9a8ff', '#8fe8ff', '#ffc8f0', '#fff3c4'], g: .22, life: 80 });
        burst(x, ty, 30, { dir: -Math.PI / 2, spread: Math.PI * .8, speed: 11, z: 5 }); }, .25)
      // the top strip tears off and spins away
      .to(wtop, { x: r.width * .55, y: -r.height * .35, rotation: 38, opacity: 0, duration: .8, ease: 'power2.out' }, .25)
      // the body of the wrapper drops away, the card stays
      .set(card, { autoAlpha: 1 }, .3)
      .to(wbody, { y: r.height * .9, rotation: -7, opacity: 0, duration: .9, ease: 'power2.in' }, .4)
      .to(tear, { opacity: 0, duration: .3 }, .5)
      // the card rises and spins round to show its face
      .fromTo(card, { y: r.height * .06, scale: .9 }, { y: 0, scale: 1, duration: .8, ease: 'power3.out' }, .5)
      .to({ v: 180 }, { v: 720, duration: 1.9, ease: 'power3.out', onUpdate() { ry = this.targets()[0].v; paint(); } }, .6)
      .to(rays, { opacity: 1, duration: .6 }, .6)
      .add(() => { const [cx2, cy2] = centre(card); burst(cx2, cy2, 70, { speed: 13, z: 6, life: 95 }); }, 1.9)
      .set(wrap, { display: 'none' }, 1.4)
      .to(ui, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 2)
      .add(() => { ry = 0; paint(); phase = 'card'; spinLive = true; card.tabIndex = 0; }, 2.5);
  };

  const close = () => {
    if (phase === 'idle') return;
    tl?.kill(); idleTw?.kill(); cancelAnimationFrame(inert); spinLive = false;
    gsap.to(dlg, { opacity: 0, duration: .35, onComplete: () => {
      dlg.hidden = true; gsap.set(dlg, { opacity: 1 }); parts = []; cx.clearRect(0, 0, W, H);
      document.documentElement.style.overflow = ''; window.HQ?.lenis?.start();
      btn.style.visibility = ''; gsap.fromTo(btn, { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: 'back.out(2)', clearProps: 'transform' });
      phase = 'idle'; (lastFocus || btn).focus?.({ preventScroll: true });
    } });
  };

  btn.addEventListener('click', open);
  wrap.addEventListener('click', rip);
  $('#mbxClose').addEventListener('click', close);
  $('#mbxAgain').addEventListener('click', () => { phase = 'idle'; dlg.hidden = true; open(); });
  dlg.querySelector('[data-add]').addEventListener('click', () => setTimeout(close, 50));
  veil.addEventListener('click', () => { if (phase === 'card') close(); });
  addEventListener('keydown', e => { if (!dlg.hidden && e.key === 'Escape') close(); });
  addEventListener('resize', () => { if (!dlg.hidden) size(); });
})();
