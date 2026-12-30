/* more figures: bars (bar model, 28 Nov), venn, pie, angline, tri, rectfig, dicenet, symgrid, spinner, shapeq, sqpat, tilepat (25 Nov) */
function picMore(kind, rest) {
  const arg = rest.join(" "), esc = s => String(s).replace(/_/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.f || 15}" ${o.b ? 'font-weight="700"' : ""} fill="${o.c || "currentColor"}">${esc(s)}</text>`;
  const ink = 'stroke="currentColor" stroke-width="2" fill="none"';
  if (kind === "bars") {   /* bars Mia:1:?+16;Noah:1:?|44_altogether : a bar model. Each row is label:parts:text[:shaded][+extra piece]; after | a note for the whole picture */
    const [rowsS, note] = arg.split("|"), rows = rowsS.split(";").map(r => { const [main, extra] = r.split("+"), [label, parts, text, shaded] = main.split(":"); return { label, parts: +parts || 1, text: text || "", shaded: +shaded || 0, extra }; });
    const lw = 14 + 8.5 * Math.max(...rows.map(r => esc(r.label).length)), units = Math.max(...rows.map(r => r.parts + (r.extra ? 0.7 : 0))), u = Math.min(110, Math.max(30, 200 / units)), h = 36, gap = 12;
    const bw = units * u, top = 4, bot = top + rows.length * (h + gap) - gap, W = lw + bw + (note ? 22 : 6), H = bot + (note ? 30 : 6);
    let g = "";
    rows.forEach((r, i) => {
      const y = top + i * (h + gap); g += T(lw - 8, y + h / 2 + 5, r.label, { a: "end", f: 14, b: 1 });
      for (let k = 0; k < r.parts; k++) g += `<rect x="${lw + k * u}" y="${y}" width="${u}" height="${h}" fill="#1971c2" fill-opacity="${k < r.shaded ? .5 : .13}" stroke="#1971c2" stroke-width="2"/>`;
      if (r.text) g += T(lw + r.parts * u / 2, y + h / 2 + 6, r.text, { f: 16, b: 1 });
      if (r.extra) g += `<rect x="${lw + r.parts * u}" y="${y}" width="${u * .7}" height="${h}" fill="#e8590c" fill-opacity=".2" stroke="#e8590c" stroke-width="2"/>` + T(lw + r.parts * u + u * .35, y + h / 2 + 6, r.extra, { f: 15, b: 1 });
    });
    if (note) g += `<path d="M${lw + bw + 6},${top} h8 v${bot - top} h-8" ${ink}/>` + T(lw + bw / 2, bot + 22, note, { f: 14, b: 1 });
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(340, W)}" role="img" aria-label="Bar model${note ? ": " + esc(note) : ""}">${g}</svg>`;
  }
  if (kind === "pyramid") {   /* pyramid 39;_,_;9,9,12 : a number wall, top row first. _ is an empty brick, ? is the brick asked for */
    const rows = arg.split(";").map(r => r.split(",")), n = rows[rows.length - 1].length, bw = 64, bh = 40, W = n * bw + 8; let g = "";
    rows.forEach((row, i) => { const x0 = 4 + (n - row.length) * bw / 2, y = 4 + i * bh;
      row.forEach((v, k) => { const q = v === "?"; g += `<rect x="${x0 + k * bw}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${q ? "#e8590c" : "#1971c2"}" fill-opacity="${q ? .2 : .1}" stroke="${q ? "#e8590c" : "currentColor"}" stroke-width="2"/>` + (v === "_" ? "" : T(x0 + k * bw + bw / 2, y + bh / 2 + 7, v, { f: 19, b: 1 })); }); });
    return `<svg viewBox="0 0 ${W} ${rows.length * bh + 8}" width="${Math.min(320, W)}" role="img" aria-label="Number wall">${g}</svg>`;
  }
  if (kind === "flow") {   /* flow Is_it_more_than_20?;−_8;×_3 : IN, a question, one step for Yes and one for No, then OUT */
    const [qn, yes, no] = arg.split(";"), W = 320, cx = W / 2; let g = "";
    const box = (x, y, w, h, t, col) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="8" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="2"/>` + T(x, y + h / 2 + 6, t, { f: 16, b: 1 });
    const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="3.5" fill="currentColor"/>`;
    g += box(cx, 4, 90, 34, "IN", "#868e96") + arrow(cx, 38, cx, 58);
    g += `<path d="M${cx},58 L${cx + 120},94 L${cx},130 L${cx - 120},94 Z" fill="#f08c00" fill-opacity=".14" stroke="#f08c00" stroke-width="2"/>` + T(cx, 100, qn, { f: 15, b: 1 });
    g += `<path d="M${cx - 120},94 H${cx - 135} V160" ${ink}/><path d="M${cx + 120},94 H${cx + 135} V160" ${ink}/>` + T(cx - 138, 86, "Yes", { f: 13, b: 1, a: "end" }) + T(cx + 138, 86, "No", { f: 13, b: 1, a: "start" });
    g += box(cx - 90, 160, 120, 40, yes, "#1971c2") + box(cx + 90, 160, 120, 40, no, "#2f9e44");
    g += `<path d="M${cx - 90},200 V226 H${cx - 45}" ${ink}/><path d="M${cx + 90},200 V226 H${cx + 45}" ${ink}/>` + box(cx, 209, 90, 34, "OUT", "#868e96");
    return `<svg viewBox="0 0 ${W} 250" width="320" role="img" aria-label="Flowchart: ${esc(qn)} Yes: ${esc(yes)}. No: ${esc(no)}.">${g}</svg>`;
  }
  if (kind === "trisides") {   /* trisides x;x_+_4;2x : a triangle with a label on each side (left, right, bottom). Not to scale */
    const [l, r2, b] = arg.split(";");
    return `<svg viewBox="0 0 300 190" width="300" role="img" aria-label="Triangle with sides ${esc(l)}, ${esc(r2)} and ${esc(b)}"><path d="M60,150 L250,150 L120,25 Z" fill="#1971c2" fill-opacity=".1" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>${T(72, 82, l, { f: 17, b: 1, a: "end" })}${T(198, 80, r2, { f: 17, b: 1, a: "start" })}${T(155, 174, b, { f: 17, b: 1 })}${T(292, 186, "not to scale", { f: 11, a: "end" })}</svg>`;
  }
  if (kind === "ruler") {   /* ruler 12 1,4 6,11 : a ruler in cm with circles standing on it; each circle is from,to */
    const n = +rest[0], cs = rest.slice(1).map(c => c.split(",").map(Number)), u = 300 / n, x0 = 12, big = Math.max(...cs.map(c => c[1] - c[0])) * u, y = big + 8; let g = "";
    cs.forEach(([a, b], i) => { const rad = (b - a) * u / 2; g += `<circle cx="${x0 + (a + b) / 2 * u}" cy="${y - rad}" r="${rad}" fill="${["#1971c2", "#e8590c", "#2f9e44"][i % 3]}" fill-opacity=".18" stroke="${["#1971c2", "#e8590c", "#2f9e44"][i % 3]}" stroke-width="2"/>`;
      g += `<line x1="${x0 + a * u}" y1="${y - rad}" x2="${x0 + a * u}" y2="${y}" stroke="currentColor" stroke-dasharray="3 3"/><line x1="${x0 + b * u}" y1="${y - rad}" x2="${x0 + b * u}" y2="${y}" stroke="currentColor" stroke-dasharray="3 3"/>`; });
    g += `<rect x="${x0 - 8}" y="${y}" width="${n * u + 16}" height="34" rx="4" fill="#f1c40f" fill-opacity=".25" stroke="currentColor" stroke-width="1.5"/>`;
    for (let k = 0; k <= n; k++) g += `<line x1="${x0 + k * u}" y1="${y}" x2="${x0 + k * u}" y2="${y + 10}" stroke="currentColor" stroke-width="1.5"/>` + T(x0 + k * u, y + 25, k, { f: n > 14 ? 10 : 12 }) + (k < n ? `<line x1="${x0 + (k + .5) * u}" y1="${y}" x2="${x0 + (k + .5) * u}" y2="${y + 6}" stroke="currentColor"/>` : "");
    return `<svg viewBox="0 0 ${n * u + 24} ${y + 40}" width="324" role="img" aria-label="Circles standing on a ruler marked in centimetres">${g}${T(n * u + 20, y + 38, "cm", { f: 10, a: "end" })}</svg>`;
  }
  if (kind === "border") {   /* border 1,2,3 : square patterns of light tiles with a dark border; pattern k has k × k light tiles */
    const ks = arg.split(",").map(Number), u = 15; let x = 6, g = "", H = (Math.max(...ks) + 2) * u + 30;
    ks.forEach((k, i) => { const m = k + 2, y0 = H - 24 - m * u;
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const edge = a === 0 || b === 0 || a === m - 1 || b === m - 1; g += `<rect x="${x + a * u}" y="${y0 + b * u}" width="${u}" height="${u}" fill="${edge ? "#343a40" : "#fff"}" stroke="#868e96" stroke-width="1"/>`; }
      g += T(x + m * u / 2, H - 6, "Pattern " + (i + 1), { f: 12, b: 1 }); x += m * u + 22; });
    return `<svg viewBox="0 0 ${x - 14} ${H}" width="${Math.min(330, x - 14)}" role="img" aria-label="Three square tile patterns, each with a dark border">${g}</svg>`;
  }
  if (kind === "cubes") {   /* cubes 0,0,0;1,0,0;1,1,0;1,0,1 : unit cubes at x,y,z (z is up), drawn in 3D */
    const cs = arg.split(";").map(c => c.split(",").map(Number)), u = 30, px = (x, y, z) => [(x - y) * u * .87, (x + y) * u * .5 - z * u];
    const pts = cs.flatMap(([x, y, z]) => [px(x, y, z + 1), px(x + 1, y, z + 1), px(x + 1, y + 1, z + 1), px(x, y + 1, z + 1), px(x + 1, y, z), px(x + 1, y + 1, z), px(x, y + 1, z)]);
    const minx = Math.min(...pts.map(p => p[0])), maxx = Math.max(...pts.map(p => p[0])), miny = Math.min(...pts.map(p => p[1])), maxy = Math.max(...pts.map(p => p[1]));
    const P = (x, y, z) => { const [a, b] = px(x, y, z); return (a - minx + 6).toFixed(1) + "," + (b - miny + 6).toFixed(1); }, poly = (ps, f) => `<polygon points="${ps.join(" ")}" fill="${f}" stroke="#16303a" stroke-width="1.6" stroke-linejoin="round"/>`;
    let g = "";
    cs.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]) || a[2] - b[2]).forEach(([x, y, z]) => {
      g += poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], "#a5d8ff") + poly([P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x + 1, y, z)], "#4dabf7") + poly([P(x, y + 1, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x, y + 1, z)], "#1c7ed6"); });
    return `<svg viewBox="0 0 ${(maxx - minx + 12).toFixed(0)} ${(maxy - miny + 12).toFixed(0)}" width="${Math.min(300, (maxx - minx + 12) * 1.2).toFixed(0)}" role="img" aria-label="A shape made of ${cs.length} cubes glued together">${g}</svg>`;
  }
  if (kind === "net") {   /* net 1,0,A;0,1,B;1,1,C*;2,1,D;3,1,E;1,2,F : squares of a net at column,row with a letter; * shades the square */
    const cs = arg.split(";").map(c => c.split(",")), u = 46, W = (Math.max(...cs.map(c => +c[0])) + 1) * u + 8, H = (Math.max(...cs.map(c => +c[1])) + 1) * u + 8; let g = "";
    cs.forEach(([x, y, l]) => { const sh = l.endsWith("*"), t = l.replace("*", ""); g += `<rect x="${4 + x * u}" y="${4 + y * u}" width="${u}" height="${u}" fill="${sh ? "#f08c00" : "#1971c2"}" fill-opacity="${sh ? .45 : .1}" stroke="currentColor" stroke-width="2"/>` + T(4 + x * u + u / 2, 4 + y * u + u / 2 + 7, t, { f: 19, b: 1 }); });
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(300, W)}" role="img" aria-label="Net of a cube with a letter on each square">${g}</svg>`;
  }
  if (kind === "linegraph") {   /* linegraph Title;Mon=62,Tue=66,...;60;72;2;$ : a line graph. After the points: lowest value on the axis, highest, step, unit put before each number */
    const [title, data, lo, hi, step, unit] = arg.split(";"), pts = data.split(",").map(x => { const [l, v] = x.split("="); return [l, +v]; }), ox = 46, oy = 176, W = 250, H = 150, n = pts.length;
    const X = i => ox + 14 + i * (W - 28) / (n - 1), Y = v => oy - (v - lo) / (hi - lo) * H; let g = T(ox + W / 2, 14, title, { f: 13, b: 1 });
    for (let v = +lo; v <= +hi + 1e-9; v += +step) g += `<line x1="${ox}" y1="${Y(v)}" x2="${ox + W}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".18"/>` + T(ox - 6, Y(v) + 4, (unit || "") + (+v.toFixed(2)), { f: 11, a: "end" });
    pts.forEach(([l], i) => { g += `<line x1="${X(i)}" y1="${oy}" x2="${X(i)}" y2="${oy - H}" stroke="currentColor" stroke-opacity=".12"/>` + T(X(i), oy + 16, l, { f: 12 }); });
    g += `<polyline points="${pts.map(([, v], i) => X(i) + "," + Y(v)).join(" ")}" fill="none" stroke="#1971c2" stroke-width="2.5"/>` + pts.map(([, v], i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#1971c2"/>`).join("");
    return `<svg viewBox="0 0 310 200" width="320" role="img" aria-label="Line graph: ${esc(title)}">${g}<line x1="${ox}" y1="${oy}" x2="${ox + W}" y2="${oy}" ${ink}/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - H}" ${ink}/></svg>`;
  }
  if (kind === "machine") {   /* machine ×6;−20;in=8;out=? : a number machine with one box per step */
    const parts = arg.split(";"), steps = parts.filter(x => !/^(in|out)=/.test(x)), get = k => (parts.find(x => x.startsWith(k + "=")) || "").slice(k.length + 1);
    const vin = get("in"), vout = get("out"), bw = 74, gap = 26, n = steps.length, ends = 56, W = ends * 2 + n * bw + (n + 1) * gap, y = 34, h = 52;
    const cols = ["#1971c2", "#e8590c", "#2f9e44", "#9c36b5"];
    const arrow = x => `<line x1="${x}" y1="${y + h / 2}" x2="${x + gap - 6}" y2="${y + h / 2}" stroke="currentColor" stroke-width="2.5"/><path d="M${x + gap - 8},${y + h / 2 - 6} L${x + gap},${y + h / 2} L${x + gap - 8},${y + h / 2 + 6} Z" fill="currentColor"/>`;
    const end = (x, lab, v) => `<rect x="${x}" y="${y + 4}" width="${ends}" height="${h - 8}" rx="22" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="${v ? "0" : "5 4"}"/>${T(x + ends / 2, y - 4, lab, { f: 12, b: 1 })}${T(x + ends / 2, y + h / 2 + 7, v || "", { f: 19, b: 1 })}`;
    let x = 0, g = end(x, "IN", vin); x += ends;
    steps.forEach((st, i) => { g += arrow(x); x += gap; g += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="8" fill="${cols[i % 4]}" fill-opacity=".14" stroke="${cols[i % 4]}" stroke-width="2.5"/>` + T(x + bw / 2, y + h / 2 + 8, st, { f: 21, b: 1, c: cols[i % 4] }); x += bw; });
    g += arrow(x); x += gap; g += end(x, "OUT", vout);
    return `<svg viewBox="-2 0 ${W + 4} ${y + h + 12}" width="${Math.min(340, W + 4)}" role="img" aria-label="Number machine: ${esc(steps.join(", then "))}">${g}</svg>`;
  }
  if (kind === "journeys") {   /* journeys Name,start,end,km;Name,start,end,km : two steady journeys on one distance–time graph */
    const js = arg.split(";").map(j => { const [n, t0, t1, d] = j.split(","); const mm = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; }; return { n, a: mm(t0), b: mm(t1), d: +d }; });
    const a = Math.floor(Math.min(...js.map(j => j.a)) / 60) * 60, b = Math.ceil(Math.max(...js.map(j => j.b)) / 60) * 60, D = Math.max(...js.map(j => j.d));
    const W = 250, H = 160, ox = 52, oy = 190, ystep = [1, 2, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 30].find(k => D / k <= 8 && D % k === 0) || D / 4;   /* 22 Dec: more numbers up the side */
    const X = m => ox + (m - a) / (b - a) * W, Y = d => oy - d / D * H, cols = ["#1971c2", "#e8590c"];
    let g = "";
    for (let m = a; m <= b; m += 15) { const x = X(m).toFixed(1); g += `<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy - H}" stroke="currentColor" stroke-opacity="${m % 60 ? .08 : .2}"/>` + (m % 60 ? "" : T(x, oy + 18, String(m / 60).padStart(2, "0") + ":00", { f: 12 })); }
    for (let d = 0; d <= D + 0.001; d += ystep) { const y = Y(d).toFixed(1); g += `<line x1="${ox}" y1="${y}" x2="${ox + W}" y2="${y}" stroke="currentColor" stroke-opacity=".15"/>` + T(ox - 6, +y + 4, String(Math.round(d)), { f: 12, a: "end" }); }
    /* 22 Dec (owner): "make clearer where motorist and where cyclist": a key above the graph, each name beside a line of its colour */
    const lines = js.map((j, i) => `<line x1="${X(j.a)}" y1="${Y(0)}" x2="${X(j.b)}" y2="${Y(j.d)}" stroke="${cols[i]}" stroke-width="3"/>` + `<line x1="${ox + 4 + i * 128}" y1="12" x2="${ox + 34 + i * 128}" y2="12" stroke="${cols[i]}" stroke-width="4"/>` + T(ox + 40 + i * 128, 17, j.n, { f: 14, b: 1, a: "start", c: cols[i] })).join("");
    /* 25 Dec (owner): "make it clearer which line represents what": each name is also written beside its own line, on the side away from the other line */
    const tAt = (j, d) => j.a + d / j.d * (j.b - j.a);
    const names = js.map((j, i) => { const o = js[1 - i], wd = j.n.length * 7.6; let best = null;
      [.3, .7, .15, .85, .5].forEach(f => { const d = j.d * f, x = X(tAt(j, d)), xo = o ? X(tAt(o, Math.min(d, o.d))) : x + 99, left = x < xo || (x === xo && i === 0), gap = Math.abs(x - xo);
        if (left ? x - 8 - wd < ox + 2 : x + 8 + wd > ox + W) return;
        if (!best || gap > best.gap) best = { gap, x, y: Y(d), left }; });
      return best ? T(best.x + (best.left ? -8 : 8), best.y + (best.left ? -6 : 16), j.n, { f: 13, b: 1, a: best.left ? "end" : "start", c: cols[i] }) : ""; }).join("");
    return `<svg viewBox="0 0 320 236" width="320" role="img" aria-label="Distance–time graph">${g}<line x1="${ox}" y1="${oy}" x2="${ox + W}" y2="${oy}" ${ink}/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - H}" ${ink}/>${lines}${names}${T(ox + W / 2, 232, "Time", { f: 12, b: 1 })}${T(12, oy - H / 2, "km", { f: 12, b: 1 })}</svg>`;
  }
  if (kind === "target") {   /* target zones 5,7,10 : three scoring areas. zones and rings are circles one inside the other (smallest score outside); hoops are three hoops side by side */
    const style = rest[0], nums = (rest[1] || "").split(",");
    if (style === "hoops") {
      const g = nums.map((v, i) => `<circle cx="${56 + i * 104}" cy="52" r="44" fill="#1971c2" fill-opacity=".1" stroke="#1971c2" stroke-width="5"/>` + T(56 + i * 104, 61, v, { f: 26, b: 1 })).join("");
      return `<svg viewBox="0 0 320 104" width="320" role="img" aria-label="Three hoops worth ${esc(nums.join(", "))} points">${g}</svg>`;
    }
    const s = nums.slice().sort((x, y) => x - y), c = 112, R = [106, 72, 38], fills = [".08", ".2", ".38"];
    const g = R.map((r, i) => `<circle cx="${c}" cy="${c}" r="${r}" fill="#1971c2" fill-opacity="${fills[i]}" stroke="currentColor" stroke-width="2"/>`).join("") + T(c, c - 82, s[0], { f: 22, b: 1 }) + T(c, c - 48, s[1], { f: 22, b: 1 }) + T(c, c + 8, s[2], { f: 24, b: 1 });
    return `<svg viewBox="0 0 224 224" width="224" role="img" aria-label="A target with three ${esc(style)} worth ${esc(s.join(", "))} points">${g}</svg>`;
  }
  if (kind === "plan") {   /* plan campsite;2;Path=3.5;Lawn=6x3;Fence : a simple plan with a scale. A length on the plan is written beside each thing; the last thing has no length (it is asked for) */
    const [place, k, feat, lawn, asked] = arg.split(";"), [fn, fl] = (feat || "").split("="), [ln, ld] = (lawn || "").split("="), [L, Wd] = (ld || "").split("x").map(Number);
    const cap = t => esc(t).replace(/^./, ch => ch.toUpperCase()), green = "#2b8a3e", lw = 130, lh = Math.max(44, Math.min(84, Math.round(lw * (Wd || 1) / (L || 2)))), lx = 26, ly = 56;
    let g = `<rect x="6" y="6" width="308" height="166" rx="6" fill="#1971c2" fill-opacity=".05" stroke="currentColor" stroke-width="2"/>` + T(16, 26, "Plan of the " + esc(place), { f: 13, b: 1, a: "start" });
    if (ld) g += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="${green}" fill-opacity=".18" stroke="${green}" stroke-width="2"/>` + T(lx + lw / 2, ly + lh / 2 + 5, cap(ln), { f: 14, b: 1 }) + T(lx + lw / 2, ly + lh + 16, L + " cm", { f: 13 }) + T(lx + lw + 6, ly + lh / 2 + 5, Wd + " cm", { f: 13, a: "start" });
    const bar = (y, name, len, dash) => `<line x1="208" y1="${y}" x2="298" y2="${y}" stroke="currentColor" stroke-width="4" ${dash ? 'stroke-dasharray="7 5"' : ""}/><line x1="208" y1="${y - 6}" x2="208" y2="${y + 6}" stroke="currentColor" stroke-width="2"/><line x1="298" y1="${y - 6}" x2="298" y2="${y + 6}" stroke="currentColor" stroke-width="2"/>` + T(253, y - 10, cap(name), { f: 14, b: 1 }) + (len ? T(253, y + 20, len + " cm", { f: 13 }) : "");
    if (fn) g += bar(64, fn, fl);
    if (asked) g += bar(126, asked, "", 1);
    g += `<line x1="16" y1="196" x2="54" y2="196" stroke="currentColor" stroke-width="3"/><line x1="16" y1="189" x2="16" y2="203" stroke="currentColor" stroke-width="2"/><line x1="54" y1="189" x2="54" y2="203" stroke="currentColor" stroke-width="2"/>` + T(35, 218, "1 cm", { f: 12 }) + T(66, 201, "1 cm on the plan stands for " + esc(k) + " m", { f: 14, b: 1, a: "start" });
    return `<svg viewBox="0 0 320 226" width="320" role="img" aria-label="A plan of the ${esc(place)}. 1 cm stands for ${esc(k)} m">${g}</svg>`;
  }
  if (kind === "travel") {   /* travel start end distance: a distance–time graph with a steady speed */
    const [t0, t1, dist] = rest, D = +dist, mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; }, a = mins(t0), b = mins(t1);
    const W = 250, H = 160, ox = 52, oy = 190, half = (b - a) / 30, ystep = [10, 20, 24, 25, 30, 40, 50, 60, 100].find(k => D / k <= 6 && D % k === 0) || D / 4;
    const X = m => ox + (m - a) / (b - a) * W, Y = d => oy - d / D * H, hhmm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    let g = "";
    for (let i = 0; i <= half; i++) { const m = a + i * 30, x = X(m).toFixed(1); g += `<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy - H}" stroke="currentColor" stroke-opacity=".15"/>` + T(x, oy + 18, hhmm(m), { f: 12 }); }
    for (let d = 0; d <= D + 0.001; d += ystep) { const y = Y(d).toFixed(1); g += `<line x1="${ox}" y1="${y}" x2="${ox + W}" y2="${y}" stroke="currentColor" stroke-opacity=".15"/>` + T(ox - 6, +y + 4, String(Math.round(d)), { f: 12, a: "end" }); }
    return `<svg viewBox="0 0 320 236" width="320" role="img" aria-label="Distance–time graph">${g}<line x1="${ox}" y1="${oy}" x2="${ox + W}" y2="${oy}" ${ink}/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - H}" ${ink}/>
      <line x1="${X(a)}" y1="${Y(0)}" x2="${X(b)}" y2="${Y(D)}" stroke="#1971c2" stroke-width="3"/>${T(ox + W / 2, 232, "Time", { f: 12, b: 1 })}${T(12, oy - H / 2, "km", { f: 12, b: 1 })}</svg>`;
  }
  if (kind === "gtri") {   /* gtri 2,1;5,1;5,3 : a triangle on a grid of 1 cm squares, corners on the grid points */
    const pts = arg.split(";").map(p => p.split(",").map(Number)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1, cols = Math.max(...xs) - x0 + 1, rows = Math.max(...ys) - y0 + 1, S = Math.min(34, 300 / cols), W = cols * S + 8, H = rows * S + 8; let g = "";
    for (let i = 0; i <= cols; i++) g += `<line x1="${4 + i * S}" y1="4" x2="${4 + i * S}" y2="${4 + rows * S}" stroke="currentColor" stroke-opacity=".4" stroke-width="1"/>`;
    for (let j = 0; j <= rows; j++) g += `<line x1="4" y1="${4 + j * S}" x2="${4 + cols * S}" y2="${4 + j * S}" stroke="currentColor" stroke-opacity=".4" stroke-width="1"/>`;
    const poly = pts.map(([x, y]) => (4 + (x - x0) * S).toFixed(1) + "," + (4 + (rows - (y - y0)) * S).toFixed(1)).join(" ");
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(320, W)}" style="max-width:100%" role="img" aria-label="A triangle drawn on a grid of squares">${g}<polygon points="${poly}" fill="#4c6ef5" fill-opacity=".35" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }
  if (kind === "boxf") {   /* boxf 8 cm : a box with its top, front and side named and its length marked (not to scale) */
    const [L, u] = rest;
    return `<svg viewBox="0 0 320 210" width="320" style="max-width:100%" role="img" aria-label="A box ${L} ${u} long. Its top, its front and its side are named."><polygon points="40,80 220,80 270,40 90,40" fill="#4c6ef5" fill-opacity=".1" stroke="currentColor" stroke-width="2"/><polygon points="220,80 270,40 270,130 220,170" fill="#4c6ef5" fill-opacity=".22" stroke="currentColor" stroke-width="2"/><rect x="40" y="80" width="180" height="90" ${ink}/>
      ${T(155, 66, "Top", { f: 15, b: 1 })}${T(130, 131, "Front", { f: 15, b: 1 })}${T(245, 110, "Side", { f: 13, b: 1 })}${T(130, 190, L + " " + u, { b: 1 })}${T(160, 206, "Not to scale", { f: 12 })}</svg>`;
  }
  if (kind === "lshape") {   /* lshape bottom left top lowerRight unit: an L with right angles, four sides labelled */
    const [b, l, t, r, u] = rest, B = +b, L = +l, Tt = +t, R = +r, k = Math.min(220 / B, 150 / L), ox = 50, oy = 175;
    const X = v => (ox + v * k).toFixed(1), Y = v => (oy - v * k).toFixed(1);
    const pts = [[0, 0], [B, 0], [B, R], [Tt, R], [Tt, L], [0, L]].map(([x, y]) => X(x) + "," + Y(y)).join(" ");
    return `<svg viewBox="0 0 320 210" width="320" role="img" aria-label="L-shape"><polygon points="${pts}" ${ink} fill="#4c6ef5" fill-opacity=".1"/>
      ${T(X(B / 2), +Y(0) + 22, b + " " + u, { b: 1 })}${T(+X(0) - 8, Y(L / 2), l + " " + u, { a: "end", b: 1 })}${T(X(Tt / 2), +Y(L) - 8, t + " " + u, { b: 1 })}${T(+X(B) + 8, Y(R / 2), r + " " + u, { a: "start", b: 1 })}</svg>`;
  }
  /* ---- 21 Dec: more kinds of picture for the papers ---- */
  if (kind === "pictogram") {   /* pictogram Books read;Mon=3.5,Tue=2,Wed=4;4;books : one circle stands for the key number, a half circle for half of it */
    const [title, data, key, noun] = arg.split(";"), rows = data.split(",").map(x => x.split("=")), maxN = Math.max(...rows.map(r => +r[1])), lw = 16 + 8.5 * Math.max(...rows.map(r => esc(r[0]).length));
    const S = 30, W = Math.max(300, lw + Math.ceil(maxN) * S + 16), top = 34, H = top + rows.length * 36 + 40; let g = T(W / 2, 20, title, { f: 15, b: 1 });
    rows.forEach(([l, v], i) => { const y = top + i * 36; g += T(lw - 8, y + 22, l, { a: "end", f: 14, b: 1 }) + `<line x1="${lw}" y1="${y}" x2="${lw}" y2="${y + 36}" stroke="currentColor" stroke-width="1.5"/>`;
      const full = Math.floor(+v), half = +v - full > 0;
      for (let k = 0; k < full; k++) g += `<circle cx="${lw + 20 + k * S}" cy="${y + 18}" r="11" fill="#4c6ef5" fill-opacity=".55" stroke="currentColor" stroke-width="1.5"/>`;
      if (half) { const cx = lw + 20 + full * S; g += `<path d="M${cx},${y + 7} A11,11 0 0 0 ${cx},${y + 29} Z" fill="#4c6ef5" fill-opacity=".55" stroke="currentColor" stroke-width="1.5"/>`; } });
    const ky = top + rows.length * 36 + 22;
    g += `<line x1="${lw}" y1="${top + rows.length * 36}" x2="${W - 6}" y2="${top + rows.length * 36}" stroke="currentColor" stroke-width="1.5"/><circle cx="${lw + 20}" cy="${ky}" r="11" fill="#4c6ef5" fill-opacity=".55" stroke="currentColor" stroke-width="1.5"/>` + T(lw + 38, ky + 5, `= ${key} ${noun}`, { a: "start", f: 14, b: 1 });
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(340, W)}" style="max-width:100%" role="img" aria-label="Pictogram: ${esc(title)}">${g}</svg>`;
  }
  if (kind === "scale") {   /* scale 0 5 1 10 3.4 kg : a scale from 0 to 5 numbered in 1s, each gap cut into 10 small steps, with an arrow at 3.4 */
    const lo = +rest[0], hi = +rest[1], major = +rest[2], minor = +rest[3], val = +rest[4], unit = rest[5] || "", x0 = 24, x1 = 316, y = 78, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
    let g = `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" stroke-width="2.5"/>`; const nMaj = Math.round((hi - lo) / major);
    for (let i = 0; i <= nMaj; i++) { const v = lo + i * major, x = X(v); g += `<line x1="${x}" y1="${y - 16}" x2="${x}" y2="${y}" stroke="currentColor" stroke-width="2.5"/>` + T(x, y + 20, String(+v.toFixed(3)).replace("-", "−"), { f: 14, b: 1 });
      if (i < nMaj) for (let k = 1; k < minor; k++) { const xm = X(v + k * major / minor), mid = minor % 2 === 0 && k === minor / 2; g += `<line x1="${xm}" y1="${y - (mid ? 12 : 8)}" x2="${xm}" y2="${y}" stroke="currentColor" stroke-width="1.3"/>`; } }
    const xv = X(val); g += `<path d="M${xv},${y - 20} l-8,-18 h16 Z" fill="#e03131" stroke="#e03131" stroke-width="1.5"/><line x1="${xv}" y1="${y - 54}" x2="${xv}" y2="${y - 36}" stroke="#e03131" stroke-width="3"/>`;
    if (unit) g += T(x1, y + 40, esc(unit), { a: "end", f: 13 });
    return `<svg viewBox="0 0 340 124" width="340" style="max-width:100%" role="img" aria-label="A scale from ${lo} to ${hi} ${esc(unit)} with an arrow">${g}</svg>`;
  }
  if (kind === "chart2") {   /* chart2 Title;Boys,Girls;Mon=3:5,Tue=4:2;1 : a bar chart with two bars for each label */
    const [title, names, data, stepS] = arg.split(";"), [nA, nB] = names.split(","), rows = data.split(",").map(x => { const [l, v] = x.split("="), [a, b] = v.split(":").map(Number); return [l, a, b]; }), step = +stepS || 1;
    const max = Math.max(...rows.map(r => Math.max(r[1], r[2]))), topV = Math.ceil(max / step) * step, W = 340, L = 40, B = 196, Tp = 52, gw = (W - L - 10) / rows.length, Y = v => B - v / topV * (B - Tp);
    let g = T(W / 2, 16, title, { f: 15, b: 1 }) + `<rect x="${L + 6}" y="26" width="14" height="14" fill="#4c6ef5" fill-opacity=".6" stroke="currentColor"/>` + T(L + 26, 38, nA, { a: "start", f: 13 }) + `<rect x="${L + 126}" y="26" width="14" height="14" fill="#f08c00" fill-opacity=".6" stroke="currentColor"/>` + T(L + 146, 38, nB, { a: "start", f: 13 });
    for (let v = 0; v <= topV + 1e-9; v += step) g += `<line x1="${L}" y1="${Y(v)}" x2="${W - 6}" y2="${Y(v)}" stroke="currentColor" stroke-opacity="${v ? .25 : 1}" stroke-width="${v ? 1 : 2}"/>` + T(L - 6, Y(v) + 5, String(+v.toFixed(2)), { a: "end", f: 12 });
    rows.forEach(([l, a, b], i) => { const x = L + i * gw + gw * .14, bw = gw * .36;
      g += `<rect x="${x}" y="${Y(a)}" width="${bw}" height="${B - Y(a)}" fill="#4c6ef5" fill-opacity=".6" stroke="currentColor" stroke-width="1.5"/><rect x="${x + bw}" y="${Y(b)}" width="${bw}" height="${B - Y(b)}" fill="#f08c00" fill-opacity=".6" stroke="currentColor" stroke-width="1.5"/>` + T(x + bw, B + 17, l, { f: 13, b: 1 }); });
    g += `<line x1="${L}" y1="${Tp - 4}" x2="${L}" y2="${B}" stroke="currentColor" stroke-width="2"/>`;
    return `<svg viewBox="0 0 ${W} ${B + 26}" width="340" style="max-width:100%" role="img" aria-label="Bar chart: ${esc(title)}">${g}</svg>`;
  }
  if (kind === "gshape") {   /* gshape 8 6 1,1;2,1;2,2 : a shape made of shaded squares on a grid of 1 cm squares */
    const cols = +rest[0], rows = +rest[1], on = new Set((rest[2] || "").split(";")), S = Math.min(34, 300 / cols), W = cols * S + 8, H = rows * S + 8; let g = "";
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g += `<rect x="${4 + x * S}" y="${4 + y * S}" width="${S}" height="${S}" stroke="currentColor" stroke-opacity=".45" stroke-width="1" fill="${on.has(x + "," + y) ? "#4c6ef5" : "none"}" fill-opacity=".45"/>`;
    on.forEach(c => { const [x, y] = c.split(",").map(Number), e = (dx, dy) => !on.has((x + dx) + "," + (y + dy)), X0 = 4 + x * S, Y0 = 4 + y * S, ln = (a, b, c2, d) => `<line x1="${a}" y1="${b}" x2="${c2}" y2="${d}" stroke="currentColor" stroke-width="2.5"/>`;
      if (e(0, -1)) g += ln(X0, Y0, X0 + S, Y0); if (e(0, 1)) g += ln(X0, Y0 + S, X0 + S, Y0 + S); if (e(-1, 0)) g += ln(X0, Y0, X0, Y0 + S); if (e(1, 0)) g += ln(X0 + S, Y0, X0 + S, Y0 + S); });
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(320, W)}" style="max-width:100%" role="img" aria-label="A shaded shape on a grid of squares">${g}</svg>`;
  }
  if (kind === "angpoint") {   /* angpoint 120°,95°,x : angles round a point; angles without ° share what is left of 360° */
    const labs = arg.split(","), known = labs.filter(l => /°/.test(l)).reduce((a, l) => a + parseFloat(l), 0), wt = l => parseInt(l) || 1, unk = labs.filter(l => !/°/.test(l)).reduce((a, l) => a + wt(l), 0), ds = labs.map(l => /°/.test(l) ? parseFloat(l) : (360 - known) * wt(l) / Math.max(1, unk));   /* 2x is drawn twice as wide as x */
    const cols = ["#e03131", "#1971c2", "#2f9e44", "#e8590c", "#9c36b5"], ox = 160, oy = 120, R = 104; let acc = -90, g = "", txt = "";
    ds.forEach((d, i) => { const a0 = acc * Math.PI / 180, a1 = (acc + d) * Math.PI / 180, m = (a0 + a1) / 2, r0 = 34 + 5 * (i % 2), P = (a, rr) => [ox + rr * Math.cos(a), oy + rr * Math.sin(a)], [x0, y0] = P(a0, r0), [x1, y1] = P(a1, r0), [ex, ey] = P(a0, R), [lx, ly] = P(m, r0 + 30);
      g += `<path d="M${ox},${oy} L${x0},${y0} A${r0},${r0} 0 ${d > 180 ? 1 : 0} 1 ${x1},${y1} Z" fill="${cols[i % 5]}" fill-opacity=".2" stroke="${cols[i % 5]}" stroke-width="2.5"/><line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="currentColor" stroke-width="2.5"/>`;
      txt += T(lx, ly + 6, labs[i], { f: 18, b: 1, c: cols[i % 5] }); acc += d; });
    return `<svg viewBox="0 0 320 240" width="320" style="max-width:100%" role="img" aria-label="Angles round a point: ${esc(labs.join(", "))}">${g}<circle cx="${ox}" cy="${oy}" r="4" fill="currentColor"/>${txt}</svg>`;
  }
  if (kind === "balance") {   /* balance x,x,x,4|x,16;kg : scales that balance. x is a box of unknown weight, a number is a weight */
    const [sides, unit] = arg.split(";"), [Ls, Rs] = sides.split("|").map(s => s.split(",")), S = Math.min(30, Math.floor(150 / Math.max(Ls.length, Rs.length)) - 4), gap = 4;   /* many items: smaller boxes, so the pans never overlap */
    const pan = (items, cx) => { const w = items.length * (S + gap) - gap, x0 = cx - w / 2; let g = `<path d="M${cx - 74},96 L${cx + 74},96 L${cx + 60},108 L${cx - 60},108 Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/>`;
      items.forEach((it, i) => { const x = x0 + i * (S + gap);
        g += it === "x" ? `<rect x="${x}" y="${96 - S}" width="${S}" height="${S}" rx="3" fill="#f08c00" fill-opacity=".45" stroke="currentColor" stroke-width="1.8"/>` + T(x + S / 2, 96 - S / 2 + 6, "?", { f: Math.min(17, S * .6), b: 1 })
          : `<path d="M${x + 5},${96 - S + 6} h${S - 10} l5,${S - 6} h${-S} Z" fill="#4c6ef5" fill-opacity=".35" stroke="currentColor" stroke-width="1.8"/>` + T(x + S / 2, 96 - 7, it, { f: Math.min(it.length > 2 ? 11 : 13, S * .45), b: 1 }); });
      return g; };
    return `<svg viewBox="0 0 340 170" width="340" style="max-width:100%" role="img" aria-label="Balanced scales">${pan(Ls, 90)}${pan(Rs, 250)}
      <line x1="90" y1="108" x2="90" y2="122" stroke="currentColor" stroke-width="2.5"/><line x1="250" y1="108" x2="250" y2="122" stroke="currentColor" stroke-width="2.5"/><line x1="86" y1="122" x2="254" y2="122" stroke="currentColor" stroke-width="4"/>
      <path d="M170,122 L150,160 L190,160 Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/>${unit ? T(170, 20, "weights in " + unit, { f: 13 }) : ""}</svg>`;
  }
  if (kind === "calendar") {   /* calendar March 31 6 : a month, its number of days, and the column of the 1st (0 = Monday ... 6 = Sunday) */
    const name = rest[0], days = +rest[1], first = +rest[2], S = 42, W = 7 * S + 8, rowsN = Math.ceil((first + days) / 7), H = 62 + rowsN * 32;
    let g = T(W / 2, 20, name, { f: 16, b: 1 }); ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d, i) => { g += T(4 + i * S + S / 2, 46, d, { f: 13, b: 1 }); });
    for (let d = 1; d <= days; d++) { const k = first + d - 1, cx = 4 + (k % 7) * S, cy = 56 + Math.floor(k / 7) * 32; g += `<rect x="${cx}" y="${cy}" width="${S}" height="32" fill="none" stroke="currentColor" stroke-opacity=".4"/>` + T(cx + S / 2, cy + 21, String(d), { f: 14 }); }
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(320, W)}" style="max-width:100%" role="img" aria-label="Calendar for ${esc(name)}">${g}</svg>`;
  }
  if (kind === "venn") {
    const [la, lb, a, both, b, nei] = arg.split(";");
    return `<svg viewBox="0 0 320 190" width="320" role="img" aria-label="Venn diagram"><rect x="4" y="4" width="312" height="182" rx="6" ${ink} stroke-width="1.5"/>
      <circle cx="120" cy="100" r="62" ${ink} fill="#4c6ef5" fill-opacity=".12"/><circle cx="200" cy="100" r="62" ${ink} fill="#f08c00" fill-opacity=".12"/>
      ${T(92, 24, la, { a: "middle", f: 14, b: 1 })}${T(228, 24, lb, { f: 14, b: 1 })}${T(90, 106, a, { f: 20, b: 1 })}${T(160, 106, both, { f: 20, b: 1 })}${T(230, 106, b, { f: 20, b: 1 })}${T(292, 176, nei, { f: 18, b: 1 })}</svg>`;
  }
  if (kind === "pie") {
    const pct = /%/.test(arg), items = arg.split(",").map(x => { const i = x.lastIndexOf("="), v = x.slice(i + 1); return [x.slice(0, i), pct && v !== "?" ? String(parseFloat(v) * 3.6) : v, v]; });   /* 4 Dec: values with % are shown as percentages */
    const cols = ["#4c6ef5", "#f08c00", "#2f9e44", "#e03131", "#ae3ec9", "#1098ad", "#868e96"], cx = 150, cy = 120, r = 82;
    /* 24 Dec (owner): a sector named after a colour is drawn in that colour */
    const NAMED = { red: "#e03131", blue: "#4c6ef5", green: "#2f9e44", yellow: "#fcc419", orange: "#f76707", pink: "#f783ac", purple: "#9c36b5", brown: "#8d6e63", grey: "#868e96", gray: "#868e96", black: "#343a40", white: "#ffffff" };
    const named = items.some(([l]) => NAMED[l.toLowerCase()]), spare = cols.filter(c => !items.some(([l]) => NAMED[l.toLowerCase()] === c));
    const fillOf = (l, i) => NAMED[l.toLowerCase()] || (named ? spare[i % spare.length] : cols[i % cols.length]);
    const tot = items.reduce((s, [, d]) => s + (+d || 0), 0), known = items.every(([, d]) => !isNaN(+d));
    let ang = -Math.PI / 2, s = "";
    items.forEach(([l, d, shown], i) => {
      const deg = known ? +d : (360 - items.reduce((q, [, e]) => q + (+e || 0), 0)) / items.filter(([, e]) => isNaN(+e)).length, a2 = ang + deg * Math.PI / 180, big = deg > 180 ? 1 : 0;
      const p = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)], [x1, y1] = p(ang, r), [x2, y2] = p(a2, r), m = (ang + a2) / 2, [lx, ly] = p(m, r + 20), [dx, dy] = p(m, r * .6);
      s += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${big} 1 ${x2},${y2} Z" fill="${fillOf(l, i)}" fill-opacity="${NAMED[l.toLowerCase()] ? ".6" : ".28"}" stroke="currentColor" stroke-width="1.5"/>` +
        T(lx, ly + 5, deg < 25 && !isNaN(+d) ? l + " " + (pct ? shown : d + "°") : l, { f: 13, a: Math.cos(m) > .25 ? "start" : Math.cos(m) < -.25 ? "end" : "middle" }) + (deg < 25 && !isNaN(+d) ? "" : T(dx, dy + 5, isNaN(+d) ? "?" : pct ? shown : d + "°", { f: 14, b: 1 }));
      ang = a2;
    });
    return `<svg viewBox="-50 0 400 240" width="340" style="max-width:100%" role="img" aria-label="Pie chart">${s}</svg>`;   /* room for long labels on both sides */
  }
  if (kind === "angline") {
    /* angles on a straight line: each angle is a coloured sector with its label in the same colour (bigger and clearer, owner review 25 Nov) */
    const labs = arg.split(","), deg = labs.some(l => /°/.test(l)), known = labs.filter(l => /°/.test(l)).reduce((a, l) => a + parseInt(l), 0), unk = labs.filter(l => !/°/.test(l)).length;
    const ks = labs.map(l => deg ? (/°/.test(l) ? parseInt(l) : (180 - known) / Math.max(1, unk)) : (parseInt(l) || 1)), tot = ks.reduce((a, b) => a + b, 0), ox = 170, oy = 150, R = 135;
    const cols = ["#e03131", "#1971c2", "#2f9e44", "#e8590c", "#9c36b5"];
    const pt = (a, rr) => [ox - rr * Math.cos(a), oy - rr * Math.sin(a)];
    let acc = 0, sec = "", rays = "", txt = "";
    labs.forEach((l, i) => {
      const a0 = acc / tot * Math.PI, a1 = (acc + ks[i]) / tot * Math.PI, m = (a0 + a1) / 2, r0 = 44 + 6 * (i % 2);
      const [x0, y0] = pt(a0, r0), [x1, y1] = pt(a1, r0);
      sec += `<path d="M${ox},${oy} L${x0},${y0} A${r0},${r0} 0 0 1 ${x1},${y1} Z" fill="${cols[i % 5]}" fill-opacity=".2" stroke="${cols[i % 5]}" stroke-width="2.5"/>`;
      if (i > 0) { const [x, y] = pt(a0, R); rays += `<line x1="${ox}" y1="${oy}" x2="${x}" y2="${y}" stroke="currentColor" stroke-width="2.5"/>`; }
      const [lx, ly] = pt(m, r0 + 26); txt += T(lx, ly + 7, l, { f: 20, b: 1, c: cols[i % 5] });
      acc += ks[i];
    });
    return `<svg viewBox="0 0 340 168" width="340" role="img" aria-label="Angles on a straight line: ${esc(labs.join(", "))}">${sec}<line x1="16" y1="${oy}" x2="324" y2="${oy}" stroke="currentColor" stroke-width="2.5"/>${rays}<circle cx="${ox}" cy="${oy}" r="4" fill="currentColor"/>${txt}</svg>`;
  }
  if (kind === "tri") {
    /* triangle drawn to scale from its angles (owner, 30 Nov: angles marked better); unknown angles share what is left of 180° */
    const L3 = arg.split(","), cols = ["#e03131", "#1971c2", "#2f9e44"];
    const kn = L3.map(l => /^\s*\d+(\.\d+)?°\s*$/.test(l) ? parseFloat(l) : null), left = 180 - kn.reduce((t, v) => t + (v || 0), 0), unk = kn.filter(v => v === null).length;
    let ang = kn.map(v => v === null ? (unk ? left / unk : 60) : v);
    if (ang.some(v => !(v > 0)) || Math.abs(ang.reduce((t, v) => t + v, 0) - 180) > 1) ang = [55, 60, 65];
    const rad = d => d * Math.PI / 180, A0 = rad(ang[0]), A1 = rad(ang[1]), d0 = Math.sin(A1) / Math.sin(A0 + A1);
    let V = [[0, 0], [1, 0], [d0 * Math.cos(A0), -d0 * Math.sin(A0)]];
    const xs = V.map(p => p[0]), ys = V.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), k = Math.min(250 / w, 190 / h);   /* 24 Dec: a tall triangle is drawn bigger, so the labels have room */
    const H = Math.max(140, h * k), ox = (300 - w * k) / 2 - Math.min(...xs) * k, oy = H + 20;
    const P = V.map(([x, y]) => [ox + x * k, oy + y * k]);
    const n = (dx, dy) => { const L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
    let g = `<path d="M${P[0]} L${P[1]} L${P[2]} Z" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`;
    const geo = L3.map((l, i) => {
      const [x, y] = P[i], [ux, uy] = P[(i + 1) % 3], [vx, vy] = P[(i + 2) % 3], [p1, q1] = n(ux - x, uy - y), [p2, q2] = n(vx - x, vy - y);
      const sw = (p1 * q2 - q1 * p2) > 0 ? 1 : 0, [mx, my] = n(p1 + p2, q1 + q2), r0 = ang[i] < 40 ? 34 : 26, big = ang[i] > 180 ? 1 : 0;
      const dist = Math.min(78, r0 + 10 + 13 / Math.sin(rad(ang[i]) / 2) * .9);
      g += `<path d="M${x},${y} L${x + r0 * p1},${y + r0 * q1} A${r0},${r0} 0 ${big} ${sw} ${x + r0 * p2},${y + r0 * q2} Z" fill="${cols[i]}" fill-opacity=".22" stroke="${cols[i]}" stroke-width="2.5"/>`;
      /* how far it is from this corner, along the middle of the angle, to the opposite side: the label must stay inside */
      const ex = vx - ux, ey = vy - uy, den = mx * ey - my * ex, far = den ? ((ux - x) * ey - (uy - y) * ex) / den : 999, o = { x, y, mx, my, dist, min: r0 + 16, wd: l.trim().length * 11 + 8 };
      if (o.dist > far - 15) o.dist = far - 15 >= o.min ? far - 15 : -22;
      return o;
    });
    /* 24 Dec (owner): two labels must not sit on each other - bring them nearer to their own corners until they are apart */
    const at = o => [o.x + o.dist * o.mx, o.y + o.dist * o.my], hit = (a, b) => { const [ax, ay] = at(a), [bx, by] = at(b); return Math.abs(ax - bx) < (a.wd + b.wd) / 2 && Math.abs(ay - by) < 25; };
    for (let step = 0; step < 40; step++) { let moved = false; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (hit(geo[i], geo[j])) [geo[i], geo[j]].forEach(o => { if (o.dist > o.min) { o.dist = Math.max(o.min, o.dist - 3); moved = true; } }); if (!moved) break; }
    /* still no room (two corners close together): the label of the higher corner goes outside the triangle */
    let outside = geo.some(o => o.dist < 0);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (hit(geo[i], geo[j])) { const o = geo[i].y <= geo[j].y ? geo[i] : geo[j], p = o === geo[i] ? geo[j] : geo[i]; o.dist = -22; p.dist = Math.abs(o.y - p.y) < 2 ? -22 : Math.min(78, p.min + 12); outside = true; }   /* two corners on the base: both labels go outside */
    L3.forEach((l, i) => { const [tx, ty] = at(geo[i]); g += T(tx, ty + 6, l.trim(), { f: 17, b: 1, c: cols[i] }); });
    return `<svg viewBox="${outside ? `-30 -22 360 ${Math.round(H + 78)}` : `0 0 300 ${Math.round(H + 32)}`}" width="300" style="max-width:100%" role="img" aria-label="Triangle with angles ${esc(L3.join(", "))}">${g}</svg>`;
  }
  if (kind === "jug") {
    /* jug A|B : a jug labelled A and a glass labelled B (owner, 30 Nov) */
    const [lj, lg] = arg.split("|");
    const g = `<path d="M40,40 L150,40 L160,30 L172,34 L158,52 L146,170 Q145,178 137,178 L53,178 Q45,178 44,170 Z" fill="#e7f5ff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M48,78 L148,78 L146,170 Q145,176 137,176 L53,176 Q46,176 45,170 Z" fill="#74c0fc" fill-opacity=".55"/>`
      + `<path d="M44,62 C14,66 12,128 46,134" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`
      + [100, 124, 148].map(y => `<line x1="128" y1="${y}" x2="142" y2="${y}" stroke="currentColor" stroke-width="1.5"/>`).join("")
      + T(96, 205, lj, { f: 17, b: 1 })
      + `<path d="M222,112 L282,112 L276,176 Q275,180 270,180 L234,180 Q229,180 228,176 Z" fill="#f8f9fa" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M224,128 L280,128 L276,176 Q275,178 270,178 L234,178 Q230,178 228,176 Z" fill="#74c0fc" fill-opacity=".55"/>`
      + T(252, 205, lg, { f: 17, b: 1 });
    return `<svg viewBox="0 0 310 216" width="300" style="max-width:100%" role="img" aria-label="A jug that holds ${esc(lj)} and a glass that holds ${esc(lg)}">${g}</svg>`;
  }
  if (kind === "bottlejug") {
    /* bottlejug A|B : a bottle labelled A and a jug labelled B (owner, 5 Dec) */
    const [lb, lj] = arg.split("|");
    const g = `<path d="M62,20 L88,20 L88,50 Q114,66 114,96 L114,170 Q114,178 106,178 L44,178 Q36,178 36,170 L36,96 Q36,66 62,50 Z" fill="#e7f5ff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<rect x="60" y="10" width="30" height="12" rx="3" fill="#ced4da" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M39,104 L111,104 L111,170 Q111,175 106,175 L44,175 Q39,175 39,170 Z" fill="#74c0fc" fill-opacity=".55"/>`
      + T(75, 205, lb, { f: 17, b: 1 })
      + `<path d="M178,70 L268,70 L276,62 L286,66 L274,80 L266,170 Q265,178 258,178 L188,178 Q181,178 180,170 Z" fill="#e7f5ff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M184,100 L266,100 L264,170 Q263,175 258,175 L188,175 Q183,175 182,170 Z" fill="#74c0fc" fill-opacity=".55"/>`
      + `<path d="M180,88 C154,92 154,142 182,146" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`
      + T(225, 205, lj, { f: 17, b: 1 });
    return `<svg viewBox="0 0 310 216" width="300" style="max-width:100%" role="img" aria-label="A bottle that holds ${esc(lb)} and a jug that holds ${esc(lj)}">${g}</svg>`;
  }
  if (kind === "sqpat") {
    /* sqpat dots 1,2,3  or  sqpat tiles 2,3,4 : square patterns, pattern n is size × size */
    const style = rest[0], sizes = (rest[1] || "1,2,3").split(",").map(Number), u = 18;
    let x = 8, g = "", H = Math.max(...sizes) * u + 34;
    sizes.forEach((k, i) => {
      const pad = Math.max(0, (64 - k * u) / 2); x += pad;
      for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) g += style === "dots" ? `<circle cx="${x + c * u + u / 2}" cy="${8 + r * u + u / 2}" r="5" fill="#1971c2"/>` : `<rect x="${x + c * u + 1}" y="${8 + r * u + 1}" width="${u - 2}" height="${u - 2}" rx="2" fill="#4c6ef5" fill-opacity=".7"/>`;
      g += T(x + k * u / 2, H - 6, "Pattern " + (i + 1), { f: 13 }); x += k * u + pad + 20;
    });
    return `<svg viewBox="0 0 ${x} ${H}" width="${Math.min(340, x * 1.1)}" role="img" aria-label="Square patterns ${sizes.join(", ")}">${g}</svg>`;
  }
  if (kind === "tilepat") {
    /* tilepat a b : pattern n has a tiles in the first column and b more tiles for each step (patterns 1 to 3) */
    const a = +rest[0], b = +rest[1], u = 16, rows = Math.max(a, b);
    let x = 8, g = "", H = rows * u + 34;
    for (let n = 1; n <= 3; n++) {
      const pad = Math.max(0, (64 - (n + 1) * u) / 2); x += pad;
      const col = (cx, k, c) => { for (let r = 0; r < k; r++) g += `<rect x="${cx + 1}" y="${8 + (rows - 1 - r) * u + 1}" width="${u - 2}" height="${u - 2}" rx="2" fill="${c}" fill-opacity=".75"/>`; };
      col(x, a, "#f08c00"); for (let j = 1; j <= n; j++) col(x + j * u, b, "#4c6ef5");
      g += T(x + (n + 1) * u / 2, H - 6, "Pattern " + n, { f: 13 }); x += (n + 1) * u + pad + 20;
    }
    return `<svg viewBox="0 0 ${x} ${H}" width="${Math.min(340, x * 1.1)}" role="img" aria-label="Growing tile pattern">${g}</svg>`;
  }
  if (kind === "rectfig") {   /* rectfig 8 3 cm : a rectangle with its sides labelled. 29 Dec: a side can be ? or words (rectfig ? 5 cm, rectfig 3_×_width width -) */
    const num = v => /^\d+(\.\d+)?$/.test(v), u = rest[2] === "-" ? "" : rest[2] || "cm", lab = v => v === "?" ? "?" : v + (u && (num(v) || /x/.test(v)) ? " " + u : "");
    const both = num(rest[0]) && num(rest[1]), L = +rest[0], W = +rest[1], mx = 210, k = both ? mx / Math.max(L, W * 1.6) : 1;
    const w = both ? Math.max(70, Math.min(mx, L * k)) : 200, h = both ? Math.max(46, Math.min(130, W * k * 1.6 > 130 ? 130 : W * k * 1.6)) : 84, x0 = both ? 50 : 96, y0 = 30;
    return `<svg viewBox="0 0 ${both ? 320 : 330} ${y0 + h + 40}" width="${both ? 320 : 330}" style="max-width:100%" role="img" aria-label="Rectangle ${esc(lab(rest[0]))} by ${esc(lab(rest[1]))}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" ${ink}/>
      ${T(x0 + w / 2, y0 - 10, lab(rest[0]), { f: 15, b: 1 })}${T(x0 - 8, y0 + h / 2 + 5, lab(rest[1]), { f: 15, b: 1, a: "end" })}</svg>`;
  }
  if (kind === "pctbar") {   /* pctbar 35 £80 [off] : the whole amount as a bar of ten equal parts, with the percentage shaded (29 Dec) */
    const p = Math.max(0, Math.min(100, +rest[0])), whole = rest[1] || "", off = rest[2] === "off", W = 280, x0 = 20, y0 = 34, h = 34, sx = off ? x0 + W * (1 - p / 100) : x0, sw = W * p / 100; let g = "";
    g += `<rect x="${sx}" y="${y0}" width="${sw}" height="${h}" fill="#4c6ef5" fill-opacity=".38"/>`;
    for (let i = 0; i < 10; i++) g += `<rect x="${x0 + i * W / 10}" y="${y0}" width="${W / 10}" height="${h}" ${ink} stroke-width="1.5"/>`;
    g += T(Math.max(x0 + 26, Math.min(x0 + W - 34, sx + sw / 2)), y0 - 10, p + "%" + (off ? " off" : ""), { f: 16, b: 1 });
    g += T(x0, y0 + h + 18, "0%", { f: 13 }) + T(x0 + W, y0 + h + 18, "100%", { f: 13 }) + T(x0 + W / 2, y0 + h + 40, "The whole bar is " + whole, { f: 14, b: 1 });
    return `<svg viewBox="0 0 ${W + 40} ${y0 + h + 50}" width="${W + 40}" style="max-width:100%" role="img" aria-label="A bar for ${esc(whole)} with ${p}% shaded">${g}</svg>`;
  }
  if (kind === "mapscale") {   /* mapscale 1 25 km : what a length on the map stands for (29 Dec) */
    const [a, b, u] = rest, x1 = 70, x2 = 250, y = 46;
    return `<svg viewBox="0 0 320 92" width="320" style="max-width:100%" role="img" aria-label="${a} cm on the map stands for ${b} ${u}"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="currentColor" stroke-width="3"/><line x1="${x1}" y1="${y - 9}" x2="${x1}" y2="${y + 9}" stroke="currentColor" stroke-width="3"/><line x1="${x2}" y1="${y - 9}" x2="${x2}" y2="${y + 9}" stroke="currentColor" stroke-width="3"/>
      ${T(160, 28, a + " cm on the map", { f: 15, b: 1 })}${T(160, 76, b + " " + u + " in real life", { f: 15, b: 1 })}</svg>`;
  }
  if (kind === "dicenet") {
    const cells = arg.split(";").map(c => { const [xy, d] = c.split("="); const [x, y] = xy.split(",").map(Number); return [x, y, +d]; });
    const S = 54, W = (Math.max(...cells.map(c => c[0])) + 1) * S + 8, H = (Math.max(...cells.map(c => c[1])) + 1) * S + 8;
    const P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] };
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(320, W * 1.2)}" role="img" aria-label="Net of a dice">${cells.map(([x, y, d]) => `<rect x="${4 + x * S}" y="${4 + y * S}" width="${S}" height="${S}" ${ink} fill="var(--surface, #fff)"/>` + P[d].map(([a, b]) => `<circle cx="${4 + x * S + a * S}" cy="${4 + y * S + b * S}" r="5.5" fill="currentColor"/>`).join("")).join("")}</svg>`;
  }
  if (kind === "symgrid") {
    const cols = +rest[0], rows = +rest[1], ax = rest[2], on = new Set((rest[3] || "").split(";")), S = 30, W = cols * S + 8, H = rows * S + 8;
    let g = "";
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g += `<rect x="${4 + x * S}" y="${4 + y * S}" width="${S}" height="${S}" stroke="currentColor" stroke-width="1" fill="${on.has(x + "," + y) ? "#4c6ef5" : "none"}" fill-opacity="${on.has(x + "," + y) ? .75 : 0}"/>`;
    const line = ax === "v" ? `<line x1="${4 + cols * S / 2}" x2="${4 + cols * S / 2}" y1="0" y2="${H}" stroke="#e03131" stroke-width="3" stroke-dasharray="7 5"/>` : `<line y1="${4 + rows * S / 2}" y2="${4 + rows * S / 2}" x1="0" x2="${W}" stroke="#e03131" stroke-width="3" stroke-dasharray="7 5"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(320, W * 1.1)}" role="img" aria-label="Grid with shaded squares and a dashed mirror line">${g}${line}</svg>`;
  }
  if (kind === "fracbar") {   /* fracbar 8:3;4:1 : one bar for each "parts:shaded" (25 Dec) */
    const bars = arg.split(";").map(b => b.split(":").map(Number)), W = 280, h = 34; let g = "";
    bars.forEach(([d, n], r) => { const y = 6 + r * (h + 16), w = W / d; for (let i = 0; i < d; i++) g += `<rect x="${10 + i * w}" y="${y}" width="${w}" height="${h}" fill="${i < n ? "#4c6ef5" : "none"}" fill-opacity=".35" stroke="currentColor" stroke-width="2"/>`; });
    return `<svg viewBox="0 0 300 ${bars.length * (h + 16)}" width="300" role="img" aria-label="${bars.map(([d, n]) => `A bar in ${d} equal parts with ${n} shaded`).join(". ")}">${g}</svg>`;
  }
  if (kind === "balls") {   /* balls red=3,blue=4 : counters of each colour, mixed up (25 Dec) */
    const COL = { red: "#e03131", blue: "#1971c2", green: "#2f9e44", yellow: "#f2c200", white: "#ffffff", black: "#212529", orange: "#f08c00", purple: "#ae3ec9", grey: "#adb5bd", pink: "#f783ac", gold: "#e0a800", silver: "#ced4da" };
    const list = arg.split(",").flatMap(p => { const [c, n] = p.split("="); return Array(+n).fill(c); }), per = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(list.length * 2)))), rows = Math.ceil(list.length / per);
    const order = list.map((c, i) => [c, (i * 7 + 3) % list.length, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    const g = order.map((c, i) => `<circle cx="${28 + (i % per) * 34}" cy="${26 + Math.floor(i / per) * 34}" r="13" fill="${COL[c] || "#ccc"}" stroke="currentColor" stroke-width="2"/>`).join("");
    return `<svg viewBox="0 0 ${per * 34 + 22} ${rows * 34 + 18}" width="${per * 34 + 22}" role="img" aria-label="Counters: ${esc(arg.replace(/=/g, " ").replace(/,/g, ", "))}">${g}</svg>`;
  }
  if (kind === "dotri") {   /* dotri 5 : the first triangle numbers as triangles of dots (25 Dec) */
    const k = +arg || 4; let g = "", x = 14;
    for (let n = 1; n <= k; n++) { for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) g += `<circle cx="${x + (n - 1) * 8 - r * 8 + c * 16}" cy="${12 + (k - n) * 14 + r * 14}" r="5" fill="currentColor"/>`; g += T(x + (n - 1) * 8, 12 + k * 14 + 14, String(n * (n + 1) / 2), { f: 13 }); x += n * 16 + 22; }
    return `<svg viewBox="0 0 ${x} ${k * 14 + 34}" width="${Math.min(320, x)}" role="img" aria-label="Triangles of dots">${g}</svg>`;
  }
  if (kind === "sqgrid") {   /* sqgrid 3 : a grid of small squares (25 Dec) */
    const n = +arg || 3, s = Math.min(40, 200 / n); let g = "";
    for (let i = 0; i <= n; i++) g += `<line x1="${6 + i * s}" y1="6" x2="${6 + i * s}" y2="${6 + n * s}" ${ink}/><line x1="6" y1="${6 + i * s}" x2="${6 + n * s}" y2="${6 + i * s}" ${ink}/>`;
    return `<svg viewBox="0 0 ${n * s + 12} ${n * s + 12}" width="${n * s + 12}" role="img" aria-label="A grid of ${n} by ${n} small squares">${g}</svg>`;
  }
  if (kind === "spinner") {
    const ns = arg.split(","), k = ns.length, cx = 110, cy = 110, R = 92, cols = ["#4c6ef5", "#f08c00", "#2f9e44", "#e03131", "#ae3ec9", "#1098ad", "#868e96", "#f59f00"];
    let g = "";
    ns.forEach((n, i) => { const a0 = 2 * Math.PI * i / k - Math.PI / 2, a1 = 2 * Math.PI * (i + 1) / k - Math.PI / 2, am = (a0 + a1) / 2;
      g += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${cols[i % 8]}" fill-opacity=".22" stroke="currentColor" stroke-width="2"/>` + T(cx + R * .62 * Math.cos(am), cy + R * .62 * Math.sin(am) + 7, n, { f: 20, b: 1 }); });
    return `<svg viewBox="0 0 220 220" width="220" role="img" aria-label="Spinner with ${k} equal parts: ${ns.join(", ")}">${g}<circle cx="${cx}" cy="${cy}" r="6" fill="currentColor"/><line x1="${cx}" y1="${cy}" x2="${cx + 40}" y2="${cy - 40}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  if (kind === "shapeq") {
    /* shapeq tri+tri+sq=20;sq-cir=3;tri×cir=?   the same shape always has the same value */
    const C = { tri: "#f08c00", sq: "#4c6ef5", cir: "#e03131", star: "#f5b700", hex: "#2f9e44", heart: "#d6336c" };
    const icon = (s, x, y) => {
      const f = `fill="${C[s]}" stroke="currentColor" stroke-width="1.5"`;
      if (s === "tri") return `<polygon points="${x + 18},${y + 4} ${x + 34},${y + 34} ${x + 2},${y + 34}" ${f}/>`;
      if (s === "sq") return `<rect x="${x + 4}" y="${y + 5}" width="28" height="28" rx="3" ${f}/>`;
      if (s === "cir") return `<circle cx="${x + 18}" cy="${y + 19}" r="15" ${f}/>`;
      if (s === "hex") return `<polygon points="${x + 10},${y + 5} ${x + 26},${y + 5} ${x + 34},${y + 19} ${x + 26},${y + 33} ${x + 10},${y + 33} ${x + 2},${y + 19}" ${f}/>`;
      if (s === "heart") return `<path d="M${x + 18},${y + 34} C${x - 6},${y + 18} ${x + 6},${y} ${x + 18},${y + 12} C${x + 30},${y} ${x + 42},${y + 18} ${x + 18},${y + 34} Z" ${f}/>`;
      return `<polygon points="${x + 18},${y + 2} ${x + 23},${y + 14} ${x + 35},${y + 14} ${x + 25},${y + 22} ${x + 29},${y + 35} ${x + 18},${y + 27} ${x + 7},${y + 35} ${x + 11},${y + 22} ${x + 1},${y + 14} ${x + 13},${y + 14}" ${f}/>`;
    };
    const rows = arg.split(";"), h = 46; let g = "", w = 0;
    rows.forEach((row, i) => {
      const [lhs, rhs] = row.split("="), y = i * h + 4, toks = lhs.split(/([+−×-])/); let x = 4;
      toks.forEach(t => { if (!t) return; if (/^[+−×-]$/.test(t)) { g += T(x + 10, y + 26, t === "-" ? "−" : t, { f: 22, b: 1 }); x += 22; } else { g += icon(t, x, y); x += 38; } });
      g += T(x + 10, y + 26, "=", { f: 22, b: 1 }) + T(x + 26, y + 26, rhs, { f: 22, b: 1, a: "start" });
      w = Math.max(w, x + 30 + 14 * rhs.length);
    });
    return `<svg viewBox="0 0 ${w} ${rows.length * h + 6}" width="${Math.min(340, w * 1.15)}" role="img" aria-label="Shape puzzle: each shape stands for a number">${g}</svg>`;
  }
  /* ---- 25 Dec (version 25h): pictures for the new picture kinds ---- */
  const NCOL = { red: "#e03131", blue: "#1971c2", green: "#2f9e44", yellow: "#f2c200", white: "#ffffff", black: "#212529", orange: "#f08c00", purple: "#ae3ec9", grey: "#adb5bd", pink: "#f783ac" };
  const DARK = (x, y, s, f, b) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${f || 14}" ${b ? 'font-weight="700"' : ""} fill="#212529">${esc(s)}</text>`;
  if (kind === "coins") {   /* coins £1,50p,20p,20p,5p : coins in a row */
    const cs = arg.split(","), per = Math.min(cs.length, 6), rows = Math.ceil(cs.length / per), SZ = { "£2": 23, "£1": 20, "50p": 22, "20p": 18, "10p": 20, "5p": 15, "2p": 21, "1p": 17 };
    const g = cs.map((c, i) => { const x = 30 + (i % per) * 52, y = 29 + Math.floor(i / per) * 54; return `<circle cx="${x}" cy="${y}" r="${SZ[c] || 18}" fill="${c[0] === "£" ? "#f0c75e" : /^[12]p$/.test(c) ? "#d9905f" : "#dee2e6"}" stroke="currentColor" stroke-width="2"/>` + DARK(x, y + 5, c, 13, 1); }).join("");
    return `<svg viewBox="0 0 ${per * 52 + 8} ${rows * 54 + 4}" width="${per * 52 + 8}" style="max-width:100%" role="img" aria-label="Coins: ${cs.join(", ")}">${g}</svg>`;
  }
  if (kind === "tags") {   /* tags Pen=45p,Ruler=£1.20,Note_pad=£3.75 : price tags */
    const it = arg.split(",").map(x => x.split("=")), w = 100, per = Math.min(it.length, 3), rows = Math.ceil(it.length / per);
    const g = it.map(([n, p], i) => { const x = 6 + (i % per) * (w + 8), y = 6 + Math.floor(i / per) * 70; return `<path d="M${x + 14},${y} L${x + w},${y} L${x + w},${y + 58} L${x + 14},${y + 58} L${x},${y + 29} Z" fill="#fff9db" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="${x + 13}" cy="${y + 29}" r="3.5" fill="none" stroke="#212529" stroke-width="1.5"/>` + DARK(x + 59, y + 24, n, 14) + DARK(x + 59, y + 46, p, 17, 1); }).join("");
    return `<svg viewBox="0 0 ${per * (w + 8) + 6} ${rows * 70 + 2}" width="${per * (w + 8) + 6}" style="max-width:100%" role="img" aria-label="Price tags: ${it.map(([n, p]) => esc(n) + " " + p).join(", ")}">${g}</svg>`;
  }
  if (kind === "stairs") {   /* stairs 1,2,3 : staircase patterns of squares */
    const ns = arg.split(",").map(Number), s = 18, mx = Math.max(...ns); let g = "", x = 10;
    ns.forEach(n => { const w = Math.max(n * s, 64), x0 = x + (w - n * s) / 2; for (let c = 0; c < n; c++) for (let r = 0; r <= c; r++) g += `<rect x="${x0 + c * s}" y="${8 + (mx - 1 - r) * s}" width="${s}" height="${s}" fill="#4c6ef5" fill-opacity=".15" stroke="currentColor" stroke-width="1.5"/>`; g += T(x + w / 2, 8 + mx * s + 18, "Pattern " + n, { f: 13 }); x += w + 16; });
    return `<svg viewBox="0 0 ${x} ${mx * s + 34}" width="${Math.min(330, x)}" style="max-width:100%" role="img" aria-label="Staircase patterns made of squares">${g}</svg>`;
  }
  if (kind === "beads") {   /* beads red,red,blue,yellow 14 : the first 14 beads of a repeating pattern */
    const pat = rest[0].split(","), n = +rest[1] || 12, d = Math.min(24, 290 / n); let g = `<line x1="2" y1="18" x2="${16 + n * d + 26}" y2="18" stroke="currentColor" stroke-width="2"/>`;
    for (let i = 0; i < n; i++) g += `<circle cx="${14 + i * d}" cy="18" r="${d / 2 - 1.5}" fill="${NCOL[pat[i % pat.length]] || "#ccc"}" stroke="currentColor" stroke-width="1.5"/>`;
    g += T(14, 46, "1st", { f: 12 });
    return `<svg viewBox="0 0 ${16 + n * d + 30} 52" width="${16 + n * d + 30}" style="max-width:100%" role="img" aria-label="A string of beads. The pattern repeats: ${pat.join(", ")}">${g}</svg>`;
  }
  if (kind === "seats") {   /* seats 1,2,3 : square tables in a row with a chair on every free side */
    const ns = arg.split(",").map(Number), s = 24; let g = "", x = 20;
    ns.forEach(n => { for (let i = 0; i < n; i++) g += `<rect x="${x + i * s}" y="26" width="${s}" height="${s}" fill="#f08c00" fill-opacity=".18" stroke="currentColor" stroke-width="2"/>` + [14, 62].map(y => `<circle cx="${x + i * s + s / 2}" cy="${y}" r="6" fill="currentColor"/>`).join("");
      g += `<circle cx="${x - 11}" cy="38" r="6" fill="currentColor"/><circle cx="${x + n * s + 11}" cy="38" r="6" fill="currentColor"/>` + T(x + n * s / 2, 90, n + (n === 1 ? " table" : " tables"), { f: 13 }); x += n * s + 46; });
    return `<svg viewBox="0 0 ${x - 20} 96" width="${Math.min(330, x - 20)}" style="max-width:100%" role="img" aria-label="Tables in a row with chairs round them">${g}</svg>`;
  }
  if (kind === "tshape") {   /* tshape W t s h unit : a T. The top bar is W wide and t thick; the upright is s wide and h long */
    const [W, t, s, h] = rest.slice(0, 4).map(Number), u = rest[4] || "cm", k = Math.min(190 / W, 150 / (t + h)), ox = 70, oy = 26, X = v => (ox + v * k).toFixed(1), Y = v => (oy + v * k).toFixed(1), a = (W - s) / 2;
    const pts = [[0, 0], [W, 0], [W, t], [a + s, t], [a + s, t + h], [a, t + h], [a, t], [0, t]].map(([x, y]) => X(x) + "," + Y(y)).join(" ");
    return `<svg viewBox="0 0 330 ${+Y(t + h) + 30}" width="320" style="max-width:100%" role="img" aria-label="T-shape"><polygon points="${pts}" ${ink} fill="#4c6ef5" fill-opacity=".1"/>
      ${T(X(W / 2), +Y(0) - 8, rest[0] + " " + u, { b: 1 })}${T(+X(W) + 8, +Y(t / 2) + 5, rest[1] + " " + u, { a: "start", b: 1 })}${T(+X(a + s) + 8, +Y(t + h / 2) + 5, rest[3] + " " + u, { a: "start", b: 1 })}${T(X(W / 2), +Y(t + h) + 20, rest[2] + " " + u, { b: 1 })}</svg>`;
  }
  if (kind === "frame") {   /* frame L W p unit : a rectangle L by W with a border p wide all the way round (not to scale) */
    const [L, W, p, u] = rest;
    return `<svg viewBox="0 0 320 200" width="320" style="max-width:100%" role="img" aria-label="A rectangle ${L} ${u} by ${W} ${u} with a border ${p} ${u} wide all the way round"><rect x="30" y="14" width="260" height="160" ${ink} fill="#868e96" fill-opacity=".18"/><rect x="62" y="46" width="196" height="96" ${ink} fill="#4c6ef5" fill-opacity=".16"/>
      ${T(160, 68, L + " " + u, { b: 1 })}${T(70, 99, W + " " + u, { a: "start", b: 1 })}<line x1="258" y1="94" x2="290" y2="94" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>${T(274, 88, p + " " + u, { f: 12, b: 1 })}<line x1="160" y1="142" x2="160" y2="174" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>${T(166, 163, p + " " + u, { f: 12, b: 1, a: "start" })}${T(160, 194, "Not to scale", { f: 12 })}</svg>`;
  }
  if (kind === "flag") {   /* flag L H w unit : a flag with a cross made of two stripes, each w wide (not to scale) */
    const [L, H, w, u] = rest;
    return `<svg viewBox="0 0 320 200" width="320" style="max-width:100%" role="img" aria-label="A flag ${L} ${u} long and ${H} ${u} high with a cross made of two stripes ${w} ${u} wide"><rect x="56" y="76" width="200" height="30" fill="#e03131" fill-opacity=".55"/><rect x="141" y="26" width="30" height="130" fill="#e03131" fill-opacity=".55"/><rect x="56" y="26" width="200" height="130" ${ink}/>
      ${T(156, 176, L + " " + u, { b: 1 })}${T(48, 96, H + " " + u, { a: "end", b: 1 })}${T(156, 18, w + " " + u, { f: 13, b: 1 })}${T(262, 96, w + " " + u, { f: 13, b: 1, a: "start" })}${T(156, 195, "Not to scale", { f: 12 })}</svg>`;
  }
  if (kind === "shape2d") {   /* shape2d kite : one flat shape, drawn accurately. Also rhombus, parallelogram, trapezium, rectangle, square, poly5 (regular polygons poly3 to poly8), letter-S */
    const P = { square: "55,15 165,15 165,125 55,125", rectangle: "25,35 195,35 195,110 25,110", parallelogram: "65,30 205,30 155,112 15,112", rhombus: "110,8 196,70 110,132 24,70", kite: "110,8 166,52 110,136 54,52", trapezium: "62,30 138,30 200,112 20,112", isotrapezium: "70,30 150,30 195,112 25,112" };
    let g; const m = /^poly(\d)$/.exec(rest[0]), lt = /^letter-(\w)$/.exec(rest[0]);
    if (m) { const n = +m[1]; g = `<polygon points="${Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n - Math.PI / 2 + (n % 2 ? 0 : Math.PI / n); return (110 + 64 * Math.cos(a)).toFixed(1) + "," + (72 + 64 * Math.sin(a)).toFixed(1); }).join(" ")}" ${ink} fill="#4c6ef5" fill-opacity=".12"/>`; }
    else if (lt) g = `<text x="110" y="120" text-anchor="middle" font-size="140" font-weight="700" font-family="Arial, Helvetica, sans-serif" fill="currentColor">${lt[1]}</text>`;
    else g = `<polygon points="${P[rest[0]] || P.square}" ${ink} fill="#4c6ef5" fill-opacity=".12"/>`;
    return `<svg viewBox="0 0 220 144" width="200" role="img" aria-label="${lt ? "The capital letter " + lt[1] : "A flat shape"}">${g}</svg>`;
  }
  if (kind === "compass") {   /* compass : the eight points of the compass */
    const D = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]; let g = "";
    D.forEach((d, i) => { const a = i * Math.PI / 4, r = i % 2 ? 52 : 70, x = 110 + r * Math.sin(a), y = 105 - r * Math.cos(a); g += `<line x1="110" y1="105" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="${i % 2 ? 1.5 : 2.5}"/>` + T(110 + (r + 16) * Math.sin(a), 105 - (r + 16) * Math.cos(a) + 5, d, { f: i % 2 ? 13 : 16, b: 1 }); });
    return `<svg viewBox="0 0 220 210" width="200" role="img" aria-label="The eight points of the compass: North, North-East, East, South-East, South, South-West, West, North-West">${g}<circle cx="110" cy="105" r="4" fill="currentColor"/></svg>`;
  }
  if (kind === "conv") {   /* conv Miles;Kilometres;5;8;8 : a conversion graph. One step across is 5, one step up is 8, and there are 8 steps */
    const [lx, ly, a, b, n] = arg.split(";"), A = +a, B = +b, Nn = +n, x0 = 46, y0 = 214, w = 250, h = 190, sx = w / Nn, sy = h / Nn; let g = "";
    for (let i = 0; i <= Nn; i++) g += `<line x1="${x0 + i * sx}" y1="${y0}" x2="${x0 + i * sx}" y2="${y0 - h}" stroke="currentColor" stroke-opacity=".3"/><line x1="${x0}" y1="${y0 - i * sy}" x2="${x0 + w}" y2="${y0 - i * sy}" stroke="currentColor" stroke-opacity=".3"/>` + T(x0 + i * sx, y0 + 16, String(i * A), { f: 11 }) + T(x0 - 6, y0 - i * sy + 4, String(i * B), { f: 11, a: "end" });
    g += `<line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}" stroke="currentColor" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h}" stroke="currentColor" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0 - h}" stroke="#e03131" stroke-width="2.5"/>` + T(x0 + w / 2, y0 + 34, lx, { f: 13, b: 1 }) + T(x0 - 38, 14, ly, { f: 13, b: 1, a: "start" });
    return `<svg viewBox="0 0 310 254" width="310" style="max-width:100%" role="img" aria-label="Conversion graph: ${esc(lx)} across, ${esc(ly)} up. ${a} ${esc(lx)} is ${b} ${esc(ly)}">${g}</svg>`;
  }
  if (kind === "tricirc") {   /* tricirc 7,A,5,B,9,C : six circles on a triangle, clockwise from the top corner: corner, middle, corner, middle, corner, middle */
    const v = arg.split(","), pos = [[150, 30], [208, 110], [266, 190], [150, 190], [34, 190], [92, 110]];
    const g = `<polygon points="150,30 266,190 34,190" ${ink}/>` + pos.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="22" fill="#ffffff" stroke="currentColor" stroke-width="2"/>` + (v[i] && v[i] !== "_" ? DARK(x, y + 7, v[i], 19, 1) : "")).join("");
    return `<svg viewBox="0 0 300 220" width="280" style="max-width:100%" role="img" aria-label="A triangle with a circle at each corner and a circle in the middle of each side">${g}</svg>`;
  }
  if (kind === "routes") {   /* routes Ash,Birch,Cedar,Dale;A-B=5,B-C=7,A-C=9,C-D=4,B-D=12;km : four places joined by roads (not to scale) */
    const [names, edges, u] = arg.split(";"), nm = names.split(","), pos = [[44, 100], [160, 30], [160, 172], [276, 100]], ix = c => "ABCD".indexOf(c); let g = "";
    edges.split(",").forEach(e => { const [ab, d] = e.split("="), [p, q] = ab.split("-").map(ix), [x1, y1] = pos[p], [x2, y2] = pos[q], mx = (x1 + x2) / 2, my = (y1 + y2) / 2; g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2"/><rect x="${mx - 25}" y="${my - 12}" width="50" height="22" rx="4" fill="#ffffff" stroke="currentColor" stroke-width="1"/>` + DARK(mx, my + 4, d + " " + (u || ""), 13, 1); });
    nm.forEach((n, i) => { const [x, y] = pos[i]; g += `<circle cx="${x}" cy="${y}" r="7" fill="currentColor"/>` + T(i === 0 ? x + 2 : i === 3 ? x - 2 : x, i === 1 ? y - 12 : i === 2 ? y + 24 : y - 13, n, { f: 14, b: 1, a: i === 0 ? "end" : i === 3 ? "start" : "middle" }); });
    return `<svg viewBox="-36 0 392 204" width="340" style="max-width:100%" role="img" aria-label="A map of ${nm.length} places joined by roads, with the length of each road">${g}</svg>`;
  }
  if (kind === "digital") {   /* digital 17:45 : a digital clock */
    return `<svg viewBox="0 0 200 84" width="190" role="img" aria-label="A digital clock showing ${rest[0]}"><rect x="4" y="4" width="192" height="76" rx="12" fill="#212529" stroke="currentColor" stroke-width="2"/><text x="100" y="60" text-anchor="middle" font-size="50" font-weight="700" font-family="Consolas, Menlo, monospace" fill="#69db7c">${rest[0]}</text></svg>`;
  }
  if (kind === "circs") {   /* circs 8 11 : circles cut into 8 equal slices, 11 slices shaded in all */
    const d = +rest[0], n = +rest[1], k = Math.ceil(n / d), r = 40; let g = "";
    for (let c = 0; c < k; c++) for (let i = 0; i < d; i++) { const cx = 46 + c * 92, a1 = i * 2 * Math.PI / d - Math.PI / 2, a2 = (i + 1) * 2 * Math.PI / d - Math.PI / 2; g += `<path d="M${cx} 46 L${(cx + r * Math.cos(a1)).toFixed(1)} ${(46 + r * Math.sin(a1)).toFixed(1)} A${r} ${r} 0 0 1 ${(cx + r * Math.cos(a2)).toFixed(1)} ${(46 + r * Math.sin(a2)).toFixed(1)} Z" fill="${c * d + i < n ? "#4c6ef5" : "none"}" fill-opacity=".4" stroke="currentColor" stroke-width="2"/>`; }
    return `<svg viewBox="0 0 ${k * 92} 92" width="${Math.min(330, k * 92)}" style="max-width:100%" role="img" aria-label="${k} circles, each cut into ${d} equal slices. ${n} slices are shaded">${g}</svg>`;
  }
  if (kind === "hcross") {   /* hcross _,_,34,_,_ : a cross of five squares cut from a hundred square: above, left, middle, right, below */
    const v = arg.split(","), s = 46, pos = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]];
    const g = pos.map(([c, r], i) => `<rect x="${6 + c * s}" y="${6 + r * s}" width="${s}" height="${s}" fill="${i === 2 ? "#4c6ef5" : "none"}" fill-opacity=".14" stroke="currentColor" stroke-width="2"/>` + (v[i] && v[i] !== "_" ? T(6 + c * s + s / 2, 6 + r * s + s / 2 + 7, v[i], { f: 19, b: 1 }) : "")).join("");
    return `<svg viewBox="0 0 ${3 * s + 12} ${3 * s + 12}" width="${3 * s + 12}" role="img" aria-label="A cross of five squares cut from a hundred square">${g}</svg>`;
  }
  if (kind === "cards") {   /* cards 3,7,5,1 : digit cards */
    const cs = arg.split(","), w = 46;
    return `<svg viewBox="0 0 ${cs.length * (w + 10) + 4} 70" width="${cs.length * (w + 10) + 4}" style="max-width:100%" role="img" aria-label="Digit cards: ${cs.join(", ")}">${cs.map((c, i) => `<rect x="${6 + i * (w + 10)}" y="5" width="${w}" height="60" rx="7" fill="#ffffff" stroke="currentColor" stroke-width="2"/>` + DARK(6 + i * (w + 10) + w / 2, 46, c, 30, 1)).join("")}</svg>`;
  }
  if (kind === "tally") {   /* tally Red=7,Blue=12,Silver=4;Colour;Number_of_cars : a tally chart */
    const [data, h1, h2] = arg.split(";"), rows = data.split(",").map(x => x.split("=")), mx = Math.max(...rows.map(r => +r[1])), W = Math.max(250, 108 + Math.ceil(mx / 5) * 40 + 10), rh = 34; let g = `<rect x="2" y="2" width="${W - 4}" height="${(rows.length + 1) * rh}" ${ink} stroke-width="1.5"/><line x1="100" y1="2" x2="100" y2="${2 + (rows.length + 1) * rh}" stroke="currentColor" stroke-width="1.5"/>` + T(51, 24, h1 || "", { f: 13, b: 1 }) + T(100 + (W - 102) / 2, 24, h2 || "Tally", { f: 13, b: 1 });
    rows.forEach(([n, c], r) => { const y = 2 + (r + 1) * rh; g += `<line x1="2" y1="${y}" x2="${W - 2}" y2="${y}" stroke="currentColor" stroke-width="1"/>` + T(51, y + 22, n, { f: 14 }); for (let i = 0; i < +c; i++) { const grp = Math.floor(i / 5), k = i % 5, x = 112 + grp * 40; g += k < 4 ? `<line x1="${x + k * 7}" y1="${y + 7}" x2="${x + k * 7}" y2="${y + 27}" stroke="currentColor" stroke-width="2"/>` : `<line x1="${x - 4}" y1="${y + 24}" x2="${x + 25}" y2="${y + 10}" stroke="currentColor" stroke-width="2"/>`; } });
    return `<svg viewBox="0 0 ${W} ${(rows.length + 1) * rh + 4}" width="${Math.min(330, W)}" style="max-width:100%" role="img" aria-label="Tally chart: ${rows.map(([n, c]) => esc(n) + " " + c).join(", ")}">${g}</svg>`;
  }
  if (kind === "cspin") {   /* cspin red,red,blue,green : a spinner with equal parts, each part in the colour it is named after */
    const ns = arg.split(","), k = ns.length, cx = 110, cy = 110, R = 92; let g = "";
    ns.forEach((n, i) => { const a0 = 2 * Math.PI * i / k - Math.PI / 2, a1 = 2 * Math.PI * (i + 1) / k - Math.PI / 2, am = (a0 + a1) / 2;
      g += `<path d="M${cx},${cy} L${(cx + R * Math.cos(a0)).toFixed(1)},${(cy + R * Math.sin(a0)).toFixed(1)} A${R},${R} 0 0 1 ${(cx + R * Math.cos(a1)).toFixed(1)},${(cy + R * Math.sin(a1)).toFixed(1)} Z" fill="${NCOL[n] || "#ccc"}" fill-opacity=".6" stroke="currentColor" stroke-width="2"/><text x="${(cx + R * .72 * Math.cos(am)).toFixed(1)}" y="${(cy + R * .72 * Math.sin(am) + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#212529" stroke="#ffffff" stroke-width="3" paint-order="stroke">${n}</text>`; });
    return `<svg viewBox="0 0 220 220" width="210" role="img" aria-label="Spinner with ${k} equal parts: ${ns.join(", ")}">${g}<circle cx="${cx}" cy="${cy}" r="6" fill="currentColor"/><line x1="${cx}" y1="${cy}" x2="${cx + 34}" y2="${cy - 34}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  if (kind === "pencil") {   /* pencil 15 2.5 11 : a pencil lying above a ruler marked in cm and half cm */
    const n = +rest[0], a = +rest[1], b = +rest[2], k = 300 / n, x0 = 14, X = v => (x0 + v * k).toFixed(1); let g = `<rect x="${x0 - 8}" y="52" width="${n * k + 16}" height="40" rx="3" fill="#fff9db" stroke="currentColor" stroke-width="1.5"/>`;
    for (let i = 0; i <= n * 10; i += 5) g += `<line x1="${X(i / 10)}" y1="52" x2="${X(i / 10)}" y2="${i % 10 === 0 ? 68 : 61}" stroke="#212529" stroke-width="${i % 10 === 0 ? 1.8 : 1.2}"/>` + (i % 10 === 0 ? DARK(X(i / 10), 84, String(i / 10), 11) : "");
    g += `<polygon points="${X(a)},36 ${X(b - .9)},28 ${X(b - .9)},44" fill="none"/><rect x="${X(a)}" y="28" width="${((b - .9 - a) * k).toFixed(1)}" height="16" fill="#f2c200" stroke="currentColor" stroke-width="1.5"/><polygon points="${X(b - .9)},28 ${X(b)},36 ${X(b - .9)},44" fill="#f1d7b0" stroke="currentColor" stroke-width="1.5"/><polygon points="${X(b - .25)},33.8 ${X(b)},36 ${X(b - .25)},38.2" fill="#212529"/><line x1="${X(a)}" y1="20" x2="${X(a)}" y2="52" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/><line x1="${X(b)}" y1="20" x2="${X(b)}" y2="52" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>` + T(x0 + n * k + 2, 108, "cm", { f: 12, a: "end" });
    return `<svg viewBox="0 0 ${n * k + 28} 112" width="${n * k + 28}" style="max-width:100%" role="img" aria-label="A pencil lying above a ruler marked in centimetres and half centimetres">${g}</svg>`;
  }
  if (kind === "tworect") {   /* tworect 8x3;?x5;cm : rectangle A and rectangle B with their sides labelled (not to scale) */
    const [ra, rb, u] = arg.split(";"), lab = v => v === "?" ? "?" : v + " " + (u || "cm"), [al, aw] = ra.split("x"), [bl, bw] = rb.split("x");
    return `<svg viewBox="0 0 330 150" width="330" style="max-width:100%" role="img" aria-label="Rectangle A and rectangle B, not to scale"><rect x="52" y="34" width="118" height="56" ${ink} fill="#4c6ef5" fill-opacity=".12"/><rect x="232" y="34" width="84" height="84" ${ink} fill="#f08c00" fill-opacity=".12"/>
      ${T(111, 68, "A", { f: 17, b: 1 })}${T(274, 82, "B", { f: 17, b: 1 })}${T(111, 26, lab(al), { b: 1 })}${T(46, 67, lab(aw), { a: "end", b: 1 })}${T(274, 26, lab(bl), { b: 1 })}${T(226, 81, lab(bw), { a: "end", b: 1 })}${T(165, 144, "Not to scale", { f: 12 })}</svg>`;
  }
  if (kind === "quad4") {   /* quad4 110°,85°,95°,x : a four-sided shape with its four angles labelled, clockwise from the top left (not to scale) */
    const v = arg.split(","), pts = [[58, 30], [262, 52], [224, 160], [84, 148]], inn = [[84, 58], [232, 74], [208, 142], [100, 134]];
    return `<svg viewBox="0 0 320 196" width="310" style="max-width:100%" role="img" aria-label="A four-sided shape with angles ${v.join(", ")}"><polygon points="${pts.map(p => p.join(",")).join(" ")}" ${ink} fill="#4c6ef5" fill-opacity=".08"/>${inn.map(([x, y], i) => T(x, y, v[i], { f: /x/.test(v[i]) ? 18 : 15, b: 1, c: /\d/.test(v[i]) && !/x/.test(v[i]) ? "currentColor" : "#e03131" })).join("")}${T(160, 188, "Not to scale", { f: 12 })}</svg>`;
  }
  return "";
}
