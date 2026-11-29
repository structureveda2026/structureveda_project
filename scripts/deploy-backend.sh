#!/usr/bin/env bash

set -Eeuo pipefail

PROJECT_DIR="/var/www/veda-structure"
BACKEND_DIR="$PROJECT_DIR/backend"
NODE_BIN="/home/deploy/.nvm/versions/node/v24.21.0/bin"
LOCAL_HEALTH_URL="http://127.0.0.1:5000/api/health"
PUBLIC_HEALTH_URL="https://api.vedastructure.com/api/health"

# Explicit Git ref tracking the last known successfully deployed backend commit.
DEPLOYED_REF="refs/deploy/veda-backend-current"

# Health-check polling configuration: bounded by an overall wall-clock deadline.
HEALTH_CHECK_MAX_ATTEMPTS=12
HEALTH_CHECK_INTERVAL_SECONDS=5
HEALTH_CHECK_TIMEOUT_SECONDS=60
HEALTH_CHECK_CURL_MAX_TIME=10

# Ensure Node.js, npm and PM2 are available in non-interactive SSH sessions.
export PATH="$NODE_BIN:$PATH"

# Track any temporary response file for cleanup on unexpected exit/signals.
ACTIVE_TEMP_FILE=""
cleanup_temp_file() {
  if [ -n "${ACTIVE_TEMP_FILE:-}" ] && [ -f "$ACTIVE_TEMP_FILE" ]; then
    rm -f "$ACTIVE_TEMP_FILE"
    ACTIVE_TEMP_FILE=""
  fi
}
trap cleanup_temp_file EXIT

# 1. Prevent overlapping deployments on the VPS using flock.
exec 9>/tmp/veda-backend-deploy.lock
flock -n 9 || {
  echo "Another deployment is already running."
  exit 1
}

# -----------------------------------------------------------------------------
# Reusable Health Check Functions
# -----------------------------------------------------------------------------

check_endpoint() {
  local url="$1"
  local max_attempts="$HEALTH_CHECK_MAX_ATTEMPTS"
  local interval="$HEALTH_CHECK_INTERVAL_SECONDS"
  local timeout_seconds="$HEALTH_CHECK_TIMEOUT_SECONDS"
  local attempt=1

  local start_ts
  start_ts="$(date +%s)"
  local deadline=$((start_ts + timeout_seconds))

  echo "Verifying health endpoint: $url (max ${max_attempts} attempts, overall deadline ${timeout_seconds}s)..."

  while [ "$attempt" -le "$max_attempts" ]; do
    local now
    now="$(date +%s)"
    if [ "$now" -ge "$deadline" ] && [ "$attempt" -gt 1 ]; then
      echo "ERROR: Overall health-check deadline (${timeout_seconds}s) reached for $url."
      return 1
    fi

    local remaining=$((deadline - now))
    local curl_timeout="$HEALTH_CHECK_CURL_MAX_TIME"
    if [ "$remaining" -gt 0 ] && [ "$remaining" -lt "$curl_timeout" ]; then
      curl_timeout="$remaining"
    elif [ "$remaining" -le 0 ]; then
      curl_timeout=1
    fi

    local response_file
    response_file="$(mktemp)"
    ACTIVE_TEMP_FILE="$response_file"

    local curl_exit=0
    local http_code=""
    http_code="$(curl -sS -o "$response_file" -w "%{http_code}" --max-time "$curl_timeout" "$url" 2>/dev/null)" || curl_exit=$?

    if [ "$curl_exit" -ne 0 ]; then
      echo "Attempt $attempt/$max_attempts: curl transport error (exit $curl_exit, HTTP ${http_code:-none}) for $url."
    elif [ "$http_code" = "200" ]; then
      # Validate JSON payload: must be valid JSON containing "success": true
      if node -e '
        const fs = require("fs");
        try {
          const raw = fs.readFileSync(process.argv[1], "utf8");
          const data = JSON.parse(raw);
          if (data && data.success === true) {
            process.exit(0);
          }
          process.exit(1);
        } catch {
          process.exit(1);
        }
      ' "$response_file" 2>/dev/null; then
        rm -f "$response_file"
        ACTIVE_TEMP_FILE=""
        echo "SUCCESS: Health check PASSED for $url on attempt $attempt (HTTP 200, success: true)."
        return 0
      else
        echo "Attempt $attempt/$max_attempts: $url returned HTTP 200, but JSON validation failed (expected valid JSON with '\"success\":true')."
      fi
    else
      echo "Attempt $attempt/$max_attempts: $url returned HTTP $http_code (expected 200)."
    fi

    rm -f "$response_file"
    ACTIVE_TEMP_FILE=""

    now="$(date +%s)"
    if [ "$now" -ge "$deadline" ]; then
      echo "ERROR: Overall health-check deadline (${timeout_seconds}s) reached for $url."
      return 1
    fi

    if [ "$attempt" -lt "$max_attempts" ]; then
      remaining=$((deadline - now))
      local sleep_duration="$interval"
      if [ "$remaining" -lt "$sleep_duration" ]; then
        sleep_duration="$remaining"
      fi
      if [ "$sleep_duration" -gt 0 ]; then
        sleep "$sleep_duration"
      fi
    fi

    attempt=$((attempt + 1))
  done

  echo "ERROR: Health check FAILED for $url after $max_attempts attempts."
  return 1
}

