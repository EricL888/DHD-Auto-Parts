import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

const products = defineCollection({
  loader: file("src/content/products.json"),
  schema: z.object({
    id: z.string(),
    type: z.literal("product"),
    slug: z.string(),
    url: z.string(),
    title: z.string(),
    price: z.string().nullable().optional(),
    price_availability: z.string().nullable().optional(),
    sku: z.string().nullable().optional(),
    short_description: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    specs: z.record(z.string()).optional().nullable(),
    categories: z.array(z.string()).optional().default([]),
    images: z.array(z.string()).optional().default([]),
    local_images: z.array(z.string()).optional().default([]),
  })
});

const posts = defineCollection({
  loader: file("src/content/posts.json"),
  schema: z.object({
    id: z.string(),
    type: z.literal("post"),
    slug: z.string(),
    url: z.string(),
    title: z.string(),
    date: z.string(),
    content: z.string().nullable().optional(),
    tags: z.array(z.string()).optional().default([]),
    featured_image: z.string().nullable().optional(),
    local_image: z.string().nullable().optional(),
  })
});

const pages = defineCollection({
  loader: file("src/content/pages.json"),
  schema: z.object({
    id: z.string(),
    type: z.literal("page"),
    slug: z.string(),
    url: z.string(),
    title: z.string(),
    content: z.string().nullable().optional(),
  })
});

export const collections = { products, posts, pages };
