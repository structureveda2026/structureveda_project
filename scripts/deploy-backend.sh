
#!/usr/bin/env bash

set -Eeuo pipefail

PROJECT_DIR="${PROJECT_DIR:-/var/www/veda-structure}"
BACKEND_DIR="${BACKEND_DIR:-$PROJECT_DIR/backend}"
NODE_BIN="${NODE_BIN:-/home/deploy/.nvm/versions/node/v24.21.0/bin}"

LOCAL_HEALTH_URL="${LOCAL_HEALTH_URL:-http://127.0.0.1:5000/api/health}"
PUBLIC_HEALTH_URL="${PUBLIC_HEALTH_URL:-https://api.vedastructure.com/api/health}"

DEPLOY_LOCK_FILE="${DEPLOY_LOCK_FILE:-/tmp/veda-backend-deploy.lock}"
DEPLOYED_REF="refs/deploy/veda-backend-current"

HEALTH_CHECK_MAX_ATTEMPTS="${HEALTH_CHECK_MAX_ATTEMPTS:-12}"
HEALTH_CHECK_INTERVAL_SECONDS="${HEALTH_CHECK_INTERVAL_SECONDS:-5}"
HEALTH_CHECK_CURL_MAX_TIME="${HEALTH_CHECK_CURL_MAX_TIME:-10}"
POST_RESTART_WAIT_SECONDS="${POST_RESTART_WAIT_SECONDS:-5}"

export PATH="$NODE_BIN:$PATH"

ACTIVE_TEMP_FILE=""

cleanup() {
  if [[ -n "$ACTIVE_TEMP_FILE" && -f "$ACTIVE_TEMP_FILE" ]]; then
    rm -f "$ACTIVE_TEMP_FILE"
  fi
}

trap cleanup EXIT

# -------------------------------------------------------------------
# Deployment lock
# -------------------------------------------------------------------

exec 9>"$DEPLOY_LOCK_FILE"

if ! flock -n 9; then
  echo "ERROR: Another deployment is already running."
  exit 1
fi

# -------------------------------------------------------------------
# Git safety
# -------------------------------------------------------------------

ensure_clean_tracked_tree() {
  if ! git -C "$PROJECT_DIR" diff --quiet ||
     ! git -C "$PROJECT_DIR" diff --cached --quiet; then
    echo "ERROR: Tracked local changes detected."
    git -C "$PROJECT_DIR" status --short -uno
    return 1
  fi
}

# -------------------------------------------------------------------
# PM2 deployment identity
# -------------------------------------------------------------------

get_pm2_deploy_commit() {
  pm2 jlist | node -e '
    let input = "";

    process.stdin.on("data", chunk => input += chunk);

    process.stdin.on("end", () => {
      try {
        const processes = JSON.parse(input);
        const app = processes.find(p => p.name === "veda-backend");

        if (!app || !app.pm2_env) {
          process.exit(1);
        }

        const commit =
          app.pm2_env.VEDA_DEPLOY_COMMIT ||
          app.pm2_env.env?.VEDA_DEPLOY_COMMIT ||
          "";

        process.stdout.write(commit);
      } catch {
        process.exit(1);
      }
    });
  '
}

is_pm2_online() {
  pm2 jlist | node -e '
    let input = "";

    process.stdin.on("data", chunk => input += chunk);

    process.stdin.on("end", () => {
      try {
        const processes = JSON.parse(input);
        const app = processes.find(p => p.name === "veda-backend");

        process.exit(
          app?.pm2_env?.status === "online" ? 0 : 1
        );
      } catch {
        process.exit(1);
      }
    });
  '
}

# -------------------------------------------------------------------
# Health checks
# -------------------------------------------------------------------

