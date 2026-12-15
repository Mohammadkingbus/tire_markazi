import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { breadcrumbLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, EmptyState, PrototypeNotice, RouteError } from "@/components/common";
import { ProductGrid } from "@/components/product";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/brands/$slug")({
  loader: async ({ params }) => {
    const brand = await catalog.getBrand(params.slug);
    if (!brand) throw notFound();
    const products = await catalog.listProducts({ brand: brand.slug, per_page: 48 });
    return { brand, products: products.data };
  },
  head: ({ loaderData, params }) => {
    const path = `/brands/${params.slug}`;
    if (!loaderData) return { meta: [{ title: "برند یافت نشد | تایر مرکزی" }, { name: "robots", content: "noindex" }] };
    const { brand, products } = loaderData;
    return {
      ...pageHead({
        title: brand.seo.title ?? `لاستیک ${brand.name}`,
        description: brand.seo.description ?? `با لاستیک‌های صنعتی ${brand.name} در تایر مرکزی آشنا شوید. مدل‌ها و سایزهای ثبت‌شده را در کاتالوگ ببینید و برای استعلام قیمت و موجودی با فروشگاه تهران تماس بگیرید.`,
        path,
        // Thin brand pages (no products) stay out of the index.
        noindex: !brand.seo.indexable || products.length === 0,
      }),
      scripts: [breadcrumbLd([{ name: "خانه", path: "/" }, { name: "لاستیک‌ها", path: "/tires" }, { name: brand.name, path }])],
    };
  },
  component: BrandPage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <div className="container-page py-20">
      <EmptyState title="این برند پیدا نشد" action={<Button variant="ink" asChild><Link to="/tires">همه لاستیک‌ها</Link></Button>} />
    </div>
  ),
});

function BrandPage() {
  const { brand, products } = Route.useLoaderData();
  return (
    <>
      <section className="border-b bg-card">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "لاستیک‌ها", to: "/tires" }, { name: brand.name }]} />
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">برند</p>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                لاستیک <span className="ltr tracking-[0.15em]">{brand.name}</span>
              </h1>
              <p className="mt-4 leading-8 text-muted-foreground">{brand.description}</p>
            </div>
            {brand.known_patterns && (
              <div className="rounded-2xl border bg-background p-5">
                <h2 className="text-sm font-bold">الگوهای گل دیده‌شده در کاتالوگ</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {brand.known_patterns.map((m) => (
                    <li key={m} className="ltr rounded-md bg-ink px-2.5 py-1 text-sm font-semibold text-ink-foreground">{m}</li>
                  ))}
                </ul>
                <p className="mt-3 max-w-xs text-xs leading-6 text-muted-foreground">
                  انتساب هر الگو به سایز مشخص هنوز تأیید نشده است.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
      <section aria-label={`محصولات ${brand.name}`} className="container-page py-12">
        {products.length ? (
          <>
            <h2 className="sr-only">محصولات {brand.name}</h2>
            <div className="mb-5"><PrototypeNotice>برای اطلاع از موجودی روز و تأیید قیمت، با فروشگاه تماس بگیرید.</PrototypeNotice></div>
            <ProductGrid products={products} />
          </>
        ) : (
          <EmptyState title="هنوز محصولی برای این برند منتشر نشده" action={<Button variant="ink" asChild><Link to="/contact">استعلام تلفنی</Link></Button>} />
        )}
      </section>
    </>
  );
}
