// รัน: node --test src/v2/director.test.js
// อ่านตัวเลือกและสูตรคำนวณเวลาจาก general.html ตัวจริง ถ้ามีคนแก้รายการในแท็บ ชุดทดสอบนี้จะเตือน
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const D = require('./director.js');
const { EXAMPLES, pickExample } = require('./director-examples.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'general.html'), 'utf8');
const between = (a, b) => { const i = html.indexOf(a); return html.slice(i, html.indexOf(b, i)); };
const ctx = vm.createContext({});
vm.runInContext(`
${between('const PROP_PLACEMENTS', 'function getAllLightingItems')}
let timelineRows = [];
function getAllActionItems() { return [...OPTIONS.soloActionGroups, ...OPTIONS.groupActionGroups].flatMap(g => g.items); }
${between('function calculateRowDuration', 'function updateAspectRatio')}
globalThis.out = JSON.stringify({ ...OPTIONS, voices: VOICES_BY_GENDER, genders: GENDERS.map(g => g.val), placements: PROP_PLACEMENTS.map(p => p.val) });
globalThis.measure = (row, rows) => { timelineRows = rows; return calculateRowDuration(row); };
`, ctx);
const O = JSON.parse(ctx.out);
const measure = ctx.measure;
const flat = g => g.flatMap(x => x.items);
const total = rows => Math.round(rows.reduce((s, r) => s + measure(r, rows), 0) * 10) / 10;
const blank = { scenes: [], characters: [], props: [] };

function checkValid(state) {
    const th = l => new Set(l.map(i => i.th));
    const val = l => new Set(l.map(i => i.val));
    const angles = th(flat(O.cameraAngleGroups)), lights = th(flat(O.lightingGroups));
    const actions = th([...flat(O.soloActionGroups), ...flat(O.groupActionGroups)]);
    const sceneIds = new Set(state.scenes.map(s => s.id)), charIds = new Set(state.characters.map(c => String(c.id)));
    assert.equal(sceneIds.size, state.scenes.length);
    assert.equal(charIds.size, state.characters.length);
    state.scenes.forEach(s => { assert(lights.has(s.lighting)); assert(angles.has(s.cameraAngle)); assert(s.name); });
    state.props.forEach(p => assert(O.placements.includes(p.placementPreset)));
    state.timelineRows.forEach(r => {
        assert(sceneIds.has(r.sceneId)); assert(r.actors.length); r.actors.forEach(a => assert(charIds.has(a)));
        assert(th(O.transitions).has(r.transition)); assert(angles.has(r.startingCameraAngle)); assert(actions.has(r.action));
        assert(th(O.emotions).has(r.emotion)); assert(th(O.expressions).has(r.expression)); assert(val(O.staticGazes).has(r.gaze));
        assert(val(O.cameraZooms).has(r.cameraZoom)); assert(val(O.cameraMoves).has(r.cameraMove));
        if (r.actors.length === 1) { assert(!r.action.startsWith('[ร่วมกัน]')); assert.notEqual(r.gaze, 'each_other'); assert(!/Two-Shot|Three-Shot/.test(r.startingCameraAngle)); }
        assert(!(r.cameraZoom !== 'none' && r.cameraMove === 'none'), 'ซูมพร้อมกล้องนิ่ง');
        r.actors.forEach(a => {
            const g = state.characters.find(c => String(c.id) === a).gender || 'default';
            assert(O.voices[g].some(v => v.th === r.voiceByActor[a]));
        });
    });
}

test('ทุกประเภท ทุกอารมณ์ ทุกความยาว ทุกจำนวนคน ได้แผนที่ใช้ได้และไม่เกินเวลา', () => {
    let n = 0;
    for (const type of Object.keys(D.TYPES)) for (const mood of Object.keys(D.MOODS)) for (const cast of Object.keys(D.CASTS)) for (const seconds of D.SECONDS) for (const variant of [0, 1, 2, 3, 4, 5]) {
        const { state, note } = D.direct({ idea: 'ทดสอบไอเดีย', subject: 'ครีมกันแดดสูตรน้ำเนื้อบางเบา', type, mood, cast, seconds, variant }, O, blank, measure);
        checkValid(state);
        const t = total(state.timelineRows);
        assert(t <= seconds, `${type}/${mood}/${cast}/${seconds}/${variant} = ${t}`);
        assert(state.timelineRows.length >= 2);
        assert.equal(note.shots.length, state.timelineRows.length);
        note.shots.forEach(s => assert(s.why && s.beat));
        assert(!/[{}]|undefined/.test(JSON.stringify(state.timelineRows.map(r => [r.customAction, r.dialoguesByActor]).flat().map(x => typeof x === 'string' ? x : Object.values(x).join('')))));
        n++;
    }
    assert.equal(n, 8 * 8 * 6 * 3 * 6);
});

test('15 วินาทีใช้เวลาคุ้ม ไม่สั้นจนเหลือว่างเยอะ', () => {
    for (const type of Object.keys(D.TYPES)) for (const variant of [0, 1]) {
        const { state } = D.direct({ idea: 'x', type, seconds: 15, variant }, O, blank, measure);
        const t = total(state.timelineRows);
        assert(t >= 10, `${type}/${variant} = ${t}`);
    }
});

test('ขออีกแบบได้แผนที่ต่างกันจริง', () => {
    for (const type of Object.keys(D.TYPES)) {
        const seen = new Set([0, 1, 2, 3].map(variant => JSON.stringify(D.direct({ idea: 'x', type, variant }, O, blank, measure).state.timelineRows)));
        assert.equal(seen.size, 4, type);
    }
});

test('อ่านไอเดีย: ประเภท สถานที่ และคำไทยที่ซ้อนกัน', () => {
    const u = (idea, extra) => D.understand({ idea, ...extra });
    assert.equal(u('ร้านกาแฟเปิดใหม่ อยากให้คนแวะมา').type, 'food');
    assert.equal(u('ร้านกาแฟเปิดใหม่ อยากให้คนแวะมา').place, 'คาเฟ่');
    assert.equal(u('ขายครีมกันแดดให้วัยรุ่น').subject, 'ครีมกันแดด');
    assert.equal(u('รีวิวหูฟังไร้สาย เสียงดี').type, 'review');
    assert.equal(u('รีวิวหูฟังไร้สาย เสียงดี').subject, 'หูฟังไร้สาย');
    assert.notEqual(u('เรื่องของคนต่างจังหวัด').place, 'ลานวัดเก่าแก่');
    assert.notEqual(u('มื้อเย็นของครอบครัว').place, 'ห้องครัว');
    assert.notEqual(u('แผนการตลาดปีหน้า').place, 'ตลาด');
    assert.equal(u('ไปเที่ยวทะเลกับเพื่อน').type, 'travel');
    assert.equal(u('ผีในโรงเรียนเก่า').mood, 'mystery');
    assert.equal(u('หนังแฟนตาซี').mood, 'warm');
    assert.equal(u('', {}).type, 'story');
    assert.equal(u('ขายเสื้อ', { subject: 'เสื้อลินิน' }).subject, 'เสื้อลินิน');
});

test('ตัวละคร ฉาก และพร็อพที่ผู้ใช้ใส่ไว้ไม่หาย', () => {
    const existing = {
        scenes: [{ id: 7, name: 'ร้านของฉัน', imageUrl: 'data:img', fileName: 'shop.jpg', lighting: '', cameraAngle: '' }],
        characters: [{ id: 4, name: 'แม่ศรี', gender: 'female', age: '55', faceImageUrl: 'data:face', faceFileName: 'a.jpg', clothesImageUrl: '', clothesFileName: '', notes: 'ผมสั้น' }],
        props: [{ id: 3, name: 'หม้อทองเหลือง', imageUrl: 'data:pot', fileName: 'pot.jpg', placementPreset: 'left_side', placementCommand: '' }],
    };
    for (const s of [
        D.direct({ idea: 'ขายก๋วยเตี๋ยว', cast: 'fm' }, O, existing, measure).state,
        D.parseReply(JSON.stringify({ characters: [{ name: 'แม่ศรี', gender: 'female' }], scenes: [{ name: 'อื่น' }], shots: [{ scene: 1, characters: [1] }] }), { idea: 'x' }, O, existing).state,
        D.parseReply(JSON.stringify({ characters: [{ name: 'คนอื่น', gender: 'male' }], scenes: [{ name: 'อื่น' }], shots: [{ scene: 1, characters: [1] }] }), { idea: 'x' }, O, existing).state,
    ]) {
        checkValid(s);
        assert(s.characters.some(c => c.name === 'แม่ศรี' && c.faceImageUrl === 'data:face' && c.notes === 'ผมสั้น'));
        assert(s.scenes.some(c => c.name === 'ร้านของฉัน' && c.imageUrl === 'data:img'));
        assert(s.props.some(c => c.name === 'หม้อทองเหลือง' && c.placementPreset === 'left_side'));
    }
});

test('ตัวละครที่ผู้กำกับสร้างเองไม่ถูกนับเป็นของผู้ใช้', () => {
    const first = D.direct({ idea: 'x', type: 'sell', cast: 'fmf' }, O, blank, measure).state;
    const next = D.direct({ idea: 'x', type: 'food', cast: 'm' }, O, first, measure).state;
    assert.deepEqual(next.characters.map(c => c.gender), ['male']);
});

test('ปิดบทพูดแล้วไม่มีบทพูด', () => {
    const { state } = D.direct({ idea: 'x', type: 'sell', speak: false }, O, blank, measure);
    assert(state.timelineRows.every(r => Object.values(r.dialoguesByActor).every(v => v === '')));
});

test('โจทย์ให้ AI มีตัวเลือกครบ และตอบกลับด้วยคำจากรายการได้ทุกคำ', () => {
    const brief = D.buildBrief({ idea: 'แมวหลงทาง', type: 'story' }, O, blank);
    assert(brief.includes('แมวหลงทาง'));
    const menu = k => brief.match(new RegExp(`^- ${k}: (.+)$`, 'm'))[1].split(' | ');
    const map = { lighting: flat(O.lightingGroups), angle: flat(O.cameraAngleGroups), transition: O.transitions, emotion: O.emotions, expression: O.expressions, gaze: O.staticGazes, zoom: O.cameraZooms, move: O.cameraMoves };
    const field = { angle: 'startingCameraAngle', transition: 'transition', emotion: 'emotion', expression: 'expression', gaze: 'gaze', zoom: 'cameraZoom', move: 'cameraMove' };
    for (const [k, list] of Object.entries(map)) {
        const names = menu(k);
        assert.equal(names.length, list.length, k);
        names.forEach((name, i) => {
            const reply = { characters: [{ name: 'ก' }, { name: 'ข' }], scenes: [{ name: 's', lighting: k === 'lighting' ? name : '' }], shots: [{ characters: [1, 2], [k]: name }] };
            const r = D.parseReply(JSON.stringify(reply), { idea: 'x' }, O, blank);
            assert.equal(r.replaced, 0, `${k}: ${name}`);
            const got = k === 'lighting' ? r.state.scenes[0].lighting : r.state.timelineRows[0][field[k]];
            assert.equal(got, list[i].val || list[i].th, `${k}: ${name}`);
        });
    }
    const actions = [...flat(O.soloActionGroups), ...flat(O.groupActionGroups)];
    menu('action').forEach((name, i) => {
        const r = D.parseReply(JSON.stringify({ characters: [{ name: 'ก' }, { name: 'ข' }], shots: [{ characters: [1, 2], action: name }] }), { idea: 'x' }, O, blank);
        assert.equal(r.state.timelineRows[0].action, actions[i].th, name);
    });
});

test('คำตอบ AI แบบไม่เรียบร้อยยังอ่านได้', () => {
    const good = '{"scenes":[{"name":"ป่า"}],"characters":[{"name":"นิด","gender":"female","age":"30 ปี"}],"shots":[{"scene":1,"characters":[1],"angle":"Wide Shot","dialogue":{"1":"สวัสดี"},},]}';
    for (const text of [good, `ได้เลยครับ\n\`\`\`json\n${good}\n\`\`\`\nลองดูนะ`, good.replace(/"/g, (m, i) => (i % 2 ? '\u201c' : '\u201d'))]) {
        const r = D.parseReply(text, { idea: 'x' }, O, blank);
        checkValid(r.state);
        assert.equal(r.state.characters[0].age, '30');
        assert.equal(r.state.timelineRows[0].dialoguesByActor['1'], 'สวัสดี');
    }
});

test('คำตอบ AI ที่มีค่าแปลก ๆ ไม่ทำให้พัง', () => {
    const r = D.parseReply(JSON.stringify({
        scenes: [null, { name: '<img src=x>', lighting: 'ไฟดิสโก้' }], characters: [{ name: 'ก', gender: 'alien', age: null }],
        shots: [{ scene: 99, characters: [7, 'x'], angle: 'ZZZZ', action: 'high-five', gaze: 'each_other', dialogue: 'พูดเลย' }, 'ขยะ'],
    }), { idea: 'x' }, O, blank);
    checkValid(r.state);
    assert(r.replaced >= 2);
    assert.equal(r.state.timelineRows.length, 1);
    assert.equal(r.state.timelineRows[0].dialoguesByActor['1'], 'พูดเลย');
});

test('คำตอบที่ใช้ไม่ได้ บอกสาเหตุเป็นภาษาคน', () => {
    for (const bad of ['', 'ขอโทษครับ ทำไม่ได้', '{"scenes":[', '{"scenes":[]}', '{abc}']) {
        assert.throws(() => D.parseReply(bad, { idea: 'x' }, O, blank), e => /[ก-๙]/.test(e.message));
    }
});

test('ช็อตที่ออกแบบไว้หลายคนเปลี่ยนเรื่องเล่าเมื่อมีคนเดียว', () => {
    const beats = cast => D.direct({ idea: 'x', type: 'food', cast, seconds: 15 }, O, blank, measure).note.shots.map(s => s.beat);
    assert(beats('f').includes('ดื่มด่ำ') && !beats('f').includes('แบ่งกัน'));
    assert(beats('fm').includes('แบ่งกัน'));
});

test('ตัวอย่างทุกเรื่อง ผู้กำกับอ่านประเภท อารมณ์ และสิ่งที่เด่นได้ตรง', () => {
    for (const e of EXAMPLES) {
        const u = D.understand({ idea: e.idea });
        assert.deepEqual([u.type, u.mood, u.subject], [e.type, e.mood, e.subject], e.idea);
        for (const seconds of D.SECONDS) {
            const { state } = D.direct({ idea: e.idea, cast: e.cast, variant: e.variant, seconds }, O, blank, measure);
            checkValid(state);
            assert(total(state.timelineRows) <= seconds, e.idea);
        }
    }
    assert.deepEqual(new Set(EXAMPLES.map(e => e.type)), new Set(Object.keys(D.TYPES)));
    assert.deepEqual(new Set(EXAMPLES.map(e => e.mood)), new Set(Object.keys(D.MOODS)));
    assert.deepEqual(new Set(EXAMPLES.map(e => e.cast)), new Set(Object.keys(D.CASTS)));
    const plans = EXAMPLES.map(e => JSON.stringify(D.direct({ idea: e.idea, cast: e.cast, variant: e.variant }, O, blank, measure).state));
    assert.equal(new Set(plans).size, EXAMPLES.length);
});

test('สุ่มตัวอย่างครบทุกเรื่องก่อนวนซ้ำ และไม่ได้ประเภทเดิมติดกัน', () => {
    for (let round = 0; round < 200; round++) {
        const seen = [];
        const got = Array.from({ length: EXAMPLES.length * 2 }, () => pickExample(seen));
        assert.equal(new Set(got.slice(0, EXAMPLES.length)).size, EXAMPLES.length);
        assert.equal(new Set(got.slice(EXAMPLES.length)).size, EXAMPLES.length);
        got.forEach((e, i) => { if (i) assert.notEqual(e.type, got[i - 1].type); });
    }
});
