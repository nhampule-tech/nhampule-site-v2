"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

type HeroPrimaryLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

export function HeroPrimaryLink({ href, className, children }: HeroPrimaryLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!href.startsWith("#")) return;
    const targetId = href.slice(1);
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} onClick={handleClick} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
