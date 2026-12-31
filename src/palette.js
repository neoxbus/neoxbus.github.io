// =====================================================================
// palette.js — ชุดสี 5 ธาตุ + สีประจำขั้นตอน (ใช้แทนสีเดิมของ Tailwind ทุกโหมด)
// สีแบรนด์ (ค่าตรง): WOOD Digital Emerald #42CDA6 · FIRE Cosmic Red #F05A83 ·
//   EARTH Solar Amber #E9A84C · METAL Cyber Silver #C5D0E0 · WATER Electric Sapphire #538BEB
// พื้นหลัง: Soft Cloud #F1EEF8
// ระดับ 600 (ปุ่มตัวอักษรขาว) และ 700 (ตัวหนังสือ) ปรับให้ contrast >= 4.5 ตาม WCAG AA
//
// สีของ Tailwind เป็น CSS variable (--tw-<สี>-<ระดับ>) จึงเปลี่ยนสีตามขั้นตอนได้:
// ในแต่ละ <section data-step="..."> สีหลักเดิมของโหมดจะถูกแทนด้วยสีของขั้นตอนนั้น
// =====================================================================
(function () {
    const ELEMENTS = {
        WOOD:  { 50: '#EBFBF5', 100: '#D4F6E9', 200: '#B1EBD6', 300: '#81DCBE', 400: '#42CDA6', 500: '#12B28C', 600: '#058568', 700: '#07755B', 800: '#055B46', 900: '#034635', 950: '#012E23' },
        FIRE:  { 50: '#FFF4F5', 100: '#FFE6EA', 200: '#FECED6', 300: '#FFADBC', 400: '#FF85A1', 500: '#F05A83', 600: '#CE3A68', 700: '#AD2653', 800: '#8A183F', 900: '#6C0E2F', 950: '#4B041E' },
        EARTH: { 50: '#FEF5EA', 100: '#FEE9D1', 200: '#F8D6AD', 300: '#EFBE7E', 400: '#E9A84C', 500: '#C98A28', 600: '#A16A06', 700: '#875804', 800: '#6A4400', 900: '#513301', 950: '#372101' },
        METAL: { 50: '#F5F7FA', 100: '#E9EDF3', 200: '#D6DDE7', 300: '#C5D0E0', 400: '#A6B2C4', 500: '#8D99AB', 600: '#6B7788', 700: '#5A6473', 800: '#454E5A', 900: '#343B45', 950: '#21272F' },
        WATER: { 50: '#F2F7FF', 100: '#E3EEFE', 200: '#CADEFE', 300: '#A9C9FE', 400: '#84B1FF', 500: '#538BEB', 600: '#3D74D2', 700: '#2F60B4', 800: '#214A90', 900: '#173871', 950: '#0B244F' },
    };

    // สีของ Tailwind -> ธาตุ (เทียบสีที่ใกล้ที่สุด)
    const FAMILY_ELEMENT = {
        emerald: 'WOOD', green: 'WOOD', lime: 'WOOD', teal: 'WOOD',
        red: 'FIRE', rose: 'FIRE', pink: 'FIRE', fuchsia: 'FIRE',
        amber: 'EARTH', yellow: 'EARTH', orange: 'EARTH',
        slate: 'METAL', gray: 'METAL', zinc: 'METAL', neutral: 'METAL', stone: 'METAL',
        blue: 'WATER', sky: 'WATER', indigo: 'WATER', cyan: 'WATER', purple: 'WATER', violet: 'WATER',
    };

    // สีประจำขั้นตอน (เหมือนกันทุกโหมด)
    const STEP_ELEMENT = { scene: 'WATER', char: 'EARTH', prop: 'WOOD', timeline: 'FIRE', output: 'METAL' };

    // สีหลักเดิมของแต่ละโหมดในแต่ละขั้นตอน ที่จะถูกแทนด้วยสีประจำขั้นตอน
    // (สีที่มีความหมายเฉพาะ เช่น เขียว = ปลอดภัย, เหลือง = คำเตือน ไม่ถูกแทน)
    const STEP_SOURCE = {
        general: { scene: ['red'], char: ['red'], prop: ['red'], timeline: ['red'], output: ['red'] },
        fashion: { scene: ['sky', 'indigo'], char: ['sky', 'indigo'], timeline: ['sky', 'indigo'], output: ['sky', 'indigo'] },
        omni:    { scene: ['red'], char: ['red', 'purple', 'indigo'], prop: ['lime'], timeline: ['purple', 'indigo', 'orange'], output: ['red'] },
    };

    const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(' ');
    const vars = (family, element) => SHADES.map(s => `--tw-${family}-${s}: ${rgb(ELEMENTS[element][s])};`).join(' ');

    // Tailwind config: ทุกสีอ้าง CSS variable (รองรับ bg-red-600/30 ฯลฯ ผ่าน <alpha-value>)
    window.APP_COLORS = {};
    for (const family of Object.keys(FAMILY_ELEMENT)) {
        window.APP_COLORS[family] = Object.fromEntries(SHADES.map(s => [s, `rgb(var(--tw-${family}-${s}) / <alpha-value>)`]));
    }

    // ค่าเริ่มต้น + การแทนสีตามขั้นตอน
    let css = `:root { ${Object.entries(FAMILY_ELEMENT).map(([f, e]) => vars(f, e)).join(' ')} }\n`;
    for (const [app, steps] of Object.entries(STEP_SOURCE)) {
        for (const [step, families] of Object.entries(steps)) {
            css += `body[data-app="${app}"] [data-step="${step}"] { ${families.map(f => vars(f, STEP_ELEMENT[step])).join(' ')} }\n`;
        }
    }
    // สีของแต่ละขั้นตอน สำหรับแถบขั้นตอน / ขอบบนของการ์ด (theme.css)
    for (const [step, element] of Object.entries(STEP_ELEMENT)) {
        const c = ELEMENTS[element];
        css += `[data-step="${step}"] { --step-brand: ${element === 'METAL' ? c[500] : c[400]}; --step-fill: ${c[600]}; --step-text: ${c[700]}; --step-tint: ${c[50]}; }\n`;
    }
    window.APP_STEP_ELEMENT = STEP_ELEMENT;

    const style = document.createElement('style');
    style.id = 'app-palette';
    style.textContent = css;
    document.head.appendChild(style);
})();
