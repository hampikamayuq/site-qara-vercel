import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import test from "node:test";
import { conversionAllowlists, createConversionEvent } from "../app/conversion-events.mjs";

test("renders local SEO schema and social cards on the homepage", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.doesNotMatch(html, /codex-preview/);
  // Sem aggregateRating de propósito: MedicalClinic é subtipo de LocalBusiness,
  // excluído dos review snippets do Google, e a marcação seria autoatribuída.
  // O 5,0/142 visível, com link para a fonte, continua na página.
  assert.doesNotMatch(html, /"aggregateRating"/);
  assert.match(html, /"geo":\{"@type":"GeoCoordinates"/);
  assert.match(html, /"postalCode":"22041-012"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"\/>/);
  assert.match(html, /roboto-400-latin\.woff2/);
});

// A política de segurança deixou de ser código do Worker e virou configuração
// declarativa: a asserção vive em content-integrity.test.mjs, sobre next.config.ts.

test("ships an accessible mobile menu without disabling browser zoom", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("mobile-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  assert.match(html, /aria-label="Abrir menu de navegação"/);
  assert.match(html, /aria-label="Navegação móvel"/);
  assert.doesNotMatch(html, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1/i);

  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /@media \(pointer: coarse\)/);
});

test("ships progressive, accessible motion enhancement", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("motion-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const controller = await readFile(new URL("../app/motion-controller.tsx", import.meta.url), "utf8");

  assert.match(html, /data-motion-root/);
  assert.match(css, /\.motion-ready/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /--hero-shift:\s*0px/);
  assert.match(controller, /IntersectionObserver/);
  assert.match(controller, /requestAnimationFrame/);
});

test("ships the responsive premium consultation hero", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("hero-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();

  assert.match(html, /qara-hero-consulta\.webp/);
  assert.match(html, /qara-hero-consulta-640\.webp 640w/);
  assert.match(html, /qara-hero-consulta-1024\.webp 1024w/);
  assert.match(html, /fetchpriority="high"/i);
  assert.match(html, /sizes="100vw"/);
  assert.match(html, /class="hero-image" aria-hidden="true"/);
  assert.match(html, /alt=""/);
});

test("lists all four available clinic languages", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("language-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();

  assert.match(html, /Português, inglês e espanhol/);
  assert.match(html, /Alemão conforme o especialista/);
  assert.match(html, /"availableLanguage":\["pt-BR","en","es","de"\]/);
});

test("keeps international main content labelled in its rendered language", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("document-language-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  for (const [route, language] of [["/en", "en"], ["/es", "es"]]) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    const html = await response.text();
    assert.match(html, /<html lang="pt-BR">/, `${route}: Portuguese remains the SSR document fallback`);
    assert.match(html, new RegExp(`<main[^>]+lang="${language}"`), `${route}: international content must retain its rendered language`);
  }
});

test("renders the balanced premium desktop header", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("header-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(html, /class="language-switcher" aria-label="Idiomas"/);
  assert.match(css, /\.desktop-nav\s*\{[^}]*font-size:\s*\.96rem/s);
  assert.match(css, /\.header-cta\s*\{[^}]*background:\s*var\(--qara-graphite\)/s);
  assert.match(css, /\.language-switcher\s*\{[^}]*display:\s*inline-flex/s);
});

test("lists Dr. Fabrício as the pediatric dermatology specialist", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("fabricio-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/dermatopediatria", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();

  assert.match(html, /Dr\. Fabrício de Andrade/);
  assert.match(html, /CRM-RJ 92\.788-0/);
  assert.match(html, /terças-feiras, das 14h às 20h/i);
  assert.match(html, /dr-fabricio-de-andrade\.webp/);
});

