#!/bin/sh
# Builds css/tailwind.css from the Tailwind theme and class names in index.html.
# Run it after adding or changing class names:  sh tools/build-css.sh
# Needs Node.js. The first run downloads Tailwind into a temporary folder.
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
(cd "$tmp" && npm init -y >/dev/null && npm install --silent --no-audit --no-fund tailwindcss@3.4.19 @tailwindcss/forms@0.5 @tailwindcss/container-queries@0.1)
# the theme is the <script id="tailwind-config"> block in index.html
awk '/<script id="tailwind-config">/{on=1; sub(/.*<script id="tailwind-config">/,"")} on{ if (sub(/<\/script>.*/,"")) {print; exit} print }' "$root/index.html" > "$tmp/theme.js"
cat > "$tmp/tailwind.config.js" <<CONFIG
const theme = require('./theme.js');
module.exports = Object.assign({}, theme, {
  content: ['$root/index.html', '$root/js/*.js'],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
});
CONFIG
printf '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' > "$tmp/in.css"
(cd "$tmp" && npx tailwindcss -c tailwind.config.js -i in.css -o "$root/css/tailwind.css" --minify)
