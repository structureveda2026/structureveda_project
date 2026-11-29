# Veda Backend Deployment Reliability Hardening Report

**Target Script:** `scripts/deploy-backend.sh`  
**CI Workflow Inspected:** `.github/workflows/deploy-backend.yml`  
**Date:** 2026-11-28

---

## 1. Original Issues Discovered

A reliability audit of `scripts/deploy-backend.sh` and `.github/workflows/deploy-backend.yml` identified five critical failure modes:

1. **Conflated `curl` Transport Errors & HTTP Status Codes:**
   - The previous command `http_code="$(curl ... -w "%{http_code}" ... || echo "000")"` masked `curl` exit codes and could concatenate `000` onto output already emitted by `-w "%{http_code}"` when transport errors occurred.
   - Temp file cleanup depended on two manual `rm -f` calls rather than an `EXIT` trap, risking leaked `/tmp` files on abnormal termination.
2. **Unbounded Health-Check Retry Duration:**
   - Using `max_attempts=12`, `interval=5`, and `--max-time 10` without an overall wall-clock deadline meant a hanging endpoint could take up to ~180 seconds per endpoint (~360 seconds total) instead of the intended 60-second budget.
3. **Unreliable `ORIG_HEAD` Rollback Target:**
   - `.github/workflows/deploy-backend.yml` executes `git fetch origin main && git merge --ff-only origin/main && bash scripts/deploy-backend.sh` on the VPS.
   - Relying on `ORIG_HEAD` when `HEAD == origin/main` was unsafe because `ORIG_HEAD` is overwritten by any `git merge`, `git reset`, `git rebase`, or manual `git checkout` on the VPS—risking rollback to an unrelated historical commit or a stale ref.
4. **Silent `set -Eeuo pipefail` Aborts During `rollback()`:**
   - Commands inside `rollback()` (`git checkout`, `git reset`, `npm ci`, `pm2 restart`) were unguarded. Under `set -Eeuo pipefail`, any failure would terminate the script immediately without printing which restoration step failed.
5. **Unguarded Initial `pm2 restart veda-backend`:**
   - If `pm2 restart veda-backend` failed with a non-zero exit code, `set -Eeuo pipefail` aborted the script immediately, bypassing `rollback()` and leaving the backend down.

---

## 2. Changes Implemented

All changes were confined strictly to `scripts/deploy-backend.sh`. No Nginx configs, PM2 process names, database schemas, migration files, package scripts, or other deployment scripts were modified.

- Added global `ACTIVE_TEMP_FILE` tracking with an `EXIT` trap (`cleanup_temp_file`) to guarantee temporary response files are deleted on every execution path.
- Replaced `curl ... || echo "000"` with explicit exit-code capture (`curl_exit=0; http_code="$(curl ...)" || curl_exit=$?`) to separate transport failures from HTTP responses.
- Enforced an explicit 60-second wall-clock deadline (`HEALTH_CHECK_TIMEOUT_SECONDS=60`) per endpoint, clamping both `--max-time` and `sleep` to the remaining budget.
- Replaced `ORIG_HEAD` guessing with an explicit Git deployment reference (`refs/deploy/veda-backend-current`) verified via `git rev-parse --verify` and `git merge-base --is-ancestor`.
- Added explicit `if ! ...; then ... exit 1; fi` error diagnostics for every step inside `rollback()`.
- Guarded initial `pm2 restart veda-backend` so a restart failure immediately invokes `rollback()`.
- Preserved strict migration failure isolation (no automatic `migration:undo` and no automatic code rollback on migration failure).

---

## 3. Previous Commit Identification Strategy

