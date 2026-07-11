// 分类树完全从真实产品数据（每个产品的 categories 数组）动态生成，
// 不写死任何分类名称，深度可以是 2 级也可以是 3 级，不会因为数据变化而报错。

export const UNCATEGORIZED_NAME = "Uncategorized";

export interface CategoryNode {
  name: string;
  slug: string;
  pathSlugs: string[];
  pathNames: string[];
  children: CategoryNode[];
  productCount: number;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface ProductLike {
  data: {
    categories?: string[] | null;
  };
}

function getOrCreateChild(node: CategoryNode, name: string): CategoryNode {
  const slug = slugify(name);
  let child = node.children.find((c) => c.slug === slug);
  if (!child) {
    child = {
      name,
      slug,
      pathSlugs: [...node.pathSlugs, slug],
      pathNames: [...node.pathNames, name],
      children: [],
      productCount: 0,
    };
    node.children.push(child);
  }
  return child;
}

export function buildCategoryTree(products: ProductLike[]): CategoryNode {
  const root: CategoryNode = {
    name: "All products",
    slug: "",
    pathSlugs: [],
    pathNames: [],
    children: [],
    productCount: 0,
  };

  for (const product of products) {
    const rawCats = product.data.categories;
    const cats = rawCats && rawCats.length > 0 ? rawCats : [UNCATEGORIZED_NAME];

    let node = root;
    node.productCount++;
    for (const rawName of cats) {
      const name = rawName.trim();
      if (!name) continue;
      node = getOrCreateChild(node, name);
      node.productCount++;
    }
  }

  function sortChildren(node: CategoryNode) {
    node.children.sort((a, b) => {
      if (a.name === UNCATEGORIZED_NAME) return 1;
      if (b.name === UNCATEGORIZED_NAME) return -1;
      return b.productCount - a.productCount;
    });
    node.children.forEach(sortChildren);
  }
  sortChildren(root);

  return root;
}

export function findNodeByPathSlugs(
  root: CategoryNode,
  pathSlugs: string[]
): CategoryNode | null {
  let node = root;
  for (const slug of pathSlugs) {
    const next = node.children.find((c) => c.slug === slug);
    if (!next) return null;
    node = next;
  }
  return node;
}

export function flattenNodes(node: CategoryNode): CategoryNode[] {
  return [node, ...node.children.flatMap(flattenNodes)];
}

// 判断某个产品是否属于某个分类节点（前缀匹配，
// 这样品牌级页面会自动包含它下面所有子分类的产品）
export function productMatchesPath(
  productCategories: string[] | null | undefined,
  pathNames: string[]
): boolean {
  const cats =
    productCategories && productCategories.length > 0
      ? productCategories.map((c) => c.trim())
      : [UNCATEGORIZED_NAME];

  if (pathNames.length > cats.length) return false;
  return pathNames.every((name, i) => cats[i] === name);
}
