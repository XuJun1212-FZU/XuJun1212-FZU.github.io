(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // Navigation and reading progress
  const header = $(".site-header");
  const nav = $("#siteNav");
  const toggle = $("#navToggle");
  const navLinks = all("a", nav);
  const sections = navLinks.map(link => $(link.hash));
  const progress = $(".scroll-progress");
  const topLink = $(".back-top");
  const footerTopLink = $(".foot-small a");
  const setOpen = open => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    nav.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  header.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("pointerdown", e => { if (!header.contains(e.target)) setOpen(false); });
  header.addEventListener("focusout", e => { if (!header.contains(e.relatedTarget)) setOpen(false); });
  matchMedia("(min-width: 1081px)").addEventListener("change", () => setOpen(false));

  let ticking = false;
  let previous = -1;
  function syncNavigation() {
    ticking = false;
    const maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const edge = header.offsetHeight + Math.min(100, innerHeight * .16);
    const fraction = Math.max(0, Math.min(1, scrollY / maxY));
    let index = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= edge) index = i; });
    if (fraction >= .999) index = navLinks.length - 1;
    if (index !== previous) {
      navLinks[previous]?.removeAttribute("aria-current");
      navLinks[index].setAttribute("aria-current", "location");
      previous = index;
    }
    progress.style.transform = "scaleX(" + fraction + ")";
    topLink.hidden = scrollY < innerHeight || footerTopLink.getBoundingClientRect().top < innerHeight;
  }
  const schedule = () => {
    if (!ticking) requestAnimationFrame(syncNavigation);
    ticking = true;
  };
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
  syncNavigation();

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Keep the silent loop in view and respect a deliberate pause.
  const film = $("#haul-film");
  const filmButton = $(".film-toggle");
  const chapter = $(".film-caption b");
  const ring = $(".film-progress");
  const chapters = [
    [0, "高原风电叶片转运"],
    [3.24, "多轴协同转向与悬架联动"],
    [4.64, "国防后勤运输保障"],
    [7.08, "大型化工反应塔转运"],
    [9.8, "高原风电叶片转运"]
  ];
  let wantsPlayback = !reduce.matches;
  let visible = !("IntersectionObserver" in window);
  let animation = 0;
  film.controls = false;
  film.muted = true;
  filmButton.hidden = false;

  function updateFilm() {
    const time = film.currentTime;
    const [, label] = chapters.filter(([start]) => start <= time).pop();
    if (chapter.textContent !== label) chapter.textContent = label;
    ring.style.strokeDashoffset = String(1 - time / (film.duration || 10));
    if (!film.paused) animation = requestAnimationFrame(updateFilm);
  }
  function syncFilm() {
    const playing = !film.paused;
    filmButton.classList.toggle("playing", playing);
    filmButton.setAttribute("aria-label", playing ? "暂停演示" : "播放演示");
    cancelAnimationFrame(animation);
    updateFilm();
  }
  function playInView() {
    if (wantsPlayback && visible && !document.hidden) {
      film.play().catch(syncFilm);
    } else {
      film.pause();
    }
  }
  function stillFrame() {
    filmButton.hidden = true;
    film.hidden = true;
    chapter.textContent = chapters[0][1];
    cancelAnimationFrame(animation);
  }
  film.addEventListener("error", stillFrame);
  film.addEventListener("play", syncFilm);
  film.addEventListener("pause", syncFilm);
  filmButton.addEventListener("click", () => {
    wantsPlayback = film.paused;
    playInView();
  });
  document.addEventListener("visibilitychange", playInView);
  reduce.addEventListener("change", () => {
    wantsPlayback = !reduce.matches;
    playInView();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playInView();
    }).observe(film);
  } else playInView();
  if (film.error) stillFrame();

  // Filters and deep links to evaluations
  const works = all(".pub-item");
  const filters = all("[data-filter]");
  function filterWorks(kind) {
    filters.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.filter === kind)));
    works.forEach(work => { work.hidden = kind !== "all" && work.dataset.kind !== kind; });
    $("#filterStatus").textContent = "显示 " + works.filter(w => !w.hidden).length + " 项论著";
    schedule();
  }
  $(".filters").hidden = false;
  filters.forEach(btn => btn.addEventListener("click", () => filterWorks(btn.dataset.filter)));
  all('a[href="#publications"]').forEach(link => link.addEventListener("click", () => filterWorks(link.dataset.view || "all")));
  function openAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    const work = target?.closest(".pub-item");
    if (!work) return;
    if (work.hidden) filterWorks("all");
    const detail = target.closest("details");
    if (detail) detail.open = true;
    target.scrollIntoView({block:"start"});
  }
  window.addEventListener("hashchange", openAnchor);
  openAnchor();

  // Load the full resolution original only when the reader requests a preview.
  const modal = $("#poster");
  const poster = $("img",modal);
  if (modal.showModal) {
    all(".zoom").forEach(link => link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const thumb = $("img",link);
      poster.alt = thumb.alt;
      poster.src = thumb.src;
      modal.showModal();
      const full = new Image();
      full.onload = () => { if (modal.open && poster.src === thumb.src) poster.src = full.src; };
      full.src = link.href;
    }));
    $(".close-poster").addEventListener("click", () => modal.close());
    modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  }

  // Native horizontal scroll with snap, arrow keys, and pointer dragging.
  for (const track of all(".people-track, .research-grid")) {
    const buttons = all('[data-target="' + track.id + '"]');
    const controls = buttons[0].parentElement;
    const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
    function refresh() {
      const max = track.scrollWidth - track.clientWidth;
      controls.hidden = max < 2;
      track.classList.toggle("can-slide", !controls.hidden);
      track.tabIndex = controls.hidden ? -1 : 0;
      buttons[0].disabled = track.scrollLeft <= 2;
      buttons[1].disabled = track.scrollLeft >= max - 2;
    }
    buttons.forEach(b => b.addEventListener("click", () => track.scrollBy({left: Number(b.dataset.direction) * step()})));
    track.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      track.scrollBy({left: (e.key === "ArrowLeft" ? -1 : 1) * step()});
    });
    let drag;
    track.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0 || controls.hidden || e.target.closest("a,button")) return;
      drag = {x:e.clientX, left:track.scrollLeft};
      track.setPointerCapture(e.pointerId);
      track.classList.add("dragging");
    });
    track.addEventListener("pointermove", e => { if (drag) track.scrollLeft = drag.left + drag.x - e.clientX; });
    track.addEventListener("lostpointercapture", () => {
      drag = null;
      track.classList.remove("dragging");
    });
    track.addEventListener("scroll", refresh, {passive:true});
    if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(track);
    else window.addEventListener("resize", refresh);
    refresh();
  }

  // Keep the full directory in a dialog and use the footer as the #contact fallback.
  const contactDialog = $("#contactDetails");
  const contactLink = $('a[href="#contact"]', nav);
  if (contactDialog.showModal) {
    contactLink.setAttribute("aria-haspopup", "dialog");
    contactLink.setAttribute("aria-controls", contactDialog.id);
    contactLink.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      setOpen(false);
      contactDialog.showModal();
      contactDialog.scrollTop = 0;
    });
    $(".close-contact",contactDialog).addEventListener("click", () => contactDialog.close());
    contactDialog.addEventListener("click", e => {
      if (e.target === contactDialog) contactDialog.close();
    });
    contactDialog.addEventListener("close", () => {
      const target = toggle.offsetWidth ? toggle : contactLink;
      target.focus({preventScroll:true});
    });
  }

  for (const copy of all(".copy-mail")) {
    copy.hidden = false;
    let timer;
    copy.addEventListener("click", async () => {
      const status = $('[role="status"]',copy.parentElement);
      const address = $('a[href^="mailto:"]',copy.parentElement);
      const email = address.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = "已复制";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        let copied = false;
        try { copied = document.execCommand("copy"); } catch {}
        if (copied) selection.removeAllRanges();
        status.textContent = copied ? "已复制" : "请手动复制";
      }
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ""; }, 2100);
    });
  }
  if (!reduce.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add("arriving");
        observer.unobserve(target);
      }
    },{rootMargin: "0px 0px -32px"});
    all(".section-head,.section-card,.pub-item,.education-grid,.people-slider").forEach(t => observer.observe(t));
  }
})();
