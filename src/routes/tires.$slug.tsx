import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { catalog, getPublishedGuideSlug } from "@/lib/catalog/repository";
import { type ImageAsset, UNCONFIRMED_BRAND_SLUG } from "@/lib/catalog/types";
import { abs, breadcrumbLd, jsonLd, pageHead } from "@/lib/seo";
import { materialLabel, tubeLabel, toFaDigits } from "@/lib/format";
import { MixedText, Breadcrumbs, EmptyState, PrototypeNotice, RouteError, SectionHeading, SizeText } from "@/components/common";
import { AvailabilityBadge, InquiryBox, isSampleTireImage, ProductGrid, TireImage } from "@/components/product";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tires/$slug")({
  loader: async ({ params }) => {
    const product = await catalog.getProduct(params.slug);
    if (!product) {
      const slug = await catalog.getProductRedirectSlug(params.slug);
      if (slug) throw redirect({ to: "/tires/$slug", params: { slug }, statusCode: 301, replace: true });
      throw notFound();
    }
    const [related, settings, sizeGuideSlug] = await Promise.all([
      catalog.getRelatedProducts(product, 4),
      catalog.getSettings(),
      product.slug === "bobcat-12-16-5" ? getPublishedGuideSlug("how-to-read-bobcat-tire-size") : null,
    ]);
    return { product, related, settings, sizeGuideSlug };
  },
  head: ({ loaderData, params }) => {
    const path = `/tires/${params.slug}`;
    if (!loaderData) return { meta: [{ title: "لاستیک یافت نشد | تایر مرکزی" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const rim = p.size.rim_diameter_inch;
    const sizeDetail = rim == null ? "مشخصات ثبت‌شده‌ی لاستیک" : `مشخصات لاستیک و قطر اسمی رینگ ${toFaDigits(rim)} اینچ`;
    const scripts = [breadcrumbLd([
      { name: "خانه", path: "/" },
      { name: "لاستیک‌ها", path: "/tires" },
      { name: p.name, path },
    ])];

    // Product snippets need an offer or review data. Inquiry-only pages have neither.
    if (p.price) {
      scripts.push(jsonLd({
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        url: abs(path),
        size: p.size.normalized,
        brand: p.brand.slug !== UNCONFIRMED_BRAND_SLUG ? { "@type": "Brand", name: p.brand.name } : undefined,
        image: p.main_image && !isSampleTireImage(p.main_image) ? abs(p.main_image.src) : undefined,
        model: p.model_code || undefined,
        offers: {
          "@type": "Offer",
          priceCurrency: "IRR",
          price: p.price.amount_irr,
          availability: p.availability === "inquiry" ? undefined
            : p.availability === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
      }));
    }
    return {
      ...pageHead({
        title: p.seo.title ?? `${p.name}`,
        description:
          p.seo.description ?? `${p.name} در کاتالوگ تایر مرکزی تهران. ${sizeDetail} را ببینید و برای استعلام قیمت و موجودی روز با فروشگاه تماس بگیرید.`,
        path,
        type: "product",
        noindex: !p.seo.indexable,
        image: p.seo.og_image ?? (p.main_image && !isSampleTireImage(p.main_image) ? abs(p.main_image.src) : undefined),
      }),
      scripts,
    };
  },
  component: ProductPage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <div className="container-page py-20">
      <EmptyState
        title="این لاستیک پیدا نشد"
        description="ممکن است محصول حذف یا نشانی آن تغییر کرده باشد."
        action={<Button variant="ink" asChild><Link to="/tires">مشاهده همه لاستیک‌ها</Link></Button>}
      />
    </div>
  ),
});

function ProductPage() {
  const { product: p, related, settings, sizeGuideSlug } = Route.useLoaderData();
  const mainImage = p.images[0] ?? p.main_image;

  // Only rows with a real value are rendered; null fields are hidden entirely.
  const specs: [string, React.ReactNode][] = [
    ["برند", <span className="ltr font-semibold">{p.brand.name}</span>],
    ["سایز", <SizeText size={p.size.normalized} />],
    p.size.section_width != null ? ["عرض مقطع", <span className="ltr">{p.size.section_width} {p.size.section_unit === "inch" ? "in" : "mm"}</span>] : null,
    p.size.rim_diameter_inch != null ? ["قطر رینگ", <span className="ltr">{p.size.rim_diameter_inch} in</span>] : null,
    p.size.aspect_ratio != null ? ["نسبت ابعاد", <span className="ltr">{p.size.aspect_ratio}</span>] : null,
    p.model_code ? ["کد مدل", <span className="ltr">{p.model_code}</span>] : null,
    p.tread_pattern ? ["گل لاستیک", p.tread_pattern] : null,
    p.ply_rating != null ? ["تعداد لایه", <span><span className="ltr">{p.ply_rating}PR</span> ({toFaDigits(p.ply_rating)} لایه)</span>] : null,
    p.tire_material ? ["ساختار", materialLabel[p.tire_material]] : null,
    p.tube_type ? ["نوع", tubeLabel[p.tube_type]] : null,
    p.tread_class ? ["رده آج", <span className="ltr">{p.tread_class}</span>] : null,
    p.country_of_origin ? ["کشور سازنده", p.country_of_origin] : null,
    p.production_year != null ? ["سال تولید", toFaDigits(p.production_year)] : null,
    p.production_date ? ["تاریخ تولید", p.production_date] : null,
    ...Object.entries(p.technical_specs).map(([k, v]) => [k, v] as [string, React.ReactNode]),
  ].filter((r): r is [string, React.ReactNode] => r !== null);

  return (
    <>
      <div className="container-page py-8 sm:py-10">
        <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "لاستیک‌ها", to: "/tires" }, { name: p.name }]} />

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-3xl border bg-card p-8 sm:p-12">
              <ProductPhotoLink image={mainImage} productName={p.name}>
                <TireImage image={mainImage} alt={p.name} sizes="(min-width: 1280px) 515px, (min-width: 1024px) calc(52vw - 10rem), (min-width: 640px) calc(100vw - 9rem), calc(100vw - 6rem)" priority fallbackWidth={640} />
              </ProductPhotoLink>
              <span className="absolute end-4 top-4 rounded-lg bg-ink px-3 py-1.5 text-ink-foreground">
                <SizeText size={p.size.normalized} className="text-lg" />
              </span>
            </div>
            {p.images.length > 1 && (
              <ul className="mt-3 grid grid-cols-4 gap-3">
                {p.images.slice(1, 5).map((im) => (
                  <li key={im.src} className="aspect-square overflow-hidden rounded-xl border bg-card p-2">
                    <ProductPhotoLink image={im} productName={p.name}>
                      <TireImage image={im} alt={p.name} sizes="(min-width: 1024px) 130px, calc(25vw - 2.25rem)" fallbackWidth={320} />
                    </ProductPhotoLink>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {p.brand.slug === UNCONFIRMED_BRAND_SLUG ? (
                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-bold">{p.brand.name}</span>
                ) : (
                  <Link to="/brands/$slug" params={{ slug: p.brand.slug }} className="ltr rounded-md bg-muted px-2.5 py-1 text-xs font-bold tracking-widest hover:bg-accent">
                    {p.brand.name}
                  </Link>
                )}
                <AvailabilityBadge value={p.availability} />
              </div>
              <h1 className="mt-4 text-2xl font-black leading-[1.5] sm:text-3xl"><MixedText text={p.name} /></h1>
              {p.short_description && <p className="mt-3 leading-8 text-muted-foreground">{p.short_description}</p>}
            </div>

            {p.review_required && (
              <PrototypeNotice>
                این صفحه نمونه پیش‌نویس است و از آگهی تصویری فروشگاه استخراج شده؛ مشخصات، موجودی و قیمت باید تلفنی تأیید شود.
              </PrototypeNotice>
            )}

            <InquiryBox price={p.price} settings={settings} productName={p.name} />

            <section aria-labelledby="specs">
              <h2 id="specs" className="mb-3 text-lg font-bold">مشخصات فنی</h2>
              <dl className="overflow-hidden rounded-2xl border bg-card">
                {specs.map(([k, v], i) => (
                  <div key={k} className={`grid grid-cols-[8rem_1fr] gap-3 px-4 py-3 text-sm ${i % 2 ? "bg-muted/50" : ""}`}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              {sizeGuideSlug && (
                <p className="mt-3 text-sm leading-7">
                  <Link to="/blog/$slug" params={{ slug: sizeGuideSlug }} className="font-semibold text-primary underline underline-offset-4">
                    سایز لاستیک بابکت را چطور بخوانیم؟
                  </Link>
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">فقط مشخصاتی نمایش داده می‌شود که فروشگاه ثبت کرده است.</p>
            </section>
          </div>
        </div>

        {p.description_html && (
          <section aria-labelledby="desc" className="mt-14 max-w-3xl">
            <h2 id="desc" className="text-xl font-bold">توضیحات</h2>
            <div className="prose-fa mt-4" dangerouslySetInnerHTML={{ __html: p.description_html }} />
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t bg-card py-14">
          <div className="container-page">
            <SectionHeading id="related" title="لاستیک‌های مرتبط" />
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}

function ProductPhotoLink({ image, productName, children }: {
  image: ImageAsset | null;
  productName: string;
  children: React.ReactNode;
}) {
  if (!image) return children;

  const fullImage = image.variants?.reduce(
    (largest, variant) => variant.format === "webp" && variant.width > largest.width ? variant : largest,
    image,
  ) ?? image;

  return (
    <a
      href={fullImage.src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`نمایش تصویر در اندازه بزرگ (در تب جدید) — ${image.alt || productName}`}
      className="block h-full cursor-zoom-in rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
    >
      {children}
    </a>
  );
}
