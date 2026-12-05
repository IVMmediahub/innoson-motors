import type { Metadata } from "next";
import RevampNav from "@/components/revamp/RevampNav";
import RevampFooter from "@/components/revamp/RevampFooter";
import ContactHero from "@/components/contact/ContactHero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import ContactShowrooms from "@/components/contact/ContactShowrooms";
import SocialRow from "@/components/contact/SocialRow";
import { getContactInfo, listDealerships } from "@/server/globals";
import { getContactPageContent } from "@/server/pageContent";
import type { ContactInfoDTO, DealershipDTO } from "@/types/dto";

export const metadata: Metadata = {
  title: "Contact Us | Innoson Vehicle Manufacturing",
  description:
    "Contact Innoson Motors sales, service, financing and showrooms across Nigeria.",
};

export const revalidate = 60;

export default async function ContactPage() {
  // Headings, text and the banner photo are edited in the admin: Content → Contact Info.
  const content = await getContactPageContent();
  let info: ContactInfoDTO | undefined;
  let dealerships: DealershipDTO[];
  try {
    [info, dealerships] = await Promise.all([getContactInfo(), listDealerships()]);
  } catch {
    info = undefined;
    dealerships = [];
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-[family-name:var(--font-ivm-inter)]">
      <RevampNav active="contact" />
      <main className="flex-1">
        <ContactHero {...content.hero} />

        <section
          aria-labelledby="get-in-touch-title"
          className="px-4 pt-12 md:px-6 md:pt-16 xl:px-24 xl:pt-24"
        >
          <div className="flex flex-col gap-10 xl:flex-row xl:items-start xl:gap-16">
            <ContactInfo contactInfo={info} text={content.getInTouch} className="xl:flex-1" />
            <ContactForm text={content.form} />
          </div>
        </section>

        <ContactShowrooms contactInfo={info} dealerships={dealerships} text={content.showrooms} />
        <SocialRow socialLinks={info?.socialLinks} heading={content.followHeading} />
      </main>
      <RevampFooter />
    </div>
  );
}
