# CampusConnect

React events app, Express/PostgreSQL API, and the Day 9 FastAPI placement predictor.
The predictor uses synthetic data for teaching only. Never use it for real decisions about people.

## Run the ML service locally (PowerShell)

```powershell
cd ml-service
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.venv\Scripts\python.exe train.py
.venv\Scripts\python.exe -m pytest --basetemp=.pytest_cache/test-tmp
.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

No virtual environment activation is required. Open http://localhost:8000/docs for the
interactive API. Endpoints: `GET /health`, `GET /model-info`, `POST /predict`,
`POST /predict/batch` (1–1,000 students). Single requests use this JSON body:

```json
{"cgpa": 8.2, "internships": 2, "projects": 4, "coding_score": 75}
```

Batch requests wrap a list of these objects in `{"students": [...]}`.
Invalid input returns 422. Each prediction logs inputs, probability, model version,
UTC time and inference latency to `predictions.jsonl`; names and emails are excluded.
Batch latency records the entire model call, not latency per student.

In another terminal, start the frontend:

```powershell
cd campusconnect
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173/predict. This page only needs the ML service; the events and
login pages also need the Express API and PostgreSQL. Optional frontend variables
are documented in `campusconnect/.env.example`; Vite reads them at build time.

## Run all four services with Docker

From the repository root:

```powershell
docker compose up --build -d
docker compose ps
```

Open http://localhost:8080/predict. The Express API is at http://localhost:3002 and
the ML docs are at http://localhost:8000/docs. PostgreSQL initializes the schema and
seed data only on its first run and stores data in the `postgres-data` volume.
Seeded students have no passwords; register an account to sign in.
The credentials and JWT default in Compose are for local classroom use only.
Set `JWT_SECRET` for your own environment.

The ML image trains both artifacts during build, so training and serving use the
same installed libraries. Models and local virtual environments are ignored by Git.
Dependency files specify compatible ranges; resolve and pin a target-specific lock
before using this beyond the classroom. Only load trusted joblib artifacts.

## Shadow mode, comparison and drift

Stop any locally running ML server first. From `ml-service`:

```powershell
$env:MODEL_VERSION = 'v1'
$env:SHADOW_VERSION = 'v2'
.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

In another terminal in `ml-service`:

```powershell
.venv\Scripts\python.exe simulate_traffic.py normal 100
.venv\Scripts\python.exe compare_shadow.py
.venv\Scripts\python.exe drift_check.py predictions.jsonl v1
.venv\Scripts\python.exe simulate_traffic.py drift 100
.venv\Scripts\python.exe drift_check.py predictions.jsonl v1
.venv\Scripts\python.exe compare_batch.py
```

The drift check uses the last 100 records for the selected live version; supply a
third argument to change the window (minimum 30). Normal demo traffic should be
stable; changed traffic should trigger alerts. PSI detects changed input distributions,
not accuracy loss. Evaluate real labeled outcomes before deciding to replace a model.
Shadow reports group records by live/shadow version pair; agreement does not establish quality.
`ML_URL` selects another server for the traffic/batch scripts.

To promote or roll back locally, stop the server, change `MODEL_VERSION` to `v2` or
`v1`, clear `SHADOW_VERSION` with `Remove-Item Env:SHADOW_VERSION -ErrorAction SilentlyContinue`,
then restart. For Compose, set the same environment variables at the repository root
and run `docker compose up -d ml` to recreate the ML container.
Inspect logs with `docker compose logs -f ml`. Prediction JSONL is inside the container
at `/tmp/predictions.jsonl` and is lost when that container is recreated. Copy it before
recreation with `docker compose cp ml:/tmp/predictions.jsonl ./ml-service/docker-predictions.jsonl`.
One serving process writes each log; Kubernetes replicas each have their own log.

## Optional Kubernetes classroom demo

`ml-service/k8s/ml.yaml` includes a three-replica Deployment, readiness/liveness probes,
resource limits and a Service. It expects a locally built `ml-service:v1` image loaded
into the cluster (`imagePullPolicy: Never`). Apply/scale/rollback commands from the
handout are for the instructor demo; no cluster is created by this project.
