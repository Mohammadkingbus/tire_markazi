import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Factory, Gauge, Phone, ShieldCheck, Truck } from "lucide-react";
import vazirmatnPersian from "@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2";
import vazirmatnLatin from "@fontsource-variable/vazirmatn/files/vazirmatn-latin-wght-normal.woff2";
import hero640 from "@/assets/home-hero-640.webp";
import hero1024 from "@/assets/home-hero-1024.webp";
import hero1600 from "@/assets/home-hero-1600.webp";
import { catalog } from "@/lib/catalog/repository";
import { UNCONFIRMED_BRAND_SLUG } from "@/lib/catalog/types";
import { abs, jsonLd, localBusinessLd, pageHead, SITE_NAME } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { NavAnchor, RouteError, SectionHeading, type NavItem } from "@/components/common";
import { ProductGrid } from "@/components/product";
import { ArticleCard, CategoryCard, ContactBand, SearchBar } from "@/components/sections";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [settings, categories, brands, featured, posts, facets] = await Promise.all([
      catalog.getSettings(),
      catalog.listVehicleCategories(),
      catalog.listBrands(),
      catalog.listProducts({ per_page: 4 }),
      catalog.listPosts({ limit: 3 }),
      catalog.getFacets(),
    ]);
    return { settings, categories, brands, featured: featured.data, posts, sizes: facets.sizes };
  },
  head: ({ loaderData }) => {
    const h = pageHead({
      title: "فروشگاه تایر مرکزی | لاستیک صنعتی بابکت، لودر و لیفتراک",
      description:
        "معرفی و استعلام قیمت لاستیک‌های صنعتی و ماشین‌آلات سنگین در تهران؛ سایزهای 10-16.5، 12-16.5، 20.5-25، 23.5-25 و 26.5-25.",
      path: "/",
    });
    return {
      ...h,
      links: [
        ...h.links,
        { rel: "preload", as: "font", href: vazirmatnPersian, type: "font/woff2", crossOrigin: "anonymous", media: "(min-width: 64rem)" },
        { rel: "preload", as: "font", href: vazirmatnLatin, type: "font/woff2", crossOrigin: "anonymous", media: "(min-width: 64rem)" },
      ],
      scripts: loaderData
        ? [
            jsonLd({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              alternateName: "Tire Markazi",
              url: abs("/"),
            }),
            localBusinessLd(loaderData.settings),
          ]
        : [],
    };
  },
  component: Home,
  errorComponent: RouteError,
});

