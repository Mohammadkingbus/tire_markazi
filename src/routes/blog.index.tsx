import { createFileRoute } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { breadcrumbLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, PrototypeNotice, RouteError } from "@/components/common";
import { ArticleCard } from "@/components/sections";

export const Route = createFileRoute("/blog/")({
  loader: async () => ({ posts: await catalog.listPosts() }),
  head: ({ loaderData }) => ({
    ...pageHead({
      title: "مجله تایر — راهنما و دانش فنی لاستیک صنعتی",
      description: "در مجله‌ی تایر مرکزی با عکس برچسب لاستیک یاد بگیرید سایز و رده‌ی لایه را بخوانید و برای استعلام لاستیک بابکت، لودر یا بیل بکهو چه اطلاعاتی آماده کنید.",
      path: "/blog",
      // Placeholder-only blog stays out of the index until real articles exist.
      noindex: !loaderData || loaderData.posts.every((p) => p.is_placeholder),
    }),
    scripts: [breadcrumbLd([{ name: "خانه", path: "/" }, { name: "مجله تایر", path: "/blog" }])],
  }),
  component: BlogPage,
  errorComponent: RouteError,
});

function BlogPage() {
  const { posts } = Route.useLoaderData();
  const categories = [...new Map(posts.map((p) => [p.category.slug, p.category])).values()];
  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "مجله تایر" }]} />
      <header className="mt-6 mb-8 max-w-2xl">
        <p className="eyebrow">مجله تایر</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">راهنما و دانش فنی لاستیک صنعتی</h1>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="دسته‌بندی مقالات">
          {categories.map((c) => (
            <li key={c.slug} className="rounded-full border bg-card px-3 py-1 text-sm">{c.name}</li>
          ))}
        </ul>
      </header>
      {posts.length > 0 && posts.every((post) => post.is_placeholder) && (
        <div className="mb-6">
          <PrototypeNotice>مقالات فعلی متن نمونه برای بررسی طراحی‌اند و پس از ارائه محتوای نهایی جایگزین می‌شوند.</PrototypeNotice>
        </div>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <li key={p.slug} className="flex"><ArticleCard post={p} headingLevel={2} /></li>
        ))}
      </ul>
    </div>
  );
}