- **Ref Used:** `refs/deploy/veda-backend-current` (stored inside `.git/refs/deploy/`, completely ignored by `git status`, `git diff`, `git merge`, and `git reset --hard`).
- **Resolution Logic:**
  1. If `CURRENT_HEAD != origin/main` (script invoked before fast-forward): `PREVIOUS_COMMIT` is `CURRENT_HEAD`.
  2. If `CURRENT_HEAD == origin/main` (outer CI command in `.github/workflows/deploy-backend.yml` already fast-forwarded `HEAD` prior to running `scripts/deploy-backend.sh`): the script reads `refs/deploy/veda-backend-current`, verifies it resolves to a valid commit, and confirms via `git merge-base --is-ancestor` that it is an ancestor of `origin/main`.
  3. **No Silent Guessing:** If `CURRENT_HEAD == origin/main` and `refs/deploy/veda-backend-current` is missing or invalid, the script aborts deployment with a clear diagnostic message and initialization instructions rather than guessing an unverified rollback target.
- **Update Timing:** `refs/deploy/veda-backend-current` is updated via `git update-ref` only after both local and public health checks pass (or after a verified-healthy rollback).

---

## 4. Health-Check Timeout Behavior

- **Constants:**
  - `HEALTH_CHECK_MAX_ATTEMPTS=12`
  - `HEALTH_CHECK_INTERVAL_SECONDS=5`
  - `HEALTH_CHECK_TIMEOUT_SECONDS=60`
  - `HEALTH_CHECK_CURL_MAX_TIME=10`
- **Behavior:**
  - `check_endpoint()` records `start_ts="$(date +%s)"` and computes `deadline=$((start_ts + HEALTH_CHECK_TIMEOUT_SECONDS))`.
  - Before each `curl` call, `--max-time` is clamped to the remaining seconds before `deadline`.
  - After a failed attempt, `sleep` duration is clamped to `min(interval, deadline - now)`.
  - Once `now >= deadline`, `check_endpoint()` returns `1` immediately, guaranteeing each endpoint check completes within ~60 seconds even if requests hang or time out.
  - Only `curl_exit == 0`, HTTP `200`, and valid JSON with `data.success === true` passes. Transport errors, HTTP 502/503/504, invalid JSON, and `{"success":false}` are rejected and retried until the deadline or max attempts.

---

## 5. Rollback Failure Handling

`rollback()` now explicitly checks and reports failures at every stage without letting `set -Eeuo pipefail` swallow diagnostics:

1. **Previous Commit Verification:** Validates `PREVIOUS_COMMIT` is non-empty and resolves to a valid commit (`git rev-parse --verify --quiet "${PREVIOUS_COMMIT}^{commit}"`).
2. **Git Checkout:** `git checkout -B main "$PREVIOUS_COMMIT"` — on failure prints `ROLLBACK FAILURE CRITICAL: Failed during step 'git checkout -B main ...'` and exits `1`.
3. **Git Reset:** `git reset --hard "$PREVIOUS_COMMIT"` — on failure prints `ROLLBACK FAILURE CRITICAL: Failed during step 'git reset --hard ...'` and exits `1`.
4. **Dependency Installation:** `npm ci --include=dev` — on failure prints `ROLLBACK FAILURE CRITICAL: Failed during step 'npm ci --include=dev' ...` and exits `1`.
5. **PM2 Restart:** `pm2 restart veda-backend` — on failure prints `ROLLBACK FAILURE CRITICAL: Failed during step 'pm2 restart veda-backend' ...` and exits `1`.
6. **Restored-Version Health Verification:** Runs `verify_health` (both local and public endpoints).
   - `ROLLBACK SUCCESS` is printed **only** if both local and public health checks pass.
   - If health checks fail, prints `ROLLBACK FAILURE CRITICAL: Failed during step 'restored-version health verification' ...`.
7. **Exit Status:** `rollback()` always terminates with `exit 1` so GitHub Actions accurately marks the deployment as failed.

---

## 6. PM2 Failure Handling

- The initial `pm2 restart veda-backend` is guarded with:
  ```bash
  if ! pm2 restart veda-backend; then
    echo "ERROR: Initial 'pm2 restart veda-backend' failed for commit $TARGET_COMMIT."
    rollback
  fi
  ```
