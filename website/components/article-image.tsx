import Image from "next/image";

import { getFocalPoint, urlFor } from "@utils/image-helper";
import CategoryPill from "./category-pill";

interface ArticleImageProps {
  article: any;
  priority?: boolean;
}

const placeholder = "/assets/article-image-placeholder.jpeg";

const getImage = (image: any) => {
  if (!image?.asset) return { url: placeholder };
  try {
    return { url: urlFor(image).url(), focalPoint: getFocalPoint(image) };
  } catch (e) {
    console.error((e as Error).message);
    return { url: placeholder };
  }
};

const ArticleImage = ({ article, priority }: ArticleImageProps) => {
  const { url, focalPoint } = getImage(article.image);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded bg-neutral-200">
      <CategoryPill category={article.category} />
      {/* Many originals are only 300-500px wide. Keep the frames that use this
          component small so filling them doesn't enlarge and blur the image. */}
      <Image
        src={url}
        alt={article.title}
        fill
        sizes="(min-width: 640px) 380px, 100vw"
        priority={priority}
        className="object-cover"
        style={{ objectPosition: focalPoint }}
      />
    </div>
  );
};

export default ArticleImage;
