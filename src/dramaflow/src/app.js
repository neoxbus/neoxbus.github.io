// app.js — UI for DramaFlow Studio.
// Three screens, one job each: pick a story, set it up, copy the script.
//   #/                          library
//   #/story/<index>             story and settings
//   #/script/<index>-<eps>-<style>   generated script
// Each screen has its own URL so the phone's back button works. Scripts are
// deterministic, so the URL is enough to rebuild one after the browser drops the tab.

(function () {
  const { STORIES, ART_STYLES, ROLE_LABELS, DramaGenerator } = window;
  const { makeTagline, buildCast, randomCastNames, surnameOf, genreLook, motifSvg } = window;

  const EPISODE_CHOICES = [20, 30, 40, 50, 60];
  const STORE_KEY = "dramaflow.v1";

  const $ = (id) => document.getElementById(id);

  // ---------- saved between visits ----------
  // names:   { "<story index>": [four names picked at random] }, absent = original names
  // copied:  { "<progress key>": [episode numbers already copied] }
  // lastCast: progress key of the last script opened, so a renamed cast counts as a new script
  const saved = { episodes: 20, style: "realistic", last: null, lastCast: null, names: {}, copied: {} };
  try {
    Object.assign(saved, JSON.parse(localStorage.getItem(STORE_KEY)) || {});
  } catch {
    // Storage blocked or unreadable: start from the defaults.
  }
  if (!EPISODE_CHOICES.includes(saved.episodes)) saved.episodes = 20;
  if (!ART_STYLES[saved.style]) saved.style = "realistic";

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(saved));
    } catch {
      // Private mode or full storage: the app still works for this visit.
    }
  }

  const filters = { country: "all", genre: "all", query: "" };
  let storyIndex = null; // story on the settings screen
  let script = null; // { key, progress, index, episodes, style, list } on the script screen
  let libraryScroll = 0;

  // ---------- helpers ----------
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  }

  const COPY_FAILED = "คัดลอกไม่ได้ ให้เปิดดูข้อความ แล้วกดค้างเพื่อคัดลอกเอง";

  // "ชื่อไทย (English name)" → both parts, so posters can show the Thai name alone.
  function splitTitle(title) {
    const m = title.match(/^(.*?)\s*\((.+)\)\s*$/);
    return m ? { main: m[1], alt: m[2] } : { main: title, alt: "" };
  }

  // cast.js bakes the realistic suffix into some prompts and leaves it out of others.
  // Normalise, then add the suffix of the style the user picked.
  function castPrompt(character, styleKey) {
    const base = character.promptBase.replace(`, ${ART_STYLES.realistic.suffix}`, "");
    return `${base}, ${ART_STYLES[styleKey].suffix}`;
  }

  // Swap each original name for its replacement wherever the story text mentions it.
  function renameIn(text, index) {
    const names = saved.names[index];
    if (!names) return text;
    const swaps = new Map();
    buildCast(STORIES[index], index).forEach((c, i) => {
      swaps.set(c.mention || c.name, names[i]);
      if (c.family) swaps.set(`ตระกูล${c.family}`, `ตระกูล${surnameOf(names[i])}`);
    });
    // Not followed by a Thai vowel or tone mark, so "นลิน" leaves her twin "นลินี" alone.
    const pattern = new RegExp(`(${[...swaps.keys()].join("|")})(?![\u0E30-\u0E3A\u0E45-\u0E4E])`, "g");
    return text.replace(pattern, (found) => swaps.get(found));
  }

  // The cast with any random names applied. Roles, voices and image prompts are untouched.
  function castOf(index) {
    const names = saved.names[index];
    return buildCast(STORIES[index], index).map((c, i) =>
      names ? { ...c, name: names[i], personality: renameIn(c.personality, index) } : c
    );
  }

  const castVoice = (c) => c.voice.replace(/^.*โทนเสียง:\s*/u, "");

  const scriptKey = (index, episodes, style) => `${index}-${episodes}-${style}`;

  function parseScriptKey(key) {
    const m = /^(\d+)-(\d+)-(\w+)$/.exec(key || "");
    if (!m) return null;
    const parsed = { key, index: +m[1], episodes: +m[2], style: m[3] };
    const valid =
      STORIES[parsed.index] &&
      EPISODE_CHOICES.includes(parsed.episodes) &&
      Object.hasOwn(ART_STYLES, parsed.style);
    return valid ? parsed : null;
  }

  // Copied episodes carry the names they were copied with, so progress is kept per set of names.
  const progressKey = ({ key, index }) =>
    saved.names[index] ? `${key}|${saved.names[index].join("|")}` : key;

  const copiedIn = (key) => new Set(saved.copied[key] || []);

  // ---------- routing ----------
  function go(hash) {
    if (!$("viewLibrary").hidden) libraryScroll = window.scrollY;
    history.pushState({ from: location.hash || "#/" }, "", hash);
    render(true);
  }

  // Step back through history when the parent screen is where we came from,
  // otherwise swap to it, so the phone's back button never loops.
  function goBack(parent) {
    const from = history.state && history.state.from;
    if (from === parent) {
      history.back();
    } else {
      history.replaceState({ from }, "", parent);
      render(true);
    }
  }

  function render(moveFocus) {
    const [, screen, arg] = location.hash.split("/");
    let view = "viewLibrary";
    let title = "DramaFlow Studio";

    if (screen === "story" && /^\d+$/.test(arg) && STORIES[+arg]) {
      view = "viewStory";
      storyIndex = +arg;
      renderStory();
    } else if (screen === "script" && parseScriptKey(arg)) {
      view = "viewScript";
      openScript(parseScriptKey(arg));
    } else {
      renderResume();
    }

    if (view !== "viewLibrary") {
      const index = view === "viewStory" ? storyIndex : script.index;
      title = `${splitTitle(STORIES[index].title).main} | DramaFlow`;
    }
    document.title = title;

    for (const id of ["viewLibrary", "viewStory", "viewScript"]) $(id).hidden = id !== view;
    window.scrollTo({ top: view === "viewLibrary" ? libraryScroll : 0, behavior: "instant" });
    if (moveFocus) $(view).querySelector("h1").focus({ preventScroll: true });
  }

  // ---------- library ----------
  function matches(story, { ignoreGenre = false } = {}) {
    if (filters.country !== "all" && story.country !== filters.country) return false;
    if (!ignoreGenre && filters.genre !== "all" && story.genre !== filters.genre) return false;
    if (filters.query) {
      const text = `${story.title} ${story.genre} ${story.desc} ${story.country}`.toLowerCase();
      if (!text.includes(filters.query.toLowerCase())) return false;
    }
    return true;
  }

  const GENRES = [...new Set(STORIES.map((s) => s.genre))];
  const genreLabel = (genre) => genre.replace("/", " / ");

  function renderGenreSelect() {
    $("genreSelect").innerHTML =
      `<option value="all">ทุกแนว</option>` +
      GENRES.map((g) => {
        const n = STORIES.filter((s) => s.genre === g && matches(s, { ignoreGenre: true })).length;
        const chosen = filters.genre === g;
        return `<option value="${escapeHtml(g)}"${chosen ? " selected" : ""}${n || chosen ? "" : " disabled"}>${escapeHtml(genreLabel(g))} (${n})</option>`;
      }).join("");
    $("genreSelect").classList.toggle("is-on", filters.genre !== "all");
  }

  const elementClass = (story) => `el-${genreLook(story.genre).element}`;

  function posterHtml(story, index) {
    const { main, alt } = splitTitle(story.title);
    return `<a class="poster ${elementClass(story)}" href="#/story/${index}" data-go>
      <span class="art" aria-hidden="true">${motifSvg(story, index)}</span>
      <span class="badge poster-country">${escapeHtml(story.country)}</span>
      <span class="poster-title">${escapeHtml(main)}</span>
      ${alt ? `<span class="sr-only">${escapeHtml(alt)}</span>` : ""}
    </a>`;
  }

  function resultHtml(story, index) {
    return `<a class="result ${elementClass(story)}" href="#/story/${index}" data-go>
      <span class="result-thumb art" aria-hidden="true">${motifSvg(story, index)}</span>
      <span class="result-text">
        <span class="result-title">${escapeHtml(splitTitle(story.title).main)}</span>
        <span class="result-kind">${escapeHtml(story.country)}, ${escapeHtml(genreLabel(story.genre))}</span>
        <span class="result-desc">${escapeHtml(story.desc)}</span>
      </span>
    </a>`;
  }

  function renderStoryList() {
    const box = $("storyList");
    const entries = STORIES.map((story, index) => ({ story, index }));
    const filtering = filters.country !== "all" || filters.genre !== "all" || filters.query;

    if (!filtering) {
      box.innerHTML = GENRES.map((g) => {
        const row = entries.filter((e) => e.story.genre === g);
        return `<section class="rail">
          <div class="rail-head">
            <h2>${escapeHtml(genreLabel(g))}</h2>
            <button type="button" class="link" data-genre="${escapeHtml(g)}" aria-label="ดูแนว${escapeHtml(g)}ทั้งหมด ${row.length} เรื่อง">ดูทั้ง ${row.length} เรื่อง</button>
          </div>
          <div class="rail-row">${row.map((e) => posterHtml(e.story, e.index)).join("")}</div>
        </section>`;
      }).join("");
      return;
    }

    const found = entries.filter((e) => matches(e.story));
    box.innerHTML = found.length
      ? `<div class="results-head"><p role="status">พบ ${found.length} เรื่อง</p><button type="button" class="link" data-clear>ล้างตัวกรอง</button></div>
         <div class="results">${found.map((e) => resultHtml(e.story, e.index)).join("")}</div>`
      : `<div class="empty">
          <h2>ไม่มีเรื่องที่ตรงกับตัวกรองนี้</h2>
          <p>ลองใช้คำที่สั้นลง หรือล้างตัวกรองเพื่อดูครบทั้ง ${STORIES.length} เรื่อง</p>
          <button type="button" class="btn btn-quiet" data-clear>ล้างตัวกรอง</button>
        </div>`;
  }

  function renderResume() {
    const last = parseScriptKey(saved.last);
    if (!last) {
      $("resume").innerHTML = "";
      return;
    }
    const story = STORIES[last.index];
    const done = copiedIn(progressKey(last)).size;
    const status = done >= last.episodes ? `คัดลอกครบ ${last.episodes} ตอนแล้ว` : `คัดลอกแล้ว ${done} จาก ${last.episodes} ตอน`;
    $("resume").innerHTML = `<a class="resume" href="#/script/${last.key}" data-go>
      <span class="resume-text">
        <span class="resume-title">กลับไปทำต่อ: ${escapeHtml(splitTitle(story.title).main)}</span>
        <span>${status}</span>
      </span>
      <span class="chevron" aria-hidden="true"></span>
    </a>`;
  }

  function applyFilters() {
    renderGenreSelect();
    $("countryTabs").querySelectorAll(".chip").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.country === filters.country));
    });
    // Keep the chosen country visible in the swipeable row.
    const chips = $("countryTabs").parentElement;
    const chosen = $("countryTabs").querySelector('[aria-pressed="true"]');
    const centred = chosen.offsetLeft - (chips.clientWidth - chosen.offsetWidth) / 2;
    chips.scrollLeft = filters.country === "all" ? 0 : centred;
    renderStoryList();
  }

  function clearFilters() {
    Object.assign(filters, { country: "all", genre: "all", query: "" });
    $("searchInput").value = "";
    applyFilters();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ---------- story and settings ----------
  function renderStory() {
    const story = STORIES[storyIndex];
    const { main, alt } = splitTitle(story.title);
    $("heroMotif").innerHTML = motifSvg(story, storyIndex);
    $("heroMotif").className = `art ${elementClass(story)}`;
    $("heroKind").textContent = `${story.country}, ${genreLabel(story.genre)}`;
    $("heroTitle").textContent = main;
    $("heroAlt").textContent = alt;

    // Most taglines are just the synopsis again; show only the written ones.
    const tagline = makeTagline(story, storyIndex);
    $("heroTagline").textContent = story.desc.startsWith(tagline) ? "" : renameIn(tagline, storyIndex);
    $("heroSynopsis").textContent = renameIn(story.desc, storyIndex);

    $("settingsForm").elements.episodes.value = String(saved.episodes);
    $("settingsForm").elements.style.value = saved.style;
    renderCast();
    renderGenerateButton();
  }

  function renderCast() {
    const open = new Set(
      [...$("characterGrid").querySelectorAll("details[open]")].map((d) => d.dataset.i)
    );
    const sameStory = $("characterGrid").dataset.story === String(storyIndex);
    $("characterGrid").dataset.story = storyIndex;
    $("resetNamesBtn").hidden = !saved.names[storyIndex];
    $("characterGrid").innerHTML = castOf(storyIndex)
      .map(
        (c, i) => `<article class="character">
          <div class="character-head">
            <h3>${escapeHtml(c.name)}</h3>
            <span class="role">${escapeHtml(ROLE_LABELS[c.role])}</span>
          </div>
          <p>${escapeHtml(c.personality)}</p>
          <p class="voice">เสียง: ${escapeHtml(castVoice(c))}</p>
          <button type="button" class="btn btn-quiet" data-cast="${i}">คัดลอกพรอมต์ภาพ</button>
          <details data-i="${i}"${sameStory && open.has(String(i)) ? " open" : ""}>
            <summary>ดูพรอมต์</summary>
            <p class="prompt" lang="en">${escapeHtml(castPrompt(c, saved.style))}</p>
          </details>
        </article>`
      )
      .join("");
  }

  function renderGenerateButton() {
    const key = scriptKey(storyIndex, saved.episodes, saved.style);
    $("generateBtn").textContent =
      saved.last === key && (saved.lastCast || key) === progressKey({ key, index: storyIndex })
        ? `เปิดบท ${saved.episodes} ตอนที่สร้างไว้`
        : `สร้างบท ${saved.episodes} ตอน`;
  }

  // names = four new names, or null to go back to the original cast
  function setNames(names) {
    const index = storyIndex;
    // Drop progress saved under random names that can no longer be reached.
    for (const key of Object.keys(saved.copied)) {
      if (key.startsWith(`${index}-`) && key.includes("|")) delete saved.copied[key];
    }
    if (names) saved.names[index] = names;
    else delete saved.names[index];
    save();
    renderStory();
    showToast(names ? "สุ่มชื่อตัวละครใหม่แล้ว" : "กลับไปใช้ชื่อเดิมแล้ว");
  }

  async function copyCastPrompt(i) {
    const c = castOf(storyIndex)[i];
    const ok = await copyToClipboard(castPrompt(c, saved.style));
    showToast(ok ? `คัดลอกพรอมต์ของ${c.name}แล้ว` : COPY_FAILED);
  }

  // ---------- script ----------
  function openScript(parsed) {
    const progress = progressKey(parsed);
    if (!script || script.progress !== progress) {
      const story = STORIES[parsed.index];
      const generator = new DramaGenerator(story, parsed);
      script = {
        ...parsed,
        progress,
        generator,
        list: generator.generateAllEpisodes(castOf(parsed.index)),
      };
      renderEpisodes();
    }
    if (saved.last !== script.key || saved.lastCast !== progress) {
      saved.last = script.key;
      saved.lastCast = progress;
      save();
    }
    $("scriptTitle").textContent = splitTitle(STORIES[script.index].title).main;
    $("scriptMeta").textContent = `${ART_STYLES[script.style].label}, ตอนละไม่เกิน 10 วินาที`;
    renderProgress();
  }

  function episodeHtml(ep) {
    const scenes = ep.scenes
      .map(
        (sc) => `<dl class="subcard scene">
          <dt>พรอมต์ภาพ</dt><dd class="prompt">${escapeHtml(sc.camera)}</dd>
          <dt>เหตุการณ์</dt><dd>${escapeHtml(sc.action)}</dd>
          <dt>บทพูด</dt><dd>${sc.dialogue
            .map((d) => `<p class="line"><b>${escapeHtml(d.speaker)}</b> ${escapeHtml(d.line)}</p>`)
            .join("")}</dd>
        </dl>`
      )
      .join("");
    return `<article class="episode" data-ep="${ep.ep}">
      <div class="episode-row">
        <button type="button" class="episode-toggle" aria-expanded="false" aria-controls="ep-${ep.ep}">
          <span class="episode-name">ตอนที่ ${ep.ep}<span class="caret" aria-hidden="true"></span></span>
          <span class="episode-beat">${escapeHtml(ep.beat)}</span>
        </button>
        <button type="button" class="btn btn-quiet copy-ep" data-copy-ep="${ep.ep}"></button>
      </div>
      <div class="episode-body" id="ep-${ep.ep}" hidden>${scenes}</div>
    </article>`;
  }

  function renderEpisodes() {
    const acts = [];
    for (const ep of script.list) {
      const current = acts[acts.length - 1];
      if (current && current.act === ep.act) current.list.push(ep);
      else acts.push({ act: ep.act, name: ep.actName.replace(/\s*\(.*\)/, ""), list: [ep] });
    }
    $("episodesList").innerHTML = acts
      .map(({ name, list }) => {
        const first = list[0].ep;
        const last = list[list.length - 1].ep;
        const range = first === last ? `ตอน ${first}` : `ตอน ${first}–${last}`;
        return `<section class="card act">
          <h3>${escapeHtml(name)} <span>${range}</span></h3>
          ${list.map(episodeHtml).join("")}
        </section>`;
      })
      .join("");
    renderExpandAll();
  }

  const episodeCard = (n) => $("episodesList").querySelector(`.episode[data-ep="${n}"]`);

  function setExpanded(card, open) {
    card.querySelector(".episode-toggle").setAttribute("aria-expanded", String(open));
    card.querySelector(".episode-body").hidden = !open;
  }

  const anyExpanded = () => !!$("episodesList").querySelector('[aria-expanded="true"]');

  function renderExpandAll() {
    $("toggleExpandAllBtn").textContent = anyExpanded() ? "ย่อทุกตอน" : "เปิดดูทุกตอน";
  }

  const nextEpisode = () => {
    const done = copiedIn(script.progress);
    return script.list.find((ep) => !done.has(ep.ep));
  };

  function renderProgress() {
    const done = copiedIn(script.progress);
    const total = script.list.length;
    $("progressText").textContent =
      done.size >= total ? `คัดลอกครบ ${total} ตอนแล้ว` : `คัดลอกแล้ว ${done.size} จาก ${total} ตอน`;
    $("progressFill").style.width = `${(done.size / total) * 100}%`;
    $("resetCopiedBtn").hidden = done.size === 0;

    for (const ep of script.list) {
      const btn = episodeCard(ep.ep).querySelector(".copy-ep");
      const isDone = done.has(ep.ep);
      btn.textContent = isDone ? "คัดลอกแล้ว" : "คัดลอก";
      btn.classList.toggle("is-done", isDone);
      btn.setAttribute("aria-label", isDone ? `คัดลอกตอนที่ ${ep.ep} อีกครั้ง` : `คัดลอกตอนที่ ${ep.ep}`);
    }

    const next = nextEpisode();
    $("copyNextBtn").textContent = next ? `คัดลอกตอนที่ ${next.ep}` : "เลือกเรื่องใหม่";
  }

  function setCopied(episodes) {
    if (episodes.length) saved.copied[script.progress] = episodes;
    else delete saved.copied[script.progress];
    save();
    renderProgress();
  }

  function episodeToText(ep) {
    const lines = [`${ep.title} (${ep.actName})`, `บีต: ${ep.beat}`];
    for (const sc of ep.scenes) {
      lines.push(`CAMERA: ${sc.camera}`, `ACTION: ${sc.action}`);
      for (const d of sc.dialogue) lines.push(`${d.speaker}: ${d.line}`);
    }
    return lines.join("\n");
  }

  async function copyEpisode(n) {
    const ep = script.list.find((e) => e.ep === n);
    if (!(await copyToClipboard(episodeToText(ep)))) {
      showToast(COPY_FAILED);
      return false;
    }
    setCopied([...copiedIn(script.progress).add(n)]);
    showToast(`คัดลอกตอนที่ ${n} แล้ว`);
    return true;
  }

  async function copyNext() {
    const next = nextEpisode();
    if (!next) {
      go("#/");
      return;
    }
    if (await copyEpisode(next.ep)) episodeCard(next.ep).scrollIntoView({ block: "center" });
  }

  const flowText = () => script.generator.exportToFlowFormat(script.list);

  async function copyAll() {
    if (!(await copyToClipboard(flowText()))) {
      showToast(COPY_FAILED);
      return;
    }
    setCopied(script.list.map((ep) => ep.ep));
    showToast(`คัดลอกครบ ${script.list.length} ตอนแล้ว`);
  }

  function downloadTxt() {
    const url = URL.createObjectURL(new Blob([flowText()], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${STORIES[script.index].title}-flow-script.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("บันทึกไฟล์ .txt แล้ว");
  }

  // ---------- events ----------
  function buildSettings() {
    $("episodeSelectorGroup").innerHTML = EPISODE_CHOICES.map(
      (n) => `<label><input type="radio" name="episodes" value="${n}" aria-label="${n} ตอน"><span>${n}</span></label>`
    ).join("");
    $("styleSelectorGroup").innerHTML = Object.entries(ART_STYLES)
      .map(
        ([key, s]) => `<label><input type="radio" name="style" value="${key}">
          <span><b>${escapeHtml(s.label)}</b><small>${escapeHtml(s.sub)}</small></span></label>`
      )
      .join("");
  }

  function wireEvents() {
    window.addEventListener("popstate", () => render(true));

    // In-app links keep real hrefs (open in new tab works) but record where we came from.
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[data-go]");
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      go(link.getAttribute("href"));
    });

    $("searchInput").addEventListener("input", (e) => {
      filters.query = e.target.value.trim();
      applyFilters();
    });
    $("countryTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-country]");
      if (!btn) return;
      filters.country = btn.dataset.country;
      applyFilters();
    });
    $("genreSelect").addEventListener("change", (e) => {
      filters.genre = e.target.value;
      applyFilters();
    });
    $("storyList").addEventListener("click", (e) => {
      if (e.target.closest("[data-clear]")) clearFilters();
      const more = e.target.closest("[data-genre]");
      if (!more) return;
      filters.genre = more.dataset.genre;
      applyFilters();
      window.scrollTo({ top: 0, behavior: "instant" });
    });

    document.querySelector("[data-back]").addEventListener("click", (e) => goBack(e.currentTarget.dataset.back));
    $("scriptBack").addEventListener("click", () => goBack(`#/story/${script.index}`));

    $("settingsForm").addEventListener("submit", (e) => e.preventDefault());
    $("settingsForm").addEventListener("change", (e) => {
      if (e.target.name === "episodes") saved.episodes = Number(e.target.value);
      if (e.target.name === "style") {
        saved.style = e.target.value;
        renderCast();
      }
      save();
      renderGenerateButton();
    });
    $("randomNamesBtn").addEventListener("click", () => {
      const current = castOf(storyIndex).map((c) => c.name);
      setNames(randomCastNames(STORIES[storyIndex], current));
    });
    $("resetNamesBtn").addEventListener("click", () => setNames(null));
    $("characterGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cast]");
      if (btn) copyCastPrompt(Number(btn.dataset.cast));
    });
    $("generateBtn").addEventListener("click", () => {
      go(`#/script/${scriptKey(storyIndex, saved.episodes, saved.style)}`);
    });

    $("episodesList").addEventListener("click", (e) => {
      const copy = e.target.closest("[data-copy-ep]");
      if (copy) {
        copyEpisode(Number(copy.dataset.copyEp));
        return;
      }
      const toggle = e.target.closest(".episode-toggle");
      if (!toggle) return;
      setExpanded(toggle.closest(".episode"), toggle.getAttribute("aria-expanded") !== "true");
      renderExpandAll();
    });
    $("toggleExpandAllBtn").addEventListener("click", () => {
      const open = !anyExpanded();
      $("episodesList").querySelectorAll(".episode").forEach((card) => setExpanded(card, open));
      renderExpandAll();
    });
    $("resetCopiedBtn").addEventListener("click", () => setCopied([]));
    $("copyNextBtn").addEventListener("click", copyNext);
    $("copyAllFlowBtn").addEventListener("click", copyAll);
    $("downloadTxtBtn").addEventListener("click", downloadTxt);
  }

  // ---------- boot ----------
  history.scrollRestoration = "manual";
  buildSettings();
  applyFilters();
  wireEvents();
  render(false);
})();
