# 社媒内容分析 · Viral Content Skill

[English](README.en.md)

把一段口播稿、一组评论或几条作品的数据交给 AI，让它帮你做编辑判断。它可以指出一段口播从哪句话切入主题，从评论里找出读者反复问的问题，也可以比较同一作者的几条作品，为下一条视频挑选题。直接贴材料就能用，无需工具怪账号。

## 试一组评论

假设你在运营一个保温杯账号。把下面五条**虚构评论**一起发给装好这个 Skill 的 AI。

> 用 viral-content-skill 看看大家最关心哪两件事。每项保留一句原话，再给我一个能拍出来的选题。
>
> 1. 横放在通勤包里会漏吗？
> 2. 我每天背电脑，最怕杯子在包里漏水。
> 3. 装满以后倒过来会滴水吗？
> 4. 杯盖的胶圈能拆下来洗吗？
> 5. 装过拿铁，盖子里面怎么洗？

**一份示例回答**

- **放进包里会不会漏（3 条）。** 原话是「横放在通勤包里会漏吗？」可以拍《杯子装满水横放半小时，下面的纸巾会湿吗？》。镜头拍到测试结果，再下结论。
- **杯盖好不好洗（2 条）。** 原话是「杯盖的胶圈能拆下来洗吗？」可以拍《喝完拿铁，拆开杯盖看看哪里留了奶渍》。读者想看到盖子里面，拍摄时给密封圈一个近景。

也可以换一段自己的口播稿，让 AI 标出第一句具体信息出现在哪里，并为同一主题写两个开头。做海外内容时，告诉它目标地区和受众，就能在保留原意的基础上调整措辞和例子。[分析方法](references/viral-breakdown-framework.md)

## 安装

按你使用的客户端选一条命令。安装后开启新会话，把上面的评论发给 AI 即可。

```sh
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill
```

## 手头只有链接时

仓库附带两个脚本，需要 Node.js 18.12 或更高版本。在仓库目录下运行，无需安装 npm 依赖。

**识别链接格式。** 比如从整段分享文字里提取一个 TikTok 短链，查看它能用于哪些查询。这一步在本机完成，不读取帖子内容。

```sh
node scripts/check-link.mjs "分享给你这条视频 https://vt.tiktok.com/ZSsEA3HA7/"
```

**查看实时接口的返回格式。** 下面的命令联网查询一条固定的抖音样例作品，返回标题、作者和互动数据。无需密钥，`--max-cny 0` 将单次费用上限设为零。

```sh
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait
```

要查询自己的公开链接，可先检查对应工具是否支持所需数据、是否收费。CLI 和 MCP 都能接入。各平台可提供的评论、字幕和互动指标不同。[数据接入说明](references/api-and-mcp.md) · [MCP 客户端配置](examples/mcp-configs/)

## 维护与数据服务

本项目由 **工具怪 Talen** 维护。[个人服务主页](https://jjr.youbanghulian.com.cn/)

工具怪 API 提供可选的公开社媒数据查询，服务网址为 [api.talenlabs.com](https://api.talenlabs.com/api-hub/)。直接分析你贴的材料不会调用该服务。仓库代码和文档采用 [MIT 许可证](LICENSE)。
