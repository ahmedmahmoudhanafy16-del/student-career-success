# Student Career Success — ML Placement & Salary Analytics Workbench

An end-to-end Machine Learning project and interactive Web GUI analyzing **50,000 student academic & skill profiles** (`29` attributes) to predict pre-graduation job placement, estimate starting salary, and segment readiness cohorts with zero data leakage.

- **Live Interactive Web GUI (Desktop, Android, iPhone, Tablet + Offline PWA):**  
  **[https://ahmedmahmoudhanafy16-del.github.io/student-career-success/](https://ahmedmahmoudhanafy16-del.github.io/student-career-success/)**
- **100% Zero-Server Single-File Offline Version:**  
  Download [`Student_Career_GUI_Offline.html`](./Student_Career_GUI_Offline.html) (`2.29 MB`) and double-click it in any browser—works completely offline with all 50,000 rows and all 5 models embedded.

---

## Project Highlights & Methodology

1. **Data Quality & Leakage Prevention (`50,000 × 29`):**
   - Verified `0` missing values and `0` duplicate rows across [`data/student_career_success_dataset.csv`](./data/student_career_success_dataset.csv).
   - Identified and dropped `Student_ID` plus 4 post-placement outcome columns (`Company_Tier`, `Career_Field`, `Placement_Mode`, `Starting_Salary_USD`)—retaining `Starting_Salary_USD` (`r = 0.9499` because unplaced graduates earn `$0`) artificially inflates accuracy to `100.00%` via target leakage.
2. **Exploratory Analysis, Outliers & Statistical Feature Selection:**
   - **Correlation Analysis:** Full `15 × 15` numeric correlation matrix and target correlation ranking (`Employability_Score` `r = 0.4727`, `Interview_Score` `r = 0.4024`).
   - **Chi-Square ($\chi^2$) & ANOVA F-Test:** Categorical independence tests confirm `English_Proficiency` ($\chi^2 = 4,301.39$), `Academic_Performance` ($\chi^2 = 2,709.17$), and `Major` ($\chi^2 = 2,130.20$) strongly associate with placement ($p < 0.001$), while `Gender` ($p = 0.90$) and `LinkedIn_Profile` ($p = 0.62$) show no link.
   - **Outlier Audit:** Inspected `Certifications` Boxplot (`IQR` upper bound `6`, `29` high-achiever rows retained) and audited IQR bounds across all 15 numeric columns.
   - **2-Feature Parsimony:** Training on `['Employability_Score', 'Interview_Score']` achieved **`81.51%`** test accuracy—matching or outperforming all 23 pre-placement features (`35` one-hot columns: `81.47%–81.49%`).
3. **Models & Test Set Evaluation (`80/20` Split · `10,000` Test Students):**

| Model | Purpose | Test Metric(s) |
|---|---|---|
| **Decision Tree (`max_depth=3`)** | Interpretable placement rules | **81.51% Accuracy** · `0.8059` ROC-AUC |
| **Neural Network (`2→16→8→2` MLP, ReLU, Adam)** | Smooth non-linear boundary | **81.19%–81.21% Accuracy** · `0.8049` ROC-AUC |
| **Gaussian Naive Bayes** | Probabilistic baseline (`47%` Class-0 Recall) | **80.00% Accuracy** · `0.7991` ROC-AUC · `0.69` Macro F1 |
| **Linear Regression (`Placed` only, `n=39,040`)** | Starting salary vs. `Resume_Score` | Slope `+$980.89/pt` · `R² = 0.1260` · `MAE = $10,688` · `RMSE = $12,622` |
| **K-Means Clustering (`K=2`, `StandardScaler`)** | Unsupervised cohort discovery | Silhouette **`0.5044`** · Cluster 0: **90.85%** placed vs. Cluster 1: **57.71%** |

---

## Repository Contents

- [`student_career_success_dataset_fixed.ipynb`](./student_career_success_dataset_fixed.ipynb) — Original exploratory and modeling Jupyter notebook.
- [`data/student_career_success_dataset.csv`](./data/student_career_success_dataset.csv) — Full 50,000-row dataset.
- [`docs/`](./docs/) — GitHub Pages PWA static deployment (responsive Mobile/Tablet/Desktop UI + Service Worker offline caching).
- [`Student_Career_GUI_Offline.html`](./Student_Career_GUI_Offline.html) — Self-contained single-file offline GUI bundle.
- [`train_models.py`](./train_models.py) & [`models_core.py`](./models_core.py) — Reproducible training pipeline generating [`artifacts/models.pkl`](./artifacts/models.pkl) and [`artifacts/analytics_cache.json`](./artifacts/analytics_cache.json).
- [`server.py`](./server.py) & [`launch_gui.bat`](./launch_gui.bat) — Local Python HTTP server (`127.0.0.1:8050`) serving the live `models.pkl` backend and static UI.
- [`build_offline_bundle.py`](./build_offline_bundle.py) — Compiles the single-file offline bundle and GitHub Pages PWA assets.

---

## Running Locally (Python Server)

```powershell
python train_models.py
python server.py --port 8050 --open
```

Or double-click `launch_gui.bat` (Windows) or open `Student_Career_GUI_Offline.html` directly without Python.
