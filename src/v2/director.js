// =====================================================================
// director.js — สมองของโหมดผู้กำกับ (v2) ไม่แตะหน้าจอ ทดสอบด้วย: node --test src/v2/director.test.js
//
//   Director.direct(input, options, existing, measure)  → แผนการถ่ายจากสูตรในตัว
//   Director.buildBrief(input, options, existing)       → โจทย์ให้คัดลอกไปวางใน AI
//   Director.parseReply(text, input, options, existing) → แผนการถ่ายจากคำตอบของ AI
//
// options = ตัวเลือกของแท็บเล่าเรื่อง (OPTIONS + voices + placements)
// คำที่ใช้ชี้ตัวเลือก เช่น 'Wide Shot - WS' ต้องเป็นส่วนหนึ่งของชื่อตัวเลือกนั้น ไม่อย่างนั้นชุดทดสอบจะไม่ผ่าน
// =====================================================================
(function (root) {
    const MAX_SECONDS = 15;

    // ---------- อารมณ์: แสง โทนการแสดง การตัดต่อ ภาพ และเสียง ----------
    const MOODS = {
        warm: {
            th: 'อบอุ่น', light: ['Golden Hour', 'Warm Amber'], emo: 'Joyful', exp: 'Smiling warmly', voice: 'soft', cut: 'Cross Dissolve',
            look: 'warm natural colour palette, soft highlights, gentle film grain, shallow depth of field',
            pace: 'unhurried, each shot breathes before the cut', sound: 'soft acoustic guitar, quiet room ambience',
            lookTh: 'โทนอุ่น แสงนุ่ม หลังละลาย', soundTh: 'กีตาร์อะคูสติกเบา ๆ',
        },
        fun: {
            th: 'สนุกสดใส', light: ['Natural Daylight', 'Softbox'], emo: 'Excited', exp: 'Laughing out loud', voice: 'bright', cut: 'Whip Pan',
            look: 'bright saturated colours, crisp contrast, clean backgrounds, playful framing',
            pace: 'quick and bouncy, cut on movement', sound: 'upbeat pop beat with hand claps, light whoosh on cuts',
            lookTh: 'สีสด ภาพคม ฉากสะอาด', soundTh: 'เพลงป๊อปจังหวะเร็ว',
        },
        luxury: {
            th: 'หรูหรา', light: ['Cinematic Studio', 'Rim Light'], emo: 'Confident', exp: 'Calm and serene', voice: 'calm', cut: 'Fade to Black',
            look: 'deep blacks with refined highlights, glossy reflections, elegant negative space, premium commercial finish',
            pace: 'slow and deliberate, one idea per shot', sound: 'minimal piano with a deep soft pulse',
            lookTh: 'ดำลึก ไฮไลต์เนี้ยบ เว้นที่ว่างให้ภาพดูแพง', soundTh: 'เปียโนน้อยโน้ต เบสนุ่ม',
        },
        thrill: {
            th: 'ตื่นเต้นเร้าใจ', light: ['High-Contrast', 'Neon'], emo: 'Fierce', exp: 'Determined look', voice: 'bright', cut: 'Whip Pan',
            look: 'high contrast, bold colour accents, dynamic motion blur, strong diagonals',
            pace: 'fast, tension rises shot by shot', sound: 'driving percussion, rising tension, impact hits on cuts',
            lookTh: 'คอนทราสต์จัด สีแรง ภาพมีความเร็ว', soundTh: 'กลองเร่งจังหวะ',
        },
        romance: {
            th: 'โรแมนติก', light: ['Golden Hour', 'Blue Hour'], emo: 'Shy', exp: 'Smiling warmly', voice: 'soft', cut: 'Cross Dissolve',
            look: 'soft pastel glow, creamy bokeh, gentle lens flare, intimate framing',
            pace: 'slow, hold on glances', sound: 'tender piano and strings, soft breeze',
            lookTh: 'พาสเทลนุ่ม โบเก้ละมุน ภาพใกล้ชิด', soundTh: 'เปียโนกับเครื่องสาย',
        },
        mystery: {
            th: 'ลึกลับ', light: ['Moonlight', 'หมอกยามค่ำ'], emo: 'Fearful', exp: 'Wide-eyed', voice: 'drama', cut: 'Fade to Black',
            look: 'cold desaturated palette, drifting haze, deep shadows, partially hidden subjects',
            pace: 'slow build, hold on silence before the reveal', sound: 'low drone, distant echoes, sudden silence',
            lookTh: 'โทนเย็นหม่น มีหมอก เงาลึก', soundTh: 'เสียงต่ำลากยาว เงียบก่อนเฉลย',
        },
        touching: {
            th: 'ซึ้งกินใจ', light: ['Overcast', 'Golden Hour'], emo: 'Thoughtful', exp: 'Crying', voice: 'drama', cut: 'Cross Dissolve',
            look: 'muted natural colours, soft window light, honest documentary framing',
            pace: 'slow, let faces carry the story', sound: 'sparse piano, natural ambience',
            lookTh: 'สีธรรมชาติหม่นนิด ๆ แสงนุ่ม', soundTh: 'เปียโนเดี่ยว',
        },
        calm: {
            th: 'เรียบง่าย สบายตา', light: ['Soft Morning', 'Overcast'], emo: 'Neutral', exp: 'Calm and serene', voice: 'calm', cut: 'Match Cut',
            look: 'minimal composition, neutral tones, clean lines, soft diffused light',
            pace: 'steady and clear, easy to follow', sound: 'light ambient pad, close natural sounds',
            lookTh: 'มินิมอล สีกลาง ภาพสะอาด', soundTh: 'เสียงบรรยากาศเบา ๆ',
        },
    };

    // ---------- สถานที่ที่อ่านจากไอเดีย (ระวังคำไทยที่ซ้อนอยู่ในคำอื่น) ----------
    const PLACES = [
        [/กาแฟ|คาเฟ่/, 'คาเฟ่'],
        [/ทะเล|ชายหาด|หาดทราย|เกาะ(?!ติด)/, 'ชายหาด'],
        [/ภูเขา|ยอดเขา|ดอย|ยอดดอย/, 'จุดชมวิวบนภูเขา'],
        [/น้ำตก/, 'น้ำตกกลางป่า'],
        [/(?<!จังห)วัด(?!ผล|ขนาด|ดวง|ระดับ)/, 'ลานวัดเก่าแก่'],
        [/(?<!การ)ตลาด/, 'ตลาด'],
        [/(?<!ครอบ)ครัว/, 'ห้องครัว'],
        [/ร้านอาหาร|ภัตตาคาร/, 'ร้านอาหาร'],
        [/ฟิตเนส|โรงยิม|ออกกำลังกาย/, 'ฟิตเนส'],
        [/ออฟฟิศ|สำนักงาน/, 'ออฟฟิศ'],
        [/โรงแรม|รีสอร์ท|รีสอร์ต/, 'โรงแรม'],
        [/โรงเรียน|ห้องเรียน/, 'ห้องเรียน'],
        [/คอนเสิร์ต|บนเวที/, 'เวทีคอนเสิร์ต'],
        [/สวนสาธารณะ|สวนดอกไม้|ในสวน/, 'สวน'],
        [/ป่า(?!ก)/, 'ป่า'],
        [/ห้องนอน/, 'ห้องนอน'],
        [/ในบ้าน|ที่บ้าน/, 'ห้องนั่งเล่นในบ้าน'],
    ];

    const TYPE_WORDS = [
        ['review', /รีวิว|แกะกล่อง|unbox/i],
        ['howto', /สอน|วิธี|ขั้นตอน|how ?to|เคล็ดลับ|ทริค/i],
        ['mv', /มิวสิก|เอ็มวี|\bmv\b|เพลง|คอนเสิร์ต/i],
        ['brand', /เปิดตัว|แบรนด์|องค์กร|บริษัท|งานอีเวนต์/],
        ['food', /อาหาร|เมนู|ขนม|กาแฟ|คาเฟ่|ก๋วยเตี๋ยว|เครื่องดื่ม|ของหวาน|เบเกอรี่|อร่อย/],
        ['travel', /เที่ยว|ทริป|ทะเล|ภูเขา|ดอย|น้ำตก|โรงแรม|รีสอร์/],
        ['sell', /ขาย|สินค้า|โปรโมต|โปรโมท|โฆษณา|ลดราคา|ร้าน/],
    ];
    const MOOD_WORDS = [
        ['mystery', /ลึกลับ|ผี|หลอน|สยอง|ฆาตกรรม|ปริศนา/],
        ['romance', /โรแมนติก|ความรัก|แฟน(?!ตาซี|คลับ|ไชส์)|จีบ|แต่งงาน/],
        ['touching', /ซึ้ง|เศร้า|คิดถึง|อำลา|ให้กำลังใจ/],
        ['thrill', /ตื่นเต้น|แอ็กชัน|แข่ง(?!ขันราคา)|เร้าใจ|ผจญภัย/],
        ['luxury', /หรู|พรีเมียม|premium|luxury/i],
        ['fun', /สนุก|ตลก|ฮา|สดใส/],
        ['calm', /มินิมอล|เรียบง่าย|ผ่อนคลาย|สงบ/],
        ['warm', /อบอุ่น|ครอบครัว/],
    ];

    // ---------- แผนการถ่ายแต่ละประเภท (ประเภทละ 2 แนว) ----------
    // b จังหวะ · p ความสำคัญ (1 = ตัดออกไม่ได้) · s ฉากที่ · who a=ตัวหลัก b=ตัวรอง all=ทุกคน
    // ang/cam = ตัวเลือกให้สลับตอน "ขออีกแบบ" · act ท่าเดี่ยว · gact ท่าร่วมเมื่อมี 2 คนขึ้นไป
    // alone = ค่าที่ใช้แทนเมื่อมีคนเดียว
    // do สิ่งที่เกิดขึ้น · say บทพูด · re คำตอบของตัวรอง · why เหตุผลของผู้กำกับ
    // {x} = สิ่งที่อยากให้เด่น  {p} = สถานที่
    const TYPES = {
        sell: {
            th: 'ขายสินค้า', icon: '🛍️', mood: 'fun', x: 'สินค้า', place: 'ห้องสว่างฉากเรียบ', prop: 'held_by_character', genre: 'product commercial',
            look: ['เสื้อเชิ้ตสีอ่อน กางเกงผ้าเรียบ', 'เสื้อยืดสีพื้น กางเกงยีนส์', 'เสื้อโปโลสีพื้น'],
            plans: [
                { name: 'เจอปัญหา แล้วเจอทางออก', scenes: ['{p}', 'มุมโชว์{x}'], shots: [
                    { b: 'ดึงความสนใจ', p: 1, s: 0, who: 'a', ang: ['Medium Close-Up', 'High Angle'], cam: ['fast_zoom_in', 'handheld_shaky'], act: 'Scratching', emo: 'Thoughtful', exp: 'Frowning', gaze: 'down', do: 'ทำหน้าเหนื่อยใจกับปัญหาเดิม ๆ', say: 'เบื่อไหม แบบเดิม ๆ', why: 'เปิดด้วยปัญหา คนดูที่เจอเหมือนกันจะหยุดดู' },
                    { b: 'เผยโฉม', p: 1, s: 1, who: 'a', ang: ['Three-Quarter', 'Low Angle'], cam: ['orbit_90', 'dolly_in'], act: 'Reaching hand', gaze: 'camera', focus: 'hands_action', do: 'หยิบ{x}ขึ้นมาให้เห็นชัด', say: 'ลอง{x}ดูสิ', why: 'กล้องเคลื่อนรอบของ ให้เห็นรูปทรงชัดที่สุดของคลิป' },
                    { b: 'เจาะรายละเอียด', p: 2, s: 1, who: 'a', ang: ['Macro', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'pan_right_15'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'ชี้จุดเด่นของ{x}', why: 'ภาพใกล้มากทำให้เห็นคุณภาพของจริง' },
                    { b: 'ใช้แล้วดีขึ้น', p: 3, s: 0, who: 'all', ang: ['Medium Shot - MS', 'Cowboy'], cam: ['tracking_side', 'steadicam_glide'], act: 'Jumping', gact: 'ไฮไฟว์', gaze: 'camera', do: 'ใช้{x}แล้วยิ้มออก', why: 'ให้เห็นความรู้สึกหลังใช้ ต่างจากช็อตแรกชัดเจน' },
                    { b: 'ชวนซื้อ', p: 1, s: 1, who: 'a', ang: ['Medium Close-Up', 'Eye-Level'], cam: ['dolly_in', 'none'], act: 'thumbs up', gaze: 'camera', do: 'ถือ{x}ข้างใบหน้า', say: 'ลองแล้วจะติดใจ', why: 'จบที่หน้าคนกับสินค้าในเฟรมเดียว คนจำได้ว่าขายอะไร' },
                ] },
                { name: 'สินค้าเป็นพระเอก', scenes: ['{p}', 'แท่นวาง{x}'], shots: [
                    { b: 'ยั่วให้อยากรู้', p: 1, s: 1, who: 'a', ang: ['Silhouette', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'tilt_up'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'มือค่อย ๆ เอื้อมไปหา{x}ที่ยังเห็นไม่ชัด', why: 'ยังไม่เฉลยว่าเป็นอะไร คนดูจะรอดูต่อ' },
                    { b: 'เฉลย', p: 1, s: 1, who: 'a', ang: ['Low Angle', 'Three-Quarter'], cam: ['orbit_180', 'crane_up'], act: 'Standing confidently', gaze: 'camera', do: 'เปิดให้เห็น{x}เต็ม ๆ', say: 'นี่แหละ {x}', why: 'มุมเสยทำให้สินค้าดูสำคัญ' },
                    { b: 'ใช้จริง', p: 2, s: 0, who: 'all', ang: ['Medium Shot - MS', 'Over-the-Shoulder'], cam: ['steadicam_glide', 'handheld_shaky'], act: 'Walking forward', gact: 'หัวเราะร่าเริงพร้อม', gaze: 'down', focus: 'hands_action', do: 'ใช้{x}ในชีวิตประจำวัน', why: 'ให้คนดูนึกภาพตัวเองกำลังใช้' },
                    { b: 'จุดเด่น', p: 3, s: 1, who: 'a', ang: ['Macro', 'Top-Down'], cam: ['pan_left_15', 'smooth_zoom_in'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'ลูบผิวของ{x}เบา ๆ', why: 'ภาพใกล้ช่วยบอกวัสดุโดยไม่ต้องพูด' },
                    { b: 'ชวนซื้อ', p: 1, s: 0, who: 'a', ang: ['Medium Close-Up', 'Shallow Depth'], cam: ['dolly_in', 'none'], act: 'Nodding', gaze: 'camera', do: 'ยื่น{x}มาทางกล้อง', say: 'มีไว้สักชิ้นเถอะ', why: 'สบตาคนดูตอนจบ เหมือนชวนด้วยตัวเอง' },
                ] },
            ],
        },
        review: {
            th: 'รีวิว', icon: '⭐', mood: 'fun', x: 'ของชิ้นนี้', place: 'ห้องนั่งเล่นแสงสว่าง', prop: 'held_by_character', genre: 'authentic creator-style review video',
            look: ['เสื้อยืดสบาย ๆ ผมมัดหลวม', 'เสื้อฮู้ดสีพื้น', 'เสื้อแขนยาวสีอ่อน'],
            plans: [
                { name: 'ลองจริง บอกตรง ๆ', scenes: ['{p}', 'โต๊ะริมหน้าต่าง'], shots: [
                    { b: 'ทักทาย', p: 1, s: 0, who: 'a', ang: ['Medium Close-Up', 'Eye-Level'], cam: ['handheld_shaky', 'smooth_zoom_in'], act: 'Waving', gaze: 'camera', do: 'ชู{x}ขึ้นมา', say: 'วันนี้มาลอง{x}กัน', why: 'กล้องถือมือให้ความรู้สึกเหมือนเพื่อนเล่าให้ฟัง' },
                    { b: 'ดูใกล้ ๆ', p: 2, s: 1, who: 'a', ang: ['Top-Down', 'Macro'], cam: ['none', 'smooth_zoom_in'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'หมุน{x}ให้ดูรอบด้าน', why: 'มุมจากด้านบนเห็นของครบ ไม่มีอะไรบัง' },
                    { b: 'ลองใช้', p: 1, s: 1, who: 'a', ang: ['Over-the-Shoulder', 'First-Person POV'], cam: ['dolly_in', 'none'], act: 'Sitting', gaze: 'down', focus: 'hands_action', do: 'ลองใช้{x}จริง', why: 'มุมนี้ทำให้คนดูเหมือนได้ลองเอง' },
                    { b: 'ความรู้สึกแรก', p: 1, s: 0, who: 'all', ang: ['Close-Up - CU', 'Medium Close-Up'], cam: ['fast_zoom_in', 'smooth_zoom_in'], act: 'Covering mouth', gact: 'ตกใจหันขวับ', emo: 'Surprised', exp: 'Wide-eyed', gaze: 'camera', do: 'ตาโตเพราะดีกว่าที่คิด', say: 'โอ้โห ดีกว่าที่คิด', why: 'สีหน้าจริงคือสิ่งที่คนเชื่อที่สุดในรีวิว' },
                    { b: 'สรุป', p: 2, s: 0, who: 'a', ang: ['Medium Shot - MS', 'Eye-Level'], cam: ['none', 'slow_zoom_out'], act: 'thumbs up', gaze: 'camera', do: 'วาง{x}ลงแล้วสรุป', say: 'สรุปว่าผ่าน', why: 'จบสั้นและชัด คนรู้ทันทีว่าแนะนำหรือไม่' },
                ] },
                { name: 'ก่อนและหลังลอง', scenes: ['{p}', '{p} มุมใกล้หน้าต่าง'], shots: [
                    { b: 'ยังไม่เชื่อ', p: 1, s: 0, who: 'a', ang: ['Medium Shot - MS', 'Three-Quarter'], cam: ['none', 'handheld_shaky'], act: 'Crossing arms', emo: 'Thoughtful', exp: 'Pursing lips', gaze: 'down', do: 'มอง{x}อย่างสงสัย', say: '{x} จะดีจริงเหรอ', why: 'เริ่มจากความสงสัยแบบเดียวกับคนดู' },
                    { b: 'เริ่มลอง', p: 2, s: 1, who: 'a', ang: ['First-Person POV', 'Over-the-Shoulder'], cam: ['none', 'dolly_in'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'หยิบ{x}มาลองใช้', why: 'ให้เห็นขั้นตอนจริง ไม่ตัดข้าม' },
                    { b: 'จุดที่ชอบ', p: 2, s: 1, who: 'a', ang: ['Macro', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'pan_right_15'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'ชี้จุดที่ชอบของ{x}', why: 'หลักฐานใกล้ ๆ ดีกว่าคำชม' },
                    { b: 'เปลี่ยนใจ', p: 1, s: 0, who: 'all', ang: ['Close-Up - CU', 'Medium Close-Up'], cam: ['dolly_in', 'smooth_zoom_in'], act: 'Nodding', gact: 'พยักหน้าเห็นด้วยพร้อม', gaze: 'camera', do: 'ยิ้มออกมาเอง', say: 'โอเค ยอมแล้ว', why: 'สีหน้าเปลี่ยนจากช็อตแรก คือผลของการรีวิว' },
                    { b: 'ชวนลอง', p: 1, s: 0, who: 'a', ang: ['Eye-Level', 'Medium Shot - MS'], cam: ['none', 'slow_zoom_out'], act: 'Pointing', gaze: 'camera', do: 'ชี้มาทางคนดู', say: 'ต้องลองเองแล้วล่ะ', why: 'พูดกับคนดูตรง ๆ ชวนให้คอมเมนต์' },
                ] },
            ],
        },
        food: {
            th: 'อาหาร / คาเฟ่', icon: '🍜', mood: 'warm', x: 'จานเด็ด', place: 'ร้านอาหารบรรยากาศดี', prop: 'foreground_table', genre: 'appetising food film',
            look: ['เสื้อเชิ้ตลินินสีครีม', 'เสื้อยืดสีเข้ม ผ้ากันเปื้อน', 'เสื้อไหมพรมบาง'],
            plans: [
                { name: 'กลิ่นนำทาง', scenes: ['{p}', 'โต๊ะริมหน้าต่างใน{p}'], shots: [
                    { b: 'พาเข้าร้าน', p: 2, s: 0, who: 'a', ang: ['Wide Shot - WS', 'Frame-within'], cam: ['steadicam_glide', 'dolly_in'], act: 'Walking forward', gaze: 'right', do: 'เดินเข้ามาในร้าน มองหาที่นั่ง', why: 'ภาพกว้างบอกก่อนว่าอยู่ที่ไหนและบรรยากาศเป็นอย่างไร' },
                    { b: 'ของขึ้นโต๊ะ', p: 1, s: 1, who: 'a', ang: ['Macro', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'pan_right_15'], act: 'Sitting', gaze: 'down', focus: 'hands_action', do: '{x}วางลงตรงหน้า ควันลอยขึ้นช้า ๆ', why: 'ควันกับผิวอาหารในภาพใกล้ทำให้หิวที่สุด' },
                    { b: 'คำแรก', p: 1, s: 1, who: 'a', ang: ['Medium Close-Up', 'Close-Up - CU'], cam: ['dolly_in', 'none'], act: 'Nodding', gaze: 'down', do: 'ชิม{x}คำแรกแล้วหลับตายิ้ม', say: 'อื้ม... ใช่เลย', why: 'คนดูชิมไม่ได้ สีหน้าคนกินจึงแทนรสชาติ' },
                    { b: 'แบ่งกัน', p: 3, s: 1, who: 'all', ang: ['Three-Quarter', 'Top-Down'], cam: ['orbit_90', 'crane_up'], act: 'Sitting', gact: 'ชนแก้ว', gaze: 'camera', do: 'มี{x}อยู่กลางโต๊ะ', why: 'ให้เห็นความสุขรอบโต๊ะ ไม่ใช่แค่จาน',
                        alone: { b: 'ดื่มด่ำ', do: 'นั่งยิ้มกับ{x}ตรงหน้า', why: 'ให้เห็นความสุขของคนกิน ไม่ใช่แค่จาน' } },
                    { b: 'ชวนมา', p: 1, s: 0, who: 'a', ang: ['Medium Shot - MS', 'Eye-Level'], cam: ['slow_zoom_out', 'steadicam_glide'], act: 'Waving', gaze: 'camera', do: 'กวักมือชวนจากในร้าน', say: 'แวะมานะ', why: 'ถอยกล้องให้เห็นร้านอีกครั้ง จำได้ว่าต้องมาที่ไหน' },
                ] },
                { name: 'เบื้องหลังหนึ่งจาน', scenes: ['ครัวเปิดใน{p}', 'โต๊ะใน{p}'], shots: [
                    { b: 'มือคนทำ', p: 1, s: 0, who: 'a', ang: ['Extreme Close-Up', 'Macro'], cam: ['tilt_up', 'smooth_zoom_in'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'ลงมือเตรียม{x}อย่างตั้งใจ', why: 'เปิดที่มือ บอกว่าจานนี้ใส่ใจทำ' },
                    { b: 'จังหวะเด็ด', p: 2, s: 0, who: 'a', ang: ['Top-Down', 'Side Profile'], cam: ['none', 'tracking_side'], act: 'Nodding', gaze: 'down', focus: 'hands_action', do: 'เติมส่วนผสมสุดท้ายลงใน{x}', why: 'จังหวะเท ริน หรือโรย คือภาพที่คนดูซ้ำ' },
                    { b: 'เสิร์ฟ', p: 1, s: 1, who: 'all', ang: ['Three-Quarter', 'Medium Shot - MS'], cam: ['leading_shot', 'steadicam_glide'], act: 'Walking forward', gact: 'ล้อมวงพูดคุย', gaze: 'camera', do: 'ยก{x}มาวางบนโต๊ะ', say: 'มาแล้ว {x}', why: 'กล้องถอยนำหน้า พาคนดูออกจากครัวไปที่โต๊ะ' },
                    { b: 'ได้ชิม', p: 1, s: 1, who: 'a', ang: ['Close-Up - CU', 'Medium Close-Up'], cam: ['dolly_in', 'none'], act: 'thumbs up', gaze: 'camera', do: 'ชิมแล้วยิ้ม', say: 'คุ้มที่รอ', why: 'รางวัลของเรื่องคือสีหน้าหลังคำแรก' },
                    { b: 'ภาพจำ', p: 3, s: 1, who: 'a', ang: ['Shallow Depth', 'Top-Down'], cam: ['slow_zoom_out', 'orbit_90'], act: 'Sitting', gaze: 'down', do: '{x}เด่นอยู่กลางเฟรม', why: 'จบด้วยภาพจานสวย ใช้เป็นภาพปกคลิปได้' },
                ] },
            ],
        },
        travel: {
            th: 'ท่องเที่ยว', icon: '🏝️', mood: 'fun', x: 'จุดชมวิว', place: 'จุดชมวิวกลางธรรมชาติ', prop: '', genre: 'cinematic travel film',
            look: ['เสื้อเชิ้ตบาง กางเกงขาสั้น สะพายเป้', 'เสื้อยืด หมวกแก๊ป กล้องคล้องคอ', 'เสื้อคลุมบาง แว่นกันแดด'],
            plans: [
                { name: 'มาถึงแล้วต้องร้องว้าว', scenes: ['{p}', '{p} มุมใกล้ชิดธรรมชาติ'], shots: [
                    { b: 'เปิดโลก', p: 1, s: 0, who: 'a', ang: ['Aerial Drone', 'Extreme Wide'], cam: ['crane_down', 'dolly_in'], act: 'Walking forward', gaze: 'away', do: 'ตัวเล็ก ๆ เดินเข้าไปใน{p}', why: 'คนตัวเล็กในภาพกว้าง ทำให้สถานที่ดูยิ่งใหญ่' },
                    { b: 'เดินทาง', p: 3, s: 0, who: 'all', ang: ['Back / Rear', 'Cowboy'], cam: ['steadicam_glide', 'tracking_side'], act: 'Striding', gact: 'กอดคอกันเดิน', gaze: 'right', do: 'เดินผ่านทางไปข้างหน้า', why: 'กล้องตามหลัง เหมือนคนดูเดินไปด้วย' },
                    { b: 'ได้เห็น', p: 1, s: 0, who: 'a', ang: ['Close-Up - CU', 'Medium Close-Up'], cam: ['orbit_90', 'smooth_zoom_in'], act: 'Covering mouth', emo: 'Surprised', exp: 'Wide-eyed', gaze: 'up', do: 'หยุดเดินแล้วเงยหน้ามอง', say: 'สวยมาก', why: 'เห็นสีหน้าก่อนเห็นวิว ความอยากรู้จะพาไปช็อตถัดไป' },
                    { b: 'สัมผัส', p: 2, s: 1, who: 'a', ang: ['Extreme Close-Up', 'Low Angle'], cam: ['tracking_side', 'pan_right_15'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'ปลายนิ้วสัมผัสธรรมชาติรอบตัว', why: 'สลับมาภาพใกล้ ให้จังหวะไม่ซ้ำกับภาพกว้าง' },
                    { b: 'ชวนไปด้วย', p: 1, s: 0, who: 'all', ang: ['Silhouette', 'Wide Shot - WS'], cam: ['slow_zoom_out', 'crane_up'], act: 'Looking back', gact: 'โพสท่าเท่', gaze: 'camera', do: 'หันกลับมายิ้มให้กล้อง', say: 'ไปด้วยกันไหม', why: 'ถอยออกจนเห็นวิวเต็ม ปิดท้ายด้วยคำชวน' },
                ] },
                { name: 'หนึ่งวันที่ช้าลง', scenes: ['{p} ยามเช้า', '{p} ยามเย็น'], shots: [
                    { b: 'เช้าวันใหม่', p: 1, s: 0, who: 'a', ang: ['Frame-within', 'Wide Shot - WS'], cam: ['dolly_in', 'none'], act: 'Standing confidently', gaze: 'away', do: 'เปิดรับแสงแรกของวัน', why: 'มองผ่านกรอบออกไป เหมือนเปิดหน้าต่างเริ่มทริป' },
                    { b: 'เดินเล่น', p: 2, s: 0, who: 'all', ang: ['Medium Wide', 'Side Profile'], cam: ['tracking_side', 'steadicam_glide'], act: 'Walking forward', gact: 'กอดคอกันเดิน', gaze: 'right', do: 'เดินช้า ๆ ไปตามทาง', why: 'กล้องวิ่งขนานไปกับคน ให้ภาพไหลต่อเนื่อง' },
                    { b: 'รายละเอียด', p: 3, s: 0, who: 'a', ang: ['Macro', 'Low Angle'], cam: ['smooth_zoom_in', 'pan_left_15'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'หยิบของเล็ก ๆ ริมทางขึ้นมาดู', why: 'เรื่องเล็ก ๆ ทำให้ทริปดูเป็นของจริง' },
                    { b: 'แสงสุดท้าย', p: 1, s: 1, who: 'a', ang: ['Silhouette', 'Back / Rear'], cam: ['crane_up', 'slow_zoom_out'], act: 'Sitting', gaze: 'away', do: 'นั่งมองแสงสุดท้ายของวัน', say: 'อยากหยุดเวลาไว้ตรงนี้', why: 'เงาย้อนแสงบอกว่าวันกำลังจบโดยไม่ต้องอธิบาย' },
                    { b: 'ปิดท้าย', p: 2, s: 1, who: 'all', ang: ['Medium Close-Up', 'Shallow Depth'], cam: ['none', 'dolly_in'], act: 'Looking back', gact: 'หัวเราะร่าเริงพร้อม', gaze: 'camera', do: 'ยิ้มให้กล้อง', say: 'แล้วเจอกันที่นี่', why: 'กลับมาที่คน ให้ความรู้สึกค้างอยู่' },
                ] },
            ],
        },
        story: {
            th: 'เล่าเรื่อง', icon: '🎭', mood: 'warm', x: 'ของสำคัญ', place: 'ถนนเล็ก ๆ ในเมือง', prop: 'held_by_character', genre: 'short narrative film', needsAi: true,
            look: ['เสื้อเชิ้ตขาว กางเกงยีนส์', 'เสื้อแจ็กเก็ตสีเข้ม', 'เสื้อไหมพรมสีเทา'],
            plans: [
                { name: 'เปิด พลิก คลี่คลาย', scenes: ['{p}', 'มุมเงียบใกล้{p}'], shots: [
                    { b: 'ปูเรื่อง', p: 1, s: 0, who: 'a', ang: ['Wide Shot - WS', 'Aerial Drone'], cam: ['crane_down', 'dolly_in'], act: 'Walking forward', gaze: 'away', do: 'เดินคนเดียวเหมือนมีเรื่องในใจ', why: 'บอกก่อนว่าใคร อยู่ที่ไหน รู้สึกอย่างไร' },
                    { b: 'จุดเปลี่ยน', p: 1, s: 0, who: 'a', ang: ['Medium Close-Up', 'Dutch'], cam: ['crash_zoom_in', 'fast_zoom_in'], act: 'Turning around', emo: 'Surprised', exp: 'Wide-eyed', gaze: 'right', do: 'หยุดกะทันหันเพราะเห็นบางอย่าง', say: 'เดี๋ยวนะ', why: 'ซูมเร็วตรงจุดพลิก คนดูรู้ว่ามีเรื่องเกิดขึ้น' },
                    { b: 'เผชิญหน้า', p: 2, s: 1, who: 'all', ang: ['Over-the-Shoulder', 'Side Profile'], cam: ['none', 'dolly_in'], act: 'Clenching', gact: 'ประจันหน้าคุย', gaze: 'each_other', do: '', say: 'ทำไมเพิ่งมาบอก', re: 'กลัวว่าจะไม่เหมือนเดิม', why: 'ถ่ายข้ามไหล่ให้รู้สึกถึงระยะห่างระหว่างคน',
                        alone: { b: 'เผชิญความจริง', do: 'อ่านข้อความในมือแล้วนิ่งไป', why: 'มองจากด้านข้างหรือข้ามไหล่ เห็นทั้งคนและสิ่งที่ทำให้หยุดคิด' } },
                    { b: 'ความจริง', p: 2, s: 1, who: 'a', ang: ['Extreme Close-Up', 'Close-Up - CU'], cam: ['smooth_zoom_in', 'none'], act: 'Nodding', focus: 'eyes_ecu', gaze: 'down', do: 'สูดหายใจลึกแล้วตัดสินใจ', why: 'เข้าใกล้ดวงตา ให้คนดูอ่านความรู้สึกเอง' },
                    { b: 'คลี่คลาย', p: 1, s: 0, who: 'all', ang: ['Medium Wide', 'Silhouette'], cam: ['slow_zoom_out', 'crane_up'], act: 'Looking back', gact: 'สวมกอด', gaze: 'camera', do: '', say: 'เริ่มใหม่ก็ได้', why: 'ถอยออกช้า ๆ บอกว่าเรื่องจบแล้ว แต่ชีวิตยังไปต่อ' },
                ] },
                { name: 'เปิดที่ปม แล้วค่อยเฉลย', scenes: ['{p}', '{p} อีกด้านหนึ่ง'], shots: [
                    { b: 'เปิดที่ปม', p: 1, s: 0, who: 'a', ang: ['Close-Up - CU', 'Extreme Close-Up'], cam: ['none', 'smooth_zoom_in'], act: 'Covering mouth', emo: 'Fearful', exp: 'Wide-eyed', gaze: 'left', do: 'มองบางอย่างนอกเฟรม', say: 'เป็นไปไม่ได้', why: 'เริ่มกลางเรื่องทันที คนดูอยากรู้ว่าเห็นอะไร' },
                    { b: 'ตามหา', p: 2, s: 0, who: 'a', ang: ['Back / Rear', 'Low Angle'], cam: ['handheld_shaky', 'tracking_side'], act: 'Striding', gaze: 'away', do: 'รีบเดินตามไป', why: 'กล้องสั่นเล็กน้อย เพิ่มความเร่งรีบ' },
                    { b: 'พบกัน', p: 1, s: 1, who: 'all', ang: ['Medium Wide', 'Frame-within'], cam: ['dolly_in', 'orbit_90'], act: 'Turning around', gact: 'เดินสวนทาง', gaze: 'each_other', do: '', say: 'เป็นเธอจริง ๆ ด้วย', re: 'รอมานานแล้ว', why: 'ให้ทุกคนอยู่ในเฟรมเดียวกันเป็นครั้งแรก',
                        alone: { b: 'เจอแล้ว', do: 'หยุดยืนตรงหน้าสิ่งที่ตามหา', say: 'เจอสักที', why: 'ให้คนกับสิ่งที่ตามหาอยู่ในเฟรมเดียวกันเป็นครั้งแรก' } },
                    { b: 'เฉลย', p: 1, s: 1, who: 'a', ang: ['Medium Close-Up', 'Shallow Depth'], cam: ['dolly_in', 'smooth_zoom_in'], act: 'Reaching hand', gaze: 'down', do: 'ค่อย ๆ เข้าใจทุกอย่าง', say: 'ที่แท้ก็เป็นแบบนี้', why: 'กล้องเข้าใกล้ช้า ๆ พร้อมกับความเข้าใจ' },
                    { b: 'ทิ้งท้าย', p: 3, s: 0, who: 'a', ang: ['Extreme Wide', 'Silhouette'], cam: ['crane_up', 'slow_zoom_out'], act: 'Walking forward', gaze: 'away', do: 'เดินจากไปอย่างเบาใจ', why: 'ภาพกว้างให้เวลาคนดูคิดต่อ' },
                ] },
            ],
        },
        howto: {
            th: 'สอนทำ', icon: '🛠️', mood: 'calm', x: 'วิธีนี้', place: 'โต๊ะทำงานริมหน้าต่าง', prop: 'foreground_table', genre: 'clear step-by-step tutorial',
            look: ['เสื้อยืดสีพื้น ผ้ากันเปื้อน', 'เสื้อเชิ้ตพับแขน', 'เสื้อยืดสีเข้ม'],
            plans: [
                { name: 'สามขั้นจบ', scenes: ['{p}', 'มุมมองจากด้านบนของ{p}'], shots: [
                    { b: 'บอกผลลัพธ์', p: 1, s: 0, who: 'a', ang: ['Medium Shot - MS', 'Eye-Level'], cam: ['none', 'dolly_in'], act: 'Waving', gaze: 'camera', do: 'โชว์ผลงาน{x}ที่ทำเสร็จแล้ว', say: '{x} ทำเองได้', why: 'ให้เห็นผลก่อน คนจะอยู่ดูวิธีทำ' },
                    { b: 'ขั้นที่ 1', p: 1, s: 1, who: 'a', ang: ['Top-Down', 'First-Person POV'], cam: ['none', 'smooth_zoom_in'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'วางของที่ต้องใช้เรียงกัน', say: 'เตรียมของให้ครบ', why: 'มุมบนเห็นทุกชิ้นพร้อมกัน ทำตามง่าย' },
                    { b: 'ขั้นที่ 2', p: 1, s: 1, who: 'a', ang: ['Over-the-Shoulder', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'none'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'ลงมือทำ{x}ช้า ๆ ให้เห็นชัด', say: 'ค่อย ๆ ทำ', why: 'กล้องนิ่งที่มือ คนดูไม่หลงขั้นตอน' },
                    { b: 'ขั้นที่ 3', p: 3, s: 1, who: 'a', ang: ['Macro', 'Top-Down'], cam: ['none', 'pan_right_15'], act: 'Nodding', gaze: 'down', focus: 'hands_action', do: 'เก็บรายละเอียดสุดท้าย', why: 'ภาพใกล้ตรงจุดที่คนมักทำพลาด' },
                    { b: 'เสร็จแล้ว', p: 2, s: 0, who: 'all', ang: ['Medium Close-Up', 'Three-Quarter'], cam: ['orbit_90', 'slow_zoom_out'], act: 'thumbs up', gact: 'ไฮไฟว์', gaze: 'camera', do: 'ยกผลงานขึ้นมาโชว์', say: 'เสร็จแล้ว ง่ายใช่ไหม', why: 'กลับมาที่ผลลัพธ์อีกครั้ง ตรงกับช็อตแรก' },
                ] },
                { name: 'ผิดตรงไหน แก้ตรงนั้น', scenes: ['{p}', '{p} มุมใกล้'], shots: [
                    { b: 'จุดที่พลาด', p: 1, s: 0, who: 'a', ang: ['Medium Close-Up', 'High Angle'], cam: ['smooth_zoom_in', 'none'], act: 'Shaking head', emo: 'Thoughtful', exp: 'Pursing lips', gaze: 'down', do: 'ทำ{x}แล้วไม่ได้ดังใจ', say: 'หลายคนพลาดตรงนี้', why: 'เริ่มจากความผิดพลาดที่คนดูเคยเจอ' },
                    { b: 'วิธีที่ถูก', p: 1, s: 1, who: 'a', ang: ['Top-Down', 'Over-the-Shoulder'], cam: ['none', 'dolly_in'], act: 'Pointing', gaze: 'down', focus: 'hands_action', do: 'ทำให้ดูใหม่ทีละขั้น', say: 'ลองแบบนี้แทน', why: 'มุมเดียวนิ่ง ๆ ให้เทียบกับของเดิมได้' },
                    { b: 'เคล็ดลับ', p: 2, s: 1, who: 'a', ang: ['Macro', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'none'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'เน้นจุดสำคัญของ{x}', why: 'เข้าใกล้ตรงจุดเดียวที่สำคัญที่สุด' },
                    { b: 'เทียบผล', p: 3, s: 1, who: 'a', ang: ['Three-Quarter', 'Eye-Level'], cam: ['pan_right_30', 'pan_left_30'], act: 'Nodding', gaze: 'down', do: 'วางผลงานเก่ากับใหม่คู่กัน', why: 'แพนจากของเดิมไปของใหม่ เห็นความต่างทันที' },
                    { b: 'ชวนทำตาม', p: 1, s: 0, who: 'all', ang: ['Medium Shot - MS', 'Eye-Level'], cam: ['none', 'slow_zoom_out'], act: 'thumbs up', gact: 'พยักหน้าเห็นด้วยพร้อม', gaze: 'camera', do: '', say: 'ลองทำดูนะ', why: 'จบด้วยการชวน คนจะบันทึกคลิปไว้' },
                ] },
            ],
        },
        mv: {
            th: 'มิวสิกวิดีโอ', icon: '🎵', mood: 'romance', x: 'ของแทนใจ', place: 'ดาดฟ้ากลางเมือง', prop: 'held_by_character', genre: 'music video', needsAi: true,
            look: ['เดรสผ้าพลิ้ว', 'เสื้อเชิ้ตปลดกระดุมคอ แจ็กเก็ตบาง', 'เสื้อหนังสีดำ'],
            plans: [
                { name: 'ร้องกับเมือง', scenes: ['{p}', '{p} ริมแสงไฟ'], shots: [
                    { b: 'อินโทร', p: 1, s: 0, who: 'a', ang: ['Extreme Wide', 'Silhouette'], cam: ['crane_down', 'dolly_in'], act: 'Standing confidently', gaze: 'away', do: 'ลมพัดผมและเสื้อเบา ๆ', why: 'ภาพกว้างกับความนิ่ง ให้เพลงได้เริ่มก่อน' },
                    { b: 'ท่อนร้อง', p: 1, s: 0, who: 'a', ang: ['Close-Up - CU', 'Side Profile'], cam: ['orbit_90', 'smooth_zoom_in'], act: 'Leaning', gaze: 'camera', do: 'ขยับปากร้องตามเพลง', why: 'ใกล้หน้าตอนร้อง ให้เห็นอารมณ์ของคำ' },
                    { b: 'ภาพความทรงจำ', p: 3, s: 1, who: 'all', ang: ['Shallow Depth', 'Medium Wide'], cam: ['handheld_shaky', 'steadicam_glide'], act: 'Looking back', gact: 'จับมือกันแน่น', gaze: 'away', do: '', why: 'ภาพคนละบรรยากาศ คั่นไม่ให้ท่อนร้องยาวเกิน' },
                    { b: 'ท่อนฮุก', p: 1, s: 1, who: 'all', ang: ['Low Angle', 'Full Body'], cam: ['orbit_180', 'orbit_360'], act: 'Dancing', gact: 'โพสท่าเท่', emo: 'Excited', gaze: 'camera', do: 'ปล่อยตัวไปกับจังหวะ', why: 'กล้องหมุนรอบตัวตรงท่อนฮุก ให้พลังสูงสุด' },
                    { b: 'เอาต์โทร', p: 2, s: 0, who: 'a', ang: ['Back / Rear', 'Extreme Wide'], cam: ['crane_up', 'slow_zoom_out'], act: 'Walking forward', gaze: 'away', do: 'เดินห่างออกไปในแสงไฟ', why: 'กลับมาภาพกว้างแบบตอนเปิด ให้เพลงปิดวง' },
                ] },
                { name: 'เต้นตามบีต', scenes: ['{p}', 'ทางเดินใกล้{p}'], shots: [
                    { b: 'เข้าบีต', p: 1, s: 1, who: 'a', ang: ['Low Angle', 'Knee-Level'], cam: ['leading_shot', 'tracking_side'], act: 'Striding', gaze: 'camera', do: 'เดินเข้ามาตามจังหวะกลอง', why: 'กล้องต่ำถอยนำหน้า ทำให้ดูมีพลังตั้งแต่ก้าวแรก' },
                    { b: 'ท่อนร้อง', p: 2, s: 1, who: 'a', ang: ['Medium Close-Up', 'Three-Quarter'], cam: ['smooth_zoom_in', 'handheld_shaky'], act: 'Flipping hair', gaze: 'camera', do: 'ร้องใส่กล้อง', why: 'สบตาคนดู ให้เหมือนร้องให้ฟังคนเดียว' },
                    { b: 'ท่อนฮุก', p: 1, s: 0, who: 'all', ang: ['Full Body', 'Wide Shot - WS'], cam: ['orbit_360', 'crane_up'], act: 'Dancing', gact: 'โพสท่าเท่', emo: 'Excited', gaze: 'camera', do: 'เต้นเต็มที่ตามท่อนฮุก', why: 'เห็นเต็มตัว ท่าเต้นไม่ถูกตัดขอบ' },
                    { b: 'เบรก', p: 3, s: 0, who: 'a', ang: ['Extreme Close-Up', 'Silhouette'], cam: ['none', 'dolly_zoom'], act: 'Turning around', focus: 'eyes_ecu', gaze: 'camera', do: 'หยุดนิ่งหนึ่งจังหวะ', why: 'หยุดก่อนท่อนสุดท้าย จังหวะต่อไปจะแรงขึ้น' },
                    { b: 'จบ', p: 1, s: 0, who: 'all', ang: ['Low Angle', 'Aerial Drone'], cam: ['fast_zoom_out', 'crane_up'], act: 'Standing confidently', gact: 'โพสท่าเท่', gaze: 'camera', do: 'ค้างท่าสุดท้าย', why: 'ค้างท่าไว้ให้ตัดเข้าคลิปถัดไปได้พอดี' },
                ] },
            ],
        },
        brand: {
            th: 'เปิดตัวแบรนด์', icon: '🚀', mood: 'luxury', x: 'แบรนด์', place: 'ฮอลล์จัดแสดงสมัยใหม่', prop: 'center_scene', genre: 'brand launch film',
            look: ['สูทเข้ารูปสีกลาง', 'สูทสีเข้ม เสื้อคอกลม', 'เชิ้ตขาวกางเกงสแล็ก'],
            plans: [
                { name: 'คำสัญญาของแบรนด์', scenes: ['{p}', 'เวทีเปิดตัวใน{p}'], shots: [
                    { b: 'ตั้งคำถาม', p: 1, s: 0, who: 'a', ang: ['Back / Rear', 'Silhouette'], cam: ['dolly_in', 'steadicam_glide'], act: 'Walking forward', gaze: 'away', do: 'เดินเข้าหาแสงตรงหน้า', say: 'ถ้ามันดีกว่านี้ได้ล่ะ', why: 'ยังไม่เห็นหน้า ให้คำถามเด่นกว่าคน' },
                    { b: 'คนอยู่เบื้องหลัง', p: 3, s: 0, who: 'all', ang: ['Medium Wide', 'Side Profile'], cam: ['tracking_side', 'steadicam_glide'], act: 'Nodding', gact: 'ล้อมวงพูดคุย', gaze: 'down', do: 'ทำงานอย่างตั้งใจ', why: 'แบรนด์น่าเชื่อขึ้นเมื่อเห็นคนที่ทำ' },
                    { b: 'เปิดตัว', p: 1, s: 1, who: 'a', ang: ['Low Angle', 'Wide Shot - WS'], cam: ['crane_up', 'orbit_90'], act: 'Standing confidently', gaze: 'camera', do: 'แสงเปิดขึ้นเผยให้เห็น{x}', say: 'นี่คือ {x}', why: 'แสงกับกล้องขึ้นพร้อมกัน เป็นจุดสูงสุดของคลิป' },
                    { b: 'รายละเอียด', p: 2, s: 1, who: 'a', ang: ['Macro', 'Extreme Close-Up'], cam: ['smooth_zoom_in', 'pan_right_15'], act: 'Reaching hand', gaze: 'down', focus: 'hands_action', do: 'สัมผัสรายละเอียดของ{x}', why: 'ภาพใกล้พิสูจน์คำพูดในช็อตก่อน' },
                    { b: 'คำปิด', p: 1, s: 0, who: 'all', ang: ['Medium Close-Up', 'Eye-Level'], cam: ['dolly_in', 'none'], act: 'Standing confidently', gact: 'โพสท่าเท่', gaze: 'camera', do: '', say: 'เริ่มไปด้วยกัน', why: 'พูดสั้น ๆ มองตรง ให้จำประโยคสุดท้ายได้' },
                ] },
                { name: 'นับถอยหลังสู่วันเปิดตัว', scenes: ['หลังเวทีของ{p}', '{p}'], shots: [
                    { b: 'ก่อนเริ่ม', p: 1, s: 0, who: 'a', ang: ['Extreme Close-Up', 'Shallow Depth'], cam: ['none', 'smooth_zoom_in'], act: 'Clenching', gaze: 'down', do: 'สูดหายใจก่อนก้าวออกไป', why: 'ความเงียบก่อนงาน ทำให้คนดูลุ้น' },
                    { b: 'ก้าวออกไป', p: 2, s: 0, who: 'all', ang: ['Back / Rear', 'Cowboy'], cam: ['steadicam_glide', 'leading_shot'], act: 'Striding', gact: 'กอดคอกันเดิน', gaze: 'away', do: 'เดินผ่านทางเดินไปสู่แสง', why: 'กล้องตามติด ให้รู้สึกว่ากำลังไปถึงจุดสำคัญ' },
                    { b: 'เปิดตัว', p: 1, s: 1, who: 'a', ang: ['Wide Shot - WS', 'Low Angle'], cam: ['crane_up', 'orbit_180'], act: 'Standing confidently', gaze: 'camera', do: 'ผ้าคลุมหลุดออก เผยให้เห็น{x}', say: 'พบกับ {x}', why: 'ภาพกว้างให้เห็นทั้งคนและสิ่งที่เปิดตัว' },
                    { b: 'เสียงตอบรับ', p: 3, s: 1, who: 'all', ang: ['Medium Wide', 'Three-Quarter'], cam: ['pan_right_30', 'pan_left_30'], act: 'Clapping', gact: 'ไฮไฟว์', emo: 'Joyful', gaze: 'camera', do: '', why: 'ความดีใจของคนในงานช่วยรับรองแบรนด์',
                        alone: { do: 'ยิ้มรับเสียงปรบมือจากคนในงาน' } },
                    { b: 'ภาพจำ', p: 1, s: 1, who: 'a', ang: ['Medium Shot - MS', 'Shallow Depth'], cam: ['slow_zoom_out', 'dolly_in'], act: 'Bowing', gaze: 'camera', do: 'ยืนข้าง{x}', say: 'พร้อมแล้ววันนี้', why: 'ภาพสุดท้ายมีทั้งคนและแบรนด์ ใช้เป็นภาพปกได้' },
                ] },
            ],
        },
    };

    const CASTS = {
        f: { th: '1 คน · หญิง', list: ['female'] },
        m: { th: '1 คน · ชาย', list: ['male'] },
        fm: { th: '2 คน · หญิงกับชาย', list: ['female', 'male'] },
        ff: { th: '2 คน · หญิงทั้งคู่', list: ['female', 'female'] },
        mm: { th: '2 คน · ชายทั้งคู่', list: ['male', 'male'] },
        fmf: { th: '3 คน', list: ['female', 'male', 'female'] },
    };
    const NAMES = { female: [['มิ้นท์', '27'], ['ฟ้า', '29'], ['พิม', '31']], male: [['ภูมิ', '29'], ['นนท์', '31'], ['ก้อง', '33']] };
    const SECONDS = [8, 10, 15];

    const VOICE_TAG = {
        soft: /Soft|Sweet|Gentle|Warm/, bright: /Bright|Upbeat|Vibrant|Energetic|Spirited/,
        calm: /Calm|Authoritative|Confident/, drama: /Dramatic|Serious|Tough/,
    };

    // ---------- ตัวช่วยอ่านตัวเลือก ----------
    const flat = groups => groups.flatMap(g => g.items);
    const lists = o => ({
        lighting: flat(o.lightingGroups), angle: flat(o.cameraAngleGroups), transition: o.transitions,
        emotion: o.emotions, expression: o.expressions, action: [...flat(o.soloActionGroups), ...flat(o.groupActionGroups)],
        solo: flat(o.soloActionGroups), group: flat(o.groupActionGroups),
        gaze: o.staticGazes, zoom: o.cameraZooms, move: o.cameraMoves,
    });
    function pick(list, key) {
        const found = list.find(i => i.th.includes(key));
        if (!found) throw new Error(`ผู้กำกับหาตัวเลือก "${key}" ไม่เจอ`);
        return found.th;
    }
    function voiceFor(o, gender, tag) {
        const all = o.voices[gender] || o.voices.default;
        return (all.find(v => VOICE_TAG[tag].test(v.th)) || all[0]).th;
    }
    const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

    // ---------- อ่านไอเดีย ----------
    function namedSubject(idea) {
        const m = idea.match(/(?:เปิดตัว|โปรโมต|โปรโมท|โฆษณา|รีวิว|แกะกล่อง|สอนทำ|วิธีทำ|เมนู|ขาย)\s*([^\s,.!?]+)/);
        if (m) {
            const cut = m[1].split(/ให้|สำหรับ|เพื่อ|โดย|ราคา|แบบ/)[0].replace(/^(ร้าน|สินค้า|แบรนด์|เมนู)(?=.)/, '');
            if (cut.length >= 2 && cut.length <= 25) return cut;
        }
        return '';
    }
    const guessSubject = idea => namedSubject(idea) || (/กาแฟ|คาเฟ่/.test(idea) ? 'กาแฟ' : '');
    function understand(input) {
        const idea = clean(input.idea, 300);
        const match = (table, fallback) => (table.find(([, re]) => re.test(idea)) || [fallback])[0];
        const type = TYPES[input.type] ? input.type : match(TYPE_WORDS, 'story');
        const mood = MOODS[input.mood] ? input.mood : match(MOOD_WORDS, TYPES[type].mood);
        const place = PLACES.find(([re]) => re.test(idea));
        const typed = clean(input.subject, 60);
        const guessed = typed ? '' : guessSubject(idea);
        return {
            idea, type, mood,
            place: place ? place[1] : TYPES[type].place,
            subject: typed || guessed,
            seconds: Math.min(MAX_SECONDS, SECONDS.includes(Number(input.seconds)) ? Number(input.seconds) : MAX_SECONDS),
            cast: CASTS[input.cast] ? input.cast : 'f',
            speak: input.speak !== false,
            variant: Math.max(0, Math.floor(Number(input.variant) || 0)),
        };
    }

    // ---------- ของที่ผู้ใช้ใส่ไว้แล้ว ต้องไม่หาย ----------
    const AUTO_NAMES = new Set(Object.values(NAMES).flat().map(([n]) => n));
    const AUTO_LOOKS = new Set(Object.values(TYPES).flatMap(t => t.look));
    const keptCharacters = ex => (ex.characters || []).filter(c =>
        c.faceImageUrl || c.clothesImageUrl || (c.name && !(AUTO_NAMES.has(c.name) && AUTO_LOOKS.has(c.notes))));
    const keptScenes = ex => (ex.scenes || []).filter(s => s.imageUrl);
    const keptProps = ex => (ex.props || []).filter(p => p.imageUrl);

    function newCharacter(id, gender, name, age, notes) {
        return { id, name, gender, age, faceImageUrl: '', faceFileName: '', clothesImageUrl: '', clothesFileName: '', notes };
    }
    function castCharacters(castKey, type, existing) {
        const out = keptCharacters(existing).slice(0, 5).map((c, i) => ({ ...c, id: i + 1 }));
        const used = new Set(out.map(c => c.name));
        CASTS[castKey].list.forEach((gender, i) => {
            if (i < out.length) return;
            const [name, age] = NAMES[gender].find(([n]) => !used.has(n));
            used.add(name);
            out.push(newCharacter(out.length + 1, gender, name, age, TYPES[type].look[i]));
        });
        return out;
    }
    // ฉากที่มีรูป: ใช้รูปและชื่อเดิม แต่ให้ผู้กำกับเลือกแสงกับมุมใหม่
    function placeScenes(planned, existing) {
        const kept = keptScenes(existing);
        const out = planned.map((s, i) => kept[i]
            ? { ...s, name: kept[i].name || s.name, imageUrl: kept[i].imageUrl, fileName: kept[i].fileName }
            : s);
        kept.slice(planned.length).forEach(s => { if (out.length < 10) out.push({ ...s, id: out.length + 1 }); });
        return out;
    }
    function placeProps(names, existing) {
        const out = keptProps(existing).slice(0, 10).map((p, i) => ({ ...p, id: i + 1 }));
        names.forEach(p => {
            if (!p.name || out.length >= 10 || out.some(o => o.name === p.name)) return;
            out.push({ id: out.length + 1, name: p.name, imageUrl: '', fileName: '', placementPreset: p.placement, placementCommand: '' });
        });
        return out;
    }

    // มุมใกล้เท่านั้นที่ควรสั่งให้โฟกัสใบหน้า ไม่อย่างนั้นจะขัดกับภาพกว้าง
    const isCloseAngle = th => /Close-Up|Shallow Depth/.test(th);
    const isPairAngle = th => /Two-Shot|Three-Shot/.test(th);

    // ---------- ผู้กำกับจากสูตรในตัว ----------
    function direct(input, options, existing = {}, measure = () => 0) {
        const u = understand(input);
        const L = lists(options);
        const T = TYPES[u.type];
        const M = MOODS[u.mood];
        const plan = T.plans[u.variant % T.plans.length];
        const alt = Math.floor(u.variant / T.plans.length);          // รอบถัดไปสลับมุมและการเคลื่อนกล้อง
        const x = u.subject || T.x;
        const fill = s => (s || '').replace(/\{x\}/g, x).replace(/\{p\}/g, u.place);
        const characters = castCharacters(u.cast, u.type, existing);
        const ids = characters.map(c => String(c.id));

        const make = (base, i) => {
            const together = base.who === 'all' && ids.length > 1;
            const shot = together ? base : { ...base, ...base.alone };  // บางช็อตเล่าคนละแบบเมื่อมีคนเดียว
            const actors = together ? [...ids] : [ids[0]];
            let angle = pick(L.angle, shot.ang[(alt + i * (alt % 2)) % shot.ang.length]);
            if (together && /Medium Shot|Medium Wide|Three-Quarter|Eye-Level/.test(angle) && ids.length <= 3) {
                angle = pick(L.angle, ids.length === 2 ? 'Two-Shot' : 'Three-Shot');
            }
            const cam = shot.cam[alt % shot.cam.length];
            const dialogues = {};
            const voices = {};
            actors.forEach(id => {
                dialogues[id] = '';
                voices[id] = voiceFor(options, characters.find(c => String(c.id) === id).gender, M.voice);
            });
            if (u.speak && shot.say) dialogues[actors[0]] = fill(shot.say);
            if (u.speak && shot.re && actors[1]) dialogues[actors[1]] = fill(shot.re);
            return {
                beat: shot.b, why: shot.why, priority: shot.p, scene: shot.s,
                row: {
                    actors, speechTiming: 'during', startingCameraAngle: angle,
                    dialoguesByActor: dialogues, voiceByActor: voices,
                    emotion: pick(L.emotion, shot.emo || M.emo), expression: pick(L.expression, shot.exp || M.exp),
                    action: together && shot.gact ? pick(L.group, shot.gact) : pick(L.solo, shot.act),
                    gaze: shot.gaze === 'each_other' && !together ? 'away' : shot.gaze,
                    customAction: fill(shot.do), targetChar: 'none',
                    cameraFocus: shot.focus || (isCloseAngle(angle) ? 'selected_faces' : 'none'),
                    cameraZoom: L.zoom.some(z => z.val === cam) ? cam : 'none',
                    cameraMove: L.move.some(m => m.val === cam) ? cam : 'none',
                },
            };
        };

        let shots = plan.shots.map(make);
        const total = () => {
            const rows = shots.map(s => s.row);
            return Math.round(rows.reduce((sum, r) => sum + measure(r, rows), 0) * 10) / 10;
        };
        const most = u.seconds <= 8 ? 3 : u.seconds <= 10 ? 4 : 5;
        const dropOne = () => {                                        // ตัดช็อตที่สำคัญน้อยที่สุด (ตัวท้ายก่อน) แต่ไม่ตัดช็อตเปิดและปิด
            const middle = shots.slice(1, -1);
            const worst = middle.reduce((a, b) => (b.priority >= a.priority ? b : a), middle[0]);
            shots = shots.filter(s => s !== worst);
        };
        while (shots.length > most) dropOne();
        while (total() > u.seconds && shots.length > 3) dropOne();
        for (const s of [...shots].reverse()) {                        // ยังยาวไป: ตัดรายละเอียดก่อน แล้วค่อยตัดบทพูด
            if (total() <= u.seconds) break;
            s.row.customAction = '';
        }
        for (const s of [...shots].reverse()) {
            if (total() <= u.seconds) break;
            Object.keys(s.row.dialoguesByActor).forEach(k => { s.row.dialoguesByActor[k] = ''; });
        }
        while (total() > u.seconds && shots.length > 2) dropOne();

        // เก็บเฉพาะฉากที่ใช้จริง
        const used = [...new Set(shots.map(s => s.scene))].sort();
        const scenes = placeScenes(used.map((s, i) => ({
            id: i + 1, name: fill(plan.scenes[s]), imageUrl: '', fileName: '',
            lighting: pick(L.lighting, M.light[s % M.light.length]),
            cameraAngle: shots.find(sh => sh.scene === s).row.startingCameraAngle,
        })), existing);
        shots.forEach(s => { s.sceneId = used.indexOf(s.scene) + 1; });

        const props = placeProps(T.prop && (u.subject || !T.needsAi && u.type !== 'brand') ? [{ name: x, placement: T.prop }] : [], existing);
        return finish({
            source: 'formula', scenes, characters, props, shots,
            cut: pick(L.transition, M.cut), hard: pick(L.transition, 'Hard Cut'),
            note: {
                input: { ...u, type: input.type || '', mood: input.mood || '' }, planName: plan.name, typeTh: T.th, moodTh: M.th,
                en: {
                    genre: T.genre, idea: u.idea, look: M.look, pace: M.pace, sound: M.sound,
                    arc: shots.map(s => s.beat).join(' → '),
                },
                th: { look: M.lookTh, sound: M.soundTh },
            },
        });
    }

    function finish({ source, scenes, characters, props, shots, cut, hard, note }) {
        const timelineRows = shots.map((s, i) => {
            const sameScene = i > 0 && shots[i - 1].sceneId === s.sceneId;
            return {
                id: 101 + i, sceneId: s.sceneId,
                transition: s.transition || (i === 0 || sameScene ? hard : cut),
                seamlessMotion: sameScene,                             // ข้ามสถานที่แล้วไม่ต้องสืบทอดการเคลื่อนไหว
                ...s.row,
                // ตัวเลือก "กล้องนิ่ง" เขียนใน prompt ว่ากล้องไม่ขยับ จะขัดกับการซูมหรือดอลลี่
                cameraMove: s.row.cameraZoom !== 'none' && s.row.cameraMove === 'none' ? 'steadicam_glide' : s.row.cameraMove,
            };
        });
        return {
            state: { scenes, characters, props, timelineRows },
            note: { v: 1, source, ...note, shots: shots.map((s, i) => ({ id: 101 + i, beat: s.beat, why: s.why })) },
        };
    }

    // ---------- หัวข้อภาพรวมที่เพิ่มใน prompt (เฉพาะตอนใช้ผู้กำกับ) ----------
    function visionEn(note) {
        const e = note.en;
        const lines = [
            `Genre: ${e.genre}.`,
            e.idea ? `Core idea (guides every shot): "${e.idea}".` : '',
            e.look ? `Visual style: ${e.look}.` : '',
            e.pace ? `Editing rhythm: ${e.pace}.` : '',
            e.arc ? `Story beats in order: ${e.arc}.` : '',
            e.sound ? `Sound: ${e.sound}.` : '',
            'No on-screen text, captions, logos, or watermarks.',
        ];
        return `[DIRECTOR'S VISION]:\n${lines.filter(Boolean).map(l => `- ${l.replace(/\.\.$/, '.')}`).join('\n')}`;
    }
    function visionTh(note) {
        const rows = [
            `• ประเภท: ${note.typeTh} | อารมณ์: ${note.moodTh}`,
            note.en.idea ? `• ไอเดีย: ${note.en.idea}` : '',
            note.th.look ? `• แนวภาพ: ${note.th.look}` : '',
            note.th.sound ? `• เสียง: ${note.th.sound}` : '',
            note.en.arc ? `• ลำดับเรื่อง: ${note.en.arc}` : '',
        ];
        return `\n[ภาพรวมจากผู้กำกับ]\n${rows.filter(Boolean).join('\n')}`;
    }

    // ---------- ส่งต่อให้ AI ----------
    const label = item => item.val || (item.th.match(/\(([^()]+)\)\s*$/) || [])[1] || item.en;
    function buildBrief(input, options, existing = {}) {
        const u = understand(input);
        const L = lists(options);
        const T = TYPES[u.type];
        const M = MOODS[u.mood];
        const kept = keptCharacters(existing);
        const menu = (name, list) => `- ${name}: ${list.map(label).join(' | ')}`;
        const cast = kept.length
            ? `ใช้ตัวละครชุดนี้ ชื่อเดิมและลำดับเดิม: ${kept.map(c => `${c.name || 'ไม่มีชื่อ'} (${c.gender || 'ไม่ระบุเพศ'}, อายุ ${c.age || '-'})`).join(', ')}`
            : `ตัวละคร: ${CASTS[u.cast].th}`;
        const keptSc = keptScenes(existing).filter(s => s.name);
        return [
            'คุณเป็นผู้กำกับและผู้กำกับภาพมืออาชีพ ช่วยวางแผนถ่ายคลิปสั้นหนึ่งคลิปจากโจทย์นี้',
            '',
            `ไอเดีย: ${u.idea || '(คิดให้เหมาะกับประเภทวิดีโอ)'}`,
            `ประเภท: ${T.th}`,
            `อารมณ์: ${M.th}`,
            u.subject ? `สิ่งที่ต้องเด่น: ${u.subject}` : '',
            `ความยาวรวม: ไม่เกิน ${u.seconds} วินาที`,
            cast,
            keptSc.length ? `ใช้สถานที่นี้เป็นฉากแรก ๆ ตามลำดับ: ${keptSc.map(s => s.name).join(', ')}` : '',
            u.speak ? 'บทพูด: ภาษาไทย เป็นธรรมชาติ' : 'บทพูด: ไม่มี ให้ dialogue เป็น {} ทุกช็อต',
            '',
            'กติกา',
            `1. ใช้ ${u.seconds <= 8 ? '3' : u.seconds <= 10 ? '3-4' : '4-5'} ช็อต ใช้เวลาช็อตละประมาณ 2-3 วินาที`,
            '2. บทพูดแต่ละช็อตไม่เกิน 25 ตัวอักษร',
            '3. ช็อตแรกต้องทำให้คนหยุดดู ช็อตสุดท้ายต้องมีภาพจำ',
            '4. สลับขนาดภาพกว้าง กลาง ใกล้ อย่าใช้มุมเดิมติดกัน',
            '5. ช่องที่มีรายการให้เลือก ให้คัดลอกคำจากรายการมาตรงตัว ห้ามคิดคำใหม่',
            '6. detail เขียนสั้น ๆ ว่าเกิดอะไรขึ้นในภาพ',
            '7. ตอบเป็น JSON อย่างเดียว ไม่ต้องมีคำอธิบายก่อนหรือหลัง',
            '',
            'รายการให้เลือก',
            menu('lighting', L.lighting), menu('angle', L.angle), menu('transition', L.transition),
            menu('emotion', L.emotion), menu('expression', L.expression), menu('action', L.action),
            menu('gaze', L.gaze), menu('zoom', L.zoom), menu('move', L.move),
            '- gender: female | male | kathoey | tom | gay | hauk',
            '',
            'รูปแบบคำตอบ (scene และ characters ในแต่ละช็อตคือลำดับที่ เริ่มจาก 1)',
            JSON.stringify({
                vision: { style: 'แนวภาพ ภาษาอังกฤษ', pace: 'จังหวะตัดต่อ ภาษาอังกฤษ', sound: 'ดนตรีและเสียง ภาษาอังกฤษ' },
                scenes: [{ name: 'ชื่อสถานที่', lighting: label(L.lighting[1]), angle: label(L.angle[1]) }],
                characters: [{ name: 'ชื่อ', gender: 'female', age: 27, look: 'ทรงผมและเสื้อผ้า' }],
                props: [{ name: 'ของที่ต้องเห็นในภาพ' }],
                shots: [{
                    beat: 'ชื่อจังหวะ', why: 'เหตุผลสั้น ๆ', scene: 1, characters: [1], transition: label(L.transition[1]), angle: label(L.angle[1]),
                    action: label(L.solo[1]), detail: 'สิ่งที่เกิดขึ้น', emotion: label(L.emotion[0]), expression: label(L.expression[0]),
                    gaze: 'camera', zoom: 'none', move: 'steadicam_glide', dialogue: { 1: 'บทพูดของตัวละครที่ 1' },
                }],
            }, null, 1),
        ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    }

    function extractJson(text) {
        const raw = String(text || '').replace(/[\u200b\ufeff]/g, '');
        const from = raw.indexOf('{');
        const to = raw.lastIndexOf('}');
        if (from < 0) throw new Error('ไม่เจอแผนในข้อความนี้ ให้คัดลอกคำตอบของ AI มาทั้งหมด');
        if (to < from) throw new Error('คำตอบมาไม่ครบ ให้บอก AI ว่า "ตอบต่อให้จบ" แล้วคัดลอกมาใหม่');
        const body = raw.slice(from, to + 1);
        const noTrailing = s => s.replace(/,(\s*[}\]])/g, '$1');
        for (const attempt of [body, noTrailing(body), noTrailing(body.replace(/[\u201c\u201d\u201e]/g, '"'))]) {
            try { return JSON.parse(attempt); } catch (e) { /* ลองแบบถัดไป */ }
        }
        throw new Error('อ่านคำตอบไม่ได้ อาจคัดลอกมาไม่ครบ ลองกดปุ่มคัดลอกในกล่องโค้ดของ AI แล้ววางใหม่');
    }

    function parseReply(text, input, options, existing = {}) {
        const data = extractJson(text);
        const arr = v => (Array.isArray(v) ? v.filter(i => i && typeof i === 'object') : []);
        const shotsIn = arr(data.shots).slice(0, 10);
        if (!shotsIn.length) throw new Error('คำตอบนี้ไม่มีรายการช็อต ให้บอก AI ว่า "ตอบตามรูปแบบ JSON ที่ให้ไว้"');
        const u = understand(input);
        const L = lists(options);
        const T = TYPES[u.type];
        const M = MOODS[u.mood];
        let replaced = 0;
        const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9ก-๙]+/g, ' ').trim();
        const choose = (list, value, fallback, key = 'th') => {
            const v = norm(value);
            if (v) {
                const names = i => [i.val, label(i), i.en, i.th].filter(Boolean).map(norm);
                const hit = list.find(i => names(i).includes(v))
                    || (v.length >= 4 && list.find(i => names(i).some(n => n.length >= 4 && (n.includes(v) || v.includes(n)))));
                if (hit) return hit[key];
                replaced++;
            }
            return fallback;
        };

        // ตัวละคร: ชื่อตรงกับที่ผู้ใช้ใส่ไว้ = ใช้ของเดิมทั้งหมดรวมรูป
        const kept = keptCharacters(existing);
        const taken = new Set();
        const characters = arr(data.characters).slice(0, 5).map((c, i) => {
            const name = clean(c.name, 40);
            const old = kept.find(k => !taken.has(k) && k.name && k.name === name) || (kept[i] && !kept[i].name && !taken.has(kept[i]) ? kept[i] : null);
            if (old) { taken.add(old); return { ...old, id: i + 1, name: old.name || name }; }
            const gender = options.genders.includes(c.gender) ? c.gender : '';
            return newCharacter(i + 1, gender, name || `ตัวละคร ${i + 1}`, clean(c.age, 3).replace(/\D/g, ''), clean(c.look, 200));
        });
        kept.filter(k => !taken.has(k)).forEach(k => { if (characters.length < 5) characters.push({ ...k, id: characters.length + 1 }); });
        if (!characters.length) characters.push(...castCharacters(u.cast, u.type, existing));

        const scenesIn = arr(data.scenes).slice(0, 10);
        if (!scenesIn.length) scenesIn.push({ name: u.place });
        const scenes = placeScenes(scenesIn.map((s, i) => ({
            id: i + 1, name: clean(s.name, 80) || `ฉาก ${i + 1}`, imageUrl: '', fileName: '',
            lighting: choose(L.lighting, s.lighting, pick(L.lighting, M.light[i % M.light.length])),
            cameraAngle: choose(L.angle, s.angle, pick(L.angle, 'Wide Shot - WS')),
        })), existing);

        const inRange = (v, max) => (Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= max ? Number(v) : 0);
        const shots = shotsIn.map((s, i) => {
            let actors = [...new Set((Array.isArray(s.characters) ? s.characters : [s.characters]).map(n => inRange(n, characters.length)).filter(Boolean))].map(String);
            if (!actors.length) actors = ['1'];
            const angle = choose(L.angle, s.angle, scenes[0].cameraAngle);
            const dialogues = {};
            const voices = {};
            const said = s.dialogue && typeof s.dialogue === 'object' ? s.dialogue : typeof s.dialogue === 'string' ? { [actors[0]]: s.dialogue } : {};
            actors.forEach(id => {
                const c = characters[Number(id) - 1];
                dialogues[id] = u.speak ? clean(said[id] ?? said[c.name], 200) : '';
                voices[id] = voiceFor(options, c.gender, M.voice);
            });
            let action = choose(L.action, s.action, pick(L.solo, 'Standing confidently'));
            if (actors.length === 1 && L.group.some(g => g.th === action)) { action = pick(L.solo, 'Standing confidently'); replaced++; }
            const gaze = choose(L.gaze, s.gaze, 'camera', 'val');
            return {
                beat: clean(s.beat, 40) || `ช็อต ${i + 1}`, why: clean(s.why, 200), sceneId: inRange(s.scene, scenes.length) || 1,
                transition: choose(L.transition, s.transition, ''),
                row: {
                    actors, speechTiming: 'during', startingCameraAngle: angle, dialoguesByActor: dialogues, voiceByActor: voices,
                    emotion: choose(L.emotion, s.emotion, pick(L.emotion, M.emo)), expression: choose(L.expression, s.expression, pick(L.expression, M.exp)),
                    action, gaze: gaze === 'each_other' && actors.length === 1 ? 'away' : gaze,
                    customAction: clean(s.detail, 200), targetChar: 'none',
                    cameraFocus: isCloseAngle(angle) && !isPairAngle(angle) ? 'selected_faces' : 'none',
                    cameraZoom: choose(L.zoom, s.zoom, 'none', 'val'), cameraMove: choose(L.move, s.move, 'none', 'val'),
                },
            };
        });

        const v = data.vision && typeof data.vision === 'object' ? data.vision : {};
        const props = placeProps(arr(data.props).map(p => ({ name: clean(p.name, 80), placement: T.prop || 'center_scene' })), existing);
        const out = finish({
            source: 'ai', scenes, characters, props, shots,
            cut: pick(L.transition, M.cut), hard: pick(L.transition, 'Hard Cut'),
            note: {
                input: { ...u, type: input.type || '', mood: input.mood || '' }, planName: 'จาก AI ของคุณ', typeTh: T.th, moodTh: M.th,
                en: {
                    genre: T.genre, idea: u.idea, look: clean(v.style, 300) || M.look, pace: clean(v.pace, 300) || M.pace, sound: clean(v.sound, 300) || M.sound,
                    arc: shots.map(s => s.beat).join(' → '),
                },
                th: { look: clean(v.style, 300) || M.lookTh, sound: clean(v.sound, 300) || M.soundTh },
            },
        });
        out.replaced = replaced;
        return out;
    }

    const api = { TYPES, MOODS, CASTS, SECONDS, understand, direct, buildBrief, parseReply, visionEn, visionTh,
        kit: { clean, extractJson, label, pick, flat, voiceFor, namedSubject, NAMES, MOOD_WORDS } };      // ใช้ต่อใน director-tabs.js
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.Director = api;
})(typeof window !== 'undefined' ? window : globalThis);
