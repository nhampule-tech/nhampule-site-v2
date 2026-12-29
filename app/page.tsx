import HeroSection from "@/components/hero";
import AdvocaciaPage from "@/app/advocacia-e-solicitadoria/page";
import EmpresasBancaPage from "@/app/empresa-e-banca/page";
import SobreNosPage from "@/app/sobre-nos/page";
import NoticiasPage from "@/app/noticias/page";
import ContactosPage from "@/app/contactos/page";
import FAQPage from "@/app/perguntas-frequentes/page";

export const metadata = {
  title: "NHAMPULE | Advocacia e Solicitadoria Jurídica em Maputo",
  description:
    "Escritório em Maputo. Assistência a particulares, empresas e demais instituições públicas e privadas. Consultas presenciais e por videoconferência.",
};

export default function Home() {
  return (
    <div>
      <div id="inicio" className="homepage-section">
        <HeroSection />
      </div>

      <div id="advocacia" className="homepage-section">
        <AdvocaciaPage sectionMode />
      </div>

      <div id="sobre" className="homepage-section">
        <SobreNosPage sectionMode />
      </div>

      <div id="empresas" className="homepage-section">
        <EmpresasBancaPage sectionMode />
      </div>

      <div id="noticias" className="homepage-section">
        <NoticiasPage sectionMode />
      </div>

      <div id="contactos" className="homepage-section">
        <ContactosPage sectionMode />
      </div>

      <div id="faq" className="homepage-section">
        <FAQPage sectionMode />
      </div>
    </div>
  );
}
