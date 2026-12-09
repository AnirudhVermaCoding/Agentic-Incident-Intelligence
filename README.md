# Agentic Incident Intelligence

**Anirudh Verma** · Agentic incident investigation, evidence-backed root cause analysis, and human-approved remediation.

## Problem statement

Distributed incidents scatter evidence across metrics, logs, traces, deployments, and runbooks. Investigators need a repeatable way to connect those signals, challenge weak hypotheses, explain conclusions with evidence, and keep consequential remediation under human control. Agentic Incident Intelligence brings that workflow into one engineering console and a durable agent graph.

## Architecture

```mermaid
flowchart LR
  S[Demo microservices] --> O[OpenTelemetry Collector]
  O --> T[Prometheus · Loki · Tempo]
  U[Next.js console and MCP clients] --> A[FastAPI control plane]
  A --> D[(PostgreSQL + pgvector)]
  A --> R[(Redis)]
  R --> W[Celery workers]
  W --> G[LangGraph investigation]
  G --> T
  G --> D
  G --> H[Human approval gate]
  H --> M[Allow-listed remediation]
```

The LangGraph workflow triages an incident, gathers telemetry and retrieved operational knowledge, tests competing explanations, writes an evidence-linked RCA, and proposes constrained mitigation. PostgreSQL checkpointing supports durable pauses and resumption. Retrieval combines pgvector semantic search and PostgreSQL full-text search with reciprocal rank fusion. The remediation path validates structured actions and requires human approval before execution.

## Tech stack

| Layer | Technology |
| --- | --- |
| Console | Next.js 16, React 19, TypeScript, Playwright |
| API and workers | Python 3.12, FastAPI, Pydantic, Celery |
| Agent and retrieval | LangGraph, PostgreSQL checkpointing, pgvector, full-text search, RRF |
| Data and telemetry | PostgreSQL 16, Redis, OpenTelemetry, Prometheus, Loki, Tempo, Grafana |
| Deployment | Docker Compose, Helm/Kubernetes, AWS ECS/Fargate Terraform |
| Evaluation | Versioned incident scenarios, offline evaluation runner, AI regression gate, pytest, k6 |

## Benchmarks and evidence

These are **upstream recorded results**, with committed artifacts where available. Run the checks in your own environment before presenting them as fresh results.

| Measure | Upstream result | Evidence |
| --- | --- | --- |
| Hybrid retrieval Recall@5 | 1.00 across 5 queries | [RAG artifact](eval-results/rag_benchmark.json) |
| Backend tests and coverage | 81 passing tests; 80.1% coverage | [Coverage artifact](eval-results/coverage.json), [verification report](FINAL_VERIFICATION_REPORT.md) |
| k6 load test | 3,413 requests; 168.63 requests/s; 0% failed; p95 87.44 ms | [k6 artifact](eval-results/k6-summary.json) |
| Docker Compose | 17 runtime services and 2 initialization jobs | [Docker proof](artifacts/docker_e2e_proof_results.json) |
| Helm on kind | 17 of 17 pods healthy | [Kubernetes proof](artifacts/k8s_helm_smoke_proof.json) |
| Terraform | Static plan for 47 resources | [Terraform proof](artifacts/terraform_plan_proof.json) |

The source repository's [interactive showcase](https://incidentgraph.vercel.app) replays deterministic proof data. It is an upstream deployment, not a deployment of this repository. The repository does not include a verified live-model reasoning benchmark; provider credentials and a fresh evaluation run are required. The AWS infrastructure was planned, not applied. Historical contaminated evaluation runs are identified in the [artifact registry](eval-results/EVALUATION_ARTIFACT_REGISTRY.md).

## Run locally with Docker Compose

Prerequisites: Docker with Compose, sufficient resources for the application and observability stack, and a real model-provider key for live reasoning.

```bash
git clone https://github.com/AnirudhVermaCoding/Agentic-Incident-Intelligence.git
cd Agentic-Incident-Intelligence
cp .env.example .env
# Edit .env: set strong SECRET_KEY, POSTGRES_PASSWORD, WEBHOOK_SIGNING_SECRET,
# GRAFANA_ADMIN_PASSWORD, BOOTSTRAP_ADMIN_PASSWORD, and a provider key.
docker compose up -d --build
docker compose ps
curl http://localhost:8000/api/v1/health/live
```

Open the console at `http://localhost:3000`. The control plane listens on port `8000`; the MCP service health endpoint is on `8001`. The default `OPENAI_API_KEY` in `.env.example` is a placeholder, so it cannot produce a live-model benchmark.

## Evaluation and verification

```bash
# With Python 3.12, PostgreSQL/pgvector, and Redis available:
python -m pip install -e ".[dev,local]"
python scripts/verify_resume_claims.py
PYTHONPATH=services/control-plane:. pytest services/control-plane/tests --cov=app
PYTHONPATH=services/control-plane:. python scripts/eval_runner.py --offline \
  --scenarios db_pool_exhaustion,insufficient_evidence --no-export
```

The `verify_resume_claims.py` gate checks committed proof artifacts against featured numbers and deployment evidence. CI also runs Ruff, mypy, Playwright, Helm/Terraform validation, Docker builds, and the [offline AI regression gate](.github/workflows/ai_regression_gate.yml). The offline adapter must not be described as live-model performance.

## Deployment paths

- **Docker Compose:** [Configuration](docker-compose.yml) builds the control plane, worker, console, demo services, database, broker, and telemetry stack. Configure `.env` before `docker compose up -d --build`.
- **Kubernetes:** The [Helm chart](deployments/helm/incidentgraph) and [setup guide](deployments/helm/README.md) require a namespace, Kubernetes Secret, and built application images. Keep the chart's existing `incidentgraph` resource names and image tags when deploying.
- **AWS:** [Terraform](deployments/terraform) describes ECS/Fargate, RDS, ElastiCache, ALB, networking, and secrets. Validate with `terraform -chdir=deployments/terraform init -backend=false` and `terraform -chdir=deployments/terraform validate`; review cost, credentials, domain, and TLS settings before any apply.

## Repository map

- [Console](apps/console): engineering console and Playwright journeys.
- [Control plane](services/control-plane): API, agent graph, retrieval, persistence, and tests.
- [Demo services](services/demo): instrumented target microservices.
- [Scripts](scripts): verification and evaluation runners.
- [Evaluation results](eval-results) and [artifacts](artifacts): source project's recorded evidence.
- [Deployments](deployments) and [observability](deploy/observability): containers, Helm, Terraform, and telemetry configuration.

## Attribution and license

Adapted and presented by **Anirudh Verma** from [IncidentGraph by Gautam Govind](https://github.com/Gautam2117/IncidentGraph). The original author and contributors retain their copyright notices. Distributed under the [MIT license](LICENSE).
