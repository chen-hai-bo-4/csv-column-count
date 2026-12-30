/**
 * First to pass: CSV column count
 *
 * 读 <input_dir> 下唯一的 .in 文件，逐行统计 CSV 字段数，写 <output_dir>/<同名>.out
 *
 * 规则：
 *   - 双引号切换 inQuotes
 *   - inQuotes 内连续两个双引号 -> 消费为一个字面引号，不切换 inQuotes
 *   - inQuotes 外逗号分隔字段，字段数 = 外逗号数 + 1
 *   - 空行 = 1
 *   - 行只按 LF 分；每行都以 LF 结束，最后一个 LF 之后不再有行
 *   - 不 trim（任何其它字符都只是字段内容）
 *   - 状态逐行重置
 *
 * 单遍字节扫描：一次 readFileSync 进 Buffer，逐字节推进状态机，输出直接写进预分配 Uint8Array。
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const QUOTE = 0x22; // "
const COMMA = 0x2c; // ,
const LF = 0x0a; // \n

function pickDir(envName: string, fallback: string): string {
  const fromEnv = process.env[envName];
  // 变量设置就用它，未设置才回退到 /input 或 /output
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  return fallback;
}

function findInput(dir: string): string {
  const entries = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile());
  const names = entries
    .map((e) => e.name)
    .filter((n) => n.toLowerCase().endsWith('.in'))
    .sort();
  if (names.length > 0) return join(dir, names[0]);
  // 目录里只有那一个输入文件时，名字不按 .in 结尾也照样读
  if (entries.length === 1) return join(dir, entries[0].name);
  throw new Error(`no .in file found in ${dir}`);
}

function toOutName(inName: string): string {
  const base = basename(inName);
  const stem = base.toLowerCase().endsWith('.in') ? base.slice(0, -3) : base;
  return stem + '.out';
}

function main(): void {
  const inDir = pickDir('MAKEFUN_INPUT_DIR', '/input');
  const outDir = pickDir('MAKEFUN_OUTPUT_DIR', '/output');

  const inPath = findInput(inDir);
  const buf = readFileSync(inPath);
  const n = buf.length;

  // 输出缓冲：答案文件不超过 1,048,576 字节，先给 4 MB，写满前按需翻倍扩容
  let out = new Uint8Array(4 << 20);
  let op = 0;

  const ensure = (need: number): void => {
    if (op + need <= out.length) return;
    let cap = out.length * 2;
    while (cap < op + need) cap *= 2;
    const next = new Uint8Array(cap);
    next.set(out.subarray(0, op));
    out = next;
  };

  const emit = (v: number): void => {
    ensure(24);
    if (v < 10) {
      out[op++] = 48 + v;
    } else {
      let digits = 0;
      for (let t = v; t > 0; t = (t / 10) | 0) digits++;
      let p = op + digits;
      op = p;
      let x = v;
      while (x > 0) {
        out[--p] = 48 + (x % 10);
        x = (x / 10) | 0;
      }
    }
    out[op++] = LF;
  };

  let inQuotes = false;
  let fields = 1;

  for (let i = 0; i < n; i++) {
    const b = buf[i];
    // 行只按 LF 分：即使在引号内，LF 也结束当前行并重置状态
    if (b === LF) {
      emit(fields);
      fields = 1;
      inQuotes = false;
      continue;
    }
    if (inQuotes) {
      if (b === QUOTE) {
        // 连续两个双引号 = 字面引号，消费两个且不切换状态
        if (i + 1 < n && buf[i + 1] === QUOTE) {
          i++;
        } else {
          inQuotes = false;
        }
      }
      continue;
    }
    if (b === QUOTE) {
      inQuotes = true;
    } else if (b === COMMA) {
      fields++;
    }
  }
  // 每行都以 LF 结束，最后一个 LF 之后不再有行；
  // 输入不以 LF 结尾时，把剩余部分作为最后一行输出。
  if (n > 0 && buf[n - 1] !== LF) {
    emit(fields);
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, toOutName(inPath)), out.subarray(0, op));
}

main();
