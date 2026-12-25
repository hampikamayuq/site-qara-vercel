import type { ReactNode } from "react";
/* eslint-disable @next/next/no-img-element */
import { Breadcrumb, CtaBand, Footer, Header, portraitSrcSet } from "./ui";
import { appointmentHrefForPath } from "./clinic-links";
import { ROUTE_UPDATED } from "./route-dates";
import { formatPtDate, specialtySources } from "./specialty-sources";

export type Specialty = { eyebrow:string; title:string; lead:string; introTitle:string; intro:string[]; topics:[string,string][]; process:[string,string][]; doctor:string; credential:string; doctorText:string; doctorImage:string; heroImage?:string; heroImageAlt?:string; faq:[string,string][]; related:[string,string][]; team?:[doctor:string, credential:string, doctorImage:string, reason:string][] };

const introSectionLabels = ["Entenda a condição", "Quando procurar avaliação", "Como conduzimos o cuidado"];

function slugifyDoctor(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\./g, "").replace(/\s+/g, "-");
}

export function SpecialtyTemplate({data, path, feature, children}:{data:Specialty; path?:string; feature?:ReactNode; children?:ReactNode}) {
  const specialty = path?.replace(/^\//, "");
  const appointmentHref = appointmentHrefForPath(path);
  const heroImage = data.heroImage ?? data.doctorImage;
  const heroSrcSet = data.heroImage
    ? `${data.heroImage.replace(/\.webp$/, "-640.webp")} 640w, ${data.heroImage} 1122w`
    : portraitSrcSet[data.doctorImage];
  // Fonte do hero no celular. A foto cobre a tela inteira sob o scrim escuro, então
  // 828px bastam: sem este teto, telas 2x ou mais baixavam o arquivo de 1122px
  // (100 a 180KB) como imagem LCP.
  const heroMobileSrcSet = data.heroImage
    ? `${data.heroImage.replace(/\.webp$/, "-640.webp")} 640w, ${data.heroImage.replace(/\.webp$/, "-828.webp")} 828w`
    : undefined;
  // A mesma foto reaparece logo abaixo, na seção de introdução. No celular o
  // `sizes` declara 62vw em vez da largura real (~93vw) de propósito: assim telas
  // de 2x a 3x escolhem o mesmo arquivo de 828px que o hero já baixou, em vez de
  // buscar o de 1122px. A densidade efetiva continua perto de 2x.
  const storySrcSet = data.heroImage
    ? `${data.heroImage.replace(/\.webp$/, "-640.webp")} 640w, ${data.heroImage.replace(/\.webp$/, "-828.webp")} 828w, ${data.heroImage} 1122w`
    : undefined;
  const heroBackgroundImage = data.heroImage?.replace(/\.webp$/, "-hero.webp");
  const heroBackgroundSrcSet = heroBackgroundImage
    ? `${heroBackgroundImage.replace(/\.webp$/, "-1024.webp")} 1024w, ${heroBackgroundImage} 1672w`
    : undefined;
  const sources = specialty ? specialtySources[specialty] : undefined;
  const updated = path ? ROUTE_UPDATED[path] : undefined;
  const schema = path ? {
    "@context":"https://schema.org","@type":"MedicalWebPage",
    name:data.title,description:data.lead,inLanguage:"pt-BR",...(updated&&{dateModified:updated}),...(sources&&{citation:sources.map(([,u])=>u)}),
    url:`https://clinicaqara.com.br${path}`,mainEntityOfPage:`https://clinicaqara.com.br${path}`,
    about:{"@type":"MedicalSpecialty",name:data.eyebrow},
    author:{"@type":"Physician",name:data.doctor,medicalSpecialty:data.doctor==="Dr. Fabrício de Andrade"?["Dermatology","Pediatrics"]:"Dermatology",identifier:data.credential.split(" · "),worksFor:{"@type":"MedicalClinic",name:"Clínica QARA",url:"https://clinicaqara.com.br"}},
  } : null;
  const faqSchema = path ? {
    "@context":"https://schema.org","@type":"FAQPage",
    mainEntity:data.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})),
  } : null;
  const heroCopy = <div className={data.heroImage ? "specialty-photo-hero-copy" : undefined}><p className="kicker">{data.eyebrow}</p><h1>{data.title}</h1><p className="lead">{data.lead}</p><div className="actions"><a className="button craft-primary" href={appointmentHref} data-conversion-event="whatsapp_click" data-conversion-placement="hero" data-conversion-variant="schedule" data-conversion-context="specialty" data-conversion-specialty={specialty}>Consultar horários</a><a className="quiet-link" href="#atendimentos">Ver condições atendidas ↓</a></div></div>;
  return <>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>}{faqSchema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>}<Header current={path}/><main id="conteudo">
  {data.heroImage && heroBackgroundImage ? <section className="specialty-hero specialty-photo-hero" data-conversion-event="specialty_view" data-conversion-placement="hero" data-conversion-context="specialty" data-conversion-specialty={specialty}><picture className="specialty-photo-hero-media"><source media="(max-width: 620px)" srcSet={heroMobileSrcSet} sizes="100vw"/><source srcSet={heroBackgroundSrcSet}/><img src={heroBackgroundImage} width={1672} height={941} fetchPriority="high" alt="" aria-hidden="true"/></picture><Breadcrumb trail={[[data.eyebrow, ""]]}>{data.eyebrow}</Breadcrumb><div className="shell specialty-photo-hero-grid">{heroCopy}</div></section> : <section className="specialty-hero" data-conversion-event="specialty_view" data-conversion-placement="hero" data-conversion-context="specialty" data-conversion-specialty={specialty}><Breadcrumb trail={[[data.eyebrow, ""]]}>{data.eyebrow}</Breadcrumb><div className="shell specialty-hero-grid">{heroCopy}<div className={`specialty-portrait portrait-${data.doctor.split(" ")[1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`}><img src={heroImage} srcSet={heroSrcSet} sizes={heroSrcSet && "(max-width: 900px) 100vw, 45vw"} width={1122} height={1402} fetchPriority="high" alt={`${data.doctor}, dermatologista da Clínica QARA`}/></div></div></section>}
  {data.heroImage ? <section className="section shell specialty-story"><header className="specialty-story-heading"><h2>{data.introTitle}</h2></header><figure className="specialty-story-visual"><div><img src={data.heroImage} srcSet={storySrcSet} sizes="(max-width: 620px) 62vw, (max-width: 900px) calc(100vw - 60px), 42vw" width={1122} height={1402} loading="lazy" decoding="async" alt={data.heroImageAlt}/></div><figcaption><span>Imagem ilustrativa</span><p>Representação de uma consulta dermatológica. A avaliação e a conduta são individualizadas.</p></figcaption></figure><div className="specialty-story-copy">{data.intro.map((paragraph,index)=><section key={paragraph}><h3>{introSectionLabels[index] ?? "Informação importante"}</h3><p>{paragraph}</p></section>)}</div></section> : <section className="section shell intro-split"><div><h2>{data.introTitle}</h2></div><div>{data.intro.map(p=><p key={p}>{p}</p>)}</div></section>}
  {feature}
  <section className="specialty-soft" id="atendimentos"><div className="shell section"><div className="editorial-heading"><div><h2>Condições atendidas nesta especialidade.</h2></div><p>Exames e tratamentos são indicados somente após a consulta e variam conforme o diagnóstico, a saúde e os objetivos de cada paciente.</p></div><div className="procedure-list">{data.topics.map(([t,p])=><article key={t}><div><h3>{t}</h3><p>{p}</p></div></article>)}</div></div></section>
  <section className="section shell care-process"><div><h2>Da queixa ao plano de tratamento.</h2></div><ol>{data.process.map(([t,p],i)=><li key={t}><b>{String(i+1).padStart(2,"0")}</b><div><h3>{t}</h3><p>{p}</p></div></li>)}</ol></section>
  <section className="doctor-band"><div className="shell doctor-band-grid"><div className={`doctor-band-photo portrait-${data.doctor.split(" ")[1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`}><img src={data.doctorImage} srcSet={portraitSrcSet[data.doctorImage]} sizes={portraitSrcSet[data.doctorImage] && "(max-width: 900px) 100vw, 40vw"} width={1000} height={1400} alt={data.doctor} loading="lazy" decoding="async"/></div><div><p className="kicker light">Profissional desta área</p><h2>{data.doctor}</h2><p className="credential-light">{data.credential}</p><p>{data.doctorText}</p><a href={`/equipe/${data.doctor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\./g,"").replace(/\s+/g,"-")}`}>Conhecer formação e áreas de atuação →</a></div></div></section>
  {data.team && data.team.length > 0 && <section className="section shell specialty-team"><div><h2>Cuidado em equipe.</h2></div><div className="specialty-team-grid">{data.team.map(([doctor, credential, doctorImage, reason]) => <article key={doctor}><img src={doctorImage} srcSet={portraitSrcSet[doctorImage]} sizes={portraitSrcSet[doctorImage] && "160px"} width={415} height={640} alt={doctor} loading="lazy" decoding="async"/><div><p className="kicker">{reason}</p><h3>{doctor}</h3><p className="credential">{credential}</p><a href={`/equipe/${slugifyDoctor(doctor)}`}>Conhecer formação →</a></div></article>)}</div></section>}
  {children}
  <section className="section shell specialty-faq"><div><h2>O que saber antes de agendar.</h2></div><div className="practical-list">{data.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
  {sources&&updated&&<section className="section shell references specialty-sources" id="fontes"><h2>Fontes e atualização.</h2><p>Conteúdo informativo, sem substituir a consulta. Última atualização: <time dateTime={updated}>{formatPtDate(updated)}</time>.</p><ol>{sources.map(([t,u])=><li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ol></section>}
  <section className="related-reading shell"><h2>Leia mais sobre estas condições.</h2><div>{data.related.map(([t,u])=><a href={u} key={u}>{t}<span>→</span></a>)}</div></section>
  <CtaBand whatsappUrl={appointmentHref}/>
  </main><Footer/></> }
