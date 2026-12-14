import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import type { ProductFacets } from "@/lib/catalog/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toFaDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface TireSearch {
  q?: string | undefined;
  brand?: string | undefined;
  size?: string | undefined;
  vehicle?: string | undefined;
  page?: number | undefined;
}

/**
 * GET form posting to /tires — filtering works even before hydration.
 * Rendered once for the desktop sidebar and once inside the mobile drawer.
 */
function FilterForm({ facets, search, idPrefix }: { facets: ProductFacets; search: TireSearch; idPrefix: string }) {
  const select = "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30";
  return (
    <form action="/tires" method="get" className="grid gap-5">
      <div className="grid gap-1.5">
        <label htmlFor={`${idPrefix}-q`} className="text-sm font-semibold">جست‌وجو</label>
        <input id={`${idPrefix}-q`} name="q" type="search" defaultValue={search.q} maxLength={100} placeholder="نام، سایز یا برند" className={select} />
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">سایز</legend>
        <div className="flex flex-wrap gap-2">
          <SizeRadio name="size" value="" label="همه" checked={!search.size} idPrefix={idPrefix} />
          {facets.sizes.map((s) => (
            <SizeRadio key={s} name="size" value={s} label={s} ltr checked={search.size === s} idPrefix={idPrefix} />
          ))}
        </div>
      </fieldset>
      <div className="grid gap-1.5">
        <label htmlFor={`${idPrefix}-brand`} className="text-sm font-semibold">برند</label>
        <select id={`${idPrefix}-brand`} name="brand" defaultValue={search.brand ?? ""} className={select}>
          <option value="">همه برندها</option>
          {facets.brands.map((b) => (
            <option key={b.slug} value={b.slug}>{b.name}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={`${idPrefix}-vehicle`} className="text-sm font-semibold">کاربرد / دستگاه</label>
        <select id={`${idPrefix}-vehicle`} name="vehicle" defaultValue={search.vehicle ?? ""} className={select}>
          <option value="">همه کاربردها</option>
          {facets.vehicles.map((v) => (
            <option key={v.slug} value={v.slug}>{v.name}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="ink" className="flex-1">اعمال فیلتر</Button>
        <Button variant="outline" asChild>
          <Link to="/tires" search={{}}>حذف</Link>
        </Button>
      </div>
    </form>
  );
}

function SizeRadio({ name, value, label, checked, ltr, idPrefix }: { name: string; value: string; label: string; checked: boolean; ltr?: boolean; idPrefix: string }) {
  const id = `${idPrefix}-${name}-${value || "all"}`;
  return (
    <span>
      <input type="radio" id={id} name={name} value={value} defaultChecked={checked} className="peer sr-only" />
      <label
        htmlFor={id}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center rounded-md border bg-card px-3 text-sm font-semibold transition-colors hover:border-primary/50 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ink-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
          ltr && "ltr",
        )}
      >
        {label}
      </label>
    </span>
  );
}

export function DesktopFilters(props: { facets: ProductFacets; search: TireSearch }) {
  return (
    <aside aria-label="فیلتر محصولات" className="hidden lg:block">
      <div className="sticky top-24 rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="mb-5 flex items-center gap-2 text-base font-bold">
          <SlidersHorizontal className="size-4" aria-hidden /> فیلترها
        </h2>
        <FilterForm {...props} idPrefix="d" />
      </div>
    </aside>
  );
}

export function MobileFilters(props: { facets: ProductFacets; search: TireSearch; activeCount: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <SlidersHorizontal aria-hidden />
          فیلترها
          {props.activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-cta text-[11px] font-bold text-cta-foreground">
              {toFaDigits(props.activeCount)}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-2xl">
        <SheetTitle className="mb-5 text-base">فیلتر محصولات</SheetTitle>
        <FilterForm facets={props.facets} search={props.search} idPrefix="m" />
      </SheetContent>
    </Sheet>
  );
}

export function ActiveFilters({ search, labels }: { search: TireSearch; labels: Record<string, string> }) {
  const keys = (["q", "size", "brand", "vehicle"] as const).filter((k) => search[k]);
  if (!keys.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="فیلترهای فعال">
      {keys.map((k) => (
        <li key={k}>
          <Link
            to="/tires"
            search={{ ...search, [k]: undefined, page: undefined }}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-card pe-2 ps-3 text-sm transition-colors hover:border-destructive/40 hover:text-destructive"
            aria-label={`حذف فیلتر ${labels[k] ?? search[k]}`}
          >
            <span className={k === "size" ? "ltr" : undefined}>{labels[k] ?? search[k]}</span>
            <X className="size-3.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Real <a href> pagination (crawlable, shareable). */
export function Pagination({ search, current, last }: { search: TireSearch; current: number; last: number }) {
  if (last <= 1) return null;
  const pages = Array.from({ length: last }, (_, i) => i + 1);
  const item = "grid h-11 min-w-11 place-items-center rounded-lg border bg-card px-3 text-sm font-semibold transition-colors hover:border-primary";
  return (
    <nav aria-label="صفحه‌بندی" className="mt-10 flex justify-center">
      <ul className="flex items-center gap-2">
        {current > 1 && (
          <li>
            <Link to="/tires" search={{ ...search, page: current - 1 === 1 ? undefined : current - 1 }} className={item} rel="prev">
              <ChevronRight className="size-4" aria-hidden />
              <span className="sr-only">صفحه‌ی قبل</span>
            </Link>
          </li>
        )}
        {pages.map((p) => (
          <li key={p}>
            <Link
              to="/tires"
              search={{ ...search, page: p === 1 ? undefined : p }}
              className={cn(item, p === current && "border-ink bg-ink text-ink-foreground")}
              aria-current={p === current ? "page" : undefined}
            >
              {toFaDigits(p)}
            </Link>
          </li>
        ))}
        {current < last && (
          <li>
            <Link to="/tires" search={{ ...search, page: current + 1 }} className={item} rel="next">
              <ChevronLeft className="size-4" aria-hidden />
              <span className="sr-only">صفحه‌ی بعد</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
