"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#0E1E33] text-white md:flex md:min-h-[calc(100vh-4.25rem)] md:items-center">
      {/* Fotografia de fundo à direita no computador, com fusão suave sem linha central */}
      <div className="pointer-events-none hidden md:block md:absolute md:inset-y-0 md:left-[28%] md:right-0">
        <Image
          src="/himself.png"
          alt="Paulino Nhampule — Escritório NHAMPULE"
          fill
          sizes="(max-width: 767px) 0px, 72vw"
          className="object-cover object-[78%_15%]"
          priority
        />
      </div>

      {/* Degradê contínuo azul-escuro à esquerda a desvanecer suavemente como sombra para a direita */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block md:absolute md:inset-0 md:bg-[linear-gradient(to_right,#0E1E33_0%,#0E1E33_30%,rgba(14,30,51,0.95)_39%,rgba(14,30,51,0.78)_49%,rgba(14,30,51,0.48)_60%,rgba(14,30,51,0.18)_70%,rgba(14,30,51,0.03)_79%,transparent_88%)]"
      />

      {/* Coluna de texto — esquerda */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col justify-center bg-[linear-gradient(to_bottom,#0E1E33_0%,#12253E_100%)] px-6 py-12 text-left md:bg-none md:px-10 md:py-16 lg:px-14">
        <div>
          <h1 className="sr-only">
            NHAMPULE — Escritório de Advocacia e Solicitadoria Jurídica
          </h1>
          <Image
            src="/nhampule-logo-white.png"
            alt="NHAMPULE"
            width={346}
            height={368}
            priority
            className="h-auto w-[124px] object-contain select-none md:w-[150px] lg:w-[172px]"
          />
          <p className="mt-4 text-left text-lg font-normal text-[#E6D5B0] md:text-2xl">
            Escritório de Advocacia e Solicitadoria Jurídica
          </p>
        </div>

        <div className="mt-6 max-w-xl space-y-4 text-left text-base leading-relaxed text-white/90 md:mt-8 md:text-[17px]">
          <p>
            Prestamos assistência jurídica a particulares, empresas e demais instituições públicas e privadas em Moçambique.
          </p>
          <p>
            Aconselhamos quem precisa de tomar uma decisão, tratamos de documentos e registos e representamos os nossos clientes na negociação de acordos e em tribunal.
          </p>
        </div>

        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:items-center md:gap-4">
          <Button
            variant="default"
            className="h-12 rounded-xs bg-[#B69A62] px-7 text-base font-semibold text-[#172B46] hover:bg-white"
            render={<Link href="/areas-de-actuacao">Áreas de Actuação</Link>}
            nativeButton={false}
          />
          <Button
            variant="secondary"
            className="h-12 rounded-xs border border-white/45 bg-transparent px-7 text-base font-medium text-white hover:border-[#B69A62] hover:bg-white/10 hover:text-white"
            render={<Link href="/pedido-de-diligencia">Pedir diligência</Link>}
            nativeButton={false}
          />
        </div>
      </div>

      {/* Retrato no telemóvel — separado abaixo do texto, com transição suave */}
      <div className="relative aspect-[4/4.3] w-full overflow-hidden md:hidden">
        <Image
          src="/himself.png"
          alt="Paulino Nhampule — Escritório NHAMPULE"
          fill
          sizes="(max-width: 767px) 100vw, 0px"
          className="object-cover object-top"
          priority
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#12253E] to-transparent"
        />
      </div>
    </section>
  );
}
