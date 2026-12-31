// drama-router.js — ให้ DramaFlow เปลี่ยนหน้าได้เมื่ออยู่ในแท็บ (iframe srcdoc)
// DramaFlow จำหน้าปัจจุบันไว้ใน URL (#/story/3) แต่ใน srcdoc เบราว์เซอร์ไม่ยอมให้เปลี่ยน URL
// ไฟล์นี้จึงเก็บหน้าปัจจุบันไว้ใน history.state แทน ปุ่มย้อนกลับของเบราว์เซอร์/มือถือยังใช้ได้
// build.js ส่ง dramaLocation / dramaHistory ให้ app.js แทน location / history ตัวจริง
(function () {
    const KEY = 'dramaflow-hash';       // จำไว้ในแท็บเบราว์เซอร์นี้ รีเฟรชแล้วอยู่หน้าเดิม
    const real = window.history;
    let hash = '';
    try { hash = sessionStorage.getItem(KEY) || ''; } catch (e) {}

    function set(next) {
        hash = next;
        try { sessionStorage.setItem(KEY, next); } catch (e) {}
    }

    real.replaceState({ dramaHash: hash }, '');

    // ต้องลงทะเบียนก่อน app.js เพื่อให้ hash ถูกต้องก่อนที่ app.js จะวาดหน้าใหม่
    window.addEventListener('popstate', e => {
        set((e.state && e.state.dramaHash) || '');
        // กดย้อนกลับขณะอยู่แท็บอื่น: พากลับมาแท็บนี้ ไม่ให้ดูเหมือนกดแล้วไม่มีอะไรเกิดขึ้น
        try {
            if (window.frameElement.hidden) window.parent.document.querySelector('.tab[data-mode="drama"]').click();
        } catch (err) {}
    });

    window.dramaLocation = { get hash() { return hash; } };
    window.dramaHistory = {
        get state() { return real.state; },
        set scrollRestoration(v) { real.scrollRestoration = v; },
        pushState(state, _, next) { set(next); real.pushState({ ...state, dramaHash: next }, ''); },
        replaceState(state, _, next) { set(next); real.replaceState({ ...state, dramaHash: next }, ''); },
        back() { real.back(); },
    };
})();
