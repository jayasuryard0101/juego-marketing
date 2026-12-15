#!/usr/bin/env bash
# Serve the Juego Studios blog locally.
# Usage: ./run.sh [port]      (default port: 8000)

set -e
cd "$(dirname "$0")"

PORT="${1:-8000}"
URL="http://localhost:${PORT}"

# Find a free port if the chosen one is busy
while lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  echo "Port $PORT is busy, trying $((PORT + 1))..."
  PORT=$((PORT + 1))
  URL="http://localhost:${PORT}"
done

echo "Serving Juego Studios website at $URL  (Ctrl+C to stop)"

# Open the browser shortly after the server starts
( sleep 1
  if command -v open >/dev/null 2>&1; then open "$URL"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL"
  fi ) &

if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  exec python -m SimpleHTTPServer "$PORT"
elif command -v npx >/dev/null 2>&1; then
  exec npx --yes serve -l "$PORT" .
else
  echo "Error: install Python 3 or Node.js to run the local server." >&2
  exit 1
fi
