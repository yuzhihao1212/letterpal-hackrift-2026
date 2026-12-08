#!/usr/bin/env bash
# One-command setup and deploy to Cloud Run (asia-southeast1) on your Google Cloud project.
# Safe to run again: it skips what already exists. Run it yourself; it changes cloud resources.
#
#   PROJECT=your-project-id scripts/deploy.sh
#
# Needs: gcloud signed in with an account that owns or edits PROJECT, billing on for PROJECT,
# and Docker running (unless BUILD=source). It never changes your default gcloud project,
# region or account.
#
# Optional: EXTRACT_MODEL (default gemini-4-hydrogen), PLAN_MODEL (default gemini-4-hydrogen), PLAN_THINKING (default LOW), MIN_INSTANCES (default 0; use 1 on demo day),
#           DEMO_RECORD (default false), OCR (default vision: Cloud Vision cross-checks each
#           read as the service account, no key needed; off: Gemini only), SERVICE (default letterpal), REGION,
#           BUILD (default local: build the image here with Docker and push it to Artifact
#           Registry; source: let Cloud Build do it, which needs the build service account to
#           have Artifact Registry and logging roles on the project).
set -euo pipefail

: "${PROJECT:?Set PROJECT to your Google Cloud project ID (console.cloud.google.com, project picker)}"
EXTRACT_MODEL="${EXTRACT_MODEL:-gemini-4-hydrogen}"
REGION="${REGION:-asia-southeast1}"
SERVICE="${SERVICE:-letterpal}"
PLAN_MODEL="${PLAN_MODEL:-gemini-4-hydrogen}"
PLAN_THINKING="${PLAN_THINKING:-LOW}"
MIN_INSTANCES="${MIN_INSTANCES:-0}"
DEMO_RECORD="${DEMO_RECORD:-false}"
OCR="${OCR:-vision}"
BUILD="${BUILD:-local}"
SECRET="gemini-api-key"
VAPID_SECRET="vapid-private-key" # signs phone reminders (app/push.py)
RUN_SA_NAME="letter-run"

cd "$(dirname "$0")/.." || exit 1

# Every gcloud call below uses this project and region, without touching the user's gcloud config.
export CLOUDSDK_CORE_PROJECT="$PROJECT" CLOUDSDK_RUN_REGION="$REGION"

account="$(gcloud config get-value account 2>/dev/null || true)"
if [[ -z "$account" ]]; then
  echo "No gcloud account is signed in. Run: gcloud auth login" >&2
  exit 1
fi
if ! gcloud projects describe "$PROJECT" --format='value(projectId)' >/dev/null 2>&1; then
  echo "Account '$account' can't see project '$PROJECT'. Check the ID, or sign in with the account that owns it:" >&2
  echo "  gcloud auth login   (then pick it with: gcloud config set account YOUR_ACCOUNT)" >&2
  exit 1
fi

echo "==> Project $PROJECT, region $REGION, service $SERVICE, as $account"

echo "==> Enabling APIs (takes a minute the first time)"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  secretmanager.googleapis.com iam.googleapis.com vision.googleapis.com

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

# The phone-reminder key is made here once and goes straight into Secret Manager (never printed or
# saved). Replacing it later stops reminders on every phone that turned them on, until they do again.
if gcloud secrets describe "$VAPID_SECRET" >/dev/null 2>&1; then
  echo "==> Secret $VAPID_SECRET exists"
else
  echo "==> Creating the phone-reminder key ($VAPID_SECRET)"
  py=".venv/bin/python"; [[ -x "$py" ]] || py="python3"
  "$py" -c 'from app.push import new_private_key; print(new_private_key(), end="")' |
    gcloud secrets create "$VAPID_SECRET" --replication-policy=user-managed --locations="$REGION" --data-file=-
fi

run_sa="$RUN_SA_NAME@$PROJECT.iam.gserviceaccount.com"
if ! gcloud iam service-accounts describe "$run_sa" >/dev/null 2>&1; then
  echo "==> Creating service account $run_sa (it can read its two secrets and nothing else)"
  gcloud iam service-accounts create "$RUN_SA_NAME" --display-name="Letterpal on Cloud Run"
  sleep 5
fi
for s in "$SECRET" "$VAPID_SECRET"; do
  gcloud secrets add-iam-policy-binding "$s" --member="serviceAccount:$run_sa" \
    --role=roles/secretmanager.secretAccessor --condition=None >/dev/null
done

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
  --set-secrets "GEMINI_API_KEY=$SECRET:latest,VAPID_PRIVATE_KEY=$VAPID_SECRET:latest"
  --update-env-vars "EXTRACT_MODEL=$EXTRACT_MODEL,PLAN_MODEL=$PLAN_MODEL,PLAN_THINKING=$PLAN_THINKING,REGION=$REGION,DEMO_RECORD=$DEMO_RECORD,OCR=$OCR"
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
