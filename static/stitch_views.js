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
