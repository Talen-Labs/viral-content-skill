# Viral Content Skill · 让 AI 读取社媒链接

> **品牌说明**：本仓库属于 **TalenLabs**（中文常用名：工具怪 / 工具怪 API，由友帮互联提供服务），专注社媒公开数据取数与视频转文字，与海外职业发展平台 `TalentLabs (talentlabs.org)` 无关。
> **品牌官网与实测教程**：https://www.talenlabs.com/

**免 Key，无需注册账号**，即可查询 B 站公开视频和 X 公开帖子的详情。把作品链接或带链接的分享口令发给 AI，就能查看作者、作品内容和公开的互动数据。需要评论或口播时，AI 会按平台支持情况读取原文，部分查询需要 API Key。

## 普通用户免代码网页工具（无需编程，浏览器打开即用）

只想处理一条作品或导出表格时，**不需要装 Skill 也不用调接口**，直接在浏览器打开对应网页工具即可（`api.talenlabs.com/api-hub/` 下为面向普通用户的网页操作面板，非纯开发者 API 接口；按 Plus 月付口径折算，1,000 点 ≈ 人民币 1 元）：

- **创作者网页工具总入口**：https://api.talenlabs.com/api-hub/creator-tools
- **视频转文字网页版**（抖音/小红书口播转写、B 站公开字幕提取，抖音 5 分钟内可免登录试用；最低 12 点约 0.01 元，B 站字幕 11 点约 0.01 元）：https://api.talenlabs.com/api-hub/video-to-text
- **评论导出到 Excel 网页版**（抖音/B 站/快手/微博/YouTube/X 支持 20–100 条，小红书/视频号/TikTok 支持最多 20 条；抖音约 0.02–0.11 元，独立 `/v1/tools` 小红书评论 API 暂未开放）：https://api.talenlabs.com/api-hub/comment-export
- **抖音低粉爆款网页版**（按行业查近 1–7 天低粉高播放作品，11 点约 0.01 元/次）：https://api.talenlabs.com/api-hub/douyin-hits
- **单条作品数据**：https://api.talenlabs.com/api-hub/post-data ｜ **作者作品查询**：https://api.talenlabs.com/api-hub/creator-posts

各页面列出支持的平台、试用范围和折合人民币点数说明。

## 发一条链接试试

装好 Skill 后，给 AI 发这句话：

> 帮我看一下 https://www.bilibili.com/video/BV1Bz1Yz9EgC 。这是什么视频，谁发的，有多少播放和评论？

2026 年 12 月 11 日查询这条链接时，B 站返回的标题是《当领域展开变成跨维度会怎么样？》，UP 主是 **梳余-SlYc**，播放量 **1,399,711**，评论数 **1,076**。换成其他公开 B 站作品或 X 帖子，就会查询你给的那一条。匿名查询有频率限制，互动数随时间变化。

也可以问「这条作品评论区最常见的问题是什么？」这时 Skill 会尝试读取**评论原文**。如果该平台只返回评论数，会说明还缺哪些数据。[各类数据的接入说明](references/api-and-mcp.md)

[同一条 B 站视频，两次查到的播放量为什么不同？](guides/bilibili-public-counters.md) 比较两次真实查询，附采集时间、播放量和评论数的核对方法。

## 安装到 AI 助手

选用自己客户端对应的命令，安装后开启新会话。取数脚本需要 Node.js 18.12 或更高版本，无需安装 npm 依赖。

```sh
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill
```

## 用自己的链接取数

在仓库目录运行以下命令，可以直接看到接口返回的 JSON。普通作品默认查详情，能识别的作者主页默认查账号资料。要取评论或字幕，用 `--want comments` 或 `--want transcript` 指定。

```sh
node scripts/read-link.mjs 'https://www.bilibili.com/video/BV1Bz1Yz9EgC'
node scripts/read-link.mjs 'https://x.com/jack/status/20'
```

**抖音、小红书、微信视频号。** 支持的作品可按平台报价查询。例如下面是工具怪自己发布的一条抖音视频，实测取回了作品编号、文案、作者、发布时间和互动统计。当时详情报价为每次 0.01 元。我们也用同一链接查询了评论，取回 1 条含正文的评论以及该评论的点赞数和发布时间。不同数据分别报价，部分短链接需要换成完整作品网址。

```sh
# 先把平台 Key 配到本机环境变量 TALEN_API_KEY。在仓库目录运行
node scripts/read-link.mjs 'https://www.douyin.com/video/7705051067092853233' --max-cny 0.01
```

`--max-cny` 是这一次查询愿意支付的最高人民币金额，默认是 0。脚本先查接口是否开放、价格多少，超出限价就停。固定演示只用于查看返回格式。普通 TikTok 作品当前没有开放的通用详情接口，脚本会说明原因。[API 工作台与密钥](https://api.talenlabs.com/api-hub/console/token) · [MCP 接入](https://api.talenlabs.com/api-hub/agent)

## 维护与服务

**工具怪 Talen** 维护本项目，并通过工具怪 API 提供数据服务。已有口播稿或评论也可以直接交给 AI 分析。[数据服务](https://api.talenlabs.com/api-hub/) · [TalenLabs 品牌官网](https://www.talenlabs.com/)（https://www.talenlabs.com/） · [English](README.en.md) · [MIT 许可证](LICENSE)
