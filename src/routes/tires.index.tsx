import { createFileRoute, Link } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { abs, breadcrumbLd, jsonLd, pageHead } from "@/lib/seo";
import { toFaDigits } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, EmptyState, PrototypeNotice, RouteError } from "@/components/common";
import { ProductGrid } from "@/components/product";
import { ActiveFilters, DesktopFilters, MobileFilters, Pagination, type TireSearch } from "@/components/catalog-filters";

const str = (v: unknown, max = 100) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);

export const Route = createFileRoute("/tires/")({
  validateSearch: (s: Record<string, unknown>): TireSearch => {
    const page = Number(s["page"]);
    return {
      q: str(s["q"]),
      brand: str(s["brand"], 40),
      size: str(s["size"], 20),
      vehicle: str(s["vehicle"], 40),
      page: Number.isInteger(page) && page > 1 ? page : undefined,
    };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [result, facets] = await Promise.all([catalog.listProducts({ ...deps, per_page: 12 }), catalog.getFacets()]);
    return { result, facets };
  },
  head: ({ match, loaderData }) => {
    const s = match.search;
    const filtered = Boolean(s.q || s.brand || s.size || s.vehicle);
    const path = s.page ? `/tires?page=${s.page}` : "/tires";
    const scripts = [breadcrumbLd([{ name: "خانه", path: "/" }, { name: "لاستیک‌ها", path: "/tires" }])];
    if (!filtered && loaderData?.result.data.length) {
      scripts.push(jsonLd({
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: loaderData.result.data.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: abs(`/tires/${product.slug}`),
        })),
      }));
    }
    return {
      // Filter combinations: noindex,follow + canonical to base listing. Pagination: self-canonical.
      ...pageHead({
        title: s.page ? `لاستیک‌های صنعتی — صفحه ${toFaDigits(s.page)}` : "لاستیک‌های صنعتی و ماشین‌آلات سنگین",
        description: s.page && !filtered
          ? `صفحه‌ی ${toFaDigits(s.page)} کاتالوگ تایر مرکزی. سایز و مشخصات لاستیک‌های صنعتی این بخش را بررسی کنید و برای استعلام قیمت به صفحه‌ی هر محصول بروید.`
          : "در کاتالوگ تایر مرکزی لاستیک بابکت، لودر، لیفتراک و بکهو را بر اساس سایز، برند و نوع دستگاه پیدا کنید. مشخصات هر لاستیک و راه تماس برای استعلام قیمت در صفحه‌ی محصول آمده است.",
        path,
        canonical: filtered ? "/tires" : path,
        noindex: filtered,
      }),
      scripts,
    };
  },
  component: TiresPage,
  errorComponent: RouteError,
  pendingComponent: TiresPending,
});

function TiresPage() {
  const { result, facets } = Route.useLoaderData();
  const search = Route.useSearch();
  const labels: Record<string, string> = {
    q: search.q ? `«${search.q}»` : "",
    brand: facets.brands.find((b) => b.slug === search.brand)?.name ?? search.brand ?? "",
    vehicle: facets.vehicles.find((v) => v.slug === search.vehicle)?.name ?? search.vehicle ?? "",
    size: search.size ?? "",
  };
  const activeCount = [search.q, search.brand, search.size, search.vehicle].filter(Boolean).length;

  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "لاستیک‌ها" }]} />
      <header className="mt-5 mb-8 max-w-3xl">
        <h1 className="text-3xl font-black sm:text-4xl">
          لاستیک‌های صنعتی{search.page && activeCount === 0 ? ` — صفحه‌ی ${toFaDigits(search.page)}` : ""}
        </h1>
        <p className="mt-3 leading-8 text-muted-foreground">
          جست‌وجو و فیلتر بر اساس سایز، برند و نوع دستگاه. قیمت لاستیک‌هایی که قیمت ندارند با «استعلام قیمت» مشخص شده است.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <DesktopFilters facets={facets} search={search} />
        <section aria-label="نتایج">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {toFaDigits(result.meta.total)} محصول
            </p>
            <MobileFilters facets={facets} search={search} activeCount={activeCount} />
          </div>
          <div className="mb-5"><ActiveFilters search={search} labels={labels} /></div>
          {result.data.length > 0 && (
            <div className="mb-5">
              <PrototypeNotice>برای اطلاع از موجودی روز و تأیید قیمت، با فروشگاه تماس بگیرید.</PrototypeNotice>
            </div>
          )}
          {result.data.length ? (
            <ProductGrid products={result.data} priorityCount={2} desktopColumns={3} />
          ) : (
            <EmptyState
              title="لاستیکی با این مشخصات پیدا نشد"
              description={
                search.vehicle
                  ? "ارتباط محصولات با این دستگاه هنوز توسط فروشگاه تأیید نشده است. سایز را جست‌وجو کنید یا تماس بگیرید."
                  : "فیلترها را تغییر دهید یا برای سایزهای دیگر با فروشگاه تماس بگیرید."
              }
              action={
                <>
                  <Button variant="ink" asChild><Link to="/tires" search={{}}>حذف همه فیلترها</Link></Button>
                  <Button variant="outline" asChild><Link to="/contact">تماس با فروشگاه</Link></Button>
                </>
              }
            />
          )}
          <Pagination search={search} current={result.meta.current_page} last={result.meta.last_page} />
        </section>
      </div>
    </div>
  );
}

function TiresPending() {
  return (
    <div className="container-page py-10" aria-busy="true" aria-label="در حال بارگذاری">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="mt-10 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
