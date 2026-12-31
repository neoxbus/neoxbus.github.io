// cast.js — locked-cast generator (my own implementation for the light rebuild).
// Builds a 4-character locked cast per story from per-country name banks and
// per-genre traits. Story 0 uses the cast observed on the live page.

(function () {
  const ROLE_LABELS = {
    lead: "พระเอก/ตัวเอก",
    female_lead: "นางเอก",
    villain: "ตัวร้าย/คู่อริ",
    support: "ตัวประกอบสำคัญ",
  };

  const NAMES = {
    ไทย: {
      male: ["ธราเทพ", "กรกันต์", "ศุภกร", "อนุชา", "วีรยุทธ", "ภูมิพัฒน์", "กันตธีร์", "ธนวัฒน์"],
      female: ["พิมพ์ชนก", "มาลีรัตน์", "ศิริพร", "กัลยกร", "วรรณษา", "อริสรา", "ปุณยวีร์", "ชลิตา"],
      elder: ["คุณหญิงมณีรัตน์", "ท่านประธานชาญชัย", "คุณย่าสมพร", "หม่อมราชสีมา"],
    },
    จีน: {
      male: ["หลี่เฉิง", "หวังเย่อ", "เฉินหาวหราน", "เจิ้วอี้", "กวนอวิ้น", "หลุยฟาน", "ซานหลง", "เย่เฉิงหลาน"],
      female: ["ซูฉิงเอ๋อร์", "เหมยหลิน", "เซียวอวี่เหยิน", "ไป่หลู่", "อี้เหนียวเหนียว", "ตงซือซือ", "หวงอวิ้นอวิ้น", "ลั่วเชินอี้"],
      elder: ["หม่าน่าน", "ท่านหยก", "มารดาใหญ่ซวี่", "ท่านประมุขเสิ่น"],
    },
    เกาหลี: {
      male: ["อีจุนอู", "คัมโดฮยุน", "ชาอึนซอก", "พัคจีฮู", "ฮันซอล", "จองแทยัง", "ยุนแจยุน", "ซออูจิน"],
      female: ["ฮันโซรา", "คิมฮเยจิน", "อีดาอิน", "ชเวยูนา", "มินซอยอน", "จองฮาอึน", "พักนารี", "คังจีวอน"],
      elder: ["ประธานชเว", "มารดาอิม", "ท่านหมอยุน", "คุณนายพัก"],
    },
    ญี่ปุ่น: {
      male: ["คุโรดะ เร็น", "ทาจิบานะ โซตะ", "อาซาฮิ จูน", "มิซึชิมะ ไค", "ซากุราอิ โยอิจิ", "อาโอกิ ริกุ", "ฟุจิวาระ โอโตะ", "ยามาโตะ ชิกุ"],
      female: ["ซากุระอิ ฮินะ", "ยุย อาซามิ", "มิโอะ ทานากะ", "ฮารุกะ นิชิ", "อาโออิ ฟุจิ", "ริโกะ มัตสึ", "คานะ โมริ", "ซึกุสะ เรน"],
      elder: ["ประธานคุโรอิส", "ท่านยามาดะ", "มารดาฟุจิ", "อาจารย์ชิบะ"],
    },
    ฝรั่ง: {
      male: ["อเล็กซ์ คาร์เตอร์", "ไรอัน สโตน", "แดเนียล เวสต์", "มาร์คัส คอลลินส์", "เจค มอร์แกน", "อีธาน เบล็ค", "อดัม สตีล", "ลุค วอร์เดน"],
      female: ["เอมม่า ลานซ์", "โซฟี่ เรนเน่", "อลิซ มอนโร", "แคลร่า เวบส์", "โอลิเวีย เดล", "เน็ลลี่ ฟอสเตอร์", "ไอรีน เบลล์", "เกรซ คิน"],
      elder: ["คุณนายแวนเดอร์บิล", "ประธานสเตอร์ลิง", "มิสเตอร์ เกรย์", "ดัชเชสมาร์โลว์"],
    },
  };

  const PERSONALITY = {
    "ดราม่า": {
      lead: "สุขุม เงียบขรึม ซ่อนความแค้นไว้ใต้รอยยิ้ม",
      female_lead: "เลือดร้อน รักความยุติธรรม ไม่ย่อท้อต่ออำนาจ",
      villain: "หน้าไหว้หลังหลอก โลภและทำทุกอย่างเพื่อผลประโยชน์ตัวเอง",
    },
    "โรแมนติก": {
      lead: "เย็นชาภายนอกแต่อ่อนโยนลึก ๆ ขี้อายเรื่องความรัก",
      female_lead: "ร่าเริง ซื่อสัตย์ เชื่อในความรักแท้",
      villain: "หวงแหนและหลงตัวเอง ใช้เล่ห์เหลี่ยมแย่งชัยชนะ",
    },
    "สยองขวัญ": {
      lead: "กล้าหาญ จิตใจแข็งแรง เชื่อเหตุผลมากกว่าความเชื่อ",
      female_lead: "ละเอียดอ่อน ไวต่อสัญญาณผิดปกติ มีสัมผัสพิเศษ",
      villain: "แอบแฝงความแค้นเก่า อาฆาตและไม่ยอมให้อภัย",
    },
    "แอ็กชัน": {
      lead: "แข็งแกร่ง ทำก่อนพูด มีรหัสจริยธรรมของตัวเอง",
      female_lead: "คมคาย ว่องไว ทั้งสวยและอันตราย",
      villain: "โหดเหี้ยม เย็นชา มองคนเป็นเพียงหมาก",
    },
    "กำลังภายใน": {
      lead: "ใจสู้ อดทน มีจิตวิญญาณนักสู้หลับในตัว",
      female_lead: "สงบเสงี่ยม ฉลาดลึก ซ่อนพลังมหาศาล",
      villain: "เจ้าเล่ห์ ทรยศ หลงในอำนาจและอมตะ",
    },
    "สืบสวน": {
      lead: "สมองปิ๊ง สังเกตดีเยี่ยม ยึดติดกับความจริง",
      female_lead: "เฉียบขาด สายลับที่เก่งทั้งคดีและคน",
      villain: "เรียบร้อย มืออาชีพ ซ่อนความชั่วร้ายใต้รอยยิ้มสุภาพ",
    },
    "ดนตรี": {
      lead: "อัจฉริยะหยิบฉลาด แต่ปิดกั้นตัวเองเรื่องอดีต",
      female_lead: "สดใส เสียงระดับเทพ มีความฝันที่ใหญ่กว่าใคร",
      villain: "หลงดัง หลงตัวเอง เกลียดความเก่งของคนอื่น",
    },
    "ไซไฟ": {
      lead: "อดีตทหารหน่วยพิเศษ ปรับตัวเก่ง สัญชาตญาณเอาชีวิตรอดสูง",
      female_lead: "นักวิทยาศาสตร์ผู้ฉลาดและแข็งแกร่งกว่าที่ดู",
      villain: "เย็นชาไร้มนุษยธรรม มองว่าการเสียสละคือชัยชนะ",
    },
    "ธุรกิจ": {
      lead: "เจ้าของอาณาจักรธุรกิจ เย็นชาและไร้ปรานีในเกมการค้า",
      female_lead: "มาดามเหล็กแห่งวงการ สวย ฉลาด และทะเยอทะยาน",
      villain: "คู่แข่งไร้ศีลธรรม ซื้อทุกอย่างด้วยเงิน",
    },
    "การแพทย์": {
      lead: "มือทองหมอเทวดา ปากคมแต่ใจดี มีบาดแผลเรื่องคนไข้",
      female_lead: "พยาบาล/แพทย์สาวผู้อบอุ่นแต่เข้มแข็ง",
      villain: "ผู้อำนาจหมอกในโรงพยาบาล หลงในชื่อเสียงและเงิน",
    },
  };

  const VOICE = {
    lead: "🎙️ โทนเสียง: ทุ้มต่ำ เยือกเย็น หนักแน่น",
    female_lead: "🎙️ โทนเสียง: ฉะฉาน อ่อนโยนแต่เด็ดเดี่ยว",
    villain: "🎙️ โทนเสียง: แหลมคม เย่อหยิ่ง เจ้าอารมณ์",
    support: "🎙️ โทนเสียง: เป็นกันเอง อบอุ่น น่าเชื่อถือ",
  };

  const ATTIRE = {
    "ดราม่า": { lead: "sharp tailored charcoal suit", female_lead: "elegant silk blouse, minimal jewelry", villain: "lavish designer outfit, expensive watch" },
    "โรแมนติก": { lead: "casual knit sweater, warm coat", female_lead: "floral dress, soft cardigan", villain: "slick party attire, designer accessories" },
    "สยองขวัญ": { lead: "rugged jacket, flashlight in hand", female_lead: "hoodie, worn backpack, camera", villain: "antique mourning dress, pale complexion" },
    "แอ็กชัน": { lead: "black tactical gear, holstered weapon", female_lead: "leather jacket, fingerless gloves", villain: "pinstripe suit, gold rings" },
    "กำลังภายใน": { lead: "authoritative robes, jade belt", female_lead: "flowing silk dress, hair ornament", villain: "dark sect master robes, obsidian ornaments" },
    "สืบสวน": { lead: "trench coat, leather gloves", female_lead: "smart blazer, notebook", villain: "neat three-piece suit, pocket watch" },
    "ดนตรี": { lead: "stage jacket, headset mic", female_lead: "performance dress, glitter accents", villain: "flashy designer suit, sunglasses indoors" },
    "ไซไฟ": { lead: "futuristic armor plating, glowing visor", female_lead: "utility jumpsuit, tech armband", villain: "long tech coat, cybernetic eye" },
    "ธุรกิจ": { lead: "power navy suit, cufflinks", female_lead: "chic business dress, structured bag", villain: "grey luxury suit, malicious smile" },
    "การแพทย์": { lead: "white coat over scrubs, stethoscope", female_lead: "nurse uniform, warm smile", villain: "premium suit under lab coat" },
  };

  const COUNTRY_EN = {
    ไทย: "Thai",
    จีน: "Chinese",
    เกาหลี: "Korean",
    ญี่ปุ่น: "Japanese",
    ฝรั่ง: "American",
  };

  function genreKey(genre) {
    return (genre || "").split("/")[0];
  }

  // Captured cast for story #0 (rendered on the live page; observed in capture).
  const STORY_ZERO_CAST = [
    {
      name: "ภาคิน",
      role: "lead",
      personality: "สุขุม เงียบขรึม ฉลาดเป็นกรด ซ่อนความแค้นไว้ใต้รอยยิ้ม",
      voice: "🎙️ โทนเสียง: ทุ้มต่ำ เยือกเย็น หนักแน่น",
      promptBase: "Thai handsome man 30yo, sharp jawline, tailored charcoal suit, cold confident eyes, cinematic lighting, 8k, photorealistic human live-action portrait, realistic human skin texture, highly detailed 8k raw photograph",
    },
    {
      name: "รินลดา",
      role: "female_lead",
      personality: "ทนายความสาวไฟแรง รักความยุติธรรม อดีตเพื่อนวัยเด็กของภาคิน",
      voice: "🎙️ โทนเสียง: ฉะฉาน อ่อนโยนแต่เด็ดเดี่ยว",
      promptBase: "Thai beautiful woman 27yo, smart lawyer attire, clean ponytail, determined expression, natural soft makeup, photorealistic human live-action portrait, realistic human skin texture, highly detailed 8k raw photograph",
    },
    {
      name: "คุณหญิงดาราวรรณ",
      role: "villain",
      personality: "แม่เลี้ยงผู้หยิ่งยโส หน้าไหว้หลังหลอก โลภและทำทุกอย่างเพื่อเงิน",
      voice: "🎙️ โทนเสียง: แหลมคม เย่อหยิ่ง เจ้าอารมณ์",
      promptBase: "Thai elegant mature woman 55yo, lavish silk dress, heavy diamond jewelry, arrogant smirk, photorealistic human live-action portrait, realistic human skin texture, highly detailed 8k raw photograph",
    },
    {
      name: "กวิน",
      role: "villain",
      personality: "พี่ชายต่างแม่ เจ้าสำราญ ขี้อิจฉา ชอบใช้กำลังและอำนาจ",
      voice: "🎙️ โทนเสียง: ประชดประชัน หัวร้อน ตะคอกเก่ง",
      promptBase: "Thai playboy heir 32yo, designer stylish suit, slicked back hair, arrogant sneer, photorealistic human live-action portrait, realistic human skin texture, highly detailed 8k raw photograph",
    },
  ];

  // Names taken from each synopsis, in cast order: lead, female lead, elder villain, young villain.
  // null or missing = the synopsis names nobody for that role, so the name bank is used.
  // "shown|mentioned" = the synopsis uses only part of the name, e.g. "ดร. เฉิน" is mentioned as "เฉิน".
  // Keyed by title without the English part in brackets.
  const STORY_NAMES = {
    "สลับตัวเจ้าสาวบ้านไร่": ["ภูผา", "นลิน"],
    "ผีเจ้าสาวเรือนล้านนา": ["แทน"],
    "บอสมาเฟียกับสัญญาเมียจ้าง": ["แดนไทย", "เพียงขวัญ"],
    "ย้อนเวลาไปเป็นคุณนายสยาม": [null, "แม่หญิงพุดซ้อน"],
    "เซียนพระสายดาร์ก ล่าเหรียญมรณะ": ["ชัย"],
    "หมอลำซิ่งสะดิ้งทายาทเมือง": [null, "ดาวเรือง"],
    "แค้นเสน่หาบอสไซเบอร์": ["ธาวิน", "นีน่า"],
    "คุณหนูตกอับกับนายช่างปากร้าย": ["ดิน", "ฟ้าใส"],
    "วิญญาณแค้นชุดไทยโบราณ": [null, "การบูร"],
    "เกมล่าท้าตายเกาะร้างอันดามัน": ["วายุ"],
    "แพทย์สนามกู้ชีพแดนเถื่อน": ["กวิน"],
    "ซีอีโอหมื่นล้านตามหารักแท้": ["อนาวิน", "ณิชา"],
    "ศรพิษรักข้ามภพทวารวดี": [null, "รวงข้าว"],
    "บ่วงรักวิวาห์ลวง ท่านประธานสายเปย์": ["ภีม", "พิมดาว"],
    "หมอลำพันล้าน หัวใจสะออน": ["ทองเอก"],
    "แค้นฝังหุ่น ล่าทรชนตัดตอน": ["กริช"],
    "ท่านประธานพันล้านแกล้งจน": ["เย่เฉิน"],
    "แพทย์พิษชายาเอกพลิกชะตาวังหลัง": [null, "กู่มู่ชิง"],
    "มหาเทพสงครามจุติสู่ตระกูลล่าง": ["เซียวเฟิง", "หลินซูหราน"],
    "เกิดใหม่เป็นนางร้าย ขอทวงบัลลังก์": [null, "เจียงเฉินซี"],
    "ยอดหมอเทวดาเขยบ้านนอก": ["ลู่เฟย"],
    "หักเหลี่ยมตระกูลมาเฟียเซี่ยงไฮ้ 1930": ["เฉินเทียน"],
    "แม่ยายสั่งคุกเข่า แต่ข้าคือประธานใหญ่": ["จางหมิง"],
    "จอมยุทธ์สะบั้นสวรรค์ ผ่าด่านเก้าทัพ": ["หลินเฟิง"],
    "ทะลุมิติไปเป็นแม่เลี้ยงลูกสี่ในยุค 70": [null, "ซูเสี่ยวถัง"],
    "หวนคืนบัลลังก์เจ้าพ่อบิตคอยน์": ["หานตง"],
    "ล่าปีศาจพันปีสะท้านฉางอัน": ["หลี่ไป๋หยาง"],
    "ซอมบี้คลั่งสุสานจิ๋นซีฮ่องเต้": ["ดร. เฉิน|เฉิน"],
    "เซียนไพ่ฮ่องกง ถล่มคาสิโนมาเก๊า": ["โจวซิงหยาง"],
    "ไอดอลสาวกับท่านประธานสายเปย์": [null, "หลินเสี่ยวเวย์"],
    "ท่านอ๋องอย่ามารักข้า": ["เยี่ยหราน", "หลินเยว่ฉี"],
    "มือปราบวิญญาณแห่งฉางอัน": ["ไป๋เสวียน", "เหมยฮวา"],
    "ศึกสายเลือดพญามังกร": ["เฉินเฟย"],
    "แผนล้างแค้นนักเรียนทุนทายาทแชโบล": [null, "มุนฮาอึน"],
    "ทนายปีศาจล่าอำนาจมืด": ["ชเวจินอู"],
    "ซอมบี้คลั่งในตึกออฟฟิศกังนัม": ["คิมโดยุน"],
    "สัญญาแต่งงานลับประธานแชโบล": ["กูวอน", "โกอึนบยอล"],
    "ศัลยแพทย์สองร่าง รหัสลับห้องฉุกเฉิน": ["แพคจินอู"],
    "รักในเงามืดวงการ K-Pop": ["แทฮยอน", "ซูอา"],
    "นักสืบพลังจิต สัมผัสศพไขคดี": ["จางโดฮยอก"],
    "เดิมพันเลือด คาสิโนเกาะเชจู": ["คังมินแจ"],
    "สงครามสตรีมเมอร์ ล่าแฉยอดไลก์มรณะ": [null, "ซออาริน"],
    "รักลับใต้เส้นขนานที่ 38": ["รีฮยอก", "ยุนจีอู"],
    "แพทย์นิติเวช ท้าชนมาเฟียโซล": ["สารวัตรคิม|คิม", "ฮันจีวอน"],
    "ย้อนเวลาสู่วังโชซอน เป็นองค์ชายสายบู๊": ["องค์ชายยอนซอง"],
    "ผีสิงในหอพักสตรีมัธยมปลาย": [null, "ยูจิน"],
    "เดิมพันหุ้นหมื่นล้าน ทายาทกำมะลอ": ["พัคโดฮยอน"],
    "เกมล้างแค้นเพนต์เฮาส์กังนัม": [null, "ฮันซูยอน"],
    "โรงเรียนมัธยมอาถรรพ์": [null, "จีอู"],
    "ทายาทแชโบลตกอับกับสตาร์ทอัปร้อยล้าน": ["ลีโดฮยอน"],
    "เกิดใหม่เป็นบอดี้การ์ดยากูซ่าสาว": ["เร็น", "ซายูริ"],
    "ร้านราเมนลับเยียวยาวิญญาณ": ["เคนจิ"],
    "ซามูไรพเนจร ดาบผ่าวิญญาณบาป": ["เรียวมะ"],
    "คู่หูนักสืบพลังโอตาคุ": ["โซตะ"],
    "สัญญาเช่าแฟนหนุ่มประธานบริษัท": ["เรย์", "อายาเนะ"],
    "แฮกเกอร์เงา ถล่มตลาดหุ้นโตเกียว": ["ทาคุมิ"],
    "คุณหมอคลินิกเถื่อนย่านคาบุกิโจ": ["หมอคุราตะ|คุราตะ"],
    "ย้อนเวลาไปเป็นจอมทัพเซ็นโกคุ": ["มาโคโตะ"],
    "ซอมบี้โตเกียว วิ่งสู้ฟัดในชิบูย่า": ["เรียวตะ"],
    "ทายาทหมื่นล้าน บาร์โฮสต์ลับ": ["ฮิโรกิ"],
    "ไอดอลสาวพลังจิต ล่าคำสาปศาลเจ้า": [null, "โคโตเนะ"],
    "จิตแพทย์อัจฉริยะ ล้างแค้นคดีชินจูกุ": ["โทมะ"],
    "รักรสราเมนของยากูซ่า": ["ริวซากิ", "ยูริ"],
    "หมอเทวดาข้างถนนแห่งชินจูกุ": ["ดร. คุโรดะ|คุโรดะ"],
    "เวทีนี้ข้าครอง ไอดอลพลังเสียง": [null, "ซากุระ"],
    "ล่าเดือดโค้ดลับนิวเคลียร์": ["จอห์น ครอส"],
    "บิลเลียนแนร์เกาะสวรรค์มรณะ": [null, "โซเฟีย"],
    "ล่าสมบัติพีระมิดต้องสาป": ["แจ็ค ฟอสเตอร์"],
    "เดิมพันชีวิตลาสเวกัส": ["แดนนี่ โอคอนเนอร์"],
    "ไซเบอร์พังก์ ล่าแอนดรอยด์กบฏ": ["เค็กซ์", "อีฟ"],
    "สงครามแก๊งสเตอร์ชิคาโก 1920": ["ทอมมี่ กัลลาเกอร์"],
    "แผนปล้นร้อยล้าน ทนายสองหน้า": ["ฮาร์วีย์ ควินน์"],
    "กู้ชีพดิ่งนรก ยอดเขามรณะ K2": ["เอริค"],
    "หมอผ่าตัดสนามรบนิวออร์ลีนส์": ["เชส วอล์กเกอร์"],
    "รักวุ่นวายของบิลเลียนแนร์วอลล์สตรีท": ["อเล็กซานเดอร์", "เอมม่า"],
    "คฤหาสน์ผีสิงตระกูลแบล็กวูด": [null, "ลอร่า"],
    "ศึกชิงบัลลังก์เจ้าพ่อนิวยอร์ก": ["โรมัน วอล์กเกอร์"],
    "บัลลังก์ดีว่า ฮอลลีวูด": ["มาร์คัส", "เมโลดี้ เชส", null, "เจค มอร์แกน"],
    "สายลับล่าแผนล้างแค้น": ["แจ็ค ไรอัน"],
    "วิวาห์ลวงของมหาเศรษฐีแห่งแอสเพน": ["คาร์เตอร์", "ฮันนาห์"],
  };

  // Synopses that also mention a character's family: title → [cast position, surname].
  const STORY_FAMILY = {
    "มหาเทพสงครามจุติสู่ตระกูลล่าง": [1, "หลิน"],
  };

  const ROLE_SPECS = [
    { role: "lead", gender: "male", age: 30, en: "handsome man" },
    { role: "female_lead", gender: "female", age: 26, en: "beautiful woman" },
    { role: "villain", gender: "elder", age: 52, en: "elegant mature figure" },
    { role: "villain", gender: "male", age: 32, en: "smug young man" },
  ];

  function buildCast(story, storyIndex) {
    if (storyIndex === 0 && story.country === "ไทย") {
      return STORY_ZERO_CAST.map((c) => ({ ...c }));
    }
    const bank = NAMES[story.country] || NAMES["ไทย"];
    const gk = genreKey(story.genre);
    const traits = PERSONALITY[gk] || PERSONALITY["ดราม่า"];
    const attire = ATTIRE[gk] || ATTIRE["ดราม่า"];
    const nat = COUNTRY_EN[story.country] || "Thai";

    const title = story.title.split(" (")[0];
    const fromSynopsis = STORY_NAMES[title] || [];
    const [familyOf, family] = STORY_FAMILY[title] || [];
    // A synopsis that names only the female lead is her story, so she speaks in the script.
    const herStory = !fromSynopsis[0] && !!fromSynopsis[1];

    return ROLE_SPECS.map((spec, i) => {
      const nameBank =
        spec.gender === "female"
          ? bank.female
          : spec.gender === "elder"
            ? bank.elder
            : bank.male;
      const [name, mention = name] = (
        fromSynopsis[i] || nameBank[(storyIndex + i * 3) % nameBank.length]
      ).split("|");
      const wear = attire[spec.role] || "smart outfit, cinematic lighting, 8k";
      return {
        name,
        mention,
        ...(familyOf === i && { family }),
        ...(herStory && spec.role === "female_lead" && { protagonist: true }),
        role: spec.role,
        personality: traits[spec.role],
        voice: VOICE[spec.role],
        promptBase: `${nat} ${spec.en} ${spec.age}yo, ${wear}, confident expression, cinematic lighting, 8k`,
      };
    });
  }

  window.ROLE_LABELS = ROLE_LABELS;
  window.buildCast = buildCast;
})();
