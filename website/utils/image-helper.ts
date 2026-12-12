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
