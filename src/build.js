// รวมไฟล์ใน src/ เป็นไฟล์เดียว: ../Prompt-Builder-All-in-One.html
// และเขียนสำเนาเป็น ../index.html (สำหรับเว็บ GitHub Pages)
// วิธีใช้:  node src/build.js            (ครั้งแรกต้องต่อเน็ต เพื่อให้ npx โหลด Tailwind มาเก็บไว้)
//           node src/build.js --v2       (สร้าง ../v2.html ที่มีโหมดผู้กำกับ ไม่แตะไฟล์ v1)
//           node src/build.js --cdn      (ไม่ build CSS ใช้ cdn.tailwindcss.com แบบเดิม)
//
// ไฟล์ใน src/
//   general.html, fashion.html, omni.html  — โค้ดเฉพาะของแต่ละโหมด
//   shared.js   — ฟังก์ชันที่ทุกโหมดใช้ร่วมกัน
//   examples.js — ตัวอย่างสำหรับปุ่ม "ลองตัวอย่าง" (แท็บละ 1 เรื่อง)
//   palette.js  — ชุดสี 5 ธาตุ + สีประจำขั้นตอน (CSS variable)
//   theme.css   — พื้นหลัง ฟอนต์ ขนาดตัวอักษร การ์ด ช่องกรอก
//   shell.html  — หน้าหลักที่มีแท็บเลือกโหมด
//   drama-router.js — ให้แท็บ DramaFlow เปลี่ยนหน้าได้เมื่ออยู่ในแท็บ
//   dramaflow/  — ต้นฉบับของแท็บ DramaFlow (ดู ../DRAMAFLOW.md)
//   tailwind.config.js, tailwind.input.css — ใช้ build CSS ของ Tailwind ล่วงหน้า
// เปิดไฟล์โหมดใน src/ ตรง ๆ ในเบราว์เซอร์เพื่อทดสอบได้ (ใช้ Tailwind CDN) แก้เสร็จแล้วรัน build ใหม่
const fs = require('fs');
const os = require('os');
const path = require('path');
const { exec } = require('child_process');
const run = require('util').promisify(exec);

const SRC = __dirname;
const V2 = process.argv.includes('--v2');
const OUTPUTS = (V2 ? ['v2.html'] : ['Prompt-Builder-All-in-One.html', 'index.html']).map(f => path.join(SRC, '..', f));
const MODES = ['general', 'fashion', 'omni'];
const LOCAL_SCRIPTS = ['palette.js', 'examples.js', 'shared.js'];
const DRAMA = path.join(SRC, 'dramaflow');
const TAILWIND = 'tailwindcss@3.4.19';
const USE_CDN = process.argv.includes('--cdn');

// v2: ไฟล์ร่วมถูกแก้เฉพาะสำเนาในหน่วยความจำ (รายการใน v2/patches.js)
const patches = V2 ? require('./v2/patches.js') : {};
const read = f => patched(f, fs.readFileSync(path.join(SRC, f), 'utf8'));
function patched(f, text) {
    if (!patches[f]) return text;
    text = text.replace(/\r\n/g, '\n');
    for (const [from, to] of patches[f]) {
        if (text.split(from).length !== 2) throw new Error(`v2/patches.js: ${f} ต้องมีข้อความนี้ 1 จุดพอดี: ${from.slice(0, 80)}`);
        text = text.replace(from, () => to);
    }
    return text;
}
// การ์ดผู้กำกับอยู่ท้ายหน้าของแต่ละแท็บ (ต้องโหลดหลังโค้ดของแท็บ)
const DIRECTOR = { general: [], fashion: ['director-tabs.js', 'director-fashion.js'], omni: ['director-tabs.js', 'director-omni.js'] };
function addDirector(html, mode) {
    const part = f => {
        const code = read(`v2/${f}`);
        if (/<\/(script|style)/i.test(code)) throw new Error(`v2/${f} must not contain a closing tag`);
        return code;
    };
    const at = html.lastIndexOf('</body>');
    if (at < 0) throw new Error(`${mode}.html: missing </body>`);
    return html.slice(0, at)
        + `<style id="director-css">\n${part('director.css')}\n</style>\n`
        + ['director.js', 'director-examples.js', ...DIRECTOR[mode], 'director-ui.js'].map(f => `<script data-src="v2/${f}">\n${part(f)}\n</script>\n`).join('')
        + html.slice(at);
}
const theme = read('theme.css');
const scripts = Object.fromEntries(LOCAL_SCRIPTS.map(f => {
    const code = read(f);
    if (/<\/script/i.test(code)) throw new Error(`${f} must not contain "</script"`);
    return [f, code];
}));

// Tailwind CSS ของแต่ละแท็บ: สแกนเฉพาะไฟล์ของแท็บนั้น + shared.js
async function buildTailwind(mode) {
    const out = path.join(os.tmpdir(), `apb-tailwind-${mode}.css`);
    await run(
        `npx -y ${TAILWIND} -c tailwind.config.js -i tailwind.input.css --content "./${mode}.html,./shared.js" -o "${out}" --minify`,
        { cwd: SRC }
    );
    const css = fs.readFileSync(out, 'utf8');
    fs.unlinkSync(out);
    if (/<\/style/i.test(css)) throw new Error('tailwind css must not contain "</style"');
    return css;
}

