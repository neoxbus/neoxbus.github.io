// รัน: node --test src/v2/director-tabs.test.js
// อ่านตัวเลือกและสูตรเวลาจาก fashion.html และ omni.html ตัวจริง
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const F = require('./director-fashion.js');
const O = require('./director-omni.js');

function load(file, from, extra) {
    const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const a = html.indexOf(from);
    const ctx = vm.createContext({ console, document: { getElementById: () => null }, window: {} });
    vm.runInContext(`${html.slice(a, html.indexOf('function updateAspectRatio', a))}
function getAllActionItems() { return [...OPTIONS.soloActionGroups, ...OPTIONS.groupActionGroups].flatMap(g => g.items); }
globalThis.opt = () => JSON.stringify(${extra});
globalThis.measure = (row, rows, chars) => { timelineRows = rows; characters = chars; return calculateRowDuration(row); };`, ctx);
    return { opt: JSON.parse(ctx.opt()), measure: ctx.measure };
}
const fx = load('fashion.html', 'const MAX_SCENES', '{ ...OPTIONS, voices: VOICES_BY_GENDER, outfits: SWIMWEAR_PRESETS_BY_GENDER, skins: SKIN_TONES, colors: ATTIRE_COLORS, coats: OVERCOAT_PATTERNS, spots: STAGE_POSITIONS }');
const ox = load('omni.html', 'let MAX_SCENES = 3', '{ ...OPTIONS, voices: VOICE_TONE_PRESETS, lights: SCENE_LIGHTINGS, atmos: SCENE_ATMOSPHERES, placements: PROP_PLACEMENTS }');
const flat = g => g.flatMap(x => x.items);
const th = l => new Set(l.map(i => i.th));
const val = l => new Set(l.map(i => i.val));
const sum = (rows, chars, m) => Math.round(rows.reduce((s, r) => s + m(r, rows, chars), 0) * 10) / 10;
const clone = o => JSON.parse(JSON.stringify(o));

function checkFashion({ scenes, characters, timelineRows }) {
    const o = fx.opt;
    const ids = new Set(characters.map(c => String(c.id)));
    assert.equal(ids.size, characters.length);
    assert.equal(new Set(characters.map(c => c.stagePosition)).size, characters.length, 'ยืนทับกัน');
    characters.forEach(c => {
        assert(Number(c.age) >= 20); assert(val(o.spots).has(c.stagePosition)); assert(val(o.skins).has(c.skinTone)); assert(val(o.colors).has(c.swimwearColor)); assert(val(o.coats).has(c.overcoatPattern));
        assert((o.outfits[c.gender] || o.outfits.default).some(s => s.val === c.swimwearStyle), `${c.gender} ${c.swimwearStyle}`);
    });
    scenes.forEach((s, i) => { assert.equal(s.id, i + 1); assert(s.name && !/[{}]|undefined/.test(s.name)); assert(th(flat(o.lightingGroups)).has(s.lighting)); assert(th(o.defaultCameraAngles).has(s.cameraAngle)); });
    const acts = th([...flat(o.soloActionGroups), ...flat(o.groupActionGroups)]);
    timelineRows.forEach(r => {
        assert(r.sceneId >= 1 && r.sceneId <= scenes.length); assert(th(o.transitions).has(r.transition)); assert(th(o.emotions).has(r.emotion)); assert(!/[{}]|undefined/.test(r.customAction));
        r.actors.forEach(a => {
            assert(ids.has(a)); assert(acts.has(r.actionByActor[a])); assert(th(o.expressions).has(r.expressionByActor[a])); assert(val(o.gazeOptions).has(r.gazeByActor[a]));
            const g = characters.find(c => String(c.id) === a).gender;
            assert((o.voices[g] || o.voices.default).some(v => v.th === r.voiceByActor[a]));
            if (r.actors.length === 1) { assert(!r.actionByActor[a].startsWith('[ร่วมกัน]')); assert.notEqual(r.gazeByActor[a], 'other_actor'); }
        });
    });
}
function checkOmni(state) {
    const o = ox.opt;
    const { scenes, characters, props, timelineRows } = state;
    const ids = new Set(characters.map(c => String(c.id)));
    assert.equal(ids.size, characters.length); assert(characters.length <= 5); assert(scenes.length >= 1);
    assert(val(o.lights).has(state.sceneLighting)); assert(val(o.atmos).has(state.sceneAtmosphere));
    props.forEach(p => assert(val(o.placements).has(p.placementPreset)));
    assert(timelineRows.length <= 4);
    timelineRows.forEach(r => {
        assert.equal(r.sceneRef, 'auto_link'); assert(th(flat(o.cameraAngleGroups)).has(r.cameraAngle)); assert(th(o.transitions).has(r.transition)); assert(val(o.cameraZooms).has(r.cameraZoom)); assert(val(o.cameraMoves).has(r.cameraMove));
        assert(!(r.cameraZoom !== 'none' && r.cameraMove === 'none'));
        if (r.actors.length === 1) assert(!/Two-Shot|Three-Shot/.test(r.cameraAngle));
        r.actors.forEach(a => {
            const c = characters.find(x => String(x.id) === a), s = r.actorStates[a];
            assert(c && s); assert(th(o.emotions).has(s.emotion)); assert(th(o.expressions).has(s.expression)); assert(val(o.staticGazes).has(s.gaze)); assert(th(o.voices).has(r.voiceByActor[a])); assert(!/[{}]|undefined/.test(s.customAction));
            const pets = th(o.soloActionGroups[0].items);
            if (c.charType === 'animal') { assert(pets.has(s.action)); assert.equal(r.dialoguesByActor[a], '', 'สัตว์ต้องไม่พูด'); } else assert(th([...flat(o.soloActionGroups.slice(1)), ...flat(o.groupActionGroups)]).has(s.action));
            if (r.actors.length === 1) { assert(!s.action.startsWith('[ร่วมกัน]')); assert.notEqual(s.gaze, 'each_other'); }
        });
    });
}
const tabs = [['แฟชั่น', F, fx, checkFashion], ['ลุคบุ๊ก', O, ox, checkOmni]];

