import type { Cover } from "@/data/covers";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import LoopVideo from "./LoopVideo";

/** Loyiha muqovasi: 3D render bo'lsa o'sha, bo'lmasa admin paneldagi rasm yoki video */
export default function CoverMedia({
  cover,
  url,
  type = "image",
  alt = "",
  frame = "wide",
  sizes = "100vw",
  eager = false,
}: {
  cover?: Cover;
  url: string;
  type?: "image" | "video";
  alt?: string;
  /** Kompyuterdagi kadr. Telefonda doim tik kadr olinadi */
  frame?: "wide" | "tall";
  sizes?: string;
  eager?: boolean;
}) {
  if (!cover && type === "video") return <LoopVideo src={url} />;
  const loading = eager ? "eager" : "lazy";
  if (!cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={sizedImage(url, 1600)}
        srcSet={sizedSrcSet(url, [800, 1600, 2400])}
        sizes={sizes}
        alt={alt}
        loading={loading}
        decoding="async"
      />
    );
  }
  return (
    <picture>
      <source media="(max-width: 992px)" srcSet={cover.tall} />
      <img src={cover[frame]} alt={alt} loading={loading} decoding="async" />
    </picture>
  );
}
