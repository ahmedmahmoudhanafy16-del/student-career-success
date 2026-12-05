export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const ICONS = {
  school: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  account_tree: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="15" y="15" width="6" height="5" rx="1"/><path d="M9 6h6M12 6v11h3"/>',
  auto_stories: '<path d="M2 6s4-2 10 0v14c-6-2-10 0-10 0z"/><path d="M22 6s-4-2-10 0v14c6-2 10 0 10 0z"/>',
  groups: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  summarize: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  schema: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="8.5" y="15" width="7" height="6" rx="1"/><path d="M6.5 8v3h11V8M12 11v4"/>',
  bar_chart: '<path d="M3 20h18"/><rect x="5" y="10" width="3" height="7"/><rect x="10.5" y="6" width="3" height="11"/><rect x="16" y="3" width="3" height="14"/>',
  cleaning_services: '<path d="M12 2v7M5 9h14l-1.5 11h-11z"/><path d="M9 9v11M15 9v11"/>',
  scatter_plot: '<path d="M3 3v18h18"/><circle cx="8" cy="14" r="1.8" fill="currentColor"/><circle cx="12" cy="9" r="1.8" fill="currentColor"/><circle cx="17" cy="12" r="1.8" fill="currentColor"/><circle cx="16" cy="6" r="1.8" fill="currentColor"/>',
  hub: '<circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 6.5 3.2 3.2M17 6.5l-3.2 3.2M7 17.5l3.2-3.2M17 17.5l-3.2-3.2"/>',
  rocket_launch: '<path d="M12 2c4 3 6 7 6 12l-3 2v4l-3-2-3 2v-4l-3-2c0-5 2-9 6-12z"/><circle cx="12" cy="9" r="1.5"/>',
  verified: '<path d="M12 2l2.4 2.4h3.4v3.4L20.2 10.2l-2.4 2.4v3.4h-3.4L12 18.4l-2.4-2.4H6.2v-3.4L3.8 10.2l2.4-2.4V4.4h3.4z"/><path d="m9 10 2 2 4-4"/>',
  schedule: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3l-2-2"/><path d="m14 14 2 2a1 1 0 1 0 3-3l-5-5-4 4-3-3-4 4 6 6"/>',
  shield: '<path d="M12 2 4 5v6c0 5.5 3.4 10.2 8 11.7 4.6-1.5 8-6.2 8-11.7V5z"/>',
  trending_up: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  tune: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--surface)"/><circle cx="15" cy="12" r="2" fill="var(--surface)"/><circle cx="11" cy="18" r="2" fill="var(--surface)"/>',
  analytics: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  play_arrow: '<polygon points="6,4 20,12 6,20" fill="currentColor"/>',
};

