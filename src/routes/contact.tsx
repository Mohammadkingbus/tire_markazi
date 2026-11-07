import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { catalog } from "@/lib/catalog/repository";
import { breadcrumbLd, localBusinessLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, PhoneLink, PrototypeNotice, RouteError } from "@/components/common";

export const Route = createFileRoute("/contact")({
  loader: async () => ({ settings: await catalog.getSettings() }),
  head: ({ loaderData }) => ({
    ...pageHead({
      title: "تماس با فروشگاه تایر مرکزی",
      description: "آدرس و شماره‌های تماس فروشگاه تایر مرکزی در تهران، خیابان امیرکبیر شرقی، برای استعلام قیمت لاستیک صنعتی.",
      path: "/contact",
    }),
    scripts: [
      ...(loaderData ? [localBusinessLd(loaderData.settings)] : []),
      breadcrumbLd([{ name: "خانه", path: "/" }, { name: "تماس", path: "/contact" }]),
    ],
  }),
  component: ContactPage,
  errorComponent: RouteError,
});

function ContactPage() {
  const { settings } = Route.useLoaderData();
  const phones = [{ ...settings.landline, name: "تلفن فروشگاه" }, ...settings.mobile_contacts];
  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "خانه", to: "/" }, { name: "تماس" }]} />
      <h1 className="mt-6 text-3xl font-black sm:text-4xl">تماس با فروشگاه</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted-foreground">برای استعلام قیمت و موجودی، سایز لاستیک را آماده داشته باشید.</p>

      <div className="mt-8">
        <div className="grid content-start gap-4">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {phones.map((p) => (
              <li key={p.e164}>
                <a href={`tel:${p.e164}`} className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-card transition-[border-color,box-shadow] hover:border-cta hover:shadow-lift">
                  <span className="grid size-11 place-items-center rounded-full bg-cta text-cta-foreground"><Phone className="size-4" aria-hidden /></span>
                  <span>
                    <span className="block text-sm text-muted-foreground">{p.name}</span>
                    <span className="ltr text-lg font-bold">{p.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <address className="flex gap-3 rounded-2xl border bg-card p-5 not-italic leading-8">
            <MapPin className="mt-1.5 size-5 shrink-0 text-primary" aria-hidden />
            <span>{settings.address_fa}</span>
          </address>
          {settings.pending_verification && (
            <PrototypeNotice>اطلاعات تماس از کارت ویزیت فروشگاه است و پیش از انتشار نهایی تأیید می‌شود. ساعات کاری هنوز اعلام نشده است.</PrototypeNotice>
          )}
          <p className="text-sm text-muted-foreground">
            تلفن ثابت برای تماس صوتی است: <PhoneLink phone={settings.landline} showIcon={false} className="font-semibold text-foreground" />
          </p>
        </div>
      </div>
    </div>
  );
}