test("renders the complete editorial library without duplicating the featured story", async () => {
  const source = await readFile(new URL("../app/blog/articles.ts", import.meta.url), "utf8");
  const slugs = [...source.matchAll(/\{slug:"([^"]+)"/g)].map(match => match[1]);
  assert.equal(slugs.length, 28);
  assert.equal(new Set(slugs).size, 28);

  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("blog-index-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const response = await worker.fetch(new Request("http://localhost/blog", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(response.status, 200);
  const html = await response.text();
  const groupedSections = html.split('<section class="blog-section"')[1] ?? "";
  assert.doesNotMatch(groupedSections, /\/blog\/cancer-da-pele-sinais-de-alerta/, "featured story must not reappear in a topic section");
  assert.match(html, /Continue a leitura|Não sabe por onde começar/);

  for (const slug of slugs) {
    const articleResponse = await worker.fetch(new Request(`http://localhost/blog/${slug}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(articleResponse.status, 200, slug);
    const articleHtml = await articleResponse.text();
    assert.match(articleHtml, new RegExp(`<link rel="canonical" href="https://clinicaqara\\.com\\.br/blog/${slug}"`));
    assert.match(articleHtml, /"MedicalWebPage"/);
    assert.match(articleHtml, /Continue a leitura/);
  }
});

test("ships responsive variants for every blog cover", async () => {
  const source = await readFile(new URL("../app/blog/articles.ts", import.meta.url), "utf8");
  const images = [...source.matchAll(/image:"(\/images\/blog\/[^\"]+\.webp)"/g)].map(match => match[1]);
  assert.equal(images.length, 28);
  for (const image of images) {
    const base = image.replace(/\.webp$/, "");
    const full = new URL(`../public${base}.webp`, import.meta.url);
    await access(full);
    assert.ok((await stat(full)).size > 15_000, `${image} should be a photographic cover, not a lightweight title-card placeholder`);
    await access(new URL(`../public${base}-640.webp`, import.meta.url));
    await access(new URL(`../public${base}-1024.webp`, import.meta.url));
  }
});

test("never presents a medical specialty where an RQE belongs", async () => {
  const source = await readFile(new URL("../app/blog/article-evidence.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /rqe:"Dermatologista e pediatra"/);
  // A asserção positiva antes exigia a qualification do Dr. Fabrício, porque ele
  // assinava os artigos de dermatopediatria. A clínica atribuiu esses artigos ao
  // Dr. Diego Gálvez, então o pino de nome morreu — mas a regra que ele guardava
  // não: nenhum rqe pode carregar texto de especialidade, de quem for a autoria.
  const rqes = [...source.matchAll(/rqe:"([^"]*)"/g)].map(([, value]) => value);
  assert.ok(rqes.length > 0, "evidence records should still declare RQEs");
  for (const rqe of rqes) assert.match(rqe, /^RQE\s+\S+$/, `rqe inválido: ${rqe}`);
});

test("renders only the approved conversion contract across public conversion routes", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("conversion-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const source = await readFile(new URL("../app/blog/articles.ts", import.meta.url), "utf8");
  const articleSlugs = [...source.matchAll(/\{slug:"([^"]+)"/g)].map(match => match[1]);
  // Derivado da allowlist em vez de repetido à mão: página de especialidade
  // nova entra na cobertura sozinha. Enquanto era lista fixa aqui, /psoriase,
  // /hidradenite e /vitiligo ficaram de fora e as conversões delas foram
  // descartadas em silêncio sem nenhum teste acusar.
  const specialties = [...conversionAllowlists.specialty];
  const doctors = ["dr-miguel-ceccarelli", "dr-diego-galvez", "dra-manuela-pedretti", "dr-fabricio-de-andrade"];
  const routes = ["/", ...specialties.map(slug => `/${slug}`), ...doctors.map(slug => `/equipe/${slug}`), "/en", "/es", "/blog", ...articleSlugs.map(slug => `/blog/${slug}`)];
  const approvedAttributes = new Set(["event", "placement", "variant", "context", "doctor", "specialty", "article", "category", "locale", "to-locale"]);

  for (const route of routes) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    const instrumentedTags = html.match(/<[^>]+\bdata-conversion-event="[^"]+"[^>]*>/g) ?? [];
    assert.ok(instrumentedTags.length > 0, `${route} should render conversion metadata`);

    for (const tag of instrumentedTags) {
      const attributes = Object.fromEntries([...tag.matchAll(/\bdata-conversion-([a-z-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
      for (const key of Object.keys(attributes)) assert.ok(approvedAttributes.has(key), `${route}: ${key}`);
      const input = Object.fromEntries(Object.entries(attributes).map(([key, value]) => [key.replaceAll("-", "_"), value]));
      assert.doesNotThrow(() => createConversionEvent({ event_name: input.event, ...input, event: undefined }, new URL(`http://localhost${route}`)), `${route}: ${tag}`);
    }
    assert.doesNotMatch(html, /data-conversion-(?:href|text|message|symptom|diagnosis|search|hash|referrer|cookie|ip|user-agent|email|phone)=/i, route);
  }

  for (const slug of specialties) {
    const response = await worker.fetch(new Request(`http://localhost/${slug}`, { headers: { accept: "text/html" } }), env, ctx);
    const html = await response.text();
    assert.match(html, new RegExp(`data-conversion-event="specialty_view"[^>]+data-conversion-specialty="${slug}"`), slug);
  }
  for (const slug of doctors) {
    const response = await worker.fetch(new Request(`http://localhost/equipe/${slug}`, { headers: { accept: "text/html" } }), env, ctx);
    const html = await response.text();
    assert.match(html, new RegExp(`data-conversion-event="doctor_profile_view"[^>]+data-conversion-doctor="${slug}"`), slug);
  }
  for (const slug of articleSlugs) {
    const response = await worker.fetch(new Request(`http://localhost/blog/${slug}`, { headers: { accept: "text/html" } }), env, ctx);
    const html = await response.text();
    assert.match(html, new RegExp(`data-conversion-event="article_to_specialty_click"[^>]+data-conversion-article="${slug}"`), slug);
  }
});

test("renders PT, EN, and ES switchers with only other locales instrumented", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("locale-conversion-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  for (const [route, locale] of [["/", "pt-BR"], ["/en", "en"], ["/es", "es"]]) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    const html = await response.text();
    for (const [href, label] of [["/", "PT"], ["/en", "EN"], ["/es", "ES"]]) assert.match(html, new RegExp(`<a[^>]+href="${href}"[^>]*>${label}</a>`), `${route}: ${label}`);
    const currentHref = locale === "pt-BR" ? "/" : `/${locale}`;
    // A ordem dos atributos no HTML do React não é contrato — isole a tag do
    // locale atual e verifique o conteúdo dela, em vez de assumir uma sequência.
    const currentTags = (html.match(/<a[^>]*\bclass="lang-link"[^>]*>/g) ?? [])
      .filter(tag => tag.includes(`href="${currentHref}"`));
    assert.ok(currentTags.length > 0, `${route}: link do locale atual deve existir`);
    for (const tag of currentTags) {
      assert.match(tag, /aria-current="page"/, `${route}: ${tag}`);
      assert.doesNotMatch(tag, /data-conversion-event="language_change"/, `${route}: ${tag}`);
    }
    for (const target of ["pt-BR", "en", "es"].filter(target => target !== locale)) {
      assert.match(html, new RegExp(`data-conversion-event="language_change"[^>]+data-conversion-locale="${locale}"[^>]+data-conversion-to-locale="${target}"`), `${route}: ${target}`);
    }
  }
});

test("labels Portuguese language changes with the rendered route context", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("language-context-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const routes = [
    ["/blog/cancer-da-pele-sinais-de-alerta", "article"],
    ["/equipe/dr-diego-galvez", "profile"],
    ["/dermatologia-clinica", "specialty"],
  ];

  for (const [route, context] of routes) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    const changes = html.match(/<a[^>]+data-conversion-event="language_change"[^>]*>/g) ?? [];
    assert.equal(changes.length, 4, `${route}: desktop and mobile links to EN and ES`);
    for (const tag of changes) {
      assert.match(tag, new RegExp(`data-conversion-context="${context}"`), `${route}: ${tag}`);
    }
  }
});

