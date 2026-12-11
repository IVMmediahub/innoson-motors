"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GetQuoteModal from "@/components/GetQuoteModal";
import ResponsivePhoto from "./ResponsivePhoto";
import type { ModelDetailDTO } from "@/types/dto";
import {
  buildVehicleDetail,
  type DetailFeature,
  type DetailGallery,
  type DetailSpec,
  type VehicleDetailContent,
} from "./vehicle-detail-content";

import {
  BLOCK_CLASS,
  FLEX_CLASS,
  type Visibility,
} from "@/lib/vehicle-page-visibility";

const SECTIONS = [
  { id: "colours", labelKey: "navColours" },
  { id: "overview", labelKey: "navOverview" },
  { id: "exterior", labelKey: "navExterior" },
  { id: "interior", labelKey: "navInterior" },
  { id: "video", labelKey: "navVideo" },
  { id: "technology", labelKey: "navTechnology" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

type AccordionId = "design" | "specs" | "technology";

/** Height of the fixed revamp nav + the sticky section bar, plus breathing room. */
function scrollOffset() {
  if (typeof window === "undefined") return 116;
  return window.matchMedia("(min-width: 768px)").matches ? 116 : 108;
}

const motion = (delay: number, y = 16) =>
  ({
    "--ivm-delay": `${delay}s`,
    "--ivm-dur": "0.7s",
    "--ivm-y": `${y}px`,
  }) as React.CSSProperties;

export default function VehicleDetailPage({ model }: { model: ModelDetailDTO }) {
  const content = useMemo(() => buildVehicleDetail(model), [model]);

  const [openAccordion, setOpenAccordion] = useState<AccordionId | null>("design");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [selectedColour, setSelectedColour] = useState(content.colours[0]?.name ?? "");
  const [activeSection, setActiveSection] = useState<SectionId>("colours");

  const activeColour =
    content.colours.find((colour) => colour.name === selectedColour) ?? content.colours[0];
  const previewImage = activeColour?.image || content.colourPreview;

  const goToSection = useCallback((id: SectionId) => {
    const section = document.getElementById(id);
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY - scrollOffset();
    window.scrollTo({ top, behavior: "smooth" });
    setActiveSection(id);
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const threshold = scrollOffset() + 8;
        let current: SectionId = SECTIONS[0].id;
        for (const section of SECTIONS) {
          const element = document.getElementById(section.id);
          if (
            element &&
            element.getClientRects().length > 0 &&
            element.getBoundingClientRect().top <= threshold
          ) {
            current = section.id;
          }
        }
        setActiveSection(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const openQuote = useCallback(() => setQuoteOpen(true), []);

  return (
    <div className="relative bg-white font-[family-name:var(--font-ivm-inter)] text-ivm-n900">
      <div>
        {/* ---------------------------------------------------------------- Hero */}
        {content.heroStyle === "studio" ? (
          <StudioHero content={content} onOrder={openQuote} />
        ) : (
        <section className="relative flex h-[680px] w-full flex-col justify-end overflow-clip bg-[#0a0d12] pb-7 lg:h-[820px] lg:pb-[72px]">
          <div className="ivm-hero-media absolute inset-0" aria-hidden="true">
            <ResponsivePhoto
              src={content.heroImage}
              mobileSrc={content.heroImageMobile}
              alt=""
              sizes="100vw"
              priority
              className="object-cover"
            />
          </div>

          {/* Bottom-weighted overlay on phones, left-weighted on desktop */}
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.85) 95%)",
            }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 55%)",
            }}
            aria-hidden="true"
          />
          {/* Nav scrim */}
          <div
            className="absolute inset-x-0 top-0 h-40"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start gap-3 px-4 lg:gap-4 lg:px-24">
            <p
              className="ivm-rise text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-white"
              style={motion(0.1)}
            >
              {content.eyebrow}
            </p>

            <h1
              className="ivm-rise text-[28px] font-semibold leading-[1.2] text-white lg:text-[56px] lg:leading-[1.1]"
              style={motion(0.2)}
            >
              {content.name}
            </h1>

            <p
              className="ivm-rise w-full text-[14px] font-normal leading-[1.4] text-white lg:max-w-[460px] lg:text-[20px]"
              style={motion(0.3)}
            >
              {content.description}
            </p>

            <div
              className="ivm-rise flex w-full items-start gap-6 py-3 lg:gap-12 lg:py-4"
              style={motion(0.4)}
            >
              {content.heroStats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-start gap-[2px]">
                  <p className="text-[24px] font-semibold leading-[1.2] text-white lg:text-[32px]">
                    {stat.value}
                  </p>
                  <p className="text-[12px] leading-[1.4] text-white lg:text-[14px]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="ivm-rise flex w-full flex-col items-start gap-[10px] lg:w-auto lg:flex-row lg:gap-4"
              style={motion(0.5, 24)}
            >
              <button
                type="button"
                onClick={openQuote}
                className="flex h-11 w-full items-center justify-center rounded-[4px] bg-ivm-blue text-[14px] font-semibold leading-[1.4] text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:h-10 lg:w-[220px]"
              >
                {content.labels.orderButton}
              </button>
              <Link
                href="/book-a-test-drive"
                className="flex h-11 w-full items-center justify-center rounded-[4px] bg-white text-[14px] font-semibold leading-[1.4] text-ivm-n900 transition-colors hover:bg-ivm-n50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:h-10 lg:w-[220px]"
              >
                {content.labels.testDriveButton}
              </Link>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------- Section nav */}
        <div className="sticky top-14 z-40 h-[52px] w-full border-b border-ivm-n100 bg-white md:top-16 lg:top-14 lg:h-[60px]">
          <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 lg:px-12">
            <p className="hidden w-[200px] shrink-0 text-[16px] font-bold leading-[1.4] text-ivm-n900 lg:block">
              {content.name}
            </p>

            <nav
              aria-label="Vehicle sections"
              className="-mx-4 flex h-full gap-6 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:gap-8 lg:px-0 lg:[&::-webkit-scrollbar]:hidden"
            >
              {SECTIONS.map((section) => {
                const isActive = activeSection === section.id;
                const visibility = content.visibility[section.id];
                if (visibility === "hidden") return null;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => goToSection(section.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative ${FLEX_CLASS[visibility]} h-full shrink-0 items-center whitespace-nowrap text-[14px] font-semibold leading-[1.4] transition-colors ${
                      isActive ? "text-ivm-n900" : "text-ivm-n600 hover:text-ivm-n900"
                    }`}
                  >
                    {content.labels[section.labelKey]}
                    <span
                      className={`absolute inset-x-0 bottom-0 h-[2px] bg-ivm-blue transition-opacity ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            <div className="hidden w-[200px] shrink-0 justify-end lg:flex">
              <button
                type="button"
                onClick={openQuote}
                className="flex h-9 w-[140px] items-center justify-center rounded-[4px] bg-ivm-blue text-[14px] font-semibold leading-[1.4] text-white transition-opacity hover:opacity-90"
              >
                {content.labels.orderButton}
              </button>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------- Colours */}
        <Block show={content.visibility.colours}>
        <section
          id="colours"
          className="mx-auto flex w-full max-w-[1440px] scroll-mt-[116px] flex-col gap-4 px-4 pt-16 lg:flex-row lg:items-center lg:gap-20 lg:px-8 lg:pt-28"
        >
          <div className="relative h-[220px] w-full shrink-0 overflow-hidden rounded-xl bg-white lg:h-[480px] lg:w-[860px]">
            <Image
              src={previewImage}
              alt={`${content.name} in ${activeColour?.name ?? "the selected colour"}`}
              fill
              sizes="(min-width: 1024px) 860px, 100vw"
              className="object-contain p-5 lg:p-[60px_80px]"
            />
          </div>

          <div className="flex w-full flex-col items-start gap-4 lg:max-w-[436px] lg:flex-1 lg:gap-5">
            <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-ivm-blue">
              {content.labels.coloursEyebrow}
            </p>
            <h2 className="text-[24px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[48px]">
              {content.labels.coloursHeading}
            </h2>

            <p className="text-[16px] leading-[1.4] text-ivm-n600">
              Selected:{" "}
              <span className="font-medium text-ivm-n900">{activeColour?.name}</span>
            </p>

            <div className="flex flex-wrap gap-x-[14px] gap-y-4 lg:gap-5" role="group" aria-label="Body colour">
              {content.colours.map((colour) => {
                const isSelected = colour.name === activeColour?.name;
                return (
                  <button
                    key={colour.name}
                    type="button"
                    onClick={() => setSelectedColour(colour.name)}
                    aria-pressed={isSelected}
                    aria-label={colour.name}
                    className="flex w-10 flex-col items-center gap-1.5 lg:w-11 lg:gap-2"
                  >
                    <span
                      className={`block size-10 rounded-full lg:size-11 ${
                        isSelected
                          ? "border-[3px] border-ivm-blue"
                          : "border border-ivm-n200"
                      }`}
                      style={{ backgroundColor: colour.hex }}
                    />
                    <span
                      className={`text-[12px] leading-[1.4] lg:text-[14px] ${
                        isSelected ? "text-ivm-n900" : "text-ivm-n600"
                      }`}
                    >
                      {colour.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-[14px] leading-[1.4] text-ivm-n500">
              {content.labels.coloursNote}
            </p>
          </div>
        </section>
        </Block>

        {/* ---------------------------------------------------------- Overview */}
        <Block show={content.visibility.overview}>
        <section
          id="overview"
          className="mx-auto flex w-full max-w-[1440px] scroll-mt-[116px] flex-col items-start gap-4 px-4 pt-16 lg:px-8 lg:pt-24"
        >
          <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-ivm-blue">
            {content.labels.overviewEyebrow}
          </p>
          <h2 className="text-[24px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[48px]">
            {content.overviewHeading}
          </h2>
          <div className="flex max-w-[880px] flex-col gap-4 text-[14px] leading-[1.4] text-ivm-n600 lg:text-[20px]">
            {content.overviewBody.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
        </Block>

        {/* --------------------------------------------------------- Accordions */}
        {(["design", "specs", "technologyTab"] as const).some(
          (key) => content.visibility[key] !== "hidden",
        ) && (
        <section className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-10 lg:px-8 lg:pb-16 lg:pt-14">
          <div className="divide-y divide-ivm-n100">
            <AccordionItem
              show={content.visibility.design}
              title={content.labels.designTitle}
              open={openAccordion === "design"}
              onToggle={() =>
                setOpenAccordion(openAccordion === "design" ? null : "design")
              }
            >
              <FeatureGrid features={content.designFeatures} />
            </AccordionItem>

            <AccordionItem
              show={content.visibility.specs}
              title={content.labels.specsTitle}
              open={openAccordion === "specs"}
              onToggle={() => setOpenAccordion(openAccordion === "specs" ? null : "specs")}
            >
              <SpecList specs={content.specs} />
            </AccordionItem>

            <AccordionItem
              show={content.visibility.technologyTab}
              title={content.labels.technologyTitle}
              open={openAccordion === "technology"}
              onToggle={() =>
                setOpenAccordion(openAccordion === "technology" ? null : "technology")
              }
            >
              <FeatureGrid features={content.technologyFeatures} />
            </AccordionItem>
          </div>
        </section>
        )}

        {/* ---------------------------------------------------------- Stats bar */}
        <Block show={content.visibility.statsBar}>
        <section className="bg-ivm-n50">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-7 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-12 lg:py-8">
            <div className="flex items-start gap-6 lg:gap-14">
              {content.statsBar.map((stat) => (
                <div key={stat.label} className="flex flex-col items-start gap-[2px]">
                  <p className="text-[20px] font-semibold leading-[1.3] text-ivm-n900 lg:text-[24px] lg:leading-[1.2]">
                    {stat.value}
                  </p>
                  <p className="text-[12px] leading-[1.4] text-ivm-n600">{stat.label}</p>
                </div>
              ))}
            </div>

            <BrochureButton content={content} />
          </div>
        </section>
        </Block>

        {/* ---------------------------------------------------------- Exterior */}
        <Block show={content.visibility.exterior}>
          <GallerySection id="exterior" gallery={content.exterior} />
        </Block>

        {/* ---------------------------------------------------------- Interior */}
        <Block show={content.visibility.interior}>
          <GallerySection id="interior" gallery={content.interior} />
        </Block>

        {/* ------------------------------------------------------------- Video */}
        <Block show={content.visibility.video}>
        <section
          id="video"
          className="mx-auto w-full max-w-[1440px] scroll-mt-[116px] px-4 pt-16 lg:px-8 lg:pt-28"
        >
          <DrivingVideo
            poster={content.video.poster}
            src={content.video.src}
            eyebrow={content.video.eyebrow}
            heading={content.video.heading}
          />
        </section>
        </Block>

        {/* -------------------------------------------------------- Technology */}
        <Block show={content.visibility.technology}>
        <section
          id="technology"
          className="mx-auto flex w-full max-w-[1440px] scroll-mt-[116px] flex-col gap-4 px-4 pt-16 lg:flex-row lg:items-center lg:gap-20 lg:px-8 lg:pt-28"
        >
          <div className="relative h-[240px] w-full shrink-0 overflow-hidden rounded-xl bg-ivm-n50 lg:h-[460px] lg:w-[680px]">
            <Image
              src={content.technology.image}
              alt={content.technology.heading}
              fill
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex w-full flex-col items-start gap-4 lg:flex-1 lg:gap-5">
            <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-ivm-blue">
              {content.labels.technologyEyebrow}
            </p>
            <h2 className="text-[24px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[48px]">
              {content.technology.heading}
            </h2>
            <p className="text-[14px] leading-[1.4] text-ivm-n600 lg:max-w-[520px] lg:text-[20px]">
              {content.technology.body}
            </p>
          </div>
        </section>
        </Block>

        {/* --------------------------------------------------------- Final CTA */}
        <Block show={content.visibility.order}>
        <section id="order" className="mx-auto w-full max-w-[1440px] px-4 py-16 lg:px-8 lg:py-28">
          <div className="flex w-full flex-col items-center gap-3 rounded-xl bg-ivm-n50 px-6 py-12 text-center lg:gap-4 lg:px-0 lg:py-20">
            <h2 className="text-[24px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[48px]">
              {content.cta.heading}
            </h2>
            <p className="text-[14px] leading-[1.4] text-ivm-n600 lg:text-[20px]">
              {content.cta.body}
            </p>
            <div className="h-2 lg:hidden" aria-hidden="true" />
            <div className="flex w-full max-w-[310px] flex-col gap-[10px] lg:w-auto lg:max-w-none lg:flex-row lg:gap-4 lg:pt-4">
              <button
                type="button"
                onClick={openQuote}
                className="flex h-11 w-full items-center justify-center rounded-[4px] bg-ivm-blue text-[14px] font-semibold leading-[1.4] text-white transition-opacity hover:opacity-90 lg:h-10 lg:w-[220px]"
              >
                {content.labels.orderButton}
              </button>
              <Link
                href="/book-a-test-drive"
                className="flex h-11 w-full items-center justify-center rounded-[4px] border border-ivm-n200 bg-white text-[14px] font-semibold leading-[1.4] text-ivm-n900 transition-colors hover:bg-ivm-n50 lg:h-10 lg:w-[220px]"
              >
                {content.labels.testDriveButton}
              </Link>
            </div>
          </div>
        </section>
        </Block>
      </div>

      <GetQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        vehicleType={content.name}
        vehicleSlug={model.slug}
        vehicleId={model.id}
        vehicleCategory={model.category?.name}
        vehicleImage={content.heroImage}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Section pieces                               */
/* -------------------------------------------------------------------------- */

/** Shows its children on the screens chosen in the admin ("Show / hide sections"). */
function Block({ show, children }: { show: Visibility; children: React.ReactNode }) {
  if (show === "hidden") return null;
  if (show === "all") return <>{children}</>;
  return <div className={BLOCK_CLASS[show]}>{children}</div>;
}

function AccordionItem({
  show = "all",
  title,
  open,
  onToggle,
  children,
}: {
  show?: Visibility;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  if (show === "hidden") return null;
  return (
    <div className={BLOCK_CLASS[show] || undefined}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-[18px] text-left lg:py-6"
      >
        <span className="text-[20px] font-semibold leading-[1.3] text-ivm-n900 lg:text-[32px] lg:leading-[1.2]">
          {title}
        </span>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M5 12h14" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" />
          {!open && (
            <path d="M12 5v14" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {open && <div className="pb-6 lg:pb-8">{children}</div>}
    </div>
  );
}

function FeatureGrid({ features }: { features: DetailFeature[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3 lg:gap-y-7">
      {features.map((feature, index) => (
        <div key={`${feature.title}-${index}`} className="flex flex-col gap-1.5">
          <h3 className="text-[16px] font-bold leading-[1.4] text-ivm-n900">
            {feature.title}
          </h3>
          {feature.body && (
            <p className="text-[14px] leading-[1.4] text-ivm-n600">{feature.body}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function SpecList({ specs }: { specs: DetailSpec[] }) {
  return (
    <div>
      {specs.map((spec, index) => (
        <div
          key={`${spec.label}-${index}`}
          className="flex items-start justify-between gap-3 py-3 text-[16px] leading-[1.4]"
        >
          <p className="text-ivm-n600">{spec.label}</p>
          <p className="max-w-[62%] text-right font-medium text-ivm-n900">{spec.value}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Studio hero: a transparent cut-out of the car on a light background with dark text
 * (the Caris banner design). Text on top and the car below on phones; text left and
 * the car on a light-blue panel on the right on desktop.
 */
function StudioHero({ content, onOrder }: { content: VehicleDetailContent; onOrder: () => void }) {
  return (
    <section className="relative overflow-clip bg-white">
      <div className="absolute inset-y-0 right-0 hidden w-[37%] bg-[#dcedfd] lg:block" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 px-4 pb-10 pt-8 lg:min-h-[640px] lg:grid-cols-[minmax(0,9fr)_minmax(0,15fr)] lg:grid-rows-[1fr_auto] lg:gap-x-6 lg:px-24 lg:pb-20 lg:pt-20">
        <div className="flex flex-col items-start gap-3 lg:gap-4 lg:self-end">
          <p
            className="ivm-rise text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-ivm-blue"
            style={motion(0.1)}
          >
            {content.eyebrow}
          </p>
          <h1
            className="ivm-rise text-[32px] font-semibold leading-[1.15] text-ivm-n900 lg:text-[56px] lg:leading-[1.1]"
            style={motion(0.2)}
          >
            {content.name}
          </h1>
          <p
            className="ivm-rise max-w-[480px] text-[18px] font-medium leading-[1.35] text-ivm-n900 lg:text-[24px]"
            style={motion(0.3)}
          >
            {content.description}
          </p>
        </div>

        <div className="ivm-rise relative -mx-4 mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mr-10 lg:ml-0 lg:mt-0 lg:self-center" style={motion(0.25, 24)}>
          {/* Light-blue band behind the car on phones and tablets */}
          <div className="absolute inset-x-0 bottom-0 top-[38%] bg-[#dcedfd] lg:hidden" aria-hidden="true" />
          <div className="relative mx-auto aspect-[2.09/1] w-full max-w-[760px] lg:max-w-none">
            <Image
              src={content.heroImage}
              alt={content.name}
              fill
              preload
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-contain object-bottom"
            />
          </div>
        </div>

        <div className="ivm-rise mt-6 flex flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:mt-8 lg:gap-6" style={motion(0.4)}>
          <div className="flex w-full items-start gap-6 lg:gap-12">
            {content.heroStats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-start gap-[2px]">
                <p className="text-[24px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[32px]">{stat.value}</p>
                <p className="text-[12px] leading-[1.4] text-ivm-n600 lg:text-[14px]">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="flex w-full flex-col gap-[10px] lg:w-auto lg:flex-row lg:gap-4">
            <button
              type="button"
              onClick={onOrder}
              className="flex h-11 w-full items-center justify-center rounded-[4px] bg-ivm-blue text-[14px] font-semibold leading-[1.4] text-white transition-opacity hover:opacity-90 lg:h-10 lg:w-[200px]"
            >
              {content.labels.orderButton}
            </button>
            <Link
              href="/book-a-test-drive"
              className="flex h-11 w-full items-center justify-center rounded-[4px] border border-ivm-n200 bg-white text-[14px] font-semibold leading-[1.4] text-ivm-n900 transition-colors hover:bg-ivm-n50 lg:h-10 lg:w-[200px]"
            >
              {content.labels.testDriveButton}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function GallerySection({ id, gallery }: { id: SectionId; gallery: DetailGallery }) {
  const light = gallery.tone === "light";
  const portrait = gallery.photoShape === "portrait";
  const focusStyle = {
    "--focus-m": gallery.featuredMobileFocus ?? "50% 50%",
  } as React.CSSProperties;

  return (
    <section
      id={id}
      className="mx-auto flex w-full max-w-[1440px] scroll-mt-[116px] flex-col gap-4 px-4 pt-16 lg:gap-6 lg:px-8 lg:pt-28"
    >
      {light ? (
        <>
          {/* Studio photos: heading above, the photo on white below */}
          <div className="flex flex-col gap-2 lg:gap-3">
            <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-ivm-blue">
              {gallery.eyebrow}
            </p>
            <h2 className="text-[32px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[48px]">
              {gallery.heading}
            </h2>
          </div>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-white lg:landscape:aspect-auto lg:landscape:h-[640px]">
            <ResponsivePhoto
              src={gallery.featuredImage}
              mobileSrc={gallery.featuredImageMobile}
              alt=""
              sizes="(min-width: 1024px) 1376px, 100vw"
              className="object-contain"
            />
          </div>
        </>
      ) : (
        <div className="relative flex h-[360px] w-full flex-col justify-end overflow-hidden rounded-xl px-5 pb-6 lg:h-[680px] lg:px-16 lg:pb-16">
          <ResponsivePhoto
            src={gallery.featuredImage}
            mobileSrc={gallery.featuredImageMobile}
            alt=""
            sizes="(min-width: 1024px) 1376px, 100vw"
            className="object-cover object-[var(--focus-m)] landscape:object-center"
            style={focusStyle}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.78) 100%)",
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col gap-2 lg:gap-3">
            <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-white">
              {gallery.eyebrow}
            </p>
            <h2 className="text-[32px] font-semibold leading-[1.2] text-white lg:text-[48px]">
              {gallery.heading}
            </h2>
          </div>
        </div>
      )}

      {gallery.photos.length === 0 ? null : portrait ? (
        <div
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8 ${
            gallery.photos.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
          }`}
        >
          {gallery.photos.map((photo, index) => (
            <figure key={`${photo.caption}-${index}`} className="flex flex-col gap-3 lg:gap-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-white ring-1 ring-ivm-n100">
                <Image
                  src={photo.image}
                  alt={photo.caption}
                  fill
                  sizes={
                    gallery.photos.length >= 3
                      ? "(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw"
                      : "(min-width: 1024px) 672px, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover"
                />
              </div>
              <figcaption className="text-[20px] font-semibold leading-[1.2] text-ivm-n900 lg:text-[24px]">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
          {gallery.photos.map((photo, index) => (
            <figure key={`${photo.caption}-${index}`} className="flex flex-col gap-3 lg:flex-1 lg:gap-4">
              <div className="relative h-[220px] w-full overflow-hidden rounded-xl lg:h-[400px]">
                <Image
                  src={photo.image}
                  alt={photo.caption}
                  fill
                  sizes="(min-width: 1024px) 672px, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="text-[24px] font-semibold leading-[1.2] text-ivm-n900">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

function DrivingVideo({
  poster,
  src,
  eyebrow,
  heading,
}: {
  poster: string;
  src: string;
  eyebrow: string;
  heading: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const idle = status === "idle";

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    video.play().catch(() => setStatus("idle"));
  };

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) play();
    else video.pause();
  };

  return (
    <div className="relative flex h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-black lg:h-[680px]">
      <Image
        src={poster}
        alt=""
        fill
        sizes="(min-width: 1024px) 1376px, 100vw"
        className={`object-cover transition-opacity duration-700 ${idle ? "opacity-100" : "opacity-0"}`}
      />

      <video
        ref={videoRef}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${
          idle ? "opacity-0" : "opacity-100"
        }`}
        playsInline
        preload="none"
        onPlay={() => setStatus("playing")}
        onPause={(event) => {
          if (!event.currentTarget.ended) setStatus("paused");
        }}
        onEnded={(event) => {
          event.currentTarget.currentTime = 0;
          setStatus("idle");
        }}
      >
        <source src={src} type="video/mp4" />
      </video>

      <div
        className={`absolute inset-0 bg-black/45 transition-opacity duration-500 ${
          idle ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 flex w-full flex-col items-center justify-center gap-3 px-5 text-center transition-opacity duration-500 lg:gap-4 ${
          idle ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!idle}
      >
        <p className="text-[12px] font-semibold uppercase leading-[15px] tracking-[0.12em] text-white">
          {eyebrow}
        </p>
        <h2 className="text-[24px] font-semibold leading-[1.2] text-white lg:text-[48px]">
          {heading}
        </h2>
        <div className="h-2 w-2.5" aria-hidden="true" />
        <button
          type="button"
          onClick={play}
          aria-label={`Play the film: ${heading}`}
          tabIndex={idle ? 0 : -1}
          className="flex size-16 items-center justify-center rounded-full bg-white transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:size-[88px]"
        >
          <svg
            viewBox="0 0 24 24"
            className="ml-0.5 size-6 lg:size-7"
            fill="none"
            aria-hidden="true"
          >
            <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="#005EB8" />
          </svg>
        </button>
      </div>

      {!idle && (
        <button
          type="button"
          onClick={toggle}
          aria-label={status === "playing" ? "Pause film" : "Resume film"}
          className="absolute bottom-4 right-4 z-10 flex size-10 items-center justify-center rounded-full bg-white/90 text-ivm-n900 transition-transform hover:scale-110 lg:bottom-6 lg:left-6 lg:right-auto"
        >
          {status === "playing" ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
              <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}

/**
 * Cloudinary serves a file as a download (with a tidy file name) when the
 * fl_attachment flag is in its URL. Other hosts get the URL unchanged.
 */
function attachmentUrl(url: string, fileName: string): string {
  const name = fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9-]/gi, "-");
  return url.includes("res.cloudinary.com/") && url.includes("/upload/")
    ? url.replace("/upload/", `/upload/fl_attachment:${name}/`)
    : url;
}

function BrochureButton({ content }: { content: VehicleDetailContent }) {
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");

  const fileName = `${content.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}-brochure.pdf`;

  // An uploaded PDF (Vehicle → Brochure in the admin) is sent as-is.
  const uploadedPdf = content.brochureUrl ? attachmentUrl(content.brochureUrl, fileName) : null;

  const download = async () => {
    if (status === "working") return;
    if (uploadedPdf) {
      const link = document.createElement("a");
      link.href = uploadedPdf;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
    setStatus("working");

    try {
      // Loaded on demand — the PDF tooling is heavy and rarely needed.
      const { buildVehicleBrochurePdf } = await import("@/lib/vehicle-brochure");
      const pdf = await buildVehicleBrochurePdf(content);

      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);

      setStatus("idle");
    } catch (error) {
      console.error("Could not build the brochure PDF:", error);
      setStatus("error");
    }
  };

  const working = status === "working";

  return (
    <div className="flex w-full flex-col items-start gap-2 lg:w-auto">
      <button
        type="button"
        onClick={download}
        disabled={working}
        aria-busy={working}
        title={`Download the ${content.name} brochure`}
        className="flex h-11 w-full items-center justify-center gap-[10px] rounded-[4px] border border-ivm-n200 bg-white px-4 text-[14px] font-semibold leading-[1.4] text-ivm-n900 transition-colors hover:border-ivm-blue hover:text-ivm-blue disabled:cursor-progress disabled:opacity-70 lg:w-auto"
      >
        {working ? (
          <svg
            viewBox="0 0 24 24"
            className="size-[22px] shrink-0 animate-spin"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" stroke="#D9D9D9" strokeWidth="2.5" />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="#005EB8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <Image
            src="/icons/icon-pdf.svg"
            alt=""
            width={22}
            height={22}
            className="size-[22px] shrink-0"
          />
        )}
        {working ? "Preparing brochure…" : content.labels.brochureButton}
      </button>

      {status === "error" && (
        <p role="status" className="text-[12px] leading-[1.4] text-[#B81A1F]">
          Sorry, we couldn&apos;t create the PDF. Please try again.
        </p>
      )}
    </div>
  );
}
