import type { Cover } from "@/data/covers";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import LoopVideo from "./LoopVideo";

/** Loyiha muqovasi: rasm yoki video, telefonda tik kadri bilan */
export default function CoverMedia({
  cover,
  type = "image",
  alt = "",
  frame = "wide",
  sizes = "100vw",
  eager = false,
}: {
  cover: Cover;
  type?: "image" | "video";
  alt?: string;
  /** Kompyuterdagi kadr. Telefonda doim tik kadr olinadi */
  frame?: "wide" | "tall";
  sizes?: string;
  eager?: boolean;
}) {
  if (type === "video" && !cover.designed) return <LoopVideo src={cover.wide} />;
  const url = (frame === "tall" && cover.tall) || cover.wide;
  return (
    <picture>
      {cover.tall && (
        <source
          media="(max-width: 992px)"
          srcSet={sizedSrcSet(cover.tall, [800, 1200]) ?? cover.tall}
          sizes="100vw"
        />
      )}
      <img
        src={sizedImage(url, 1600)}
        srcSet={sizedSrcSet(url, [800, 1600, 2400])}
        sizes={sizes}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}
