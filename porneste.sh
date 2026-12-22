#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")"

need_node() {
  command -v node >/dev/null 2>&1 || return 1
  node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)'
}

if ! need_node; then
  if command -v brew >/dev/null 2>&1; then
    echo "Instalez Node.js."
    brew install node
  else
    echo "Lipsește Node.js 20+. Instalează-l de pe https://nodejs.org și rulează din nou ./porneste.sh"
    exit 1
  fi
fi

node scripts/setup.mjs --start "$@"