function Home() {
  const { settings, categories, brands, featured, posts, sizes } = Route.useLoaderData();
  const primary = settings.mobile_contacts[0] ?? settings.landline;

  return (
    <>
      {/* HERO — single LCP image, no slider */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink-2 text-ink-foreground">
        <img
          src={hero1024}
          srcSet={`${hero640} 640w, ${hero1024} 1024w, ${hero1600} 1600w`}
          sizes="100vw"
          width={1600}
          height={1008}
          alt="لاستیک بزرگ لودر با آج عمیق در انبار صنعتی"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[30%_50%]"
        />
        <div className="hero-scrim absolute inset-0 -z-10" aria-hidden />
        <div className="container-page py-8 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 bg-ink-foreground/10 px-3 py-1 text-xs font-medium text-ink-foreground backdrop-blur">
              <span className="size-1.5 rounded-full bg-cta" aria-hidden />
              تهران · چهارراه سرچشمه
            </p>
            <h1 id="hero-title" className="mt-4 text-[2rem] font-black leading-[1.3] tracking-normal sm:mt-5 sm:text-5xl lg:font-hero lg:text-[3.4rem]">
              <span className="block">لاستیک صنعتی</span>
              <span className="mt-2 block text-lg font-bold leading-8 sm:mt-0 sm:text-5xl sm:font-black sm:leading-[1.3] lg:text-[3.4rem]">
                <span className="text-cta lg:block">برای ماشین‌آلاتی</span> که نباید بایستند.
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-ink-foreground/85 sm:mt-5 sm:text-lg sm:leading-8 lg:font-hero">
              معرفی و استعلام لاستیک بابکت، لودر، لیفتراک و بیل بکهو.
              <span className="hidden sm:inline"> سایز دستگاه خود را جست‌وجو کنید یا مستقیم تماس بگیرید.</span>
            </p>
            <div className="mt-5 max-w-xl sm:mt-8">
              <SearchBar sizes={sizes} vehicles={categories} tone="ink" compactMobile />
            </div>
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 sm:mt-6 sm:flex sm:gap-3">
              <Button variant="cta" size="lg" className="min-w-0 px-3 sm:px-6" asChild>
                <a href={`tel:${primary.e164}`}>
                  <Phone aria-hidden /> استعلام تلفنی
                </a>
              </Button>
              <Button variant="ghost-ink" size="lg" className="min-w-0 px-2 sm:px-6" asChild>
                <Link to="/tires"><span className="hidden sm:inline">مشاهده </span>همه لاستیک‌ها<ArrowLeft className="size-4 shrink-0 sm:hidden" aria-hidden /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* APPLICATIONS */}
      <section aria-labelledby="apps" className="container-page py-14 sm:py-16 lg:py-20">
        <SectionHeading
          id="apps"
          eyebrow="بر اساس دستگاه"
          title="لاستیک مناسب دستگاه شما"
          description="از کاربرد شروع کنید؛ هر دسته، سایزها و نکات انتخاب همان دستگاه را نشان می‌دهد."
        />
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <CategoryCard category={c} index={i} />
            </li>
          ))}
        </ul>
      </section>

      {/* FEATURED PRODUCTS */}
      <section aria-labelledby="featured" className="border-y bg-card py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading
            id="featured"
            eyebrow="کاتالوگ"
            title="لاستیک‌های صنعتی"
            action={
              <Button variant="outline" asChild>
                <Link to="/tires">
                  همه محصولات <ArrowLeft aria-hidden />
                </Link>
              </Button>
            }
          />
          <ProductGrid products={featured} />
        </div>
      </section>

      {/* BRANDS + STORE CATEGORIES */}
      <section aria-labelledby="brands" className="container-page grid gap-10 py-14 sm:py-16 lg:grid-cols-5 lg:gap-6 lg:py-20">
        <div className="lg:col-span-2">
          <p className="eyebrow mb-2">برندها</p>
          <h2 id="brands" className="text-2xl font-extrabold sm:text-3xl">برندهای عرضه‌شده</h2>
          <p className="mt-3 leading-8 text-muted-foreground">
            فهرست برندها به‌تدریج و پس از تأیید فروشگاه کامل می‌شود. برای برند یا سایزی که اینجا نیست تماس بگیرید.
          </p>
          <ul className="mt-6 grid gap-3">
            {brands.filter((brand) => brand.slug !== UNCONFIRMED_BRAND_SLUG).map((b) => (
              <li key={b.slug}>
                <Link
                  to="/brands/$slug"
                  params={{ slug: b.slug }}
                  className="group flex items-center justify-between rounded-2xl border bg-card p-5 shadow-card transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-lift"
                >
                  <span>
                    <span className="ltr text-2xl font-black tracking-[0.2em]">{b.name}</span>
                    {b.known_patterns && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        الگوهای گل: <span className="ltr">{b.known_patterns.join(" · ")}</span>
                      </span>
                    )}
                  </span>
                  <ArrowLeft className="size-5 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          {[
            { icon: Factory, t: "لاستیک صنعتی و راه‌سازی", d: "تمرکز اصلی فروشگاه: لودر، بابکت، بکهو و ماشین‌آلات سنگین.", item: { to: "/tires", label: "" } as NavItem },
            { icon: Truck, t: "لاستیک لیفتراک", d: "برای انبار، کارخانه و بارانداز.", item: { to: "/applications/$slug", slug: "forklift", label: "" } as NavItem },
            { icon: Gauge, t: "راهنمای خواندن سایز لاستیک بابکت", d: "روش خواندن سایز از روی دیواره، با مثال‌هایی از لاستیک‌های بابکت.", item: { to: "/blog/$slug", slug: "how-to-read-bobcat-tire-size", label: "" } as NavItem },
            { icon: ShieldCheck, t: "سواری و اسپرت", d: "در حوزه معرفی فروشگاه؛ فهرست آن پس از تأیید منتشر می‌شود.", item: { to: "/contact", label: "" } as NavItem },
          ].map(({ icon: Icon, t, d, item }) => (
            <NavAnchor key={t} item={item} className="group rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40">
              <span className="grid size-11 place-items-center rounded-xl bg-steel-soft text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{d}</p>
            </NavAnchor>
          ))}
        </div>
      </section>

      {/* BLOG */}
      <section aria-labelledby="blog" className="border-t bg-card py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading
            id="blog"
            eyebrow="مجله تایر"
            title="راهنما و دانش فنی"
            action={
              <Button variant="outline" asChild>
                <Link to="/blog">
                  همه مقالات <ArrowLeft aria-hidden />
                </Link>
              </Button>
            }
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug} className="flex">
                <ArticleCard post={p} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactBand settings={settings} />
    </>
  );
}
