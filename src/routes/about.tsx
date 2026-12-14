import { createFileRoute, Link } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { breadcrumbLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, RouteError } from "@/components/common";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  loader: async () => ({ settings: await catalog.getSettings() }),
  head: () => ({
    ...pageHead({
      title: "درباره تایر مرکزی | فروشگاه لاستیک صنعتی در تهران",
      description: "فروشگاه تایر مرکزی در خیابان امیرکبیر تهران، عرضه‌کننده لاستیک‌های صنعتی بابکت، لودر، لیفتراک و بکهو.",
      path: "/about",
    }),
    scripts: [breadcrumbLd([{ name: "خانه", path: "/" }, { name: "درباره ما", path: "/about" }])],
  }),
  component: AboutPage,
  errorComponent: RouteError,
});

function AboutPage() {
  const { settings } = Route.useLoaderData();
  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "درباره ما" }]} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow">درباره ما</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{settings.store_name}</h1>
          <div className="prose-fa mt-5">
            <p>
              فروشگاه تایر مرکزی در {settings.address_fa} فعالیت می‌کند و تمرکز اصلی آن بر لاستیک‌های صنعتی و ماشین‌آلات سنگین است؛ از لاستیک بابکت و لودر تا لیفتراک و بیل بکهو.
            </p>
            <p>
              این وب‌سایت برای معرفی محصولات و استعلام سریع طراحی شده است. خرید آنلاین فعلاً ارائه نمی‌شود و قیمت و موجودی هر سایز را می‌توانید تلفنی از فروشگاه بپرسید.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="cta" asChild><Link to="/contact">تماس با فروشگاه</Link></Button>
            <Button variant="outline" asChild><Link to="/tires">مشاهده لاستیک‌ها</Link></Button>
          </div>
        </div>
        <img
          src="/images/tread-1200.webp"
          srcSet="/images/tread-640.webp 640w, /images/tread-1200.webp 1200w"
          sizes="(min-width: 1024px) 600px, 100vw"
          width={1200}
          height={800}
          alt="نمای نزدیک آج لاستیک صنعتی"
          className="aspect-[3/2] w-full rounded-3xl object-cover"
        />
      </div>
    </div>
  );
}
