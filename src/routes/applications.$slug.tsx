import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { catalog, getPublishedGuideSlug } from "@/lib/catalog/repository";
import { breadcrumbLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, EmptyState, RouteError, SizeText } from "@/components/common";
import { ProductGrid } from "@/components/product";
import { Button } from "@/components/ui/button";

const applicationGuides = new Map([
  ["bobcat", { slug: "how-to-read-bobcat-tire-size", label: "سایز لاستیک بابکت را چطور بخوانیم؟" }],
  ["loader", { slug: "loader-tire-inquiry-guide", label: "برای استعلام لاستیک لودر چه اطلاعاتی لازم است؟" }],
  ["backhoe", { slug: "backhoe-tire-inquiry-guide", label: "برای استعلام لاستیک بیل بکهو چه مشخصاتی لازم است؟" }],
]);

const categoryInquiryNotes = new Map([
  ["backhoe", "مشخص کنید لاستیک برای محور جلو است یا عقب. در صورت ناخوانا بودن نوشته‌های دیواره، از پلاک دستگاه و برچسب یا نوشته‌های لاستیک عکس بگیرید تا فروشگاه بتواند اطلاعات را بررسی کند."],
  ["forklift", "نوع لاستیک فعلی را هم اعلام کنید. اگر روی دیواره سایز 28×9-15 نوشته شده، توضیحات سایز 8.15-15 را در جدول ببینید و همان نوشته‌ی روی دیواره را به فروشگاه اعلام کنید."],
]);

export const Route = createFileRoute("/applications/$slug")({
  loader: async ({ params }) => {
    const category = await catalog.getVehicleCategory(params.slug);
    if (!category) throw notFound();
    const guide = applicationGuides.get(category.slug);
    const [products, others, settings, guideSlug] = await Promise.all([
      catalog.listProducts({ vehicle: category.slug, per_page: 48 }),
      catalog.listVehicleCategories(),
      catalog.getSettings(),
      guide ? getPublishedGuideSlug(guide.slug) : null,
    ]);
    return { category, products: products.data, others: others.filter((o) => o.slug !== category.slug), settings,
      guide: guide && guideSlug ? { slug: guideSlug, label: guide.label } : null };
  },
  head: ({ loaderData, params }) => {
    const path = `/applications/${params.slug}`;
    if (!loaderData) return { meta: [{ title: "دسته یافت نشد | تایر مرکزی" }, { name: "robots", content: "noindex" }] };
    const { category: c, products } = loaderData;
    return {
      ...pageHead({
        title: c.seo.title ?? c.name,
        description: c.seo.description ?? c.description.slice(0, 155),
        path,
        noindex: !c.seo.indexable || products.length === 0,
      }),
      scripts: [breadcrumbLd([{ name: "خانه", path: "/" }, { name: "لاستیک‌ها", path: "/tires" }, { name: c.name, path }])],
    };
  },
  component: ApplicationPage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <div className="container-page py-20">
      <EmptyState title="این دسته پیدا نشد" action={<Button variant="ink" asChild><Link to="/tires">همه لاستیک‌ها</Link></Button>} />
    </div>
  ),
});

