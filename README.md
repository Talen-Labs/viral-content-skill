# Viral Content Skill · 全网爆款内容拆解助手

[English](README.en.md) · [支持平台与链接自查](https://api.talenlabs.com/check) · [客户密钥控制台](https://jjr.youbanghulian.com.cn/api-hub/console/token)

让 **Claude Code / Codex / Cursor / Antigravity / WorkBuddy / OpenClaw** 一眼看懂国内外社媒爆款逻辑。

覆盖 **抖音、TikTok、小红书、B站、微信公众号、微信视频号、快手、微博、YouTube、X** 十个平台，专门服务**国内内容/电商团队**和**中国出海做 TikTok / YouTube Shorts / X 的团队**。

---

## 这个 Skill 解决哪 3 件事？

| 核心能力 | 你怎么用 | AI 直接吐出什么 |
|---|---|---|
| **1. 拆爆款** | 贴一段口播文案、字幕或视频链接 | 黄金 3 秒钩子分析、正文节奏分段、可复用填空公式 + 2 版业务仿写 |
| **2. 扒评论** | 贴 10–100 条评论或直接抓作品评论 | 情绪主线、高频提问/异议聚类、客户原话卖点词 + 3–5 个下期可拍选题 |
| **3. 看对标 + 出海改写** | 给对标博主主页或国内爆款脚本 | 找出高爆款率固定栏目、剔除“中式翻译腔”，直接改成地道 TikTok / Shorts 英语脚本 |

---

## 免费 vs 可选付费：完全透明

- **100% 免费离线可用（无需注册、无需密钥）**：
  - 全套 [爆款拆解与出海本土化改写框架](references/viral-breakdown-framework.md)（你直接把文案、评论贴给 AI 就能马上拆）；
  - 本机零依赖链接识别脚本 `scripts/check-link.mjs`（自动从乱七八糟的整段分享口令里提取干净链接、判断平台和适用能力）；
  - 两个 **0 元公开样例接口**（无需 `TALEN_API_KEY`，30 秒体验真实返回）。
- **可选接入实时抓取（按需自选）**：
  - **开发者 / Agent 自动化**：填入 `TALEN_API_KEY`（按次几分钱），支持 CLI 和远程/本地 MCP，丢条链接自动抓取真实数据、评论与口播字幕。
  - **运营 / 团队零代码批量跑表**：不需要写任何代码，直接用飞书多维表格字段捷径，在 **[支持平台与链接自查页](https://api.talenlabs.com/check)** 选平台即用。

---

## 30 秒免 Key 马上跑通

前提：本机有 **Node.js 18.12+**（无需 `npm install` 任何第三方包）。

```bash
# 1. 克隆仓库
git clone https://github.com/Talen-Labs/viral-content-skill.git
cd viral-content-skill

# 2. 离线提取与检查分享链接（纯本地，不联网、不收费）
node scripts/check-link.mjs "7.10 看这条 TikTok 爆款：https://vt.tiktok.com/ZSsEA3HA7/ 复制此链接"

# 3. 零密钥测试抖音固定作品样例（0 元）
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait

# 4. 零密钥测试 TikTok 主页样例（0 元）
node scripts/cli.mjs run -p social -e /user-profile -i '{"url":"https://www.tiktok.com/@tiktok"}' --max-cny 0
```

---

## 安装到你的 AI 工具

### 方式一：一键放进本地 Skills 目录（通用）

```bash
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill

# 或者直接把本仓库地址发给 Antigravity / Cursor / WorkBuddy：
# "帮我把这个 GitHub 仓库安装成我的 Agent Skill：https://github.com/Talen-Labs/viral-content-skill"
```

### 方式二：挂载 MCP（让 AI 自动抓取实时链接数据）

支持 **Streamable HTTP（远程免本地进程）** 与 **stdio（本地 Node 启动）** 两种接法：

- 远程 MCP 地址：`https://api.talenlabs.com/api-hub/mcp`
- 密钥获取地址：[工具怪 API 客户工作台](https://jjr.youbanghulian.com.cn/api-hub/console/token)

现成配置文件模板已放在 [`examples/mcp-configs/`](examples/mcp-configs/)：
- Claude Code：[claude-code.json](examples/mcp-configs/claude-code.json)
- Codex：[codex.toml](examples/mcp-configs/codex.toml)
- Cursor：[cursor.json](examples/mcp-configs/cursor.json)
- WorkBuddy：[workbuddy.json](examples/mcp-configs/workbuddy.json)

---

## 装完后可以直接这样对 AI 说

- **拆一条爆款口播并转写成海外短视频**
  > “用 `viral-content-skill` 拆解下面这段抖音爆款口播，提炼它的 3 秒钩子和公式，然后帮我改写成适合 TikTok 欧美受众的 45 秒口语化英文脚本，去掉中文翻译腔。”
- **从评论区挖用户真实顾虑**
  > “把这组小红书/TikTok 评论按用户痛点和顾虑聚类，挑出原话金句，再给我 5 个专门回击高赞质疑的下期选题。”
- **跑通链接自查或实时查询**
  > “先用 `viral-content-skill` 检查这条链接支持哪些能力：`<粘贴抖音/TikTok/小红书/B站/公众号链接>`；如果能查就直接抓数据拆解，不能抓就告诉我飞书表格里用哪个捷径。”

---

## 目录结构

```text
viral-content-skill/
├── SKILL.md                                 # Agent 技能核心指令
├── README.md                                # 中文说明（本文件）
├── README.en.md                             # English README
├── LICENSE                                  # MIT License
├── scripts/
│   ├── check-link.mjs                       # 零依赖离线链接提取与10平台兼容性检查
│   └── cli.mjs                              # 零依赖 Node 18+ 官方 CLI 与 stdio MCP 网桥
├── references/
│   ├── viral-breakdown-framework.md         # 拆爆款 / 扒评论 / 看对标 / 出海本土化框架
│   └── api-and-mcp.md                       # CLI、MCP 与飞书零代码捷径指引
└── examples/mcp-configs/
    ├── claude-code.json
    ├── codex.toml
    ├── cursor.json
    └── workbuddy.json
```

---

## 不写代码也能用：飞书多维表格捷径

如果你平时在飞书多维表格里做选题表、达人库或评论分析，不想装 Node 也不用申请开发者 Key，可以直接打开 **[https://api.talenlabs.com/check](https://api.talenlabs.com/check)**，粘贴链接即可确认对应字段捷径（支持抖音、TikTok、小红书、微信视频号、微信公众号、B站、快手、微博、YouTube、X）。

---

## 合规说明

- 本仓库脚本与说明仅用于分析**公开可访问**的社媒内容与分享链接，不提供、也不鼓励任何未授权访问行为；
- 请勿在公开仓库、命令行历史或提示词中填入私人链接、账号密码或真实密钥；
- 平台名称仅用于说明格式兼容性，与各内容平台无隶属或授权关系。
