import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";

/** Logotipdagi qiya ellips ichidagi rasm. --open: 0 yumuq, 1 ochiq. */
export default function Lens({
  src,
  alt = "",
  className = "",
  sizes = "30vw",
}: {
  src: string;
  alt?: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <span className={`lens ${className}`}>
      <span className="lens__shape">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sizedImage(src, 900)}
          srcSet={sizedSrcSet(src, [400, 900, 1600])}
          sizes={sizes}
          alt={alt}
          loading="lazy"
          decoding="async"
        />
      </span>
    </span>
  );
}
