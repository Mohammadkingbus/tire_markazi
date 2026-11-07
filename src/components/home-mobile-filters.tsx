import { SlidersHorizontal } from "lucide-react";
import type { VehicleCategoryRef } from "@/lib/catalog/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function HomeMobileFilters({ sizes, vehicles, query, size, vehicle, onSizeChange, onVehicleChange }: {
  sizes: string[];
  vehicles: VehicleCategoryRef[];
  query: string;
  size: string;
  vehicle: string;
  onSizeChange: (value: string) => void;
  onVehicleChange: (value: string) => void;
}) {
  const fieldClass = "h-12 w-full rounded-lg border border-input bg-card px-3 text-sm focus:ring-2 focus:ring-ring";
  return (
    <div className="mt-3 sm:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost-ink" className="h-11 w-full justify-between border border-ink-border px-3">
            <span className="flex items-center gap-2"><SlidersHorizontal className="size-4 shrink-0" aria-hidden />سایز و نوع دستگاه</span>
            {(size || vehicle) && <span className="text-xs text-cta">انتخاب شده</span>}
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" dir="rtl" aria-describedby={undefined} className="max-h-[85dvh] overflow-y-auto rounded-t-2xl px-4 pb-6 pt-6">
          <SheetTitle className="mb-6 pe-8 text-start">انتخاب سایز و دستگاه</SheetTitle>
          <form action="/tires" method="get" className="grid gap-5">
            <input type="hidden" name="q" value={query} />
            <div className="grid gap-2">
              <label htmlFor="home-filter-size" className="text-sm font-semibold">سایز لاستیک</label>
              <select id="home-filter-size" name="size" dir="ltr" value={size} onChange={(e) => onSizeChange(e.target.value)} className={fieldClass}>
                <option value="">همه سایزها</option>
                {sizes.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
            <div className="grid gap-2">
              <label htmlFor="home-filter-vehicle" className="text-sm font-semibold">نوع دستگاه</label>
              <select id="home-filter-vehicle" name="vehicle" value={vehicle} onChange={(e) => onVehicleChange(e.target.value)} className={fieldClass}>
                <option value="">همه دستگاه‌ها</option>
                {vehicles.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 pt-2">
              <Button type="submit" variant="ink" className="h-12">نمایش لاستیک‌ها</Button>
              <Button type="button" variant="outline" className="h-12" onClick={() => { onSizeChange(""); onVehicleChange(""); }}>پاک کردن</Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
      <noscript><a href="/tires" className="block py-2 text-sm underline">انتخاب فیلتر در فهرست لاستیک‌ها</a></noscript>
    </div>
  );
}