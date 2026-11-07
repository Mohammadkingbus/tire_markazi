import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Phone, Search } from "lucide-react";
import type { PostSummary, StoreSettings, VehicleCategory, VehicleCategoryRef } from "@/lib/catalog/types";
import { HomeMobileFilters } from "@/components/home-mobile-filters";
import { Button } from "@/components/ui/button";
import { formatFaDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const srcSet = (src: string) => {
  const m = src.match(/^(.*)-(\d+)\.webp$/);
  if (!m?.[1]) return undefined;
  const widths: Record<string, number[]> = {
    tread: [640, 1200],
    "bobcat-new": [480, 736],
    "loader-new": [480, 736],
    "forklift-new": [480, 736],
    "backhoe-new": [480, 736],
  };
  const name = m[1].split("/").pop() ?? "";
  return (widths[name] ?? [480, 800]).map((w) => `${m[1]}-${w}.webp ${w}w`).join(", ");
};

/** Plain GET form → /tires?q=… : works with zero JavaScript. */
export function SearchBar({ defaultValue, sizes, vehicles, tone = "light", compactMobile = false }: { defaultValue?: string; sizes?: string[]; vehicles?: VehicleCategoryRef[]; tone?: "light" | "ink"; compactMobile?: boolean }) {
  const [query, setQuery] = useState(defaultValue ?? "");
  const [size, setSize] = useState("");
  const [vehicle, setVehicle] = useState("");
  return (
    <div>
      <form action="/tires" method="get" role="search" className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl bg-card p-1.5 shadow-lift ring-1 ring-border">
        {size && <input type="hidden" name="size" value={size} />}
        {vehicle && <input type="hidden" name="vehicle" value={vehicle} />}
        <label htmlFor="q-main" className="sr-only">جست‌وجوی لاستیک</label>
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="q-main"
            name="q"
            type="search"
            defaultValue={defaultValue}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={compactMobile ? "سایز یا برند لاستیک…" : "سایز، برند یا نام لاستیک… مثلاً 23.5-25"}
            maxLength={100}
            className="h-12 w-full rounded-lg bg-transparent ps-11 pe-3 text-[0.95rem] text-card-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <Button type="submit" variant="ink" className="h-12 shrink-0 px-4 sm:px-7">
          جست‌وجو
        </Button>
      </form>
      {vehicles && sizes && <HomeMobileFilters sizes={sizes} vehicles={vehicles} query={query} size={size} vehicle={vehicle} onSizeChange={setSize} onVehicleChange={setVehicle} />}
      {sizes && sizes.length > 0 && (
        <div className={cn("mt-4 flex flex-wrap items-center gap-2", vehicles ? "max-sm:hidden" : compactMobile && "max-sm:grid max-sm:grid-cols-5 max-sm:gap-1")}>
          <span className={cn("text-sm", compactMobile && "max-sm:col-span-5 max-sm:mb-1 max-sm:text-xs", tone === "ink" ? "text-ink-muted" : "text-muted-foreground")}>سایزهای پرجست‌وجو:</span>
          {sizes.map((s) => (
            <Link
              key={s}
              to="/tires"
              search={{ size: s }}
              className={cn(
                "ltr rounded-md border px-2.5 py-1 text-sm font-semibold transition-colors",
                compactMobile && "max-sm:flex max-sm:h-11 max-sm:min-w-0 max-sm:items-center max-sm:justify-center max-sm:px-0.5 max-sm:text-xs",
                tone === "ink"
                  ? "border-ink-border text-ink-foreground hover:border-cta hover:text-cta"
                  : "bg-card hover:border-primary hover:text-primary",
              )}
            >
              {s}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function CategoryCard({ category, index }: { category: VehicleCategory; index: number }) {
  return (
    <Link
      to="/applications/$slug"
      params={{ slug: category.slug }}
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-ink text-ink-foreground"
    >
      <img
        src={category.hero_image.src}
        srcSet={srcSet(category.hero_image.src)}
        sizes="(min-width: 1024px) 300px, 50vw"
        width={category.hero_image.width}
        height={category.hero_image.height}
        alt={category.hero_image.alt}
        loading="lazy"
        decoding="async"
        style={{
          objectPosition: category.hero_image.focal_point
            ? `${category.hero_image.focal_point.x}% ${category.hero_image.focal_point.y}%`
            : undefined,
        }}
        className="absolute inset-0 h-full w-full object-cover opacity-80 transition-[transform,opacity] duration-500 group-hover:scale-105 group-hover:opacity-90"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden />
      <span className="relative p-4 sm:p-5">
        <span className="ltr text-xs font-semibold text-cta">0{index + 1}</span>
        <span className="mt-1 block text-lg font-extrabold sm:text-xl">{category.short_name}</span>
        <span className="mt-1 hidden items-center gap-1 text-sm text-ink-muted sm:inline-flex transition-colors group-hover:text-ink-foreground">
          مشاهده لاستیک‌ها
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

export function ArticleCard({ post, headingLevel = 3 }: { post: PostSummary; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow hover:shadow-lift">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={post.cover_image.src}
          srcSet={srcSet(post.cover_image.src)}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          width={post.cover_image.width}
          height={post.cover_image.height}
          alt={post.cover_image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-primary">{post.category.name}</span>
          <span aria-hidden>·</span>
          <time dateTime={post.published_at}>{formatFaDate(post.published_at)}</time>
          {post.is_placeholder && (
            <span className="rounded bg-warning-soft px-1.5 py-0.5 font-semibold text-warning">متن نمونه</span>
          )}
        </div>
        <H className="mt-3 text-lg font-bold leading-8">
          <Link to="/blog/$slug" params={{ slug: post.slug }} className="after:absolute after:inset-0 after:content-['']">
            {post.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>
      </div>
    </article>
  );
}

export function ContactBand({ settings }: { settings: StoreSettings }) {
  return (
    <section aria-labelledby="contact-band" className="bg-background py-14 sm:py-16 lg:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-ink-foreground shadow-lift sm:px-10 sm:py-14 lg:px-14">
          <div className="grid-lines absolute inset-0 opacity-60" aria-hidden />
          <div className="relative">
          <p className="eyebrow text-cta">استعلام قیمت و موجودی</p>
          <h2 id="contact-band" className="mt-3 text-3xl font-black sm:text-4xl">
            سایز لاستیک را بگویید،
            <br />
            بقیه‌اش با ما.
          </h2>
          <p className="mt-4 max-w-md leading-8 text-ink-muted">
            قیمت لاستیک‌های صنعتی با توجه به سایز، برند و موجودی روز تعیین می‌شود. برای استعلام مستقیم تماس بگیرید.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {settings.mobile_contacts.map((m) => (
              <li key={m.e164}>
                <a href={`tel:${m.e164}`} className="flex items-center gap-3 rounded-xl border border-ink-border bg-ink-2 p-4 transition-colors hover:border-cta">
                  <span className="grid size-10 place-items-center rounded-full bg-cta text-cta-foreground">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs text-ink-muted">{m.name}</span>
                    <span className="ltr font-bold">{m.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
