import json
import os
import pickle
import time

import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_selection import f_classif
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    mean_absolute_error,
    r2_score,
    roc_auc_score,
    root_mean_squared_error,
    silhouette_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

from models_core import NumpyMLP

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "data", "student_career_success_dataset.csv")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
MODELS_PKL_PATH = os.path.join(ARTIFACTS_DIR, "models.pkl")
CACHE_JSON_PATH = os.path.join(ARTIFACTS_DIR, "analytics_cache.json")


def export_tree_structure(dt, feature_names):
    tree = dt.tree_
    nodes = []
    for node_id in range(tree.node_count):
        left = int(tree.children_left[node_id])
        right = int(tree.children_right[node_id])
        is_leaf = left == right
        raw_vals = tree.value[node_id][0].tolist()
        n_samples = int(tree.n_node_samples[node_id])
        val_sum = float(sum(raw_vals))
        if val_sum <= 1.001 and n_samples > 1:
            counts_int = [int(round(c * n_samples)) for c in raw_vals]
            prob_placed = round(float(raw_vals[1]), 4)
        else:
            counts_int = [int(round(c)) for c in raw_vals]
            prob_placed = round(float(raw_vals[1] / val_sum), 4) if val_sum > 0 else 0.0
        pred_class = int(np.argmax(raw_vals))
        nodes.append({
            "id": int(node_id),
            "is_leaf": is_leaf,
            "feature": None if is_leaf else feature_names[int(tree.feature[node_id])],
            "threshold": None if is_leaf else round(float(tree.threshold[node_id]), 3),
            "gini": round(float(tree.impurity[node_id]), 3),
            "samples": n_samples,
            "counts": counts_int,
            "pred_class": pred_class,
            "prob_placed": prob_placed,
            "left": None if is_leaf else left,
            "right": None if is_leaf else right,
        })
    return nodes


def build_feature_audit(df, corr_map):
    leaked_cols = {
        "Company_Tier": "Only determined after job placement; not available when predicting future placement.",
        "Career_Field": "Equals 'Not Placed' for all unplaced students — directly encodes the target label.",
        "Placement_Mode": "Equals 'Not Applicable' for all unplaced students — post-placement outcome.",
        "Starting_Salary_USD": "Equals $0 for all unplaced students (r = 0.9499 with Placement_Status) — severe target leakage.",
    }
    selected_cols = {
        "Employability_Score": "Top non-leaking predictor (r = 0.4727); summarizes academic, technical, and resume readiness.",
        "Interview_Score": "Strong pre-placement interview signal (r = 0.4024); complements Employability_Score in 2D boundary.",
    }
    regression_cols = {
        "Resume_Score": "Selected feature for Starting_Salary_USD linear regression among placed students (r = 0.4252 with placement).",
    }

    rows = []
    for col in df.columns:
        s = df[col]
        is_num = pd.api.types.is_numeric_dtype(s)
        if col == "Student_ID":
            role = "Dropped (Identifier)"
            reason = "Unique row identifier (ST000001..ST050000); has zero predictive generalization."
        elif col == "Placement_Status":
            role = "Target (Classification)"
            reason = "Binary outcome encoded via LabelEncoder: 0 = Not Placed (10,960), 1 = Placed (39,040)."
        elif col in leaked_cols:
            role = "Dropped (Data Leakage)"
            reason = leaked_cols[col]
        elif col in selected_cols:
            role = "Selected (Classification & K-Means)"
            reason = selected_cols[col]
        elif col in regression_cols:
            role = "Selected (Salary Regression)"
            reason = regression_cols[col]
        else:
            role = "Retained Pre-Placement Feature (EDA)"
            reason = "Audited via EDA and correlation heatmap; correlates strongly with Employability_Score or shows lower direct correlation."

        if is_num:
            summary = f"{s.min():.2f} to {s.max():.2f} (mean {s.mean():.2f})" if s.dtype == float else f"{int(s.min())} to {int(s.max())} (mean {s.mean():.2f})"
        else:
            summary = f"{int(s.nunique())} categories (top: {s.value_counts().index[0]})"

        rows.append({
            "column": col,
            "dtype": str(s.dtype),
            "nulls": int(s.isnull().sum()),
            "unique": int(s.nunique()),
            "summary": summary,
            "corr_placement": round(float(corr_map[col]), 4) if col in corr_map else None,
            "role": role,
            "reason": reason,
        })
    return rows


