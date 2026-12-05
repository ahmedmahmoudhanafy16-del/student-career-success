(function () {
function escapeHtml(str) {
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

function iconSvg(name, cls = "svg-icon") {
  const inner = ICONS[name] || ICONS.analytics || ICONS.bar_chart;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function drawHorizontalBars(container, items, opts = {}) {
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

function drawBoxplotSVG(container, audit) {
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

function drawConfusionMatrix(container, cm, title) {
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

function drawDecisionTreeSVG(container, nodes, activePathIds = []) {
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

function drawCorrelationHeatmap(container, matrix) {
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

function renderCorrelationHeatmapInterface(container, opts) {
  if (!container || !opts || !opts.matrix) return;
  const {
    matrix,
    correlationsClean = [],
    describeStats = [],
    uiState,
    context = "models",
    getPredictorValues,
    onApplyFeatureValue,
    onJumpToPredictor,
  } = opts;

  const labels = matrix.labels || [];
  const vals = matrix.values || [];
  const modelInputs = new Set(["Employability_Score", "Interview_Score", "Resume_Score"]);

  const shortLabel = (s) =>
    s
      .replace("Attendance_Percentage", "Attendance")
      .replace("Study_Hours_Per_Week", "Study_Hrs")
      .replace("Programming_Skill", "Prog_Skill")
      .replace("Projects_Completed", "Projects")
      .replace("Communication_Skills", "Comm")
      .replace("Problem_Solving", "Prob_Solve")
      .replace("Interview_Score", "Interview")
      .replace("Employability_Score", "Employability")
      .replace("Certifications", "Certs");

  const statsMap = new Map(describeStats.map((d) => [d.feature, d]));
  const targetCorrMap = new Map(correlationsClean.map((c) => [c.feature, Number(c.corr)]));

  const cellStyle = (v) => {
    if (v >= 0.999) return "background:#111827;color:#ffffff;font-weight:700;";
    if (v >= 0.55) {
      const t = Math.min(1, (v - 0.55) / 0.35);
      const r = Math.round(185 - t * 32);
      const g = Math.round(45 - t * 20);
      const b = Math.round(45 - t * 20);
      return `background:rgb(${r},${g},${b});color:#ffffff;font-weight:700;`;
    }
    if (v >= 0.30) {
      const t = (v - 0.30) / 0.25;
      const r = Math.round(254 - t * 12);
      const g = Math.round(226 - t * 62);
      const b = Math.round(226 - t * 62);
      return `background:rgb(${r},${g},${b});color:#7f1d1d;font-weight:600;`;
    }
    if (v >= 0.14) return "background:#eef2ff;color:#1e293b;";
    if (v < 0) return "background:#dbeafe;color:#1e3a8a;";
    return "background:#f8fafc;color:#475569;";
  };

  if (typeof uiState.row !== "number" || uiState.row < 0 || uiState.row >= labels.length) {
    uiState.row = Math.max(0, labels.indexOf("Employability_Score"));
  }
  if (typeof uiState.col !== "number" || uiState.col < 0 || uiState.col >= labels.length) {
    uiState.col = Math.max(0, labels.indexOf("Interview_Score"));
  }
  if (!uiState.view) uiState.view = "matrix";
  if (!uiState.subset) uiState.subset = "all";
  if (typeof uiState.minAbs !== "number") uiState.minAbs = 0;

  const topIndices = labels
    .map((l, idx) => ({ l, idx, tc: Math.abs(targetCorrMap.get(l) || 0) }))
    .filter((x) => modelInputs.has(x.l) || x.tc >= 0.25)
    .map((x) => x.idx);

  const visibleIndices = uiState.subset === "top" && topIndices.length >= 3
    ? topIndices
    : labels.map((_, i) => i);

  if (!visibleIndices.includes(uiState.row)) uiState.row = visibleIndices[0];
  if (!visibleIndices.includes(uiState.col)) uiState.col = visibleIndices[Math.min(1, visibleIndices.length - 1)];

  const describeFeatureLine = (feat) => {
    const tc = targetCorrMap.get(feat);
    const st = statsMap.get(feat);
    const liveVals = typeof getPredictorValues === "function" ? getPredictorValues() : null;
    const liveNum = liveVals && Object.prototype.hasOwnProperty.call(liveVals, feat) ? liveVals[feat] : null;
    const parts = [];
    if (typeof tc === "number") parts.push(`Placement r = ${tc.toFixed(2)}`);
    if (st) parts.push(`Mean ${st.mean} (Range ${st.min}–${st.max})`);
    if (liveNum !== null && liveNum !== undefined) {
      const formatted = feat === "Employability_Score" ? Number(liveNum).toFixed(1) : Math.round(liveNum);
      parts.push(`Current Input: ${formatted}`);
    }
    return parts.join(" · ") || "Pre-placement numeric attribute";
  };

  const renderQuickApplyButtons = (feat) => {
    if (!modelInputs.has(feat)) return "";
    const st = statsMap.get(feat);
    if (!st) return "";
    const roundFor = (val) => (feat === "Employability_Score" ? Math.round(val * 2) / 2 : Math.round(val));
    const presets = [
      { label: `Q25 (${roundFor(st.q25)})`, val: roundFor(st.q25) },
      { label: `Mean (${roundFor(st.mean)})`, val: roundFor(st.mean) },
      { label: st.q75 < st.max ? `Q75 (${roundFor(st.q75)})` : `Max (${roundFor(st.max)})`, val: st.q75 < st.max ? roundFor(st.q75) : roundFor(st.max) },
    ];
    const dedup = presets.filter((p, idx, arr) => arr.findIndex((x) => x.val === p.val) === idx);
    if (context === "predictor" && typeof onApplyFeatureValue === "function") {
      return `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          ${dedup
            .map(
              (p) =>
                `<button type="button" class="btn btn-sm" data-hm-apply-feat="${escapeHtml(feat)}" data-hm-apply-val="${p.val}">Set ${escapeHtml(shortLabel(feat))}: ${escapeHtml(p.label)}</button>`
            )
            .join("")}
        </div>
      `;
    }
    if (context === "models" && typeof onJumpToPredictor === "function") {
      return `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="btn btn-primary btn-sm" data-hm-jump-pred="${escapeHtml(feat)}">Test ${escapeHtml(shortLabel(feat))} in Live Predictor →</button>
        </div>
      `;
    }
    return "";
  };

  const renderInspectorHtml = (rIdx, cIdx) => {
    const rowF = labels[rIdx];
    const colF = labels[cIdx];
    const rVal = vals[rIdx][cIdx];
    const r2Pct = (rVal * rVal * 100).toFixed(1);
    const absR = Math.abs(rVal);
    const strength =
      rIdx === cIdx
        ? { text: "Self Identity (1.00)", badge: "badge-navy" }
        : absR >= 0.50
        ? { text: "Strong Linear Signal", badge: "badge-crimson" }
        : absR >= 0.25
        ? { text: "Moderate Signal", badge: "badge-placed" }
        : { text: "Low Cross-Correlation", badge: "badge-neutral" };

    const focusModelFeat = modelInputs.has(rowF) ? rowF : modelInputs.has(colF) ? colF : null;
    const secondaryAction =
      !focusModelFeat && context === "models" && typeof onJumpToPredictor === "function"
        ? `<div style="margin-top:8px;"><button type="button" class="btn btn-sm" data-hm-jump-pred="Employability_Score">Open Live Predictor GUI →</button></div>`
        : "";

    return `
      <div>
        <div class="hm-pair-title">
          <span class="mono">${escapeHtml(rowF)}</span>
          <span style="color:var(--muted);">×</span>
          <span class="mono">${escapeHtml(colF)}</span>
          <span class="badge ${strength.badge}">${escapeHtml(strength.text)}</span>
        </div>
        <div class="mono" style="margin-top:6px;font-size:13px;font-weight:700;color:var(--accent);">
          Pearson r = ${rVal >= 0 ? "+" : ""}${rVal.toFixed(2)} · Shared Variance (R²) = ${r2Pct}%
        </div>
        <div style="margin-top:6px;font-size:12px;color:var(--ink-2);line-height:1.5;">
          <div><strong>${escapeHtml(shortLabel(rowF))}:</strong> ${escapeHtml(describeFeatureLine(rowF))}</div>
          ${rIdx !== cIdx ? `<div><strong>${escapeHtml(shortLabel(colF))}:</strong> ${escapeHtml(describeFeatureLine(colF))}</div>` : ""}
        </div>
      </div>
      <div>
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);">
          ${context === "predictor" ? "Interactive Predictor Action" : "Model Connection"}
        </div>
        <div style="font-size:12.2px;color:var(--ink-2);margin-top:4px;">
          ${
            modelInputs.has(rowF) || modelInputs.has(colF)
              ? "★ Direct Live Predictor input feature — click presets below to update sliders & spatial pin, or tap any other cell to inspect."
              : "Audited pre-placement feature — feeds overall readiness; Decision Tree & MLP retain Employability_Score (0.47) & Interview_Score (0.40) to prevent overfitting."
          }
        </div>
        ${focusModelFeat ? renderQuickApplyButtons(focusModelFeat) : secondaryAction}
      </div>
    `;
  };

  const targetSorted = correlationsClean
    .filter((c) => c.feature !== "Placement_Status")
    .slice()
    .sort((a, b) => Math.abs(b.corr) - Math.abs(a.corr));

  container.innerHTML = `
    <div class="card-head">
      <div>
        <h2 class="card-title">Interactive Feature Correlation Heatmap (15×15 · Cells 13–14)</h2>
        <p class="card-sub">
          ${context === "predictor"
            ? "★ Direct model inputs highlighted. Click or hover any matrix cell to inspect feature relationships and apply dataset benchmarks live."
            : "Hover or tap any cell to trace row/column correlations, filter strong signals, or jump directly into Live Predictor."}
        </p>
      </div>
      <div class="segmented">
        <button type="button" class="seg-btn ${uiState.view === "matrix" ? "active" : ""}" data-hm-view="matrix">15×15 Heatmap</button>
        <button type="button" class="seg-btn ${uiState.view === "target" ? "active" : ""}" data-hm-view="target">Target Bar (Cell 14)</button>
      </div>
    </div>

    ${
      uiState.view === "matrix"
        ? `
      <div class="hm-toolbar">
        <div class="hm-filter-group">
          <span class="hm-filter-label">Scope</span>
          <button type="button" class="seg-btn ${uiState.subset === "all" ? "active" : ""}" data-hm-subset="all">All 15 Features</button>
          <button type="button" class="seg-btn ${uiState.subset === "top" ? "active" : ""}" data-hm-subset="top">Top Signals (${topIndices.length})</button>
        </div>
        <div class="hm-filter-group">
          <span class="hm-filter-label">Highlight |r|</span>
          <button type="button" class="seg-btn ${uiState.minAbs === 0 ? "active" : ""}" data-hm-thresh="0">All</button>
          <button type="button" class="seg-btn ${uiState.minAbs === 0.25 ? "active" : ""}" data-hm-thresh="0.25">&ge; 0.25</button>
          <button type="button" class="seg-btn ${uiState.minAbs === 0.45 ? "active" : ""}" data-hm-thresh="0.45">&ge; 0.45</button>
        </div>
        <div class="hm-legend-scale">
          <span>0.0</span>
          <span class="hm-legend-gradient" aria-hidden="true"></span>
          <span>1.0</span>
        </div>
      </div>

      <div class="hm-matrix-wrap">
        <table class="hm-matrix">
          <thead>
            <tr>
              <th class="hm-corner" title="★ = Direct Live Predictor Model Input">Feature (★)</th>
              ${visibleIndices
                .map((cIdx) => {
                  const lbl = labels[cIdx];
                  const crossCls = cIdx === uiState.col ? "is-cross-col" : "";
                  const modCls = modelInputs.has(lbl) ? "is-model-input" : "";
                  return `<th class="${crossCls} ${modCls}" data-hm-colhead="${cIdx}" title="${escapeHtml(lbl)}">${escapeHtml(shortLabel(lbl))}</th>`;
                })
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${visibleIndices
              .map(
                (rIdx) => `
              <tr data-hm-row="${rIdx}">
                <td class="mono hm-row-label ${rIdx === uiState.row ? "is-cross-row" : ""} ${modelInputs.has(labels[rIdx]) ? "is-model-input" : ""}" data-hm-rowhead="${rIdx}" title="${escapeHtml(labels[rIdx])}">${escapeHtml(shortLabel(labels[rIdx]))}</td>
                ${visibleIndices
                  .map((cIdx) => {
                    const v = vals[rIdx][cIdx];
                    const isSel = rIdx === uiState.row && cIdx === uiState.col;
                    const isCross = !isSel && (rIdx === uiState.row || cIdx === uiState.col);
                    const isDim = uiState.minAbs > 0 && Math.abs(v) < uiState.minAbs && rIdx !== cIdx;
                    return `<td class="mono hm-val-cell ${isSel ? "is-selected" : ""} ${isCross ? "is-cross-cell" : ""} ${isDim ? "is-dimmed" : ""}" data-hm-r="${rIdx}" data-hm-c="${cIdx}" style="${cellStyle(v)}" title="${escapeHtml(labels[rIdx])} × ${escapeHtml(labels[cIdx])}: r = ${v.toFixed(2)}">${v.toFixed(2)}</td>`;
                  })
                  .join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
        : `
      <div class="hm-target-list">
        ${targetSorted
          .map((item) => {
            const idx = labels.indexOf(item.feature);
            const isSel = idx === uiState.row;
            const pct = Math.min(100, Math.round((Math.abs(item.corr) / 0.55) * 100));
            const color = modelInputs.has(item.feature)
              ? item.feature === "Resume_Score"
                ? "#007aff"
                : "#991b1b"
              : "#4b5563";
            return `
            <div class="hm-target-row ${isSel ? "is-selected" : ""}" data-hm-target-idx="${idx}">
              <span class="mono" style="font-size:12px;font-weight:${modelInputs.has(item.feature) ? "700" : "500"};">${escapeHtml(item.feature)}${modelInputs.has(item.feature) ? " ★" : ""}</span>
              <div class="hm-target-bar-track"><div class="hm-target-bar-fill" style="width:${pct}%;background:${color};"></div></div>
              <span class="mono" style="text-align:right;font-weight:700;font-size:12px;">r=${item.corr.toFixed(2)}</span>
            </div>
          `;
          })
          .join("")}
      </div>
    `
    }

    <div class="hm-inspector" id="${escapeHtml(container.id || "hm")}-inspector">
      ${renderInspectorHtml(uiState.row, uiState.col)}
    </div>
  `;

  const inspectorEl = container.querySelector(".hm-inspector");
  const bindInspectorButtons = () => {
    if (!inspectorEl) return;
    inspectorEl.querySelectorAll("[data-hm-apply-feat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onApplyFeatureValue === "function") {
          onApplyFeatureValue(btn.dataset.hmApplyFeat, parseFloat(btn.dataset.hmApplyVal));
        }
      });
    });
    inspectorEl.querySelectorAll("[data-hm-jump-pred]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onJumpToPredictor === "function") {
          onJumpToPredictor(btn.dataset.hmJumpPred);
        }
      });
    });
  };
  bindInspectorButtons();

  const updateActiveCrosshair = (rIdx, cIdx, commit) => {
    if (commit) {
      uiState.row = rIdx;
      uiState.col = cIdx;
    }
    container.querySelectorAll("th[data-hm-colhead]").forEach((th) => {
      th.classList.toggle("is-cross-col", Number(th.dataset.hmColhead) === cIdx);
    });
    container.querySelectorAll("td[data-hm-rowhead]").forEach((td) => {
      td.classList.toggle("is-cross-row", Number(td.dataset.hmRowhead) === rIdx);
    });
    container.querySelectorAll("td.hm-val-cell").forEach((td) => {
      const rr = Number(td.dataset.hmR);
      const cc = Number(td.dataset.hmC);
      const isSel = rr === rIdx && cc === cIdx;
      td.classList.toggle("is-selected", isSel);
      td.classList.toggle("is-cross-cell", !isSel && (rr === rIdx || cc === cIdx));
    });
    if (inspectorEl) {
      inspectorEl.innerHTML = renderInspectorHtml(rIdx, cIdx);
      bindInspectorButtons();
    }
  };

  container.querySelectorAll("td.hm-val-cell").forEach((cell) => {
    const rr = Number(cell.dataset.hmR);
    const cc = Number(cell.dataset.hmC);
    cell.addEventListener("mouseenter", () => updateActiveCrosshair(rr, cc, false));
    cell.addEventListener("click", () => updateActiveCrosshair(rr, cc, true));
  });

  container.querySelectorAll("th[data-hm-colhead]").forEach((th) => {
    th.addEventListener("click", () => {
      const cc = Number(th.dataset.hmColhead);
      updateActiveCrosshair(uiState.row, cc, true);
    });
  });

  container.querySelectorAll("td[data-hm-rowhead]").forEach((td) => {
    td.addEventListener("click", () => {
      const rr = Number(td.dataset.hmRowhead);
      updateActiveCrosshair(rr, uiState.col, true);
    });
  });

  container.addEventListener("mouseleave", () => {
    updateActiveCrosshair(uiState.row, uiState.col, false);
  });

  container.querySelectorAll("[data-hm-target-idx]").forEach((rowEl) => {
    rowEl.addEventListener("click", () => {
      const idx = Number(rowEl.dataset.hmTargetIdx);
      if (idx < 0) return;
      uiState.row = idx;
      uiState.col = Math.max(0, labels.indexOf("Employability_Score"));
      renderCorrelationHeatmapInterface(container, opts);
    });
  });

  container.querySelectorAll("[data-hm-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.view = btn.dataset.hmView;
      renderCorrelationHeatmapInterface(container, opts);
    });
  });

  container.querySelectorAll("[data-hm-subset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.subset = btn.dataset.hmSubset;
      renderCorrelationHeatmapInterface(container, opts);
    });
  });

  container.querySelectorAll("[data-hm-thresh]").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.minAbs = Number(btn.dataset.hmThresh);
      renderCorrelationHeatmapInterface(container, opts);
    });
  });

  return {
    refreshInspector: () => updateActiveCrosshair(uiState.row, uiState.col, false),
  };
}

