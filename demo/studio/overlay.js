// Injected into every page during recording (page.addInitScript).
// Adds a visible cursor with click ripples, feature callouts, spotlight rings,
// smooth zoom, smooth scrolling, and gradient wipe transitions.
(() => {
  if (window.__demo) return
  const css = `
    html.demo-recording ::-webkit-scrollbar { display: none; }
    html.demo-recording { scrollbar-width: none; }
    #demo-layer { position: fixed; inset: 0; pointer-events: none; z-index: 2147483647; font-family: 'Plus Jakarta Sans Variable', 'Inter', sans-serif; }
    #demo-cursor { position: absolute; left: 0; top: 0; width: 34px; height: 34px; transform: translate(-100px, -100px); transition: transform 0s; will-change: transform; }
    #demo-cursor svg { width: 34px; height: 34px; filter: drop-shadow(0 3px 6px rgb(23 21 43 / 45%)); }
    #demo-cursor .halo { position: absolute; left: -20px; top: -20px; width: 44px; height: 44px; border-radius: 50%; background: radial-gradient(circle, rgb(123 53 255 / 35%), rgb(123 53 255 / 0) 70%); }
    .demo-ripple { position: absolute; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; border: 3px solid #7B35FF; background: rgb(123 53 255 / 22%); animation: demo-ripple .65s cubic-bezier(.2,.8,.2,1) forwards; }
    @keyframes demo-ripple { to { transform: scale(5.5); opacity: 0; } }
    #demo-callout { position: absolute; left: 44px; bottom: 150px; display: flex; align-items: stretch; gap: 0; border-radius: 22px; overflow: hidden; box-shadow: 0 24px 60px rgb(53 16 184 / 40%); transform: translateX(-120%); transition: transform .7s cubic-bezier(.2,.9,.2,1.1); }
    #demo-callout.show { transform: none; }
    #demo-callout .bar { width: 10px; background: linear-gradient(180deg, #E8B6FF, #7B35FF); }
    #demo-callout .body { padding: 20px 30px 20px 24px; background: rgb(23 21 43 / 92%); backdrop-filter: blur(12px); color: #fff; }
    #demo-callout strong { display: block; font-size: 30px; font-weight: 800; letter-spacing: -0.01em; }
    #demo-callout small { display: block; margin-top: 4px; font-size: 20px; color: #C7A8FF; font-weight: 600; }
    .demo-spot { position: absolute; border-radius: 18px; border: 4px solid #7B35FF; box-shadow: 0 0 0 9999px rgb(23 21 43 / 0%), 0 0 40px rgb(123 53 255 / 55%); opacity: 0; transition: opacity .45s, box-shadow .6s; }
    .demo-spot.show { opacity: 1; box-shadow: 0 0 0 9999px rgb(23 21 43 / 28%), 0 0 40px rgb(123 53 255 / 55%); animation: demo-spot 1.4s ease-in-out infinite; }
    @keyframes demo-spot { 50% { border-color: #E8B6FF; } }
    #demo-wipe { position: absolute; inset: 0; background: linear-gradient(110deg, #17152B 0%, #3510B8 45%, #7B35FF 75%, #E8B6FF 100%); transform: translateX(-105%); transition: transform .5s cubic-bezier(.7,0,.3,1); }
    #demo-wipe.cover { transform: none; }
    #demo-wipe .wipe-logo { position: absolute; left: 50%; top: 50%; height: 104px; transform: translate(-50%, -50%) scale(.86); opacity: 0; filter: drop-shadow(0 12px 40px rgb(123 53 255 / 70%)); transition: opacity .35s .18s, transform .6s .18s cubic-bezier(.2,.9,.2,1.15); }
    #demo-wipe.cover .wipe-logo { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    #demo-wipe .wipe-shine { position: absolute; inset: 0; background: linear-gradient(105deg, transparent 35%, rgb(255 255 255 / 22%) 50%, transparent 65%); transform: translateX(-100%); }
    #demo-wipe.cover .wipe-shine { animation: demo-shine 1.1s .25s ease-out forwards; }
    @keyframes demo-shine { to { transform: translateX(100%); } }
    #demo-wipe.gone { transform: translateX(105%); }
    #demo-wipe.instant, #demo-wipe.instant .wipe-logo { transition: none; }
    body.demo-zoomable { transition: transform 1s cubic-bezier(.45,0,.2,1); transform-origin: 0 0; }
  `
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M4 2.5 L4 19.5 L8.6 15.2 L11.6 21.8 L14.6 20.4 L11.7 14 L18 14 Z" fill="#17152B" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'

  let layer, cursor, callout, wipe
  const pos = { x: -100, y: -100 }
  function mount() {
    if (layer || !document.documentElement) return
    document.documentElement.classList.add('demo-recording')
    const style = document.createElement('style'); style.textContent = css
    document.documentElement.appendChild(style)
    layer = document.createElement('div'); layer.id = 'demo-layer'
    layer.innerHTML = `<div id="demo-wipe"><div class="wipe-shine"></div><img class="wipe-logo" src="/brand/aiscripto-dark.png" alt=""></div><div id="demo-callout"><div class="bar"></div><div class="body"><strong></strong><small></small></div></div><div id="demo-cursor"><div class="halo"></div>${ARROW}</div>`
    document.documentElement.appendChild(layer)
    cursor = layer.querySelector('#demo-cursor'); callout = layer.querySelector('#demo-callout'); wipe = layer.querySelector('#demo-wipe')
    if (location.pathname.startsWith('/studio/')) cursor.style.display = 'none'
    if (sessionStorage.getItem('demo-wipe') === 'cover') { wipe.classList.add('instant', 'cover') }
    const saved = JSON.parse(sessionStorage.getItem('demo-cursor') || 'null')
    if (saved) move(saved.x, saved.y)
  }
  function move(x, y) {
    pos.x = x; pos.y = y
    if (cursor) cursor.style.transform = `translate(${x - 4}px, ${y - 2}px)`
    sessionStorage.setItem('demo-cursor', JSON.stringify(pos))
  }
  document.addEventListener('mousemove', (e) => move(e.clientX, e.clientY), true)
  document.addEventListener('mousedown', (e) => {
    const r = document.createElement('div'); r.className = 'demo-ripple'
    r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`
    layer?.appendChild(r); setTimeout(() => r.remove(), 700)
  }, true)

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  // Accepts CSS selectors plus Playwright-style "selector >> nth=N".
  const el = (target) => {
    if (typeof target !== 'string') return target
    const [sel, nth] = target.split(/\s*>>\s*nth=/)
    return nth === undefined ? document.querySelector(sel) : document.querySelectorAll(sel)[Number(nth)]
  }
  const rectOf = (target) => (target && typeof target === 'object' && 'width' in target ? target : el(target)?.getBoundingClientRect())
  const scroller = () => document.querySelector('.page-content')?.scrollHeight > innerHeight && getComputedStyle(document.querySelector('.page-content')).overflowY !== 'visible' ? document.querySelector('.page-content') : document.scrollingElement

  window.__demo = {
    mount,
    async callout(title, sub) {
      mount(); callout.querySelector('strong').textContent = title; callout.querySelector('small').textContent = sub || ''
      callout.classList.add('show')
    },
    hideCallout() { callout?.classList.remove('show') },
    async spotlight(target, pad = 10, ms = 2200) {
      mount(); const r = rectOf(target); if (!r) return
      const s = document.createElement('div'); s.className = 'demo-spot'
      Object.assign(s.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` })
      layer.appendChild(s); await sleep(30); s.classList.add('show')
      await sleep(ms); s.classList.remove('show'); await sleep(450); s.remove()
    },
    async zoom(target, scale = 1.6) {
      const r = rectOf(target); if (!r) return
      document.body.classList.add('demo-zoomable')
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      // Body scales around its own top-left corner, which sits at -scrollY in the viewport.
      // Center the target, but never pull the page edge into view.
      const S = scrollY, H = document.body.scrollHeight
      const tx = Math.min(0, Math.max(innerWidth * (1 - scale), innerWidth / 2 - cx * scale))
      const ty = Math.min(S, Math.max(innerHeight + S - H * scale, innerHeight / 2 + S - (cy + S) * scale))
      document.body.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
      await sleep(1000)
    },
    async unzoom() { document.body.style.transform = ''; await sleep(1000) },
    async scrollTo(target, ms = 1400, offset = 140) {
      const box = scroller()
      const r = typeof target === 'number' ? null : rectOf(target)
      const from = box.scrollTop
      const to = r ? from + r.top - offset : target
      const start = performance.now()
      while (true) {
        const t = Math.min(1, (performance.now() - start) / ms)
        box.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' })
        if (t >= 1) break
        await sleep(16)
      }
    },
    async cover() { mount(); wipe.classList.remove('instant', 'gone'); await sleep(20); wipe.classList.add('cover'); sessionStorage.setItem('demo-wipe', 'cover'); await sleep(700) },
    async reveal() { mount(); wipe.classList.remove('instant'); await sleep(20); wipe.classList.add('gone'); wipe.classList.remove('cover'); sessionStorage.removeItem('demo-wipe'); await sleep(520); wipe.classList.add('instant'); wipe.classList.remove('gone') },
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount()
})()
