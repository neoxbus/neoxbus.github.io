// =====================================================================
// drama-director.js — ให้ทุกตอนมี prompt วิดีโอที่ใช้ได้จริง (v2)
// เขียนทับ DramaGenerator เดิมโดยไม่แก้ต้นฉบับ: ภาพเริ่มต้น วิดีโอ เหตุการณ์ และบทพูด
// มาจากฉากเดียวกันใน drama-scenes.js จึงตรงกันเสมอ
// =====================================================================
(function () {
  const { ACTS, TIMES, PACKS } = window.DramaScenes;
  const Base = window.DramaGenerator;
  const TIMING = ["0-3s", "3-7s", "7-10s"];
  const COUNTRY = { ไทย: "Thailand", จีน: "China", เกาหลี: "South Korea", ญี่ปุ่น: "Japan", ฝรั่ง: "the United States" };
  const OLD_COUNTRY = { ไทย: "ancient Siam", จีน: "ancient China", เกาหลี: "Joseon-era Korea", ญี่ปุ่น: "feudal Japan", ฝรั่ง: "medieval Europe" };
  // โทนเสียงเดียวกับที่การ์ดตัวละครแสดง
  const VOICE = {
    "ทุ้มต่ำ เยือกเย็น หนักแน่น": "low, cool, steady", "ฉะฉาน อ่อนโยนแต่เด็ดเดี่ยว": "clear, gentle but determined",
    "แหลมคม เย่อหยิ่ง เจ้าอารมณ์": "sharp, haughty, hot-tempered", "เป็นกันเอง อบอุ่น น่าเชื่อถือ": "friendly, warm, trustworthy",
    "ประชดประชัน หัวร้อน ตะคอกเก่ง": "sarcastic, hot-headed, loud",
  };
  const voiceIn = (c) => {
    const tone = VOICE[c.voice.replace(/^.*โทนเสียง:\s*/u, "")] || "natural";
    const gender = /\bwoman\b/.test(c.promptBase) ? "female " : /\bman\b/.test(c.promptBase) ? "male " : "mature ";
    return `${tone} ${gender}voice`;
  };
  // สไตล์เดียวกับภาพ แต่ตัดคำที่สั่งให้เป็นภาพนิ่ง
  const moving = (suffix) => suffix.replace("live-action portrait", "live-action film").replace("raw photograph", "footage")
    .replace("digital painting", "painted animation").replace("cel-shaded illustration", "cel-shaded animation").replace(", key visual", "");
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // รูปลักษณ์เดียวกันทุกตอน ตัดสีหน้าและสไตล์ภาพออก เพราะแต่ละฉากสั่งเอง
  function lookOf(c) {
    return c.promptBase.split(/,\s*/)
      .filter((p) => !/expression|confident eyes|smirk|sneer|smile$|cinematic lighting|^8k$|photorealistic|skin texture|raw photograph/i.test(p))
      .join(", ");
  }
  const peopleIn = (text) => ["H", "P", "V", "E"].filter((k) => text.includes(`{${k}}`));

  class VideoDramaGenerator extends Base {
    constructor(story, options) {
      super(story, options);
      this.pack = PACKS[story.genre.split("/")[0]] || PACKS["ดราม่า"];
      // ลำดับฉากทั้งเรื่อง: แต่ละองก์เลือกฉากสำคัญก่อน แล้วเรียงตามเรื่อง
      const counts = {};
      const acts = Array.from({ length: this.episodes }, (_, i) => super.buildEpisode(i, null).act);
      acts.forEach((a) => { counts[a] = (counts[a] || 0) + 1; });
      this.plan = Object.entries(counts).flatMap(([a, n]) =>
        ACTS[a].keep.slice(0, n).sort((x, y) => x - y).map((no) => ACTS[a].scenes[no - 1]));
    }

    setting() {
      return (this.pack.old ? OLD_COUNTRY : COUNTRY)[this.story.country] || this.story.country;
    }

    buildEpisode(index, cast) {
      const ep = super.buildEpisode(index, cast);
      if (!cast || !cast[3]) return ep;
      const [beat, placeKey, timeKey, th, angle, start, shots, lines, sound] = this.plan[index];
      const pack = this.pack;
      const hero = cast[1].protagonist ? cast[1] : cast[0];
      const people = { H: hero, P: hero === cast[0] ? cast[1] : cast[0], V: cast[3], E: cast[2] };
      const [placeTh, placeEn] = pack[placeKey];
      const [timeTh, timeEn] = TIMES[timeKey];

      const fill = (text, lang) => clean(text
        .replace(/\{([HPVE])\}/g, (_, k) => people[k].name)
        .replace(/\{fight(Th|En)\}/g, (_, l) => pack.fight[0][l === "Th" ? 0 : 1])
        .replace(/\{(clue|keep|crowd|force|law)\}/g, (_, k) => pack[k][lang]));
      const say = (text) => text
        .replace(/\{me\}/g, pack.old ? "ข้า" : "ฉัน").replace(/\{you\}/g, pack.old ? "ท่าน" : "คุณ").replace(/\{u\}/g, pack.old ? "เจ้า" : "แก");
      const describe = (keys) => keys.map((k) => `${people[k].name} (${lookOf(people[k])})`).join("; ");

      const inStart = peopleIn(start);
      const inScene = ["H", "P", "V", "E"].filter((k) => peopleIn(start + shots.join("")).includes(k) || lines.some((l) => l[0] === k));
      const place = `${placeEn} in ${this.setting()}`;
      const light = `${timeEn}, ${pack.mood}`;
      const style = this.artStyle.suffix;

      const image = [
        `${capital(angle)}: ${fill(start, 1)}.`,
        `Characters: ${describe(inStart)}.`,
        `Place: ${place}.`,
        `Light and mood: ${light}.`,
        `Style: ${pack.en}, ${style}, cinematic lighting, 8k.`,
        "No text or watermark.",
      ].join(" ");

      const timeline = shots.map((s, i) => `${TIMING[i]}: ${fill(s, 1)}.`);
      const spoken = lines.map(([k, text, shot]) => `${TIMING[shot - 1]}, ${people[k].name} (${voiceIn(people[k])}): "${say(text)}"`);
      const video = [
        "Use the attached image as the first frame. One 10-second scene. Keep every face, outfit, and the place the same from start to end.",
        `Characters: ${describe(inScene)}.`,
        `Place: ${place}. Light and mood: ${light}.`,
        ...timeline,
        `Dialogue, spoken in Thai with matching lip movement:\n${spoken.map((l) => `- ${l}`).join("\n")}`,
        `Sound: ${sound}, ${pack.music} underneath.`,
        `Style: ${pack.en}, ${moving(style)}. Natural motion, no subtitles, no on-screen text, no watermark.`,
      ].join("\n");

      return {
        ...ep,
        beat,
        scenes: [{
          camera: image,
          video,
          place: `${placeTh} · ${timeTh}`,
          action: fill(th, 0),
          dialogue: lines.map(([k, text]) => ({ speaker: people[k].name, line: say(text) })),
        }],
      };
    }

    exportToFlowFormat(episodes) {
      const style = this.artStyle;
      const lines = [
        `# ${this.story.title}`, `สไตล์ภาพ: ${style.label} (${style.sub})`, `จำนวนตอน: ${episodes.length}`,
        "วิธีใช้: สร้างภาพจาก IMAGE PROMPT ก่อน แล้วใช้ภาพนั้นเป็นเฟรมแรกคู่กับ VIDEO PROMPT", "",
      ];
      episodes.forEach((ep) => lines.push(window.dramaEpisodeText(ep), ""));
      return lines.join("\n");
    }
  }

  window.dramaEpisodeText = (ep) => {
    const lines = [`## ${ep.title}: ${ep.beat} (${ep.actName})`];
    for (const sc of ep.scenes) {
      lines.push(`สถานที่: ${sc.place}`, `เหตุการณ์: ${sc.action}`, ...sc.dialogue.map((d) => `${d.speaker}: ${d.line}`),
        "", "IMAGE PROMPT:", sc.camera, "", "VIDEO PROMPT (10s):", sc.video);
    }
    return lines.join("\n");
  };
  window.DramaGenerator = VideoDramaGenerator;
})();
