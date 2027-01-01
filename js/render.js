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
    if (page === 'home' && has(c.topics)) links.push(['speaking', 'บรรยาย']);
    links.push(['contact', 'ติดต่อ']);
    return each(links, ([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`);
  };

  const worldSwitch = (c, play) => `
      <div class="world-bar"><div class="worlds"><span>เวลางาน</span>
        <button type="button" role="switch" aria-checked="${play}" aria-label="นอกเวลางาน"><i></i></button>
        <span>นอกเวลางาน</span></div>${play ? `
        <a class="button button-ink" href="./#top" data-flip>${icon('briefcase')}ดูงาน ${esc(c.role.replace(/ Manager$/, ''))}</a>` : ''}</div>`;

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
      <div class="principles with-icons">${each(c.principles, (p, i) => `
        <article>${pick(['activity', 'target', 'user-check'], i)}<h3>${phrases(p.title)}</h3><p>${esc(p.text)}</p></article>`)}
      </div>
    </section>`;

  const to = (c) => `
    <section class="chapter wrap" id="to">
      ${chapterHead('TO', c.toTitle, c.toText)}
      <ol class="journey">${each(c.steps, (s, i) => `
        <li>${pick(['log-in', 'bar-chart-2', 'refresh', 'trending-up'], i)}<h3 lang="en">${esc(s.title)}</h3><p>${esc(s.text)}</p>
          <p class="ai"><strong>AI ช่วย</strong> ${esc(s.ai)}</p></li>`)}
      </ol>
      ${has(c.coaching) ? `<div class="coaching">
        <div><h3>${phrases(c.coachingTitle)}</h3><p>${esc(c.coachingText)}</p></div>
        <dl>${each(c.coaching, (k, i) => `<div><dt>${pick(['headphones', 'users', 'bookmark'], i)}${esc(k.title)}</dt><dd>${esc(k.text)}</dd></div>`)}</dl>
      </div>` : ''}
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

  const speaking = (c) => (has(c.topics) ? `
    <section class="chapter wrap" id="speaking">
      <h2 class="plain-title">หัวข้อบรรยาย</h2>
      ${each(c.topics, (t) => `
      <article class="topic">
        <div>${icon('microphone')}<h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>
          <p class="audience"><strong>เหมาะกับ</strong> ${esc(t.audience)}</p>
          ${t.format ? `<p class="audience"><strong>รูปแบบ</strong> ${esc(t.format)}</p>` : ''}
          <a class="button" href="${esc(mailto(c.email, c.speakSubject + t.title))}">เชิญบรรยายหัวข้อนี้</a></div>
        <div><h4>ผู้ฟังจะได้</h4><ul>${each(t.takeaways, (x) => `<li>${esc(x)}</li>`)}</ul></div>
      </article>`)}
    </section>` : '');

  const contact = (c) => `
    <section class="chapter wrap contact" id="contact">
      <h2 class="plain-title">${phrases(c.contactTitle)}</h2>
      <p>${esc(c.contactText)}</p>
      ${invites(c)}
      <p class="address"><a href="mailto:${esc(c.email)}">${icon('mail')}${esc(c.email)}</a>
        <button type="button" class="copy" data-copy="${esc(c.email)}">${icon('copy')}<span aria-live="polite">คัดลอกอีเมล</span></button></p>
      ${c.linkedin ? `<p><a class="linkedin" href="${esc(c.linkedin)}" target="_blank" rel="noopener">${icon('linkedin')}LinkedIn</a></p>` : ''}
    </section>`;

  const footer = (c) => `
    <footer class="site-foot wrap">
      <p>เว็บไซต์ส่วนตัวของ ${esc(c.name)} ความเห็นในเว็บเป็นของเจ้าของเว็บ ไม่ใช่ของบริษัท</p>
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

  return { esc, mailto, nav, home, playground };
})();

if (typeof module !== 'undefined') module.exports = SiteRender;
