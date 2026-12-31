"use client"
import Link from "next/link";
import {
    ArrowUpRight,
    Clock3,
    FileCheck,
    FileText,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Scale,
    ShieldCheck,
    Cookie,
    BriefcaseBusiness,
} from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { SOCIAL_LINKS, type SocialPlatformId } from "@/lib/social-links";

function SocialIcon({ id }: { id: SocialPlatformId }) {
    if (id === "linkedin") {
        return (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
        );
    }
    if (id === "facebook") {
        return (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
    );
}

const navigationLinks = [
    { label: "Solicitadoria", href: "/servicos-de-solicitadoria" },
    { label: "Contactos", href: "/contacto" },
    { label: "Perguntas frequentes", href: "/#faq" },
];

const serviceLinks = [
    { label: "Marcar consulta", href: "/marcar-consulta" },
    { label: "Pedido de diligência", href: "/pedido-de-diligencia" },
    { label: "Pedido institucional", href: "/pedido-institucional" },
];

const legalLinks = [
    {
        label: "Política de Privacidade",
        href: "/politica-de-privacidade",
        icon: ShieldCheck,
    },
    {
        label: "Aviso Legal",
        href: "/aviso-legal",
        icon: Scale,
    },
    {
        label: "Termos e Condições",
        href: "/termos-e-condicoes",
        icon: FileCheck,
    },
    {
        label: "Política de Cookies",
        href: "/politica-de-cookies",
        icon: Cookie,
    },
];

const contacts = [
    {
        icon: Phone,
        label: "",
        value: "+258 84 448 6666",
        href: "tel:+258844486666",
    },
    {
        icon: MessageCircle,
        label: "",
        value: "WhatsApp Business",
        href: "https://wa.me/258844486666?text=Ol%C3%A1%2C%20gostaria%20de%20contactar%20o%20escrit%C3%B3rio%20NHAMPULE.",
    },
    {
        icon: Mail,
        label: "",
        value: "geral@nhampule.com",
        href: "mailto:geral@nhampule.com",
    },
    {
        icon: Mail,
        label: "",
        value: "consultas@nhampule.com",
        href: "mailto:consultas@nhampule.com",
    },
    {
        icon: MapPin,
        label: "",
        value: "Maputo, Moçambique",
        href: undefined,
    },
    {
        icon: Clock3,
        label: "",
        value: "De segunda a sexta-feira",
        href: undefined,
    },
];

export function Footer() {

    const [currentYear, setCurrentYear] = useState<number | null>(null);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrentYear(new Date().getFullYear());
    }, []);

    return (
        <footer className="bg-[#172B46] text-white">
            {/* Main footer */}
            <div className="px-4 lg:px-10 py-12 lg:py-16">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-12 lg:gap-8">

                    {/* Institutional identity */}
                    <div className="lg:col-span-4">
                        <Link href="/" className="inline-flex flex-col gap-2">
                            <Image
                                src={"/nhampule-logo-white.png"}
                                width={346}
                                height={368}
                                alt="Nhampule Advocacia"
                                priority
                                quality={100}
                                className="h-auto w-24 sm:w-28 lg:w-32 object-contain transition-all duration-300"
                            />
                            <div className="space-y-0.5 text-sm font-normal leading-snug text-slate-300">
                                <span className="block max-w-sm">
                                    Escritório de Advocacia e Solicitadoria Jurídica
                                </span>
                                <span className="block max-w-sm">
                                    Paulino Nhampule, Advogado
                                </span>
                                <span className="block max-w-sm">
                                    Ordem dos Advogados de Moçambique, carteira profissional n.º 1468
                                </span>
                            </div>
                        </Link>
                        <div className="mt-5 flex items-center gap-3" aria-label="Redes sociais institucionais">
                            {SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.id}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.ariaLabel}
                                    title={social.label}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 text-white transition-colors duration-200 hover:border-[#C6A96C] hover:text-[#C6A96C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A96C]"
                                >
                                    <SocialIcon id={social.id} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="lg:col-span-2">
                        <ul className="space-y-2.5">
                            {navigationLinks.map((link) => (
                                <li key={`${link.label}-${link.href}`}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-slate-300 transition-colors hover:text-[#C6A96C]"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Services */}
                    <div className="lg:col-span-3">
                        <ul className="space-y-2.5">
                            {serviceLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-slate-300 transition-colors hover:text-[#C6A96C]"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contacts */}
                    <div className="lg:col-span-3">
                        <h3 className="mb-3 text-sm uppercase font-semibold text-white">
                            Atendimento
                        </h3>

                        <ul className="space-y-2.5">
                            {contacts.map((contact) => {
                                return (
                                    <li key={`${contact.value}-${contact.href ?? "text"}`} className="flex gap-3">
                                        <div>
                                            {contact.label && (
                                                <p className="text-sm text-slate-400">
                                                    {contact.label}
                                                </p>
                                            )}

                                            {contact.href ? (
                                                <a
                                                    href={contact.href}
                                                    className="block text-sm text-slate-200 transition-colors hover:text-[#C6A96C]"
                                                >
                                                    {contact.value}
                                                </a>
                                            ) : (
                                                <p className="text-sm text-slate-200">
                                                    {contact.value}
                                                </p>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                {/* Legal information */}
                <div className="mt-10 lg:mt-12 border-t border-white/10 pt-8">
                    <div className="mb-5 flex items-center gap-2">
                        <FileText strokeWidth={0.9} className="h-6 w-6 text-[#B69A62]" />
                        <h3 className="text-sm uppercase font-semibold">
                            Informação legal
                        </h3>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8">
                        {legalLinks.map((link) => {
                            const Icon = link.icon;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-[#C6A96C]"
                                >
                                    {/* <Icon className="h-4 w-4 text-[#B69A62]" /> */}
                                    {link.label}
                                    <ArrowUpRight className="h-3 w-3 opacity-50" />
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Institutional disclaimer */}
                <div className="hidden mt-8 rounded-lg border border-white/10 bg-white p-5">
                    <p className="text-sm text-[#B69A62]">
                        A informação disponibilizada neste website tem natureza
                        meramente informativa e não constitui, por si só,
                        aconselhamento jurídico. A análise de cada situação
                        depende das respectivas circunstâncias concretas e do
                        enquadramento legal aplicável.
                    </p>
                </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 pb-20 pt-6 text-center sm:flex-row sm:pb-6 sm:pr-24 sm:text-left lg:px-8 lg:pr-24">
                    <p className="text-sm text-slate-400">
                        © NHAMPULE.
                        Todos os direitos reservados.
                    </p>

                    <p className="text-sm text-slate-400">
                        Maputo, Moçambique
                    </p>
                </div>
            </div>
        </footer>
    );
}
