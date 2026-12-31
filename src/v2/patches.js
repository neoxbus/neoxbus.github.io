// สิ่งที่ v2 ต่างจาก v1 ในไฟล์ที่ใช้ร่วมกัน — build แก้สำเนาในหน่วยความจำ ไฟล์ต้นฉบับและ v1 ไม่เปลี่ยน
// แต่ละข้อต้องเจอข้อความเดิมพอดี 1 จุด ไม่อย่างนั้น build จะหยุด
module.exports = {
    'shared.js': [
        // v2 จำงานแยกจาก v1 · เปิดครั้งแรกดึงงานล่าสุดของ v1 มาให้
        ['storageKey = `apb-state-v${VERSION}:${app}`;', 'storageKey = `apb2-state-v${VERSION}:${app}`;'],
        ['const raw = localStorage.getItem(storageKey);', 'const raw = localStorage.getItem(storageKey) || localStorage.getItem(`apb-state-v${VERSION}:${app}`);'],
        ['try { localStorage.removeItem(storageKey); } catch (_) {}', "try { localStorage.setItem(storageKey, '{}'); } catch (_) {}"],
        // แผนของผู้กำกับบันทึก กู้ และเลิกทำไปพร้อมข้อมูลในแท็บ (ไฟล์เก่าหรือตัวอย่างที่ไม่มีแผน = ล้างแผน)
        ["general: { vars: ['scenes', 'characters', 'props', 'timelineRows', 'selectedAspectRatio'], form: [] }", "general: { vars: ['scenes', 'characters', 'props', 'timelineRows', 'selectedAspectRatio', 'directorNote'], form: [] }"],
        ['            for (const k of cfg.vars) {\n                if (!(k in s)', "            if (app === 'general' && !('directorNote' in s)) s.directorNote = null;\n            for (const k of cfg.vars) {\n                if (!(k in s)"],
        // การ์ดผู้กำกับทำหน้าที่ชวนเริ่มแทนการ์ดต้อนรับในแท็บเล่าเรื่อง
        ['const show = isExample || (now === pristine && !closed);', "const show = isExample || (app !== 'general' && now === pristine && !closed);"],
        ['    document.addEventListener(\'DOMContentLoaded\', () => setTimeout(setup, 0));\n})();\n\n// ---------- ช่องเลือกที่ข้อความยาว', "    window.__apb = { capture, applyState, saveNow, showUndoBar, snapshot, showResult, hasOwnWork: () => { const now = snapshot(); return now !== pristine && now !== exampleLoaded; } };\n    document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));\n})();\n\n// ---------- ช่องเลือกที่ข้อความยาว"],
    ],
    'shell.html': [
        ['            AI Video Prompt Builder\n            <small>กรอกทีละขั้น ได้ prompt ทำวิดีโอ AI</small>', '            AI Video Prompt Builder v2\n            <small>บอกไอเดีย ได้ prompt ทำวิดีโอ AI</small>'],
        ['<span class="sub">Story · หลายฉาก · พร็อพ</span>', '<span class="sub">ผู้กำกับช่วยคิด · หลายฉาก</span>'],
    ],
};
