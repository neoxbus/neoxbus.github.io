// =====================================================================
// director-ui.js — การ์ด "ให้ผู้กำกับคิดให้" บนสุดของแท็บเล่าเรื่อง แฟชั่น และลุคบุ๊ก (v2)
// สิ่งที่แต่ละแท็บต่างกันอยู่ใน TABS ที่เหลือใช้ร่วมกัน
// โหลดหลังโค้ดของแท็บ ก่อน DOMContentLoaded · ใช้ window.__apb จาก shared.js (ดู patches.js)
// =====================================================================
var directorNote = null;      // แผนล่าสุด บันทึกและเลิกทำไปพร้อมกับข้อมูลในแท็บ (null = ไม่ได้ใช้ผู้กำกับ)

(function () {
    const app = document.body.dataset.app;
    const EX = window.DirectorExamples;
    const before = (text, mark, add) => { const at = text.indexOf(mark); return at < 0 ? text : text.slice(0, at) + add + text.slice(at); };
    // vision(en, th) คืน prompt ที่ใส่ภาพรวมของผู้กำกับแล้ว · setting ทำงานแม้ปิดภาพรวม
    const TABS = {
        general: () => ({
            D: window.Director, examples: EX.EXAMPLES,
            options: { ...OPTIONS, voices: VOICES_BY_GENDER, genders: GENDERS.map(g => g.val) },
            hasPhoto: c => c.faceImageUrl || c.clothesImageUrl,
            existing: () => ({ scenes, props }),
            idea: 'เช่น ร้านกาแฟเปิดใหม่ อยากให้คนแวะมา', subject: 'กาแฟลาเต้',
            vision: (en, th) => [
                before(en, '\n\n[1. SCENES LIBRARY]', `\n\n${window.Director.visionEn(directorNote)}`),
                before(th, '\n\n[1. คลังฉากหลัง', `\n${window.Director.visionTh(directorNote)}`),
            ],
        }),
        fashion: () => ({
            D: window.DirectorFashion, examples: window.DirectorFashion.EXAMPLES,
            options: { ...OPTIONS, voices: VOICES_BY_GENDER },
            hasPhoto: c => c.faceImageUrl,
            existing: () => ({ scenes }),
            idea: 'เช่น ลุคบุ๊กวันพีซสีขาว รับหน้าร้อน', subject: 'วันพีซสีขาว',
            vision: (en, th) => [
                before(en, ' Setting #1:', ` ${sanitizeForGoogleFlow(window.DirectorFashion.visionEn(directorNote, timelineRows), document.getElementById('promptSafetyLevelSelect').value)}`),
                before(th, '\n🏞️ ฉาก #1:', `${window.DirectorFashion.visionTh(directorNote, timelineRows)}\n`),
            ],
        }),
        omni: () => ({
            D: window.DirectorOmni, examples: window.DirectorOmni.EXAMPLES,
            options: { ...OPTIONS, voices: VOICE_TONE_PRESETS, lights: SCENE_LIGHTINGS, atmos: SCENE_ATMOSPHERES },
            hasPhoto: c => c.imageUrl || c.outfitImageUrl || c.bodysuitImageUrl,
            existing: () => ({ scenes, props }),
            idea: 'เช่น เดินแบบชุดคู่กับน้องหมาในสวนสาธารณะ', subject: 'ปลอกคอหนัง',
            meta: () => (directorNote.setting && !scenes.some(s => s.imageUrl) ? `สถานที่: ${directorNote.setting.th}` : ''),
            setting: (en, th) => window.DirectorOmni.place(en, th, directorNote, scenes),
            vision: (en, th) => [
                before(en, '\n\n[1. MAIN SCENE BACKDROP(S) ONLY', `\n\n${window.DirectorOmni.visionEn(directorNote)}`),
                before(th, '\n\n[1. ภาพฉากหลักเท่านั้น', `\n${window.DirectorOmni.visionTh(directorNote)}`),
            ],
        }),
    };
    const TAB = TABS[app]();
    const D = TAB.D;
    const OPT = TAB.options;
    const AUTO = 'ให้ผู้กำกับเลือก';
    const LONGEST = String(Math.max(...D.SECONDS));
    const CAST_PAIRS = [...(app === 'general' ? [] : [['', AUTO]]), ...Object.entries(D.CASTS).map(([k, c]) => [k, c.th])];
    let ui = {}, lastOutput = '', lastNote = null, variant = 0;
    const seenExamples = [];
    let beforeExample = null;     // สิ่งที่พิมพ์ไว้ในกล่องก่อนกดลองตัวอย่าง ใช้คืนตอนเลิกทำ

    const el = (tag, props = {}, ...kids) => {
        const n = Object.assign(document.createElement(tag), props);
        n.append(...kids);
        return n;
    };
    // ตัวละครจากปุ่ม "ลองตัวอย่าง" ไม่ใช่ของผู้ใช้ เก็บไว้เฉพาะตัวที่ใส่รูป
    const existing = () => ({
        ...TAB.existing(),
        characters: window.__apb.hasOwnWork() ? characters : characters.filter(TAB.hasPhoto),
    });
    // สูตรคำนวณเวลาของแท็บดูจำนวนเหตุการณ์ทั้งหมดด้วย จึงสลับรายการให้ชั่วคราวตอนวัด
    function measure(row, rows, people) {
        const keep = [timelineRows, characters];
        timelineRows = rows;
        if (people) characters = people;
        try { return calculateRowDuration(row); } finally { [timelineRows, characters] = keep; }
    }
    const readInput = () => ({
        idea: ui.idea.value, subject: ui.subject.value, type: ui.form.querySelector('input[name="drType"]:checked').value,
        mood: ui.mood.value, seconds: Number(ui.seconds.value), cast: ui.cast.value, speak: ui.speak.checked, variant,
    });
    function hasIdea() {
        const ok = ui.idea.value.trim() !== '';
        ui.idea.setAttribute('aria-invalid', String(!ok));
        ui.error.hidden = ok;
        if (!ok) ui.idea.focus();
        return ok;
    }

    async function usePlan(plan, message, title = 'ใช้แผนของผู้กำกับแทนข้อมูลที่กรอกไว้?', okLabel = 'ใช้แผนนี้') {
        const apb = window.__apb;
        if (apb.hasOwnWork() && apb.snapshot() !== lastOutput) {
            const ok = await askDialog({
                title,
                lines: ['ฉาก ลำดับเหตุการณ์ และบทพูดจะเปลี่ยนตามแผนใหม่', 'ตัวละครที่คุณตั้งชื่อหรือใส่รูปไว้ และรูปที่อัปโหลดไว้ จะยังอยู่'],
                note: 'ถ้าไม่ถูกใจ กด "เลิกทำ" ได้ภายใน 20 วินาที',
                okLabel,
            });
            if (!ok) return false;
        }
        const before = apb.capture(true);
        apb.applyState({ state: { ...plan.state, directorNote: plan.note }, form: plan.form });
        lastOutput = apb.snapshot();
        apb.saveNow();
        apb.showUndoBar(before, message);
        return true;
    }

    async function directNow(another) {
        if (!hasIdea()) return;
        variant = another ? variant + 1 : 0;
        const input = readInput();
        const plan = D.direct(input, OPT, existing(), measure);
        plan.note.input = { ...input };
        if (await usePlan(plan, another ? 'เปลี่ยนเป็นอีกแบบแล้ว' : 'กำกับให้แล้ว') && !another) {
            ui.result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // ---------- ลองตัวอย่าง: สุ่มเรื่องใหม่ทุกครั้งที่กด ----------
    async function tryExample() {
        if (!seenExamples.length && ui.idea.value) seenExamples.push(ui.idea.value.trim());   // เปิดหน้าใหม่แล้วไม่ได้เรื่องเดิม
        const ex = EX.pickFrom(TAB.examples, seenExamples);
        const typed = readInput();
        const input = { ...typed, idea: ex.idea, subject: '', type: '', mood: '', cast: ex.cast, variant: ex.variant };
        const plan = D.direct(input, OPT, existing(), measure);
        plan.note.input = { ...input };
        const undo = { note: JSON.stringify(directorNote), input: typed, until: Date.now() + 21000 };
        const t = D.TYPES[ex.type];
        if (!await usePlan(plan, `ตัวอย่าง: ${t.icon} ${t.th} · กดอีกครั้งได้เรื่องใหม่`, 'ใช้ตัวอย่างแทนข้อมูลที่กรอกไว้?', 'ใช้ตัวอย่าง')) { seenExamples.pop(); return; }
        beforeExample = undo;
    }

    // ---------- ส่งให้ AI ----------
    function toggleAi() {
        const open = ui.ai.hidden;
        if (open && !hasIdea()) return;
        ui.ai.hidden = !open;
        ui.aiBtn.setAttribute('aria-expanded', String(open));
        if (open) refreshBrief();
    }
    function refreshBrief() {
        if (!ui.ai.hidden) ui.brief.value = D.buildBrief(readInput(), OPT, existing());
    }
    async function useReply() {
        let plan;
        const input = readInput();
        try {
            plan = D.parseReply(ui.reply.value, input, OPT, existing());
        } catch (e) {
            ui.replyError.textContent = e.message;
            ui.replyError.hidden = false;
            ui.reply.setAttribute('aria-invalid', 'true');
            ui.reply.focus();
            return;
        }
        ui.replyError.hidden = true;
        ui.reply.setAttribute('aria-invalid', 'false');
        plan.note.input = { ...input };
        plan.note.replaced = plan.replaced;
        if (await usePlan(plan, 'ใช้แผนจาก AI แล้ว')) {
            ui.reply.value = '';
            ui.ai.hidden = true;
            ui.aiBtn.setAttribute('aria-expanded', 'false');
            ui.result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // ---------- แผนการถ่าย ----------
    function showPlan() {
        const note = directorNote;
        ui.result.hidden = !note;
        if (!note) return;
        let at = 0;
        const items = [];
        for (const row of timelineRows) {
            const start = at;
            at = Math.round((at + calculateRowDuration(row)) * 10) / 10;
            const shot = note.shots.find(s => s.id === row.id);
            items.push(el('li', {},
                el('span', { className: 'dr-time', textContent: `${start.toFixed(1)}–${at.toFixed(1)} วิ` }),
                el('span', { className: 'dr-beat', textContent: shot ? shot.beat : 'เพิ่มเอง' }),
                el('span', { className: 'dr-why', textContent: shot ? shot.why : 'เหตุการณ์ที่คุณเพิ่มเอง' })));
        }
        ui.planTitle.textContent = `แผนการถ่าย: ${note.planName}`;
        ui.planMeta.textContent = `${note.typeTh} · ${note.moodTh} · ${timelineRows.length} ช็อต · ${at.toFixed(1)} วินาที${TAB.meta && TAB.meta() ? ` · ${TAB.meta()}` : ''}`;
        ui.shots.replaceChildren(...items);
        const hints = [];
        if (note.source === 'formula' && (D.TYPES[D.understand(note.input).type] || {}).needsAi) hints.push('แนวนี้ใช้โครงเรื่องสำเร็จรูป ถ้าไอเดียมีเหตุการณ์เฉพาะ กด "ส่งให้ AI ช่วยคิด" จะตรงกว่า');
        if (note.replaced) hints.push(`AI ตอบ ${note.replaced} จุดที่ไม่มีในตัวเลือก ระบบใช้ค่าที่เข้ากับอารมณ์ของเรื่องแทน ลองตรวจอีกครั้ง`);
        ui.hint.textContent = hints.join(' · ');
        ui.hint.hidden = !hints.length;
        ui.again.hidden = note.source !== 'formula';
        ui.vision.textContent = note.hideVision ? 'ใส่ภาพรวมของผู้กำกับกลับใน Prompt' : 'เอาภาพรวมของผู้กำกับออกจาก Prompt';
    }
    function restoreInputs() {
        if (directorNote === lastNote) return;
        const undone = beforeExample && Date.now() < beforeExample.until && JSON.stringify(directorNote) === beforeExample.note;
        if (!directorNote && !undone) return;
        const i = undone ? beforeExample.input : directorNote.input || {};
        beforeExample = null;
        ui.idea.value = i.idea || '';
        ui.subject.value = i.subject || '';
        if (ui.idea.value.trim()) { ui.error.hidden = true; ui.idea.setAttribute('aria-invalid', 'false'); }
        const radio = [...ui.form.querySelectorAll('input[name="drType"]')].find(r => r.value === (i.type || ''));
        if (radio) radio.checked = true;
        ui.mood.value = D.MOODS[i.mood] ? i.mood : '';
        if (D.SECONDS.includes(i.seconds)) ui.seconds.value = String(i.seconds);
        if (CAST_PAIRS.some(([k]) => k === i.cast)) ui.cast.value = i.cast;
        ui.speak.checked = i.speak !== false;
        variant = i.variant || 0;
        guessSubject();
    }
    function guessSubject() {
        const guess = D.understand({ idea: ui.idea.value }).subject;
        ui.subject.placeholder = guess ? `${guess} (เดาจากไอเดีย)` : `เช่น ${TAB.subject}`;
    }

    // ใส่หัวข้อภาพรวมหลังย่อหน้าแรกของ prompt
    const original = generatePrompts;
    window.generatePrompts = function () {
        const r = original.apply(this, arguments);
        const en = document.getElementById('enPromptOutput'), th = document.getElementById('thPromptOutput');
        // ตอนเวลาเกิน บางแท็บไม่เขียน prompt ใหม่ ข้อความเดิมจึงมีภาพรวมอยู่แล้ว ไม่ใส่ซ้ำ
        if (directorNote && !th.value.includes('[ภาพรวมจากผู้กำกับ]')) {
            let out = [en.value, th.value];
            if (TAB.setting) out = TAB.setting(...out);
            if (!directorNote.hideVision) out = TAB.vision(...out);
            [en.value, th.value] = out;
        }
        if (ui.result) { restoreInputs(); lastNote = directorNote; showPlan(); refreshBrief(); }
        return r;
    };
    // Reset: แผนของผู้กำกับต้องหายไปด้วย
    const originalReset = resetAllData;
    window.resetAllData = function () { directorNote = null; clearForm(); return originalReset.apply(this, arguments); };
    function clearForm() { beforeExample = null; if (ui.form) { ui.form.reset(); variant = 0; ui.ai.hidden = true; ui.aiBtn.setAttribute('aria-expanded', 'false'); ui.error.hidden = true; ui.idea.setAttribute('aria-invalid', 'false'); guessSubject(); } }

    // ---------- สร้างการ์ด ----------
    function build() {
        const field = (label, control, optional) => {
            control.id = control.id || `dr-${Math.random().toString(36).slice(2, 8)}`;
            const l = el('label', { className: 'dr-label', htmlFor: control.id, textContent: label });
            if (optional) l.append(el('span', { className: 'dr-optional', textContent: ' (ไม่บังคับ)' }));
            return el('div', {}, l, control);
        };
        const select = (pairs, value) => {
            const s = el('select', {}, ...pairs.map(([v, t]) => el('option', { value: v, textContent: t })));
            [...s.options].forEach(o => { o.defaultSelected = o.value === value; });
            return s;
        };
        const btn = (text, className, onclick) => el('button', { type: 'button', className, textContent: text, onclick });

        ui.idea = el('textarea', { id: 'directorIdea', rows: 2, maxLength: 300, placeholder: TAB.idea });
        ui.idea.setAttribute('aria-describedby', 'directorIdeaError');
        ui.error = el('p', { id: 'directorIdeaError', className: 'dr-error', textContent: 'พิมพ์ไอเดียก่อน สั้น ๆ ก็ได้', hidden: true });
        const chip = (value, text, checked) => el('label', { className: 'dr-chip' },
            el('input', { type: 'radio', name: 'drType', value, defaultChecked: checked }), el('span', { textContent: text }));
        ui.mood = select([['', AUTO], ...Object.entries(D.MOODS).map(([k, m]) => [k, m.th])], '');
        ui.seconds = select(D.SECONDS.map(s => [String(s), `ไม่เกิน ${s} วินาที`]), LONGEST);
        ui.cast = select(CAST_PAIRS, CAST_PAIRS[0][0]);
        ui.subject = el('input', { type: 'text', maxLength: 60, placeholder: `เช่น ${TAB.subject}` });
        ui.speak = el('input', { type: 'checkbox', defaultChecked: true });
        ui.aiBtn = btn('ส่งให้ AI ช่วยคิด', 'dr-btn', toggleAi);
        ui.aiBtn.setAttribute('aria-expanded', 'false');

        ui.brief = el('textarea', { id: 'directorBrief', readOnly: true });
        ui.brief.setAttribute('aria-label', 'โจทย์สำหรับ AI');
        ui.reply = el('textarea', { id: 'directorReply', placeholder: 'วางคำตอบทั้งหมดของ AI ที่นี่' });
        ui.reply.setAttribute('aria-label', 'คำตอบของ AI');
        ui.reply.setAttribute('aria-describedby', 'directorReplyError');
        ui.replyError = el('p', { id: 'directorReplyError', className: 'dr-error', hidden: true });
        ui.replyError.setAttribute('role', 'alert');
        ui.ai = el('div', { className: 'dr-ai', hidden: true }, el('div', { className: 'dr-ai-steps' },
            el('div', {}, el('h3', { textContent: '1. คัดลอกโจทย์ไปถาม AI' }), el('p', { textContent: 'วางใน ChatGPT, Gemini หรือ Claude ที่คุณใช้อยู่' }), ui.brief,
                el('div', { className: 'dr-actions' }, btn('คัดลอกโจทย์', 'dr-btn is-main', () => { refreshBrief(); copyText('directorBrief', 'โจทย์'); }))),
            el('div', {}, el('h3', { textContent: '2. วางคำตอบกลับมา' }), el('p', { textContent: 'ระบบจะกรอกฉาก ตัวละคร และทุกช็อตให้' }), ui.reply, ui.replyError,
                el('div', { className: 'dr-actions' }, btn('ใช้แผนจาก AI', 'dr-btn is-main', useReply)))));

        ui.planTitle = el('h3');
        ui.planMeta = el('p', { className: 'dr-meta' });
        ui.shots = el('ol', { className: 'dr-shots' });
        ui.hint = el('p', { className: 'dr-hint', hidden: true });
        ui.again = btn('ขออีกแบบ', 'dr-btn', () => directNow(true));
        ui.vision = btn('', 'dr-link', () => { directorNote = { ...directorNote, hideVision: !directorNote.hideVision }; generatePrompts(); });
        ui.result = el('div', { className: 'dr-result', hidden: true }, ui.planTitle, ui.planMeta, ui.hint, ui.shots,
            el('div', { className: 'dr-actions' }, btn('ดู Prompt ที่ได้', 'dr-btn is-main', () => window.__apb.showResult()), ui.again), ui.vision);

        ui.form = el('form', { autocomplete: 'off', onsubmit: e => e.preventDefault() },
            field('ไอเดียของคุณ', ui.idea), ui.error,
            el('fieldset', {}, el('legend', { className: 'dr-label', textContent: 'ประเภทวิดีโอ' }),
                el('div', { className: 'dr-chips' }, chip('', `✨ ${AUTO}`, true), ...Object.entries(D.TYPES).map(([k, t]) => chip(k, `${t.icon} ${t.th}`, false)))),
            el('div', { className: 'dr-grid' }, field('อารมณ์', ui.mood), field('ความยาว', ui.seconds), field('ตัวละคร', ui.cast), field('สิ่งที่อยากให้เด่น', ui.subject, true)),
            el('label', { className: 'dr-check' }, ui.speak, 'มีบทพูดภาษาไทย'),
            el('div', { className: 'dr-actions' }, btn('กำกับให้เลย', 'dr-btn is-main', () => directNow(false)), ui.aiBtn));
        ui.form.addEventListener('input', () => {
            if (ui.idea.value.trim()) { ui.error.hidden = true; ui.idea.setAttribute('aria-invalid', 'false'); }
            guessSubject();
            refreshBrief();
        });

        const card = el('section', { className: 'director', id: 'directorPanel' },
            el('div', { className: 'dr-head' }, el('h2', { id: 'directorTitle', textContent: '🎬 ให้ผู้กำกับคิดให้' }),
                el('button', { type: 'button', className: 'dr-btn dr-example', textContent: '✨ ลองตัวอย่าง', title: 'สุ่มเรื่องใหม่ทุกครั้งที่กด', onclick: tryExample })),
            el('p', { className: 'dr-lead', textContent: 'พิมพ์ไอเดียสั้น ๆ แล้วจะได้ฉาก มุมกล้อง แสง และบทพูดครบทุกขั้น แก้ต่อเองได้' }),
            ui.form, ui.ai, ui.result);
        card.setAttribute('aria-labelledby', 'directorTitle');
        document.querySelector('main').prepend(card);
    }
    build();
})();
