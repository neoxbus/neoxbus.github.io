// =====================================================================
// director-omni.js — ข้อมูลผู้กำกับของแท็บลุคบุ๊ก & สัตว์ (v2)
// แท็บนี้ยาวไม่เกิน 10 วินาที 4 เหตุการณ์ และใช้สถานที่เดียวต่อคลิป
// ถ้าไม่ได้ใส่รูปฉาก prompt เดิมจะสั่งเป็นสตูดิโอ จึงเปลี่ยนคำตรงนั้นเป็นสถานที่ในไอเดีย (ดู place)
// =====================================================================
(function (root) {
    const node = typeof require !== 'undefined';
    const Director = node ? require('./director.js') : root.Director;
    const { makeDirector } = node ? require('./director-tabs.js') : root.DirectorTabs;
    const K = Director.kit;
    const base = Director.MOODS;

    const MOODS = {
        fun: { ...base.fun, light: 'soft_daylight_blend', atmo: 'bright_lively', emo: 'Joyful', exp: 'Warm Friendly', voice: 'Playful', cut: 'Hard Cut' },
        warm: { ...base.warm, light: 'morning_sunlight', atmo: 'warm_cozy', emo: 'Joyful', exp: 'Warm Friendly', voice: 'Soft, Warm', cut: 'Cross Dissolve' },
        luxury: { ...base.luxury, light: 'high_fashion_contrast', atmo: 'luxury_editorial', emo: 'Confident', exp: 'Subtle Confident', voice: 'Calm, Steady', cut: 'Hard Cut' },
        calm: { ...base.calm, light: 'window_side_light', atmo: 'calm_minimalist', emo: 'Neutral', exp: 'Calm Poised', voice: 'Calm, Steady', cut: 'Match Cut' },
        romance: { ...base.romance, light: 'golden_hour', atmo: 'romantic_dreamy', emo: 'Soft / Sweet', exp: 'Warm Friendly', voice: 'Soft, Warm', cut: 'Cross Dissolve' },
        touching: { ...base.touching, light: 'window_side_light', atmo: 'dramatic_emotional', emo: 'Encouraged', exp: 'Deeply Touched', voice: 'Dramatic, Sincere', cut: 'Cross Dissolve' },
        thrill: { ...base.thrill, light: 'editorial_rim_light', atmo: 'energetic_dynamic', emo: 'Excited', exp: 'Focused Alert', voice: 'Ecstatic', cut: 'Whip Pan' },
        mystery: { ...base.mystery, light: 'cool_moonlight_tint', atmo: 'mysterious_cinematic', emo: 'Thoughtful', exp: 'Thoughtful & Curious', voice: 'Delicate Quiet', cut: 'Fade to Black' },
    };
    // น้ำเสียงต้องเข้ากับสีหน้า (prompt ของแท็บนี้สั่งไว้)
    const VOICE_BY_EXP = { 'Warm Friendly': 'Soft, Warm', Ecstatic: 'Ecstatic', Laughing: 'Ecstatic', 'Wide-Eyed': 'Ecstatic', 'Playful Wink': 'Playful', 'Deeply Touched': 'Dramatic, Sincere', 'Thoughtful & Curious': 'Thoughtful & Curious', Sleepy: 'Sleepy' };

    const STUDIO = { th: 'สตูดิโอฉากเรียบ', en: 'a clean, professionally lit studio with a seamless backdrop', studio: true };
    const PLACES = [
        [/สตูดิโอ/, STUDIO.th, STUDIO.en], [/กาแฟ|คาเฟ่/, 'คาเฟ่แสงธรรมชาติ', 'a sunlit cafe with wooden tables and plants'],
        [/ทะเล|ชายหาด/, 'ชายหาด', 'a quiet sandy beach with gentle waves'], [/ภูเขา|ดอย|แคมป์/, 'จุดชมวิวบนภูเขา', 'a grassy mountain viewpoint'],
        [/สวนสาธารณะ|ในสวน|สนามหญ้า/, 'สวนสาธารณะ', 'a green public park with a walking path'], [/ป่า(?!ก)/, 'ทางเดินในป่า', 'a forest trail with soft light through the trees'],
        [/ถนน|สตรีท|ในเมือง/, 'ถนนในเมือง', 'a clean city street with shopfronts'], [/ห้องนอน/, 'ห้องนอน', 'a tidy bedroom with soft bedding'],
        [/ทุ่ง/, 'ทุ่งหญ้า', 'an open meadow with tall grass'], [/ในบ้าน|ที่บ้าน|ห้องนั่งเล่น|โซฟา/, 'ห้องนั่งเล่น', 'a cozy living room with a sofa and a rug'], [/รันเวย์|แคตวอล์ก/, 'รันเวย์', 'a minimal fashion runway with a clean backdrop'],
        [/หน้าร้าน|ในร้าน|บูติก/, 'ร้านบูติก', 'a bright boutique shop interior'], [/ดาดฟ้า/, 'ดาดฟ้าตึก', 'a city rooftop terrace'],
    ];

    // สัตว์ที่อ่านจากไอเดีย: [คำ, กลุ่ม, ชื่อพันธุ์ที่ใส่ใน prompt] พันธุ์เฉพาะมาก่อน
    const ANIMALS = [
        [/คอร์กี้/, 'dog', 'สุนัขเวลช์คอร์กี้'], [/โกลเด้น/, 'dog', 'สุนัขโกลเด้นรีทรีฟเวอร์'], [/ชิบะ/, 'dog', 'สุนัขชิบะอินุ'], [/ปอม/, 'dog', 'สุนัขปอมเมอเรเนียน'],
        [/ไซบีเรียน|ฮัสกี้/, 'dog', 'สุนัขไซบีเรียนฮัสกี้'], [/พุดเดิ้ล/, 'dog', 'สุนัขพุดเดิ้ล'], [/เปอร์เซีย/, 'cat', 'แมวเปอร์เซีย'], [/สกอตติช|หูพับ/, 'cat', 'แมวสกอตติชโฟลด์'],
        [/วิเชียรมาศ/, 'cat', 'แมววิเชียรมาศ'], [/แมวส้ม/, 'cat', 'แมวส้มขนสั้น'], [/(?<!แ)แมว(?!น้ำ)|เหมียว/, 'cat', 'แมวขนสั้นสีเทา'], [/กระต่าย/, 'rabbit', 'กระต่ายหูตั้งขนนุ่ม'],
        [/(?<!หมอ|หมา)นกแก้ว/, 'bird', 'นกแก้วมาคอว์'], [/ม้า(?!นั่ง)/, 'horse', 'ม้าสีน้ำตาลแผงคอเรียบ'], [/สุนัข|(?<!แ)หมา(?!ย|ก|ะ|ด)|น้องหมา|ตูบ/, 'dog', 'สุนัขโกลเด้นรีทรีฟเวอร์'],
    ];
    const PET_WORD = /สัตว์เลี้ยง|เพื่อนสี่ขา/;
    const PETS = {
        dog: { names: [['ถุงทอง', '3 ปี'], ['ข้าวปั้น', '2 ปี']], wear: 'ปลอกคอผ้าสีเรียบ', note: 'ขี้เล่น ชอบมองหน้าเจ้าของ', species: 'สุนัขโกลเด้นรีทรีฟเวอร์' },
        cat: { names: [['โมจิ', '2 ปี'], ['งาดำ', '4 ปี']], wear: 'โบว์คอเส้นเล็ก', note: 'นิ่ง มั่นใจ ขี้สงสัย', species: 'แมวขนสั้นสีเทา' },
        rabbit: { names: [['ปุยฝ้าย', '1 ปี'], ['บัตเตอร์', '2 ปี']], wear: 'โบว์คอเส้นเล็ก', note: 'ขี้ตกใจแต่ช่างสำรวจ', species: 'กระต่ายหูตั้งขนนุ่ม' },
        bird: { names: [['มะนาว', '4 ปี'], ['สายรุ้ง', '3 ปี']], wear: '', note: 'ฉลาด ชอบเอียงคอ', species: 'นกแก้วมาคอว์' },
        horse: { names: [['สายลม', '6 ปี'], ['ทองเอก', '8 ปี']], wear: 'บังเหียนหนังสีน้ำตาล', note: 'สง่า ใจเย็น', species: 'ม้าสีน้ำตาลแผงคอเรียบ' },
    };

    // ช็อต: ang มุมกล้อง · cam ซูมหรือการเคลื่อน · act ท่าคน · pact ท่าสัตว์ · gact ท่าร่วมของคน
    // do สั้น ๆ เพราะทุกตัวอักษรกินเวลาใน 10 วินาที
    const TYPES = {
        runway: {
            th: 'เดินแบบ ลุคบุ๊ก', icon: '👗', mood: 'luxury', place: STUDIO, cast: 'f', genre: 'fashion lookbook', x: 'ชุดใหม่',
            wear: ['โค้ตยาวสีครีม กางเกงขาตรง', 'สูทลำลองสีเทาอ่อน เสื้อยืดขาว', 'เดรสยาวสีพื้นทรงเรียบ'],
            plans: [
                { name: 'เดินเข้ามา แล้วหยุดโลก', shots: [
                    { b: 'เปิดตัว', p: 1, who: 'all', ang: 'Full Body Shot', cam: ['leading_shot', 'steadicam_glide'], act: 'runway stride', gact: 'เดินเคียงข้างกัน', pact: 'Graceful natural', gaze: 'camera', do: 'ก้าวออกจากเงามืด', why: 'เห็นชุดทั้งตัวและท่าเดินตั้งแต่แรก' },
                    { b: 'หมุนโชว์ชุด', p: 2, who: 'a', ang: 'Medium Wide', cam: ['orbit_90', 'orbit_180'], act: 'Turning gracefully', pact: 'Poised natural', gaze: 'away', do: 'ชายผ้าพลิ้วตามตัว', say: 'พบกับ{x}', why: 'หมุนครั้งเดียวเห็นทุกด้าน' },
                    { b: 'เนื้อผ้า', p: 3, who: 'a', ang: 'Macro Texture', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Adjusting collar', pact: 'gentle fur shake', gaze: 'down', do: 'มือไล้ขอบแขนเสื้อ', why: 'ภาพใกล้บอกคุณภาพงานตัดเย็บ' },
                    { b: 'ภาพปก', p: 1, who: 'all', ang: ['Low Angle', 'Three-Quarter 45'], cam: ['dolly_out', 'slow_zoom_out'], act: 'magazine pose', gact: 'ยืนโพสท่าคู่', pact: 'Poised natural', gaze: 'camera', do: 'หยุดนิ่งสบตากล้อง', why: 'ปิดด้วยภาพที่ใช้เป็นปกได้' },
                ] },
                { name: 'เริ่มจากรายละเอียด', shots: [
                    { b: 'ใบ้ก่อน', p: 1, who: 'a', ang: 'Macro Texture', cam: ['tilt_up', 'pan_right_15'], act: 'Adjusting collar', pact: 'gentle fur shake', gaze: 'down', do: 'เห็นแค่ผ้ากับมือ', why: 'ให้สงสัยก่อนเห็นทั้งชุด' },
                    { b: 'เฉลยทั้งลุค', p: 1, who: 'a', ang: 'Full Body Shot', cam: ['dolly_out', 'slow_zoom_out'], act: 'elegant fashion pose', pact: 'Poised natural', gaze: 'camera', do: 'แสงสว่างขึ้นทั้งตัว', say: 'นี่แหละ {x}', why: 'ความต่างของขนาดภาพทำให้น่าจำ' },
                    { b: 'ขยับให้ดู', p: 3, who: 'all', ang: 'Side Profile', cam: ['tracking_side', 'steadicam_glide'], act: 'slowly and gracefully', gact: 'เดินเคียงข้างกัน', pact: 'Graceful natural', gaze: 'forward_torso', do: 'เดินผ่านหน้ากล้อง', why: 'เห็นทรงชุดตอนเคลื่อนไหว' },
                    { b: 'หันกลับ', p: 2, who: 'all', ang: ['Medium Close-Up', 'Medium Shot - MS'], cam: ['dolly_in', 'smooth_zoom_in'], act: 'Looking back over', gact: 'ยืนโพสท่าคู่', pact: 'head tilt', gaze: 'camera', do: 'เหลียวกลับมายิ้มมุมปาก', why: 'ทิ้งท้ายด้วยสายตา' },
                ] },
            ],
        },
        pet: {
            th: 'สัตว์เลี้ยงเป็นดารา', icon: '🐾', mood: 'fun', place: { th: 'ห้องนั่งเล่น', en: 'a cozy living room with a sofa and a rug' }, cast: 'p', needs: ['pet'], genre: 'pet character short', x: 'น้อง',
            wear: ['เสื้อยืดสีขาว กางเกงยีนส์', 'เสื้อเชิ้ตลายทาง', 'เสื้อไหมพรมสีอ่อน'],
            plans: [
                { name: 'ดาราประจำบ้าน', shots: [
                    { b: 'เปิดตัวดารา', p: 1, who: 'pet', ang: 'Low Pet', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Sitting gracefully', pact: 'alert ears', gaze: 'camera', do: '{pet}มองกล้องนิ่ง ๆ', why: 'กล้องระดับสายตาสัตว์ทำให้รู้สึกใกล้ชิด' },
                    { b: 'เดินอวดตัว', p: 3, who: 'pet', ang: 'Full Body Shot', cam: ['tracking_side', 'leading_shot'], act: 'slowly and gracefully', pact: 'animal trot', gaze: 'forward_torso', do: '{pet}เดินอวดตัวอย่างมั่นใจ', why: 'โชว์บุคลิกด้วยการเดิน' },
                    { b: 'ท่าน่ารัก', p: 2, who: 'pet', ang: 'Close-Up - CU', cam: ['smooth_zoom_in', 'dolly_in'], act: 'Nodding warmly', pact: 'head tilt', pexp: 'Thoughtful & Curious', gaze: 'camera', do: '{pet}เอียงคอสงสัย', why: 'ช็อตที่คนอยากกดแชร์' },
                    { b: 'ปิดท้าย', p: 1, who: 'all', ang: ['Medium Shot - MS', 'High Angle'], pair: 'Two-Shot', cam: ['slow_zoom_out', 'dolly_out'], act: 'Waving hands', gact: 'ลูบหัว', pact: 'sleepy relaxed', gaze: 'each_other', do: 'ลูบหัว{pet}เบา ๆ', say: 'เก่งมาก', alone: { do: '{pet}ทิ้งตัวนอนพัก', gaze: 'down' }, why: 'จบด้วยความอบอุ่น' },
                ] },
                { name: 'ภารกิจลับของน้อง', shots: [
                    { b: 'ได้ยินเสียง', p: 1, who: 'pet', ang: 'Close-Up - CU', cam: ['fast_zoom_in', 'smooth_zoom_in'], act: 'Nodding warmly', pact: 'alert ears', pexp: 'Wide-Eyed', gaze: 'auto_look_around', do: '{pet}หูตั้งทันที', why: 'เปิดด้วยปฏิกิริยาที่อยากรู้ต่อ' },
                    { b: 'ออกสำรวจ', p: 2, who: 'pet', ang: 'Low-Slung', cam: ['tracking_side', 'steadicam_glide'], act: 'slowly and gracefully', pact: 'Graceful natural', gaze: 'forward_torso', do: '{pet}ย่องไปช้า ๆ', why: 'กล้องต่ำให้เห็นโลกแบบน้อง' },
                    { b: 'เจอตัวการ', p: 3, who: 'pet', ang: 'Medium Shot - MS', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Nodding warmly', pact: 'head tilt', pexp: 'Thoughtful & Curious', gaze: 'down', do: 'เจอลูกบอลกลิ้งออกมา', why: 'เฉลยแบบขำ ๆ' },
                    { b: 'ชนะแล้ว', p: 1, who: 'all', ang: ['Full Body Shot', 'Low Pet'], pair: 'Two-Shot', cam: ['slow_zoom_out', 'dolly_out'], act: 'Clapping hands', gact: 'ลูบหัว', pact: 'Poised natural', gaze: 'each_other', do: '{pet}ยืนภูมิใจข้างลูกบอล', say: 'จับได้แล้ว', alone: { gaze: 'camera' }, why: 'ภาพจำคือท่าภูมิใจ' },
                ] },
            ],
        },
        duo: {
            th: 'แฟชั่นคู่สัตว์เลี้ยง', icon: '🦮', mood: 'fun', place: { th: 'สวนสาธารณะ', en: 'a green public park with a walking path' }, cast: 'fp', needs: ['human', 'pet'], genre: 'matching fashion with a pet', x: 'ชุดคู่',
            wear: ['แจ็กเก็ตยีนส์ เสื้อยืดขาว', 'เสื้อเชิ้ตผ้าลินิน กางเกงสีกากี', 'เดรสผ้าฝ้ายสีอ่อน'],
            plans: [
                { name: 'เดินเล่นด้วยกัน', shots: [
                    { b: 'เดินมาพร้อมกัน', p: 1, who: 'all', ang: 'Full Body Shot', cam: ['leading_shot', 'tracking_side'], act: 'runway stride', gact: 'เดินเคียงข้างกัน', pact: 'animal trot', gaze: 'forward_torso', do: 'ก้าวพร้อมกับ{pet}', say: 'ไปเที่ยวกัน', why: 'เห็นชุดทั้งคู่ตั้งแต่แรก' },
                    { b: 'สบตากัน', p: 2, who: 'all', ang: 'Two-Shot', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Sitting gracefully', gact: 'ลูบหัว', pact: 'head tilt', gaze: 'each_other', do: 'ย่อตัวลงหา{pet}', why: 'ความผูกพันขายได้มากกว่าชุด' },
                    { b: 'ดูใกล้ ๆ', p: 3, who: 'pet', ang: 'Macro Texture', cam: ['pan_left_15', 'smooth_zoom_in'], act: 'Adjusting collar', pact: 'alert ears', gaze: 'left', do: 'เห็นเนื้อผ้ากับขนนุ่ม', why: 'โชว์รายละเอียดชุดของน้อง' },
                    { b: 'ภาพคู่', p: 1, who: 'all', ang: ['Two-Shot', 'Medium Wide'], cam: ['slow_zoom_out', 'dolly_out'], act: 'magazine pose', gact: 'ยืนโพสท่าคู่', pact: 'Poised natural', gaze: 'camera', do: 'ยืนคู่กันหันหน้าเข้ากล้อง', say: 'เข้าคู่กันเลย', why: 'ภาพปิดที่แชร์ต่อได้' },
                ] },
                { name: 'ใครแต่งตัวช้ากว่ากัน', shots: [
                    { b: 'แต่งตัว', p: 1, who: 'a', ang: 'Medium Shot - MS', cam: ['dolly_in', 'steadicam_glide'], act: 'Adjusting collar', pact: 'Poised natural', gaze: 'down', do: 'จัดปกเสื้อหน้ากระจก', say: 'รอแป๊บนะ', why: 'เปิดด้วยเรื่องที่ทุกคนเคยเจอ' },
                    { b: 'รอนานแล้ว', p: 2, who: 'pet', ang: 'Close-Up - CU', cam: ['smooth_zoom_in', 'dolly_in'], act: 'Sitting gracefully', pact: 'sleepy relaxed', pexp: 'Sleepy', gaze: 'left', do: '{pet}นอนรอตาปรือ', why: 'มุกอยู่ที่สีหน้าของน้อง' },
                    { b: 'พร้อมแล้ว', p: 3, who: 'all', ang: 'Low Pet', cam: ['tracking_side', 'leading_shot'], act: 'runway stride', gact: 'เดินเคียงข้างกัน', pact: 'animal trot', gaze: 'forward_torso', do: 'เดินออกประตูพร้อมกัน', why: 'เปลี่ยนจังหวะให้สนุก' },
                    { b: 'ภาพคู่', p: 1, who: 'all', ang: ['Two-Shot', 'Three-Quarter 45'], cam: ['slow_zoom_out', 'dolly_out'], act: 'magazine pose', gact: 'ลูบหัว', pact: 'Poised natural', gaze: 'camera', do: 'โพสคู่ชุดเข้ากัน', say: 'ไปกันเลย', why: 'เฉลยว่าแต่งตัวเข้าคู่กัน' },
                ] },
            ],
        },
        sell: {
            th: 'ขายสินค้า', icon: '🛍️', mood: 'fun', place: STUDIO, cast: 'f', genre: 'product promotion', x: 'สินค้า', usesProp: true,
            wear: ['เสื้อเชิ้ตสีอ่อน กางเกงผ้าเรียบ', 'เสื้อโปโลสีพื้น', 'เสื้อยืดสีพื้น กางเกงยีนส์'],
            plans: [
                { name: 'เห็นของ เห็นผล', shots: [
                    { b: 'ชูของ', p: 1, who: 'a', ang: 'Medium Close-Up', cam: ['fast_zoom_in', 'dolly_in'], act: 'elegant fashion pose', pact: 'alert ears', gaze: 'camera', do: 'ชู{x}เข้าหากล้อง', say: 'ต้องลองตัวนี้', why: 'เห็นสินค้าตั้งแต่วินาทีแรก' },
                    { b: 'ดูใกล้ ๆ', p: 2, who: 'a', ang: 'Macro Texture', cam: ['orbit_90', 'pan_right_15'], act: 'Adjusting collar', pact: 'Poised natural', gaze: 'down', do: 'หมุน{x}ให้เห็นรายละเอียด', why: 'ภาพใกล้ตอบคำถามแทนคำพูด' },
                    { b: 'ใช้จริง', p: 3, who: 'all', ang: 'Medium Shot - MS', pair: 'Two-Shot', cam: ['steadicam_glide', 'tracking_side'], act: 'Nodding warmly', gact: 'ชี้ชวนดู', pact: 'head tilt', gaze: 'down', do: 'ลองใช้{x}แล้วยิ้ม', say: 'ใช้ง่ายมาก', why: 'ให้เห็นผลลัพธ์' },
                    { b: 'ชวนซื้อ', p: 1, who: 'all', ang: ['Medium Shot - MS', 'Eye-Level'], pair: 'Two-Shot', cam: ['slow_zoom_out', 'dolly_out'], act: 'thumbs up', gact: 'ไฮไฟว์', pact: 'Poised natural', gaze: 'camera', do: 'ถือ{x}ไว้ข้างตัว', say: 'กดสั่งได้เลย', why: 'ปิดด้วยสิ่งที่อยากให้ทำ' },
                ] },
                { name: 'ก่อนกับหลัง', shots: [
                    { b: 'ปัญหา', p: 1, who: 'a', ang: 'Medium Shot - MS', cam: ['dolly_in', 'smooth_zoom_in'], act: 'wiping brow', pact: 'sleepy relaxed', exp: 'Tired', emo: 'Tired', gaze: 'down', do: 'ถอนหายใจเบา ๆ', say: 'เหนื่อยจัง', why: 'เริ่มจากปัญหาที่คนดูมี' },
                    { b: 'ตัวช่วยมา', p: 1, who: 'a', ang: 'Close-Up - CU', cam: ['fast_zoom_in', 'dolly_in'], act: 'Nodding warmly', pact: 'alert ears', exp: 'Wide-Eyed', gaze: 'down', do: 'หยิบ{x}ขึ้นมา', why: 'สินค้าเข้ามาตอนคนอยากรู้คำตอบ' },
                    { b: 'เปลี่ยนไปเลย', p: 2, who: 'all', ang: 'Full Body Shot', cam: ['leading_shot', 'orbit_90'], act: 'Clapping hands', gact: 'ไฮไฟว์', pact: 'animal trot', exp: 'Ecstatic', gaze: 'camera', do: 'ท่าทางสดชื่นขึ้นทันที', say: 'ดีขึ้นเยอะ', why: 'ความต่างชัดทำให้เชื่อ' },
                    { b: 'ชวนซื้อ', p: 1, who: 'all', ang: ['Medium Close-Up', 'Medium Shot - MS'], pair: 'Two-Shot', cam: ['slow_zoom_out', 'dolly_out'], act: 'thumbs up', gact: 'ยืนโพสท่าคู่', pact: 'Poised natural', gaze: 'camera', do: 'ยื่น{x}ให้กล้อง', say: 'ลองดูนะ', why: 'ชวนสั้น ๆ ไม่ยัดเยียด' },
                ] },
            ],
        },
        behind: {
            th: 'เบื้องหลังถ่ายแบบ', icon: '🎥', mood: 'fun', place: { th: 'สตูดิโอถ่ายภาพ มีไฟและฉากผ้า', en: 'a photo studio with softboxes and a paper backdrop' }, cast: 'fm', genre: 'behind the scenes of a fashion shoot', x: 'ชุดใหม่',
            wear: ['สูทลำลองสีสด เสื้อยืดขาว', 'เสื้อแจ็กเก็ตหนัง กางเกงสีดำ', 'เดรสสีพื้นทรงเรียบ'],
            plans: [
                { name: 'ก่อนช่างภาพกดชัตเตอร์', shots: [
                    { b: 'วุ่นหลังฉาก', p: 1, who: 'all', ang: 'Medium Wide', cam: ['steadicam_glide', 'pan_right_30'], act: 'Adjusting collar', gact: 'ช่วยจัดแต่งปกเสื้อ', pact: 'gentle fur shake', gaze: 'each_other', alone: { gaze: 'down' }, do: 'จัดชุดก่อนเข้าฉาก', say: 'พร้อมไหม', re: 'พร้อมมาก', why: 'คนชอบเห็นสิ่งที่ปกติไม่ได้เห็น' },
                    { b: 'หลุดขำ', p: 3, who: 'all', ang: 'Medium Shot - MS', pair: 'Two-Shot', cam: ['smooth_zoom_in', 'dolly_in'], act: 'Flipping hair', gact: 'หัวเราะร่วมกัน', pact: 'head tilt', exp: 'Laughing', gaze: 'each_other', alone: { gaze: 'camera' }, do: 'หลุดหัวเราะกลางท่าโพส', why: 'ความเป็นธรรมชาติทำให้น่าติดตาม' },
                    { b: 'เข้าโหมดมือโปร', p: 2, who: 'a', ang: 'Full Body Shot', cam: ['orbit_90', 'leading_shot'], act: 'elegant fashion pose', pact: 'Poised natural', exp: 'Focused Alert', gaze: 'camera', do: 'สีหน้าเปลี่ยนทันที', why: 'ความต่างจากช็อตก่อนคือจุดว้าว' },
                    { b: 'ภาพที่ได้', p: 1, who: 'all', ang: ['Three-Quarter 45', 'Low Angle'], cam: ['dolly_out', 'slow_zoom_out'], act: 'magazine pose', gact: 'ยืนโพสท่าคู่', pact: 'Poised natural', trans: 'Studio Flash', gaze: 'camera', do: 'แสงแฟลชวาบแล้วนิ่ง', why: 'จบด้วยภาพสำเร็จ' },
                ] },
                { name: 'หนึ่งวันของนายแบบนางแบบ', shots: [
                    { b: 'เดินเข้าสตูดิโอ', p: 1, who: 'all', ang: 'Full Body Shot', cam: ['leading_shot', 'tracking_side'], act: 'slowly and gracefully', gact: 'เดินเคียงข้างกัน', pact: 'animal trot', gaze: 'auto_look_around', do: 'เดินผ่านไฟสตูดิโอ', say: 'วันนี้ถ่าย{x}', why: 'พาคนดูเข้าไปด้วยกัน' },
                    { b: 'ลองท่า', p: 2, who: 'a', ang: 'Medium Wide', cam: ['orbit_90', 'steadicam_glide'], act: 'Hands on hips', pact: 'Poised natural', gaze: 'camera', do: 'เปลี่ยนท่าตามจังหวะเพลง', why: 'เห็นหลายท่าในช็อตเดียว' },
                    { b: 'ดูรูป', p: 3, who: 'all', ang: 'Over-the-Shoulder', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Nodding warmly', gact: 'ชี้ชวนดู', pact: 'head tilt', exp: 'Ecstatic', gaze: 'down', do: 'มองจอแล้วตาโต', say: 'สวยมาก', alone: { ang: 'Medium Close-Up' }, why: 'ปฏิกิริยาจริงสร้างความเชื่อ' },
                    { b: 'ปิดกอง', p: 1, who: 'all', ang: ['Wide Shot - WS', 'Medium Wide'], cam: ['slow_zoom_out', 'dolly_out'], act: 'Waving hands', gact: 'ไฮไฟว์', pact: 'Poised natural', gaze: 'camera', do: 'โบกมือลากล้อง', say: 'เจอกันใหม่นะ', why: 'ปิดแบบเป็นกันเอง' },
                ] },
            ],
        },
        story: {
            th: 'เรื่องสั้นคนกับสัตว์', icon: '🎬', mood: 'warm', place: { th: 'ห้องนั่งเล่น', en: 'a cozy living room with a sofa and a rug' }, cast: 'fp', needs: ['human', 'pet'], genre: 'short story about a person and an animal', x: 'ของเล่นชิ้นโปรด', needsAi: true,
            wear: ['เสื้อไหมพรมสีอ่อน กางเกงผ้า', 'เสื้อเชิ้ตพับแขน กางเกงยีนส์', 'เสื้อยืดสีพื้น'],
            plans: [
                { name: 'วันที่เหนื่อยที่สุด', shots: [
                    { b: 'กลับถึงบ้าน', p: 1, who: 'a', ang: 'Medium Shot - MS', cam: ['dolly_in', 'smooth_zoom_in'], act: 'wiping brow', pact: 'sleepy relaxed', exp: 'Tired', emo: 'Tired', gaze: 'down', do: 'ทรุดนั่งลงเงียบ ๆ', say: 'วันนี้เหนื่อยจัง', why: 'คนดูเข้าใจความรู้สึกทันที' },
                    { b: 'มีคนรออยู่', p: 2, who: 'pet', ang: 'Low Pet', cam: ['tracking_side', 'dolly_in'], act: 'slowly and gracefully', pact: 'Graceful natural', gaze: 'each_other', do: '{pet}เดินเข้ามาหา', why: 'เปลี่ยนมาที่ตัวละครที่ช่วยได้' },
                    { b: 'วางคางบนตัก', p: 3, who: 'all', ang: 'Two-Shot', cam: ['smooth_zoom_in', 'dolly_in'], act: 'Nodding warmly', gact: 'ลูบหัว', pact: 'sleepy relaxed', exp: 'Deeply Touched', gaze: 'each_other', do: '{pet}วางคางบนตัก', why: 'จุดที่ใจอ่อน' },
                    { b: 'ยิ้มได้แล้ว', p: 1, who: 'all', ang: ['Medium Wide', 'Two-Shot'], cam: ['slow_zoom_out', 'dolly_out'], act: 'Nodding warmly', gact: 'ลูบหัว', pact: 'Poised natural', gaze: 'each_other', do: 'กอด{pet}แล้วยิ้ม', say: 'ขอบใจนะ', why: 'จบด้วยความอบอุ่น' },
                ] },
                { name: 'วันแรกที่เจอกัน', shots: [
                    { b: 'สบตาครั้งแรก', p: 1, who: 'pet', ang: 'Close-Up - CU', cam: ['dolly_in', 'smooth_zoom_in'], act: 'Nodding warmly', pact: 'alert ears', pexp: 'Wide-Eyed', gaze: 'camera', do: '{pet}มองอย่างระวัง', why: 'เริ่มจากสายตาของสัตว์' },
                    { b: 'ยื่นมือให้', p: 2, who: 'a', ang: 'Medium Shot - MS', cam: ['steadicam_glide', 'dolly_in'], act: 'Sitting gracefully', pact: 'head tilt', gaze: 'down', do: 'ย่อตัว ยื่นมือช้า ๆ', say: 'ไม่ต้องกลัวนะ', why: 'การกระทำเล็กที่บอกนิสัย' },
                    { b: 'ไว้ใจ', p: 3, who: 'all', ang: 'Two-Shot', cam: ['smooth_zoom_in', 'dolly_in'], act: 'Nodding warmly', gact: 'ลูบหัว', pact: 'Graceful natural', exp: 'Deeply Touched', gaze: 'each_other', do: '{pet}ก้าวเข้ามาดมมือ', why: 'จุดเปลี่ยนของเรื่อง' },
                    { b: 'เพื่อนใหม่', p: 1, who: 'all', ang: ['Back / Rear', 'Two-Shot'], cam: ['slow_zoom_out', 'dolly_out'], act: 'slowly and gracefully', gact: 'เดินเคียงข้างกัน', pact: 'animal trot', gaze: 'forward_torso', do: 'เดินไปด้วยกัน', say: 'กลับบ้านกัน', why: 'ปิดด้วยภาพเดินไปด้วยกัน' },
                ] },
            ],
        },
    };

    const TYPE_WORDS = [
        ['behind', /เบื้องหลัง|หลังกอง|ปิดกอง/],
        ['sell', /ขาย|โปรโมต|โปรโมท|โฆษณา|ลดราคา|รีวิว|ร้าน/],
        ['duo', /ชุดคู่|แต่งตัวคู่|เข้าคู่|เดินแบบกับ|ใส่ชุดคู่|แฟชั่นกับ/],
        ['story', /คิดถึง|วันแรกที่|เก็บมาเลี้ยง|รับเลี้ยง|เจอกัน|เหนื่อย|ให้กำลังใจ|ความรัก|เรื่องราว/],
    ];
    const CASTS = {
        f: { th: '1 คน · หญิง', list: ['female'] }, m: { th: '1 คน · ชาย', list: ['male'] },
        fm: { th: '2 คน · หญิงกับชาย', list: ['female', 'male'] }, ff: { th: '2 คน · หญิงทั้งคู่', list: ['female', 'female'] },
        fp: { th: 'หญิงกับสัตว์เลี้ยง', list: ['female', 'pet'] }, mp: { th: 'ชายกับสัตว์เลี้ยง', list: ['male', 'pet'] },
        p: { th: 'สัตว์ 1 ตัว', list: ['pet'] }, pp: { th: 'สัตว์ 2 ตัว', list: ['pet', 'pet'] },
    };
    const AUTO_NAMES = new Set([...Object.values(K.NAMES).flat(), ...Object.values(PETS).flatMap(p => p.names)].map(([n]) => n));
    const AUTO_NOTES = new Set(['มั่นใจ ยิ้มง่าย', 'สุขุม อบอุ่น', ...Object.values(PETS).map(p => p.note)]);
    const AUTO_WEAR = new Set([...Object.values(TYPES).flatMap(t => t.wear), ...Object.values(PETS).map(p => p.wear)]);

    const blank = { id: 0, charType: 'human', species: '', name: '', gender: '', age: '', height: '', imageUrl: '', fileName: '', outfitImageUrl: '', outfitFileName: '', bodysuitImageUrl: '', bodysuitFileName: '', customOutfitCommand: '', notes: '' };
    const human = (gender, name, age, wear) => ({ ...blank, name, gender, age, customOutfitCommand: wear, notes: gender === 'male' ? 'สุขุม อบอุ่น' : 'มั่นใจ ยิ้มง่าย' });
    const isAnimal = ch => ch.charType === 'animal';
    const isPairAngle = th => /Two-Shot|Three-Shot|Over-the-Shoulder/.test(th);

    const C = {
        seconds: [8, 10], types: TYPES, defaultType: 'runway', typeWords: TYPE_WORDS, moods: MOODS, moodWords: K.MOOD_WORDS, places: PLACES, casts: CASTS,
        maxRows: 4, maxLine: 20, maxDetail: 25, onePlace: true,
        most: s => (s <= 8 ? 3 : 4),
        kind: c => (c.kind ? (c.kind === 'pet' ? 'animal' : c.kind) : isAnimal(c) ? 'animal' : ['male', 'tom', 'gay'].includes(c.gender) ? 'male' : 'female'),
        kept: ex => (ex.characters || []).filter(c => c.imageUrl || c.outfitImageUrl || c.bodysuitImageUrl
            || ((c.name || c.species) && !(AUTO_NAMES.has(c.name) && AUTO_NOTES.has(c.notes) && AUTO_WEAR.has(c.customOutfitCommand)))),
        describe: c => (isAnimal(c) ? `สัตว์ ${c.species || ''}`.trim() : `คน ${c.gender || 'ไม่ระบุเพศ'}, อายุ ${c.age || '-'}`),
        settle(u) {
            const hit = ANIMALS.find(([re]) => re.test(u.idea));
            u.animal = hit ? { group: hit[1], species: hit[2] } : PET_WORD.test(u.idea) ? { group: 'dog', species: PETS.dog.species } : null;
            return u;
        },
        // ประเภทที่ต้องมีสัตว์หรือคน จะเติมให้ครบแม้เลือกจำนวนไว้แบบอื่น
        castList(u) {
            const list = [...CASTS[u.cast || TYPES[u.type].cast].list];
            if (!u.cast && u.animal && !list.includes('pet') && list.length < 3) list.push('pet');
            const needs = TYPES[u.type].needs || [];
            if (needs.includes('human') && !list.some(k => k !== 'pet')) list.unshift('female');
            if (needs.includes('pet') && !list.includes('pet')) list.push('pet');
            return list;
        },
        castText: u => C.castList(u).map(k => ({ female: 'หญิง', male: 'ชาย', pet: (u.animal || PETS.dog).species }[k])).join(', '),
        missing(u, kept) {
            const needs = TYPES[u.type].needs || [];
            return [needs.includes('human') && !kept.some(k => !isAnimal(k)) && 'female', (needs.includes('pet') || u.animal) && !kept.some(isAnimal) && 'pet'].filter(Boolean);
        },
        newCharacter(kind, soFar, u, i) {
            const used = new Set(soFar.map(c => c.name));
            if (kind === 'pet') {
                const P = PETS[u.animal ? u.animal.group : 'dog'];
                const [name, age] = P.names.find(([n]) => !used.has(n)) || P.names[0];
                return { ...blank, charType: 'animal', species: u.animal ? u.animal.species : P.species, name, age, customOutfitCommand: P.wear, notes: P.note };
            }
            const [name, age] = K.NAMES[kind].find(([n]) => !used.has(n));
            return human(kind, name, age, TYPES[u.type].wear[i % 3]);
        },
        lists: o => ({
            angle: K.flat(o.cameraAngleGroups), transition: o.transitions, emotion: o.emotions, expression: o.expressions, group: K.flat(o.groupActionGroups),
            pet: o.soloActionGroups[0].items, solo: o.soloActionGroups.slice(1).flatMap(g => g.items), gaze: o.staticGazes, zoom: o.cameraZooms, move: o.cameraMoves, voice: o.voices, light: o.lights, atmo: o.atmos,
        }),
        subjectText: (u, T) => u.subject || T.x,
        camera(s, { L, M, turn, together }) {
            const cam = turn(s.cam);
            const isZoom = L.zoom.some(z => z.val === cam);
            return {
                angle: K.pick(L.angle, together && s.pair ? s.pair : turn(s.ang)), transition: s.trans ? K.pick(L.transition, s.trans) : '',
                zoom: isZoom ? cam : 'none', move: isZoom ? 'steadicam_glide' : cam,
            };
        },
        part(s, { L, M, together, actor, n }) {
            const animal = isAnimal(actor);
            const withOther = together || s.who === 'pet';
            const exp = animal ? s.pexp || 'Warm Friendly' : s.exp || M.exp;
            return {
                emotion: K.pick(L.emotion, animal ? 'Playful' : s.emo || M.emo), expression: K.pick(L.expression, exp),
                action: animal ? K.pick(L.pet, s.pact) : together && s.gact ? K.pick(L.group, s.gact) : K.pick(L.solo, s.act),
                gaze: s.gaze === 'each_other' && !withOther ? 'camera' : s.gaze === 'each_other' && !together ? 'forward_torso' : s.gaze,
                voice: K.pick(L.voice, VOICE_BY_EXP[exp] || M.voice), custom: n === 0,
            };
        },
        toRow(s, i, list, { L, M }) {
            const by = fn => Object.fromEntries(s.actors.map(id => [id, fn(s.parts[id], id)]));
            const close = /Close-Up|Shallow Depth/.test(s.angle);
            const pair = isPairAngle(s.angle);
            return {
                sceneRef: 'auto_link', transition: s.transition || K.pick(L.transition, i === 0 ? 'Hard Cut' : M.cut),
                cameraAngle: pair && s.actors.length === 1 ? K.pick(L.angle, 'Medium Shot - MS') : s.angle, seamlessMotion: true,
                actors: s.actors, speechTiming: 'during', dialoguesByActor: by((p, id) => s.dialogue[id] || ''), voiceByActor: by(p => p.voice),
                actorStates: by(p => ({ emotion: p.emotion, expression: p.expression, action: p.action, gaze: p.gaze, customAction: p.custom ? s.detail : '', targetChar: 'none' })),
                cameraFocus: /Macro/.test(s.angle) ? 'hands_action' : close ? 'selected_faces' : /Full Body/.test(s.angle) ? 'full_body' : 'none',
                cameraZoom: s.zoom, cameraMove: s.zoom !== 'none' && s.move === 'none' ? 'steadicam_glide' : s.move,
            };
        },
        state({ M, places, existing, subjectProp }) {
            const scenes = (existing.scenes || []).filter(s => s.imageUrl);
            const props = (existing.props || []).filter(p => p.imageUrl).slice(0, 10);
            if (subjectProp && props.length < 10 && !props.some(p => p.name === subjectProp)) props.push({ name: subjectProp, imageUrl: '', fileName: '', placementPreset: 'held_by_character', placementCommand: '' });
            return {
                state: {
                    sceneLighting: scenes.length ? 'original_scene' : places[0].lighting || M.light, sceneAtmosphere: places[0].atmosphere || M.atmo,
                    scenes: scenes.length ? scenes : [{ id: 1, imageUrl: '', fileName: '', anchorLinkNote: '', hasMatchingCharacter: true }],
                    props: props.map((p, i) => ({ ...p, id: i + 1 })),
                },
                form: {},
            };
        },

        // ---------- ส่งต่อให้ AI ----------
        briefIntro: 'คุณเป็นผู้กำกับงานแฟชั่นและคลิปสัตว์เลี้ยง ช่วยวางแผนถ่ายคลิปสั้นหนึ่งคลิปจากโจทย์นี้',
        rules: ['ใช้สถานที่เดียวทั้งคลิป', 'สัตว์ไม่พูด และใช้ท่าที่สัตว์จริงทำได้จากช่อง animal_action', 'สลับขนาดภาพกว้าง กลาง ใกล้ อย่าใช้มุมเดิมติดกัน', 'คนในเรื่องอายุ 20 ปีขึ้นไป'],
        menus: L => ({
            lighting: L.light, atmosphere: L.atmo, angle: L.angle, transition: L.transition, emotion: L.emotion, expression: L.expression,
            action: [...L.solo, ...L.group], animal_action: L.pet, gaze: L.gaze, zoom: L.zoom, move: L.move, gender: ['female', 'male', 'kathoey', 'tom', 'gay', 'hauk'],
        }),
        sample: m => ({
            scenes: [{ name: 'ชื่อสถานที่ ภาษาไทย', name_en: 'สถานที่ ภาษาอังกฤษ', lighting: m.lighting[1].val, atmosphere: m.atmosphere[1].val }],
            characters: [{ name: 'ชื่อคน', type: 'human', gender: 'female', age: 27, look: 'เสื้อผ้า' }, { name: 'ชื่อสัตว์', type: 'animal', species: 'พันธุ์', age: '3 ปี', look: 'ชุดหรือปลอกคอ' }],
            shots: [{
                beat: 'ชื่อจังหวะ', why: 'เหตุผลสั้น ๆ', scene: 1, characters: [1, 2], angle: K.label(m.angle[3]), transition: K.label(m.transition[1]),
                action: K.label(m.action[0]), animal_action: K.label(m.animal_action[0]), detail: 'สิ่งที่เกิดขึ้น', emotion: K.label(m.emotion[0]), expression: K.label(m.expression[0]),
                gaze: 'camera', zoom: 'none', move: 'steadicam_glide', dialogue: { 1: 'บทพูดของคน' },
            }],
        }),
        readCharacter(raw, u, i) {
            const age = K.clean(raw.age, 12);
            if (raw.type === 'animal' || raw.species) return { ...blank, charType: 'animal', species: K.clean(raw.species, 60) || (u.animal || PETS.dog).species, name: raw.name, age, customOutfitCommand: K.clean(raw.look, 200) };
            const years = parseInt(age, 10);
            return human(['female', 'male', 'kathoey', 'tom', 'gay', 'hauk'].includes(raw.gender) ? raw.gender : '', raw.name, String(years >= 20 && years <= 99 ? years : 27), K.clean(raw.look, 200));
        },
        readPlace: (s, { u, L, M, choose }) => ({
            th: K.clean(s.name, 80) || u.place.th, en: K.clean(s.name_en, 120) || (s.name ? K.clean(s.name, 80) : u.place.en),
            lighting: choose(L.light, s.lighting, M.light, 'val'), atmosphere: choose(L.atmo, s.atmosphere, M.atmo, 'val'),
        }),
        readCamera(s, { L, choose, actors }) {
            const angle = choose(L.angle, s.angle, K.pick(L.angle, 'Medium Shot - MS'));
            return { angle: isPairAngle(angle) && actors.length < 2 ? K.pick(L.angle, 'Medium Shot - MS') : angle, transition: choose(L.transition, s.transition, ''), zoom: choose(L.zoom, s.zoom, 'none', 'val'), move: choose(L.move, s.move, 'none', 'val') };
        },
        readPart(s, { L, M, choose, actor, together, miss }) {
            const animal = isAnimal(actor);
            let action = animal ? choose(L.pet, s.animal_action || s.action, K.pick(L.pet, 'Poised natural')) : choose([...L.solo, ...L.group], s.action, K.pick(L.solo, 'elegant fashion pose'));
            if (!animal && !together && L.group.some(g => g.th === action)) { action = K.pick(L.solo, 'elegant fashion pose'); miss(); }
            const expression = choose(L.expression, s.expression, K.pick(L.expression, M.exp));
            const gaze = choose(L.gaze, s.gaze, 'camera', 'val');
            const tone = Object.keys(VOICE_BY_EXP).find(k => expression.includes(k));
            return {
                emotion: choose(L.emotion, s.emotion, K.pick(L.emotion, M.emo)), expression, action, gaze: gaze === 'each_other' && !together ? 'camera' : gaze,
                voice: K.pick(L.voice, tone ? VOICE_BY_EXP[tone] : M.voice), custom: String(actor.id) === String((Array.isArray(s.characters) ? s.characters[0] : s.characters) || 1),
            };
        },
    };
    // มีสัตว์ในไอเดียแต่ไม่ได้บอกว่าจะทำอะไร = ให้สัตว์เป็นดารา (ถ้ามีคำว่าเดินแบบหรือชุด = แฟชั่นคู่)
    TYPE_WORDS.push(
        ['duo', { test: s => /เดินแบบ|ลุคบุ๊ก|ชุด|แฟชั่น|แต่งตัว/.test(s) && (PET_WORD.test(s) || ANIMALS.some(([re]) => re.test(s))) }],
        ['pet', { test: s => PET_WORD.test(s) || ANIMALS.some(([re]) => re.test(s)) }],
    );

    const api = makeDirector(C);
    // ไม่ได้ใส่รูปฉาก: เปลี่ยนคำสั่ง "สตูดิโอ" ของ prompt เดิมเป็นสถานที่ของเรื่อง (แทนทุกจุดให้ตรงกัน)
    api.place = (en, th, note, scenes) => {
        const p = note.setting;
        if (!p || p.studio || scenes.some(s => s.imageUrl)) return [en, th];
        return [
            en.replace('Render a clean, professionally lit commercial studio environment as the sole background.', () => `Render ${p.en} as the sole background.`)
                .replace('* Clean commercial studio main scene backdrop.', () => `* ${p.en[0].toUpperCase()}${p.en.slice(1)}.`)
                .replace('Use ONLY the main studio scene environment;', () => `Use ONLY this main scene environment (${p.en});`),
            th.replace('• ฉากหลัก: ฉากสตูดิโอหลัก', () => `• ฉากหลัก: ${p.th}`),
        ];
    };
    api.visionEn = note => Director.visionEn(note).replace(/\n- Visual style:/, () => `${note.item ? `\n- Featured item: "${note.item}", clearly visible whenever it is mentioned.` : ''}\n- Visual style:`);
    api.visionTh = note => `${Director.visionTh(note)}${note.setting ? `\n• สถานที่: ${note.setting.th}` : ''}`;

    api.EXAMPLES = [
        { idea: 'ลุคบุ๊กโค้ตหน้าหนาว เรียบหรู', cast: 'f', variant: 0, type: 'runway', mood: 'luxury' },
        { idea: 'ชุดทำงานมินิมอล ใส่ได้ทุกวัน', cast: 'fm', variant: 1, type: 'runway', mood: 'calm' },
        { idea: 'เดินแบบสตรีทบนดาดฟ้า พลังจัด ๆ ตื่นเต้น', cast: 'm', variant: 2, type: 'runway', mood: 'thrill' },
        { idea: 'คอร์กี้ขาสั้นทำตัวเป็นนายแบบ ตลก ๆ', cast: 'p', variant: 0, type: 'pet', mood: 'fun' },
        { idea: 'แมวส้มออกสำรวจเสียงลึกลับในบ้าน', cast: 'p', variant: 1, type: 'pet', mood: 'mystery' },
        { idea: 'กระต่ายขนฟูในสวนสาธารณะ น่ารักอบอุ่น', cast: 'mp', variant: 2, type: 'pet', mood: 'warm' },
        { idea: 'เดินแบบชุดคู่กับน้องหมาในสวนสาธารณะ', cast: 'fp', variant: 0, type: 'duo', mood: 'fun' },
        { idea: 'แต่งตัวคู่กับแมวไปคาเฟ่', cast: 'fp', variant: 1, type: 'duo', mood: 'fun' },
        { idea: 'แฟชั่นกับม้าบนทุ่งหญ้า หรูหรา', cast: 'fp', variant: 2, type: 'duo', mood: 'luxury' },
        { idea: 'ขายปลอกคอหนัง ให้น้องหมาดูเท่', cast: 'mp', variant: 0, type: 'sell', mood: 'fun' },
        { idea: 'ขายแชมพูสุนัข กลิ่นหอมอ่อน ๆ', cast: 'fp', variant: 1, type: 'sell', mood: 'fun' },
        { idea: 'เบื้องหลังถ่ายแบบคอลเลกชันใหม่', cast: 'fm', variant: 0, type: 'behind', mood: 'fun' },
        { idea: 'เบื้องหลังนางแบบสองคนกับชุดพรีเมียม', cast: 'ff', variant: 1, type: 'behind', mood: 'luxury' },
        { idea: 'เหนื่อยจากงาน แล้วมีหมารออยู่ที่บ้าน', cast: 'mp', variant: 0, type: 'story', mood: 'warm' },
        { idea: 'วันแรกที่รับเลี้ยงแมวจร ซึ้ง ๆ', cast: 'fp', variant: 1, type: 'story', mood: 'touching' },
    ];

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.DirectorOmni = api;
})(typeof window !== 'undefined' ? window : globalThis);
