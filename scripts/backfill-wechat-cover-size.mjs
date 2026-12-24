#!/usr/bin/env node
/**
 * backfill-wechat-cover-size.mjs — 读取 wechat-articles.json 中每篇封面 JPG 的真实像素宽高，
 * 回填 coverW / coverH 字段（零依赖，纯 Node 解析 JPEG SOF 标记）。
 *
 * 用法（仓库根目录）：
 *   node scripts/backfill-wechat-cover-size.mjs          # 回填并落盘
 *   node scripts/backfill-wechat-cover-size.mjs --check  # 只校验，不改文件（exit 1 表示有漂移）
 *
 * 说明：
 * - 尺寸取自本地封面文件本身，不手工填写；图片缺失或解析失败的条目不写字段并告警。
 * - 字段为图片原始像素宽高；前端按容器 object-fit 裁切/适配，不要求宽高比与容器一致。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'wechat-articles.json');
const CHECK = process.argv.includes('--check');

/** 解析 JPEG 的宽高；非 JPEG / 无 SOF 标记返回 null。 */
function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 1 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    // SOF0 / SOF1 / SOF2 / SOF3 / SOF5 / SOF6 / SOF7 / SOF9 / SOF10 / SOF11 / SOF13 / SOF14 / SOF15
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      const h = buf.readUInt16BE(i + 5);
      const w = buf.readUInt16BE(i + 7);
      if (w > 0 && h > 0) return { w, h };
      return null;
    }
    // 填充字节 / 无长度标记
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    if (marker === 0x01) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return null;
}

/** 在 cover 字段后插入 coverW / coverH，其余键保持原顺序。 */
function withSize(art, w, h) {
  const out = {};
  for (const [k, v] of Object.entries(art)) {
    out[k] = v;
    if (k === 'cover') { out.coverW = w; out.coverH = h; }
  }
  if (!('coverW' in out)) { out.coverW = w; out.coverH = h; }
  return out;
}

function main() {
  const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
  let changed = 0;
  const next = [];
  for (const art of data.articles || []) {
    if (!art.cover) { next.push(art); continue; }
    const file = path.join(ROOT, art.cover);
    if (!fs.existsSync(file)) {
      console.warn(`[miss] ${art.id} 封面不存在：${art.cover}`);
      next.push(art);
      continue;
    }
    const size = jpegSize(fs.readFileSync(file));
    if (!size) {
      console.warn(`[warn] ${art.id} 无法解析尺寸：${art.cover}`);
      next.push(art);
      continue;
    }
    if (art.coverW !== size.w || art.coverH !== size.h) changed++;
    next.push(withSize(art, size.w, size.h));
  }
  data.articles = next;
  if (CHECK) {
    if (changed > 0) {
      console.error(`尺寸字段有 ${changed} 条漂移，请运行回填脚本`);
      process.exit(1);
    }
    console.log('封面尺寸字段与图片一致');
    return;
  }
  if (changed > 0) {
    fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
  }
  console.log(`回填完成：${changed} 条更新`);
}

main();
