import path from "node:path";
import sharp from "sharp";

const cache = new Map();

/**
 * Width and height of an image under public/, after EXIF rotation,
 * read once at build/render time so MDX authors only write `src`.
 */
export function getPublicImageSize(src) {
  if (!src.startsWith("/")) {
    throw new Error(`Image src must be a path under public/, like /images/... (got "${src}")`);
  }
  if (!cache.has(src)) {
    const file = path.join(process.cwd(), "public", src);
    cache.set(
      src,
      sharp(file)
        .metadata()
        .then((meta) => ({
          width: meta.autoOrient?.width ?? meta.width,
          height: meta.autoOrient?.height ?? meta.height,
        }))
        .catch((error) => {
          cache.delete(src);
          throw new Error(`Could not read image "${src}": ${error.message}`);
        })
    );
  }
  return cache.get(src);
}
