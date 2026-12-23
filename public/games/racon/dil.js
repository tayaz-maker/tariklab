/* Racon Manager · English on screen.
 * The game is written and saved in Turkish. When the site language is English
 * this script loads dil-en.json (built from scripts/racon-dil) and swaps the
 * text that is on screen: whole texts first, then " · " parts, then patterns
 * such as "{0} istiyor." where {0} is any text and {0#} a number. Names stay.
 * Polish readers get the same table through /i18n/pl-body.js. Nothing in game
 * state or saves changes; text without a row stays as it is. */
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  var ATTRS = ["aria-label", "title", "placeholder", "alt"];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1 };
  var dict = null, patterns = [], known = new Map(), observer = null;
  var done = new WeakMap(); // text node -> what this script wrote there

  function lang() {
    var I = window.tlabI18n;
    return I && typeof I.getLang === "function" ? I.getLang() : "tr";
  }
  function compile(row) {
    var parts = row[0].split(/\{(\d+)(#?)\}/), src = "^", order = [], piece = "";
    for (var i = 0; i < parts.length; i += 3) {
      if (parts[i].length > piece.length) piece = parts[i]; // must occur before the expression is tried
      src += parts[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (i + 1 < parts.length) {
        src += parts[i + 2] ? "([\\d.,]+)" : "(.+?)";
        order.push(Number(parts[i + 1]));
      }
    }
    return { re: new RegExp(src + "$"), order: order, to: row[1], piece: piece };
  }
  /* Counts are written in the plural ("{0#} jobs"); a count of one is put right here. */
  var MANY = /(^|[^\d.,])1 (days|weeks|months|years|jobs|men|streets|papers|items|decisions|commitments|chairs|deeds|turns|rounds)\b( are\b)?/g;
  function one(text) {
    if (typeof text !== "string" || text.indexOf("1 ") < 0) return text;
    return text.replace(MANY, function (_, before, word, are) {
      return before + "1 " + (word === "men" ? "man" : word.slice(0, -1)) + (are ? " is" : "");
    }).replace(/\bthese 1 (?=[a-z])/g, "this ");
  }
  function find(text, depth) {
    if (Object.prototype.hasOwnProperty.call(dict, text)) return dict[text];
    if (depth > 2) return null;
    if (text.indexOf(" · ") > 0) {
      var changed = false;
      var parts = text.split(" · ").map(function (part) {
        var t = translate(part, depth + 1);
        if (t != null) changed = true;
        return t != null ? t : part;
      });
      if (changed) return parts.join(" · ");
    }
    for (var i = 0; i < patterns.length; i++) {
      var p = patterns[i], m = text.indexOf(p.piece) < 0 ? null : p.re.exec(text);
      if (!m) continue;
      var args = [];
      for (var k = 0; k < p.order.length; k++) {
        var inner = translate(m[k + 1], depth + 1);
        args[p.order[k]] = inner != null ? inner : m[k + 1];
      }
      return one(p.to.replace(/\{(\d+)#?\}/g, function (_, n) { return args[Number(n)] != null ? args[Number(n)] : ""; }));
    }
    return null;
  }
  function translate(text, depth) {
    if (known.has(text)) return known.get(text);
    var out = find(text, depth || 0);
    if (known.size > 6000) known.clear();
    known.set(text, out);
    return out;
  }
  function doText(node) {
    var value = node.nodeValue;
    if (!value || done.get(node) === value || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(value)) return;
    var core = value.replace(/\s+/g, " ").trim();
    var out = core && translate(core);
    if (out == null || out === core) return;
    var next = value.match(/^\s*/)[0] + out + value.match(/\s*$/)[0];
    done.set(node, next);
    node.nodeValue = next;
  }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var value = el.getAttribute(ATTRS[i]);
      if (!value) continue;
      var out = translate(value.replace(/\s+/g, " ").trim());
      if (out != null && out !== value) el.setAttribute(ATTRS[i], out);
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return doText(node);
    if (node.nodeType !== 1 || SKIP[node.tagName] || node.hasAttribute("data-i18n-skip")) return;
    doAttrs(node);
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function start() {
    if (observer || !dict || !document.body) return;
    walk(document.body);
    observer = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) if (!m.addedNodes[j].parentElement || !m.addedNodes[j].parentElement.closest("[data-i18n-skip]")) walk(m.addedNodes[j]);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function load(data) {
    dict = data.exact || {};
    patterns = (data.patterns || []).map(compile);
    known.clear();
  }
  window.RaconDil = {
    /** For tests and for text drawn outside the page. */
    load: load,
    translate: function (text) { return dict ? translate(String(text)) : null; },
    one: one,
  };
  // changing the language reloads the page, so this runs once
  if (lang() !== "en") return;
  fetch("dil-en.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
    if (!data) return;
    load(data);
    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }).catch(function () { /* the Turkish text stays */ });
})();
