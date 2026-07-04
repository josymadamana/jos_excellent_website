#!/usr/bin/env bash
# Starts a local static file server for this website and prints the URL.
# Works on macOS, Linux, WSL, and Git Bash (Windows) — picks whatever
# server command is available (python3, python, php, or node/npx).

set -euo pipefail

PORT="${1:-8000}"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Find the next free port starting from $PORT.
is_port_free() {
  if command -v lsof >/dev/null 2>&1; then
    ! lsof -i ":$1" -sTCP:LISTEN >/dev/null 2>&1
  elif command -v netstat >/dev/null 2>&1; then
    ! netstat -an 2>/dev/null | grep -q "[.:]$1 .*LISTEN"
  else
    true
  fi
}

while ! is_port_free "$PORT"; do
  PORT=$((PORT + 1))
done

URL="http://localhost:$PORT/index.html"

open_browser() {
  case "$(uname -s)" in
    Darwin) command -v open >/dev/null 2>&1 && open "$URL" ;;
    Linux)  command -v xdg-open >/dev/null 2>&1 && xdg-open "$URL" >/dev/null 2>&1 ;;
    MINGW*|MSYS*|CYGWIN*) command -v start >/dev/null 2>&1 && start "$URL" ;;
  esac
}

echo "Serving $DIR"
echo "URL: $URL"
echo "Press Ctrl+C to stop."

( sleep 1; open_browser ) &

cd "$DIR"
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server "$PORT" 2>/dev/null || exec python -m SimpleHTTPServer "$PORT"
elif command -v php >/dev/null 2>&1; then
  exec php -S "localhost:$PORT"
elif command -v npx >/dev/null 2>&1; then
  exec npx --yes http-server -p "$PORT"
else
  echo "Error: no suitable server found (need python3, python, php, or npx)." >&2
  exit 1
fi
