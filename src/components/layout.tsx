import { Link } from "@tanstack/react-router";
import { MapPin, Menu, Phone } from "lucide-react";
import { useState } from "react";
import type { StoreSettings } from "@/lib/catalog/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NavAnchor, PhoneLink, type NavItem } from "@/components/common";

const NAV: NavItem[] = [
  { to: "/tires", label: "لاستیک‌ها" },
  { to: "/applications/$slug", slug: "loader", label: "لودر" },
  { to: "/applications/$slug", slug: "bobcat", label: "بابکت" },
  { to: "/blog", label: "مجله تایر" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس" },
];

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="فروشگاه تایر مرکزی — صفحه اصلی">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden>
        <circle cx="16" cy="16" r="15" className={tone === "dark" ? "fill-ink" : "fill-ink-foreground"} />
        <circle cx="16" cy="16" r="9.5" fill="none" strokeWidth="2.5" strokeDasharray="3 2.2" className="stroke-cta" />
        <circle cx="16" cy="16" r="4" className={tone === "dark" ? "fill-ink-foreground" : "fill-ink"} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-[1.05rem] font-black ${tone === "dark" ? "text-foreground" : "text-ink-foreground"}`}>
          تایر مرکزی
        </span>
        <span className={`ltr mt-1 text-[10px] font-semibold tracking-[0.18em] ${tone === "dark" ? "text-muted-foreground" : "text-ink-muted"}`}>
          TIRE MARKAZI
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader({ settings }: { settings: StoreSettings }) {
  const [open, setOpen] = useState(false);
  const primary = settings.mobile_contacts[0] ?? settings.landline;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]">
        <Logo />
        <nav aria-label="منوی اصلی" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.label}>
                <NavAnchor
                  item={n}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  activeClassName="text-foreground bg-muted"
                />
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="cta" className="hidden sm:inline-flex" asChild>
            <a href={`tel:${primary.e164}`}>
              <Phone aria-hidden />
              <span className="ltr">{primary.label}</span>
            </a>
          </Button>
          <Button variant="cta" size="icon" className="sm:hidden" asChild>
            <a href={`tel:${primary.e164}`} aria-label={`تماس با فروشگاه: ${primary.label}`}>
              <Phone aria-hidden />
            </a>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="باز کردن منو">
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm p-0">
              <SheetTitle className="border-b px-5 py-4 text-base">منو</SheetTitle>
              <nav aria-label="منوی موبایل" className="px-3 py-3">
                <ul className="grid gap-1">
                  {[{ to: "/", label: "خانه" } as NavItem, ...NAV].map((n) => (
                    <li key={n.label}>
                      <NavAnchor
                        item={n}
                        onClick={() => setOpen(false)}
                        className="flex h-12 items-center rounded-lg px-3 font-medium transition-colors hover:bg-muted"
                        activeClassName="bg-muted text-primary"
                        exact={n.to === "/"}
                      />
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mx-5 mt-2 grid gap-2 border-t pt-5">
                {settings.mobile_contacts.map((m) => (
                  <a key={m.e164} href={`tel:${m.e164}`} className="flex h-12 items-center justify-between rounded-lg border px-4 text-sm font-semibold hover:bg-muted">
                    <span>{m.name}</span>
                    <span className="ltr">{m.label}</span>
                  </a>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-7 text-ink-muted">
            معرفی و استعلام لاستیک‌های صنعتی و ماشین‌آلات سنگین؛ بابکت، لودر، لیفتراک و بیل بکهو.
          </p>
        </div>
        <FooterCol
          title="محصولات"
          links={[
            { to: "/tires", label: "همه لاستیک‌ها" },
            { to: "/applications/$slug", slug: "loader", label: "لاستیک لودر" },
            { to: "/applications/$slug", slug: "bobcat", label: "لاستیک بابکت" },
            { to: "/applications/$slug", slug: "forklift", label: "لاستیک لیفتراک" },
            { to: "/applications/$slug", slug: "backhoe", label: "لاستیک بکهو" },
          ]}
        />
        <FooterCol
          title="فروشگاه"
          links={[
            { to: "/brands/$slug", slug: "maxam", label: "برند ماکسام" },
            { to: "/blog", label: "مجله تایر" },
            { to: "/about", label: "درباره ما" },
            { to: "/contact", label: "تماس با ما" },
          ]}
        />
        <address className="not-italic">
          <h2 className="mb-4 text-sm font-bold">تماس با فروشگاه</h2>
          <p className="flex gap-2 text-sm leading-7 text-ink-muted">
            <MapPin className="mt-1.5 size-4 shrink-0" aria-hidden />
            {settings.address_fa}
          </p>
          <ul className="mt-4 grid gap-2 text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">تلفن</span>
              <PhoneLink phone={settings.landline} className="hover:text-cta" showIcon={false} />
            </li>
            {settings.mobile_contacts.map((m) => (
              <li key={m.e164} className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{m.name}</span>
                <PhoneLink phone={m} className="hover:text-cta" showIcon={false} />
              </li>
            ))}
          </ul>
        </address>
      </div>
      <div className="border-t border-ink-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <p>© فروشگاه تایر مرکزی</p>
          <p>نسخه نمایشی؛ اطلاعات محصولات و تماس در انتظار تأیید نهایی فروشگاه است.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: NavItem[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-4 text-sm font-bold">{title}</h2>
      <ul className="grid gap-2.5 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <NavAnchor item={l} className="text-ink-muted transition-colors hover:text-ink-foreground" />
          </li>
        ))}
      </ul>
    </nav>
  );
}
