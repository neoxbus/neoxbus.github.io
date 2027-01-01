// รัน: node --test src/v2/drama.test.js — ตรวจครบ 85 เรื่อง ทุกจำนวนตอน ทุกสไตล์
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
global.window = globalThis;
const src = f => path.join(__dirname, '..', 'dramaflow', 'src', f);
require(src('data.js')); require(src('generator.js'));
const Old = window.DramaGenerator;
window.DramaScenes = require('./drama-scenes.js');
require('./drama-director.js'); require(src('cast.js'));
const { STORIES, ART_STYLES, DramaGenerator, buildCast, DramaScenes } = window;
const EPISODES = [20, 30, 40, 50, 60];

test('85 เรื่อง ทุกจำนวนตอน: ครบ ไม่ซ้ำ ไม่มีช่องว่าง และสอดคล้องกัน', () => {
    assert.equal(STORIES.length, 85);
    STORIES.forEach((story, index) => {
        const cast = buildCast(story, index);
        const names = cast.map(c => c.name);
        for (const episodes of EPISODES) {
            const list = new DramaGenerator(story, { episodes, style: 'realistic' }).generateAllEpisodes(cast);
            const old = new Old(story, { episodes, style: 'realistic' }).generateAllEpisodes(cast);
            assert.equal(list.length, episodes);
            assert.equal(new Set(list.map(e => e.beat)).size, episodes, 'เหตุการณ์ซ้ำ');
            list.forEach((ep, i) => {
                assert.equal(ep.act, old[i].act); assert.equal(ep.title, old[i].title);
                const [sc] = ep.scenes;
                const tag = `${story.title} ตอน ${ep.ep}`;
                for (const t of [sc.camera, sc.video, sc.action, sc.place, ep.beat]) assert(t && !/undefined|null|[{}]/.test(t), `${tag}: ${t}`);
                assert(!/\b(he|she|his|her|him)\b/i.test(sc.camera + sc.video), tag);
                sc.dialogue.forEach(d => {
                    assert(names.includes(d.speaker)); assert(!/[{}]/.test(d.line));
                    assert(sc.video.includes(`"${d.line}"`), `${tag}: บทพูดไม่อยู่ใน prompt วิดีโอ`);
                });
                // ใครอยู่ในภาพหรือพูด ต้องมีรูปลักษณ์ใน prompt วิดีโอ และภาพกับวิดีโออธิบายตรงกัน
                const castLine = t => t.match(/Characters: (.*?)\.(?= Place|\n)/)[1];
                castLine(sc.camera).split('; ').forEach(p => assert(castLine(sc.video).includes(p), tag));
                names.filter(n => sc.video.replace(castLine(sc.video), '').includes(n)).forEach(n => assert(castLine(sc.video).includes(`${n} (`), `${tag}: ไม่มีรูปลักษณ์ของ ${n}`));
                assert.equal(sc.camera.match(/Place: (.*?)\. Light/)[1], sc.video.match(/Place: (.*?)\. Light/)[1]);
                assert(sc.video.length < 2500, `${tag} ยาว ${sc.video.length}`);
            });
        }
    });
});
test('บทพูดพูดทันในช่วงเวลาของช็อต และเรียงตามเวลา', () => {
    const room = [3, 4, 3];
    for (const { scenes, keep } of Object.values(DramaScenes.ACTS)) {
        assert.deepEqual([...keep].sort((a, b) => a - b), scenes.map((_, i) => i + 1));
        scenes.forEach(s => {
            const used = [0, 0, 0];
            if (s[2] === 'rain') assert(['street', 'gate'].includes(s[1]), `${s[0]}: ฝนตกในอาคาร`);
            assert.equal(s.length, 9); assert.equal(s[6].length, 3); assert(DramaScenes.TIMES[s[2]]);
            s[7].forEach(([k, line, shot], i) => {
                assert(shot >= 1 && shot <= 3); if (i) assert(shot >= s[7][i - 1][2], s[0]);
                used[shot - 1] += line.replace(/\{\w+\}/g, 'ท่าน').length / 13.5;
                assert(s[4 + 1].includes(`{${k}}`) || s[6].join('').includes(`{${k}}`), `${s[0]}: ${k} พูดแต่ไม่อยู่ในภาพ`);
            });
            used.forEach((t, i) => assert(t <= room[i], `${s[0]} ช็อต ${i + 1} พูด ${t.toFixed(1)} วิ`));
            Object.values(DramaScenes.PACKS).forEach(p => assert.equal(p[s[1]].length, 2));
        });
    }
});
test('ตัวเอกหญิงพูดแทนพระเอกเมื่อเป็นเรื่องของเธอ และเปลี่ยนชื่อแล้วตามทุกจุด', () => {
    const index = STORIES.findIndex((s, i) => buildCast(s, i)[1].protagonist);
    assert(index >= 0);
    const cast = buildCast(STORIES[index], index).map((c, i) => ({ ...c, name: `ชื่อใหม่${i}` }));
    const [first] = new DramaGenerator(STORIES[index], { episodes: 20, style: '2d' }).generateAllEpisodes(cast);
    assert.equal(first.scenes[0].dialogue[0].speaker, 'ชื่อใหม่1');
    assert(first.scenes[0].video.includes('female voice')); assert(first.scenes[0].camera.includes('ชื่อใหม่1'));
});
test('เสียงใน prompt ตรงกับการ์ดตัวละครทุกเรื่อง', () => {
    STORIES.forEach((s, i) => {
        const list = new DramaGenerator(s, { episodes: 60, style: 'realistic' }).generateAllEpisodes(buildCast(s, i));
        list.forEach(e => assert(!/natural (fe)?male voice|natural mature voice/.test(e.scenes[0].video), s.title));
    });
});
test('สไตล์ภาพอยู่ในทั้งสอง prompt และไฟล์ส่งออกมีครบทุกตอน', () => {
    const cast = buildCast(STORIES[3], 3);
    for (const [style, s] of Object.entries(ART_STYLES)) {
        const g = new DramaGenerator(STORIES[3], { episodes: 20, style });
        const list = g.generateAllEpisodes(cast);
        list.forEach(e => { assert(e.scenes[0].camera.includes(s.suffix)); assert(e.scenes[0].video.includes(s.suffix.split(',').pop()) || style !== '3d'); assert(!/portrait|photograph\b|illustration|key visual/.test(e.scenes[0].video)); });
        const out = g.exportToFlowFormat(list);
        assert.equal(out.split('VIDEO PROMPT (10s):').length, 21); assert.equal(out.split('IMAGE PROMPT:').length, 21);
        if (style !== 'realistic') assert(!/photorealistic|raw photograph/.test(out), style);
    }
});
