"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { Btn, EYEBROW } from "./ui";
import { HOME_DEFAULTS, type HomeLink } from "@/lib/home-content";
import { useInView } from "./useInView";

/**
 * "Special offer" card.
 * Figma: desktop 943:458 (card 720 tall) / tablet 958:515 (620) / mobile 957:478 (640).
 * Replaces both the old HottestDealCard (mobile/tablet) and the old desktop-only SpecialOfferCard.
 */

type Props = {
  label?: string;
  title?: string;
  description?: string;
  priceLabel?: string;
  price?: string;
  image?: string;
  primaryButton?: HomeLink;
  secondaryButton?: HomeLink;
};

const DEF = HOME_DEFAULTS.offer;

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export default function SpecialOfferCard({
  label = DEF.label,
  title = DEF.title,
  description = DEF.description,
  priceLabel = DEF.priceLabel,
  price = DEF.price,
  image = DEF.image,
  primaryButton = DEF.primaryButton,
  secondaryButton = DEF.secondaryButton,
}: Props) {
  const { ref, visible } = useInView<HTMLElement>(0.3);

  return (
    <section
      ref={ref}
      data-visible={visible}
      className="mx-auto w-full max-w-[1440px] px-4 pt-4 md:px-6 md:pt-6 lg:px-8 lg:pt-8"
    >
      <div className="relative flex h-[640px] flex-col items-start justify-end gap-3 overflow-hidden bg-ivm-ink px-6 pb-7 text-white md:h-[620px] md:gap-[14px] md:px-0 md:pb-10 md:pl-10 lg:h-[720px] lg:gap-4 lg:pb-16 lg:pl-16">
        <div className="hv-settle absolute inset-0">
          <Image src={image} alt="" fill sizes="(min-width: 1440px) 1376px, 100vw" className="object-cover" />
        </div>

        {/* Mobile: dark from the bottom. Tablet/desktop: dark from the left. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_30%,rgba(0,0,0,0.8)_75%,rgba(0,0,0,0.9)_100%)] md:bg-[linear-gradient(90deg,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0)_70%)] lg:bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0)_55%)]" />

        <p className={`hv-rise relative text-ivm-lime ${EYEBROW}`} style={i(0)}>
          {label}
        </p>
        <h2
          className="hv-rise relative max-w-[310px] text-[24px] font-semibold leading-[1.2] md:max-w-[360px] md:text-[32px] lg:max-w-[440px] lg:text-[48px]"
          style={i(1)}
        >
          {title}
        </h2>
        <p
          className="hv-rise relative max-w-[310px] text-[14px] leading-[1.4] md:max-w-[340px] md:text-[16px] lg:max-w-[480px] lg:text-[20px]"
          style={i(2)}
        >
          {description}
        </p>

        {(priceLabel || price) && (
          <div className="hv-rise relative flex flex-col md:gap-[2px]" style={i(3)}>
            {priceLabel && <p className="text-[12px] leading-[1.4] md:text-[14px] lg:text-[16px]">{priceLabel}</p>}
            {price && (
              <p className="whitespace-nowrap text-[28px] font-semibold leading-[1.2] md:text-[48px] lg:text-[56px] lg:leading-[1.1]">
                {price}
              </p>
            )}
          </div>
        )}

        <div
          className="hv-rise relative flex w-full flex-col gap-[10px] md:w-auto md:flex-row md:gap-3 lg:gap-4"
          style={i(4)}
        >
          <Btn href={primaryButton.href} className="w-full md:w-[180px] lg:w-[200px]">
            {primaryButton.label}
          </Btn>
          <Btn href={secondaryButton.href} variant="secondary" className="w-full md:w-[180px] lg:w-[200px]">
            {secondaryButton.label}
          </Btn>
        </div>
      </div>
    </section>
  );
}