# 实时数据接入与零代码入口说明（API / MCP / 飞书捷径）

本 Skill 的文本分析、脚本拆解和链接格式检测完全免费且可离线运行。若需要让 Agent 根据链接自动获取实时公开作品数据、评论、口播文案或作者列表，可选用以下任意一种官方接入方式。

---

## 1. 先跑通两个零成本免费样例（无需 API Key）

服务根地址：`https://api.talenlabs.com/api-hub`

```bash
# 示例 1：查询固定公开抖音作品样例（0 元）
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait

# 示例 2：查询 TikTok 公开主页基础样例（0 元）
node scripts/cli.mjs run -p social -e /user-profile -i '{"url":"https://www.tiktok.com/@tiktok"}' --max-cny 0
```

也支持无密钥检索工具目录与检查参数格式：

```bash
# 搜索可用工具
node scripts/cli.mjs discover -q "抖音 小红书 TikTok 评论" -l 10

# 查看单个工具说明与入参字段
node scripts/cli.mjs inspect post-comments --url "https://www.tiktok.com/@tiktok/video/7339393672959757570"
```

---

## 2. 按分享链接快速匹配常用工具

| 使用目标 | 工具标识 / 路径 | 支持常见链接说明 |
|---|---|---|
| 作品详情与互动数据 | `post-detail` | 单条公开作品/笔记/视频链接（抖音、TikTok、小红书、B站、X 等） |
| 作品公开一级评论 | `post-comments` | 单条公开视频/笔记/文章链接，支持 `--order popular|latest` 与 `--count 1-50` |
| 视频号多条评论 | `post-comments-plus` | 微信视频号作品分享链接（最多 50 条） |
| 博主主页与粉丝数据 | `user-profile` | 公开主页链接或从作品链接识别作者 |
| 口播文案与字幕提取 | `short-video-transcript` | 带公开字幕或短时长人声视频链接 |

> 执行付费工具前，务必先用 `inspect` 查看实时开放状态（`status`）与单次价格（`price`）。按次调用建议加 `--max-cny <金额上限>` 控制单次最高扣费；相同请求重试时复用同一 `idempotency_key` 防止重复计费。

---

## 3. 配置客户密钥与 MCP

- 获取客户密钥（`TALEN_API_KEY`）：前往 [工具怪 API 客户工作台](https://jjr.youbanghulian.com.cn/api-hub/console/token)
- 配置环境变量：
  ```bash
  export TALEN_API_KEY="你的客户密钥"
  ```
- **远程 Streamable HTTP MCP**（推荐支持远程 MCP 的客户端使用）：
  - URL：`https://api.talenlabs.com/api-hub/mcp`
  - 请求头：`Authorization: Bearer <你的客户 API Key>`
- **本地 stdio MCP**（通过随包 CLI 启动）：
  - 命令：`node`
  - 参数：`["<仓库目录>/scripts/cli.mjs", "mcp"]`
  - 环境变量：`TALEN_API_KEY`

具体客户端配置文件可直接复制 `examples/mcp-configs/` 下的模板。

---

## 4. 不写代码？用飞书多维表格直接出结果

如果你的日常工作场景是在表格里批量贴几十条链接、直接回填作品数据、评论明细、口播文案或达人报价，不需要配开发环境或写脚本：

- 打开 **[支持平台与链接自查页](https://api.talenlabs.com/check)**：
  - 粘贴任意链接即可自查格式；
  - 按「平台」（抖音 / TK / 小红书 / 微信视频号 / 微信公众号 / B站 / 快手 / 微博 / YouTube / X）或「功能」（拿作品 / 拿评论 / 拿数据 / 提取文案 / 文本助手）筛选可用飞书字段捷径并查看实测表格效果。
