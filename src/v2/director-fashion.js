// =====================================================================
// director-fashion.js — ข้อมูลผู้กำกับของแท็บแฟชั่นชุดว่ายน้ำ (v2)
// โทนงาน: สุภาพแบบแบรนด์เสื้อผ้า เน้นชุด ลม แสง และสถานที่ ตัวละครเป็นผู้ใหญ่เสมอ
// แท็บนี้ไม่เขียนมุมกล้องรายช็อตลง prompt จึงใส่ "แผนกล้อง" ไว้ในภาพรวมของผู้กำกับแทน
// =====================================================================
(function (root) {
    const node = typeof require !== 'undefined';
    const Director = node ? require('./director.js') : root.Director;
    const { makeDirector } = node ? require('./director-tabs.js') : root.DirectorTabs;
    const K = Director.kit;
    const base = Director.MOODS;

    const MOODS = {
        fun: { ...base.fun, th: 'สดใส สนุก', light: ['Bright Sunny Beach', 'Warm Afternoon'], emo: 'Joyful', exp: 'Bright beaming', voice: 'bright', cut: 'Hard Cut', style: 'travel_vlog', motion: 'dynamic_breeze', sound: 'upbeat tropical pop, light waves' , soundTh: 'เพลงป๊อปทรอปิคอล เสียงคลื่นเบา ๆ' },
        calm: { ...base.calm, th: 'สบาย ๆ ผ่อนคลาย', light: ['Soft Morning', 'Soft Overcast'], emo: 'Neutral', exp: 'Serene breezy', voice: 'calm', cut: 'Cross Dissolve', style: 'natural_coastal', motion: 'smooth_natural', sound: 'soft ambient pad, gentle waves and sea breeze', soundTh: 'เสียงคลื่นและลมทะเลเบา ๆ' },
        luxury: { ...base.luxury, th: 'หรูหรา', light: ['Golden Hour', 'Blue Hour'], emo: 'Confident', exp: 'Calm and serene', voice: 'calm', cut: 'Cross Dissolve', style: 'golden_sunset', motion: 'cinematic_slowmo', look: 'refined resort styling, clean negative space, warm highlights on fabric', lookTh: 'สไตล์รีสอร์ตหรู เว้นที่ว่าง แสงอุ่นบนเนื้อผ้า', sound: 'minimal piano with a soft deep pulse, distant waves', soundTh: 'เปียโนน้อยโน้ต คลื่นไกล ๆ' },
        romance: { ...base.romance, light: ['Golden Hour', 'Sunrise'], emo: 'Joyful', exp: 'Shy sweet', voice: 'soft', cut: 'Cross Dissolve', style: 'golden_sunset', motion: 'dynamic_breeze' },
        warm: { ...base.warm, light: ['Warm Afternoon', 'Golden Hour'], emo: 'Joyful', exp: 'Smiling warmly', voice: 'soft', cut: 'Cross Dissolve', style: 'natural_coastal', motion: 'smooth_natural', sound: 'soft acoustic guitar, gentle waves', soundTh: 'กีตาร์อะคูสติก คลื่นเบา ๆ' },
        thrill: { ...base.thrill, th: 'คึกคัก มีพลัง', light: ['High-Noon', 'Bright Sunny Beach'], emo: 'Excited', exp: 'Determined focused', voice: 'bright', cut: 'Hard Cut', style: 'athletic_outdoor', motion: 'dynamic_breeze', look: 'crisp daylight, vivid water, energetic framing', lookTh: 'แดดจ้า น้ำสีสด ภาพมีพลัง', sound: 'driving percussion, splashing water', soundTh: 'กลองเร่งจังหวะ เสียงน้ำกระเซ็น' },
    };

    // กล้องที่ผู้กำกับสั่ง: [ใน prompt อังกฤษ, คำอ่านไทย]
    // ตัวกรองคำของแท็บนี้แปลงคำไทยเหล่านี้เป็นอังกฤษกลางประโยค จึงเปลี่ยนเป็นคำไทยสุภาพก่อน
    const plain = t => t.replace(/ชุดบิกินี่|บิกินี่|บีกินนี่|ชุดว่ายน้ำ/g, 'ชุดเที่ยวทะเล').replace(/ชุดแฟชั่น/g, 'ชุดใหม่')
        .replace(/เซ็กซี่|ยั่วยวน|โป๊|เปลือย|ชุดชั้นใน|บั้นท้าย|หน้าอก/g, '').replace(/\s+/g, ' ').trim();
    const CAMS = {
        wide: ['wide establishing shot, slow push in', 'มุมกว้าง เคลื่อนเข้าช้า ๆ'],
        aerial: ['high aerial shot drifting along the shoreline', 'มุมสูงลอยตามแนวหาด'],
        full: ['full body shot at eye level, steady camera', 'เต็มตัว ระดับสายตา กล้องนิ่ง'],
        lead: ['full body shot, camera gliding backward ahead of the person', 'เต็มตัว กล้องถอยนำหน้า'],
        side: ['side tracking shot at walking pace', 'กล้องวิ่งตามด้านข้าง'],
        orbit: ['slow quarter orbit around the person, full body', 'กล้องวนรอบช้า ๆ เต็มตัว'],
        medium: ['medium waist-up shot, gentle handheld', 'ครึ่งตัว ถือกล้องเบา ๆ'],
        close: ['close-up on the face, soft background', 'ใกล้ใบหน้า หลังละลาย'],
        fabric: ['close-up on fabric texture, sleeve and stitching', 'ใกล้เนื้อผ้า แขนเสื้อ และตะเข็บ'],
        things: ['close-up on hands and accessories', 'ใกล้มือและของแต่งตัว'],
        back: ['wide shot from behind, looking out to the horizon', 'มุมกว้างจากด้านหลัง เห็นขอบฟ้า'],
        two: ['medium two-shot, both faces visible', 'ครึ่งตัวสองคน เห็นหน้าทั้งคู่'],
        pull: ['wide shot, slow pull back revealing the whole place', 'มุมกว้าง ถอยออกเห็นทั้งสถานที่'],
    };

    const PLACES = [
        [/สระว่ายน้ำ|ริมสระ|พูล/, 'ริมสระว่ายน้ำรีสอร์ต'], [/เรือยอช|เรือยอร์ช|บนเรือ|ล่องเรือ/, 'ดาดฟ้าเรือยอช์ตกลางทะเล'],
        [/น้ำตก/, 'ลำธารใต้น้ำตก'], [/สตูดิโอ/, 'สตูดิโอฉากเรียบโทนทราย'], [/ทะเลสาบ/, 'ริมทะเลสาบ'],
        [/เกาะ(?!ติด|อก)/, 'หาดบนเกาะน้ำใส'], [/บีชคลับ|บีช คลับ|beach club/i, 'บีชคลับริมหาด'],
        [/รีสอร์ต|รีสอร์ท|โรงแรม/, 'รีสอร์ตติดทะเล'], [/ทะเล|ชายหาด|หาด/, 'หาดทรายขาว'],
    ].map(([re, th]) => [re, th, th]);

    const TYPES = {
        lookbook: {
            th: 'ลุคบุ๊กชุดใหม่', icon: '👗', mood: 'luxury', place: 'หาดทรายขาว', cast: 'f', genre: 'resort wear showcase', x: 'ชุดใหม่', outfit: 'belted',
            plans: [
                { name: 'เปิดตัวทีละมุม', scenes: [{ name: '{p}' }, { name: 'ระเบียงไม้ใกล้{p}', ang: 'Medium Shot' }], shots: [
                    { b: 'เปิดตัว', p: 1, s: 0, who: 'a', cam: ['lead', 'side'], act: 'Walking along the shoreline', gaze: 'horizon_sea', do: 'เดินเข้ามาในเฟรม ชายเสื้อพลิ้วตามลม', why: 'ให้เห็นชุดทั้งตัวตั้งแต่วินาทีแรก' },
                    { b: 'เห็นทรงชุด', p: 2, s: 0, who: 'a', cam: ['orbit', 'full'], act: 'Spinning gently', gaze: 'follow_motion', do: 'หมุนตัวช้า ๆ ให้เห็นทรง{x}', why: 'หมุนครั้งเดียวเห็นครบทุกด้าน' },
                    { b: 'รายละเอียดผ้า', p: 3, s: 1, who: 'a', cam: ['fabric', 'things'], act: 'Tilting head slightly', gaze: 'side_glance', do: 'มือจัดปกเสื้อ เห็นเนื้อผ้าและตะเข็บ', say: 'ผ้าเบา แห้งไว', why: 'ภาพใกล้ขายคุณภาพผ้า' },
                    { b: 'ใส่แล้วเป็นตัวเอง', p: 4, s: 1, who: 'all', cam: ['medium', 'two'], act: 'arms casually crossed', gact: 'หัวเราะร่าเริง', gaze: 'camera', do: 'ยืนพิงราวไม้สบาย ๆ', why: 'คนดูนึกภาพตัวเองใส่' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'all', cam: ['pull', 'back'], act: 'Turning toward camera', gact: 'เดินคุยกัน', gaze: 'camera', do: 'หันกลับมายิ้ม {p}อยู่ด้านหลัง', say: '{x} มาแล้ว', why: 'ปิดด้วยภาพที่ใช้เป็นปกได้' },
                ] },
                { name: 'หนึ่งชุด หนึ่งวัน', scenes: [{ name: '{p}ตอนเช้า' }, { name: '{p}ตอนเย็น', light: 1 }], shots: [
                    { b: 'เริ่มวัน', p: 1, s: 0, who: 'a', cam: ['wide', 'aerial'], act: 'Stretching arms', gaze: 'sky_sunlight', do: 'ยืดแขนรับแดดแรกของวัน', why: 'เปิดด้วยอากาศดีและแสงสวย' },
                    { b: 'เดินเล่น', p: 2, s: 0, who: 'all', cam: ['side', 'lead'], act: 'Walking through shallow', gact: 'เดินคุยกัน', gaze: 'water_feet', do: 'เดินลุยน้ำตื้น น้ำกระเซ็นเบา ๆ', say: 'ใส่เดินเล่นก็สบาย', why: 'โชว์ว่าชุดเคลื่อนไหวได้ดี' },
                    { b: 'ของคู่ชุด', p: 4, s: 0, who: 'a', cam: ['things', 'fabric'], act: 'Shielding eyes', gaze: 'horizon_sea', do: 'หยิบหมวกสานขึ้นมาสวม', why: 'ช่วยให้คนดูเห็นการแต่งทั้งลุค' },
                    { b: 'เปลี่ยนเวลา', p: 3, s: 1, who: 'a', cam: ['medium', 'close'], act: 'Standing in ocean breeze', gaze: 'side_glance', do: 'สวมเสื้อคลุมทับ{x} แสงเย็นตกบนผ้า', why: 'บอกว่าชุดเดียวใช้ได้ทั้งวัน' },
                    { b: 'ภาพจำ', p: 1, s: 1, who: 'all', cam: ['back', 'pull'], act: 'Walking slowly closer', gact: 'หัวเราะร่าเริง', gaze: 'camera', do: 'เดินเข้าหากล้อง ดวงอาทิตย์อยู่ด้านหลัง', say: 'ชุดเดียว อยู่ได้ทั้งวัน', why: 'ปิดด้วยประโยคที่จำง่าย' },
                ] },
            ],
        },
        sell: {
            th: 'ขายชุด / โปรโมตร้าน', icon: '🛍️', mood: 'fun', place: 'ริมสระว่ายน้ำรีสอร์ต', cast: 'f', genre: 'resort wear product promotion', x: 'ชุดใหม่ของร้าน', outfit: 'sun',
            plans: [
                { name: 'ตอบสิ่งที่ลูกค้ากังวล', scenes: [{ name: 'หน้ากระจกในห้องพัก', light: 'Soft Studio', ang: 'Medium Shot' }, { name: '{p}' }], shots: [
                    { b: 'คำถามโดนใจ', p: 1, s: 0, who: 'a', cam: ['medium', 'close'], act: 'Tilting head slightly', exp: 'Thoughtful gentle', gaze: 'camera', do: 'ยืนหน้ากระจก จัดเสื้อคลุม ลังเล', say: 'กลัวใส่แล้วไม่มั่นใจ?', why: 'เริ่มจากเรื่องที่ลูกค้าคิดอยู่' },
                    { b: 'เจอตัวที่ใช่', p: 2, s: 1, who: 'a', cam: ['lead', 'side'], act: 'Walking slowly closer', gaze: 'camera', do: 'เดินออกมาริมน้ำใน{x}อย่างมั่นใจ', say: 'ตัวนี้ทรงสุภาพ ใส่ง่าย', why: 'เฉลยคำตอบด้วยภาพเต็มตัว' },
                    { b: 'เหตุผลที่ควรซื้อ', p: 3, s: 1, who: 'a', cam: ['fabric', 'things'], act: 'Tilting head slightly', gaze: 'follow_motion', do: 'ดึงแขนเสื้อให้เห็นผ้ายืดและตะเข็บ', say: 'ผ้ายืด กันแดดได้', why: 'ขายทีละข้อ จำง่าย' },
                    { b: 'ใช้จริง', p: 4, s: 1, who: 'all', cam: ['side', 'two'], act: 'Relaxing by the poolside', gact: 'หัวเราะร่าเริง', gaze: 'side_glance', do: 'นั่งริมน้ำ เท้าแตะน้ำเบา ๆ', why: 'เห็นตอนใช้จริง' },
                    { b: 'ชวนซื้อ', p: 1, s: 1, who: 'all', cam: ['medium', 'two'], act: 'Waving warmly', gact: 'หัวเราะร่าเริง', gaze: 'camera', do: 'ชวนกล้องให้มาดูชุด', say: 'ทักร้านมาได้เลย', why: 'บอกให้ชัดว่าต้องทำอะไรต่อ' },
                ] },
                { name: 'รีวิวจากคนใส่จริง', scenes: [{ name: '{p}' }, { name: 'มุมร่มข้าง{p}', light: 'Dappled', ang: 'Medium Shot' }], shots: [
                    { b: 'ทักทาย', p: 1, s: 0, who: 'a', cam: ['medium', 'lead'], act: 'Waving warmly', gaze: 'camera', do: 'ยกมือทัก ถือกล้องแบบคนทำคลิปเอง', say: 'มารีวิว{x}', why: 'เปิดแบบเพื่อนเล่าให้ฟัง' },
                    { b: 'ดูใกล้ ๆ', p: 3, s: 1, who: 'a', cam: ['fabric', 'things'], act: 'Tilting head slightly', gaze: 'follow_motion', do: 'จับเนื้อผ้าให้กล้องดู', say: 'ผ้านุ่ม ไม่คัน', why: 'พิสูจน์ด้วยภาพใกล้' },
                    { b: 'ลองขยับ', p: 2, s: 0, who: 'a', cam: ['full', 'orbit'], act: 'Stretching arms', gaze: 'sky_sunlight', do: 'ยืดแขนและหมุนตัวให้เห็นว่าไม่รั้ง', say: 'ขยับได้เต็มที่', why: 'ตอบเรื่องความคล่องตัว' },
                    { b: 'เพื่อนเห็นด้วย', p: 4, s: 0, who: 'all', cam: ['two', 'side'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'other_actor', do: 'เดินเลียบน้ำ แดดส่องบนผ้า', alone: { b: 'เดินเล่น', gaze: 'horizon_sea' }, why: 'พักจังหวะก่อนสรุป' },
                    { b: 'สรุปให้', p: 1, s: 0, who: 'a', cam: ['close', 'medium'], act: 'Turning toward camera', gaze: 'camera', do: 'หันมายิ้มสรุปกับกล้อง', say: 'ให้ผ่านเลยค่ะ', sayMale: 'ให้ผ่านเลยครับ', why: 'ปิดด้วยคำตัดสินสั้น ๆ' },
                ] },
            ],
        },
        vlog: {
            th: 'วันพักผ่อน', icon: '🏖️', mood: 'fun', place: 'หาดทรายขาว', cast: 'f', genre: 'beach holiday vlog', x: 'ทะเล', outfit: 'linen',
            plans: [
                { name: 'หนึ่งวันที่ทะเล', scenes: [{ name: '{p}' }, { name: 'เก้าอี้ชายหาดใต้ร่มที่{p}', ang: 'Medium Shot' }], shots: [
                    { b: 'มาถึงแล้ว', p: 1, s: 0, who: 'all', cam: ['wide', 'aerial'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'horizon_sea', do: 'เดินลงหาด ถือหมวกไว้ในมือ', say: 'ถึงทะเลแล้ว', why: 'เปิดกว้างให้รู้ว่าอยู่ที่ไหน' },
                    { b: 'แตะน้ำครั้งแรก', p: 2, s: 0, who: 'a', cam: ['side', 'things'], act: 'Walking through shallow', exp: 'Laughing cheerfully', gaze: 'water_feet', do: 'คลื่นซัดเท้า สะดุ้งแล้วหัวเราะ', say: 'น้ำเย็นมาก', why: 'ความรู้สึกจริงทำให้คนยิ้มตาม' },
                    { b: 'พักใต้ร่ม', p: 3, s: 1, who: 'a', cam: ['medium', 'things'], act: 'Relaxing by the poolside', gaze: 'side_glance', do: 'จิบน้ำมะพร้าว ลมพัดเบา ๆ', why: 'ลดจังหวะให้ได้พักหายใจ' },
                    { b: 'เล่นด้วยกัน', p: 4, s: 0, who: 'all', cam: ['two', 'side'], act: 'Spinning gently', gact: 'หัวเราะร่าเริง', gaze: 'follow_motion', do: 'กางแขนรับลม ทรายกระเด็นเบา ๆ', why: 'เติมพลังก่อนปิดเรื่อง' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'all', cam: ['back', 'pull'], act: 'Pointing gently', gact: 'เดินคุยกัน', gaze: 'horizon_sea', do: 'ยืนมองดวงอาทิตย์ใกล้ขอบฟ้า', say: 'ไม่อยากกลับเลย', why: 'ปิดด้วยความรู้สึกที่อยากไปตาม' },
                ] },
                { name: 'ชวนเพื่อนมาดู', scenes: [{ name: 'ทางเดินไม้ลงสู่{p}' }, { name: '{p}' }], shots: [
                    { b: 'ตามมาทางนี้', p: 1, s: 0, who: 'a', cam: ['lead', 'back'], act: 'Waving warmly', gaze: 'camera', do: 'เดินถอยหลังนำกล้องลงหาด', say: 'ตามมาทางนี้', why: 'ชวนคนดูเดินไปด้วยกัน' },
                    { b: 'ว้าว', p: 2, s: 1, who: 'all', cam: ['pull', 'aerial'], act: 'Pointing gently', gact: 'หัวเราะร่าเริง', exp: 'Excited surprised', gaze: 'horizon_sea', do: 'วิวเปิดออกเห็นน้ำใสทั้งหาด', say: 'สวยมาก', why: 'เก็บวิวไว้เฉลยตรงนี้' },
                    { b: 'เก็บเปลือกหอย', p: 4, s: 1, who: 'a', cam: ['things', 'close'], act: 'Shielding eyes', gaze: 'follow_motion', do: 'หยิบเปลือกหอยขึ้นส่องกับแดด', why: 'รายละเอียดเล็กทำให้เรื่องน่ารัก' },
                    { b: 'วิ่งรับคลื่น', p: 3, s: 1, who: 'all', cam: ['side', 'full'], act: 'Walking through shallow', gact: 'หัวเราะร่าเริง', exp: 'Laughing cheerfully', gaze: 'water_feet', do: 'วิ่งเหยาะ ๆ รับคลื่น น้ำกระเซ็น', why: 'ช่วงที่สนุกที่สุดของคลิป' },
                    { b: 'ชวนมา', p: 1, s: 1, who: 'all', cam: ['two', 'medium'], act: 'Turning toward camera', gact: 'หัวเราะร่าเริง', gaze: 'camera', do: 'หันมายิ้มให้กล้อง', say: 'คราวหน้ามาด้วยกันนะ', why: 'ปิดด้วยการชวนตรง ๆ' },
                ] },
            ],
        },
        active: {
            th: 'สายแอ็กทีฟ', icon: '🏄', mood: 'thrill', place: 'หาดคลื่นสวยตอนสาย', cast: 'm', genre: 'outdoor water sport lifestyle', x: 'ชุดว่ายน้ำกันแดด', outfit: 'sport',
            plans: [
                { name: 'ก่อนลงน้ำ', scenes: [{ name: '{p}' }], shots: [
                    { b: 'มองคลื่น', p: 1, s: 0, who: 'a', cam: ['back', 'wide'], act: 'Shielding eyes', gaze: 'horizon_sea', do: 'ยืนถือกระดานโต้คลื่น มองจังหวะคลื่น', why: 'สร้างความคาดหวังก่อนเริ่ม' },
                    { b: 'วอร์มร่างกาย', p: 3, s: 0, who: 'all', cam: ['full', 'side'], act: 'Stretching arms', gact: 'หัวเราะร่าเริง', gaze: 'sky_sunlight', do: 'ยืดแขนและไหล่ หายใจลึก', say: 'วันนี้คลื่นดี', why: 'เห็นความพร้อมและชุดที่ไม่รั้ง' },
                    { b: 'เช็กอุปกรณ์', p: 4, s: 0, who: 'a', cam: ['things', 'fabric'], act: 'Tilting head slightly', gaze: 'follow_motion', do: 'รัดสายข้อเท้าของกระดาน ปัดทรายออก', why: 'ตัดใกล้เร่งจังหวะ' },
                    { b: 'ลงน้ำ', p: 2, s: 0, who: 'all', cam: ['side', 'lead'], act: 'Walking through shallow', gact: 'เดินคุยกัน', exp: 'Excited surprised', gaze: 'horizon_sea', do: 'ก้าวลงน้ำ น้ำกระเซ็นรอบขา', say: 'ไปกันเลย', why: 'จุดพีกของคลิป' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'a', cam: ['close', 'pull'], act: 'Turning toward camera', exp: 'Bright beaming', gaze: 'camera', do: 'ผมเปียก ยิ้มกว้างหลังขึ้นจากน้ำ', say: 'อีกรอบ', why: 'ความสุขหลังเหนื่อยคือภาพที่คนจำ' },
                ] },
                { name: 'เช้าวันฝึก', scenes: [{ name: '{p}', light: 'Sunrise' }, { name: 'แนวน้ำตื้นของ{p}' }], shots: [
                    { b: 'เริ่มก่อนใคร', p: 1, s: 0, who: 'all', cam: ['side', 'wide'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'horizon_sea', do: 'วิ่งเหยาะเลียบหาดตอนฟ้าเพิ่งสว่าง', why: 'บอกความตั้งใจโดยไม่ต้องพูด' },
                    { b: 'ตั้งสมาธิ', p: 3, s: 0, who: 'a', cam: ['close', 'medium'], act: 'Standing in ocean breeze', gaze: 'sky_sunlight', do: 'หลับตาหายใจเข้าช้า ๆ', why: 'นิ่งก่อนพุ่ง ทำให้ช็อตถัดไปแรงขึ้น' },
                    { b: 'ออกแรง', p: 2, s: 1, who: 'a', cam: ['side', 'full'], act: 'Walking through shallow', gaze: 'follow_motion', do: 'วิ่งฝ่าน้ำตื้น น้ำแตกเป็นฝอย', say: 'อีกนิดเดียว', why: 'ภาพเคลื่อนไหวแรงที่สุด' },
                    { b: 'พักหายใจ', p: 4, s: 1, who: 'all', cam: ['two', 'medium'], act: 'arms casually crossed', gact: 'หัวเราะร่าเริง', exp: 'Soft happy', gaze: 'horizon_sea', do: 'ยืนพัก หยดน้ำเกาะแขนเสื้อ', why: 'โชว์ชุดตอนเปียกแล้วยังเรียบร้อย' },
                    { b: 'ส่งท้าย', p: 1, s: 1, who: 'a', cam: ['medium', 'back'], act: 'Walking slowly closer', gaze: 'camera', do: 'เดินเข้าหากล้องพร้อมรอยยิ้ม', say: 'พรุ่งนี้มาใหม่', why: 'ปิดแบบให้แรงบันดาลใจ' },
                ] },
            ],
        },
        resort: {
            th: 'โปรโมตที่พัก', icon: '🌴', mood: 'calm', place: 'รีสอร์ตติดทะเล', cast: 'fm', genre: 'seaside resort promotion', x: 'รีสอร์ต', outfit: 'linen',
            plans: [
                { name: 'ตื่นมาเจอทะเล', scenes: [{ name: 'ระเบียงห้องพักของ{p}' }, { name: 'สระว่ายน้ำของ{p}' }], shots: [
                    { b: 'เปิดม่าน', p: 1, s: 0, who: 'a', cam: ['back', 'wide'], act: 'Stretching arms', gaze: 'horizon_sea', do: 'ผ้าม่านปลิว ทะเลอยู่ตรงหน้า', why: 'ขายวิวเป็นอย่างแรก' },
                    { b: 'เช้าช้า ๆ', p: 3, s: 0, who: 'all', cam: ['two', 'medium'], act: 'Standing in ocean breeze', gact: 'หัวเราะร่าเริง', gaze: 'side_glance', do: 'ถือแก้วกาแฟ ลมพัดเสื้อคลุม', say: 'เช้านี้ไม่ต้องรีบ', why: 'ให้รู้สึกถึงการพักจริง ๆ' },
                    { b: 'ลงสระ', p: 2, s: 1, who: 'a', cam: ['side', 'aerial'], act: 'Relaxing by the poolside', gaze: 'water_feet', do: 'นั่งขอบสระ น้ำสะท้อนแสงระยิบ', why: 'โชว์จุดเด่นของที่พัก' },
                    { b: 'เดินสำรวจ', p: 4, s: 1, who: 'all', cam: ['lead', 'side'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'other_actor', do: 'เดินผ่านแนวต้นมะพร้าว', alone: { gaze: 'sky_sunlight' }, why: 'พาดูรอบ ๆ ในช็อตเดียว' },
                    { b: 'ชวนมาพัก', p: 1, s: 1, who: 'all', cam: ['pull', 'wide'], act: 'Waving warmly', gact: 'หัวเราะร่าเริง', gaze: 'camera', do: 'โบกมือจากริมสระ เห็นทั้งที่พัก', say: 'มาพักด้วยกันนะ', why: 'ปิดด้วยภาพกว้างและคำชวน' },
                ] },
                { name: 'เย็นนี้ที่นี่', scenes: [{ name: '{p}ตอนพระอาทิตย์ตก', light: 'Golden Hour' }], shots: [
                    { b: 'แสงเปลี่ยนสี', p: 1, s: 0, who: 'all', cam: ['aerial', 'wide'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'horizon_sea', do: 'ท้องฟ้าสีทอง เงายาวบนทราย', why: 'ใช้แสงดึงคนให้หยุดดู' },
                    { b: 'โมเมนต์เล็ก ๆ', p: 2, s: 0, who: 'a', cam: ['close', 'medium'], act: 'Standing in ocean breeze', gaze: 'sky_sunlight', do: 'แสงเย็นแตะใบหน้า ยิ้มบาง ๆ', say: 'อยากหยุดเวลาไว้ตรงนี้', why: 'ให้คนดูรู้สึกตาม' },
                    { b: 'โต๊ะริมหาด', p: 3, s: 0, who: 'a', cam: ['things', 'close'], act: 'Tilting head slightly', gaze: 'follow_motion', do: 'จุดเทียนบนโต๊ะอาหารริมหาด', why: 'โชว์บริการโดยไม่ต้องบรรยาย' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'all', cam: ['back', 'pull'], act: 'Pointing gently', gact: 'หัวเราะร่าเริง', gaze: 'horizon_sea', do: 'ไฟของที่พักค่อย ๆ สว่างขึ้นด้านหลัง', say: 'เจอกันที่นี่นะ', why: 'จบด้วยบรรยากาศที่อยากไปอยู่' },
                ] },
            ],
        },
        story: {
            th: 'เรื่องสั้นริมทะเล', icon: '🎬', mood: 'romance', place: 'หาดทรายขาว', cast: 'fm', genre: 'short seaside story', x: 'หมวกสาน', outfit: 'linen', needsAi: true,
            plans: [
                { name: 'หมวกที่ปลิวไป', scenes: [{ name: '{p}' }], shots: [
                    { b: 'ลมพัด', p: 1, s: 0, who: 'a', cam: ['full', 'wide'], act: 'Standing in ocean breeze', exp: 'Excited surprised', gaze: 'follow_motion', do: 'ลมพัดหมวกสานปลิวออกจากมือ', say: 'อ้าว หมวก', why: 'เปิดด้วยเหตุการณ์เล็กที่อยากรู้ต่อ' },
                    { b: 'วิ่งตาม', p: 3, s: 0, who: 'a', cam: ['side', 'lead'], act: 'Walking through shallow', exp: 'Laughing cheerfully', gaze: 'follow_motion', do: 'วิ่งตามหมวกไปตามแนวคลื่น', why: 'ให้ภาพมีแรงเคลื่อน' },
                    { b: 'มีคนเก็บให้', p: 2, s: 0, who: 'all', cam: ['two', 'medium'], act: 'Shielding eyes', gact: 'หัวเราะร่าเริง', gaze: 'other_actor', do: 'อีกคนยื่นหมวกที่เก็บได้คืนให้', say: 'ขอบคุณนะ', re: 'ลมแรงเนอะ', alone: { b: 'เก็บได้ทัน', gaze: 'follow_motion', do: 'คว้าหมวกไว้ได้ก่อนโดนน้ำ', say: 'เกือบไปแล้ว' }, why: 'จุดเปลี่ยนของเรื่อง' },
                    { b: 'รอยยิ้ม', p: 4, s: 0, who: 'a', cam: ['close', 'medium'], act: 'Tilting head slightly', gaze: 'shy_down', do: 'สวมหมวกแล้วก้มยิ้ม', why: 'ให้สีหน้าเล่าแทนคำพูด' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'all', cam: ['back', 'pull'], act: 'Walking along the shoreline', gact: 'เดินคุยกัน', gaze: 'horizon_sea', do: 'เดินเลียบหาดไปด้วยกันจนเล็กลงในเฟรม', alone: { do: 'เดินเลียบหาดต่อ หมวกอยู่บนหัว' }, why: 'ทิ้งให้คนดูคิดต่อเอง' },
                ] },
                { name: 'นัดเดิม ที่เดิม', scenes: [{ name: '{p}', light: 'Golden Hour' }], shots: [
                    { b: 'รออยู่', p: 1, s: 0, who: 'a', cam: ['back', 'wide'], act: 'Standing in ocean breeze', exp: 'Thoughtful gentle', gaze: 'horizon_sea', do: 'ยืนริมน้ำ ถือเปลือกหอยไว้ในมือ', say: 'ปีนี้จะมาไหมนะ', why: 'ตั้งคำถามให้คนดูอยากรู้' },
                    { b: 'ความทรงจำ', p: 3, s: 0, who: 'a', cam: ['things', 'close'], act: 'Tilting head slightly', gaze: 'follow_motion', do: 'ลูบเปลือกหอยเก่าเบา ๆ', why: 'ของชิ้นเล็กเล่าอดีตแทนคำพูด' },
                    { b: 'เสียงเรียก', p: 2, s: 0, who: 'all', cam: ['two', 'side'], act: 'Turning toward camera', gact: 'เดินคุยกัน', gaze: 'other_actor', do: 'หันไปเจอกันพอดี', say: 'มาแล้วเหรอ', re: 'ไม่เคยลืม', alone: { b: 'หันกลับไป', gaze: 'side_glance', do: 'ได้ยินเสียงเรียก แล้วหันกลับไปยิ้ม', say: 'มาแล้วเหรอ' }, why: 'ตอบคำถามที่ค้างไว้' },
                    { b: 'ภาพจำ', p: 1, s: 0, who: 'all', cam: ['pull', 'back'], act: 'Walking along the shoreline', gact: 'หัวเราะร่าเริง', gaze: 'horizon_sea', do: 'แสงสุดท้ายสะท้อนบนผิวน้ำ', why: 'ปิดเงียบ ๆ ให้ความรู้สึกค้าง' },
                ] },
            ],
        },
    };

    const TYPE_WORDS = [
        ['active', /เซิร์ฟ|โต้คลื่น|ดำน้ำ|ว่ายน้ำ(?=แข่ง|ออกกำลัง)|ออกกำลัง|ซ้อม|กีฬา|พายเรือ|ซัพบอร์ด|แอ็กทีฟ/],
        ['resort', /ที่พัก|โรงแรม|โปรโมตรีสอร์|โปรโมทรีสอร์|เปิดตัวรีสอร์|พูลวิลล่า|บีชคลับ/],
        ['lookbook', /ลุคบุ๊ก|คอลเลกชัน|คอลเลคชั่น|คอลเลกชั่น|เดินแบบ|ซีซัน|ชุดใหม่/],
        ['sell', /ขาย|โปรโมต|โปรโมท|โฆษณา|ลดราคา|ร้าน|รีวิว/],
        ['story', /เรื่องราว|พบกัน|เจอกัน|ความรัก|ความลับ|นัดเดิม|บังเอิญ/],
        ['vlog', /เที่ยว|ทริป|พักผ่อน|วันหยุด|แก๊ง/],
    ];

    const CASTS = { ...Director.CASTS };

    // ---------- ชุดที่ผู้กำกับเลือก: ทรงเรียบร้อย มีเสื้อคลุมเมื่อเข้ากับเรื่อง ----------
    const OUTFITS = {
        belted: { female: ['female_belted_onepiece', 'plain_linen'], male: ['male_rashguard_shorts', 'plain_linen'] },
        sun: { female: ['female_longsleeve_rashguard', 'none'], male: ['male_rashguard_shorts', 'none'] },
        sport: { female: ['female_longsleeve_rashguard', 'none'], male: ['male_rashguard_shorts', 'none'] },
        linen: { female: ['female_oneshoulder_onepiece', 'plain_linen'], male: ['male_rashguard_shorts', 'striped_resort'] },
    };
    const COLOR_BY_MOOD = { fun: ['coral_pink', 'navy_blue', 'sunny_yellow'], calm: ['mint_pastel', 'beige_sand', 'ocean_blue'], luxury: ['midnight_black', 'beige_sand', 'metallic_gold'], romance: ['lavender_purple', 'classic_white', 'coral_pink'], warm: ['sunset_orange', 'navy_blue', 'beige_sand'], thrill: ['ocean_blue', 'midnight_black', 'sunset_orange'] };
    const COLOR_WORDS = [[/สีขาว/, 'classic_white'], [/สีดำ/, 'midnight_black'], [/สีกรม/, 'navy_blue'], [/สีฟ้า|สีน้ำเงิน/, 'ocean_blue'], [/สีชมพู/, 'coral_pink'], [/สีแดง/, 'ruby_crimson'], [/สีเขียว/, 'emerald_green'], [/สีเหลือง/, 'sunny_yellow'], [/สีส้ม/, 'sunset_orange'], [/สีม่วง/, 'lavender_purple'], [/สีทอง/, 'metallic_gold'], [/สีเบจ|สีครีม/, 'beige_sand'], [/ลายดอก/, 'tropical_floral']];
    const STYLE_WORDS = { female: [[/วันพีซ/, 'female_belted_onepiece'], [/แขนยาว|กันแดด/, 'female_longsleeve_rashguard'], [/ซารอง/, 'female_sarong_bikini'], [/วินเทจ|เอวสูง|ทูพีซ|บิกินี่/, 'female_vintage_highwaist_bikini']], male: [[/ขาสั้น|บอร์ดชอร์ต/, 'male_rashguard_shorts']] };
    const SKINS = ['asia_warm_vanilla', 'asia_golden_bisque', 'asia_neutral_fair'];
    const LOOKS = ['หมวกสานปีกกว้าง', 'แว่นกันแดดทรงเรียบ', 'กำไลเชือกถัก'];
    const SPORT_LOOKS = ['ผมมัดเรียบร้อย นาฬิกากันน้ำ', 'นาฬิกาดำน้ำ', 'ที่คาดผมกีฬา'];
    const AUTO_LOOKS = new Set([...LOOKS, ...SPORT_LOOKS]);
    const AUTO_NAMES = new Set(Object.values(K.NAMES).flat().map(([n]) => n));
    const SPOTS = [[], ['center'], ['center_left', 'center_right'], ['left', 'center', 'right'], ['left', 'center_left', 'center_right', 'right'], ['left', 'center_left', 'center', 'center_right', 'right']];
    const sex = g => (['male', 'tom', 'gay'].includes(g) ? 'male' : 'female');

    function dress(gender, u, i) {
        const g = sex(gender);
        const text = `${u.idea} ${u.subject}`;
        const [style, coat] = OUTFITS[TYPES[u.type].outfit][g];
        const named = STYLE_WORDS[g].find(([re]) => re.test(text));
        const color = COLOR_WORDS.find(([re]) => re.test(text));
        return {
            swimwearStyle: named ? named[1] : style, swimwearColor: color && i === 0 ? color[1] : COLOR_BY_MOOD[u.mood][i % 3],
            overcoatPattern: coat, overcoatSleeve: 'long_rolled', overcoatColor: 'white',
        };
    }
    function person(gender, name, age, notes, u, i) {
        return {
            id: 0, name, gender, age, bodyType: 'unspecified', skinTone: SKINS[i % 3], ...dress(gender, u, i),
            stagePosition: 'center', strictIdentityLock: true, faceImageUrl: '', faceFileName: '', notes,
        };
    }

    const C = {
        seconds: [8, 10, 15], types: TYPES, defaultType: 'vlog', typeWords: TYPE_WORDS, moods: MOODS, moodWords: K.MOOD_WORDS, places: PLACES, casts: CASTS,
        maxRows: 10, maxLine: 25, maxDetail: 50,
        most: s => (s <= 8 ? 3 : s <= 10 ? 4 : 5),
        kind: c => sex(c.kind || c.gender),
        kept: ex => (ex.characters || []).filter(c => c.faceImageUrl || (c.name && !(AUTO_NAMES.has(c.name) && AUTO_LOOKS.has(c.notes)))),
        describe: c => `${c.gender || 'ไม่ระบุเพศ'}, อายุ ${c.age || '-'}`,
        newCharacter(gender, soFar, u, i) {
            const used = new Set(soFar.map(c => c.name));
            const [name, age] = K.NAMES[gender].find(([n]) => !used.has(n)) || [`ตัวละคร ${i + 1}`, '28'];
            return person(gender, name, age, (TYPES[u.type].outfit === 'sport' ? SPORT_LOOKS : LOOKS)[i % 3], u, i);
        },
        // ถ้าใช้คนเดิมครบทุกคนและไม่ยืนทับกัน ให้อยู่ตำแหน่งที่ผู้ใช้จัดไว้ ไม่อย่างนั้นเรียงซ้ายไปขวา
        arrange(list, kept) {
            const placed = kept.length === list.length && new Set(list.map(c => c.stagePosition)).size === list.length;
            return placed ? list : list.map((c, i) => ({ ...c, stagePosition: SPOTS[list.length][i] }));
        },
        lists: o => ({
            lighting: K.flat(o.lightingGroups), angle: o.defaultCameraAngles, transition: o.transitions, emotion: o.emotions, expression: o.expressions,
            solo: K.flat(o.soloActionGroups).filter(a => !a.th.includes('Custom Action')), group: K.flat(o.groupActionGroups), gaze: o.gazeOptions.filter(g => g.val !== 'custom'),
        }),
        subjectText: (u, T) => plain(u.subject || '') || T.x,
        // คนเดียวไม่ใช้มุมถ่ายคู่
        camera: (s, { L, M, turn, together }) => ({ cam: turn(together ? s.cam : s.cam.filter(k => k !== 'two')), emotion: K.pick(L.emotion, s.emo || M.emo), transition: '' }),
        part(s, { L, M, together }) {
            const gaze = s.gaze || 'camera';
            return {
                action: together && s.gact ? K.pick(L.group, s.gact) : K.pick(L.solo, s.act),
                expression: K.pick(L.expression, s.exp || M.exp),
                gaze: !together && gaze === 'other_actor' ? 'side_glance' : gaze,
            };
        },
        toRow(s, i, list, { characters, L, M, options }) {
            const by = fn => Object.fromEntries(s.actors.map(id => [id, fn(s.parts[id], id)]));
            const first = s.parts[s.actors[0]];
            const sameScene = i > 0 && list[i - 1].scene === s.scene;
            return {
                sceneId: s.scene + 1, transition: s.transition || (i === 0 || sameScene ? K.pick(L.transition, 'Hard Cut') : K.pick(L.transition, M.cut)),
                actors: s.actors, speechTiming: 'during',
                dialoguesByActor: by((p, id) => s.dialogue[id] || ''),
                voiceByActor: by((p, id) => K.voiceFor(options, (characters.find(c => String(c.id) === id) || {}).gender, M.voice)),
                gazeByActor: by(p => p.gaze), customGazeByActor: by(() => ''), expressionByActor: by(p => p.expression),
                actionByActor: by(p => p.action), customActionByActor: by(() => ''),
                emotion: s.emotion, expression: first.expression, action: first.action, gaze: first.gaze,
                customAction: s.detail, targetChar: 'none', cameraFocus: 'none', cameraZoom: 'none', cameraMove: 'none',
            };
        },
        state({ M, L, places, existing }) {
            const kept = (existing.scenes || []).filter(s => s.imageUrl);
            const lightOf = (p, i) => K.pick(L.lighting, typeof p.light === 'string' ? p.light : M.light[(p.light === undefined ? i : p.light) % M.light.length]);
            const scenes = places.map((p, i) => ({
                id: i + 1, name: (kept[i] && kept[i].name) || p.name, imageUrl: kept[i] ? kept[i].imageUrl : '', fileName: kept[i] ? kept[i].fileName : '',
                lighting: p.lighting || lightOf(p, i), cameraAngle: p.cameraAngle || K.pick(L.angle, p.ang || 'Wide Shot'),
            }));
            kept.slice(places.length).forEach(s => { if (scenes.length < 10) scenes.push({ ...s, id: scenes.length + 1 }); });
            return { state: { scenes }, form: { renderStyleSelect: M.style, motionIntensitySelect: M.motion } };
        },

        // ---------- ส่งต่อให้ AI ----------
        briefIntro: 'คุณเป็นผู้กำกับงานเสื้อผ้ารีสอร์ตและชุดว่ายน้ำ ช่วยวางแผนถ่ายคลิปสั้นหนึ่งคลิปจากโจทย์นี้ ให้ภาพสุภาพแบบแบรนด์เสื้อผ้า',
        rules: ['ตัวละครทุกคนอายุ 20 ปีขึ้นไป ท่าทางและมุมกล้องสุภาพ เน้นชุด แสง และสถานที่', 'สลับขนาดภาพกว้าง กลาง ใกล้ อย่าใช้กล้องแบบเดิมติดกัน'],
        menus: L => ({
            lighting: L.lighting, angle: L.angle, transition: L.transition, emotion: L.emotion, expression: L.expression, action: [...L.solo, ...L.group], gaze: L.gaze,
            camera: Object.entries(CAMS).map(([val, [en]]) => ({ val, th: en, en })), gender: ['female', 'male', 'kathoey', 'tom', 'gay', 'hauk'],
        }),
        sample: m => ({
            scenes: [{ name: 'ชื่อสถานที่', lighting: K.label(m.lighting[0]), angle: K.label(m.angle[0]) }],
            characters: [{ name: 'ชื่อ', gender: 'female', age: 27, look: 'ทรงผมและของแต่งตัว' }],
            shots: [{ beat: 'ชื่อจังหวะ', why: 'เหตุผลสั้น ๆ', scene: 1, characters: [1], camera: 'wide', action: K.label(m.action[0]), detail: 'สิ่งที่เกิดขึ้น', emotion: K.label(m.emotion[0]), expression: K.label(m.expression[0]), gaze: 'camera', transition: K.label(m.transition[1]), dialogue: { 1: 'บทพูดของตัวละครที่ 1' } }],
        }),
        readCharacter(raw, u, i) {
            const gender = ['female', 'male', 'kathoey', 'tom', 'gay', 'hauk'].includes(raw.gender) ? raw.gender : 'female';
            const age = parseInt(raw.age, 10);
            return person(gender, raw.name, String(age >= 20 && age <= 99 ? age : 27), K.clean(raw.look, 200), u, i);
        },
        readPlace: (s, { u, L, M, i, choose }) => ({
            name: K.clean(s.name, 80) || u.place.th, lighting: choose(L.lighting, s.lighting, K.pick(L.lighting, M.light[i % M.light.length])),
            cameraAngle: choose(L.angle, s.angle, K.pick(L.angle, 'Wide Shot')),
        }),
        readCamera: (s, { L, M, choose }) => ({
            cam: choose(Object.entries(CAMS).map(([val, [en]]) => ({ val, th: en, en })), s.camera, 'medium', 'val'),
            emotion: choose(L.emotion, s.emotion, K.pick(L.emotion, M.emo)), transition: choose(L.transition, s.transition, ''),
        }),
        readPart(s, { L, M, choose, together, miss }) {
            let action = choose([...L.solo, ...L.group], s.action, K.pick(L.solo, 'Standing in ocean breeze'));
            if (!together && L.group.some(g => g.th === action)) { action = K.pick(L.solo, 'Standing in ocean breeze'); miss(); }
            const gaze = choose(L.gaze, s.gaze, 'camera', 'val');
            return { action, expression: choose(L.expression, s.expression, K.pick(L.expression, M.exp)), gaze: !together && gaze === 'other_actor' ? 'side_glance' : gaze };
        },
    };

    const api = makeDirector(C);
    api.CAMS = CAMS;
    // prompt ของแท็บนี้เป็นย่อหน้าเดียว ภาพรวมจึงเป็นประโยคต่อกัน และมีแผนกล้องตามช็อตที่ยังอยู่
    const cams = (note, rows, at) => rows.map((r, i) => [i + 1, note.shots.find(s => s.id === r.id)]).filter(([, s]) => s && CAMS[s.cam]).map(([n, s]) => [n, CAMS[s.cam][at]]);
    api.visionEn = (note, rows = []) => {
        const e = { ...note.en, idea: plain(note.en.idea || '') };
        const plan = cams(note, rows, 0).map(([n, c]) => `shot ${n} ${c}`).join('; ');
        return [
            `Director's vision: ${e.genre}`, e.idea ? `core idea "${e.idea}"` : '', e.look, `editing rhythm ${e.pace}`,
        ].filter(Boolean).join(', ') + `. ${plan ? `Camera plan: ${plan}. ` : ''}Sound: ${e.sound}. No on-screen text, captions, or watermarks.`;
    };
    api.visionTh = (note, rows = []) => `${Director.visionTh(note)}\n${cams(note, rows, 1).map(([n, c]) => `• กล้องช็อต ${n}: ${c}`).join('\n')}`;

    // อ่านได้แค่ไอเดีย ระบบเดาประเภทและอารมณ์เอง · type/mood ใช้ตรวจในชุดทดสอบ
    api.EXAMPLES = [
        { idea: 'ลุคบุ๊กวันพีซสีขาว รับหน้าร้อน แบบหรู ๆ', cast: 'f', variant: 0, type: 'lookbook', mood: 'luxury' },
        { idea: 'คอลเลกชันชุดผ้าลินิน ใส่เดินหาดได้ทั้งวัน บรรยากาศผ่อนคลาย', cast: 'ff', variant: 1, type: 'lookbook', mood: 'calm' },
        { idea: 'เดินแบบชุดสีส้มตอนพระอาทิตย์ตกบนเรือยอช์ต', cast: 'f', variant: 2, type: 'lookbook', mood: 'luxury' },
        { idea: 'ขายชุดว่ายน้ำแขนยาวกันแดด ใส่สนุกทั้งแก๊งเพื่อน', cast: 'fm', variant: 0, type: 'sell', mood: 'fun' },
        { idea: 'รีวิวชุดว่ายน้ำสีเขียวจากร้านออนไลน์', cast: 'f', variant: 1, type: 'sell', mood: 'fun' },
        { idea: 'ร้านชุดว่ายน้ำลดราคาต้อนรับหน้าร้อน สดใส ริมสระ', cast: 'ff', variant: 2, type: 'sell', mood: 'fun' },
        { idea: 'เที่ยวเกาะกับแก๊งเพื่อน สนุก ๆ หนึ่งวัน', cast: 'fmf', variant: 0, type: 'vlog', mood: 'fun' },
        { idea: 'ทริปทะเลคนเดียว พักใจแบบสงบ ๆ', cast: 'f', variant: 1, type: 'vlog', mood: 'calm' },
        { idea: 'วันหยุดอบอุ่นของเพื่อนสองคนริมทะเล', cast: 'mm', variant: 2, type: 'vlog', mood: 'warm' },
        { idea: 'โต้คลื่นครั้งแรก ตื่นเต้นแต่สนุก', cast: 'm', variant: 0, type: 'active', mood: 'thrill' },
        { idea: 'ซ้อมพายซัพบอร์ดตอนเช้ากับเพื่อน', cast: 'fm', variant: 1, type: 'active', mood: 'thrill' },
        { idea: 'พูลวิลล่าติดทะเล อยากให้คนมาพักผ่อน', cast: 'fm', variant: 0, type: 'resort', mood: 'calm' },
        { idea: 'โรงแรมริมหาด มื้อเย็นโรแมนติกตอนพระอาทิตย์ตก', cast: 'fm', variant: 1, type: 'resort', mood: 'romance' },
        { idea: 'คนสองคนเจอกันบังเอิญที่ชายหาด', cast: 'fm', variant: 0, type: 'story', mood: 'romance' },
        { idea: 'เพื่อนสนิทที่นัดเดิมกันทุกปีที่ทะเล อบอุ่นใจ', cast: 'ff', variant: 1, type: 'story', mood: 'warm' },
    ];

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.DirectorFashion = api;
})(typeof window !== 'undefined' ? window : globalThis);
