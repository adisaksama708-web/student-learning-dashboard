/* สร้างภาพสรุปบทเรียน: ครูพิมพ์เนื้อหาเอง ระบบจัดหน้าแล้วบันทึกเป็นรูปภาพหรือ PDF (ทำในเครื่องทั้งหมด) */
(function () {
  "use strict";

  var FONT = "'AppFont', sans-serif";
  var KEY = "teacherPosterDraft";
  var SIZES = [["a4", "A4 (พิมพ์แจก)", 1240, 1754], ["line", "แนวตั้ง (ส่งในไลน์)", 1080, 1350], ["square", "จัตุรัส", 1080, 1080], ["story", "เต็มจอมือถือ", 1080, 1920]];
  var COLORS = [["purple", "ม่วง", "#4c1d95", "#7c3aed", "#f3efff"], ["green", "เขียว", "#14532d", "#16a34a", "#eefbf3"],
    ["blue", "น้ำเงิน", "#1e3a8a", "#2563eb", "#eff5ff"], ["brown", "น้ำตาล", "#713f12", "#b45309", "#fdf6e9"],
    ["pink", "ชมพู", "#9d174d", "#db2777", "#fdf2f8"], ["orange", "ส้ม", "#9a3412", "#ea580c", "#fff7ed"],
    ["teal", "เขียวน้ำทะเล", "#115e59", "#0d9488", "#f0fdfa"], ["red", "แดง", "#991b1b", "#dc2626", "#fef2f2"]];
  var STYLES = [["scroll", "ใบความรู้ม้วนกระดาษ"], ["flower", "ใบความรู้ขอบดอกไม้"], ["doodle", "โน้ตลายมือ"], ["daisy", "สวนดอกเดซี่"], ["classic", "เรียบ"], ["rainbow", "หลากสี"], ["solid", "หัวสีเข้ม"], ["bar", "แถบสีข้าง"], ["note", "สมุดโน้ต"], ["chalk", "กระดานดำ"],
    ["pastel", "พาสเทล"], ["gradient", "ไล่สี"], ["wave", "คลื่น"], ["dots", "ลายจุด"], ["pop", "การ์ตูน"],
    ["folder", "แฟ้มเอกสาร"], ["minimal", "มินิมอล"], ["parchment", "กระดาษโบราณ"], ["thai", "ลายไทย"], ["night", "กลางคืน"]];
  var RAINBOW = [["#6d28d9", "#8b5cf6", "#f5f3ff"], ["#be185d", "#ec4899", "#fdf2f8"], ["#c2410c", "#f97316", "#fff7ed"],
    ["#15803d", "#22c55e", "#f0fdf4"], ["#1d4ed8", "#3b82f6", "#eff6ff"], ["#0f766e", "#14b8a6", "#f0fdfa"]];
  // ช่องกรอกของแต่ละรูปแบบ (ตารางใช้กล่องข้อความอย่างเดียว)
  var FIELDS = {
    sheet: ["ชื่อหัวข้อ", "เช่น การปกครอง", "เนื้อหา", "พ่อปกครองลูก: พ่อขุนดูแลราษฎร"],
    cards: ["หัวข้อการ์ด", "เช่น ทำเลที่ตั้ง", "รายละเอียด", "อยู่ลุ่มแม่น้ำยม"],
    timeline: ["ปี / ช่วงเวลา", "เช่น พ.ศ. 1792", "เหตุการณ์", "สถาปนากรุงสุโขทัย"],
    map: ["ชื่อกิ่ง", "เช่น เศรษฐกิจ", "รายละเอียด", "เกษตรกรรม ค้าขาย"]
  };
  var TYPES = {
    sheet: ["ชีตสรุป", "เว้น 1 บรรทัดเพื่อขึ้นหัวข้อใหม่ บรรทัดแรกของแต่ละชุดคือชื่อหัวข้อ\nที่ตั้งและสภาพภูมิประเทศ\n• ลุ่มแม่น้ำ: ยม และน่าน\n• เป็นที่ราบเชิงเขา เหมาะแก่การเพาะปลูก\n\nการปกครอง\n• พ่อปกครองลูก: พ่อขุนดูแลราษฎรอย่างใกล้ชิด\n• ธรรมราชา: กษัตริย์ปกครองโดยธรรม\n\nเศรษฐกิจ\n• เกษตรกรรม ค้าขาย\n• สังคโลก: เครื่องปั้นดินเผาที่เป็นสินค้าสำคัญ\n\nมรดกสำคัญ\n• ลายสือไทย: ประดิษฐ์ พ.ศ. 1826\n* จำให้แม่น: ศิลาจารึกหลักที่ 1 คือหลักฐานสำคัญ"],
    cards: ["การ์ดเป็นข้อ", "บรรทัดละ 1 ข้อ เช่น\nทำเลที่ตั้ง: อยู่ลุ่มแม่น้ำยม\nการปกครอง: แบบพ่อปกครองลูก"],
    timeline: ["เส้นเวลา", "บรรทัดละ 1 เหตุการณ์ ใส่ปีไว้หน้า : เช่น\nพ.ศ. 1792: สถาปนากรุงสุโขทัย\nพ.ศ. 1826: ประดิษฐ์ลายสือไทย"],
    table: ["ตารางเปรียบเทียบ", "บรรทัดแรกเป็นหัวตาราง คั่นช่องด้วย |\nหัวข้อ | สุโขทัย | อยุธยา\nการปกครอง | พ่อปกครองลูก | สมมติเทพ"],
    map: ["แผนผังความคิด", "บรรทัดละ 1 กิ่ง เช่น\nเศรษฐกิจ: เกษตรกรรม ค้าขาย\nสังคม: ศาสนาเป็นศูนย์กลาง"]
  };

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------- ตัดบรรทัดภาษาไทย ----------
  var segmenter = window.Intl && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
  function words(text) {
    if (segmenter) return Array.from(segmenter.segment(text), function (s) { return s.segment; }).reduce(function (all, part) {
      // วงเล็บเปิดต้องอยู่บรรทัดเดียวกับคำถัดไป
      if (all.length && /^[(\[“"]$/.test(all[all.length - 1])) all[all.length - 1] += part; else all.push(part);
      return all;
    }, []);
    return text.match(/\s+|[^\s\u0E00-\u0E7F]+|[\u0E00-\u0E7F][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || [];
  }
  function wrap(ctx, text, width) {
    text = String(text).replace(/\u2800/g, " ");
    var parts = text.split("\u2028");
    if (parts.length > 1) return parts.reduce(function (all, part) { return all.concat(wrap(ctx, part, width)); }, []);
    var lines = [], line = "";
    function push() { lines.push(line.replace(/\s+$/, "")); line = ""; }
    words(String(text)).forEach(function (w) {
      if (ctx.measureText(line + w).width <= width) { line += w; return; }
      if (line) push();
      if (/^\s+$/.test(w)) return;
      // คำเดียวยาวเกินช่อง ให้ตัดตามตัวอักษร (ไม่แยกสระ/วรรณยุกต์)
      (w.match(/.[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || []).forEach(function (c) {
        if (line && ctx.measureText(line + c).width > width) push();
        line += c;
      });
    });
    if (line) push();
    return lines;
  }
  // วาง/วัดข้อความ คืนความสูงที่ใช้
  function text(ctx, draw, value, x, y, width, size, color, bold, align) {
    ctx.font = (bold ? "700 " : "400 ") + size + "px " + FONT;
    var lines = wrap(ctx, value, width), step = size * 1.5;
    if (draw) {
      ctx.fillStyle = color;
      ctx.textAlign = align || "left";
      ctx.textBaseline = "middle";
      var tx = align === "center" ? x + width / 2 : x;
      lines.forEach(function (l, i) { ctx.fillText(l, tx, y + step * i + step / 2); });
    }
    return lines.length * step;
  }
  function box(ctx, x, y, w, hgt, r, fill, stroke) {
    r = Math.min(r, w / 2, hgt / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + hgt, r);
    ctx.arcTo(x + w, y + hgt, x, y + hgt, r);
    ctx.arcTo(x, y + hgt, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function dot(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  // \u2028 = ขึ้นบรรทัดใหม่ในกรอบเดียว, \u2800 = ช่องว่างหน้าบรรทัดที่ครูเคาะเอง (trim ไม่ตัดทิ้ง)
  var BLANK = "\u2800";
  function split(line) {
    var i = line.search(/[:：](?!\d)/);
    if (i <= 0) return ["", line];
    var head = line.slice(0, i).trim();
    return [head === BLANK ? "" : head, line.slice(i + 1).trim()];
  }
  function encodeDetail(t) {
    return String(t).replace(/\s+$/, "").split("\n").map(function (l) {
      var lead = l.match(/^[ \t\u00a0]*/)[0].replace(/\t/g, "    ").length, rest = l.trim();
      return rest ? BLANK.repeat(lead) + rest : BLANK;
    }).join("\u2028").replace(/^(\u2800\u2028)+/, "").replace(/^\u2800$/, "");
  }
  function decodeDetail(t) {
    return String(t).split(/\u2028|\n/).map(function (l) {
      var lead = l.match(/^\u2800*/)[0].length, rest = l.slice(lead);
      return rest ? " ".repeat(lead) + rest : "";
    }).join("\n");
  }
  function rows(body) { return String(body).split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }

  // ---------- เทมเพลต ----------
  function theme(color, style) {
    var col = COLORS.filter(function (s) { return s[0] === color; })[0] || COLORS[0];
    var c = { style: style, dark: col[2], accent: col[3], soft: col[4], bg: col[4], card: "#ffffff", title: col[2], ink: "#1f2937", muted: "#4b5563" };
    if (style === "solid") c.bg = "#ffffff";
    if (style === "note") c.bg = "#fffdf5";
    if (style === "chalk") Object.assign(c, { bg: col[2], dark: "#00000055", accent: "#fbbf24", soft: "#ffffff1f", card: "#ffffff14", title: "#fde68a", ink: "#ffffff", muted: "#e5e7eb" });
    c.head = "#fff"; c.headSub = "rgba(255,255,255,.85)";
    if (style === "chalk") c.head = c.title;
    if (style === "pastel") Object.assign(c, { line: "#ffffff", shadow: true });
    if (style === "gradient") Object.assign(c, { bg: "#ffffff", line: c.accent + "33", shadow: true });
    if (style === "wave") Object.assign(c, { line: c.accent + "44", shadow: true });
    if (style === "dots") Object.assign(c, { line: c.accent + "55", offset: c.accent + "55" });
    if (style === "pop") Object.assign(c, { bg: c.soft, line: "#1f2937", lineW: 4, offset: "#1f2937" });
    if (style === "folder") Object.assign(c, { line: c.accent + "33", shadow: true });
    if (style === "minimal") Object.assign(c, { bg: "#ffffff", line: "#e5e7eb", head: c.dark, headSub: c.muted });
    if (style === "parchment") Object.assign(c, { bg: "#f5ead0", card: "#fffaf0", soft: "#f0e2bf", line: "#a16207aa", ink: "#3f2d12", muted: "#6b5430" });
    if (style === "thai") Object.assign(c, { bg: "#fffaf0", accent: "#b7862c", soft: "#fbf0d5", line: "#c99a3b", head: "#fde9a9" });
    if (style === "night") Object.assign(c, { bg: "#0f1030", dark: "#2b2d63", accent: "#a5b4fc", soft: "#ffffff1f", card: "#ffffff14", line: "#ffffff55", title: "#fde68a", ink: "#ffffff", muted: "#d1d5f0", head: "#fde68a" });
    // แม่แบบใบความรู้ / โน้ตตกแต่ง: m = ขอบข้าง, top = ที่ว่างเหนือหัวเรื่อง, foot = ที่ว่างใต้ท้ายกระดาษ
    if (style === "scroll") Object.assign(c, { bg: "#ffffff", dark: "#8a5a14", accent: "#9b3b32", soft: "#fdf3d8", card: "#ffffff", line: "#9b3b3266", title: "#1f2937", ink: "#111827", head: "#111827", headSub: "#1f2937", m: 100, top: 62, foot: 44 });
    if (style === "flower") Object.assign(c, { bg: "#ffffff", dark: "#b45309", accent: "#f4a870", soft: "#fff1e6", card: "#ffffff", line: "#f4b183", title: "#111827", ink: "#111827", head: "#111827", headSub: "#374151", m: 100, top: 84, foot: 44 });
    if (style === "doodle") Object.assign(c, { bg: "#fffefb", soft: "#fdf2f8", card: "#ffffffee", head: c.dark, headSub: "#4b5563", m: 70, top: 66, foot: 40 });
    if (style === "daisy") Object.assign(c, { bg: "#fffef6", dark: "#1e40af", accent: "#16a34a", soft: "#fef9c3", card: "#ffffff", line: "#86cf9a", title: "#1e3a8a", head: "#1e40af", headSub: "#374151", m: 84, top: 92, foot: 62 });
    return c;
  }
  function isDoc(c) { return c.style === "scroll" || c.style === "flower"; }

  // ---------- ลายตกแต่งวาดเอง ----------
  function flower(ctx, x, y, r, petal, heart, n) {
    n = n || 5;
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n - Math.PI / 2;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * (n > 7 ? 0.22 : 0.4), a, 0, Math.PI * 2);
      ctx.fillStyle = petal; ctx.fill();
      if (petal === "#ffffff") { ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    dot(ctx, x, y, r * 0.3, heart);
  }
  function star(ctx, x, y, r, fill) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = Math.PI * i / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function cloud(ctx, x, y, r, fill) {
    [[0, 0, 1], [-1, 0.25, 0.7], [1, 0.25, 0.75], [0.45, -0.3, 0.65]].forEach(function (d) { dot(ctx, x + d[0] * r, y + d[1] * r, d[2] * r, fill); });
  }
  function leaf(ctx, x, y, r, angle, fill) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, angle, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function balloon(ctx, x, y, r, fill) {
    ctx.strokeStyle = "#9ca3af"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x - r * 0.6, y + r * 1.9, x + r * 0.1, y + r * 2.8); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    dot(ctx, x - r * 0.3, y - r * 0.4, r * 0.18, "rgba(255,255,255,.65)");
  }
  // ม้วนกระดาษที่มุมหัวเรื่อง
  function curl(ctx, x, y, r) {
    dot(ctx, x, y, r, "#f2c14e");
    ctx.strokeStyle = "#8a5a14"; ctx.lineWidth = 3;
    ctx.beginPath();
    for (var a = 0; a <= Math.PI * 3.6; a += 0.2) { var d = r * (1 - a / (Math.PI * 4.4)); ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.stroke();
  }
  // กรอบเส้นหยักแบบวาดมือ
  function wavyBox(ctx, x, y, w, hgt, color, width) {
    var pts = [[x, y, x + w, y], [x + w, y, x + w, y + hgt], [x + w, y + hgt, x, y + hgt], [x, y + hgt, x, y]];
    ctx.beginPath(); ctx.moveTo(x, y);
    pts.forEach(function (p) {
      var dx = p[2] - p[0], dy = p[3] - p[1], len = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.round(len / 26));
      for (var i = 0; i < n; i++) {
        var t = (i + 0.5) / n, side = i % 2 ? 4 : -4;
        ctx.quadraticCurveTo(p[0] + dx * t - dy / len * side, p[1] + dy * t + dx / len * side, p[0] + dx * (i + 1) / n, p[1] + dy * (i + 1) / n);
      }
    });
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  // กรอบพื้นของการ์ด พร้อมเงาตามเทมเพลต
  function cardBase(ctx, x, y, w, hgt, r, c, fill, k) {
    if (c.offset) box(ctx, x + 8 * k, y + 8 * k, w, hgt, r, c.offset);
    ctx.save();
    if (c.shadow) { ctx.shadowColor = "rgba(31,27,75,.16)"; ctx.shadowBlur = 20 * k; ctx.shadowOffsetY = 7 * k; }
    box(ctx, x, y, w, hgt, r, fill);
    ctx.restore();
  }
  function diamond(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  // ลายพื้นหลัง วาดเฉพาะบริเวณขอบกระดาษ ไม่ให้ทับตัวหนังสือ
  function decorate(ctx, c, W, H) {
    var s = c.style, i;
    ctx.save();
    if (s === "flower") {
      var petals = ["#6366f1", "#ec4899", "#a855f7"];
      var ring = function (x, y, n) { flower(ctx, x, y, 15, petals[n % 3], "#fde047"); };
      var across = Math.floor((W - 56) / 38), down = Math.floor((H - 56) / 38);
      for (i = 0; i <= across; i++) { ring(28 + (W - 56) * i / across, 28, i); ring(28 + (W - 56) * i / across, H - 28, i + 1); }
      for (i = 1; i < down; i++) { ring(28, 28 + (H - 56) * i / down, i); ring(W - 28, 28 + (H - 56) * i / down, i + 1); }
    } else if (s === "doodle") {
      ctx.fillStyle = "#94a3b833";
      for (i = 80; i < H - 20; i += 44) ctx.fillRect(0, i, W, 2);
      [[44, 46, "#f472b6"], [W - 46, H - 50, "#fb923c"], [40, H * 0.55, "#c084fc"]].forEach(function (d) { leaf(ctx, d[0] + 26, d[1] + 16, 17, 0.6, "#86cf7a"); flower(ctx, d[0], d[1], 26, d[2], "#fde047"); });
      cloud(ctx, W - 72, 44, 24, "#bae6fd");
      dot(ctx, W - 128, 36, 16, "#fbbf24");
      [[30, H * 0.27, 13], [W - 28, H * 0.42, 15], [W - 34, H * 0.72, 11], [36, H - 44, 14]].forEach(function (d) { star(ctx, d[0], d[1], d[2], "#facc15"); });
      [[W - 30, H * 0.18, "#f9a8d4aa", 0.5], [28, H * 0.8, "#93c5fdaa", -0.5]].forEach(function (d) {
        ctx.save(); ctx.translate(d[0], d[1]); ctx.rotate(d[3]); ctx.fillStyle = d[2]; ctx.fillRect(-48, -13, 96, 26); ctx.restore();
      });
    } else if (s === "daisy") {
      ctx.strokeStyle = "#4caf6a"; ctx.lineWidth = 10; box(ctx, 22, 46, W - 44, H - 70, 30, null, null); ctx.stroke();
      var n = Math.floor((W - 60) / 70);
      for (i = 0; i <= n; i++) {
        var x = 30 + (W - 60) * i / n;
        [[40, i % 2], [H - 30, (i + 1) % 2]].forEach(function (d) {
          leaf(ctx, x + 30, d[0] + 6, 18, -0.4, "#6cc37a");
          flower(ctx, x, d[0] + d[1] * 8 - 4, 27, d[1] ? "#ffffff" : "#fde047", d[1] ? "#fbbf24" : "#f97316", 10);
        });
      }
    } else if (s === "pastel") {
      [[0, 0, 210, c.accent], [W, H * 0.3, 130, "#f59e0b"], [0, H * 0.72, 120, "#ec4899"], [W, H, 240, c.accent]].forEach(function (d) { dot(ctx, d[0], d[1], d[2], d[3] + "26"); });
    } else if (s === "gradient") {
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, c.accent + "2e"); g.addColorStop(0.55, "#ffffff00"); g.addColorStop(1, c.accent + "38");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (s === "wave") {
      [[34, c.accent + "33", 0], [20, c.accent + "77", 70]].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W + 10; x += 10) ctx.lineTo(x, H - d[0] + Math.sin((x + d[2]) / 75) * 11);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = d[1]; ctx.fill();
      });
    } else if (s === "dots") {
      for (var y = 22, row = 0; y < H; y += 46, row++) for (var x = 22 + (row % 2) * 23; x < W; x += 46) dot(ctx, x, y, 4, c.accent + "30");
    } else if (s === "pop") {
      for (i = -H; i < W; i += 70) { ctx.strokeStyle = c.accent + "14"; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
    } else if (s === "folder") {
      ctx.fillStyle = c.accent; ctx.fillRect(0, 0, 18, H);
      for (i = 60; i < H; i += 90) dot(ctx, 36, i, 8, c.accent + "40");
    } else if (s === "minimal") {
      ctx.fillStyle = c.accent; ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12);
    } else if (s === "parchment" || s === "thai") {
      var gold = s === "thai" ? "#c99a3b" : "#8a5a14";
      ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(16, 16, W - 32, H - 32);
      ctx.lineWidth = 1.5; ctx.strokeRect(27, 27, W - 54, H - 54);
      [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].forEach(function (d) { diamond(ctx, d[0], d[1], 17, c.dark); diamond(ctx, d[0], d[1], 7, "#f6d77a"); });
      if (s === "thai") {   // แถวลายกระจังด้านข้าง
        for (i = 80; i < H - 70; i += 38) [34, W - 34].forEach(function (x) { diamond(ctx, x, i, 8, gold + "99"); dot(ctx, x, i + 19, 3, c.dark + "88"); });
      }
    } else if (s === "night") {
      for (i = 0; i < 150; i++) dot(ctx, (i * 397 + 53) % W, (i * 661 + 29) % H, i % 9 ? 1.8 : 3.4, i % 7 ? "#ffffff66" : "#fde68acc");
    }
    ctx.restore();
  }
  function tone(c, i) {
    if (c.style !== "rainbow" && c.style !== "doodle" && c.style !== "daisy") return c;
    var t = RAINBOW[i % RAINBOW.length];
    return Object.assign({}, c, { dark: t[0], accent: t[1], soft: t[2], title: t[0] });
  }
  function fillCard(ctx, x, y, w, hgt, r, c, k) { cardBase(ctx, x, y, w, hgt, r, c, c.style === "solid" || c.style === "rainbow" ? c.soft : c.card, k); }
  function trimCard(ctx, x, y, w, hgt, r, c, k) {
    if (c.style === "bar") {
      ctx.save(); box(ctx, x, y, w, hgt, r); ctx.clip();
      ctx.fillStyle = c.accent; ctx.fillRect(x, y, 11 * k, hgt); ctx.restore();
    }
    if (c.style === "folder") {
      ctx.save(); box(ctx, x, y, w, hgt, r); ctx.clip();
      ctx.fillStyle = c.accent; ctx.fillRect(x, y, w, 9 * k); ctx.restore();
    }
    ctx.save();
    ctx.lineWidth = (c.lineW || 2) * k;
    if (c.style === "note" || c.style === "chalk") ctx.setLineDash([11 * k, 8 * k]);
    box(ctx, x, y, w, hgt, r, null, c.line || (c.style === "chalk" ? "#ffffffaa" : c.accent + (c.style === "classic" ? "55" : "99")));
    ctx.restore();
    if (c.style === "note") {   // เทปกาว
      ctx.save(); ctx.translate(x + w / 2, y); ctx.rotate(-0.035);
      ctx.fillStyle = c.accent + "4d"; ctx.fillRect(-52 * k, -10 * k, 104 * k, 22 * k); ctx.restore();
    }
  }
  function itemBox(ctx, x, y, w, hgt, r, c, k) { fillCard(ctx, x, y, w, hgt, r, c, k); trimCard(ctx, x, y, w, hgt, r, c, k); }

  window.LessonKit = { wrap: wrap };   // ใช้ตัดบรรทัดภาษาไทยร่วมกับ exam-paper.js

  // ---------- รูปแบบเนื้อหา: แต่ละฟังก์ชันคืนความสูงที่ใช้ ----------
  var LAYOUT = {
    sheet: function (ctx, draw, list, x, y, w, k, c, extra, title, body) {
      var secs = sections(body), gap = 18 * k;
      var count = secs.length > 1 && !isDoc(c) && c.style !== "daisy" ? 2 : 1, colW = (w - gap * (count - 1)) / count;
      var items = secs.map(function (sec, index) { return { sec: sec, index: index, h: panel(ctx, false, sec, 0, 0, colW, k, c, index) }; });
      var sum = function (a) { return a.reduce(function (t, it) { return t + it.h + gap; }, 0); };
      // อ่านเรียงเลข: คอลัมน์ซ้ายลงมาก่อนแล้วต่อคอลัมน์ขวา เลือกจุดแบ่งที่สองฝั่งสูงใกล้กันที่สุด
      var cut = items.length;
      if (count > 1) {
        var best = Infinity;
        for (var n = 1; n < items.length; n++) {
          var tall = Math.max(sum(items.slice(0, n)), sum(items.slice(n)));
          if (tall < best) { best = tall; cut = n; }
        }
      }
      var cols = count > 1 ? [items.slice(0, cut), items.slice(cut)] : [items];
      var heights = cols.map(sum);
      var tallest = Math.max.apply(null, heights) - gap;
      if (draw) {
        cols.forEach(function (col, ci) {
          var cy = y, cx = x + ci * (colW + gap);
          col.forEach(function (item, n) {
            // กรอบสุดท้ายของคอลัมน์ยืดลงมาให้ท้ายเสมอกัน
            var min = n === col.length - 1 ? item.h + Math.min(tallest - (heights[ci] - gap), 260) + extra : 0;
            cy += panel(ctx, true, item.sec, cx, cy, colW, k, c, item.index, min) + gap;
          });
        });
      }
      return tallest + extra;
    },
    cards: function (ctx, draw, list, x, y, w, k, c, extra) {
      var top = y, pad = 28 * k, inner = w - pad * 2;
      list.forEach(function (line, i) {
        var p = split(line), t = tone(c, i), detail = p[1] ? p[1].split("\u2028") : [];
        var th = p[0] ? text(ctx, false, p[0], 0, 0, inner, 34 * k, "", true) + (detail.length ? 6 * k : 0) : 0;
        var bh = detailLines(ctx, false, detail, 0, 0, inner, 30 * k, t, k);
        var hgt = th + bh + pad * 2;
        if (draw) {
          itemBox(ctx, x, y, w, hgt, 22 * k, t, k);
          if (p[0]) text(ctx, true, p[0], x + pad, y + pad, inner, 34 * k, t.title, true);
          detailLines(ctx, true, detail, x + pad, y + pad + th, inner, 30 * k, t, k);
        }
        y += hgt + 18 * k + (i < list.length - 1 ? extra : 0);
      });
      return y - top;
    },
    timeline: function (ctx, draw, list, x, y, w, k, c, extra) {
      var top = y, rail = x + 20 * k, pad = 22 * k, left = x + 62 * k, inner = w - 62 * k - pad * 2;
      var items = list.map(function (line) {
        var p = split(line);
        var th = p[0] ? text(ctx, false, p[0], 0, 0, inner, 34 * k, "", true) : 0;
        return { p: p, th: th, h: th + (p[1] ? text(ctx, false, p[1], 0, 0, inner, 30 * k, "") : 0) + pad * 2 };
      });
      var cy = y;
      var centers = items.map(function (it, i) { var m = cy + it.h / 2; cy += it.h + 22 * k + (i < items.length - 1 ? extra : 0); return m; });
      if (draw && items.length) {
        ctx.strokeStyle = c.accent; ctx.lineWidth = 6 * k;
        ctx.beginPath(); ctx.moveTo(rail, centers[0]); ctx.lineTo(rail, centers[centers.length - 1]); ctx.stroke();
      }
      items.forEach(function (it, i) {
        if (draw) {
          var t = tone(c, i);
          itemBox(ctx, left, y, w - 62 * k, it.h, 20 * k, t, k);
          dot(ctx, rail, centers[i], 16 * k, t.accent);
          dot(ctx, rail, centers[i], 7 * k, "#fff");
          if (it.p[0]) text(ctx, true, it.p[0], left + pad, y + pad, inner, 34 * k, t.title, true);
          if (it.p[1]) text(ctx, true, it.p[1], left + pad, y + pad + it.th, inner, 30 * k, t.ink);
        }
        y += it.h + 22 * k + (i < items.length - 1 ? extra : 0);
      });
      return y - top;
    },
    table: function (ctx, draw, list, x, y, w, k, c, extra) {
      var data = list.map(function (l) { return l.split("|").map(function (s) { return s.trim(); }); });
      if (!data.length) return 0;
      var cols = Math.max.apply(null, data.map(function (r) { return r.length; }));
      var first = cols > 2 ? w * Math.max(0.2, 0.9 / cols) : w / cols;
      var other = cols > 1 ? (w - first) / (cols - 1) : w;
      var top = y, pad = 16 * k, add = data.length ? extra / 2 : 0;
      data.forEach(function (row, ri) {
        var head = ri === 0, size = (head ? 30 : 28) * k, heights = [];
        for (var i = 0; i < cols; i++) heights.push(text(ctx, false, row[i] || "", 0, 0, (i ? other : first) - pad * 2, size, "", head || i === 0));
        var hgt = Math.max.apply(null, heights) + pad * 2 + add;
        if (draw) {
          var cx = x;
          for (var j = 0; j < cols; j++) {
            var cw = j ? other : first;
            var t = head ? c : tone(c, ri - 1);
            ctx.fillStyle = head ? c.dark : j === 0 || c.style === "rainbow" ? t.soft : c.card;
            ctx.fillRect(cx, y, cw, hgt);
            ctx.strokeStyle = c.accent + "55"; ctx.lineWidth = 2; ctx.strokeRect(cx, y, cw, hgt);
            text(ctx, true, row[j] || "", cx + pad, y + (hgt - heights[j]) / 2, cw - pad * 2, size, head ? "#fff" : j === 0 ? t.title : c.ink, head || j === 0, head ? "center" : "left");
            cx += cw;
          }
        }
        y += hgt;
      });
      return y - top;
    },
    map: function (ctx, draw, list, x, y, w, k, c, extra, title) {
      var top = y, pad = 20 * k, gap = 56 * k, colW = (w - gap) / 2;
      var coreW = w * 0.62, coreH = text(ctx, false, title, 0, 0, coreW - pad * 2, 36 * k, "", true) + pad * 2;
      var mid = x + w / 2;
      if (draw) {
        box(ctx, mid - coreW / 2, y, coreW, coreH, 999, c.dark);
        text(ctx, true, title, mid - coreW / 2 + pad, y + pad, coreW - pad * 2, 36 * k, "#fff", true, "center");
      }
      var trunk = y + coreH;
      y = trunk + 34 * k;
      for (var i = 0; i < list.length; i += 2) {
        var pair = list.slice(i, i + 2).map(function (line) {
          var p = split(line);
          var th = p[0] ? text(ctx, false, p[0], 0, 0, colW - pad * 2, 32 * k, "", true) : 0;
          return { p: p, th: th, h: th + (p[1] ? text(ctx, false, p[1], 0, 0, colW - pad * 2, 28 * k, "") : 0) + pad * 2 };
        });
        var hgt = Math.max.apply(null, pair.map(function (a) { return a.h; }));
        if (draw) {
          ctx.strokeStyle = c.accent; ctx.lineWidth = 5 * k;
          ctx.beginPath(); ctx.moveTo(mid, trunk); ctx.lineTo(mid, y + hgt / 2);
          pair.forEach(function (a, j) { ctx.moveTo(mid, y + hgt / 2); ctx.lineTo(j ? mid + gap / 2 : mid - gap / 2, y + hgt / 2); });
          ctx.stroke();
          pair.forEach(function (a, j) {
            var bx = j ? x + colW + gap : x, ty = y + (hgt - a.h) / 2 + pad, t = tone(c, i + j);
            itemBox(ctx, bx, y, colW, hgt, 22 * k, t, k);
            if (a.p[0]) text(ctx, true, a.p[0], bx + pad, ty, colW - pad * 2, 32 * k, t.title, true, "center");
            if (a.p[1]) text(ctx, true, a.p[1], bx + pad, ty + a.th, colW - pad * 2, 28 * k, t.ink, false, "center");
          });
          dot(ctx, mid, y + hgt / 2, 9 * k, c.accent);
        }
        trunk = y + hgt / 2;
        y += hgt + 26 * k + (i + 2 < list.length ? extra : 0);
      }
      return y - top;
    }
  };

  // บรรทัดในกรอบ (ใช้ทั้งชีตสรุปและการ์ด) คืนความสูงที่ใช้
  function detailLines(ctx, draw, list, x, y, width, size, c, k) {
    var start = y, i = 0;
    while (i < list.length) {
      var raw = list[i], lead = raw.match(/^\u2800*/)[0].length, line = raw.slice(lead).trim();
      var indent = Math.min(lead * size * 0.3, width * 0.5), lx = x + indent, lw = width - indent;
      if (!line) { y += size * 0.9; i++; continue; }
      if (line.indexOf("|") >= 0) {   // บรรทัดที่มี | ติดกันเป็นตารางเล็ก
        var table = [];
        while (i < list.length && list[i].indexOf("|") >= 0) table.push(list[i++].replace(/\u2800/g, ""));
        y += LAYOUT.table(ctx, draw, table, x, y, width, size / 34, c, 0) + 10 * k;
        continue;
      }
      if (line.charAt(0) === "*") {   // ข้อความเน้น
        var p = split(line.slice(1).trim()), nw = lw - 24 * k;
        var nh = rich(ctx, false, p[0], p[1], 0, 0, nw, size - 1, "", "") + 16 * k;
        if (draw) {
          box(ctx, lx, y, lw, nh, 12 * k, "#fff3c4");
          rich(ctx, true, p[0], p[1], lx + 12 * k, y + 8 * k, nw, size - 1, "#92400e", "#4b3a0f");
        }
        y += nh + 10 * k;
      } else {
        var bullet = line.match(/^(?:[•·▪●]\s*|[-–]\s+)/), hang = bullet ? 24 * k : 0;
        var q = split(bullet ? line.slice(bullet[0].length) : line);
        if (bullet && draw) dot(ctx, lx + 6 * k, y + size * 0.75, 5 * k, c.accent);
        y += rich(ctx, draw, q[0], q[1], lx + hang, y, lw - hang, size, c.title, c.ink) + 7 * k;
      }
      i++;
    }
    return y - start;
  }

  // ---------- ชีตสรุป ----------
  // ข้อความที่มีคำสำคัญตัวหนานำหน้า คืนความสูงที่ใช้
  function rich(ctx, draw, term, rest, x, y, width, size, termColor, color) {
    var bold = "700 " + size + "px " + FONT, normal = "400 " + size + "px " + FONT;
    var tokens = [];
    if (term) words(term + ": ").forEach(function (w) { tokens.push([w, bold, termColor]); });
    words(rest).forEach(function (w) { tokens.push([w, normal, color]); });
    var lines = [[]], used = 0, step = size * 1.5;
    function add(t, wd) { lines[lines.length - 1].push([t[0], t[1], t[2], used]); used += wd; }
    tokens.forEach(function (t) {
      ctx.font = t[1];
      var wd = ctx.measureText(t[0]).width;
      if (used + wd <= width) { add(t, wd); return; }
      if (/^\s+$/.test(t[0])) return;
      if (used && wd <= width) { lines.push([]); used = 0; add(t, wd); return; }
      (t[0].match(/.[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || []).forEach(function (ch) {
        var cw = ctx.measureText(ch).width;
        if (used && used + cw > width) { lines.push([]); used = 0; }
        add([ch, t[1], t[2]], cw);
      });
    });
    if (draw) {
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      lines.forEach(function (line, i) {
        line.forEach(function (t) { ctx.font = t[1]; ctx.fillStyle = t[2]; ctx.fillText(t[0], x + t[3], y + step * i + step / 2); });
      });
    }
    return lines.length * step;
  }
  function sections(body) {
    return String(body).split(/\n\s*\n/).map(rows).filter(function (r) { return r.length; }).map(function (r) {
      var lines = r.slice(1).reduce(function (all, l) { return all.concat(l.split("\u2028")); }, []);
      return { title: r[0] === BLANK ? "" : r[0], lines: lines };
    });
  }
  // กรอบหัวข้อหนึ่งกรอบ
  function panel(ctx, draw, sec, x, y, w, k, c, index, minHeight) {
    c = tone(c, index);
    if (isDoc(c)) {   // แบบใบความรู้: ไม่มีกรอบ หัวข้อตัวหนาขีดเส้นใต้
      var th = sec.title ? text(ctx, false, sec.title, 0, 0, w, 31 * k, "", true) + 6 * k : 0;
      var total = th + detailLines(ctx, false, sec.lines, x + 30 * k, 0, w - 30 * k, 28 * k, c, k) + 10 * k;
      if (draw) {
        if (th) {
          text(ctx, true, sec.title, x, y, w, 31 * k, c.title, true);
          var lines = wrap(ctx, sec.title, w);
          ctx.fillStyle = c.title; ctx.fillRect(x, y + (lines.length - 1) * 31 * k * 1.5 + 31 * k * 1.3, ctx.measureText(lines[lines.length - 1]).width, 2.5 * k);
        }
        detailLines(ctx, true, sec.lines, x + 30 * k, y + th, w - 30 * k, 28 * k, c, k);
      }
      return Math.max(total, minHeight || 0);
    }
    var pad = 20 * k, inner = w - pad * 2;
    var note = c.style === "doodle" || c.style === "daisy";
    var headH = sec.title ? text(ctx, false, sec.title, 0, 0, inner - (note ? 48 * k : 0), 30 * k, "", true) + (note ? 30 : 20) * k : 0;
    function content(paint, cy) { return detailLines(ctx, paint, sec.lines, x + pad, cy, inner, 27 * k, c, k); }
    var bodyH = content(false, 0);
    var hgt = Math.max(headH + bodyH + pad * 1.6, minHeight || 0);
    if (draw && note) {
      box(ctx, x, y, w, hgt, 20 * k, c.card);
      if (c.style === "doodle") wavyBox(ctx, x, y, w, hgt, c.accent + "cc", 3.5 * k);
      else { ctx.save(); ctx.lineWidth = 3 * k; box(ctx, x, y, w, hgt, 20 * k, null, null); ctx.strokeStyle = c.accent + "99"; ctx.stroke(); ctx.restore(); }
      if (headH) {
        box(ctx, x + 14 * k, y + 10 * k, w - 28 * k, headH - 14 * k, 999, c.soft === "#ffffff" ? "#fef9c3" : c.soft);
        box(ctx, x + 14 * k, y + 10 * k, w - 28 * k, headH - 14 * k, 999, c.accent + "26");
        text(ctx, true, sec.title, x + pad + 24 * k, y + 13 * k, inner - 48 * k, 30 * k, c.title, true, "center");
        var cy = y + 10 * k + (headH - 14 * k) / 2;
        if (c.style === "doodle") star(ctx, x + 36 * k, cy, 13 * k, c.accent);
        else flower(ctx, x + 38 * k, cy, 17 * k, index % 2 ? "#f9a8d4" : "#fde047", "#f97316", 8);
      }
      content(true, y + headH + pad * 0.7);
    } else if (draw) {
      var solid = c.style === "solid";
      cardBase(ctx, x, y, w, hgt, 18 * k, c, c.card, k);
      ctx.save(); box(ctx, x, y, w, hgt, 18 * k); ctx.clip();
      if (headH) {
        ctx.fillStyle = solid || c.style === "pop" ? c.dark : c.soft; ctx.fillRect(x, y, w, headH);
        ctx.fillStyle = c.accent; ctx.fillRect(x, y + headH - 3 * k, w, 3 * k);
      }
      ctx.restore();
      trimCard(ctx, x, y, w, hgt, 18 * k, c, k);
      if (headH) text(ctx, true, sec.title, x + pad, y + 10 * k, inner, 30 * k, solid || c.style === "pop" ? "#fff" : c.title, true, "center");
      content(true, y + headH + pad * 0.7);
    }
    return hgt;
  }

  // ---------- ประกอบทั้งหน้า ----------
  function headBand(ctx, x, y, w, hgt, r, c, k) {
    if (c.style === "scroll") {
      box(ctx, x, y, w, hgt, 4, "#fffdf6");
      ctx.strokeStyle = "#c8901f"; ctx.lineWidth = 9 * k; ctx.strokeRect(x, y, w, hgt);
      ctx.strokeStyle = "#5c3b0a"; ctx.lineWidth = 2; ctx.strokeRect(x - 5 * k, y - 5 * k, w + 10 * k, hgt + 10 * k); ctx.strokeRect(x + 7 * k, y + 7 * k, w - 14 * k, hgt - 14 * k);
      curl(ctx, x - 6 * k, y - 2 * k, 26 * k); curl(ctx, x + w + 6 * k, y + hgt + 2 * k, 26 * k);
      return;
    }
    if (c.style === "flower") {
      box(ctx, x, y, w, hgt, 4, "#ffffff");
      ctx.strokeStyle = "#f4b183"; ctx.lineWidth = 16 * k; ctx.strokeRect(x, y, w, hgt);
      return;
    }
    if (c.style === "doodle") {
      box(ctx, x + w * 0.1, y + hgt * 0.12, w * 0.8, hgt * 0.76, 999, "#fde68a66");
      wavyBox(ctx, x, y, w, hgt, c.accent, 4 * k);
      flower(ctx, x + 6 * k, y + 4 * k, 24 * k, "#f472b6", "#fde047"); star(ctx, x + w - 8 * k, y + 6 * k, 22 * k, "#facc15"); flower(ctx, x + w - 4 * k, y + hgt - 2 * k, 18 * k, "#38bdf8", "#fde047");
      return;
    }
    if (c.style === "daisy") {
      box(ctx, x, y, w, hgt, 34 * k, "#e0f2fe");
      ctx.save(); ctx.setLineDash([12 * k, 9 * k]); box(ctx, x + 8 * k, y + 8 * k, w - 16 * k, hgt - 16 * k, 26 * k, null, "#60a5fa"); ctx.restore();
      flower(ctx, x + 34 * k, y + hgt / 2, 24 * k, "#f9a8d4", "#fde047"); flower(ctx, x + w - 34 * k, y + hgt / 2, 24 * k, "#f9a8d4", "#fde047");
      return;
    }
    if (c.style === "chalk") {
      ctx.save(); ctx.setLineDash([16 * k, 10 * k]); ctx.strokeStyle = "#ffffff99"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 64, y + hgt); ctx.lineTo(x + w - 64, y + hgt); ctx.stroke(); ctx.restore();
      return;
    }
    if (c.style === "minimal") {
      box(ctx, x + w / 2 - 70 * k, y + hgt - 12 * k, 140 * k, 7 * k, 4 * k, c.accent);
      return;
    }
    var fill = c.dark;
    if (c.style === "gradient" || c.style === "pastel") {
      fill = ctx.createLinearGradient(x, y, x + w, y + hgt);
      fill.addColorStop(0, c.dark); fill.addColorStop(1, c.accent);
    }
    if (c.style === "wave" && !r) {   // ขอบล่างเป็นคลื่น
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y);
      for (var wx = w; wx >= 0; wx -= 10) ctx.lineTo(x + wx, y + hgt - 4 * k + Math.sin(wx / 70) * 10 * k);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      return;
    }
    if (c.offset) box(ctx, x + 8 * k, y + 8 * k, w, hgt, r, c.offset);
    box(ctx, x, y, w, hgt, r, fill);
    if (c.style === "pop") { ctx.save(); ctx.lineWidth = 5 * k; box(ctx, x, y, w, hgt, r, null, "#1f2937"); ctx.restore(); }
    if (c.style === "parchment" || c.style === "thai") {
      ctx.save(); ctx.lineWidth = 2.5 * k; box(ctx, x + 9 * k, y + 9 * k, w - 18 * k, hgt - 18 * k, r * 0.6, null, "#f6d77a"); ctx.restore();
      diamond(ctx, x + w / 2, y + 9 * k, 9 * k, "#f6d77a"); diamond(ctx, x + w / 2, y + hgt - 9 * k, 9 * k, "#f6d77a");
      return;
    }
    ctx.save(); box(ctx, x, y, w, hgt, r); ctx.clip();
    if (c.style === "rainbow") RAINBOW.forEach(function (t, i) { ctx.fillStyle = t[1]; ctx.fillRect(x + w * i / RAINBOW.length, y + hgt - 12 * k, w / RAINBOW.length + 1, 12 * k); });
    else { ctx.fillStyle = c.accent; ctx.fillRect(x, y + hgt - 10 * k, w, 10 * k); }
    ctx.restore();
    dot(ctx, x + w - 52 * k, y + 28 * k, 15 * k, "rgba(255,255,255,.22)");
    dot(ctx, x + w - 90 * k, y + 26 * k, 8 * k, "rgba(255,255,255,.16)");
    dot(ctx, x + 46 * k, y + hgt - 40 * k, 11 * k, "rgba(255,255,255,.14)");
  }

  function drawNameLine(ctx, x, y, w, k, color) {
    var blank = "ชื่อ-นามสกุล ................................................   ชั้น ..............   เลขที่ ..........";
    ctx.font = "400 " + 25 * k + "px " + FONT;
    text(ctx, true, blank, x, y, w, 25 * k * Math.min(1, (w - 8) / ctx.measureText(blank).width), color, false, "center");
  }

  function compose(ctx, draw, d, c, W, k, extra, picture, shift) {
    var m = c.m || 64, w = W - m * 2;
    var sheet = d.type === "sheet", lift = c.top ? c.top - 30 : 0;
    if (sheet) {
      // แม่แบบตกแต่ง: หัวเรื่องเล็กลง และเว้นข้างให้ลายดอกไม้
      var ts = c.m ? 43 : 50, side = c.style === "daisy" ? 75 : 30;
      var th = text(ctx, false, d.title || "หัวข้อบทเรียน", 0, 0, w - side * 2 * k, ts * k, "", true);
      var ss = c.m ? 24 : 27;
      var st = d.subtitle ? text(ctx, false, d.subtitle, 0, 0, w - side * 2 * k, ss * k, "") : 0;
      var bandH = th + st + 40 * k, top = c.top || 36;
      if (draw) {
        headBand(ctx, m, top, w, bandH, 24 * k, c, k);
        text(ctx, true, d.title || "หัวข้อบทเรียน", m + side * k, top + 20 * k, w - side * 2 * k, ts * k, c.head, true, "center");
        if (d.subtitle) text(ctx, true, d.subtitle, m + side * k, top + 20 * k + th, w - side * 2 * k, ss * k, c.headSub, false, "center");
      }
      var sy = top + bandH + 16 * k;
      if (d.nameLine) {
        if (draw) drawNameLine(ctx, m, sy, w, k, c.muted);
        sy += 46 * k;
      }
    }
    // แถบหัวเรื่อง
    var titleH = text(ctx, false, d.title || "หัวข้อบทเรียน", 0, 0, w, 62 * k, "", true);
    var subH = d.subtitle ? text(ctx, false, d.subtitle, 0, 0, w, 32 * k, "") : 0;
    var headH = titleH + subH + 90 * k + lift;
    if (draw && !sheet) {
      if (c.top) headBand(ctx, m, c.top, w, headH - c.top - 6 * k, 28 * k, c, k);
      else if (["note", "solid", "bar", "pastel", "dots", "pop", "folder", "parchment", "thai", "night"].indexOf(c.style) >= 0) headBand(ctx, 28, 22 * k, W - 56, headH - 26 * k, 28 * k, c, k);
      else headBand(ctx, 0, 0, W, headH, 0, c, k);
      text(ctx, true, d.title || "หัวข้อบทเรียน", m, 44 * k + lift, w, 62 * k, c.head, true, "center");
      if (d.subtitle) text(ctx, true, d.subtitle, m, 44 * k + lift + titleH, w, 32 * k, c.headSub, false, "center");
    }
    var y = sheet ? sy + 8 * k + (shift || 0) : headH + 10 * k + 40 * k + (shift || 0);
    if (!sheet && d.nameLine) {
      if (draw) drawNameLine(ctx, m, headH + 10 * k + 26 * k, w, k, c.muted);
      y += 46 * k;
    }
    if (c.style === "scroll") {   // แผ่นกระดาษกรอบแดง มีลูกโป่งและดาวตกแต่ง
      if (draw) {
        var bottom = (ctx.logicalH || ctx.canvas.height) - 26, px = m - 38, pw0 = w + 76;
        ctx.save(); ctx.lineWidth = 6; box(ctx, px, y - 4, pw0, bottom - y + 4, 30, "#ffffff", null); ctx.strokeStyle = "#9b3b32"; ctx.stroke(); ctx.restore();
        [[W - 44, y + 70, "#f87171"], [W - 30, y + 140, "#60a5fa"], [W - 58, y + 190, "#fbbf24"]].forEach(function (b) { balloon(ctx, b[0], b[1], 30, b[2]); });
        [[W - 40, bottom - 120, 20], [W - 68, bottom - 52, 28], [46, bottom - 46, 18], [40, y + 40, 14]].forEach(function (b) { star(ctx, b[0], b[1], b[2], "#f6c343"); });
      }
      y += 26 * k;
    }
    if (picture) {
      var pw = w, ph = picture.height * pw / picture.width, max = 380 * k;
      if (ph > max) { pw = pw * max / ph; ph = max; }
      if (draw) {
        ctx.save(); box(ctx, (W - pw) / 2, y, pw, ph, 24 * k); ctx.clip();
        ctx.drawImage(picture, (W - pw) / 2, y, pw, ph); ctx.restore();
      }
      y += ph + 30 * k;
    }
    y += LAYOUT[d.type](ctx, draw, rows(d.body), m, y, w, k, c, extra, d.title || "หัวข้อ", d.body);
    if (d.summary) {
      y += 16 * k;
      var lh = text(ctx, false, "สรุปสำคัญ", 0, 0, w - 64 * k, 32 * k, "", true);
      var sh = text(ctx, false, d.summary, 0, 0, w - 64 * k, 30 * k, "");
      if (draw) {
        box(ctx, m, y, w, lh + sh + 48 * k, 22 * k, "#fff7db", "#f59e0b");
        text(ctx, true, "สรุปสำคัญ", m + 32 * k, y + 24 * k, w - 64 * k, 32 * k, "#92400e", true);
        text(ctx, true, d.summary, m + 32 * k, y + 24 * k + lh, w - 64 * k, 30 * k, "#4b3a0f");
      }
      y += lh + sh + 48 * k;
    }
    if (d.footer) {
      y += 22 * k;
      y += text(ctx, false, d.footer, 0, 0, w, 26 * k, "");
    }
    return y + 36 + (c.foot || 0);
  }

  // หาขนาดตัวอักษรใหญ่สุดที่ยังพอดีหน้า คืน true ถ้าเนื้อหายาวจนต้องต่อความสูง
  function render(canvas, d, picture, zoom) {
    var size = SIZES.filter(function (s) { return s[0] === d.size; })[0] || SIZES[0];
    var c = theme(d.color, d.style || "classic");
    var W = size[2], H = size[3], ctx = canvas.getContext("2d");
    function need(k, extra) { return compose(ctx, false, d, c, W, k, extra, picture); }
    var lo = d.type === "sheet" ? 0.7 : 0.6, hi = 1.45;
    for (var i = 0; i < 12; i++) { var mid = (lo + hi) / 2; if (need(mid, 0) <= H) lo = mid; else hi = mid; }
    var used = need(lo, 0), over = used > H;
    // พื้นที่เหลือ: กระจายเป็นระยะห่างระหว่างข้อ
    var gaps = Math.max(d.type === "map" ? Math.ceil(rows(d.body).length / 2) - 1 : rows(d.body).length - 1, 1);
    var extra = over ? 0 : d.type === "sheet" ? Math.min(H - used, 200) : Math.min((H - used) / gaps, 46);
    var HH = over ? Math.min(Math.ceil(used), 6000) : H;
    // zoom = ภาพละเอียดขึ้นสำหรับซูมดู (จำกัดจำนวนพิกเซลให้ iPhone/iPad วาดได้)
    var s = zoom > 1 ? Math.max(1, Math.min(zoom, Math.sqrt(14e6 / (W * HH)))) : 1;
    canvas.width = Math.round(W * s);
    canvas.height = Math.round(HH * s);
    ctx = canvas.getContext("2d");
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.logicalH = HH;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, HH);
    if (c.style === "note") {   // กระดาษตาราง
      ctx.fillStyle = c.accent + "1c";
      for (var gx = 40; gx < W; gx += 40) ctx.fillRect(gx, 0, 2, HH);
      for (var gy = 40; gy < HH; gy += 40) ctx.fillRect(0, gy, W, 2);
    }
    decorate(ctx, c, W, HH);
    // ถ้ายังเหลือที่ว่าง วางเนื้อหาไว้กลางหน้า
    var shift = over || d.type === "sheet" ? 0 : Math.min(90, Math.max(0, (H - need(lo, extra)) / 2));
    compose(ctx, true, d, c, W, lo, extra, picture, shift);
    if (d.footer) text(ctx, true, d.footer, c.m || 64, HH - 36 - (c.foot || 0) - 26 * lo * 1.5, W - 2 * (c.m || 64), 26 * lo, c.muted, false, "center");
    return over;
  }

  // ---------- บันทึกไฟล์ ----------
  // PDF หน้าเดียวที่มีรูป JPEG เต็มหน้า
  function pdfBlob(canvas) {
    var bin = atob(canvas.toDataURL("image/jpeg", 0.92).split(",")[1]);
    var jpg = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
    var pw = 595.28, ph = +(pw * canvas.height / canvas.width).toFixed(2);
    var enc = new TextEncoder(), parts = [], at = 0, offsets = [];
    function put(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); at += b.length; }
    function obj(n, body) { offsets[n] = at; put(n + " 0 obj\n"); body(); put("\nendobj\n"); }
    var content = "q " + pw + " 0 0 " + ph + " 0 0 cm /Im0 Do Q";
    put("%PDF-1.4\n");
    obj(1, function () { put("<< /Type /Catalog /Pages 2 0 R >>"); });
    obj(2, function () { put("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"); });
    obj(3, function () { put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"); });
    obj(4, function () {
      put("<< /Type /XObject /Subtype /Image /Width " + canvas.width + " /Height " + canvas.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n");
      put(jpg); put("\nendstream");
    });
    obj(5, function () { put("<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream"); });
    var xref = at;
    put("xref\n0 6\n0000000000 65535 f \n");
    for (var n = 1; n <= 5; n++) put(("000000000" + offsets[n]).slice(-10) + " 00000 n \n");
    put("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }
  function save(blob, name) {
    var url = URL.createObjectURL(blob), a = h("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  // ---------- แปลงหัวข้อ <-> ข้อความ ----------
  function parseBlocks(body, type) {
    if (type === "sheet") return String(body).split(/\n\s*\n/).map(rows).filter(function (r) { return r.length; })
      .map(function (r) { return { h: r[0] === BLANK ? "" : r[0], t: decodeDetail(r.slice(1).join("\u2028")) }; });
    return rows(body).map(function (line) { var p = split(line); return { h: p[0], t: decodeDetail(p[1]) }; });
  }
  function joinBlocks(blocks, type) {
    var list = blocks.map(function (b) {
      var head = b.h.trim(), detail = encodeDetail(b.t);
      if (!head && !detail) return "";
      if (type === "sheet") return (head || BLANK) + (detail ? "\n" + detail : "");
      if (!head) return /[:：](?!\d)/.test(detail) ? BLANK + ": " + detail : detail;
      return head.replace(/[:：](?!\d)/g, " -") + ": " + detail;
    }).filter(Boolean);
    return list.join(type === "sheet" ? "\n\n" : "\n");
  }

  // ---------- ประกาศรูปภาพถึงนักเรียน ----------
  // เก็บ "ข้อมูลของใบงาน" (ไม่ใช่ไฟล์รูป) ในตาราง visibility ของห้อง แบ่งเป็นท่อน: __ann__:<เวลา>:<ท่อนที่>:<จำนวนท่อน>:<base64>
  // เครื่องนักเรียนวาดภาพใหม่จากข้อมูลนี้ จึงไม่ต้องมีที่เก็บไฟล์รูป
  var ANN = "__ann__:", CHUNK = 1800;
  var ANN_KEYS = ["type", "style", "size", "color", "title", "subtitle", "body", "summary", "footer", "nameLine"];
  function toBase64(text) {
    var bytes = new TextEncoder().encode(text), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function fromBase64(b64) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  // ประกาศล่าสุดที่ได้ครบทุกท่อน
  function readAnnouncement(hidden) {
    var found = {};
    (hidden || []).forEach(function (t) {
      var m = String(t).trim().match(/^__ann__:(\d+):(\d+):(\d+):([A-Za-z0-9+\/=]*)$/);
      if (!m) return;
      var a = found[m[1]] || (found[m[1]] = { id: m[1], n: Number(m[3]), parts: [] });
      a.parts[Number(m[2])] = m[4];
    });
    var ids = Object.keys(found).sort(function (a, b) { return Number(b) - Number(a); });
    for (var i = 0; i < ids.length; i++) {
      var a = found[ids[i]], have = a.parts.filter(function (x) { return x !== undefined; }).length;
      if (have !== a.n) continue;
      try { return { id: a.id, data: JSON.parse(fromBase64(a.parts.join(""))) }; } catch (e) {}
    }
    return null;
  }
  function visibility(room) {
    return window.supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) })
      .then(function (r) { return ((r && r.hidden) || []).map(String); });
  }
  function setEntry(room, title, on) {
    return window.supabaseRpc("dash_teacher_set_score_visibility", {
      p_token: sessionStorage.getItem("teacherToken") || "", p_subject: room.subject, p_room: String(room.room), p_col_title: title, p_is_hidden: on
    }).then(function (r) { if (r && r.success === false) throw new Error(r.message || "บันทึกไม่สำเร็จ"); });
  }
  function inOrder(list, fn) { return list.reduce(function (p, x) { return p.then(function () { return fn(x); }); }, Promise.resolve()); }
  function removeEntries(room, keep) {
    return visibility(room).then(function (all) {
      return inOrder(all.filter(function (t) { return t.indexOf(ANN) === 0 && keep.indexOf(t) < 0; }), function (t) { return setEntry(room, t, false); });
    });
  }
  // data = null คือยกเลิกประกาศ
  function publish(room, data) {
    if (!data) return removeEntries(room, []);
    var pick = {};
    ANN_KEYS.forEach(function (k) { pick[k] = data[k]; });
    var b64 = toBase64(JSON.stringify(pick)), n = Math.ceil(b64.length / CHUNK), id = Date.now(), entries = [];
    for (var i = 0; i < n; i++) entries.push(ANN + id + ":" + i + ":" + n + ":" + b64.slice(i * CHUNK, (i + 1) * CHUNK));
    return inOrder(entries, function (t) { return setEntry(room, t, true); })
      .then(function () { return visibility(room); })
      .then(function (all) {
        if (entries.some(function (t) { return all.indexOf(t) < 0; })) throw new Error("เซิร์ฟเวอร์เก็บประกาศได้ไม่ครบ");
        return removeEntries(room, entries);
      });
  }
  function fontsReady() {
    var f = document.fonts ? Promise.all([document.fonts.load("400 30px AppFont", "กa1"), document.fonts.load("700 30px AppFont", "กa1")]) : Promise.resolve();
    return f.catch(function () {});
  }

  var annCss = [
    // ต่ำกว่าป๊อปอัปคะแนน/งานค้างเดิม: ของเดิมขึ้นก่อน ปิดแล้วจึงเห็นประกาศนี้
    ".ann-back{position:fixed;inset:0;z-index:9990;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(30,24,60,.55)}",
    ".ann-box{box-sizing:border-box;display:flex;flex-direction:column;gap:.7rem;width:min(100%,26rem);max-height:100%;padding:1rem;border-radius:1.25rem;background:#fff;font-family:'AppFont',sans-serif;text-align:center}",
    ".ann-box h3{margin:0;font-size:1rem;font-weight:700;color:#4c1d95}",
    ".ann-img{display:block;width:100%;min-height:0;max-height:60vh;object-fit:contain;cursor:zoom-in}",
    ".ann-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem}",
    ".ann-btn{min-height:2.6rem;padding:.35rem 1.2rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:600 .85rem 'AppFont',sans-serif;cursor:pointer}",
    ".ann-btn.is-primary{border-color:#7c3aed;background:#7c3aed;color:#fff}",
    // หน้าขยายเต็มจอ: ซูมและลากได้เฉพาะหน้านี้
    ".ann-full{position:fixed;inset:0;z-index:10040;overflow:hidden;background:rgba(15,12,35,.96)}",
    ".ann-stage{position:absolute;inset:0;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}",
    ".ann-stage img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;-webkit-user-drag:none;-webkit-touch-callout:none}",
    ".ann-full .ann-close{position:absolute;top:calc(.6rem + env(safe-area-inset-top));right:.6rem}",
    ".ann-zoom{position:absolute;left:50%;bottom:calc(.8rem + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:.5rem;white-space:nowrap}",
    ".ann-zoom .ann-btn{min-width:3rem;min-height:2.8rem}",
    "#lesson-ann-card{margin-top:.6rem}#lesson-ann-card summary{cursor:pointer;font:600 .9rem 'AppFont',sans-serif;color:#6d28d9}#lesson-ann-card img{display:block;width:100%;margin-top:.5rem;border-radius:.6rem;cursor:zoom-in}"
  ].join("");

  function button(cls, label, fn) { var b = h("button", "ann-btn " + cls, label); b.type = "button"; b.addEventListener("click", fn); return b; }
  // ขยายดูเต็มจอ: จีบสองนิ้ว / แตะสองครั้ง เพื่อซูม แล้วลากดู (หน้าอื่นยังซูมไม่ได้เหมือนเดิม)
  function openFull(src, sharp) {
    var old = document.getElementById("lesson-ann-full"); if (old) old.remove();
    var full = h("div", "ann-full"), stage = h("div", "ann-stage"), img = h("img"), bar = h("div", "ann-zoom");
    var z = 1, x = 0, y = 0, bw = 0, bh = 0, pts = {}, last = null, tapAt = 0, tapX = 0, tapY = 0, moved = 0;
    var TOP = 56, BOTTOM = 64, MAX = 6;
    full.id = "lesson-ann-full"; img.alt = "ประกาศ"; img.draggable = false;

    function paint() {
      var W = stage.clientWidth, H = stage.clientHeight, w = bw * z, ht = bh * z, room = H - TOP - BOTTOM;
      x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
      y = ht <= room ? TOP + (room - ht) / 2 : Math.min(TOP, Math.max(H - BOTTOM - ht, y));
      // ปรับขนาดจริงของรูป (ไม่ใช้ scale) ตัวหนังสือจึงคมตอนซูม
      img.style.width = w + "px"; img.style.height = ht + "px";
      img.style.transform = "translate(" + x + "px," + y + "px)";
    }
    function fit() {
      if (!img.naturalWidth) return;
      var k = Math.min((stage.clientWidth - 12) / img.naturalWidth, (stage.clientHeight - TOP - BOTTOM) / img.naturalHeight);
      bw = img.naturalWidth * k; bh = img.naturalHeight * k;
      z = 1; x = 0; y = 0; paint();
    }
    // ซูมโดยให้จุด (px, py) บนจออยู่ที่เดิม
    function zoomTo(nz, px, py) {
      nz = Math.min(MAX, Math.max(1, nz));
      if (px == null) { px = stage.clientWidth / 2; py = stage.clientHeight / 2; }
      x = px - (px - x) * nz / z; y = py - (py - y) * nz / z; z = nz; paint();
    }
    function state() {
      var ids = Object.keys(pts), a = pts[ids[0]], b = pts[ids[1]];
      if (!a) return null;
      return b ? { n: 2, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { n: 1, x: a.x, y: a.y, d: 0 };
    }
    stage.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      if (!Object.keys(pts).length) moved = 0; else moved = 99;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY }; last = state();
    });
    stage.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var now = state();
      if (last && now.n === last.n) {
        moved += Math.abs(now.x - last.x) + Math.abs(now.y - last.y);
        x += now.x - last.x; y += now.y - last.y;
        if (now.n === 2 && last.d > 0) zoomTo(z * now.d / last.d, now.x, now.y); else paint();
      }
      last = now;
    });
    function up(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId]; last = state();
      if (e.type !== "pointerup" || last || moved > 10) return;
      var t = Date.now();
      if (t - tapAt < 350 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 40) { zoomTo(z > 1.05 ? 1 : 2.5, e.clientX, e.clientY); tapAt = 0; }
      else { tapAt = t; tapX = e.clientX; tapY = e.clientY; }
    }
    ["touchstart", "touchmove", "touchend"].forEach(function (n) { full.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });   // ไม่ให้การลากไปเลื่อน/สลับหน้าด้านหลัง
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("wheel", function (e) { e.preventDefault(); zoomTo(z * Math.exp(-e.deltaY * 0.0025), e.clientX, e.clientY); }, { passive: false });

    function close() { full.remove(); window.removeEventListener("resize", fit); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    var x0 = button("ann-close", "ปิด", close);
    bar.append(button("", "พอดีจอ", fit));
    stage.appendChild(img);
    full.append(stage, x0, bar);
    document.body.appendChild(full);
    window.addEventListener("resize", fit);
    document.addEventListener("keydown", key);
    img.addEventListener("load", fit, { once: true });
    img.src = src;
    // สลับเป็นภาพละเอียดหลังหน้าขึ้นแล้ว (ขนาดและตำแหน่งบนจอคงเดิม)
    if (sharp) setTimeout(function () { if (full.isConnected) { try { img.src = sharp(); } catch (e) {} } }, 60);
  }
  function clearStudentAnnouncement() {
    ["lesson-ann-pop", "lesson-ann-card", "lesson-ann-full"].forEach(function (id) { var n = document.getElementById(id); if (n) n.remove(); });
  }
  var loadNo = 0;
  window.addEventListener("student-loaded", function (e) {
    var info = e.detail || {}, mine = ++loadNo;
    clearStudentAnnouncement();
    if (!info.subject || !window.supabaseRpc) return;
    visibility({ subject: info.subject, room: info.room }).then(function (all) {
      var ann = readAnnouncement(all);
      if (!ann || !TYPES[ann.data.type]) return;
      return fontsReady().then(function () {
        if (mine !== loadNo) return;
        var canvas = h("canvas");
        render(canvas, ann.data, null);
        var src = canvas.toDataURL("image/png"), title = ann.data.title || "ประกาศ";
        annStyle();
        var big = null;
        function sharp() { if (!big) { var cv = h("canvas"); render(cv, ann.data, null, 2); big = cv.toDataURL("image/png"); } return big; }
        function zoomView() { openFull(src, sharp); }
        // เปิดดูซ้ำได้จากหัวข้อประกาศ
        var host = document.getElementById("announcements-section");
        if (host) {
          var card = h("details"), thumb = h("img"); card.id = "lesson-ann-card";
          thumb.src = src; thumb.alt = title; thumb.addEventListener("click", zoomView);
          card.append(h("summary", "", "ประกาศรูปภาพ: " + title), thumb);
          host.appendChild(card);
        }
        var back = h("div", "ann-back"), box = h("div", "ann-box"), img = h("img", "ann-img"), btns = h("div", "ann-btns");
        back.id = "lesson-ann-pop"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "ประกาศจากครู");
        img.src = src; img.alt = title; img.addEventListener("click", zoomView);
        btns.append(button("", "ขยายดูเต็มจอ", zoomView), button("is-primary", "รับทราบ", function () { back.remove(); }));
        box.append(h("h3", "", "ประกาศจากครู"), img, btns);
        back.appendChild(box);
        document.body.appendChild(back);
      });
    }).catch(function (err) { console.warn("โหลดประกาศรูปภาพไม่สำเร็จ", err); });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("#home-button")) { loadNo++; clearStudentAnnouncement(); }
  }, true);

  function teacherRooms() {
    return window.supabaseRpc("dash_teacher_get_overview", { p_token: sessionStorage.getItem("teacherToken") || "" }).then(function (res) {
      if (!res || res.success === false) throw new Error((res && res.message) || "โหลดรายชื่อห้องไม่สำเร็จ");
      var labels = res.subjectLabels || {};
      return (res.rooms || []).map(function (r) { return { subject: r.subject, room: r.room, label: (labels[r.subject] || r.subject) + " " + (r.roomLabel || r.room) }; });
    });
  }

  // รายการประกาศที่กำลังแสดงอยู่ พร้อมปุ่มยกเลิก (ยกเลิกได้ทุกเมื่อ ไม่ขึ้นกับใบงานที่กำลังพิมพ์)
  function activePanel() {
    var box = h("div", "ps-active"), head = h("div", "ps-active-head"), list = h("div"), note = h("p", "ps-note");
    note.setAttribute("aria-live", "polite");
    var reloadNo = 0;
    var again = h("button");   // ไม่แสดงบนหน้าแล้ว
    head.append(h("b", "", "ประกาศที่กำลังแสดงอยู่"));
    box.reload = function () { return reload(); };   // ให้ปุ่ม "อัปเดตข้อมูล" เรียก
    box.append(head, list, note);
    function cancel(items, question) {
      if (!window.confirm(question)) return;
      Array.prototype.forEach.call(box.querySelectorAll("button"), function (b) { b.disabled = true; });
      var failed = [];
      inOrder(items, function (it) {
        note.textContent = "กำลังยกเลิก " + it.room.label + "...";
        return publish(it.room, null).catch(function () { failed.push(it.room.label); });
      }).then(function () {
        again.disabled = false;
        return reload(failed.length ? "ยกเลิกไม่สำเร็จ: " + failed.join(", ") : "ยกเลิกแล้ว");
      });
    }
    function reload(done) {
      var mine = ++reloadNo;
      note.textContent = "กำลังตรวจประกาศ...";
      return teacherRooms().then(function (rooms) {
        return Promise.all(rooms.map(function (room) {
          return visibility(room).then(function (all) { return { room: room, ann: readAnnouncement(all) }; });
        }));
      }).then(function (items) {
        if (mine !== reloadNo) return;
        var on = items.filter(function (it) { return it.ann; });
        list.textContent = "";
        on.forEach(function (it) {
          var row = h("div", "ps-active-row"), text = h("div"), title = it.ann.data.title || "ไม่มีหัวข้อ";
          text.append(h("strong", "", it.room.label), h("span", "", title + " · " + new Date(Number(it.ann.id)).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" })));
          var see = h("button", "ps-mini", "ดูภาพ"); see.type = "button";
          see.addEventListener("click", function () {
            annStyle();
            fontsReady().then(function () { var c = h("canvas"); render(c, it.ann.data, null); openFull(c.toDataURL("image/png")); });
          });
          var off = h("button", "ps-mini ps-off", "ยกเลิกประกาศ"); off.type = "button";
          off.addEventListener("click", function () { cancel([it], "ยกเลิกประกาศ \"" + title + "\" ของ " + it.room.label + " ?"); });
          row.append(text, see, off); list.appendChild(row);
        });
        if (!on.length) list.appendChild(h("p", "ps-note", "ตอนนี้ไม่มีประกาศ"));
        if (on.length > 1) {
          var all = h("button", "ps-mini ps-off", "ยกเลิกทุกห้อง"); all.type = "button";
          all.addEventListener("click", function () { cancel(on, "ยกเลิกประกาศทั้ง " + on.length + " ห้อง ?"); });
          list.appendChild(all);
        }
        note.textContent = done || "";
      }).catch(function (e) { if (mine === reloadNo) note.textContent = "ตรวจประกาศไม่สำเร็จ: " + e.message; });
    }
    return { box: box, reload: reload };
  }
  function annStyle() {
    if (document.getElementById("lesson-ann-style")) return;
    var st = h("style"); st.id = "lesson-ann-style"; st.textContent = annCss; document.head.appendChild(st);
  }

  // ครูเลือกห้องที่จะประกาศ
  function openAnnounce(data, hadPicture, after) {
    annStyle();
    var back = h("div", "ann-back"); back.style.zIndex = "10020"; back.id = "lesson-ann-send";
    var box = h("div", "ann-box"); box.style.overflow = "auto";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "ประกาศให้นักเรียน");
    var list = h("div"); list.style.textAlign = "left";
    var note = h("p", "", "กำลังโหลดรายชื่อห้อง..."); note.style.cssText = "margin:0;font-size:.8rem;color:#6b7280"; note.setAttribute("aria-live", "polite");
    var rooms = [], btns = h("div", "ann-btns");
    function chosen() { return rooms.filter(function (r) { return r.box.checked; }); }
    var send = button("is-primary", "ประกาศ", function () { run(data, "ประกาศแล้ว"); });
    var close = button("", "ปิด", function () { back.remove(); });
    send.disabled = true;
    function refresh() { send.disabled = !chosen().length; }
    function status(r) {
      return visibility(r).then(function (all) {
        var a = readAnnouncement(all);
        r.state.textContent = a ? "กำลังประกาศ: " + (a.data.title || "ไม่มีหัวข้อ") : "ยังไม่มีประกาศ";
      }).catch(function () { r.state.textContent = ""; });
    }
    function run(payload, done) {
      var targets = chosen(), failed = [];
      send.disabled = close.disabled = true;
      inOrder(targets, function (r) {
        note.textContent = "กำลังบันทึก " + r.label + "...";
        return publish(r, payload).then(function () { return status(r); }).catch(function (e) { failed.push(r.label + " (" + e.message + ")"); });
      }).then(function () {
        note.textContent = done + " " + (targets.length - failed.length) + " ห้อง" + (failed.length ? " · ไม่สำเร็จ: " + failed.join(", ") : "");
        close.disabled = false; refresh();
        if (after) after();
      });
    }
    btns.append(close, send);
    box.append(h("h3", "", "ประกาศให้นักเรียน"), list, note, btns);
    back.appendChild(box);
    document.body.appendChild(back);
    teacherRooms().then(function (all) {
      all.forEach(function (r) {
        var line = h("label"); line.style.cssText = "display:flex;gap:.6rem;align-items:flex-start;padding:.55rem 0;border-top:1px solid #eee9ff;cursor:pointer";
        var check = h("input"); check.type = "checkbox"; check.style.cssText = "width:1.2rem;height:1.2rem;margin:.1rem 0 0;accent-color:#7c3aed;flex:none";
        var text = h("span"), state = h("small", "", "กำลังตรวจ..."); state.style.cssText = "display:block;color:#6b7280";
        text.append(document.createTextNode(r.label), state);
        line.append(check, text); list.appendChild(line);
        r.box = check; r.state = state;
        check.addEventListener("change", refresh);
        rooms.push(r); status(r);
      });
      note.textContent = rooms.length ? "ห้องที่มีประกาศอยู่แล้วจะถูกแทนด้วยอันนี้" + (hadPicture ? " · รูปประกอบที่แนบไว้จะไม่ติดไปกับประกาศ" : "") : "ยังไม่มีห้องเรียน";
    }).catch(function (e) { note.textContent = e.message; });
  }

  // ---------- หน้าจอ ----------
  var P = "#teacher-lesson-page ";
  var css = [
    "#teacher-lesson-page{font-family:'AppFont',sans-serif;color:#1f2937}",
    "#teacher-dashboard[data-lesson] .ps-host>:not(#teacher-lesson-page){display:none!important}",
    P + ".ps-top{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem}",
    P + ".ps-top h2{margin:0;font-size:1.35rem;font-weight:700;color:#4c1d95}",
    P + ".ps-top p{margin:.2rem 0 0;font-size:.85rem;color:#6b7280}",
    "#teacher-dashboard.has-sidebar #teacher-lesson-page .ps-home{display:none}",
    P + ".ps-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;align-items:start}",
    P + ".ps-form," + P + ".ps-view{box-sizing:border-box;border:1px solid #e9e3ff;border-radius:1.25rem;background:#fff;padding:1.1rem;box-shadow:0 4px 18px rgba(76,29,149,.07)}",
    P + ".ps-view{position:sticky;top:5rem;max-height:calc(100vh - 6rem);max-height:calc(100dvh - 6rem);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:5.5rem}",
    P + "label," + P + ".ps-label{display:block;margin:0 0 .75rem;font-size:.82rem;font-weight:600;color:#4c1d95}",
    P + ":is(input,select,textarea){box-sizing:border-box;width:100%;margin-top:.25rem;padding:.5rem .7rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#1f2937;font:400 16px 'AppFont',sans-serif;-webkit-user-select:text;user-select:text}",
    P + "textarea{min-height:15rem;resize:vertical;line-height:1.6}",
    P + "textarea.ps-raw{min-height:18rem}",
    P + ".ps-two{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}",
    P + ".ps-styles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin-top:.35rem}",
    "@media (max-width:1100px){" + P + ".ps-styles{grid-template-columns:repeat(3,minmax(0,1fr))}}",
    P + ".ps-style{display:flex;flex-direction:column;align-items:center;gap:.25rem;padding:.35rem;border:2px solid #eee9ff;border-radius:.85rem;background:#fff;color:#4b5563;font:600 .75rem 'AppFont',sans-serif;cursor:pointer}",
    P + ".ps-style canvas{display:block;width:100%;height:auto;border-radius:.45rem}",
    P + ".ps-style[aria-pressed=true]{border-color:#7c3aed;background:#f5f3ff;color:#4c1d95}",
    P + ".ps-colors{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.4rem}",
    P + ".ps-color{width:2.3rem;height:2.3rem;min-height:0;padding:0;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #ddd6fe;cursor:pointer}",
    P + ".ps-color[aria-pressed=true]{box-shadow:0 0 0 3px #7c3aed}",
    P + ".ps-block{margin:0 0 .7rem;padding:.7rem .75rem .2rem;border:1.5px solid #e9e3ff;border-radius:1rem;background:#faf8ff}",
    P + ".ps-block-top{display:flex;align-items:center;justify-content:space-between;gap:.4rem;margin-bottom:.4rem;font-size:.85rem;font-weight:700;color:#6d28d9}",
    P + ".ps-block-top div{display:flex;gap:.3rem}",
    P + ".ps-mini{min-width:2.2rem;min-height:2.2rem;padding:0 .6rem;border:1.5px solid #ddd6fe;border-radius:.7rem;background:#fff;color:#6d28d9;font:600 .8rem 'AppFont',sans-serif;cursor:pointer}",
    P + ".ps-mini:disabled{opacity:.35;cursor:default}",
    P + ".ps-help{width:100%;margin:0 0 .8rem;border-collapse:separate;border-spacing:0;overflow:hidden;border:1.5px solid #e9e3ff;border-radius:1rem;background:#faf8ff;font-size:.75rem;line-height:1.6;color:#4b5563}",
    P + ".ps-help :is(th,td){padding:.4rem .75rem;border-top:1px solid #eee9ff;text-align:left;vertical-align:top}",
    P + ".ps-help th{border-top:0;background:#f1ecff;font-weight:700;color:#4c1d95}",
    P + ".ps-help td:first-child{width:44%;font-weight:700;color:#4c1d95}",
    P + ".ps-bullet{margin:-.35rem 0 .65rem}",
    P + ".ps-add{width:100%;margin-bottom:.75rem;border-style:dashed}",
    P + ".ps-hint{margin:-.2rem 0 .75rem;font-size:.75rem;color:#6b7280;line-height:1.6}",
    P + ".ps-canvas{text-align:center}",
    P + ".ps-canvas canvas{max-width:100%;max-height:calc(100vh - 18rem);border-radius:.5rem;box-shadow:0 6px 24px rgba(45,35,92,.18)}",
    P + ".ps-canvas.is-long{max-height:calc(100vh - 18rem);overflow:auto}",
    P + ".ps-canvas.is-long canvas{max-height:none}",
    P + ".ps-active{margin-top:1rem;padding-top:.8rem;border-top:1px solid #e9e3ff;font-size:.82rem}",
    P + ".ps-active-head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;color:#4c1d95}",
    P + ".ps-active-row{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;padding:.55rem 0;border-bottom:1px solid #eee9ff}",
    P + ".ps-active-row div{flex:1 1 10rem;min-width:0;overflow-wrap:anywhere}",
    P + ".ps-active-row strong{display:block;color:#1f2937}",
    P + ".ps-active-row span{color:#6b7280;font-size:.75rem}",
    P + ".ps-off{border-color:#fca5a5;color:#b91c1c}",
    P + ".ps-note{margin:.6rem 0 0;min-height:1.1rem;font-size:.75rem;color:#6b7280;text-align:center}",
    P + ".ps-btns{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.5rem}",
    P + ".ps-btn{min-height:2.6rem;padding:.3rem 1.1rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:600 .85rem 'AppFont',sans-serif;cursor:pointer}",
    P + ".ps-btn.is-primary{border-color:#7c3aed;background:#7c3aed;color:#fff}",
    "@media (max-width:900px){" + P + ".ps-main{display:block}" + P + ".ps-view{position:static;margin-top:1rem;max-height:none;overflow:visible}" + P + ".ps-canvas canvas{max-height:none}" + P + ".ps-canvas.is-long{max-height:none}}"
  ].join("");

  function buildPage() {
    var d = { type: "sheet", style: "classic", size: "a4", color: "purple", title: "", subtitle: "", body: "", summary: "", footer: "", nameLine: true };
    try { Object.assign(d, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
    if (!TYPES[d.type] || d.draft !== 2) d.type = "sheet";
    d.draft = 2;
    var picture = null, over = false, timer = 0, blocks = [];

    var page = h("section"); page.id = "teacher-lesson-page";
    var top = h("div", "ps-top"), heading = h("div");
    heading.append(h("p", "", "พิมพ์เนื้อหา เลือกเทมเพลตและสี แล้วบันทึกเป็นรูปภาพหรือ PDF"));
    var home = h("button", "ps-btn ps-home", "กลับ"); home.type = "button";
    home.addEventListener("click", leave);
    top.append(heading, home);
    var main = h("div", "ps-main"), form = h("div", "ps-form"), view = h("div", "ps-view");

    function field(parent, label, key, tag, options, hint) {
      var l = h("label", "", label), f = h(tag);
      if (options) options.forEach(function (o) { f.appendChild(new Option(o[1], o[0])); });
      if (hint) f.placeholder = hint;
      f.value = d[key];
      f.addEventListener(options ? "change" : "input", function () {
        if (key === "type") {
          // ตารางเก็บข้อความแยกไว้ สลับไปมาแล้วหัวข้อที่พิมพ์ไว้ไม่หาย ส่วนรูปแบบอื่นย้ายหัวข้อตามไปด้วย
          if (f.value === "table") { d.textBody = d.body; d.textType = d.type; d.body = d.tableBody || ""; }
          else if (d.type === "table") { d.tableBody = d.body; d.body = joinBlocks(parseBlocks(d.textBody || "", d.textType || f.value), f.value); }
          else d.body = joinBlocks(parseBlocks(d.body, d.type), f.value);
          d.type = f.value;
          drawEditor();
        } else d[key] = f.value;
        later();
      });
      l.appendChild(f); parent.appendChild(l);
      return f;
    }
    field(form, "รูปแบบ", "type", "select", Object.keys(TYPES).map(function (k) { return [k, TYPES[k][0]]; }));

    // เทมเพลต (มีภาพย่อให้ดู) และสี
    form.appendChild(h("div", "ps-label", "เทมเพลต"));
    var styleRow = h("div", "ps-styles"); styleRow.style.marginBottom = ".75rem";
    var thumbs = STYLES.map(function (s) {
      var b = h("button", "ps-style"), cv = h("canvas");
      b.type = "button"; b.dataset.style = s[0];
      b.append(cv, h("span", "", s[1]));
      b.addEventListener("click", function () { d.style = s[0]; mark(); later(); });
      styleRow.appendChild(b);
      return { id: s[0], button: b, canvas: cv };
    });
    form.appendChild(styleRow);
    form.appendChild(h("div", "ps-label", "สี"));
    var colorRow = h("div", "ps-colors"); colorRow.style.marginBottom = ".85rem";
    COLORS.forEach(function (col) {
      var b = h("button", "ps-color"); b.type = "button"; b.dataset.color = col[0];
      b.title = col[1]; b.setAttribute("aria-label", "สี" + col[1]);
      b.style.background = col[3];
      b.addEventListener("click", function () { d.color = col[0]; mark(); drawThumbs(); later(); });
      colorRow.appendChild(b);
    });
    form.appendChild(colorRow);
    function mark() {
      thumbs.forEach(function (t) { t.button.setAttribute("aria-pressed", String(t.id === d.style)); });
      Array.from(colorRow.children).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.color === d.color)); });
    }
    function drawThumbs() {
      thumbs.forEach(function (t) {
        var big = h("canvas");
        render(big, { type: "cards", style: t.id, color: d.color, size: "square", title: "บทเรียน", subtitle: "", body: "หัวข้อที่ 1: รายละเอียด\nหัวข้อที่ 2: รายละเอียด\nหัวข้อที่ 3: รายละเอียด", summary: "", footer: "", nameLine: false }, null);
        t.canvas.width = 270; t.canvas.height = 270;
        t.canvas.getContext("2d").drawImage(big, 0, 0, 270, 270);
      });
    }

    var two = h("div", "ps-two"); form.appendChild(two);
    field(two, "ขนาด", "size", "select", SIZES);
    var nameSelect = h("select"), nameLabel = h("label", "", "ช่องเขียนชื่อ ชั้น เลขที่");
    nameSelect.id = "poster-name-line";
    nameSelect.append(new Option("ใส่", "1"), new Option("ไม่ใส่", "0"));
    nameSelect.value = d.nameLine ? "1" : "0";
    nameSelect.addEventListener("change", function () { d.nameLine = nameSelect.value === "1"; later(); });
    nameLabel.appendChild(nameSelect); two.appendChild(nameLabel);
    field(form, "หัวข้อบทเรียน", "title", "input", null, "เช่น อาณาจักรสุโขทัย");
    field(form, "หัวข้อรอง (ไม่ใส่ก็ได้)", "subtitle", "input", null, "เช่น ประวัติศาสตร์ ม.2");

    var editor = h("div", "ps-editor"); form.appendChild(editor);
    function sync() { d.body = joinBlocks(blocks, d.type); later(); }
    // ใส่หรือเอาจุดออกเฉพาะบรรทัดที่เคอร์เซอร์อยู่ (หรือที่ลากเลือกไว้)
    function toggleBullet(f) {
      var v = f.value, from = v.lastIndexOf("\n", f.selectionStart - 1) + 1, to = v.indexOf("\n", f.selectionEnd);
      if (f.selectionStart === 0) from = 0;
      if (to < 0) to = v.length;
      var part = v.slice(from, to).split("\n"), has = part.every(function (l) { return !l.trim() || /^\s*•/.test(l); }) && part.some(function (l) { return l.trim(); });
      var next = part.map(function (l) {
        if (has) return l.replace(/^(\s*)•\s?/, "$1");
        return l.trim() || part.length === 1 ? l.replace(/^(\s*)(•\s?)?/, "$1• ") : l;
      }).join("\n");
      f.value = v.slice(0, from) + next + v.slice(to);
      f.focus(); f.setSelectionRange(from + next.length, from + next.length);
    }
    function drawBlocks(focus) {
      var names = FIELDS[d.type];
      editor.textContent = "";
      blocks.forEach(function (b, i) {
        var wrapBox = h("div", "ps-block"), bar = h("div", "ps-block-top"), tools = h("div");
        bar.appendChild(h("span", "", "กรอบที่ " + (i + 1)));
        [["↑", "เลื่อนขึ้น", i === 0, -1], ["↓", "เลื่อนลง", i === blocks.length - 1, 1], ["ลบ", "ลบข้อนี้", blocks.length === 1 && !b.h && !b.t, 0]].forEach(function (a) {
          var btn = h("button", "ps-mini", a[0]); btn.type = "button"; btn.disabled = a[2]; btn.setAttribute("aria-label", a[1]);
          btn.addEventListener("click", function () {
            if (a[3]) blocks.splice(i + a[3], 0, blocks.splice(i, 1)[0]);
            else { blocks.splice(i, 1); if (!blocks.length) blocks.push({ h: "", t: "" }); }
            sync(); drawBlocks();
          });
          tools.appendChild(btn);
        });
        bar.appendChild(tools); wrapBox.appendChild(bar);
        [["h", "input", names[0], names[1]], ["t", "textarea", names[2], names[3]]].forEach(function (a) {
          var l = h("label", "", a[2]), f = h(a[1]);
          f.className = "ps-field-" + a[0]; f.placeholder = a[3]; f.value = b[a[0]];
          f.addEventListener("input", function () { b[a[0]] = f.value; if (a[0] === "t") fit(f); sync(); });
          l.appendChild(f); wrapBox.appendChild(l);
          if (a[0] === "t" && (d.type === "sheet" || d.type === "cards")) {
            var bl = h("button", "ps-mini ps-bullet", "• ใส่/เอาจุดออก"); bl.type = "button";
            bl.addEventListener("click", function () { toggleBullet(f); b.t = f.value; fit(f); sync(); });
            wrapBox.appendChild(bl);
          }
        });
        editor.appendChild(wrapBox);
      });
      editor.querySelectorAll("textarea").forEach(fit);
      var add = h("button", "ps-btn ps-add", "+ เพิ่มหัวข้อ"); add.type = "button";
      add.addEventListener("click", function () { blocks.push({ h: "", t: "" }); drawBlocks(blocks.length - 1); });
      editor.appendChild(add);
      if (d.type === "sheet" || d.type === "cards") {
        var help = h("table", "ps-help");
        [["ทำแบบนี้", "ได้แบบนี้"], ["กด Enter", "เพื่อขึ้นบรรทัดใหม่"], ["เคาะเว้นหน้าบรรทัด", "เพื่อย่อหน้า"],
          ["• หรือ -", "เพื่อใส่จุด (ไม่พิมพ์ก็ไม่มีจุด)"], [":", "คำข้างหน้าเป็นตัวหนา"], ["*", "กรอบเน้นข้อความ"], ["|", "ทำเป็นตาราง"]].forEach(function (x, n) {
          var tr = help.insertRow(), tag = n ? "td" : "th";
          tr.append(h(tag, "", x[0]), h(tag, "", x[1]));
        });
        editor.insertBefore(help, editor.firstChild);   // อ่านวิธีใช้ก่อนเริ่มพิมพ์
      }
      if (focus != null) editor.querySelectorAll(".ps-field-h")[focus].focus();
    }
    // ช่องเนื้อหายืดตามข้อความ (สูงสุด 70% ของจอ เกินนั้นเลื่อนในช่อง)
    function fit(f) {
      if (!f.offsetParent) return;
      f.style.height = "auto";
      f.style.height = Math.min(f.scrollHeight + 4, Math.round(window.innerHeight * 0.7)) + "px";
    }
    function drawEditor() {
      if (d.type === "table") {
        editor.textContent = "";
        var raw = field(editor, "เนื้อหาตาราง", "body", "textarea", null, TYPES.table[1]);
        raw.className = "ps-raw";
        return;
      }
      blocks = parseBlocks(d.body, d.type);
      if (!blocks.length) blocks = [{ h: "", t: "" }];
      drawBlocks();
    }

    field(form, "สรุปสำคัญ (ไม่ใส่ก็ได้)", "summary", "input");
    field(form, "ท้ายภาพ (ไม่ใส่ก็ได้)", "footer", "input", null, "เช่น ครูผู้สอน ...");
    var picLabel = h("label", "", "รูปประกอบ (ไม่ใส่ก็ได้)"), pic = h("input");
    pic.type = "file"; pic.accept = "image/*";
    picLabel.appendChild(pic); form.appendChild(picLabel);
    var noPic = h("button", "ps-btn", "เอารูปออก"); noPic.type = "button"; noPic.hidden = true;
    form.appendChild(noPic);
    pic.addEventListener("change", function () {
      var file = pic.files && pic.files[0];
      if (!file) return;
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () { URL.revokeObjectURL(url); picture = img; noPic.hidden = false; paint(); };
      img.onerror = function () { URL.revokeObjectURL(url); note.textContent = "เปิดรูปนี้ไม่ได้ ลองรูป JPG หรือ PNG"; };
      img.src = url;
    });
    noPic.addEventListener("click", function () { picture = null; pic.value = ""; noPic.hidden = true; paint(); });
    var clear = h("button", "ps-btn", "ล้างเนื้อหาทั้งหมด"); clear.type = "button"; clear.style.marginLeft = ".4rem";
    clear.addEventListener("click", function () {
      if (!window.confirm("ล้างหัวข้อและเนื้อหาที่พิมพ์ไว้ทั้งหมดใช่ไหม")) return;
      d.title = d.subtitle = d.body = d.summary = d.textBody = d.tableBody = "";
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
      var fresh = buildPage(); page.replaceWith(fresh);
    });
    form.appendChild(clear);

    var holder = h("div", "ps-canvas"), canvas = h("canvas");
    holder.appendChild(canvas);
    var note = h("p", "ps-note"); note.setAttribute("aria-live", "polite");
    var btns = h("div", "ps-btns");
    function fileName(ext) { return "สรุป " + (d.title || "บทเรียน").replace(/[\\/:*?"<>|]+/g, " ").trim() + "." + ext; }
    function action(label, cls, fn) {
      var b = h("button", "ps-btn " + cls, label); b.type = "button";
      b.addEventListener("click", function () {
        if (!rows(d.body).length) { note.textContent = "ใส่เนื้อหาก่อนนะครับ"; return; }
        clearTimeout(timer); paint(); fn();
      });
      btns.appendChild(b);
    }
    function toPng(then) { canvas.toBlob(function (blob) { if (blob) then(blob); else note.textContent = "สร้างรูปไม่สำเร็จ ลองใช้เนื้อหาที่สั้นลง"; }, "image/png"); }
    action("บันทึกเป็นรูปภาพ", "is-primary", function () { toPng(function (blob) { save(blob, fileName("png")); }); });
    action("บันทึกเป็น PDF", "", function () { save(pdfBlob(canvas), fileName("pdf")); });
    if (navigator.canShare && window.File && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] })) {
      action("แชร์", "", function () {
        toPng(function (blob) { navigator.share({ files: [new File([blob], fileName("png"), { type: "image/png" })] }).catch(function () {}); });
      });
    }
    action("ประกาศให้นักเรียน (ป๊อปอัป)", "", function () { openAnnounce(Object.assign({}, d), !!picture, function () { active.reload(); }); });
    var active = activePanel();
    view.append(holder, note, btns, active.box);
    active.reload();
    main.append(form, view);
    page.append(top, main);

    function paint() {
      if (!page.isConnected) return;
      var sample = !rows(d.body).length;
      var data = sample ? Object.assign({}, d, { title: d.title || "ตัวอย่าง", body: TYPES[d.type][1].split("\n").slice(1).join("\n") }) : d;
      over = render(canvas, data, picture);
      holder.classList.toggle("is-long", over);
      note.textContent = sample ? "นี่คือตัวอย่าง พิมพ์เนื้อหาแล้วภาพจะเปลี่ยนตาม" : over ? "เนื้อหายาวเกินขนาดที่เลือก ภาพจึงยาวขึ้น ลองย่อข้อความหรือแบ่งเป็น 2 ภาพ" : "";
    }
    function later() {
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
      clearTimeout(timer); timer = setTimeout(paint, 250);
    }
    drawEditor();
    mark();
    var fonts = document.fonts ? Promise.all([document.fonts.load("400 30px AppFont", "กa1"), document.fonts.load("700 30px AppFont", "กa1")]) : Promise.resolve();
    fonts.catch(function () {}).then(function () { drawThumbs(); paint(); });
    return page;
  }

  // ---------- เปิด/ปิดหน้า และปุ่มเมนู ----------
  var dash = document.getElementById("teacher-dashboard");
  var anchor = document.getElementById("teacher-exam-entry");
  if (!dash || !anchor) return;
  var style = h("style");
  style.textContent = css + "#teacher-dashboard[data-focus] #teacher-poster-card,#teacher-dashboard[data-page=room] #teacher-poster-card," +
    "#teacher-dashboard[data-page=exam] #teacher-poster-card,#teacher-dashboard[data-page=analytics] #teacher-poster-card," +
    "#teacher-dashboard.has-sidebar[data-poster-menu] #teacher-poster-card{display:none!important}";
  document.head.appendChild(style);
  // กล่องเนื้อหาหลัก = ลูกชั้นแรกของหน้าครูที่มีการ์ดต่าง ๆ อยู่
  var host = anchor;
  while (host.parentNode !== dash) host = host.parentNode;
  host.classList.add("ps-host");

  var previous = null, previousTitle = null;
  function topTitle() {
    var t = dash.querySelector(".ts-topbar-title");
    if (!t || !dash.hasAttribute("data-lesson") || t.textContent === "สร้างบทเรียน") return;
    previousTitle = t.textContent;
    t.textContent = "สร้างบทเรียน";
  }
  function enter() {
    if (!dash.hasAttribute("data-lesson")) {
      var old = document.getElementById("teacher-lesson-page");
      if (!old) host.appendChild(buildPage());
      previous = document.querySelector('#teacher-sidebar .ts-item[aria-current="page"]');
      if (previous) previous.removeAttribute("aria-current");
      dash.setAttribute("data-lesson", "");
    }
    var item = document.getElementById("teacher-poster-menu");
    if (item) item.setAttribute("aria-current", "page");
    topTitle();
    window.scrollTo(0, 0);
  }
  function leave() {
    if (!dash.hasAttribute("data-lesson")) return;
    dash.removeAttribute("data-lesson");
    var t = dash.querySelector(".ts-topbar-title");
    if (t && previousTitle !== null) t.textContent = previousTitle;
    var item = document.getElementById("teacher-poster-menu");
    if (item) item.removeAttribute("aria-current");
    if (previous) previous.setAttribute("aria-current", "page");
    var page = document.getElementById("teacher-lesson-page");
    if (page) page.remove();   // เนื้อหาที่พิมพ์ถูกเก็บเป็นฉบับร่างแล้ว
  }
  // กดเมนูอื่น (หรือออกจากระบบ) ให้ออกจากหน้านี้ก่อน
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#teacher-sidebar button, #teacher-dashboard-logout");
    if (b && b.id !== "teacher-poster-menu") leave();
  }, true);
  if (window.MutationObserver) new MutationObserver(leave).observe(dash, { attributes: true, attributeFilter: ["data-focus", "data-page"] });

  var card = h("section", "teacher-card"); card.id = "teacher-poster-card";
  var head = h("div", "teacher-card-head"); head.style.marginBottom = "0";
  var left = h("div");
  left.append(h("h2", "text-lg font-bold text-gray-800", "สร้างบทเรียน"),
    h("p", "mt-1 text-sm text-gray-500", "พิมพ์เนื้อหา เลือกเทมเพลต แล้วบันทึกเป็นรูปภาพหรือ PDF"));
  var go = h("button", "teacher-tool-button", "สร้างบทเรียน");
  go.type = "button"; go.id = "teacher-poster-open";
  go.addEventListener("click", enter);
  head.append(left, go);
  card.appendChild(head);
  anchor.parentNode.insertBefore(card, anchor);

  // เมนูซ้ายถูกสร้างทีหลังโดย teacher-nav.js จึงคอยเติมปุ่มให้
  setInterval(function () {
    topTitle();
    var side = document.getElementById("teacher-sidebar");
    if (!side || side.querySelector("#teacher-poster-menu")) return;
    var groups = Array.from(side.querySelectorAll(".ts-group"));
    var group = groups.find(function (g) { var t = g.querySelector(".ts-group-title"); return t && t.textContent.indexOf("จัดการเรียนการสอน") >= 0; }) || groups[0] || side;
    var items = group.querySelectorAll(".ts-item");
    if (!items.length) return;
    var last = items[items.length - 1];
    var item = h("button", "ts-item", "สร้างบทเรียน");
    item.type = "button"; item.id = "teacher-poster-menu";
    item.addEventListener("click", function (e) { e.stopPropagation(); enter(); });
    last.parentNode.insertBefore(item, last.nextSibling);
    dash.setAttribute("data-poster-menu", "");
  }, 800);
})();
