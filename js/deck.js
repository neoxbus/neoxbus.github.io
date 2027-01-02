/* โหมดนำเสนอ 16:9 เริ่มจากส่วนที่กำลังอ่าน ใช้ลูกศร รีโมตพรีเซนต์ หรือปัดจอได้ */
window.SiteDeck = (() => {
  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="deck" aria-label="โหมดนำเสนอ"><div class="deck-box">
      <div class="stage" tabindex="-1" aria-live="polite"></div>
      <div class="deck-bar">
        <button type="button" data-go="-1">ก่อนหน้า</button>
        <span class="deck-count"></span>
        <button type="button" data-go="1">ถัดไป</button>
        <button type="button" data-full>เต็มหน้าจอ</button>
        <button type="button" data-close>กลับไปอ่าน</button>
      </div></div></dialog>`);
  const deck = document.querySelector('.deck');
  const $ = (s) => deck.querySelector(s);
  const box = $('.deck-box');
  const stage = $('.stage');
  let slides = [];
  let now = 0;
  let from = '';

  function show(i) {
    now = Math.min(slides.length - 1, Math.max(0, i));
    stage.innerHTML = `<section class="slide">${slides[now].html}</section>`;
    stage.scrollTop = 0;
    stage.style.setProperty('--done', (now + 1) / slides.length);
    $('.deck-count').textContent = `${now + 1} / ${slides.length}`;
    $('[data-go="-1"]').disabled = now === 0;
    $('[data-go="1"]').disabled = now === slides.length - 1;
  }

  function open() {
    slides = SiteSlides[document.body.classList.contains('playground') ? 'playground' : 'home'](CONTENT);
    const seen = slides.filter((s) => document.getElementById(s.at)?.getBoundingClientRect().top < innerHeight / 2);
    from = seen.at(-1)?.at || slides[0].at;
    deck.showModal();
    show(slides.findIndex((s) => s.at === from));
    stage.focus();
  }

  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else box.requestFullscreen().catch(() => {}); // เบราว์เซอร์ไม่อนุญาต ก็ยังนำเสนอในหน้าต่างได้
    stage.focus();
  }
  $('[data-full]').hidden = !document.fullscreenEnabled;
  document.addEventListener('fullscreenchange', () => {
    $('[data-full]').textContent = document.fullscreenElement ? 'ออกจากเต็มหน้าจอ' : 'เต็มหน้าจอ';
  });

  deck.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.go) show(now + Number(button.dataset.go));
    else if ('full' in button.dataset) full();
    else deck.close();
  });
  const KEYS = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Home: -Infinity, End: Infinity };
  deck.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.key === ' ' && e.target.closest('button, a'))) return;
    if (KEYS[e.key]) { e.preventDefault(); show(now + KEYS[e.key]); }
    else if (e.code === 'KeyF') full();
  });
  let startX = 0;
  stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) show(now + (moved < 0 ? 1 : -1));
  });

  // กลับมาอ่านต่อตรงส่วนเดียวกับสไลด์สุดท้ายที่เปิด
  deck.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    if (slides[now].at !== from) document.getElementById(slides[now].at)?.scrollIntoView({ behavior: 'instant' });
  });
  addEventListener('popstate', () => deck.close());
  return { open };
})();
