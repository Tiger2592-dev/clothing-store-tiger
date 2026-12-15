import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/store";
import { ArrowRightIcon, HangerIcon } from "./icons";

export default function Hero() {
  const [a, b, c] = brand.hero.images;
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-accent/25 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute right-0 top-40 h-[360px] w-[360px] rounded-full bg-accent/15 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-4 pb-8 pt-10 sm:px-6 md:grid-cols-2 md:pt-16 lg:pb-16">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <HangerIcon width={14} height={14} /> Virtual fitting room inside
          </span>
          <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
            {brand.hero.headline}
          </h1>
          <p className="mt-5 max-w-md text-base text-muted sm:text-lg">{brand.hero.subtext}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={brand.hero.ctaHref}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-on-accent shadow-glow transition hover:brightness-110"
            >
              {brand.hero.cta}
              <ArrowRightIcon className="transition group-hover:translate-x-1" />
            </Link>
            <Link href="/sale" className="inline-flex h-12 items-center rounded-full border border-line px-6 font-semibold text-fg hover:bg-surface">
              View sale
            </Link>
          </div>
        </div>

        <div className="relative mx-auto grid h-[380px] w-full max-w-[560px] grid-cols-2 gap-4 sm:h-[480px]">
          {a && (
            <div className="animate-float relative row-span-2 overflow-hidden rounded-[28px] border border-line shadow-soft">
              <Image src={a} alt="" fill priority sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          )}
          {b && (
            <div className="animate-float relative overflow-hidden rounded-[28px] border border-line shadow-soft" style={{ animationDelay: "-2s" }}>
              <Image src={b} alt="" fill priority sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          )}
          {c && (
            <div className="animate-float relative overflow-hidden rounded-[28px] border border-line shadow-soft" style={{ animationDelay: "-4s" }}>
              <Image src={c} alt="" fill priority sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