- All PM2 commands use `pm2` (`pm2 restart veda-backend`, `pm2 jlist`), with zero `npm2` typos.
- If `pm2 restart veda-backend` fails, the script does not abort silently; it immediately invokes `rollback()` using the verified `PREVIOUS_COMMIT`.

---

## 7. Migration Safety

- `npm run migrate` runs before `pm2 restart veda-backend`.
- If `npm run migrate` fails:
  - Deployment stops immediately (`exit 1`).
  - Automatic migration undo (`sequelize-cli db:migrate:undo` / `npm run migration:undo`) is **never** executed.
  - Code rollback is **not** performed automatically, avoiding code/schema mismatch.
  - An explicit message is printed stating the database was not restored and manual database inspection on the VPS is required.
- **Schema Compatibility Note:** If `npm run migrate` succeeds and the subsequent PM2 restart or HTTP health check fails, `rollback()` restores the previous application code while the database remains at the newer schema version. All database migrations must therefore be backward-compatible with the immediately preceding backend release.

---

## 8. Syntax and Test Results

- **Bash Syntax Check:**
  - Command: `bash -n scripts/deploy-backend.sh`
  - Result: **PASS** (exit code `0`, no syntax errors; verified LF line endings with zero CR bytes).
- **Controlled Mock Tests (Local Isolated Temp Repo + Mocked `curl`, `npm`, `pm2`):**
  - `curl` transport failure (exit `7`) -> **PASS** (reported transport error, exited non-zero).
  - HTTP `502` response -> **PASS** (rejected, retried, exited non-zero).
  - Invalid JSON on HTTP `200` -> **PASS** (rejected, exited non-zero).
  - Valid JSON with `{"success":false}` on HTTP `200` -> **PASS** (rejected, exited non-zero).
  - Valid JSON with `{"success":true}` on HTTP `200` -> **PASS** (accepted).
  - `rollback()` with `npm ci` failure -> **PASS** (printed critical step error, did not print `ROLLBACK SUCCESS`, exited non-zero).
  - `rollback()` with `pm2 restart` failure -> **PASS** (printed critical step error, did not print `ROLLBACK SUCCESS`, exited non-zero).
  - `rollback()` with restored-version health failure -> **PASS** (printed `ROLLBACK FAILURE CRITICAL`, did not print `ROLLBACK SUCCESS`, exited non-zero).
  - `rollback()` with invalid `PREVIOUS_COMMIT` -> **PASS** (printed critical verification error, exited non-zero).
  - `rollback()` with healthy previous version -> **PASS** (printed `ROLLBACK SUCCESS`, updated `refs/deploy/veda-backend-current`, exited non-zero `1`).
- *Note: No production VPS deployment or destructive live rollback was executed.*

---

## 9. Remaining Deployment Risks

1. **First-Run Bootstrap with Outer CI Fast-Forward:**
   - Because `.github/workflows/deploy-backend.yml` currently runs `git fetch origin main && git merge --ff-only origin/main && bash scripts/deploy-backend.sh`, on the very first run after deploying this hardened script, `HEAD` will already equal `origin/main` while `refs/deploy/veda-backend-current` does not yet exist on the VPS.
   - Per safety rules, the script will refuse to guess a rollback target and abort until initialized once on the VPS with:
     `git -C /var/www/veda-structure update-ref refs/deploy/veda-backend-current <currently-running-commit-sha>`
     (or until `.github/workflows/deploy-backend.yml` is updated to invoke `bash scripts/deploy-backend.sh` without the redundant pre-merge).
2. **Backward-Incompatible Migrations:**
   - Because database migrations are never automatically rolled back, deploying a destructive/non-backward-compatible migration followed by a code rollback will leave the older code running against the newer schema.
3. **PM2 Daemon Unavailability:**
   - If the PM2 daemon itself is dead or unresponsive on the VPS, both the initial `pm2 restart` and the rollback `pm2 restart` will fail and require manual SSH intervention.

---

## Final Verdict

**READY FOR STAGING DEPLOYMENT TEST**
