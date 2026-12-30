#!/bin/sh
# Read-only, non-destructive live verification check for Independent Innovators.
# Works on macOS /bin/sh with curl.
# Usage: sh scripts/check_live.sh [https://independent-innovators.onrender.com]
set -u

BASE="${1:-https://independent-innovators.onrender.com}"
BASE="${BASE%/}"
FAILS=0

pass() { printf "PASS  %s\n" "$1"; }
fail() { printf "FAIL  %s\n" "$1"; FAILS=$((FAILS + 1)); }

echo "Checking $BASE ..."

# 1. Health endpoint (GET and HEAD)
HEALTH_CODE=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/api/health")
[ "$HEALTH_CODE" = "200" ] && pass "GET /api/health -> 200" || fail "GET /api/health -> $HEALTH_CODE (expected 200)"

HEAD_CODE=$(curl -sS -I -o /dev/null -w "%{http_code}" "$BASE/api/health")
[ "$HEAD_CODE" = "200" ] && pass "HEAD /api/health -> 200" || fail "HEAD /api/health -> $HEAD_CODE (expected 200)"

# 2. Security headers on homepage
HEADERS=$(curl -sS -D - -o /dev/null "$BASE/")
echo "$HEADERS" | grep -iq "^content-security-policy:" && pass "Content-Security-Policy header present" || fail "Missing Content-Security-Policy header"
echo "$HEADERS" | grep -iq "^x-content-type-options:.*nosniff" && pass "X-Content-Type-Options: nosniff" || fail "Missing X-Content-Type-Options: nosniff"
echo "$HEADERS" | grep -iq "^x-frame-options:.*DENY" && pass "X-Frame-Options: DENY" || fail "Missing X-Frame-Options: DENY"
echo "$HEADERS" | grep -iq "^strict-transport-security:" && pass "Strict-Transport-Security header present" || fail "Missing Strict-Transport-Security header"
echo "$HEADERS" | grep -iq "^permissions-policy:" && pass "Permissions-Policy header present" || fail "Missing Permissions-Policy header"
echo "$HEADERS" | grep -iq "^content-security-policy:.*fonts\.googleapis\.com" && fail "CSP still references fonts.googleapis.com" || pass "CSP does not allow Google Fonts"
echo "$HEADERS" | grep -iq "^content-security-policy:.*form-action 'self'" && pass "CSP includes form-action 'self'" || fail "CSP missing form-action 'self'"

# 3. API docs hidden in production (must not return 200 Swagger/OpenAPI JSON)
OPENAPI_HEADERS=$(curl -sS -D - -o /dev/null "$BASE/openapi.json")
OPENAPI_CODE=$(echo "$OPENAPI_HEADERS" | head -n 1 | awk '{print $2}')
OPENAPI_CT=$(echo "$OPENAPI_HEADERS" | grep -i "^content-type:" | head -n 1)
if [ "$OPENAPI_CODE" = "404" ] || echo "$OPENAPI_CT" | grep -iq "text/html"; then
  pass "/openapi.json is not exposed"
else
  fail "/openapi.json exposed (HTTP $OPENAPI_CODE, $OPENAPI_CT)"
fi

# 4. Unauthenticated access to private & admin endpoints rejected (401)
for ENDPOINT in /api/auth/me /api/profile/me /api/profile/me/badges /api/trackers /api/admin/reports /api/admin/images; do
  CODE=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE$ENDPOINT")
  [ "$CODE" = "401" ] && pass "GET $ENDPOINT (unauth) -> 401" || fail "GET $ENDPOINT (unauth) -> $CODE (expected 401)"
done

# 5. Cache-Control: no-store on private API endpoint
CC=$(curl -sS -D - -o /dev/null "$BASE/api/auth/me" | grep -i "^cache-control:" | head -n 1)
echo "$CC" | grep -iq "no-store" && pass "Cache-Control: no-store on /api/auth/me" || fail "Missing Cache-Control: no-store on /api/auth/me"

echo ""
if [ "$FAILS" -eq 0 ]; then
  echo "ALL CHECKS PASSED."
  exit 0
else
  echo "$FAILS CHECK(S) FAILED."
  exit 1
fi
