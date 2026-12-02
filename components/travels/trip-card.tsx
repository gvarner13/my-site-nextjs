import Image from "next/image";
import Link from "next/link";
import { formatPlace, formatTripDates } from "../../lib/travel-dates";

type Trip = {
  slug: string;
  href: string;
  title: string;
  startDate: string;
  endDate: string;
  summary: string;
  cover: string;
  coverAlt: string;
  places: { name: string; region: string }[];
  draft: boolean;
};

export default function TripCard({ trip }: { trip: Trip }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-800 bg-gray-900/40 text-left">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={trip.cover}
          alt={trip.coverAlt}
          fill
          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <time dateTime={trip.startDate} className="border-l border-pink-500 pl-1 text-xs text-gray-400">
          {formatTripDates(trip.startDate, trip.endDate)}
          {trip.draft ? <span className="ml-2 text-pink-400">draft</span> : null}
        </time>
        <h2 className="text-lg font-semibold text-white group-hover:text-gray-300">
          <Link href={trip.href}>
            <span className="absolute inset-0" />
            {trip.title}
          </Link>
        </h2>
        {trip.places.length ? (
          <p className="text-sm text-gray-400">{trip.places.map(formatPlace).join(" · ")}</p>
        ) : null}
        {trip.summary ? <p className="line-clamp-3 text-sm/6 text-gray-300">{trip.summary}</p> : null}
      </div>
    </article>
  );
}
