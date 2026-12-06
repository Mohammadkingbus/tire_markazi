import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { abs, breadcrumbLd, jsonLd, pageHead } from "@/lib/seo";
import { formatFaDate } from "@/lib/format";
import { Breadcrumbs, EmptyState, RouteError, SectionHeading } from "@/components/common";
import { ProductGrid, TireImage } from "@/components/product";
import { ArticleCard } from "@/components/sections";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await catalog.getPost(params.slug);
    if (!post) throw notFound();
    const [all, products] = await Promise.all([
      catalog.listPosts(),
      Promise.all(post.related_product_slugs.map((s) => catalog.getProduct(s))),
    ]);
    return {
      post,
      related: all.filter((p) => p.slug !== post.slug).slice(0, 2),
      products: products.filter((product) => product !== null),
    };
  },
  head: ({ loaderData, params }) => {
    const path = `/blog/${params.slug}`;
    if (!loaderData) return { meta: [{ title: "مقاله یافت نشد | تایر مرکزی" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.post;
    return {
      ...pageHead({
        title: p.seo.title ?? p.title,
        description: p.seo.description ?? p.excerpt,
        path,
        type: "article",
        image: p.seo.og_image ?? abs(p.cover_image.src),
        noindex: !p.seo.indexable,
      }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description: p.excerpt,
          image: abs(p.cover_image.src),
          datePublished: p.published_at,
          dateModified: p.updated_at,
          inLanguage: "fa-IR",
          mainEntityOfPage: abs(path),
          publisher: { "@type": "Organization", name: "فروشگاه تایر مرکزی" },
        }),
        breadcrumbLd([{ name: "خانه", path: "/" }, { name: "مجله تایر", path: "/blog" }, { name: p.title, path }]),
      ],
    };
  },
  component: ArticlePage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <div className="container-page py-20">
      <EmptyState title="این مقاله پیدا نشد" action={<Button variant="ink" asChild><Link to="/blog">همه مقالات</Link></Button>} />
    </div>
  ),
});

function ArticlePage() {
  const { post, related, products } = Route.useLoaderData();
  const starmaxxLabel = post.slug === "backhoe-tire-inquiry-guide"
    ? products.find((product) => product.slug === "backhoe-12-80-18")?.images.find((image) => image.alt.includes("MP205"))
    : undefined;
  return (
    <>
      <article className="container-page py-8 sm:py-10">
        <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "مجله تایر", to: "/blog" }, { name: post.title }]} />
        <header className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-semibold text-primary">{post.category.name}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.published_at}>{formatFaDate(post.published_at)}</time>
            {post.is_placeholder && <span className="rounded bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning">متن نمونه</span>}
          </div>
          <h1 className="mt-4 text-3xl font-black leading-[1.45] sm:text-[2.6rem]">{post.title}</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">{post.excerpt}</p>
        </header>
        {starmaxxLabel ? (
          <div className="mx-auto mt-8 grid max-w-3xl gap-5 sm:grid-cols-2">
            {[post.cover_image, starmaxxLabel].map((image) => (
              <figure key={image.src}>
                <a href={image.src} className="block aspect-[4/5] overflow-hidden rounded-2xl bg-muted focus-visible:outline-2 focus-visible:outline-primary">
                  <TireImage image={image} alt={post.title} sizes="(min-width: 800px) 374px, (min-width: 640px) 46vw, calc(100vw - 2rem)" priority={image === post.cover_image} />
                </a>
                <figcaption className="mt-2 text-sm leading-7 text-muted-foreground">{image.alt}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <figure className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-3xl bg-muted">
            <img
              src={post.cover_image.src}
              width={post.cover_image.width}
              height={post.cover_image.height}
              alt={post.cover_image.alt}
              fetchPriority="high"
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>
        )}
        <div className="prose-fa mx-auto mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: post.body_html }} />
      </article>

      {products.length > 0 && (
        <section aria-labelledby="art-products" className="border-t bg-card py-14">
          <div className="container-page">
            <SectionHeading id="art-products" title="لاستیک‌های مرتبط با این مقاله" />
            <ProductGrid products={products} />
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="art-related" className="container-page py-14">
          <SectionHeading id="art-related" title="مقاله‌های دیگر" />
          <ul className="grid gap-5 sm:grid-cols-2">
            {related.map((p) => <li key={p.slug} className="flex"><ArticleCard post={p} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
