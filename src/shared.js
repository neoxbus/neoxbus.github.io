// =====================================================================
// shared.js — ฟังก์ชันที่ทุกโหมดใช้ร่วมกัน (โหลดก่อนสคริปต์หลักของแต่ละโหมด)
// แก้ที่นี่ที่เดียว มีผลกับทุกโหมดหลัง build
// ฟังก์ชันที่อ้างถึงตัวแปรของโหมด (timelineRows, OPTIONS, GENDERS ฯลฯ)
// จะอ่านค่าตอนถูกเรียกใช้ จึงประกาศตัวแปรเหล่านั้นไว้ในสคริปต์ของโหมดได้ตามปกติ
// =====================================================================

// ---------- ค่าคงที่ ----------
const SPEECH_TIMINGS = [
    { val: 'before', th: 'พูดก่อนกริยาท่าทาง (Speak BEFORE action)', shortTh: 'พูดก่อนท่าทาง' },
    { val: 'during', th: 'พูดพร้อมกับกริยาท่าทาง (Speak WITH action)', shortTh: 'พูดพร้อมท่าทาง' },
    { val: 'after', th: 'พูดหลังกริยาท่าทาง (Speak AFTER action)', shortTh: 'พูดหลังท่าทาง' }
];

// ---------- ข้อความ / UI ----------
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    const styleClass = type === 'warning'
        ? 'bg-amber-50 border-2 border-amber-500 text-amber-900'
        : 'bg-white border-2 border-emerald-500 text-slate-800';
    toast.className = `pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 transition-all duration-300 ${styleClass}`;
    toast.innerHTML = `<span>${type === 'warning' ? '⚠️' : '✅'}</span><span>${escapeHTML(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function copyText(elementId, labelName) {
    const el = document.getElementById(elementId);
    if (!el || !el.value) return;
    el.select();
    el.setSelectionRange(0, 99999);
    try {
        document.execCommand('copy');
        showToast(`คัดลอก ${labelName} เรียบร้อยแล้ว!`);
    } catch (err) {
        showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากด Ctrl+C', 'warning');
    }
}

// ---------- ตัวช่วยอ่านรายการตัวเลือก ----------
function getGenderInfo(genderVal) {
    return GENDERS.find(g => g.val === genderVal) || GENDERS[0];
}

function getAllActionItems() {
    return [
        ...OPTIONS.groupActionGroups.flatMap(g => g.items),
        ...OPTIONS.soloActionGroups.flatMap(g => g.items)
    ];
}

// ใช้ในโหมดทั่วไปและ Omni
function getAllCameraAngleItems() {
    return OPTIONS.cameraAngleGroups.flatMap(g => g.items);
}

// ใช้ในโหมดทั่วไปและแฟชั่น
function getAspectStyle(arVal) {
    const arObj = ASPECT_RATIOS.find(a => a.val === arVal) || ASPECT_RATIOS[0];
    const ratio = arObj.h / arObj.w;
    const pct = (ratio * 100).toFixed(2);
    return `padding-bottom: ${pct}%;`;
}

// ---------- กรอบอัปโหลดภาพฉากตามสัดส่วนจริง (แบบแท็บลุคบุ๊ก & สัตว์) ----------
function getExactSceneFrameDimensions(arVal) {
    const arObj = ASPECT_RATIOS.find(a => a.val === arVal) || ASPECT_RATIOS[0];
    const ratio = arObj.w / arObj.h;
    const maxBoxWidth = 280;
    const maxBoxHeight = 230;
    let frameW, frameH;

    if (ratio >= 1) {
        frameW = maxBoxWidth;
        frameH = Math.round(maxBoxWidth / ratio);
        if (frameH > maxBoxHeight) {
            frameH = maxBoxHeight;
            frameW = Math.round(maxBoxHeight * ratio);
        }
    } else {
        frameH = maxBoxHeight;
        frameW = Math.round(maxBoxHeight * ratio);
        if (frameW > maxBoxWidth) {
            frameW = maxBoxWidth;
            frameH = Math.round(maxBoxWidth / ratio);
        }
    }
    return {
        widthPx: frameW,
        heightPx: frameH,
        inlineStyle: `width: ${frameW}px; height: ${frameH}px; aspect-ratio: ${arObj.w} / ${arObj.h};`
    };
}

function getAspectOrientationTh(arObj) {
    if (arObj.orientation) return arObj.orientation;
    return arObj.w > arObj.h ? 'แนวนอน (Landscape)' : arObj.w < arObj.h ? 'แนวตั้ง (Portrait)' : 'สี่เหลี่ยมจัตุรัส (Square)';
}

// ใช้ในแท็บเล่าเรื่องหลายฉาก และแฟชั่นชุดว่ายน้ำ (แท็บลุคบุ๊กมีกรอบของตัวเอง)
function renderSceneUploadFrame(sceneId, idx, imageUrl) {
    const arObj = ASPECT_RATIOS.find(a => a.val === selectedAspectRatio) || ASPECT_RATIOS[0];
    const dim = getExactSceneFrameDimensions(arObj.val);
    const ratio = `${arObj.w}:${arObj.h}`;
    return `
        <div class="flex flex-col items-center justify-center shrink-0 w-full md:w-auto bg-slate-50 p-3 rounded-xl border border-gray-300">
            <div class="text-[10px] font-bold text-slate-500 mb-1.5">กรอบสัดส่วนจริง ${ratio} (${dim.widthPx}×${dim.heightPx}px)</div>
            <div class="rounded-lg bg-slate-50 border-2 border-dashed border-sky-500 hover:border-sky-400 overflow-hidden relative cursor-pointer transition-all duration-300 shadow-lg flex items-center justify-center shrink-0" style="${dim.inlineStyle}">
                ${imageUrl ? `
                    <img src="${imageUrl}" alt="Scene ${idx + 1}" class="w-full h-full object-cover">
                    <button type="button" onclick="clearSceneImage(${sceneId})" class="absolute top-1.5 right-1.5 bg-sky-600 border border-white text-white text-[10px] px-2 py-0.5 rounded font-bold z-10 shadow">ลบ</button>
                ` : `
                    <div class="text-center p-2 pointer-events-none flex flex-col items-center justify-center">
                        <div class="text-sky-700 text-xs font-extrabold">+ อัปโหลดฉาก #${idx + 1}</div>
                        <div class="text-[11px] text-slate-800 font-bold mt-0.5">${ratio}</div>
                        <div class="text-[9px] text-slate-600 mt-0.5 leading-tight">${escapeHTML(getAspectOrientationTh(arObj))}</div>
                    </div>
                `}
                <span class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-white border border-sky-500/80 text-[9px] font-extrabold text-slate-800 pointer-events-none">${ratio}</span>
                <input type="file" accept="image/*" onchange="handleSceneImageUpload(${sceneId}, event)" class="absolute inset-0 opacity-0 cursor-pointer" title="อัปโหลดภาพฉาก #${idx + 1}">
            </div>
        </div>`;
}

// ---------- Timeline ----------
function removeTimelineRow(id) {
    if (timelineRows.length <= 1) {
        showToast('ต้องมีบรรทัดเหตุการณ์อย่างน้อย 1 บรรทัด', 'warning');
        return;
    }
    timelineRows = timelineRows.filter(r => r.id !== id);
    renderTimeline();
    generatePrompts();
    showToast('ลบบรรทัดเหตุการณ์แล้ว', 'warning');
}

function moveTimelineRow(index, direction) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= timelineRows.length) return;
    const temp = timelineRows[index];
    timelineRows[index] = timelineRows[targetIdx];
    timelineRows[targetIdx] = temp;
    renderTimeline();
    generatePrompts();
}

function updateActorDialogue(rowId, charIdStr, value) {
    const row = timelineRows.find(r => r.id === rowId);
    if (!row) return;
    if (!row.dialoguesByActor) row.dialoguesByActor = {};
    row.dialoguesByActor[charIdStr] = value;

    updateAutoDurationsDisplay();
    generatePrompts();
}

function updateActorVoice(rowId, charIdStr, value) {
    const row = timelineRows.find(r => r.id === rowId);
    if (!row) return;
    if (!row.voiceByActor) row.voiceByActor = {};
    row.voiceByActor[charIdStr] = value;
    generatePrompts();
}

function updateAutoDurationsDisplay() {
    let cumulative = 0;
    timelineRows.forEach((row) => {
        const dur = calculateRowDuration(row);
        const start = cumulative;
        cumulative = Math.round((cumulative + dur) * 10) / 10;
        const end = cumulative;

        const timeEl = document.getElementById(`rowTimeLabel_${row.id}`);
        const autoBadgeEl = document.getElementById(`rowAutoDurLabel_${row.id}`);
        const cardEl = document.getElementById(`timelineCard_${row.id}`);
        const warnEl = document.getElementById(`rowOverflowBadge_${row.id}`);

        if (timeEl) timeEl.textContent = `${start.toFixed(1)}s - ${end.toFixed(1)}s`;
        if (autoBadgeEl) autoBadgeEl.textContent = `⏱️ อัตโนมัติ: ${dur.toFixed(1)} วิ`;
        if (cardEl && warnEl) {
            if (end > MAX_DURATION) {
                cardEl.classList.add('ring-2', 'ring-amber-400');
                warnEl.classList.remove('hidden');
            } else {
                cardEl.classList.remove('ring-2', 'ring-amber-400');
                warnEl.classList.add('hidden');
            }
        }
    });
}

// ---------- แถบขั้นตอน + ความสูงแถบด้านบน (UI เท่านั้น ไม่เกี่ยวกับ prompt) ----------
(function () {
    const STEP_LABELS = { scene: 'ฉาก', char: 'ตัวละคร', prop: 'พร็อพ', timeline: 'ลำดับเหตุการณ์', output: 'ผลลัพธ์' };

    // --app-header-h = ความสูงแถบหัว, --app-banner-h = ความสูงแถบเตือนเวลาเกิน (0 ถ้าซ่อนอยู่)
    function trackHeaderHeight() {
        const header = document.querySelector('header');
        if (!header) return;
        const banner = document.getElementById('globalWarningBanner');
        const root = document.documentElement.style;
        const set = () => {
            root.setProperty('--app-header-h', header.offsetHeight + 'px');
            root.setProperty('--app-banner-h', (banner ? banner.offsetHeight : 0) + 'px');
        };
        set();
        if (window.ResizeObserver) {
            const ro = new ResizeObserver(set);
            ro.observe(header);
            if (banner) ro.observe(banner);
        }
        window.addEventListener('resize', set);
    }

    function buildStepNav() {
        const sections = [...document.querySelectorAll('section[data-step]')];
        if (!sections.length || document.querySelector('.step-nav')) return;
        const nav = document.createElement('nav');
        nav.className = 'step-nav';
        nav.setAttribute('aria-label', 'ขั้นตอนการกรอกข้อมูล');
        let n = 0;
        const chips = sections.map((sec, i) => {
            const step = sec.dataset.step;
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'step-chip';
            chip.dataset.step = step;
            chip.innerHTML = `<span class="step-chip-num">${step === 'output' ? '✦' : ++n}</span><span>${STEP_LABELS[step] || step}</span>`;
            chip.addEventListener('click', () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            nav.appendChild(chip);
            if (i < sections.length - 1) {
                const sep = document.createElement('span');
                sep.className = 'step-sep';
                sep.setAttribute('aria-hidden', 'true');
                sep.textContent = '›';
                nav.appendChild(sep);
            }
            return chip;
        });
        const grid = sections[0].parentElement.parentElement;   // แถวสองคอลัมน์ (ซ้าย = ขั้นตอน, ขวา = ผลลัพธ์)
        grid.parentElement.insertBefore(nav, grid);

        // ไฮไลต์ขั้นตอนที่กำลังกรอก (ไม่นับผลลัพธ์ที่ติดอยู่ด้านขวา)
        const inputSteps = sections.filter(s => s.dataset.step !== 'output');
        const update = () => {
            const line = nav.getBoundingClientRect().bottom + 24;   // ใต้แถบขั้นตอน (ใช้ได้ทั้งจอกว้างและมือถือ)
            let current = inputSteps[0];
            for (const s of inputSteps) if (s.getBoundingClientRect().top <= line) current = s;
            chips.forEach(c => c.toggleAttribute('aria-current', false));
            const chip = chips[sections.indexOf(current)];
            if (chip) chip.setAttribute('aria-current', 'step');
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    document.addEventListener('DOMContentLoaded', () => { trackHeaderHeight(); buildStepNav(); });
})();

// ---------- การ์ดตัวละครพับเก็บได้ กางทีละตัว (UI เท่านั้น ไม่แตะข้อมูลตัวละคร) ----------
// เปิดใช้ในแท็บที่การ์ดตัวละครยาวมาก
(function () {
    const COLLAPSIBLE_APPS = ['fashion'];

    function setup() {
        if (!COLLAPSIBLE_APPS.includes(document.body.dataset.app)) return;
        const container = document.getElementById('characterContainer');
        if (!container) return;

        let openId;                    // undefined = ยังไม่เริ่ม, null = พับทุกใบ
        let knownIds = new Set();
        const idOf = card => { const m = card.innerHTML.match(/updateCharData\((\d+)/); return m ? m[1] : null; };
        const nameOf = card => { const el = card.querySelector('input[type="text"]'); return el ? el.value.trim() : ''; };

        function apply() {
            observer.disconnect();
            const cards = [...container.children];
            const ids = cards.map(idOf);
            const added = ids.filter(id => id && !knownIds.has(id));
            if (openId === undefined) openId = ids[0];
            else if (knownIds.size && added.length) openId = added[added.length - 1];   // เพิ่มตัวละครใหม่ → กางใบใหม่
            else if (openId !== null && !ids.includes(openId)) openId = ids[0];            // ใบที่กางอยู่ถูกลบ
            knownIds = new Set(ids);

            cards.forEach((card, i) => {
                const id = ids[i];
                const header = card.firstElementChild;
                if (!id || !header) return;
                const isOpen = id === openId;
                card.classList.add('char-card');
                card.classList.toggle('is-collapsed', !isOpen);

                let nameEl = header.querySelector('.char-name');
                if (!nameEl) {
                    nameEl = document.createElement('span');
                    nameEl.className = 'char-name';
                    const firstBadge = header.querySelector('span');
                    if (firstBadge) firstBadge.after(nameEl);
                }
                nameEl.textContent = nameOf(card) || '(ยังไม่ตั้งชื่อ)';

                let btn = header.querySelector('.char-toggle');
                if (!btn) {
                    btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'char-toggle';
                    btn.addEventListener('click', () => {
                        openId = openId === id ? null : id;
                        apply();
                        if (openId === id) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                    header.appendChild(btn);
                }
                btn.textContent = isOpen ? '▴ พับเก็บ' : '▾ แก้ไขตัวละครนี้';
                btn.setAttribute('aria-expanded', String(isOpen));
            });
            observer.observe(container, { childList: true });
        }

        const observer = new MutationObserver(apply);
        // พิมพ์ชื่อตัวละคร → อัปเดตชื่อที่หัวการ์ดทันที
        container.addEventListener('input', e => {
            const card = e.target.closest('.char-card');
            if (card && e.target === card.querySelector('input[type="text"]')) {
                const nameEl = card.querySelector('.char-name');
                if (nameEl) nameEl.textContent = e.target.value.trim() || '(ยังไม่ตั้งชื่อ)';
            }
        });
        apply();
    }

    document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));
})();

// ---------- กล่องถามก่อนทำ (คืนค่า true เมื่อผู้ใช้กดปุ่มยืนยัน) ----------
function askDialog({ title, lines = [], note = '', okLabel, cancelLabel = 'ยกเลิก', danger = false }) {
    return new Promise(resolve => {
        const dlg = document.createElement('dialog');
        dlg.className = 'app-dialog';
        const h = document.createElement('h2');
        h.id = 'appDialogTitle';
        h.textContent = title;
        dlg.setAttribute('aria-labelledby', h.id);
        dlg.appendChild(h);
        if (lines.length === 1) {
            const p = document.createElement('p');
            p.textContent = lines[0];
            dlg.appendChild(p);
        } else if (lines.length) {
            const ul = document.createElement('ul');
            lines.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
            dlg.appendChild(ul);
        }
        if (note) {
            const p = document.createElement('p');
            p.className = 'app-dialog-note';
            p.textContent = note;
            dlg.appendChild(p);
        }
        const row = document.createElement('div');
        row.className = 'app-dialog-actions';
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'app-dialog-cancel';
        cancel.textContent = cancelLabel;
        const ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'app-dialog-ok' + (danger ? ' is-danger' : '');
        ok.textContent = okLabel;
        cancel.addEventListener('click', () => dlg.close('cancel'));
        ok.addEventListener('click', () => dlg.close('ok'));
        dlg.addEventListener('close', () => { const v = dlg.returnValue === 'ok'; dlg.remove(); resolve(v); });
        row.append(cancel, ok);
        dlg.appendChild(row);
        document.body.appendChild(dlg);
        dlg.showModal();          // Esc = ยกเลิก
        cancel.focus();
    });
}

// ---------- อายุ 20 ปีขึ้นไป สำหรับแท็บที่มีชุดว่ายน้ำ/บอดี้สูท ----------
const ADULT_AGE = 20;
function parseAgeNumber(value) {
    const t = String(value ?? '').replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d));
    const m = t.match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
}
function adultAgeLabel(value) {
    const n = parseAgeNumber(value);
    return n !== null && n >= ADULT_AGE ? `${n}-year-old adult` : 'adult';
}

(function () {
    const ADULT_ONLY_APPS = ['fashion', 'omni'];
    // คำที่บอกว่าเป็นเด็กหรือผู้เยาว์ ในช่องที่ใช้บรรยายตัวละคร (ไม่ตรวจบทพูด)
    const MINOR_WORDS = /เด็ก|วัยรุ่น|วัยเรียน|นักเรียน|ผู้เยาว์|เยาวชน|อนุบาล|ประถม|มัธยม|ม\.\s?(?:[1-6]|ต้น|ปลาย)|\d+\s*ขวบ|\b(?:child|children|kids?|teen\w*|preteen|minors?|underage|under-age|toddler|infant|school\s?girls?|school\s?boys?|school\s*uniform|(?:young|little)\s+(?:girl|boy)s?|high\s*school\w*|middle\s*school\w*|loli\w*|shota\w*)\b/i;
    const FIELDS = ['name', 'species', 'notes', 'customOutfitCommand'];

    function findIssues() {
        const list = (0, eval)('characters');
        const out = [];
        list.forEach((c, i) => {
            if (c.charType === 'animal') return;
            const who = c.name ? `"${c.name}"` : `ตัวละครที่ ${i + 1}`;
            const n = parseAgeNumber(c.age);
            if (n !== null && n < ADULT_AGE) out.push(`${who}: อายุ ${n} ปี`);
            for (const k of FIELDS) {
                const m = String(c[k] || '').match(MINOR_WORDS);
                if (m) { out.push(`${who}: มีคำว่า "${m[0]}"`); break; }
            }
        });
        return out;
    }

    function setup() {
        if (!ADULT_ONLY_APPS.includes(document.body.dataset.app)) return;
        const wrapper = document.getElementById('promptOutputsWrapper');
        if (!wrapper) return;
        const card = document.createElement('div');
        card.id = 'adultOnlyCard';
        card.className = 'hidden app-warning-card';
        card.setAttribute('role', 'alert');
        card.innerHTML = `<div class="app-warning-icon">⚠️</div><div><h4 class="app-warning-title">ตัวละครในแท็บนี้ต้องอายุ ${ADULT_AGE} ปีขึ้นไป</h4><p class="app-warning-text"></p></div>`;
        wrapper.before(card);
        const detail = card.querySelector('.app-warning-text');

        function check() {
            const issues = findIssues();
            const locked = issues.length > 0;
            card.classList.toggle('hidden', !locked);
            wrapper.classList.toggle('adult-lock', locked);
            if (!locked) return;
            detail.textContent = `${issues.join(' · ')} — แก้ในขั้นตัวละครแล้ว Prompt จะกลับมาเอง`;
            ['enPromptOutput', 'thPromptOutput'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
        }

        const original = (0, eval)('generatePrompts');
        window.generatePrompts = function () { const r = original.apply(this, arguments); check(); return r; };
        window.generatePrompts();
    }
    document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));
})();

// ---------- ยืนยันสิทธิ์ก่อนใช้รูปคน (ถามครั้งแรกของแต่ละแท็บ จนกว่าจะปิดหน้า) ----------
(function () {
    let agreed = false, asking = false;

    function isPersonUpload(el) {
        if (!el || el.tagName !== 'INPUT' || el.type !== 'file') return false;
        const h = el.getAttribute('onchange') || '';
        if (!/^handleChar(Image|Outfit|Bodysuit)Upload\(/.test(h) || /'clothes'/.test(h)) return false;
        const id = h.match(/\((\d+)/);
        const c = id && (0, eval)('characters').find(x => String(x.id) === id[1]);
        return !(c && c.charType === 'animal');
    }

    document.addEventListener('change', async e => {
        const input = e.target;
        if (agreed || !isPersonUpload(input) || !input.files.length) return;
        e.stopImmediatePropagation();
        if (asking) { input.value = ''; return; }
        asking = true;
        const adultOnly = document.body.dataset.app !== 'general';
        const ok = await askDialog({
            title: 'คุณมีสิทธิ์ใช้รูปนี้ใช่ไหม?',
            lines: [
                'ทุกคนในรูปอนุญาตให้ใช้ทำวิดีโอ AI แล้ว',
                adultOnly ? `ทุกคนในรูปอายุ ${ADULT_AGE} ปีขึ้นไป` : 'ถ้าในรูปมีเด็ก ผู้ปกครองอนุญาตแล้ว',
            ],
            note: 'อย่าใช้รูปคนดังหรือคนอื่นที่ไม่ได้อนุญาต',
            okLabel: 'ใช่ ใช้รูปนี้',
        });
        asking = false;
        if (!ok) { input.value = ''; return; }
        agreed = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }, true);
})();

// =====================================================================
// บันทึกอัตโนมัติ + บันทึก/เปิดโปรเจกต์เป็นไฟล์ .json (UI เท่านั้น ไม่เปลี่ยน prompt)
// - บันทึกอัตโนมัติ: เก็บในเบราว์เซอร์ (localStorage) แยกตามแท็บ ไม่เก็บรูปภาพ (ไฟล์ใหญ่เกิน)
// - บันทึกไฟล์: ดาวน์โหลด .json รวมรูปภาพ เปิดกลับมาทำต่อได้ หรือส่งให้คนอื่น
// =====================================================================
(function () {
    const FORMAT = 'ai-video-prompt-builder';
    const VERSION = 1;
    const APP_LABEL = { general: 'เล่าเรื่องหลายฉาก', fashion: 'แฟชั่นชุดว่ายน้ำ', omni: 'ลุคบุ๊ก & สัตว์' };
    const FILE_PREFIX = { general: 'story', fashion: 'swimwear', omni: 'lookbook' };
    // ตัวแปรของแต่ละแท็บที่ต้องจำ + ช่องในหน้าจอที่ prompt อ่านค่าตรง ๆ
    const PERSIST = {
        general: { vars: ['scenes', 'characters', 'props', 'timelineRows', 'selectedAspectRatio'], form: [] },
        fashion: { vars: ['scenes', 'characters', 'timelineRows', 'selectedAspectRatio', 'globalPositionLock'], form: ['promptSafetyLevelSelect', 'renderStyleSelect', 'motionIntensitySelect'] },
        omni:    { vars: ['MAX_SCENES', 'scenes', 'sceneLighting', 'sceneAtmosphere', 'characters', 'props', 'timelineRows', 'selectedAspectRatio'], form: [] },
    };
    const SPECIAL_VARS = ['globalPositionLock', 'MAX_SCENES'];
    const g = eval;                    // indirect eval = อ่าน/เขียนตัวแปรระดับบนสุดของหน้า
    const read = name => g(name);
    const isFn = name => g(`typeof ${name}`) === 'function';
    let app, cfg, storageKey, restoring = false, saveTimer = null, statusEl = null;

    function stripImages(obj) {
        let dropped = 0;
        (function walk(o) {
            if (Array.isArray(o)) return o.forEach(walk);
            if (!o || typeof o !== 'object') return;
            for (const key of Object.keys(o)) {
                const val = o[key];
                if (typeof val === 'string' && /^(data|blob):/.test(val)) {   // รูปที่อัปโหลด (blob: ใช้ได้แค่ตอนหน้าเปิดอยู่)
                    o[key] = '';
                    dropped++;
                    const fileKey = key === 'imageUrl' ? 'fileName' : key.replace(/ImageUrl$/, 'FileName');
                    if (fileKey !== key && fileKey in o) o[fileKey] = '';
                } else if (val && typeof val === 'object') walk(val);
            }
        })(obj);
        return dropped;
    }

    function capture(includeImages) {
        const state = {};
        for (const k of cfg.vars) state[k] = JSON.parse(JSON.stringify(read(k)));
        const imagesDropped = includeImages ? 0 : stripImages(state);
        const form = {};
        for (const id of cfg.form) { const el = document.getElementById(id); if (el) form[id] = el.value; }
        return { format: FORMAT, v: VERSION, app, savedAt: new Date().toISOString(), imagesDropped, state, form };
    }

    function applyState(data) {
        const s = data.state || {};
        const toast = window.showToast;
        restoring = true;
        window.showToast = function () {};               // ไม่ให้มีแจ้งเตือนซ้อนกันระหว่างกู้ข้อมูล
        try {
            if (app === 'fashion' && typeof s.globalPositionLock === 'boolean') {
                const cb = document.getElementById('globalPositionLockToggle');
                if (cb) cb.checked = s.globalPositionLock;
                read('toggleGlobalPositionLock')(s.globalPositionLock);
            }
            if (app === 'omni' && (s.MAX_SCENES === 3 || s.MAX_SCENES === 5)) {
                const sel = document.getElementById('maxScenesSelect');
                if (sel) sel.value = String(s.MAX_SCENES);
                if (isFn('setMaxScenes')) read('setMaxScenes')(s.MAX_SCENES);
            }
            for (const k of cfg.vars) {
                if (!(k in s) || SPECIAL_VARS.includes(k)) continue;
                window.__apbValue = s[k];
                g(`${k} = window.__apbValue`);
            }
            delete window.__apbValue;
            for (const id of cfg.form) {
                const el = document.getElementById(id);
                if (el && data.form && id in data.form) el.value = data.form[id];
            }
            const ar = document.getElementById('aspectRatioSelect');
            if (ar) ar.value = read('selectedAspectRatio');
            for (const fn of ['renderSceneGlobalControls', 'renderScenes', 'renderSceneUpload', 'renderCharacters', 'renderProps', 'renderTimeline', 'renderAssetsSummary']) {
                if (isFn(fn)) read(fn)();
            }
            read('updateAspectRatio')(read('selectedAspectRatio'));   // อัปเดตกรอบฉาก ข้อความสรุป และสร้าง prompt ใหม่
        } finally {
            window.showToast = toast;
            restoring = false;
        }
    }

    function setStatus(text) { if (statusEl) statusEl.textContent = text; }
    const hhmm = d => d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

    function saveNow() {
        if (restoring) return;
        try {
            const data = capture(false);
            localStorage.setItem(storageKey, JSON.stringify(data));
            setStatus(`💾 บันทึกอัตโนมัติ ${hhmm(new Date())}${data.imagesDropped ? ' · รูปไม่ถูกบันทึก' : ''}`);
            updateWelcomeCard();
        } catch (e) {
            setStatus('⚠️ บันทึกอัตโนมัติไม่ได้');
        }
    }
    function scheduleSave() {
        if (restoring) return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveNow, 600);
    }

    // แปลงรูปแบบ blob: (ลิงก์ชั่วคราว) เป็น data: เพื่อเก็บลงไฟล์ได้
    async function embedImages(obj) {
        const jobs = [];
        (function walk(o) {
            if (Array.isArray(o)) return o.forEach(walk);
            if (!o || typeof o !== 'object') return;
            for (const key of Object.keys(o)) {
                const val = o[key];
                if (typeof val === 'string' && val.startsWith('blob:')) {
                    jobs.push(fetch(val).then(r => r.blob()).then(b => new Promise(res => {
                        const fr = new FileReader();
                        fr.onload = () => { o[key] = fr.result; res(); };
                        fr.onerror = () => { o[key] = ''; res(); };
                        fr.readAsDataURL(b);
                    })).catch(() => { o[key] = ''; }));
                } else if (val && typeof val === 'object') walk(val);
            }
        })(obj);
        await Promise.all(jobs);
    }

    async function exportFile() {
        const data = capture(true);
        await embedImages(data.state);
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${FILE_PREFIX[app]}-project-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        showToast('บันทึกไฟล์โปรเจกต์แล้ว (รวมรูปภาพ)');
    }

    function importFile(file) {
        const reader = new FileReader();
        reader.onload = () => {
            let data;
            try { data = JSON.parse(reader.result); } catch (e) { return showToast('ไฟล์นี้ไม่ใช่ไฟล์โปรเจกต์ (.json) ที่ถูกต้อง', 'warning'); }
            if (!data || data.format !== FORMAT || !data.state) return showToast('ไฟล์นี้ไม่ใช่ไฟล์โปรเจกต์ของเครื่องมือนี้', 'warning');
            if (data.app !== app) return showToast(`ไฟล์นี้เป็นของแท็บ "${APP_LABEL[data.app] || data.app}" กรุณาเปิดในแท็บนั้น`, 'warning');
            if (!confirm('เปิดไฟล์นี้จะแทนที่ข้อมูลที่กรอกอยู่ทั้งหมด ต้องการดำเนินการต่อหรือไม่?')) return;
            try {
                applyState(data);
                saveNow();
                showToast('เปิดไฟล์โปรเจกต์แล้ว');
            } catch (e) {
                showToast('เปิดไฟล์ไม่สำเร็จ: ข้อมูลในไฟล์ไม่ตรงกับเวอร์ชันนี้', 'warning');
            }
        };
        reader.readAsText(file);
    }

    // ปุ่ม Reset: ถามยืนยันก่อน แล้วให้เวลากด "เลิกทำ" (ข้อมูลและรูปกลับมาครบ)
    const UNDO_SECONDS = 20;
    let resetWithoutAsking = null;
    function installSafeReset() {
        if (!isFn('resetAllData')) return;
        const modeReset = read('resetAllData');
        const doReset = resetWithoutAsking = () => {
            for (const [id, v] of Object.entries(pristineForm)) document.getElementById(id).value = v;   // ตัวเลือกในกล่องผลลัพธ์
            modeReset();
        };
        window.resetAllData = async function () {
            const ok = await askDialog({
                title: `ล้างข้อมูลในแท็บ "${APP_LABEL[app]}"?`,
                lines: ['ฉาก ตัวละคร บทพูด และรูปที่อัปโหลดในแท็บนี้จะหายทั้งหมด'],
                note: `ถ้ากดพลาด กด "เลิกทำ" ได้ภายใน ${UNDO_SECONDS} วินาที`,
                okLabel: 'ล้างทั้งหมด',
                danger: true,
            });
            if (!ok) return;
            const before = capture(true);
            const toast = window.showToast;
            window.showToast = function () {};
            try { doReset(); } finally { window.showToast = toast; }
            saveNow();
            showUndoBar(before, 'ล้างข้อมูลแล้ว');
            updateWelcomeCard();
        };
    }

    function showUndoBar(before, message) {
        document.querySelector('.undo-bar')?.remove();
        const bar = document.createElement('div');
        bar.className = 'undo-bar';
        bar.setAttribute('role', 'status');
        const text = document.createElement('span');
        text.textContent = message;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'undo-btn';
        let left = UNDO_SECONDS;
        const label = () => { btn.textContent = `↩ เลิกทำ (${left})`; };
        label();
        const timer = setInterval(() => { left--; label(); if (left <= 0) close(); }, 1000);
        function close() { clearInterval(timer); bar.remove(); }
        btn.addEventListener('click', () => {
            close();
            try {
                applyState(before);
                saveNow();
                showToast('กู้ข้อมูลกลับมาแล้ว');
                updateWelcomeCard();
            } catch (e) {
                showToast('กู้ข้อมูลไม่สำเร็จ', 'warning');
            }
        });
        bar.append(text, btn);
        document.body.appendChild(bar);
    }

    // ---------- ลองตัวอย่าง + การ์ดต้อนรับคนใช้ครั้งแรก ----------
    let pristine = '', pristineForm = {}, exampleLoaded = '', welcomeEl = null;
    const snapshot = () => JSON.stringify(capture(false).state);
    const welcomeKey = () => `apb-welcome-closed:${app}`;

    async function loadExample() {
        const ex = window.APP_EXAMPLES && window.APP_EXAMPLES[app];
        if (!ex) return;
        const now = snapshot();
        if (now !== pristine && now !== exampleLoaded) {         // มีงานที่กรอกเองอยู่ → ถามก่อน
            const ok = await askDialog({
                title: 'ใช้ตัวอย่างแทนข้อมูลที่กรอกไว้?',
                lines: ['ข้อมูลและรูปในแท็บนี้จะถูกแทนที่ด้วยตัวอย่าง'],
                note: `ถ้ากดพลาด กด "เลิกทำ" ได้ภายใน ${UNDO_SECONDS} วินาที`,
                okLabel: 'ใช้ตัวอย่าง',
            });
            if (!ok) return;
        }
        const before = capture(true);
        applyState(JSON.parse(JSON.stringify({ state: ex.state, form: ex.form })));
        exampleLoaded = snapshot();
        saveNow();
        showUndoBar(before, 'ใส่ตัวอย่างแล้ว');
        updateWelcomeCard();
        welcomeEl?.scrollIntoView({ block: 'nearest' });
    }

    // ถ้าข้อมูลที่กู้มาตรงกับตัวอย่าง ให้ถือว่ากำลังดูตัวอย่างอยู่
    function recognizeExample() {
        const ex = window.APP_EXAMPLES && window.APP_EXAMPLES[app];
        const sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = sort(v[k]); return o; }, {}) : v;
        const now = capture(false).state;
        if (ex && Object.keys(ex.state).every(k => JSON.stringify(sort(now[k])) === JSON.stringify(sort(ex.state[k])))) exampleLoaded = JSON.stringify(now);
    }

    function showResult() {
        const sec = document.querySelector('section[data-step="output"]');
        if (!sec) return;
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        sec.classList.remove('is-flash');
        void sec.offsetWidth;                                     // เริ่มแอนิเมชันใหม่ทุกครั้งที่กด
        sec.classList.add('is-flash');
    }

    // การ์ดมี 2 แบบ: ยังไม่ได้กรอกอะไร = ชวนลองตัวอย่าง, กำลังดูตัวอย่าง = บอกว่าทำอะไรต่อ
    function updateWelcomeCard() {
        if (!welcomeEl) return;
        const now = snapshot();
        let closed = false;
        try { closed = localStorage.getItem(welcomeKey()) === '1'; } catch (e) {}
        const isExample = exampleLoaded !== '' && now === exampleLoaded;
        const show = isExample || (now === pristine && !closed);
        welcomeEl.hidden = !show;
        if (!show) return;
        const ex = window.APP_EXAMPLES[app];
        welcomeEl.querySelector('.welcome-title').textContent = isExample ? `ตัวอย่าง: ${ex.title}` : 'ใช้ครั้งแรกใช่ไหม? ลองดูตัวอย่างก่อน';
        welcomeEl.querySelector('.welcome-text').textContent = isExample
            ? 'แก้ชื่อ บทพูด หรือฉากเป็นของคุณได้เลย แล้ว Prompt จะเปลี่ยนตาม'
            : 'กดแล้วระบบจะกรอกให้ทุกขั้น จะได้เห็นว่าต้องกรอกอะไร และได้ Prompt แบบไหน';
        const main = welcomeEl.querySelector('.welcome-main');
        const side = welcomeEl.querySelector('.welcome-side');
        main.textContent = isExample ? 'ดู Prompt ที่ได้' : '✨ ลองตัวอย่าง';
        main.onclick = isExample ? showResult : loadExample;
        side.textContent = isExample ? 'ล้างแล้วกรอกเอง' : 'ไม่ต้อง กรอกเอง';
        side.onclick = isExample ? clearExample : () => {
            try { localStorage.setItem(welcomeKey(), '1'); } catch (e) {}
            welcomeEl.hidden = true;
        };
    }

    // ตัวอย่างไม่ใช่งานของผู้ใช้ จึงล้างได้โดยไม่ต้องถาม (ยังกดเลิกทำได้)
    function clearExample() {
        const before = capture(true);
        const toast = window.showToast;
        window.showToast = function () {};
        try { resetWithoutAsking(); } finally { window.showToast = toast; }
        try { localStorage.setItem(welcomeKey(), '1'); } catch (e) {}
        saveNow();
        showUndoBar(before, 'ล้างตัวอย่างแล้ว');
        updateWelcomeCard();
    }

    function buildWelcomeCard() {
        const nav = document.querySelector('.step-nav');
        if (!nav || !(window.APP_EXAMPLES && window.APP_EXAMPLES[app])) return;
        welcomeEl = document.createElement('section');
        welcomeEl.className = 'welcome-card';
        welcomeEl.setAttribute('aria-label', 'เริ่มต้นใช้งาน');
        welcomeEl.hidden = true;
        welcomeEl.innerHTML = '<div class="welcome-body"><p class="welcome-title"></p><p class="welcome-text"></p></div>'
            + '<div class="welcome-actions"><button type="button" class="welcome-main"></button><button type="button" class="welcome-side"></button></div>';
        nav.after(welcomeEl);
    }

    function buildTools() {
        const nav = document.querySelector('.step-nav');
        if (!nav) return;
        const tools = document.createElement('div');
        tools.className = 'step-tools';
        statusEl = document.createElement('span');
        statusEl.className = 'autosave-status';
        statusEl.title = 'ข้อมูลที่กรอกถูกบันทึกในเบราว์เซอร์นี้อัตโนมัติ (ยกเว้นรูปภาพ) ใช้ "บันทึกไฟล์" ถ้าต้องการเก็บรูปด้วย';
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'step-tool-btn';
        saveBtn.textContent = '⬇ บันทึกไฟล์';
        saveBtn.title = 'ดาวน์โหลดโปรเจกต์เป็นไฟล์ .json (รวมรูปภาพ)';
        saveBtn.addEventListener('click', exportFile);
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'step-tool-btn';
        openBtn.textContent = '⬆ เปิดไฟล์';
        openBtn.title = 'เปิดไฟล์โปรเจกต์ .json ที่บันทึกไว้';
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.hidden = true;
        input.addEventListener('change', () => { if (input.files[0]) importFile(input.files[0]); input.value = ''; });
        openBtn.addEventListener('click', () => input.click());
        const exampleBtn = document.createElement('button');
        exampleBtn.type = 'button';
        exampleBtn.className = 'step-tool-btn';
        exampleBtn.textContent = '✨ ลองตัวอย่าง';
        exampleBtn.title = 'กรอกตัวอย่างให้ครบทุกขั้น';
        exampleBtn.addEventListener('click', loadExample);
        tools.append(statusEl, exampleBtn, saveBtn, openBtn, input);
        nav.appendChild(tools);
    }

    function setup() {
        app = document.body.dataset.app;
        cfg = PERSIST[app];
        if (!cfg || !isFn('generatePrompts')) return;
        storageKey = `apb-state-v${VERSION}:${app}`;
        pristine = snapshot();          // ค่าเริ่มต้นของแท็บ ก่อนกู้ข้อมูลเดิม
        pristineForm = capture(false).form;
        buildTools();
        buildWelcomeCard();

        // กู้ข้อมูลล่าสุด
        let restoredDropped = -1;
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const data = JSON.parse(raw);
                if (data && data.format === FORMAT && data.v === VERSION && data.app === app) {
                    applyState(data);
                    if (snapshot() !== pristine) restoredDropped = data.imagesDropped || 0;   // ไม่ต้องแจ้งถ้ายังไม่เคยกรอกอะไร
                }
            }
        } catch (e) {
            try { localStorage.removeItem(storageKey); } catch (_) {}
            location.reload();            // ข้อมูลเก่าใช้ไม่ได้ → เริ่มใหม่จากค่าเริ่มต้น
            return;
        }

        installSafeReset();

        // บันทึกทุกครั้งที่ prompt ถูกสร้างใหม่ (= ข้อมูลเปลี่ยน) และทุกครั้งที่พิมพ์/เลือก
        const original = read('generatePrompts');
        window.generatePrompts = function () { const r = original.apply(this, arguments); scheduleSave(); return r; };
        // เปิดหน้าใหม่แล้วยังเป็นตัวอย่างอยู่ → การ์ดต้องรู้ว่าเป็นตัวอย่าง
        recognizeExample();
        document.addEventListener('input', scheduleSave, true);
        document.addEventListener('change', scheduleSave, true);

        if (restoredDropped >= 0) {
            showToast(restoredDropped ? 'กู้ข้อมูลที่กรอกไว้ล่าสุดแล้ว (รูปภาพต้องอัปโหลดใหม่)' : 'กู้ข้อมูลที่กรอกไว้ล่าสุดแล้ว');
        }
        saveNow();
    }

    document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));
})();

// ---------- ช่องเลือกที่ข้อความยาวจนถูกตัด: ชี้เมาส์/โฟกัสแล้วเห็นข้อความเต็ม ----------
(function () {
    function showFullText(e) {
        const el = e.target;
        if (el && el.tagName === 'SELECT' && el.selectedIndex >= 0) {
            el.title = el.options[el.selectedIndex].text;
        }
    }
    document.addEventListener('mouseover', showFullText, true);
    document.addEventListener('focusin', showFullText, true);
    document.addEventListener('change', showFullText, true);
})();
