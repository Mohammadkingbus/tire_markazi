import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { TireImage } from "@/components/product";

const image = { src: "/media/tire-800.webp", width: 800, height: 1000, alt: "آج لاستیک" };

it("advertises AVIF and WebP widths for one responsive image", () => {
  const { container, getByRole } = render(
    <TireImage
      alt="لاستیک"
      sizes="300px"
      priority
      fallbackWidth={320}
      style={{ objectPosition: "45% 55%" }}
      image={{
        ...image,
        variants: [
          { src: "/media/tire-320.avif", width: 320, height: 400, format: "avif" },
          { src: "/media/tire-800.avif", width: 800, height: 1000, format: "avif" },
          { src: "/media/tire-320.webp", width: 320, height: 400, format: "webp" },
          { ...image, format: "webp" },
        ],
      }}
    />,
  );

  const source = container.querySelector('source[type="image/avif"]');
  expect(source).toHaveAttribute("srcset", "/media/tire-320.avif 320w, /media/tire-800.avif 800w");
  expect(source).toHaveAttribute("sizes", "300px");
  const img = getByRole("img", { name: image.alt });
  expect(img).toHaveAttribute("srcset", "/media/tire-320.webp 320w, /media/tire-800.webp 800w");
  expect(img).toHaveAttribute("src", "/media/tire-320.webp");
  expect(img).toHaveAttribute("width", "320");
  expect(img).toHaveAttribute("height", "400");
  expect(img).toHaveAttribute("fetchpriority", "high");
  expect(img).toHaveStyle({ objectPosition: "45% 55%" });
});

it("retains the original image when the catalog has no variants", () => {
  const { container, getByRole } = render(<TireImage image={image} alt="لاستیک" sizes="300px" fallbackWidth={320} />);

  expect(container.querySelector("picture")).toBeNull();
  const img = getByRole("img", { name: image.alt });
  expect(img).toHaveAttribute("src", image.src);
  expect(img).not.toHaveAttribute("srcset");
  expect(img).toHaveAttribute("loading", "lazy");
});
