/* เติมเนื้อหาลงหน้า สลับสองโลก และดูแลเมนูกับปุ่มคัดลอกอีเมล */
(() => {
  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = {
    home: { file: './', title: `${CONTENT.name} | ${CONTENT.role}` },
    playground: { file: 'playground.html', title: `นอกเวลางาน | ${CONTENT.name}` },
  };
  let page = app.dataset.page;

  // ผู้ชมที่เคยกดสวิตช์แล้ว ให้ใช้โลกที่เขาเลือกจนกว่าจะปิดแท็บ
  const choice = {
    made: () => { try { return sessionStorage.getItem('world-chosen') === 'yes'; } catch { return false; } },
    save: () => { try { sessionStorage.setItem('world-chosen', 'yes'); } catch { /* จำไม่ได้ก็ยังสลับได้ */ } },
  };

  $('.brand').insertAdjacentText('beforeend', CONTENT.name);
  // Avatar ใส่เสื้อสีตามธาตุของวัน เปิดหน้าค้างข้ามคืนก็เปลี่ยนให้
  const dress = () => {
    const e = SiteElement.today();
    const src = `images/avatar-${e.key}.webp`;
    const img = $('.brand img');
    if (img.getAttribute('src') !== src) img.src = src;
    img.title = `วันนี้วันธาตุ${e.th} ใส่เสื้อสี${e.shirt}`;
  };
  dress();
  document.addEventListener('visibilitychange', dress);

  const menu = $('#menu');
  const menuButton = $('.menu-button');
  const setOpen = (open) => {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'ปิด' : 'เมนู';
  };
  menuButton.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); menuButton.focus(); }
  });

  function show(next) {
    page = next;
    app.innerHTML = SiteRender[page](CONTENT);
    menu.innerHTML = SiteRender.nav(CONTENT, page);
    setOpen(false);
    document.body.classList.toggle('playground', page === 'playground');
    document.title = PAGES[page].title;
    window.SiteReading?.refresh();
    window.SiteIcons?.start();
    window.SiteLive?.start();
  }

  // โลกใหม่แผ่เป็นวงกลมจากจุดที่กด
  function flip(from) {
    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const next = page === 'home' ? 'playground' : 'home';
    choice.save();
    const change = () => {
      // เปิดจากไฟล์ในเครื่องเปลี่ยน URL ไม่ได้ แต่ยังสลับโลกได้
      try { history.pushState(null, '', PAGES[next].file); } catch { /* ใช้ URL เดิม */ }
      show(next);
      scrollTo({ top: 0, behavior: 'instant' });
      $('.worlds button')?.focus({ preventScroll: true });
    };
    if (calm.matches || !document.startViewTransition) { change(); return; }
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(change).ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.6, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
    )).catch(() => {});
  }

  async function copyEmail(button) {
    const label = button.querySelector('[aria-live]');
    const original = (button.dataset.label ||= label.textContent);
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      label.textContent = 'คัดลอกแล้ว';
    } catch {
      label.textContent = 'คัดลอกไม่ได้ กรุณาเลือกข้อความอีเมลเอง';
    }
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { label.textContent = original; }, 2500);
  }

  app.addEventListener('click', (e) => {
    const worlds = e.target.closest('.worlds');
    const link = e.target.closest('[data-flip]');
    const copy = e.target.closest('[data-copy]');
    if (worlds) flip(worlds.querySelector('button'));
    else if (link && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); flip(link); }
    else if (copy) copyEmail(copy);
  });

  // ย้อนกลับหรือไปข้างหน้าแล้วต้องได้โลกที่ตรงกับ URL
  addEventListener('popstate', () => {
    const next = /\/playground(\.html)?$/.test(location.pathname) ? 'playground' : 'home';
    if (location.protocol !== 'file:' && next !== page) { show(next); toHash(); }
  });

  // เนื้อหาถูกเติมหลังเปิดหน้า จึงต้องเลื่อนไปยังส่วนที่ลิงก์ระบุเอง
  function toHash() {
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  // เปิดหน้าแรกนอกเวลางาน ให้เริ่มที่โลกนอกเวลางาน ยกเว้นลิงก์ที่เจาะจงส่วน เช่น /#top หรือ /#impact
  // เช็ก typeof เผื่อหน้าเก่าในแคชยังไม่โหลด clock.js
  const why = typeof SiteClock !== 'undefined' && page === 'home' && !location.hash && !choice.made() && CONTENT.projects?.length
    ? SiteClock.offHours(CONTENT) : '';
  if (why) {
    try { history.replaceState(null, '', PAGES.playground.file); } catch { /* ใช้ URL เดิม */ }
    show('playground');
    $('.world-bar').insertAdjacentHTML('afterend', `<p class="why">${SiteRender.esc(why)} จึงเปิด${SiteRender.esc(CONTENT.switchOnPlay[1])}ให้ก่อน</p>`);
  } else {
    show(page);
  }
  toHash();
})();
