#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { analyzeLink } from './check-link.mjs';

const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const usage = `从一条公开链接读取数据（作品默认读取详情，作者主页默认读取账号资料，最高 0 元）。
用法：node scripts/read-link.mjs '<链接、分享文字或 BV 号>' [--want detail|comments|transcript|profile] [--max-cny 金额] [--idempotency-key 幂等键]
同一次调用需要重试时，请使用原参数、限价和幂等键。`;

const purposes = {
  detail: '作品详情',
  comments: '作品评论',
  transcript: '字幕或口播',
  profile: '账号资料',
};
const transcriptTools = {
  '抖音': 'douyin-video-transcript',
  '小红书': 'xiaohongshu-video-transcript',
  '哔哩哔哩': 'bilibili-video-subtitle',
};

function parseOptions() {
  const { values, positionals, tokens } = parseArgs({
    options: {
      want: { type: 'string' },
      'max-cny': { type: 'string', default: '0' },
      'idempotency-key': { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: true,
    tokens: true,
  });
  if (values.help) return { help: true };
  if (positionals.length !== 1) throw Error(usage);
  const seen = new Set();
  for (const token of tokens.filter(t => t.kind === 'option')) {
    if (seen.has(token.name)) throw Error('请只填写一次 --' + token.name);
    seen.add(token.name);
  }
  if (values.want !== undefined && !Object.hasOwn(purposes, values.want)) throw Error('--want 可选 detail、comments、transcript 或 profile。');
  const ceiling = values['max-cny'];
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(ceiling) || Number(ceiling) > 99999) {
    throw Error('--max-cny 需要 0 至 99999 之间的人民币金额。');
  }
  const key = values['idempotency-key'];
  if (key !== undefined && !/^[A-Za-z0-9._:-]{1,128}$/.test(key)) {
    throw Error('--idempotency-key 需要 1 至 128 位英文字母、数字或 ._:-。');
  }
  return { input: positionals[0], want: values.want, ceiling, key };
}

function selectRoute(link, want) {
  const { platform, kind } = link;
  const url = new URL(link.clean_url);
  const path = url.pathname;
  if (kind === 'profile' && want !== 'profile') {
    throw Error('这是账号主页。读取账号资料请加 --want profile，读取作品请提供单条作品的链接。');
  }
  if (want === 'profile' && kind !== 'profile') {
    throw Error('请提供目标作者的公开主页完整链接，再使用 --want profile。');
  }

  // The gateway includes general link actions as well as platform-specific tools.
  // Public Bilibili and X data use different tools from the paid detail routes.
  if (platform === '哔哩哔哩' && want === 'detail') {
    return { slug: 'bilibili-public-video', input: { url: url.href } };
  }
  if (platform === 'X' && want === 'detail') {
    return { slug: 'x-public-post', input: { url: url.href } };
  }
  if (platform === '小红书' && want === 'detail') {
    if (kind === 'short_link') throw Error('请打开小红书短链，复制含笔记编号的完整作品网址后再查详情。');
    return { endpoint: '/post-columns', input: { url: url.href } };
  }
  if (platform === '哔哩哔哩' && want === 'profile') {
    return { slug: 'bilibili-creator-info', input: { user_id: path.match(/\d+/)[0] } };
  }
  if (platform === '抖音' && url.searchParams.has('modal_id')) {
    const ids = url.searchParams.getAll('modal_id');
    if (ids.length !== 1 || !/^\d{10,20}$/.test(ids[0])) throw Error('请复制只包含一条作品编号的抖音链接。');
    if (kind === 'modal_video' || path === '/') {
      url.pathname = '/video/' + ids[0];
      url.search = '';
      url.hash = '';
    }
  }
  if (want === 'transcript') {
    const slug = transcriptTools[platform];
    if (!slug) throw Error(platform + ' 暂无可按作品链接读取字幕的接口。可以粘贴现有字幕进行分析。');
    return { slug, input: { url: url.href } };
  }
  const endpoint = { detail: '/post-detail', comments: '/post-comments-plus', profile: '/user-profile' }[want];
  return { endpoint, input: { url: url.href } };
}

// Only contact known short-link hosts. A recognized final content URL is handed to
// the gateway without fetching the landing page.
const redirectHosts = {
  '抖音': new Set(['v.douyin.com', 'douyin.com', 'www.douyin.com', 'www.iesdouyin.com']),
  '小红书': new Set(['xhslink.com', 'www.xhslink.com', 'xhslink.cn', 'www.xhslink.cn',
    'xiaohongshu.com', 'www.xiaohongshu.com']),
};

async function expandShortLink(link) {
  const hosts = redirectHosts[link.platform];
  if (link.kind !== 'short_link' || !hosts) return;
  const seen = new Set();
  const signal = AbortSignal.timeout(4000);
  let current = new URL(link.clean_url);
  try {
    for (let hop = 0; hop < 4; hop++) {
      if (seen.has(current.href)) return;
      seen.add(current.href);
      const options = { redirect: 'manual', credentials: 'omit', referrerPolicy: 'no-referrer', signal };
      let response = await fetch(current, { ...options, method: 'HEAD' });
      if ([200, 204, 405, 501].includes(response.status)) {
        response = await fetch(current, options);
        await response.body?.cancel();
      }
      const location = response.headers.get('location');
      if (![301, 302, 303, 307, 308].includes(response.status) || !location) return;
      const next = new URL(location, current);
      if (next.protocol !== 'https:' || next.username || next.password || next.port || !hosts.has(next.hostname)) return;
      next.hash = '';
      const resolved = analyzeLink(next.href);
      if (!resolved.ok || resolved.platform !== link.platform) return;
      if (resolved.kind !== 'short_link') return resolved;
      current = next;
    }
  } catch {
    // Some shorteners require a browser. The gateway may still accept the original.
  }
}

function authHint(stderr) {
  return /"http"\s*:\s*(401|403)\b/.test(stderr)
    ? '请在客户工作台检查账号权限或获取 API Key，并在本机配置 TALEN_API_KEY。https://api.talenlabs.com/api-hub/console/token'
    : '';
}

function inspectRoute(route) {
  const target = route.slug ? [route.slug] : ['-p', 'social', '-e', route.endpoint];
  const checked = spawnSync(process.execPath, [cli, 'inspect', ...target, '--inputs', JSON.stringify(route.input)], {
    encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
  });
  if (checked.error) throw checked.error;
  if (checked.status !== 0) {
    const reason = checked.stderr.trim() || '暂时无法检查此链接，请稍后重试。';
    throw Error([reason, authHint(checked.stderr)].filter(Boolean).join('\n'));
  }
  return JSON.parse(checked.stdout);
}

function prepare(link, requested) {
  const want = requested ?? (link.kind === 'profile' ? 'profile' : 'detail');
  const route = selectRoute(link, want);
  const checked = inspectRoute(route);
  const slug = checked.slug ?? checked.matched?.slug;
  if (checked.status === 'demo') {
    throw Error('服务为这项查询返回了固定演示。读取实际内容需要已开放的数据接口，也可以粘贴原文分析。');
  }
  if (!slug || checked.status !== 'ready') {
    throw Error(`${link.platform} 的${purposes[want]}当前未开放给此链接（${checked.status ?? '未知状态'}）。可粘贴已有内容继续分析。`);
  }
  const params = checked.validation?.inputs;
  if (!checked.validation?.valid || !params || !Object.keys(params).length) {
    throw Error('服务未确认这条链接的参数。请复制作品或账号的完整公开网址。');
  }
  const price = checked.price_cny;
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw Error('服务未提供有效的人民币单价，本次未执行。');
  }
  return { slug, params, price };
}

