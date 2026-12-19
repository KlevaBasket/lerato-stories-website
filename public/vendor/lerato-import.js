/*!
 * lerato-import.js — turns a Word (.docx) or PDF book into Lerato Books markup.
 *
 * Markup (stored in books.story, one paragraph per line):
 *   # Chapter title            starts a chapter (same as before)
 *   <b>..</b> <i>..</i> <u>..</u>      inline bold / italic / underline
 *   <center>..</center>  <right>..</right>   whole-line alignment
 *   <h>..</h>                  in-chapter sub-heading (bold, larger, centred)
 *   &lt; &gt; &amp;            literal < > &
 * Plain text without tags is still valid, so older books keep working.
 *
 * Needs JSZip (for .docx) and pdf.js (for .pdf); both are loaded on demand from
 * the same folder as this file (vendor/jszip.min.js, pdf.min.js, pdf.worker.min.js).
 */
(function (root) {
  'use strict';

  var BASE = (function () {
    try {
      var s = root.document && root.document.currentScript && root.document.currentScript.src;
      if (s) return s.replace(/[^\/]*$/, '');
    } catch (e) {}
    return '';
  })();

  /* ───────────────────────── small helpers ───────────────────────── */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function unesc(s) {
    return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var el = root.document.createElement('script');
      el.src = src;
      el.onload = resolve;
      el.onerror = function () { reject(new Error('Could not load ' + src)); };
      root.document.head.appendChild(el);
    });
  }
  function ensureJSZip() {
    if (root.JSZip) return Promise.resolve();
    return loadScript(BASE + 'jszip.min.js');
  }
  function ensurePdfJs() {
    if (root.pdfjsLib) return Promise.resolve();
    return loadScript(BASE + 'pdf.min.js').then(function () {
      if (root.pdfjsLib && root.pdfjsLib.GlobalWorkerOptions) {
        root.pdfjsLib.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.js';
      }
    });
  }

  /* ───────────── shared paragraph model → markup ─────────────
   * para = { kind: 'body'|'center'|'right'|'h'|'chapter',
   *          runs: [{t,b,i,u}], empty: bool, blankAfter: bool }           */
  function runsText(runs) {
    var s = '';
    for (var k = 0; k < runs.length; k++) s += runs[k].t;
    return s;
  }
  function cleanRuns(runs) {
    // collapse runs of spaces, drop soft hyphens, trim both ends, merge equal neighbours
    var out = [];
    for (var k = 0; k < runs.length; k++) {
      var t = String(runs[k].t || '').replace(/\u00AD/g, '').replace(/[ \t\u00A0]{2,}/g, ' ');
      if (!t) continue;
      var r = { t: t, b: !!runs[k].b, i: !!runs[k].i, u: !!runs[k].u };
      var last = out[out.length - 1];
      if (last && last.b === r.b && last.i === r.i && last.u === r.u) last.t += r.t;
      else out.push(r);
    }
    while (out.length && !/\S/.test(out[0].t)) out.shift();
    while (out.length && !/\S/.test(out[out.length - 1].t)) out.pop();
    if (out.length) {
      out[0].t = out[0].t.replace(/^\s+/, '');
      out[out.length - 1].t = out[out.length - 1].t.replace(/\s+$/, '');
    }
    // collapse any double spaces created at run joins
    for (var j = 1; j < out.length; j++) {
      if (/\s$/.test(out[j - 1].t) && /^\s/.test(out[j].t)) out[j].t = out[j].t.replace(/^\s+/, '');
    }
    return out;
  }
  function runsToMarkup(runs, drop) {
    // Character-level so that spaces at the edge of a formatted phrase stay outside the tags.
    drop = drop || {};
    var out = '', open = { b: false, i: false, u: false }, ws = '';
    function closeTag(f) { out += '</' + f + '>'; open[f] = false; }
    for (var k = 0; k < runs.length; k++) {
      var r = runs[k];
      var want = { b: !!r.b && !drop.b, i: !!r.i && !drop.i, u: !!r.u && !drop.u };
      for (var c = 0; c < r.t.length; c++) {
        var ch = r.t.charAt(c);
        if (/\s/.test(ch)) { ws += ch; continue; }
        // close tags that are no longer wanted (before the pending spaces)
        if (open.u && !want.u) closeTag('u');
        if (open.i && !want.i) closeTag('i');
        if (open.b && !want.b) closeTag('b');
        out += esc(ws); ws = '';
        if (want.b && !open.b) { out += '<b>'; open.b = true; }
        if (want.i && !open.i) { out += '<i>'; open.i = true; }
        if (want.u && !open.u) { out += '<u>'; open.u = true; }
        out += esc(ch);
      }
    }
    if (open.u) closeTag('u');
    if (open.i) closeTag('i');
    if (open.b) closeTag('b');
    return out + esc(ws);
  }
  // The reader treats some plain lines as chapter headings ("Chapter 3 ...", "1. ...").
  // Body lines that look like that get an invisible zero-width space so they stay body text.
  function defuse(line) {
    if (/^\s*\d+\.\s/.test(line)) return line.replace(/^(\s*\d+\.)(\s)/, '$1\u200B$2');
    if (/^\s*(CHAPTER|Chapter)\s/.test(line)) return line.replace(/^(\s*(?:CHAPTER|Chapter))(\s)/, '$1\u200B$2');
    return line;
  }
  var CHAPTER_RE = /^(chapter|prologue|epilogue|part|interlude|book)\b/i;
  var SCENE_RE = /^[\s*#~•·\-–—_=.+]{1,16}$/;

  function toMarkup(paras) {
    // 1. drop table-of-contents style runs of 3+ consecutive chapter lines
    var kept = [], k = 0;
    while (k < paras.length) {
      if (paras[k].kind === 'chapter') {
        var j = k, n = 0;
        while (j < paras.length && (paras[j].kind === 'chapter' || paras[j].empty)) {
          if (paras[j].kind === 'chapter') n++;
          j++;
        }
        if (n >= 3) { k = j; continue; }
      }
      kept.push(paras[k]);
      k++;
    }
    paras = kept;

    // 2. title-page text before the first chapter is dropped (it would become a free "Prologue")
    var skipped = '';
    var firstCh = -1;
    for (k = 0; k < paras.length; k++) if (paras[k].kind === 'chapter') { firstCh = k; break; }
    if (firstCh > 0) {
      var front = '';
      for (k = 0; k < firstCh; k++) front += runsText(paras[k].runs || []) + ' ';
      if (front.trim().length < 800) {
        skipped = front.replace(/\s+/g, ' ').trim();
        paras = paras.slice(firstCh);
      }
    }

    // 3. assemble lines
    var lines = [], pending = 0, prev = null, chapters = 0, words = 0;
    for (k = 0; k < paras.length; k++) {
      var p = paras[k];
      if (p.empty) { pending = Math.min(pending + 1, 3); continue; }
      var runs = cleanRuns(p.runs);
      if (!runs.length) { pending = Math.min(pending + 1, 3); continue; }
      var plain = runsText(runs);
      words += (plain.match(/\S+/g) || []).length;
      var text;
      if (p.kind === 'chapter') {
        text = '# ' + plain.replace(/\s+/g, ' ').trim();
        chapters++;
        pending = 0;
      } else {
        if (prev && prev.kind !== 'chapter' && pending === 0 && prev.blankAfter) pending = 1;
        if (p.kind === 'center') text = '<center>' + runsToMarkup(runs) + '</center>';
        else if (p.kind === 'right') text = '<right>' + runsToMarkup(runs) + '</right>';
        else if (p.kind === 'h') text = '<h>' + runsToMarkup(runs, { b: true }) + '</h>';
        else {
          text = runsToMarkup(runs);
          if (SCENE_RE.test(plain) && /[^\s]/.test(plain)) text = '<center>' + text + '</center>';
          else text = defuse(text);
        }
      }
      if (lines.length && !(prev && prev.kind === 'chapter')) {
        for (var q = 0; q < pending; q++) lines.push('');
      }
      pending = 0;
      lines.push(text);
      prev = p;
    }
    if (lines.length && !/^# /.test(lines[0])) chapters += 1; // text before any heading becomes a first chapter
    return { markup: lines.join('\n').trim(), chapters: chapters, words: words, skipped: skipped };
  }

  /* ───────────────────────────── DOCX ───────────────────────────── */
  var W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function parseXml(str) {
    var DP = root.DOMParser;
    return new DP().parseFromString(str, 'application/xml');
  }
  function ln(n) { return n.localName || String(n.nodeName || '').split(':').pop(); }
  function child(el, name) {
    if (!el) return null;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && ln(c) === name) return c;
    return null;
  }
  function kids(el) {
    var a = [];
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) a.push(c);
    return a;
  }
  function attr(el, name) {
    if (!el) return null;
    var v = el.getAttribute('w:' + name);
    if (v === null || v === undefined || v === '') {
      try { v = el.getAttributeNS(W_NS, name); } catch (e) { v = null; }
    }
    return v === '' ? null : v;
  }
  function onoff(el) {
    var v = attr(el, 'val');
    if (v === null) return true;
    return !(v === '0' || v === 'false' || v === 'off');
  }
  function readRPr(rPr) {
    var r = {};
    if (!rPr) return r;
    var el;
    if ((el = child(rPr, 'b'))) r.b = onoff(el);
    if ((el = child(rPr, 'i'))) r.i = onoff(el);
    if ((el = child(rPr, 'u'))) r.u = attr(el, 'val') !== 'none';
    if ((el = child(rPr, 'caps'))) r.caps = onoff(el);
    if ((el = child(rPr, 'rStyle'))) r.style = attr(el, 'val');
    return r;
  }
  function readPPr(pPr) {
    var p = {};
    if (!pPr) return p;
    var el;
    if ((el = child(pPr, 'jc'))) p.jc = attr(el, 'val');
    if ((el = child(pPr, 'spacing'))) {
      var a = attr(el, 'after');
      if (a !== null) p.after = parseInt(a, 10) || 0;
      else if (attr(el, 'afterAutospacing') === '1') p.after = 140;
    }
    if ((el = child(pPr, 'pStyle'))) p.style = attr(el, 'val');
    if ((el = child(pPr, 'outlineLvl'))) p.outline = parseInt(attr(el, 'val'), 10);
    if ((el = child(pPr, 'numPr'))) {
      var nid = child(el, 'numId');
      if (nid && attr(nid, 'val') !== '0') p.num = true;
    }
    return p;
  }
  function parseStyles(xml) {
    var st = { byId: {}, defR: {}, defP: {}, defaultPara: null };
    if (!xml) return st;
    var doc = parseXml(xml), rt = doc.documentElement, dd = child(rt, 'docDefaults');
    if (dd) {
      var rd = child(dd, 'rPrDefault'), pd = child(dd, 'pPrDefault');
      if (rd) st.defR = readRPr(child(rd, 'rPr'));
      if (pd) st.defP = readPPr(child(pd, 'pPr'));
    }
    kids(rt).forEach(function (s) {
      if (ln(s) !== 'style') return;
      var id = attr(s, 'styleId');
      if (!id) return;
      var type = attr(s, 'type');
      st.byId[id] = {
        type: type,
        name: String(attr(child(s, 'name'), 'val') || '').toLowerCase(),
        basedOn: attr(child(s, 'basedOn'), 'val'),
        r: readRPr(child(s, 'rPr')),
        p: readPPr(child(s, 'pPr'))
      };
      if (type === 'paragraph' && attr(s, 'default') === '1') st.defaultPara = id;
    });
    return st;
  }
  function styleChain(st, id) {
    var out = [], seen = {};
    while (id && st.byId[id] && !seen[id]) {
      seen[id] = 1;
      out.unshift(st.byId[id]);
      id = st.byId[id].basedOn;
    }
    return out;
  }
  function assign(target, src) {
    for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined) target[k] = src[k];
    return target;
  }

  function docxParagraphs(docXml, st) {
    var doc = parseXml(docXml);
    var ps = doc.getElementsByTagNameNS(W_NS, 'p');
    var out = [];
    for (var n = 0; n < ps.length; n++) {
      var p = ps[n];
      var direct = readPPr(child(p, 'pPr'));
      var chain = styleChain(st, direct.style || st.defaultPara);
      var eff = assign({}, st.defP), rBase = assign({}, st.defR), names = [];
      chain.forEach(function (s) { assign(eff, s.p); assign(rBase, s.r); names.push(s.name); });
      assign(eff, direct);

      // heading level from style names / outline level
      var level = 0, isTitle = false;
      names.forEach(function (nm) {
        var m = /^heading\s*([1-6])$/.exec(nm);
        if (m) level = parseInt(m[1], 10);
        if (nm === 'title' || nm === 'subtitle') isTitle = true;
      });
      if (!level && typeof eff.outline === 'number' && eff.outline >= 0 && eff.outline < 6) level = eff.outline + 1;

      // runs
      var runs = [];
      (function walk(node) {
        kids(node).forEach(function (c) {
          var nm = ln(c);
          if (nm === 'r') {
            var rp = readRPr(child(c, 'rPr'));
            var fmt = assign({}, rBase);
            styleChain(st, rp.style).forEach(function (s) { assign(fmt, s.r); });
            assign(fmt, rp);
            kids(c).forEach(function (rc) {
              var t = ln(rc), txt = null;
              if (t === 't') txt = rc.textContent;
              else if (t === 'tab') txt = ' ';
              else if (t === 'noBreakHyphen') txt = '-';
              else if (t === 'cr') txt = '\n';
              else if (t === 'br') txt = attr(rc, 'type') === 'page' ? '' : '\n';
              if (txt === null || txt === '') return;
              if (fmt.caps) txt = txt.toUpperCase();
              runs.push({ t: txt, b: !!fmt.b, i: !!fmt.i, u: !!fmt.u });
            });
          } else if (nm === 'hyperlink' || nm === 'ins' || nm === 'smartTag' || nm === 'sdt' ||
                     nm === 'sdtContent' || nm === 'fldSimple' || nm === 'moveTo') {
            walk(c);
          }
        });
      })(p);

      if (eff.num) runs.unshift({ t: '\u2022 ', b: false, i: false, u: false });

      // split on soft line breaks → separate lines sharing the paragraph's alignment
      var segs = [[]];
      runs.forEach(function (r) {
        var parts = r.t.split('\n');
        parts.forEach(function (part, idx) {
          if (idx > 0) segs.push([]);
          if (part) segs[segs.length - 1].push({ t: part, b: r.b, i: r.i, u: r.u });
        });
      });
      var align = eff.jc === 'center' ? 'center' : (eff.jc === 'right' || eff.jc === 'end') ? 'right' : 'left';
      segs.forEach(function (seg, idx) {
        var text = runsText(seg);
        out.push({
          kind: 'body', runs: seg, level: level, isTitle: isTitle, align: align,
          empty: !/\S/.test(text), text: text,
          blankAfter: idx === segs.length - 1 && (eff.after || 0) >= 100
        });
      });
    }
    return out;
  }

  function importDocx(buf) {
    return ensureJSZip().then(function () { return root.JSZip.loadAsync(buf); }).then(function (zip) {
      var docFile = zip.file('word/document.xml');
      if (!docFile) throw new Error('This does not look like a Word .docx file.');
      var sf = zip.file('word/styles.xml');
      return Promise.all([docFile.async('string'), sf ? sf.async('string') : Promise.resolve('')]);
    }).then(function (xs) {
      var st = parseStyles(xs[1]);
      var paras = docxParagraphs(xs[0], st);

      // which heading level marks chapters?
      var counts = {};
      paras.forEach(function (p) { if (!p.empty && p.level) counts[p.level] = (counts[p.level] || 0) + 1; });
      var chapterLevel = 0;
      for (var L = 1; L <= 6; L++) if ((counts[L] || 0) >= 2) { chapterLevel = L; break; }
      if (!chapterLevel) for (L = 1; L <= 6; L++) if (counts[L]) { chapterLevel = L; break; }

      paras.forEach(function (p) {
        if (p.empty) return;
        var short = p.text.length <= 60 && (p.text.match(/\S+/g) || []).length <= 10 && !/[,;]$/.test(p.text.trim());
        var allBold = p.runs.every(function (r) { return !/\S/.test(r.t) || r.b; });
        if (chapterLevel && p.level === chapterLevel) p.kind = 'chapter';
        else if (!chapterLevel && short && CHAPTER_RE.test(p.text.trim()) &&
                 (p.level || p.align === 'center' || allBold)) p.kind = 'chapter';
        else if (p.level || p.isTitle) p.kind = 'h';
        else if (p.align === 'center') p.kind = 'center';
        else if (p.align === 'right') p.kind = 'right';
      });
      var res = toMarkup(paras);
      res.source = 'docx';
      return res;
    });
  }

  /* ───────────────────────────── PDF ───────────────────────────── */
  function importPdf(buf, pdfjsLib, onProgress) {
    var task = pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false });
    return task.promise.then(function (pdf) {
      var pages = [], totalChars = 0;
      function doPage(n) {
        if (n > pdf.numPages) return Promise.resolve();
        return pdf.getPage(n).then(function (page) {
          var vp = page.getViewport({ scale: 1 });
          return page.getTextContent().then(function (tc) {
            return page.getOperatorList().catch(function () {}).then(function () {
              var fcache = {};
              function fmt(fontName) {
                if (fcache[fontName]) return fcache[fontName];
                var name = '', bold = false, italic = false;
                try {
                  var f = page.commonObjs.get(fontName);
                  name = String(f.name || f.fallbackName || '');
                  bold = !!f.bold; italic = !!f.italic;
                } catch (e) {}
                bold = bold || /bold|black|heavy|semibold|demi/i.test(name);
                italic = italic || /italic|oblique/i.test(name);
                return (fcache[fontName] = { b: bold, i: italic });
              }
              var items = [];
              tc.items.forEach(function (it) {
                if (it.str === undefined || !it.transform) return;
                var t = it.transform;
                var sz = Math.hypot(t[0], t[1]) || it.height || 10;
                if (Math.abs(t[1]) > 0.2 * Math.abs(t[0])) return; // rotated text (watermarks)
                items.push({ s: it.str, x: t[4], y: t[5], w: it.width || 0, sz: sz, f: fmt(it.fontName) });
              });
              items.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
              var rows = [];
              items.forEach(function (it) {
                var row = rows[rows.length - 1];
                if (row && Math.abs(row.y - it.y) <= 0.35 * Math.max(row.sz, it.sz)) row.items.push(it);
                else rows.push({ y: it.y, sz: it.sz, items: [it] });
              });
              var lines = [];
              rows.forEach(function (row) {
                row.items.sort(function (a, b) { return a.x - b.x; });
                var runs = [], prevEnd = null, chars = 0, sizeVotes = {};
                row.items.forEach(function (it) {
                  var add = function (txt, b, i) {
                    if (!txt) return;
                    var last = runs[runs.length - 1];
                    if (last && last.b === b && last.i === i) last.t += txt;
                    else runs.push({ t: txt, b: b, i: i, u: false });
                  };
                  if (prevEnd !== null) {
                    var gap = it.x - prevEnd;
                    var lastRun = runs[runs.length - 1];
                    if (gap > 0.18 * it.sz && lastRun && !/\s$/.test(lastRun.t) && !/^\s/.test(it.s)) lastRun.t += ' ';
                  }
                  add(it.s, it.f.b, it.f.i);
                  prevEnd = it.x + it.w;
                  if (/\S/.test(it.s)) {
                    chars += it.s.length;
                    var key = Math.round(it.sz * 2) / 2;
                    sizeVotes[key] = (sizeVotes[key] || 0) + it.s.length;
                  }
                });
                var text = runsText(runs).trim();
                if (!text) return;
                var size = 0, best = -1;
                for (var kz in sizeVotes) if (sizeVotes[kz] > best) { best = sizeVotes[kz]; size = parseFloat(kz); }
                var first = row.items[0], lastIt = row.items[row.items.length - 1];
                lines.push({ y: row.y, x0: first.x, x1: lastIt.x + lastIt.w, size: size, runs: runs, text: text, chars: chars });
                totalChars += chars;
              });
              pages.push({ w: vp.width, h: vp.height, lines: lines, n: n });
              if (onProgress) onProgress(n, pdf.numPages);
            });
          });
        }).then(function () { return doPage(n + 1); });
      }
      return doPage(1).then(function () { return pages; });
    }).then(function (pages) {
      if (!pages.length || totalLen(pages) < 20 * pages.length) {
        throw new Error('This PDF has no selectable text (it is probably scanned). Please upload a Word file instead.');
      }
      var paras = pdfParagraphs(pages);
      var res = toMarkup(paras);
      res.source = 'pdf';
      return res;
    });
  }
  function totalLen(pages) {
    var n = 0;
    pages.forEach(function (p) { p.lines.forEach(function (l) { n += l.chars; }); });
    return n;
  }
  function median(a) {
    if (!a.length) return 0;
    var b = a.slice().sort(function (x, y) { return x - y; });
    return b[Math.floor(b.length / 2)];
  }
  function pdfParagraphs(pages) {
    // 1. remove running headers/footers and page numbers
    var counts = {};
    function key(l) { return l.text.replace(/\d+/g, '#').toLowerCase(); }
    pages.forEach(function (pg) {
      pg.lines.sort(function (a, b) { return b.y - a.y; });
      var top = pg.lines[0], bot = pg.lines[pg.lines.length - 1];
      if (top && top.y > pg.h * 0.88) counts['T' + key(top)] = (counts['T' + key(top)] || 0) + 1;
      if (bot && bot.y < pg.h * 0.12) counts['B' + key(bot)] = (counts['B' + key(bot)] || 0) + 1;
    });
    var need = Math.max(3, Math.floor(pages.length * 0.4));
    var pageNum = /^\s*[-–—]?\s*\d{1,4}\s*[-–—]?\s*$/;
    pages.forEach(function (pg) {
      var keep = [];
      pg.lines.forEach(function (l, idx) {
        var isTop = idx === 0 && l.y > pg.h * 0.88;
        var isBot = idx === pg.lines.length - 1 && l.y < pg.h * 0.12;
        if (isTop && ((counts['T' + key(l)] || 0) >= need || pageNum.test(l.text))) return;
        if (isBot && ((counts['B' + key(l)] || 0) >= need || pageNum.test(l.text))) return;
        keep.push(l);
      });
      pg.lines = keep;
    });

    // 2. body statistics
    var sizeVotes = {};
    pages.forEach(function (pg) { pg.lines.forEach(function (l) { sizeVotes[l.size] = (sizeVotes[l.size] || 0) + l.chars; }); });
    var bodySize = 12, bestV = -1;
    for (var s in sizeVotes) if (sizeVotes[s] > bestV) { bestV = sizeVotes[s]; bodySize = parseFloat(s); }
    var xs = [], x1s = [], gaps = [], pageW = pages[0].w;
    pages.forEach(function (pg) {
      pg.lines.forEach(function (l, idx) {
        if (Math.abs(l.size - bodySize) < 0.6 && l.text.length > 40) { xs.push(Math.round(l.x0)); x1s.push(l.x1); }
        var pv = pg.lines[idx - 1];
        if (pv && Math.abs(l.size - bodySize) < 0.6 && Math.abs(pv.size - bodySize) < 0.6) {
          var g = pv.y - l.y;
          if (g > 0.8 * bodySize && g < 2.2 * bodySize) gaps.push(g);
        }
      });
    });
    var modeX = 0, modeC = 0, cnt = {};
    xs.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > modeC) { modeC = cnt[x]; modeX = x; } });
    var leftM = xs.length ? modeX : 0;
    x1s.sort(function (a, b) { return a - b; });
    var rightM = x1s.length ? x1s[Math.floor(x1s.length * 0.9)] : pageW;
    var pitch = median(gaps) || bodySize * 1.3;
    var bodyW = Math.max(1, rightM - leftM);
    var bodyCenter = (leftM + rightM) / 2;

    function endsSentence(t) { return /[.!?:"”’')\]]\s*$/.test(t); }
    function classify(l, firstOnPage, pageNo) {
      var words = (l.text.match(/\S+/g) || []).length;
      var r = l.size / bodySize;
      var allBold = l.runs.every(function (x) { return !/\S/.test(x.t) || x.b; });
      var cx = (l.x0 + l.x1) / 2;
      var centered = Math.abs(cx - bodyCenter) < 0.03 * pageW && (l.x0 - leftM) > 0.06 * pageW && (rightM - l.x1) > 0.06 * pageW;
      var tocLine = /\.{2,}\s*\d+\s*$/.test(l.text) || /\s{2,}\d{1,4}\s*$/.test(l.text);
      if (tocLine) return 'body';
      if (l.text.length <= 60 && words <= 10 && CHAPTER_RE.test(l.text) && (r >= 1.1 || allBold || centered)) return 'chapter';
      if (r >= 1.5 && words <= 8 && firstOnPage && pageNo > 1) return 'chapter';
      if (r >= 1.2 && words <= 14) return 'h';
      if (allBold && words <= 8 && (centered || Math.abs(l.x0 - leftM) < 0.02 * pageW) && !/[.,;]$/.test(l.text)) return 'h';
      if (centered) return 'center';
      if ((rightM - l.x1) < 0.015 * pageW && (l.x0 - leftM) > 0.35 * bodyW && words <= 8) return 'right';
      return 'body';
    }
    function joinLines(lines) {
      var runs = [];
      lines.forEach(function (l, k) {
        var lr = l.runs.map(function (r) { return { t: r.t, b: r.b, i: r.i, u: false }; });
        if (k > 0 && runs.length && lr.length) {
          var last = runs[runs.length - 1];
          if (/[a-z]-\s*$/.test(last.t) && /^[a-z]/.test(lr[0].t.replace(/^\s+/, ''))) last.t = last.t.replace(/-\s*$/, '');
          else if (!/\s$/.test(last.t)) last.t += ' ';
        }
        lr.forEach(function (r) { runs.push(r); });
      });
      return runs;
    }

    // 3. build paragraphs
    var paras = [], cur = null, prev = null;
    function flush() {
      if (cur) paras.push({ kind: 'body', runs: joinLines(cur), empty: false, blankAfter: true });
      cur = null;
    }
    pages.forEach(function (pg) {
      pg.lines.forEach(function (l, idx) {
        var firstOnPage = idx === 0;
        var kind = classify(l, firstOnPage, pg.n);
        var next = pg.lines[idx + 1];
        if (kind !== 'body') {
          flush();
          var tight = next && (l.y - next.y) < 1.38 * pitch && (kind === 'center' || kind === 'right');
          var lr = l.runs.map(function (r) { return { t: r.t, b: r.b, i: r.i, u: false }; });
          paras.push({ kind: kind, runs: lr, empty: false, blankAfter: kind === 'h' ? false : !tight });
          prev = l;
          return;
        }
        var startNew = !cur || !prev ||
          (prev.y - l.y) > 1.38 * pitch ||
          (l.x0 > leftM + 0.9 * bodySize && !firstOnPage) ||
          (firstOnPage && l.x0 > leftM + 0.9 * bodySize) ||
          (endsSentence(prev.text) && prev.x1 < leftM + 0.72 * bodyW);
        if (startNew) { flush(); cur = [l]; } else cur.push(l);
        prev = l;
      });
    });
    flush();
    return paras;
  }

  /* ───────────────────── preview / helpers for the pages ───────────────────── */
  function inlineHTML(s) {
    var re = /<(\/?)(b|i|u)>/g, out = '', pos = 0, st = { b: 0, i: 0, u: 0 }, m;
    function chunk(t) {
      if (!t) return;
      var style = '';
      if (st.b) style += 'font-weight:700;';
      if (st.i) style += 'font-style:italic;';
      if (st.u) style += 'text-decoration:underline;';
      var h = esc(unesc(t));
      out += style ? '<span style="' + style + '">' + h + '</span>' : h;
    }
    while ((m = re.exec(s))) {
      chunk(s.slice(pos, m.index));
      st[m[2]] = m[1] ? 0 : 1;
      pos = re.lastIndex;
    }
    chunk(s.slice(pos));
    return out;
  }
  function toHTML(markup) {
    return String(markup || '').replace(/\r\n/g, '\n').split('\n').map(function (line) {
      var m = /^\s*#{1,6}\s+(.+?)\s*$/.exec(line);
      if (m) return '<div style="font-weight:800;font-size:1.25em;text-align:center;margin:.8em 0 .4em">' + esc(unesc(m[1])) + '</div>';
      var style = '', body = line;
      m = /^\s*<(center|right|h)>(.*)<\/\1>\s*$/.exec(line);
      if (m) {
        body = m[2];
        if (m[1] === 'center') style = 'text-align:center;';
        else if (m[1] === 'right') style = 'text-align:right;';
        else style = 'text-align:center;font-weight:800;font-size:1.15em;';
      }
      return '<div style="min-height:1.2em;' + style + '">' + (inlineHTML(body) || '&nbsp;') + '</div>';
    }).join('');
  }
  function toPlain(markup) {
    return String(markup || '').split('\n').map(function (line) {
      return unesc(line.replace(/<\/?(?:b|i|u|center|right|h)>/g, '').replace(/^\s*#{1,6}\s+/, ''));
    }).join('\n');
  }

  function importFile(file, opts) {
    opts = opts || {};
    var name = String((file && file.name) || '').toLowerCase();
    if (/\.doc$/.test(name)) return Promise.reject(new Error('Old .doc files are not supported. Open it in Word and use Save As → .docx.'));
    var isDocx = /\.docx$/.test(name), isPdf = /\.pdf$/.test(name);
    if (!isDocx && !isPdf) return Promise.reject(new Error('Please choose a Word (.docx) or PDF file.'));
    return file.arrayBuffer().then(function (buf) {
      if (isDocx) return importDocx(buf);
      return ensurePdfJs().then(function () { return importPdf(buf, root.pdfjsLib, opts.onProgress); });
    });
  }

  root.LeratoImport = {
    importFile: importFile,
    importDocx: importDocx,
    importPdf: importPdf,
    toHTML: toHTML,
    toPlain: toPlain,
    esc: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);
