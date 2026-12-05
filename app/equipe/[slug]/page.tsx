/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb, CtaBand, Footer, Header, portraitSrcSet } from "../../ui";
import { appointmentLinks, whatsappHref } from "../../clinic-links";

type Profile = {
  name: string; role: string; credential: string; lead: string;
  description?: string; // meta description quando lead + credencial passa de 160 caracteres
  image: string; imageW: number; imageH: number;
  facts: string[];
  areas: [string, string, string][]; // title, text, href
  timeline: [string, string, string][]; // tag, title, text
  memberOf?: string[];
  languages?: string[];
  quotes?: [string, string][]; // text, author
  externalProfile?: string;
};

const profiles: Record<string, Profile> = {
  "dr-diego-galvez": {
    name: "Dr. Diego Gálvez", role: "Dermatologista e cirurgião dermatológico",
    credential: "CRM-RJ 52-0112387-4 · RQE 57517",
    lead: "Dermatologia clínica e cirurgia dermatológica, com foco em diagnóstico preciso, planejamento seguro e acompanhamento próximo.",
    image: "/images/dr-diego.webp", imageW: 1351, imageH: 1672,
    facts: ["Português, espanhol e inglês", "Atendimento presencial e telemedicina", "Fundador da Clínica QARA"],
    areas: [
      ["Cirurgia dermatológica", "Retirada de lesões, reconstruções, retalhos, enxertos e acompanhamento pós-operatório.", "/cirurgia-dermatologica"],
      ["Câncer da pele", "Avaliação, biópsia, planejamento cirúrgico e controle de margens quando indicado.", "/cirurgia-dermatologica"],
      ["Biópsias", "Coleta de amostras da pele, das unhas ou do couro cabeludo para esclarecer o diagnóstico.", "/blog/biopsia-de-pele-quando-e-indicada"],
      ["Dermatologia clínica", "Avaliação de sintomas e lesões da pele, com dermatoscopia quando necessária.", "/dermatologia-clinica"],
      ["Transplante capilar", "Avaliação de candidatura, planejamento e restauração capilar pela técnica FUE.", "/transplante-capilar"],
    ],
    timeline: [
      ["Formação", "Dermatologia", "Instituto Professor Rubem David Azulay."],
      ["Aperfeiçoamento", "Cirurgia Dermatológica", "Santa Casa do Rio de Janeiro."],
      ["Atuação", "Clínica QARA", "Fundador e integrante da equipe médica em Copacabana. Membro da SBD e da SBCD."],
    ],
    memberOf: ["Sociedade Brasileira de Dermatologia", "Sociedade Brasileira de Cirurgia Dermatológica"],
    languages: ["pt-BR", "es", "en"],
    quotes: [
      ["Dr Diego Galvez é um excelente profissional, minha cicatriz ficou imperceptível!", "Marcus Vinícius · Avaliação pública no Google"],
      ["O Dr. Diego fez um excelente trabalho. A blefaroplastia do meu tio ficou incrível. A equipe toda é maravilhosa. Muito feliz por ter eles no Rio de Janeiro!", "Fabiola Chavez · Avaliação pública no Google"],
      ["Gostei bastante do atendimento. O resultado foi maravilhoso 🙏.", "Wallace Tavares · Avaliação pública no Google"],
    ],
  },
  "dr-miguel-ceccarelli": {
    name: "Dr. Miguel Ceccarelli", role: "Dermatologista · Unhas e dermatologia estética",
    credential: "CRM-RJ 52-0109245-6 · RQE 34414",
    lead: "Atuação dedicada às doenças das unhas e à dermatologia estética, com investigação diagnóstica e planejamento individualizado.",
    image: "/images/dr-miguel.webp", imageW: 415, imageH: 640,
    facts: ["Português, espanhol e inglês", "Fundador da Clínica QARA", "Doutorando em Ciências Médicas (UERJ)", "Coordenador do Departamento de Unhas da SBD-RJ"],
    areas: [
      ["Doenças das unhas", "Micose, unha encravada, psoríase ungueal, tumores e cirurgia da unha.", "/unhas"],
      ["Cirurgia ungueal", "Biópsias e procedimentos da unidade ungueal quando indicados.", "/unhas"],
      ["Dermatologia estética", "Planejamento individualizado, alinhado à anatomia e aos objetivos do paciente.", "/dermatologia-estetica"],
      ["Conteúdo sobre unhas", "Quando a alteração da unha não é micose.", "/blog/doencas-das-unhas"],
    ],
    timeline: [
      ["Formação", "Dermatologia", "Pós-graduação pelo Instituto de Dermatologia Professor Rubem David Azulay, no Hospital Geral da Santa Casa da Misericórdia do Rio de Janeiro."],
      ["Doutorado", "Ciências Médicas em andamento", "Doutorando do programa de Ciências Médicas da Universidade do Estado do Rio de Janeiro (UERJ)."],
      ["Atuação acadêmica", "Ambulatório de Doenças das Unhas", "Fundador e coordenador no Serviço de Dermatologia do Hospital Universitário Pedro Ernesto (UERJ), ambulatório do SUS especializado no estudo das unhas no Rio de Janeiro."],
      ["Pesquisa", "Revisão científica internacional", "Pesquisa clínica e revisão de artigos para periódicos como o International Journal of Dermatology e o Journal of the European Academy of Dermatology and Venereology."],
      ["Atuação", "Clínica QARA", "Fundador da Clínica QARA. Doenças das unhas, procedimentos da unidade ungueal e dermatologia estética, com atendimento presencial no Rio de Janeiro e em São Paulo e telemedicina em português, espanhol e inglês."],
    ],
    memberOf: ["Sociedade Brasileira de Dermatologia", "European Academy of Dermatology and Venereology", "European Nail Society"],
    languages: ["pt-BR", "es", "en"],
    quotes: [
      ["O atendimento foi excelente, Dr. Miguel é solícito e explicou tudo com calma e cuidado. Fiquei surpresa com a riqueza de informações sobre unhas que eu desconhecia, foi muito esclarecedor.", "Josie M. · Avaliação pública no Google"],
      ["Fui muito bem atendida. Dr. Miguel foi muito didático ao me explicar tudo sobre o que eu tinha e me deu toda orientação.", "Dalva Maria do Bomfim Lopes · Avaliação pública no Google"],
      ["Dermatologista com especialidade difícil de encontrar, no meu caso doença de unha. Fui muito bem atendida logo na recepção, o que me deu segurança de estar no lugar certo para o meu problema.", "Consuelo Siqueira · Avaliação pública no Google"],
    ],
  },
  "dra-manuela-pedretti": {
    name: "Dra. Manuela Pedretti", role: "Dermatologista · Psoríase e doenças inflamatórias",
    credential: "CRM-RJ 52-8115976-3 · RQE 53939",
    lead: "Atuação dedicada à psoríase, à dermatite atópica, à hidradenite e às doenças autoimunes, com acompanhamento individualizado.",
    image: "/images/dra-manuela.webp", imageW: 852, imageH: 1280,
    facts: ["Atendimento também em alemão", "Residência em Dermatologia pela UERJ", "Acompanhamento de doenças crônicas da pele"],
    areas: [
      ["Doenças inflamatórias", "Psoríase, dermatite atópica, hidradenite e doenças autoimunes.", "/doencas-inflamatorias"],
      ["Psoríase", "Guia para pacientes: além das lesões na pele.", "/blog/psoriase-guia-para-pacientes"],
      ["Dermatite atópica", "Por que a coceira volta e como cuidar da pele no dia a dia.", "/blog/dermatite-atopica"],
      ["Hidradenite supurativa", "Inflamação recorrente, diagnóstico e acompanhamento de longo prazo.", "/blog/hidradenite-supurativa"],
    ],
    timeline: [
      ["Formação", "Residência em Dermatologia", "Universidade do Estado do Rio de Janeiro (UERJ)."],
      ["Atuação", "Clínica QARA", "Psoríase, dermatite atópica, hidradenite e doenças autoimunes, em Copacabana."],
    ],
    languages: ["pt-BR", "de"],
    quotes: [
      ["A Dra. Manuela Pedretti é uma dermatologista fantástica! Tenho psoríase e ela tem sido incrível no manejo do meu tratamento. Sempre oferece soluções eficazes e explicações claras. Além disso, ela é super atenciosa e faz você se sentir realmente cuidado. Recomendo muito!", "Renato Alves dos Santos"],
      ["A Dra. Manuela tem sido incrível no tratamento da minha dermatite atópica. Ela é muito atenciosa e sabe exatamente como cuidar da minha pele. Com suas orientações, consegui controlar melhor as crises e melhorar a qualidade da minha pele. Recomendo demais!", "Luzia dos Reis Silva"],
      ["Impressionante o nível de cuidado e atenção que recebi! A equipe é extremamente profissional e dedicada, tornando toda a experiência muito positiva. Minha pele nunca esteve tão bem, e o acompanhamento contínuo tem sido fantástico. Recomendo fortemente para quem busca um atendimento dermatológico de alto padrão.", "Maria Gonçalves de Melo"],
    ],
  },
  "dr-fabricio-de-andrade": {
    name: "Dr. Fabrício de Andrade", role: "Dermatologista e pediatra · Tricologia e dermatopediatria",
    credential: "CRM-RJ 92.788-0 · RQE 62266",
    lead: "Dermatologista e pediatra, atua nas doenças dos cabelos e do couro cabeludo e no cuidado da pele de crianças, adolescentes e adultos.",
    description: "Dermatologista e pediatra: doenças dos cabelos e do couro cabeludo e pele de crianças, adolescentes e adultos. CRM-RJ 92.788-0 · RQE 62266.",
    image: "/images/dr-fabricio-de-andrade.webp", imageW: 1023, imageH: 1537,
    facts: ["Português e inglês", "Dermatologista, pediatra e intensivista pediátrico", "Tricoscopia na avaliação capilar", "Consultas às terças, quartas e quintas-feiras"],
    areas: [
      ["Cabelos e couro cabeludo", "Investigação da queda capilar com tricoscopia, alopecias e doenças do couro cabeludo.", "/cabelo"],
      ["Queda de cabelo", "Diagnóstico do padrão de queda e tratamento dirigido à causa.", "/queda-de-cabelo"],
      ["Dermatopediatria", "Avaliação dermatológica de bebês, crianças e adolescentes.", "/dermatopediatria"],
      ["Dermatite atópica", "Diagnóstico, orientação familiar e acompanhamento das crises na infância.", "/blog/dermatite-atopica"],
    ],
    timeline: [
      ["Formação", "Dermatologia", "Instituto de Dermatologia Professor Rubem David Azulay, Hospital Geral da Santa Casa da Misericórdia do Rio de Janeiro."],
      ["Formação", "Pediatria e Terapia Intensiva Pediátrica", "Hospital Prontobaby."],
      ["Atuação acadêmica", "Preceptor em Dermatologia", "Preceptor do Ambulatório Geral da Pós-Graduação do Instituto de Dermatologia Professor Rubem David Azulay."],
      ["Agenda", "Horários de atendimento", "Terças-feiras, das 14h às 20h; quartas-feiras, das 10h às 20h; e quintas-feiras, das 10h às 14h."],
      ["Atuação", "Clínica QARA · Copacabana", "Doenças dos cabelos e do couro cabeludo e dermatopediatria, na Rua Santa Clara, 50, salas 521/522, Copacabana, Rio de Janeiro."],
    ],
    languages: ["pt-BR", "en"],
    quotes: [
      ["Atendimento sensacional! O Dr. Fabrício é um excelente dermatologista, muito atencioso, educado e profissional. Me atendeu super bem, explicou tudo com muita clareza e demonstrou muito cuidado. Vale cada centavo! Recomendo de olhos fechados!", "Thiago · Avaliação pública no Doctoralia"],
      ["O atendimento foi excelente! Gostaria de agradecer muito por toda atenção e dedicação que o Dr. Fabrício teve com a nossa filha!", "Marcelo Pereira · Avaliação pública no Doctoralia"],
      ["Muito atencioso e acolhedor. Transmite confiança e nos deixa bem à vontade para descrevermos nossas dúvidas e problemas.", "Rui Barana · Avaliação pública no Doctoralia"],
      ["Excelente médico, delicado, atencioso e extremamente profissional!", "Iracema Mônica M Iriarte Tortima · Avaliação pública no Doctoralia"],
      ["Me deu segurança no atendimento. Realizou um procedimento de retirada de uma pinta , foi super rápido e tranquilo o procedimento. Com certeza recomendo o atendimento dele !", "R.A · Avaliação pública no Doctoralia"],
      ["Ele foi ótimo, muito detalhado e profissional. Recomendo!", "Andrew L. · Consulta verificada no Doctoralia"],
    ],
    externalProfile: "https://www.doctoralia.com.br/fabricio-de-andrade/dermatologista/rio-de-janeiro",
  },
};