async function prepareShare(link, requested) {
  const expanded = await expandShortLink(link);
  if (!expanded) return prepare(link, requested);
  try {
    return prepare(expanded, requested);
  } catch (error) {
    // A known author page must never be retried through a work-data route.
    if (expanded.kind === 'profile' || requested === 'profile') throw error;
    try { return prepare(link, requested); }
    catch { throw error; }
  }
}

async function main() {
  const { help, input, want, ceiling, key } = parseOptions();
  if (help) { console.log(usage); return; }
  const link = analyzeLink(input);
  if (!link.ok) throw Error(link.tip);
  const { slug, params, price } = await prepareShare(link, want);
  if (price > Number(ceiling)) {
    throw Error(`本次报价 ${price} 元，高于限价 ${ceiling} 元。接受报价时可指定 --max-cny ${price}。`);
  }
  const args = [cli, 'run', slug, '--inputs', JSON.stringify(params), '--max-cny', ceiling, '--wait'];
  if (key !== undefined) args.push('--idempotency-key', key);
  const child = spawn(process.execPath, args, { stdio: ['inherit', 'inherit', 'pipe'] });
  let stderrTail = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => {
    process.stderr.write(chunk);
    stderrTail = (stderrTail + chunk).slice(-16384);
  });
  const code = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', resolve);
  });
  process.exitCode = code ?? 1;
  const hint = authHint(stderrTail);
  if (process.exitCode && hint) console.error(hint);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