// ใช้ function เป็นตัวแทนที่ทุกจุด เพื่อไม่ให้ "$'" "$&" ในโค้ดถูกตีความเป็นรูปแบบพิเศษ
function inline(html, mode, tailwindCss) {
    const link = '<link rel="stylesheet" href="theme.css">';
    if (!html.includes(link)) throw new Error(`${mode}.html: missing ${link}`);
    const tw = tailwindCss ? `<style id="tailwind-css">${tailwindCss}</style>\n` : '';
    html = html.replace(link, () => `${tw}<style id="shared-theme">\n${theme}\n</style>`);
    if (tailwindCss) {
        // ไม่ต้องโหลด Tailwind CDN และ config ตอนเปิดหน้าแล้ว
        const cdn = '<script src="https://cdn.tailwindcss.com"></script>';
        if (!html.includes(cdn)) throw new Error(`${mode}.html: missing ${cdn}`);
        html = html.replace(cdn, '');
        const cfg = /<script>\s*tailwind\.config = [\s\S]*?<\/script>\s*/;
        if (!cfg.test(html)) throw new Error(`${mode}.html: missing tailwind.config script`);
        html = html.replace(cfg, '');
    }
    for (const f of LOCAL_SCRIPTS) {
        const tag = `<script src="${f}"></script>`;
        if (!html.includes(tag)) throw new Error(`${mode}.html: missing ${tag}`);
        html = html.replace(tag, () => `<script data-src="${f}">\n${scripts[f]}\n</script>`);
    }
    return html;
}

// DramaFlow: ฝัง styles.css และ src/*.js ลงในหน้าเดียว ไม่แก้ไฟล์ต้นฉบับ
function buildDrama() {
    if (!fs.existsSync(path.join(DRAMA, 'index.html'))) throw new Error(`ไม่พบโฟลเดอร์ DramaFlow ที่ ${DRAMA}`);
    const file = f => patched(`dramaflow/${f}`, fs.readFileSync(path.join(DRAMA, f), 'utf8'));
    let html = file('index.html');
    const link = '<link rel="stylesheet" href="styles.css">';
    if (!html.includes(link)) throw new Error(`DramaFlow/index.html: missing ${link}`);
    html = html.replace(link, () => `<style>\n${file('styles.css')}\n</style>`);
    let hasApp = false;
    html = html.replace(/<script src="(src\/[\w-]+\.js)"><\/script>/g, (_, f) => {
        let code = file(f), before = '';
        if (/<\/script/i.test(code)) throw new Error(`DramaFlow/${f} must not contain "</script"`);
        if (f === 'src/app.js') {
            hasApp = true;
            // v2: ต้องเขียนทับ DramaGenerator ก่อน app.js หยิบไปใช้
            if (V2) before = ['drama-scenes.js', 'drama-director.js'].map(s => `<script data-src="v2/${s}">\n${read(`v2/${s}`)}\n</script>\n`).join('');
            code = `${read('drama-router.js')}\n(function (location, history) {\n${code}\n})(window.dramaLocation, window.dramaHistory);`;
        }
        return `${before}<script data-src="DramaFlow/${f}">\n${code}\n</script>`;
    });
    if (!hasApp) throw new Error('DramaFlow/index.html: missing src/app.js');
    if (/<script[^>]+\ssrc=|<link rel="stylesheet" href="(?!https:)/.test(html)) throw new Error('DramaFlow/index.html: มีไฟล์ที่ยังไม่ได้ฝัง');
    return html;
}

// ฝังเป็น JSON ใน <script> — escape "<" เพื่อไม่ให้ </script> ในโค้ดปิดแท็กก่อนเวลา
const toBlock = (mode, html) =>
    `<script type="application/json" id="mode-${mode}">${JSON.stringify(html).replace(/</g, '\\u003c')}</script>`;

let cssMode = USE_CDN ? 'CDN' : 'built';
async function buildMode(mode) {
    let css = null;
    if (!USE_CDN) {
        try {
            css = await buildTailwind(mode);
        } catch (e) {
            cssMode = 'CDN (build CSS ไม่สำเร็จ — ต่อเน็ตแล้วรันใหม่)';
            console.warn(`⚠️ ${mode}: build Tailwind ไม่สำเร็จ ใช้ CDN แทน\n${String(e.stderr || e.message).slice(0, 400)}`);
        }
    }
    const html = inline(read(`${mode}.html`), mode, css);
    return toBlock(mode, V2 ? addDirector(html, mode) : html);
}

(async () => {
const drama = toBlock('drama', buildDrama());
// แท็บแรกทำก่อน (ครั้งแรก npx ต้องโหลด Tailwind) แล้วที่เหลือทำพร้อมกัน
const first = await buildMode(MODES[0]);
const blocks = [first, ...await Promise.all(MODES.slice(1).map(buildMode)), drama];

const shell = read('shell.html');
if (!shell.includes('<!--MODES-->')) throw new Error('shell.html: missing <!--MODES--> marker');
const out = shell.replace('<!--MODES-->', () => blocks.join('\n    '));
for (const file of OUTPUTS) fs.writeFileSync(file, out);
console.log(`built ${OUTPUTS.map(f => path.basename(f)).join(' + ')} (${(out.length / 1024).toFixed(0)} KB chars, Tailwind: ${cssMode})`);

})().catch(e => { console.error(e.message); process.exit(1); });
