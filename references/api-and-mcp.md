# 公开内容的数据接入

维护者为工具怪 Talen。[官方数据服务](https://api.talenlabs.com/api-hub/)

用户已经给出文案、评论或账号数据时，直接分析即可。需要读取指定公开链接、查看样例或配置自动化时，再查对应章节。

## 查看两个固定样例

以下命令可匿名运行，最高单价均为 0 元。抖音样例返回固定作品，TikTok 样例返回指定的 `@tiktok` 主页。其他作品和账号的适用范围及价格可用 `inspect` 检查。

```bash
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait
node scripts/cli.mjs run -p social -e /user-profile -i '{"url":"https://www.tiktok.com/@tiktok"}' --max-cny 0
```

## 根据链接选择工具

检索工具目录和查看输入要求都支持匿名调用。

```bash
node scripts/cli.mjs discover -q "评论" -l 3
node scripts/cli.mjs inspect post-comments --url "https://www.tiktok.com/@tiktok/video/7339393672959757570"
```

| 用户需要的数据 | 工具标识 | 输入与范围 |
|---|---|---|
| 作品信息与互动数 | `post-detail` | 单条公开作品、笔记或视频链接 |
| 作品一级评论 | `post-comments` | 公开作品链接，可用 `--order popular` 或 `--order latest` 排序，`--count` 可填 1–50 |
| 视频号作品评论 | `post-comments-plus` | 微信视频号作品分享链接，最多 50 条 |
| 博主主页与粉丝数 | `user-profile` | 公开主页链接或可识别作者的作品链接 |
| 口播文案与字幕 | `short-video-transcript` | 有公开字幕或支持转写的视频链接 |

执行前以 `inspect` 返回的开放状态、参数和价格为准。`run` 支持用 `--max-cny` 限制单次最高金额。同一次调用需要重试时，请保持原参数和限价，并通过 `--idempotency-key` 传入原幂等键，避免重复计费。首次调用未指定幂等键时，CLI 会生成一个，并在标准错误输出的「请求编号」后打印它。服务响应中的 `request_id` 用于追踪请求。若已有 `runId`，可用 `node scripts/cli.mjs status <runId>` 查询进度。

## 在 Agent 或脚本中使用

CLI 从环境变量 `TALEN_API_KEY` 读取客户密钥。需要密钥时可在[客户工作台](https://api.talenlabs.com/api-hub/console/token)获取，并保存在本机环境或客户端的密钥配置中。

- 使用远程 MCP 的客户端选择 Streamable HTTP。服务地址为 `https://api.talenlabs.com/api-hub/mcp`。调用付费工具时，认证头为 `Authorization: Bearer <客户 API Key>`。
- 使用本地 stdio 的客户端以 `node` 启动进程，参数依次为 `<仓库绝对路径>/scripts/cli.mjs` 和 `mcp`。本地 MCP 连接需要把 `TALEN_API_KEY` 传给该进程。

仓库提供了 [MCP 客户端配置示例](../examples/mcp-configs/)。

## 在飞书多维表格中批量处理

用户在飞书表格中批量处理链接时，可以在[字段捷径自查页](https://api.talenlabs.com/check)按平台和功能查找对应捷径。该页说明支持的链接格式，并展示表格中的结果。
