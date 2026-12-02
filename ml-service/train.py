"""Train two versioned artifacts with a common held-out evaluation set."""
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from data import FEATURES, make_data

MODELS_DIR = Path(__file__).parent / 'models'
X_TEST, Y_TEST = make_data(5000, seed=12345)


def build_baseline(X, probs):
    features = {}
    for i, name in enumerate(FEATURES):
        col = X[:, i]
        edges = np.unique(np.quantile(col, [0.2, 0.4, 0.6, 0.8]))
        counts = np.bincount(np.searchsorted(edges, col, side='left'), minlength=len(edges) + 1)
        features[name] = {
            'mean': round(float(col.mean()), 4),
            'std': round(float(col.std()), 4),
            'edges': edges.tolist(),
            'expected': [round(float(c) / len(col), 6) for c in counts],
        }
    return {'features': features, 'mean_probability': round(float(probs.mean()), 4)}


def train_and_save(version, algorithm, model, n_rows, seed):
    X, y = make_data(n_rows, seed=seed)
    model.fit(X, y)
    probs = model.predict_proba(X_TEST)[:, 1]
    meta = {
        'version': version, 'algorithm': algorithm, 'features': FEATURES,
        'metrics': {
            'accuracy': round(float(accuracy_score(Y_TEST, probs >= 0.5)), 4),
            'roc_auc': round(float(roc_auc_score(Y_TEST, probs)), 4),
        },
        'trained_at': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'n_train': n_rows, 'seed': seed, 'test_seed': 12345,
        'parameters': model.get_params(deep=False),
        'sklearn_version': sklearn.__version__,
        'baseline': build_baseline(X, model.predict_proba(X)[:, 1]),
    }
    # Pipeline parameters contain estimators; their repr records their settings.
    folder = MODELS_DIR / version
    folder.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, folder / 'model.joblib')
    (folder / 'meta.json').write_text(json.dumps(meta, indent=2, default=str), encoding='utf-8')
    print(f'{version}: {algorithm} {meta["metrics"]} saved to {folder}')


if __name__ == '__main__':
    train_and_save('v1', 'logistic_regression',
                   make_pipeline(StandardScaler(), LogisticRegression()), 2000, 1)
    train_and_save('v2', 'random_forest',
                   RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0), 5000, 2)
