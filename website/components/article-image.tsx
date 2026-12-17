import Image from "next/image";

import { getCroppedImageLoader, urlFor } from "@utils/image-helper";
import CategoryPill from "./category-pill";

interface ArticleImageProps {
  article: any;
  priority?: boolean;
}

// Matches the aspect-[4/3] frame below.
const frameRatio = 4 / 3;

const getImageProps = (image: any) => {
  if (image?.asset) {
    try {
      return {
        src: urlFor(image).url(),
        loader: getCroppedImageLoader(image, frameRatio),
      };
    } catch (e) {
      console.error((e as Error).message);
    }
  }
  return { src: "/assets/article-image-placeholder.jpeg" };
};

const ArticleImage = ({ article, priority }: ArticleImageProps) => (
  <div className="relative aspect-[4/3] overflow-hidden rounded bg-neutral-200">
    <CategoryPill category={article.category} />
    {/* Many originals are only 300-500px wide. Keep the frames that use this
        component small so filling them doesn't enlarge and blur the image. */}
    <Image
      {...getImageProps(article.image)}
      alt={article.title}
      fill
      sizes="(min-width: 640px) 380px, 100vw"
      priority={priority}
      className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none"
    />
  </div>
);

export default ArticleImage;