function ApplicationPage() {
  const { category: c, products, others, settings, guide } = Route.useLoaderData();
  const sizesHeadingId = `${c.slug}-sizes`;
  const sizedProducts = [...products].sort((a, b) => a.size.normalized.localeCompare(b.size.normalized, "en", { numeric: true }));
  const inquiryNote = categoryInquiryNotes.get(c.slug);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img
          src={c.hero_image.src}
          srcSet={`${c.hero_image.src.replace("-736", "-480")} 480w, ${c.hero_image.src} 736w`}
          sizes="100vw"
          width={c.hero_image.width}
          height={c.hero_image.height}
          alt={c.hero_image.alt}
          fetchPriority="high"
          style={{
            objectPosition: c.hero_image.focal_point
              ? `${c.hero_image.focal_point.x}% ${c.hero_image.focal_point.y}%`
              : undefined,
          }}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50"
        />
        <div className="hero-scrim absolute inset-0 -z-10" aria-hidden />
        <div className="container-page py-12 sm:py-16">
          <Breadcrumbs tone="ink" items={[{ name: "خانه", to: "/" }, { name: "لاستیک‌ها", to: "/tires" }, { name: c.short_name }]} />
          <h1 className="mt-6 text-3xl font-black sm:text-5xl">{c.name}</h1>
          <p className="mt-4 max-w-2xl leading-8 text-ink-muted">{c.description}</p>
        </div>
      </section>

      <section aria-label="محصولات" className="container-page py-12">
        {sizedProducts.length > 0 && (
          <section aria-labelledby={sizesHeadingId} className="mb-8 max-w-3xl">
            <h2 id={sizesHeadingId} className="text-xl font-extrabold">جدول سایزهای لاستیک {c.short_name}</h2>
            <div className="mt-3 overflow-hidden rounded-2xl border bg-card">
              <table className="w-full text-start text-sm sm:text-base" aria-labelledby={sizesHeadingId}>
                <thead className="bg-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start">سایز و مشخصات</th>
                    <th scope="col" className="px-4 py-3 text-start">قطر اسمی رینگ</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sizedProducts.map((product) => (
                    <tr key={product.slug}>
                      <td className="px-4 py-3">
                        <Link to="/tires/$slug" params={{ slug: product.slug }} className="font-bold text-primary underline underline-offset-4">
                          <SizeText size={product.size.normalized} />
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {product.size.rim_diameter_inch == null ? "اعلام نشده" : <>{product.size.rim_diameter_inch.toLocaleString("fa-IR")} اینچ</>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {c.slug === "loader" && (
              <section aria-labelledby="loader-size-comparison" className="mt-4 rounded-xl border bg-card px-4 py-3">
                <h3 id="loader-size-comparison" className="font-bold">
                  مقایسهٔ <SizeText size="20.5-25" /> و <SizeText size="23.5-25" />
                </h3>
                <p className="mt-1 leading-8 text-muted-foreground">
                  قطر اسمی رینگ در هر دو سایز ۲۵ اینچ است. پهنای اسمی مقطع لاستیک اول ۲۰٫۵ اینچ و لاستیک دوم ۲۳٫۵ اینچ است.
                </p>
                <p className="mt-1 leading-8 text-muted-foreground">
                  <strong className="text-foreground">تطبیق پهنای رینگ.</strong> برای تعویض بین این دو سایز، کد و پهنای رینگ فعلی را با جدول رینگ‌های مجاز سازندهٔ همان لاستیک تطبیق دهید. سایزهای مجاز دستگاه و فضای آزاد چرخ را هم طبق دفترچهٔ مدل لودر بررسی کنید.
                </p>
              </section>
            )}
            <p className="mt-3 leading-8 text-muted-foreground">
              برای استعلام قیمت، سایز کامل روی دیواره، مدل دستگاه و تعداد لاستیک را آماده کنید. اگر کد رینگ را دارید، آن را هم اعلام کنید.
            </p>
            {inquiryNote && <p className="mt-2 leading-8 text-muted-foreground">{inquiryNote}</p>}
            {c.slug === "bobcat" && (
              <p className="mt-2 leading-8 text-muted-foreground">
                هنگام مقایسه‌ی <SizeText size="10-16.5" /> و <SizeText size="12-16.5" />، پهنای مقطع، پهنای مجاز رینگ و فضای آزاد چرخ را برای مدل دستگاه بررسی کنید. هر دو سایز قطر اسمی رینگ یکسانی دارند و بررسی سازگاری برای تعویض لازم است.
              </p>
            )}
            <Button className="mt-3" variant="cta" asChild>
              <a href={`tel:${(settings.mobile_contacts[0] ?? settings.landline).e164}`}><Phone aria-hidden /> استعلام لاستیک {c.short_name}</a>
            </Button>
          </section>
        )}
        {guide && (
          <p className="mb-4 text-sm leading-7">
            <Link to="/blog/$slug" params={{ slug: guide.slug }} className="font-semibold text-primary underline underline-offset-4">
              {guide.label}
            </Link>
          </p>
        )}
        {products.length ? (
          <section aria-labelledby="application-products">
            <h2 id="application-products" className="sr-only">محصولات لاستیک {c.short_name}</h2>
            <ProductGrid products={products} />
          </section>
        ) : (
          <EmptyState
            title={`محصولی برای ${c.short_name} هنوز تأیید نشده`}
            description="ارتباط هر لاستیک با دستگاه فقط پس از تأیید فروشگاه نمایش داده می‌شود. سایز دستگاه خود را جست‌وجو کنید یا تماس بگیرید."
            action={
              <>
                <Button variant="cta" asChild>
                  <a href={`tel:${(settings.mobile_contacts[0] ?? settings.landline).e164}`}><Phone aria-hidden /> استعلام تلفنی</a>
                </Button>
                <Button variant="outline" asChild><Link to="/tires">جست‌وجو بر اساس سایز</Link></Button>
              </>
            }
          />
        )}
        <nav aria-label="دسته‌های دیگر" className="mt-12">
          <h2 className="mb-4 text-lg font-bold">کاربردهای دیگر</h2>
          <ul className="flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link to="/applications/$slug" params={{ slug: o.slug }} className="inline-flex h-10 items-center rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </>
  );
}
