/* Interactive client logic for the RTL Persian CKD Research Showcase */

(() => {
  "use strict";

  const state = {
    bundle: null,
    apiOnline: false,
    charts: {},
    activeFiMetric: "combined_score",
    activeAblationFilter: "ALL",
  };

  const PIPELINE_STAGES = [
    {
      num: "گام ۰۱",
      title: "دریافت و پاکسازی داده",
      heading: "دریافت خودکار دیتاست UCI CKD و پاکسازی ناهنجاری‌ها",
      desc: "دیتاست به‌صورت خودکار (ucimlrepo با شناسه 336 و دو لایه پشتیبان) بارگذاری شد. کاراکترهای مخفی Tab، فضاهای خالی اضافی و مقادیر «?» پاکسازی شدند و مهم‌تر از همه ستون شناسه Id پیش از هر عملیاتی برای جلوگیری از نشت داده هدف حذف گردید.",
      tags: ["400 نمونه (250 CKD / 150 NOT_CKD)", "24 ویژگی معتبر", "حذف قطعی ستون Id", "ckd = 1 / notckd = 0"],
    },
    {
      num: "گام ۰۲",
      title: "تقسیم‌بندی بدون نشت",
      heading: "تفکیک لایه‌ای ۸۰/۲۰ پیش از هر پیش‌پردازش یا انتخاب ویژگی",
      desc: "برای رعایت دقیق اصول علمی، دیتاست ابتدا با Stratified train_test_split (با seed ثابت 42) به ۳۲۰ نمونه آموزش و ۸۰ نمونه آزمون نهایی دست‌نخورده تقسیم شد. هیچ آماری (میانه، میانگین، مقیاس یا امتیاز ویژگی) از داده آزمون به مدل نشت نمی‌کند.",
      tags: ["Train: 320 (80%)", "Holdout Test: 80 (20%)", "StratifiedKFold (10-Fold)", "RANDOM_STATE = 42"],
    },
    {
      num: "گام ۰۳",
      title: "پایپ‌لاین پیش‌پردازش",
      heading: "کپسوله‌سازی ColumnTransformer داخل sklearn Pipeline",
      desc: "تمام مراحل جایگزینی مقادیر گمشده (SimpleImputer median یا KNNImputer)، نرمال‌سازی (StandardScaler برای LR و SVM) و کدگذاری متغیرهای کیفی (OneHotEncoder) درون Pipeline قرار گرفته‌اند تا در هر فولد CV منحصراً روی بخش آموزش آن فولد برازش شوند.",
      tags: ["Median / KNN Imputer", "StandardScaler", "OneHotEncoder", "بدون Selection Bias"],
    },
    {
      num: "گام ۰۴",
      title: "بازتولید مدل‌های پایه",
      heading: "پیاده‌سازی دقیق LR، DT و SVM مطابق مقاله Pal (2023)",
      desc: "سه دسته‌بند پایه مقاله یعنی رگرسیون لجستیک (LR)، درخت تصمیم (DT) و ماشین بردار پشتیبان (SVM با کرنل RBF) روی دقیقاً همان تقسیم‌بندی آموزش و با اعتبارسنجی متقابل ۱۰تایی ارزیابی و نمودار Boxplot شکل ۲ مقاله بازتولید شد.",
      tags: ["Logistic Regression", "Decision Tree", "SVM (RBF, prob=True)", "بازتولید شکل ۲ مقاله"],
    },
    {
      num: "گام ۰۵",
      title: "روش‌های جمعی Bagging",
      heading: "کاهش واریانس با BaggingClassifier روی هر سه مدل پایه",
      desc: "برای بررسی دقیق ادعای جدول ۴ مقاله، روش جمعی Bagging با ۵۰ برآوردگر پایه (n_estimators=50) روی LR، DT و SVM اجرا و با نتایج پایه مقایسه شد. در مدل‌های پرنوسانی مثل درخت تصمیم، نمونه‌برداری بوت‌استرپ پایداری و تعمیم‌پذیری را ارتقا می‌دهد.",
      tags: ["n_estimators = 50", "Bagging(LR / DT / SVM)", "کاهش واریانس", "مقایسه با جدول ۴ مقاله"],
    },
    {
      num: "گام ۰۶",
      title: "بهبود، انتخاب ویژگی و استقرار",
      heading: "تحقق کار آینده مقاله: SelectKBest و GridSearchCV",
      desc: "در مرحله بهبود، اهمیت ویژگی‌ها روی داده آموزش تحلیل شد و ترکیب انتخاب ویژگی (SelectKBest با اطلاعات متقابل) به‌همراه تنظیم ابرپارامترها در GridSearchCV ارزیابی گردید. بهترین پایپ‌لاین ذخیره و از طریق FastAPI در دموی زنده ارائه می‌شود.",
      tags: ["SelectKBest (MI)", "GridSearchCV (ROC-AUC)", "best_ckd_model.joblib", "FastAPI Live Demo"],
    },
  ];

  const FIGURE_ITEMS = [
    {
      file: "fig2_base_boxplot.png",
      title: "بازتولید شکل ۲ مقاله (Boxplot)",
      subtitle: "توزیع دقت ۱۰ فولد CV برای LR، DT و SVM همراه با میانه تقریبی مقاله",
    },
    {
      file: "baseline_vs_bagging.png",
      title: "مقایسه مدل‌های پایه و Bagging",
      subtitle: "مقایسه ستونی مقاله (جدول‌های ۳ و ۴) با CV و Holdout ما",
    },
    {
      file: "roc_curves.png",
      title: "منحنی‌های ROC و ناحیه بزرگ‌نمایی",
      subtitle: "مقایسه عملکرد تشخیصی مدل‌های پایه و بهترین مدل بهبودیافته",
    },
    {
      file: "confusion_matrices.png",
      title: "ماتریس‌های درهم‌ریختگی (Holdout)",
      subtitle: "توزیع دقیق TP/TN/FP/FN روی ۸۰ نمونه آزمون نهایی",
    },
    {
      file: "feature_importance.png",
      title: "۱۲ نشانگر بالینی برتر",
      subtitle: "مقایسه اهمیت درختی (Bagging-DT) و اطلاعات متقابل (MI)",
    },
    {
      file: "missing_values.png",
      title: "تحلیل مقادیر گمشده دیتاست",
      subtitle: "درصد و تعداد داده گمشده در ۲۴ ویژگی UCI CKD",
    },
  ];

  const $ = (sel) => document.querySelector(sel);
  const fmtPct = (v) => (v == null ? "—" : `${Number(v).toFixed(2)}%`);
  const fmt4 = (v) => (v == null ? "—" : Number(v).toFixed(4));
  const fmt2 = (v) => (v == null ? "—" : Number(v).toFixed(2));
  const figureBase = () => (window.location.protocol === "file:" ? "../../outputs/figures/" : "/figures/");

  async function loadBundle() {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("/api/results", { cache: "no-store" });
        if (res.ok) {
          return await res.json();
        }
      } catch (_err) {
        // Fallback to static embedded JS bundle below
      }
    }
    if (window.CKD_DASHBOARD_DATA) {
      return window.CKD_DASHBOARD_DATA;
    }
    try {
      const res = await fetch("data/dashboard_bundle.json");
      if (res.ok) return await res.json();
    } catch (_err) {
      // handled below
    }
    throw new Error("Unable to load dashboard_bundle.json or window.CKD_DASHBOARD_DATA.");
  }

  async function checkApiHealth() {
    const pill = $("#serverStatus");
    const txt = $("#serverStatusText");
    const banner = $("#offlineBanner");
    if (window.location.protocol === "file:") {
      pill.className = "status-pill offline";
      txt.textContent = "حالت پیش‌نمایش آفلاین";
      banner.classList.add("visible");
      state.apiOnline = false;
      return;
    }
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.model_loaded) {
          pill.className = "status-pill online";
          txt.textContent = "FastAPI و مدل متصل";
          banner.classList.remove("visible");
          state.apiOnline = true;
          return;
        }
      }
    } catch (_err) {
      // fall through to offline
    }
    pill.className = "status-pill offline";
    txt.textContent = "API آفلاین";
    banner.classList.add("visible");
    state.apiOnline = false;
  }

  function renderHeroAndKpis(b) {
    const meta = b.paper.metadata;
    const kpi = b.summary_kpis;
    $("#paperTitle").textContent = meta.title;
    $("#paperAuthor").textContent = meta.author;
    $("#paperJournal").textContent = meta.journal;
    $("#paperDoi").textContent = meta.doi;
    $("#paperDataset").textContent = meta.dataset;

    $("#kpiRows").textContent = String(kpi.dataset_rows);
    $("#kpiRowsFoot").innerHTML = `${kpi.ckd_count} بیمار (<span class="ltr">CKD</span>) / ${kpi.notckd_count} سالم (<span class="ltr">NOT_CKD</span>)`;
    $("#kpiPaperBest").textContent = fmtPct(kpi.paper_best_accuracy_pct);
    $("#kpiOurBest").textContent = fmtPct(kpi.our_best_holdout_accuracy_pct);
    $("#kpiOurBestFoot").innerHTML = `<span class="ltr">${kpi.our_best_model_name}</span> • <span class="ltr">CV: ${fmtPct(kpi.our_best_cv_accuracy_pct)}</span>`;
    $("#kpiFeatures").textContent = `${kpi.selected_original_feature_count} / ${kpi.dataset_features}`;
    $("#kpiFeaturesFoot").innerHTML = `ویژگی بالینی (${kpi.selected_transformed_feature_count} ویژگی پس از <span class="ltr">One-Hot</span>)`;
    $("#predictorModelName").textContent = kpi.our_best_model_name;
  }

  function renderPipeline() {
    const track = $("#pipelineTrack");
    const detail = $("#stageDetail");
    track.innerHTML = PIPELINE_STAGES.map(
      (st, i) => `
      <button type="button" class="stage-btn ${i === 0 ? "active" : ""}" data-idx="${i}" role="tab" aria-selected="${i === 0}">
        <span class="stage-num">${st.num}</span>
        <span class="stage-title">${st.title}</span>
      </button>`
    ).join("");

    const showStage = (idx) => {
      const st = PIPELINE_STAGES[idx];
      detail.innerHTML = `
        <h3>${st.num} — ${st.heading}</h3>
        <p>${st.desc}</p>
        <div class="stage-tags">
          ${st.tags.map((t) => `<span class="chip teal"><span class="ltr">${t}</span></span>`).join("")}
        </div>`;
      track.querySelectorAll(".stage-btn").forEach((btn, i) => {
        btn.classList.toggle("active", i === idx);
        btn.setAttribute("aria-selected", String(i === idx));
      });
    };

    track.addEventListener("click", (e) => {
      const btn = e.target.closest(".stage-btn");
      if (!btn) return;
      showStage(Number(btn.dataset.idx));
    });
    showStage(0);
  }

  function renderTables(b) {
    // 1. Paper vs Ours
    const paperMap = {};
    b.paper.table_3_base.forEach((r) => (paperMap[r.model] = r.accuracy_pct));
    b.paper.table_4_bagging.forEach((r) => (paperMap[r.model] = r.accuracy_pct));

    const order = ["LR", "DT", "SVM", "Bagging_LR", "Bagging_DT", "Bagging_SVM"];
    const bestBaseCv = b.summary_kpis.our_baseline_best_cv_model;

    $("#tbodyPaperCompare").innerHTML = order
      .map((key) => {
        const m = b.baseline.models[key];
        const cv = m.cv_train;
        const ho = m.holdout_test;
        const isBest = key === bestBaseCv;
        return `
        <tr class="${isBest ? "row-highlight" : ""}">
          <td><span class="ltr">${m.display_name}</span> ${isBest ? '<span class="chip teal" style="margin-right:6px;">برترین پایه</span>' : ""}</td>
          <td class="mono">${fmtPct(paperMap[key])}</td>
          <td class="mono">${fmt2(cv.accuracy_pct_mean)} ± ${fmt2(cv.accuracy_pct_std)}</td>
          <td class="mono">${fmtPct(ho.accuracy_pct)}</td>
          <td class="mono">${fmt4(ho.precision)}</td>
          <td class="mono">${fmt4(ho.recall)}</td>
          <td class="mono">${fmt4(ho.specificity)}</td>
          <td class="mono">${fmt4(ho.f1)}</td>
          <td class="mono">${fmt4(ho.roc_auc)}</td>
        </tr>`;
      })
      .join("");

    // 2. Improved GridSearchCV Models
    const bestKey = b.improved.best_model_key;
    $("#tbodyImproved").innerHTML = Object.values(b.improved.tuned_models)
      .map((m) => {
        const cv = m.cv_train;
        const ho = m.holdout_test;
        const isWinner = m.key === bestKey;
        return `
        <tr class="${isWinner ? "row-highlight" : ""}">
          <td><span class="ltr">${m.display_name}</span> ${isWinner ? '<span class="chip emerald" style="margin-right:6px;">مدل نهایی</span>' : ""}</td>
          <td class="mono">${m.imputer_used}</td>
          <td class="mono">${m.selector_k}</td>
          <td class="mono">${fmt2(cv.accuracy_pct_mean)} ± ${fmt2(cv.accuracy_pct_std)}</td>
          <td class="mono">${fmt4(cv.roc_auc_mean)}</td>
          <td class="mono">${fmtPct(ho.accuracy_pct)}</td>
          <td class="mono">${fmt4(ho.recall)}</td>
          <td class="mono">${fmt4(ho.specificity)}</td>
          <td class="mono">${fmt4(ho.f1)}</td>
          <td class="mono">${fmt4(ho.roc_auc)}</td>
        </tr>`;
      })
      .join("");

    renderAblationTable(b);

    // 3. Literature Comparison Table 5
    $("#tbodyLiterature").innerHTML = b.paper.table_5_literature
      .map((row) => {
        const warn = row.note_fa.includes("نامرتبط") || row.note_fa.includes("خالی");
        const cls = row.is_proposed ? "row-highlight" : warn ? "row-warn" : "";
        return `
        <tr class="${cls}">
          <td><span class="ltr">${row.reference}</span></td>
          <td class="mono">${fmtPct(row.accuracy_pct)}</td>
          <td class="mono">${row.precision == null ? "—" : fmt2(row.precision)}</td>
          <td class="mono">${row.recall == null ? "—" : fmt2(row.recall)}</td>
          <td class="mono">${row.f1 == null ? "—" : fmt2(row.f1)}</td>
          <td>${warn ? `<span class="chip amber">${row.note_fa}</span>` : row.note_fa}</td>
        </tr>`;
      })
      .join("");
  }

  function renderAblationTable(b) {
    const rows = b.improved.ablation_feature_selection.filter(
      (r) => state.activeAblationFilter === "ALL" || r.model === state.activeAblationFilter
    );
    $("#tbodyAblation").innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td class="mono">${r.model}</td>
          <td class="mono">${r.imputer}</td>
          <td class="mono">${r.k}</td>
          <td class="mono">${fmt2(r.accuracy_pct_mean)} ± ${fmt2(r.accuracy_pct_std)}</td>
          <td class="mono">${fmt4(r.recall_mean)}</td>
          <td class="mono">${fmt4(r.specificity_mean)}</td>
          <td class="mono">${fmt4(r.f1_mean)}</td>
          <td class="mono">${fmt4(r.roc_auc_mean)}</td>
        </tr>`
      )
      .join("");
  }

  function showChartUnavailable(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !canvas.parentElement) return;
    canvas.parentElement.innerHTML =
      '<div class="chart-fallback">کتابخانه Chart.js در حالت آفلاین بارگذاری نشد. نمودارهای علمی باکیفیت 300 DPI را در گالری پایین مشاهده کنید.</div>';
  }

  function renderCharts(b) {
    if (typeof window.Chart === "undefined") {
      ["chartPaperVsOurs", "chartCvStability", "chartRocCurves", "chartFeatureImportance"].forEach(showChartUnavailable);
      return;
    }

    Chart.defaults.font.family = '"Vazirmatn", "Inter", sans-serif';
    Chart.defaults.color = "#334155";

    // Chart 1: Paper vs Ours Grouped Bar Chart
    const paperMap = {};
    b.paper.table_3_base.forEach((r) => (paperMap[r.model] = r.accuracy_pct));
    b.paper.table_4_bagging.forEach((r) => (paperMap[r.model] = r.accuracy_pct));
    const order = ["LR", "DT", "SVM", "Bagging_LR", "Bagging_DT", "Bagging_SVM"];
    const barLabels = ["LR", "DT", "SVM", "Bagging(LR)", "Bagging(DT)", "Bagging(SVM)"];
    const pVals = order.map((k) => paperMap[k]);
    const cvVals = order.map((k) => b.baseline.models[k].cv_train.accuracy_pct_mean);
    const hoVals = order.map((k) => b.baseline.models[k].holdout_test.accuracy_pct);
    const yMinBar = Math.max(80, Math.floor(Math.min(...pVals, ...cvVals, ...hoVals) - 2.5));

    state.charts.paperVsOurs = new Chart($("#chartPaperVsOurs"), {
      type: "bar",
      data: {
        labels: barLabels,
        datasets: [
          {
            label: "Pal (2023) Reported",
            data: pVals,
            backgroundColor: "#94A3B8",
            borderRadius: 6,
          },
          {
            label: "10-Fold CV (Train)",
            data: cvVals,
            backgroundColor: "#0D9488",
            borderRadius: 6,
          },
          {
            label: "Holdout Test (20%)",
            data: hoVals,
            backgroundColor: "#0F172A",
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: yMinBar, max: 101, title: { display: true, text: "Accuracy (%)" } },
        },
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(2)}%`,
            },
          },
        },
      },
    });

    // Chart 2: 10-Fold CV Stability Line Chart
    const bestKey = b.improved.best_model_key;
    const foldLabels = Array.from({ length: 10 }, (_, i) => `Fold ${i + 1}`);
    const bestCvFolds = b.improved.tuned_models[bestKey].cv_train.accuracy_pct_folds;
    const allFoldVals = [
      ...b.baseline.models.LR.cv_train.accuracy_pct_folds,
      ...b.baseline.models.DT.cv_train.accuracy_pct_folds,
      ...b.baseline.models.SVM.cv_train.accuracy_pct_folds,
      ...bestCvFolds,
    ];
    const yMinFold = Math.max(75, Math.floor(Math.min(...allFoldVals) - 2));

    state.charts.cvStability = new Chart($("#chartCvStability"), {
      type: "line",
      data: {
        labels: foldLabels,
        datasets: [
          {
            label: "LR (Baseline)",
            data: b.baseline.models.LR.cv_train.accuracy_pct_folds,
            borderColor: "#3B82F6",
            backgroundColor: "#3B82F6",
            tension: 0.28,
            borderWidth: 2,
          },
          {
            label: "DT (Baseline)",
            data: b.baseline.models.DT.cv_train.accuracy_pct_folds,
            borderColor: "#D97706",
            backgroundColor: "#D97706",
            tension: 0.28,
            borderWidth: 2,
          },
          {
            label: "SVM (Baseline)",
            data: b.baseline.models.SVM.cv_train.accuracy_pct_folds,
            borderColor: "#6366F1",
            backgroundColor: "#6366F1",
            tension: 0.28,
            borderWidth: 2,
          },
          {
            label: `Best: ${b.improved.tuned_models[bestKey].display_name}`,
            data: bestCvFolds,
            borderColor: "#0D9488",
            backgroundColor: "#0D9488",
            tension: 0.25,
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: yMinFold, max: 101, title: { display: true, text: "Accuracy (%)" } },
        },
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(2)}%`,
            },
          },
        },
      },
    });

    // Chart 3: Multi-Model Holdout ROC Curves (linear XY scatter/line)
    const toPoints = (roc) => roc.fpr.map((x, idx) => ({ x, y: roc.tpr[idx] }));
    const bestRoc = b.improved.tuned_models[bestKey].holdout_test.roc_curve;
    const bagDtRoc = b.baseline.models.Bagging_DT.holdout_test.roc_curve;
    const lrRoc = b.baseline.models.LR.holdout_test.roc_curve;
    const dtRoc = b.baseline.models.DT.holdout_test.roc_curve;

    state.charts.roc = new Chart($("#chartRocCurves"), {
      type: "line",
      data: {
        datasets: [
          {
            label: `Best Improved (AUC=${fmt4(bestRoc.auc)})`,
            data: toPoints(bestRoc),
            borderColor: "#0D9488",
            borderWidth: 3,
            pointRadius: 2,
            showLine: true,
            parsing: false,
          },
          {
            label: `Bagging DT (AUC=${fmt4(bagDtRoc.auc)})`,
            data: toPoints(bagDtRoc),
            borderColor: "#0F172A",
            borderDash: [5, 4],
            borderWidth: 2,
            pointRadius: 0,
            showLine: true,
            parsing: false,
          },
          {
            label: `Baseline LR (AUC=${fmt4(lrRoc.auc)})`,
            data: toPoints(lrRoc),
            borderColor: "#3B82F6",
            borderDash: [3, 3],
            borderWidth: 2,
            pointRadius: 0,
            showLine: true,
            parsing: false,
          },
          {
            label: `Baseline DT (AUC=${fmt4(dtRoc.auc)})`,
            data: toPoints(dtRoc),
            borderColor: "#D97706",
            borderDash: [6, 3],
            borderWidth: 2,
            pointRadius: 0,
            showLine: true,
            parsing: false,
          },
          {
            label: "Random (AUC=0.5000)",
            data: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
            borderColor: "#CBD5E1",
            borderDash: [4, 4],
            borderWidth: 1.5,
            pointRadius: 0,
            showLine: true,
            parsing: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { type: "linear", min: 0, max: 1, title: { display: true, text: "False Positive Rate" } },
          y: { type: "linear", min: 0, max: 1.02, title: { display: true, text: "True Positive Rate (Recall)" } },
        },
        plugins: { legend: { position: "bottom" } },
      },
    });

    // Chart 4: Top-10 Feature Importance
    renderFeatureImportanceChart(b);
  }

  function renderFeatureImportanceChart(b) {
    if (typeof window.Chart === "undefined") return;
    const metric = state.activeFiMetric;
    const labelMap = {
      combined_score: "امتیاز ترکیبی (0–100)",
      tree_importance: "اهمیت ناخالصی Bagging(DT)",
      mutual_info: "اطلاعات متقابل (MI)",
    };
    const top10 = [...b.feature_importance.ranked_features]
      .sort((a, z) => z[metric] - a[metric])
      .slice(0, 10);

    const labels = top10.map((r) => `${r.name_fa} (${r.feature})`);
    const values = top10.map((r) => r[metric]);

    if (state.charts.fi) {
      state.charts.fi.destroy();
    }

    state.charts.fi = new Chart($("#chartFeatureImportance"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: labelMap[metric],
            data: values,
            backgroundColor: metric === "mutual_info" ? "#0F172A" : "#0D9488",
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { beginAtZero: true },
        },
        plugins: {
          legend: { position: "bottom" },
        },
      },
    });
  }

  function renderGallery() {
    const base = figureBase();
    const gallery = $("#figureGallery");
    gallery.innerHTML = FIGURE_ITEMS.map(
      (it) => `
      <button type="button" class="fig-card" data-src="${base}${it.file}" data-title="${it.title}">
        <img class="fig-thumb" src="${base}${it.file}" alt="${it.title}" loading="lazy" />
        <div class="fig-caption">
          <strong>${it.title}</strong>
          <span>${it.subtitle}</span>
        </div>
      </button>`
    ).join("");

    const modal = $("#figModal");
    const modalImg = $("#modalImg");
    const modalTitle = $("#modalTitle");

    gallery.addEventListener("click", (e) => {
      const card = e.target.closest(".fig-card");
      if (!card) return;
      modalImg.src = card.dataset.src;
      modalImg.alt = card.dataset.title;
      modalTitle.textContent = card.dataset.title;
      modal.classList.add("open");
    });

    const closeModal = () => modal.classList.remove("open");
    $("#modalCloseBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  const ANALYTICAL_NOTES = [
    {
      cls: "",
      title: "چرا دقت مدل‌های تمیز به ۹۸.۷۵٪ تا ۱۰۰٪ می‌رسد؟",
      body: "چهار عامل اصلی در این نتیجه نقش دارند: (۱) کوچک بودن مجموعه آزمون (n = 80، که هر خطا معادل 1.25% تغییر است)، (۲) تفکیک‌پذیری بسیار قوی کلاس notckd با نشانگرهایی مثل hemo، sg و pcv، (۳) الگوی غیرتصادفی مقادیر گمشده (MNAR؛ بیش از ۹۰٪ مقادیر گمشده ویژگی‌های برتر در بیماران CKD است)، و (۴) پاکسازی دقیق مقادیر خراب حاوی کاراکتر Tab و '\\t?' که در فایل‌های خام رایج، شمار واقعی داده‌های گمشده را نسبت به جدول ۱ مقاله Pal (2023) اندکی تغییر می‌دهد.",
    },
    {
      cls: "navy",
      title: "چرا LR و SVM در Boxplot روی خط 1.00 صاف هستند؟",
      body: "پس از پاکسازی کامل، جایگزینی علمی مقادیر گمشده و استانداردسازی ویژگی‌ها (StandardScaler)، هر ۱۰ فولد آموزش (n = 320) برای LR و SVM به‌طور کامل تفکیک‌پذیر شدند و انحراف معیار 0.00 ثبت شد. در مقابل، شکل ۲ مقاله Pal (2023) بدون اعلام روش پیش‌پردازش و مقیاس‌بندی رسم شده که معمولاً دقت و پایداری مدل‌های خطی و مبتنی بر فاصله را کاهش می‌دهد.",
    },
    {
      cls: "amber",
      title: "چرا Tuned Bagging (DT) روی CV بالاتر از Holdout بود؟",
      body: "مدل Tuned Bagging (DT) در اعتبارسنجی متقابل میانگین 98.44% به‌دست آورد اما روی مجموعه آزمون دست‌نخورده به 96.25% (۳ خطای FN) رسید. این فاصله نمونه کلاسیک بیش‌برازش جزئی هنگام انتخاب ابرپارامترها روی یک دیتاست کوچک است (در n = 80 تنها سه بیمار مرزی تفاوت ۲.۱۹ درصدی ایجاد می‌کنند).",
    },
    {
      cls: "emerald",
      title: "موازنه عملی بین Tuned SVM و Tuned DT",
      body: "مدل Tuned SVM با دقت 100% روی ۲۴ ویژگی یک مدل جعبه‌سیاه (Black-box) است و برای پیاده‌سازی نیازمند تکمیل تمام شاخص‌ها است. در مقابل، Tuned DT با دقت 98.75%، حساسیت کامل Recall = 1.00 (بدون حتی یک بیمار ازدست‌رفته) و تنها ۹ نشانگر بالینی، کاملاً تفسیرپذیر و برای تصمیم‌یار بالینی عملی‌تر است.",
    },
  ];

  function renderAnalyticalNotes() {
    const el = $("#analyticalNotes");
    if (!el) return;
    el.innerHTML = ANALYTICAL_NOTES.map(
      (n) => `
      <article class="insight-card ${n.cls}">
        <h4>${n.title}</h4>
        <p>${n.body}</p>
      </article>`
    ).join("");
  }

  function renderAudit(b) {
    const badgeClass = {
      high_risk: "rose",
      method_gap: "amber",
      editorial: "chip",
    };
    $("#auditGrid").innerHTML = b.audit_findings
      .map(
        (item) => `
        <article class="audit-card ${item.severity}">
          <div class="audit-top">
            <span class="chip ${badgeClass[item.severity] || ""}">${item.severity_label_fa}</span>
            <span class="audit-loc">${item.location_fa}</span>
          </div>
          <h3>${item.title_fa}</h3>
          <p>${item.detail_fa}</p>
        </article>`
      )
      .join("");
  }

  function renderPredictorForm(b) {
    const meta = b.model_metadata;
    const fields = meta.web_form_fields;
    const fMeta = meta.feature_metadata;

    // Presets
    const presetBar = $("#presetBar");
    presetBar.innerHTML = meta.presets
      .map(
        (p) => `
        <button type="button" class="preset-btn preset-${p.id}" data-preset="${p.id}" title="${p.description_fa}">
          ${p.label_fa}
        </button>`
      )
      .join("");

    // Form fields
    const grid = $("#formFieldsGrid");
    grid.innerHTML = fields
      .map((field) => {
        const info = fMeta[field];
        const unitLabel = info.unit ? ` (${info.unit})` : "";
        let controlHtml = "";
        if (info.kind === "categorical") {
          controlHtml = `<select id="f_${field}" name="${field}">
            ${info.options
              .map((opt) => `<option value="${opt}">${info.options_fa[opt] || opt}</option>`)
              .join("")}
          </select>`;
        } else if (info.kind === "ordinal") {
          controlHtml = `<select id="f_${field}" name="${field}">
            ${info.options
              .map((opt) => `<option value="${opt}">${opt}</option>`)
              .join("")}
          </select>`;
        } else {
          controlHtml = `<input id="f_${field}" name="${field}" type="number" step="${info.step}" min="${info.min}" max="${info.max}" placeholder="مثال: ${meta.train_medians[field]}" />`;
        }
        return `
        <div class="field">
          <label for="f_${field}">
            <span>${info.name_fa}${unitLabel}</span>
            <code>${field}</code>
          </label>
          ${controlHtml}
          <span class="field-hint">محدوده طبیعی: ${info.normal_range_fa}</span>
        </div>`;
      })
      .join("");

    const applyPreset = (presetId) => {
      const preset = meta.presets.find((p) => p.id === presetId);
      if (!preset) return;
      fields.forEach((field) => {
        const el = document.getElementById(`f_${field}`);
        if (el && preset.values[field] !== undefined) {
          el.value = String(preset.values[field]);
        }
      });
      $("#formFeedback").textContent = `پروفایل «${preset.label_fa}» بارگذاری شد.`;
      if (state.apiOnline) {
        submitPrediction(b);
      } else {
        renderOfflinePreview(preset);
      }
    };

    presetBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-btn");
      if (!btn) return;
      applyPreset(btn.dataset.preset);
    });

    $("#resetFormBtn").addEventListener("click", () => {
      $("#predictForm").reset();
      fields.forEach((field) => {
        const el = document.getElementById(`f_${field}`);
        if (el && meta.train_modes[field] !== undefined) {
          el.value = meta.train_modes[field];
        } else if (el && meta.train_medians[field] !== undefined) {
          el.value = String(meta.train_medians[field]);
        }
      });
      $("#formFeedback").textContent = "مقادیر به پیش‌فرض داده آموزش بازگردانده شدند.";
    });

    $("#predictForm").addEventListener("submit", (e) => {
      e.preventDefault();
      submitPrediction(b);
    });

    // Load healthy preset values initially without firing warning noise
    const initPreset = meta.presets.find((p) => p.id === "healthy") || meta.presets[0];
    if (initPreset) {
      fields.forEach((field) => {
        const el = document.getElementById(`f_${field}`);
        if (el && initPreset.values[field] !== undefined) {
          el.value = String(initPreset.values[field]);
        }
      });
    }
  }

  function updateGauge(probPct, riskLevel, labelFa, metaRisk, healthyPct, defaultsCount, totalFeatures, flags) {
    const circumference = 2 * Math.PI * 80;
    const clamped = Math.max(0, Math.min(100, probPct));
    const offset = circumference * (1 - clamped / 100);
    const arc = $("#gaugeArc");
    const colorMap = { high: "#E11D48", moderate: "#D97706", low: "#10B981" };
    arc.style.stroke = colorMap[riskLevel] || "#0D9488";
    arc.style.strokeDashoffset = String(offset);

    $("#gaugePct").textContent = `${clamped.toFixed(1)}%`;
    const badge = $("#resultBadge");
    badge.className = `result-badge ${riskLevel}`;
    badge.textContent = labelFa;

    $("#metaRisk").textContent = metaRisk;
    $("#metaHealthy").textContent = `${healthyPct.toFixed(1)}%`;
    $("#metaDefaults").textContent = `${defaultsCount} از ${totalFeatures}`;

    const alertsEl = $("#alertsList");
    if (!flags || flags.length === 0) {
      alertsEl.innerHTML = '<span class="chip emerald">هیچ نشانگر خارج از محدوده طبیعی ثبت نشد</span>';
    } else {
      alertsEl.innerHTML = flags
        .map(
          (fl) =>
            `<span class="chip ${fl.severity === "high" ? "rose" : "amber"}" title="${fl.note_fa || ""}">${fl.label_fa || fl}</span>`
        )
        .join("");
    }
  }

  function renderOfflinePreview(preset) {
    const probPct = Number(preset.expected_probability) * 100;
    const riskLevel = probPct >= 70 ? "high" : probPct >= 35 ? "moderate" : "low";
    const riskFa = riskLevel === "high" ? "ریسک بالا (پیش‌محاسبه‌شده)" : riskLevel === "moderate" ? "مرزی (پیش‌محاسبه‌شده)" : "ریسک پایین (پیش‌محاسبه‌شده)";
    const labelFa = preset.expected_prediction === 1 ? "مشکوک به CKD (نتیجه ذخیره‌شده پروفایل)" : "عدم ابتلا به CKD (نتیجه ذخیره‌شده پروفایل)";
    updateGauge(probPct, riskLevel, labelFa, riskFa, 100 - probPct, 12, 24, []);
    $("#formFeedback").textContent = "برای پیش‌بینی زنده روی مقادیر دلخواه، سرور FastAPI را اجرا کنید.";
  }

  async function submitPrediction(b) {
    if (!state.apiOnline) {
      $("#formFeedback").textContent = "سرور FastAPI متصل نیست. دستور uvicorn web.app:app --reload را اجرا کنید.";
      return;
    }

    const meta = b.model_metadata;
    const payload = {};
    meta.web_form_fields.forEach((field) => {
      const el = document.getElementById(`f_${field}`);
      if (!el || el.value === "") return;
      const kind = meta.feature_metadata[field].kind;
      payload[field] = kind === "categorical" ? el.value : Number(el.value);
    });

    const btn = $("#predictBtn");
    btn.disabled = true;
    $("#formFeedback").textContent = "در حال ارزیابی توسط مدل...";
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      updateGauge(
        data.ckd_probability_pct,
        data.risk_level,
        data.label_fa,
        data.risk_level_fa,
        data.healthy_probability_pct,
        data.used_defaults_count,
        data.total_features,
        data.key_flags
      );
      $("#formFeedback").textContent = `پیش‌بینی با مدل ${data.model_name} انجام شد.`;
    } catch (err) {
      $("#formFeedback").textContent = `خطا در ارسال درخواست: ${err.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  function wireInteractions(b) {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((x) => {
          const active = x === btn;
          x.classList.toggle("active", active);
          x.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".panel").forEach((panel) => {
          panel.classList.toggle("active", panel.id === target);
        });
      });
    });

    // Ablation filter
    $("#ablationFilterBtns").addEventListener("click", (e) => {
      const btn = e.target.closest(".mini-btn");
      if (!btn) return;
      state.activeAblationFilter = btn.dataset.model;
      $("#ablationFilterBtns").querySelectorAll(".mini-btn").forEach((x) => x.classList.toggle("active", x === btn));
      renderAblationTable(b);
    });

    // Feature importance metric switcher
    $("#fiMetricBtns").addEventListener("click", (e) => {
      const btn = e.target.closest(".mini-btn");
      if (!btn) return;
      state.activeFiMetric = btn.dataset.metric;
      $("#fiMetricBtns").querySelectorAll(".mini-btn").forEach((x) => x.classList.toggle("active", x === btn));
      renderFeatureImportanceChart(b);
    });
  }

  async function init() {
    await checkApiHealth();
    try {
      const bundle = await loadBundle();
      state.bundle = bundle;
      renderHeroAndKpis(bundle);
      renderPipeline();
      renderTables(bundle);
      renderCharts(bundle);
      renderAnalyticalNotes();
      renderGallery();
      renderAudit(bundle);
      renderPredictorForm(bundle);
      wireInteractions(bundle);
    } catch (err) {
      console.error(err);
      document.body.insertAdjacentHTML(
        "afterbegin",
        `<div style="background:#fff1f2;color:#9f1239;padding:1rem;text-align:center;font-weight:700;border-bottom:1px solid #fecdd3;">
          خطا در بارگذاری داده‌های داشبورد (${err.message}). لطفاً ابتدا پایپ‌لاین پروژه را اجرا کنید.
        </div>`
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
