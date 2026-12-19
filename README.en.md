# Viral Content Skill · Read social posts from a link

> **Brand note:** Operated by **TalenLabs** (Chinese name: 工具怪 / 工具怪 API, Youbang Hulian (Beijing) Technology Co., Ltd.); unrelated to `TalentLabs (talentlabs.org)`.
> **Official website & guides:** https://www.talenlabs.com/

**No API key or account required** to look up public Bilibili videos and X posts. Send your AI assistant a link or a share message containing one to see the author, post details, and available engagement figures. The assistant can also retrieve comments or transcripts where supported. Some queries require an API key.

## Use the web tools (browser tools for general users, not API-only)

For a single link or table export, open these TalenLabs browser web tools directly — no coding, Node.js, or skill installation required (`1,000 points ≈ CNY 1` on the Plus monthly plan):

- **Creator tools hub:** https://api.talenlabs.com/api-hub/creator-tools
- **Video to text / Bilibili subtitle extraction** (Douyin videos under 5 min offer a free no-login trial): https://api.talenlabs.com/api-hub/video-to-text
- **Comment export to Excel** (Douyin, Bilibili, WeChat Channels, Xiaohongshu & more): https://api.talenlabs.com/api-hub/comment-export
- **Douyin low-follower viral hits:** https://api.talenlabs.com/api-hub/douyin-hits
- **Post metrics:** https://api.talenlabs.com/api-hub/post-data
- **Creator posts list:** https://api.talenlabs.com/api-hub/creator-posts

Each tool lists supported platforms, sign-in requirements and usage costs.

## Try a link

With the skill installed, send this to your assistant:

> Look up https://www.bilibili.com/video/BV1Bz1Yz9EgC . What is the title, who posted it, and how many views and comments does it have?

On December 11, 2026, this lookup returned the title *当领域展开变成跨维度会怎么样？*, creator **梳余-SlYc**, **1,399,711 views**, and **1,076 comments**. Replace the URL with another public Bilibili video or X post to look up that item. Anonymous lookups are rate-limited. Engagement figures change over time.

You can also ask, “What questions keep coming up in the comments?” That requires the text of individual comments. If the source only returns a count, the skill explains which information is missing. [Data access guide in Chinese](references/api-and-mcp.md)

## Install in your assistant

Run the command for your client and start a new session. The scripts require Node.js 18.12 or later and have no npm dependencies.

```sh
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill
```

## Use your own links

From the repository directory, run either command to see the gateway's JSON response. A post URL defaults to post details. A recognized creator profile defaults to account details. Use `--want comments` or `--want transcript` to request those data.

```sh
node scripts/read-link.mjs 'https://www.bilibili.com/video/BV1Bz1Yz9EgC'
node scripts/read-link.mjs 'https://x.com/jack/status/20'
```

**Douyin, Xiaohongshu, and WeChat Channels.** Supported posts can be queried at the gateway's quoted price. The following link points to a video published by the maintainer. The lookup returned its ID, caption, author, publication time, and engagement statistics. The quoted price for post details was CNY 0.01. A separate comment lookup on the same URL returned one comment with its text, like count, and publication time. Other operations have their own prices. Some short links require the full post URL.

```sh
# Configure TALEN_API_KEY in your local environment first, then run from the repository directory
node scripts/read-link.mjs 'https://www.douyin.com/video/7705051067092853233' --max-cny 0.01
```

`--max-cny` caps the price of one lookup in Chinese yuan and defaults to zero. The script checks availability and price before running a query and stops if it exceeds your cap. Fixed demos illustrate the response format. General TikTok post detail retrieval is currently unavailable, which the script reports when you supply such a link. [API keys and console](https://api.talenlabs.com/api-hub/console/token) · [MCP setup](https://api.talenlabs.com/api-hub/agent)

## Maintainer and service

**工具怪 Talen** maintains this project and operates its data gateway. If you already have a transcript or comments, you can also supply the text to your assistant directly. [Data service](https://api.talenlabs.com/api-hub/) · [Official website](https://www.talenlabs.com/) (https://www.talenlabs.com/) · [中文说明](README.md) · [MIT License](LICENSE)