verify_health() {
  echo "--------------------------------------"
  echo "Running health checks on endpoints..."
  echo "--------------------------------------"

  if ! check_endpoint "$LOCAL_HEALTH_URL"; then
    echo "ERROR: Local health verification failed ($LOCAL_HEALTH_URL)."
    return 1
  fi

  if ! check_endpoint "$PUBLIC_HEALTH_URL"; then
    echo "ERROR: Public health verification failed ($PUBLIC_HEALTH_URL)."
    return 1
  fi

  echo "--------------------------------------"
  echo "All health checks passed successfully."
  echo "--------------------------------------"
  return 0
}

# -----------------------------------------------------------------------------
# Automatic Code Rollback Function
# Note: Migrations are never automatically undone. If a migration succeeded
# prior to a code rollback, the database schema remains at the newer version;
# all migrations must therefore remain backward-compatible with the previous
# release.
# -----------------------------------------------------------------------------

rollback() {
  echo "============================================================"
  echo "ALERT: Deployment verification failed."
  echo "Initiating automatic code rollback to verified commit: ${PREVIOUS_COMMIT:-UNSET}"
  echo "============================================================"

  if [ -z "${PREVIOUS_COMMIT:-}" ] || ! git -C "$PROJECT_DIR" rev-parse --verify --quiet "${PREVIOUS_COMMIT}^{commit}" >/dev/null 2>&1; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'verify previous commit reference'."
    echo "PREVIOUS_COMMIT ('${PREVIOUS_COMMIT:-}') is missing or invalid. Immediate manual intervention on the VPS is required."
    exit 1
  fi

  if ! cd "$PROJECT_DIR"; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'change directory to $PROJECT_DIR'."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  echo "Restoring previous Git commit ($PREVIOUS_COMMIT)..."
  if ! git checkout -B main "$PREVIOUS_COMMIT"; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'git checkout -B main $PREVIOUS_COMMIT'."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  if ! git reset --hard "$PREVIOUS_COMMIT"; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'git reset --hard $PREVIOUS_COMMIT'."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  if ! cd "$BACKEND_DIR"; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'change directory to $BACKEND_DIR'."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  echo "Re-installing dependencies for previous version..."
  if ! npm ci --include=dev; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'npm ci --include=dev' for commit $PREVIOUS_COMMIT."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  echo "Restarting PM2 backend with previous version..."
  if ! pm2 restart veda-backend; then
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'pm2 restart veda-backend' for commit $PREVIOUS_COMMIT."
    echo "Immediate manual intervention on the VPS is required."
    exit 1
  fi

  echo "Waiting for rolled-back backend to initialize..."
  sleep 5

  echo "Verifying health of restored previous version..."
  if verify_health; then
    if ! git -C "$PROJECT_DIR" update-ref "$DEPLOYED_REF" "$PREVIOUS_COMMIT"; then
      echo "WARNING: Rollback succeeded and is healthy, but failed to update $DEPLOYED_REF."
    fi
    echo "============================================================"
    echo "ROLLBACK SUCCESS: Previous version ($PREVIOUS_COMMIT) was"
    echo "successfully restored and verified healthy (local & public)."
    echo "The new deployment failed and was safely rolled back."
    echo "============================================================"
  else
    echo "============================================================"
    echo "ROLLBACK FAILURE CRITICAL: Failed during step 'restored-version health verification' for commit $PREVIOUS_COMMIT."
    echo "Immediate manual inspection of the VPS is required."
    echo "============================================================"
  fi

  # Always exit with non-zero status after rollback so GitHub Actions reports failure.
  exit 1
}

# -----------------------------------------------------------------------------
# Main Deployment Workflow
# -----------------------------------------------------------------------------

echo "======================================"
echo "Starting Veda backend deployment"
echo "======================================"

cd "$PROJECT_DIR"

# 2. Check for tracked Git modifications before deployment. Do not overwrite local tracked changes.
echo "Checking for local tracked Git modifications..."
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "ERROR: Local tracked Git modifications detected in $PROJECT_DIR."
  echo "Aborting deployment to avoid overwriting local changes."
  git status --short -uno
  exit 1
