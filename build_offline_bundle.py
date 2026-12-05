import base64
import json
import os
import pickle
import re
import shutil

import numpy as np
import pandas as pd

from defense_qa import DEFENSE_QA
import train_models

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
DOCS_DIR = os.path.join(BASE_DIR, "docs")
MODELS_PKL_PATH = os.path.join(BASE_DIR, "artifacts", "models.pkl")
CACHE_JSON_PATH = os.path.join(BASE_DIR, "artifacts", "analytics_cache.json")
CSV_PATH = os.path.join(BASE_DIR, "data", "student_career_success_dataset.csv")
OUT_HTML_PATH = os.path.join(BASE_DIR, "Student_Career_GUI_Offline.html")


ICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="24" fill="#111827"/>
  <circle cx="100" cy="28" r="10" fill="#991b1b"/>
  <text x="64" y="81" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="54" fill="#ffffff" letter-spacing="2">SC</text>
</svg>
"""

MANIFEST_JSON = {
    "name": "Career ML Studio — Student Placement Study",
    "short_name": "Career ML",
    "description": "Interactive ML Workbench & GUI for 50,000 student career placement profiles (Offline Ready)",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#111827",
    "icons": [
        {
            "src": "./icon.svg",
            "sizes": "any",
            "type": "image/svg+xml",
            "purpose": "any maskable",
        }
    ],
}

SW_JS = """const CACHE_NAME = "career-ml-studio-v13";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./offline_bundle.js",
  "./bundle.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./fonts/inter-latin.woff2",
  "./fonts/jetbrains-mono-latin.woff2",
  "./fonts/newsreader-latin.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === "navigate") return caches.match("./index.html");
          return Response.error();
        })
      )
  );
});
"""


def main():
    if not (os.path.exists(MODELS_PKL_PATH) and os.path.exists(CACHE_JSON_PATH)):
        train_models.main()

    with open(MODELS_PKL_PATH, "rb") as f:
        bundle = pickle.load(f)
    with open(CACHE_JSON_PATH, "r", encoding="utf-8") as f:
        cache = json.load(f)

    df = pd.read_csv(CSV_PATH)
    km_scaled = bundle["km_scaler"].transform(df[bundle["feature_names"]].values)
    clusters = bundle["kmeans"].predict(km_scaled)

    majors = sorted(df["Major"].unique().tolist())
    careers = sorted(df["Career_Field"].unique().tolist())
    major_idx = {m: i for i, m in enumerate(majors)}
    career_idx = {c: i for i, c in enumerate(careers)}

    rows_compact = []
    for i, r in enumerate(df.itertuples(index=False)):
        sid_num = int(str(r.Student_ID).replace("ST", ""))
        rows_compact.append([
            sid_num,
            major_idx[r.Major],
            round(float(r.CGPA), 2),
            int(r.Internships),
            int(r.Resume_Score),
            int(r.Interview_Score),
            round(float(r.Employability_Score), 2),
            int(clusters[i]),
            career_idx[r.Career_Field],
            1 if r.Placement_Status == "Placed" else 0,
            int(r.Starting_Salary_USD),
        ])

    presets = [
        {
            "id": "preset_high",
            "title": "High-Readiness Candidate (ST000001)",
            "student_id": str(df.iloc[0]["Student_ID"]),
            "employability_score": float(df.iloc[0]["Employability_Score"]),
            "interview_score": float(df.iloc[0]["Interview_Score"]),
            "resume_score": float(df.iloc[0]["Resume_Score"]),
            "major": str(df.iloc[0]["Major"]),
            "actual_status": str(df.iloc[0]["Placement_Status"]),
            "actual_salary": int(df.iloc[0]["Starting_Salary_USD"]),
        },
        {
            "id": "preset_borderline",
            "title": "Borderline Candidate (ST000003)",
            "student_id": str(df.iloc[2]["Student_ID"]),
            "employability_score": float(df.iloc[2]["Employability_Score"]),
            "interview_score": float(df.iloc[2]["Interview_Score"]),
            "resume_score": float(df.iloc[2]["Resume_Score"]),
            "major": str(df.iloc[2]["Major"]),
            "actual_status": str(df.iloc[2]["Placement_Status"]),
            "actual_salary": int(df.iloc[2]["Starting_Salary_USD"]),
        },
        {
            "id": "preset_risk",
            "title": "Needs-Support Candidate (ST000002)",
            "student_id": str(df.iloc[1]["Student_ID"]),
            "employability_score": float(df.iloc[1]["Employability_Score"]),
            "interview_score": float(df.iloc[1]["Interview_Score"]),
            "resume_score": float(df.iloc[1]["Resume_Score"]),
            "major": str(df.iloc[1]["Major"]),
            "actual_status": str(df.iloc[1]["Placement_Status"]),
            "actual_salary": int(df.iloc[1]["Starting_Salary_USD"]),
        },
    ]

    gnb = bundle["gaussian_nb"]
    nn = bundle["nn_model"]
    nn_sc = bundle["nn_scaler"]
    lr = bundle["linear_regression"]
    km = bundle["kmeans"]
    km_sc = bundle["km_scaler"]

    offline_payload = {
        "overview": {
            "meta": cache["meta"],
            "eda": cache["eda"],
            "presets": presets,
        },
        "models": cache["models"],
        "defense": DEFENSE_QA,
        "weights": {
            "label_classes": bundle["label_classes"],
            "gnb": {
                "class_prior": [float(v) for v in gnb.class_prior_],
                "theta": [[float(x) for x in row] for row in gnb.theta_],
                "var": [[float(x) for x in row] for row in gnb.var_],
            },
            "nn": {
                "scaler_mean": [float(v) for v in nn_sc.mean_],
                "scaler_scale": [float(v) for v in nn_sc.scale_],
                "W1": np.round(nn.W1, 6).tolist(),
                "b1": np.round(nn.b1.ravel(), 6).tolist(),
                "W2": np.round(nn.W2, 6).tolist(),
                "b2": np.round(nn.b2.ravel(), 6).tolist(),
                "W3": np.round(nn.W3, 6).tolist(),
                "b3": np.round(nn.b3.ravel(), 6).tolist(),
            },
            "linear_regression": {
                "slope": float(lr.coef_[0]),
                "intercept": float(lr.intercept_),
            },
            "placed_median_salary": float(bundle["placed_median_salary"]),
            "kmeans": {
                "scaler_mean": [float(v) for v in km_sc.mean_],
                "scaler_scale": [float(v) for v in km_sc.scale_],
                "centers_scaled": km.cluster_centers_.tolist(),
                "centers_orig": km_sc.inverse_transform(km.cluster_centers_).tolist(),
                "cluster_labels": {str(k): v for k, v in bundle["cluster_labels"].items()},
            },
        },
        "students": {
            "majors": majors,
            "careers": careers,
            "rows": rows_compact,
        },
    }

    with open(os.path.join(STATIC_DIR, "index.html"), "r", encoding="utf-8") as f:
        html_src = f.read()
    with open(os.path.join(STATIC_DIR, "styles.css"), "r", encoding="utf-8") as f:
        css_src = f.read()
    with open(os.path.join(STATIC_DIR, "charts.js"), "r", encoding="utf-8") as f:
        charts_src = f.read()
    with open(os.path.join(STATIC_DIR, "stitch_views.js"), "r", encoding="utf-8") as f:
        stitch_src = f.read()
    with open(os.path.join(STATIC_DIR, "app.js"), "r", encoding="utf-8") as f:
        app_src = f.read()

    charts_inline = re.sub(r"^export\s+", "", charts_src, flags=re.MULTILINE)
    stitch_inline = re.sub(r"^export\s+", "", stitch_src, flags=re.MULTILINE)
    stitch_inline = re.sub(r'import\s*\{[\s\S]*?\}\s*from\s*["\']\.\/charts\.js["\'];\s*', "", stitch_inline, count=1)
    app_inline = re.sub(r'import\s*\{[\s\S]*?\}\s*from\s*["\']\.\/charts\.js["\'];\s*', "", app_src, count=1)
    app_inline = re.sub(r'import\s*\{[\s\S]*?\}\s*from\s*["\']\.\/stitch_views\.js["\'];\s*', "", app_inline, count=1)
    combined_js = f"(function () {{\n{charts_inline}\n{stitch_inline}\n{app_inline}\n}})();\n"

    bundle_json = json.dumps(offline_payload, separators=(",", ":")).replace("</", "<\\/")

    fonts_src_dir = os.path.join(STATIC_DIR, "fonts")
    css_single = css_src
    if os.path.isdir(fonts_src_dir):
        def _inline_font(match):
            fname = match.group(1)
            fpath = os.path.join(fonts_src_dir, fname)
            if os.path.isfile(fpath):
                with open(fpath, "rb") as ff:
                    b64 = base64.b64encode(ff.read()).decode("ascii")
                return f'url("data:font/woff2;base64,{b64}")'
            return match.group(0)
        css_single = re.sub(r'url\(["\']?\.\/fonts\/([^"\'\)]+\.woff2)["\']?\)', _inline_font, css_src)

    # 1. Single-file offline HTML bundle (zero server, works anywhere)
    html_single = html_src.replace(
        '<link rel="stylesheet" href="/styles.css" />',
        f"<style>\n{css_single}\n</style>",
    )
    inline_scripts = (
        f"<script>\nwindow.__OFFLINE_BUNDLE__ = {bundle_json};\n</script>\n"
        f"<script>\n{combined_js}</script>"
    )
    html_single = html_single.replace(
        '<script type="module" src="/app.js"></script>',
        inline_scripts,
    )
    with open(OUT_HTML_PATH, "w", encoding="utf-8") as f:
        f.write(html_single)

    # 2. GitHub Pages /docs PWA static site (responsive mobile+desktop + offline Service Worker)
    os.makedirs(DOCS_DIR, exist_ok=True)
    if os.path.isdir(fonts_src_dir):
        docs_fonts_dir = os.path.join(DOCS_DIR, "fonts")
        os.makedirs(docs_fonts_dir, exist_ok=True)
        for fname in os.listdir(fonts_src_dir):
            if fname.endswith(".woff2"):
                shutil.copy2(os.path.join(fonts_src_dir, fname), os.path.join(docs_fonts_dir, fname))
    with open(os.path.join(DOCS_DIR, "styles.css"), "w", encoding="utf-8") as f:
        f.write(css_src)
    with open(os.path.join(DOCS_DIR, "offline_bundle.js"), "w", encoding="utf-8") as f:
        f.write(f"window.__OFFLINE_BUNDLE__ = {bundle_json};\n")
    with open(os.path.join(DOCS_DIR, "bundle.js"), "w", encoding="utf-8") as f:
        f.write(combined_js)
    with open(os.path.join(DOCS_DIR, "icon.svg"), "w", encoding="utf-8") as f:
        f.write(ICON_SVG)
    with open(os.path.join(DOCS_DIR, "manifest.webmanifest"), "w", encoding="utf-8") as f:
        json.dump(MANIFEST_JSON, f, indent=2)
    with open(os.path.join(DOCS_DIR, "sw.js"), "w", encoding="utf-8") as f:
        f.write(SW_JS)

    pwa_head_links = (
        '<link rel="manifest" href="./manifest.webmanifest" />\n'
        '  <link rel="icon" href="./icon.svg" type="image/svg+xml" />\n'
        '  <link rel="apple-touch-icon" href="./icon.svg" />\n'
        '  <link rel="stylesheet" href="./styles.css" />'
    )
    pwa_scripts = (
        '<script src="./offline_bundle.js"></script>\n'
        '  <script src="./bundle.js"></script>\n'
        '  <script>\n'
        '    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {\n'
        '      window.addEventListener("load", function () {\n'
        '        navigator.serviceWorker.register("./sw.js").catch(function () {});\n'
        '      });\n'
        '    }\n'
        '  </script>'
    )
    html_docs = html_src.replace('<link rel="stylesheet" href="/styles.css" />', pwa_head_links)
    html_docs = html_docs.replace('<script type="module" src="/app.js"></script>', pwa_scripts)
    with open(os.path.join(DOCS_DIR, "index.html"), "w", encoding="utf-8") as f:
        f.write(html_docs)

    size_mb = os.path.getsize(OUT_HTML_PATH) / (1024 * 1024)
    print(f"Generated standalone offline bundle: {OUT_HTML_PATH} ({size_mb:.2f} MB)")
    print(f"Generated GitHub Pages PWA bundle in: {DOCS_DIR}")


if __name__ == "__main__":
    main()
