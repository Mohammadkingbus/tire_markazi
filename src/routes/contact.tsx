import { createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, Navigation, Phone, Printer } from "lucide-react";
import { catalog } from "@/lib/catalog/repository";
import { breadcrumbLd, localBusinessLd, pageHead } from "@/lib/seo";
import { Breadcrumbs, PhoneLink, PrototypeNotice, RouteError } from "@/components/common";

export const Route = createFileRoute("/contact")({
  loader: async () => ({ settings: await catalog.getSettings() }),
  head: ({ loaderData }) => ({
    ...pageHead({
      title: "تماس با تایر مرکزی | نشانی، تلفن و ساعات مراجعه",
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
  const mapUrl = settings.map_url?.trim();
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
          <div className="flex gap-3 rounded-2xl border bg-card p-5">
            <MapPin className="mt-1.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <h2 className="font-bold">نشانی فروشگاه</h2>
              <address className="mt-1 not-italic leading-8">{settings.address_fa}</address>
              {mapUrl && /^https:\/\//i.test(mapUrl) && (
                <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary px-4 py-2 text-sm font-bold text-primary hover:bg-muted">
                  <Navigation className="size-4" aria-hidden />
                  مسیریابی تا نزدیکی فروشگاه
                </a>
              )}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border bg-card p-5">
              <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div>
                <h2 className="font-bold">ساعات مراجعه‌ی حضوری</h2>
                {settings.opening_hours?.trim() ? (
                  <p className="mt-1 whitespace-pre-line leading-8">{settings.opening_hours}</p>
                ) : (
                  <p className="mt-1 leading-8">
                    پیش از مراجعه با <PhoneLink phone={settings.landline} showIcon={false} className="font-semibold text-primary" /> تماس بگیرید.
                  </p>
                )}
              </div>
            </div>
            {settings.fax && (
              <div className="flex gap-3 rounded-2xl border bg-card p-5">
                <Printer className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h2 className="font-bold">فکس</h2>
                  <p className="mt-1 leading-8"><bdi dir="ltr">{settings.fax.label}</bdi></p>
                </div>
              </div>
            )}
          </div>
          {settings.pending_verification && (
            <PrototypeNotice>اطلاعات تماس از کارت ویزیت فروشگاه است و پیش از انتشار نهایی تأیید می‌شود.</PrototypeNotice>
          )}
        </div>
      </div>
    </div>
  );
}
