# TranslationGateway

拦截网页 API 响应，自动翻译指定 JSON 字段。支持 Google Translate 和 LLM（OpenAI 兼容）两种翻译引擎，带有 IndexedDB 持久缓存。

## 功能

- **XHR / Fetch 双拦截** — 自动捕获匹配的 API 响应并翻译指定字段
- **双引擎** — Google Translate（免费、无需配置）/ LLM（OpenAI / DeepSeek / Ollama 等兼容端点）
- **灵活规则** — 按站点 + 路径正则匹配，支持自定义翻译字段、Markdown 保护、追加原文等
- **持久缓存** — IndexedDB 缓存翻译结果，避免重复请求
- **图形化设置面板** — 通过油猴菜单打开，所有配置可视化管理

## 安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 浏览器扩展
2. 点击链接直接安装脚本：[📥 安装 TranslationGateway](https://raw.githubusercontent.com/Qalxry/TranslationGateway/refs/heads/main/TranslationGateway.user.js)

## 使用

1. 点击浏览器中 Tampermonkey 图标 → **⚙ TranslationGateway 设置**
2. 选择目标语言和翻译引擎
3. 添加或编辑翻译规则（站点、路径正则、JSON 字段路径）
4. 刷新页面，匹配的 API 响应将自动翻译

## 许可证

[AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html)

