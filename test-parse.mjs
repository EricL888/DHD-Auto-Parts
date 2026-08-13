
import { parseDescription } from './src/lib/productContent.ts';
import fs from 'fs';

const products = JSON.parse(fs.readFileSync('./src/content/products.json', 'utf-8'));

const testSlugs = [
  '18-19-car-caliper-covers-for-tesla-model-3-2017-2023',
  '19-20-wheel-brake-caliper-cover-suitable-for-tesla-model-y-2-7764c5',
  'vehicle-mounted-byd-dash-cam',
  'aito-m9-air-conditioning-condenser',
];

for (const slug of testSlugs) {
  const p = products.find(x => x.slug === slug);
  if (!p) { console.log(`未找到: ${slug}`); continue; }
  const blocks = parseDescription(p.description);
  const typeCounts = {};
  blocks.forEach(b => { typeCounts[b.type] = (typeCounts[b.type] || 0) + 1; });
  console.log(`\n=== ${slug} ===`);
  console.log(`原始长度: ${p.description?.length || 0} 字符`);
  console.log(`解析出 ${blocks.length} 个区块:`, typeCounts);
}
