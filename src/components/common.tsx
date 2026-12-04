import { Link, useRouter, type ErrorComponentProps, type LinkProps } from "@tanstack/react-router";
import { ChevronLeft, Phone, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import type { ContactPhone } from "@/lib/catalog/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PhoneLink({
  phone,
  className,
  showIcon = true,
}: {
  phone: ContactPhone;
  className?: string;
  showIcon?: boolean;
}) {
  return (
    <a
      href={`tel:${phone.e164}`}
      className={cn("inline-flex items-center gap-2", className)}
      aria-label={`تماس${phone.name ? ` با ${phone.name}` : ""}: ${phone.label}`}
    >
      {showIcon && <Phone className="size-4 shrink-0" aria-hidden />}
      <span className="ltr">{phone.label}</span>
    </a>
  );
}

/** Technical tire size — always LTR & isolated so RTL never reorders it. */
export function SizeText({ size, className }: { size: string; className?: string }) {
  return <bdi dir="ltr" className={cn("ltr font-bold tracking-wide", className)}>{size}</bdi>;
}

export interface Crumb {
  name: string;
  to?: LinkProps["to"];
}

export function Breadcrumbs({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "ink" }) {
  return (
    <nav aria-label="مسیر صفحه" className="text-sm">
      <ol className={cn("flex flex-wrap items-center gap-1", tone === "ink" ? "text-ink-muted" : "text-muted-foreground")}>
        {items.map((c, i) => (
          <li key={c.name} className="flex items-center gap-1">
            {c.to && i < items.length - 1 ? (
              <Link to={c.to} className={cn("rounded px-0.5 transition-colors", tone === "ink" ? "hover:text-ink-foreground" : "hover:text-foreground")}>
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className={tone === "ink" ? "text-ink-foreground" : "text-foreground"}>
                {c.name}
              </span>
            )}
            {i < items.length - 1 && <ChevronLeft className="size-3.5 opacity-60" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  id,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 id={id} className="text-2xl font-extrabold sm:text-3xl">
          {title}
        </h2>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string | undefined;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
        <SearchX className="size-6" aria-hidden />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function PrototypeNotice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm leading-7 text-warning">
      {children}
    </p>
  );
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="container-page py-24">
      <EmptyState
        title="بارگذاری این صفحه ممکن نشد"
        description={error instanceof Error ? "خطای موقت در دریافت اطلاعات رخ داد. دوباره تلاش کنید." : undefined}
        action={
          <>
            <Button onClick={() => { router.invalidate(); reset(); }}>تلاش دوباره</Button>
            <Button variant="outline" asChild>
              <Link to="/">بازگشت به خانه</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}

export type NavItem =
  | { label: string; to: "/" | "/tires" | "/blog" | "/about" | "/contact" }
  | { label: string; to: "/applications/$slug" | "/brands/$slug" | "/blog/$slug"; slug: string };

/** Typed link for static nav lists that mix plain and parameterised routes. */
export function NavAnchor({
  item,
  className,
  activeClassName,
  exact,
  onClick,
  children,
}: {
  item: NavItem;
  className?: string;
  activeClassName?: string;
  exact?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}) {
  const shared = {
    className,
    onClick,
    activeProps: activeClassName ? { className: activeClassName } : {},
    activeOptions: { exact: exact ?? false },
  };
  const content = children ?? item.label;
  return "slug" in item ? (
    <Link to={item.to} params={{ slug: item.slug }} {...shared}>{content}</Link>
  ) : (
    <Link to={item.to} {...shared}>{content}</Link>
  );
}

/** Renders Persian text keeping embedded tire sizes (e.g. 20.5-25) as unbreakable LTR runs. */
export function MixedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+(?:\.\d+)?(?:[xX×/]\d+(?:\.\d+)?)?[-/]\d+(?:\.\d+)?)/).map((part, i) =>
        i % 2 ? <bdi key={i} dir="ltr" className="whitespace-nowrap">{part}</bdi> : part,
      )}
    </>
  );
}
