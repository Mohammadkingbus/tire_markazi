import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { catalog } from "@/lib/catalog/repository";
import { SiteFooter, SiteHeader } from "@/components/layout";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md text-center">
        <p className="ltr text-7xl font-black text-foreground">404</p>
        <h1 className="mt-4 text-xl font-bold text-foreground">صفحه پیدا نشد</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          نشانی واردشده وجود ندارد یا جابه‌جا شده است.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            صفحه اصلی
          </Link>
          <Link
            to="/tires"
            className="ms-2 inline-flex h-11 items-center justify-center rounded-md border bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
          >
            همه لاستیک‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          بارگذاری صفحه ممکن نشد
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          خطایی رخ داد. دوباره تلاش کنید یا به صفحه اصلی برگردید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            تلاش دوباره
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            صفحه اصلی
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "فروشگاه تایر مرکزی | لاستیک صنعتی و ماشین‌آلات سنگین" },
      { name: "description", content: "معرفی و استعلام قیمت لاستیک‌های صنعتی بابکت، لودر، لیفتراک و بکهو در فروشگاه تایر مرکزی تهران." },
      { name: "theme-color", content: "#1b2130" },
      { property: "og:site_name", content: "تایر مرکزی" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/tire-markazi-icon.svg", type: "image/svg+xml", sizes: "any" },
      { rel: "icon", href: "/tire-markazi-icon.png", type: "image/png", sizes: "96x96" },
    ],
  }),
  loader: async () => ({ settings: await catalog.getSettings() }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { settings } = Route.useLoaderData();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:shadow-lift">
        پرش به محتوای اصلی
      </a>
      <SiteHeader settings={settings} />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter settings={settings} />
    </QueryClientProvider>
  );
}
