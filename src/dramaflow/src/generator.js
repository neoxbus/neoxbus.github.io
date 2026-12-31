// generator.js — DramaGenerator (my own implementation for the light rebuild).
// Produces N episodes across 5 acts with camera prompts (Flow/Midjourney/
// Kling/Runway-style) and short dialogue, matching the original's described
// behaviour: บทพูดสั้นกระชับ ไม่เกิน 10 วินาที/ตอน.

(function () {
  const ART_STYLES = {
    realistic: {
      label: "คนสมจริง",
      sub: "Photorealistic Live-Action",
      icon: "📸",
      suffix:
        "photorealistic human live-action portrait, realistic human skin texture, highly detailed 8k raw photograph",
    },
    semi_realistic: {
      label: "กึ่งสมจริง",
      sub: "Semi-Realistic 2.5D Art",
      icon: "🎨",
      suffix:
        "semi-realistic 2.5D digital painting, soft cel shading, concept art quality, trending on artstation",
    },
    "3d": {
      label: "3D แอนิเมชัน",
      sub: "3D Pixar / Unreal Engine 5",
      icon: "🧊",
      suffix:
        "3D animation render, Pixar style, Unreal Engine 5, octane render, soft global illumination",
    },
    "2d": {
      label: "2D การ์ตูน/อนิเมะ",
      sub: "2D Anime Cel-Shaded",
      icon: "🖌️",
      suffix: "2D anime cel-shaded illustration, clean line art, vibrant colors, key visual",
    },
  };

  const ACT_NAMES = {
    1: "องก์เปิดเรื่อง (Setup)",
    2: "องก์พัฒนา (Rising Action)",
    3: "องก์บิดเรื่อง (Midpoint Twist)",
    4: "องก์ไล่เรื่อง (Falling Action)",
    5: "องก์ปิดเรื่อง (Finale)",
  };

  function actOf(ep, total) {
    const p = ep / total;
    if (p <= 0.15) return 1;
    if (p <= 0.5) return 2;
    if (p <= 0.55) return 3;
    if (p <= 0.85) return 4;
    return 5;
  }

  const ACT_BEATS = {
    1: [
      "เปิดฉากแนะนำโลกของเรื่องและจุดยืนของตัวเอก",
      "แสดงบาดแผลเก่าที่ตัวเอกต้องแบกไว้",
      "ปะทุจุดชนวนที่พลิกชีวิตตัวเอกในคืนเดียว",
      "ตัวร้ายเดินฉากพร้อมแผนร้ายของตัวเอง",
      "ตัวเอกตัดสินใจก้าวแรกสู่เส้นทางของเขา",
    ],
    2: [
      "ตัวเอกปลอมตัวเข้าใกล้วงการของศัตรู",
      "พบพันธมิตรใหม่ที่คาดไม่ถึง",
      "ศัตรูเริ่มสงสัยตัวตนจริงของตัวเอก",
      "การเผชิญหน้าครั้งแรกที่คมกริบ",
      "เปิดโปงความจริงบางส่วนต่อสาธารณะ",
      "แผนของตัวเอกคืบหน้าแต่มีราคาที่ต้องจ่าย",
    ],
    3: [
      "เหตุไม่คาดฝันพลิกสถานการณ์ทั้งหมด",
      "พันธมิตรซ่อนความลับใหญ่ไว้เบื้องหลัง",
      "ตัวเอกต้องเลือกระหว่างสองทางที่พลิกชีวิต",
      "ความจริงอีกชั้นของเรื่องถูกเปิดเผย",
      "ศัตรูรู้ตัวตนจริงของตัวเอกแล้ว",
    ],
    4: [
      "ศัตรูประกาศสงครามเต็มรูปแบบ",
      "ตัวเอกรวมพลังพันธมิตรทุกฝ่าย",
      "แผนสุดท้ายของตัวร้ายถูกขัดขวาง",
      "ฉากปะทะที่ใหญ่ที่สุดของเรื่อง",
      "ราคาของชัยชนะเริ่มปรากฏ",
    ],
    5: [
      "การเผชิญหน้าสุดท้ายระหว่างตัวเอกกับตัวร้าย",
      "ความจริงทั้งหมดถูกเปิดโปงต่อสาธารณะ",
      "ตัวร้ายได้รับกรรมตามที่ก่อไว้",
      "ปิดฉากด้วยชัยชนะและบทเรียนของตัวเอก",
    ],
  };

  const SHOTS = [
    "slow push-in, medium close-up",
    "whip pan to face, handheld",
    "low-angle hero shot, dramatic sky",
    "over-the-shoulder, shallow depth of field",
    "wide establishing, golden hour",
    "tracking dolly, side profile",
  ];

  const SHORT_HOOKS = [
    "ถึงเวลาแล้ว…",
    "เธอคิดผิดแล้ว…",
    "ทุกอย่างเริ่มจากจุดนี้…",
    "ฉันรอวันนี้มานาน…",
    "อย่าเชื่อใครง่าย ๆ…",
    "คืนนี้ทุกอย่างจะเปลี่ยน…",
    "เขาไม่ใช่คนแบบนั้น…",
    "แผนเริ่มเดินแล้ว…",
    "ยิ่งสายไปเท่าไหร่ ยิ่งอันตราย…",
    "นี่คือความจริงที่เธอต้องรู้…",
  ];

  const VILLAIN_LINES = [
    "แกคิดว่าใครจะเชื่อคนอย่างแก?",
    "อย่ามายุ่งกับแผนของฉัน!",
    "ถึงเวลาต้องจัดการแกแล้ว…",
    "เธอทำให้ทุกอย่างยุ่งยากขึ้น",
    "ฉันรอวันนี้มานานเหมือนกัน",
    "แกไม่มีทางชนะฉันหรอก",
    "ทุกอย่างเป็นของฉันอยู่แล้ว",
    "แค่อีกก้าวเดียวก็จบ…",
  ];

  const CLOSER_LINES = [
    "และมันจะไม่จบแค่นี้…",
    "เดี๋ยวก่อน ยังมีอะไรที่พวกแกไม่รู้…",
    "พรุ่งนี้เจอกัน อย่าพลาดนะ",
    "ความจริงกำลังจะถูกเปิดโปง…",
    "ตอนนี้พวกเขายังไม่รู้เลยว่าใครคือคนชนะ",
    "เกมนี้เพิ่งเริ่มต้นเท่านั้น…",
    "เตรียมตัวรับกรรมที่พวกแกก่อไว้",
    "ฉันจะพิสูจน์ให้ทุกคนเห็น…",
  ];

  function pick(list, i) {
    return list[i % list.length];
  }

  class DramaGenerator {
    constructor(story, options = {}) {
      this.story = story;
      this.style = options.style || "realistic";
      this.episodes = options.episodes || 20;
      this.acts = ACT_BEATS;
    }

    get artStyle() {
      return ART_STYLES[this.style] || ART_STYLES.realistic;
    }

    getArtStyleName(style = this.style) {
      const s = ART_STYLES[style] || ART_STYLES.realistic;
      return s.label;
    }

    generateCameraPrompt(index, story) {
      const style = this.artStyle;
      const shot = pick(SHOTS, index);
      const storyObj = story || this.story;
      return `[${storyObj.flag} ${storyObj.country} | ${storyObj.genre}] ${shot}, ${style.suffix}, cinematic lighting, 8k`;
    }

    buildEpisode(index, cast) {
      const act = actOf(index + 1, this.episodes);
      const beats = this.acts[act];
      const beat = pick(beats, index);
      const protagonist = cast && (cast.find((c) => c.protagonist) || cast[0]);
      const a = (protagonist && protagonist.name) || "ตัวเอก";
      const b = (cast && cast[3] && cast[3].name) || "คู่อริ";
      return {
        ep: index + 1,
        act,
        actName: ACT_NAMES[act],
        beat,
        title: `ตอนที่ ${index + 1}`,
        expanded: false,
        scenes: [
          {
            camera: this.generateCameraPrompt(index),
            action: `${beat} — ${this.story.title}`,
            dialogue: [
              { speaker: a, line: pick(SHORT_HOOKS, index) },
              { speaker: b, line: pick(VILLAIN_LINES, index + 1) },
              { speaker: a, line: pick(CLOSER_LINES, index + 2) },
            ],
          },
        ],
      };
    }

    generateAllEpisodes(cast) {
      const out = [];
      for (let i = 0; i < this.episodes; i++) out.push(this.buildEpisode(i, cast));
      return out;
    }

    exportToFlowFormat(episodes) {
      const style = this.artStyle;
      const lines = [];
      lines.push(`# ${this.story.title} — Flow AI Format`);
      lines.push(`สไตล์ภาพ: ${style.label} (${style.sub})`);
      lines.push(`จำนวนตอน: ${episodes.length}`);
      lines.push("");
      for (const ep of episodes) {
        lines.push(`## ${ep.title}`);
        lines.push(`องก์: ${ep.actName}`);
        lines.push(`บีต: ${ep.beat}`);
        for (const sc of ep.scenes) {
          lines.push(`CAMERA: ${sc.camera}`);
          lines.push(`ACTION: ${sc.action}`);
          for (const d of sc.dialogue) lines.push(`${d.speaker}: ${d.line}`);
        }
        lines.push("");
      }
      return lines.join("\n");
    }
  }

  window.DramaGenerator = DramaGenerator;
  window.ART_STYLES = ART_STYLES;
})();
