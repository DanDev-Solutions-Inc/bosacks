import { createImageUrlBuilder } from "@sanity/image-url";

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

// Where to anchor the image when its frame crops it: the hotspot set in Sanity,
// or near the top of images taller than the frame so heads aren't cut off.
const frameRatio = 4 / 3;

export const getFocalPoint = (source: any) => {
  const { hotspot, crop } = source;
  if (hotspot) {
    const { top = 0, bottom = 0, left = 0, right = 0 } = crop ?? {};
    const toPercent = (value: number) =>
      `${Math.round(Math.min(Math.max(value, 0), 1) * 100)}%`;
    const x = toPercent((hotspot.x - left) / (1 - left - right));
    const y = toPercent((hotspot.y - top) / (1 - top - bottom));
    if (x !== "50%" || y !== "50%") return `${x} ${y}`;
  }
  const { width, height } = getCroppedDimensions(source);
  return width / height < frameRatio ? "50% 15%" : "50% 50%";
};