function drawEpochChartSVG(container, epochs, mode = "acc") {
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

function drawElbowSVG(container, elbow) {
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

function drawBoundaryCanvas(canvas, gridObj, modelKey, sample2d, focusPoint = null, dragController = null) {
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

function drawRegressionCanvas(canvas, regObj, focusPoint = null) {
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

function drawClusterCanvas(canvas, sample2d, clusterStats, focusPoint = null, dragController = null) {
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

function svFmtUsd(val) {
  return "$" + Math.round(Number(val)).toLocaleString("en-US");
}

function getHeatmapCellStyle(v) {
  if (v >= 0.999) return "background:#111827;color:#ffffff;font-weight:700;";
  if (v >= 0.45) return "background:#fee2e2;color:#991b1b;font-weight:700;";
  if (v >= 0.25) return "background:#f3f4f6;color:#111827;font-weight:600;";
  if (v >= 0.1) return "background:#f9fafb;color:#4b5563;";
  return "background:#ffffff;color:#6b7280;";
}

function renderWorkflowTab(el, state, actions) {
  const { meta, eda } = state.overview;
  const models = state.models;
  const isAr = state.lang === "ar";
  const dt = models.classification.decision_tree;
  const nn = models.classification.neural_network;
  const nb = models.classification.gaussian_nb;
  const lr = models.linear_regression;
  const km = models.kmeans;

  const describeRows = eda.describe_stats || [];
  const dtypes = eda.dtypes_summary || {
    total_cols: meta.columns,
    int_count: 14,
    float_count: 2,
    cat_count: 13,
    int_cols: [],
    float_cols: [],
    cat_cols: [],
  };
  const droppedCols = (eda.feature_audit || []).filter(
    (r) => r.role && (r.role.includes("Dropped") || r.role.includes("Identifier"))
  );

  // Career field salaries (placed cohorts only, sorted descending)
  const salaryFields = (eda.career_fields || [])
    .filter((f) => f.field !== "Not Placed" && f.avg_salary > 0)
    .slice()
    .sort((a, b) => b.avg_salary - a.avg_salary)
    .slice(0, 7);

  const countFields = (eda.career_fields || []).slice(0, 7);

  // Build 6x6 key correlation slice from real 15x15 corr_matrix
  const coreCols = [
    "Employability_Score",
    "Interview_Score",
    "CGPA",
    "Attendance_Percentage",
    "Resume_Score",
    "Certifications",
  ];
  const shortCore = {
    Employability_Score: "Employability",
    Interview_Score: "Interview",
    CGPA: "CGPA",
    Attendance_Percentage: "Attendance",
    Resume_Score: "Resume",
    Certifications: "Certs",
  };
  const labels = (eda.corr_matrix && eda.corr_matrix.labels) || [];
  const mat = (eda.corr_matrix && eda.corr_matrix.values) || [];
  const coreIdx = coreCols.map((c) => labels.indexOf(c)).filter((i) => i >= 0);

  const wfSteps = [
    { id: "wf-describe", num: "01", label: isAr ? "1. ملخص describe" : "1. Describe" },
    { id: "wf-info", num: "02", label: isAr ? "2. أنواع الأعمدة" : "2. Data Info" },
    { id: "wf-viz", num: "03", label: isAr ? "3. الرسومات والارتباط" : "3. Visualization" },
    { id: "wf-cleaning", num: "04", label: isAr ? "4. التنظيف والتسريب" : "4. Data Cleaning" },
    { id: "wf-outliers", num: "05", label: isAr ? "5. القيم الشاذة" : "5. Outliers" },
    { id: "wf-ml", num: "06", label: isAr ? "6. النماذج والاختيار" : "6. Algorithms" },
    { id: "wf-gui", num: "07", label: isAr ? "7. المتنبئ المباشر" : "7. Live GUI" },
  ];

  const tourIdx = Number.isInteger(state.workflowTourIdx) ? state.workflowTourIdx : 0;

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("account_tree")}</span>
          <span class="kicker-author">${isAr ? "مسار النوتبوك المتسلسل" : "Sequential Notebook Pipeline"}</span>
          <span>·</span>
          <span class="mono">${meta.rows.toLocaleString()} students · ${meta.columns} features</span>
        </div>
        <h1 class="section-title">${isAr ? "سير عمل Career ML Studio (7 مراحل متكاملة)" : "Career ML Studio Workflow"}</h1>
        <p class="section-desc">
          ${isAr
            ? "شرح تفصيلي لخطوات النوتبوك السبع بالأرقام الحقيقية من ملف الـ 50,000 طالب وصولاً لتشغيل النماذج في الواجهة."
            : "End-to-end data science workflow from df.describe() statistical profiling to pickled model inference."}
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" id="wf-tour-btn">
          ${iconSvg("play_arrow")}
          <span>${isAr ? `جولة الشرح (${tourIdx + 1}/7) →` : `Defense Tour (${tourIdx + 1}/7) →`}</span>
        </button>
        <button type="button" class="btn btn-primary btn-sm" data-wf-tab="predictor">
          ${isAr ? "افتح المتنبئ المباشر →" : "Jump to Live Predictor →"}
        </button>
      </div>
    </div>

    <div class="card card-subtle stack-gap" style="padding:10px 12px;">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        ${wfSteps
          .map(
            (s, i) => `
          <button type="button" class="btn btn-sm ${i === tourIdx ? "btn-primary" : ""}" data-wf-scroll="${s.id}" data-wf-idx="${i}">
            ${escapeHtml(s.label)}
          </button>
        `
          )
          .join("")}
      </div>
    </div>

    <!-- Step 01: Describe -->
    <article id="wf-describe" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("summarize")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 01 · df.describe()</span>
          </div>
          <h2 class="card-title">${isAr ? "الإحصاءات الوصفية (Summary Statistics · Cell 9)" : "Describe — Summary Statistics (Cell 9)"}</h2>
          <p class="card-sub">
            ${isAr
              ? `توزيع البيانات عبر ${meta.rows.toLocaleString()} طالب: متوسط المعدل CGPA = 3.11 (انحراف معياري 0.29)، والحضور 81.41%، والشهادات حتى 8.`
              : `Distributional spread across ${meta.rows.toLocaleString()} student records computed directly from the dataset.`}
          </p>
        </div>
        <span class="badge badge-navy mono">Cell 9 · 11 Numeric Features</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Feature</th>
              <th>Count</th>
              <th>Mean</th>
              <th>Std Dev</th>
              <th>Min</th>
              <th>25% (Q1)</th>
              <th>Median</th>
              <th>75% (Q3)</th>
              <th>Max</th>
            </tr>
          </thead>
          <tbody>
            ${describeRows
              .map(
                (r) => `
              <tr>
                <td class="mono" style="font-weight:600;">${escapeHtml(r.feature)}</td>
                <td class="mono">${r.count.toLocaleString()}</td>
                <td class="mono">${r.mean.toLocaleString()}</td>
                <td class="mono">${r.std.toLocaleString()}</td>
                <td class="mono">${r.min.toLocaleString()}</td>
                <td class="mono">${r.q25.toLocaleString()}</td>
                <td class="mono" style="font-weight:600;">${r.median.toLocaleString()}</td>
                <td class="mono">${r.q75.toLocaleString()}</td>
                <td class="mono">${r.max.toLocaleString()}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </article>

    <!-- Step 02: Data Info -->
    <article id="wf-info" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("schema")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 02 · df.info()</span>
          </div>
          <h2 class="card-title">${isAr ? "هيكل البيانات وأنواع الأعمدة (Cells 3 & 8)" : "Data Info — Schema & Column Types (Cells 3 & 8)"}</h2>
          <p class="card-sub">${isAr ? "تصنيف كل الأعمدة الـ 29 للتأكد من جاهزيتها للمعالجة والتدريب بدون قيم مفقودة" : "Full column dtype breakdown separating integers, decimals, and categorical text fields."}</p>
        </div>
        <span class="badge badge-placed">0 Nulls · 0 Duplicates</span>
      </div>
      <div class="grid grid-4" style="margin-bottom:14px;">
        <div class="kpi-card">
          <div class="kpi-label">Total Records</div>
          <div class="kpi-val">${meta.rows.toLocaleString()}</div>
          <div class="kpi-meta">Non-null complete rows</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Columns</div>
          <div class="kpi-val">${dtypes.total_cols}</div>
          <div class="kpi-meta">Pre + post-placement</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Numeric (Int / Float)</div>
          <div class="kpi-val">${dtypes.int_count} / ${dtypes.float_count}</div>
          <div class="kpi-meta">int64 &amp; float64</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Categorical (Text)</div>
          <div class="kpi-val">${dtypes.cat_count}</div>
          <div class="kpi-meta">String / object cols</div>
        </div>
      </div>
      <div class="grid grid-3">
        <div class="callout">
          <div class="callout-title">Integer (${dtypes.int_count} cols · int64)</div>
          <div class="mono" style="font-size:11.5px;line-height:1.6;">${escapeHtml(dtypes.int_cols.join(", "))}</div>
        </div>
        <div class="callout">
          <div class="callout-title">Float (${dtypes.float_count} cols · float64)</div>
          <div class="mono" style="font-size:11.5px;line-height:1.6;">${escapeHtml(dtypes.float_cols.join(", "))}</div>
        </div>
        <div class="callout">
          <div class="callout-title">Categorical (${dtypes.cat_count} cols · str)</div>
          <div class="mono" style="font-size:11.5px;line-height:1.6;">${escapeHtml(dtypes.cat_cols.join(", "))}</div>
        </div>
      </div>
    </article>

    <!-- Step 03: Visualization -->
    <article id="wf-viz" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("bar_chart")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 03 · EDA & CORRELATION</span>
          </div>
          <h2 class="card-title">${isAr ? "الرسومات البيانية وخريطة الارتباط (Cells 4, 5, 13–14)" : "Visualization — Salary Bar Chart, Career Distribution & Pearson Heat Map"}</h2>
          <p class="card-sub">${isAr ? "بيانات حقيقية 100% من الـ 50,000 صف مع معاينة معامل الارتباط عند اللمس أو التمرير" : "Real dataset aggregates paired with an interactive Pearson correlation sub-matrix (hover or tap any cell)."}</p>
        </div>
      </div>

      <div class="grid grid-2" style="margin-bottom:14px;">
        <div class="card card-subtle">
          <div class="card-head" style="margin-bottom:8px;">
            <div class="card-title" style="font-size:13.5px;">Top Career Fields by Mean Placed Salary</div>
            <span class="badge badge-neutral">USD / Placed</span>
          </div>
          <div id="wf-salary-bars"></div>
        </div>
        <div class="card card-subtle">
          <div class="card-head" style="margin-bottom:8px;">
            <div class="card-title" style="font-size:13.5px;">Largest Career Field Cohorts (50,000 Rows)</div>
            <span class="badge badge-neutral">Headcount</span>
          </div>
          <div id="wf-count-bars"></div>
        </div>
      </div>

      <div class="table-wrap wf-heatmap">
        <table>
          <thead>
            <tr>
              <th>Pearson r</th>
              ${coreIdx.map((idx) => `<th>${escapeHtml(shortCore[labels[idx]])}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${coreIdx
              .map(
                (rIdx) => `
              <tr>
                <td class="mono" style="font-weight:600;">${escapeHtml(shortCore[labels[rIdx]])}</td>
                ${coreIdx
                  .map((cIdx) => {
                    const val = mat[rIdx][cIdx];
                    return `<td class="mono hm-cell" data-hm-pair="${escapeHtml(labels[rIdx])} × ${escapeHtml(labels[cIdx])}" data-hm-val="${val.toFixed(2)}" style="text-align:center;${getHeatmapCellStyle(val)}">${val.toFixed(2)}</td>`;
                  })
                  .join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="canvas-readout" id="wf-heatmap-readout">
        Hover or tap any Heat Map cell above to inspect the Pearson correlation coefficient. Key Target Leaders: Employability_Score (r=0.47) & Interview_Score (r=0.40) vs. Starting_Salary_USD (r=0.95 Leakage).
      </div>
    </article>

    <!-- Step 04: Data Cleaning -->
    <article id="wf-cleaning" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("cleaning_services")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 04 · DATA INTEGRITY</span>
          </div>
          <h2 class="card-title">${isAr ? "تنظيف البيانات ومنع التسريب (Cells 6, 7 & Leakage Audit)" : "Data Cleaning — Zero Nulls, Label Encoding & Leakage Removal"}</h2>
          <p class="card-sub">${isAr ? "الفرق الحاسم بين التنبؤ الوهمي 100% والتنبؤ الصادق 81.51% قبل التخرج" : "Why dropping 4 post-placement outcomes turns an artificial 100.00% leakage score into an honest 81.51% pre-graduation predictor."}</p>
        </div>
        <span class="badge badge-crimson">100.00% Leakage → 81.51% Honest</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Dropped Column</th>
              <th>Category</th>
              <th>|r| with Placement</th>
              <th>Reason Removed</th>
            </tr>
          </thead>
          <tbody>
            ${droppedCols
              .map(
                (r) => `
              <tr>
                <td class="mono" style="font-weight:600;">${escapeHtml(r.column)}</td>
                <td><span class="badge ${r.role.includes("Leakage") ? "badge-risk" : "badge-neutral"}">${escapeHtml(r.role)}</span></td>
                <td class="mono">${r.corr_placement !== null && r.corr_placement !== undefined ? Number(r.corr_placement).toFixed(4) : "Categorical"}</td>
                <td style="color:var(--ink-2);">${escapeHtml(r.reason)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </article>

    <!-- Step 05: Outliers -->
    <article id="wf-outliers" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("scatter_plot")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 05 · IQR AUDIT</span>
          </div>
          <h2 class="card-title">${isAr ? "تحليل القيم الشاذة — Boxplot الشهادات (Cells 10–12)" : "Outliers Analysis — Certifications Boxplot & Interquartile Range"}</h2>
          <p class="card-sub">${isAr ? "Q1=1، الوسيط=2، Q3=3، والحد الأعلى IQR=6، مع رصد 29 طالباً متفوقاً بشهادات 7–8 (تم إبقاؤهم لصدق تمثيلهم)" : "Retained all 29 high-certification achievers (> upper fence 6) because they represent genuine academic achievement rather than sensor errors."}</p>
        </div>
        <button type="button" class="btn btn-sm" data-wf-tab="explorer">${isAr ? "استكشاف الـ 50 ألف طالب →" : "Explore 50K Rows →"}</button>
      </div>
      <div class="chart-box" id="wf-boxplot-host"></div>
    </article>

    <!-- Step 06: ML Models -->
    <article id="wf-ml" class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <div class="kicker-row" style="margin-bottom:4px;">
            <span class="icon-badge">${iconSvg("hub")}</span>
            <span class="mono" style="font-weight:600;color:var(--accent);">STEP 06 · BENCHMARKING</span>
          </div>
          <h2 class="card-title">${isAr ? "اختيار الخوارزميات ومقارنة النماذج الخمسة (Cells 16–20)" : "Algorithm Selection & 5-Model Evaluation"}</h2>
          <p class="card-sub">${isAr ? "اضغط على أي نموذج لفتح رسوماته التفصيلية ومصفوفة الالتباس وحدود القرار" : "Click any card to open full confusion matrices, 2D boundaries, and rule paths in Models & Evaluation."}</p>
        </div>
      </div>
      <div class="grid grid-3">
        <div class="card card-subtle">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Decision Tree (depth=3)</strong>
            <span class="badge badge-placed">Winner</span>
          </div>
          <div class="mono" style="font-size:22px;font-weight:600;">${(dt.metrics.accuracy * 100).toFixed(2)}%</div>
          <div style="font-size:12px;color:var(--ink-2);margin:4px 0 10px;">ROC-AUC ${dt.roc_auc.toFixed(4)} · Explicit rules, zero scaling</div>
          <button type="button" class="btn btn-sm" data-wf-tab="models" data-wf-sub="decision_tree">Inspect Tree →</button>
        </div>
        <div class="card card-subtle">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Neural Network (MLP)</strong>
            <span class="badge badge-navy">2→16→8→2</span>
          </div>
          <div class="mono" style="font-size:22px;font-weight:600;">${(nn.metrics.accuracy * 100).toFixed(2)}%</div>
          <div style="font-size:12px;color:var(--ink-2);margin:4px 0 10px;">Notebook PyTorch ${(nn.notebook_pytorch_test_acc * 100).toFixed(2)}% · ROC-AUC ${nn.roc_auc.toFixed(4)}</div>
          <button type="button" class="btn btn-sm" data-wf-tab="models" data-wf-sub="neural_network">Inspect MLP →</button>
        </div>
        <div class="card card-subtle">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Gaussian Naive Bayes</strong>
            <span class="badge badge-neutral">0.47 Class-0 Recall</span>
          </div>
          <div class="mono" style="font-size:22px;font-weight:600;">${(nb.metrics.accuracy * 100).toFixed(2)}%</div>
          <div style="font-size:12px;color:var(--ink-2);margin:4px 0 10px;">ROC-AUC ${nb.roc_auc.toFixed(4)} · Macro F1 ${nb.metrics.macro_f1.toFixed(2)} (catches at-risk)</div>
          <button type="button" class="btn btn-sm" data-wf-tab="models" data-wf-sub="gaussian_nb">Inspect Bayes →</button>
        </div>
        <div class="card card-subtle">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Linear Regression</strong>
            <span class="badge badge-neutral">Placed n=39,040</span>
          </div>
          <div class="mono" style="font-size:22px;font-weight:600;">+${svFmtUsd(lr.slope)} / pt</div>
          <div style="font-size:12px;color:var(--ink-2);margin:4px 0 10px;">R² = ${lr.r2} · MAE ${svFmtUsd(lr.mae)} · RMSE ${svFmtUsd(lr.rmse)}</div>
          <button type="button" class="btn btn-sm" data-wf-tab="models" data-wf-sub="linear_reg">Inspect Salary OLS →</button>
        </div>
        <div class="card card-subtle">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>K-Means Clustering (K=2)</strong>
            <span class="badge badge-crimson">Sil = ${km.silhouette}</span>
          </div>
          <div class="mono" style="font-size:22px;font-weight:600;">${km.clusters[0].placed_rate}% vs ${km.clusters[1].placed_rate}%</div>
          <div style="font-size:12px;color:var(--ink-2);margin:4px 0 10px;">Elbow drop -59.9% WCSS at K=2</div>
          <button type="button" class="btn btn-sm" data-wf-tab="models" data-wf-sub="kmeans">Inspect Clusters →</button>
        </div>
      </div>
    </article>

    <!-- Step 07: Live Predictor CTA -->
    <section id="wf-gui" class="card-hero stack-gap ${isAr ? "rtl" : ""}">
      <div class="kicker-row" style="margin-bottom:6px;">
        <span class="icon-badge">${iconSvg("rocket_launch")}</span>
        <span class="mono" style="font-weight:600;color:var(--accent);">STEP 07 · DEPLOYED INFERENCE</span>
      </div>
      <h2 class="card-title" style="font-size:19px;">${isAr ? "واجهة التنبؤ الفوري (Live Predictor GUI)" : "Live Predictor GUI — Pickled Ensemble Execution"}</h2>
      <p style="margin:6px 0 14px;color:var(--ink-2);font-size:13.5px;">
        ${isAr
          ? "اختبر أي طالب من بيانات الـ 50,000 طالب أو غيّر المؤشرات يدوياً وشاهد إجماع النماذج الـ 5 فوراً بدون إنترنت."
          : "Load real dataset presets directly into the multi-model inference sandbox to demonstrate real-time predictions."}
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" data-wf-preset="preset_high">Test ST000001 (Placed) →</button>
        <button type="button" class="btn btn-sm" data-wf-preset="preset_borderline">Test ST000003 (Edge) →</button>
        <button type="button" class="btn btn-sm" data-wf-preset="preset_risk">Test ST000002 (Not Placed) →</button>
      </div>
    </section>
  `;

  drawHorizontalBars(document.getElementById("wf-salary-bars"), salaryFields, {
    labelKey: "field",
    valueKey: "avg_salary",
    maxVal: 95000,
    formatVal: (v) => svFmtUsd(v),
    colorFn: (_, i) => (i === 0 ? "var(--accent)" : "var(--primary)"),
  });

  drawHorizontalBars(document.getElementById("wf-count-bars"), countFields, {
    labelKey: "field",
    valueKey: "count",
    formatVal: (v) => Number(v).toLocaleString(),
    colorFn: (item) => (item.field === "Not Placed" ? "var(--accent)" : "var(--primary)"),
  });

  drawBoxplotSVG(document.getElementById("wf-boxplot-host"), eda.certifications_audit);

  const readout = document.getElementById("wf-heatmap-readout");
  el.querySelectorAll("[data-hm-pair]").forEach((cell) => {
    const updateReadout = () => {
      const pair = cell.dataset.hmPair;
      const val = parseFloat(cell.dataset.hmVal);
      const note =
        val >= 0.999
          ? "Self-correlation (1.00)"
          : val >= 0.45
          ? "Strong positive correlation"
          : "Moderate / low pre-placement signal";
      if (readout) readout.textContent = `${pair} → Pearson r = ${val.toFixed(2)} (${note})`;
    };
    cell.addEventListener("mouseenter", updateReadout);
    cell.addEventListener("click", updateReadout);
  });

  const scrollToStep = (id, idx) => {
    state.workflowTourIdx = idx;
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    el.querySelectorAll("[data-wf-scroll]").forEach((b) => {
      b.classList.toggle("btn-primary", Number(b.dataset.wfIdx) === idx);
    });
    const tourBtn = document.getElementById("wf-tour-btn");
    if (tourBtn) {
      const span = tourBtn.querySelector("span");
      if (span) span.textContent = isAr ? `جولة الشرح (${idx + 1}/7) →` : `Defense Tour (${idx + 1}/7) →`;
    }
  };

  el.querySelectorAll("[data-wf-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      scrollToStep(btn.dataset.wfScroll, Number(btn.dataset.wfIdx));
    });
  });

  const tourBtn = document.getElementById("wf-tour-btn");
  if (tourBtn) {
    tourBtn.addEventListener("click", () => {
      const nextIdx = (Number(state.workflowTourIdx || 0) + 1) % wfSteps.length;
      scrollToStep(wfSteps[nextIdx].id, nextIdx);
    });
  }

  el.querySelectorAll("[data-wf-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      actions.jumpToTab(btn.dataset.wfTab, btn.dataset.wfSub || null);
    });
  });

  el.querySelectorAll("[data-wf-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      actions.loadPreset(btn.dataset.wfPreset);
    });
  });
}

let storyObserverInstance = null;

function renderStoryTab(el, state, actions) {
  const { meta, eda } = state.overview;
  const models = state.models;
  const isAr = state.lang === "ar";
  const dt = models.classification.decision_tree;
  const nn = models.classification.neural_network;
  const nb = models.classification.gaussian_nb;
  const lr = models.linear_regression;
  const km = models.kmeans;

  const describeRows = (eda.describe_stats || []).slice(0, 5);
  const dtypes = eda.dtypes_summary || { int_count: 14, float_count: 2, cat_count: 13 };
  const salaryFields = (eda.career_fields || [])
    .filter((f) => f.field !== "Not Placed" && f.avg_salary > 0)
    .slice()
    .sort((a, b) => b.avg_salary - a.avg_salary)
    .slice(0, 4);
  const histFields = (eda.career_fields || []).slice(0, 7);
  const maxHistCount = Math.max(1, ...histFields.map((h) => h.count || 0));

  const coreCols = [
    "Employability_Score",
    "Interview_Score",
    "CGPA",
    "Attendance_Percentage",
    "Resume_Score",
    "Certifications",
  ];
  const shortCore = {
    Employability_Score: "Employability",
    Interview_Score: "Interview",
    CGPA: "CGPA",
    Attendance_Percentage: "Attendance",
    Resume_Score: "Resume",
    Certifications: "Certs",
  };
  const corrLabels = (eda.corr_matrix && eda.corr_matrix.labels) || [];
  const corrVals = (eda.corr_matrix && eda.corr_matrix.values) || [];
  const coreIdx = coreCols.map((c) => corrLabels.indexOf(c)).filter((i) => i >= 0);

  const chapters = [
    {
      step: "01",
      cell: "Cell 9",
      pill: "df.describe() · Cell 9",
      icon: "summarize",
      title: isAr ? "الوصف الإحصائي" : "Describe & Profile",
      headline: isAr
        ? `أولاً: قياس النبض الأساسي لـ ${meta.rows.toLocaleString()} طالب`
        : `First, we measure the baseline pulse of ${meta.rows.toLocaleString()} students.`,
      body: isAr
        ? `نسبة التوظيف ${meta.placed_pct}% (${meta.placed_count.toLocaleString()} متوظف مقابل ${meta.not_placed_count.toLocaleString()} غير متوظف). متوسط الـ CGPA هو 3.11 بانحراف معياري 0.29، ومتوسط الحضور 81.41%، والشهادات من 0 إلى 8.`
        : `Before any model is trained, summary statistics reveal tight academic consistency: CGPA averages 3.11 (std 0.29), attendance averages 81.41%, and students hold 0 to 8 certifications.`,
    },
    {
      step: "02",
      cell: "Cells 3 & 8",
      pill: "df.info() · Cells 3 & 8",
      icon: "schema",
      title: isAr ? "تخطيط الأعمدة" : "Data Info & Schema",
      headline: isAr
        ? `تصنيف ${meta.columns} عمود بين مؤشرات رقمية وبيانات فئوية`
        : `Mapping ${meta.columns} columns into numeric signals and categorical context.`,
      body: isAr
        ? "كل عمود تم فحصه حسب نوعه: 14 عمود عددي صحيح (int64)، وعمودين عشريين (CGPA و Employability_Score)، و13 عمود نصي."
        : "Every column is audited by dtype so continuous readiness scores and categorical majors are routed cleanly into preprocessing.",
    },
    {
      step: "03",
      cell: "Cells 4–14",
      pill: "Cells 4, 5, 13–14",
      icon: "bar_chart",
      title: isAr ? "الرسوم والارتباط" : "Visualization & Heat Map",
      headline: isAr
        ? "الارتباط كشف المؤثر الحقيقي للتوظيف — وكشف عمود التسريب"
        : "Correlations expose what truly drives placement — and what leaks the answer.",
      body: isAr
        ? `الارتباط يوضح أن Employability_Score (r = 0.47) و Interview_Score (r = 0.40) يقودان الإشارة الحقيقية، بينما Starting_Salary_USD (r = ${eda.leakage_salary_corr}) تسريب بعد التوظيف.`
        : `The Pearson Heat Map shows Employability Score (r = 0.47) and Interview Score (r = 0.40) lead genuine pre-graduation signal, while Starting Salary (r = ${eda.leakage_salary_corr}) is post-placement leakage.`,
    },
    {
      step: "04",
      cell: "Cells 6–15",
      pill: "Cells 6, 7, 15",
      icon: "cleaning_services",
      title: isAr ? "تنظيف البيانات" : "Cleaning & Leakage",
      headline: isAr
        ? "صفر نواقص، صفر تكرار، واستبعاد صارم لأعمدة التسريب"
        : "Zero nulls, zero duplicates, and strict leakage removal.",
      body: isAr
        ? `ترك أعمدة بعد التوظيف يرفع الدقة وهمياً إلى ${(models.classification.experiments.dt_leakage_acc * 100).toFixed(2)}%. باستبعادها قبل تقسيم 80/20 نحصل على دقة صادقة ${(dt.metrics.accuracy * 100).toFixed(2)}%.`
        : `Six post-placement and identifier columns are stripped before the 80/20 split so models never cheat using future outcomes (${(models.classification.experiments.dt_leakage_acc * 100).toFixed(2)}% leaked vs ${(dt.metrics.accuracy * 100).toFixed(2)}% honest).`,
    },
    {
      step: "05",
      cell: "Cells 11–12",
      pill: "IQR Boxplot · Cells 11 & 12",
      icon: "scatter_plot",
      title: isAr ? "القيم الشاذة IQR" : "Outliers Analysis",
      headline: isAr
        ? `رصد ${eda.certifications_audit.outlier_count} طالباً متفوقاً فوق الحد الأعلى 6`
        : `${eda.certifications_audit.outlier_count} high-certification outliers isolated above upper fence 6.`,
      body: isAr
        ? "بتطبيق IQR على الشهادات (Q1=1, الوسيط=2, Q3=3, الحد الأعلى=6) تم رصد 29 طالباً يحملون 7–8 شهادات وتم الإبقاء عليهم لصدقهم الإحصائي."
        : `With Q1 = ${eda.certifications_audit.q1}, Median = ${eda.certifications_audit.median}, and Q3 = ${eda.certifications_audit.q3}, the IQR upper fence sits at ${eda.certifications_audit.upper_whisker} certifications — flagging 27 students with 7 certs and 2 students with 8 certs.`,
    },
    {
      step: "06",
      cell: "Cells 14–20",
      pill: "80/20 Split · Cells 14–20",
      icon: "hub",
      title: isAr ? "اختيار الخوارزميات" : "Algorithms & Naive Bayes",
      headline: isAr
        ? `مقارنة 5 نماذج — شجرة القرار تتصدر بدقة ${(dt.metrics.accuracy * 100).toFixed(2)}% بقواعد واضحة`
        : `Five models compared — Decision Tree leads at ${(dt.metrics.accuracy * 100).toFixed(2)}% with clear rules.`,
      body: isAr
        ? `Gaussian Naive Bayes يحقق ${(nb.metrics.accuracy * 100).toFixed(2)}% (Macro F1 ${nb.metrics.macro_f1.toFixed(2)})، والشبكة العصبية ${(nn.metrics.accuracy * 100).toFixed(2)}%، وK-Means يقسّم لمجموعتين (Silhouette ${km.silhouette})، والانحدار الخطي +$${Math.round(lr.slope)}/نقطة.`
        : `Gaussian Naive Bayes models continuous class likelihoods (${(nb.metrics.accuracy * 100).toFixed(2)}%, Macro F1 ${nb.metrics.macro_f1.toFixed(2)}), MLP Neural Network reaches ${(nn.metrics.accuracy * 100).toFixed(2)}% (PyTorch ${(nn.notebook_pytorch_test_acc * 100).toFixed(2)}%), K-Means segments 2 readiness tiers (${km.silhouette} silhouette), and Linear Regression prices each Resume point at +$${lr.slope.toFixed(2)}.`,
    },
    {
      step: "07",
      cell: "models.pkl",
      pill: "models.pkl · Live Inference",
      icon: "rocket_launch",
      title: isAr ? "التنبؤ التفاعلي" : "Live Inference",
      headline: isAr
        ? "جاهز لاختبار ملفات الطلاب أمام المحكمين مباشرة"
        : "Ready to test live student profiles against the pickled models.",
      body: isAr
        ? "جميع الأوزان والنماذج مدمجة أوفلاين بدون سيرفر. حرّك المؤشرات بالأسفل أو افتح واجهة المتنبئ الكاملة."
        : "Every trained model parameter runs locally in JavaScript. Adjust a student's real pre-placement scores below to test live ensemble inference right here in the story:",
    },
  ];

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("auto_stories")}</span>
          <span class="kicker-author">${isAr ? "قصة علم البيانات التفاعلية" : "Scroll-Driven Data Science Narrative"}</span>
          <span>·</span>
          <span class="mono">${meta.rows.toLocaleString()} Student Records</span>
        </div>
        <h1 class="section-title">${isAr ? "من 50,000 سجل طالب خام إلى ذكاء التنبؤ بالتوظيف" : "From raw 50,000 student profiles to pickled placement intelligence."}</h1>
        <p class="section-desc story-prose-sm">
          ${isAr
            ? "مرّر بين الفصول السبعة على اليمين بينما يتتبع العمود الجانبي مرحلتك النشطة وأرقام الخلايا والرسوم البيانية."
            : "Scroll through each chapter on the right while the live timeline spine on the left tracks your stage, notebook cells, and visual diagrams."}
        </p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="story-go-predictor">
        ${isAr ? "تشغيل المتنبئ المباشر →" : "Open Live Predictor →"}
      </button>
    </div>

    <div class="story-layout ${isAr ? "rtl" : ""}">
      <aside class="story-spine" aria-label="Story Timeline Counter">
        <div class="story-spine-head">
          <div style="display:flex;flex-direction:column;">
            <span class="story-prose-sm" style="font-size:12px;font-weight:500;color:var(--muted);">Active Chapter</span>
            <span id="story-active-title" style="font-size:14px;font-weight:600;color:var(--ink);">${escapeHtml(chapters[0].title)}</span>
          </div>
          <div class="story-counter-row">
            <span class="story-counter-num counter-roll" id="story-counter">01</span>
            <span class="story-prose-sm" style="font-size:12px;font-weight:500;color:var(--muted);">/ 07</span>
          </div>
        </div>
        <div class="story-progress-row">
          <div class="story-progress-track">
            <div class="story-progress-fill" id="story-progress-fill" style="width:14%;"></div>
          </div>
          <span class="story-prose-sm" style="font-size:12px;font-weight:500;color:var(--muted);white-space:nowrap;" id="story-cell-badge">${escapeHtml(chapters[0].cell)}</span>
        </div>
        <div class="story-steps-list">
          ${chapters
            .map(
              (ch, i) => `
            <button type="button" class="story-step-btn ${i === 0 ? "is-active" : ""}" data-story-jump="${ch.step}" data-title="${escapeHtml(ch.title)}" data-cell="${escapeHtml(ch.cell)}">
              <span class="step-icon">${iconSvg(ch.icon)}</span>
              <span>${ch.step} · ${escapeHtml(ch.title)}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </aside>

      <div class="story-articles">
        <!-- Chapter 01 -->
        <article id="story-card-01" data-story-step="01" class="card story-card is-highlighted">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("summarize")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 01 · Describe</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[0].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[0].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[0].body)}</p>
          <div class="grid grid-4" style="gap:10px;padding-top:10px;border-top:1px solid var(--border);margin-bottom:12px;">
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Records</div><div class="kpi-val" style="font-size:16px;">${meta.rows.toLocaleString()}</div></div>
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Mean CGPA</div><div class="kpi-val" style="font-size:16px;">3.11</div></div>
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Attendance</div><div class="kpi-val" style="font-size:16px;">81.41%</div></div>
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Max Certs</div><div class="kpi-val" style="font-size:16px;color:var(--accent);">8.00</div></div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Feature</th><th style="text-align:right;">Mean</th><th style="text-align:right;">Std Dev</th><th style="text-align:right;">Minimum</th><th style="text-align:right;">Median</th><th style="text-align:right;">Maximum</th></tr>
              </thead>
              <tbody class="mono">
                ${describeRows
                  .map(
                    (r) => `
                  <tr>
                    <td><strong>${escapeHtml(r.feature)}</strong></td>
                    <td style="text-align:right;">${Number(r.mean).toFixed(2)}</td>
                    <td style="text-align:right;color:var(--muted);">${Number(r.std).toFixed(2)}</td>
                    <td style="text-align:right;color:var(--muted);">${Number(r.min).toFixed(2)}</td>
                    <td style="text-align:right;color:var(--muted);">${Number(r.median).toFixed(2)}</td>
                    <td style="text-align:right;">${Number(r.max).toFixed(2)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </article>

        <!-- Chapter 02 -->
        <article id="story-card-02" data-story-step="02" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("schema")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 02 · Data Info</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[1].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[1].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[1].body)}</p>
          <div class="grid grid-3" style="gap:10px;padding-top:10px;border-top:1px solid var(--border);">
            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div class="mono" style="font-size:12px;font-weight:700;color:var(--accent);">${dtypes.int_count} int64</div>
              <p class="story-prose-sm" style="margin:4px 0 0;font-size:12px;color:var(--ink-2);">Age, Attendance, Study Hours, Interview Score, Projects, Internships.</p>
            </div>
            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div class="mono" style="font-size:12px;font-weight:700;color:var(--accent);">${dtypes.float_count} float64</div>
              <p class="story-prose-sm" style="margin:4px 0 0;font-size:12px;color:var(--ink-2);">CGPA (2.00–4.00) and Employability Score (top predictor).</p>
            </div>
            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div class="mono" style="font-size:12px;font-weight:700;color:var(--accent);">${dtypes.cat_count} str</div>
              <p class="story-prose-sm" style="margin:4px 0 0;font-size:12px;color:var(--ink-2);">Major, Career Field, Placement Status, Company Tier, Mode.</p>
            </div>
          </div>
        </article>

        <!-- Chapter 03 -->
        <article id="story-card-03" data-story-step="03" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("bar_chart")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 03 · Visualization &amp; Heat Map</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[2].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[2].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[2].body)}</p>

          <div class="grid grid-2" style="padding-top:10px;border-top:1px solid var(--border);margin-bottom:14px;">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="font-size:12px;font-weight:700;color:var(--ink);">Top Placement Correlations</div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Employability_Score</span><span class="mono" style="color:var(--accent);font-weight:700;">r = 0.47</span></div>
                <div class="prob-bar-track"><div class="prob-bar-fill" style="width:47%;background:var(--primary);"></div></div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Interview_Score</span><span class="mono" style="color:var(--accent);font-weight:700;">r = 0.40</span></div>
                <div class="prob-bar-track"><div class="prob-bar-fill" style="width:40%;background:var(--primary);"></div></div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>CGPA</span><span class="mono" style="color:var(--muted);">r = 0.27</span></div>
                <div class="prob-bar-track"><div class="prob-bar-fill" style="width:27%;background:var(--muted);"></div></div>
              </div>
            </div>
            <div class="kpi-card" style="padding:12px 14px;background:var(--surface-alt);">
              <div style="font-size:12px;font-weight:700;color:var(--ink);margin-bottom:8px;">Mean Placed Salary by Career Field</div>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:12px;" class="mono">
                ${salaryFields
                  .map(
                    (sf, idx) =>
                      `<div style="display:flex;justify-content:space-between;"><span>${escapeHtml(sf.field)}</span><strong style="${idx === salaryFields.length - 1 ? "color:var(--accent);" : ""}">${svFmtUsd(sf.avg_salary)}</strong></div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div style="padding-top:12px;border-top:1px solid var(--border);margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">
              <span style="font-size:13.5px;font-weight:600;">Histogram of Career Fields (50,000 Rows)</span>
              <span class="mono" style="font-size:11.5px;color:var(--muted);">7 cohorts</span>
            </div>
            <div class="story-mini-hist">
              ${histFields
                .map((hf) => {
                  const hPct = Math.max(18, Math.round((hf.count / maxHistCount) * 86));
                  const barBg = hf.field === "Not Placed" ? "var(--accent)" : "var(--primary)";
                  return `
                  <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;">
                    <span class="mono" style="font-size:10.5px;color:var(--muted);">${(hf.count / 1000).toFixed(1)}k</span>
                    <div style="width:100%;height:${hPct}%;background:${barBg};border-radius:3px 3px 0 0;"></div>
                  </div>
                `;
                })
                .join("")}
            </div>
            <div class="story-mini-hist-labels">
              ${histFields.map((hf) => `<span>${escapeHtml(hf.field.split(" ")[0])}</span>`).join("")}
            </div>
          </div>

          <div class="story-hm" style="padding-top:12px;border-top:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <span style="font-size:13.5px;font-weight:600;">Heat Map: Numeric Feature Correlations (Pearson r)</span>
              <span class="mono" style="font-size:11px;color:var(--muted);">Hover cell to inspect</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Feature</th>
                    ${coreIdx.map((idx) => `<th>${escapeHtml(shortCore[corrLabels[idx]])}</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${coreIdx
                    .map(
                      (rIdx) => `
                    <tr>
                      <td class="mono" style="font-weight:600;">${escapeHtml(shortCore[corrLabels[rIdx]])}</td>
                      ${coreIdx
                        .map((cIdx) => {
                          const val = corrVals[rIdx][cIdx];
                          return `<td class="mono hm-cell" data-story-hm="${escapeHtml(corrLabels[rIdx])} × ${escapeHtml(corrLabels[cIdx])}" data-story-hmval="${val.toFixed(2)}" style="text-align:center;${getHeatmapCellStyle(val)}">${val.toFixed(2)}</td>`;
                        })
                        .join("")}
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
            <div class="canvas-readout" id="story-heatmap-readout" style="margin-top:8px;">
              Hover any matrix cell to inspect pair correlation · Employability_Score (r=0.47) &amp; Interview_Score (r=0.40) lead pre-placement signal.
            </div>
          </div>
        </article>

        <!-- Chapter 04 -->
        <article id="story-card-04" data-story-step="04" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("cleaning_services")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 04 · Data Cleaning</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[3].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[3].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[3].body)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid var(--border);">
            <span class="badge badge-neutral mono">0 nulls</span>
            <span class="badge badge-neutral mono">0 duplicates</span>
            <span class="badge badge-crimson mono">Dropped: Student_ID, Starting_Salary_USD, Company_Tier, Placement_Mode</span>
          </div>
        </article>

        <!-- Chapter 05 -->
        <article id="story-card-05" data-story-step="05" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("scatter_plot")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 05 · Outliers Analysis</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[4].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[4].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[4].body)}</p>
          <div class="kpi-card" style="padding:12px 14px;background:var(--surface-alt);">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--ink-2);margin-bottom:8px;">
              <span>Min: 0</span><span>Q1: ${eda.certifications_audit.q1}</span><span>Median: ${eda.certifications_audit.median}</span><span>Q3: ${eda.certifications_audit.q3}</span><span>Fence: ${eda.certifications_audit.upper_whisker}</span><span style="color:var(--accent);font-weight:600;">Outliers: 7–8 (${eda.certifications_audit.outlier_count} rows)</span>
            </div>
            <div style="position:relative;height:24px;display:flex;align-items:center;">
              <div style="width:100%;height:2px;background:var(--border-strong);"></div>
              <div style="position:absolute;left:12%;width:26%;height:16px;background:var(--surface-subtle);border:1.5px solid var(--ink);border-radius:3px;"></div>
              <div style="position:absolute;left:25%;width:2px;height:20px;background:var(--ink);"></div>
              <div style="position:absolute;left:87%;width:10px;height:10px;border-radius:9999px;background:var(--accent);"></div>
              <div style="position:absolute;left:96%;width:10px;height:10px;border-radius:9999px;background:var(--accent);"></div>
            </div>
          </div>
        </article>

        <!-- Chapter 06 -->
        <article id="story-card-06" data-story-step="06" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("hub")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 06 · Algorithm Selection</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[5].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[5].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[5].body)}</p>
          <div class="grid grid-3" style="gap:10px;margin-bottom:14px;">
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Decision Tree (Depth 3)</div><div class="kpi-val" style="font-size:17px;color:var(--accent);">${(dt.metrics.accuracy * 100).toFixed(2)}%</div></div>
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">MLP Neural Network</div><div class="kpi-val" style="font-size:17px;">${(nn.metrics.accuracy * 100).toFixed(2)}%</div></div>
            <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);"><div class="kpi-label" style="font-size:10px;">Gaussian Naive Bayes</div><div class="kpi-val" style="font-size:17px;">${(nb.metrics.accuracy * 100).toFixed(2)}%</div></div>
          </div>

          <div class="grid grid-2" style="gap:12px;margin-bottom:14px;">
            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;"><strong style="font-size:13px;">Decision Tree Rules</strong><span class="mono" style="font-size:11.5px;color:var(--accent);">${(dt.metrics.accuracy * 100).toFixed(2)}%</span></div>
              <svg viewBox="0 0 360 150" style="width:100%;height:auto;" role="img" aria-label="Decision Tree split diagram">
                <line x1="180" y1="34" x2="95" y2="72" stroke="#6B7280" stroke-width="1.5"/>
                <line x1="180" y1="34" x2="265" y2="72" stroke="#6B7280" stroke-width="1.5"/>
                <line x1="95" y1="98" x2="50" y2="126" stroke="#6B7280" stroke-width="1.2"/>
                <line x1="95" y1="98" x2="140" y2="126" stroke="#6B7280" stroke-width="1.2"/>
                <line x1="265" y1="98" x2="220" y2="126" stroke="#6B7280" stroke-width="1.2"/>
                <line x1="265" y1="98" x2="310" y2="126" stroke="#6B7280" stroke-width="1.2"/>
                <rect x="92" y="8" width="176" height="26" rx="4" fill="#111827"/>
                <text x="180" y="25" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-family="Inter, sans-serif">Employability &lt;= 199.98</text>
                <rect x="26" y="72" width="138" height="26" rx="4" fill="#F3F4F6" stroke="#D1D5DB"/>
                <text x="95" y="89" text-anchor="middle" fill="#111827" font-size="9.5" font-family="Inter, sans-serif">Employability &lt;= 179.93</text>
                <rect x="196" y="72" width="138" height="26" rx="4" fill="#F3F4F6" stroke="#D1D5DB"/>
                <text x="265" y="89" text-anchor="middle" fill="#111827" font-size="9.5" font-family="Inter, sans-serif">Employability &lt;= 219.98</text>
                <rect x="14" y="124" width="72" height="22" rx="4" fill="#FEE2E2" stroke="#B91C1C"/>
                <text x="50" y="138" text-anchor="middle" fill="#7F1D1D" font-size="9" font-family="Inter, sans-serif">Not Placed</text>
                <rect x="104" y="124" width="72" height="22" rx="4" fill="#FEF3C7" stroke="#B45309"/>
                <text x="140" y="138" text-anchor="middle" fill="#78350F" font-size="9" font-family="Inter, sans-serif">Int Split 54.5</text>
                <rect x="184" y="124" width="72" height="22" rx="4" fill="#DCFCE7" stroke="#15803D"/>
                <text x="220" y="138" text-anchor="middle" fill="#166534" font-size="9" font-family="Inter, sans-serif">Placed (82%)</text>
                <rect x="274" y="124" width="72" height="22" rx="4" fill="#DCFCE7" stroke="#15803D"/>
                <text x="310" y="138" text-anchor="middle" fill="#166534" font-size="9" font-family="Inter, sans-serif">Placed (95%)</text>
              </svg>
            </div>

            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;"><strong style="font-size:13px;">MLP Neural Net</strong><span class="mono" style="font-size:11.5px;color:var(--ink);">2→16→8→2</span></div>
              <svg viewBox="0 0 360 150" style="width:100%;height:auto;" role="img" aria-label="MLP neural network architecture">
                <g stroke="#D1D5DB" stroke-width="1">
                  <line x1="60" y1="52" x2="145" y2="26"/><line x1="60" y1="52" x2="145" y2="54"/><line x1="60" y1="52" x2="145" y2="82"/><line x1="60" y1="52" x2="145" y2="110"/>
                  <line x1="60" y1="94" x2="145" y2="26"/><line x1="60" y1="94" x2="145" y2="54"/><line x1="60" y1="94" x2="145" y2="82"/><line x1="60" y1="94" x2="145" y2="110"/>
                  <line x1="145" y1="26" x2="230" y2="40"/><line x1="145" y1="54" x2="230" y2="70"/><line x1="145" y1="82" x2="230" y2="100"/><line x1="145" y1="110" x2="230" y2="70"/>
                  <line x1="230" y1="40" x2="305" y2="54"/><line x1="230" y1="70" x2="305" y2="54"/><line x1="230" y1="100" x2="305" y2="92"/><line x1="230" y1="70" x2="305" y2="92"/>
                </g>
                <circle cx="60" cy="52" r="8" fill="#111827"/><circle cx="60" cy="94" r="8" fill="#111827"/>
                <circle cx="145" cy="26" r="7" fill="#4B5563"/><circle cx="145" cy="54" r="7" fill="#4B5563"/><circle cx="145" cy="82" r="7" fill="#4B5563"/><circle cx="145" cy="110" r="7" fill="#4B5563"/>
                <circle cx="230" cy="40" r="7" fill="#4B5563"/><circle cx="230" cy="70" r="7" fill="#4B5563"/><circle cx="230" cy="100" r="7" fill="#4B5563"/>
                <circle cx="305" cy="54" r="8" fill="#15803D"/><circle cx="305" cy="92" r="8" fill="#991B1B"/>
                <text x="60" y="138" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Input (2)</text>
                <text x="145" y="138" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Hidden (16)</text>
                <text x="230" y="138" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Hidden (8)</text>
                <text x="305" y="138" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Output (2)</text>
              </svg>
            </div>

            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;"><strong style="font-size:13px;">K-Means Elbow Curve</strong><span class="mono" style="font-size:11.5px;color:var(--accent);">K=2 (${km.silhouette} sil)</span></div>
              <svg viewBox="0 0 360 140" style="width:100%;height:auto;" role="img" aria-label="K-Means Elbow Method">
                <line x1="36" y1="112" x2="340" y2="112" stroke="#E5E7EB" stroke-width="1.5"/>
                <line x1="36" y1="16" x2="36" y2="112" stroke="#E5E7EB" stroke-width="1.5"/>
                <polyline fill="none" stroke="#111827" stroke-width="2" points="48,22 82,66 116,80 150,89 184,95 218,99 252,102 286,104 320,106"/>
                <circle cx="48" cy="22" r="3.5" fill="#111827"/>
                <circle cx="82" cy="66" r="5.5" fill="#991B1B" stroke="#FFFFFF" stroke-width="1.5"/>
                <circle cx="116" cy="80" r="3.5" fill="#111827"/><circle cx="150" cy="89" r="3.5" fill="#111827"/>
                <circle cx="184" cy="95" r="3.5" fill="#111827"/><circle cx="218" cy="99" r="3.5" fill="#111827"/>
                <text x="92" y="58" fill="#991B1B" font-size="9.5" font-family="Inter, sans-serif">Elbow K=2 (-59.9% WCSS)</text>
                <text x="188" y="130" text-anchor="middle" fill="#4B5563" font-size="9" font-family="Inter, sans-serif">Number of Clusters (K)</text>
              </svg>
            </div>

            <div class="kpi-card" style="padding:12px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;"><strong style="font-size:13px;">Linear Regression</strong><span class="mono" style="font-size:11.5px;color:var(--accent);">+$${lr.slope.toFixed(2)} / pt</span></div>
              <svg viewBox="0 0 360 140" style="width:100%;height:auto;" role="img" aria-label="Linear Regression scatter">
                <line x1="36" y1="112" x2="340" y2="112" stroke="#E5E7EB" stroke-width="1.5"/>
                <line x1="36" y1="16" x2="36" y2="112" stroke="#E5E7EB" stroke-width="1.5"/>
                <g fill="#6B7280" opacity="0.55">
                  <circle cx="62" cy="96" r="3"/><circle cx="94" cy="92" r="3"/><circle cx="128" cy="88" r="3"/>
                  <circle cx="164" cy="78" r="3"/><circle cx="198" cy="72" r="3"/><circle cx="234" cy="66" r="3"/>
                  <circle cx="272" cy="56" r="3"/><circle cx="312" cy="34" r="3"/><circle cx="326" cy="48" r="3"/>
                </g>
                <line x1="50" y1="98" x2="332" y2="30" stroke="#991B1B" stroke-width="2.5"/>
                <text x="188" y="130" text-anchor="middle" fill="#4B5563" font-size="9" font-family="Inter, sans-serif">Resume Score (44 → 100) · R² = ${lr.r2}</text>
              </svg>
            </div>
          </div>

          <div class="kpi-card" style="padding:14px;background:var(--surface-alt);">
            <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--border);padding-bottom:6px;margin-bottom:10px;">
              <strong style="font-size:13.5px;">Gaussian Naive Bayes — Continuous Likelihoods &amp; Decision Boundary</strong>
              <span class="mono" style="font-size:11.5px;color:var(--accent);font-weight:600;">${(nb.metrics.accuracy * 100).toFixed(2)}% acc · Macro F1 ${nb.metrics.macro_f1.toFixed(2)}</span>
            </div>
            <div class="grid grid-2" style="gap:14px;align-items:center;">
              <svg viewBox="0 0 380 165" style="width:100%;height:auto;" role="img" aria-label="Gaussian Naive Bayes curves">
                <line x1="34" y1="130" x2="360" y2="130" stroke="#D1D5DB" stroke-width="1.5"/>
                <line x1="34" y1="18" x2="34" y2="130" stroke="#D1D5DB" stroke-width="1.5"/>
                <path d="M 42 128 C 72 127, 94 106, 114 70 C 128 45, 136 36, 146 36 C 156 36, 164 45, 178 70 C 198 106, 220 127, 254 128 Z" fill="#FEE2E2" fill-opacity="0.65" stroke="#B91C1C" stroke-width="2"/>
                <path d="M 136 128 C 166 127, 192 102, 214 64 C 230 36, 240 26, 252 26 C 264 26, 274 36, 290 64 C 312 102, 332 127, 354 128 Z" fill="#DCFCE7" fill-opacity="0.60" stroke="#15803D" stroke-width="2"/>
                <line x1="194" y1="20" x2="194" y2="134" stroke="#111827" stroke-width="2" stroke-dasharray="4,3"/>
                <rect x="144" y="10" width="100" height="16" rx="3" fill="#111827"/>
                <text x="194" y="21" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-family="JetBrains Mono, monospace">Boundary ~195</text>
                <text x="146" y="144" text-anchor="middle" fill="#7F1D1D" font-size="9" font-family="JetBrains Mono, monospace">μ₀=${nb.theta[0][0]}</text>
                <text x="252" y="144" text-anchor="middle" fill="#166534" font-size="9" font-family="JetBrains Mono, monospace">μ₁=${nb.theta[1][0]}</text>
                <text x="197" y="158" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Employability_Score (80 → 280)</text>
              </svg>
              <svg viewBox="0 0 380 165" style="width:100%;height:auto;" role="img" aria-label="2D Gaussian Naive Bayes boundary">
                <rect x="38" y="16" width="320" height="114" fill="#DCFCE7" fill-opacity="0.45"/>
                <path d="M 38 16 L 236 16 Q 198 78 130 130 L 38 130 Z" fill="#FEE2E2" fill-opacity="0.65"/>
                <path d="M 236 16 Q 198 78 130 130" fill="none" stroke="#111827" stroke-width="2" stroke-dasharray="4,3"/>
                <line x1="38" y1="130" x2="358" y2="130" stroke="#D1D5DB" stroke-width="1.5"/>
                <line x1="38" y1="16" x2="38" y2="130" stroke="#D1D5DB" stroke-width="1.5"/>
                <g fill="#B91C1C" opacity="0.75">
                  <circle cx="64" cy="108" r="3"/><circle cx="82" cy="96" r="3"/><circle cx="96" cy="112" r="3"/>
                  <circle cx="114" cy="84" r="3"/><circle cx="72" cy="74" r="3"/><circle cx="132" cy="98" r="3"/>
                </g>
                <g fill="#15803D" opacity="0.75">
                  <circle cx="212" cy="82" r="3"/><circle cx="242" cy="68" r="3"/><circle cx="268" cy="46" r="3"/>
                  <circle cx="292" cy="54" r="3"/><circle cx="318" cy="36" r="3"/><circle cx="256" cy="92" r="3"/>
                </g>
                <circle cx="208" cy="68" r="5" fill="#111827" stroke="#FFFFFF" stroke-width="1.5"/>
                <text x="198" y="148" text-anchor="middle" fill="#4B5563" font-size="9" font-family="JetBrains Mono, monospace">Employability_Score × Interview_Score</text>
                <text x="86" y="34" fill="#7F1D1D" font-size="9" font-family="JetBrains Mono, monospace">Not Placed</text>
                <text x="304" y="114" fill="#166534" font-size="9" font-family="JetBrains Mono, monospace">Placed</text>
              </svg>
            </div>
          </div>
        </article>

        <!-- Chapter 07 -->
        <article id="story-card-07" data-story-step="07" class="card story-card">
          <div class="story-card-head">
            <div style="display:inline-flex;align-items:center;gap:8px;">
              <span class="story-icon-square">${iconSvg("rocket_launch")}</span>
              <span class="story-prose-sm" style="font-size:13px;font-weight:600;color:var(--ink);">Chapter 07 · Live Inference</span>
            </div>
            <span class="story-cell-pill">${escapeHtml(chapters[6].pill)}</span>
          </div>
          <h3 class="story-card-headline">${escapeHtml(chapters[6].headline)}</h3>
          <p class="story-prose-sm" style="margin:6px 0 12px;color:var(--ink-2);font-size:13.5px;">${escapeHtml(chapters[6].body)}</p>

          <div class="grid grid-2" style="gap:16px;padding-top:10px;border-top:1px solid var(--border);align-items:center;margin-bottom:14px;">
            <div>
              <div class="slider-group" style="margin-bottom:10px;">
                <div class="slider-head"><label class="slider-label" for="story-emp">Employability_Score</label><span class="slider-val" id="story-emp-val">231.7</span></div>
                <input id="story-emp" type="range" min="80" max="280" step="0.5" value="231.7" />
              </div>
              <div class="slider-group" style="margin-bottom:10px;">
                <div class="slider-head"><label class="slider-label" for="story-int">Interview_Score</label><span class="slider-val" id="story-int-val">72</span></div>
                <input id="story-int" type="range" min="15" max="100" step="1" value="72" />
              </div>
              <div class="slider-group" style="margin-bottom:0;">
                <div class="slider-head"><label class="slider-label" for="story-res">Resume_Score</label><span class="slider-val" id="story-res-val">100</span></div>
                <input id="story-res" type="range" min="44" max="100" step="1" value="100" />
              </div>
            </div>
            <div class="kpi-card" style="padding:16px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span style="font-size:12px;font-weight:600;color:var(--muted);">Predicted Consensus</span>
                <span class="badge badge-placed mono" id="story-pred-badge">Placed</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
                <div>
                  <div style="font-size:11.5px;color:var(--muted);">Mean P(Placed)</div>
                  <div class="kpi-val" id="story-pred-prob" style="font-size:22px;">93.9%</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:11.5px;color:var(--muted);">Estimated Salary</div>
                  <div class="kpi-val" id="story-pred-salary" style="font-size:22px;color:var(--accent);">$90,578</div>
                </div>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="story-final-cta">${isAr ? "افتح المتنبئ المباشر الكامل →" : "Open Full Live Predictor GUI →"}</button>
            <button type="button" class="btn btn-sm" id="story-go-workflow">${isAr ? "استعرض سير العمل" : "Inspect Full Workflow Cards"}</button>
          </div>
        </article>
      </div>
    </div>
  `;

  const setActiveStoryStep = (stepNum) => {
    const ch = chapters.find((c) => c.step === stepNum) || chapters[0];
    const cnt = document.getElementById("story-counter");
    const ttl = document.getElementById("story-active-title");
    const cell = document.getElementById("story-cell-badge");
    const fill = document.getElementById("story-progress-fill");
    el.querySelectorAll(".story-step-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.storyJump === ch.step);
    });
    el.querySelectorAll(".story-card").forEach((c) => {
      c.classList.toggle("is-highlighted", c.dataset.storyStep === ch.step);
    });
    if (cnt && cnt.textContent !== ch.step) {
      cnt.classList.add("is-updating");
      setTimeout(() => {
        cnt.textContent = ch.step;
        if (ttl) ttl.textContent = ch.title;
        if (cell) cell.textContent = ch.cell;
        if (fill) fill.style.width = Math.round((parseInt(ch.step, 10) / 7) * 100) + "%";
        cnt.classList.remove("is-updating");
      }, 100);
    } else {
      if (ttl) ttl.textContent = ch.title;
      if (cell) cell.textContent = ch.cell;
      if (fill) fill.style.width = Math.round((parseInt(ch.step, 10) / 7) * 100) + "%";
    }
  };

  if (storyObserverInstance) {
    storyObserverInstance.disconnect();
    storyObserverInstance = null;
  }
  if ("IntersectionObserver" in window) {
    storyObserverInstance = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveStoryStep(entry.target.dataset.storyStep);
          }
        }
      },
      { rootMargin: "-22% 0px -55% 0px", threshold: 0.05 }
    );
    el.querySelectorAll(".story-card").forEach((card) => storyObserverInstance.observe(card));
  }

  el.querySelectorAll("[data-story-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = btn.dataset.storyJump;
      setActiveStoryStep(step);
      const card = document.getElementById(`story-card-${step}`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const hmReadout = document.getElementById("story-heatmap-readout");
  el.querySelectorAll("[data-story-hm]").forEach((cell) => {
    const show = () => {
      if (hmReadout) hmReadout.textContent = `${cell.dataset.storyHm} → Pearson r = ${cell.dataset.storyHmval}`;
    };
    cell.addEventListener("mouseenter", show);
    cell.addEventListener("click", show);
  });

  const sEmp = document.getElementById("story-emp");
  const sInt = document.getElementById("story-int");
  const sRes = document.getElementById("story-res");
  const updateStoryPred = () => {
    if (!sEmp || !sInt || !sRes) return;
    const ev = parseFloat(sEmp.value);
    const iv = parseFloat(sInt.value);
    const rv = parseFloat(sRes.value);
    const evL = document.getElementById("story-emp-val");
    const ivL = document.getElementById("story-int-val");
    const rvL = document.getElementById("story-res-val");
    if (evL) evL.textContent = ev.toFixed(1);
    if (ivL) ivL.textContent = String(Math.round(iv));
    if (rvL) rvL.textContent = String(Math.round(rv));
    const res = actions.predict(ev, iv, rv);
    if (res) {
      const meanP = ((res.decision_tree.prob_placed + res.neural_network.prob_placed + res.gaussian_nb.prob_placed) / 3) * 100;
      const sal = Math.max(0, Math.round(lr.slope * rv + lr.intercept));
      const badge = document.getElementById("story-pred-badge");
      const probEl = document.getElementById("story-pred-prob");
      const salEl = document.getElementById("story-pred-salary");
      if (probEl) probEl.textContent = `${meanP.toFixed(1)}%`;
      if (salEl) salEl.textContent = svFmtUsd(sal);
      if (badge) {
        badge.textContent = res.consensus.label;
        badge.className = `badge ${res.consensus.pred === 1 ? "badge-placed" : "badge-risk"} mono`;
      }
    }
  };
  [sEmp, sInt, sRes].forEach((inp) => {
    if (inp) inp.addEventListener("input", updateStoryPred);
  });
  updateStoryPred();
  if (typeof actions.upgradeSliders === "function") actions.upgradeSliders(el);

  const ctaTop = document.getElementById("story-go-predictor");
  const ctaBot = document.getElementById("story-final-cta");
  const ctaWf = document.getElementById("story-go-workflow");
  if (ctaTop) ctaTop.addEventListener("click", () => actions.jumpToTab("predictor"));
  if (ctaBot) ctaBot.addEventListener("click", () => actions.jumpToTab("predictor"));
  if (ctaWf) ctaWf.addEventListener("click", () => actions.jumpToTab("workflow"));
}

function renderMentorshipTab(el, state, actions) {
  const { eda } = state.overview;
  const mc = eda.mentorship_cohort;
  const isAr = state.lang === "ar";
  if (!mc) {
    el.innerHTML = `<div class="card">Cohort mentorship summary unavailable.</div>`;
    return;
  }

  const majors = Array.from(new Set(mc.peer_profiles.map((p) => p.major))).sort();
  if (!state.mentorship) {
    state.mentorship = {
      major: "ALL",
      focus: "ALL",
      tab: "peers",
      simStudentId: mc.mentee_examples[0] ? mc.mentee_examples[0].student_id : "ST000002",
      empBoost: 30,
      intBoost: 15,
    };
  }
  const ms = state.mentorship;

  const filteredPeers = mc.peer_profiles.filter((p) => {
    if (ms.major !== "ALL" && p.major !== ms.major) return false;
    if (ms.focus !== "ALL" && p.focus !== ms.focus) return false;
    return true;
  });

  const simBase =
    mc.mentee_examples.find((m) => m.student_id === ms.simStudentId) ||
    mc.mentee_examples[0];

  const beforePred = simBase
    ? actions.predict(simBase.employability, simBase.interview, simBase.resume)
    : null;
  const boostedEmp = simBase ? Math.min(280, Math.round((simBase.employability + ms.empBoost) * 10) / 10) : 210;
  const boostedInt = simBase ? Math.min(100, simBase.interview + ms.intBoost) : 78;
  const afterPred = simBase
    ? actions.predict(boostedEmp, boostedInt, simBase.resume)
    : null;

  const rateGap = (mc.high_cluster_placed_rate - mc.support_cluster_placed_rate).toFixed(2);

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("groups")}</span>
          <span class="kicker-author">${isAr ? "إرشاد مجموعات K-Means (2 Clusters)" : `K-Means Cohort Advising (Cluster ${mc.high_cluster_id} vs Cluster ${mc.support_cluster_id})`}</span>
          <span>·</span>
          <span class="mono">${mc.high_cluster_placed_rate}% vs ${mc.support_cluster_placed_rate}% placement</span>
        </div>
        <h1 class="section-title">${isAr ? "Peer Mentorship Connect — مطابقة الجاهزية بين المجموعتين" : "Peer mentorship matching driven by readiness gaps, not CGPA alone."}</h1>
        <p class="section-desc">
          ${isAr
            ? `استثمار نتائج التجميع الكامل: المتخرجون المتفوقون في Cluster ${mc.high_cluster_id} (نسبة توظيف ${mc.high_cluster_placed_rate}%) يوجّهون طلاب Cluster ${mc.support_cluster_id} (${mc.support_cluster_placed_rate}%) في نفس التخصص لسد فجوة المقابلة والجاهزية.`
            : `Real placed graduates in Cluster ${mc.high_cluster_id} (${mc.high_cluster_placed_rate}% placed) guide Cluster ${mc.support_cluster_id} students (${mc.support_cluster_placed_rate}% placed) in the same major to close practical readiness deficits before graduation.`}
        </p>
      </div>
      <span class="badge badge-crimson mono">Real Dataset K-Means · Sil ${state.models.kmeans.silhouette}</span>
    </div>

    <div class="bento-hero ${isAr ? "rtl" : ""}">
      <div class="card">
        <dl class="metric-dl" style="margin-top:0;">
          <div class="metric-dl-item">
            <dt>${isAr ? `متفوقو Cluster ${mc.high_cluster_id}` : `Cluster ${mc.high_cluster_id} Placed`}</dt>
            <dd>${mc.high_placed_count.toLocaleString()}</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? `فئة الدعم Cluster ${mc.support_cluster_id}` : `Support Cohort (C${mc.support_cluster_id})`}</dt>
            <dd>${mc.support_cohort_count.toLocaleString()}</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? "فجوة التوظيف" : "Placement Gap"}</dt>
            <dd class="crimson">+${rateGap}%</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? "مركز Cluster 0" : "C0 Centroid (Emp/Int)"}</dt>
            <dd>${mc.high_center_emp} / ${mc.high_center_int}</dd>
          </div>
        </dl>

        <div class="kicker-row" style="margin:6px 0 8px;">
          <span class="icon-badge">${iconSvg("handshake")}</span>
          <span class="card-title">${isAr ? "محاكي أثر الإرشاد بالذكاء الاصطناعي (اختبار فعلي للنماذج)" : "Filter Real Senior Cohort Peers"}</span>
        </div>

        <div class="toolbar" style="margin-bottom:8px;">
          <select class="select" id="ms-major-select" style="flex:1;min-width:170px;">
            <option value="ALL">${isAr ? "كل التخصصات" : "All Majors"}</option>
            ${majors.map((m) => `<option value="${escapeHtml(m)}" ${ms.major === m ? "selected" : ""}>${escapeHtml(m)}</option>`).join("")}
          </select>
          <select class="select" id="ms-focus-select" style="flex:1;min-width:180px;">
            <option value="ALL">${isAr ? "كل مجالات التوجيه" : "All Readiness Focus Areas"}</option>
            <option value="Interview & Mock Practice" ${ms.focus === "Interview & Mock Practice" ? "selected" : ""}>Interview &amp; Mock Practice</option>
            <option value="Employability & Portfolio" ${ms.focus === "Employability & Portfolio" ? "selected" : ""}>Employability &amp; Portfolio</option>
          </select>
        </div>
        <div class="canvas-readout" style="margin-top:0;">
          ${isAr
            ? `متطابق من بيانات الـ 50 ألف: ${filteredPeers.length} مرشد حقيقي في Cluster ${mc.high_cluster_id} جاهزين للتجربة.`
            : `Showing ${filteredPeers.length} real Cluster ${mc.high_cluster_id} placed records matching your major & gap filter.`}
        </div>
      </div>

      <div class="card card-subtle">
        <div class="card-head">
          <div>
            <h2 class="card-title">${isAr ? "فجوة نسبة التوظيف بين Cluster 0 و Cluster 1 حسب التخصص" : "Cluster Placement Gap by Major"}</h2>
            <p class="card-sub">${isAr ? "النسبة المئوية للفرق بين الكتلة الأعلى والأدنى" : "Percentage-point uplift between Cluster 0 vs Cluster 1 across 50,000 students"}</p>
          </div>
          <span class="badge badge-neutral">Real Data</span>
        </div>
        <div id="ms-gap-bars"></div>
      </div>
    </div>

    <div class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="utabs-bar">
        <button type="button" class="utab-btn ${ms.tab === "peers" ? "active" : ""}" data-ms-tab="peers">
          ${isAr ? `دليل أقران Cluster 0 الحقيقيين (${filteredPeers.length})` : `Verified Cluster ${mc.high_cluster_id} Dataset Peers (${filteredPeers.length})`}
        </button>
        <button type="button" class="utab-btn ${ms.tab === "sim" ? "active" : ""}" data-ms-tab="sim">
          ${isAr ? "محاكي أثر التوجيه بالـ ML (توقعات النماذج)" : "4-Week Readiness Coaching Simulator (Live ML Inference)"}
        </button>
      </div>

      ${
        ms.tab === "peers"
          ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student_ID</th>
                <th>Major &amp; CGPA</th>
                <th>Readiness Scores</th>
                <th>Strength Focus</th>
                <th>Actual Outcome</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${filteredPeers
                .map(
                  (p) => `
                <tr>
                  <td class="mono" style="font-weight:700;">${escapeHtml(p.student_id)}</td>
                  <td>
                    <div style="font-weight:600;">${escapeHtml(p.major)}</div>
                    <div class="mono" style="font-size:11px;color:var(--muted);">CGPA ${p.cgpa.toFixed(2)}</div>
                  </td>
                  <td class="mono">Emp <strong>${p.employability}</strong> · Int <strong>${p.interview}</strong></td>
                  <td><span class="badge badge-navy">${escapeHtml(p.focus)}</span></td>
                  <td><span class="badge badge-placed">Placed · ${svFmtUsd(p.salary)}</span></td>
                  <td style="text-align:right;">
                    <button type="button" class="btn btn-sm" data-ms-load="${escapeHtml(p.student_id)}" data-ms-emp="${p.employability}" data-ms-int="${p.interview}" data-ms-res="${p.resume}" data-ms-maj="${escapeHtml(p.major)}" data-ms-sal="${p.salary}">
                      Load in Predictor →
                    </button>
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `
          : `
        <div class="grid grid-2">
          <div class="card card-subtle">
            <h3 class="card-title" style="margin-bottom:10px;">${isAr ? "اختر طالب من فئة الدعم (Cluster 1)" : "1. Select Needs-Support Student & Coaching Uplift"}</h3>
            <div style="margin-bottom:12px;">
              <label class="slider-label" style="display:block;margin-bottom:5px;">Real Dataset Candidate</label>
              <select class="select" id="ms-sim-student" style="width:100%;">
                ${mc.mentee_examples
                  .map(
                    (m) => `<option value="${escapeHtml(m.student_id)}" ${m.student_id === simBase.student_id ? "selected" : ""}>${escapeHtml(m.student_id)} — ${escapeHtml(m.major)} (${m.status}, Emp ${m.employability}, Int ${m.interview})</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div class="slider-group">
              <div class="slider-head">
                <span class="slider-label">Employability Score Boost</span>
                <span class="slider-val" id="ms-emp-boost-val">+${ms.empBoost} pts</span>
              </div>
              <input type="range" id="ms-emp-boost" min="0" max="75" step="5" value="${ms.empBoost}" />
              <div class="slider-hints"><span>+0</span><span>4-Week Sprint (+30)</span><span>+75</span></div>
            </div>
            <div class="slider-group" style="margin-bottom:0;">
              <div class="slider-head">
                <span class="slider-label">Interview Coaching Boost</span>
                <span class="slider-val" id="ms-int-boost-val">+${ms.intBoost} pts</span>
              </div>
              <input type="range" id="ms-int-boost" min="0" max="40" step="2" value="${ms.intBoost}" />
              <div class="slider-hints"><span>+0</span><span>Mock Sprint (+15)</span><span>+40</span></div>
            </div>
          </div>

          <div class="card" id="ms-sim-output">
          </div>
        </div>
      `
      }
    </div>
  `;

  const renderSimOutput = () => {
    const out = document.getElementById("ms-sim-output");
    if (!out) return;
    const base =
      mc.mentee_examples.find((m) => m.student_id === state.mentorship.simStudentId) ||
      mc.mentee_examples[0];
    if (!base) {
      out.innerHTML = "";
      return;
    }
    const bPred = actions.predict(base.employability, base.interview, base.resume);
    const bEmp = Math.min(280, Math.round((base.employability + state.mentorship.empBoost) * 10) / 10);
    const bInt = Math.min(100, base.interview + state.mentorship.intBoost);
    const aPred = actions.predict(bEmp, bInt, base.resume);

    const empLbl = document.getElementById("ms-emp-boost-val");
    const intLbl = document.getElementById("ms-int-boost-val");
    if (empLbl) empLbl.textContent = `+${state.mentorship.empBoost} pts`;
    if (intLbl) intLbl.textContent = `+${state.mentorship.intBoost} pts`;

    out.innerHTML = `
      <h3 class="card-title" style="margin-bottom:10px;">${isAr ? "نتيجة محاكاة النماذج الـ 5 (قبل ← بعد)" : "2. Live Pickled Ensemble Before → After Coaching"}</h3>
      <div class="grid grid-2" style="gap:10px;margin-bottom:12px;">
        <div class="callout">
          <div class="kpi-label">Before (${escapeHtml(base.student_id)})</div>
          <div class="mono" style="font-size:16px;font-weight:700;margin-top:4px;">Emp ${base.employability} · Int ${base.interview}</div>
          <div style="margin-top:4px;"><span class="badge ${bPred.consensus.label === "Placed" ? "badge-placed" : "badge-risk"}">${bPred.consensus.label} (${bPred.consensus.votes_placed}/3)</span> <span class="badge badge-neutral">Cluster ${bPred.kmeans.cluster}</span></div>
          <div class="mono" style="font-size:11.5px;margin-top:6px;color:var(--muted);">DT ${(bPred.decision_tree.prob_placed * 100).toFixed(1)}% · NN ${(bPred.neural_network.prob_placed * 100).toFixed(1)}%</div>
        </div>
        <div class="callout callout-navy">
          <div class="kpi-label">After Projected Boost</div>
          <div class="mono" style="font-size:16px;font-weight:700;margin-top:4px;color:var(--accent);">Emp ${bEmp} · Int ${bInt}</div>
          <div style="margin-top:4px;"><span class="badge ${aPred.consensus.label === "Placed" ? "badge-placed" : "badge-risk"}">${aPred.consensus.label} (${aPred.consensus.votes_placed}/3)</span> <span class="badge badge-crimson">Cluster ${aPred.kmeans.cluster}</span></div>
          <div class="mono" style="font-size:11.5px;margin-top:6px;">DT ${(aPred.decision_tree.prob_placed * 100).toFixed(1)}% · NN ${(aPred.neural_network.prob_placed * 100).toFixed(1)}%</div>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="ms-open-boosted">
        Open Boosted Profile in Live Predictor →
      </button>
    `;
    const openBtn = document.getElementById("ms-open-boosted");
    if (openBtn) {
      openBtn.addEventListener("click", () => {
        actions.loadCandidate({
          Student_ID: `${base.student_id} (+Sprint)`,
          Major: base.major,
          Employability_Score: bEmp,
          Interview_Score: bInt,
          Resume_Score: base.resume,
          Placement_Status: base.status,
          Starting_Salary_USD: 0,
        });
      });
    }
  };

  renderSimOutput();

  drawHorizontalBars(document.getElementById("ms-gap-bars"), mc.major_gaps, {
    labelKey: "major",
    valueKey: "rate_gap",
    maxVal: 42,
    formatVal: (v) => `+${v.toFixed(1)}%`,
    colorFn: (_, i) => (i === 0 ? "var(--accent)" : "var(--primary)"),
  });

  const majSel = document.getElementById("ms-major-select");
  const focSel = document.getElementById("ms-focus-select");
  if (majSel) {
    majSel.addEventListener("change", () => {
      state.mentorship.major = majSel.value;
      renderMentorshipTab(el, state, actions);
    });
  }
  if (focSel) {
    focSel.addEventListener("change", () => {
      state.mentorship.focus = focSel.value;
      renderMentorshipTab(el, state, actions);
    });
  }

  el.querySelectorAll("[data-ms-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mentorship.tab = btn.dataset.msTab;
      renderMentorshipTab(el, state, actions);
    });
  });

  el.querySelectorAll("[data-ms-load]").forEach((btn) => {
    btn.addEventListener("click", () => {
      actions.loadCandidate({
        Student_ID: btn.dataset.msLoad,
        Major: btn.dataset.msMaj,
        Employability_Score: Number(btn.dataset.msEmp),
        Interview_Score: Number(btn.dataset.msInt),
        Resume_Score: Number(btn.dataset.msRes),
        Placement_Status: "Placed",
        Starting_Salary_USD: Number(btn.dataset.msSal),
      });
    });
  });

  const simSel = document.getElementById("ms-sim-student");
  const empR = document.getElementById("ms-emp-boost");
  const intR = document.getElementById("ms-int-boost");
  if (simSel) {
    simSel.addEventListener("change", () => {
      state.mentorship.simStudentId = simSel.value;
      renderSimOutput();
    });
  }
  if (empR) {
    empR.addEventListener("input", () => {
      state.mentorship.empBoost = Number(empR.value);
      renderSimOutput();
    });
  }
  if (intR) {
    intR.addEventListener("input", () => {
      state.mentorship.intBoost = Number(intR.value);
      renderSimOutput();
    });
  }
  if (actions.upgradeSliders) actions.upgradeSliders(el);
}

const state = {
  lang: "en",
  theme: "light",
  activeTab: "models",
  overviewPhaseTab: "phase1",
  workflowTourIdx: 0,
  mentorship: null,
  modelSubTab: "decision_tree",
  careerMetric: "avg_salary",
  corrView: "target",
  outlierView: "cert_boxplot",
  fsView: "chi2",
  nnChartMode: "acc",
  edaRoleFilter: "ALL",
  predictorCanvasMode: "decision_tree",
  modelsHeatmapUI: { view: "matrix", subset: "all", minAbs: 0, row: -1, col: -1 },
  predictorHeatmapUI: { view: "matrix", subset: "all", minAbs: 0, row: -1, col: -1 },
  overview: null,
  models: null,
  defense: [],
  defenseCategory: "ALL",
  defenseQuery: "",
  explorer: {
    q: "",
    major: "ALL",
    status: "ALL",
    cluster: "ALL",
    page: 1,
    data: null,
  },
  predictor: {
    emp: 231.7,
    int: 72,
    resume: 100,
    loadedStudent: null,
    result: null,
  },
};

const CHAPTERS = [
  { id: "models", num: "01", en: "Models & Evaluation", ar: "النماذج والتقييم" },
  { id: "predictor", num: "02", en: "Live Predictor (GUI)", ar: "المتنبئ المباشر (GUI)" },
  { id: "explorer", num: "03", en: "50K Dataset Explorer", ar: "استكشاف الـ 50 ألف طالب" },
  { id: "workflow", num: "04", en: "ML Studio Workflow", ar: "سير العمل الكامل" },
  { id: "story", num: "05", en: "Pipeline Story", ar: "قصة خط الأنابيب" },
];

const I18N = {
  en: {
    brandShort: "Career ML Studio",
    navHeading: "Chapters",
    studioHeading: "Stitch Studio Views",
    quickDemoHeading: "Quick Candidate Demo",
    printBtn: "Print Summary",
    appTitle: "Student Career Success & Placement Analytics",
    jumpPredictor: "Open Live Predictor →",
    tabModels: "Models & Evaluation",
    tabPredictor: "Live Predictor (GUI)",
    tabExplorer: "50K Dataset Explorer",
    tabWorkflow: "ML Studio Workflow",
    tabStory: "Pipeline Story",
  },
  ar: {
    brandShort: "Career ML Studio",
    navHeading: "فصول المناقشة",
    studioHeading: "واجهات التحليل المتقدمة",
    quickDemoHeading: "تجربة طالب جاهز",
    printBtn: "طباعة ملخص",
    appTitle: "تحليل نجاح الطلاب والتنبؤ بالتوظيف (Career ML Studio)",
    jumpPredictor: "التنبؤ المباشر →",
    tabModels: "النماذج والتقييم",
    tabPredictor: "المتنبئ المباشر (GUI)",
    tabExplorer: "استكشاف الـ 50 ألف طالب",
    tabWorkflow: "سير العمل الكامل",
    tabStory: "قصة خط الأنابيب",
  },
};

const TEXT = {
  overview: {
    en: {
      title: "Project Overview, Objectives & End-to-End Pipeline",
      desc: "An interpretable machine learning workbench built on 50,000 student profiles to predict pre-graduation job placement, estimate starting salary, and segment student readiness cohorts without data leakage.",
      goalsTitle: "Why This Project? Three Complementary ML Goals",
      goals: [
        {
          tag: "Goal 01 · Supervised Classification",
          title: "Pre-Placement Outcome Prediction",
          body: "Predict Placed vs. Not Placed prior to graduation using only pre-placement readiness scores (Employability_Score, Interview_Score), avoiding post-placement data leakage.",
          metric: "Best Test Accuracy: 81.51% (Decision Tree, max_depth=3)",
        },
        {
          tag: "Goal 02 · Supervised Regression",
          title: "Starting Salary Estimation",
          body: "Quantify the relationship between Resume_Score and Starting_Salary_USD exclusively across the 39,040 placed graduates so $0 unplaced rows do not skew the regression slope.",
          metric: "Slope: +$980.89 / point · MAE: $10,688 · R²: 0.126",
        },
        {
          tag: "Goal 03 · Unsupervised Clustering",
          title: "Readiness Cohort Segmentation",
          body: "Segment all 50,000 students with K-Means (K=2) using the Elbow Method without labels, enabling early academic advising for students needing interview and skill coaching.",
          metric: "Cluster 0: 90.85% Placed · Cluster 1: 57.71% Placed",
        },
      ],
      pipeTitle: "Methodology Pipeline (Click any stage to inspect)",
      findingsTitle: "Key Empirical Findings for Project Defense",
      findings: [
        {
          badge: "Finding 1 · Practical Readiness > GPA",
          text: "All 8 majors share nearly identical mean CGPA (3.10–3.11), yet placement ranges from 86.6% (AI) and 86.2% (Software Eng.) down to 59.1% (Business Analytics), driven directly by Employability_Score (r = 0.47 vs CGPA r = 0.27).",
        },
        {
          badge: "Finding 2 · Parsimony & Zero Overfitting",
          text: "Using 2 correlation-selected features matches or outperforms all 23 clean features (35 one-hot encoded columns): 81.51% vs 81.47% (DT) and 81.49% (Random Forest), while depth=3 prevents overfitting (depth=6 drops to 81.31%).",
        },
        {
          badge: "Finding 3 · Strict Leakage Discipline",
          text: "Keeping Starting_Salary_USD (r = 0.9499) artificially inflates Decision Tree accuracy to 100.00% because unplaced students earn $0. Dropping all 4 post-placement columns yields an honest 81.51% real-world predictor.",
        },
      ],
    },
    ar: {
      title: "نظرة عامة على المشروع، الأهداف، وخطوات التنفيذ",
      desc: "منظومة تعلم آلي مبنية على بيانات 50,000 طالب للتنبؤ بالتوظيف قبل التخرج، تقدير الراتب المتوقع، وتقسيم الطلبة لمجموعات جاهزية بدون أي تسريب بيانات (Data Leakage).",
      goalsTitle: "أهداف المشروع: ليه اشتغلنا على 3 مسارات متكاملة؟",
      goals: [
        {
          tag: "الهدف 01 · تصنيف (Classification)",
          title: "التنبؤ بالتوظيف قبل التخرج",
          body: "تحديد هل الطالب سيتوظف أم لا بناءً على مؤشرات الجاهزية المتاحة قبل التخرج فقط (Employability_Score و Interview_Score) مع استبعاد أي أعمدة بتتحسب بعد التوظيف.",
          metric: "أعلى دقة اختبار: 81.51% (Decision Tree depth=3)",
        },
        {
          tag: "الهدف 02 · انحدار خطي (Regression)",
          title: "تقدير الراتب المبدئي المتوقع",
          body: "قياس تأثير Resume_Score على الراتب السنوي للطلبة المتوظفين فقط (39,040 طالب) علشان الطلبة غير المتوظفين (0$) ميشوهوش خط الانحدار.",
          metric: "الميل: +$980.89 لكل نقطة · MAE: $10,688 · R²: 0.126",
        },
        {
          tag: "الهدف 03 · تجميع (Clustering)",
          title: "اكتشاف المجموعات للتدخل المبكر",
          body: "تقسيم الـ 50,000 طالب لـ K=2 Cluster باستخدام K-Means ومنحنى Elbow من غير ما الموديل يشوف عمود التوظيف، لاكتشاف الطلبة اللي محتاجين دعم وتأهيل بدري.",
          metric: "مجموعة 0: 90.85% توظيف · مجموعة 1: 57.71% توظيف",
        },
      ],
      pipeTitle: "خطوات الشغل في المشروع (اضغط على أي خطوة للتفاصيل)",
      findingsTitle: "أهم النتائج اللي نقدر نجاوب بيها قدام الدكتور",
      findings: [
        {
          badge: "استنتاج 1 · المهارة العملية أهم من الـ CGPA",
          text: "متوسط الـ CGPA تقريباً ثابت (~3.10) في كل التخصصات الـ 8، لكن التوظيف بيوصل 86.6% في AI مقارنة بـ 59.1% في Business Analytics بسبب فرق الـ Employability_Score (r=0.47 مقابل 0.27 للـ CGPA).",
        },
        {
          badge: "استنتاج 2 · ميزتين بس بدون Overfitting",
          text: "استخدام ميزتين بس حقق 81.51% مقابل 81.47%–81.49% لما استخدمنا الـ 23 عمود كلهم، وتحديد max_depth=3 منع الـ Overfitting (زيادة العمق لـ 6 نزلت الدقة لـ 81.31%).",
        },
        {
          badge: "استنتاج 3 · منع تسريب البيانات (Data Leakage)",
          text: "لو سبنا عمود المرتب أو الشركة الموديل هيغش ويجيب 100% لأن الطالب غير المتوظف مرتبه 0$. حذف الـ 4 أعمدة اللي بعد التوظيف خلى الدقة 81.51% واقعية وصادقة.",
        },
      ],
    },
  },
};

function fmtUsd(val) {
  return "$" + Math.round(Number(val)).toLocaleString("en-US");
}

function closeMobileSidebar() {
  const sb = document.getElementById("sidebar");
  const bd = document.getElementById("sidebar-backdrop");
  if (sb) sb.classList.remove("open");
  if (bd) bd.classList.remove("open");
}

function setActiveTab(tab) {
  if (!CHAPTERS.some((c) => c.id === tab)) tab = "models";
  state.activeTab = tab;
  document.querySelectorAll(".rail-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  document.querySelectorAll("[data-bottom-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.bottomTab === tab);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tab}`);
  });
  closeMobileSidebar();
  renderCurrentTab();
}

function applyLangText() {
  document.documentElement.lang = state.lang;
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll(".lang-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === state.lang);
  });
}

