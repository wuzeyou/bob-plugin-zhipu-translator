#!/bin/bash
set -euo pipefail

# ============================================================
# Bob Plugin Release Script
# Usage: bash release.sh [patch|minor|major]
# Default: patch (1.0.0 -> 1.0.1)
# ============================================================

BUMP_TYPE="${1:-patch}"
REPO="wuzeyou/bob-plugin-zhipu-translator"
INFO_FILE="src/info.json"
APPCAST_FILE="appcast.json"

# --- Check prerequisites ---
if [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "❌ GITHUB_TOKEN 环境变量未设置"
  echo "   export GITHUB_TOKEN=github_pat_xxx"
  exit 1
fi

# --- Read current version from info.json ---
CURRENT_VERSION=$(python3 -c "import json; print(json.load(open('$INFO_FILE'))['version'])")
echo "📌 当前版本: v${CURRENT_VERSION}"

# --- Bump version ---
IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT_VERSION"
case "$BUMP_TYPE" in
  major) MAJOR=$((MAJOR + 1)); MINOR=0; PATCH=0 ;;
  minor) MINOR=$((MINOR + 1)); PATCH=0 ;;
  patch) PATCH=$((PATCH + 1)) ;;
  *) echo "❌ 未知版本类型: $BUMP_TYPE (用 patch/minor/major)"; exit 1 ;;
esac
NEW_VERSION="${MAJOR}.${MINOR}.${PATCH}"
echo "🆕 新版本: v${NEW_VERSION}"

# --- Prompt for release description ---
read -p "📝 更新说明: " RELEASE_DESC
if [ -z "$RELEASE_DESC" ]; then
  echo "❌ 更新说明不能为空"
  exit 1
fi

# --- Update version in info.json ---
python3 -c "
import json
with open('$INFO_FILE', 'r') as f:
    data = json.load(f)
data['version'] = '${NEW_VERSION}'
with open('$INFO_FILE', 'w') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write('\n')
"
echo "✅ info.json 已更新"

# --- Build plugin ---
bash build.sh
PLUGIN_FILE="dist/zhipu-translator-v${NEW_VERSION}.bobplugin"
if [ ! -f "$PLUGIN_FILE" ]; then
  echo "❌ 构建失败，找不到 $PLUGIN_FILE"
  exit 1
fi

# --- Calculate SHA256 ---
SHA256=$(shasum -a 256 "$PLUGIN_FILE" | awk '{print $1}')
echo "🔑 SHA256: ${SHA256}"

# --- Update appcast.json ---
TIMESTAMP=$(python3 -c "import time; print(int(time.time() * 1000))")
DOWNLOAD_URL="https://github.com/${REPO}/releases/download/v${NEW_VERSION}/zhipu-translator-v${NEW_VERSION}.bobplugin"

python3 -c "
import json
with open('$APPCAST_FILE', 'r') as f:
    data = json.load(f)
new_entry = {
    'version': '${NEW_VERSION}',
    'desc': '''${RELEASE_DESC}''',
    'sha256': '${SHA256}',
    'url': '${DOWNLOAD_URL}',
    'minBobVersion': '1.15.0',
    'timestamp': ${TIMESTAMP}
}
data['versions'].insert(0, new_entry)
with open('$APPCAST_FILE', 'w') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write('\n')
"
echo "✅ appcast.json 已更新"

# --- Git commit & push ---
git add -A
git commit -m "release: v${NEW_VERSION} - ${RELEASE_DESC}"
git push origin main
echo "✅ 代码已推送"

# --- Create GitHub Release ---
echo "📦 创建 GitHub Release..."
RELEASE_RESPONSE=$(curl -s -X POST "https://api.github.com/repos/${REPO}/releases" \
  -H "Authorization: Bearer ${GITHUB_TOKEN}" \
  -H "Accept: application/vnd.github.v3+json" \
  -d "{
    \"tag_name\": \"v${NEW_VERSION}\",
    \"name\": \"v${NEW_VERSION}\",
    \"body\": $(python3 -c "import json; print(json.dumps('${RELEASE_DESC}'))"),
    \"draft\": false,
    \"prerelease\": false
  }")

RELEASE_ID=$(echo "$RELEASE_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null)
if [ -z "$RELEASE_ID" ]; then
  echo "❌ 创建 Release 失败:"
  echo "$RELEASE_RESPONSE"
  exit 1
fi
echo "✅ Release 已创建 (id: ${RELEASE_ID})"

# --- Upload plugin file to Release ---
echo "📤 上传插件包..."
UPLOAD_URL="https://uploads.github.com/repos/${REPO}/releases/${RELEASE_ID}/assets?name=zhipu-translator-v${NEW_VERSION}.bobplugin"
UPLOAD_RESPONSE=$(curl -s -X POST "$UPLOAD_URL" \
  -H "Authorization: Bearer ${GITHUB_TOKEN}" \
  -H "Content-Type: application/zip" \
  --data-binary "@${PLUGIN_FILE}")

ASSET_STATE=$(echo "$UPLOAD_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('state',''))" 2>/dev/null)
if [ "$ASSET_STATE" = "uploaded" ]; then
  echo "✅ 插件包已上传"
else
  echo "❌ 上传失败:"
  echo "$UPLOAD_RESPONSE"
  exit 1
fi

echo ""
echo "🎉 发布完成！"
echo "   版本: v${NEW_VERSION}"
echo "   Release: https://github.com/${REPO}/releases/tag/v${NEW_VERSION}"
echo "   下载: ${DOWNLOAD_URL}"
