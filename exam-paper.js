/* ข้อสอบกระดาษ: จัดหน้าข้อสอบจากคลังข้อสอบออนไลน์ แล้วดาวน์โหลดเป็น PDF หรือ Word (ทำในเครื่องทั้งหมด) */
(function () {
  "use strict";

  var FONT = "'AppFont', sans-serif";
  var KEY = "teacherPaperSettings";
  var W = 1240, H = 1754, M = 90, GAP = 46;       // A4 ที่ 150 dpi
  var LETTERS = "กขคงจฉชซ";
  var SIZES = { s: [23, 14], m: [27, 16], l: [31, 18] };   // [ขนาดบนภาพ, ขนาดใน Word (pt)]

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function wrapAll(ctx, value, width) {
    return String(value).split("\n").reduce(function (all, part) {
      var lines = window.LessonKit.wrap(ctx, part, width);
      return all.concat(lines.length ? lines : [""]);
    }, []);
  }
  function write(ctx, draw, value, x, y, width, size, bold, align) {
    ctx.font = (bold ? "700 " : "400 ") + size + "px " + FONT;
    var lines = wrapAll(ctx, value, width), step = size * 1.5;
    if (draw) {
      ctx.fillStyle = "#111"; ctx.textBaseline = "middle"; ctx.textAlign = align || "left";
      var tx = align === "center" ? x + width / 2 : align === "right" ? x + width : x;
      lines.forEach(function (l, i) { ctx.fillText(l, tx, y + step * i + step / 2); });
    }
    return lines.length * step;
  }

  // จำนวนตัวเลือกต่อแถว: อัตโนมัติ = ใส่ได้มากที่สุดโดยไม่ต้องตัดบรรทัด
  function perRow(ctx, choices, width, size, wanted) {
    if (wanted) return wanted;
    ctx.font = "400 " + size + "px " + FONT;
    var widest = Math.max.apply(null, choices.map(function (c, i) { return ctx.measureText(LETTERS[i] + ". " + c).width; }));
    var multi = choices.some(function (c) { return String(c).indexOf("\n") >= 0; });
    if (!multi && choices.length >= 4 && widest < width / 4 - 16) return 4;
    if (!multi && widest < width / 2 - 16) return 2;
    return 1;
  }

  // วาด/วัดหนึ่งข้อ
  function question(ctx, draw, q, no, x, y, width, size, opt) {
    var top = y, label = no + ".", indent = size * 2;
    write(ctx, draw, label, x, y, indent, size, false);
    var text = q.text + (opt.points ? "  (" + q.points + " คะแนน)" : "");
    y += write(ctx, draw, text, x + indent, y, width - indent, size, false);
    if (q.type === "mcq") {
      var n = perRow(ctx, q.choices, width - indent, size, opt.perRow), cw = (width - indent) / n;
      for (var i = 0; i < q.choices.length; i += n) {
        var tallest = 0;
        for (var j = 0; j < n && i + j < q.choices.length; j++) {
          var cx = x + indent + cw * j, mark = size * 1.4;
          write(ctx, draw, LETTERS[i + j] + ".", cx, y, mark, size, false);
          tallest = Math.max(tallest, write(ctx, draw, q.choices[i + j], cx + mark, y, cw - mark - 8, size, false));
        }
        y += tallest;
      }
    } else {
      for (var l = 0; l < opt.lines; l++) {
        y += size * 1.8;
        if (draw) {
          ctx.save(); ctx.setLineDash([3, 6]); ctx.strokeStyle = "#555"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x + indent, y); ctx.lineTo(x + width, y); ctx.stroke(); ctx.restore();
        }
      }
    }
    return y - top + size * 0.7;
  }

  function header(ctx, draw, d, size) {
    var y = M, w = W - M * 2;
    if (d.school) y += write(ctx, draw, d.school, M, y, w, size, true, "center");
    y += write(ctx, draw, d.title || "ข้อสอบ", M, y, w, size * 1.3, true, "center");
    if (d.info) y += write(ctx, draw, d.info, M, y, w, size, false, "center");
    if (d.nameLine) {
      var blank = "ชื่อ-นามสกุล ................................................   ชั้น ..............   เลขที่ ..........";
      ctx.font = "400 " + size + "px " + FONT;
      y += 10 + write(ctx, draw, blank, M, y + 10, w, size * Math.min(1, (w - 8) / ctx.measureText(blank).width), false, "center");
    }
    if (d.guide) y += 10 + write(ctx, draw, "คำชี้แจง  " + d.guide, M, y + 10, w, size, false);
    if (draw) { ctx.fillStyle = "#111"; ctx.fillRect(M, y + 10, w, 2); }
    return y + 34 - M;
  }

  // แบ่งข้อลงหน้า/คอลัมน์ คืน { pages: [[{q, no, x, y}]], size, spill }
  function paginate(ctx, d, list) {
    var cols = d.columns, colW = (W - M * 2 - GAP * (cols - 1)) / cols, limit = d.perPage;
    var base = SIZES[d.size][0];
    function run(size) {
      var head = header(ctx, false, d, size);
      var pages = [[]], col = 0, y = M + head, count = 0, spill = false;
      function topOf() { return M + (pages.length === 1 ? head : 0); }
      function newPage() { pages.push([]); col = 0; y = M; count = 0; }
      list.forEach(function (q, i) {
        var hgt = question(ctx, false, q, i + 1, 0, 0, colW, size, d);
        if (count && (q.breakBefore || (limit && count >= limit))) newPage();
        // เมื่อกำหนดจำนวนข้อต่อหน้าแบบ 2 คอลัมน์ ให้แบ่งครึ่งซ้ายขวา
        if (limit && cols === 2 && col === 0 && count === Math.ceil(limit / 2)) { col = 1; y = topOf(); }
        if (y + hgt > H - M && y > topOf()) {
          if (col < cols - 1) { col++; y = topOf(); }
          else { if (limit) spill = true; newPage(); }
        }
        if (y + hgt > H - M) spill = true;
        pages[pages.length - 1].push({ q: q, no: i + 1, x: M + col * (colW + GAP), y: y });
        y += hgt; count++;
      });
      return { pages: pages, size: size, spill: spill, colW: colW, head: head };
    }
    var out = run(base);
    // ครูกำหนดจำนวนข้อต่อหน้า: ย่อตัวอักษรลงจนใส่ได้ครบ
    for (var s = base - 1; limit && out.spill && s >= 18; s--) out = run(s);
    return out;
  }

  function render(d, list) {
    var probe = h("canvas").getContext("2d"), plan = paginate(probe, d, list);
    var total = plan.pages.length + (d.key ? 1 : 0), scale = 1654 / W;
    function page(no) {
      var c = h("canvas"); c.width = 1654; c.height = Math.round(H * scale);
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.scale(scale, scale);
      if (total > 1) write(ctx, true, "หน้า " + no + "/" + total, M, H - 62, W - M * 2, 20, false, "right");
      return c;
    }
    var canvases = plan.pages.map(function (items, pi) {
      var c = page(pi + 1), ctx = c.getContext("2d");
      if (pi === 0) header(ctx, true, d, plan.size);
      if (d.columns === 2 && items.length) {
        ctx.fillStyle = "#bbb"; var top = M + (pi ? 0 : plan.head);
        ctx.fillRect(W / 2 - 1, top, 2, H - M - top);
      }
      items.forEach(function (it) { question(ctx, true, it.q, it.no, it.x, it.y, plan.colW, plan.size, d); });
      return c;
    });
    if (d.key) {
      var c = page(total), ctx = c.getContext("2d");
      write(ctx, true, "เฉลย  " + (d.title || ""), M, M, W - M * 2, 34, true, "center");
      var y = M + 90, col = 0, colW = (W - M * 2) / 4;
      list.forEach(function (q, i) {
        var ans = q.type === "mcq" ? (LETTERS[q.answer] || "-") : "ตรวจเอง";
        write(ctx, true, (i + 1) + ".  " + ans, M + col * colW, y, colW, 26, false);
        y += 40;
        if (y > H - M - 40) { y = M + 90; col++; }
      });
      canvases.push(c);
    }
    var perPage = plan.pages.map(function (p) { return p.length; });
    return { canvases: canvases, plan: plan, perPage: perPage };
  }

  // ---------- PDF หลายหน้า ----------
  function pdfBlob(canvases) {
    var enc = new TextEncoder(), parts = [], at = 0, offsets = [], count = 2 + canvases.length * 3;
    function put(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); at += b.length; }
    function obj(n, body) { offsets[n] = at; put(n + " 0 obj\n"); body(); put("\nendobj\n"); }
    put("%PDF-1.4\n");
    obj(1, function () { put("<< /Type /Catalog /Pages 2 0 R >>"); });
    obj(2, function () { put("<< /Type /Pages /Kids [" + canvases.map(function (_, i) { return (3 + i * 3) + " 0 R"; }).join(" ") + "] /Count " + canvases.length + " >>"); });
    canvases.forEach(function (c, i) {
      var id = 3 + i * 3, bin = atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]), jpg = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) jpg[k] = bin.charCodeAt(k);
      var content = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
      obj(id, function () { put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 " + (id + 1) + " 0 R >> >> /Contents " + (id + 2) + " 0 R >>"); });
      obj(id + 1, function () {
        put("<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n");
        put(jpg); put("\nendstream");
      });
      obj(id + 2, function () { put("<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream"); });
    });
    var xref = at;
    put("xref\n0 " + (count + 1) + "\n0000000000 65535 f \n");
    for (var n = 1; n <= count; n++) put(("000000000" + offsets[n]).slice(-10) + " 00000 n \n");
    put("trailer\n<< /Size " + (count + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }

  // ---------- Word (.docx) ----------
  var CRC = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], at = 0;
    function head(bytes) { return new Uint8Array(bytes); }
    function n2(v) { return [v & 255, (v >>> 8) & 255]; }
    function n4(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = 0xffffffff;
      for (var i = 0; i < data.length; i++) crc = CRC[(crc ^ data[i]) & 255] ^ (crc >>> 8);
      crc = (crc ^ 0xffffffff) >>> 0;
      var common = [].concat(n2(20), n2(0x0800), n2(0), n2(0), n2(0x21), n4(crc), n4(data.length), n4(data.length), n2(name.length), n2(0));
      var local = head([].concat(n4(0x04034b50), common));
      parts.push(local, name, data);
      dir.push(head([].concat(n4(0x02014b50), n2(20), common, n2(0), n2(0), n2(0), n4(0), n4(at))), name);
      at += local.length + name.length + data.length;
    });
    var size = dir.reduce(function (a, b) { return a + b.length; }, 0);
    var end = head([].concat(n4(0x06054b50), n2(0), n2(0), n2(files.length), n2(files.length), n4(size), n4(at), n2(0)));
    return new Blob(parts.concat(dir, [end]), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  function xml(s) { return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function docxBlob(d, list, plan) {
    var pt = SIZES[d.size][1], probe = h("canvas").getContext("2d");
    function run(text, bold, size) {
      var sz = Math.round((size || pt) * 2);
      var rpr = '<w:rPr><w:rFonts w:ascii="TH Sarabun New" w:hAnsi="TH Sarabun New" w:cs="TH Sarabun New"/>' + (bold ? "<w:b/><w:bCs/>" : "") +
        '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/><w:cs/><w:lang w:bidi="th-TH"/></w:rPr>';
      return String(text).split("\n").map(function (line, i) {
        return "<w:r>" + rpr + (i ? "<w:br/>" : "") + line.split("\t").map(function (t) { return '<w:t xml:space="preserve">' + xml(t) + "</w:t>"; }).join("<w:tab/>") + "</w:r>";
      }).join("");
    }
    function para(inner, opts) {
      opts = opts || {};
      return "<w:p><w:pPr>" + (opts.keep ? "<w:keepNext/>" : "") + "<w:keepLines/>" + (opts.page ? "<w:pageBreakBefore/>" : "") +
        (opts.tabs ? "<w:tabs>" + opts.tabs.map(function (p) { return '<w:tab w:val="left" w:pos="' + p + '"/>'; }).join("") + "</w:tabs>" : "") +
        '<w:spacing w:before="' + (opts.before || 0) + '" w:after="0"/>' +
        (opts.indent ? '<w:ind w:left="' + opts.indent + '"' + (opts.hang ? ' w:hanging="' + opts.hang + '"' : "") + "/>" : "") +
        (opts.center ? '<w:jc w:val="center"/>' : "") + (opts.sect || "") + "</w:pPr>" + inner + "</w:p>";
    }
    var pageW = 11906, pageH = 16838, mar = 1020, textW = pageW - mar * 2;
    function sect(cols, continuous) {
      return "<w:sectPr>" + (continuous ? '<w:type w:val="continuous"/>' : "") + '<w:pgSz w:w="' + pageW + '" w:h="' + pageH + '"/>' +
        '<w:pgMar w:top="' + mar + '" w:right="' + mar + '" w:bottom="' + mar + '" w:left="' + mar + '" w:header="500" w:footer="500" w:gutter="0"/>' +
        '<w:cols w:num="' + cols + '" w:space="500"' + (cols > 1 ? ' w:sep="1"' : "") + "/></w:sectPr>";
    }
    var body = "";
    if (d.school) body += para(run(d.school, true), { center: true });
    body += para(run(d.title || "ข้อสอบ", true, pt + 4), { center: true });
    if (d.info) body += para(run(d.info), { center: true });
    if (d.nameLine) body += para(run("ชื่อ-นามสกุล ..........................................  ชั้น ............  เลขที่ ........"), { center: true, before: 120 });
    if (d.guide) body += para(run("คำชี้แจง  ", true) + run(d.guide), { before: 120 });
    body += para("", { sect: sect(1, false) });
    // ขึ้นหน้าใหม่ตามที่จัดไว้บนเว็บ (เฉพาะเมื่อครูกำหนดจำนวนข้อหรือสั่งขึ้นหน้าเอง)
    var starts = {};
    plan.pages.forEach(function (p, i) { if (i && p.length && (d.perPage || p[0].q.breakBefore)) starts[p[0].no] = true; });
    var colW = (textW - 500 * (d.columns - 1)) / d.columns, hang = 440;
    list.forEach(function (q, i) {
      var mcq = q.type === "mcq";
      body += para(run((i + 1) + ".\t" + q.text + (d.points ? "  (" + q.points + " คะแนน)" : "")), { keep: true, before: 160, indent: hang, hang: hang, page: starts[i + 1] });
      if (mcq) {
        var n = perRow(probe, q.choices, plan.colW - plan.size * 2, plan.size, d.perRow), cw = Math.floor((colW - hang) / n);
        for (var c = 0; c < q.choices.length; c += n) {
          var cells = q.choices.slice(c, c + n).map(function (t, j) { return LETTERS[c + j] + ". " + t; });
          var tabs = [];
          for (var t = 1; t < n; t++) tabs.push(hang + cw * t);
          body += para(run(cells.join("\t")), { keep: c + n < q.choices.length, indent: hang, tabs: tabs.length ? tabs : null });
        }
      } else {
        for (var l = 0; l < d.lines; l++) body += para(run("........................................................................................".slice(0, d.columns === 2 ? 56 : 88)), { keep: l < d.lines - 1, indent: hang });
      }
    });
    if (d.key) {
      body += para("", { sect: sect(d.columns, true) });
      body += para(run("เฉลย  " + (d.title || ""), true, pt + 2), { center: true, page: true });
      list.forEach(function (q, i) { body += para(run((i + 1) + ".  " + (q.type === "mcq" ? LETTERS[q.answer] || "-" : "ตรวจเอง"))); });
    }
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      body + sect(d.key ? 1 : d.columns, true) + "</w:body></w:document>";
    return zip([
      ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ["word/document.xml", doc]
    ]);
  }

  // ---------- หน้าจอ ----------
  var P = "#exam-paper ";
  var css = [
    P + ".xp-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;align-items:start}",
    P + ".xp-box{box-sizing:border-box;border:1px solid #e9e3ff;border-radius:1.25rem;background:#fff;padding:1rem}",
    P + ".xp-view{position:sticky;top:5rem}",
    P + "label{display:block;margin:0 0 .7rem;font-size:.82rem;font-weight:600;color:#4c1d95}",
    P + ":is(input:not([type=checkbox]),select,textarea){box-sizing:border-box;width:100%;margin-top:.25rem;padding:.5rem .7rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#1f2937;font:400 16px 'AppFont',sans-serif;-webkit-user-select:text;user-select:text}",
    P + ".xp-two{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}",
    P + ".xp-pages{max-height:calc(100vh - 17rem);overflow:auto;background:#ebe8f5;border-radius:.75rem;padding:.6rem}",
    P + ".xp-pages canvas{display:block;width:100%;height:auto;margin:0 0 .6rem;box-shadow:0 3px 12px rgba(45,35,92,.18)}",
    P + ".xp-note{margin:.5rem 0;font-size:.78rem;color:#6b7280;text-align:center}",
    P + ".xp-note.is-warn{color:#b45309}",
    P + ".xp-btns{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center}",
    P + ".xp-q{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;padding:.5rem 0;border-top:1px solid #eee9ff}",
    P + ".xp-q p{flex:1 1 100%;margin:0;font-size:.85rem;color:#1f2937;overflow-wrap:anywhere}",
    P + ".xp-q label{display:flex;align-items:center;gap:.35rem;margin:0 .6rem 0 0}",
    P + ".xp-q input{width:1.15rem;height:1.15rem;accent-color:#7c3aed}",
    P + ".xp-mini{min-width:2.3rem;min-height:2.3rem;border:1.5px solid #ddd6fe;border-radius:.7rem;background:#fff;color:#6d28d9;font:600 .85rem 'AppFont',sans-serif;cursor:pointer}",
    P + ".xp-mini:disabled{opacity:.35}",
    "@media (max-width:900px){" + P + ".xp-main{display:block}" + P + ".xp-view{position:static;margin-top:1rem}" + P + ".xp-pages{max-height:none}}"
  ].join("");

  function save(blob, name) {
    var url = URL.createObjectURL(blob), a = h("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  // host = กล่องของหน้าข้อสอบออนไลน์, detail = ผลจาก teacher_get_exam_detail, back = กลับคลังข้อสอบ
  function mount(host, detail, back) {
    if (!document.getElementById("exam-paper-style")) {
      var style = h("style"); style.id = "exam-paper-style"; style.textContent = css;
      document.head.appendChild(style);
    }
    var ex = detail.exam || {};
    var all = (detail.questions || []).map(function (q) {
      var written = q.question_type === "written";
      return {
        type: written ? "text" : "mcq", text: String(q.question_text || "").trim(), choices: written ? [] : (q.choices || []).map(String),
        answer: q.correct_answer == null || q.correct_answer === "" ? -1 : Number(q.correct_answer), points: Number(q.points) || 0,
        on: true, breakBefore: false
      };
    });
    var full = all.reduce(function (a, q) { return a + q.points; }, 0);
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    var d = Object.assign({ school: "", guide: "จงเลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว", nameLine: true, perPage: 0, columns: 1, perRow: 0, size: "m", points: false, key: false, lines: 4 }, saved);
    d.title = ex.title || "ข้อสอบ";
    d.info = [ex.subject, "เวลา " + (ex.duration_minutes || 30) + " นาที", "คะแนนเต็ม " + Math.round(full * 100) / 100 + " คะแนน"].filter(Boolean).join("   ");

    var page = h("div"); page.id = "exam-paper";
    var head = h("div", "teacher-card-head"), left = h("div");
    left.append(h("h2", "text-lg font-bold text-gray-800", "ข้อสอบกระดาษ"), h("p", "mt-1 text-sm text-gray-500", "จัดหน้าเองแล้วดาวน์โหลดเป็น PDF หรือ Word"));
    var goBack = h("button", "teacher-tool-button", "← กลับคลังข้อสอบ"); goBack.type = "button";
    goBack.addEventListener("click", back);
    head.append(left, goBack);
    var main = h("div", "xp-main"), form = h("div", "xp-box"), view = h("div", "xp-box xp-view");

    var timer = 0, out = null;
    function later() {
      var keep = {};
      ["school", "guide", "nameLine", "perPage", "columns", "perRow", "size", "points", "key", "lines"].forEach(function (k) { keep[k] = d[k]; });
      try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) {}
      clearTimeout(timer); out = null; timer = setTimeout(paint, 350);
    }
    function field(parent, label, key, options, tag) {
      var l = h("label", "", label), f = h(options ? "select" : tag || "input");
      f.dataset.key = key;
      if (options) options.forEach(function (o) { f.appendChild(new Option(o[1], String(o[0]))); });
      f.value = String(d[key]);
      f.addEventListener(options ? "change" : "input", function () {
        d[key] = typeof options === "object" && options && typeof options[0][0] !== "string" ? JSON.parse(f.value) : f.value;
        later();
      });
      l.appendChild(f); parent.appendChild(l);
    }
    function row() { var r = h("div", "xp-two"); form.appendChild(r); return r; }
    var yesNo = [[true, "ใส่"], [false, "ไม่ใส่"]];
    var a = row();
    var counts = [[0, "อัตโนมัติ"]];
    for (var i = 1; i <= 20; i++) counts.push([i, i + " ข้อ"]);
    field(a, "จำนวนข้อต่อหน้า", "perPage", counts);
    field(a, "คอลัมน์", "columns", [[1, "1 คอลัมน์"], [2, "2 คอลัมน์"]]);
    var b = row();
    field(b, "ตัวเลือก", "perRow", [[0, "อัตโนมัติ"], [1, "แถวละ 1"], [2, "แถวละ 2"], [4, "แถวละ 4"]]);
    field(b, "ขนาดตัวอักษร", "size", [["s", "เล็ก"], ["m", "กลาง"], ["l", "ใหญ่"]]);
    var c = row();
    field(c, "ช่องเขียนชื่อ", "nameLine", yesNo);
    field(c, "คะแนนท้ายข้อ", "points", yesNo);
    var e = row();
    field(e, "หน้าเฉลย (ของครู)", "key", yesNo);
    field(e, "เส้นตอบข้อเขียน", "lines", [[2, "2 เส้น"], [4, "4 เส้น"], [8, "8 เส้น"], [12, "12 เส้น"]]);
    field(form, "ชื่อโรงเรียน (ไม่ใส่ก็ได้)", "school");
    field(form, "หัวข้อสอบ", "title");
    field(form, "รายละเอียดใต้หัว", "info");
    field(form, "คำชี้แจง (ไม่ใส่ก็ได้)", "guide", null, "textarea");

    var listBox = h("div"); form.appendChild(listBox);
    function drawList() {
      listBox.textContent = "";
      listBox.appendChild(h("label", "", "เรียงข้อและแบ่งหน้าเอง"));
      all.forEach(function (q, i) {
        var line = h("div", "xp-q");
        line.appendChild(h("p", "", (i + 1) + ". " + (q.text.length > 70 ? q.text.slice(0, 70) + "…" : q.text)));
        [["on", "ใช้ข้อนี้"], ["breakBefore", "ขึ้นหน้าใหม่ที่ข้อนี้"]].forEach(function (o) {
          var l = h("label"), box = h("input"); box.type = "checkbox"; box.checked = q[o[0]]; box.dataset.q = o[0];
          box.addEventListener("change", function () { q[o[0]] = box.checked; later(); });
          l.append(box, document.createTextNode(o[1])); line.appendChild(l);
        });
        [["↑", -1, "เลื่อนขึ้น"], ["↓", 1, "เลื่อนลง"]].forEach(function (m) {
          var btn = h("button", "xp-mini", m[0]); btn.type = "button"; btn.setAttribute("aria-label", m[2]);
          btn.disabled = !all[i + m[1]];
          btn.addEventListener("click", function () { all.splice(i + m[1], 0, all.splice(i, 1)[0]); drawList(); later(); });
          line.appendChild(btn);
        });
        listBox.appendChild(line);
      });
    }

    var note = h("p", "xp-note", "กำลังจัดหน้า...");
    note.setAttribute("aria-live", "polite");
    var pages = h("div", "xp-pages"), btns = h("div", "xp-btns");
    function fileName(ext) { return "ข้อสอบ " + (d.title || "").replace(/[\\/:*?"<>|]+/g, " ").trim() + "." + ext; }
    [["ดาวน์โหลด PDF", "teacher-tool-button is-primary", function () { save(pdfBlob(out.canvases), fileName("pdf")); }],
     ["ดาวน์โหลด Word (แก้ต่อได้)", "teacher-tool-button", function () { save(docxBlob(d, out.list, out.plan), fileName("docx")); }]].forEach(function (x) {
      var btn = h("button", x[1], x[0]); btn.type = "button";
      btn.addEventListener("click", function () {
        clearTimeout(timer); paint();
        if (!out) { note.textContent = "ยังไม่มีข้อที่เลือกไว้"; return; }
        x[2]();
      });
      btns.appendChild(btn);
    });
    function paint() {
      if (!page.isConnected) return;
      var list = all.filter(function (q) { return q.on; });
      pages.textContent = "";
      if (!list.length) { out = null; note.textContent = "ยังไม่มีข้อที่เลือกไว้"; return; }
      out = render(d, list); out.list = list;
      out.canvases.forEach(function (cv) { pages.appendChild(cv); });
      var shrunk = out.plan.size < SIZES[d.size][0];
      note.className = "xp-note" + (out.plan.spill || shrunk ? " is-warn" : "");
      note.textContent = "ทั้งหมด " + out.canvases.length + " หน้า · ข้อต่อหน้า " + out.perPage.join(", ") +
        (out.plan.spill ? " · ใส่ตามจำนวนที่ตั้งไม่ได้ครบทุกหน้า ลองลดจำนวนข้อหรือใช้ 2 คอลัมน์" : shrunk ? " · ย่อตัวอักษรลงเพื่อให้พอดีหน้า" : "");
    }
    view.append(btns, note, pages);
    main.append(form, view);
    page.append(head, main);
    host.replaceChildren(page);
    drawList();
    var fonts = document.fonts ? Promise.all([document.fonts.load("400 30px AppFont", "กa1"), document.fonts.load("700 30px AppFont", "กa1")]) : Promise.resolve();
    fonts.catch(function () {}).then(paint);
    window.scrollTo(0, 0);
  }

  window.ExamPaper = { mount: mount };
})();