test("centralizes clinic contact destinations", async () => {
  const central = await readFile(new URL("../app/clinic-links.ts", import.meta.url), "utf8");
  assert.match(central, /5521992189718/);
  assert.match(central, /contato@clinicaqara\.com\.br/);
  assert.match(central, /google\.com\/maps/);
  assert.match(central, /doctoralia\.com\.br\/clinicas\/clinica-qara-2/);

  assert.match(central, /instagram\.com\/qaraclinica/);

  const files = ["ui.tsx", "page.tsx", "seo.ts", "specialty-template.tsx", "cabelo/page.tsx", "cirurgia-dermatologica/page.tsx", "equipe/[slug]/page.tsx", "blog/page.tsx", "international.tsx", "not-found.tsx"];
  for (const file of files) {
    const source = await readFile(new URL(`../app/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /5521992189718|contato@clinicaqara\.com\.br|google\.com\/maps\/place\/|doctoralia\.com\.br\/clinicas\/clinica-qara-2|instagram\.com\/qaraclinica/, file);
  }
});

test("does not treat the Google review evidence link as a location conversion", async () => {
  const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const reviewAnchor = source.match(/<a href=\{clinicMapsUrl\}[^>]+aria-label="Nota 5,0 no Google[^>]+>/)?.[0];
  assert.ok(reviewAnchor, "Google review evidence link should remain present");
  assert.doesNotMatch(reviewAnchor, /data-conversion-event=/);
  assert.match(source, /Abrir no Google Maps[\s\S]+data-conversion-event="maps_click"|data-conversion-event="maps_click"[^>]+>Abrir no Google Maps/);
});

test("credits aesthetic publications to Dr. Diego and ships the complete contact footer", async () => {
  const evidenceSource = await readFile(new URL("../app/blog/article-evidence.ts", import.meta.url), "utf8");
  for (const slug of ["melasma-por-que-as-manchas-voltam", "toxina-botulinica-antes-de-aplicar", "preenchimento-facial-planejamento", "cicatrizes-de-acne-tratamento", "blefaroplastia-o-que-avaliar"]) {
    const entry = evidenceSource.match(new RegExp(`"${slug}":\\{author:\\{([^}]+)\\}`));
    assert.ok(entry, `missing evidence entry for ${slug}`);
    assert.match(entry[1], /name:"Dr\. Diego Gálvez"/);
    assert.match(entry[1], /rqe:"RQE 57517"/);
  }

  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("footer-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  assert.match(html, /Horário de atendimento/);
  assert.match(html, /CRM 1285041-RJ/);
  assert.match(html, /CNPJ 44\.697\.695\/0001-88/);
  assert.match(html, /RQE 34414 · Dermatologia/);
  assert.match(html, /@qaraclinica/);
  assert.match(html, /whatsapp-float/);
  assert.match(html, /aria-label="Agendar uma consulta pelo WhatsApp \(abre em nova aba\)"/);
  assert.match(html, /<img[^>]+src="\/images\/whatsapp-icon\.png"[^>]+alt=""[^>]*>/);
  // O nome acessível do logo precisa conter o texto visível (WCAG 2.5.3).
  assert.match(html, /<a class="wordmark"[^>]*aria-label="QARA clínica dermatológica, início"[^>]*>QARA<span>clínica dermatológica<\/span><\/a>/);
  assert.doesNotMatch(html, /Agendar no WhatsApp/);
  assert.match(html, /conheci\+o\+trabalho\+da\+Clinica/);
});

test("uses the approved WhatsApp booking links by page and specialty", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("booking-links-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const cases = [
    ["/", "https://wa.me/5521992189718?text=Ol%C3%A1+conheci+o+trabalho+da+Clinica+pela+p%C3%A1gina+e+gostaria+de+agendar+uma+consulta."],
    ["/equipe/dr-diego-galvez", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr.%20Diego%20Galvez"],
    ["/cirurgia-dermatologica", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr.%20Diego%20Galvez"],
    ["/cabelo", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20cabelo%20com%20o%20Dr.%20Fabr%C3%ADcio%20de%20Andrade"],
    ["/queda-de-cabelo", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20cabelo%20com%20o%20Dr.%20Fabr%C3%ADcio%20de%20Andrade"],
    ["/transplante-capilar", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o%20de%20transplante%20capilar%20com%20o%20Dr.%20Diego%20Galvez"],
    ["/equipe/dr-miguel-ceccarelli", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr.%20Miguel%20Ceccarelli"],
    ["/dermatopediatria", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20dermatopediatria"],
    ["/unhas", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr.%20Miguel%20Ceccarelli"],
    ["/dermatologia-estetica", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr.%20Diego%20Galvez"],
    ["/doencas-inflamatorias", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20com%20a%20Dra.%20Manuela%20Pedretti%20Cabral"],
    ["/blog/dermatite-atopica", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20dermatite%20at%C3%B3pica%20com%20a%20Dra.%20Manuela%20Pedretti%20Cabral"],
    ["/blog/psoriase-guia-para-pacientes", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20psor%C3%ADase%20com%20a%20Dra.%20Manuela%20Pedretti%20Cabral"],
    ["/blog/hidradenite-supurativa", "https://api.whatsapp.com/send?phone=5521992189718&amp;text=Ol%C3%A1%2C%20tudo%20bem%3F%20Gostaria%20de%20agendar%20uma%20consulta%20de%20hidrosadenite%20com%20a%20Dra.%20Manuela%20Pedretti%20Cabral"],
  ];

  for (const [route, expected] of cases) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    assert.match(html, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), route);
  }
});

// A Dra. Diana Stohmann deixou a clínica: nenhuma página pode continuar
// apresentando-a como parte da equipe ou responsável por uma área.
test("does not present former team members on any page", async () => {
  const workerUrl = new URL("./prerendered.mjs", import.meta.url);
  workerUrl.searchParams.set("former-team-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  for (const route of ["/", "/equipe", "/cabelo", "/queda-de-cabelo", "/transplante-capilar", "/psoriase", "/equipe/dr-fabricio-de-andrade", "/en", "/es", "/blog/queda-de-cabelo-causas"]) {
    const response = await worker.fetch(new Request(`http://localhost${route}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    assert.doesNotMatch(html, /Diana Stohmann|dra-diana/, route);
  }
});

// A home passou a emitir três nós: a clínica (entidade), a página e a FAQ. As
// referências entre eles são por @id, então um @id órfão quebra o grafo em
// silêncio — daí a checagem de resolução.
test("describes the homepage as one entity graph, with every @id resolved", async () => {
  const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
  const nodes = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));

  assert.deepEqual(nodes.map(node => node["@type"]), ["MedicalClinic", "MedicalWebPage", "FAQPage"]);

  const clinic = nodes.find(node => node["@type"] === "MedicalClinic");
  // Derivados dos arrays que a página renderiza: se um médico ou especialidade
  // entrar na página sem entrar no schema, estas contas divergem.
  assert.equal(clinic.employee.length, 4);
  assert.equal(clinic.hasOfferCatalog.itemListElement.length, 7);
  // Regra da ordem clínica do DESIGN.md: médica primeiro, estética por último.
  const offered = clinic.hasOfferCatalog.itemListElement.map(item => item.itemOffered.name);
  assert.equal(offered[0], "Dermatologia clínica");
  assert.equal(offered.at(-1), "Dermatologia estética");
  assert.ok(clinic.hasMap);
  assert.equal(clinic.sameAs.length, 2);

  const declared = new Set(nodes.flatMap(function ids(node) {
    return typeof node === "object" && node !== null
      ? [...(node["@id"] && Object.keys(node).length > 1 ? [node["@id"]] : []), ...Object.values(node).flatMap(ids)]
      : [];
  }));
  const referenced = [...html.matchAll(/\{"@id":"([^"]+)"\}/g)].map(match => match[1]);
  assert.ok(referenced.length >= 3, "a página deve referenciar a clínica por @id");
  for (const id of referenced) assert.ok(declared.has(id), `@id órfão: ${id}`);
});

// practicalFaq alimenta os <details> e o FAQPage. Este teste é o que torna essa
// fonte única exigível: se alguém duplicar as perguntas, os dois lados divergem
// e isto falha. Escopado ao bloco da FAQ — a página tem outros <summary>
// (mega-menu e menu móvel).
test("keeps the homepage FAQ schema in lockstep with the rendered questions", async () => {
  const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
  const block = html.split('class="practical-list"')[1].split("</section>")[0];
  const rendered = [...block.matchAll(/<summary>([\s\S]*?)<\/summary>/g)].map(match => match[1]);
  const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]))
    .find(node => node["@type"] === "FAQPage");

  assert.ok(faq, "a home precisa emitir FAQPage como as páginas de especialidade");
  assert.equal(rendered.length, 6);
  assert.equal(faq.mainEntity.length, rendered.length);
  for (const [index, question] of rendered.entries()) assert.equal(faq.mainEntity[index].name, question);
  for (const question of faq.mainEntity) assert.ok(block.includes(question.acceptedAnswer.text), question.name);
});

