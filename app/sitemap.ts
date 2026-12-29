import type { MetadataRoute } from "next";

const BASE_URL = "https://nhampule.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-26");
  const routes = [
    "",
    "/perfil-paulino-nhampule",
    "/areas-de-actuacao",
    "/servicos-de-solicitadoria",
    "/noticias",
    "/artigos/nome-comercial-e-marca",
    "/biblioteca-e-fontes",
    "/contacto",
    "/marcar-consulta",
    "/pedido-de-diligencia",
    "/pedido-institucional",
    "/politica-de-privacidade",
    "/aviso-legal",
    "/termos-e-condicoes",
    "/politica-de-cookies",
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/noticias" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
