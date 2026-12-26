/* สร้างภาพสรุปบทเรียน: ครูพิมพ์เนื้อหาเอง ระบบจัดหน้าแล้วบันทึกเป็นรูปภาพหรือ PDF (ทำในเครื่องทั้งหมด) */
(function () {
  "use strict";

  var FONT = "'AppFont', sans-serif";
  var KEY = "teacherPosterDraft";
  var SIZES = [["a4", "A4 (พิมพ์แจก)", 1240, 1754], ["line", "แนวตั้ง (ส่งในไลน์)", 1080, 1350], ["square", "จัตุรัส", 1080, 1080], ["story", "เต็มจอมือถือ", 1080, 1920]];
  var COLORS = [["purple", "ม่วง", "#4c1d95", "#7c3aed", "#f3efff"], ["green", "เขียว", "#14532d", "#16a34a", "#eefbf3"],
    ["blue", "น้ำเงิน", "#1e3a8a", "#2563eb", "#eff5ff"], ["brown", "น้ำตาล", "#713f12", "#b45309", "#fdf6e9"]];
  var TYPES = {
    sheet: ["ชีตสรุป", "เว้น 1 บรรทัดเพื่อขึ้นหัวข้อใหม่ บรรทัดแรกของแต่ละชุดคือชื่อหัวข้อ\nที่ตั้งและสภาพภูมิประเทศ\nลุ่มแม่น้ำ: ยม และน่าน\nเป็นที่ราบเชิงเขา เหมาะแก่การเพาะปลูก\n\nการปกครอง\nพ่อปกครองลูก: พ่อขุนดูแลราษฎรอย่างใกล้ชิด\nธรรมราชา: กษัตริย์ปกครองโดยธรรม\n\nเศรษฐกิจ\nเกษตรกรรม ค้าขาย\nสังคโลก: เครื่องปั้นดินเผาที่เป็นสินค้าสำคัญ\n\nมรดกสำคัญ\nลายสือไทย: ประดิษฐ์ พ.ศ. 1826\n* จำให้แม่น: ศิลาจารึกหลักที่ 1 คือหลักฐานสำคัญ"],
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
    if (segmenter) return Array.from(segmenter.segment(text), function (s) { return s.segment; });
    return text.match(/\s+|[^\s\u0E00-\u0E7F]+|[\u0E00-\u0E7F][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || [];
  }
  function wrap(ctx, text, width) {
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
  function split(line) {
    var i = line.search(/[:：](?!\d)/);
    return i > 0 ? [line.slice(0, i).trim(), line.slice(i + 1).trim()] : ["", line];
  }
  function rows(body) { return String(body).split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }

  // ---------- รูปแบบเนื้อหา: แต่ละฟังก์ชันคืนความสูงที่ใช้ ----------
  var LAYOUT = {
    sheet: function (ctx, draw, list, x, y, w, k, c, extra, title, body) {
      var secs = sections(body), gap = 18 * k;
      var count = secs.length > 1 ? 2 : 1, colW = (w - gap * (count - 1)) / count;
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
      var top = y, pad = 26 * k, num = 30 * k, inner = w - pad * 3 - num * 2;
      list.forEach(function (line, i) {
        var p = split(line), tx = x + pad * 2 + num * 2;
        var th = p[0] ? text(ctx, false, p[0], 0, 0, inner, 34 * k, "", true) : 0;
        var bh = p[1] ? text(ctx, false, p[1], 0, 0, inner, 30 * k, "") : 0;
        var hgt = Math.max(th + bh, num * 2) + pad * 2;
        if (draw) {
          box(ctx, x, y, w, hgt, 22 * k, "#ffffff", c.accent + "40");
          dot(ctx, x + pad + num, y + hgt / 2, num, c.accent);
          text(ctx, true, String(i + 1), x + pad, y + hgt / 2 - 22 * k, num * 2, 29 * k, "#fff", true, "center");
          var ty = y + (hgt - th - bh) / 2;
          if (p[0]) text(ctx, true, p[0], tx, ty, inner, 34 * k, c.dark, true);
          if (p[1]) text(ctx, true, p[1], tx, ty + th, inner, 30 * k, "#374151");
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
          box(ctx, left, y, w - 62 * k, it.h, 20 * k, "#ffffff", c.accent + "40");
          dot(ctx, rail, centers[i], 16 * k, c.accent);
          dot(ctx, rail, centers[i], 7 * k, "#fff");
          if (it.p[0]) text(ctx, true, it.p[0], left + pad, y + pad, inner, 34 * k, c.dark, true);
          if (it.p[1]) text(ctx, true, it.p[1], left + pad, y + pad + it.th, inner, 30 * k, "#374151");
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
            ctx.fillStyle = head ? c.dark : j === 0 ? c.soft : "#ffffff";
            ctx.fillRect(cx, y, cw, hgt);
            ctx.strokeStyle = c.accent + "55"; ctx.lineWidth = 2; ctx.strokeRect(cx, y, cw, hgt);
            text(ctx, true, row[j] || "", cx + pad, y + (hgt - heights[j]) / 2, cw - pad * 2, size, head ? "#fff" : j === 0 ? c.dark : "#374151", head || j === 0, head ? "center" : "left");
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
            var bx = j ? x + colW + gap : x, ty = y + (hgt - a.h) / 2 + pad;
            box(ctx, bx, y, colW, hgt, 22 * k, "#ffffff", c.accent);
            if (a.p[0]) text(ctx, true, a.p[0], bx + pad, ty, colW - pad * 2, 32 * k, c.dark, true, "center");
            if (a.p[1]) text(ctx, true, a.p[1], bx + pad, ty + a.th, colW - pad * 2, 28 * k, "#374151", false, "center");
          });
          dot(ctx, mid, y + hgt / 2, 9 * k, c.accent);
        }
        trunk = y + hgt / 2;
        y += hgt + 26 * k + (i + 2 < list.length ? extra : 0);
      }
      return y - top;
    }
  };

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
    return String(body).split(/\n\s*\n/).map(rows).filter(function (r) { return r.length; })
      .map(function (r) { return { title: r[0], lines: r.slice(1) }; });
  }
  // กรอบหัวข้อหนึ่งกรอบ
  function panel(ctx, draw, sec, x, y, w, k, c, index, minHeight) {
    var pad = 20 * k, inner = w - pad * 2;
    var headH = text(ctx, false, sec.title, 0, 0, inner - 52 * k, 30 * k, "", true) + 20 * k;
    function content(paint, cy) {
      var start = cy, i = 0;
      while (i < sec.lines.length) {
        var line = sec.lines[i];
        if (line.indexOf("|") >= 0) {   // บรรทัดที่มี | ติดกันเป็นตารางเล็ก
          var table = [];
          while (i < sec.lines.length && sec.lines[i].indexOf("|") >= 0) table.push(sec.lines[i++]);
          cy += LAYOUT.table(ctx, paint, table, x + pad, cy, inner, k * 0.82, c, 0) + 10 * k;
          continue;
        }
        if (line.charAt(0) === "*") {   // ข้อความเน้น
          var p = split(line.slice(1).trim()), nw = inner - 24 * k;
          var nh = rich(ctx, false, p[0], p[1], 0, 0, nw, 26 * k, "", "") + 16 * k;
          if (paint) {
            box(ctx, x + pad, cy, inner, nh, 12 * k, "#fff3c4");
            rich(ctx, true, p[0], p[1], x + pad + 12 * k, cy + 8 * k, nw, 26 * k, "#92400e", "#4b3a0f");
          }
          cy += nh + 10 * k;
        } else {
          var q = split(line.replace(/^[-•]\s*/, ""));
          if (paint) dot(ctx, x + pad + 6 * k, cy + 27 * k * 0.75, 5 * k, c.accent);
          cy += rich(ctx, paint, q[0], q[1], x + pad + 24 * k, cy, inner - 24 * k, 27 * k, c.dark, "#1f2937") + 7 * k;
        }
        i++;
      }
      return cy - start;
    }
    var bodyH = content(false, 0);
    var hgt = Math.max(headH + bodyH + pad * 1.6, minHeight || 0);
    if (draw) {
      box(ctx, x, y, w, hgt, 18 * k, "#ffffff");
      ctx.save(); box(ctx, x, y, w, hgt, 18 * k); ctx.clip();
      ctx.fillStyle = c.soft; ctx.fillRect(x, y, w, headH);
      ctx.fillStyle = c.accent; ctx.fillRect(x, y + headH - 3 * k, w, 3 * k);
      ctx.restore();
      box(ctx, x, y, w, hgt, 18 * k, null, c.accent + "66");
      dot(ctx, x + pad + 18 * k, y + headH / 2, 19 * k, c.dark);
      text(ctx, true, String(index + 1), x + pad, y + headH / 2 - 17 * k, 36 * k, 23 * k, "#fff", true, "center");
      text(ctx, true, sec.title, x + pad + 50 * k, y + 10 * k, inner - 52 * k, 30 * k, c.dark, true);
      content(true, y + headH + pad * 0.7);
    }
    return hgt;
  }

  // ---------- ประกอบทั้งหน้า ----------
  function drawNameLine(ctx, x, y, w, k) {
    var blank = "ชื่อ-นามสกุล ................................................   ชั้น ..............   เลขที่ ..........";
    ctx.font = "400 " + 25 * k + "px " + FONT;
    text(ctx, true, blank, x, y, w, 25 * k * Math.min(1, (w - 8) / ctx.measureText(blank).width), "#4b5563", false, "center");
  }

  function compose(ctx, draw, d, c, W, k, extra, picture, shift) {
    var m = 64, w = W - m * 2;
    var sheet = d.type === "sheet";
    if (sheet) {
      var th = text(ctx, false, d.title || "หัวข้อบทเรียน", 0, 0, w - 60 * k, 50 * k, "", true);
      var st = d.subtitle ? text(ctx, false, d.subtitle, 0, 0, w - 60 * k, 27 * k, "") : 0;
      var bandH = th + st + 40 * k, top = 36;
      if (draw) {
        box(ctx, m, top, w, bandH, 24 * k, c.dark);
        dot(ctx, m + w - 50 * k, top + 26 * k, 14 * k, "rgba(255,255,255,.25)");
        dot(ctx, m + w - 86 * k, top + 26 * k, 8 * k, "rgba(255,255,255,.18)");
        text(ctx, true, d.title || "หัวข้อบทเรียน", m + 30 * k, top + 20 * k, w - 60 * k, 50 * k, "#fff", true, "center");
        if (d.subtitle) text(ctx, true, d.subtitle, m + 30 * k, top + 20 * k + th, w - 60 * k, 27 * k, "rgba(255,255,255,.85)", false, "center");
      }
      var sy = top + bandH + 16 * k;
      if (d.nameLine) {
        if (draw) drawNameLine(ctx, m, sy, w, k);
        sy += 46 * k;
      }
    }
    // แถบหัวเรื่อง
    var titleH = text(ctx, false, d.title || "หัวข้อบทเรียน", 0, 0, w, 62 * k, "", true);
    var subH = d.subtitle ? text(ctx, false, d.subtitle, 0, 0, w, 32 * k, "") : 0;
    var headH = titleH + subH + 90 * k;
    if (draw && !sheet) {
      ctx.fillStyle = c.dark; ctx.fillRect(0, 0, W, headH);
      ctx.fillStyle = c.accent; ctx.fillRect(0, headH, W, 10 * k);
      dot(ctx, W - 40, 20, 110 * k, "rgba(255,255,255,.08)");
      dot(ctx, 30, headH - 20, 70 * k, "rgba(255,255,255,.08)");
      text(ctx, true, d.title || "หัวข้อบทเรียน", m, 44 * k, w, 62 * k, "#fff", true, "center");
      if (d.subtitle) text(ctx, true, d.subtitle, m, 44 * k + titleH, w, 32 * k, "rgba(255,255,255,.85)", false, "center");
    }
    var y = sheet ? sy + 8 * k + (shift || 0) : headH + 10 * k + 40 * k + (shift || 0);
    if (!sheet && d.nameLine) {
      if (draw) drawNameLine(ctx, m, headH + 10 * k + 26 * k, w, k);
      y += 46 * k;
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
    return y + 36;
  }

  // หาขนาดตัวอักษรใหญ่สุดที่ยังพอดีหน้า คืน true ถ้าเนื้อหายาวจนต้องต่อความสูง
  function render(canvas, d, picture) {
    var size = SIZES.filter(function (s) { return s[0] === d.size; })[0] || SIZES[0];
    var col = COLORS.filter(function (s) { return s[0] === d.color; })[0] || COLORS[0];
    var c = { dark: col[2], accent: col[3], soft: col[4] };
    var W = size[2], H = size[3], ctx = canvas.getContext("2d");
    function need(k, extra) { return compose(ctx, false, d, c, W, k, extra, picture); }
    var lo = d.type === "sheet" ? 0.7 : 0.6, hi = 1.45;
    for (var i = 0; i < 12; i++) { var mid = (lo + hi) / 2; if (need(mid, 0) <= H) lo = mid; else hi = mid; }
    var used = need(lo, 0), over = used > H;
    // พื้นที่เหลือ: กระจายเป็นระยะห่างระหว่างข้อ
    var gaps = Math.max(d.type === "map" ? Math.ceil(rows(d.body).length / 2) - 1 : rows(d.body).length - 1, 1);
    var extra = over ? 0 : d.type === "sheet" ? Math.min(H - used, 200) : Math.min((H - used) / gaps, 46);
    canvas.width = W;
    canvas.height = over ? Math.min(Math.ceil(used), 6000) : H;
    ctx = canvas.getContext("2d");
    ctx.fillStyle = c.soft;
    ctx.fillRect(0, 0, W, canvas.height);
    // ถ้ายังเหลือที่ว่าง วางเนื้อหาไว้กลางหน้า
    var shift = over || d.type === "sheet" ? 0 : Math.max(0, (H - need(lo, extra)) / 2);
    compose(ctx, true, d, c, W, lo, extra, picture, shift);
    if (d.footer) text(ctx, true, d.footer, 64, canvas.height - 36 - 26 * lo * 1.5, W - 128, 26 * lo, "#6b7280", false, "center");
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

  // ---------- หน้าจอ ----------
  var css = [
    ".ps-back{position:fixed;inset:0;z-index:10020;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(30,24,60,.45)}",
    ".ps-box{display:flex;flex-direction:column;width:min(100%,1040px);height:min(100%,820px);overflow:hidden;border-radius:1.25rem;background:#fff;font-family:'AppFont',sans-serif}",
    ".ps-top{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.8rem 1.1rem;background:#faf8ff;border-bottom:1px solid #eee9ff}",
    ".ps-top h3{margin:0;font-size:1rem;font-weight:700;color:#4c1d95}",
    ".ps-main{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:0}",
    ".ps-form{overflow-y:auto;padding:1rem 1.1rem}",
    ".ps-form label{display:block;margin:0 0 .7rem;font-size:.82rem;font-weight:600;color:#4c1d95}",
    ".ps-form :is(input,select,textarea){box-sizing:border-box;width:100%;margin-top:.25rem;padding:.5rem .7rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#1f2937;font:400 16px 'AppFont',sans-serif;-webkit-user-select:text;user-select:text}",
    ".ps-form textarea{min-height:10rem;resize:vertical;line-height:1.6}",
    ".ps-two{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}",
    ".ps-view{display:flex;flex-direction:column;min-height:0;padding:1rem;background:#f5f3ff}",
    ".ps-canvas{flex:1;min-height:0;overflow:auto;text-align:center}",
    ".ps-canvas canvas{max-width:100%;max-height:100%;border-radius:.5rem;box-shadow:0 6px 24px rgba(45,35,92,.18)}",
    ".ps-canvas.is-long canvas{max-height:none}",
    ".ps-note{margin:.5rem 0 0;min-height:1.1rem;font-size:.75rem;color:#6b7280;text-align:center}",
    ".ps-btns{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.5rem}",
    ".ps-btn{min-height:2.6rem;padding:.3rem 1.1rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:600 .85rem 'AppFont',sans-serif;cursor:pointer}",
    ".ps-btn.is-primary{border-color:#7c3aed;background:#7c3aed;color:#fff}",
    ".ps-entry{margin-top:1rem;padding-top:1rem;border-top:1px dashed #ddd6fe}",
    "@media (max-width:760px){.ps-back{padding:0}.ps-box{width:100%;height:100%;border-radius:0}.ps-main{display:block;overflow-y:auto}.ps-form{overflow:visible}.ps-canvas{overflow:visible}.ps-canvas canvas{max-height:none}}"
  ].join("");

  function open() {
    var d = { type: "sheet", size: "a4", color: "purple", title: "", subtitle: "", body: "", summary: "", footer: "", nameLine: true };
    try { Object.assign(d, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
    if (!TYPES[d.type] || d.draft !== 2) d.type = "sheet";
    d.draft = 2;
    var picture = null, over = false;

    var back = h("div", "ps-back"); back.id = "poster-pop";
    var panel = h("div", "ps-box");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "สร้างภาพสรุปบทเรียน");
    var top = h("div", "ps-top");
    var close = h("button", "ps-btn", "ปิด"); close.type = "button";
    top.append(h("h3", "", "สร้างภาพสรุปบทเรียน"), close);
    var main = h("div", "ps-main"), form = h("div", "ps-form"), view = h("div", "ps-view");

    function field(parent, label, key, tag, options, hint) {
      var l = h("label", "", label), f = h(tag);
      if (options) options.forEach(function (o) { f.appendChild(new Option(o[1], o[0])); });
      if (hint) f.placeholder = hint;
      f.value = d[key];
      f.addEventListener(options ? "change" : "input", function () {
        d[key] = f.value;
        if (key === "type") body.placeholder = TYPES[d.type][1];
        later();
      });
      l.appendChild(f); parent.appendChild(l);
      return f;
    }
    field(form, "รูปแบบ", "type", "select", Object.keys(TYPES).map(function (k) { return [k, TYPES[k][0]]; }));
    var two = h("div", "ps-two"); form.appendChild(two);
    field(two, "ขนาด", "size", "select", SIZES);
    field(two, "สี", "color", "select", COLORS);
    field(form, "หัวข้อ", "title", "input", null, "เช่น อาณาจักรสุโขทัย");
    field(form, "หัวข้อรอง (ไม่ใส่ก็ได้)", "subtitle", "input", null, "เช่น ประวัติศาสตร์ ม.2");
    var nameSelect = h("select"), nameLabel = h("label", "", "ช่องเขียนชื่อ ชั้น เลขที่");
    nameSelect.id = "poster-name-line";
    nameSelect.append(new Option("ใส่", "1"), new Option("ไม่ใส่", "0"));
    nameSelect.value = d.nameLine ? "1" : "0";
    nameSelect.addEventListener("change", function () { d.nameLine = nameSelect.value === "1"; later(); });
    nameLabel.appendChild(nameSelect); form.appendChild(nameLabel);
    var body = field(form, "เนื้อหา", "body", "textarea", null, TYPES[d.type][1]);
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
    view.append(holder, note, btns);
    main.append(form, view);
    panel.append(top, main);
    back.appendChild(panel);
    document.body.appendChild(back);

    var timer = 0;
    function paint() {
      if (!back.isConnected) return;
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
    close.addEventListener("click", function () { back.remove(); });
    var fonts = document.fonts ? Promise.all([document.fonts.load("400 30px AppFont", "กa1"), document.fonts.load("700 30px AppFont", "กa1")]) : Promise.resolve();
    fonts.catch(function () {}).then(paint);
  }

  // ---------- ปุ่มเข้าใช้งาน (หน้าครู): การ์ดบนหน้าแรก + ปุ่มในเมนูซ้าย ----------
  var dash = document.getElementById("teacher-dashboard");
  var anchor = document.getElementById("teacher-exam-entry");
  if (!dash || !anchor) return;
  var style = h("style");
  style.textContent = css + "#teacher-dashboard[data-focus] #teacher-poster-card,#teacher-dashboard[data-page=room] #teacher-poster-card," +
    "#teacher-dashboard[data-page=exam] #teacher-poster-card,#teacher-dashboard[data-page=analytics] #teacher-poster-card," +
    "#teacher-dashboard.has-sidebar[data-poster-menu] #teacher-poster-card{display:none!important}";
  document.head.appendChild(style);

  var card = h("section", "teacher-card"); card.id = "teacher-poster-card";
  var head = h("div", "teacher-card-head"); head.style.marginBottom = "0";
  var left = h("div");
  left.append(h("h2", "text-lg font-bold text-gray-800", "สร้างภาพสรุปบทเรียน"),
    h("p", "mt-1 text-sm text-gray-500", "พิมพ์เนื้อหา เลือกรูปแบบ แล้วบันทึกเป็นรูปภาพหรือ PDF"));
  var go = h("button", "teacher-tool-button", "สร้างภาพ");
  go.type = "button"; go.id = "teacher-poster-open";
  go.addEventListener("click", open);
  head.append(left, go);
  card.appendChild(head);
  anchor.parentNode.insertBefore(card, anchor);

  // เมนูซ้ายถูกสร้างทีหลังโดย teacher-nav.js จึงคอยเติมปุ่มให้
  setInterval(function () {
    var side = document.getElementById("teacher-sidebar");
    if (!side || side.querySelector("#teacher-poster-menu")) return;
    // กลุ่มเมนูหลัก: กลุ่มที่หัวข้อมีคำว่า "หลัก" ถ้าไม่มีใช้กลุ่มแรก
    var groups = Array.from(side.querySelectorAll(".ts-group"));
    var group = groups.find(function (g) { var t = g.querySelector(".ts-group-title"); return t && t.textContent.indexOf("หลัก") >= 0; }) || groups[0] || side;
    var items = group.querySelectorAll(".ts-item");
    if (!items.length) return;
    var last = items[items.length - 1];
    var item = h("button", "ts-item", "สร้างภาพสรุป");
    item.type = "button"; item.id = "teacher-poster-menu";
    item.addEventListener("click", function (e) { e.stopPropagation(); open(); });
    last.parentNode.insertBefore(item, last.nextSibling);
    dash.setAttribute("data-poster-menu", "");
  }, 800);
})();
