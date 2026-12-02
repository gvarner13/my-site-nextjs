import NoiseBackground from "../../components/ui/background-noise";
import Navbar from "../../components/ui/navbar";
import TripCard from "../../components/travels/trip-card";
import { getAllTrips } from "../../lib/travels";

export const metadata = {
  title: "Travels",
  description: "Places I have visited, with photos and some thoughts on each trip.",
};

export default async function Travels() {
  const trips = await getAllTrips();

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-gray-100"
      style={{ backgroundSize: "4rem 2rem" }}
    >
      <NoiseBackground />
      <main className="flex flex-col items-center w-full flex-1 text-center">
        <Navbar />
        <h1 className="text-4xl font-semibold text-white">Travels</h1>
        <p className="mt-3 max-w-xl text-base text-gray-300">
          Places I have visited, with photos and some thoughts on each trip.
        </p>
        <div className="mx-auto mt-10 grid w-full max-w-6xl grid-cols-1 gap-8 border-t border-gray-700 px-6 pb-16 pt-10 sm:mt-16 sm:grid-cols-2 sm:pt-16 lg:grid-cols-3">
          {trips.map((trip) => (
            <TripCard key={trip.slug} trip={trip} />
          ))}
        </div>
      </main>
    </div>
  );
}
