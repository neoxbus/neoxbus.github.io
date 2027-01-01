// =====================================================================
// director-tabs.js — โครงผู้กำกับที่แท็บแฟชั่นและลุคบุ๊กใช้ร่วมกัน (v2) ไม่แตะหน้าจอ
// ข้อมูลของแต่ละแท็บอยู่ใน director-fashion.js และ director-omni.js
// makeDirector(cfg) คืนฟังก์ชันชุดเดียวกับ director.js (understand, direct, buildBrief, parseReply, ...)
//
// ช็อตในแผน: b จังหวะ · p ความสำคัญ (1 = ตัดออกไม่ได้) · s ฉากที่ · who a=ตัวแรก pet=สัตว์ all=ทุกคน
//   {x} สิ่งที่เด่น {p} สถานที่ {a} ชื่อคน {pet} ชื่อสัตว์ · sayMale บทเมื่อคนพูดเป็นชาย
//   act ท่าเดี่ยว · gact ท่าร่วม · pact ท่าของสัตว์ · do สิ่งที่เกิดขึ้น · say บทพูด · re คำตอบ
//   why เหตุผลของผู้กำกับ · alone = ค่าที่ใช้แทนเมื่อมีตัวเดียว
// =====================================================================
(function (root) {
    const Director = typeof require !== 'undefined' ? require('./director.js') : root.Director;
    const K = Director.kit;

    function makeDirector(c) {
        const SECONDS = c.seconds;
        const longest = Math.max(...SECONDS);
        const castList = u => (c.castList ? c.castList(u) : c.casts[u.cast || c.types[u.type].cast].list);

        function understand(input) {
            const idea = K.clean(input.idea, 300);
            const first = (table, fallback) => (table.find(([, re]) => re.test(idea)) || [fallback])[0];
            const type = c.types[input.type] ? input.type : first(c.typeWords, c.defaultType);
            const T = c.types[type];
            const mood = c.moods[input.mood] ? input.mood : first(c.moodWords.filter(([k]) => c.moods[k]), T.mood);
            const place = c.places.find(([re]) => re.test(idea));
            const u = {
                idea, type, mood,
                place: place ? { th: place[1], en: place[2] } : typeof T.place === 'string' ? { th: T.place, en: T.place } : T.place,
                subject: K.clean(input.subject, 60) || K.namedSubject(idea),
                seconds: SECONDS.includes(Number(input.seconds)) ? Number(input.seconds) : longest,
                cast: input.cast && c.casts[input.cast] ? input.cast : '',     // '' = ให้ผู้กำกับเลือก
                speak: input.speak !== false,
                variant: Math.max(0, Math.floor(Number(input.variant) || 0)),
            };
            return c.settle ? c.settle(u, T) : u;
        }

        // ---------- ตัวละคร: ของผู้ใช้มาก่อน แล้วเติมให้ครบตามจำนวนที่เลือก ----------
        function castCharacters(u, existing) {
            const kept = c.kept(existing).slice(0, 5);
            const list = castList(u);
            let out;
            if (!u.cast && kept.length) {
                out = [...kept];
                for (const kind of c.missing ? c.missing(u, kept) : []) if (out.length < 5) out.push(c.newCharacter(kind, out, u, out.length));
            } else {
                const left = [...kept];
                out = [];
                list.forEach((kind, i) => {
                    const at = left.findIndex(k => c.kind(k) === c.kind({ kind }));
                    out.push(at >= 0 ? left.splice(at, 1)[0] : c.newCharacter(kind, [...kept, ...out], u, i));
                });
                left.forEach(k => { if (out.length < 5) out.push(k); });
            }
            out = out.map((ch, i) => ({ ...ch, id: i + 1 }));
            return c.arrange ? c.arrange(out, kept) : out;
        }

        function fit(shots, u, toRow, measure, characters) {
            const rowsOf = list => list.map((s, i) => toRow(s, i, list));
            const total = list => { const rows = rowsOf(list); return Math.round(rows.reduce((sum, r) => sum + measure(r, rows, characters), 0) * 10) / 10; };
            const dropOne = list => {                                  // ตัดช็อตที่สำคัญน้อยที่สุด แต่ไม่ตัดช็อตเปิดและปิด
                const middle = list.slice(1, -1);
                const worst = middle.reduce((a, b) => (b.priority >= a.priority ? b : a), middle[0]);
                return list.filter(s => s !== worst);
            };
            // เกินเวลา: ย่อคำบรรยายเหลือวลีแรกก่อน ไม่พอค่อยตัดช็อต แล้วลองคำบรรยายเต็มใหม่
            const shorten = list => {
                for (let i = list.length - 1; i >= 0 && total(list) > u.seconds; i--) {
                    const phrase = list[i].detail.includes(u.subject || '\n') && u.subject.includes(' ') ? list[i].detail : list[i].detail.split(/(?<!ๆ)\s(?!ๆ)/)[0];
                    list = list.map((s, n) => (n === i && phrase.length >= 6 ? { ...s, detail: phrase } : s));
                }
                return list;
            };
            while (shots.length > c.most(u.seconds)) shots = dropOne(shots);
            for (;;) {
                const short = shorten(shots);
                if (total(short) <= u.seconds || shots.length <= 2) { shots = short; break; }
                shots = dropOne(shots);
            }
            for (const key of ['dialogue', 'detail']) {
                for (let i = shots.length - 1; i >= 0 && total(shots) > u.seconds; i--) {
                    shots = shots.map((s, n) => (n === i ? { ...s, [key]: key === 'detail' ? '' : {} } : s));
                }
            }
            return shots;
        }

        function finish({ source, u, characters, shots, places, existing, options, vision, planName, subjectProp }) {
            const L = c.lists(options);
            const T = c.types[u.type];
            const M = c.moods[u.mood];
            const used = [...new Set(shots.map(s => s.scene))].sort((a, b) => a - b);
            const list = shots.map(s => ({ ...s, scene: used.indexOf(s.scene) }));
            const timelineRows = list.map((s, i) => ({ id: 101 + i, ...c.toRow(s, i, list, { characters, L, M, options }) }));
            const extra = c.state({ u, T, M, L, places: used.map(i => places[i]), list, existing, options, subjectProp });
            const beats = shots.map(s => s.beat).join(' → ');
            return {
                state: { ...extra.state, characters, timelineRows }, form: extra.form,
                note: {
                    v: 1, source, planName, typeTh: T.th, moodTh: M.th,
                    input: { idea: u.idea, subject: u.subject, seconds: u.seconds, cast: u.cast, speak: u.speak, variant: u.variant },
                    setting: u.place, ...(subjectProp && { item: subjectProp }),
                    en: { genre: T.genre, idea: u.idea, look: vision.look || M.look, pace: vision.pace || M.pace, sound: vision.sound || M.sound, arc: beats },
                    th: { look: vision.look || M.lookTh, sound: vision.sound || M.soundTh },
                    shots: shots.map((s, i) => ({ id: 101 + i, beat: s.beat, why: s.why, ...(s.cam && { cam: s.cam }) })),
                },
            };
        }

        // ---------- ผู้กำกับจากสูตรในตัว ----------
        function direct(input, options, existing = {}, measure = () => 0) {
            const u = understand(input);
            const L = c.lists(options);
            const T = c.types[u.type];
            const M = c.moods[u.mood];
            const plan = T.plans[u.variant % T.plans.length];
            const alt = Math.floor(u.variant / T.plans.length);
            const x = c.subjectText(u, T);
            const characters = castCharacters(u, existing);
            const nameOf = ch => (ch && ch.name) || 'ตัวละครหลัก';
            const pet = characters.find(ch => c.kind(ch) === 'animal');
            const human = characters.find(ch => c.kind(ch) !== 'animal');
            const fill = s => (s || '').replace(/\{x\}/g, x).replace(/\{p\}/g, u.place.th)
                .replace(/\{pet\}/g, nameOf(pet || human)).replace(/\{a\}/g, nameOf(human || pet));
            const turn = (v, n = 0) => (Array.isArray(v) ? v[(alt + n) % v.length] : v);

            let shots = plan.shots.map((base, i) => {
                const together = base.who === 'all' && characters.length > 1;
                const s = together ? base : { ...base, ...base.alone };
                const main = (base.who === 'pet' && characters.find(ch => c.kind(ch) === 'animal')) || characters[0];
                const actors = together ? characters : [main];
                const speakers = actors.filter(ch => c.kind(ch) !== 'animal');
                const dialogue = {};
                const say = speakers[0] && c.kind(speakers[0]) === 'male' && s.sayMale ? s.sayMale : s.say;
                if (u.speak && say && speakers[0]) dialogue[speakers[0].id] = fill(say);
                if (u.speak && s.re && speakers[1]) dialogue[speakers[1].id] = fill(s.re);
                return {
                    beat: s.b, why: s.why, priority: s.p, scene: s.s || 0, actors: actors.map(a => String(a.id)),
                    detail: fill(s.do), dialogue, ...c.camera(s, { L, M, turn, i, together, actors }),
                    parts: Object.fromEntries(actors.map((a, n) => [String(a.id), c.part(s, { L, M, turn, together, actor: a, n })])),
                };
            });
            shots = fit(shots, u, (s, i, list) => c.toRow(s, i, list, { characters, L, M, options }), measure, characters);
            const places = (plan.scenes || [{ name: '{p}' }]).map(s => ({ ...s, name: fill(s.name) }));
            return finish({ source: 'formula', u, characters, shots, places, existing, options, vision: {}, planName: plan.name, subjectProp: T.usesProp && u.subject });
        }

        // ---------- ส่งต่อให้ AI ----------
        function buildBrief(input, options, existing = {}) {
            const u = understand(input);
            const L = c.lists(options);
            const kept = c.kept(existing);
            const menus = c.menus(L);
            return [
                c.briefIntro, '',
                `ไอเดีย: ${u.idea || '(คิดให้เหมาะกับประเภทวิดีโอ)'}`,
                `ประเภท: ${c.types[u.type].th}`,
                `อารมณ์: ${c.moods[u.mood].th}`,
                u.subject ? `สิ่งที่ต้องเด่น: ${u.subject}` : '',
                `ความยาวรวม: ไม่เกิน ${u.seconds} วินาที`,
                kept.length
                    ? `ใช้ตัวละครชุดนี้ ชื่อเดิมและลำดับเดิม: ${kept.map(k => `${k.name || 'ไม่มีชื่อ'} (${c.describe(k)})`).join(', ')}`
                    : `ตัวละคร: ${c.castText ? c.castText(u) : c.casts[u.cast || c.types[u.type].cast].th}`,
                u.speak ? 'บทพูด: ภาษาไทย เป็นธรรมชาติ' : 'บทพูด: ไม่มี ให้ dialogue เป็น {} ทุกช็อต',
                '', 'กติกา',
                ...[
                    `ใช้ ${c.most(u.seconds) === 3 ? '3' : `3-${c.most(u.seconds)}`} ช็อต ช็อตละประมาณ 2-3 วินาที ห้ามเกิน ${c.most(u.seconds)} ช็อต`,
                    `บทพูดแต่ละช็อตไม่เกิน ${c.maxLine} ตัวอักษร และ detail ไม่เกิน ${c.maxDetail} ตัวอักษร`,
                    'ช็อตแรกต้องทำให้คนหยุดดู ช็อตสุดท้ายต้องมีภาพจำ',
                    ...c.rules,
                    'ช่องที่มีรายการให้เลือก ให้คัดลอกคำจากรายการมาตรงตัว ห้ามคิดคำใหม่',
                    'ตอบเป็น JSON อย่างเดียว ไม่ต้องมีคำอธิบายก่อนหรือหลัง',
                ].map((r, i) => `${i + 1}. ${r}`),
                '', 'รายการให้เลือก',
                ...Object.entries(menus).map(([name, list]) => `- ${name}: ${list.map(i => (typeof i === 'string' ? i : K.label(i))).join(' | ')}`),
                '', 'รูปแบบคำตอบ (scene และ characters ในแต่ละช็อตคือลำดับที่ เริ่มจาก 1)',
                JSON.stringify({ vision: { style: 'แนวภาพ ภาษาอังกฤษ', pace: 'จังหวะตัดต่อ ภาษาอังกฤษ', sound: 'ดนตรีและเสียง ภาษาอังกฤษ' }, ...c.sample(menus) }, null, 1),
            ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
        }

        function parseReply(text, input, options, existing = {}) {
            const data = K.extractJson(text);
            const arr = v => (Array.isArray(v) ? v.filter(i => i && typeof i === 'object') : []);
            const shotsIn = arr(data.shots).slice(0, c.maxRows);
            if (!shotsIn.length) throw new Error('คำตอบนี้ไม่มีรายการช็อต ให้บอก AI ว่า "ตอบตามรูปแบบ JSON ที่ให้ไว้"');
            const u = understand(input);
            const L = c.lists(options);
            const M = c.moods[u.mood];
            const T = c.types[u.type];
            let replaced = 0;
            const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9ก-๙]+/g, ' ').trim();
            const choose = (list, value, fallback, key = 'th') => {
                const v = norm(value);
                if (!v) return fallback;
                const names = i => [i.val, K.label(i), i.en, i.th].filter(Boolean).map(norm);
                const hit = list.find(i => names(i).includes(v))
                    || (v.length >= 4 && list.find(i => names(i).some(n => n.length >= 4 && (n.includes(v) || v.includes(n)))));
                if (hit) return hit[key];
                replaced++;
                return fallback;
            };

            const kept = c.kept(existing);
            const taken = new Set();
            let characters = arr(data.characters).slice(0, 5).map((raw, i) => {
                const name = K.clean(raw.name, 40);
                const old = kept.find(k => !taken.has(k) && k.name && k.name === name) || (kept[i] && !kept[i].name && !taken.has(kept[i]) ? kept[i] : null);
                if (old) { taken.add(old); return { ...old, name: old.name || name }; }
                return c.readCharacter({ ...raw, name: name || `ตัวละคร ${i + 1}` }, u, i, choose);
            });
            kept.forEach(k => { if (!taken.has(k) && characters.length < 5) characters.push({ ...k }); });
            characters = characters.length ? characters.map((ch, i) => ({ ...ch, id: i + 1 })) : castCharacters(u, existing);
            if (c.arrange) characters = c.arrange(characters, kept);

            const inRange = (v, max) => (Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= max ? Number(v) : 0);
            const scenesIn = arr(data.scenes).slice(0, 10);
            const places = (scenesIn.length ? scenesIn : [{}]).map((s, i) => c.readPlace(s, { u, L, M, T, i, choose }));
            const shots = shotsIn.map((s, i) => {
                let ids = [...new Set((Array.isArray(s.characters) ? s.characters : [s.characters]).map(n => inRange(n, characters.length)).filter(Boolean))];
                if (!ids.length) ids = [1];
                const actors = ids.map(n => characters[n - 1]);
                const said = s.dialogue && typeof s.dialogue === 'object' ? s.dialogue : typeof s.dialogue === 'string' ? { [ids[0]]: s.dialogue } : {};
                const dialogue = {};
                if (u.speak) actors.forEach(a => { const line = K.clean(said[a.id] ?? said[a.name], 200); if (line) dialogue[a.id] = line; });
                return {
                    beat: K.clean(s.beat, 40) || `ช็อต ${i + 1}`, why: K.clean(s.why, 200), scene: (inRange(s.scene, places.length) || 1) - 1,
                    actors: ids.map(String), detail: K.clean(s.detail, 200), dialogue, ...c.readCamera(s, { L, M, choose, actors }),
                    parts: Object.fromEntries(actors.map(a => [String(a.id), c.readPart(s, { L, M, choose, actor: a, together: actors.length > 1, miss: () => { replaced++; } })])),
                };
            });
            if (c.onePlace && places[0].th) u.place = { th: places[0].th, en: places[0].en || places[0].th };
            const v = data.vision && typeof data.vision === 'object' ? data.vision : {};
            const out = finish({
                source: 'ai', u, characters, shots, places, existing, options, planName: 'จาก AI ของคุณ', subjectProp: T.usesProp && u.subject,
                vision: { look: K.clean(v.style, 300), pace: K.clean(v.pace, 300), sound: K.clean(v.sound, 300) },
            });
            out.replaced = replaced;
            return out;
        }

        return {
            TYPES: c.types, MOODS: c.moods, CASTS: c.casts, SECONDS, understand, direct, buildBrief, parseReply,
            visionEn: Director.visionEn, visionTh: Director.visionTh,
        };
    }

    const api = { makeDirector };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.DirectorTabs = api;
})(typeof window !== 'undefined' ? window : globalThis);
