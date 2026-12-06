import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import RevampNav from "@/components/revamp/RevampNav";
import RevampFooter from "@/components/revamp/RevampFooter";
import VehicleDetailPage from "@/components/vehicles/VehicleDetailPage";
import { heroStyleFor } from "@/components/vehicles/vehicle-detail-content";
import { getModelBySlugOrNotFound, getPublishedModels } from "@/server/models";

/** "IVM%20LINK" -> "IVM LINK"; leaves already-decoded or malformed values alone. */
function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const res = await getPublishedModels({ limit: 200 });
    return res.docs.map((m) => ({ slug: m.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  try {
    const doc = await getModelBySlugOrNotFound(slug);
    return {
      title: `${doc.name} | Innoson Vehicle Manufacturing`,
      description: doc.summary ?? doc.name + " - " + (doc.category?.name ?? "Nigeria-made vehicle"),
      openGraph: {
        title: doc.name,
        description: doc.summary ?? doc.name,
        images: doc.heroImage ? [doc.heroImage] : [],
      },
    };
  } catch {
    return {
      title: "Vehicle | Innoson Vehicle Manufacturing",
      description: "Innoson vehicle details.",
    };
  }
}

export default async function ModelDetailRoute({ params }: PageProps) {
  const slug = decodeSlug((await params).slug);
  let model;
  try {
    model = await getModelBySlugOrNotFound(slug);
  } catch {
    notFound();
  }
  // Old or hand-typed addresses (/vehicles/IVM%20LINK) move to the clean one
  if (model.slug && slug !== model.slug) {
    permanentRedirect(`/vehicles/${model.slug}`);
  }
  return (
    <div className="flex min-h-screen flex-col bg-white font-[family-name:var(--font-ivm-inter)]">
      {/* The light studio hero needs the solid (dark-text) navigation bar */}
      <RevampNav active="vehicles" variant={heroStyleFor(model) === "studio" ? "solid" : "transparent"} />
      <main className="flex-1">
        <VehicleDetailPage model={model} />
      </main>
      <RevampFooter />
    </div>
  );
}
