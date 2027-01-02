/* โหมดมืด/สว่าง และขนาดตัวอักษร โหลดใน <head> เพื่อใช้ค่าที่ผู้ชมเคยเลือกก่อนหน้าแสดง */
const SiteReading = (() => {
  const SIZES = [90, 100, 115, 130];
  const clean = (p) => ({
    theme: ['light', 'dark'].includes(p?.theme) ? p.theme : '', // '' = ตามสีเดิมของแต่ละโลก
    size: SIZES.includes(p?.size) ? p.size : 100,
  });
  const step = (size, by) => SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(size) + by))];
  const themeNow = (theme, play) => theme || (play ? 'dark' : 'light');
  if (typeof document === 'undefined') return { clean, step, themeNow };

  const root = document.documentElement;
  let prefs = clean();
  try { prefs = clean(JSON.parse(localStorage.getItem('reading'))); } catch { /* ใช้ค่าเริ่มต้น */ }

  function apply() {
    if (prefs.theme) root.dataset.theme = prefs.theme;
    root.style.fontSize = prefs.size === 100 ? '' : `${prefs.size}%`;
  }
  const current = () => themeNow(prefs.theme, document.body.classList.contains('playground'));

  let bar;
  // เรียกซ้ำเมื่อสลับโลก เพราะสีเริ่มต้นของสองโลกต่างกัน
  function refresh() {
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--ground').trim();
    if (!bar) return;
    const play = document.body.classList.contains('playground');
    bar.querySelector('[data-do="theme"]').textContent = (play ? 'สาย' : 'โหมด') + (current() === 'dark' ? 'สว่าง' : 'มืด');
    bar.querySelector('[data-do="present"]').textContent = play ? 'Pitch Deck' : 'นำเสนอ';
    bar.querySelector('[data-do="reset"]').textContent = `${prefs.size}%`;
    bar.querySelector('[data-do="smaller"]').disabled = prefs.size === SIZES[0];
    bar.querySelector('[data-do="larger"]').disabled = prefs.size === SIZES.at(-1);
  }

  const actions = {
    smaller: () => { prefs.size = step(prefs.size, -1); },
    larger: () => { prefs.size = step(prefs.size, 1); },
    reset: () => { prefs.size = 100; },
    theme: () => { prefs.theme = current() === 'dark' ? 'light' : 'dark'; },
  };

  function mount() {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="tools" role="group" aria-label="เครื่องมืออ่าน">
        <button type="button" class="tools-toggle" aria-expanded="false" aria-label="เครื่องมืออ่าน">Aa</button>
        <div class="tools-items">
          <button type="button" data-do="smaller" aria-label="ลดขนาดตัวอักษร">A−</button>
          <button type="button" data-do="reset" title="กลับเป็น 100%" aria-live="polite"></button>
          <button type="button" data-do="larger" aria-label="เพิ่มขนาดตัวอักษร">A+</button>
          <button type="button" data-do="theme"></button>
          <button type="button" data-do="present"></button>
        </div>
      </div>`);
    bar = document.querySelector('.tools');
    const toggle = bar.querySelector('.tools-toggle');
    bar.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (button === toggle) { toggle.setAttribute('aria-expanded', String(bar.classList.toggle('open'))); return; }
      if (button?.dataset.do === 'present') { window.SiteDeck?.open(); return; }
      if (!actions[button?.dataset.do]) return;
      actions[button.dataset.do]();
      try { localStorage.setItem('reading', JSON.stringify(prefs)); } catch { /* จำไม่ได้ก็ยังใช้ได้ */ }
      apply();
      refresh();
    });
    refresh();
  }

  apply();
  addEventListener('DOMContentLoaded', mount);
  return { refresh };
})();

if (typeof module !== 'undefined') module.exports = SiteReading;
else window.SiteReading = SiteReading;