export function iconSvg(name, cls = "svg-icon") {
  const inner = ICONS[name] || ICONS.analytics || ICONS.bar_chart;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

export function drawHorizontalBars(container, items, opts = {}) {
  const {
    labelKey = "label",
    valueKey = "value",
    maxVal = null,
    formatVal = (v) => String(v),
    colorFn = () => "var(--primary)",
    subKey = null,
  } = opts;

  const peak = maxVal !== null ? maxVal : Math.max(1e-6, ...items.map((d) => Math.abs(d[valueKey])));
  const rowsHtml = items
    .map((item) => {
      const raw = Number(item[valueKey]);
      const pct = Math.max(0, Math.min(100, (Math.abs(raw) / peak) * 100));
      const color = colorFn(item);
      const sub = subKey && item[subKey] ? `<span class="bar-sub">${escapeHtml(item[subKey])}</span>` : "";
      return `
        <div class="hbar-row">
          <div class="hbar-label" title="${escapeHtml(item[labelKey])}">
            ${escapeHtml(item[labelKey])}
          </div>
          <div class="hbar-track">
            <div class="hbar-fill" style="width:${pct.toFixed(1)}%;background:${color};"></div>
          </div>
          <div class="mono hbar-val">
            ${escapeHtml(formatVal(raw, item))} ${sub}
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = `<div style="padding-top:4px;">${rowsHtml}</div>`;
}

export function drawBoxplotSVG(container, audit) {
  const width = 620;
  const height = 135;
  const padL = 40;
  const padR = 30;
  const plotW = width - padL - padR;
  const maxX = 8.5;
  const xPos = (v) => padL + (v / maxX) * plotW;

  const ticks = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    .map((t) => {
      const x = xPos(t);
      return `
        <line x1="${x}" y1="88" x2="${x}" y2="95" stroke="#64748b" stroke-width="1"/>
        <text x="${x}" y="110" text-anchor="middle" font-size="11" fill="#475569" font-family="Consolas, monospace">${t}</text>
      `;
    })
    .join("");

  const x0 = xPos(audit.min);
  const x1 = xPos(audit.q1);
  const xMed = xPos(audit.median);
  const x3 = xPos(audit.q3);
  const xW = xPos(audit.upper_whisker);
  const x7 = xPos(7);
  const x8 = xPos(8);

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:${width}px;height:auto;display:block;">
      <line x1="${padL}" y1="88" x2="${width - padR}" y2="88" stroke="#cbd5e1" stroke-width="1"/>
      ${ticks}
      <text x="${width / 2}" y="128" text-anchor="middle" font-size="11.5" fill="#475569" font-weight="600">Number of Certifications</text>

      <!-- Whiskers -->
      <line x1="${x0}" y1="48" x2="${x1}" y2="48" stroke="#334155" stroke-width="2"/>
      <line x1="${x3}" y1="48" x2="${xW}" y2="48" stroke="#334155" stroke-width="2"/>
      <line x1="${x0}" y1="34" x2="${x0}" y2="62" stroke="#334155" stroke-width="2"/>
      <line x1="${xW}" y1="34" x2="${xW}" y2="62" stroke="#334155" stroke-width="2"/>

      <!-- IQR Box -->
      <rect x="${x1}" y="24" width="${x3 - x1}" height="48" fill="#f3f4f6" stroke="#111827" stroke-width="2" rx="3"/>
      <line x1="${xMed}" y1="24" x2="${xMed}" y2="72" stroke="#991b1b" stroke-width="3"/>

      <!-- Outliers (> 6) -->
      <circle cx="${x7}" cy="48" r="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
      <circle cx="${x8}" cy="48" r="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
      <text x="${(x7 + x8) / 2}" y="20" text-anchor="middle" font-size="11" fill="#b45309" font-weight="700">29 Outliers (&gt; 6)</text>

      <!-- Labels -->
      <text x="${x1}" y="16" text-anchor="middle" font-size="10.5" fill="#4b5563" font-family="Consolas, monospace">Q1=${audit.q1}</text>
      <text x="${xMed}" y="16" text-anchor="middle" font-size="10.5" fill="#991b1b" font-weight="700" font-family="Consolas, monospace">Med=${audit.median}</text>
      <text x="${x3}" y="16" text-anchor="middle" font-size="10.5" fill="#4b5563" font-family="Consolas, monospace">Q3=${audit.q3}</text>
    </svg>
  `;
}

export function drawConfusionMatrix(container, cm, title) {
  const tn = cm[0][0];
  const fp = cm[0][1];
  const fn = cm[1][0];
  const tp = cm[1][1];
  const total = tn + fp + fn + tp;
  const pct = (n) => ((n / total) * 100).toFixed(1);

  container.innerHTML = `
    <div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-bottom:8px;">${escapeHtml(title)}</div>
    <div class="cm-grid">
      <div></div>
      <div class="cm-head">Pred: Not Placed (0)</div>
      <div class="cm-head">Pred: Placed (1)</div>

      <div class="cm-head" style="justify-content:flex-end;">Actual:<br/>Not Placed (0)</div>
      <div class="cm-cell" style="background:#dcfce7;border-color:#bbf7d0;">
        <div class="cm-cell-num" style="color:#166534;">${tn.toLocaleString()}</div>
        <div class="cm-cell-sub" style="color:#166534;">TN (${pct(tn)}%)</div>
      </div>
      <div class="cm-cell" style="background:#fee2e2;border-color:#fecaca;">
        <div class="cm-cell-num" style="color:#991b1b;">${fp.toLocaleString()}</div>
        <div class="cm-cell-sub" style="color:#991b1b;">FP (${pct(fp)}%)</div>
      </div>

      <div class="cm-head" style="justify-content:flex-end;">Actual:<br/>Placed (1)</div>
      <div class="cm-cell" style="background:#fef3c7;border-color:#fde68a;">
        <div class="cm-cell-num" style="color:#b45309;">${fn.toLocaleString()}</div>
        <div class="cm-cell-sub" style="color:#b45309;">FN (${pct(fn)}%)</div>
      </div>
      <div class="cm-cell" style="background:#f3f4f6;border-color:#d1d5db;">
        <div class="cm-cell-num" style="color:#111827;">${tp.toLocaleString()}</div>
        <div class="cm-cell-sub" style="color:#111827;">TP (${pct(tp)}%)</div>
      </div>
    </div>
  `;
}

export function drawDecisionTreeSVG(container, nodes, activePathIds = []) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const activeSet = new Set(activePathIds || []);
  const hasTrace = activeSet.size > 0;

  // Assign tree layout coordinates recursively by leaf slot
  let leafIdx = 0;
  const coords = new Map();
  function assignCoords(id, depth) {
    const n = nodeMap.get(id);
    if (!n) return 0;
    let x;
    if (n.is_leaf) {
      x = leafIdx * 138 + 74;
      leafIdx += 1;
    } else {
      const lx = assignCoords(n.left, depth + 1);
      const rx = assignCoords(n.right, depth + 1);
      x = (lx + rx) / 2;
    }
    const y = depth * 108 + 42;
    coords.set(id, { x, y });
    return x;
  }
  assignCoords(0, 0);

  const width = Math.max(1080, leafIdx * 138 + 20);
  const height = 420;

  const edges = [];
  for (const n of nodes) {
    if (n.is_leaf) continue;
    const p = coords.get(n.id);
    for (const [childId, label] of [[n.left, "True"], [n.right, "False"]]) {
      const c = coords.get(childId);
      const onPath = activeSet.has(n.id) && activeSet.has(childId);
      const stroke = onPath ? "#991b1b" : "#9ca3af";
      const sw = onPath ? 3 : 1.4;
      const op = !hasTrace || onPath ? 1 : 0.35;
      const mx = (p.x + c.x) / 2;
      const my = (p.y + c.y) / 2;
      edges.push(`
        <line x1="${p.x}" y1="${p.y + 30}" x2="${c.x}" y2="${c.y - 30}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>
        <rect x="${mx - 18}" y="${my - 9}" width="36" height="16" rx="3" fill="#ffffff" opacity="${op}"/>
        <text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10" font-weight="700" fill="${onPath ? "#991b1b" : "#6b7280"}" opacity="${op}">${label}</text>
      `);
    }
  }

  const boxes = nodes.map((n) => {
    const { x, y } = coords.get(n.id);
    const onPath = activeSet.has(n.id);
    const op = !hasTrace || onPath ? 1 : 0.38;
    const w = 128;
    const h = 62;

    let fill = "#ffffff";
    let border = "#d1d5db";
    let badgeColor = "#111827";
    if (n.is_leaf) {
      fill = n.pred_class === 1 ? "#dcfce7" : "#fee2e2";
      border = n.pred_class === 1 ? "#15803d" : "#b91c1c";
      badgeColor = border;
    } else if (onPath) {
      fill = "#fef2f2";
      border = "#991b1b";
    }
    if (onPath) {
      border = "#991b1b";
    }

    const titleLine = n.is_leaf
      ? (n.pred_class === 1 ? "Predict: PLACED" : "Predict: NOT PLACED")
      : `${n.feature === "Employability_Score" ? "Emp" : "Int"} <= ${n.threshold}`;

    return `
      <g opacity="${op}">
        <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${border}" stroke-width="${onPath ? 2.6 : 1.4}"/>
        <text x="${x}" y="${y - 12}" text-anchor="middle" font-size="10" font-weight="700" fill="${n.is_leaf ? badgeColor : "#0f172a"}" font-family="Consolas, monospace">${escapeHtml(titleLine)}</text>
        <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9.5" fill="#475569" font-family="Consolas, monospace">gini=${n.gini} | n=${n.samples.toLocaleString()}</text>
        <text x="${x}" y="${y + 19}" text-anchor="middle" font-size="9.5" fill="#334155" font-family="Consolas, monospace">[${n.counts[0].toLocaleString()}, ${n.counts[1].toLocaleString()}]</text>
      </g>
    `;
  });

  container.innerHTML = `
    <svg class="tree-svg-responsive" viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;">
      ${edges.join("")}
      ${boxes.join("")}
    </svg>
  `;
}

export function drawCorrelationHeatmap(container, matrix) {
  const labels = matrix.labels;
  const vals = matrix.values;
  const shortLabel = (s) =>
    s
      .replace("Attendance_Percentage", "Attendance")
      .replace("Study_Hours_Per_Week", "Study_Hrs")
      .replace("Programming_Skill", "Prog_Skill")
      .replace("Projects_Completed", "Projects")
      .replace("Communication_Skills", "Comm")
      .replace("Problem_Solving", "Prob_Solve")
      .replace("Interview_Score", "Interview")
      .replace("Employability_Score", "Employability");

  const cellColor = (v) => {
    if (v >= 0.999) return "background:#111827;color:#ffffff;";
    if (v >= 0.5) return "background:#fee2e2;color:#991b1b;font-weight:700;";
    if (v >= 0.35) return "background:#f3f4f6;color:#111827;font-weight:600;";
    if (v >= 0.15) return "background:#f9fafb;color:#4b5563;";
    if (v < 0) return "background:#fef2f2;color:#b91c1c;";
    return "background:#ffffff;color:#6b7280;";
  };

  container.innerHTML = `
    <div class="table-wrap" style="max-height:390px;overflow:auto;">
      <table style="font-size:10.5px;border-collapse:collapse;">
        <thead>
          <tr>
            <th style="position:sticky;left:0;z-index:2;background:var(--surface-alt);">Feature</th>
            ${labels.map((l) => `<th title="${escapeHtml(l)}" style="padding:5px 6px;text-align:center;">${escapeHtml(shortLabel(l))}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${labels
            .map(
              (rowL, r) => `
            <tr>
              <td class="mono" style="position:sticky;left:0;background:var(--surface-alt);color:var(--ink);font-weight:700;padding:5px 7px;white-space:nowrap;">${escapeHtml(shortLabel(rowL))}</td>
              ${vals[r]
                .map(
                  (v, c) =>
                    `<td class="mono" title="${escapeHtml(rowL)} × ${escapeHtml(labels[c])}: ${v.toFixed(2)}" style="padding:5px 6px;text-align:center;${cellColor(v)}">${v.toFixed(2)}</td>`
                )
                .join("")}
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

export function drawEpochChartSVG(container, epochs, mode = "acc") {
  const w = 520;
  const h = 230;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const pw = w - padL - padR;
  const ph = h - padT - padB;

  const isAcc = mode === "acc";
  const minY = isAcc ? 0.78 : 0.38;
  const maxY = isAcc ? 0.84 : 0.45;
  const xOf = (i) => padL + (i / Math.max(1, epochs.length - 1)) * pw;
  const yOf = (v) => padT + ((maxY - v) / (maxY - minY)) * ph;

  const ticks = isAcc ? [0.79, 0.80, 0.81, 0.82, 0.83] : [0.39, 0.40, 0.41, 0.42, 0.43, 0.44];
  const gridLines = ticks.map((v) => {
    const y = yOf(v);
    const lbl = isAcc ? `${(v * 100).toFixed(0)}%` : v.toFixed(2);
    return `
      <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#64748b" font-family="Consolas, monospace">${lbl}</text>
    `;
  });

  const trKey = isAcc ? "train_acc" : "train_loss";
  const teKey = isAcc ? "test_acc" : "test_loss";
  const trPts = epochs.map((e, i) => `${xOf(i)},${yOf(e[trKey])}`).join(" ");
  const tePts = epochs.map((e, i) => `${xOf(i)},${yOf(e[teKey])}`).join(" ");

  const dots = epochs.map((e, i) => `
    <circle cx="${xOf(i)}" cy="${yOf(e[trKey])}" r="4" fill="#111827"/>
    <circle cx="${xOf(i)}" cy="${yOf(e[teKey])}" r="4" fill="#991b1b"/>
    <text x="${xOf(i)}" y="${h - 14}" text-anchor="middle" font-size="11" fill="#4b5563" font-family="Consolas, monospace">Epoch ${e.epoch}</text>
  `);

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
      ${gridLines.join("")}
      <polyline fill="none" stroke="#111827" stroke-width="2.4" points="${trPts}"/>
      <polyline fill="none" stroke="#991b1b" stroke-width="2.4" points="${tePts}"/>
      ${dots.join("")}
    </svg>
    <div class="legend-row">
      <span><span class="legend-dot" style="background:#111827;"></span>${isAcc ? "Train Accuracy" : "Train Cross-Entropy Loss"}</span>
      <span><span class="legend-dot" style="background:#991b1b;"></span>${isAcc ? "Test Accuracy (10,000 samples)" : "Test Cross-Entropy Loss"}</span>
    </div>
  `;
}

export function drawElbowSVG(container, elbow) {
  const w = 520;
  const h = 235;
  const padL = 64;
  const padR = 20;
  const padT = 22;
  const padB = 38;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const maxW = 105000;

  const xOf = (k) => padL + ((k - 1) / 9) * pw;
  const yOf = (val) => padT + ((maxW - val) / maxW) * ph;

  const grids = [20000, 40000, 60000, 80000, 100000].map((val) => {
    const y = yOf(val);
    return `
      <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#64748b" font-family="Consolas, monospace">${(val / 1000).toFixed(0)}k</text>
    `;
  });

  const pts = elbow.map((d) => `${xOf(d.k)},${yOf(d.wcss)}`).join(" ");
  const markers = elbow.map((d) => {
    const isK2 = d.k === 2;
    return `
      <circle cx="${xOf(d.k)}" cy="${yOf(d.wcss)}" r="${isK2 ? 6.5 : 4}" fill="${isK2 ? "#991b1b" : "#111827"}" stroke="#ffffff" stroke-width="1.5"/>
      <text x="${xOf(d.k)}" y="${h - 14}" text-anchor="middle" font-size="11" font-weight="${isK2 ? "700" : "400"}" fill="${isK2 ? "#991b1b" : "#4b5563"}" font-family="Consolas, monospace">K=${d.k}</text>
    `;
  });

  const k2x = xOf(2);
  const k2y = yOf(elbow[1].wcss);

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
      ${grids.join("")}
      <line x1="${k2x}" y1="${padT}" x2="${k2x}" y2="${h - padB}" stroke="#991b1b" stroke-dasharray="4 3" stroke-width="1.5"/>
      <polyline fill="none" stroke="#111827" stroke-width="2.4" points="${pts}"/>
      ${markers.join("")}
      <text x="${k2x + 10}" y="${k2y - 10}" font-size="11" font-weight="700" fill="#991b1b">Elbow at K=2 (-59.9% WCSS)</text>
    </svg>
  `;
}

function bindCanvasReadout(canvas, w, h, padL, padT, pw, ph, defaultText, formatText) {
  const getReadout = () => canvas.parentElement && canvas.parentElement.querySelector(".canvas-readout");
  const updateFromClient = (clientX, clientY) => {
    const readout = getReadout();
    if (!readout) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * w;
    const sy = ((clientY - rect.top) / rect.height) * h;
    if (sx < padL || sx > padL + pw || sy < padT || sy > padT + ph) {
      readout.textContent = defaultText;
      return;
    }
    readout.textContent = formatText(sx, sy);
  };
  canvas.onpointermove = (ev) => updateFromClient(ev.clientX, ev.clientY);
  canvas.onclick = (ev) => updateFromClient(ev.clientX, ev.clientY);
  canvas.ontouchstart = (ev) => {
    if (ev.touches && ev.touches[0]) updateFromClient(ev.touches[0].clientX, ev.touches[0].clientY);
  };
  canvas.ontouchmove = (ev) => {
    if (ev.touches && ev.touches[0]) updateFromClient(ev.touches[0].clientX, ev.touches[0].clientY);
  };
  canvas.onmouseleave = () => {
    const readout = getReadout();
    if (readout) readout.textContent = defaultText;
  };
}

function setupCanvas(canvas, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = cssW * dpr;
  canvas.height = cssH * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function getOrBuildStaticLayer(canvas, cacheKey, cssW, cssH, drawStatic) {
  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (
    canvas._staticCanvas &&
    canvas._staticCacheKey === cacheKey &&
    canvas._staticCanvas.width === targetW &&
    canvas._staticCanvas.height === targetH
  ) {
    const ctx = setupCanvas(canvas, cssW, cssH);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(canvas._staticCanvas, 0, 0);
    ctx.restore();
    return ctx;
  }

  const off = canvas._staticCanvas || document.createElement("canvas");
  off.width = targetW;
  off.height = targetH;
  const offCtx = off.getContext("2d");
  offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawStatic(offCtx);
  canvas._staticCanvas = off;
  canvas._staticCacheKey = cacheKey;

  const ctx = setupCanvas(canvas, cssW, cssH);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(off, 0, 0);
  ctx.restore();
  return ctx;
}

function drawInteractiveFocusOverlay(ctx, cfg, focusPoint, isDraggable, isDragging) {
  if (!focusPoint) return;
  const { padL, padT, pw, ph, empMin, empMax, intMin, intMax } = cfg;
  const clampEmp = Math.max(empMin, Math.min(empMax, focusPoint.emp));
  const clampInt = Math.max(intMin, Math.min(intMax, focusPoint.int));
  const fx = padL + ((clampEmp - empMin) / (empMax - empMin)) * pw;
  const fy = padT + ((intMax - clampInt) / (intMax - intMin)) * ph;

  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(fx, padT);
  ctx.lineTo(fx, padT + ph);
  ctx.moveTo(padL, fy);
  ctx.lineTo(padL + pw, fy);
  ctx.stroke();
  ctx.setLineDash([]);

  if (isDraggable) {
    ctx.beginPath();
    ctx.arc(fx, fy, isDragging ? 15 : 12.5, 0, Math.PI * 2);
    ctx.fillStyle = isDragging ? "rgba(0, 122, 255, 0.28)" : "rgba(0, 122, 255, 0.14)";
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(fx, fy, isDraggable ? (isDragging ? 9 : 8) : 7, 0, Math.PI * 2);
  ctx.fillStyle = "#111827";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  if (isDraggable && isDragging) {
    ctx.beginPath();
    ctx.arc(fx, fy, 11.5, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#007aff";
    ctx.stroke();
  }

  if (isDraggable) {
    const label = `Emp ${clampEmp.toFixed(1)} · Int ${Math.round(clampInt)}`;
    ctx.font = "700 10.5px Consolas, monospace";
    const textW = ctx.measureText(label).width;
    const badgeW = textW + 14;
    const badgeH = 20;
    const placeLeft = fx + badgeW + 16 > padL + pw;
    const placeBelow = fy - badgeH - 12 < padT;
    const bx = placeLeft ? Math.max(padL + 4, fx - badgeW - 12) : Math.min(padL + pw - badgeW - 4, fx + 12);
    const by = placeBelow ? Math.min(padT + ph - badgeH - 4, fy + 12) : Math.max(padT + 4, fy - badgeH - 10);

    ctx.fillStyle = isDragging ? "rgba(0, 122, 255, 0.94)" : "rgba(17, 24, 39, 0.90)";
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(bx, by, badgeW, badgeH, 5);
    } else {
      ctx.rect(bx, by, badgeW, badgeH);
    }
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 7, by + badgeH / 2 + 0.5);
    ctx.textBaseline = "alphabetic";
  }
}

function bindDraggablePlot(canvas, cfg) {
  canvas.classList.add("is-draggable-plot");
  canvas._dragCfg = cfg;
  const getReadout = () => canvas.parentElement && canvas.parentElement.querySelector(".canvas-readout");
  const showPinnedReadout = () => {
    const c = canvas._dragCfg;
    const ro = getReadout();
    if (!c || !ro || !c.focusPoint) return;
    ro.textContent = c.describePinned(c.focusPoint.emp, c.focusPoint.int, canvas.dataset.dragging === "1");
  };
  showPinnedReadout();

  if (canvas._dragBound) return;
  canvas._dragBound = true;
  canvas.onpointermove = null;
  canvas.onclick = null;
  canvas.ontouchstart = null;
  canvas.ontouchmove = null;
  canvas.onmouseleave = null;

  const dragState = { active: false, pointerId: null, offX: 0, offY: 0, lastEmp: null, lastInt: null };

  const toCanvasPoint = (ev, c) => {
    const rect = canvas.getBoundingClientRect();
    return {
      sx: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * c.w,
      sy: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * c.h,
    };
  };

  const toDataCoords = (sx, sy, c) => {
    const rawEmp = c.empMin + ((sx - c.padL) / c.pw) * (c.empMax - c.empMin);
    const rawInt = c.intMax - ((sy - c.padT) / c.ph) * (c.intMax - c.intMin);
    const emp = Math.round(Math.max(c.empMin, Math.min(c.empMax, rawEmp)) * 2) / 2;
    const intVal = Math.round(Math.max(c.intMin, Math.min(c.intMax, rawInt)));
    return { emp, int: intVal };
  };

  canvas.addEventListener("pointerdown", (ev) => {
    const c = canvas._dragCfg;
    if (!c || !c.dragController) return;
    if (ev.button && ev.button !== 0) return;
    const { sx, sy } = toCanvasPoint(ev, c);
    const fp = c.focusPoint || { emp: 185, int: 67 };
    const dotSx = c.padL + ((fp.emp - c.empMin) / (c.empMax - c.empMin)) * c.pw;
    const dotSy = c.padT + ((c.intMax - fp.int) / (c.intMax - c.intMin)) * c.ph;
    const dist = Math.hypot(sx - dotSx, sy - dotSy);
    const inPlot = sx >= c.padL - 14 && sx <= c.padL + c.pw + 14 && sy >= c.padT - 14 && sy <= c.padT + c.ph + 14;
    if (dist > 24 && !inPlot) return;

    ev.preventDefault();
    dragState.active = true;
    dragState.pointerId = ev.pointerId;
    dragState.offX = dist <= 16 ? dotSx - sx : 0;
    dragState.offY = dist <= 16 ? dotSy - sy : 0;
    canvas.dataset.dragging = "1";
    canvas.style.cursor = "grabbing";
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch (_) {}

    const pt = toDataCoords(sx + dragState.offX, sy + dragState.offY, c);
    dragState.lastEmp = pt.emp;
    dragState.lastInt = pt.int;
    c.dragController.onChange(pt.emp, pt.int, "start");
  });

  canvas.addEventListener("pointermove", (ev) => {
    const c = canvas._dragCfg;
    if (!c || !c.dragController) return;
    const { sx, sy } = toCanvasPoint(ev, c);

    if (dragState.active) {
      ev.preventDefault();
      const pt = toDataCoords(sx + dragState.offX, sy + dragState.offY, c);
      if (pt.emp !== dragState.lastEmp || pt.int !== dragState.lastInt) {
        dragState.lastEmp = pt.emp;
        dragState.lastInt = pt.int;
        c.dragController.onChange(pt.emp, pt.int, "move");
      }
      return;
    }

    const fp = c.focusPoint || { emp: 185, int: 67 };
    const dotSx = c.padL + ((fp.emp - c.empMin) / (c.empMax - c.empMin)) * c.pw;
    const dotSy = c.padT + ((c.intMax - fp.int) / (c.intMax - c.intMin)) * c.ph;
    const dist = Math.hypot(sx - dotSx, sy - dotSy);
    const inPlot = sx >= c.padL && sx <= c.padL + c.pw && sy >= c.padT && sy <= c.padT + c.ph;
    canvas.style.cursor = dist <= 18 ? "grab" : inPlot ? "crosshair" : "default";

    const ro = getReadout();
    if (ro) {
      if (inPlot) {
        const hoverPt = toDataCoords(sx, sy, c);
        ro.textContent = c.describeHover(hoverPt.emp, hoverPt.int, fp.emp, fp.int);
      } else {
        ro.textContent = c.describePinned(fp.emp, fp.int, false);
      }
    }
  });

  const finishDrag = (ev) => {
    if (!dragState.active) return;
    const c = canvas._dragCfg;
    dragState.active = false;
    delete canvas.dataset.dragging;
    canvas.style.cursor = "grab";
    if (dragState.pointerId !== null) {
      try {
        canvas.releasePointerCapture(dragState.pointerId);
      } catch (_) {}
      dragState.pointerId = null;
    }
    if (c && c.dragController && dragState.lastEmp !== null && dragState.lastInt !== null) {
      c.dragController.onChange(dragState.lastEmp, dragState.lastInt, "end");
    }
  };

  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);
  canvas.addEventListener("pointerleave", () => {
    if (!dragState.active) showPinnedReadout();
  });
}

export function drawBoundaryCanvas(canvas, gridObj, modelKey, sample2d, focusPoint = null, dragController = null) {
  const w = 560;
  const h = 340;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 42;
  const pw = w - padL - padR;
  const ph = h - padT - padB;

  const empMin = 80;
  const empMax = 280;
  const intMin = 15;
  const intMax = 100;
  const xOf = (e) => padL + ((e - empMin) / (empMax - empMin)) * pw;
  const yOf = (i) => padT + ((intMax - i) / (intMax - intMin)) * ph;

  const probs = gridObj[modelKey];
  const rows = probs.length;
  const cols = probs[0].length;
  const dpr = window.devicePixelRatio || 1;
  const cacheKey = `boundary:${modelKey}:${w}:${h}:${dpr}:${rows}x${cols}:${sample2d.length}`;

  const ctx = getOrBuildStaticLayer(canvas, cacheKey, w, h, (sctx) => {
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      const yTop = r === rows - 1 ? padT : Math.round(padT + (1 - (r + 0.5) / (rows - 1)) * ph);
      const yBot = r === 0 ? padT + ph : Math.round(padT + (1 - (r - 0.5) / (rows - 1)) * ph);
      for (let c = 0; c < cols; c++) {
        const xLeft = c === 0 ? padL : Math.round(padL + ((c - 0.5) / (cols - 1)) * pw);
        const xRight = c === cols - 1 ? padL + pw : Math.round(padL + ((c + 0.5) / (cols - 1)) * pw);
        const p = probs[r][c];
        if (p >= 0.5) {
          const a = 0.08 + (p - 0.5) * 0.34;
          const rr = Math.round(255 * (1 - a) + 15 * a);
          const gg = Math.round(255 * (1 - a) + 118 * a);
          const bb = Math.round(255 * (1 - a) + 110 * a);
          sctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
        } else {
          const a = 0.08 + (0.5 - p) * 0.36;
          const rr = Math.round(255 * (1 - a) + 185 * a);
          const gg = Math.round(255 * (1 - a) + 28 * a);
          const bb = Math.round(255 * (1 - a) + 28 * a);
          sctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
        }
        sctx.fillRect(xLeft, yTop, Math.max(1, xRight - xLeft), Math.max(1, yBot - yTop));
      }
    }

    sctx.strokeStyle = "#cbd5e1";
    sctx.lineWidth = 1;
    sctx.strokeRect(padL, padT, pw, ph);

    sctx.fillStyle = "#475569";
    sctx.font = "11px Consolas, monospace";
    sctx.textAlign = "center";
    for (const e of [100, 140, 180, 220, 260]) {
      const x = xOf(e);
      sctx.fillText(String(e), x, h - 22);
      sctx.beginPath();
      sctx.moveTo(x, padT + ph);
      sctx.lineTo(x, padT + ph + 4);
      sctx.stroke();
    }
    sctx.textAlign = "right";
    for (const iv of [20, 40, 60, 80, 100]) {
      const y = yOf(iv);
      sctx.fillText(String(iv), padL - 7, y + 4);
      sctx.beginPath();
      sctx.moveTo(padL - 4, y);
      sctx.lineTo(padL, y);
      sctx.stroke();
    }

    sctx.fillStyle = "#0f172a";
    sctx.font = "600 11.5px Segoe UI, sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("Employability_Score", padL + pw / 2, h - 6);
    sctx.save();
    sctx.translate(14, padT + ph / 2);
    sctx.rotate(-Math.PI / 2);
    sctx.fillText("Interview_Score", 0, 0);
    sctx.restore();

    for (const pt of sample2d) {
      const px = xOf(pt.emp);
      const py = yOf(pt.int);
      sctx.beginPath();
      sctx.arc(px, py, 2.3, 0, Math.PI * 2);
      sctx.fillStyle = pt.placed === 1 ? "rgba(21, 128, 61, 0.55)" : "rgba(185, 28, 28, 0.65)";
      sctx.fill();
    }
  });

  const cfg = { w, h, padL, padT, pw, ph, empMin, empMax, intMin, intMax, focusPoint, dragController };
  drawInteractiveFocusOverlay(ctx, cfg, focusPoint, Boolean(dragController), canvas.dataset.dragging === "1");

  const surfaceAt = (empVal, intVal) => {
    const colIdx = Math.max(0, Math.min(cols - 1, Math.round(((empVal - empMin) / (empMax - empMin)) * (cols - 1))));
    const rowIdx = Math.max(0, Math.min(rows - 1, Math.round(((intVal - intMin) / (intMax - intMin)) * (rows - 1))));
    const pPlaced = probs[rowIdx][colIdx];
    const predLbl = pPlaced >= 0.5 ? "Placed" : "Not Placed";
    return { pPlaced, predLbl };
  };

  if (dragController) {
    bindDraggablePlot(canvas, {
      ...cfg,
      describePinned: (empVal, intVal, active) => {
        const { pPlaced, predLbl } = surfaceAt(empVal, intVal);
        const prefix = active ? "Dragging Pin" : "Pinned";
        return `${prefix}: Employability=${empVal.toFixed(1)} · Interview=${Math.round(intVal)} · Surface P(Placed)=${(pPlaced * 100).toFixed(1)}% (${predLbl})`;
      },
      describeHover: (hEmp, hInt, pEmp, pInt) => {
        const { pPlaced, predLbl } = surfaceAt(hEmp, hInt);
        return `Cursor: Employability=${hEmp.toFixed(1)} · Interview=${Math.round(hInt)} (${(pPlaced * 100).toFixed(1)}% ${predLbl}) | Pinned: (${pEmp.toFixed(1)}, ${Math.round(pInt)})`;
      },
    });
    return;
  }

  bindCanvasReadout(
    canvas,
    w,
    h,
    padL,
    padT,
    pw,
    ph,
    "Hover or tap inside the plot to inspect Employability, Interview & P(Placed).",
    (sx, sy) => {
      const empVal = empMin + ((sx - padL) / pw) * (empMax - empMin);
      const intVal = intMax - ((sy - padT) / ph) * (intMax - intMin);
      const { pPlaced, predLbl } = surfaceAt(empVal, intVal);
      return `Cursor: Employability=${empVal.toFixed(1)} · Interview=${Math.round(intVal)} · Surface P(Placed)=${(pPlaced * 100).toFixed(1)}% (${predLbl})`;
    }
  );
}

export function drawRegressionCanvas(canvas, regObj, focusPoint = null) {
  const w = 560;
  const h = 320;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 42;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const ctx = setupCanvas(canvas, w, h);

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  const minR = 45;
  const maxR = 102;
  const minS = 20000;
  const maxS = 115000;
  const xOf = (r) => padL + ((r - minR) / (maxR - minR)) * pw;
  const yOf = (s) => padT + ((maxS - s) / (maxS - minS)) * ph;

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#475569";
  ctx.font = "11px Consolas, monospace";
  ctx.textAlign = "right";
  for (const sal of [30000, 50000, 70000, 90000, 110000]) {
    const y = yOf(sal);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + pw, y);
    ctx.stroke();
    ctx.fillText(`$${sal / 1000}k`, padL - 7, y + 4);
  }

  ctx.textAlign = "center";
  for (const r of [50, 60, 70, 80, 90, 100]) {
    const x = xOf(r);
    ctx.fillText(String(r), x, h - 22);
  }

  ctx.strokeStyle = "#cbd5e1";
  ctx.strokeRect(padL, padT, pw, ph);

  // Scatter points
  ctx.fillStyle = "rgba(17, 24, 39, 0.28)";
  for (const pt of regObj.scatter_sample) {
    ctx.beginPath();
    ctx.arc(xOf(pt.resume), yOf(pt.salary), 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Regression line
  const p0 = regObj.line_points[0];
  const p1 = regObj.line_points[1];
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(xOf(p0.resume), yOf(p0.salary));
  ctx.lineTo(xOf(p1.resume), yOf(p1.salary));
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.font = "600 11.5px Segoe UI, sans-serif";
  ctx.fillText("Resume_Score (Notice ceiling stack at 100)", padL + pw / 2, h - 6);

  if (focusPoint) {
    const fx = xOf(Math.max(minR, Math.min(100, focusPoint.resume)));
    const fy = yOf(Math.max(minS, Math.min(maxS, focusPoint.salary)));
    ctx.beginPath();
    ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#15803d";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  bindCanvasReadout(
    canvas,
    w,
    h,
    padL,
    padT,
    pw,
    ph,
    "Hover or tap across the chart to inspect OLS predicted salary for any Resume_Score.",
    (sx) => {
      const rScore = Math.max(44, Math.min(100, minR + ((sx - padL) / pw) * (maxR - minR)));
      const est = Math.round(regObj.slope * rScore + regObj.intercept);
      return `Resume_Score=${Math.round(rScore)} -> OLS Expected Starting Salary: $${est.toLocaleString("en-US")} (Slope +$${Math.round(regObj.slope)}/pt)`;
    }
  );
}

export function drawClusterCanvas(canvas, sample2d, clusterStats, focusPoint = null, dragController = null) {
  const w = 560;
  const h = 320;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 42;
  const pw = w - padL - padR;
  const ph = h - padT - padB;

  const empMin = 80;
  const empMax = 280;
  const intMin = 15;
  const intMax = 100;
  const xOf = (e) => padL + ((e - empMin) / (empMax - empMin)) * pw;
  const yOf = (i) => padT + ((intMax - i) / (intMax - intMin)) * ph;

  const dpr = window.devicePixelRatio || 1;
  const cacheKey = `kmeans:${w}:${h}:${dpr}:${sample2d.length}:${clusterStats.map((c) => c.center_emp).join(",")}`;

  const ctx = getOrBuildStaticLayer(canvas, cacheKey, w, h, (sctx) => {
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(0, 0, w, h);

    sctx.strokeStyle = "#e2e8f0";
    sctx.lineWidth = 1;
    sctx.fillStyle = "#475569";
    sctx.font = "11px Consolas, monospace";
    sctx.textAlign = "right";
    for (const iv of [20, 40, 60, 80, 100]) {
      const y = yOf(iv);
      sctx.beginPath();
      sctx.moveTo(padL, y);
      sctx.lineTo(padL + pw, y);
      sctx.stroke();
      sctx.fillText(String(iv), padL - 7, y + 4);
    }
    sctx.textAlign = "center";
    for (const e of [100, 140, 180, 220, 260]) {
      sctx.fillText(String(e), xOf(e), h - 22);
    }
    sctx.strokeStyle = "#cbd5e1";
    sctx.strokeRect(padL, padT, pw, ph);

    for (const pt of sample2d) {
      sctx.beginPath();
      sctx.arc(xOf(pt.emp), yOf(pt.int), 2.7, 0, Math.PI * 2);
      sctx.fillStyle = pt.cluster === 0 ? "rgba(17, 24, 39, 0.50)" : "rgba(153, 27, 27, 0.56)";
      sctx.fill();
    }

    for (const c of clusterStats) {
      const cx = xOf(c.center_emp);
      const cy = yOf(c.center_int);
      sctx.fillStyle = "#ffffff";
      sctx.strokeStyle = "#111827";
      sctx.lineWidth = 2.5;
      sctx.beginPath();
      sctx.arc(cx, cy, 8, 0, Math.PI * 2);
      sctx.fill();
      sctx.stroke();

      sctx.fillStyle = "#111827";
      sctx.font = "700 11px Consolas, monospace";
      sctx.textAlign = "center";
      sctx.fillText(`C${c.cluster} (${c.center_emp}, ${c.center_int})`, cx, cy - 12);
    }

    sctx.fillStyle = "#111827";
    sctx.font = "600 11.5px Segoe UI, sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("Employability_Score", padL + pw / 2, h - 6);
    sctx.save();
    sctx.translate(14, padT + ph / 2);
    sctx.rotate(-Math.PI / 2);
    sctx.fillText("Interview_Score", 0, 0);
    sctx.restore();
  });

  const cfg = { w, h, padL, padT, pw, ph, empMin, empMax, intMin, intMax, focusPoint, dragController };
  if (dragController) {
    drawInteractiveFocusOverlay(ctx, cfg, focusPoint, true, canvas.dataset.dragging === "1");
  } else if (focusPoint) {
    const fx = xOf(Math.max(empMin, Math.min(empMax, focusPoint.emp)));
    const fy = yOf(Math.max(intMin, Math.min(intMax, focusPoint.int)));
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#15803d";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  const nearestClusterAt = (empVal, intVal) => {
    const d0 = Math.hypot((empVal - clusterStats[0].center_emp) / 26.82, (intVal - clusterStats[0].center_int) / 12.58);
    const d1 = Math.hypot((empVal - clusterStats[1].center_emp) / 26.82, (intVal - clusterStats[1].center_int) / 12.58);
    return d0 <= d1 ? clusterStats[0] : clusterStats[1];
  };

  if (dragController) {
    bindDraggablePlot(canvas, {
      ...cfg,
      describePinned: (empVal, intVal, active) => {
        const near = nearestClusterAt(empVal, intVal);
        const prefix = active ? "Dragging Pin" : "Pinned";
        return `${prefix}: Employability=${empVal.toFixed(1)}, Interview=${Math.round(intVal)} · Nearest: C${near.cluster} (${near.label}, ${near.placed_rate}% placed)`;
      },
      describeHover: (hEmp, hInt, pEmp, pInt) => {
        const near = nearestClusterAt(hEmp, hInt);
        return `Cursor: Employability=${hEmp.toFixed(1)}, Interview=${Math.round(hInt)} · Nearest: C${near.cluster} (${near.label}) | Pinned: (${pEmp.toFixed(1)}, ${Math.round(pInt)})`;
      },
    });
    return;
  }

  bindCanvasReadout(
    canvas,
    w,
    h,
    padL,
    padT,
    pw,
    ph,
    "Hover or tap inside the scatter plot to compare coordinates against Cluster 0 & Cluster 1 centroids.",
    (sx, sy) => {
      const empVal = empMin + ((sx - padL) / pw) * (empMax - empMin);
      const intVal = intMax - ((sy - padT) / ph) * (intMax - intMin);
      const near = nearestClusterAt(empVal, intVal);
      return `Cursor: Employability=${empVal.toFixed(1)}, Interview=${Math.round(intVal)} · Nearest: C${near.cluster} (${near.label}, ${near.placed_rate}% placed)`;
    }
  );
}
