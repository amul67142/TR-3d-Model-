import { BookingBand, Faq, Gallery, Hero, Highlights, Location, Overview, Stats } from "@/components/Home";

export default function Page() {
  return (
    <>
      <Hero />
      <Stats />
      <Overview />
      <Highlights />
      <BookingBand />
      <Location />
      <Gallery />
      <Faq />
    </>
  );
}
