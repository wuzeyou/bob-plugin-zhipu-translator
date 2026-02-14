# Bob 智谱翻译插件 (Zhipu/GLM Translator)

基于智谱 AI (Zhipu/GLM) API 的 [Bob](https://bobtranslate.com) 翻译插件。

## 为什么需要这个插件？

Bob 官方虽然内置了智谱 API 支持，但存在以下问题：

1. **不支持 Coding Plan 独立 Base URL** — 智谱的 Coding Plan 使用独立的 API 端点，官方插件无法配置
2. **不支持关闭 Thinking 模式** — 默认开启 Thinking 的模型（如 GLM-5 等）翻译时会非常慢
3. **自定义程度不够** — 无法自定义模型名称、API 路径、Prompt 等

本插件解决了以上所有问题。

## 功能特性

- ✅ **自定义 API Base URL** — 支持标准版、Coding Plan 等任意端点
- ✅ **自定义 API Path** — 默认 `/chat/completions`，可按需修改
- ✅ **自定义模型名称** — 支持 glm-4-flash、glm-4-plus、glm-4-air 等任意模型
- ✅ **Thinking 模式开关** — 可关闭深度思考，大幅提升翻译速度
- ✅ **流式输出** — 实时显示翻译结果
- ✅ **Thinking 过程展示** — 开启 Thinking 时，Bob 1.15.0+ 可展示思考过程
- ✅ **自定义 Prompt** — 支持自定义 System Prompt 和 User Prompt
- ✅ **API Key 验证** — 一键验证配置是否正确

## 安装

### 手动安装

1. 下载 [最新 Release](https://github.com/nicewu/bob-plugin-zhipu-translator/releases) 中的 `.bobplugin` 文件
2. 双击 `.bobplugin` 文件即可安装到 Bob

### 从源码构建

```bash
git clone https://github.com/nicewu/bob-plugin-zhipu-translator.git
cd bob-plugin-zhipu-translator
./build.sh
# 生成的文件在 dist/ 目录下
```

## 配置

安装插件后，在 Bob 偏好设置 → 服务 中找到「智谱翻译」，点击配置：

| 选项 | 说明 | 默认值 |
|------|------|--------|
| API Key | 智谱 AI 的 API Key | (必填) |
| API Base URL | API 基础地址 | `https://open.bigmodel.cn/api/paas/v4` |
| API Path | API 路径 | `/chat/completions` |
| 模型名称 | 使用的模型 | `glm-4-flash` |
| Thinking 模式 | 是否启用深度思考 | 关闭 |
| 流式输出 | 是否启用流式输出 | 开启 |
| 自定义 System Prompt | 自定义系统提示词 | (留空使用默认) |
| 自定义 User Prompt | 自定义用户提示词 | (留空使用默认) |

### Coding Plan 配置示例

如果你使用智谱的 Coding Plan，将 API Base URL 修改为对应的端点地址即可。

### 关闭 Thinking 模式

对于默认开启 Thinking 的模型（如部分 GLM-5 系列），将 Thinking 模式设置为「关闭」可显著提升翻译速度。

## 获取 API Key

1. 访问 [智谱 AI 开放平台](https://open.bigmodel.cn)
2. 注册/登录账号
3. 在 [API Keys 页面](https://open.bigmodel.cn/usercenter/apikeys) 创建 API Key

## 系统要求

- Bob 1.15.0+（需要 thinkInfo 支持）
- macOS

## 许可

MIT License
