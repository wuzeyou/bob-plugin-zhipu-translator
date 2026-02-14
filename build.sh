#!/bin/bash
# Build script for bob-plugin-zhipu-translator
# Produces a .bobplugin file (zip archive)

set -e

PLUGIN_NAME="zhipu-translator"
VERSION=$(grep '"version"' src/info.json | head -1 | sed 's/.*: *"\(.*\)".*/\1/')
OUTPUT_DIR="dist"
OUTPUT_FILE="${OUTPUT_DIR}/${PLUGIN_NAME}-v${VERSION}.bobplugin"

echo "Building ${PLUGIN_NAME} v${VERSION}..."

# Clean
rm -rf "${OUTPUT_DIR}"
mkdir -p "${OUTPUT_DIR}"

# Create plugin archive
cd src
zip -r "../${OUTPUT_FILE}" . -x ".*" -x "__MACOSX/*"
cd ..

echo "✅ Built: ${OUTPUT_FILE}"
echo ""
echo "安装方法："
echo "  双击 ${OUTPUT_FILE} 即可安装到 Bob"
echo "  或拖拽到 Bob 偏好设置 → 插件 页面"
