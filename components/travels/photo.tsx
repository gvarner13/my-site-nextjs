import Image from "next/image";
import { Children, cloneElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { getPublicImageSize } from "../../lib/image-size";

type PhotoProps = {
  src: string;
  alt: string;
  caption?: string;
  sizes?: string;
};

/** A single photo in a trip write-up. Dimensions are read from the file. */
export async function Photo({ src, alt, caption, sizes = "(min-width: 768px) 768px, 100vw" }: PhotoProps) {
  if (!alt) {
    throw new Error(`<Photo src="${src}"> is missing alt text.`);
  }
  const { width, height } = await getPublicImageSize(src);

  return (
    <figure className="my-8">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className="h-auto w-full rounded-lg"
      />
      {caption ? (
        <figcaption className="mt-2 text-center text-sm text-gray-400">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

/** Two photos side by side (stacked on small screens). */
export function PhotoPair({ children }: { children: ReactNode }) {
  const photos = Children.toArray(children).filter(isValidElement) as ReactElement<PhotoProps>[];
  return (
    <div className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-2 [&_figure]:my-0">
      {photos.map((photo) =>
        cloneElement(photo, { sizes: "(min-width: 768px) 384px, (min-width: 640px) 50vw, 100vw" })
      )}
    </div>
  );
}
