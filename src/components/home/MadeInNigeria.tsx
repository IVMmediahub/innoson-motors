"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { Btn, EYEBROW } from "./ui";
import { HOME_DEFAULTS, type HomeContent, type HomeStat } from "@/lib/home-content";
import { useInView } from "./useInView";

/**
 * "Built in Nnewi, for Africa."
 * Figma: desktop 948:452 / tablet 958:715 / mobile 957:678.
 *
 * The numbers are odometers: each digit is a vertical strip (0-9, then 0..digit) that rolls up
 * when the section scrolls into view. Strip length, delays and durations come from the Figma
 * motion data (columns start 120 ms apart and run 1.6s + 150 ms per column).
 */

function Digit({ digit, col, base }: { digit: number; col: number; base: number }) {
  // 0..9 then 0..digit  ->  target index is 10 + digit, same as the Figma strips
  const items = Array.from({ length: 11 + digit }, (_, k) => k % 10);
  return (
    <span className="relative block h-[1.2em] w-[0.6em] overflow-hidden" aria-hidden>
      <span
        className="hv-strip flex flex-col items-center"
        style={
          {
            "--t": 10 + digit,
            "--dl": `${(base + col * 0.12).toFixed(2)}s`,
            "--du": `${(1.6 + col * 0.15).toFixed(2)}s`,
          } as CSSProperties
        }
      >
        {items.map((n, k) => (
          <span key={k} className="block h-[1.2em] leading-[1.2em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

function Counter({ value, base, plus = false }: { value: string; base: number; plus?: boolean }) {
  return (
    <span
      className="flex text-[24px] font-semibold leading-[1.2] text-ivm-ink md:text-[32px]"
      role="img"
      aria-label={`${value}${plus ? "+" : ""}`}
    >
      {value.split("").map((d, col) => (
        <Digit key={col} digit={Number(d)} col={col} base={base} />
      ))}
      {plus && (
        <span className="hv-plus" aria-hidden>
          +
        </span>
      )}
    </span>
  );
}

const LABEL = "text-[12px] leading-[1.4] text-ivm-muted md:text-[14px]";

/** "2007" / "7+" roll up as odometers; anything else ("CNG") is plain text. */
function Stat({ stat, index }: { stat: HomeStat; index: number }) {
  const m = /^(\d+)(\+?)$/.exec(stat.value.trim());
  return (
    <div className="flex min-w-0 flex-col gap-[2px] md:gap-1">
      {m ? (
        <Counter value={m[1]} plus={Boolean(m[2])} base={0.4 + index * 0.05} />
      ) : (
        <p className="text-[24px] font-semibold leading-[1.2] text-ivm-ink md:text-[32px]">{stat.value}</p>
      )}
      <p className={LABEL}>
        {stat.shortLabel ? (
          <>
            <span className="hidden lg:inline">{stat.label}</span>
            <span className="lg:hidden">{stat.shortLabel}</span>
          </>
        ) : (
          stat.label
        )}
      </p>
    </div>
  );
}

const DEF = HOME_DEFAULTS.madeInNigeria;

export default function MadeInNigeria({
  eyebrow = DEF.eyebrow,
  heading = DEF.heading,
  text = DEF.text,
  image = DEF.image,
  imageAlt = DEF.imageAlt,
  stats = DEF.stats,
  button = DEF.button,
}: Partial<Omit<HomeContent["madeInNigeria"], "show">>) {
  const { ref, visible } = useInView<HTMLElement>(0.3);

  return (
    <section
      ref={ref}
      data-visible={visible}
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pt-[72px] md:px-6 md:pt-24 lg:flex-row lg:gap-0 lg:px-8 lg:pt-28"
    >
      <div className="relative h-[260px] w-full overflow-hidden md:h-[400px] lg:h-[720px] lg:w-[49.4%] lg:shrink-0">
        <div className="hv-settle absolute inset-0">
          <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
        </div>
      </div>

      {/* Tablet has an extra 4px spacer under the photo */}
      <div className="hidden h-1 md:block lg:hidden" aria-hidden />

      <div className="flex min-w-0 flex-col items-start gap-5 lg:flex-1 lg:justify-center lg:gap-6 lg:pl-12 lg:pr-8 xl:pl-20">
        <p className={`hv-rise text-ivm-blue ${EYEBROW}`}>{eyebrow}</p>
        <h2
          className="hv-rise text-[24px] font-semibold leading-[1.2] text-ivm-ink md:max-w-[720px] md:text-[32px] lg:max-w-[528px] lg:text-[48px]"
          style={{ "--i": 1 } as CSSProperties}
        >
          {heading}
        </h2>
        <p
          className="hv-rise text-[14px] leading-[1.4] text-ivm-muted md:max-w-[600px] md:text-[20px] lg:max-w-[528px]"
          style={{ "--i": 2 } as CSSProperties}
        >
          {text}
        </p>

        <div className="grid w-full grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-4 lg:max-w-[528px] lg:grid-cols-2 lg:gap-6">
          {stats.map((stat, idx) => (
            <Stat key={`${stat.value}-${idx}`} stat={stat} index={idx} />
          ))}
        </div>

        <Btn href={button.href} className="w-full md:w-[200px] lg:w-[264px]">
          {button.label}
        </Btn>
      </div>
    </section>
  );
}