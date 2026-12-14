import type { Brand, ImageAsset, Post, StoreSettings, VehicleCategory } from "../types";

/** Store data from the business card (SRS §2). Pending owner verification. */
export const settings: StoreSettings = {
  store_name: "فروشگاه تایر مرکزی",
  store_name_en: "Tire Markazi",
  address_fa:
    "تهران، خیابان امیرکبیر شرقی، نرسیده به چهارراه سرچشمه، پاساژ عظیمی، همکف، پلاک ۱",
  landline: { label: "۰۲۱-۳۳۵۴۰۷۴۵", e164: "+982133540745" },
  mobile_contacts: [
    { name: "روحی", label: "۰۹۱۲۳۵۰۹۹۰۱", e164: "+989123509901" },
    { name: "برزوی", label: "۰۹۱۲۵۲۲۳۲۲۸", e164: "+989125223228" },
  ],
  whatsapp_enabled: false,
  opening_hours: null,
  map_url: null,
  pending_verification: true,
};

const img = (name: string, alt: string, focal_point?: { x: number; y: number }): ImageAsset => ({
  src: `/images/${name}-new-736.webp`,
  width: 736,
  height: 912,
  alt,
  focal_point: focal_point ?? null,
  variants: [
    { src: `/images/${name}-new-480.webp`, width: 480, height: 595, format: "webp" },
    { src: `/images/${name}-new-736.webp`, width: 736, height: 912, format: "webp" },
  ],
});

export const vehicleCategories: VehicleCategory[] = [
  {
    slug: "bobcat",
    name: "لاستیک بابکت (اسکید استیر)",
    short_name: "بابکت",
    description:
      "لاستیک‌های لودرهای کوچک اسکید استیر که در کارگاه‌های ساختمانی، انبارها و فضاهای محدود کار می‌کنند. سایزهایی مانند 10-16.5 و 12-16.5 در این گروه رایج‌اند.",
    hero_image: img("bobcat", "لودر کوچک اسکید استیر در کارگاه ساختمانی", { x: 50, y: 45 }),
    seo: { title: null, description: null, og_image: null, indexable: true },
  },
  {
    slug: "loader",
    name: "لاستیک لودر",
    short_name: "لودر",
    description:
      "لاستیک‌های سنگین لودر برای معدن، سنگ‌شکن و عملیات خاکی. سایزهای 20.5-25، 23.5-25 و 26.5-25 از رایج‌ترین سایزهای این گروه هستند.",
    hero_image: img("loader", "لودر چرخ‌لاستیکی بزرگ در معدن", { x: 45, y: 55 }),
    seo: { title: null, description: null, og_image: null, indexable: true },
  },
  {
    slug: "forklift",
    name: "لاستیک لیفتراک",
    short_name: "لیفتراک",
    description:
      "لاستیک لیفتراک برای انبار، کارخانه و بارانداز؛ انتخاب بین انواع بادی و توپر به محیط کار و بار بستگی دارد.",
    hero_image: img("forklift", "لیفتراک در راهروی انبار", { x: 40, y: 50 }),
    seo: { title: null, description: null, og_image: null, indexable: true },
  },
  {
    slug: "backhoe",
    name: "لاستیک بیل بکهو",
    short_name: "بکهو",
    description:
      "لاستیک‌های جلو و عقب بیل بکهو که هم در جاده و هم در زمین ناهموار کار می‌کنند و باید تعادل بین کشش و دوام را حفظ کنند.",
    hero_image: img("backhoe", "بیل بکهو در حال حفاری کنار جاده", { x: 50, y: 55 }),
    seo: { title: null, description: null, og_image: null, indexable: true },
  },
];

export const brands: Brand[] = [
  {
    slug: "maxam",
    name: "MAXAM",
    description:
      "ماکسام (MAXAM) تولیدکننده لاستیک‌های صنعتی و راه‌سازی است. محصولات این برند در کاتالوگ تصویری فروشگاه برای ماشین‌آلاتی مانند بابکت و لودر معرفی شده‌اند.",
    known_patterns: ["MS301", "MS906", "MS913", "MS907"],
    seo: { title: null, description: null, og_image: null, indexable: true },
  },
];

const cover = (name: string, alt: string) => ({ src: `/images/${name}-1200.webp`, width: 1200, height: 800, alt });
const coverCat = (name: string, alt: string) => ({ src: `/images/${name}-800.webp`, width: 800, height: 600, alt });

const placeholderNote =
  "<p><strong>توجه:</strong> این مقاله متن نمونه برای بررسی طراحی است و پس از تأیید محتوای نهایی توسط فروشگاه جایگزین می‌شود.</p>";

