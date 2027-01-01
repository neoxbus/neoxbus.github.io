// =====================================================================
// director-examples.js — เรื่องที่ปุ่ม "ลองตัวอย่าง" ในกล่องผู้กำกับสุ่มมาให้ (v2)
// ใส่แค่ไอเดีย แล้วให้ผู้กำกับอ่านประเภท อารมณ์ และสิ่งที่เด่นเอง เหมือนที่ผู้ใช้พิมพ์จริง
// type/mood/subject คือผลที่ควรอ่านได้ ใช้ตรวจในชุดทดสอบเท่านั้น
// variant = แนวของแผน (เลขคู่ = แนวแรก เลขคี่ = แนวที่สอง ใน TYPES ของ director.js)
// =====================================================================
(function (root) {
    const EXAMPLES = [
        { idea: 'ขายครีมกันแดด สำหรับคนทำงานกลางแจ้ง', cast: 'f', variant: 0, type: 'sell', mood: 'fun', subject: 'ครีมกันแดด' },
        { idea: 'ขายเทียนหอม ให้บ้านผ่อนคลายหลังเลิกงาน', cast: 'f', variant: 1, type: 'sell', mood: 'calm', subject: 'เทียนหอม' },
        { idea: 'ขายกระเป๋าหนัง งานพรีเมียมทำมือ', cast: 'fm', variant: 3, type: 'sell', mood: 'luxury', subject: 'กระเป๋าหนัง' },

        { idea: 'รีวิวหูฟังไร้สาย ใส่ออกกำลังกาย', cast: 'm', variant: 0, type: 'review', mood: 'fun', subject: 'หูฟังไร้สาย' },
        { idea: 'รีวิวหม้อทอดไร้น้ำมัน ในครัวเล็ก ๆ ของครอบครัว', cast: 'fm', variant: 1, type: 'review', mood: 'warm', subject: 'หม้อทอดไร้น้ำมัน' },
        { idea: 'แกะกล่องกล้องฟิล์ม ตัวแรกในชีวิต', cast: 'mm', variant: 2, type: 'review', mood: 'fun', subject: 'กล้องฟิล์ม' },

        { idea: 'คาเฟ่เปิดใหม่ อยากให้คนแวะมา', cast: 'f', variant: 0, type: 'food', mood: 'warm', subject: 'กาแฟ' },
        { idea: 'เมนูก๋วยเตี๋ยวเรือ สูตรคุณยายในตลาดเก่า', cast: 'm', variant: 1, type: 'food', mood: 'warm', subject: 'ก๋วยเตี๋ยวเรือ' },
        { idea: 'เมนูบิงซูมะม่วง กินสนุก ๆ กับเพื่อน', cast: 'ff', variant: 3, type: 'food', mood: 'fun', subject: 'บิงซูมะม่วง' },

        { idea: 'เที่ยวทะเลกับแก๊งเพื่อนช่วงวันหยุด', cast: 'fmf', variant: 0, type: 'travel', mood: 'fun', subject: '' },
        { idea: 'ทริปผจญภัยขึ้นดอยไปดูหมอกเช้า', cast: 'm', variant: 2, type: 'travel', mood: 'thrill', subject: '' },
        { idea: 'เที่ยวน้ำตก พักใจสงบ ๆ หนึ่งวัน', cast: 'fm', variant: 1, type: 'travel', mood: 'calm', subject: '' },

        { idea: 'เพื่อนสนิทปิดบังความลับจนถึงวันก่อนย้ายเมือง', cast: 'ff', variant: 0, type: 'story', mood: 'warm', subject: '' },
        { idea: 'คิดถึงเพื่อนเก่า เลยกลับไปตามหาที่ตลาดบ้านเกิด', cast: 'fm', variant: 1, type: 'story', mood: 'touching', subject: '' },
        { idea: 'เสียงปริศนาในห้องเรียนหลังเลิกเรียน', cast: 'm', variant: 3, type: 'story', mood: 'mystery', subject: '' },

        { idea: 'สอนทำพวงกุญแจลูกปัด ใช้ของแค่ไม่กี่อย่าง', cast: 'f', variant: 0, type: 'howto', mood: 'calm', subject: 'พวงกุญแจลูกปัด' },
        { idea: 'วิธีทำไข่ม้วนญี่ปุ่น ในครัวที่บ้าน', cast: 'm', variant: 1, type: 'howto', mood: 'calm', subject: 'ไข่ม้วนญี่ปุ่น' },
        { idea: 'สอนทำการ์ดวันเกิด สนุก ๆ กับเพื่อน', cast: 'ff', variant: 2, type: 'howto', mood: 'fun', subject: 'การ์ดวันเกิด' },

        { idea: 'เพลงรักจังหวะช้าบนดาดฟ้า', cast: 'fm', variant: 0, type: 'mv', mood: 'romance', subject: '' },
        { idea: 'เพลงแดนซ์สนุก ๆ บนเวทีคอนเสิร์ต', cast: 'fmf', variant: 1, type: 'mv', mood: 'fun', subject: '' },
        { idea: 'เพลงเศร้าในคืนที่คิดถึงใครบางคน', cast: 'f', variant: 2, type: 'mv', mood: 'touching', subject: '' },

        { idea: 'เปิดตัวรถไฟฟ้ารุ่นใหม่', cast: 'm', variant: 1, type: 'brand', mood: 'luxury', subject: 'รถไฟฟ้ารุ่นใหม่' },
        { idea: 'เปิดตัวรองเท้าวิ่ง พร้อมลงแข่งสนามแรก', cast: 'fm', variant: 2, type: 'brand', mood: 'thrill', subject: 'รองเท้าวิ่ง' },
        { idea: 'เปิดตัวแบรนด์สกินแคร์ธรรมชาติ โทนอบอุ่น', cast: 'f', variant: 0, type: 'brand', mood: 'warm', subject: 'สกินแคร์ธรรมชาติ' },
    ];

    // สุ่มจากเรื่องที่ยังไม่เคยขึ้น และไม่ซ้ำประเภทกับเรื่องก่อนหน้า ครบทุกเรื่องแล้วเริ่มรอบใหม่
    // seen = รายการไอเดียที่ขึ้นไปแล้วตามลำดับ (ฟังก์ชันนี้เพิ่มให้เอง)
    function pickFrom(list, seen, random = Math.random) {
        const last = list.find(e => e.idea === seen[seen.length - 1]);
        if (list.every(e => seen.includes(e.idea))) seen.length = 0;
        const fresh = list.filter(e => !seen.includes(e.idea) && e !== last);
        const other = fresh.filter(e => !last || e.type !== last.type);
        // หยิบจากประเภทที่เหลือมากที่สุดก่อน ท้ายรอบจึงไม่เหลือประเภทเดียวซ้ำ ๆ
        const left = e => fresh.filter(f => f.type === e.type).length;
        const pool = other.length ? other : fresh;
        const most = Math.max(...pool.map(left));
        const choices = pool.filter(e => left(e) === most);
        const ex = choices[Math.floor(random() * choices.length)];
        seen.push(ex.idea);
        return ex;
    }

    const pickExample = (seen, random) => pickFrom(EXAMPLES, seen, random);

    const api = { EXAMPLES, pickExample, pickFrom };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.DirectorExamples = api;
})(typeof window !== 'undefined' ? window : globalThis);
