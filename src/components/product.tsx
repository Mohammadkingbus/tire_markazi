import { Link } from "@tanstack/react-router";
import { ArrowLeft, Phone } from "lucide-react";
import type { CSSProperties } from "react";
import type { Availability, ImageAsset, Price, ProductSummary, StoreSettings } from "@/lib/catalog/types";
import { availabilityLabel } from "@/lib/format";
import { MixedText, SizeText } from "@/components/common";
import { cn } from "@/lib/utils";

const PLACEHOLDER = { base: "/images/tire", widths: [400, 800], w: 800, h: 800 };

function variantSrcSet(image: ImageAsset, format: "avif" | "webp") {
  return image.variants
    ?.filter((variant) => variant.format === format)
    .map(({ src, width }) => `${src} ${width}w`)
    .join(", ") || undefined;
}

export function isSampleTireImage(image: ImageAsset | null) {
  return image?.alt.startsWith("نمای نمونه") ?? false;
}

export function TireImage({
  image,
  alt,
  sizes,
  priority = false,
  fallbackWidth,
  className,
  style,
}: {
  image: ImageAsset | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  fallbackWidth?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const common = {
    loading: priority ? ("eager" as const) : ("lazy" as const),
    decoding: "async" as const,
    fetchPriority: priority ? ("high" as const) : undefined,
    className: cn("h-full w-full object-contain", className),
    style,
  };

  if (image) {
    const avif = variantSrcSet(image, "avif");
    const webp = variantSrcSet(image, "webp");
    const fallback = image.variants?.find((variant) => variant.format === "webp" && variant.width === fallbackWidth) ?? image;
    const img = (
      <img
        src={fallback.src}
        srcSet={webp}
        sizes={webp ? sizes : undefined}
        width={fallback.width}
        height={fallback.height}
        alt={image.alt || alt}
        {...common}
      />
    );

    return avif ? (
      <picture className="block h-full">
        <source type="image/avif" srcSet={avif} sizes={sizes} />
        {img}
      </picture>
    ) : img;
  }

  return (
    <>
      <img
        src={`${PLACEHOLDER.base}-${PLACEHOLDER.w}.webp`}
        srcSet={PLACEHOLDER.widths.map((w) => `${PLACEHOLDER.base}-${w}.webp ${w}w`).join(", ")}
        sizes={sizes}
        width={PLACEHOLDER.w}
        height={PLACEHOLDER.h}
        alt={`تصویر نمایشی — ${alt}`}
        {...common}
      />
      <span className="absolute bottom-2 start-2 rounded bg-card/95 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        تصویر نمایشی
      </span>
    </>
  );
}

export function AvailabilityBadge({ value, className }: { value: Availability; className?: string }) {
  const tone = {
    in_stock: "bg-success-soft text-success",
    out_of_stock: "bg-muted text-muted-foreground",
    inquiry: "bg-steel-soft text-primary",
  }[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", tone, className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {availabilityLabel[value]}
    </span>
  );
}

export function PriceText({ price, className }: { price: Price | null; className?: string }) {
  return price ? (
    <span className={cn("font-extrabold", className)}>{price.formatted}</span>
  ) : (
    <span className={cn("font-bold text-primary", className)}>استعلام قیمت</span>
  );
}

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift focus-within:border-primary/30 focus-within:shadow-lift">
      <div className="relative aspect-square border-b bg-gradient-to-b from-muted/60 to-muted p-6">
        <TireImage
          image={product.main_image}
          alt={product.name}
          sizes="(min-width: 1280px) 310px, (min-width: 1024px) 30vw, (min-width: 640px) calc(50vw - 5.125rem), (min-width: 420px) calc(50vw - 4.5rem), calc(100vw - 5rem)"
          priority={priority}
          fallbackWidth={480}
          className="drop-shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute end-3 top-3 flex flex-col items-end gap-1.5">
          <span className="rounded-lg bg-ink/90 px-2.5 py-1 text-sm font-semibold text-ink-foreground shadow-sm backdrop-blur-sm">
            <SizeText size={product.size.normalized} />
          </span>
        </div>
        {product.review_required && (
          <span className="absolute start-3 top-3 rounded-lg border border-warning/30 bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
            نمونه پیش‌نویس
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="ltr text-[11px] font-bold tracking-[0.18em] text-muted-foreground">{product.brand.name}</span>
          <AvailabilityBadge value={product.availability} />
        </div>
        <h3 className="min-h-14 text-[0.975rem] font-bold leading-7">
          <Link
            to="/tires/$slug"
            params={{ slug: product.slug }}
            className="line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            <MixedText text={product.name} />
          </Link>
        </h3>
        {product.production_year != null && (
          <p className="text-xs text-muted-foreground">سال تولید: {product.production_year}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3.5">
          <PriceText price={product.price} className="text-[0.95rem]" />
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:bg-accent group-hover:text-primary">
            مشخصات
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  priorityCount = 0,
  desktopColumns = 4,
}: {
  products: ProductSummary[];
  priorityCount?: number;
  desktopColumns?: 3 | 4;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-3",
        desktopColumns === 4 && "xl:grid-cols-4",
      )}
    >
      {products.map((p, i) => (
        <li key={p.id} className="flex">
          <div className="w-full">
            <ProductCard product={p} priority={i < priorityCount} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Price + phone inquiry box for the product detail page. */
export function InquiryBox({ price, settings, productName }: { price: Price | null; settings: StoreSettings; productName: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <p className="text-sm text-muted-foreground">قیمت</p>
      <PriceText price={price} className="mt-1 block text-2xl" />
      {!price && (
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          قیمت و موجودی روز این لاستیک را تلفنی از فروشگاه بپرسید.
        </p>
      )}
      <div className="mt-5 grid gap-2.5">
        {settings.mobile_contacts.map((m, i) => (
          <a
            key={m.e164}
            href={`tel:${m.e164}`}
            className={cn(
              "flex h-12 items-center justify-between rounded-lg px-4 text-sm font-bold transition-colors",
              i === 0 ? "bg-cta text-cta-foreground hover:bg-cta-hover" : "border bg-background hover:border-primary/40 hover:bg-accent",
            )}
            aria-label={`تماس با ${m.name} برای استعلام ${productName}`}
          >
            <span className="flex items-center gap-2">
              <Phone className="size-4" aria-hidden />
              {m.name}
            </span>
            <span className="ltr">{m.label}</span>
          </a>
        ))}
        <a
          href={`tel:${settings.landline.e164}`}
          className="flex h-12 items-center justify-between rounded-lg border bg-background px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <span>تلفن فروشگاه</span>
          <span className="ltr">{settings.landline.label}</span>
        </a>
      </div>
    </div>
  );
}