check_endpoint() {
  local url="$1"
  local attempt=1

  while [[ "$attempt" -le "$HEALTH_CHECK_MAX_ATTEMPTS" ]]; do
    local response_file
    response_file="$(mktemp)"
    ACTIVE_TEMP_FILE="$response_file"

    local http_code=""
    local curl_exit=0

    http_code="$(
      curl -sS \
        -o "$response_file" \
        -w "%{http_code}" \
        --max-time "$HEALTH_CHECK_CURL_MAX_TIME" \
        "$url" 2>/dev/null
    )" || curl_exit=$?

    if [[ "$curl_exit" -eq 0 && "$http_code" == "200" ]] &&
       node -e '
         const fs = require("fs");

         try {
           const data = JSON.parse(
             fs.readFileSync(process.argv[1], "utf8")
           );

           process.exit(data?.success === true ? 0 : 1);
         } catch {
           process.exit(1);
         }
       ' "$response_file"; then

      rm -f "$response_file"
      ACTIVE_TEMP_FILE=""

      echo "Health check passed: $url"
      return 0
    fi

    echo "Health check attempt $attempt failed: $url"

    rm -f "$response_file"
    ACTIVE_TEMP_FILE=""

    if [[ "$attempt" -lt "$HEALTH_CHECK_MAX_ATTEMPTS" ]]; then
      sleep "$HEALTH_CHECK_INTERVAL_SECONDS"
    fi

    attempt=$((attempt + 1))
  done

  echo "ERROR: Health check failed: $url"
  return 1
}

verify_health() {
  check_endpoint "$LOCAL_HEALTH_URL" &&
    check_endpoint "$PUBLIC_HEALTH_URL"
}

# -------------------------------------------------------------------
# Restart a specific commit and record its identity in PM2
# -------------------------------------------------------------------

restart_backend() {
  local commit="$1"

  echo "Restarting veda-backend for commit $commit"

  export VEDA_DEPLOY_COMMIT="$commit"

  pm2 restart veda-backend --update-env

  sleep "$POST_RESTART_WAIT_SECONDS"

  is_pm2_online || {
    echo "ERROR: PM2 process is not online."
    return 1
  }

  local running_commit
  running_commit="$(get_pm2_deploy_commit)" || return 1

  if [[ "$running_commit" != "$commit" ]]; then
    echo "ERROR: PM2 deployment identity mismatch."
    echo "Expected: $commit"
    echo "Actual:   ${running_commit:-missing}"
    return 1
  fi

  verify_health
}

# -------------------------------------------------------------------
# Rollback
# -------------------------------------------------------------------

rollback() {
  echo "=================================================="
  echo "DEPLOYMENT FAILED. Starting automatic rollback."
  echo "=================================================="

  if [[ "${HAS_VERIFIED_PREVIOUS:-false}" != "true" ||
        -z "${PREVIOUS_COMMIT:-}" ]]; then
    echo "No verified previous deployment is available."
    echo "Automatic rollback is not safe."
    exit 1
  fi

  cd "$PROJECT_DIR"

  if ! ensure_clean_tracked_tree; then
    echo "CRITICAL: Local changes prevent safe rollback."
    exit 1
  fi

  echo "Restoring previous commit: $PREVIOUS_COMMIT"

  if ! git checkout -B main "$PREVIOUS_COMMIT"; then
    echo "CRITICAL: Git rollback failed."
    exit 1
  fi

  cd "$BACKEND_DIR"

  if ! npm ci --include=dev; then
    echo "CRITICAL: Dependency installation failed during rollback."
    exit 1
  fi

  if ! restart_backend "$PREVIOUS_COMMIT"; then
    echo "CRITICAL: Previous backend could not be restored."
    exit 1
  fi

  if ! git -C "$PROJECT_DIR" update-ref \
    "$DEPLOYED_REF" "$PREVIOUS_COMMIT"; then
    echo "CRITICAL: Could not update deployment reference."
    exit 1
  fi

  echo "ROLLBACK SUCCESSFUL: $PREVIOUS_COMMIT restored."
  echo "GitHub Actions will report deployment failure."
  exit 1
}

# -------------------------------------------------------------------
# Main deployment
# -------------------------------------------------------------------

echo "=========================================="
echo "Starting Veda backend deployment"
echo "=========================================="

cd "$PROJECT_DIR"

ensure_clean_tracked_tree || {
  echo "Aborting deployment because the VPS has tracked changes."
  exit 1
}

CURRENT_HEAD="$(git rev-parse HEAD)"

echo "Fetching latest main..."
git fetch origin main

REMOTE_TARGET="$(git rev-parse origin/main)"

PREVIOUS_COMMIT=""
HAS_VERIFIED_PREVIOUS=false

