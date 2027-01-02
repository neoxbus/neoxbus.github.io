/* เปลี่ยนข้อมูลใน content.js เป็นสไลด์ แต่ละแผ่นบอกด้วยว่ามาจากส่วนไหนของหน้า (at) */
const SiteSlides = (() => {
  const { esc, phrases } = typeof require === 'undefined' ? SiteRender : require('./render.js');
  const each = (list, fn) => (list || []).map(fn).join('');
  const word = (w) => `<p class="s-word" lang="en">${w}<i></i></p>`;
  const cols = (list) => `<div class="s-cols">${each(list, (x) => `
    <div><h3>${phrases(x.title)}</h3><p>${esc(x.text)}</p>${x.ai ? `<p class="s-ai"><strong>AI ช่วย</strong> ${esc(x.ai)}</p>` : ''}</div>`)}</div>`;

  const title = (c, play) => ({ at: 'top', html: `
    <div class="s-cover${c.photo ? ' has-image' : ''}"><div>
      <h2 class="s-core" lang="en"><span>THINK AHEAD</span><span class="s-to">TO<i></i></span><span>${play ? 'PLAY &amp; BUILD' : 'DRIVE IMPACT'}</span></h2>
      <p class="s-who"><strong>${esc(c.name)}</strong>${esc(play && c.playgroundRole ? c.playgroundRole : `${c.role}, ${c.company}`)}</p>
    </div>${c.photo ? `<img src="${esc(c.photo)}" alt="ภาพถ่ายของ ${esc(c.name)}">` : ''}</div>` });

  const contact = (c) => ({ at: 'contact', html: `
    <div class="s-end"><h2>${phrases(c.contactTitle)}</h2><p>${esc(c.contactText)}</p>
      <p class="s-mail"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p><p>neoxbus.github.io</p></div>` });

  const home = (c) => [
    title(c, false),
    ...(c.highlights?.length ? [{ at: 'top', html: cols(c.highlights.slice(0, 3).map((h) => ({ title: h.value, text: h.label }))) }] : []),
    { at: 'think', html: `${word('THINK AHEAD')}<h2>${phrases(c.thinkTitle)}</h2>${cols(c.principles)}` },
    { at: 'to', html: `${word('TO')}<h2>${phrases(c.toTitle)}</h2>${cols(c.steps)}` },
    ...(c.cases?.length ? c.cases.map((k) => ({ at: 'impact', html: `${word('DRIVE IMPACT')}<h2>${phrases(k.title)}</h2>
      ${cols([{ title: 'ปัญหา', text: k.problem }, { title: 'วิธีดูแล', text: k.action }, { title: c.casesAreExamples ? 'ผลที่มุ่งให้เกิด' : 'ผลลัพธ์', text: k.result }])}
      ${c.casesAreExamples ? `<p class="s-note">${esc(c.casesNote)}</p>` : ''}` }))
      : [{ at: 'impact', html: `${word('DRIVE IMPACT')}<h2>${phrases(c.impactTitle)}</h2>${cols(c.goals)}` }]),
    ...(c.topics || []).map((t) => ({ at: 'speaking', html: `<p class="s-kicker">หัวข้อบรรยาย</p><h2>${phrases(t.title)}</h2><p>${esc(t.text)}</p>
      <ul>${each(t.takeaways, (x) => `<li>${esc(x)}</li>`)}</ul>` })),
    ...(c.coaching?.length ? [{ at: 'speaking', html: `<h2>${phrases(c.coachingTitle)}</h2><p>${esc(c.coachingText)}</p>${cols(c.coaching)}` }] : []),
    contact(c),
  ];

  const playground = (c) => [
    title(c, true),
    ...(c.projects || []).map((p, i) => ({ at: `project-${i + 1}`, html: `
      <div class="s-project${p.image ? ' has-image' : ''}">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.imageAlt)}">` : ''}
        <div><h2>${esc(p.name)}</h2><p>${esc(p.tagline)}</p><p class="s-ai"><strong>ทักษะที่ใช้กับงานได้</strong> ${esc(p.learned)}</p>
        ${p.note ? `<p class="s-note">${esc(p.note)}</p>` : ''}</div></div>` })),
    contact(c),
  ];
  return { home, playground };
})();

if (typeof module !== 'undefined') module.exports = SiteSlides;
