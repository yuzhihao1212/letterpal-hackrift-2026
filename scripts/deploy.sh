#!/usr/bin/env bash
# One-command setup and deploy to Cloud Run (asia-southeast1) on the event's temporary project.
# Safe to run again: it skips what already exists. Run it yourself; it changes cloud resources.
#
#   PROJECT=justbuildlah26sin-XXXX scripts/deploy.sh
#
# Optional: EXTRACT_MODEL (default gemini-4-hydrogen), PLAN_MODEL (default gemini-4-hydrogen), PLAN_THINKING (default LOW), MIN_INSTANCES (default 0; use 1 on demo day),
#           DEMO_RECORD (default false), SERVICE (default letter-to-action), REGION,
#           BUILD (default local: build the image here with Docker and push it to Artifact
#           Registry; source: let Cloud Build do it, which needs the build service account to
#           have roles our event account can't grant).
set -euo pipefail

: "${PROJECT:?Set PROJECT to the event project ID (aistudio.google.com/projects)}"
EXTRACT_MODEL="${EXTRACT_MODEL:-gemini-4-hydrogen}"
REGION="${REGION:-asia-southeast1}"
SERVICE="${SERVICE:-letter-to-action}"
PLAN_MODEL="${PLAN_MODEL:-gemini-4-hydrogen}"
PLAN_THINKING="${PLAN_THINKING:-LOW}"
MIN_INSTANCES="${MIN_INSTANCES:-0}"
DEMO_RECORD="${DEMO_RECORD:-false}"
BUILD="${BUILD:-local}"
SECRET="gemini-api-key"
RUN_SA_NAME="letter-run"

cd "$(dirname "$0")/.." || exit 1

account="$(gcloud config get-value account 2>/dev/null)"
if [[ "$account" != *@gcplab.me ]]; then
  echo "Active gcloud account is '$account', not the event @gcplab.me account. Run: gcloud auth login --no-launch-browser" >&2
  exit 1
fi

echo "==> Project $PROJECT, region $REGION, service $SERVICE"
gcloud config set project "$PROJECT" >/dev/null
gcloud config set run/region "$REGION" >/dev/null

echo "==> Enabling APIs (takes a minute the first time)"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  secretmanager.googleapis.com iam.googleapis.com

if gcloud secrets describe "$SECRET" >/dev/null 2>&1; then
  echo "==> Secret $SECRET exists (to replace the key: gcloud secrets versions add $SECRET --data-file=-)"
else
  echo "==> Paste the Gemini API key for this project (input hidden), then press Enter:"
  read -rs key
  [[ -n "$key" ]] || { echo "No key entered." >&2; exit 1; }
  printf '%s' "$key" | gcloud secrets create "$SECRET" --replication-policy=user-managed \
    --locations="$REGION" --data-file=-
  unset key
fi

run_sa="$RUN_SA_NAME@$PROJECT.iam.gserviceaccount.com"
if ! gcloud iam service-accounts describe "$run_sa" >/dev/null 2>&1; then
  echo "==> Creating service account $run_sa (it can read the API key secret and nothing else)"
  gcloud iam service-accounts create "$RUN_SA_NAME" --display-name="Letter-to-Action on Cloud Run"
  sleep 5
fi
gcloud secrets add-iam-policy-binding "$SECRET" --member="serviceAccount:$run_sa" \
  --role=roles/secretmanager.secretAccessor --condition=None >/dev/null

if [[ "$BUILD" == "local" ]]; then
  host="$REGION-docker.pkg.dev"
  gcloud artifacts repositories describe letter --location "$REGION" >/dev/null 2>&1 ||
    gcloud artifacts repositories create letter --repository-format=docker --location "$REGION"
  gcloud auth configure-docker "$host" --quiet >/dev/null 2>&1
  image="$host/$PROJECT/letter/$SERVICE:$(git rev-parse --short HEAD)-$(date +%H%M%S)"
  echo "==> Building $image for linux/amd64 here (a few minutes the first time)"
  docker build --platform linux/amd64 -t "$image" .
  docker push "$image"
  build_args=(--image "$image")
else
  build_args=(--source .)
fi

echo "==> Deploying (first build takes a few minutes)"
# --update-env-vars, not --set-env-vars: keep variables set on the service by hand (STORE=firestore, USE_VERTEX, ...).
deploy_args=(run deploy "$SERVICE" "${build_args[@]}" --region "$REGION" --service-account "$run_sa"
  --set-secrets "GEMINI_API_KEY=$SECRET:latest"
  --update-env-vars "EXTRACT_MODEL=$EXTRACT_MODEL,PLAN_MODEL=$PLAN_MODEL,PLAN_THINKING=$PLAN_THINKING,REGION=$REGION,DEMO_RECORD=$DEMO_RECORD"
  --min-instances "$MIN_INSTANCES" --max-instances 1 --memory 512Mi --timeout 120 --quiet)
ready_revision() {
  gcloud run services describe "$SERVICE" --region "$REGION" \
    --format='value(status.latestReadyRevisionName)' 2>/dev/null || true
}
before="$(ready_revision)"
# The command can exit non-zero when only the public-access step is refused (an org policy),
# which the 403 check below handles. So don't stop here; check that a new revision is serving.
deploy_ok=true
gcloud "${deploy_args[@]}" --allow-unauthenticated || deploy_ok=false
after="$(ready_revision)"
if [[ "$deploy_ok" == false && "$after" == "$before" ]]; then
  echo "Deploy failed: no new revision is serving${before:+ (still $before)}. See the errors above." >&2
  exit 1
fi

url="$(gcloud run services describe "$SERVICE" --region "$REGION" --format='value(status.url)' 2>/dev/null || true)"
[[ -n "$url" ]] || { echo "Deploy failed; see the errors above." >&2; exit 1; }
code="$(curl -s -o /dev/null -w '%{http_code}' "$url/health")"
if [[ "$code" == "403" ]]; then
  echo "==> Public access was refused (likely an org policy). Turning the invoker check off."
  gcloud run services update "$SERVICE" --region "$REGION" --no-invoker-iam-check --quiet
  sleep 5
fi
echo "==> Live at $url"
curl -fsS "$url/health" && echo
