import { ReactNode } from "react";

export const articleGridClass =
  "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

export const ArticleSkeleton = () => (
  <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
    <div className="aspect-[4/3] rounded bg-neutral-200" />
    <div className="mt-4 h-5 w-11/12 rounded bg-neutral-200" />
    <div className="mt-2 h-5 w-2/3 rounded bg-neutral-200" />
    <div className="mt-4 h-3.5 w-full rounded bg-neutral-100" />
    <div className="mt-2 h-3.5 w-4/5 rounded bg-neutral-100" />
    <div className="mt-4 h-3 w-24 rounded bg-neutral-100" />
  </div>
);

export const ArticleSkeletons = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <ArticleSkeleton key={index} />
    ))}
  </>
);

const ArticleGrid = ({ children }: { children: ReactNode }) => (
  <div className={articleGridClass}>{children}</div>
);

export default ArticleGrid;
