/* เปลี่ยนข้อมูลใน content.js เป็นหน้าเว็บ ปกติไม่ต้องแก้ไฟล์นี้ */
const SiteRender = (() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
  // ภาษาไทยเว้นวรรคระหว่างวลี หัวข้อจึงขึ้นบรรทัดใหม่ที่วรรคก่อน ไม่ตัดกลางวลี
  const phrases = (s) => esc(s).split(' ').map((w) => `<span class="ph">${w}</span>`).join(' ');
  const has = (list) => Array.isArray(list) && list.length > 0;
  const each = (list, fn) => (list || []).map(fn).join('');
  const mailto = (email, subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  // ตำแหน่งไอคอน ภาพเคลื่อนไหวเติมโดย icons.js ถ้าโหลดไม่ได้ข้อความยังครบ
  const icon = (name) => `<span class="ic" data-icon="${name}" aria-hidden="true"></span>`;
  const pick = (names, i) => icon(names[i % names.length]);

  const invites = (c) => `
    <div class="invites">
      <a class="button" href="${esc(mailto(c.email, c.workSubject))}">${icon('briefcase')}${esc(c.workLabel)}</a>
      <a class="button button-outline" href="${esc(mailto(c.email, c.speakSubject))}">${icon('microphone')}${esc(c.speakLabel)}</a>
    </div>`;

  const nav = (c, page = 'home') => {
    const links = page === 'playground'
      ? (c.projects || []).map((p, i) => [`project-${i + 1}`, p.name])
      : [['think', 'แนวคิด'], ['to', 'วิธีทำงาน'], ['impact', 'ผลลัพธ์']];
    if (page === 'home' && (has(c.topics) || has(c.coaching))) links.push(['speaking', has(c.topics) ? 'บรรยาย' : 'โค้ชชิง']);
    links.push(['contact', 'ติดต่อ']);
    return each(links, ([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`);
  };

  const worldSwitch = (c, play) => {
    const [work, rest] = play ? c.switchOnPlay : c.switchOnWork;
    return `
      <div class="world-bar"><div class="worlds"><span>${esc(work)}</span>
        <button type="button" role="switch" aria-checked="${play}" aria-label="${esc(rest)}"><i></i></button>
        <span>${esc(rest)}</span></div></div>`;
  };

  // ขึ้นเฉพาะตอนเว็บเปิดโลกพักผ่อนให้เอง ผู้ชมจึงยังไม่รู้ว่ามีหน้างาน
  const why = (c, reason) => `<p class="why">${esc(reason)} จึงเปิด${esc(c.switchOnPlay[1])}ให้ก่อน
        <a href="./#top" data-flip>ดูงาน ${esc(c.role.replace(/ Manager$/, ''))}</a></p>`;

  const hero = (c, play) => `
    <section class="hero${c.photo ? ' has-photo' : ''}" id="top">
      ${play || has(c.projects) ? worldSwitch(c, play) : ''}
      <h1 class="core" aria-label="${play ? 'Think ahead to play and build' : 'Think ahead to drive impact'}">
        <span class="core-think" aria-hidden="true">THINK AHEAD</span>
        <span class="core-to" aria-hidden="true">TO<i class="thread"></i></span>
        <span class="core-impact" aria-hidden="true">${play ? 'PLAY &amp; BUILD' : 'DRIVE IMPACT'}</span>
      </h1>
      ${c.photo ? `<img class="portrait" src="${esc(c.photo)}" alt="ภาพถ่ายของ ${esc(c.name)}">` : ''}
      <div class="intro">
        <p class="who"><strong>${esc(c.name)}</strong><span>${esc(play && c.playgroundRole ? c.playgroundRole : `${c.role}, ${c.company}`)}</span></p>
        <div><p class="bio">${esc(play ? c.playgroundText : c.bio)}</p>${play
          ? `<div class="invites"><a class="button" href="#project-1">${icon('zap')}${esc(c.playLabel)}</a></div>` : invites(c)}</div>
      </div>
    </section>`;

  const highlights = (c) => (has(c.highlights) ? `
    <dl class="highlights wrap">${each(c.highlights.slice(0, 3), (h) => `
      <div><dt>${esc(h.label)}</dt><dd>${esc(h.value)}</dd></div>`)}
    </dl>` : '');

  const chapterHead = (word, title, text) => `
      <header class="chapter-head">
        <h2><span class="word" lang="en">${word}</span> <span class="chapter-title">${phrases(title)}</span></h2>
        ${text ? `<p>${esc(text)}</p>` : ''}
      </header>`;

  const think = (c) => `
    <section class="chapter wrap" id="think">
      ${chapterHead('THINK AHEAD', c.thinkTitle)}
      <div class="principles has-lead">${each(c.principles, (p) => `
        <article><h3>${phrases(p.title)}</h3><p>${esc(p.text)}</p></article>`)}
      </div>
    </section>`;

  const to = (c) => `
    <section class="chapter wrap" id="to">
      ${chapterHead('TO', c.toTitle, c.toText)}
      <ol class="journey">${each(c.steps, (s) => `
        <li><h3 lang="en">${esc(s.title)}</h3><p>${esc(s.text)}</p>
          <p class="ai"><strong>AI ช่วย</strong> ${esc(s.ai)}</p></li>`)}
      </ol>
    </section>`;

  const impact = (c) => `
    <section class="impact" id="impact"><div class="chapter wrap">
      ${chapterHead('DRIVE IMPACT', c.impactTitle)}
      ${has(c.cases) ? `
      ${c.casesAreExamples ? `<p class="cases-note">${esc(c.casesNote)}</p>` : ''}
      <div class="cases">${each(c.cases, (k) => `
        <article><h3>${phrases(k.title)}</h3><dl>
          <div><dt>ปัญหา</dt><dd>${esc(k.problem)}</dd></div>
          <div><dt>วิธีดูแล</dt><dd>${esc(k.action)}</dd></div>
          <div class="result"><dt>${c.casesAreExamples ? 'ผลที่มุ่งให้เกิด' : 'ผลลัพธ์'}</dt><dd>${esc(k.result)}</dd></div>
        </dl></article>`)}
      </div>
      <div class="ask"><p>${esc(c.askTitle)}</p><a class="button" href="${esc(mailto(c.email, c.askSubject))}">${esc(c.askLabel)}</a></div>` : `
      <p class="cases-note">เป้าหมายที่ใช้กำหนดทิศทางการทำงาน</p>
      <div class="principles">${each(c.goals, (g) => `
        <article><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p></article>`)}
      </div>`}
    </div></section>`;

  const coaching = (c) => (has(c.coaching) ? `
      <div class="coaching"><div><h3>${phrases(c.coachingTitle)}</h3><p>${esc(c.coachingText)}</p></div>
        <p class="coaching-how">${each(c.coaching, (k) => `<strong>${esc(k.title)}</strong> ${esc(k.text)} `)}</p></div>` : '');

  const speaking = (c) => (has(c.topics) || has(c.coaching) ? `
    <section class="chapter wrap" id="speaking">
      <h2 class="plain-title">${has(c.topics) ? 'บรรยายและโค้ชชิง' : 'โค้ชชิง'}</h2>
      ${each(c.topics, (t) => `
      <article class="topic">
        <div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>
          <p class="audience"><strong>เหมาะกับ</strong> ${esc(t.audience)}</p>
          ${t.format ? `<p class="audience"><strong>รูปแบบ</strong> ${esc(t.format)}</p>` : ''}
          <a class="button" href="${esc(mailto(c.email, c.speakSubject + t.title))}">เชิญบรรยายหัวข้อนี้</a></div>
        <div><h4>ผู้ฟังจะได้</h4><ul>${each(t.takeaways, (x) => `<li>${esc(x)}</li>`)}</ul></div>
      </article>`)}${coaching(c)}
    </section>` : '');

  // โลโก้ที่ชุดไอคอนเคลื่อนไหวไม่มี ใช้เส้นแบบเดียวกัน
  const LOGOS = {
    facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
    instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01',
    tiktok: 'M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.5a6.5 6.5 0 1 1-8-6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z',
    line: 'M21 10.663c0-4.224-4.041-7.663-9-7.663s-9 3.439-9 7.663c0 3.783 3.201 6.958 7.527 7.56 1.053.239.932.644.696 2.133-.039.238-.184.932.777.512.96-.42 5.18-3.201 7.073-5.48 1.304-1.504 1.927-3.029 1.927-4.715z',
  };
  const logo = (key) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LOGOS[key]}"/></svg>`;

  const socials = (c) => {
    const list = [['line', 'LINE'], ['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']].filter(([key]) => c[key]);
    return has(list) ? `<ul class="socials" aria-label="ช่องทางติดต่ออื่น">${each(list, ([key, name]) => `
        <li><a href="${esc(c[key])}" target="_blank" rel="noopener">${LOGOS[key] ? logo(key) : icon(key)}${name}</a></li>`)}
      </ul>` : '';
  };

  const contact = (c) => `
    <section class="chapter wrap contact" id="contact">
      <h2 class="plain-title">${phrases(c.contactTitle)}</h2>
      <p>${esc(c.contactText)}</p>
      ${invites(c)}
      <p class="address"><a href="mailto:${esc(c.email)}">${icon('mail')}${esc(c.email)}</a>
        <button type="button" class="copy" data-copy="${esc(c.email)}">${icon('copy')}<span aria-live="polite">คัดลอกอีเมล</span></button></p>
      ${socials(c)}
    </section>`;

  const footer = (c) => `
    <footer class="site-foot wrap">
      <p>${esc(c.footer)}</p>
    </footer>`;

  const peek = (c) => (has(c.projects) ? `
    <section class="peek"><div class="wrap">
      <div><h2>${phrases(c.peekTitle)}</h2><p>${esc(c.peekText)}</p>
        <a class="button" href="playground.html" data-flip>${icon('zap')}${esc(c.peekLabel)}</a></div>
      <div class="stack">${each(c.projects.filter((p) => p.image).slice(0, 3), (p) => `
        <figure><img${p.cropLeft ? ' class="crop-left"' : ''} src="${esc(p.image)}" alt="" loading="lazy"><figcaption>${esc(p.name)}</figcaption></figure>`)}
      </div>
    </div></section>` : '');

  const projects = (c) => `
    <section class="projects wrap">${each(c.projects, (p, i) => `
      <article class="project${p.image ? '' : ' no-image'}" id="project-${i + 1}">
        ${p.image ? shot(p) : ''}
        <div>${pick(['star', 'calendar', 'video'], i)}<h2>${esc(p.name)}</h2><p class="tagline">${esc(p.tagline)}</p>
          <p>${esc(p.what)}</p><p class="learned"><strong>ทักษะที่ใช้กับงานได้</strong> ${esc(p.learned)}</p>
          ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
          ${p.link ? `<a class="button" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.linkLabel || 'เปิดเว็บ')}</a>` : ''}
        </div>
      </article>`)}
    </section>`;

  // กดที่ภาพได้ด้วย แต่ข้ามตอนใช้คีย์บอร์ด เพราะมีปุ่มไปที่เดียวกันอยู่ข้างๆ
  const shot = (p) => {
    const img = `<img src="${esc(p.image)}" alt="${esc(p.imageAlt)}">`;
    return p.link ? `<a class="shot"${p.live ? ' data-live' : ''} href="${esc(p.link)}" target="_blank" rel="noopener" tabindex="-1">${img}</a>` : `<div class="shot">${img}</div>`;
  };

  const home = (c) => `<main id="main">${hero(c, false)}${highlights(c)}${think(c)}${to(c)}${impact(c)}${speaking(c)}${peek(c)}${contact(c)}</main>${footer(c)}`;

  const playground = (c) => `<main id="main">${hero(c, true)}${projects(c)}${contact(c)}</main>${footer(c)}`;

  return { esc, phrases, mailto, nav, why, home, playground };
})();

if (typeof module !== 'undefined') module.exports = SiteRender;
