// =====================================================
// PDF EXPORT (พิมพ์เป็น PDF ผ่านหน้าต่างพิมพ์ของเบราว์เซอร์ เก็บสีพื้นของช่อง)
// =====================================================
(function () {
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // opts: { title, subtitle, legend:[{bg,fg,text}], headers:[{t, vertical}], rows:[[{t,bg,fg,left}]], landscape, note }
  function buildHtml(opts) {
    const cols = opts.headers.length;
    const fontPt = cols <= 8 ? 10 : cols <= 14 ? 8.5 : cols <= 24 ? 7.5 : 6.5;
    let vHeight = 0;
    opts.headers.forEach(function (h) {
      if (h.vertical) vHeight = Math.max(vHeight, String(h.t).length);
    });
    vHeight = Math.min(70, Math.max(14, vHeight * 1.9 + 4));

    const head = opts.headers.map(function (h) {
      return '<th class="' + (h.vertical ? "v" : "") + '"><span>' + esc(h.t) + "</span></th>";
    }).join("");

    const body = opts.rows.map(function (row) {
      return "<tr>" + row.map(function (c) {
        const style = (c.bg ? "background:" + c.bg + ";" : "") + (c.fg ? "color:" + c.fg + ";" : "");
        return '<td class="' + (c.left ? "l" : "") + '" style="' + style + '">' + esc(c.t) + "</td>";
      }).join("") + "</tr>";
    }).join("");

    const legend = (opts.legend || []).map(function (l) {
      return '<span class="lg"><i style="background:' + l.bg + '"></i>' + esc(l.text) + "</span>";
    }).join("");

    const today = new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });

    return '<!doctype html><html lang="th"><head><meta charset="utf-8"><title>' + esc(opts.title) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Mitr:wght@300;400;500&display=swap" rel="stylesheet">' +
      "<style>" +
      "@page{size:A4 " + (opts.landscape === false ? "portrait" : "landscape") + ";margin:8mm}" +
      "*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
      "body{margin:0;font-family:'Mitr','Sarabun','Noto Sans Thai',Tahoma,sans-serif;font-size:" + fontPt + "pt;color:#111}" +
      "h1{font-size:14pt;margin:0 0 2mm;font-weight:500}.sub{font-size:9pt;color:#444;margin:0 0 2mm}" +
      ".lgs{margin:0 0 3mm}.lg{display:inline-block;margin-right:4mm;font-size:8pt}" +
      ".lg i{display:inline-block;width:3.2mm;height:3.2mm;border:.3pt solid #666;margin-right:1.2mm;vertical-align:-.5mm}" +
      "table{border-collapse:collapse;width:auto;margin:0 auto 0 0}thead{display:table-header-group}tr{break-inside:avoid}" +
      "th:nth-child(1),td:nth-child(1){width:11mm}th:nth-child(2),td:nth-child(2){width:15mm}td.l{min-width:50mm}" +
      "th,td{border:.4pt solid #777;padding:.6mm 1mm;text-align:center;line-height:1.25}" +
      "th{background:#ede9fe;font-weight:500}td.l{text-align:left;white-space:nowrap}" +
      "th.v{padding:1mm .3mm;width:7mm}th.v span{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;height:" + vHeight + "mm;text-align:left}" +
      ".note{margin-top:3mm;font-size:7.5pt;color:#555}.foot{margin-top:2mm;font-size:7.5pt;color:#777}" +
      "</style></head><body>" +
      "<h1>" + esc(opts.title) + "</h1>" +
      '<p class="sub">' + esc(opts.subtitle || "") + " · พิมพ์เมื่อ " + esc(today) + "</p>" +
      '<div class="lgs">' + legend + "</div>" +
      "<table><thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table>" +
      (opts.note ? '<p class="note">' + esc(opts.note) + "</p>" : "") +
      "</body></html>";
  }

  window.__printPdf = function (opts) {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.appendChild(iframe);
    const win = iframe.contentWindow;
    const doc = win.document;
    doc.open();
    doc.write(buildHtml(opts));
    doc.close();

    let printed = false;
    function go() {
      if (printed) return;
      printed = true;
      try {
        win.focus();
        win.print();
      } catch (e) {
        alert("เปิดหน้าต่างพิมพ์ไม่ได้ กรุณาลองใหม่");
      }
      setTimeout(function () { iframe.remove(); }, 120000);
    }
    const fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    fontsReady.then(function () { setTimeout(go, 500); });
    setTimeout(go, 3500);
  };
})();
