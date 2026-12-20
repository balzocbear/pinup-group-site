/* AURA : bouton « Enter Aura » + fenêtre plein écran avec la photo de la façade en entier,
   et l'enseigne AURA de la photo qui grésille puis s'allume (avec de petits ratés ensuite).
   Seulement sur la page AURA. Pensé Android : pas de flou, pas de mode de fusion, pas de gros dégradé,
   pas d'IntersectionObserver. La lueur est une petite image déjà préparée, posée sur l'enseigne. */
window.AuraFx = (() => {
  const P = 'assets/aura/fx/';
  const AR = 2400 / 1173;               // format de facade.webp
  const SIGN = { l: 33.375, t: 34.186, w: 29.25, h: 49.361 };   // enseigne allumée (en % de la photo)
  const GLOW = { l: 29.667, t: 24.297, w: 36.208, h: 69.139 };  // lueur autour de l'enseigne
  const SX = .48;                       // centre horizontal de l'enseigne
  const TURN = { en: 'Turn your phone for full screen', th: 'หมุนมือถือเพื่อดูเต็มจอ', ko: '전체 화면은 휴대폰을 돌려주세요', ja: 'スマホを横にして全画面で', zh: '横屏观看全屏' };
  let m, stage, sign, hint, open = false, timers = [], buzz, ovOpen, ovShut;

  const pct = o => `left:${o.l}%;top:${o.t}%;width:${o.w}%;height:${o.h}%`;

  function build() {
    m = document.createElement('div');
    m.className = 'auram'; m.hidden = true;
    m.innerHTML = `
      <div class="aura-stage">
        <div class="aura-zoom">
          <img class="aura-base" alt="AURA Gogo Club" draggable="false">
          <div class="aura-dim"></div>
          <div class="aura-sign">
            <img class="aura-glow" alt="" draggable="false" style="${pct(GLOW)}">
            <img class="aura-on" alt="" draggable="false" style="${pct(SIGN)}">
          </div>
        </div>
      </div>
      <p class="aura-hint"></p>
      <button class="aura-x" aria-label="Close">✕</button>`;
    document.body.appendChild(m);
    stage = m.querySelector('.aura-stage');
    sign = m.querySelector('.aura-sign');
    hint = m.querySelector('.aura-hint');
    m.querySelector('.aura-x').addEventListener('click', () => { if (ovShut) ovShut(); else close(); });
    addEventListener('resize', size, { passive: true });
    addEventListener('orientationchange', () => setTimeout(size, 250), { passive: true });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) unlock(); size(); });
  }

  /* écran couché (ou PC) : la photo couvre tout l'écran.
     téléphone debout : la photo reste assez large pour que l'enseigne prenne presque toute la largeur. */
  function size() {
    if (!m || m.hidden) return;
    const vw = innerWidth, vh = innerHeight, land = vw >= vh;
    const w = land ? Math.max(vw, vh * AR) : Math.max(vw, Math.min(vh * AR, vw * 2.9));
    const h = w / AR;
    const left = Math.min(0, Math.max(vw - w, vw / 2 - SX * w));
    const top = h >= vh ? Math.min(0, Math.max(vh - h, vh / 2 - .55 * h)) : (vh - h) / 2;
    stage.style.cssText = `width:${Math.round(w)}px;height:${Math.round(h)}px;left:${Math.round(left)}px;top:${Math.round(top)}px`;
    hint.textContent = land ? '' : (TURN[document.documentElement.lang] || TURN.en);
  }

  /* Android : plein écran + écran couché, comme une vidéo. iPhone ne le permet pas : la photo s'adapte. */
  function goFull() {
    if (!matchMedia('(pointer:coarse)').matches || !m.requestFullscreen) return;
    try {
      m.requestFullscreen({ navigationUI: 'hide' })
        .then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : 0)
        .catch(() => {}).then(size);
    } catch (e) {}
  }
  function unlock() { try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {} }

  /* l'enseigne grésille quelques fois puis reste allumée ; ensuite, de temps en temps, un petit raté */
  function flicker() {
    const seq = [[0, .08], [240, .8], [300, .1], [560, 1], [610, .15], [700, .35], [800, .9], [850, .2], [1050, 1]];
    sign.style.opacity = 0; m.classList.remove('lit');
    seq.forEach(([t, o]) => timers.push(setTimeout(() => { sign.style.opacity = o; }, 400 + t)));
    timers.push(setTimeout(() => { m.classList.add('lit'); idle(); }, 1450));
    if (window.Sound && Sound.isOn()) {
      if (!buzz) { buzz = new Audio(P + 'buzz.mp3'); buzz.volume = .7; }
      try { buzz.currentTime = 0; } catch (e) {}
      timers.push(setTimeout(() => { const p = buzz.play(); if (p) p.catch(() => {}); }, 380));
    }
  }
  function idle() {
    timers.push(setTimeout(() => {
      if (!open) return;
      const rate = Math.random() < .5
        ? [[0, .3], [70, 1], [140, .55], [210, 1]]
        : [[0, .15], [90, .9], [150, .2], [330, 1]];
      rate.forEach(([t, o]) => timers.push(setTimeout(() => { sign.style.opacity = o; }, t)));
      timers.push(setTimeout(idle, 400));
    }, 4500 + Math.random() * 5500));
  }

  function load() {
    const imgs = [...m.querySelectorAll('img')], src = [P + 'facade.webp', P + 'sign-glow.webp', P + 'sign-on.webp'];
    imgs.forEach((im, i) => { if (!im.getAttribute('src')) im.src = src[i]; });
    return Promise.race([
      Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve())),
      new Promise(r => setTimeout(r, 2500))
    ]);
  }

  function show() {
    if (!m) build();
    m.hidden = false; open = true; document.body.classList.add('aura-lock');
    sign.style.opacity = 0; m.classList.remove('lit');
    size();
    goFull();
    m.classList.remove('in'); void m.offsetWidth; m.classList.add('in');
    if (ovOpen) ovOpen(close);
    if (window.Sound) Sound.sfx('open');
    load().then(() => { if (open) flicker(); });
  }

  function close() {
    if (!m || !open) return;
    open = false; m.hidden = true; m.classList.remove('lit'); document.body.classList.remove('aura-lock');
    timers.forEach(clearTimeout); timers = [];
    if (document.fullscreenElement) { unlock(); document.exitFullscreen().catch(() => {}); }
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
