import Image from "next/image";

import { getCroppedDimensions, urlFor } from "@utils/image-helper";
import CategoryPill from "./category-pill";

interface ArticleImageProps {
  article: any;
  priority?: boolean;
}

const placeholder = { url: "/assets/article-image-placeholder.jpeg" };

const getImage = (
  image: any
): { url: string; width?: number; height?: number } => {
  if (!image?.asset) return placeholder;
  try {
    return { url: urlFor(image).url(), ...getCroppedDimensions(image) };
  } catch (e) {
    console.error((e as Error).message);
    return placeholder;
  }
};

const ArticleImage = ({ article, priority }: ArticleImageProps) => {
  const { url, width, height } = getImage(article.image);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded bg-neutral-200">
      <CategoryPill category={article.category} />
      {/* Article images vary widely in shape and size, so show each one whole
          and never enlarged, with a blurred copy filling the frame. */}
      <Image
        src={url}
        alt=""
        fill
        sizes="64px"
        className="scale-125 object-cover opacity-60 blur-xl"
      />
      <Image
        src={url}
        alt={article.title}
        fill
        sizes="(min-width: 768px) 470px, 100vw"
        priority={priority}
        className="m-auto object-contain"
        style={{ maxWidth: width, maxHeight: height }}
      />
    </div>
  );
};

export default ArticleImage;