test("keeps English WhatsApp booking consistent and separates hair services", async () => {
  const { default: worker } = await import("./prerendered.mjs");
  const response = await worker.fetch(
    new Request("http://localhost/en", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
  const waAnchors = anchors.filter(tag => /href="https:\/\/wa\.me\//.test(tag));
  const placements = ["header", "mobile_menu", "hero", "floating", "footer"];
  const links = placements.map(placement => {
    const anchor = waAnchors.find(tag =>
      tag.includes(`data-conversion-placement="${placement}"`) &&
      !tag.includes('data-conversion-variant="guidance"')
    );
    assert.ok(anchor, placement);
    return new URL(anchor.match(/href="([^"]+)"/)[1]);
  });
  for (const link of links) assert.equal(link.href, links[0].href);
  assert.equal(links[0].searchParams.get("text"),
    "Hello! I would like to book an in-person appointment at Clínica QARA in Copacabana, in English.");
  for (const tag of waAnchors) assert.match(new URL(tag.match(/href="([^"]+)"/)[1]).searchParams.get("text"), /^Hello!/);
  assert.match(html, /<a[^>]*href="\/cabelo"><div><h3>Hair loss consultation<\/h3><p>[^<]*Dr\. Fabrício/);
  assert.match(html, /<a[^>]*href="\/transplante-capilar"><div><h3>FUE hair transplant evaluation<\/h3><p>[^<]*Dr\. Diego/);
});
