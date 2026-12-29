(() => {
  // src/routes.js
  var pages = "zonahu.github.io";
  var sola = "sola-spin.com";
  function product(host2, path) {
    const p = path.replace(/\/+$/, "") || "/";
    if (/^\/(admin|learn|account|review|thanks|unsubscribe|signin|api|dashboard|family|reset|verify|forgot|eval)(\/|$)/.test(p)) return;
    if (host2 === sola) {
      const q = p.replace(/^\/education-site(?=\/|$)/, "").replace(/^\/en(?=\/|$)/, "").replace(/^\/us(?=\/|$)/, "") || "/";
      const [, section, id] = q.split("/");
      if (section === "tools") return ["resume-checker", "job-match", "coop-readiness", "mock-interview", "waterloo-calendar"].includes(id) ? id : "tools";
      if (section === "services" && id === "custom-software") return "consulting";
      return { "": "edu", legal: "edu", contact: "edu", services: "edu", results: "edu", advisor: "edu", "career-lab": "career", practice: "journal", insights: "journal", waterloo: "waterloo" }[section];
    }
    if (host2 === "pickleball." + sola) return p === "/play" ? "rally" : p === "/find-your-paddle" ? "finder" : "store";
    if (host2 === "jellyjuin." + sola) return "jewelry";
    if (host2 === "timecapsule." + sola) return ["/", "/signup", "/ethics", "/privacy", "/terms"].includes(p) ? "time" : void 0;
    if (host2 !== pages) return;
    const [, folder, slug] = p.replace(/\/index\.html$/, "").split("/");
    if (folder === "watlife" || folder === "404.html") return;
    if (folder === "play") return /^[1-7]$/.test(slug) ? "bread" + slug : "arcade";
    if (folder === "games") return slug === "all-fall-tomorrow" ? "night" : slug === "wrong-for-a-reason" ? "wrong" : "games";
    if (folder === "paste-typer" && slug === "support") return;
    if (folder === "paste-typer") return { "csv-checker": "csv", "text-cleaner": "cleaner", "typing-preview": "typing", practice: "practice" }[slug] || "paste";
    return folder === "codex-retrace" ? "retrace" : "blog";
  }

  // src/counts.js
  var clock = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" });
  var dateKey = (ms = Date.now()) => clock.format(ms);
  var days = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
  function channel(tag, ref) {
    const byTag = { wechat: "wechat", weixin: "wechat", moments: "wechat", pyq: "wechat", linkedin: "linkedin", reddit: "reddit", xiaohongshu: "xhs", xhs: "xhs", rednote: "xhs" };
    if (Object.hasOwn(byTag, tag)) return byTag[tag];
    let h = "";
    try {
      h = new URL(ref).hostname;
    } catch {
    }
    if (/(^|\.)linkedin\.com$/.test(h) || h === "lnkd.in") return "linkedin";
    if (/(^|\.)reddit\.com$/.test(h) || h === "redd.it") return "reddit";
    if (/(^|\.)xiaohongshu\.com$/.test(h) || h === "xhslink.com") return "xhs";
    if (/(^|\.)weixin\.qq\.com$/.test(h)) return "wechat";
    return h && h !== "campus.sola-spin.com" && h !== "zonahu.github.io" || tag ? "other" : "direct";
  }

  // src/client.js
  var host = location.hostname;
  var remote = "https://campus.sola-spin.com/api/portfolio";
  var keyFor = () => product(host, location.pathname);
  var canSend = () => navigator.doNotTrack !== "1" && !navigator.globalPrivacyControl && !navigator.webdriver && localStorage.getItem("portfolio-off") !== "1" && localStorage.getItem("watlife-stats-off") !== "1" && (!location.pathname.startsWith("/paste-typer/") || localStorage.getItem("paste-traffic") === "yes");
  function source() {
    const tag = (new URLSearchParams(location.search).get("utm_source") || "").toLowerCase();
    let ref = "";
    try {
      ref = new URL(document.referrer).hostname;
    } catch {
    }
    if (!tag && ref === host) return "internal";
    if (!tag && /(^|\.)(google\.[a-z.]+|bing\.com|baidu\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(ref)) return "search";
    if (!tag && ref === "github.com") return "github";
    return channel(tag, document.referrer);
  }
  var curr;
  var route = "";
  function emit(p) {
    const url = host === pages ? remote : "/api/portfolio";
    const send = () => fetch(url, { method: "POST", body: JSON.stringify(p), headers: { "Content-Type": "application/json" }, credentials: "omit", keepalive: true, redirect: "error", referrerPolicy: host === pages ? "no-referrer" : "origin" });
    send().then((r) => {
      if (r.status >= 500) throw Error();
    }).catch(() => setTimeout(() => safe(() => {
      if (canSend() && keyFor() === p.key) send().catch(() => {
      });
    }), 4e3));
  }
  function safe(fn) {
    try {
      fn();
    } catch {
    }
  }
  function tally(page = false, active = false, goal = false) {
    if (!curr || !canSend()) return;
    const { key, day } = curr;
    const name = "portfolio.v1." + key;
    const prev = JSON.parse(localStorage.getItem(name) || "{}");
    const rec = prev.day === day ? prev : { day, first: prev.first };
    const d = {};
    if (page) d.pv = 1;
    if (!rec.visit) {
      rec.visit = true;
      d.visit = d.pv = 1;
      d[source()] = 1;
      d[matchMedia("(pointer:coarse)").matches ? "phone" : "wide"] = 1;
    }
    if ((active || goal) && !rec.active) {
      rec.active = true;
      d.active = 1;
      if (!rec.first) {
        rec.first = day;
        d.first = 1;
      } else if ([1, 7].includes(days(day, rec.first))) d["back" + days(day, rec.first)] = 1;
    }
    if (goal && !rec.goal) {
      d.goal = 1;
      rec.goal = true;
    }
    const sec = Math.min(600, Math.floor(curr.ms / 1e3));
    if (sec > 0) {
      d.sec = sec;
      curr.ms -= sec * 1e3;
    }
    if (!Object.keys(d).length) return;
    localStorage.setItem(name, JSON.stringify(rec));
    const id = crypto.randomUUID().replaceAll("-", "");
    emit({ key, day, id, d });
  }
  function clock2() {
    if (!curr) return;
    const now = performance.now();
    if (curr.visible && now - curr.at < 15e3) curr.ms += Math.max(0, Math.min(now, curr.last + 9e4) - curr.at);
    curr.at = now;
    curr.visible = !document.hidden;
    if (curr.day !== dateKey()) {
      tally();
      curr = null;
      route = "";
      if (!document.hidden) navigate();
    }
  }
  function navigate() {
    if (route === location.pathname && curr) return;
    if (curr) {
      clock2();
      tally();
      curr = null;
    }
    route = location.pathname;
    const key = keyFor();
    if (typeof key !== "string" || !canSend() || document.hidden) return;
    const now = performance.now();
    curr = { day: dateKey(), key, at: now, last: now, visible: true, ms: 0 };
    tally(true);
  }
  function interact(e) {
    if (!curr || !e.isTrusted || document.hidden || keyFor() !== curr.key) return;
    clock2();
    if (!curr) return;
    curr.last = performance.now();
    const k = curr.key, el = e.target;
    if (el.closest?.("[data-traffic-choice]")) return;
    const link = el.closest?.("a[href]"), button = el.closest?.("button");
    let goal = false;
    if (e.type === "pointerdown" && k.startsWith("bread")) goal = el.tagName === "CANVAS";
    if (e.type === "click") {
      if (k === "night") goal = !!el.closest?.("#start");
      if (k === "wrong") goal = !!button || !!el.closest?.("[data-book]");
      if (["csv", "cleaner", "typing", "practice", "resume-checker", "job-match", "coop-readiness", "mock-interview", "waterloo-calendar"].includes(k)) goal = !!button && !button.closest("[data-traffic-choice]");
      if (link) {
        const u = new URL(link.href, location.href);
        if (k === "retrace") goal = u.hostname === "github.com" && u.pathname.includes("/releases/download/");
        if (k === "paste") goal = u.hostname === "chromewebstore.google.com";
        if (["career", "journal"].includes(k)) goal = /\/contact\/?$/.test(u.pathname) || u.hash === "#consultation-form";
        if (["tools", "waterloo"].includes(k)) goal = /\/tools\//.test(u.pathname);
        if (["blog", "games", "arcade"].includes(k)) goal = u.hostname === pages && /^\/(watlife|games|play|paste-typer|codex-retrace)\//.test(u.pathname) && product(host, u.pathname) !== k;
      }
    }
    if (goal || !curr.interacted) {
      curr.interacted = true;
      tally(false, true, goal);
    }
  }
  function boot() {
    const box = document.querySelector("[data-traffic-choice] input");
    if (box) {
      box.checked = localStorage.getItem("paste-traffic") === "yes";
      box.onchange = () => safe(() => {
        if (box.checked) {
          localStorage.setItem("paste-traffic", "yes");
          navigate();
        } else {
          localStorage.removeItem("paste-traffic");
          curr = null;
          for (const k of ["paste", "csv", "cleaner", "typing", "practice"]) localStorage.removeItem("portfolio.v1." + k);
        }
      });
    }
    if (!canSend() && !box) return;
    navigate();
    const on = (name, fn) => window.addEventListener(name, (e) => safe(() => fn(e)), { capture: true, passive: true });
    for (const type of ["pointerdown", "click", "keydown"]) on(type, interact);
    on("portfolio:navigate", navigate);
    on("portfolio:goal", () => {
      if (curr && curr.key === keyFor()) tally(false, true, true);
    });
    on("pagehide", () => {
      clock2();
      tally();
      curr = null;
      route = "";
    });
    on("pageshow", navigate);
    on("visibilitychange", () => {
      clock2();
      if (document.hidden) tally();
      else navigate();
    });
    setInterval(() => safe(() => {
      if (!curr) return;
      clock2();
      if (curr?.ms >= 54e4) tally();
    }), 5e3);
  }
  safe(boot);
})();
