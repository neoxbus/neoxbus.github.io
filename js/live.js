/* วางหน้าเว็บจริงของผลงานทับภาพนิ่ง เช่น ปฏิทินของวันที่เปิด โหลดเมื่อเลื่อนมาใกล้เท่านั้น */
const SiteLive = (() => {
  const WIDTH = 1280; // ความกว้างเดียวกับตอนถ่ายภาพนิ่ง แล้วย่อให้พอดีกรอบ
  const fit = new ResizeObserver((entries) => entries.forEach((e) => {
    e.target.style.setProperty('--live-scale', e.contentRect.width / WIDTH);
  }));
  const near = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { near.unobserve(e.target); load(e.target); }
  }), { rootMargin: '400px' });

  async function load(shot) {
    // เว็บปลายทางเปิดไม่ได้ ให้คงภาพนิ่งไว้
    try { if (!(await fetch(shot.href)).ok) return; } catch { return; }
    const frame = document.createElement('iframe');
    // ไม่ให้ allow-same-origin: หน้าที่ฝังจะอ่านข้อมูลที่ผู้ชมเคยบันทึกไว้ในเว็บนั้นไม่ได้
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('scrolling', 'no');
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.addEventListener('load', () => shot.classList.add('is-live'));
    frame.src = shot.href;
    fit.observe(shot);
    shot.append(frame);
  }

  function start() {
    near.disconnect();
    fit.disconnect();
    document.querySelectorAll('[data-live]').forEach((shot) => near.observe(shot));
  }
  return { start };
})();
window.SiteLive = SiteLive;
SiteLive.start();
