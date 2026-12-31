// Tailwind config สำหรับ build CSS ล่วงหน้า (ใช้แทน cdn.tailwindcss.com ในไฟล์ที่ build แล้ว)
// สีทุกตัวอ้าง CSS variable --tw-<สี>-<ระดับ> ที่ palette.js ตั้งค่าไว้ (ชุดสี 5 ธาตุ + สีประจำขั้นตอน)
// ให้ตรงกับ window.APP_COLORS ใน palette.js
const FAMILIES = [
    'emerald', 'green', 'lime', 'teal',
    'red', 'rose', 'pink', 'fuchsia',
    'amber', 'yellow', 'orange',
    'slate', 'gray', 'zinc', 'neutral', 'stone',
    'blue', 'sky', 'indigo', 'cyan', 'purple', 'violet',
];
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const colors = Object.fromEntries(FAMILIES.map(f => [
    f, Object.fromEntries(SHADES.map(s => [s, `rgb(var(--tw-${f}-${s}) / <alpha-value>)`])),
]));
const FONT = ['Google Sans', 'Google Sans Text', 'Noto Sans Thai', 'system-ui', 'sans-serif'];

module.exports = {
    content: [],                       // build.js กำหนดไฟล์ของแต่ละแท็บผ่าน --content
    theme: {
        extend: {
            colors,
            fontFamily: { sans: FONT, rosemary: FONT },
        },
    },
};
