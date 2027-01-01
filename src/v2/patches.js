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
        ["fashion: { vars: ['scenes', 'characters', 'timelineRows', 'selectedAspectRatio', 'globalPositionLock']", "fashion: { vars: ['scenes', 'characters', 'timelineRows', 'selectedAspectRatio', 'globalPositionLock', 'directorNote']"],
        ["'timelineRows', 'selectedAspectRatio'], form: [] },\n    };", "'timelineRows', 'selectedAspectRatio', 'directorNote'], form: [] },\n    };"],
        ['            for (const k of cfg.vars) {\n                if (!(k in s)', "            if (!('directorNote' in s)) s.directorNote = null;\n            for (const k of cfg.vars) {\n                if (!(k in s)"],
        // การ์ดผู้กำกับทำหน้าที่ชวนเริ่มแทนการ์ดต้อนรับ
        ['const show = isExample || (now === pristine && !closed);', "const show = isExample || false;"],
        // ปุ่ม "ลองตัวอย่าง" อยู่ในกล่องผู้กำกับทุกแท็บ (สุ่มได้หลายเรื่อง)
        ['tools.append(statusEl, exampleBtn, saveBtn, openBtn, input);', 'tools.append(statusEl, saveBtn, openBtn, input);'],
        ['<span>${STEP_LABELS[step] || step}</span>', "<span>${step === 'prop' && document.body.dataset.app === 'general' ? 'พร็อพ/สินค้า' : STEP_LABELS[step] || step}</span>"],
        ['    document.addEventListener(\'DOMContentLoaded\', () => setTimeout(setup, 0));\n})();\n\n// ---------- ช่องเลือกที่ข้อความยาว', "    window.__apb = { capture, applyState, saveNow, showUndoBar, snapshot, showResult, hasOwnWork: () => { const now = snapshot(); return now !== pristine && now !== exampleLoaded; } };\n    document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));\n})();\n\n// ---------- ช่องเลือกที่ข้อความยาว"],
    ],
    // ขั้นที่ 3 ใช้กับวิดีโอขายและรีวิวสินค้าด้วย จึงเรียก "พร็อพ/สินค้า" (ข้อความบนหน้าจอเท่านั้น prompt ไม่เปลี่ยน)
    'general.html': [
        ['<span>พร็อพ</span>', '<span>พร็อพ/สินค้า</span>'],
        ['ของประกอบฉากและจุดที่วาง (ไม่ใส่ก็ได้)', 'สินค้าหรือของประกอบฉาก และจุดที่วาง (ไม่ใส่ก็ได้)'],
        ['+ เพิ่มพร็อพ (สูงสุด 10)', '+ เพิ่มพร็อพ/สินค้า (สูงสุด 10)'],
        ['ล็อกตำแหน่งพร็อพและตัวละครข้ามฉาก', 'ล็อกตำแหน่งของและตัวละครข้ามฉาก'],
        ['ครบ 10 ชิ้นแล้ว ลบพร็อพเดิมก่อนเพิ่ม', 'ครบ 10 ชิ้นแล้ว ลบชิ้นเดิมก่อนเพิ่ม'],
        ['เพิ่มพร็อพชิ้นที่ ${props.length} เรียบร้อยแล้ว', 'เพิ่มพร็อพ/สินค้าชิ้นที่ ${props.length} แล้ว'],
        ["showToast('ลบพร็อพแล้ว'", "showToast('ลบพร็อพ/สินค้าแล้ว'"],
        ['อัปโหลดรูปพร็อพชิ้นที่ ${id} แล้ว', 'อัปโหลดรูปพร็อพ/สินค้าชิ้นที่ ${id} แล้ว'],
        ['ลบรูปพร็อพแล้ว', 'ลบรูปพร็อพ/สินค้าแล้ว'],
        ['ยังไม่มีพร็อพเพิ่มเติมในฉาก', 'ยังไม่มีพร็อพหรือสินค้าในฉาก'],
        ['+ เพิ่มพร็อพชิ้นแรก', '+ เพิ่มชิ้นแรก'],
        ['+ รูปพร็อพ</div>', '+ เพิ่มรูป</div>'],
        ['title="อัปโหลดภาพพร็อพ"', 'title="อัปโหลดรูปพร็อพหรือสินค้า"'],
        ['📦 พร็อพลำดับที่ #', '📦 พร็อพ/สินค้าชิ้นที่ #'],
        ['>ลบพร็อพนี้<', '>ลบชิ้นนี้<'],
        ['>ชื่อพร็อพ</label>', '>ชื่อพร็อพ/สินค้า</label>'],
        ['ระบุชื่อพร็อพ...', 'ระบุชื่อพร็อพหรือสินค้า...'],
        ['คำสั่งระบุจุดวางพร็อพในฉากโดยละเอียด', 'คำสั่งระบุจุดวางในฉากโดยละเอียด'],
        ['ตัวละครและพร็อพเริ่มจากตำแหน่งในฉาก', 'ตัวละครและพร็อพ/สินค้าเริ่มจากตำแหน่งในฉาก'],
        ['label: `พร็อพ: ${pName}`', 'label: `พร็อพ/สินค้า: ${pName}`'],
    ],
    'shell.html': [
        ['            AI Video Prompt Builder\n            <small>กรอกทีละขั้น ได้ prompt ทำวิดีโอ AI</small>', '            AI Video Prompt Builder v2\n            <small>บอกไอเดีย ได้ prompt ทำวิดีโอ AI</small>'],
        ['<span class="sub">Story · หลายฉาก · พร็อพ</span>', '<span class="sub">ผู้กำกับช่วยคิด · หลายฉาก</span>'],
    ],
    // ละครสั้น: แต่ละตอนมี prompt ภาพเริ่มต้นและ prompt วิดีโอ คัดลอกแยกกันได้ (เนื้อหามาจาก v2/drama-director.js)
    'dramaflow/src/app.js': [
        ['ตอนละไม่เกิน 10 วินาที`', 'ตอนละ 10 วินาที มีทั้ง prompt ภาพและวิดีโอ`'],
        ['          <dt>พรอมต์ภาพ</dt><dd class="prompt">${escapeHtml(sc.camera)}</dd>\n          <dt>เหตุการณ์</dt><dd>${escapeHtml(sc.action)}</dd>\n',
            '          <dt>เหตุการณ์</dt><dd>${escapeHtml(sc.action)}</dd>\n          <dt>สถานที่</dt><dd>${escapeHtml(sc.place)}</dd>\n'],
        ['            .join("")}</dd>\n        </dl>`', `            .join("")}</dd>
          <dt class="prompt-head">1. สร้างภาพเริ่มต้น <button type="button" class="btn btn-quiet copy-prompt" data-copy-prompt="camera" data-ep="\${ep.ep}" aria-label="คัดลอก prompt ภาพ ตอนที่ \${ep.ep}">คัดลอก prompt ภาพ</button></dt>
          <dd class="prompt" lang="en">\${escapeHtml(sc.camera)}</dd>
          <dt class="prompt-head">2. ใส่ภาพนั้นเป็นเฟรมแรก แล้วสร้างวิดีโอ <button type="button" class="btn btn-quiet copy-prompt" data-copy-prompt="video" data-ep="\${ep.ep}" aria-label="คัดลอก prompt วิดีโอ ตอนที่ \${ep.ep}">คัดลอก prompt วิดีโอ</button></dt>
          <dd class="prompt" lang="en">\${escapeHtml(sc.video)}</dd>
        </dl>\``],
        ['    const lines = [`${ep.title} (${ep.actName})`, `บีต: ${ep.beat}`];\n    for (const sc of ep.scenes) {\n      lines.push(`CAMERA: ${sc.camera}`, `ACTION: ${sc.action}`);\n      for (const d of sc.dialogue) lines.push(`${d.speaker}: ${d.line}`);\n    }\n    return lines.join("\\n");\n', '    return window.dramaEpisodeText(ep);\n'],
        ['  async function copyNext() {', `  // คัดลอกเฉพาะ prompt ภาพหรือวิดีโอ · ตอนนั้นนับว่าทำแล้วเมื่อได้ prompt วิดีโอ
  async function copyPrompt(n, kind) {
    const ep = script.list.find((e) => e.ep === n);
    if (!(await copyToClipboard(ep.scenes[0][kind]))) {
      showToast(COPY_FAILED);
      return;
    }
    if (kind === "video") setCopied([...copiedIn(script.progress).add(n)]);
    showToast(\`คัดลอก prompt \${kind === "video" ? "วิดีโอ" : "ภาพ"} ตอนที่ \${n} แล้ว\`);
  }

  async function copyNext() {`],
        ['      const copy = e.target.closest("[data-copy-ep]");', '      const part = e.target.closest("[data-copy-prompt]");\n      if (part) {\n        copyPrompt(Number(part.dataset.ep), part.dataset.copyPrompt);\n        return;\n      }\n      const copy = e.target.closest("[data-copy-ep]");'],
    ],
    'dramaflow/styles.css': [
        ['.line b {', '.scene .prompt { white-space: pre-line; }\n.scene .prompt-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border); }\n.copy-prompt { min-height: 44px; padding: 0 14px; border-radius: var(--radius-sm); font-size: 14px; }\n.line b {'],
    ],
};
