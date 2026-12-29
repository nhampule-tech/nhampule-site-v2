
import Link from "next/link";
import type { ReactNode } from "react";
import {
    ArrowUpRight,
    CheckCircle2,
    Scale,
} from "lucide-react";
import { HeroPrimaryLink } from "@/components/pages/hero-primary-link";

type ServicePageLayoutProps = {
    eyebrow: string;
    title: string;
    highlight?: string;
    sectionMode?: boolean;
    description: string;
    icon?: ReactNode;
    primaryLabel?: string;
    primaryHref?: string;
    secondaryLabel?: string;
    secondaryHref?: string;
    showSecondaryAction?: boolean;
    showSectionLogo?: boolean;
    showHeroActions?: boolean;
    compact?: boolean;
    headingLevel?: "h1" | "h2";
    children: ReactNode;
};

export function ServicePageLayout({
    eyebrow,
    title,
    highlight,
    sectionMode = false,
    description,
    icon,
    primaryLabel = "Marcar consulta",
    primaryHref = "/marcar-consulta",
    secondaryLabel = "Pedir diligência",
    secondaryHref = "/pedido-de-diligencia",
    showSecondaryAction = true,
    showSectionLogo = false,
    showHeroActions = true,
    compact = false,
    headingLevel = "h1",
    children,
}: ServicePageLayoutProps) {
    return (
        <main className={`${sectionMode ? "" : "min-h-screen"} bg-[#F8F8F6] text-[#172B46]`}>
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-[#172B46] text-white">
                <div className="pointer-events-none absolute -right-32 -top-32 z-0 h-[520px] w-[520px] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-16 -top-16 z-0 h-[390px] w-[390px] rounded-full border border-[#B69A62]/30" />
                <div className="pointer-events-none absolute -bottom-48 left-1/3 z-0 h-[420px] w-[420px] rounded-full border border-white/10" />

                <div className={`relative z-10 mx-auto grid max-w-7xl ${compact ? "gap-4 py-5 md:gap-10 md:py-10" : "gap-5 py-7 md:gap-12 md:py-20"} px-6 md:grid-cols-[1.2fr_0.8fr] md:items-center md:px-10`}>
                    <div>
                        {eyebrow.trim() && (
                            <div className="mb-2.5 flex items-center gap-3 md:mb-4">
                                <span className="h-px w-8 bg-[#B69A62] md:w-10" />
                                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D6C29B]">
                                    {eyebrow}
                                </span>
                            </div>
                        )}

                        {headingLevel === "h2" ? (
                            <h2 className="max-w-3xl text-2xl font-light leading-[1.15] tracking-tight sm:text-3xl md:text-5xl">
                                {title}
                                {highlight ? <> <span className="font-semibold text-[#C7AD78]">{highlight}</span></> : null}
                            </h2>
                        ) : (
                            <h1 className="max-w-3xl text-[28px] font-light leading-[1.15] tracking-tight sm:text-4xl md:text-6xl">
                                {title}
                                {highlight ? <> <span className="font-semibold text-[#C7AD78]">{highlight}</span></> : null}
                            </h1>
                        )}

                        {description.trim() && (
                            <p className="mt-2.5 max-w-2xl text-[15px] leading-6 text-white/75 md:mt-5 md:text-lg md:leading-8">
                                {description}
                            </p>
                        )}

                        {showHeroActions && (
                            <div className="hero-actions mt-5 flex flex-wrap gap-3 md:mt-9">
                                <HeroPrimaryLink
                                    href={primaryHref}
                                    className="inline-flex items-center gap-3 bg-[#B69A62] px-5 py-3 text-sm font-semibold text-[#172B46] transition hover:bg-white md:px-6 md:py-4"
                                >
                                    {primaryLabel}
                                    <ArrowUpRight size={17} />
                                </HeroPrimaryLink>

                                {showSecondaryAction && secondaryHref && (
                                    <Link
                                        href={secondaryHref}
                                        className="inline-flex items-center gap-3 border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#B69A62] hover:text-[#C7AD78] md:px-6 md:py-4"
                                    >
                                        {secondaryLabel}
                                        <ArrowUpRight size={17} />
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    <div className={`relative z-10 mx-auto flex w-full ${compact ? "max-w-[96px] md:max-w-[180px]" : "max-w-[116px] md:max-w-[260px]"} flex-col items-center justify-center`}>
                        <div className="relative aspect-square w-full">
                            <div className="absolute inset-0 rounded-full border border-white/10" />
                            <div className="absolute inset-2.5 rounded-full border border-[#B69A62]/40 md:inset-6" />
                            <div className="absolute inset-5 rounded-full border border-white/10 md:inset-11" />
                            <div className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-[#B69A62]/10 blur-2xl md:h-28 md:w-28 md:blur-3xl" />
                            <div className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#B69A62]/60 bg-white/[0.04] text-[#C7AD78] md:h-24 md:w-24 [&_svg]:h-6 [&_svg]:w-6 md:[&_svg]:h-11 md:[&_svg]:w-11">
                                {icon ?? <Scale size={44} strokeWidth={1} />}
                            </div>
                        </div>
                        {showSectionLogo ? (
                            <div className="relative z-20 mt-2 hidden h-7 w-[144px] overflow-hidden md:block">
                                <img
                                    src="/logo2bg.png"
                                    alt="NHAMPULE"
                                    className="pointer-events-none absolute left-1/2 top-1/2 h-auto w-[186%] max-w-none -translate-x-[49.7%] -translate-y-[51.8%]"
                                />
                            </div>
                        ) : (
                            <span className="mt-2 hidden text-[10px] uppercase tracking-[0.3em] text-white/40 md:inline">
                                Nhampule Advocacia
                            </span>
                        )}
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 z-20 h-1 w-1/3 bg-[#B69A62]" />
            </section>

            {/* Conteúdo */}
            {children}

        </main>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-6 max-w-3xl md:mb-8">
            {eyebrow.trim() && (
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#A58A55]">
                    {eyebrow}
                </span>
            )}
            <h2 className="text-3xl font-light leading-tight tracking-tight text-[#172B46] md:text-4xl">
                {title}
            </h2>
            {description && (
                <p className="mt-4 text-base leading-7 text-slate-600 md:leading-8">
                    {description}
                </p>
            )}
        </div>
    );
}

export function ServiceCard({
    number,
    title,
    description,
}: {
    number: string;
    title: string;
    description: string;
}) {
    return (
        <article className="group border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B69A62] hover:shadow-xl hover:shadow-[#172B46]/5">
            <span className="text-sm font-semibold tracking-widest text-[#B69A62]">
                {number}
            </span>
            <h3 className="mt-6 text-xl font-semibold text-[#172B46]">{title}</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">{description}</p>
            <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#172B46]">
                    Nhampule Advocacia
                </span>
                <ArrowUpRight
                    size={18}
                    className="text-[#B69A62] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                />
            </div>
        </article>
    );
}

export function CheckItem({ children }: { children: ReactNode }) {
    return (
        <li className="flex items-start gap-3 text-sm leading-7 text-slate-600">
            <CheckCircle2
                size={18}
                className="mt-1 shrink-0 text-[#B69A62]"
            />
            <span>{children}</span>
        </li>
    );
}
