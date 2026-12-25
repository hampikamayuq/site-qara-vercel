import { type ReactNode } from "react";
import Link from "next/link";
import { appointmentHrefForPath, appointmentLinks, clinicContact, whatsappHref } from "./clinic-links";

export const clinicMapsUrl = clinicContact.mapsUrl;

type HeaderConversionContext = "home" | "specialty" | "profile" | "blog" | "article" | "international" | "not_found";

// Na home, âncoras da própria página viram "#secao" num <a> nativo: com query
// de anúncio na URL (?gclid=...), o <Link href="/#secao"> troca o hash mas não rola.
function SectionLink({ onHome, href, children }: { onHome: boolean; href: string; children: ReactNode }) {
  return onHome && href.startsWith("/#") ? <a href={href.slice(1)}>{children}</a> : <Link href={href}>{children}</Link>;
}

export function Header({ current, conversionContext }: { current?: string; conversionContext?: HeaderConversionContext } = {}) {
  const cur = (href: string) => { const h = href.split("#")[0]; return h && h !== "/" && h === current ? "page" as const : undefined; };
  const booking = current === "/en"
    ? { label: "Book on WhatsApp", short: "Book", aria: "Book on WhatsApp (opens in a new tab)" }
    : { label: "Agendar pelo WhatsApp", short: "Agendar", aria: "Agendar pelo WhatsApp (abre em nova aba)" };
  const locale = current === "/en" ? "en" : current === "/es" ? "es" : "pt-BR";
  const context = conversionContext ?? (current === "/en" || current === "/es" ? "international" : current === "/blog" ? "blog" : current && current !== "/" ? "specialty" : "home");
  const language = (target: "pt-BR" | "en" | "es", placement: "header" | "mobile_menu") => target === locale ? { "aria-current": "page" as const } : { "data-conversion-event": "language_change", "data-conversion-placement": placement, "data-conversion-context": context, "data-conversion-locale": locale, "data-conversion-to-locale": target };
  const specialties: readonly { label: string; href: string; text: string; children?: readonly [string, string][] }[] = [
    { label: "Dermatologia clínica", href: "/dermatologia-clinica", text: "Acne, rosácea, manchas e pintas", children: [
      ["Acne", "/acne"],
      ["Rosácea", "/rosacea"],
      ["Melasma", "/melasma"],
      ["Avaliação de pintas", "/avaliacao-de-pintas"],
      ["Dermatologia da gestante", "/dermatologia-da-gestante"],
      ["Dermatologia geriátrica", "/dermatologia-geriatrica"],
    ] },
    { label: "Cirurgia dermatológica", href: "/cirurgia-dermatologica", text: "Biópsias, lesões e reconstruções", children: [
      ["Câncer da pele", "/cancer-de-pele"],
      ["Cirurgia com controle de margens", "/cirurgia-controle-de-margens"],
      ["Biópsia", "/biopsia"],
    ] },
    { label: "Cabelos e couro cabeludo", href: "/cabelo", text: "Queda, alopecias e transplante", children: [
      ["Queda de cabelo", "/queda-de-cabelo"],
      ["Transplante capilar", "/transplante-capilar"],
    ] },
    { label: "Doenças das unhas", href: "/unhas", text: "Micose, inflamações e cirurgia ungueal", children: [
      ["Micose de unha", "/micose-de-unha"],
      ["Unha encravada", "/unha-encravada"],
    ] },
    { label: "Doenças inflamatórias", href: "/doencas-inflamatorias", text: "Psoríase, dermatite e hidradenite", children: [
      ["Psoríase", "/psoriase"],
      ["Dermatite atópica", "/dermatite-atopica"],
      ["Hidradenite supurativa", "/hidradenite"],
      ["Vitiligo", "/vitiligo"],
    ] },
    { label: "Dermatopediatria", href: "/dermatopediatria", text: "Pele de bebês, crianças e adolescentes" },
    { label: "Dermatologia estética", href: "/dermatologia-estetica", text: "Pele, cicatrizes e envelhecimento", children: [
      ["Toxina botulínica", "/toxina-botulinica"],
      ["Preenchimento facial", "/preenchimento"],
      ["Cicatrizes de acne", "/cicatrizes-de-acne"],
      ["Blefaroplastia", "/blefaroplastia"],
    ] },
  ];
  const needs = [
    ["Acne, rosácea e manchas", "/dermatologia-clinica"],
    ["Pintas e câncer da pele", "/blog/cancer-da-pele-sinais-de-alerta"],
    ["Queda de cabelo", "/cabelo"],
    ["Alterações das unhas", "/unhas"],
    ["Psoríase e dermatite", "/doencas-inflamatorias"],
  ] as const;
  const clinic = [["Corpo clínico", "/#especialistas"], ["A Clínica QARA", "/#clinica"], ["Como funciona a consulta", "/#jornada"], ["Localização e contato", "/#contato"], ["Conteúdo médico", "/blog"]] as const;
  return (
    <header className="site-header">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <div className="shell header-inner">
        <Link className="wordmark" href="/" aria-label="QARA clínica dermatológica, início">QARA<span>clínica dermatológica</span></Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <details className="mega-menu">
            <summary>Especialidades <span aria-hidden="true">⌄</span></summary>
            <div className="mega-panel">
              <div className="mega-guide"><p>Comece pela sua necessidade.</p><span>Se ainda não sabe qual especialista procurar, nossa equipe pode orientar.</span><a href={whatsappHref(locale === "en" ? "Hello! Could you help me choose the right specialist?" : "Olá, ainda não sei qual especialista procurar. Podem me orientar?")} target="_blank" rel="noopener noreferrer" data-conversion-event="whatsapp_click" data-conversion-placement="header" data-conversion-variant="guidance">{locale === "en" ? "Ask for guidance" : "Pedir orientação"} →</a></div>
              <div className="mega-group mega-specialties"><strong>Especialidades</strong><div className="mega-cols">{specialties.map(s=><div className="mega-item" key={s.href}><Link href={s.href} aria-current={cur(s.href)}><span>{s.label}</span><small>{s.text}</small></Link>{s.children&&<div className="mega-sub">{s.children.map(([label,href])=><Link href={href} aria-current={cur(href)} key={href}>{label}</Link>)}</div>}</div>)}</div></div>
              <div className="mega-stack">
                <div className="mega-group"><strong>Queixas frequentes</strong>{needs.map(([label,href])=><Link href={href} key={label}>{label}<span aria-hidden="true">→</span></Link>)}</div>
                <div className="mega-group"><strong>Clínica e conteúdo</strong>{clinic.map(([label,href])=><SectionLink onHome={current === "/"} href={href} key={label}>{label}<span aria-hidden="true">→</span></SectionLink>)}</div>
              </div>
            </div>
          </details>
          <SectionLink onHome={current === "/"} href="/#especialistas">Equipe</SectionLink><SectionLink onHome={current === "/"} href="/#clinica">Clínica</SectionLink><Link href="/blog" aria-current={cur("/blog")}>Conteúdo</Link>
          <div className="language-switcher" aria-label="Idiomas" role="group"><Link className="lang-link" href="/" lang="pt-BR" {...language("pt-BR", "header")}>PT</Link><Link className="lang-link" href="/en" lang="en" {...language("en", "header")}>EN</Link><Link className="lang-link" href="/es" lang="es" {...language("es", "header")}>ES</Link></div>
        </nav>
        <a className="header-cta" href={appointmentHrefForPath(current)} target="_blank" rel="noopener noreferrer" aria-label={booking.aria} data-conversion-event="whatsapp_click" data-conversion-placement="header" data-conversion-variant="schedule"><span className="cta-full">{booking.label}</span><span className="cta-short">{booking.short}</span></a>
        <details className="mobile-menu">
          <summary aria-label="Abrir menu de navegação"><span>Menu</span><i aria-hidden="true" /></summary>
          <nav aria-label="Navegação móvel">
            <details className="mobile-menu-group"><summary>Especialidades</summary><div>{specialties.map(s=>s.children?<details className="mobile-sub-group" key={s.href}><summary>{s.label}</summary><div><Link className="mobile-sub" href={s.href} aria-current={cur(s.href)} aria-label={`Visão geral de ${s.label}`}>Visão geral</Link>{s.children.map(([label,href])=><Link className="mobile-sub" href={href} aria-current={cur(href)} key={href}>{label}</Link>)}</div></details>:<Link href={s.href} aria-current={cur(s.href)} key={s.href}>{s.label}</Link>)}</div></details>
            <details className="mobile-menu-group"><summary>Encontre seu cuidado</summary><div>{needs.map(([label,href])=><Link href={href} key={label}>{label}</Link>)}</div></details>
            {clinic.map(([label,href])=><SectionLink onHome={current === "/"} href={href} key={label}>{label}</SectionLink>)}
            <Link href="/" lang="pt-BR" {...language("pt-BR", "mobile_menu")}>PT</Link>
            <Link href="/en" lang="en" {...language("en", "mobile_menu")}>English</Link>
            <Link href="/es" lang="es" {...language("es", "mobile_menu")}>Español</Link>
            <a className="mobile-menu-cta" href={appointmentHrefForPath(current)} target="_blank" rel="noopener noreferrer" aria-label={booking.aria} data-conversion-event="whatsapp_click" data-conversion-placement="mobile_menu" data-conversion-variant="schedule">{booking.label}</a>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function Footer({ whatsappUrl = clinicContact.whatsappUrl }: { whatsappUrl?: string } = {}) {
  return (
    <footer className="site-footer" id="contato">
      <div className="shell footer-grid">
        <div className="footer-brand"><div className="wordmark inverse">QARA<span>clínica dermatológica</span></div><p>Ciência, precisão e cuidado humano em cada etapa do cuidado dermatológico.</p><nav aria-label="Links institucionais"><Link href="/blog">Conteúdo médico</Link><Link href="/equipe">Equipe médica</Link><Link href="/en" lang="en">English</Link><Link href="/es" lang="es">Español</Link></nav></div>
        <div className="footer-column"><strong>Especialidades</strong><nav aria-label="Especialidades"><Link href="/dermatologia-clinica">Dermatologia clínica</Link><Link href="/cirurgia-dermatologica">Cirurgia dermatológica</Link><Link href="/cabelo">Cabelos e couro cabeludo</Link><Link href="/unhas">Doenças das unhas</Link><Link href="/doencas-inflamatorias">Doenças inflamatórias</Link><Link href="/dermatopediatria">Dermatopediatria</Link><Link href="/dermatologia-estetica">Dermatologia estética</Link></nav></div>
        <div className="footer-column footer-hours"><strong>Horário de atendimento</strong><dl><div><dt>Segunda-feira</dt><dd>08:00–21:00</dd></div><div><dt>Terça-feira</dt><dd>08:00–21:00</dd></div><div><dt>Quarta-feira</dt><dd>08:00–21:00</dd></div><div><dt>Quinta-feira</dt><dd>08:00–21:00</dd></div><div><dt>Sexta-feira</dt><dd>08:00–21:00</dd></div><div><dt>Sábado</dt><dd>08:00–13:00</dd></div></dl><p>Atendimento com hora marcada.</p></div>
        <div className="footer-column"><strong>Contato</strong><address><a href={clinicContact.mapsUrl} target="_blank" rel="noopener noreferrer" data-conversion-event="maps_click" data-conversion-placement="footer" data-conversion-variant="maps">Rua Santa Clara, 50 · salas 521/522<br />Copacabana · Rio de Janeiro<br />CEP 22041-012</a><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" data-conversion-event="whatsapp_click" data-conversion-placement="footer" data-conversion-variant="whatsapp">WhatsApp: (21) 99218-9718</a><a href={clinicContact.telephoneHref} data-conversion-event="phone_click" data-conversion-placement="footer" data-conversion-variant="phone">Ligar: (21) 99218-9718</a><a href={clinicContact.emailHref}>{clinicContact.email}</a></address><a className="footer-social" href={clinicContact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram da Clínica QARA: @qaraclinica"><span aria-hidden="true">◎</span>@qaraclinica</a></div>
        <div className="footer-column footer-registration"><strong>Registro</strong><p>Clínica QARA<br />CNPJ 44.697.695/0001-88<br />CRM 1285041-RJ</p><p><b>Diretor técnico</b><br />Dr. Miguel Ceccarelli<br />CRM-RJ 1092456<br />RQE 34414 · Dermatologia</p></div>
      </div>
    </footer>
  );
}


export function SectionHeading({ eyebrow, title, text }: { eyebrow?: string; title: string; text: string }) {
  return (
    <div className="section-heading">
      <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>
      <p>{text}</p>
    </div>
  );
}

export function CtaBand({ whatsappUrl = appointmentLinks.home }: { whatsappUrl?: string } = {}) {
  return (
    <section className="cta-band" id="agendar">
      <div className="shell cta-inner">
        <div><p className="eyebrow">Agende sua avaliação</p><h2>Conte o que precisa. Nossa equipe indica o especialista adequado e apresenta os horários disponíveis.</h2></div>
        <div><div className="actions"><a className="button button-light" href={whatsappUrl} target="_blank" rel="noopener noreferrer" data-conversion-event="whatsapp_click" data-conversion-placement="cta_band" data-conversion-variant="schedule">Consultar horários no WhatsApp</a><a className="button button-outline-light" href="#contato">Ver endereço da clínica</a></div><p className="cta-note">Atendimento de seg. a sex., 8h–21h, e sáb., 8h–13h, sempre com hora marcada.</p></div>
      </div>
    </section>
  );
}

export function Breadcrumb({ children, trail }: { children: ReactNode; trail?: [string, string][] }) {
  const ld = trail && {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Início", "/"] as [string, string], ...trail].map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, ...(url ? { item: `https://clinicaqara.com.br${url}` } : {}) })),
  };
  return <div className="breadcrumb shell">{ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}<Link href="/">Início</Link><span>/</span>{children}</div>;
}

export const portraitSrcSet: Record<string, string> = {
  "/images/dr-diego.webp": "/images/dr-diego-640.webp 640w, /images/dr-diego-1024.webp 1024w, /images/dr-diego.webp 1351w",
  "/images/dra-manuela.webp": "/images/dra-manuela-640.webp 640w, /images/dra-manuela.webp 852w",
  "/images/dr-fabricio-de-andrade.webp": "/images/dr-fabricio-de-andrade-640.webp 640w, /images/dr-fabricio-de-andrade.webp 1023w",
};
