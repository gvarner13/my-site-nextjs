import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import NoiseBackground from "../../../components/ui/background-noise";
import Navbar from "../../../components/ui/navbar";
import ParallaxImage from "../../../components/ui/parallax-image";
import { Photo, PhotoPair } from "../../../components/travels/photo";
import { getAllTrips, getTrip } from "../../../lib/travels";
import { formatPlace, formatTripDates } from "../../../lib/travel-dates";
import { getPublicImageSize } from "../../../lib/image-size";

// Only trips known at build time exist; drafts are not built in production.
export const dynamicParams = false;

export async function generateStaticParams() {
  const trips = await getAllTrips();
  return trips.map((trip) => ({ slug: trip.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await getTrip(slug);
  if (!result) return {};
  const { trip } = result;
  const { width, height } = await getPublicImageSize(trip.cover);
  const image = { url: trip.cover, width, height, alt: trip.coverAlt };

  return {
    title: trip.title,
    description: trip.summary,
    openGraph: { title: trip.title, description: trip.summary, type: "article", images: [image] },
    twitter: { card: "summary_large_image", title: trip.title, description: trip.summary, images: [image] },
  };
}

export default async function TripPage({ params }) {
  const { slug } = await params;
  const result = await getTrip(slug);
  if (!result) notFound();

  const { trip, newer, older } = result;
  const cover = await getPublicImageSize(trip.cover);
  const { content } = await compileMDX({ source: trip.content, components: { Photo, PhotoPair } });

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-gray-100"
      style={{ backgroundSize: "4rem 2rem" }}
    >
      <NoiseBackground />
      <main className="flex flex-col items-center w-full flex-1">
        <Navbar />
        <section className="mx-auto w-full max-w-3xl px-6 pb-16 pt-6">
          <ParallaxImage
            src={trip.cover}
            alt={trip.coverAlt}
            width={cover.width}
            height={cover.height}
            className="block max-h-[80vh] w-full overflow-hidden rounded-lg object-cover"
          />
          <header className="mt-8 border-b border-gray-700 pb-6">
            <Link href="/travels" className="text-sm text-gray-400 hover:text-gray-200">
              ← All travels
            </Link>
            <h1 className="mt-3 text-4xl font-semibold text-white">
              {trip.title}
              {trip.draft ? <span className="ml-3 align-middle text-sm text-pink-400">draft</span> : null}
            </h1>
            <time dateTime={trip.startDate} className="mt-3 block text-sm text-gray-300">
              {formatTripDates(trip.startDate, trip.endDate)}
            </time>
            {trip.places.length ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {trip.places.map((place) => (
                  <li
                    key={formatPlace(place)}
                    className="rounded-full bg-gray-800/60 px-3 py-1 text-xs font-medium text-gray-300"
                  >
                    {formatPlace(place)}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>
          <article className="mt-8 space-y-4 text-base leading-relaxed text-gray-200">{content}</article>
          {newer || older ? (
            <nav className="mt-16 flex justify-between gap-4 border-t border-gray-700 pt-6 text-sm">
              {older ? (
                <Link href={older.href} className="text-gray-300 hover:text-white">
                  ← {older.title}
                </Link>
              ) : (
                <span />
              )}
              {newer ? (
                <Link href={newer.href} className="text-right text-gray-300 hover:text-white">
                  {newer.title} →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>
      </main>
    </div>
  );
}