fi

# 3. Fetch origin/main and reliably establish the previously deployed commit SHA.
CURRENT_HEAD="$(git rev-parse HEAD)"

echo "Fetching latest main from origin..."
git fetch origin main

REMOTE_TARGET="$(git rev-parse origin/main)"

PREVIOUS_COMMIT=""
if [ "$CURRENT_HEAD" != "$REMOTE_TARGET" ]; then
  # Normal case: working tree has not been fast-forwarded yet, so CURRENT_HEAD is the deployed version.
  PREVIOUS_COMMIT="$CURRENT_HEAD"
elif git rev-parse --verify --quiet "${DEPLOYED_REF}^{commit}" >/dev/null 2>&1; then
  # Outer CI already fast-forwarded HEAD to origin/main before running this script.
  # Use the explicit deployment ref written by the previous successful deployment.
  CANDIDATE_PREVIOUS="$(git rev-parse "${DEPLOYED_REF}^{commit}")"
  if git merge-base --is-ancestor "$CANDIDATE_PREVIOUS" "$REMOTE_TARGET"; then
    PREVIOUS_COMMIT="$CANDIDATE_PREVIOUS"
    echo "Notice: Working tree already at target commit; using verified $DEPLOYED_REF: $PREVIOUS_COMMIT"
  else
    echo "ERROR: Explicit deployment ref $DEPLOYED_REF ($CANDIDATE_PREVIOUS) is not an ancestor of origin/main ($REMOTE_TARGET)."
    echo "Cannot reliably establish rollback target. Aborting deployment."
    exit 1
  fi
else
  echo "ERROR: Working tree HEAD already matches origin/main ($REMOTE_TARGET) and explicit deployment ref ($DEPLOYED_REF) is not initialized."
  echo "Cannot reliably establish the previously deployed commit for safe rollback."
  echo "To initialize once on the VPS after verifying the running commit, run:"
  echo "  git -C $PROJECT_DIR update-ref $DEPLOYED_REF <verified-previous-commit-sha>"
  exit 1
fi

echo "Verified previous deployed commit: $PREVIOUS_COMMIT"

# 4. Update using fast-forward-only.
echo "Updating repository (fast-forward only)..."
if ! git merge --ff-only origin/main; then
  echo "ERROR: Fast-forward merge from origin/main failed."
  echo "Aborting deployment."
  exit 1
fi

TARGET_COMMIT="$(git rev-parse HEAD)"
echo "Target deployment commit: $TARGET_COMMIT"

# 5. Run npm ci --include=dev in backend.
cd "$BACKEND_DIR"

echo "Installing production and migration dependencies..."
npm ci --include=dev

# 6. Run pending database migrations (never attempt automatic migration undo).
echo "Running pending database migrations..."
if ! npm run migrate; then
  echo "============================================================"
  echo "ERROR: Database migration failed. Stopping deployment."
  echo "Automatic database migration undo is disabled for safety."
  echo "The database has NOT been automatically restored."
  echo "Code has NOT been rolled back automatically to avoid schema mismatch."
  echo "Manual database inspection on the VPS is required."
  echo "============================================================"
  exit 1
fi

# 7. Restart veda-backend using pm2 restart veda-backend with explicit failure handling.
echo "Restarting PM2 backend..."
if ! pm2 restart veda-backend; then
  echo "ERROR: Initial 'pm2 restart veda-backend' failed for commit $TARGET_COMMIT."
  rollback
fi

# 8. Wait for the application to start.
echo "Waiting for backend process to initialize..."
sleep 5

# Informational PM2 status check
echo "Checking PM2 process status..."
pm2 jlist | node -e '
let input = "";
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  try {
    const processes = JSON.parse(input);
    const app = processes.find(p => p.name === "veda-backend");

    if (!app || app.pm2_env.status !== "online") {
      console.warn("WARNING: veda-backend is not reported online yet in PM2.");
    } else {
      console.log("SUCCESS: veda-backend is online in PM2.");
    }
  } catch (error) {
    console.warn("Could not parse PM2 status JSON:", error.message);
  }
});
' || true

# 9-12. Verify both local and public health endpoints with retries.
# 13. If either health check fails after restart, trigger automatic code rollback.
if ! verify_health; then
  rollback
fi

# Record successful deployment commit in explicit Git ref for future rollbacks.
git -C "$PROJECT_DIR" update-ref "$DEPLOYED_REF" "$TARGET_COMMIT"

echo "======================================"
echo "Veda backend deployment successful"
echo "Commit: $TARGET_COMMIT"
echo "======================================"
