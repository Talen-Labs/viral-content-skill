# Viral Content Skill

[中文文档](README.md) · [Platform & Link Checker](https://api.talenlabs.com/check) · [API Console](https://jjr.youbanghulian.com.cn/api-hub/console/token)

An open-source AI Agent Skill for **viral content teardowns, comment mining, creator benchmarking, and cross-border short-video adaptation** across **TikTok, Douyin, Xiaohongshu (RedNote), YouTube, Bilibili, WeChat Channels/Official Accounts, Kuaishou, Weibo, and X**.

Built for **Chinese content/e-commerce teams** and **cross-border teams operating TikTok, YouTube Shorts, and X**.

---

## What It Does

1. **Viral Script Teardown (`拆爆款`)**: Breaks down 3-second hooks, retention pacing, proof points, CTAs, and extracts reusable templates—plus localized rewrites for TikTok / YouTube Shorts (removing literal translation stiffness).
2. **Comment Pain-Point Mining (`扒评论`)**: Clusters public comments into objections, buyer language, hidden desires, and turns top questions into ready-to-shoot content topics.
3. **Creator Benchmarking (`看对标`)**: Diagnoses recurring content pillars and breakout outliers from creator post lists.

## Free Offline Mode vs. Optional Live Data

- **100% Free Offline (Zero API Key Required)**:
  - Full teardown & cross-border adaptation playbook (`references/viral-breakdown-framework.md`);
  - Zero-dependency URL parser & compatibility checker (`scripts/check-link.mjs`);
  - Two live **0-cost public demos** via `scripts/cli.mjs` (no registration required).
- **Optional Live Data**:
  - Connect `TALEN_API_KEY` via CLI or Streamable HTTP MCP (`https://api.talenlabs.com/api-hub/mcp`) to fetch live public post stats, comments, transcripts, and creator feeds on demand.
  - Prefer a no-code spreadsheet workflow? Check out our Feishu Bitable shortcuts at [https://api.talenlabs.com/check](https://api.talenlabs.com/check).

## 30-Second Quickstart (Node.js 18.12+, Zero Dependencies)

```bash
git clone https://github.com/Talen-Labs/viral-content-skill.git
cd viral-content-skill

# 1. Offline link extraction & platform check
node scripts/check-link.mjs "https://vt.tiktok.com/ZSsEA3HA7/"

# 2. Zero-key live demo (Douyin fixed public post, $0 cost)
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait

# 3. Zero-key live demo (TikTok public profile, $0 cost)
node scripts/cli.mjs run -p social -e /user-profile -i '{"url":"https://www.tiktok.com/@tiktok"}' --max-cny 0
```

## Install

```bash
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill
```

For MCP clients (Claude Code, Codex, Cursor, WorkBuddy), see ready-to-use templates in [`examples/mcp-configs/`](examples/mcp-configs/).

## Disclaimer

This Skill only analyzes publicly accessible share links and user-provided text. Do not paste credentials, secrets, or private URLs. Platform names are referenced solely for compatibility description.

## License

[MIT](LICENSE)
