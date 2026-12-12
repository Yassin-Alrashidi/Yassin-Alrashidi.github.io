/* Yassin Mostafa — site renderer.
   All copy lives in content.json. Nothing here needs editing for text changes. */

(function () {
  "use strict";

  var LANG_KEY = "ym-lang";
  var root = document.documentElement;
  var content = null;
  var lang = root.getAttribute("data-lang") === "en" ? "en" : "ar";

  function t(v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[lang] != null ? v[lang] : (v.en != null ? v.en : "");
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function get(path) {
    return path.split(".").reduce(function (o, k) {
      return o && o[k] != null ? o[k] : null;
    }, content);
  }

  function saveLang() {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  function applyLang() {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.setAttribute("data-lang", lang);
    document.title = lang === "ar"
      ? "ياسين مصطفى — Yassin Mostafa"
      : "Yassin Mostafa — ياسين مصطفى";
    var desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute("content", lang === "ar"
        ? "ياسين مصطفى — مسؤول قسم الذكاء الاصطناعي في شادوز، الجيزة، مصر. تجارب ويب وواجهات AI، ولعبة ARCANUM بتتحكم فيها بإيدك."
        : "Yassin Mostafa — head of AI at Shadows, Giza, Egypt. Web experiences, AI interfaces, and ARCANUM, a game you control with your hands.");
    }
  }

  function bindStatic() {
    document.querySelectorAll("[data-t]").forEach(function (node) {
      var path = node.getAttribute("data-t");
      var value;
      if (path.indexOf("nav.") === 0) {
        var id = path.slice(4);
        var item = (content.nav || []).filter(function (n) { return n.id === id; })[0];
        value = item ? t(item.label) : "";
      } else {
        value = t(get(path));
      }
      if (value) node.textContent = value;
    });
  }

  function renderNav() {
    var nav = document.getElementById("nav");
    nav.textContent = "";
    (content.nav || []).forEach(function (item) {
      var a = el("a", null, t(item.label));
      a.href = "#" + item.id;
      a.setAttribute("data-section", item.id);
      nav.appendChild(a);
    });
  }

  function renderHero() {
    var h = document.getElementById("heroName");
    h.textContent = "";
    (content.hero.nameLines || []).forEach(function (line) {
      h.appendChild(el("span", null, t(line)));
    });

    var facts = document.getElementById("facts");
    facts.textContent = "";
    (content.hero.facts || []).forEach(function (f) {
      var row = el("div", "fact");
      row.appendChild(el("dt", null, t(f.label)));
      var dd = el("dd", null, null);
      var value = t(f.value);
      if (value.indexOf("\u00b7") > -1) {
        dd.className = "is-list";
        value.split("\u00b7").map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (part) {
          dd.appendChild(el("span", "nm", part));
        });
      } else {
        dd.textContent = value;
      }
      row.appendChild(dd);
      facts.appendChild(row);
    });
  }

  function renderWork() {
    var list = document.getElementById("workList");
    list.textContent = "";
    (content.work.items || []).forEach(function (item, i) {
      var art = el("article", "work__item reveal");
      art.style.transitionDelay = Math.min(i * 60, 180) + "ms";
      art.appendChild(el("span", "work__num", item.number || String(i + 1).padStart(2, "0")));

      var main = el("div", "work__main");
      var nameEl = el("h3", "work__name", t(item.name));
      if (/[\u0600-\u06FF]/.test(nameEl.textContent)) nameEl.lang = "ar";
      main.appendChild(nameEl);
      main.appendChild(el("p", "work__summary", t(item.summary)));
      art.appendChild(main);

      var meta = el("div", "work__meta");
      var metaLine = [item.stack, item.year].filter(function (x) { return !!x; }).join(" \u00b7 ");
      if (metaLine) meta.appendChild(el("span", "work__stack", metaLine));
      if (item.status) meta.appendChild(el("span", "tag", t(item.status)));
      if (item.link) {
        var a = el("a", "work__link", t(item.linkLabel) + " \u2197");
        a.href = item.link;
        a.target = "_blank";
        a.rel = "noopener";
        meta.appendChild(a);
      } else if (t(content.work.linkPending)) {
        meta.appendChild(el("span", "tag tag--todo", t(content.work.linkPending)));
      }
      art.appendChild(meta);
      list.appendChild(art);
    });
  }

  function renderAbout() {
    var body = document.getElementById("aboutBody");
    body.textContent = "";
    (content.about.body || []).forEach(function (p) {
      body.appendChild(el("p", null, t(p)));
    });
  }

  function renderNow() {
    var spec = document.getElementById("spec");
    if (!spec) return;
    spec.textContent = "";
    (content.now.items || []).forEach(function (row) {
      var r = el("div", "spec__row");
      r.appendChild(el("dt", "spec__k", t(row.label)));
      r.appendChild(el("dd", "spec__v", t(row.value)));
      spec.appendChild(r);
    });
  }

  function renderContact() {
    var c = content.contact || {};
    var mail = document.getElementById("mail");
    if (c.email) {
      mail.textContent = c.email;
      mail.href = "mailto:" + c.email;
    } else {
      mail.style.display = "none";
    }

    var links = document.getElementById("contactLinks");
    links.textContent = "";
    if (c.github && c.githubUrl) {
      var g = el("li");
      var ga = el("a", null, "GitHub \u2014 @" + c.github);
      ga.href = c.githubUrl;
      ga.target = "_blank";
      ga.rel = "noopener";
      g.appendChild(ga);
      links.appendChild(g);
    }
    if (c.whatsapp) {
      var w = el("li");
      var wa = el("a", null, "WhatsApp \u2014 " + (c.whatsappDisplay || c.whatsapp));
      wa.href = "https://wa.me/" + String(c.whatsapp).replace(/[^\d]/g, "");
      wa.target = "_blank";
      wa.rel = "noopener";
      w.appendChild(wa);
      links.appendChild(w);
    }
  }

  var revealObserver = null;
  function observeReveals() {
    if (revealObserver) revealObserver.disconnect();
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) { revealObserver.observe(n); });
  }

  var navObserver = null;
  function observeSections() {
    if (navObserver) navObserver.disconnect();
    var links = Array.prototype.slice.call(document.querySelectorAll("#nav a"));
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute("data-section")); }).filter(Boolean);
    if (!("IntersectionObserver" in window) || !sections.length) return;
    navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute("data-section") === e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  function render() {
    applyLang();
    bindStatic();
    renderNav();
    renderHero();
    renderWork();
    renderAbout();
    renderNow();
    renderContact();
    document.body.classList.add("ready");
    observeReveals();
    observeSections();
  }

  function fail(message) {
    document.body.classList.add("ready");
    var box = document.createElement("div");
    box.className = "noscript";
    box.textContent = message;
    document.querySelector("main").prepend(box);
  }

  function init() {
    fetch("content.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        content = data;
        render();
      })
      .catch(function (err) {
        fail("Could not load content.json (" + err.message + "). Open the site through a web server, not by double-clicking the file.");
      });

    [document.getElementById("lang"), document.getElementById("lang2")].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener("click", function () {
        lang = lang === "ar" ? "en" : "ar";
        saveLang();
        render();
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
