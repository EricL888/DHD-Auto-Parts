export type ContentBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'faq'; items: { q: string; a: string }[] };

const JUNK_PATTERNS = [
  'pls email us',
  'pls contact us',
  'if you need more auto parts outside',
  'our catalog for',
];

const STEP_RE = /^\d+[\.\)]\s+/;
const Q_RE = /^Q\d*\s*[-–:]\s*(.+)/i;
const A_RE = /^A\d*\s*[-–:]\s*(.+)/i;

function isJunk(line: string): boolean {
  const lower = line.toLowerCase();
  return JUNK_PATTERNS.some((p) => lower.includes(p));
}

function looksLikeHeading(line: string, nextLine: string | undefined): boolean {
  if (line.length === 0 || line.length > 55) return false;
  if (/[.!?]$/.test(line)) return false;
  if (STEP_RE.test(line)) return false;
  if (Q_RE.test(line) || A_RE.test(line)) return false;
  // 标题行通常比较短，且后面紧跟一段更长的正文
  return !!nextLine && nextLine.length > line.length;
}

export function parseDescription(raw: string | null | undefined): ContentBlock[] {
  if (!raw) return [];

  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isJunk(l));

  const blocks: ContentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 连续的编号步骤合并成一个 steps 区块
    if (STEP_RE.test(line)) {
      const items: string[] = [];
      while (i < lines.length && STEP_RE.test(lines[i])) {
        items.push(lines[i].replace(STEP_RE, '').trim());
        i++;
      }
      blocks.push({ type: 'steps', items });
      continue;
    }

    // FAQ 问答配对
    const qMatch = line.match(Q_RE);
    if (qMatch) {
      const items: { q: string; a: string }[] = [];
      while (i < lines.length) {
        const qm = lines[i].match(Q_RE);
        if (!qm) break;
        const question = qm[1];
        i++;
        let answer = '';
        if (i < lines.length) {
          const am = lines[i].match(A_RE);
          if (am) {
            answer = am[1];
            i++;
          } else if (!Q_RE.test(lines[i])) {
            answer = lines[i];
            i++;
          }
        }
        items.push({ q: question, a: answer });
      }
      blocks.push({ type: 'faq', items });
      continue;
    }

    // 小节标题
    if (looksLikeHeading(line, lines[i + 1])) {
      blocks.push({ type: 'heading', text: line });
      i++;
      continue;
    }

    // 普通段落
    blocks.push({ type: 'paragraph', text: line });
    i++;
  }

  return blocks;
}
