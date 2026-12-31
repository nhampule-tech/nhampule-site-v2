export type SocialPlatformId = "linkedin" | "facebook" | "instagram";

export interface SocialLinkItem {
  id: SocialPlatformId;
  label: string;
  href: string;
  ariaLabel: string;
}

/**
 * Ligações institucionais centralizadas das redes sociais da NHAMPULE.
 * Para actualizar qualquer endereço antes do lançamento oficial, basta editar este ficheiro.
 */
export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/nampule-advocacia-e-solicitadoria-jur%C3%ADdica/",
    ariaLabel: "NHAMPULE no LinkedIn (abre numa nova janela)",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/nhampule.advogado/",
    ariaLabel: "NHAMPULE no Facebook (abre numa nova janela)",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/nhampule.advogado/",
    ariaLabel: "NHAMPULE no Instagram (abre numa nova janela)",
  },
];
