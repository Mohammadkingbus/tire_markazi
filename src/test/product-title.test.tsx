import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { MixedText } from "@/components/common";

it.each(["14-17.5", "27x8.5-15", "16.0/70-20", "12/80/18"])(
  "keeps the complete tire size %s in one left-to-right run inside a Persian title",
  (size) => {
    const html = renderToStaticMarkup(<MixedText text={`لاستیک صنعتی سایز ${size}`} />);

    expect(html).toContain(`<bdi dir="ltr" class="whitespace-nowrap">${size}</bdi>`);
  },
);
