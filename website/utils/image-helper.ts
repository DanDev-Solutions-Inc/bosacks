import { createImageUrlBuilder } from "@sanity/image-url";

import type { ImageLoader } from "next/image";
import { getImageDimensions } from "@sanity/asset-utils";

import { Image } from "@interfaces/sanity/Image";

const builder = createImageUrlBuilder({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
});

export const urlFor = (source: Image) => {
  return builder.image(source);
};

// The size the image is served at, after any crop set in Sanity.
export const getCroppedDimensions = (source: any) => {
  const { width, height } = getImageDimensions(source);
  const { top = 0, bottom = 0, left = 0, right = 0 } = source.crop ?? {};
  return {
    width: Math.round(width * (1 - left - right)),
    height: Math.round(height * (1 - top - bottom)),
  };
};

const imageQuality = 80;

// next/image loaders that let Sanity's CDN resize, crop and compress in one
// step. Requested sizes are capped so Sanity never enlarges an image.

export const getImageLoader = (source: any): ImageLoader => {
  const original = getCroppedDimensions(source);
  return ({ width }) =>
    urlFor(source)
      .width(Math.min(width, original.width))
      .quality(imageQuality)
      .auto("format")
      .url();
};

export const getCroppedImageLoader = (
  source: any,
  ratio: number
): ImageLoader => {
  const original = getCroppedDimensions(source);
  const maxWidth = Math.min(original.width, original.height * ratio);

  return ({ width }) => {
    const croppedWidth = Math.floor(Math.min(width, maxWidth));
    const image = urlFor(source)
      .width(croppedWidth)
      .height(Math.round(croppedWidth / ratio))
      .fit("crop")
      .quality(imageQuality)
      .auto("format");
    // Use the hotspot set in Sanity. Without one, keep the top of the image,
    // where faces and headlines usually are.
    return (source.hotspot ? image : image.crop("top")).url();
  };
};