for (const [name, D, x, check] of tabs) {
    test(`${name}: ทุกตัวเลือกได้แผนที่ใช้ได้ ไม่เกินเวลา และทุกช็อตบอกว่าเกิดอะไร`, () => {
        let n = 0;
        for (const type of Object.keys(D.TYPES)) for (const mood of Object.keys(D.MOODS)) for (const cast of ['', ...Object.keys(D.CASTS)]) for (const seconds of D.SECONDS) for (const speak of [true, false]) for (const variant of [0, 1, 2, 3]) {
            const p = D.direct({ idea: 'ทดสอบไอเดีย', subject: 'ครีมกันแดดสูตรน้ำเนื้อบางเบา', type, mood, cast, seconds, speak, variant }, x.opt, {}, x.measure);
            check(p.state);
            const t = sum(p.state.timelineRows, p.state.characters, x.measure);
            const tag = `${type}/${mood}/${cast}/${seconds}/${variant} = ${t}`;
            assert(t <= seconds, tag);
            assert(p.state.timelineRows.length >= (p.state.characters.length > 2 || seconds < 10 ? 2 : 3), `${tag} ${p.state.timelineRows.length} ช็อต`);
            if (!speak) p.state.timelineRows.forEach(r => Object.values(r.dialoguesByActor).forEach(l => assert.equal(l, '')));
            assert(p.state.timelineRows.every(r => Object.values(r.actorStates || { a: r }).some(s => s.customAction)), `${tag} มีช็อตที่ไม่บอกว่าเกิดอะไร`);
            assert.equal(p.note.shots.length, p.state.timelineRows.length);
            n++;
        }
        assert(n > 1000);
    });
    test(`${name}: ตัวอย่างอ่านประเภทและอารมณ์ตรง ใช้ได้จริง ครบทุกประเภท`, () => {
        D.EXAMPLES.forEach(e => {
            const u = D.understand(e);
            assert.equal(u.type, e.type, e.idea); assert.equal(u.mood, e.mood, e.idea);
            check(D.direct({ ...e, type: '', mood: '' }, x.opt, {}, x.measure).state);
        });
        assert.equal(new Set(D.EXAMPLES.map(e => e.type)).size, Object.keys(D.TYPES).length);
        assert.equal(new Set(D.EXAMPLES.map(e => e.idea)).size, D.EXAMPLES.length);
    });
    test(`${name}: ตัวละครที่ผู้ใช้ตั้งชื่อหรือใส่รูปต้องอยู่ครบ แต่ตัวที่ผู้กำกับเคยสร้างเปลี่ยนได้`, () => {
        const first = D.direct({ idea: 'ทดสอบ', cast: 'fm' }, x.opt, {}, x.measure).state;
        const mine = { ...clone(first.characters[0]), name: 'อรุณี', notes: 'ผมสั้น' };
        for (const cast of ['', 'f', 'm', 'fm']) {
            const p = D.direct({ idea: 'ทดสอบ', cast }, x.opt, { characters: [mine, first.characters[1]] }, x.measure);
            check(p.state);
            const kept = p.state.characters.find(c => c.name === 'อรุณี');
            assert(kept); assert.equal(kept.notes, 'ผมสั้น');
            if (cast === 'f') assert.equal(p.state.characters.length, 1);
        }
    });
    test(`${name}: ขออีกแบบได้แผนไม่ซ้ำ 4 ครั้ง`, () => {
        const seen = [0, 1, 2, 3].map(variant => JSON.stringify(D.direct({ idea: 'ทดสอบ', variant }, x.opt, {}, x.measure).state.timelineRows) + JSON.stringify(D.direct({ idea: 'ทดสอบ', variant }, x.opt, {}, x.measure).note.shots));
        assert.equal(new Set(seen).size, 4);
    });
    test(`${name}: โจทย์ส่ง AI มีรายการครบ และอ่านคำตอบตัวอย่างกลับมาได้`, () => {
        const input = { idea: 'ทดสอบไอเดีย', seconds: 10 };
        const brief = D.buildBrief(input, x.opt, {});
        assert(brief.includes('ทดสอบไอเดีย')); assert(brief.length < 16000, String(brief.length)); assert(!/undefined|\[object/.test(brief));
        const sample = brief.slice(brief.indexOf('{\n'));
        const p = D.parseReply('นี่ครับ\n```json\n' + sample + '\n```', input, x.opt, {});
        check(p.state);
        assert.equal(p.replaced, 0);
        const bad = JSON.parse(sample);
        bad.shots = [{ characters: [9], action: '[ร่วมกัน]', gaze: 'มั่ว', angle: 'มุมมั่ว', dialogue: 'สวัสดี' }, { ...bad.shots[0], characters: 1 }, null, 'x'];
        bad.characters[0].age = 15;
        const q = D.parseReply(JSON.stringify(bad), input, x.opt, {});
        check(q.state);
        assert(q.replaced > 0);
        assert.throws(() => D.parseReply('ไม่มีแผน', input, x.opt, {}), /ไม่เจอแผน/);
        assert.throws(() => D.parseReply('{"shots":[]}', input, x.opt, {}), /ไม่มีรายการช็อต/);
    });
}

test('แฟชั่น: อ่านสีและทรงชุดจากไอเดีย และคำในแผนสุภาพ', () => {
    const c = D => D.state.characters[0];
    const p = c(F.direct({ idea: 'ลุคบุ๊กวันพีซสีขาว' }, fx.opt, {}, fx.measure));
    assert.equal(p.swimwearStyle, 'female_belted_onepiece'); assert.equal(p.swimwearColor, 'classic_white');
    assert.equal(c(F.direct({ idea: 'ขายชุดแขนยาวกันแดดสีเขียว' }, fx.opt, {}, fx.measure)).swimwearStyle, 'female_longsleeve_rashguard');
    assert(!/เซ็กซี่|ยั่ว|หน้าอก|สะโพก|sexy|sensual|bust|hips/i.test(JSON.stringify([F.TYPES, F.MOODS, F.CAMS])));
});
test('แฟชั่น: แผนกล้องใน prompt ตามช็อตที่ยังอยู่', () => {
    const { state, note } = F.direct({ idea: 'เที่ยวทะเล' }, fx.opt, {}, fx.measure);
    const all = F.visionEn(note, state.timelineRows);
    state.timelineRows.forEach((r, i) => assert(all.includes(`shot ${i + 1} `)));
    assert(!all.includes('\n')); assert(!/undefined/.test(all));
    const less = F.visionEn(note, state.timelineRows.slice(1));
    assert(!less.includes(`shot ${state.timelineRows.length} `));
});
test('ลุคบุ๊ก: รู้จักสัตว์จากไอเดีย และไม่สับสนคำที่ซ้อนกัน', () => {
    const pet = idea => (O.direct({ idea }, ox.opt, {}, ox.measure).state.characters.find(c => c.charType === 'animal') || {}).species;
    assert.match(pet('แมวส้มนอนเล่น'), /แมวส้ม/); assert.match(pet('คอร์กี้วิ่งเล่น'), /คอร์กี้/); assert.match(pet('ขายขนมให้น้องหมา'), /สุนัข/);
    for (const idea of ['เดินแบบโค้ตหนัง', 'ชุดที่เหมาะกับหมายเลขนำโชค', 'สีที่หมาะกับงาน', 'ลุคบุ๊กหมากรุก', 'ขายเก้าอี้ม้านั่ง']) assert.equal(pet(idea), undefined, idea);
});
test('ลุคบุ๊ก: ประเภทที่ต้องมีสัตว์ได้สัตว์เสมอ แม้เลือกคนเดียว', () => {
    for (const type of ['pet', 'duo', 'story']) for (const cast of ['', ...Object.keys(O.CASTS)]) {
        const { characters } = O.direct({ idea: 'ทดสอบ', type, cast }, ox.opt, {}, ox.measure).state;
        assert(characters.some(c => c.charType === 'animal'), `${type}/${cast}`);
        if (type !== 'pet') assert(characters.some(c => c.charType === 'human'), `${type}/${cast}`);
    }
});
test('ลุคบุ๊ก: ไม่มีรูปฉากแล้วใช้สถานที่ของเรื่องแทนสตูดิโอ มีรูปแล้วไม่แตะ', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'omni.html'), 'utf8');
    const en = ['Render a clean, professionally lit commercial studio environment as the sole background.', '* Clean commercial studio main scene backdrop.', 'Use ONLY the main studio scene environment;'];
    en.forEach(s => assert(html.includes(s), s));
    assert(html.includes("'ฉากสตูดิโอหลัก'"));
    const { note } = O.direct({ idea: 'พาแมวไปชายหาด' }, ox.opt, {}, ox.measure);
    const [e, t] = O.place(en.join(' '), '• ฉากหลัก: ฉากสตูดิโอหลัก', note, [{ imageUrl: '' }]);
    assert(!/studio/i.test(e)); assert(/beach/.test(e)); assert(/ชายหาด/.test(t));
    assert.equal(O.place(en.join(' '), 'x', note, [{ imageUrl: 'a' }])[0], en.join(' '));
});

test('แฟชั่น: คลิปคนเดียวไม่มีมุมถ่ายคู่ และไอเดียใน prompt อังกฤษไม่ถูกตัวกรองคำแปลงกลางประโยค', () => {
    const options = fx.opt;
    for (const e of F.EXAMPLES) for (let variant = 0; variant < 4; variant++) {
        const p = F.direct({ idea: e.idea, type: '', mood: '', seconds: 15, cast: 'f', subject: '', speak: true, variant }, options, { scenes: [], characters: [] }, fx.measure);
        const rows = p.state.timelineRows;
        rows.forEach(r => { const s = p.note.shots.find(x => x.id === r.id); if (r.actors.length < 2) assert.notEqual(s.cam, 'two', `${e.idea} / ${variant}`); });
        assert(!/ชุดว่ายน้ำ|ชุดแฟชั่น|บิกินี่/.test(F.visionEn(p.note, rows)), e.idea);
        rows.forEach(r => assert(!/ชุดว่ายน้ำ|ชุดแฟชั่น|บิกินี่/.test(Object.values(r.dialoguesByActor).join(' ') + r.customAction), `${e.idea}: ${r.customAction} ${Object.values(r.dialoguesByActor)}`));
    }
});
