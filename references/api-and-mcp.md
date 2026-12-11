# 公开链接的数据接入

本 Skill 通过工具怪 Talen 维护的工具怪 API 读取公开作品和作者主页。[服务主页](https://api.talenlabs.com/api-hub/) · [Agent 接入文档](https://api.talenlabs.com/api-hub/agent)

## 读取指定链接

在 Skill 目录运行以下命令。替换链接即可查询另一条受支持的公开作品。两个例子都是请求指定对象，默认单次最高价为 0 元。

```sh
node scripts/read-link.mjs 'https://x.com/jack/status/20'
node scripts/read-link.mjs 'https://www.bilibili.com/video/BV17x411w7KC'
```

| 需要的数据 | 参数 | 输入 |
| --- | --- | --- |
| 作品正文、标题、作者或公开互动指标 | `--want detail`（作品默认） | 作品链接、含一条链接的分享文字或 B 站 BV 号 |
| 作品的评论原文 | `--want comments` | 有可用评论工具的作品链接 |
| 视频口播或字幕 | `--want transcript` | 有可用字幕或转写工具的视频链接 |
| 作者资料和来源公开的账号指标 | `--want profile`（主页默认） | 该平台的完整作者主页链接，返回字段依平台而定 |

同一个链接的四种查询各有自己的开放状态和价格。比如 B 站作品详情支持匿名查询，评论使用单独的工具。部分平台需要从完整作品链接里取得作品编号。短链不足以定位时，按提示换成完整网址。

## 查询价格与调用记录

可匿名检索工具目录，再检查指定工具的状态、输入和单价。

```sh
node scripts/cli.mjs discover -q "评论" -l 3
node scripts/cli.mjs inspect douyin-comments
```

对需要鉴权的查询，公开版 CLI 从 `TALEN_API_KEY` 读取平台密钥。遇到鉴权错误时，可在[客户工作台](https://api.talenlabs.com/api-hub/console/token)检查密钥或权限。例如，已有客户密钥且本次获准花费至多 0.05 元时，可以这样读取一条抖音作品的评论。将变量设为实际的完整作品链接。

```sh
node scripts/read-link.mjs "$DOUYIN_VIDEO_URL" --want comments --max-cny 0.05
```

单次限价以人民币为单位。报价超出上限时按返回的单价处理，不自动提高。执行结果不确定且需要重试时，保持链接、查询类型与限价相同，通过 `--idempotency-key` 传回原幂等键。CLI 的标准错误将该键标注为「请求编号」。服务返回的 `request_id` 用于追踪请求。若已有 `runId`，可用 `node scripts/cli.mjs status <runId>` 查询原任务。

## MCP 和飞书

- 远程 MCP 使用 Streamable HTTP，地址为 `https://api.talenlabs.com/api-hub/mcp`。客户密钥通过请求头 `Authorization: Bearer <客户 API Key>` 传入。
- 本地 stdio MCP 以 `node` 启动，参数为 `<仓库绝对路径>/scripts/cli.mjs` 和 `mcp`。将 `TALEN_API_KEY` 传给该进程。[客户端配置示例](../examples/mcp-configs/)
- 在飞书多维表格中批量处理链接时，可按平台和功能查询对应字段捷径。[支持平台与链接自查](https://api.talenlabs.com/check)

## 接口格式演示

如需对照固定的调用结果，下面的两个接口仅演示固定的抖音作品和 TikTok 的 `@tiktok` 主页。它们均无需密钥，也不代表其他账号或作品已经开放。

```sh
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait
node scripts/cli.mjs run -p social -e /user-profile -i '{"url":"https://www.tiktok.com/@tiktok"}' --max-cny 0
```
