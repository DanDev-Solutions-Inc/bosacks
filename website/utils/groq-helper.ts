import { publishedDateAsc, publishedDateDesc } from "./constants";

// User input must be passed as GROQ params, never interpolated into the query.
type GroqQuery = [query: string, params: Record<string, string | number>];

const getFilters = (search?: string, category?: string) => ({
  filter: `${search ? "&& title match $search" : ""} ${
    category ? "&& category->title == $category" : ""
  }`,
  params: {
    ...(search ? { search: `*${search}*` } : {}),
    ...(category ? { category } : {}),
  },
});

export const getArticlesQuery = (
  order: string,
  start: number,
  end: number,
  search?: string,
  category?: string
): GroqQuery => {
  const { filter, params } = getFilters(search, category);
  // GROQ can't parameterize order(), so only allow the known values.
  const safeOrder =
    order === publishedDateAsc ? publishedDateAsc : publishedDateDesc;

  return [
    `
*[_type == "article" ${filter}]{
  _id,
  title,
  slug,
  publishedDate,
  excerpt,
  image,
  "category": category->title,
  "author": author->title,
  "categorySlug": category->slug,
} | order(${safeOrder}, _id)[$start...$end]
`,
    { ...params, start, end },
  ];
};

export const getArticleQuery = (slug: string): GroqQuery => [
  `
*[_type == "article" && slug.current == $slug][0]{
    title,
    slug,
    publishedDate,
    _updatedAt,
    excerpt,
    body,
    image,
    "category": category->title,  
    "author": author->title,
    "categorySlug": category->slug,}
`,
  { slug },
];

export const getSitemapQuery = (): GroqQuery => [
  `*[_type == "article" && defined(slug.current) && defined(category->slug.current)]{
  slug,
  _updatedAt,
  "categorySlug": category->slug,
} | order(_updatedAt desc)`,
  {},
];

export const getItemQuery = (name: string): GroqQuery => [
  `*[_type == $name][0]`,
  { name },
];

export const getItemsQuery = (name: string): GroqQuery => [
  `*[_type == $name]`,
  { name },
];

export const getCountQuery = (
  name: string,
  search?: string,
  category?: string
): GroqQuery => {
  const { filter, params } = getFilters(search, category);
  return [`count(*[_type == $name ${filter}])`, { ...params, name }];
};
