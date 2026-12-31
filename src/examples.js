// =====================================================================
// examples.js — ตัวอย่างสำหรับปุ่ม "ลองตัวอย่าง" แท็บละ 1 เรื่อง (ไม่ใช้รูป)
// ค่าที่เป็นตัวเลือก (แสง มุมกล้อง ท่าทาง ฯลฯ) ต้องตรงกับรายการในแท็บนั้นทุกตัวอักษร
// =====================================================================
window.APP_EXAMPLES = {
    // ---------- เล่าเรื่องหลายฉาก ----------
    general: {
        title: 'เพื่อนเก่าเจอกันที่คาเฟ่',
        state: {
            selectedAspectRatio: '9:16',
            scenes: [
                { id: 1, name: 'หน้าคาเฟ่ตอนเย็น', imageUrl: '', fileName: '', lighting: 'แสงสีทองยามเย็น (Golden Hour Sunset)', cameraAngle: 'มุมกว้างเห็นบรรยากาศ (Wide Shot - WS)' },
                { id: 2, name: 'โต๊ะริมหน้าต่างในคาเฟ่', imageUrl: '', fileName: '', lighting: 'แสงเทียนสีส้มอบอุ่น (Warm Amber Candlelight)', cameraAngle: 'มุมถ่ายคู่สองตัวละคร (Two-Shot)' },
            ],
            characters: [
                { id: 1, name: 'มะลิ', gender: 'female', age: '28', faceImageUrl: '', faceFileName: '', clothesImageUrl: '', clothesFileName: '', notes: 'ผมสั้นประบ่า เสื้อเชิ้ตขาว กางเกงยีนส์' },
                { id: 2, name: 'ต้น', gender: 'male', age: '30', faceImageUrl: '', faceFileName: '', clothesImageUrl: '', clothesFileName: '', notes: 'ใส่แว่น เสื้อยืดสีกรมท่า สะพายเป้' },
            ],
            props: [],
            timelineRows: [
                {
                    id: 101, sceneId: 1, transition: 'ตัดภาพฉับไว (Hard Cut)', startingCameraAngle: 'inherit_scene', seamlessMotion: true,
                    actors: ['1'], speechTiming: 'during',
                    dialoguesByActor: { 1: 'ต้น... ใช่ต้นจริง ๆ ด้วย' }, voiceByActor: { 1: 'สดใสกระตือรือร้น (Energetic & Bright)' },
                    emotion: 'ตกใจ / ประหลาดใจ (Surprised)', expression: 'เบิกตากว้างตกใจ (Wide-eyed surprise)', action: 'ยกมือโบกทักทาย (Waving hands to greet)',
                    gaze: 'right', customAction: '', targetChar: 'none', cameraFocus: 'selected_faces', cameraZoom: 'smooth_zoom_in', cameraMove: 'none',
                },
                {
                    id: 102, sceneId: 1, transition: 'ตัดภาพฉับไว (Hard Cut)', startingCameraAngle: 'inherit_scene', seamlessMotion: true,
                    actors: ['2'], speechTiming: 'during',
                    dialoguesByActor: { 2: 'มะลิ... ไม่เจอกันตั้งสิบปี' }, voiceByActor: { 2: 'สดใสกระตือรือร้น (Energetic & Bright)' },
                    emotion: 'มีความสุข / ร่าเริง (Joyful)', expression: 'ยิ้มอบอุ่นจริงใจ (Smiling warmly)', action: 'เดินก้าวไปข้างหน้าช้าๆ (Walking forward slowly)',
                    gaze: 'left', customAction: '', targetChar: 'none', cameraFocus: 'selected_faces', cameraZoom: 'none', cameraMove: 'steadicam_glide',
                },
                {
                    id: 103, sceneId: 2, transition: 'ค่อยๆ จางซ้อนภาพ (Cross Dissolve)', startingCameraAngle: 'inherit_scene', seamlessMotion: true,
                    actors: ['1', '2'], speechTiming: 'during',
                    dialoguesByActor: { 1: 'ยังชอบกาแฟดำเหมือนเดิมไหม', 2: 'เหมือนเดิมเลย' },
                    voiceByActor: { 1: 'นุ่มนวลเป็นมิตร (Soft & Friendly)', 2: 'สุขุมเยือกเย็น (Calm & Steady)' },
                    emotion: 'มีความสุข / ร่าเริง (Joyful)', expression: 'หัวเราะร่าเริง (Laughing out loud)', action: '[ร่วมกัน] หัวเราะร่าเริงพร้อมกัน',
                    gaze: 'each_other', customAction: '', targetChar: 'none', cameraFocus: 'selected_faces', cameraZoom: 'slow_zoom_out', cameraMove: 'none',
                },
            ],
        },
    },

    // ---------- แฟชั่นชุดว่ายน้ำ ----------
    fashion: {
        title: 'เช้าสบาย ๆ ที่ทะเล',
        form: { promptSafetyLevelSelect: 'ultra_safe', renderStyleSelect: 'travel_vlog', motionIntensitySelect: 'smooth_natural' },
        state: {
            selectedAspectRatio: '9:16',
            globalPositionLock: true,
            scenes: [
                { id: 1, name: 'หาดทรายขาวตอนเช้า', imageUrl: '', fileName: '', lighting: 'แสงแดดอ่อนยามเช้า (Soft Morning Sunlight)', cameraAngle: 'มุมกว้างเห็นบรรยากาศ (Wide Shot - WS)' },
                { id: 2, name: 'ริมสระว่ายน้ำรีสอร์ต', imageUrl: '', fileName: '', lighting: 'แสงแดดอบอุ่นยามบ่าย (Warm Afternoon Sunlight)', cameraAngle: 'มุมเต็มตัวตั้งแต่หัวจรดเท้า (Full Body Shot)' },
            ],
            characters: [
                {
                    id: 1, name: 'พลอย', gender: 'female', age: '27', bodyType: 'unspecified', skinTone: 'asia_warm_vanilla',
                    swimwearStyle: 'female_belted_onepiece', swimwearColor: 'coral_pink', overcoatPattern: 'plain_linen', overcoatSleeve: 'long_rolled', overcoatColor: 'white',
                    stagePosition: 'left', strictIdentityLock: true, faceImageUrl: '', faceFileName: '', notes: 'หมวกสานปีกกว้าง แว่นกันแดด',
                },
                {
                    id: 2, name: 'ก้อง', gender: 'male', age: '29', bodyType: 'unspecified', skinTone: 'asia_sun_kissed_tan',
                    swimwearStyle: 'male_rashguard_shorts', swimwearColor: 'navy_blue', overcoatPattern: 'none', overcoatSleeve: 'short', overcoatColor: 'white',
                    stagePosition: 'right', strictIdentityLock: true, faceImageUrl: '', faceFileName: '', notes: 'นาฬิกาดำน้ำ',
                },
            ],
            timelineRows: [
                {
                    id: 101, sceneId: 1, transition: 'ตัดภาพฉับไว (Hard Cut)', actors: ['1'], speechTiming: 'during',
                    dialoguesByActor: { 1: 'เช้านี้ทะเลสวยมาก' }, voiceByActor: { 1: 'สดใสกระตือรือร้น (Energetic & Bright)' },
                    gazeByActor: { 1: 'camera' }, customGazeByActor: { 1: '' },
                    expressionByActor: { 1: 'ยิ้มกว้างสดใสเห็นฟัน (Bright beaming toothy smile)' },
                    actionByActor: { 1: 'โบกมือทักทายกล้องอย่างเป็นกันเอง (Waving warmly toward the camera)' }, customActionByActor: { 1: '' },
                    emotion: 'มีความสุข / ร่าเริง (Joyful)', expression: 'ยิ้มอบอุ่นจริงใจ (Smiling warmly)', action: 'เดินเล่นริมชายหาดอย่างผ่อนคลาย (Walking along the shoreline)',
                    gaze: 'camera', customAction: 'คลื่นซัดเบา ๆ ลมพัดชายเสื้อ', targetChar: 'none', cameraFocus: 'none', cameraZoom: 'smooth_zoom_in', cameraMove: 'none',
                },
                {
                    id: 102, sceneId: 2, transition: 'ค่อยๆ จางซ้อนภาพ (Cross Dissolve)', actors: ['1', '2'], speechTiming: 'during',
                    dialoguesByActor: { 1: 'ลงน้ำกันเลยไหม', 2: 'ไปสิ' },
                    voiceByActor: { 1: 'สดใสกระตือรือร้น (Energetic & Bright)', 2: 'สดใสกระตือรือร้น (Energetic & Bright)' },
                    gazeByActor: { 1: 'other_actor', 2: 'other_actor' }, customGazeByActor: { 1: '', 2: '' },
                    expressionByActor: { 1: 'หัวเราะร่าเริง (Laughing cheerfully)', 2: 'ยิ้มอบอุ่นจริงใจ (Smiling warmly)' },
                    actionByActor: { 1: 'พยักหน้าเห็นด้วยพร้อมพูดคุยอย่างออกรส (Nodding warmly while conversing)', 2: 'เดินช้าๆ เข้ามาใกล้กล้องมากขึ้น (Walking slowly closer toward the camera)' },
                    customActionByActor: { 1: '', 2: '' },
                    emotion: 'ตื่นเต้น / กระตือรือร้น (Excited)', expression: 'ยิ้มอบอุ่นจริงใจ (Smiling warmly)', action: 'เดินเล่นริมชายหาดอย่างผ่อนคลาย (Walking along the shoreline)',
                    gaze: 'camera', customAction: '', targetChar: 'none', cameraFocus: 'none', cameraZoom: 'smooth_zoom_in', cameraMove: 'none',
                },
            ],
        },
    },

    // ---------- ลุคบุ๊ก & สัตว์ ----------
    omni: {
        title: 'เดินแบบกับน้องหมา',
        state: {
            MAX_SCENES: 3,
            selectedAspectRatio: '9:16',
            sceneLighting: 'studio_softbox',
            sceneAtmosphere: 'bright_lively',
            scenes: [
                { id: 1, imageUrl: '', fileName: '', anchorLinkNote: '', hasMatchingCharacter: true },
            ],
            characters: [
                {
                    id: 1, charType: 'human', species: 'นางแบบเอเชีย', name: 'พลอย', gender: 'female', age: '26', height: '168',
                    imageUrl: '', fileName: '', outfitImageUrl: '', outfitFileName: '', bodysuitImageUrl: '', bodysuitFileName: '',
                    customOutfitCommand: 'โค้ตยาวสีครีม กางเกงขาตรง ผ้าพันคอไหม', notes: 'มั่นใจ ยิ้มง่าย',
                },
                {
                    id: 2, charType: 'animal', species: 'สุนัขโกลเด้นรีทรีฟเวอร์', name: 'ถุงทอง', gender: '', age: '3 ปี', height: '',
                    imageUrl: '', fileName: '', outfitImageUrl: '', outfitFileName: '', bodysuitImageUrl: '', bodysuitFileName: '',
                    customOutfitCommand: 'ปลอกคอโบว์สีทอง', notes: 'ขี้เล่น ชอบมองหน้าเจ้าของ',
                },
            ],
            props: [],
            timelineRows: [
                {
                    id: 101, sceneRef: 'auto_link', transition: 'ตัดภาพฉับไว (Hard Cut)', cameraAngle: 'มุมเต็มตัวตั้งแต่หัวจรดเท้า (Full Body Shot)', seamlessMotion: true,
                    actors: ['1'], speechTiming: 'during',
                    dialoguesByActor: { 1: '' }, voiceByActor: { 1: 'นุ่มนวลเป็นมิตร อบอุ่นจริงใจ (Soft, Warm & Friendly)' },
                    actorStates: {
                        1: { emotion: 'มั่นใจ / สง่างาม (Confident & Poised)', expression: 'ยิ้มมุมปากมีเสน่ห์มั่นใจ (Subtle Confident Smirk)', action: 'เดินแบบรันเวย์ก้าวไปข้างหน้าอย่างมั่นใจ (Walking forward in a confident runway stride)', gaze: 'camera', customAction: '', targetChar: 'none' },
                    },
                    cameraFocus: 'selected_faces', cameraZoom: 'none', cameraMove: 'leading_shot',
                },
                {
                    id: 102, sceneRef: 'auto_link', transition: 'ตัดภาพฉับไว (Hard Cut)', cameraAngle: 'มุมถ่ายคู่สองตัวละคร (Two-Shot)', seamlessMotion: true,
                    actors: ['1', '2'], speechTiming: 'during',
                    dialoguesByActor: { 1: 'พร้อมไปเที่ยวหรือยัง', 2: '' },
                    voiceByActor: { 1: 'ขี้เล่นสดใส มีจังหวะสนุกสนาน (Playful, Spirited & Charming)', 2: 'นุ่มนวลเป็นมิตร อบอุ่นจริงใจ (Soft, Warm & Friendly)' },
                    actorStates: {
                        1: { emotion: 'มีความสุข / ร่าเริง (Joyful)', expression: 'ยิ้มอบอุ่นจริงใจ / แววตาเป็นมิตร (Warm Friendly Smile)', action: '[ร่วมกัน] ลูบหัว โอบกอด หรือเล่นกับสัตว์ตัวละครอย่างอ่อนโยนสมจริง', gaze: 'each_other', customAction: '', targetChar: 'none' },
                        2: { emotion: 'ขี้เล่น / อารมณ์ดี (Playful)', expression: 'ครุ่นคิดสงสัย เอียงศีรษะเล็กน้อย (Thoughtful & Curious)', action: '[สัตว์สมจริง] เอียงคอสงสัยอย่างน่ารักสมจริง (Curious natural head tilt)', gaze: 'each_other', customAction: '', targetChar: 'none' },
                    },
                    cameraFocus: 'selected_faces', cameraZoom: 'smooth_zoom_in', cameraMove: 'none',
                },
            ],
        },
    },
};