export const posts: Post[] = [
  {
    slug: "industrial-tire-size-guide",
    title: "راهنمای خواندن سایز لاستیک صنعتی",
    excerpt: "عددهایی مثل 10-16.5 یا 23.5-25 روی دیواره لاستیک چه معنایی دارند و چطور سایز درست را پیدا کنیم؟",
    cover_image: cover("tread", "نمای نزدیک آج و دیواره لاستیک صنعتی"),
    published_at: "2026-11-01T09:00:00+03:30",
    updated_at: "2026-11-01T09:00:00+03:30",
    category: { name: "راهنمای خرید", slug: "buying-guide" },
    is_placeholder: true,
    related_product_slugs: ["maxam-10-16-5-hammer-10pr", "maxam-23-5-25-steel-l3-tubeless"],
    seo: { title: null, description: null, og_image: null, indexable: false },
    body_html: `${placeholderNote}
<h2>ساختار سایز در لاستیک‌های صنعتی</h2>
<p>در بسیاری از لاستیک‌های صنعتی، سایز به شکل دو عدد نوشته می‌شود؛ مثلاً <span dir="ltr">10-16.5</span>. عدد اول معمولاً عرض مقطع لاستیک به اینچ و عدد دوم قطر رینگ به اینچ است. برخلاف لاستیک سواری، در این قالب نسبت ابعاد (Aspect Ratio) جداگانه درج نمی‌شود.</p>
<h2>تفاوت با سایز لاستیک سواری</h2>
<p>سایز لاستیک سواری معمولاً به شکل <span dir="ltr">205/55R16</span> است که عرض به میلی‌متر، نسبت ابعاد و قطر رینگ را نشان می‌دهد.</p>
<h3>پیش از خرید چه چیزی را بررسی کنیم؟</h3>
<ul><li>سایز درج‌شده روی لاستیک فعلی دستگاه</li><li>تعداد لایه (PR) یا رده بار</li><li>نوع تیوبلس یا تیوب‌دار</li><li>شرایط کار: معدن، کارگاه یا انبار</li></ul>
<p>برای اطمینان از سایز درست، با کارشناسان فروشگاه تماس بگیرید.</p>`,
  },
  {
    slug: "steel-vs-textile-loader-tires",
    title: "لاستیک لودر سیمی یا نخی؟ تفاوت‌ها به زبان ساده",
    excerpt: "مقایسه کلی ساختار سیمی (رادیال) و نخی (بایاس) در لاستیک‌های لودر و نکاتی برای انتخاب.",
    cover_image: coverCat("loader", "لودر بزرگ با لاستیک‌های سنگین در معدن"),
    published_at: "2026-10-24T09:00:00+03:30",
    updated_at: "2026-10-24T09:00:00+03:30",
    category: { name: "دانش فنی", slug: "technical" },
    is_placeholder: true,
    related_product_slugs: ["maxam-23-5-25-steel-l3-tubeless", "maxam-23-5-25-textile-28pr"],
    seo: { title: null, description: null, og_image: null, indexable: false },
    body_html: `${placeholderNote}
<h2>ساختار سیمی</h2>
<p>در لاستیک‌های سیمی، لایه‌های فولادی در ساختار بدنه به کار می‌روند. انتخاب نهایی باید بر اساس نوع کار و توصیه سازنده دستگاه باشد.</p>
<h2>ساختار نخی</h2>
<p>لاستیک‌های نخی از لایه‌های منسوج ساخته می‌شوند و تعداد لایه (مثلاً 28PR) در مشخصات آن‌ها درج می‌شود.</p>
<h3>کدام مناسب‌تر است؟</h3>
<p>پاسخ به شرایط کار، مسافت جابه‌جایی و نوع زمین بستگی دارد. برای مشاوره با فروشگاه تماس بگیرید.</p>`,
  },
  {
    slug: "skid-steer-tire-care",
    title: "نکات نگهداری لاستیک بابکت",
    excerpt: "چند نکته عمومی برای افزایش عمر لاستیک لودرهای کوچک اسکید استیر در کارگاه.",
    cover_image: coverCat("bobcat", "لاستیک‌های بابکت در کارگاه ساختمانی"),
    published_at: "2026-10-15T09:00:00+03:30",
    updated_at: "2026-10-15T09:00:00+03:30",
    category: { name: "نگهداری", slug: "maintenance" },
    is_placeholder: true,
    related_product_slugs: ["maxam-10-16-5-hammer-10pr", "maxam-12-16-5-hammer-12pr"],
    seo: { title: null, description: null, og_image: null, indexable: false },
    body_html: `${placeholderNote}
<h2>بازدید منظم</h2>
<p>بررسی دوره‌ای فشار باد، بریدگی‌ها و سایش نامتقارن آج به تشخیص زودهنگام مشکل کمک می‌کند.</p>
<h2>چرخش درجا را کم کنید</h2>
<p>چرخش‌های تند روی سطوح سخت فرسایش آج را سریع‌تر می‌کند.</p>`,
  },
];
