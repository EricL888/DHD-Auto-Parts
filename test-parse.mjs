
import fs from 'fs';

const products = JSON.parse(fs.readFileSync('./src/content/products.json', 'utf-8'));

const cyrillicRe = /[\u0400-\u04FF]+/g;

function normalizeForCompare(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const affected = products.filter(p => cyrillicRe.test(p.short_description || ''));
// 重置正则 lastIndex（因为用了 g 标志，test() 会有副作用）
cyrillicRe.lastIndex = 0;

console.log(`受影响产品数: ${affected.length}`);
console.log(`\n=== 全部清洗结果 ===`);

let hiddenCount = 0;
let shownCount = 0;

for (const p of affected) {
  const cleanTitle = (p.title || "").replace(/[\u0400-\u04FF]+/g, "").trim();
  const rawShortDesc = (p.short_description || "").replace(/[\u0400-\u04FF]+/g, "").trim();
  const showShortDesc = rawShortDesc.length > 0 && normalizeForCompare(rawShortDesc) !== normalizeForCompare(cleanTitle);

  if (showShortDesc) {
    shownCount++;
    console.log(`\n[显示] ${p.slug}`);
    console.log(`  标题: ${cleanTitle}`);
    console.log(`  短描述: ${rawShortDesc}`);
  } else {
    hiddenCount++;
  }
}

console.log(`\n\n汇总: 清洗后隐藏 ${hiddenCount} 个，仍显示 ${shownCount} 个`);
