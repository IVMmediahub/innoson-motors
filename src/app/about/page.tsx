import type { Metadata } from "next";
import RevampNav from "@/components/revamp/RevampNav";
import SimpleFooter from "@/components/layout/SimpleFooter";
import AboutHero from "@/components/about/AboutHero";
import AboutStats from "@/components/about/AboutStats";
import ChairmanSection from "@/components/about/ChairmanSection";
import Milestones from "@/components/about/Milestones";
import {
  AboutCta,
  OurStory,
  Pillars,
  WhyWeExist,
} from "@/components/about/AboutSections";
import { getAboutContent } from "@/server/pageContent";

export const metadata: Metadata = {
  title: "About Us | Innoson Vehicle Manufacturing",
  description:
    "Innoson Vehicle Manufacturing - Nigeria's first privately owned indigenous automobile manufacturer, building brand-new vehicles in Nnewi since 2007.",
};

export const revalidate = 60;

export default async function AboutPage() {
  // Everything on this page is edited in the admin: Content → About Page.
  const c = await getAboutContent();
  return (
    <>
      {/* Same header as every page: floats over the hero, turns solid on scroll */}
      <RevampNav active="about" variant="transparent" />
      <main className="bg-white font-[family-name:var(--font-ivm-inter)]">
        <AboutHero {...c.hero} />
        <AboutStats stats={c.stats} />
        <ChairmanSection {...c.chairman} />
        <OurStory {...c.story} />
        <WhyWeExist {...c.why} />
        <Pillars {...c.pillars} />
        <Milestones {...c.milestones} />
        <AboutCta {...c.cta} />
      </main>
      <SimpleFooter />
    </>
  );
}