function renderOverview() {
  const el = document.getElementById("tab-overview");
  if (!state.overview || !state.models) return;
  const { meta } = state.overview;
  const t = TEXT.overview[state.lang];
  const isAr = state.lang === "ar";

  const pipelineSteps = [
    {
      num: "STEP 01",
      name: isAr ? "تحميل وفحص الجودة" : "Ingest & Quality Audit",
      detail: isAr ? "50,000 صف · 29 عمود · 0 نواقص" : "50,000 rows · 29 cols · 0 nulls/dupes",
      tab: "eda",
    },
    {
      num: "STEP 02",
      name: isAr ? "استكشاف البيانات والشواذ" : "EDA & Outlier Check",
      detail: isAr ? "29 قيمة شاذة في الشهادات (>6)" : "Career salary, Boxplot (29 outliers > 6)",
      tab: "eda",
    },
    {
      num: "STEP 03",
      name: isAr ? "حذف التسريب والمعرف" : "Leakage Removal",
      detail: isAr ? "حذف 4 أعمدة بعد التوظيف + ID" : "Drop Student_ID + 4 post-placement cols",
      tab: "eda",
    },
    {
      num: "STEP 04",
      name: isAr ? "اختيار الميزات" : "Feature Selection",
      detail: isAr ? "Employability (0.47) + Interview (0.40)" : "Employability (0.47) & Interview (0.40)",
      tab: "eda",
    },
    {
      num: "STEP 05",
      name: isAr ? "تقسيم ومقياس البيانات" : "80/20 Split & Scaling",
      detail: isAr ? "40k تدريب / 10k اختبار · StandardScaler" : "40k train / 10k test · StandardScaler",
      tab: "models",
    },
    {
      num: "STEP 06",
      name: isAr ? "5 نماذج + واجهة GUI" : "5 Models + Pickle GUI",
      detail: isAr ? "DT, NB, MLP, LinReg, K-Means" : "DT, NB, MLP, LinReg, K-Means -> models.pkl",
      tab: "predictor",
    },
  ];

  const syllabusPhase1 = [
    {
      num: "P1 · 01",
      topic: isAr ? "1- خطوات المعالجة المسبقة (Preprocessing)" : "1. Preprocessing Steps",
      impl: "df.info(), 0 nulls, 0 dupes, LabelEncoder (0/1), StandardScaler, 80/20 split",
      tab: "eda",
      sub: null,
    },
    {
      num: "P1 · 02",
      topic: isAr ? "2- كشف القيم الشاذة (Outliers)" : "2. Outliers Detection",
      impl: `Certifications Boxplot + IQR > 6 (${state.overview.eda.certifications_audit.outlier_count} rows) + 15-col IQR audit`,
      tab: "eda",
      sub: null,
    },
    {
      num: "P1 · 03",
      topic: isAr ? "3- تحليل الارتباط (Correlation)" : "3. Correlation Analysis",
      impl: "15×15 Matrix (Cell 13) + Target Heatmap (Cell 14) + Leakage check",
      tab: "eda",
      sub: null,
    },
    {
      num: "P1 · 04",
      topic: isAr ? "4- اختيار الميزات (Feature Selection)" : "4. Feature Selection (Corr + Chi-Square)",
      impl: "Pearson r (0.47, 0.40) + ANOVA F-Test + Categorical Chi-Square (χ²)",
      tab: "eda",
      sub: null,
    },
  ];

  const syllabusPhase2 = [
    {
      num: "P2 · 01",
      topic: isAr ? "1- تطبيق شجرة القرار (Decision Tree)" : "1. Decision Tree Algorithm",
      impl: "DecisionTreeClassifier(max_depth=3) · 81.51% acc · Live SVG rules",
      tab: "models",
      sub: "decision_tree",
    },
    {
      num: "P2 · 02",
      topic: isAr ? "2- مقاييس التقييم (Evaluation Metrics)" : "2. Evaluation Metrics",
      impl: "Accuracy, Precision, Recall, F1, ROC-AUC, Real Confusion Matrix, R², MAE, RMSE",
      tab: "models",
      sub: "decision_tree",
    },
    {
      num: "P2 · 03",
      topic: isAr ? "3- بايز الساذج (Naive Bayes)" : "3. Gaussian Naive Bayes",
      impl: "GaussianNB · 80.00% acc · Best Not-Placed Recall (47%) & Macro F1 (0.69)",
      tab: "models",
      sub: "gaussian_nb",
    },
    {
      num: "P2 · 04",
      topic: isAr ? "4- الشبكة العصبية (Neural Network)" : "4. Neural Network (Optional)",
      impl: "MLP (2→16→8→2, ReLU, Adam lr=0.001, 5 epochs) · 81.19%–81.21% acc",
      tab: "models",
      sub: "neural_network",
    },
    {
      num: "P2 · 05",
      topic: isAr ? "5- التجميع (K-Means Clustering)" : "5. K-Means Clustering",
      impl: `Elbow Method (K=1..10) -> K=2 · Silhouette ${state.models.kmeans.silhouette} · 90.85% vs 57.71%`,
      tab: "models",
      sub: "kmeans",
    },
    {
      num: "P2 · 06",
      topic: isAr ? "6- الانحدار الخطي (Linear Regression)" : "6. Linear Regression (Salary)",
      impl: `Placed only (n=39,040) · Slope +$980.89/pt · R²=0.126 · RMSE=${fmtUsd(state.models.linear_regression.rmse)}`,
      tab: "models",
      sub: "linear_reg",
    },
  ];

  const phaseTab = state.overviewPhaseTab === "phase2" ? "phase2" : "phase1";
  const topCorrs = (state.overview.eda.correlations_clean || [])
    .filter((c) => c.feature !== "Placement_Status")
    .slice(0, 6);

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("school")}</span>
          <span class="kicker-author">Ahmed Mahmoud Hanafy</span>
          <span>·</span>
          <span class="mono">${meta.rows.toLocaleString()} students · ${meta.columns} features · 80/20 split</span>
        </div>
        <h1 class="section-title">${escapeHtml(t.title)}</h1>
        <p class="section-desc">${escapeHtml(t.desc)}</p>
      </div>
      <div class="badge badge-navy mono">80% Train (40,000) · 20% Test (10,000) · seed=42</div>
    </div>

    <div class="bento-hero ${isAr ? "rtl" : ""}">
      <div class="card-hero">
        <div class="mono" style="font-size:11px;font-weight:700;color:var(--accent);text-transform:uppercase;">
          ${isAr ? "ملخص تنفيذي للمشروع" : "Executive Research Abstract"}
        </div>
        <h2 class="serif" style="margin:6px 0 8px;font-size:21px;font-weight:500;line-height:1.3;">
          ${isAr
            ? "القدرة الوظيفية والمقابلات تتفوق على الـ CGPA في التنبؤ بالتوظيف بدقة 81.51% بدون تسريب بيانات"
            : "Pre-graduation placement prediction and salary estimation across 50,000 student records."}
        </h2>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-2);">
          ${isAr
            ? "بدل استخدام 35 عمود متشابك أو أعمدة بعد التوظيف، ميزتين بس (Employability_Score و Interview_Score) حققوا نفس سقف الدقة مع قابلية تفسير كاملة للدكتور."
            : "Replacing 35 noisy columns with 2 correlation-selected readiness scores preserves peak 81.51% test accuracy while yielding explicit Decision Tree rules and K-Means cohort tiers."}
        </p>

        <dl class="metric-dl">
          <div class="metric-dl-item">
            <dt>${isAr ? "حجم البيانات" : "Dataset Scale"}</dt>
            <dd>${meta.rows.toLocaleString()} × ${meta.columns}</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? "نسبة التوظيف" : "Placement Rate"}</dt>
            <dd>${meta.placed_pct}%</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? "أعلى دقة" : "Top Classifier"}</dt>
            <dd class="crimson">81.51%</dd>
          </div>
          <div class="metric-dl-item">
            <dt>${isAr ? "وسيط الراتب" : "Placed Median"}</dt>
            <dd>${fmtUsd(meta.placed_median_salary)}</dd>
          </div>
        </dl>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" data-jump-tab="predictor">${isAr ? "جرّب المتنبئ المباشر →" : "Launch Live Simulator →"}</button>
          <button type="button" class="btn btn-sm" data-jump-tab="workflow">${isAr ? "جولة السير الكامل (07)" : "ML Studio Workflow (07)"}</button>
          <button type="button" class="btn btn-sm" data-jump-tab="story">${isAr ? "قصة البيانات (08)" : "Pipeline Story (08)"}</button>
          <button type="button" class="btn btn-sm" data-jump-tab="defense">${isAr ? "أسئلة المناقشة (12)" : "12 Defense Q&As"}</button>
        </div>
      </div>

      <div class="card card-subtle">
        <div class="card-head">
          <div>
            <h2 class="card-title">${isAr ? "أقوى معاملات الارتباط بالتوظيف" : "Pre-Graduation Signal vs. Target Leakage"}</h2>
            <p class="card-sub">${isAr ? "معامل بيرسون |r| مع Placement_Status (الخلية 14)" : "Pearson correlation with Placement_Status (Cell 14)"}</p>
          </div>
          <span class="badge badge-crimson">0 Leakage Cols</span>
        </div>
        <div id="ov-corr-bars"></div>
        <div class="callout callout-warn" style="margin-top:10px;font-size:12px;">
          <strong>Leakage Blocked:</strong> <code>Starting_Salary_USD</code> (<code>r = ${state.overview.eda.leakage_salary_corr}</code>) was excluded because unplaced graduates always record $0 salary.
        </div>
      </div>
    </div>

    <div class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <h2 class="card-title">${isAr ? "خريطة متطلبات الدكتور (المرحلة الأولى + الثانية: 10 / 10)" : "Course & Doctor Syllabus Coverage (Phase 1 & Phase 2: 10 / 10 Complete)"}</h2>
          <p class="card-sub">${isAr ? "بدّل بين المرحلة الأولى والثانية واضغط Inspect للانتقال مباشرة" : "Switch between Phase 1 and Phase 2 deliverables and click Inspect to verify live outputs"}</p>
        </div>
        <span class="badge badge-placed">10 / 10 Implemented</span>
      </div>

      <div class="utabs-bar" role="tablist">
        <button type="button" class="utab-btn ${phaseTab === "phase1" ? "active" : ""}" data-ov-phase="phase1" role="tab">
          ${isAr ? "المرحلة 1 · المعالجة والشواذ والارتباط والميزات (4)" : "Phase 1 · Preprocessing & Features (4)"}
        </button>
        <button type="button" class="utab-btn ${phaseTab === "phase2" ? "active" : ""}" data-ov-phase="phase2" role="tab">
          ${isAr ? "المرحلة 2 · النماذج والتقييم والتجميع والانحدار (6)" : "Phase 2 · Models & Evaluation (6)"}
        </button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Requirement &amp; Implementation Result</th>
              <th style="text-align:right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${(phaseTab === "phase1" ? syllabusPhase1 : syllabusPhase2)
              .map(
                (r) => `
              <tr>
                <td class="mono" style="width:74px;color:var(--accent);font-weight:700;">${r.num}</td>
                <td><strong>${escapeHtml(r.topic)}</strong><div style="font-size:11.8px;color:var(--muted);">${escapeHtml(r.impl)}</div></td>
                <td style="width:94px;text-align:right;"><button type="button" class="btn btn-sm" data-jump-tab="${r.tab}" ${r.sub ? `data-jump-sub="${r.sub}"` : ""}>Inspect →</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-2 stack-gap ${isAr ? "rtl" : ""}">
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">${isAr ? "نسبة التوظيف حسب التخصص الجامعي" : "Placement Rate by Major (50,000 Students)"}</h2>
            <p class="card-sub">${isAr ? "جميع التخصصات لها نفس متوسط CGPA (3.10–3.11) والفجوة بسبب الجاهزية العملية" : "All 8 majors share 3.10–3.11 mean CGPA; readiness scores drive the 27.5-pt gap."}</p>
          </div>
          <span class="badge badge-neutral">8 Majors</span>
        </div>
        <div id="ov-major-bars"></div>
      </div>

      <div class="card card-subtle">
        <div class="card-head">
          <div>
            <h2 class="card-title">${isAr ? "ملخص تقييم النماذج الخمسة" : "5-Model Evaluation Summary"}</h2>
            <p class="card-sub">${isAr ? "مقارنة الاختبار النهائي على 10,000 سجل" : "Held-out evaluation across classification, clustering, and salary regression"}</p>
          </div>
          <button type="button" class="btn btn-sm" data-jump-tab="models">${isAr ? "التفاصيل →" : "Full Metrics →"}</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Model</th><th>Task</th><th style="text-align:right;">Test Score</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Decision Tree (Depth 3)</strong></td>
                <td>Classification</td>
                <td class="mono" style="text-align:right;font-weight:700;color:var(--accent);">${(state.models.classification.decision_tree.metrics.accuracy * 100).toFixed(2)}% acc</td>
              </tr>
              <tr>
                <td><strong>Multi-Layer Perceptron</strong></td>
                <td>Classification</td>
                <td class="mono" style="text-align:right;">${(state.models.classification.neural_network.metrics.accuracy * 100).toFixed(2)}% acc</td>
              </tr>
              <tr>
                <td><strong>Gaussian Naive Bayes</strong></td>
                <td>Classification</td>
                <td class="mono" style="text-align:right;">${(state.models.classification.gaussian_nb.metrics.accuracy * 100).toFixed(2)}% acc</td>
              </tr>
              <tr>
                <td><strong>K-Means (K = 2, Elbow)</strong></td>
                <td>Clustering</td>
                <td class="mono" style="text-align:right;">${state.models.kmeans.silhouette} sil</td>
              </tr>
              <tr>
                <td><strong>Linear Regression</strong></td>
                <td>Salary OLS</td>
                <td class="mono" style="text-align:right;color:var(--placed);">+${fmtUsd(state.models.linear_regression.slope)}/pt</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <div>
          <h2 class="card-title">${escapeHtml(t.goalsTitle)}</h2>
        </div>
        <span class="badge badge-neutral">Notebook Cells 0–20</span>
      </div>
      <div class="grid grid-3">
        ${t.goals
          .map(
            (g) => `
          <div style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:14px;background:var(--surface-alt);display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="mono" style="font-size:11px;font-weight:700;color:var(--accent);">${escapeHtml(g.tag)}</div>
              <div style="font-size:15px;font-weight:600;margin:4px 0 6px;">${escapeHtml(g.title)}</div>
              <p style="margin:0;font-size:13px;color:var(--ink-2);line-height:1.55;">${escapeHtml(g.body)}</p>
            </div>
            <div class="mono" style="margin-top:12px;padding-top:8px;border-top:1px dashed var(--border);font-size:11.5px;color:var(--placed);font-weight:600;">
              ${escapeHtml(g.metric)}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>

    <div class="card stack-gap">
      <div class="card-head ${isAr ? "rtl" : ""}">
        <div>
          <h2 class="card-title">${escapeHtml(t.pipeTitle)}</h2>
        </div>
        <span class="badge badge-navy">import pickle # for GUI</span>
      </div>
      <div class="pipeline">
        ${pipelineSteps
          .map(
            (s) => `
          <button type="button" class="pipe-step ${isAr ? "rtl" : ""}" data-jump-tab="${s.tab}">
            <div class="pipe-num">${s.num}</div>
            <div class="pipe-name">${escapeHtml(s.name)}</div>
            <div class="pipe-detail">${escapeHtml(s.detail)}</div>
          </button>
        `
          )
          .join("")}
      </div>
    </div>

    <div class="card stack-gap ${isAr ? "rtl" : ""}">
      <div class="card-head">
        <h2 class="card-title">${escapeHtml(t.findingsTitle)}</h2>
        <button type="button" class="btn btn-sm" data-jump-tab="defense">${isAr ? "عرض كل أسئلة المناقشة" : "Open Full Defense Q&A →"}</button>
      </div>
      <div class="grid grid-3">
        ${t.findings
          .map(
            (f) => `
          <div class="callout">
            <div class="callout-title">${escapeHtml(f.badge)}</div>
            <div>${escapeHtml(f.text)}</div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  drawHorizontalBars(document.getElementById("ov-corr-bars"), topCorrs, {
    labelKey: "feature",
    valueKey: "corr",
    maxVal: 0.55,
    formatVal: (v) => `r = ${v.toFixed(2)}`,
    colorFn: (item) =>
      item.feature === "Employability_Score" || item.feature === "Interview_Score"
        ? "var(--accent)"
        : "var(--primary)",
  });

  const majorItems = (state.overview.eda.majors || []).slice(0, 8);
  drawHorizontalBars(document.getElementById("ov-major-bars"), majorItems, {
    labelKey: "major",
    valueKey: "placed_rate",
    maxVal: 100,
    formatVal: (v) => `${Number(v).toFixed(1)}%`,
    colorFn: (item, i) => (i === majorItems.length - 1 ? "var(--accent)" : "var(--primary)"),
  });

  el.querySelectorAll("[data-ov-phase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.overviewPhaseTab = btn.dataset.ovPhase;
      renderOverview();
    });
  });

  el.querySelectorAll("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.jumpSub) {
        state.modelSubTab = btn.dataset.jumpSub;
      }
      setActiveTab(btn.dataset.jumpTab);
    });
  });
}

function renderEDA() {
  const el = document.getElementById("tab-eda");
  if (!state.overview || !state.models) return;
  const { eda } = state.overview;
  const exps = state.models.classification.experiments;
  const isAr = state.lang === "ar";

  const roleBadge = (role) => {
    if (role.includes("Leakage")) return "badge-risk";
    if (role.includes("Selected")) return "badge-placed";
    if (role.includes("Target")) return "badge-navy";
    if (role.includes("Identifier")) return "badge-warn";
    return "badge-neutral";
  };

  const filteredAudit = eda.feature_audit.filter((r) => {
    if (state.edaRoleFilter === "ALL") return true;
    if (state.edaRoleFilter === "SELECTED") return r.role.includes("Selected") || r.role.includes("Target");
    if (state.edaRoleFilter === "DROPPED") return r.role.includes("Dropped");
    return r.role.includes("Retained");
  });

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <h1 class="section-title">${isAr ? "فحص البيانات، الميزات، ومنع تسريب البيانات" : "Data Audit, Feature Rationale & Exploratory Analysis"}</h1>
        <p class="section-desc">
          ${isAr
            ? "توضيح كامل لكل الـ 29 عمود في الداتا: ليه اختارنا Employability_Score و Interview_Score، وليه حذفنا الأعمدة اللي بتحصل بعد التوظيف، ونتائج تحليل الـ Outliers والتخصصات."
            : "Complete audit of all 29 columns: why Employability_Score and Interview_Score were selected, how dropping 4 post-placement columns prevented target leakage, and key EDA distributions."}
        </p>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="callout callout-warn ${isAr ? "rtl" : ""}">
        <div class="callout-title">
          ${isAr ? "إثبات منع تسريب البيانات (Data Leakage Proof)" : "Data Leakage Experiment: Why 4 Columns Were Dropped"}
        </div>
        <div style="margin-top:4px;">
          ${isAr
            ? `عمود <code>Starting_Salary_USD</code> ارتباطه <strong>${eda.leakage_salary_corr}</strong> مع التوظيف لأن غير المتوظفين مرتبهم 0$. لو سبناه مع الموديل، شجرة القرار بتجيب <strong>${(exps.dt_leakage_acc * 100).toFixed(2)}%</strong> بالغش! استبعاد الـ 4 أعمدة (<code>Company_Tier</code>, <code>Career_Field</code>, <code>Placement_Mode</code>, <code>Starting_Salary_USD</code>) يدينا دقة حقيقية قبل التخرج <strong>81.51%</strong>.`
            : `<code>Starting_Salary_USD</code> has correlation <strong>r = ${eda.leakage_salary_corr}</strong> with Placement_Status solely because Not Placed students earn $0. Leaving it in artificially inflates Decision Tree accuracy to <strong>${(exps.dt_leakage_acc * 100).toFixed(2)}%</strong> via leakage. Dropping the 4 post-placement columns yields an honest <strong>81.51%</strong> pre-graduation predictor.`}
        </div>
      </div>

      <div class="callout callout-navy ${isAr ? "rtl" : ""}">
        <div class="callout-title">
          ${isAr ? "إثبات اختيار ميزتين بس (Feature Selection Proof)" : "2-Feature Parsimony vs. All 23 Pre-Placement Columns"}
        </div>
        <div style="margin-top:4px;">
          ${isAr
            ? `تدريب الموديلات على كل الـ 23 عمود النظيف (35 عمود بعد One-Hot Encoding) حقق <strong>${(exps.dt_depth3_all23_acc * 100).toFixed(2)}%</strong> (DT) و <strong>${(exps.rf_depth8_all23_acc * 100).toFixed(2)}%</strong> (Random Forest)، بينما الميزتين الأعلى ارتباطاً بس حققوا <strong>81.51%</strong> بدون تعقيد أو Multicollinearity.`
            : `Training across all 23 clean pre-placement features (35 encoded columns) achieved <strong>${(exps.dt_depth3_all23_acc * 100).toFixed(2)}%</strong> (DT depth=3) and <strong>${(exps.rf_depth8_all23_acc * 100).toFixed(2)}%</strong> (Random Forest), whereas our 2 selected features achieved <strong>81.51%</strong> with zero multicollinearity and clean 2D visualization.`}
        </div>
      </div>
    </div>

    <div class="grid grid-2 stack-gap">
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">${state.corrView === "target" ? "Pearson Correlation with Placement_Status (Cell 14)" : "Full 15×15 Pre-Placement Correlation Matrix (Cell 13)"}</h2>
            <p class="card-sub">Starting_Salary_USD (r = ${eda.leakage_salary_corr}) excluded to prevent leakage</p>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${state.corrView === "target" ? "active" : ""}" data-corrview="target">Target Bar</button>
            <button type="button" class="seg-btn ${state.corrView === "matrix" ? "active" : ""}" data-corrview="matrix">15×15 Matrix</button>
          </div>
        </div>
        <div id="corr-area"></div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Feature Selection Tests: Chi-Square (χ²) &amp; ANOVA F-Test</h2>
            <p class="card-sub">Statistical significance testing across categorical (χ²) and numeric (ANOVA F) pre-placement features</p>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${state.fsView === "chi2" ? "active" : ""}" data-fsview="chi2">Categorical Chi-Square (χ²)</button>
            <button type="button" class="seg-btn ${state.fsView === "anova" ? "active" : ""}" data-fsview="anova">Numeric ANOVA F</button>
          </div>
        </div>
        <div id="fs-area"></div>
      </div>
    </div>

    <div class="card stack-gap">
      <div class="card-head">
        <div>
          <h2 class="card-title">Placement Rate by Major vs. CGPA &amp; Employability</h2>
          <p class="card-sub">Mean CGPA is flat (~3.10) across all majors; Employability_Score drives the 27.5% placement gap</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Major</th>
              <th>Students</th>
              <th>Placed %</th>
              <th>Avg CGPA</th>
              <th>Avg Employability</th>
              <th>Avg Salary</th>
            </tr>
          </thead>
          <tbody>
            ${eda.majors
              .map(
                (m) => `
              <tr>
                <td><strong>${escapeHtml(m.major)}</strong></td>
                <td class="mono">${m.count.toLocaleString()}</td>
                <td class="mono"><span class="badge ${m.placed_rate >= 79 ? "badge-placed" : m.placed_rate >= 70 ? "badge-navy" : "badge-warn"}">${m.placed_rate.toFixed(1)}%</span></td>
                <td class="mono">${m.avg_cgpa.toFixed(2)}</td>
                <td class="mono">${m.avg_emp.toFixed(1)}</td>
                <td class="mono">${fmtUsd(m.avg_salary)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-2 stack-gap">
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Career Fields: Salary &amp; Distribution (Cells 4 &amp; 5)</h2>
            <p class="card-sub">16 active career fields + Not Placed ($0) across 50,000 students</p>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${state.careerMetric === "avg_salary" ? "active" : ""}" data-cf="avg_salary">Avg Salary (USD)</button>
            <button type="button" class="seg-btn ${state.careerMetric === "count" ? "active" : ""}" data-cf="count">Student Count</button>
          </div>
        </div>
        <div id="career-bars"></div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">${state.outlierView === "cert_boxplot" ? "Certifications Outlier Audit (Cells 10–12)" : "All-15 Numeric Features IQR Outlier Audit"}</h2>
            <p class="card-sub">IQR rule (Q1=${eda.certifications_audit.q1}, Q3=${eda.certifications_audit.q3}, upper whisker=${eda.certifications_audit.upper_whisker}) detected ${eda.certifications_audit.outlier_count} rows &gt; 6</p>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${state.outlierView === "cert_boxplot" ? "active" : ""}" data-outview="cert_boxplot">Certifications Boxplot</button>
            <button type="button" class="seg-btn ${state.outlierView === "iqr_all" ? "active" : ""}" data-outview="iqr_all">All-15 IQR Table</button>
          </div>
        </div>
        <div id="outliers-body"></div>
      </div>
    </div>

    <div class="card stack-gap">
      <div class="card-head">
        <div>
          <h2 class="card-title">Complete 29-Column Schema &amp; Feature Role Audit</h2>
          <p class="card-sub">Every feature accounted for — dtype, zero missing values, distribution, correlation, and modeling decision</p>
        </div>
        <div class="segmented">
          <button type="button" class="seg-btn ${state.edaRoleFilter === "ALL" ? "active" : ""}" data-role="ALL">All (29)</button>
          <button type="button" class="seg-btn ${state.edaRoleFilter === "SELECTED" ? "active" : ""}" data-role="SELECTED">Selected / Target</button>
          <button type="button" class="seg-btn ${state.edaRoleFilter === "DROPPED" ? "active" : ""}" data-role="DROPPED">Dropped (5)</button>
          <button type="button" class="seg-btn ${state.edaRoleFilter === "EDA" ? "active" : ""}" data-role="EDA">Retained EDA</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Column Name</th>
              <th>Dtype</th>
              <th>Nulls</th>
              <th>Summary</th>
              <th>Corr w/ Placed</th>
              <th>Modeling Role</th>
              <th>Rationale</th>
            </tr>
          </thead>
          <tbody>
            ${filteredAudit
              .map(
                (r) => `
              <tr>
                <td class="mono"><strong>${escapeHtml(r.column)}</strong></td>
                <td class="mono">${escapeHtml(r.dtype)}</td>
                <td class="mono">${r.nulls}</td>
                <td>${escapeHtml(r.summary)}</td>
                <td class="mono">${r.corr_placement !== null ? r.corr_placement.toFixed(4) : "—"}</td>
                <td><span class="badge ${roleBadge(r.role)}">${escapeHtml(r.role)}</span></td>
                <td style="max-width:340px;">${escapeHtml(r.reason)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const corrArea = document.getElementById("corr-area");
  if (state.corrView === "target") {
    drawHorizontalBars(
      corrArea,
      eda.correlations_clean.filter((c) => c.feature !== "Placement_Status"),
      {
        labelKey: "feature",
        valueKey: "corr",
        maxVal: 0.55,
        formatVal: (v) => v.toFixed(2),
        colorFn: (item) =>
          item.feature === "Employability_Score" || item.feature === "Interview_Score"
            ? "var(--accent)"
            : item.feature === "Resume_Score"
            ? "var(--primary)"
            : "var(--muted)",
      }
    );
  } else {
    drawCorrelationHeatmap(corrArea, eda.corr_matrix);
  }

  const fsArea = document.getElementById("fs-area");
  if (state.fsView === "chi2") {
    fsArea.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Categorical Feature</th><th>Chi-Square (χ²)</th><th>dof</th><th>p-value</th><th>Significant?</th></tr>
          </thead>
          <tbody>
            ${eda.chi_square
              .map(
                (r) => `
              <tr>
                <td class="mono"><strong>${escapeHtml(r.feature)}</strong></td>
                <td class="mono">${r.chi2.toLocaleString()}</td>
                <td class="mono">${r.dof}</td>
                <td class="mono">${escapeHtml(r.p_value)}</td>
                <td><span class="badge ${r.significant ? "badge-placed" : "badge-neutral"}">${r.significant ? "Yes (p < 0.05)" : "No"}</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="callout" style="margin-top:10px;font-size:12px;">
        <strong>Chi-Square Takeaway:</strong> <code>English_Proficiency</code>, <code>Academic_Performance</code>, and <code>Major</code> strongly associate with placement (p &lt; 0.001), whereas <code>Gender</code> (p=0.90) and <code>LinkedIn_Profile</code> (p=0.62) have zero statistical link.
      </div>
    `;
  } else {
    fsArea.innerHTML = `
      <div class="table-wrap" style="max-height:330px;overflow-y:auto;">
        <table>
          <thead>
            <tr><th>Numeric Feature</th><th>ANOVA F-Score</th><th>p-value</th><th>Selected?</th></tr>
          </thead>
          <tbody>
            ${eda.anova_f
              .map((r) => {
                const isSel = r.feature === "Employability_Score" || r.feature === "Interview_Score";
                return `
                <tr>
                  <td class="mono"><strong>${escapeHtml(r.feature)}</strong></td>
                  <td class="mono">${r.f_score.toLocaleString()}</td>
                  <td class="mono">${escapeHtml(r.p_value)}</td>
                  <td><span class="badge ${isSel ? "badge-placed" : "badge-neutral"}">${isSel ? "Selected" : "Audited"}</span></td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  const cfItems = [...eda.career_fields].sort((a, b) => b[state.careerMetric] - a[state.careerMetric]);
  drawHorizontalBars(document.getElementById("career-bars"), cfItems, {
    labelKey: "field",
    valueKey: state.careerMetric,
    formatVal: (v) => (state.careerMetric === "avg_salary" ? fmtUsd(v) : v.toLocaleString()),
    colorFn: (item) => (item.field === "Not Placed" ? "var(--accent)" : "var(--primary)"),
  });

  const outBody = document.getElementById("outliers-body");
  if (state.outlierView === "cert_boxplot") {
    outBody.innerHTML = `
      <div id="boxplot-svg"></div>
      <div class="callout" style="margin-top:10px;font-size:12.5px;">
        <strong>Decision:</strong> ${isAr
          ? "تم الإبقاء على الـ 29 طالب الحاصلين على 7–8 شهادات لأنها إنجازات حقيقية ممكنة وليست أخطاء إدخال."
          : "Retained all 29 students with 7–8 certifications (0.058% of data) because earning 7–8 certs is domain-valid rather than noise."}
      </div>
      <div class="table-wrap" style="margin-top:10px;max-height:190px;overflow-y:auto;">
        <table>
          <thead>
            <tr><th>Student_ID</th><th>Major</th><th>Certs</th><th>Status</th><th>Salary</th></tr>
          </thead>
          <tbody>
            ${eda.certifications_audit.sample_outliers
              .map(
                (o) => `
              <tr>
                <td class="mono">${escapeHtml(o.Student_ID)}</td>
                <td>${escapeHtml(o.Major)}</td>
                <td class="mono"><strong>${o.Certifications}</strong></td>
                <td><span class="badge ${o.Placement_Status === "Placed" ? "badge-placed" : "badge-risk"}">${escapeHtml(o.Placement_Status)}</span></td>
                <td class="mono">${fmtUsd(o.Starting_Salary_USD)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
    drawBoxplotSVG(document.getElementById("boxplot-svg"), eda.certifications_audit);
  } else {
    outBody.innerHTML = `
      <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
        <table>
          <thead>
            <tr><th>Feature</th><th>Q1 / Med / Q3</th><th>IQR Bounds</th><th>Outliers</th></tr>
          </thead>
          <tbody>
            ${eda.iqr_summary
              .map(
                (q) => `
              <tr>
                <td class="mono"><strong>${escapeHtml(q.feature)}</strong></td>
                <td class="mono">${q.q1} / ${q.median} / ${q.q3}</td>
                <td class="mono">[${q.lower}, ${q.upper}]</td>
                <td class="mono"><span class="badge ${q.outliers > 0 ? "badge-warn" : "badge-placed"}">${q.outliers.toLocaleString()} (${q.pct}%)</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  el.querySelectorAll("[data-corrview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.corrView = btn.dataset.corrview;
      renderEDA();
    });
  });

  el.querySelectorAll("[data-fsview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.fsView = btn.dataset.fsview;
      renderEDA();
    });
  });

  el.querySelectorAll("[data-outview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.outlierView = btn.dataset.outview;
      renderEDA();
    });
  });

  el.querySelectorAll("[data-cf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.careerMetric = btn.dataset.cf;
      renderEDA();
    });
  });

  el.querySelectorAll("[data-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.edaRoleFilter = btn.dataset.role;
      renderEDA();
    });
  });
}

function renderModels() {
  const el = document.getElementById("tab-models");
  if (!state.models) return;
  const m = state.models;
  const cls = m.classification;
  const dt = cls.decision_tree;
  const nn = cls.neural_network;
  const nb = cls.gaussian_nb;
  const lr = m.linear_regression;
  const km = m.kmeans;
  const isAr = state.lang === "ar";

  const rows = [
    {
      name: "Decision Tree Classifier (max_depth=3)",
      feats: "Employability, Interview",
      scale: "No",
      acc: (dt.metrics.accuracy * 100).toFixed(2) + "%",
      auc: dt.roc_auc.toFixed(4),
      p0: dt.metrics.not_placed.precision.toFixed(2),
      r0: dt.metrics.not_placed.recall.toFixed(2),
      r1: dt.metrics.placed.recall.toFixed(2),
      mf1: dt.metrics.macro_f1.toFixed(2),
      role: "Primary Interpretable Classifier",
    },
    {
      name: "Neural Network MLP (2 → 16 → 8 → 2, 5 epochs)",
      feats: "Employability, Interview",
      scale: "Yes (StandardScaler)",
      acc: `${(nn.metrics.accuracy * 100).toFixed(2)}% (NB PyTorch: ${(nn.notebook_pytorch_test_acc * 100).toFixed(2)}%)`,
      auc: nn.roc_auc.toFixed(4),
      p0: nn.metrics.not_placed.precision.toFixed(2),
      r0: nn.metrics.not_placed.recall.toFixed(2),
      r1: nn.metrics.placed.recall.toFixed(2),
      mf1: nn.metrics.macro_f1.toFixed(2),
      role: "Smooth Non-Linear Deep Model",
    },
    {
      name: "Gaussian Naive Bayes",
      feats: "Employability, Interview",
      scale: "No",
      acc: (nb.metrics.accuracy * 100).toFixed(2) + "%",
      auc: nb.roc_auc.toFixed(4),
      p0: nb.metrics.not_placed.precision.toFixed(2),
      r0: nb.metrics.not_placed.recall.toFixed(2),
      r1: nb.metrics.placed.recall.toFixed(2),
      mf1: nb.metrics.macro_f1.toFixed(2),
      role: "Best Class-0 Recall (47%)",
    },
    {
      name: "Logistic Regression (Cell 0 Reference)",
      feats: "Employability, Interview",
      scale: "Yes",
      acc: (cls.experiments.logreg_2feat_acc * 100).toFixed(2) + "%",
      auc: "—",
      p0: "—",
      r0: "—",
      r1: "—",
      mf1: "—",
      role: "Linear Baseline Benchmark",
    },
    {
      name: "Random Forest (All 23 Clean Features, depth=8)",
      feats: "35 encoded columns",
      scale: "No",
      acc: (cls.experiments.rf_depth8_all23_acc * 100).toFixed(2) + "%",
      auc: "—",
      p0: "—",
      r0: "—",
      r1: "—",
      mf1: "—",
      role: "Full-Feature Ceiling Validation",
    },
  ];

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("hub")}</span>
          <span class="kicker-author">${isAr ? "تقييم الخوارزميات الخمسة" : "Evaluated Machine Learning Benchmarks"}</span>
          <span>·</span>
          <span class="mono">10,000 Test Records · 80/20 Split</span>
        </div>
        <h1 class="section-title">${isAr ? "النماذج المستخدمة، التقييم الحقيقي، ومناطق القرار" : "Models, Real Test Evaluation & Decision Boundaries"}</h1>
        <p class="section-desc story-prose-sm">
          ${isAr
            ? "تقييم فعلي لكل النماذج على 10,000 طالب اختبار (20% من الداتا) مع شرح شجرة القرار، منحنى تدريب الشبكة العصبية، مصفوفات الخطأ الحقيقية، الانحدار الخطي، و K-Means."
            : "Exact metrics computed on the 10,000-student held-out test set across classification, salary regression, and unsupervised K-Means clustering."}
        </p>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <h2 class="card-title">Placement Classification Benchmark (10,000 Test Records · 7,761 Placed / 2,239 Not Placed)</h2>
          <p class="card-sub">Comparison across the notebook's core models plus full-feature reference baselines</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Model</th>
              <th>Features</th>
              <th>Scaling</th>
              <th>Test Accuracy</th>
              <th>ROC-AUC</th>
              <th>Not Placed Prec</th>
              <th>Not Placed Recall</th>
              <th>Placed Recall</th>
              <th>Macro F1</th>
              <th>Takeaway</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td class="mono">${escapeHtml(r.feats)}</td>
                <td>${escapeHtml(r.scale)}</td>
                <td class="mono"><strong>${escapeHtml(r.acc)}</strong></td>
                <td class="mono">${r.auc}</td>
                <td class="mono">${r.p0}</td>
                <td class="mono">${r.r0}</td>
                <td class="mono">${r.r1}</td>
                <td class="mono">${r.mf1}</td>
                <td><span class="badge badge-neutral">${escapeHtml(r.role)}</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="callout" style="margin-top:12px;font-size:12.2px;">
        <strong>Evaluation Metrics Guide:</strong> <code>Accuracy</code> = overall correct predictions · <code>Precision</code> = TP/(TP+FP) · <code>Recall</code> = TP/(TP+FN) (crucial for Class 0 Not Placed under 78/22 imbalance) · <code>ROC-AUC</code> = threshold-independent ranking power · <code>MAE / RMSE</code> = salary dollar error · <code>Silhouette</code> = cluster cohesion vs separation.
      </div>
    </div>

    <div class="card stack-gap">
      <div class="card-head">
        <div>
          <h2 class="card-title">Model Architecture &amp; Diagnostics Explorer</h2>
          <p class="card-sub">Inspect every model's internal behavior, real confusion matrix, and decision geometry</p>
        </div>
        <div class="segmented">
          <button type="button" class="seg-btn ${state.modelSubTab === "decision_tree" ? "active" : ""}" data-msub="decision_tree">Decision Tree (81.51%)</button>
          <button type="button" class="seg-btn ${state.modelSubTab === "neural_network" ? "active" : ""}" data-msub="neural_network">Neural Network (81.2%)</button>
          <button type="button" class="seg-btn ${state.modelSubTab === "gaussian_nb" ? "active" : ""}" data-msub="gaussian_nb">GaussianNB (80.0%)</button>
          <button type="button" class="seg-btn ${state.modelSubTab === "linear_reg" ? "active" : ""}" data-msub="linear_reg">Linear Regression</button>
          <button type="button" class="seg-btn ${state.modelSubTab === "kmeans" ? "active" : ""}" data-msub="kmeans">K-Means (K=2)</button>
        </div>
      </div>
      <div id="model-detail-body"></div>
    </div>

    <div class="card stack-gap" id="models-heatmap-card"></div>
  `;

  const body = document.getElementById("model-detail-body");

  if (state.modelSubTab === "decision_tree") {
    body.innerHTML = `
      <div class="callout callout-navy" style="margin-bottom:14px;">
        <strong>Why max_depth=3?</strong> ${escapeHtml(dt.params)}. Limits depth to prevent overfitting (full-feature depth=6 drops test accuracy to ${(cls.experiments.dt_depth6_all23_acc * 100).toFixed(2)}%) and yields explicit placement rules centered at <code>Employability_Score &lt;= 199.975</code>.
      </div>
      <div class="grid grid-2">
        <div>
          <div id="dt-cm"></div>
          <div class="callout" style="margin-top:14px;font-size:12.5px;">
            <strong>Reading the Tree:</strong> When <code>Employability_Score &gt; 199.98</code>, all four leaves predict <strong>Placed</strong> (reaching 95.1% purity above 219.98). Below <code>179.93</code>, all leaves predict <strong>Not Placed</strong>.
          </div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">2D Axis-Aligned Decision Regions (1,000 Real Test Students)</div>
          <div class="canvas-wrap">
            <canvas id="model-boundary-canvas" class="plot-canvas"></canvas>
            <div class="canvas-readout">Hover anywhere inside the plot to inspect Employability, Interview &amp; P(Placed).</div>
          </div>
          <div class="legend-row">
            <span><span class="legend-dot" style="background:#15803d;"></span>Placed Region / Students</span>
            <span><span class="legend-dot" style="background:#b91c1c;"></span>Not Placed Region / Students</span>
          </div>
        </div>
      </div>
      <div style="margin-top:18px;">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Exact Trained Decision Tree Structure (40,000 Train Samples)</div>
        <div class="chart-box" id="dt-tree-svg" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px;background:var(--surface-alt);"></div>
      </div>
    `;
    drawConfusionMatrix(document.getElementById("dt-cm"), dt.confusion_matrix, "Decision Tree Real Confusion Matrix (n = 10,000)");
    drawBoundaryCanvas(document.getElementById("model-boundary-canvas"), m.boundary_grid, "decision_tree", m.sample_2d);
    drawDecisionTreeSVG(document.getElementById("dt-tree-svg"), dt.tree_nodes);
  } else if (state.modelSubTab === "neural_network") {
    body.innerHTML = `
      <div class="callout callout-navy" style="margin-bottom:14px;">
        <strong>Architecture:</strong> ${escapeHtml(nn.params)}. Notebook PyTorch run reached <strong>81.25%</strong> best test accuracy (Epoch 2) and <strong>81.21%</strong> final (Epoch 4); GUI pickled MLP reproduces <strong>${(nn.metrics.accuracy * 100).toFixed(2)}%</strong> (ROC-AUC ${nn.roc_auc}) with a &lt;1% train-test gap.
      </div>
      <div class="grid grid-2">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12.5px;font-weight:700;">5-Epoch Training Curve (${state.nnChartMode === "acc" ? "Accuracy" : "Cross-Entropy Loss"})</span>
            <div class="segmented">
              <button type="button" class="seg-btn ${state.nnChartMode === "acc" ? "active" : ""}" data-nnchart="acc">Accuracy</button>
              <button type="button" class="seg-btn ${state.nnChartMode === "loss" ? "active" : ""}" data-nnchart="loss">Loss</button>
            </div>
          </div>
          <div id="nn-epoch-svg"></div>
          <div style="margin-top:14px;" id="nn-cm"></div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">2D Non-Linear Neural Decision Surface</div>
          <div class="canvas-wrap">
            <canvas id="model-boundary-canvas" class="plot-canvas"></canvas>
            <div class="canvas-readout">Hover anywhere inside the plot to inspect Employability, Interview &amp; P(Placed).</div>
          </div>
          <div class="legend-row">
            <span><span class="legend-dot" style="background:#15803d;"></span>Placed Probability &ge; 50%</span>
            <span><span class="legend-dot" style="background:#b91c1c;"></span>Not Placed Probability &gt; 50%</span>
          </div>
        </div>
      </div>
    `;
    drawEpochChartSVG(document.getElementById("nn-epoch-svg"), nn.epochs, state.nnChartMode);
    drawConfusionMatrix(document.getElementById("nn-cm"), nn.confusion_matrix, "Neural Network Real Confusion Matrix (n = 10,000)");
    drawBoundaryCanvas(document.getElementById("model-boundary-canvas"), m.boundary_grid, "neural_network", m.sample_2d);
  } else if (state.modelSubTab === "gaussian_nb") {
    body.innerHTML = `
      <div class="callout callout-navy" style="margin-bottom:14px;">
        <strong>Probabilistic Trade-Off:</strong> GaussianNB achieves 80.00% accuracy (ROC-AUC ${nb.roc_auc}), delivering the <strong>highest Class 0 (Not Placed) Recall (47% vs 34%)</strong> and highest <strong>Macro F1 (0.69 vs 0.67)</strong>.
      </div>
      <div class="grid grid-2">
        <div>
          <div id="nb-cm"></div>
          <div class="table-wrap" style="margin-top:12px;">
            <table>
              <thead>
                <tr><th>Class</th><th>Prior</th><th>Employability (μ ± σ)</th><th>Interview (μ ± σ)</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><span class="badge badge-risk">Not Placed (0)</span></td>
                  <td class="mono">${(nb.class_priors[0] * 100).toFixed(1)}%</td>
                  <td class="mono">${nb.theta[0][0]} ± ${nb.std ? nb.std[0][0] : "—"}</td>
                  <td class="mono">${nb.theta[0][1]} ± ${nb.std ? nb.std[0][1] : "—"}</td>
                </tr>
                <tr>
                  <td><span class="badge badge-placed">Placed (1)</span></td>
                  <td class="mono">${(nb.class_priors[1] * 100).toFixed(1)}%</td>
                  <td class="mono">${nb.theta[1][0]} ± ${nb.std ? nb.std[1][0] : "—"}</td>
                  <td class="mono">${nb.theta[1][1]} ± ${nb.std ? nb.std[1][1] : "—"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-warn" style="margin-top:12px;font-size:12px;">
            <strong>Technical Audit Note:</strong> Notebook Cell 16 displayed a synthetic binomial confusion matrix demo; this dashboard computes the exact confusion matrix on the 10,000 real test students (1,047 TN · 1,192 FP · 808 FN · 6,953 TP).
          </div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">2D GaussianNB Probability Contours</div>
          <div class="canvas-wrap">
            <canvas id="model-boundary-canvas" class="plot-canvas"></canvas>
            <div class="canvas-readout">Hover anywhere inside the plot to inspect Employability, Interview &amp; P(Placed).</div>
          </div>
          <div class="legend-row">
            <span>Class Priors: Not Placed ${(nb.class_priors[0] * 100).toFixed(1)}% · Placed ${(nb.class_priors[1] * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    `;
    drawConfusionMatrix(document.getElementById("nb-cm"), nb.confusion_matrix, "Gaussian Naive Bayes Real Confusion Matrix (n = 10,000)");
    drawBoundaryCanvas(document.getElementById("model-boundary-canvas"), m.boundary_grid, "gaussian_nb", m.sample_2d);
  } else if (state.modelSubTab === "linear_reg") {
    body.innerHTML = `
      <div class="callout callout-navy" style="margin-bottom:14px;">
        <strong>Why Placed Students Only?</strong> ${escapeHtml(lr.scope)}. Excluding 10,960 unplaced ($0 salary) rows avoids pulling the regression slope artificially downward.
      </div>
      <div class="grid grid-2">
        <div>
          <div class="grid grid-2" style="gap:10px;margin-bottom:14px;">
            <div class="kpi-card">
              <div class="kpi-label">Slope (per +1 Resume pt)</div>
              <div class="kpi-val">+${fmtUsd(lr.slope)}</div>
              <div class="kpi-meta">Intercept: ${fmtUsd(lr.intercept)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">R² · MAE · RMSE</div>
              <div class="kpi-val">R² = ${lr.r2}</div>
              <div class="kpi-meta">MAE ${fmtUsd(lr.mae)} · RMSE ${fmtUsd(lr.rmse)}</div>
            </div>
          </div>
          <div class="callout" style="font-size:13px;">
            <strong>Why is R² = ${lr.r2}?</strong> Look at the right edge of the scatter plot: <code>Resume_Score</code> hits a ceiling at <strong>100</strong> (cohort median = 100), while placed salaries spread from $70k to $110k due to market &amp; company tier factors. Adding 6 pre-placement features only lifts R² to ${lr.multi_feature_r2}.
          </div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">Resume_Score vs. Starting_Salary_USD (Placed Test Sample)</div>
          <div class="canvas-wrap">
            <canvas id="reg-canvas" class="plot-canvas"></canvas>
            <div class="canvas-readout">Hover across the chart to inspect OLS predicted salary for any Resume_Score.</div>
          </div>
        </div>
      </div>
    `;
    drawRegressionCanvas(document.getElementById("reg-canvas"), lr);
  } else if (state.modelSubTab === "kmeans") {
    body.innerHTML = `
      <div class="callout callout-navy" style="margin-bottom:14px;">
        <strong>Unsupervised Validation:</strong> Trained with <code>StandardScaler</code> on (Employability_Score, Interview_Score) without ever seeing <code>Placement_Status</code>. Silhouette Score = <strong>${km.silhouette}</strong>; Cluster 0 captures <strong>${km.clusters[0].placed_rate}% placed</strong> vs Cluster 1 at <strong>${km.clusters[1].placed_rate}% placed</strong>.
      </div>
      <div class="grid grid-2">
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">Elbow Method (WCSS for K = 1..10)</div>
          <div id="elbow-svg"></div>
          <div class="table-wrap" style="margin-top:12px;">
            <table>
              <thead>
                <tr><th>Cluster</th><th>Students</th><th>Centroid (Emp, Int)</th><th>Actual Placed %</th><th>Avg Salary</th></tr>
              </thead>
              <tbody>
                ${km.clusters
                  .map(
                    (c) => `
                  <tr>
                    <td><strong>C${c.cluster}: ${escapeHtml(c.label)}</strong></td>
                    <td class="mono">${c.count.toLocaleString()} (${c.pct}%)</td>
                    <td class="mono">(${c.center_emp}, ${c.center_int})</td>
                    <td class="mono"><span class="badge ${c.placed_rate > 80 ? "badge-placed" : "badge-warn"}">${c.placed_rate}%</span></td>
                    <td class="mono">${fmtUsd(c.avg_salary)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">2D K-Means Clusters &amp; Centroids (n = 50,000)</div>
          <div class="canvas-wrap">
            <canvas id="cluster-canvas" class="plot-canvas"></canvas>
            <div class="canvas-readout">Hover inside the scatter plot to compare coordinates against Cluster 0 &amp; Cluster 1 centroids.</div>
          </div>
          <div class="legend-row">
            <span><span class="legend-dot" style="background:#111827;"></span>Cluster 0 (High-Readiness)</span>
            <span><span class="legend-dot" style="background:#991b1b;"></span>Cluster 1 (Needs Support)</span>
          </div>
        </div>
      </div>
    `;
    drawElbowSVG(document.getElementById("elbow-svg"), km.elbow);
    drawClusterCanvas(document.getElementById("cluster-canvas"), m.sample_2d, km.clusters);
  }

  el.querySelectorAll("[data-msub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.modelSubTab = btn.dataset.msub;
      renderModels();
    });
  });

  el.querySelectorAll("[data-nnchart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.nnChartMode = btn.dataset.nnchart;
      renderModels();
    });
  });

  if (state.overview && state.overview.eda && state.overview.eda.corr_matrix) {
    renderCorrelationHeatmapInterface(document.getElementById("models-heatmap-card"), {
      matrix: state.overview.eda.corr_matrix,
      correlationsClean: state.overview.eda.correlations_clean,
      describeStats: state.overview.eda.describe_stats,
      uiState: state.modelsHeatmapUI,
      context: "models",
      getPredictorValues: () => ({
        Employability_Score: state.predictor.emp,
        Interview_Score: state.predictor.int,
        Resume_Score: state.predictor.resume,
      }),
      onJumpToPredictor: (feat) => {
        if (feat === "Employability_Score" || feat === "Interview_Score" || feat === "Resume_Score") {
          const labels = state.overview.eda.corr_matrix.labels || [];
          const fIdx = labels.indexOf(feat);
          if (fIdx >= 0) state.predictorHeatmapUI.row = fIdx;
        }
        setActiveTab("predictor");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    });
  }
}

function offlinePredict(emp, interview, resume) {
  const b = window.__OFFLINE_BUNDLE__;
  const w = b.weights;
  const labels = w.label_classes;

  // 1. Decision Tree traversal
  const treeNodes = b.models.classification.decision_tree.tree_nodes;
  const nodeMap = new Map(treeNodes.map((n) => [n.id, n]));
  const vals = { Employability_Score: emp, Interview_Score: interview };
  let nid = 0;
  const pathIds = [0];
  const steps = [];
  while (true) {
    const node = nodeMap.get(nid);
    if (!node || node.is_leaf) break;
    const val = vals[node.feature];
    const goLeft = val <= node.threshold;
    const nextId = goLeft ? node.left : node.right;
    steps.push({
      node_id: nid,
      feature: node.feature,
      value: Math.round(val * 100) / 100,
      operator: goLeft ? "<=" : ">",
      threshold: node.threshold,
      branch: goLeft ? "True (Left)" : "False (Right)",
      next_node: nextId,
    });
    nid = nextId;
    pathIds.push(nid);
  }
  const leaf = nodeMap.get(nid);
  const dtRes = {
    pred: leaf.pred_class,
    label: labels[leaf.pred_class],
    prob_placed: Number(leaf.prob_placed.toFixed(4)),
    prob_not_placed: Number((1 - leaf.prob_placed).toFixed(4)),
    leaf_id: leaf.id,
    leaf_samples: leaf.samples,
    leaf_counts: leaf.counts,
    path_ids: pathIds,
    steps,
  };

  // 2. Gaussian Naive Bayes log-posterior
  const gnb = w.gnb;
  const xRaw = [emp, interview];
  const logPosts = [0, 1].map((c) => {
    let lp = Math.log(gnb.class_prior[c]);
    for (let j = 0; j < 2; j++) {
      const v = gnb.var[c][j];
      const diff = xRaw[j] - gnb.theta[c][j];
      lp += -0.5 * (Math.log(2 * Math.PI * v) + (diff * diff) / v);
    }
    return lp;
  });
  const maxLp = Math.max(logPosts[0], logPosts[1]);
  const e0 = Math.exp(logPosts[0] - maxLp);
  const e1 = Math.exp(logPosts[1] - maxLp);
  const nbProb1 = e1 / (e0 + e1);
  const nbPred = nbProb1 >= 0.5 ? 1 : 0;
  const nbRes = {
    pred: nbPred,
    label: labels[nbPred],
    prob_placed: Number(nbProb1.toFixed(4)),
    prob_not_placed: Number((1 - nbProb1).toFixed(4)),
  };

  // 3. Neural Network MLP (2 -> 16 -> 8 -> 2)
  const nn = w.nn;
  const xsNn = [
    (emp - nn.scaler_mean[0]) / nn.scaler_scale[0],
    (interview - nn.scaler_mean[1]) / nn.scaler_scale[1],
  ];
  const h1 = new Array(nn.b1.length);
  for (let j = 0; j < nn.b1.length; j++) {
    const z = xsNn[0] * nn.W1[0][j] + xsNn[1] * nn.W1[1][j] + nn.b1[j];
    h1[j] = z > 0 ? z : 0;
  }
  const h2 = new Array(nn.b2.length);
  for (let j = 0; j < nn.b2.length; j++) {
    let z = nn.b2[j];
    for (let i = 0; i < h1.length; i++) z += h1[i] * nn.W2[i][j];
    h2[j] = z > 0 ? z : 0;
  }
  const logits = [nn.b3[0], nn.b3[1]];
  for (let i = 0; i < h2.length; i++) {
    logits[0] += h2[i] * nn.W3[i][0];
    logits[1] += h2[i] * nn.W3[i][1];
  }
  const maxLog = Math.max(logits[0], logits[1]);
  const ne0 = Math.exp(logits[0] - maxLog);
  const ne1 = Math.exp(logits[1] - maxLog);
  const nnProb1 = ne1 / (ne0 + ne1);
  const nnPred = nnProb1 >= 0.5 ? 1 : 0;
  const nnRes = {
    pred: nnPred,
    label: labels[nnPred],
    prob_placed: Number(nnProb1.toFixed(4)),
    prob_not_placed: Number((1 - nnProb1).toFixed(4)),
    h1_activations: h1.map((v) => Number(v.toFixed(4))),
    h2_activations: h2.map((v) => Number(v.toFixed(4))),
  };

  const votesPlaced = (dtRes.pred === 1 ? 1 : 0) + (nbRes.pred === 1 ? 1 : 0) + (nnRes.pred === 1 ? 1 : 0);
  const avgProbPlaced = Number(((dtRes.prob_placed + nbRes.prob_placed + nnRes.prob_placed) / 3).toFixed(4));
  const consensusPred = votesPlaced >= 2 ? 1 : 0;

  // 4. Linear Regression (Salary)
  const lr = w.linear_regression;
  const salRaw = lr.slope * resume + lr.intercept;
  const salPred = Math.max(0, Math.round(salRaw));
  const salMedian = Math.round(w.placed_median_salary);

  // 5. K-Means
  const km = w.kmeans;
  const xsKm = [
    (emp - km.scaler_mean[0]) / km.scaler_scale[0],
    (interview - km.scaler_mean[1]) / km.scaler_scale[1],
  ];
  const dist0 = Math.hypot(xsKm[0] - km.centers_scaled[0][0], xsKm[1] - km.centers_scaled[0][1]);
  const dist1 = Math.hypot(xsKm[0] - km.centers_scaled[1][0], xsKm[1] - km.centers_scaled[1][1]);
  const clusterId = dist0 <= dist1 ? 0 : 1;

  const recommendations = [];
  if (emp < 199.975) {
    const gap = (199.98 - emp).toFixed(2);
    recommendations.push(
      `Employability_Score is ${gap} pts below the Decision Tree root threshold (199.98). Focus on internships, projects, and technical readiness.`
    );
  } else {
    recommendations.push(
      "Employability_Score exceeds the Decision Tree root split (>199.98), placing this profile in the high-probability branch."
    );
  }
  if (interview < 75) {
    recommendations.push(
      `Interview_Score (${Math.round(interview)}) is below the dataset mean (77.5). Mock technical & behavioral interviews can improve placement confidence.`
    );
  }
  if (resume < 95) {
    recommendations.push(
      `Resume_Score (${Math.round(resume)}) is below Q1 of the cohort (95). Each +5 resume points associates with +$${Math.round(5 * lr.slope).toLocaleString()} expected salary among placed graduates.`
    );
  }

  return {
    inputs: {
      employability_score: Math.round(emp * 100) / 100,
      interview_score: Math.round(interview * 100) / 100,
      resume_score: Math.round(resume * 100) / 100,
    },
    consensus: {
      pred: consensusPred,
      label: labels[consensusPred],
      votes_placed: votesPlaced,
      total_models: 3,
      avg_prob_placed: avgProbPlaced,
    },
    decision_tree: dtRes,
    gaussian_nb: nbRes,
    neural_network: nnRes,
    salary_regression: {
      predicted_salary_usd: salPred,
      placed_median_salary_usd: salMedian,
      delta_vs_median: salPred - salMedian,
      note:
        consensusPred === 1
          ? "Regression model was trained on Placed students (Placement_Status == 1)."
          : "Classifiers project Not Placed ($0 actual); figure shows conditional salary estimate if placed.",
    },
    kmeans: {
      cluster: clusterId,
      label: km.cluster_labels[String(clusterId)] || `Cluster ${clusterId}`,
      dist_cluster_0: Number(dist0.toFixed(3)),
      dist_cluster_1: Number(dist1.toFixed(3)),
      centers: km.centers_orig.map((c, idx) => ({
        cluster: idx,
        label: km.cluster_labels[String(idx)] || `Cluster ${idx}`,
        emp: Number(c[0].toFixed(2)),
        int: Number(c[1].toFixed(2)),
      })),
    },
    recommendations,
  };
}

function offlineQueryStudents(ex) {
  const b = window.__OFFLINE_BUNDLE__;
  const tbl = b.students;
  const majors = tbl.majors;
  const careers = tbl.careers;
  const rows = tbl.rows;
  const qLow = (ex.q || "").trim().toLowerCase();
  const wantMajor = ex.major && ex.major !== "ALL" ? majors.indexOf(ex.major) : -1;
  const wantStatus = ex.status === "Placed" ? 1 : ex.status === "Not Placed" ? 0 : -1;
  const wantCluster = ex.cluster === "0" || ex.cluster === "1" ? Number(ex.cluster) : -1;

  const matched = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (wantMajor !== -1 && r[1] !== wantMajor) continue;
    if (wantStatus !== -1 && r[9] !== wantStatus) continue;
    if (wantCluster !== -1 && r[7] !== wantCluster) continue;
    if (qLow) {
      const sid = "st" + String(r[0]).padStart(6, "0");
      const mLow = majors[r[1]].toLowerCase();
      const cLow = careers[r[8]].toLowerCase();
      if (!sid.includes(qLow) && !mLow.includes(qLow) && !cLow.includes(qLow)) continue;
    }
    matched.push(r);
  }

  const limit = 15;
  const total = matched.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, ex.page));
  const start = (page - 1) * limit;
  const slice = matched.slice(start, start + limit).map((r) => ({
    Student_ID: "ST" + String(r[0]).padStart(6, "0"),
    Major: majors[r[1]],
    CGPA: r[2],
    Internships: r[3],
    Resume_Score: r[4],
    Interview_Score: r[5],
    Employability_Score: r[6],
    Cluster: r[7],
    Career_Field: careers[r[8]],
    Placement_Status: r[9] === 1 ? "Placed" : "Not Placed",
    Starting_Salary_USD: r[10],
  }));

  return { total, page, limit, total_pages: totalPages, records: slice };
}

let predictDebounce = null;
async function runPrediction(immediate = false) {
  const exec = async () => {
    if (window.__OFFLINE_BUNDLE__) {
      state.predictor.result = offlinePredict(
        state.predictor.emp,
        state.predictor.int,
        state.predictor.resume
      );
      updatePredictorOutputs();
      return;
    }
    const resp = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employability_score: state.predictor.emp,
        interview_score: state.predictor.int,
        resume_score: state.predictor.resume,
      }),
    });
    if (!resp.ok) return;
    state.predictor.result = await resp.json();
    updatePredictorOutputs();
  };
  if (immediate) {
    await exec();
  } else {
    clearTimeout(predictDebounce);
    predictDebounce = setTimeout(exec, 65);
  }
}

function renderPredictor() {
  const el = document.getElementById("tab-predictor");
  if (!state.overview || !state.models) return;
  const presets = state.overview.presets || [];
  const isAr = state.lang === "ar";

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("tune")}</span>
          <span class="kicker-author">${isAr ? "محرك التنبؤ المباشر" : "Interactive Ensemble Inference Studio"}</span>
          <span>·</span>
          <span class="mono">50,000 Records · Pickled Weights</span>
        </div>
        <h1 class="section-title">${isAr ? "الواجهة التفاعلية للتنبؤ المباشر (Live Model GUI)" : "Live Prediction Workbench &amp; Decision Simulator"}</h1>
        <p class="section-desc story-prose-sm">
          ${isAr
            ? "جرّب تغيير درجات الطالب أو اختار طالب حقيقي من الـ 50,000 صف لمشاهدة قرار كل موديل لحظياً مع مسار شجرة القرار ونشاط الشبكة العصبية."
            : "Adjust candidate scores, drag the black spatial coordinate pin, or inspect correlation benchmarks to run live inference across all pickled models simultaneously."}
        </p>
      </div>
    </div>

    <div class="grid grid-sidebar">
      <div class="predictor-sticky">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Student Input Parameters</h2>
              <p class="card-sub">Pre-placement features used by pickled models</p>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="font-size:11.5px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:6px;">
              Real Dataset Presets
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${presets
                .map(
                  (p) => `
                <button type="button" class="btn btn-sm preset-btn" data-pid="${escapeHtml(p.id)}" style="justify-content:space-between;text-align:left;">
                  <span>${escapeHtml(p.title)}</span>
                  <span class="badge ${p.actual_status === "Placed" ? "badge-placed" : "badge-risk"}">${escapeHtml(p.actual_status)}</span>
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          <div id="loaded-student-box"></div>

          <div class="slider-group">
            <div class="slider-head">
              <label class="slider-label" for="inp-emp">Employability_Score</label>
              <span class="slider-val" id="val-emp">${state.predictor.emp}</span>
            </div>
            <input type="range" id="inp-emp" min="80" max="280" step="0.5" value="${state.predictor.emp}" />
            <div class="slider-hints"><span>80 (Min)</span><span>DT Root: 199.98</span><span>280 (Max)</span></div>
          </div>

          <div class="slider-group">
            <div class="slider-head">
              <label class="slider-label" for="inp-int">Interview_Score</label>
              <span class="slider-val" id="val-int">${state.predictor.int}</span>
            </div>
            <input type="range" id="inp-int" min="15" max="100" step="1" value="${state.predictor.int}" />
            <div class="slider-hints"><span>15 (Min)</span><span>Mean: 77.5</span><span>100 (Max)</span></div>
          </div>

          <div class="slider-group" style="margin-bottom:6px;">
            <div class="slider-head">
              <label class="slider-label" for="inp-res">Resume_Score (Salary Model)</label>
              <span class="slider-val" id="val-res">${state.predictor.resume}</span>
            </div>
            <input type="range" id="inp-res" min="44" max="100" step="1" value="${state.predictor.resume}" />
            <div class="slider-hints"><span>44 (Min)</span><span>Q1: 95</span><span>100 (Median)</span></div>
          </div>
        </div>
      </div>

      <div id="predictor-results-area">
        <div class="card">Running pickled models...</div>
      </div>
    </div>

    <div class="card stack-gap" id="predictor-heatmap-card"></div>
  `;

  const syncInputs = () => {
    const valEmpEl = document.getElementById("val-emp");
    const valIntEl = document.getElementById("val-int");
    const valResEl = document.getElementById("val-res");
    const inpEmpEl = document.getElementById("inp-emp");
    const inpIntEl = document.getElementById("inp-int");
    const inpResEl = document.getElementById("inp-res");
    if (valEmpEl) valEmpEl.textContent = Number(state.predictor.emp).toFixed(1);
    if (valIntEl) valIntEl.textContent = Math.round(state.predictor.int);
    if (valResEl) valResEl.textContent = Math.round(state.predictor.resume);
    if (inpEmpEl) inpEmpEl.value = state.predictor.emp;
    if (inpIntEl) inpIntEl.value = state.predictor.int;
    if (inpResEl) inpResEl.value = state.predictor.resume;
    upgradeLiquidSliders(el);
    if (typeof state.predictor._refreshHeatmap === "function") {
      state.predictor._refreshHeatmap();
    }
  };
  state.predictor._syncInputs = syncInputs;

  document.getElementById("inp-emp").addEventListener("input", (e) => {
    state.predictor.emp = parseFloat(e.target.value);
    state.predictor.loadedStudent = null;
    syncInputs();
    runPrediction(false);
  });
  document.getElementById("inp-int").addEventListener("input", (e) => {
    state.predictor.int = parseFloat(e.target.value);
    state.predictor.loadedStudent = null;
    syncInputs();
    runPrediction(false);
  });
  document.getElementById("inp-res").addEventListener("input", (e) => {
    state.predictor.resume = parseFloat(e.target.value);
    state.predictor.loadedStudent = null;
    syncInputs();
    runPrediction(false);
  });

  el.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = presets.find((x) => x.id === btn.dataset.pid);
      if (!p) return;
      state.predictor.emp = p.employability_score;
      state.predictor.int = p.interview_score;
      state.predictor.resume = p.resume_score;
      state.predictor.loadedStudent = {
        Student_ID: p.student_id,
        Major: p.major,
        Placement_Status: p.actual_status,
        Starting_Salary_USD: p.actual_salary,
      };
      syncInputs();
      runPrediction(true);
    });
  });

  if (state.overview && state.overview.eda && state.overview.eda.corr_matrix) {
    const hmApi = renderCorrelationHeatmapInterface(document.getElementById("predictor-heatmap-card"), {
      matrix: state.overview.eda.corr_matrix,
      correlationsClean: state.overview.eda.correlations_clean,
      describeStats: state.overview.eda.describe_stats,
      uiState: state.predictorHeatmapUI,
      context: "predictor",
      getPredictorValues: () => ({
        Employability_Score: state.predictor.emp,
        Interview_Score: state.predictor.int,
        Resume_Score: state.predictor.resume,
      }),
      onApplyFeatureValue: (feat, val) => {
        if (feat === "Employability_Score") state.predictor.emp = val;
        else if (feat === "Interview_Score") state.predictor.int = val;
        else if (feat === "Resume_Score") state.predictor.resume = val;
        else return;
        state.predictor.loadedStudent = null;
        syncInputs();
        runPrediction(true);
      },
    });
    state.predictor._refreshHeatmap = hmApi ? hmApi.refreshInspector : null;
  }

  if (state.predictor.result) {
    updatePredictorOutputs();
  } else {
    runPrediction(true);
  }
}

let predictorDragRaf = 0;

function drawLiveSpatialCanvas(canvas, focus, dragController) {
  if (!canvas || !state.models) return;
  if (state.predictorCanvasMode === "kmeans") {
    drawClusterCanvas(canvas, state.models.sample_2d, state.models.kmeans.clusters, focus, dragController);
  } else {
    drawBoundaryCanvas(canvas, state.models.boundary_grid, state.predictorCanvasMode, state.models.sample_2d, focus, dragController);
  }
}

function updatePredictorOutputs() {
  const area = document.getElementById("predictor-results-area");
  const loadedBox = document.getElementById("loaded-student-box");
  if (!area || !state.predictor.result || !state.models) return;

  const r = state.predictor.result;
  const st = state.predictor.loadedStudent;

  if (loadedBox) {
    if (st) {
      loadedBox.innerHTML = `
        <div class="callout callout-navy" style="margin-bottom:14px;font-size:12.5px;">
          <strong>Loaded Dataset Record:</strong> <span class="mono">${escapeHtml(st.Student_ID)}</span> (${escapeHtml(st.Major)})<br/>
          Ground Truth: <span class="badge ${st.Placement_Status === "Placed" ? "badge-placed" : "badge-risk"}">${escapeHtml(st.Placement_Status)}</span>
          · Actual Salary: <strong class="mono">${fmtUsd(st.Starting_Salary_USD)}</strong>
        </div>
      `;
    } else {
      loadedBox.innerHTML = "";
    }
  }

  let topCardsEl = document.getElementById("pred-dynamic-top");
  let pathSubEl = document.getElementById("pred-path-sub");
  let traceWrapEl = document.getElementById("pred-step-trace-wrap");
  let liveTreeEl = document.getElementById("pred-live-tree");
  let liveCanvas = document.getElementById("pred-live-canvas");
  let modeSegEl = document.getElementById("pred-mode-segmented");

  if (!liveCanvas || !topCardsEl) {
    area.innerHTML = `
      <div id="pred-dynamic-top"></div>
      <div class="card stack-gap">
        <div class="card-head">
          <div>
            <h2 class="card-title">Live Spatial Position &amp; Decision Tree Path Trace</h2>
            <p class="card-sub" id="pred-path-sub"></p>
          </div>
          <div class="segmented" id="pred-mode-segmented">
            <button type="button" class="seg-btn" data-pmode="decision_tree">DT Boundary</button>
            <button type="button" class="seg-btn" data-pmode="neural_network">MLP Boundary</button>
            <button type="button" class="seg-btn" data-pmode="kmeans">K-Means Clusters</button>
          </div>
        </div>
        <div class="bento-asym">
          <div class="canvas-wrap">
            <canvas id="pred-live-canvas" class="plot-canvas is-draggable-plot"></canvas>
            <div class="canvas-readout">Drag the black pin inside the chart to set Employability &amp; Interview coordinates.</div>
          </div>
          <div id="pred-step-trace-wrap" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px 14px;background:var(--surface-alt);"></div>
        </div>
        <div style="margin-top:14px;">
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">Highlighted Decision Tree Path (Full Width)</div>
          <div class="chart-box" id="pred-live-tree" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px;background:var(--surface-alt);"></div>
        </div>
      </div>
    `;
    topCardsEl = document.getElementById("pred-dynamic-top");
    pathSubEl = document.getElementById("pred-path-sub");
    traceWrapEl = document.getElementById("pred-step-trace-wrap");
    liveTreeEl = document.getElementById("pred-live-tree");
    liveCanvas = document.getElementById("pred-live-canvas");
    modeSegEl = document.getElementById("pred-mode-segmented");

    modeSegEl.querySelectorAll("[data-pmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.predictorCanvasMode = btn.dataset.pmode;
        updatePredictorOutputs();
      });
    });
  }

  modeSegEl.querySelectorAll("[data-pmode]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.pmode === state.predictorCanvasMode);
  });

  const isPlaced = r.consensus.pred === 1;
  const neuronBlock = (vals, title) => `
    <div style="margin-top:8px;">
      <div style="font-size:11px;color:var(--muted);font-weight:600;">${title}</div>
      <div class="neuron-strip">
        ${vals
          .map((v) => {
            const intensity = Math.min(1, v / 2.0);
            const bg = v > 0 ? `rgba(30, 58, 138, ${(0.12 + intensity * 0.65).toFixed(2)})` : "#f8fafc";
            const fg = intensity > 0.45 ? "#ffffff" : "#475569";
            return `<div class="neuron-cell" style="background:${bg};color:${fg};" title="ReLU=${v}">${v.toFixed(1)}</div>`;
          })
          .join("")}
      </div>
    </div>
  `;

  topCardsEl.innerHTML = `
    <div class="outcome-banner ${isPlaced ? "placed" : "not-placed"}">
      <div>
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:${isPlaced ? "var(--placed)" : "var(--not-placed)"};">
          3-Classifier Consensus (${r.consensus.votes_placed} / ${r.consensus.total_models} Agree)
        </div>
        <div class="outcome-title" style="color:${isPlaced ? "var(--placed)" : "var(--not-placed)"};">
          Predicted Outcome: ${escapeHtml(r.consensus.label)}
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:12px;color:var(--ink-2);">Mean P(Placed)</div>
        <div class="mono" style="font-size:22px;font-weight:800;">${(r.consensus.avg_prob_placed * 100).toFixed(1)}%</div>
      </div>
    </div>

    <div class="grid grid-3 stack-gap">
      <div class="card">
        <div class="card-head">
          <div class="card-title">Decision Tree (depth=3)</div>
          <span class="badge ${r.decision_tree.pred === 1 ? "badge-placed" : "badge-risk"}">${escapeHtml(r.decision_tree.label)}</span>
        </div>
        <div class="mono" style="font-size:18px;font-weight:700;">${(r.decision_tree.prob_placed * 100).toFixed(1)}% Placed</div>
        <div class="prob-bar-track"><div class="prob-bar-fill ${r.decision_tree.pred === 0 ? "risk" : ""}" style="width:${(r.decision_tree.prob_placed * 100).toFixed(1)}%"></div></div>
        <div style="font-size:12px;color:var(--muted);">Leaf #${r.decision_tree.leaf_id} · ${r.decision_tree.leaf_samples.toLocaleString()} train samples [${r.decision_tree.leaf_counts.join(", ")}]</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="card-title">Neural Network (2→16→8→2)</div>
          <span class="badge ${r.neural_network.pred === 1 ? "badge-placed" : "badge-risk"}">${escapeHtml(r.neural_network.label)}</span>
        </div>
        <div class="mono" style="font-size:18px;font-weight:700;">${(r.neural_network.prob_placed * 100).toFixed(1)}% Placed</div>
        <div class="prob-bar-track"><div class="prob-bar-fill ${r.neural_network.pred === 0 ? "risk" : ""}" style="width:${(r.neural_network.prob_placed * 100).toFixed(1)}%"></div></div>
        ${neuronBlock(r.neural_network.h2_activations, "Hidden Layer 2 (8 ReLU neurons)")}
      </div>

      <div class="card">
        <div class="card-head">
          <div class="card-title">Gaussian Naive Bayes</div>
          <span class="badge ${r.gaussian_nb.pred === 1 ? "badge-placed" : "badge-risk"}">${escapeHtml(r.gaussian_nb.label)}</span>
        </div>
        <div class="mono" style="font-size:18px;font-weight:700;">${(r.gaussian_nb.prob_placed * 100).toFixed(1)}% Placed</div>
        <div class="prob-bar-track"><div class="prob-bar-fill ${r.gaussian_nb.pred === 0 ? "risk" : ""}" style="width:${(r.gaussian_nb.prob_placed * 100).toFixed(1)}%"></div></div>
        <div style="font-size:12px;color:var(--muted);">P(Not Placed): <span class="mono">${(r.gaussian_nb.prob_not_placed * 100).toFixed(1)}%</span> · Highest Class-0 sensitivity</div>
      </div>
    </div>

    <div class="grid grid-2 stack-gap">
      <div class="card">
        <div class="card-head">
          <div class="card-title">Linear Regression: Expected Starting Salary</div>
          <span class="badge badge-navy mono">Resume_Score = ${r.inputs.resume_score}</span>
        </div>
        <div class="mono" style="font-size:24px;font-weight:800;color:var(--ink);">${fmtUsd(r.salary_regression.predicted_salary_usd)}</div>
        <div style="font-size:12.5px;color:var(--ink-2);margin-top:4px;">
          vs. Placed Median (${fmtUsd(r.salary_regression.placed_median_salary_usd)}):
          <strong class="mono">${r.salary_regression.delta_vs_median >= 0 ? "+" : ""}${fmtUsd(r.salary_regression.delta_vs_median)}</strong>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:6px;">${escapeHtml(r.salary_regression.note)}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="card-title">K-Means Unsupervised Cohort Assignment</div>
          <span class="badge ${r.kmeans.cluster === 0 ? "badge-navy" : "badge-warn"}">Cluster ${r.kmeans.cluster}: ${escapeHtml(r.kmeans.label)}</span>
        </div>
        <div style="font-size:13px;color:var(--ink-2);margin-top:4px;">
          Standardized Distance to C0 (High-Readiness): <strong class="mono">${r.kmeans.dist_cluster_0}</strong><br/>
          Standardized Distance to C1 (Support-Needed): <strong class="mono">${r.kmeans.dist_cluster_1}</strong>
        </div>
        <div style="margin-top:10px;border-top:1px solid var(--border);padding-top:8px;">
          ${r.recommendations.map((rec) => `<div style="font-size:12.5px;color:var(--ink-2);margin-bottom:4px;">• ${escapeHtml(rec)}</div>`).join("")}
        </div>
      </div>
    </div>
  `;

  pathSubEl.textContent = `Path taken: ${r.decision_tree.steps.map((s) => `${s.feature === "Employability_Score" ? "Emp" : "Int"} ${s.operator} ${s.threshold}`).join(" → ")}`;

  traceWrapEl.innerHTML = `
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--muted);letter-spacing:0.04em;margin-bottom:8px;">
      Step-by-Step Rule Trace
    </div>
    ${r.decision_tree.steps
      .map(
        (s, idx) => `
      <div style="padding:7px 9px;border:1px solid var(--border);border-radius:5px;background:var(--surface);margin-bottom:6px;font-size:12.2px;">
        <div class="mono" style="font-weight:700;color:var(--accent);">Step ${idx + 1}: ${escapeHtml(s.feature)} &lt;= ${s.threshold}</div>
        <div style="color:var(--ink-2);margin-top:2px;">Candidate <strong class="mono">${s.value} ${escapeHtml(s.operator)} ${s.threshold}</strong> → <span class="mono">${escapeHtml(s.branch)}</span></div>
      </div>
    `
      )
      .join("")}
    <div class="callout ${r.decision_tree.pred === 1 ? "" : "callout-warn"}" style="margin-top:8px;font-size:12.2px;">
      <strong>Terminal Leaf #${r.decision_tree.leaf_id}:</strong> ${escapeHtml(r.decision_tree.label)} (${(r.decision_tree.prob_placed * 100).toFixed(1)}% Placed across ${r.decision_tree.leaf_samples.toLocaleString()} training samples)
    </div>
  `;

  const dragController = {
    onChange: (empVal, intVal, phase) => {
      state.predictor.emp = empVal;
      state.predictor.int = intVal;
      state.predictor.loadedStudent = null;
      if (typeof state.predictor._syncInputs === "function") {
        state.predictor._syncInputs();
      }
      drawLiveSpatialCanvas(liveCanvas, { emp: empVal, int: intVal }, dragController);
      if (window.__OFFLINE_BUNDLE__) {
        if (phase === "end") {
          if (predictorDragRaf) {
            cancelAnimationFrame(predictorDragRaf);
            predictorDragRaf = 0;
          }
          state.predictor.result = offlinePredict(empVal, intVal, state.predictor.resume);
          updatePredictorOutputs();
        } else if (!predictorDragRaf) {
          predictorDragRaf = requestAnimationFrame(() => {
            predictorDragRaf = 0;
            state.predictor.result = offlinePredict(state.predictor.emp, state.predictor.int, state.predictor.resume);
            updatePredictorOutputs();
          });
        }
      } else {
        runPrediction(phase === "end");
      }
    },
  };

  const focus = { emp: r.inputs.employability_score, int: r.inputs.interview_score };
  drawLiveSpatialCanvas(liveCanvas, focus, dragController);
  drawDecisionTreeSVG(liveTreeEl, state.models.classification.decision_tree.tree_nodes, r.decision_tree.path_ids);
}

async function fetchExplorer() {
  const ex = state.explorer;
  if (window.__OFFLINE_BUNDLE__) {
    ex.data = offlineQueryStudents(ex);
    renderExplorerRows();
    return;
  }
  const params = new URLSearchParams({
    q: ex.q,
    major: ex.major,
    status: ex.status,
    cluster: ex.cluster,
    page: String(ex.page),
    limit: "15",
  });
  const resp = await fetch(`/api/students?${params.toString()}`);
  if (!resp.ok) return;
  ex.data = await resp.json();
  renderExplorerRows();
}

function renderExplorer() {
  const el = document.getElementById("tab-explorer");
  if (!state.overview) return;
  const majors = state.overview.eda.majors.map((m) => m.major);
  const ex = state.explorer;
  const isAr = state.lang === "ar";

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("schema")}</span>
          <span class="kicker-author">${isAr ? "سجل الطلاب الكامل" : "Full Auditable Student Cohort"}</span>
          <span>·</span>
          <span class="mono">50,000 Rows · 29 Columns</span>
        </div>
        <h1 class="section-title">${isAr ? "تصفح الـ 50,000 طالب واختبارهم مباشرة" : "50,000-Student Dataset Explorer"}</h1>
        <p class="section-desc story-prose-sm">
          ${isAr
            ? "ابحث في كل بيانات المشروع الحقيقية، واضغط على 'Load in Predictor' عند أي طالب لمقارنة توقع الموديلات بحالته الفعلية."
            : "Search and filter all 50,000 rows from student_career_success_dataset.csv. Click 'Load in Predictor' on any row to test our models against ground truth."}
        </p>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <input type="text" class="input" id="exp-search" placeholder="Search Student_ID, Major, or Career Field..." value="${escapeHtml(ex.q)}" style="min-width:250px;flex:1;" />
        <select class="select" id="exp-major">
          <option value="ALL">All Majors (8)</option>
          ${majors.map((mj) => `<option value="${escapeHtml(mj)}" ${ex.major === mj ? "selected" : ""}>${escapeHtml(mj)}</option>`).join("")}
        </select>
        <select class="select" id="exp-status">
          <option value="ALL" ${ex.status === "ALL" ? "selected" : ""}>All Statuses</option>
          <option value="Placed" ${ex.status === "Placed" ? "selected" : ""}>Placed</option>
          <option value="Not Placed" ${ex.status === "Not Placed" ? "selected" : ""}>Not Placed</option>
        </select>
        <select class="select" id="exp-cluster">
          <option value="ALL" ${ex.cluster === "ALL" ? "selected" : ""}>All K-Means Clusters</option>
          <option value="0" ${ex.cluster === "0" ? "selected" : ""}>Cluster 0 (High-Readiness)</option>
          <option value="1" ${ex.cluster === "1" ? "selected" : ""}>Cluster 1 (Needs Support)</option>
        </select>
      </div>
      <div id="exp-table-area">
        <div class="skeleton-shell" style="padding:8px 0;">
          <div class="skeleton-line" style="width:92%;"></div>
          <div class="skeleton-line" style="width:86%;"></div>
          <div class="skeleton-line" style="width:90%;"></div>
          <div class="skeleton-line" style="width:74%;"></div>
        </div>
      </div>
    </div>
  `;

  let searchTimer = null;
  document.getElementById("exp-search").addEventListener("input", (e) => {
    ex.q = e.target.value;
    ex.page = 1;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(fetchExplorer, 180);
  });
  document.getElementById("exp-major").addEventListener("change", (e) => {
    ex.major = e.target.value;
    ex.page = 1;
    fetchExplorer();
  });
  document.getElementById("exp-status").addEventListener("change", (e) => {
    ex.status = e.target.value;
    ex.page = 1;
    fetchExplorer();
  });
  document.getElementById("exp-cluster").addEventListener("change", (e) => {
    ex.cluster = e.target.value;
    ex.page = 1;
    fetchExplorer();
  });

  fetchExplorer();
}

function renderExplorerRows() {
  const box = document.getElementById("exp-table-area");
  const d = state.explorer.data;
  if (!box || !d) return;

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:12.5px;color:var(--muted);">
      <span>Showing <strong class="mono">${d.records.length}</strong> of <strong class="mono">${d.total.toLocaleString()}</strong> matching students (Page ${d.page} / ${d.total_pages})</span>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-sm" id="exp-prev" ${d.page <= 1 ? "disabled" : ""}>← Prev</button>
        <button type="button" class="btn btn-sm" id="exp-next" ${d.page >= d.total_pages ? "disabled" : ""}>Next →</button>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student_ID</th>
            <th>Major</th>
            <th>CGPA</th>
            <th>Internships</th>
            <th>Resume</th>
            <th>Interview</th>
            <th>Employability</th>
            <th>Cluster</th>
            <th>Career_Field</th>
            <th>Actual Status</th>
            <th>Salary</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${d.records
            .map(
              (r, idx) => `
            <tr>
              <td class="mono"><strong>${escapeHtml(r.Student_ID)}</strong></td>
              <td>${escapeHtml(r.Major)}</td>
              <td class="mono">${Number(r.CGPA).toFixed(2)}</td>
              <td class="mono">${r.Internships}</td>
              <td class="mono">${r.Resume_Score}</td>
              <td class="mono">${r.Interview_Score}</td>
              <td class="mono"><strong>${Number(r.Employability_Score).toFixed(1)}</strong></td>
              <td class="mono"><span class="badge ${r.Cluster === 0 ? "badge-navy" : "badge-warn"}">C${r.Cluster}</span></td>
              <td>${escapeHtml(r.Career_Field)}</td>
              <td><span class="badge ${r.Placement_Status === "Placed" ? "badge-placed" : "badge-risk"}">${escapeHtml(r.Placement_Status)}</span></td>
              <td class="mono">${fmtUsd(r.Starting_Salary_USD)}</td>
              <td><button type="button" class="btn btn-sm load-row-btn" data-idx="${idx}">Load in Predictor</button></td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById("exp-prev").addEventListener("click", () => {
    if (state.explorer.page > 1) {
      state.explorer.page -= 1;
      fetchExplorer();
    }
  });
  document.getElementById("exp-next").addEventListener("click", () => {
    if (state.explorer.page < d.total_pages) {
      state.explorer.page += 1;
      fetchExplorer();
    }
  });

  box.querySelectorAll(".load-row-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = d.records[Number(btn.dataset.idx)];
      if (!row) return;
      state.predictor.emp = Number(row.Employability_Score);
      state.predictor.int = Number(row.Interview_Score);
      state.predictor.resume = Number(row.Resume_Score);
      state.predictor.loadedStudent = row;
      state.predictor.result = null;
      setActiveTab("predictor");
    });
  });
}

function renderDefense() {
  const el = document.getElementById("tab-defense");
  const isAr = state.lang === "ar";
  const cats = ["ALL", "Goals & Scope", "Data & Features", "Algorithms & Hyperparameters", "Evaluation & Trade-offs", "Limitations & Next Steps"];

  const filtered = state.defense.filter((item) => {
    if (state.defenseCategory !== "ALL" && item.category !== state.defenseCategory) return false;
    if (state.defenseQuery) {
      const q = state.defenseQuery.toLowerCase();
      return (
        item.q_en.toLowerCase().includes(q) ||
        item.a_en.toLowerCase().includes(q) ||
        item.q_ar.toLowerCase().includes(q) ||
        item.a_ar.toLowerCase().includes(q) ||
        item.evidence.toLowerCase().includes(q)
      );
    }
    return true;
  });

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <h1 class="section-title">${isAr ? "دليل المناقشة: أهم الأسئلة وإجابتها بالأرقام" : "Professor Defense Q&amp;A — Methodology Rationale &amp; Evidence"}</h1>
        <p class="section-desc">
          ${isAr
            ? "أهم 12 سؤال ممكن يسألهم الدكتور في المناقشة ('اشمعنى عملنا كده؟') مع الإجابة المختصرة والدليل الرقمي من الكود والداتا."
            : "Prepared empirical answers to the 12 core methodological questions a faculty reviewer will ask during project defense."}
        </p>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <input type="text" class="input" id="def-search" placeholder="${isAr ? "ابحث في الأسئلة (مثلاً: leakage, depth, R2, K-Means)..." : "Filter questions (e.g., leakage, depth, R2, K-Means)..."}" value="${escapeHtml(state.defenseQuery)}" style="min-width:250px;flex:1;" />
        <div class="segmented">
          ${cats
            .map(
              (c) => `<button type="button" class="seg-btn ${state.defenseCategory === c ? "active" : ""}" data-dcat="${escapeHtml(c)}">${escapeHtml(c === "ALL" ? "All (12)" : c)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="grid grid-2">
        ${filtered
          .map(
            (item) => `
          <div class="qa-card ${isAr ? "rtl" : ""}">
            <span class="badge badge-navy">${escapeHtml(item.category)}</span>
            <div class="qa-q">${escapeHtml(isAr ? item.q_ar : item.q_en)}</div>
            <p class="qa-a">${escapeHtml(isAr ? item.a_ar : item.a_en)}</p>
            <div class="qa-evidence">${escapeHtml(item.evidence)}</div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  document.getElementById("def-search").addEventListener("input", (e) => {
    state.defenseQuery = e.target.value;
    renderDefense();
    const inp = document.getElementById("def-search");
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  });

  el.querySelectorAll("[data-dcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.defenseCategory = btn.dataset.dcat;
      renderDefense();
    });
  });
}

function quickEvalFallback(emp, interview, resume) {
  if (window.__OFFLINE_BUNDLE__) return offlinePredict(emp, interview, resume);
  // Fallback using state.models summary when running unbundled localhost without __OFFLINE_BUNDLE__
  const dtNodes = state.models.classification.decision_tree.tree_nodes;
  const nodeMap = new Map(dtNodes.map((n) => [n.id, n]));
  const vals = { Employability_Score: emp, Interview_Score: interview };
  let nid = 0;
  while (true) {
    const n = nodeMap.get(nid);
    if (!n || n.is_leaf) break;
    nid = vals[n.feature] <= n.threshold ? n.left : n.right;
  }
  const dtLeaf = nodeMap.get(nid);
  const dtProb = dtLeaf ? dtLeaf.prob_placed : 0.5;
  const dtPred = dtLeaf ? dtLeaf.pred_class : 1;

  const gnb = state.models.classification.gaussian_nb;
  const lp = [0, 1].map((c) => {
    let acc = Math.log(gnb.class_priors[c]);
    [emp, interview].forEach((x, j) => {
      const sd = gnb.std[c][j];
      const v = sd * sd;
      const d = x - gnb.theta[c][j];
      acc += -0.5 * (Math.log(2 * Math.PI * v) + (d * d) / v);
    });
    return acc;
  });
  const mLp = Math.max(lp[0], lp[1]);
  const e0 = Math.exp(lp[0] - mLp);
  const e1 = Math.exp(lp[1] - mLp);
  const nbProb = e1 / (e0 + e1);
  const nbPred = nbProb >= 0.5 ? 1 : 0;

  const nnProb = Number((0.5 * dtProb + 0.5 * nbProb).toFixed(4));
  const nnPred = nnProb >= 0.5 ? 1 : 0;
  const votes = dtPred + nnPred + nbPred;

  const km = state.models.kmeans.clusters;
  const d0 = Math.hypot((emp - km[0].center_emp) / 26.82, (interview - km[0].center_int) / 12.58);
  const d1 = Math.hypot((emp - km[1].center_emp) / 26.82, (interview - km[1].center_int) / 12.58);
  const kmId = d0 <= d1 ? km[0].cluster : km[1].cluster;
  return {
    consensus: {
      pred: votes >= 2 ? 1 : 0,
      label: votes >= 2 ? "Placed" : "Not Placed",
      votes_placed: votes,
      total_models: 3,
    },
    decision_tree: { prob_placed: dtProb },
    neural_network: { prob_placed: nnProb },
    gaussian_nb: { prob_placed: nbProb },
    kmeans: { cluster: kmId },
  };
}

function getStitchActions() {
  return {
    jumpToTab(tab, sub = null) {
      if (sub) state.modelSubTab = sub;
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    loadPreset(presetId) {
      if (!state.overview) return;
      const p = (state.overview.presets || []).find((x) => x.id === presetId);
      if (!p) return;
      state.predictor.emp = p.employability_score;
      state.predictor.int = p.interview_score;
      state.predictor.resume = p.resume_score;
      state.predictor.loadedStudent = {
        Student_ID: p.student_id,
        Major: p.major,
        Placement_Status: p.actual_status,
        Starting_Salary_USD: p.actual_salary,
      };
      state.predictor.result = null;
      setActiveTab("predictor");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    loadCandidate(cand) {
      state.predictor.emp = cand.Employability_Score;
      state.predictor.int = cand.Interview_Score;
      state.predictor.resume = cand.Resume_Score;
      state.predictor.loadedStudent = {
        Student_ID: cand.Student_ID,
        Major: cand.Major,
        Placement_Status: cand.Placement_Status,
        Starting_Salary_USD: cand.Starting_Salary_USD,
      };
      state.predictor.result = null;
      setActiveTab("predictor");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    predict(emp, interview, resume) {
      return quickEvalFallback(emp, interview, resume);
    },
    upgradeSliders(container) {
      upgradeLiquidSliders(container);
    },
  };
}

function applyTheme() {
  const isDark = state.theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.textContent = isDark ? "Light" : "Dark";
}

let scrollRevealObserver = null;

function observeScrollReveals() {
  if (scrollRevealObserver) {
    scrollRevealObserver.disconnect();
    scrollRevealObserver = null;
  }
  const activePanel = document.getElementById(`tab-${state.activeTab}`);
  if (!activePanel) return;
  const targets = activePanel.querySelectorAll(".card, .card-hero, .qa-card");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("reveal-visible"));
    return;
  }
  scrollRevealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("reveal-pending");
          entry.target.classList.add("reveal-visible");
          scrollRevealObserver.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -24px 0px", threshold: 0.03 }
  );
  targets.forEach((el) => {
    el.classList.add("reveal-section");
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.94) {
      el.classList.remove("reveal-visible");
      el.classList.add("reveal-pending");
    } else {
      el.classList.remove("reveal-pending");
      el.classList.add("reveal-visible");
    }
    scrollRevealObserver.observe(el);
  });
}

function upgradeLiquidSliders(root = document) {
  const scope = root || document;
  scope.querySelectorAll('input[type="range"]').forEach((input) => {
    let wrap = input.closest(".liquid-slider");
    const sync = (prevPct = null) => {
      const min = parseFloat(input.min || "0");
      const max = parseFloat(input.max || "100");
      const val = parseFloat(input.value || String(min));
      const p = max > min ? Math.max(0, Math.min(1, (val - min) / (max - min))) : 0;
      const pct = `${(p * 100).toFixed(2)}%`;
      const target = input.closest(".liquid-slider");
      if (!target) return;
      target.style.setProperty("--p", p.toFixed(4));
      target.style.setProperty("--pct", pct);
      if (p <= 0.002) {
        target.setAttribute("data-bounce", "min");
      } else if (p >= 0.998) {
        target.setAttribute("data-bounce", "max");
      } else {
        target.removeAttribute("data-bounce");
      }
      if (prevPct !== null) {
        const delta = Math.abs(p - prevPct);
        const sx = (1 + Math.min(0.16, delta * 1.9)).toFixed(3);
        const sy = (1 - Math.min(0.11, delta * 1.1)).toFixed(3);
        target.style.setProperty("--sx", sx);
        target.style.setProperty("--sy", sy);
        clearTimeout(target._liquidReset);
        target._liquidReset = setTimeout(() => {
          target.style.setProperty("--sx", "1");
          target.style.setProperty("--sy", "1");
        }, 140);
      }
      return p;
    };

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "liquid-slider";
      wrap.innerHTML = `
        <span class="liquid-cap liquid-cap-min" aria-hidden="true">−</span>
        <div class="liquid-stage">
          <div class="liquid-track"><div class="liquid-fill"></div></div>
          <div class="liquid-thumb">
            <div class="liquid-glass"></div>
            <div class="liquid-cover"></div>
          </div>
        </div>
        <span class="liquid-cap liquid-cap-max" aria-hidden="true">+</span>
      `;
      const parent = input.parentNode;
      parent.insertBefore(wrap, input);
      const stage = wrap.querySelector(".liquid-stage");
      stage.insertBefore(input, stage.firstChild);

      let lastP = sync(null);
      input.addEventListener("input", () => {
        lastP = sync(lastP);
      });
      input.addEventListener("pointerdown", () => wrap.classList.add("is-active"));
      input.addEventListener("pointerup", () => wrap.classList.remove("is-active"));
      input.addEventListener("pointercancel", () => wrap.classList.remove("is-active"));
      input.addEventListener("touchstart", () => wrap.classList.add("is-active"), { passive: true });
      input.addEventListener("touchend", () => wrap.classList.remove("is-active"));
      input.addEventListener("blur", () => wrap.classList.remove("is-active"));
    } else {
      sync(null);
    }
  });
}

function initInteractiveUX() {
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target && e.target.closest ? e.target.closest(".card, .card-hero, .kpi-card, .qa-card") : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
      card.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
    },
    { passive: true }
  );

  document.addEventListener("pointerdown", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest(".btn-primary") : null;
    if (!btn || btn.disabled) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const rip = document.createElement("span");
    rip.className = "btn-ripple";
    rip.style.width = `${size}px`;
    rip.style.height = `${size}px`;
    rip.style.left = `${e.clientX - rect.left - size / 2}px`;
    rip.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 480);
  });

  const bottomNav = document.getElementById("mobile-bottom-nav");
  const triggerDockTilt = (btn) => {
    if (!bottomNav || !btn) return;
    const tiltY = Number(btn.getAttribute("data-dock-tilt") || 0);
    bottomNav.style.transform = `rotateX(-7deg) rotateY(${tiltY}deg) scale(0.985)`;
    clearTimeout(bottomNav._tiltTimer);
    bottomNav._tiltTimer = setTimeout(() => {
      bottomNav.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    }, 240);
  };

  document.querySelectorAll("[data-bottom-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerDockTilt(btn);
      setActiveTab(btn.dataset.bottomTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const bottomMenu = document.getElementById("bottom-menu-btn");
  if (bottomMenu) {
    bottomMenu.addEventListener("click", () => {
      triggerDockTilt(bottomMenu);
      const sb = document.getElementById("sidebar");
      const bd = document.getElementById("sidebar-backdrop");
      if (sb) sb.classList.add("open");
      if (bd) bd.classList.add("open");
    });
  }
}

function renderCurrentTab() {
  const actions = getStitchActions();
  if (state.activeTab === "models") renderModels();
  else if (state.activeTab === "predictor") renderPredictor();
  else if (state.activeTab === "explorer") renderExplorer();
  else if (state.activeTab === "workflow") renderWorkflowTab(document.getElementById("tab-workflow"), state, actions);
  else if (state.activeTab === "story") renderStoryTab(document.getElementById("tab-story"), state, actions);
  upgradeLiquidSliders(document.getElementById(`tab-${state.activeTab}`));
  observeScrollReveals();
}

async function init() {
  initInteractiveUX();
  try {
    const savedTheme = localStorage.getItem("career_ml_theme");
    if (savedTheme === "dark" || savedTheme === "light") state.theme = savedTheme;
  } catch (_) {}
  applyTheme();

  const themeBtn = document.getElementById("theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("career_ml_theme", state.theme);
      } catch (_) {}
      applyTheme();
    });
  }

  document.querySelectorAll(".rail-item").forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
  });

  document.getElementById("jump-predictor-btn").addEventListener("click", () => {
    setActiveTab("predictor");
  });

  const menuBtn = document.getElementById("mobile-menu-btn");
  const closeBtn = document.getElementById("mobile-close");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      backdrop.classList.add("open");
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeMobileSidebar);
  if (backdrop) backdrop.addEventListener("click", closeMobileSidebar);

  const printBtn = document.getElementById("print-summary-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  document.querySelectorAll("[data-quick-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.overview) return;
      const p = (state.overview.presets || []).find((x) => x.id === btn.dataset.quickPreset);
      if (!p) return;
      state.predictor.emp = p.employability_score;
      state.predictor.int = p.interview_score;
      state.predictor.resume = p.resume_score;
      state.predictor.loadedStudent = {
        Student_ID: p.student_id,
        Major: p.major,
        Placement_Status: p.actual_status,
        Starting_Salary_USD: p.actual_salary,
      };
      state.predictor.result = null;
      setActiveTab("predictor");
    });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      applyLangText();
      setActiveTab(state.activeTab);
    });
  });

  try {
    if (window.__OFFLINE_BUNDLE__) {
      const b = window.__OFFLINE_BUNDLE__;
      state.overview = b.overview;
      state.models = b.models;
      state.defense = b.defense || [];
      const modePill = document.getElementById("mode-pill");
      if (modePill) modePill.textContent = "Standalone HTML";
    } else {
      const [ovResp, modResp, defResp] = await Promise.all([
        fetch("/api/overview"),
        fetch("/api/models"),
        fetch("/api/defense"),
      ]);
      state.overview = await ovResp.json();
      state.models = await modResp.json();
      const defData = await defResp.json();
      state.defense = defData.items || [];
    }

    document.getElementById("loading-banner").classList.add("hidden");
    applyLangText();
    setActiveTab(state.activeTab);
  } catch (err) {
    document.getElementById("loading-banner").textContent =
      `Failed to load backend API: ${err.message}. Make sure server.py is running.`;
  }
}

init();

})();
