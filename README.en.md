# Viral Content Skill

[中文说明](README.md)

Give your AI assistant a script, a set of comments, or metrics from a few posts. It can identify where a script gets to the point, find recurring questions in a comment thread, or compare posts from the same creator to suggest what to cover next. You can use your own material without a Talen account.

## Try it with five comments

Imagine you manage a social account for a travel mug. Send these **fictional comments** to your assistant with the skill installed.

> Use viral-content-skill to find the two main concerns. Quote one reader for each and suggest a video I could film.
>
> 1. Will it leak if I lay it on its side in my work bag?
> 2. I carry a laptop. A leak in my bag is my biggest worry.
> 3. Does it drip if I fill it up and turn it upside down?
> 4. Can I take the seal out of the lid to wash it?
> 5. How do you clean the inside of the lid after a latte?

**Example response**

- **Leaks in a bag (3 comments).** One reader asked, “Will it leak if I lay it on its side in my work bag?” Film a full mug lying on a paper towel for half an hour. Uncover the towel on camera and let the result answer the question.
- **Cleaning the lid (2 comments).** One reader asked, “Can I take the seal out of the lid to wash it?” Take the lid apart after a latte and show where milk collects. Include a close-up of the seal.

You can also supply a script and ask which line first gives the viewer something specific, then request two alternative openings. To adapt a script for another market, name the audience and region so the assistant can adjust phrasing and examples. [Analysis guide in Chinese](references/viral-breakdown-framework.md)

## Install

Run the command for your client, start a new session, and send the example above.

```sh
# Codex
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.codex/skills/viral-content-skill

# Claude Code
git clone https://github.com/Talen-Labs/viral-content-skill.git ~/.claude/skills/viral-content-skill
```

## When you only have a link

The repository includes two Node.js scripts. Run them from the repository directory with Node.js 18.12 or later. No npm dependencies are required.

**Check a link locally.** This extracts a TikTok short link from a share message and lists the queries associated with that link format. It does not retrieve the post.

```sh
node scripts/check-link.mjs "Here's the video https://vt.tiktok.com/ZSsEA3HA7/"
```

**See what a live response looks like.** This network request retrieves the title, author, and engagement metrics for a fixed public Douyin example. No key is required. The flag `--max-cny 0` caps the charge at zero.

```sh
node scripts/cli.mjs run douyin-demo --inputs '{}' --max-cny 0 --wait
```

For your own public links, check the tool's availability and price first. You can use the CLI or MCP. The comments, transcripts, and metrics available depend on the source platform. [Data access guide in Chinese](references/api-and-mcp.md) · [MCP client configurations](examples/mcp-configs/)

## Maintainer and data service

**工具怪 Talen** maintains this project. [Maintainer’s website](https://jjr.youbanghulian.com.cn/)

The optional Talen API supplies public social media data at [api.talenlabs.com](https://api.talenlabs.com/api-hub/). Analyzing text you supply does not call this service. The repository's code and documentation are available under the [MIT License](LICENSE).
