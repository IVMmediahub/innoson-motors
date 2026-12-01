import RevampNav from "@/components/revamp/RevampNav";
import SimpleFooter from "@/components/layout/SimpleFooter";
import Hero from "@/components/home/Hero";
import SpecialOfferCard from "@/components/home/SpecialOfferCard";
import CarModelShowcase from "@/components/home/CarModelShowcase";
import VideoBanner from "@/components/home/VideoBanner";
import MadeInNigeria from "@/components/home/MadeInNigeria";
import NewestModels from "@/components/home/NewestModels";
import PaymentBanner from "@/components/home/PaymentBanner";
import IvmApp from "@/components/home/IvmApp";
import { getFeaturedModels } from "@/server/models";
import { getHomeContent } from "@/server/home";
import { modelsAsVehicleCards } from "@/lib/adapters";

export const revalidate = 60;

async function getFeatured() {
  try {
    return modelsAsVehicleCards(await getFeaturedModels(12));
  } catch {
    return undefined;
  }
}

export default async function HomePage() {
  // All homepage copy and images are edited in the admin: Content → Homepage.
  const [featured, home] = await Promise.all([getFeatured(), getHomeContent()]);
  const { hero, video, offer, models, madeInNigeria, whatsNew, financing, app } = home;

  return (
    <>
      {/* Same header as every page: floats over the hero, turns solid on scroll */}
      <RevampNav variant="transparent" />
      <main className="font-[family-name:var(--font-inter)]">
        <Hero {...hero} />
        {video.show && <VideoBanner videoSrc={video.videoUrl} poster={video.poster} />}
        {offer.show && <SpecialOfferCard {...offer} />}
        <CarModelShowcase initialVehicles={featured} {...models} />

        {madeInNigeria.show && <MadeInNigeria {...madeInNigeria} />}
        {whatsNew.show && (
          <NewestModels items={whatsNew.items} heading={whatsNew.heading} buttonLabel={whatsNew.buttonLabel} />
        )}
        {financing.show && <PaymentBanner {...financing} />}
        {app.show && <IvmApp {...app} />}
      </main>
      <SimpleFooter />
    </>
  );
}
