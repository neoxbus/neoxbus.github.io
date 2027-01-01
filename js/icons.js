/* ไอคอนเล่นหนึ่งครั้งเมื่อเลื่อนมาเห็น และเล่นซ้ำเมื่อชี้ ไม่วนตลอดเวลา */
const SiteIcons = (() => {
  // ไอคอนกลุ่มนี้เล่นไปแล้วค้างอีกท่า จึงต้องเล่นย้อนกลับ
  const TWO_WAY = ['bookmark', 'calendar', 'copy', 'linkedin', 'mail', 'microphone', 'star', 'video'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const players = new WeakMap();
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { players.get(e.target)?.(); seen.unobserve(e.target); }
  }), { threshold: 1 });

  function mount(el) {
    const name = el.dataset.icon;
    if (!ICONS[name]) return;
    const anim = lottie.loadAnimation({
      container: el, renderer: 'svg', loop: false, autoplay: false, animationData: structuredClone(ICONS[name]),
    });
    anim.goToAndStop(0, true);
    let returning = false;
    anim.addEventListener('complete', () => {
      if (TWO_WAY.includes(name) && !returning) { returning = true; anim.setDirection(-1); anim.play(); }
    });
    const play = () => {
      if (calm.matches) return;
      returning = false;
      anim.setDirection(1);
      anim.goToAndPlay(0, true);
    };
    players.set(el, play);
    seen.observe(el);
    const host = el.closest('a, button, article, li, .coaching dl > div') || el;
    host.addEventListener('pointerenter', play);
    host.addEventListener('focusin', play);
  }

  function start() {
    seen.disconnect();
    lottie.destroy();
    document.querySelectorAll('[data-icon]').forEach(mount);
  }
  return { start };
})();
window.SiteIcons = SiteIcons;
SiteIcons.start();
