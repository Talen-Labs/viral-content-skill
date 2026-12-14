# 同一条 B 站视频，两次查到的播放量为什么不同？

作者机构：TalenLabs

把 BV 号发给 AI，昨天和今天可能得到两个播放量。我们拿同一条公开视频做了两次记录。两次差值能回答“这条作品比上次多了多少播放”，但要回答“昨天新增多少播放”，还需要准确的采集时刻。

在 [TalenLabs 作品数据查询](https://api.talenlabs.com/api-hub/post-data)里输入下方 BV 号，就能核对当前播放量和评论数。记下这次查询的时间，再与表中的两次历史记录比较。

## 两次记录可以对上同一条作品

样例是《当领域展开变成跨维度会怎么样？》，作品编号 `BV1Bz1Yz9EgC`。12 月 11 日的数字来自本仓库当日留下的查询记录，次日的数字来自官网保存的请求结果。两次都取视频详情，单位均为次或条。

| 采集记录（北京时间） | 播放量 | 评论数 |
| --- | ---: | ---: |
| 2026 年 12 月 11 日，记录只精确到日期 | 1,399,711 | 1,076 |
| 2026 年 12 月 12 日 14:01 | 1,414,997 | 1,086 |
| 两次记录的差值 | +15,286 | +10 |

第一条记录没有小时和分钟，所以不能把 15,286 写成“24 小时新增播放”。同理，评论数多了 10 条，只说明公开计数的净变化。从两个计数无法还原哪些评论被发布、哪些被删除，更无法知道大家讨论了什么。

## 怎样留下能复核的下一条记录

对公开作品，可以直接使用免注册、免 API Key 的 B 站详情接口。以下命令需要 curl 和 Python 3，不会向账户扣款。把 BV 号换成自己的样例即可。

```sh
curl --fail --silent --show-error \
  'https://api.talenlabs.com/api-hub/v1/social/bilibili/public-video' \
  -H 'Content-Type: application/json' \
  --data '{"url":"BV1Bz1Yz9EgC"}' > video-snapshot.json

python3 - <<'PY'
import json
from pathlib import Path

snapshot = json.loads(Path("video-snapshot.json").read_text())
video = snapshot["columns"]
print("作品", video["id"])
print("采集时间", snapshot["collected_at"])
print("播放量", video["plays"])
print("评论数", video["comments"])
PY
```

想保留历史，就在下一次运行前把结果按采集时间另存。接口短时间内可以复用缓存，同一次采集结果被读了两遍，不能算两次独立观察。比较时先核对作品编号，再核对 `collected_at`，最后才相减。请求失败时把状态记下来，别用零补位，否则下次会看起来像突然多了上百万播放。

## 放进表格时该写哪几列

建议每次采集新增一行，保留作品编号、采集时间、播放量、评论数和来源链接。想展示“当前播放量”时，在单独的汇总表选同一作品时间最新的有效行。这样既可以查最新值，也能回头解释上周报表里的数字。

[原始视频](https://www.bilibili.com/video/BV1Bz1Yz9EgC/) · [12 月 11 日的仓库记录](../README.md) · [TalenLabs 次日实测、请求及返回字段](https://api.talenlabs.com/guides/bilibili-public-video/)

