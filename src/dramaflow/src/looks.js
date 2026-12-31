// looks.js — element colour and motif for each genre.
// "element" is one of the five palettes in STYLE-GUIDE.md and maps to the .el-* classes
// in styles.css. Ten genres share five palettes, so the motif tells them apart.

(function () {
  const GENRE_LOOKS = {
    "ดราม่า/ล้างแค้น": {
      element: "fire",
      motif: '<path d="M-40-30h110L34 62zM170-40 60 60l110 50zM-10 92l52-20 26 70z"/>',
    },
    "โรแมนติก/รักหวาน": {
      element: "fire",
      motif: '<circle cx="46" cy="50" r="36"/><circle cx="80" cy="50" r="36"/>',
    },
    "สยองขวัญ/สิ่งลี้ลับ": {
      element: "metal",
      motif: '<path d="M78 8a44 44 0 1 0 28 62A36 36 0 1 1 78 8z"/><path d="M-40 150 12 74l8 18 12-36 40 94z"/>',
    },
    "แอ็กชัน/มาเฟีย": {
      element: "earth",
      motif: '<path d="M-6 92 70-6h16L10 92zM26 92l76-98h8L34 92zM50 92l76-98h26L76 92z"/>',
    },
    "กำลังภายใน/ย้อนยุค": {
      element: "wood",
      motif: '<circle cx="84" cy="30" r="18"/><path d="M-50 150 34 38l24 36 18-24 90 100z"/>',
    },
    "สืบสวน/อาชญากรรม": {
      element: "water",
      motif: '<path fill-rule="evenodd" d="M54 6a38 38 0 1 0 0 76 38 38 0 0 0 0-76zm0 12a26 26 0 1 1 0 52 26 26 0 0 1 0-52z"/><path d="m82 68 34 34-9 9-34-34z"/><circle cx="54" cy="44" r="10"/>',
    },
    "ดนตรี/วงการบันเทิง": {
      element: "fire",
      motif: '<path d="M8 52h12v98H8zM28 28h12v122H28zM48 8h12v142H48zM68 38h12v112H68zM88 18h12v132H88zM108 60h12v90h-12z"/>',
    },
    "ไซไฟ/เอาชีวิตรอด": {
      element: "wood",
      motif: '<circle cx="62" cy="48" r="26"/><path fill-rule="evenodd" d="M4 70C-4 54 34 28 70 16s58-6 50 10-42 40-74 50-36 4-42-6zm8-4c6 6 22 2 44-6 28-10 52-28 54-34 1-5-16-4-40 5C42 42 10 58 12 66z"/>',
    },
    "ธุรกิจ/มหาเศรษฐี": {
      element: "earth",
      motif: '<path d="M4 46h24v104H4zM34 14h26v136H34zM66 32h20v118H66zM92 56h26v94H92z"/>',
    },
    "การแพทย์/หมอเทวดา": {
      element: "water",
      motif: '<path d="M46 6h28v28h28v28H74v28H46V62H18V34h28z"/>',
    },
  };
  const FALLBACK = { element: "metal", motif: '<circle cx="60" cy="48" r="38"/>' };

  function genreLook(genre) {
    return GENRE_LOOKS[genre] || FALLBACK;
  }

  // The same genre repeats in a row of posters, so each story shifts and scales the motif.
  function motifSvg(story, index) {
    const dx = ((index * 37) % 28) - 4;
    const dy = ((index * 23) % 10) - 4;
    const scale = 0.8 + ((index * 13) % 5) * 0.06;
    return `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" focusable="false"><g transform="translate(${dx} ${dy}) scale(${scale.toFixed(2)})">${genreLook(story.genre).motif}</g></svg>`;
  }

  window.genreLook = genreLook;
  window.motifSvg = motifSvg;
})();
