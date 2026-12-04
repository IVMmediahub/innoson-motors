import type { CSSProperties } from "react";
import Image, { getImageProps } from "next/image";

/** Screens wider than they are tall get the desktop photo; upright phones and tablets get the mobile one. */
const DESKTOP_MEDIA = "(orientation: landscape)";

type Props = {
  /** Wide photo for computers (also used on phones when there is no mobile photo) */
  src: string;
  /** Optional portrait photo for upright phones and tablets */
  mobileSrc?: string;
  alt: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
};

/**
 * A `fill` image with art direction: the browser downloads only the photo it shows.
 * Follows the "Art direction" pattern from the Next.js image docs (getImageProps + <picture>).
 */
export default function ResponsivePhoto({ src, mobileSrc, alt, sizes, className, style, priority }: Props) {
  if (!mobileSrc) {
    return (
      <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className={className} style={style} />
    );
  }

  const common = { alt, fill: true, sizes } as const;
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src });
  const { props: mobile } = getImageProps({ ...common, src: mobileSrc });

  return (
    <picture>
      <source media={DESKTOP_MEDIA} srcSet={desktopSrcSet} sizes={sizes} />
      <img
        {...mobile}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={className}
        style={{ ...mobile.style, ...style }}
      />
    </picture>
  );
}
