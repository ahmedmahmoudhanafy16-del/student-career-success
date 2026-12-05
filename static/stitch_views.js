import {
  drawBoxplotSVG,
  drawHorizontalBars,
  escapeHtml,
  iconSvg,
} from "./charts.js";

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

export function renderWorkflowTab(el, state, actions) {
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

export function renderStoryTab(el, state, actions) {
  const { meta, eda } = state.overview;
  const models = state.models;
  const isAr = state.lang === "ar";
  const dt = models.classification.decision_tree;
  const nn = models.classification.neural_network;
  const nb = models.classification.gaussian_nb;
  const lr = models.linear_regression;
  const km = models.kmeans;

  const chapters = [
    {
      step: "01",
      cell: "Cell 9",
      icon: "summarize",
      title: isAr ? "الوصف الإحصائي" : "Describe & Baseline",
      kicker: "Chapter 01 · df.describe()",
      headline: isAr
        ? `أولاً: قياس النبض الإحصائي لـ ${meta.rows.toLocaleString()} طالب`
        : `First, we measure the baseline pulse of ${meta.rows.toLocaleString()} students.`,
      body: isAr
        ? `نسبة التوظيف ${meta.placed_pct}% (${meta.placed_count.toLocaleString()} متوظف مقابل ${meta.not_placed_count.toLocaleString()} غير متوظف). متوسط الـ CGPA هو 3.11 بانحراف معياري 0.29، ومتوسط الحضور 81.41%، والشهادات تتراوح من 0 إلى 8.`
        : `Baseline placement sits at ${meta.placed_pct}% (${meta.placed_count.toLocaleString()} placed vs. ${meta.not_placed_count.toLocaleString()} not placed). Mean CGPA is 3.11 (std 0.29), attendance averages 81.41%, and students hold 0 to 8 certifications.`,
      metrics: [
        ["Records", meta.rows.toLocaleString()],
        ["Placed Rate", `${meta.placed_pct}%`],
        ["Mean CGPA", "3.11 (std 0.29)"],
        ["Median Salary", svFmtUsd(meta.placed_median_salary)],
      ],
    },
    {
      step: "02",
      cell: "Cells 3 & 8",
      icon: "schema",
      title: isAr ? "تخطيط الأعمدة" : "Data Info & Schema",
      kicker: "Chapter 02 · df.info()",
      headline: isAr
        ? `تصنيف ${meta.columns} عمود بين مؤشرات رقمية وبيانات فئوية`
        : `Mapping ${meta.columns} columns into numeric signals and categorical context.`,
      body: isAr
        ? "كل عمود اتراجع بنوع بياناته: 14 عمود عددي صحيح (int64)، وعمودين عشريين (CGPA و Employability_Score)، و13 عمود نصي. صفر قيم مفقودة وصفر صفوف مكررة."
        : "Every column was audited by dtype: 14 int64 columns, 2 float64 columns (CGPA and Employability_Score), and 13 categorical strings — with zero null cells and zero duplicate records.",
      metrics: [
        ["Integer Columns", "14 int64"],
        ["Float Columns", "2 float64"],
        ["Categorical Cols", "13 strings"],
        ["Missing / Dupes", "0 / 0"],
      ],
    },
    {
      step: "03",
      cell: "Cells 13–14",
      icon: "bar_chart",
      title: isAr ? "الارتباط والتسريب" : "Correlations & Leakage",
      kicker: "Chapter 03 · Pearson Matrix",
      headline: isAr
        ? "مصفوفة الارتباط كشفت المؤثر الحقيقي — وكشفت عمود التسريب!"
        : "Correlations exposed what truly drives placement — and what leaks the answer.",
      body: isAr
        ? `Employability_Score (r = 0.47) و Interview_Score (r = 0.40) هم أقوى ميزات قبل التخرج، بينما Starting_Salary_USD (r = ${eda.leakage_salary_corr}) كان تسريباً لأنه يساوي $0 لغير المتوظفين.`
        : `Employability_Score (r = 0.47) and Interview_Score (r = 0.40) lead genuine pre-graduation signal, while Starting_Salary_USD (r = ${eda.leakage_salary_corr}) was post-placement target leakage because Not Placed earns $0.`,
      metrics: [
        ["Employability r", "+0.47"],
        ["Interview r", "+0.40"],
        ["CGPA r", "+0.27"],
        ["Salary Leakage r", String(eda.leakage_salary_corr)],
      ],
    },
    {
      step: "04",
      cell: "Cells 6, 7 & 15",
      icon: "cleaning_services",
      title: isAr ? "تنظيف البيانات" : "Clean Pre-Grad Pipeline",
      kicker: "Chapter 04 · Target Isolation",
      headline: isAr
        ? "التحقق التجريبي: الدقة الوهمية 100% مقابل الصادقة 81.51%"
        : "Zero nulls, zero duplicates, and empirical proof of why leakage cols were dropped.",
      body: isAr
        ? `ترك أعمدة بعد التوظيف يعطي دقة وهمية ${(models.classification.experiments.dt_leakage_acc * 100).toFixed(2)}%. بعد حذفها، ميزتين بس حققوا ${(dt.metrics.accuracy * 100).toFixed(2)}% وهو نفس أداء كل الـ 23 عمود (${(models.classification.experiments.dt_depth3_all23_acc * 100).toFixed(2)}%).`
        : `Leaving Starting_Salary_USD in inflated DT accuracy to ${(models.classification.experiments.dt_leakage_acc * 100).toFixed(2)}%. Dropping all 4 post-placement cols yields an honest ${(dt.metrics.accuracy * 100).toFixed(2)}% using just 2 features (vs ${(models.classification.experiments.dt_depth3_all23_acc * 100).toFixed(2)}% on all 23 clean cols).`,
      metrics: [
        ["Leaked DT Acc", `${(models.classification.experiments.dt_leakage_acc * 100).toFixed(2)}%`],
        ["All 23 Clean Cols", `${(models.classification.experiments.dt_depth3_all23_acc * 100).toFixed(2)}%`],
        ["2 Selected Feats", `${(dt.metrics.accuracy * 100).toFixed(2)}%`],
        ["Split", "40k / 10k"],
      ],
    },
    {
      step: "05",
      cell: "Cells 10–12",
      icon: "scatter_plot",
      title: isAr ? "القيم الشاذة IQR" : "Outliers Audit",
      kicker: "Chapter 05 · Boxplot & IQR",
      headline: isAr
        ? `رصد ${eda.certifications_audit.outlier_count} طالب فوق الحد الأعلى للشهادات (> 6)`
        : `${eda.certifications_audit.outlier_count} high-certification achievers isolated above upper fence 6.`,
      body: isAr
        ? "بتطبيق قاعدة IQR على الشهادات (Q1=1, Q3=3, IQR=2, الحد الأعلى=6) ظهر 29 طالباً معهم 7 أو 8 شهادات. أبقيناهم في التدريب لأنهم إنجازات أكاديمية حقيقية."
        : `Applying Q3 + 1.5×IQR to Certifications (Q1=1, Q3=3, fence=6) isolates ${eda.certifications_audit.outlier_count} students holding 7–8 certifications. They were audited and retained as real top performers.`,
      metrics: [
        ["Certs Q1 / Q3", `${eda.certifications_audit.q1} / ${eda.certifications_audit.q3}`],
        ["Upper Fence", String(eda.certifications_audit.upper_whisker)],
        ["Outliers (>6)", `${eda.certifications_audit.outlier_count} rows`],
        ["Action", "Retained (valid)"],
      ],
    },
    {
      step: "06",
      cell: "Cells 16–20",
      icon: "hub",
      title: isAr ? "تقييم النماذج الـ 5" : "Five ML Models",
      kicker: "Chapter 06 · Classification, OLS & Clustering",
      headline: isAr
        ? "مقارنة شجرة القرار والشبكة العصبية وبايز والانحدار والتجميع"
        : `Five models benchmarked — Decision Tree leads at ${(dt.metrics.accuracy * 100).toFixed(2)}% with transparent rules.`,
      body: isAr
        ? `Decision Tree (81.51%)، والشبكة العصبية MLP (81.19%)، وGaussianNB (80.00% وأعلى استدعاء للحالات الحرجة 47%)، وLinear Regression (+$${Math.round(lr.slope)} لكل نقطة Resume)، وK-Means (K=2, Silhouette ${km.silhouette}).`
        : `Decision Tree (81.51%), Neural Network MLP (81.19%, notebook PyTorch 81.21%), GaussianNB (80.00% with top 47% Not-Placed recall), Linear Regression (+$${Math.round(lr.slope)}/pt slope on 39,040 placed grads), and K-Means K=2 (Silhouette ${km.silhouette}).`,
      metrics: [
        ["Decision Tree", `${(dt.metrics.accuracy * 100).toFixed(2)}%`],
        ["Neural Net (MLP)", `${(nn.metrics.accuracy * 100).toFixed(2)}%`],
        ["Naive Bayes", `${(nb.metrics.accuracy * 100).toFixed(2)}%`],
        ["K-Means Sil", String(km.silhouette)],
      ],
    },
    {
      step: "07",
      cell: "Live GUI",
      icon: "rocket_launch",
      title: isAr ? "التنبؤ التفاعلي" : "Pickled Inference",
      kicker: "Chapter 07 · Offline Deployment",
      headline: isAr
        ? "جاهز لاختبار أي ملف طالب لحظياً داخل المتصفح أوفلاين"
        : "Ready to test live student profiles against the pickled ensemble.",
      body: isAr
        ? "نفس أوزان النماذج والـ Scaler متضمّنة أوفلاين بالكامل على جهازك وعلى GitHub Pages PWA لتعمل من غير إنترنت على أي موبايل أو لابتوب."
        : "All trained model thresholds, MLP weights, Gaussian NB parameters, OLS slope, and K-Means centroids run locally with zero server required.",
      metrics: [
        ["Models Online", "5 / 5 Active"],
        ["Dataset Ready", "50,000 rows"],
        ["Mode", "Offline PWA"],
        ["Target Latency", "< 2 ms JS"],
      ],
    },
  ];

  el.innerHTML = `
    <div class="section-head ${isAr ? "rtl" : ""}">
      <div>
        <div class="kicker-row">
          <span class="icon-badge">${iconSvg("auto_stories")}</span>
          <span class="kicker-author">${isAr ? "قصة خط الأنابيب التفاعلية" : "Scroll-Driven Data Science Narrative"}</span>
          <span>·</span>
          <span class="mono">${meta.rows.toLocaleString()} Student Records</span>
        </div>
        <h1 class="section-title">${isAr ? "قصة البيانات: من 50,000 سجل خام إلى التنبؤ الذكي" : "Pipeline Story — Scroll Timeline"}</h1>
        <p class="section-desc">
          ${isAr
            ? "تابع تسلسل المراحل السبع على اليسار واضغط أو مرّر بين بطاقات البحث لقراءة كيف بنينا المشروع خطوة بخطوة."
            : "Scroll through each chapter on the right while the timeline spine tracks your progress and notebook cells."}
        </p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="story-go-predictor">
        ${isAr ? "تشغيل المتنبئ المباشر →" : "Open Live Predictor →"}
      </button>
    </div>

    <div class="story-layout ${isAr ? "rtl" : ""}">
      <aside class="story-spine">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="mono" style="font-size:11px;color:var(--muted);text-transform:uppercase;">Active Stage</span>
          <span class="badge badge-crimson mono" id="story-cell-badge">${chapters[0].cell}</span>
        </div>
        <div class="story-counter-row">
          <span class="story-counter-num" id="story-counter">01</span>
          <span class="mono" style="color:var(--muted);font-size:13px;">/ 07</span>
        </div>
        <div style="font-size:13.5px;font-weight:600;margin-top:4px;" id="story-active-title">${escapeHtml(chapters[0].title)}</div>
        <div class="story-progress-track">
          <div class="story-progress-fill" id="story-progress-fill" style="width:14%;"></div>
        </div>
        <div class="story-steps-list">
          ${chapters
            .map(
              (ch, i) => `
            <button type="button" class="story-step-btn ${i === 0 ? "is-active" : ""}" data-story-jump="${ch.step}" data-title="${escapeHtml(ch.title)}" data-cell="${escapeHtml(ch.cell)}">
              <span class="mono" style="font-size:11px;color:var(--accent);">${ch.step}</span>
              <span>${escapeHtml(ch.title)}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </aside>

      <div class="story-articles">
        ${chapters
          .map(
            (ch, idx) => `
          <article id="story-card-${ch.step}" data-story-step="${ch.step}" class="card story-card ${idx === 0 ? "is-highlighted" : ""}">
            <div class="kicker-row">
              <span class="icon-badge">${iconSvg(ch.icon)}</span>
              <span class="mono" style="font-weight:600;color:var(--accent);">${escapeHtml(ch.kicker)}</span>
              <span>·</span>
              <span class="badge badge-neutral mono">${escapeHtml(ch.cell)}</span>
            </div>
            <h2 class="serif" style="margin:2px 0 8px;font-size:22px;font-weight:500;line-height:1.28;">${escapeHtml(ch.headline)}</h2>
            <p style="margin:0 0 14px;color:var(--ink-2);font-size:13.5px;line-height:1.6;">${escapeHtml(ch.body)}</p>
            <div class="grid grid-4" style="gap:10px;">
              ${ch.metrics
                .map(
                  ([lbl, val]) => `
                <div class="kpi-card" style="padding:10px 12px;background:var(--surface-alt);">
                  <div class="kpi-label" style="font-size:10px;">${escapeHtml(lbl)}</div>
                  <div class="kpi-val" style="font-size:16px;">${escapeHtml(val)}</div>
                </div>
              `
                )
                .join("")}
            </div>
            ${
              ch.step === "07"
                ? `<div style="margin-top:14px;"><button type="button" class="btn btn-primary btn-sm" id="story-final-cta">${isAr ? "اختبر الطلاب الآن في GUI →" : "Launch Live Prediction Workbench →"}</button></div>`
                : ""
            }
          </article>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  const setActiveStoryStep = (stepNum) => {
    const ch = chapters.find((c) => c.step === stepNum) || chapters[0];
    const cnt = document.getElementById("story-counter");
    const ttl = document.getElementById("story-active-title");
    const cell = document.getElementById("story-cell-badge");
    const fill = document.getElementById("story-progress-fill");
    if (cnt) cnt.textContent = ch.step;
    if (ttl) ttl.textContent = ch.title;
    if (cell) cell.textContent = ch.cell;
    if (fill) fill.style.width = Math.round((parseInt(ch.step, 10) / 7) * 100) + "%";
    el.querySelectorAll(".story-step-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.storyJump === ch.step);
    });
    el.querySelectorAll(".story-card").forEach((c) => {
      c.classList.toggle("is-highlighted", c.dataset.storyStep === ch.step);
    });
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

  const ctaTop = document.getElementById("story-go-predictor");
  const ctaBot = document.getElementById("story-final-cta");
  if (ctaTop) ctaTop.addEventListener("click", () => actions.jumpToTab("predictor"));
  if (ctaBot) ctaBot.addEventListener("click", () => actions.jumpToTab("predictor"));
}

export function renderMentorshipTab(el, state, actions) {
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
