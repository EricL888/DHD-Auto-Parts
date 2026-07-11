---
import { getCollection } from "astro:content";
import BaseLayout from "../../../layouts/BaseLayout.astro";
import CategorySidebar from "../../../components/CategorySidebar.astro";
import {
  buildCategoryTree,
  findNodeByPathSlugs,
  flattenNodes,
  productMatchesPath,
} from "../../../lib/categories";

export async function getStaticPaths() {
  const products = await getCollection("products");
  const tree = buildCategoryTree(products);
  const allNodes = flattenNodes(tree).filter((n) => n.pathSlugs.length > 0);

  return allNodes.map((node) => ({
    params: { path: node.pathSlugs.join("/") },
    props: { pathSlugs: node.pathSlugs },
  }));
}

const { pathSlugs } = Astro.props as { pathSlugs: string[] };

const products = await getCollection("products");
const tree = buildCategoryTree(products);
const node = findNodeByPathSlugs(tree, pathSlugs);

if (!node) {
  return Astro.redirect("/products");
}

const categoryProducts = products.filter((p) =>
  productMatchesPath(p.data.categories, node.pathNames)
);

const mainImage = (product: (typeof products)[number]) =>
  product.data.local_images && product.data.local_images.length > 0
    ? `/images/${product.data.local_images[0]}`
    : product.data.images && product.data.images.length > 0
    ? product.data.images[0]
    : null;
---
<BaseLayout title={`${node.name} - Kylin EV Parts`}>
  <div class="layout">
    <CategorySidebar tree={tree} activePathSlugs={pathSlugs} />

    <main>
      <div class="breadcrumb">
        <a href="/products">Products</a>
        {node.pathNames.map((name, i) => (
          <span>
            {" / "}
            <a href={`/products/category/${pathSlugs.slice(0, i + 1).join("/")}`}>
              {name}
            </a>
          </span>
        ))}
      </div>

      <div class="main-head">
        <h1>{node.name}</h1>
        <span class="result-count">{categoryProducts.length} items</span>
      </div>

      {node.children.length > 0 && (
        <div class="subcats">
          {node.children.map((child) => (
            <a
              href={`/products/category/${child.pathSlugs.join("/")}`}
              class="subcat-card"
            >
              <span>{child.name}</span>
              <span class="count">{child.productCount}</span>
            </a>
          ))}
        </div>
      )}

      {categoryProducts.length === 0 ? (
        <p class="empty-state">
          No products in this category yet.
        </p>
      ) : (
        <div class="grid">
          {categoryProducts.map((product) => {
            const img = mainImage(product);
            return (
              <a href={`/products/${product.data.slug}`} class="card">
                <div class="card-media">
                  {img ? (
                    <img src={img} alt={product.data.title} loading="lazy" />
                  ) : (
                    <div class="placeholder" />
                  )}
                </div>
                <div class="card-body">
                  <div class="card-name">{product.data.title}</div>
                  {product.data.price && (
                    <div class="card-price">{product.data.price}</div>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </main>
  </div>
</BaseLayout>

<style>
  .layout {
    max-width: 1280px;
    margin: 32px auto 60px;
    padding: 0 32px;
    display: grid;
    grid-template-columns: 250px 1fr;
    gap: 36px;
  }
  .breadcrumb {
    font-size: 11px;
    color: var(--steel-light, #7a7e84);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .breadcrumb a {
    color: inherit;
    text-decoration: none;
  }
  .breadcrumb a:hover {
    color: var(--red, #c8102e);
  }
  .main-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1px solid var(--line, #dcd8ce);
    padding-bottom: 14px;
    margin-bottom: 18px;
  }
  .main-head h1 {
    font-family: var(--font-display, sans-serif);
    font-size: 26px;
    font-weight: 600;
    margin: 0;
  }
  .result-count {
    font-family: var(--font-mono, monospace);
    font-size: 12px;
    color: var(--steel, #4a4e54);
  }
  .subcats {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }
  .subcat-card {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border: 1px solid var(--line, #dcd8ce);
    text-decoration: none;
    color: var(--ink, #15110f);
    font-size: 13px;
  }
  .subcat-card:hover {
    border-color: var(--red, #c8102e);
    color: var(--red, #c8102e);
  }
  .subcat-card .count {
    font-family: var(--font-mono, monospace);
    font-size: 11px;
    color: var(--steel-light, #7a7e84);
  }
  .empty-state {
    color: var(--steel, #4a4e54);
    font-size: 14px;
    padding: 40px 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }
  .card {
    display: block;
    background: #fff;
    border: 1px solid var(--line, #dcd8ce);
    text-decoration: none;
    color: inherit;
  }
  .card:hover {
    border-color: var(--red, #c8102e);
  }
  .card-media {
    aspect-ratio: 1 / 1;
    background: var(--paper-2, #f1eee7);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .card-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .placeholder {
    width: 56px;
    height: 56px;
    border: 2px dashed var(--line, #dcd8ce);
    border-radius: 4px;
  }
  .card-body {
    padding: 12px 14px;
  }
  .card-name {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
    margin-bottom: 6px;
  }
  .card-price {
    font-family: var(--font-mono, monospace);
    font-size: 14px;
    color: var(--red-dark, #8c0b20);
  }
  @media (max-width: 900px) {
    .layout {
      grid-template-columns: 1fr;
    }
    .grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