export function generateStaticParams() { return Object.keys(profiles).map(slug => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = profiles[slug];
  if (!p) return {};
  return {
    title: `${p.name} · ${p.role} | Clínica QARA`,
    description: p.description ?? `${p.lead} ${p.credential}.`,
    alternates: { canonical: `/equipe/${slug}` },
    openGraph: { title: `${p.name} · ${p.role}`, description: p.lead, images: [{ url: p.image, width: p.imageW, height: p.imageH, alt: p.name }] },
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = profiles[slug];
  if (!p) notFound();
  const appointmentHref = slug === "dr-diego-galvez" ? appointmentLinks.diego
    : slug === "dr-miguel-ceccarelli" ? appointmentLinks.miguel
    : slug === "dra-manuela-pedretti" ? appointmentLinks.manuelaPsoriase
    : slug === "dr-fabricio-de-andrade" ? appointmentLinks.dermatopediatria
    : whatsappHref(`Olá, gostaria de consultar horários com ${p.name.split(" ").slice(0, 2).join(" ")}.`);
  const schema = {
    "@context": "https://schema.org", "@type": "Physician",
    name: p.name, medicalSpecialty: slug === "dr-fabricio-de-andrade" ? ["Dermatology", "Pediatrics"] : "Dermatology",
    identifier: p.credential.split(" · "),
    url: `https://clinicaqara.com.br/equipe/${slug}`,
    image: `https://clinicaqara.com.br${p.image}`,
    ...(p.externalProfile ? { sameAs: [p.externalProfile] } : {}),
    ...(p.languages ? { knowsLanguage: p.languages } : {}),
    ...(p.memberOf ? { memberOf: p.memberOf.map(name => ({ "@type": "Organization", name })) } : {}),
    worksFor: { "@type": "MedicalClinic", name: "Clínica QARA", url: "https://clinicaqara.com.br" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Header conversionContext="profile" />
      <main id="conteudo">
        <Breadcrumb trail={[["Equipe", "/equipe"], [p.name, ""]]}><Link href="/equipe">Equipe</Link><span>/</span>{p.name}</Breadcrumb>
        <section className="profile-hero shell" data-conversion-event="doctor_profile_view" data-conversion-placement="hero" data-conversion-context="profile" data-conversion-doctor={slug}>
          <div className="profile-photo"><img src={p.image} srcSet={portraitSrcSet[p.image]} sizes={portraitSrcSet[p.image] && "(max-width: 900px) 100vw, 480px"} width={p.imageW} height={p.imageH} fetchPriority="high" alt={`${p.name}, ${p.role.toLowerCase()}`} /></div>
          <div>
            <p className="eyebrow">{p.role}</p>
            <h1>{p.name}</h1>
            <p className="credential">{p.credential}</p>
            <p className="lead">{p.lead}</p>
            <div className="actions">
              <a className="button button-primary" href={appointmentHref} target="_blank" rel="noopener noreferrer" data-conversion-event="whatsapp_click" data-conversion-placement="hero" data-conversion-variant="schedule" data-conversion-context="profile" data-conversion-doctor={slug}>Consultar horários</a>
              <a className="button button-secondary" href="#atuacao">Ver áreas de atuação</a>
              {p.externalProfile && <a className="button button-secondary" href={p.externalProfile} target="_blank" rel="noopener noreferrer">Ver perfil no Doctoralia</a>}
            </div>
            {p.facts.length > 0 && <ul className="profile-facts">{p.facts.map(f => <li key={f}>{f}</li>)}</ul>}
          </div>
        </section>

        <section className="soft-section" id="atuacao">
          <div className="section shell">
            <div className="section-heading">
              <div><h2>Áreas de atuação.</h2></div>
              <p>Veja em quais situações {p.name.split(" ").slice(0, 2).join(" ")} atua e acesse as páginas com informações completas.</p>
            </div>
            <div className="focus-grid">
              {p.areas.map(([t, text, href]) => <article key={t}><h3>{t}</h3><p>{text}</p><Link href={href}>Saber mais →</Link></article>)}
            </div>
          </div>
        </section>

        <section className="section shell biography-grid">
          <div><h2>Formação e atuação.</h2></div>
          <div className="timeline">
            {p.timeline.map(([tag, t, text]) => <article key={t + text}><span>{tag}</span><h3>{t}</h3><p>{text}</p></article>)}
          </div>
        </section>
        {p.quotes && <section className="soft-section">
          <div className="section shell">
            <div className="section-heading">
              <div><h2>O que dizem os pacientes.</h2></div>
              <p>Depoimentos de pacientes publicados no Google e nos canais da clínica. Experiências individuais não substituem avaliação médica.</p>
            </div>
            <div className="quotes-grid">
              {p.quotes.map(([text, author]) => <blockquote key={author}><p>{text}</p><footer>{author}</footer></blockquote>)}
            </div>
          </div>
        </section>}
        <CtaBand whatsappUrl={appointmentHref} />
      </main>
      <Footer />
    </>
  );
}
