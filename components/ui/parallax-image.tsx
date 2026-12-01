"use client";

import { useEffect } from "react";
import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "img-auto-parallax": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        src: string;
        alt: string;
        width?: number | string;
        height?: number | string;
        strength?: number | string;
        trigger?: string;
        "cache-model"?: "cache-api" | "indexeddb" | "none";
        "cache-depth-map"?: "session" | "indexeddb" | "none";
      };
    }
  }
}

type Props = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  strength?: number;
  trigger?: string;
};

// Registers the <img-auto-parallax> custom element in the browser only:
// the module touches HTMLElement/WebGPU, so it can't run during SSR.
let defined: Promise<unknown> | undefined;
function define() {
  defined ??= import("img-auto-parallax/define");
  return defined;
}

export default function ParallaxImage({
  src,
  alt,
  width,
  height,
  className,
  strength,
  trigger,
}: Props) {
  useEffect(() => {
    define();
  }, []);

  // Until the element upgrades (and on browsers without WebGPU) it renders
  // its inner <img>, so the photo always shows.
  return (
    <img-auto-parallax
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      strength={strength}
      trigger={trigger}
      cache-model="cache-api"
      cache-depth-map="indexeddb"
    />
  );
}
