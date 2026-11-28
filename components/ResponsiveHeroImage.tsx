import { preload } from "react-dom";
import { getImageProps, type ImageProps } from "next/image";

type Props = Omit<ImageProps, "priority" | "loading"> & {
  /** Media query for the screens where this image is visible, e.g. "(min-width: 1024px)". */
  media: string;
};

/**
 * A hero image that only one kind of screen shows (phone OR desktop).
 *
 * next/image's `priority` preloads an image on every screen, so a page with a
 * phone hero and a desktop hero made every visitor download both. This
 * preloads it only where `media` matches, and lazy-loads the <img>: browsers
 * skip lazy images that are hidden with CSS, and the visible one is already
 * in the cache from the preload, so it still paints right away.
 */
export default function ResponsiveHeroImage({ media, alt, ...rest }: Props) {
  const { props } = getImageProps({ alt, ...rest });
  preload(props.src, {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: props.srcSet,
    imageSizes: props.sizes,
    media,
  });
  // eslint-disable-next-line @next/next/no-img-element -- props come from getImageProps
  return <img {...props} alt={alt} loading="lazy" fetchPriority="high" />;
}
