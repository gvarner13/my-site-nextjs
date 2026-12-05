import Link from "next/link";
import { GitIcon } from "../icons/git-icon";
import { XIcon } from "../icons/x-icon";
import { TablerCamera } from "../icons/camera-icon";
import { TablerPlaneTilt } from "../icons/plane-icon";
import GameboyFace from "./gameboy-face";

export default function Navbar() {
  return (
    <div className="flex justify-between w-full mt-2 p-8">
      <div className="flex items-center">
        <div className="ml-3">
          <Link
            href="/"
            aria-label="Gary Varner — home"
            className="block transition-transform duration-200 hover:-translate-y-0.5 hover:-rotate-3"
          >
            <GameboyFace />
          </Link>
        </div>
      </div>
      <div className="grid grid-flow-col gap-4 dark:text-gray-100">
        <Link href="/blog" className="hover:text-pink-500">
          Blog
        </Link>
        <Link href="/projects" className="hover:text-pink-500">
          Projects
        </Link>
        <Link href="/photos">
          <TablerCamera className="w-5 h-5 hover:text-pink-500" />
        </Link>
        <Link href="/travels">
          <TablerPlaneTilt className="w-5 h-5 hover:text-pink-500" />
        </Link>
        <a href="https://github.com/gvarner13">
          <GitIcon className="w-5 h-5 hover:text-pink-500" />
        </a>
        <a href="https://twitter.com/GSVarner">
          <XIcon className="w-5 h-5 hover:text-pink-500" />
        </a>
      </div>
    </div>
  );
}
