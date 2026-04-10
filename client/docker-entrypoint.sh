#!/bin/sh
set -e

TARGET="/usr/share/nginx/html/assets/runtime-env.js"

echo "------------------------------------------------------------"
echo "Starting container..."
echo "Environment selected: ${ENV_NAME:-default}"
echo "------------------------------------------------------------"

if [ -z "$ENV_NAME" ]; then
  echo "No ENV_NAME provided, using default runtime-env.js"
else
  SOURCE="/usr/share/nginx/html/assets/runtime-env.${ENV_NAME}.js"

  if [ -f "$SOURCE" ]; then
    cp "$SOURCE" "$TARGET"
    echo "Loaded $SOURCE into $TARGET"
  else
    echo "Environment file not found for '${ENV_NAME}', falling back to default runtime-env.js"
    cp "/usr/share/nginx/html/assets/runtime-env.js" "$TARGET"
  fi
fi

echo "------------------------------------------------------------"
echo "Final runtime-env.js content:"
cat "$TARGET"
echo "------------------------------------------------------------"

exec "$@"
