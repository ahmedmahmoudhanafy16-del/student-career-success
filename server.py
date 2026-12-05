import argparse
import json
import mimetypes
import os
import pickle
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

import numpy as np
import pandas as pd

from defense_qa import DEFENSE_QA
import train_models

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
MODELS_PKL_PATH = os.path.join(ARTIFACTS_DIR, "models.pkl")
CACHE_JSON_PATH = os.path.join(ARTIFACTS_DIR, "analytics_cache.json")
CSV_PATH = os.path.join(BASE_DIR, "data", "student_career_success_dataset.csv")


class AppState:
    def __init__(self):
        if not (os.path.exists(MODELS_PKL_PATH) and os.path.exists(CACHE_JSON_PATH)):
            print("Artifacts not found; running train_models.py...")
            train_models.main()

        with open(MODELS_PKL_PATH, "rb") as f:
            self.bundle = pickle.load(f)
        with open(CACHE_JSON_PATH, "r", encoding="utf-8") as f:
            self.cache = json.load(f)

        self.df = pd.read_csv(CSV_PATH)
        km_scaled = self.bundle["km_scaler"].transform(
            self.df[self.bundle["feature_names"]].values
        )
        self.df["Cluster"] = self.bundle["kmeans"].predict(km_scaled)

        # Pick 3 illustrative preset students from real data + clear archetypes
        self.presets = [
            {
                "id": "preset_high",
                "title": "High-Readiness Candidate (ST000001)",
                "student_id": str(self.df.iloc[0]["Student_ID"]),
                "employability_score": float(self.df.iloc[0]["Employability_Score"]),
                "interview_score": float(self.df.iloc[0]["Interview_Score"]),
                "resume_score": float(self.df.iloc[0]["Resume_Score"]),
                "major": str(self.df.iloc[0]["Major"]),
                "actual_status": str(self.df.iloc[0]["Placement_Status"]),
                "actual_salary": int(self.df.iloc[0]["Starting_Salary_USD"]),
            },
            {
                "id": "preset_borderline",
                "title": "Borderline Candidate (ST000003)",
                "student_id": str(self.df.iloc[2]["Student_ID"]),
                "employability_score": float(self.df.iloc[2]["Employability_Score"]),
                "interview_score": float(self.df.iloc[2]["Interview_Score"]),
                "resume_score": float(self.df.iloc[2]["Resume_Score"]),
                "major": str(self.df.iloc[2]["Major"]),
                "actual_status": str(self.df.iloc[2]["Placement_Status"]),
                "actual_salary": int(self.df.iloc[2]["Starting_Salary_USD"]),
            },
            {
                "id": "preset_risk",
                "title": "Needs-Support Candidate (ST000002)",
                "student_id": str(self.df.iloc[1]["Student_ID"]),
                "employability_score": float(self.df.iloc[1]["Employability_Score"]),
                "interview_score": float(self.df.iloc[1]["Interview_Score"]),
                "resume_score": float(self.df.iloc[1]["Resume_Score"]),
                "major": str(self.df.iloc[1]["Major"]),
                "actual_status": str(self.df.iloc[1]["Placement_Status"]),
                "actual_salary": int(self.df.iloc[1]["Starting_Salary_USD"]),
            },
        ]

    def trace_decision_tree(self, emp, interview):
        dtc = self.bundle["decision_tree"]
        tree = dtc.tree_
        feats = self.bundle["feature_names"]
        vals = {"Employability_Score": emp, "Interview_Score": interview}

        node_id = 0
        path_ids = [0]
        steps = []
        while tree.children_left[node_id] != tree.children_right[node_id]:
            feat = feats[int(tree.feature[node_id])]
            thresh = float(tree.threshold[node_id])
            val = vals[feat]
            go_left = val <= thresh
            next_id = int(tree.children_left[node_id] if go_left else tree.children_right[node_id])
            steps.append({
                "node_id": int(node_id),
                "feature": feat,
                "value": round(val, 2),
                "operator": "<=" if go_left else ">",
                "threshold": round(thresh, 3),
                "branch": "True (Left)" if go_left else "False (Right)",
                "next_node": next_id,
            })
            node_id = next_id
            path_ids.append(node_id)

        raw_vals = tree.value[node_id][0].tolist()
        n_samples = int(tree.n_node_samples[node_id])
        val_sum = sum(raw_vals)
        if val_sum <= 1.001 and n_samples > 1:
            leaf_counts = [int(round(c * n_samples)) for c in raw_vals]
            prob_placed = float(raw_vals[1])
        else:
            leaf_counts = [int(round(c)) for c in raw_vals]
            prob_placed = float(raw_vals[1] / val_sum) if val_sum > 0 else 0.0
        pred = int(np.argmax(raw_vals))
        return {
            "pred": pred,
            "label": self.bundle["label_classes"][pred],
            "prob_placed": round(prob_placed, 4),
            "prob_not_placed": round(1.0 - prob_placed, 4),
            "leaf_id": int(node_id),
            "leaf_samples": n_samples,
            "leaf_counts": leaf_counts,
            "path_ids": path_ids,
            "steps": steps,
        }

    def predict(self, emp, interview, resume):
        x_raw = np.array([[emp, interview]], dtype=float)
        x_nn_scaled = self.bundle["nn_scaler"].transform(x_raw)
        x_km_scaled = self.bundle["km_scaler"].transform(x_raw)

        # 1. Decision Tree
        dt_res = self.trace_decision_tree(emp, interview)

        # 2. Gaussian Naive Bayes
        gnb = self.bundle["gaussian_nb"]
        nb_probs = gnb.predict_proba(x_raw)[0]
        nb_pred = int(np.argmax(nb_probs))
        nb_res = {
            "pred": nb_pred,
            "label": self.bundle["label_classes"][nb_pred],
            "prob_placed": round(float(nb_probs[1]), 4),
            "prob_not_placed": round(float(nb_probs[0]), 4),
        }

        # 3. Neural Network (2 -> 16 -> 8 -> 2)
        nn_out = self.bundle["nn_model"].forward_with_activations(x_nn_scaled)
        nn_res = {
            "pred": nn_out["pred"],
            "label": self.bundle["label_classes"][nn_out["pred"]],
            "prob_placed": round(float(nn_out["probs"][1]), 4),
            "prob_not_placed": round(float(nn_out["probs"][0]), 4),
            "h1_activations": nn_out["h1_activations"],
            "h2_activations": nn_out["h2_activations"],
        }

        # Consensus
        votes_placed = int(dt_res["pred"] == 1) + int(nb_res["pred"] == 1) + int(nn_res["pred"] == 1)
        avg_prob_placed = round((dt_res["prob_placed"] + nb_res["prob_placed"] + nn_res["prob_placed"]) / 3.0, 4)
        consensus_pred = 1 if votes_placed >= 2 else 0

        # 4. Linear Regression (Salary)
        sal_raw = float(self.bundle["linear_regression"].predict(np.array([[resume]], dtype=float))[0])
        sal_pred = max(0, round(sal_raw))
        sal_median = self.bundle["placed_median_salary"]

        # 5. K-Means Cluster
        km = self.bundle["kmeans"]
        cluster_id = int(km.predict(x_km_scaled)[0])
        dists = np.linalg.norm(km.cluster_centers_ - x_km_scaled[0], axis=1)
        centers_orig = self.bundle["km_scaler"].inverse_transform(km.cluster_centers_)
        cluster_labels = self.bundle["cluster_labels"]

        # Actionable recommendations anchored to real thresholds
        recommendations = []
        if emp < 199.975:
            gap = round(199.98 - emp, 2)
            recommendations.append(
                f"Employability_Score is {gap} pts below the Decision Tree root threshold (199.98). Focus on internships, projects, and technical readiness."
            )
        else:
            recommendations.append(
                "Employability_Score exceeds the Decision Tree root split (>199.98), placing this profile in the high-probability branch."
            )

        if interview < 75:
            recommendations.append(
                f"Interview_Score ({interview:.0f}) is below the dataset mean (77.5). Mock technical & behavioral interviews can improve placement confidence."
            )
        if resume < 95:
            recommendations.append(
                f"Resume_Score ({resume:.0f}) is below Q1 of the cohort (95). Each +5 resume points associates with +${round(5 * 980.89):,} expected salary among placed graduates."
            )

        return {
            "inputs": {
                "employability_score": round(emp, 2),
                "interview_score": round(interview, 2),
                "resume_score": round(resume, 2),
            },
            "consensus": {
                "pred": consensus_pred,
                "label": self.bundle["label_classes"][consensus_pred],
                "votes_placed": votes_placed,
                "total_models": 3,
                "avg_prob_placed": avg_prob_placed,
            },
            "decision_tree": dt_res,
            "gaussian_nb": nb_res,
            "neural_network": nn_res,
            "salary_regression": {
                "predicted_salary_usd": sal_pred,
                "placed_median_salary_usd": int(sal_median),
                "delta_vs_median": int(sal_pred - sal_median),
                "note": (
                    "Regression model was trained on Placed students (Placement_Status == 1)."
                    if consensus_pred == 1
                    else "Classifiers project Not Placed ($0 actual); figure shows conditional salary estimate if placed."
                ),
            },
            "kmeans": {
                "cluster": cluster_id,
                "label": cluster_labels.get(cluster_id, f"Cluster {cluster_id}"),
                "dist_cluster_0": round(float(dists[0]), 3),
                "dist_cluster_1": round(float(dists[1]), 3),
                "centers": [
                    {
                        "cluster": idx,
                        "label": cluster_labels.get(idx, f"Cluster {idx}"),
                        "emp": round(float(centers_orig[idx][0]), 2),
                        "int": round(float(centers_orig[idx][1]), 2),
                    }
                    for idx in range(len(centers_orig))
                ],
            },
            "recommendations": recommendations,
        }

    def query_students(self, q="", major="", status="", cluster="", page=1, limit=20):
        sub = self.df
        if major and major != "ALL":
            sub = sub[sub["Major"] == major]
        if status and status != "ALL":
            sub = sub[sub["Placement_Status"] == status]
        if cluster in ("0", "1"):
            sub = sub[sub["Cluster"] == int(cluster)]
        if q:
            q_low = q.strip().lower()
            mask = (
                sub["Student_ID"].str.lower().str.contains(q_low, regex=False)
                | sub["Major"].str.lower().str.contains(q_low, regex=False)
                | sub["Career_Field"].str.lower().str.contains(q_low, regex=False)
            )
            sub = sub[mask]

        total = int(len(sub))
        limit = max(1, min(100, limit))
        total_pages = max(1, (total + limit - 1) // limit)
        page = max(1, min(total_pages, page))
        start = (page - 1) * limit
        page_df = sub.iloc[start:start + limit]

        records = page_df.to_dict(orient="records")
        return {
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": total_pages,
            "records": records,
        }


APP_STATE = None


class GuiRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        # Clean concise request logs
        pass

    def _send_json(self, payload, status=HTTPStatus.OK):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _serve_static(self, rel_path):
        if rel_path in ("", "/"):
            rel_path = "index.html"
        rel_path = rel_path.lstrip("/")
        full_path = os.path.abspath(os.path.join(STATIC_DIR, rel_path))
        if not full_path.startswith(os.path.abspath(STATIC_DIR)):
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        if not os.path.isfile(full_path):
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        ctype, _ = mimetypes.guess_type(full_path)
        if full_path.endswith(".js"):
            ctype = "application/javascript; charset=utf-8"
        elif full_path.endswith(".css"):
            ctype = "text/css; charset=utf-8"
        elif full_path.endswith(".html"):
            ctype = "text/html; charset=utf-8"
        elif full_path.endswith(".woff2"):
            ctype = "font/woff2"
        elif not ctype:
            ctype = "application/octet-stream"

        with open(full_path, "rb") as f:
            data = f.read()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if path == "/api/health":
            return self._send_json({"status": "ok", "rows": APP_STATE.cache["meta"]["rows"]})

        if path == "/api/overview":
            return self._send_json({
                "meta": APP_STATE.cache["meta"],
                "eda": APP_STATE.cache["eda"],
                "presets": APP_STATE.presets,
            })

        if path == "/api/models":
            return self._send_json(APP_STATE.cache["models"])

        if path == "/api/defense":
            return self._send_json({"items": DEFENSE_QA})

        if path == "/api/students":
            q = qs.get("q", [""])[0]
            major = qs.get("major", ["ALL"])[0]
            status = qs.get("status", ["ALL"])[0]
            cluster = qs.get("cluster", ["ALL"])[0]
            try:
                page = int(qs.get("page", ["1"])[0])
                limit = int(qs.get("limit", ["20"])[0])
            except ValueError:
                return self._send_json({"error": "Invalid pagination parameter"}, status=HTTPStatus.BAD_REQUEST)
            return self._send_json(APP_STATE.query_students(q, major, status, cluster, page, limit))

        if path == "/offline":
            offline_file = os.path.join(BASE_DIR, "Student_Career_GUI_Offline.html")
            if not os.path.isfile(offline_file):
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            with open(offline_file, "rb") as f:
                data = f.read()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(data)
            return

        if path.startswith("/pages/"):
            rel = path[len("/pages/"):].lstrip("/") or "index.html"
            docs_dir = os.path.abspath(os.path.join(BASE_DIR, "docs"))
            target = os.path.abspath(os.path.join(docs_dir, rel))
            if not target.startswith(docs_dir) or not os.path.isfile(target):
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            ctype, _ = mimetypes.guess_type(target)
            if target.endswith(".js"):
                ctype = "application/javascript; charset=utf-8"
            elif target.endswith(".css"):
                ctype = "text/css; charset=utf-8"
            elif target.endswith(".html"):
                ctype = "text/html; charset=utf-8"
            elif target.endswith(".webmanifest"):
                ctype = "application/manifest+json; charset=utf-8"
            elif target.endswith(".svg"):
                ctype = "image/svg+xml"
            elif not ctype:
                ctype = "application/octet-stream"
            with open(target, "rb") as f:
                data = f.read()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(data)
            return

        return self._serve_static(path)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/predict":
            return self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            body = json.loads(raw)
            emp = float(body.get("employability_score", 214.0))
            interview = float(body.get("interview_score", 78.0))
            resume = float(body.get("resume_score", 96.0))
        except Exception as exc:
            return self._send_json({"error": f"Invalid payload: {exc}"}, status=HTTPStatus.BAD_REQUEST)

        emp = max(0.0, min(320.0, emp))
        interview = max(0.0, min(100.0, interview))
        resume = max(0.0, min(100.0, resume))

        return self._send_json(APP_STATE.predict(emp, interview, resume))


def main():
    global APP_STATE
    parser = argparse.ArgumentParser(description="Student Career Success GUI Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8050)
    parser.add_argument("--open", action="store_true", help="Open browser after server binds")
    args = parser.parse_args()

    APP_STATE = AppState()

    server = None
    chosen_port = args.port
    for candidate in range(args.port, args.port + 11):
        try:
            server = ThreadingHTTPServer((args.host, candidate), GuiRequestHandler)
            chosen_port = candidate
            break
        except OSError:
            continue

    if server is None:
        raise RuntimeError(f"Could not bind any port in range {args.port}-{args.port + 10}")

    url = f"http://{args.host}:{chosen_port}"
    print(f"Student Career Success GUI running at {url}", flush=True)
    if args.open:
        threading.Timer(0.3, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.", flush=True)
        server.server_close()


if __name__ == "__main__":
    main()
