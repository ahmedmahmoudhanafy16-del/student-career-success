import numpy as np


class NumpyMLP:
    """Two-hidden-layer MLP (2 -> 16 -> 8 -> 2) mirroring the PyTorch notebook architecture."""

    def __init__(self, in_features=2, h1=16, h2=8, out_features=2, seed=42):
        rng = np.random.default_rng(seed)
        self.W1 = rng.uniform(-1 / np.sqrt(in_features), 1 / np.sqrt(in_features), (in_features, h1))
        self.b1 = rng.uniform(-1 / np.sqrt(in_features), 1 / np.sqrt(in_features), (1, h1))
        self.W2 = rng.uniform(-1 / np.sqrt(h1), 1 / np.sqrt(h1), (h1, h2))
        self.b2 = rng.uniform(-1 / np.sqrt(h1), 1 / np.sqrt(h1), (1, h2))
        self.W3 = rng.uniform(-1 / np.sqrt(h2), 1 / np.sqrt(h2), (h2, out_features))
        self.b3 = rng.uniform(-1 / np.sqrt(h2), 1 / np.sqrt(h2), (1, out_features))

    def forward(self, X):
        z1 = X @ self.W1 + self.b1
        a1 = np.maximum(0.0, z1)
        z2 = a1 @ self.W2 + self.b2
        a2 = np.maximum(0.0, z2)
        logits = a2 @ self.W3 + self.b3
        return logits, (X, z1, a1, z2, a2)

    def predict_proba(self, X):
        logits, _ = self.forward(X)
        shifted = logits - logits.max(axis=1, keepdims=True)
        exp_scores = np.exp(shifted)
        return exp_scores / exp_scores.sum(axis=1, keepdims=True)

    def predict(self, X):
        return np.argmax(self.predict_proba(X), axis=1)

    def forward_with_activations(self, X_scaled):
        logits, (_, _, a1, _, a2) = self.forward(X_scaled)
        shifted = logits - logits.max(axis=1, keepdims=True)
        probs = np.exp(shifted) / np.exp(shifted).sum(axis=1, keepdims=True)
        return {
            "probs": probs[0].tolist(),
            "pred": int(np.argmax(probs[0])),
            "h1_activations": [round(float(v), 4) for v in a1[0]],
            "h2_activations": [round(float(v), 4) for v in a2[0]],
            "logits": [round(float(v), 4) for v in logits[0]],
        }

    def fit(self, X_tr, y_tr, X_te, y_te, epochs=5, batch_size=64, lr=0.001, seed=42):
        rng = np.random.default_rng(seed)
        params = [self.W1, self.b1, self.W2, self.b2, self.W3, self.b3]
        m = [np.zeros_like(p) for p in params]
        v = [np.zeros_like(p) for p in params]
        t = 0
        beta1, beta2, eps = 0.9, 0.999, 1e-8
        history = []

        for ep in range(epochs):
            idx = rng.permutation(len(X_tr))
            X_shuf, y_shuf = X_tr[idx], y_tr[idx]
            for start in range(0, len(X_tr), batch_size):
                xb = X_shuf[start:start + batch_size]
                yb = y_shuf[start:start + batch_size]
                n = len(xb)
                logits, (x0, z1, a1, z2, a2) = self.forward(xb)
                shifted = logits - logits.max(axis=1, keepdims=True)
                probs = np.exp(shifted) / np.exp(shifted).sum(axis=1, keepdims=True)

                dlogits = probs.copy()
                dlogits[np.arange(n), yb] -= 1.0
                dlogits /= n

                dW3 = a2.T @ dlogits
                db3 = dlogits.sum(axis=0, keepdims=True)
                da2 = dlogits @ self.W3.T
                dz2 = da2 * (z2 > 0)

                dW2 = a1.T @ dz2
                db2 = dz2.sum(axis=0, keepdims=True)
                da1 = dz2 @ self.W2.T
                dz1 = da1 * (z1 > 0)

                dW1 = x0.T @ dz1
                db1 = dz1.sum(axis=0, keepdims=True)

                grads = [dW1, db1, dW2, db2, dW3, db3]
                t += 1
                for k in range(len(params)):
                    m[k] = beta1 * m[k] + (1.0 - beta1) * grads[k]
                    v[k] = beta2 * v[k] + (1.0 - beta2) * (grads[k] ** 2)
                    m_hat = m[k] / (1.0 - beta1 ** t)
                    v_hat = v[k] / (1.0 - beta2 ** t)
                    params[k] -= lr * m_hat / (np.sqrt(v_hat) + eps)

            tr_probs = self.predict_proba(X_tr)
            te_probs = self.predict_proba(X_te)
            tr_acc = float(np.mean(np.argmax(tr_probs, axis=1) == y_tr))
            te_acc = float(np.mean(np.argmax(te_probs, axis=1) == y_te))
            tr_loss = float(-np.mean(np.log(tr_probs[np.arange(len(y_tr)), y_tr] + 1e-12)))
            te_loss = float(-np.mean(np.log(te_probs[np.arange(len(y_te)), y_te] + 1e-12)))
            history.append({
                "epoch": ep,
                "train_acc": round(tr_acc, 4),
                "test_acc": round(te_acc, 4),
                "train_loss": round(tr_loss, 4),
                "test_loss": round(te_loss, 4),
            })
        return history
