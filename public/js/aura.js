/* AURA : bouton « Enter Aura » + fenêtre plein écran avec la façade en relief
   (penchement du téléphone, doigt, souris) et l'enseigne néon qui grésille puis s'allume.
   Seulement sur la page AURA. Pensé Android : pas de flou, pas de grosse lueur, pas d'IntersectionObserver. */
window.AuraFx = (() => {
  const P = 'assets/aura/fx/';
  const HINT = { en: 'Tilt your phone or swipe', th: 'เอียงมือถือหรือปัดหน้าจอ', ko: '휴대폰을 기울이거나 밀어보세요', ja: 'スマホを傾けるかスワイプ', zh: '倾斜手机或滑动屏幕' };
  const AR = 2000 / 1211;
  let m, stage, ls, nn, fond, raf = 0, open = false, timers = [], buzz, ovOpen, ovShut;
  let tx = 0, ty = 0, cx = 0, cy = 0, dragX = 0, dragY = 0, tiltX = 0, tiltY = 0, mouseX = 0, mouseY = 0, g0 = null, b0 = null, sx = 0, sy = 0, dragging = false;
  const clamp = v => Math.max(-1, Math.min(1, v));

  function build() {
    m = document.createElement('div');
    m.className = 'auram'; m.hidden = true;
    m.innerHTML = `
      <div class="aura-stage">
        <div class="aura-l al1"><img alt="" draggable="false"></div>
        <div class="aura-l al2"><img alt="" draggable="false"></div>
        <div class="aura-l al3"><img class="aura-pl" alt="" draggable="false"><img class="aura-nn" alt="AURA" draggable="false"></div>
      </div>
      <p class="aura-hint"></p>
      <button class="aura-x" aria-label="Close">✕</button>`;
    document.body.appendChild(m);
    stage = m.querySelector('.aura-stage');
    ls = [...m.querySelectorAll('.aura-l')];
    nn = m.querySelector('.aura-nn');
    fond = ls[0];
    m.querySelector('.aura-x').addEventListener('click', () => { if (ovShut) ovShut(); else close(); });
    m.addEventListener('mousemove', e => { mouseX = clamp(e.clientX / innerWidth * 2 - 1); mouseY = clamp(e.clientY / innerHeight * 2 - 1); });
    m.addEventListener('mouseleave', () => { mouseX = mouseY = 0; });
    m.addEventListener('touchstart', e => { const t = e.touches[0]; dragging = true; sx = t.clientX - dragX * 140; sy = t.clientY - dragY * 140; }, { passive: true });
    m.addEventListener('touchmove', e => { const t = e.touches[0]; dragX = clamp((t.clientX - sx) / 140); dragY = clamp((t.clientY - sy) / 140); }, { passive: true });
    m.addEventListener('touchend', () => { dragging = false; }, { passive: true });
    addEventListener('resize', size, { passive: true });
  }

  /* la scène garde son format ; sur téléphone en portrait elle déborde un peu sur les côtés pour que l'enseigne reste grande */
  function size() {
    if (!m || m.hidden) return;
    const vw = innerWidth, vh = innerHeight;
    const w = Math.round(Math.max(vw, Math.min(vh * AR, vw * 2)));
    stage.style.width = w + 'px'; stage.style.height = Math.round(w / AR) + 'px';
  }

  function onTilt(e) {
    if (e.gamma == null || e.beta == null) return;
    if (g0 === null) { g0 = e.gamma; b0 = e.beta; }
    tiltX = clamp((e.gamma - g0) / 18); tiltY = clamp((e.beta - b0) / 18);
  }

  function loop() {
    if (!open) return;
    if (!dragging) { dragX *= .96; dragY *= .96; }
    tx = clamp(tiltX + dragX + mouseX); ty = clamp(tiltY + dragY + mouseY);
    cx += (tx - cx) * .08; cy += (ty - cy) * .08;
    const w = stage.offsetWidth / 100;
    ls[0].style.transform = `translate3d(${(-cx * .45 * w).toFixed(1)}px,${(-cy * .3 * w).toFixed(1)}px,0) scale(1.04)`;
    ls[1].style.transform = `translate3d(${(cx * .55 * w).toFixed(1)}px,${(cy * .35 * w).toFixed(1)}px,0) scale(1.04)`;
    ls[2].style.transform = `translate3d(${(cx * 1.3 * w).toFixed(1)}px,${(cy * .8 * w).toFixed(1)}px,0) scale(1.04)`;
    stage.style.transform = `translate(-50%,-50%) rotateY(${(cx * 3).toFixed(2)}deg) rotateX(${(-cy * 2).toFixed(2)}deg)`;
    raf = requestAnimationFrame(loop);
  }

  /* l'enseigne grésille quelques fois puis reste allumée ; ensuite, de temps en temps, un petit raté */
  function flicker() {
    const seq = [[0, .1], [220, .85], [280, .12], [520, 1], [570, .2], [660, .3], [760, .95], [810, .25], [980, 1]];
    nn.style.opacity = .1; fond.classList.remove('lit');
    seq.forEach(([t, o]) => timers.push(setTimeout(() => { nn.style.opacity = o; }, 300 + t)));
    timers.push(setTimeout(() => { fond.classList.add('lit'); idle(); }, 1300));
    if (window.Sound && Sound.isOn()) {
      if (!buzz) { buzz = new Audio(P + 'buzz.mp3'); buzz.volume = .7; }
      try { buzz.currentTime = 0; } catch (e) {}
      timers.push(setTimeout(() => { const p = buzz.play(); if (p) p.catch(() => {}); }, 280));
    }
  }
  function idle() {
    timers.push(setTimeout(() => {
      if (!open) return;
      nn.style.opacity = .35;
      timers.push(setTimeout(() => { nn.style.opacity = 1; }, 70));
      timers.push(setTimeout(() => { nn.style.opacity = .6; }, 140));
      timers.push(setTimeout(() => { nn.style.opacity = 1; idle(); }, 200));
    }, 5000 + Math.random() * 5000));
  }

  function load() {
    const imgs = [...m.querySelectorAll('img')], src = [P + 'fond.webp', P + 'arches.webp', P + 'plaque.webp', P + 'neon.webp'];
    imgs.forEach((im, i) => { if (!im.getAttribute('src')) im.src = src[i]; });
    return Promise.race([
      Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve())),
      new Promise(r => setTimeout(r, 2500))
    ]);
  }

  function show() {
    if (!m) build();
    m.querySelector('.aura-hint').textContent = HINT[document.documentElement.lang] || HINT.en;
    /* iPhone : l'autorisation du capteur doit être demandée pendant le tap */
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') D.requestPermission().then(s => { if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
    else addEventListener('deviceorientation', onTilt);
    g0 = b0 = null; tiltX = tiltY = dragX = dragY = mouseX = mouseY = cx = cy = 0;
    m.hidden = false; open = true; document.body.classList.add('aura-lock');
    size();
    nn.style.opacity = .1;
    m.classList.remove('in'); void m.offsetWidth; m.classList.add('in');
    if (ovOpen) ovOpen(close);
    if (window.Sound) Sound.sfx('open');
    raf = requestAnimationFrame(loop);
    load().then(() => { if (open) flicker(); });
  }

  function close() {
    if (!m || !open) return;
    open = false; m.hidden = true; document.body.classList.remove('aura-lock');
    cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = [];
    removeEventListener('deviceorientation', onTilt);
    if (buzz) buzz.pause();
    if (window.Sound) Sound.sfx('close');
  }

  /* appelé par la page AURA après son affichage */
  function mount(w, oo, os) {
    ovOpen = oo; ovShut = os;
    const chips = document.querySelector('.hero-l .chips');
    if (!chips || document.querySelector('.aura-enter')) return;
    const b = document.createElement('button');
    b.className = 'aura-enter'; b.type = 'button';
    b.innerHTML = '<span>Enter Aura</span>';
    b.addEventListener('click', show);
    chips.insertAdjacentElement('afterend', b);
  }

  return { mount, close };
})();
