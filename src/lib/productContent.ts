export type ContentBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'faq'; items: { q: string; a: string }[] };

// 全站跨产品重复出现的老网站模板文字/失效导流文字，统一过滤
const JUNK_LINE_PATTERNS: RegExp[] = [
  /^Competition product\s*\(\s*aftermarket\s*\)/i,
  /^For assembly, it is always advisable/i,
  /^NB The image of the advertisement/i,
  /^100% compatible with the original vehicle/i,
  /^We are able to provide customers OEM\/ODM/i,
  /^(Unified Package|Container Loading|Professional Package|Part Label & Barcode System|Installation Review)$/i,
  /outside our website/i,
  /^Related .*(Aftermarket|Spare) Parts/i,
  /^You Might Also Like/i,
  /^Our Catalog for/i,
  /pls\s*email\s*us/i,
  /pls\s*contact\s*us/i,
];

const STEP_RE = /^\d+[\.\)]\s+/;
const Q_RE = /^Q\d*\s*[-–:]\s*(.+)/i;
const A_RE = /^A\d*\s*[-–:]\s*(.+)/i;

function isJunk(line: string): boolean {
  return JUNK_LINE_PATTERNS.some((p) => p.test(line));
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isDuplicateOfContext(line: string, title?: string, oeNumber?: string): boolean {
  const normLine = normalize(line);
  if (title) {
    const normTitle = normalize(title);
    if (normLine === normTitle) return true;
    if (normLine.includes(normTitle) && normLine.length < normTitle.length + 20) return true;
  }
  if (oeNumber) {
    const normOe = normalize(oeNumber);
    if (/^(oe|oem|part)\s*(number|code)?\s*:?/i.test(line) && normLine.includes(normOe)) return true;
  }
  return false;
}

function looksLikeHeading(line: string, nextLine: string | undefined): boolean {
  if (line.length === 0 || line.length > 55) return false;
  if (/[.!?]$/.test(line)) return false;
  if (STEP_RE.test(line)) return false;
  if (Q_RE.test(line) || A_RE.test(line)) return false;
  return !!nextLine && nextLine.length > line.length;
}

interface ParseContext {
  title?: string;
  oeNumber?: string;
}

export function parseDescription(raw: string | null | undefined, context: ParseContext = {}): ContentBlock[] {
  if (!raw) return [];

  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .filter((l) => !isJunk(l))
    .filter((l) => !isDuplicateOfContext(l, context.title, context.oeNumber));

  const blocks: ContentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (STEP_RE.test(line)) {
      const items: string[] = [];
      while (i < lines.length && STEP_RE.test(lines[i])) {
        items.push(lines[i].replace(STEP_RE, '').trim());
        i++;
      }
      blocks.push({ type: 'steps', items });
      continue;
    }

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

    if (looksLikeHeading(line, lines[i + 1])) {
      blocks.push({ type: 'heading', text: line });
      i++;
      continue;
    }

    blocks.push({ type: 'paragraph', text: line });
    i++;
  }

  return blocks;
}

export function hasMeaningfulContent(blocks: ContentBlock[]): boolean {
  const paragraphBlocks = blocks.filter((b) => b.type === 'paragraph');
  const hasStructured = blocks.some((b) => b.type === 'steps' || b.type === 'faq');
  if (hasStructured) return true;
  if (blocks.length === 0) return false;
  const totalChars = paragraphBlocks.reduce((sum, b) => sum + (b as any).text.length, 0);
  if (paragraphBlocks.length <= 2 && totalChars < 120) return false;
  return true;
}

interface FallbackSummaryInput {
  title: string;
  categories?: string[] | null;
  oeNumber?: string;
  availability?: string | null;
}

// 当产品原始描述清理完模板文字后内容不足时，
// 用产品自身的结构化数据（分类/OE号/库存状态）拼接一段专属摘要，
// 保证每个产品的文案都不重复，避免大量产品出现完全相同的通用文案
// 后台用来兜底归类的笼统标签，不适合原样展示给买家
const GENERIC_CATEGORY_RE = /^other\s*ev\s*brand$/i;

// 清理标题尾部可能混入的多余符号/空白（如 "Name (Left/Right)   /"）
function cleanTitleForSummary(title: string): string {
  return title
    .replace(/[\s\/\-,]+$/g, '')
    // 标题里如果嵌了第二串"点号分隔的OE变体号"（如 EKEB-xxx.15132678-00），只保留到那串代码之前
    .replace(/\s+[A-Z0-9]{4,}[-\.][A-Z0-9\.\-]{4,}$/i, '')
    .trim();
}

export function buildFallbackSummary(input: FallbackSummaryInput): ContentBlock[] {
  const { title, categories, oeNumber, availability } = input;
  const cleanedTitle = cleanTitleForSummary(title);

  const meaningfulCategories = (categories || []).filter((c) => !GENERIC_CATEGORY_RE.test(c));
  const vehicleContext = meaningfulCategories.length > 0
    ? meaningfulCategories.slice(0, 2).join(' ')
    : null;

  let sentence = `${cleanedTitle} is manufactured to match OE specifications`;
  sentence += vehicleContext ? `, engineered for ${vehicleContext}.` : '.';

  if (oeNumber) {
    sentence += ` OE reference number: ${oeNumber}.`;
  }

  sentence += availability === 'instock'
    ? ' Currently in stock and ready for wholesale export.'
    : ' Available to order for wholesale export with flexible MOQ.';

  return [{ type: 'paragraph', text: sentence }];
}

const CYRILLIC_RE = /[\u0400-\u04FF]+/g;

function normalizeForCompare(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

// 全站统一的标题清洗：去除数据源里混入的西里尔字符
export function cleanProductTitle(title: string | null | undefined): string {
  return title ? title.replace(CYRILLIC_RE, '').trim() : '';
}

// 全站统一的短描述处理：清洗西里尔字符，且清洗后如果和标题重复/为空就返回 null（调用方据此决定是否显示这一行）
export function getDisplayShortDescription(
  shortDescription: string | null | undefined,
  cleanTitle: string
): string | null {
  if (!shortDescription) return null;
  const cleaned = shortDescription.replace(CYRILLIC_RE, '').trim();
  if (!cleaned) return null;
  if (normalizeForCompare(cleaned) === normalizeForCompare(cleanTitle)) return null;
  return cleaned;
}
