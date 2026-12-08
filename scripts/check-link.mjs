#!/usr/bin/env node
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * 离线零依赖社媒链接提取与兼容性检查工具
 * 用法:
 *   node scripts/check-link.mjs "粘贴链接或整段分享文案"
 *   echo "链接" | node scripts/check-link.mjs
 */

const rawArg = process.argv.slice(2).join(' ').trim();

async function readInput() {
  if (rawArg) return rawArg;
  if (process.stdin.isTTY) return '';
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').trim();
}

export function analyzeLink(raw) {
  const input = (raw || '').trim().replace(/&amp;/g, '&');
  const fail = (tip) => ({ ok: false, platform: null, kind: null, clean_url: null, tip, shortcuts: [] });
  const ok = (platform, kind, clean_url, shortcuts, tip = '请确认对应内容公开可访问。') => ({
    ok: true,
    platform,
    kind,
    clean_url,
    shortcuts,
    tip,
  });

  if (!input) {
    return fail('请传入公开分享链接或整段分享文案。示例: node scripts/check-link.mjs "https://vt.tiktok.com/ZSsEA3HA7/"');
  }
  if (input.length > 8192) return fail('输入文本过长，请只保留单条作品或主页链接。');
  if (/^BV[a-zA-Z0-9]{10}$/.test(input)) {
    return ok('哔哩哔哩', 'video_id', `https://www.bilibili.com/video/${input}`, ['视频与帖子评论获取'], '直接填 BV 号可用于评论分析；查看全部数据建议使用完整 https:// 网址。');
  }
  if ((input.match(/https?:\/\//gi) || []).length > 1) return fail('检测到多条链接，请一次只检查一条。');

  const extracted = input.match(/https?:\/\/[^\s\u3000-\u9fff，。！？、；（）【】"'<>]+/i)?.[0]?.replace(/[，。.,;!)\]]+$/, '');
  if (!extracted) return fail('未检测到含 https:// 的公开分享链接（纯文本/脚本请直接让 AI 按离线拆解框架分析）。');

  let u;
  try {
    u = new URL(extracted);
  } catch {
    return fail('链接格式不完整，请重新复制公开分享链接。');
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port || extracted.includes('\\')) {
    return fail('请使用不带账号、密码或端口的公开 HTTPS 链接。');
  }

  const h = u.hostname.toLowerCase();
  const p = u.pathname;
  const q = u.searchParams;
  const host = (...names) => names.includes(h);
  const isShortPath = /^\/[\w-]{3,80}\/?$/.test(p);

  // TikTok (TK)
  if (host('vt.tiktok.com', 'vm.tiktok.com') && isShortPath) {
    return ok(
      'TK（TikTok）',
      'short_link',
      extracted,
      ['TK 作品数据获取', 'TK 文案提取', 'TK 作品评论获取', 'TK 主页内容获取'],
      'TikTok 短链可直接用于查数据、提文案、抓评论，或自动识别作者获取主页作品。'
    );
  }
  if (host('www.tiktok.com', 'tiktok.com', 'm.tiktok.com')) {
    if (/^\/t\/[\w-]{3,80}\/?$/.test(p)) {
      return ok(
        'TK（TikTok）',
        'short_link',
        extracted,
        ['TK 作品数据获取', 'TK 文案提取', 'TK 作品评论获取', 'TK 主页内容获取'],
        'TikTok 短链可直接用于查数据、提文案、抓评论，或自动识别作者获取主页作品。'
      );
    }
    if (/^\/@[^/]+\/(?:video|photo)\/\d{10,22}\/?$/.test(p) || /^\/v\/\d{10,22}\.html$/i.test(p)) {
      return ok(
        'TK（TikTok）',
        'video',
        extracted,
        ['TK 作品数据获取', 'TK 文案提取', 'TK 作品评论获取', 'TK 主页内容获取'],
        '单条 TikTok 作品链接可直接拆数据、提文案、扒评论，也可自动识别作者。'
      );
    }
    if (/^\/@[\w.-]{2,64}\/?$/.test(p)) {
      return ok(
        'TK（TikTok）',
        'profile',
        extracted,
        ['TK 主页内容获取'],
        'TikTok 主页链接用于拉取作者公开作品列表；若要查单条视频数据/文案/评论请用具体视频链接。'
      );
    }
  }

  // 抖音 / B站短链
  if (host('v.douyin.com') && isShortPath) {
    return ok(
      '抖音',
      'short_link',
      extracted,
      ['短视频基础数据获取', '短视频文案提取', '视频与帖子评论获取', '博主主页作品获取'],
      '抖音短链落地可能是单条作品或博主主页，可按落地页类型选择对应工具。'
    );
  }
  if (host('b23.tv') && isShortPath) {
    return ok(
      '哔哩哔哩',
      'short_link',
      extracted,
      ['短视频基础数据获取', '短视频文案提取', '视频与帖子评论获取', '博主主页作品获取'],
      'B 站短链落地可能是视频或 UP 主空间，请按实际页面选择。'
    );
  }

  // 抖音长链
  if (host('www.douyin.com', 'douyin.com', 'www.iesdouyin.com')) {
    if (/^\/user\/self\/?$/.test(p)) {
      return fail('这是个人中心页面链接，请点开公开主页复制带账号标识的链接。');
    }
    if (/^\/user\/[\w-]+\/?$/.test(p) && q.getAll('modal_id').length === 1 && /^\d{10,20}$/.test(q.get('modal_id') || '') && h !== 'www.iesdouyin.com') {
      return ok('抖音', 'modal_video', extracted, ['视频与帖子评论获取'], '已识别页面当前选中的作品，可用于获取该条作品公开评论。');
    }
    if (/^\/(?:share\/)?user\/MS4w[\w-]{8,160}\/?$/.test(p)) {
      return ok('抖音', 'profile', extracted, ['博主主页作品获取']);
    }
    if (/^\/(?:share\/)?(?:video|note)\/\d{10,20}\/?$/.test(p) || (p === '/' && /^\d{10,20}$/.test(q.get('modal_id') || ''))) {
      const isNote = p.includes('/note/');
      return ok(
        '抖音',
        isNote ? 'note' : 'video',
        extracted,
        isNote ? ['视频与帖子评论获取', '短视频基础数据获取'] : ['视频与帖子评论获取', '短视频基础数据获取', '短视频文案提取'],
        isNote ? '图文笔记可查基础数据与公开评论。' : '口播文案转写支持 5 分钟内、带人声的公开视频。'
      );
    }
  }

  // 哔哩哔哩长链
  if ((host('space.bilibili.com') && /^\/[1-9]\d{0,16}(?:\/video)?\/?$/.test(p)) || (host('m.bilibili.com') && /^\/space\/[1-9]\d{0,16}\/?$/.test(p))) {
    return ok('哔哩哔哩', 'profile', extracted, ['博主主页作品获取']);
  }
  if (host('www.bilibili.com', 'm.bilibili.com', 'bilibili.com') && /^\/video\/(BV[\w]{10}|av\d+)\/?$/.test(p) && !p.includes('_')) {
    const isAv = p.includes('/av');
    return ok(
      '哔哩哔哩',
      'video',
      extracted,
      isAv ? ['短视频基础数据获取'] : ['视频与帖子评论获取', '短视频基础数据获取', '短视频文案提取'],
      '评论与文案建议使用 BV 链接；文案提取需原视频带公开字幕轨。'
    );
  }

  // 小红书
  if (host('www.xiaohongshu.com', 'xiaohongshu.com')) {
    if (/^\/user\/profile\/[a-f\d]{24}\/?$/i.test(p)) {
      return ok('小红书', 'profile', extracted, ['从作品查作者作品', '商业达人报价评估', '达人粉丝画像分析'], '博主主页链接可用于查作者作品、商业报价与粉丝画像；抓单篇评论请用具体笔记链接。');
    }
    if (/^\/(?:explore|discovery\/item|user\/profile\/[a-f\d]{24})\/[a-f\d]{24}\/?$/i.test(p)) {
      return ok('小红书', 'note', extracted, ['从作品查作者作品', '笔记与文章评论获取']);
    }
  }
  if (/^(?:www\.)?xhslink\.(cn|com)$/.test(h) && /^\/(?:[a-z]\/)?[\w-]{3,100}\/?$/i.test(p)) {
    return ok('小红书', 'short_link', extracted, ['从作品查作者作品', '笔记与文章评论获取'], '小红书短链打开后若为笔记可查评论与作者作品；若为主页可查作品列表。');
  }

  // 微信视频号 & 公众号
  if (host('weixin.qq.com') && /^\/sph\/[\w-]{4,100}\/?$/.test(p)) {
    return ok('微信视频号', 'video_share', extracted, ['从作品查作者作品', '笔记与文章评论获取'], '使用作者任意公开视频分享链接，可查该作者作品列表或本条视频评论。');
  }
  if (host('mp.weixin.qq.com') && (/^\/s\/[\w-]+\/?$/.test(p) || (p === '/s' && q.getAll('__biz').length === 1 && q.getAll('mid').length === 1))) {
    return ok('微信公众号', 'article', extracted, ['从作品查作者作品', '笔记与文章评论获取'], '评论仅包含文章页面公开展示的精选留言。');
  }

  // 快手 / 微博 / X / YouTube
  if ((host('kuaishou.com', 'www.kuaishou.com', 'www.kuaishou.cn') && /^\/(?:short-video|f|photo)\/[\w-]{5,48}\/?$/.test(p)) || (host('v.kuaishou.com') && isShortPath)) {
    return ok('快手', 'video', extracted, ['视频与帖子评论获取']);
  }
  if (host('weibo.com', 'www.weibo.com', 'm.weibo.cn', 'weibo.cn') && /^\/(?:(?:detail|status)\/\d{1,24}|\d+\/[a-zA-Z0-9]{1,12})\/?$/.test(p)) {
    return ok('微博', 'post', extracted, ['视频与帖子评论获取']);
  }
  if (host('x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com') && /^\/(?:i\/web|i|\w+)\/status\/\d{1,24}(?:\/(?:photo|video)\/\d+)?\/?$/.test(p)) {
    return ok('X', 'post', extracted, ['视频与帖子评论获取', '短视频基础数据获取']);
  }
  if (
    (h === 'youtu.be' && /^\/[\w-]{11}\/?$/.test(p)) ||
    (host('www.youtube.com', 'youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com') &&
      ((p === '/watch' && /^[\w-]{11}$/.test(q.get('v') || '')) || /^\/(?:shorts|live|embed)\/[\w-]{11}\/?$/.test(p)))
  ) {
    return ok('YouTube', 'video', extracted, ['视频与帖子评论获取']);
  }

  return fail('暂未匹配到内置支持格式。完整支持清单与在线自查请访问: https://api.talenlabs.com/check');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const input = await readInput();
  const res = analyzeLink(input);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}
