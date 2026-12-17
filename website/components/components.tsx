import Image from "next/image";
import { getImageDimensions } from "@sanity/asset-utils";
import { urlFor } from "@utils/image-helper";
import { cleanHref } from "@utils/string-helper";

// Many articles use a bold line instead of a heading style. Treat short ones
// that don't end like a sentence as headings, without changing how they look.
const isBoldHeading = ({ children, listItem }: any) => {
  if (listItem || children?.length !== 1) return false;
  const [{ text, marks }] = children;
  const line = text?.trim() ?? "";
  return (
    !!marks?.includes("strong") &&
    line.length >= 5 &&
    line.length <= 90 &&
    /^["'“‘]?[A-Z0-9]/.test(line) &&
    /[a-z]/i.test(line) &&
    !/[.,;]["'”’]?$/.test(line) &&
    !/^by\s/i.test(line)
  );
};

export const components = {
  block: {
    normal: ({ value, children }: any) =>
      isBoldHeading(value) ? (
        <h2 className="mb-[25px]">{children}</h2>
      ) : (
        <p>{children}</p>
      ),
  },
  marks: {
    link: ({ value, children }: any) => {
      return (
        <a href={cleanHref(value?.href)} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    },
    html: ({ value, children }: any) => {
      return (
        <a href={cleanHref(value?.href)} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: any) => {
      let width = 250;
      let height = 250;
      let url = "";

      try {
        const imageDimensions = getImageDimensions(value);
        width = imageDimensions.width;
        height = imageDimensions.height;
        url = urlFor(value).width(800).fit("max").auto("format").url();
      } catch (e) {
        console.error((e as Error).message);
      }

      return (
        <Image
          src={url}
          width={width}
          height={height}
          alt={value.alt || " "}
          loading="lazy"
          style={{
            aspectRatio: width / height,
          }}
        />
      );
    },
  },
};
