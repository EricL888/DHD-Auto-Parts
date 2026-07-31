import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

// 构建时把 src/assets/images 下所有图片注册进一张查找表
const allImages = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{jpg,jpeg,png,webp,gif}',
  { eager: true }
);

export function getLocalImage(relPath: string | null | undefined): ImageMetadata | null {
  if (!relPath) return null;
  const key = `/src/assets/images/${relPath}`;
  const mod = allImages[key];
  return mod?.default ?? null;
}

interface ResolveOpts {
  width?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'png' | 'jpeg';
}

// relPath: products.json/posts.json 里存的相对路径，如 "products/xxx/1.jpg"
// fallbackUrl: images 字段的外链兜底（不做优化，原样返回）
export async function resolveImage(
  relPath: string | null | undefined,
  fallbackUrl: string | null | undefined,
  opts: ResolveOpts = {}
): Promise<{ src: string; width?: number; height?: number } | null> {
  const local = getLocalImage(relPath);
  if (local) {
    const optimized = await getImage({
      src: local,
      width: opts.width,
      format: opts.format ?? 'webp',
      quality: opts.quality ?? 80,
    });
    return { src: optimized.src, width: optimized.attributes.width, height: optimized.attributes.height };
  }
  if (fallbackUrl) {
    return { src: fallbackUrl };
  }
  return null;
}