# Prefer the explicit reference from a previously successful deployment.
if git rev-parse --verify --quiet "${DEPLOYED_REF}^{commit}" >/dev/null 2>&1; then

  PREVIOUS_COMMIT="$(git rev-parse "${DEPLOYED_REF}^{commit}")"

  if ! git merge-base --is-ancestor \
    "$PREVIOUS_COMMIT" "$REMOTE_TARGET"; then
    echo "ERROR: Recorded deployment commit is not an ancestor of origin/main."
    exit 1
  fi

  RUNNING_COMMIT="$(get_pm2_deploy_commit)" || {
    echo "ERROR: Cannot identify the running PM2 deployment."
    exit 1
  }

  if [[ "$RUNNING_COMMIT" != "$PREVIOUS_COMMIT" ]]; then
    echo "ERROR: PM2 running commit does not match deployment reference."
    echo "Recorded: $PREVIOUS_COMMIT"
    echo "Running:  $RUNNING_COMMIT"
    exit 1
  fi

  if ! is_pm2_online || ! verify_health; then
    echo "ERROR: Previously recorded deployment is not healthy."
    echo "Manual VPS inspection is required."
    exit 1
  fi

  HAS_VERIFIED_PREVIOUS=true

  echo "Verified previous deployment: $PREVIOUS_COMMIT"

else

  echo "No deployment reference exists yet."

  # Bootstrap only from an explicitly recorded PM2 commit.
  RUNNING_COMMIT="$(get_pm2_deploy_commit 2>/dev/null || true)"

  if [[ -n "$RUNNING_COMMIT" ]] &&
     git -C "$PROJECT_DIR" cat-file -e \
       "${RUNNING_COMMIT}^{commit}" 2>/dev/null &&
     git -C "$PROJECT_DIR" merge-base --is-ancestor \
       "$RUNNING_COMMIT" "$REMOTE_TARGET" &&
     is_pm2_online &&
     verify_health; then

    PREVIOUS_COMMIT="$RUNNING_COMMIT"
    HAS_VERIFIED_PREVIOUS=true

    echo "Verified running PM2 commit: $PREVIOUS_COMMIT"
  else
    echo "No reliable rollback target exists."
    echo "First deployment will proceed without automatic rollback."
  fi
fi

# -------------------------------------------------------------------
# Update source code
# -------------------------------------------------------------------

echo "Updating repository using fast-forward only..."

if ! git merge --ff-only origin/main; then
  echo "ERROR: Fast-forward update failed."
  exit 1
fi

TARGET_COMMIT="$(git rev-parse HEAD)"

echo "Target commit: $TARGET_COMMIT"

cd "$BACKEND_DIR"

# -------------------------------------------------------------------
# Install dependencies
# -------------------------------------------------------------------

echo "Installing backend dependencies..."

if ! npm ci --include=dev; then
  echo "ERROR: Dependency installation failed."

  if [[ "$HAS_VERIFIED_PREVIOUS" == "true" ]]; then
    rollback
  fi

  exit 1
fi

# -------------------------------------------------------------------
# Database migrations
# -------------------------------------------------------------------

echo "Running database migrations..."

if ! npm run migrate; then
  echo "ERROR: Database migration failed."
  echo "Automatic code rollback is intentionally disabled here."
  echo "Database migration status must be inspected manually."
  exit 1
fi

# IMPORTANT:
# Migrations are forward-only. Any code rollback after successful
# migrations requires backward-compatible database changes.

# -------------------------------------------------------------------
# Restart and verify
# -------------------------------------------------------------------

if ! restart_backend "$TARGET_COMMIT"; then
  echo "ERROR: New backend failed verification."

  if [[ "$HAS_VERIFIED_PREVIOUS" == "true" ]]; then
    rollback
  fi

  echo "No verified previous deployment exists for rollback."
  exit 1
fi

# -------------------------------------------------------------------
# Mark successful deployment
# -------------------------------------------------------------------

git -C "$PROJECT_DIR" update-ref \
  "$DEPLOYED_REF" "$TARGET_COMMIT"

echo "=========================================="
echo "Veda backend deployment successful"
echo "Commit: $TARGET_COMMIT"
echo "=========================================="
