# Bob 智谱翻译插件

基于 [智谱 AI (Zhipu/GLM)](https://open.bigmodel.cn/) API 的 [Bob](https://bobtranslate.com/) 翻译插件。

## 功能

- 支持 Coding Plan 独立 Base URL
- 自定义模型名称和 API 路径
- Thinking（深度思考）模式开关
- 流式输出
- 润色模式（源语言 = 目标语言时自动切换）
- 翻译 / 润色独立 System & User Prompt 设置
- Temperature 可调

## 安装

### 手动安装

1. 下载最新 [Release](https://github.com/wuzeyou/bob-plugin-zhipu-translator/releases) 中的 `.bobplugin` 文件
2. 双击安装到 Bob

### 从源码构建

```bash
git clone https://github.com/wuzeyou/bob-plugin-zhipu-translator.git
cd bob-plugin-zhipu-translator
bash build.sh
# 双击 dist/zhipu-translator-v*.bobplugin 安装
```

## 配置

| 选项 | 说明 | 默认值 |
|------|------|--------|
| API Key | 智谱 AI API Key | - |
| API Base URL | API 基础地址 | `https://open.bigmodel.cn/api/coding/paas/v4` |
| API Path | API 路径 | `/chat/completions` |
| 模型名称 | GLM 模型 | `glm-4-flash` |
| Thinking 模式 | 深度思考开关 | 关闭 |
| 流式输出 | 实时显示结果 | 开启 |
| Temperature | 生成温度 (0-1) | `0.2` |
| 翻译 / 润色 Prompt | 各自独立可自定义 | 内置英文 Prompt |

## 获取 API Key

1. 访问 [智谱 AI 开放平台](https://open.bigmodel.cn/)
2. 注册账号并在 [API Keys](https://open.bigmodel.cn/usercenter/apikeys) 页面创建 Key

## 要求

- Bob 1.15.0+
- macOS

## License

MIT