def main():
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    t0 = time.time()
    df = pd.read_csv(CSV_PATH)

    # Encode target
    le = LabelEncoder()
    y_all = le.fit_transform(df["Placement_Status"])  # 0 = Not Placed, 1 = Placed

    df_num = df.copy()
    df_num["Placement_Num"] = y_all
    corr_series = df_num.corr(numeric_only=True)["Placement_Num"]
    corr_map = {k: float(v) for k, v in corr_series.items() if k != "Placement_Num"}

    # Correlations without leaked Starting_Salary_USD (matching Cell 14)
    corr_clean = [
        {"feature": k, "corr": round(v, 4)}
        for k, v in sorted(corr_map.items(), key=lambda item: item[1], reverse=True)
        if k != "Starting_Salary_USD"
    ]

    # Full 15x15 pre-placement numeric correlation matrix (matching Cell 13)
    clean_num_cols = [c for c in df.select_dtypes(include=[np.number]).columns if c != "Starting_Salary_USD"]
    full_corr_df = df[clean_num_cols].corr().round(2)
    corr_matrix = {
        "labels": clean_num_cols,
        "values": full_corr_df.values.tolist(),
    }

    # Chi-Square independence test on all 8 pre-placement categorical features
    cat_cols = [
        "Gender",
        "University_Year",
        "Major",
        "Academic_Performance",
        "GitHub_Profile",
        "Leadership_Experience",
        "LinkedIn_Profile",
        "English_Proficiency",
    ]
    chi_square = []
    for c in cat_cols:
        ct = pd.crosstab(df[c], df["Placement_Status"])
        chi_val, p_val, dof, _ = chi2_contingency(ct)
        chi_square.append({
            "feature": c,
            "chi2": round(float(chi_val), 2),
            "dof": int(dof),
            "p_value": f"{p_val:.2e}" if p_val > 0 else "< 1e-300",
            "significant": bool(p_val < 0.05),
        })
    chi_square.sort(key=lambda x: x["chi2"], reverse=True)

    # ANOVA F-score on numeric features
    f_scores, f_pvals = f_classif(df[clean_num_cols], y_all)
    anova_f = []
    for c, fv, pv in sorted(zip(clean_num_cols, f_scores, f_pvals), key=lambda x: x[1], reverse=True):
        anova_f.append({
            "feature": c,
            "f_score": round(float(fv), 2),
            "p_value": f"{pv:.2e}" if pv > 0 else "< 1e-300",
        })

    # Full IQR outlier audit across all 15 numeric columns
    iqr_summary = []
    for c in clean_num_cols:
        s = df[c]
        q1_c = float(s.quantile(0.25))
        q3_c = float(s.quantile(0.75))
        iqr_c = q3_c - q1_c
        lo_c = q1_c - 1.5 * iqr_c
        hi_c = q3_c + 1.5 * iqr_c
        out_c = int(((s < lo_c) | (s > hi_c)).sum())
        iqr_summary.append({
            "feature": c,
            "q1": round(q1_c, 2),
            "median": round(float(s.median()), 2),
            "q3": round(q3_c, 2),
            "lower": round(lo_c, 2),
            "upper": round(hi_c, 2),
            "outliers": out_c,
            "pct": round(out_c / len(df) * 100, 2),
        })

    # Certifications outlier inspection (Cells 10-12)
    certs = df["Certifications"]
    q1 = float(certs.quantile(0.25))
    med = float(certs.median())
    q3 = float(certs.quantile(0.75))
    iqr = q3 - q1
    upper_whisker = q3 + 1.5 * iqr
    outlier_df = df[(certs > upper_whisker) | (certs < 0)]
    cert_dist = certs.value_counts().sort_index()

    # Career fields (Cells 4 & 5)
    cf_grp = (
        df.groupby("Career_Field")
        .agg(
            count=("Student_ID", "count"),
            avg_salary=("Starting_Salary_USD", "mean"),
            median_salary=("Starting_Salary_USD", "median"),
        )
        .reset_index()
        .sort_values("count", ascending=False)
    )
    career_fields = [
        {
            "field": r["Career_Field"],
            "count": int(r["count"]),
            "avg_salary": round(float(r["avg_salary"]), 2),
            "median_salary": round(float(r["median_salary"]), 2),
        }
        for _, r in cf_grp.iterrows()
    ]

    # Majors breakdown
    df_tmp = df.copy()
    df_tmp["Placed_Bin"] = y_all
    maj_grp = (
        df_tmp.groupby("Major")
        .agg(
            count=("Student_ID", "count"),
            placed_rate=("Placed_Bin", "mean"),
            avg_cgpa=("CGPA", "mean"),
            avg_emp=("Employability_Score", "mean"),
            avg_interview=("Interview_Score", "mean"),
            avg_salary=("Starting_Salary_USD", "mean"),
        )
        .reset_index()
        .sort_values("placed_rate", ascending=False)
    )
    majors = [
        {
            "major": r["Major"],
            "count": int(r["count"]),
            "placed_rate": round(float(r["placed_rate"]) * 100, 2),
            "avg_cgpa": round(float(r["avg_cgpa"]), 2),
            "avg_emp": round(float(r["avg_emp"]), 2),
            "avg_interview": round(float(r["avg_interview"]), 2),
            "avg_salary": round(float(r["avg_salary"]), 2),
        }
        for _, r in maj_grp.iterrows()
    ]

    placement_modes = [
        {"mode": str(k), "count": int(v)}
        for k, v in df["Placement_Mode"].value_counts().items()
    ]
    company_tiers = [
        {"tier": str(k), "count": int(v)}
        for k, v in df["Company_Tier"].value_counts().items()
    ]

    # Train/Test Split (Cell 15 & 18)
    selected_features = ["Employability_Score", "Interview_Score"]
    X = df[selected_features].values
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_all, test_size=0.2, random_state=42
    )

    # 1. Decision Tree (max_depth=3)
    dtc = DecisionTreeClassifier(max_depth=3, random_state=42)
    dtc.fit(X_train, y_train)
    y_pred_dt = dtc.predict(X_test)
    dt_roc_auc = float(roc_auc_score(y_test, dtc.predict_proba(X_test)[:, 1]))
    dt_rep = classification_report(y_test, y_pred_dt, output_dict=True)
    dt_cm = confusion_matrix(y_test, y_pred_dt).tolist()

    # 2. Gaussian Naive Bayes
    gnb = GaussianNB()
    gnb.fit(X_train, y_train)
    y_pred_nb = gnb.predict(X_test)
    nb_roc_auc = float(roc_auc_score(y_test, gnb.predict_proba(X_test)[:, 1]))
    nb_rep = classification_report(y_test, y_pred_nb, output_dict=True)
    nb_cm = confusion_matrix(y_test, y_pred_nb).tolist()

    # 3. Neural Network (2 -> 16 -> 8 -> 2, StandardScaler, Adam lr=0.001, 5 epochs)
    nn_scaler = StandardScaler()
    X_tr_s = nn_scaler.fit_transform(X_train)
    X_te_s = nn_scaler.transform(X_test)
    nn_model = NumpyMLP(in_features=2, h1=16, h2=8, out_features=2, seed=42)
    nn_history = nn_model.fit(X_tr_s, y_train, X_te_s, y_test, epochs=5, batch_size=64, lr=0.001, seed=42)
    y_pred_nn = nn_model.predict(X_te_s)
    nn_roc_auc = float(roc_auc_score(y_test, nn_model.predict_proba(X_te_s)[:, 1]))
    nn_rep = classification_report(y_test, y_pred_nn, output_dict=True)
    nn_cm = confusion_matrix(y_test, y_pred_nn).tolist()

    # Reference benchmarks (Cell 0 imports & Full-Feature / Leakage Validation)
    lr_2 = LogisticRegression(random_state=42).fit(X_tr_s, y_train)
    acc_lr_2 = float(accuracy_score(y_test, lr_2.predict(X_te_s)))

    X_all_clean = df.drop(["Student_ID", "Placement_Status", "Company_Tier", "Career_Field", "Placement_Mode", "Starting_Salary_USD"], axis=1)
    X_all_enc = pd.get_dummies(X_all_clean, drop_first=True)
    Xtr_a, Xte_a, ytr_a, yte_a = train_test_split(X_all_enc, y_all, test_size=0.2, random_state=42)
    acc_dt3_all = float(accuracy_score(yte_a, DecisionTreeClassifier(max_depth=3, random_state=42).fit(Xtr_a, ytr_a).predict(Xte_a)))
    acc_dt6_all = float(accuracy_score(yte_a, DecisionTreeClassifier(max_depth=6, random_state=42).fit(Xtr_a, ytr_a).predict(Xte_a)))
    acc_rf8_all = float(accuracy_score(yte_a, RandomForestClassifier(n_estimators=60, max_depth=8, random_state=42).fit(Xtr_a, ytr_a).predict(Xte_a)))

    X_leak = df[["Employability_Score", "Interview_Score", "Starting_Salary_USD"]]
    Xtr_l, Xte_l, ytr_l, yte_l = train_test_split(X_leak, y_all, test_size=0.2, random_state=42)
    acc_leak = float(accuracy_score(yte_l, DecisionTreeClassifier(max_depth=3, random_state=42).fit(Xtr_l, ytr_l).predict(Xte_l)))

    # 4. Linear Regression (Cell 19 - Placed students only)
    placed_df = df[y_all == 1].copy()
    X_sal = placed_df[["Resume_Score"]].values
    y_sal = placed_df["Starting_Salary_USD"].values
    Xs_tr, Xs_te, ys_tr, ys_te = train_test_split(X_sal, y_sal, test_size=0.2, random_state=42)
    lin_reg = LinearRegression()
    lin_reg.fit(Xs_tr, ys_tr)
    ys_pred = lin_reg.predict(Xs_te)
    sal_r2 = float(r2_score(ys_te, ys_pred))
    sal_mae = float(mean_absolute_error(ys_te, ys_pred))
    sal_rmse = float(root_mean_squared_error(ys_te, ys_pred))

    # Multi-feature salary reference
    Xm_tr, Xm_te, ym_tr, ym_te = train_test_split(
        placed_df[["Resume_Score", "Employability_Score", "Interview_Score", "Internships", "Programming_Skill", "CGPA"]].values,
        y_sal,
        test_size=0.2,
        random_state=42,
    )
    mreg = LinearRegression().fit(Xm_tr, ym_tr)
    sal_multi_r2 = float(r2_score(ym_te, mreg.predict(Xm_te)))
    sal_multi_mae = float(mean_absolute_error(ym_te, mreg.predict(Xm_te)))

    # Regression scatter sample (600 test points)
    rng = np.random.default_rng(42)
    sal_idx = rng.choice(len(Xs_te), size=min(600, len(Xs_te)), replace=False)
    sal_scatter = [
        {"resume": int(Xs_te[i, 0]), "salary": int(ys_te[i])}
        for i in sal_idx
    ]

    # 5. K-Means Clustering (Cell 20)
    km_scaler = StandardScaler()
    X_km_scaled = km_scaler.fit_transform(df[selected_features].values)
    wcss = []
    for k in range(1, 11):
        km_k = KMeans(n_clusters=k, random_state=42, n_init=10)
        km_k.fit(X_km_scaled)
        wcss.append({"k": k, "wcss": round(float(km_k.inertia_), 2)})

    kmeans = KMeans(n_clusters=2, random_state=42, n_init=10)
    clusters = kmeans.fit_predict(X_km_scaled)
    km_silhouette = float(silhouette_score(X_km_scaled, clusters, sample_size=10000, random_state=42))
    centers = km_scaler.inverse_transform(kmeans.cluster_centers_)
    cluster_stats = []
    for cid in [0, 1]:
        mask = clusters == cid
        cluster_stats.append({
            "cluster": cid,
            "label": "High-Readiness Cohort" if centers[cid][0] > 200 else "Support-Needed Cohort",
            "count": int(mask.sum()),
            "pct": round(float(mask.mean()) * 100, 2),
            "center_emp": round(float(centers[cid][0]), 2),
            "center_int": round(float(centers[cid][1]), 2),
            "placed_rate": round(float(y_all[mask].mean()) * 100, 2),
            "avg_salary": round(float(df.loc[mask, "Starting_Salary_USD"].mean()), 2),
        })

    # Describe summary stats (Cell 9)
    describe_cols = [
        "Age",
        "Attendance_Percentage",
        "Study_Hours_Per_Week",
        "CGPA",
        "Certifications",
        "Projects_Completed",
        "Internships",
        "Employability_Score",
        "Interview_Score",
        "Resume_Score",
        "Starting_Salary_USD",
    ]
    describe_stats = []
    for c in describe_cols:
        s = df[c]
        describe_stats.append({
            "feature": c,
            "count": int(s.count()),
            "mean": round(float(s.mean()), 2),
            "std": round(float(s.std()), 2),
            "min": round(float(s.min()), 2),
            "q25": round(float(s.quantile(0.25)), 2),
            "median": round(float(s.median()), 2),
            "q75": round(float(s.quantile(0.75)), 2),
            "max": round(float(s.max()), 2),
        })

    # Dtypes summary (Cells 3 & 8)
    int_cols = [c for c in df.columns if pd.api.types.is_integer_dtype(df[c])]
    float_cols = [c for c in df.columns if pd.api.types.is_float_dtype(df[c])]
    cat_cols_all = [c for c in df.columns if c not in int_cols and c not in float_cols]
    dtypes_summary = {
        "total_cols": int(df.shape[1]),
        "int_count": len(int_cols),
        "float_count": len(float_cols),
        "cat_count": len(cat_cols_all),
        "int_cols": int_cols,
        "float_cols": float_cols,
        "cat_cols": cat_cols_all,
    }

    # Real K-Means Peer Readiness Advising Cohort Summary
    high_cid = 0 if centers[0][0] > 200 else 1
    low_cid = 1 - high_cid
    df_cohort = df.copy()
    df_cohort["Cluster"] = clusters
    df_cohort["Placed_Bin"] = y_all

    high_placed_df = df_cohort[(df_cohort["Cluster"] == high_cid) & (df_cohort["Placed_Bin"] == 1)]
    support_df = df_cohort[df_cohort["Cluster"] == low_cid]

    major_gaps = []
    for maj_name, grp in df_cohort.groupby("Major"):
        g_hi = grp[grp["Cluster"] == high_cid]
        g_lo = grp[grp["Cluster"] == low_cid]
        hi_rate = float(g_hi["Placed_Bin"].mean() * 100) if len(g_hi) else 0.0
        lo_rate = float(g_lo["Placed_Bin"].mean() * 100) if len(g_lo) else 0.0
        major_gaps.append({
            "major": str(maj_name),
            "high_count": int(len(g_hi)),
            "support_count": int(len(g_lo)),
            "high_placed_rate": round(hi_rate, 2),
            "support_placed_rate": round(lo_rate, 2),
            "rate_gap": round(hi_rate - lo_rate, 2),
            "avg_emp_gap": round(float(g_hi["Employability_Score"].mean() - g_lo["Employability_Score"].mean()), 2),
            "avg_int_gap": round(float(g_hi["Interview_Score"].mean() - g_lo["Interview_Score"].mean()), 2),
        })
    major_gaps.sort(key=lambda x: x["rate_gap"], reverse=True)

    peer_profiles = []
    for maj_name in sorted(df["Major"].unique()):
        sub = high_placed_df[high_placed_df["Major"] == maj_name].sort_values(
            ["Employability_Score", "Interview_Score", "CGPA"], ascending=False
        ).head(2)
        for _, r in sub.iterrows():
            gap_focus = "Interview & Mock Practice" if r["Interview_Score"] >= 88 else "Employability & Portfolio"
            peer_profiles.append({
                "student_id": str(r["Student_ID"]),
                "major": str(r["Major"]),
                "cgpa": round(float(r["CGPA"]), 2),
                "employability": round(float(r["Employability_Score"]), 2),
                "interview": int(r["Interview_Score"]),
                "resume": int(r["Resume_Score"]),
                "career_field": str(r["Career_Field"]),
                "salary": int(r["Starting_Salary_USD"]),
                "cluster": int(r["Cluster"]),
                "focus": gap_focus,
            })

    mentee_ids = ["ST000003", "ST000002"]
    extra_mentees = support_df.loc[~support_df["Student_ID"].isin(mentee_ids)].head(4)["Student_ID"].tolist()
    mentee_df = df_cohort[df_cohort["Student_ID"].isin(mentee_ids + extra_mentees)]
    mentee_examples = [
        {
            "student_id": str(r["Student_ID"]),
            "major": str(r["Major"]),
            "cgpa": round(float(r["CGPA"]), 2),
            "employability": round(float(r["Employability_Score"]), 2),
            "interview": int(r["Interview_Score"]),
            "resume": int(r["Resume_Score"]),
            "status": str(r["Placement_Status"]),
            "cluster": int(r["Cluster"]),
        }
        for _, r in mentee_df.iterrows()
    ]

    mentorship_cohort = {
        "high_cluster_id": int(high_cid),
        "support_cluster_id": int(low_cid),
        "high_cluster_placed_rate": round(float(df_cohort.loc[df_cohort["Cluster"] == high_cid, "Placed_Bin"].mean() * 100), 2),
        "support_cluster_placed_rate": round(float(support_df["Placed_Bin"].mean() * 100), 2),
        "high_placed_count": int(len(high_placed_df)),
        "support_cohort_count": int(len(support_df)),
        "high_center_emp": round(float(centers[high_cid][0]), 2),
        "high_center_int": round(float(centers[high_cid][1]), 2),
        "support_center_emp": round(float(centers[low_cid][0]), 2),
        "support_center_int": round(float(centers[low_cid][1]), 2),
        "major_gaps": major_gaps,
        "peer_profiles": peer_profiles,
        "mentee_examples": mentee_examples,
    }

    # Precompute 2D decision boundary grids (44 x 44) across Emp [80..280], Int [15..100]
    emp_grid = np.linspace(80, 280, 44)
    int_grid = np.linspace(15, 100, 44)
    ee, ii = np.meshgrid(emp_grid, int_grid)
    grid_pts = np.column_stack([ee.ravel(), ii.ravel()])
    grid_scaled = nn_scaler.transform(grid_pts)

    dt_grid = dtc.predict_proba(grid_pts)[:, 1].reshape(44, 44)
    nb_grid = gnb.predict_proba(grid_pts)[:, 1].reshape(44, 44)
    nn_grid = nn_model.predict_proba(grid_scaled)[:, 1].reshape(44, 44)

    # Stratified sample of 1,000 real test students for 2D scatter plots (Decision Boundaries & K-Means)
    test_idx = rng.choice(len(X_test), size=1000, replace=False)
    sample_2d = []
    X_test_km_scaled = km_scaler.transform(X_test)
    test_clusters = kmeans.predict(X_test_km_scaled)
    for i in test_idx:
        sample_2d.append({
            "emp": round(float(X_test[i, 0]), 2),
            "int": int(X_test[i, 1]),
            "placed": int(y_test[i]),
            "cluster": int(test_clusters[i]),
        })

    # Pickle models for GUI inference (matching `import pickle # for GUI`)
    bundle = {
        "feature_names": selected_features,
        "label_classes": le.classes_.tolist(),
        "decision_tree": dtc,
        "gaussian_nb": gnb,
        "nn_scaler": nn_scaler,
        "nn_model": nn_model,
        "linear_regression": lin_reg,
        "km_scaler": km_scaler,
        "kmeans": kmeans,
        "placed_median_salary": float(placed_df["Starting_Salary_USD"].median()),
        "placed_mean_salary": float(placed_df["Starting_Salary_USD"].mean()),
        "cluster_labels": {c["cluster"]: c["label"] for c in cluster_stats},
    }
    with open(MODELS_PKL_PATH, "wb") as f:
        pickle.dump(bundle, f)

    def format_report(rep):
        return {
            "accuracy": round(float(rep["accuracy"]), 4),
            "not_placed": {
                "precision": round(float(rep["0"]["precision"]), 2),
                "recall": round(float(rep["0"]["recall"]), 2),
                "f1": round(float(rep["0"]["f1-score"]), 2),
                "support": int(rep["0"]["support"]),
            },
            "placed": {
                "precision": round(float(rep["1"]["precision"]), 2),
                "recall": round(float(rep["1"]["recall"]), 2),
                "f1": round(float(rep["1"]["f1-score"]), 2),
                "support": int(rep["1"]["support"]),
            },
            "macro_f1": round(float(rep["macro avg"]["f1-score"]), 2),
            "weighted_f1": round(float(rep["weighted avg"]["f1-score"]), 2),
        }

    cache = {
        "meta": {
            "dataset_name": "student_career_success_dataset.csv",
            "rows": int(len(df)),
            "columns": int(df.shape[1]),
            "missing_values": int(df.isnull().sum().sum()),
            "duplicate_rows": int(df.duplicated().sum()),
            "placed_count": int((y_all == 1).sum()),
            "not_placed_count": int((y_all == 0).sum()),
            "placed_pct": round(float((y_all == 1).mean()) * 100, 2),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "test_placed": int((y_test == 1).sum()),
            "test_not_placed": int((y_test == 0).sum()),
            "placed_median_salary": int(placed_df["Starting_Salary_USD"].median()),
            "placed_mean_salary": round(float(placed_df["Starting_Salary_USD"].mean()), 2),
            "overall_mean_salary": round(float(df["Starting_Salary_USD"].mean()), 2),
            "build_seconds": round(time.time() - t0, 2),
        },
        "eda": {
            "correlations_clean": corr_clean,
            "corr_matrix": corr_matrix,
            "chi_square": chi_square,
            "anova_f": anova_f,
            "iqr_summary": iqr_summary,
            "leakage_salary_corr": round(float(corr_map["Starting_Salary_USD"]), 4),
            "feature_audit": build_feature_audit(df, corr_map),
            "career_fields": career_fields,
            "majors": majors,
            "placement_modes": placement_modes,
            "company_tiers": company_tiers,
            "describe_stats": describe_stats,
            "dtypes_summary": dtypes_summary,
            "mentorship_cohort": mentorship_cohort,
            "certifications_audit": {
                "min": int(certs.min()),
                "q1": q1,
                "median": med,
                "q3": q3,
                "upper_whisker": upper_whisker,
                "max": int(certs.max()),
                "mean": round(float(certs.mean()), 2),
                "std": round(float(certs.std()), 2),
                "outlier_count": int(len(outlier_df)),
                "distribution": [{"certs": int(k), "count": int(v)} for k, v in cert_dist.items()],
                "sample_outliers": outlier_df[["Student_ID", "Major", "Certifications", "Placement_Status", "Starting_Salary_USD"]].head(10).to_dict(orient="records"),
            },
        },
        "models": {
            "classification": {
                "decision_tree": {
                    "name": "Decision Tree Classifier",
                    "params": "max_depth=3, criterion='gini', split=80/20 (random_state=42)",
                    "requires_scaling": False,
                    "roc_auc": round(dt_roc_auc, 4),
                    "metrics": format_report(dt_rep),
                    "confusion_matrix": dt_cm,
                    "tree_nodes": export_tree_structure(dtc, selected_features),
                },
                "neural_network": {
                    "name": "Neural Network (MLP 2->16->8->2)",
                    "params": "Linear(2,16)+ReLU -> Linear(16,8)+ReLU -> Linear(8,2), Adam(lr=0.001), batch=64, epochs=5, StandardScaler",
                    "requires_scaling": True,
                    "roc_auc": round(nn_roc_auc, 4),
                    "metrics": format_report(nn_rep),
                    "confusion_matrix": nn_cm,
                    "epochs": nn_history,
                    "notebook_pytorch_test_acc": 0.8121,
                    "notebook_pytorch_best_acc": 0.8125,
                },
                "gaussian_nb": {
                    "name": "Gaussian Naive Bayes",
                    "params": "GaussianNB(), 2 features, split=80/20 (random_state=42)",
                    "requires_scaling": False,
                    "roc_auc": round(nb_roc_auc, 4),
                    "metrics": format_report(nb_rep),
                    "confusion_matrix": nb_cm,
                    "class_priors": [round(float(p), 4) for p in gnb.class_prior_],
                    "theta": [[round(float(v), 2) for v in row] for row in gnb.theta_],
                    "std": [[round(float(np.sqrt(v)), 2) for v in row] for row in gnb.var_],
                },
                "experiments": {
                    "logreg_2feat_acc": round(acc_lr_2, 4),
                    "dt_depth3_all23_acc": round(acc_dt3_all, 4),
                    "dt_depth6_all23_acc": round(acc_dt6_all, 4),
                    "rf_depth8_all23_acc": round(acc_rf8_all, 4),
                    "dt_leakage_acc": round(acc_leak, 4),
                },
            },
            "linear_regression": {
                "name": "Linear Regression (Salary)",
                "scope": "Placed Students Only (Placement_Status == 1, n = 39,040)",
                "feature": "Resume_Score",
                "target": "Starting_Salary_USD",
                "slope": round(float(lin_reg.coef_[0]), 2),
                "intercept": round(float(lin_reg.intercept_), 2),
                "r2": round(sal_r2, 4),
                "mae": round(sal_mae, 2),
                "rmse": round(sal_rmse, 2),
                "multi_feature_r2": round(sal_multi_r2, 4),
                "multi_feature_mae": round(sal_multi_mae, 2),
                "scatter_sample": sal_scatter,
                "line_points": [
                    {"resume": 45, "salary": round(float(lin_reg.predict([[45]])[0]), 2)},
                    {"resume": 100, "salary": round(float(lin_reg.predict([[100]])[0]), 2)},
                ],
            },
            "kmeans": {
                "name": "K-Means Clustering",
                "k": 2,
                "features": selected_features,
                "requires_scaling": True,
                "silhouette": round(km_silhouette, 4),
                "elbow": wcss,
                "clusters": cluster_stats,
            },
            "boundary_grid": {
                "emp_values": [round(float(v), 2) for v in emp_grid],
                "int_values": [round(float(v), 2) for v in int_grid],
                "decision_tree": np.round(dt_grid, 3).tolist(),
                "gaussian_nb": np.round(nb_grid, 3).tolist(),
                "neural_network": np.round(nn_grid, 3).tolist(),
            },
            "sample_2d": sample_2d,
        },
    }

    with open(CACHE_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(cache, f)

    print(f"Saved {MODELS_PKL_PATH} and {CACHE_JSON_PATH} in {cache['meta']['build_seconds']}s")
    print("DT acc:", cache["models"]["classification"]["decision_tree"]["metrics"]["accuracy"])
    print("NN acc:", cache["models"]["classification"]["neural_network"]["metrics"]["accuracy"])
    print("NB acc:", cache["models"]["classification"]["gaussian_nb"]["metrics"]["accuracy"])
    print("LR R2:", cache["models"]["linear_regression"]["r2"])


if __name__ == "__main__":
    main()
