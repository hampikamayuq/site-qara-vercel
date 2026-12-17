import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { conversionAllowlists } from "../app/conversion-events.mjs";
import { articles } from "../app/blog/articles.ts";
import { articleContent } from "../app/blog/article-content.ts";
import { evidence } from "../app/blog/article-evidence.ts";

const fabricioProfile = "/equipe/dr-fabricio-de-andrade";
const fabricioName = "Dr. Fabrício de Andrade";

test("keeps each medical article backed by complete, attributable evidence", () => {
  const articleSlugs = articles.map(article => article.slug).sort();
  assert.deepEqual(Object.keys(evidence).sort(), articleSlugs, "every article needs exactly one evidence record");

  for (const article of articles) {
    const record = evidence[article.slug];
    assert.equal(record.sectionCitations.length, articleContent[article.slug].length, `${article.slug}: each rendered section needs a citation group`);
    assert.match(record.author.crm, /^CRM-[A-Z]{2}\s+\S+$/, `${article.slug}: author needs a CRM`);

    const isFabricioException = record.author.name === fabricioName && record.author.url === fabricioProfile;
    if (isFabricioException) {
      assert.ok(record.author.qualification, `${article.slug}: Dr. Fabrício needs a stated qualification`);
      assert.equal(record.author.rqe, undefined, `${article.slug}: do not fabricate an RQE for Dr. Fabrício`);
    } else {
      assert.match(record.author.rqe ?? "", /^RQE\s+\S+$/, `${article.slug}: author needs an RQE`);
    }

    assert.ok(record.references.length > 0, `${article.slug}: evidence needs at least one reference`);
    for (const [, url] of record.references) {
      assert.match(url, /^https?:\/\//, `${article.slug}: references must use HTTP(S)`);
    }
    for (const citations of record.sectionCitations) {
      assert.ok(citations.length > 0, `${article.slug}: each rendered section needs at least one citation`);
      for (const index of citations) {
        assert.ok(index >= 1 && index <= record.references.length, `${article.slug}: citation ${index} must resolve to a reference`);
      }
    }
  }
});

test("sets safe static security headers without an untested CSP", async () => {
  const config = await readFile(new URL("../next.config.ts", import.meta.url), "utf8");

  assert.match(config, /"Strict-Transport-Security",\s*value:\s*"max-age=/);
  assert.match(config, /"X-Content-Type-Options",\s*value:\s*"nosniff"/);
  assert.match(config, /"Referrer-Policy",\s*value:\s*"strict-origin-when-cross-origin"/);
  assert.match(config, /"X-Frame-Options",\s*value:\s*"DENY"/);
  assert.match(config, /"Permissions-Policy",\s*value:\s*"camera=\(\), microphone=\(\), geolocation=\(\), payment=\(\)"/);
  assert.match(config, /source:\s*"\/:path\*",\s*headers:\s*securityHeaders/, "a catch-all header rule is required");
  assert.doesNotMatch(config, /Content-Security-Policy/i, "CSP needs separate RSC validation before it is enabled");
});

test("redirects legacy WordPress URLs with a real 308, not a rendered page", async () => {
  const config = await readFile(new URL("../next.config.ts", import.meta.url), "utf8");

  // Cada URL legada precisa estar declarada em redirects(), que responde na
  // camada de roteamento. Como page chamando permanentRedirect() a resposta
  // sai 200 com <meta refresh> — sinal fraco para o Google e a URL antiga
  // continua indexável.
  // Conferidos contra o sitemap_index.xml do WordPress: toda URL indexada lá
  // precisa de destino aqui, senão vira 404 e perde o ranking acumulado.
  for (const source of ["/psoriase22", "/psoriase-3", "/hidradenite3", "/english", "/unha", "/estetica", "/dr-miguelceccarelli", "/dermatiteatopica", "/dermatopediatria2", "/cirurgiadermatologica", "/cirurgia-dermatologica-copacabana", "/category/especialidades", "/site-clinica-qara-2", "/elementor-pagina-de-destino-277", "/elementor-pagina-de-destino-289", "/feed", "/psoriase-2", "/hidradenite2-2", "/especialista", "/servico", "/equipe/dra-diana-stohmann"]) {
    assert.match(config, new RegExp(`"${source}":\\s*"`), `${source} precisa estar em legacyRedirects`);
  }
  assert.match(config, /permanent:\s*true/, "os redirects legados precisam ser permanentes (308)");

  const appEntries = await readdir(new URL("../app/", import.meta.url), { recursive: true, withFileTypes: true });
  for (const entry of appEntries) {
    if (!entry.isFile() || !entry.name.endsWith(".tsx")) continue;
    const source = await readFile(join(entry.parentPath, entry.name), "utf8");
    assert.doesNotMatch(source, /permanentRedirect\(/, `${entry.name}: use redirects() no next.config.ts`);
  }
});

test("registers every specialty page in the sitemap and the conversion allowlist", async () => {
  // Os dois registros são listas mantidas à mão, e esquecer qualquer um falha
  // em silêncio: fora do sitemap o Google demora muito mais para achar a
  // página; fora da allowlist createConversionEvent lança, o
  // createConversionDetailSafely engole o erro e TODAS as conversões daquela
  // página são descartadas sem nenhum sinal. Foi o que aconteceu com
  // /psoriase, /hidradenite e /vitiligo.
  const [sitemap, links] = await Promise.all([
    readFile(new URL("../app/route-dates.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/clinic-links.ts", import.meta.url), "utf8"),
  ]);
  const appointmentMap = links.slice(
    links.indexOf("const appointmentByPath"),
    links.indexOf("export function appointmentHrefForPath"),
  );

  // A fonte da verdade é a rota que renderiza o SpecialtyTemplate, não
  // specialties-data.ts: as landing pages de câncer/biópsia definem os dados
  // inline, então uma checagem baseada só naquele arquivo as deixaria passar
  // batido — exatamente o furo que permitiu a elas nascerem fora da allowlist.
  const appEntries = await readdir(new URL("../app/", import.meta.url), { withFileTypes: true });
  const slugs = [];
  for (const entry of appEntries.filter(e => e.isDirectory())) {
    const page = join(entry.parentPath, entry.name, "page.tsx");
    try {
      if ((await readFile(page, "utf8")).includes("SpecialtyTemplate")) slugs.push(entry.name);
    } catch { /* diretório sem page.tsx própria (rotas dinâmicas, grupos) */ }
  }
  assert.ok(slugs.length > 0, "nenhuma página de especialidade encontrada");
  const allowed = new Set(conversionAllowlists.specialty);

  for (const slug of slugs) {
    assert.match(sitemap, new RegExp(`"/${slug}"`), `/${slug} tem página própria mas está fora do sitemap`);
    assert.ok(allowed.has(slug), `/${slug} tem página própria mas está fora da allowlist de conversão`);
    assert.match(appointmentMap, new RegExp(`"/${slug}":`), `/${slug} não tem mensagem de WhatsApp própria e cai na genérica`);
  }
});

test("keeps analytics opt-in and queues events before the container loads", async () => {
  const gtm = await readFile(new URL("../app/gtm.tsx", import.meta.url), "utf8");
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");

  // Sem NEXT_PUBLIC_GTM_ID o componente não renderiza nada: nenhum request para
  // o Google, nenhum cookie. Isso mantém a decisão de rastrear explícita.
  assert.match(gtm, /if\s*\(!id\)\s*return null/);
  assert.match(layout, /<GoogleTagManager id=\{process\.env\.NEXT_PUBLIC_GTM_ID\}/);

  // A fila precisa existir antes do loader. O conversion-tracker usa
  // `dataLayer?.push()`, então sem a fila os eventos disparados antes do GTM
  // subir seriam descartados em silêncio.
  assert.match(gtm, /id="dataLayer-init"\s+strategy="beforeInteractive"/);
  assert.match(gtm, /id="gtm-loader"\s+strategy="afterInteractive"/);
  assert.ok(
    gtm.indexOf('id="dataLayer-init"') < gtm.indexOf('id="gtm-loader"'),
    "a fila dataLayer precisa ser renderizada antes do loader do GTM",
  );

  // O build padrão não pode conter rastreamento embutido.
  const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /googletagmanager|gtag\(|GTM-[A-Z0-9]/, "nenhum ID de rastreamento pode estar hardcoded");
});

test("updates the document language when international routes change", async () => {
  const [controller, layout] = await Promise.all([
    readFile(new URL("../app/document-language.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(controller, /"use client"/);
  assert.match(controller, /usePathname/);
  assert.match(controller, /pathname === "\/en" \? "en" : pathname === "\/es" \? "es" : "pt-BR"/);
  assert.match(controller, /document\.documentElement\.lang = language/);
  assert.match(layout, /import \{ DocumentLanguage \} from "\.\/document-language"/);
  assert.match(layout, /<DocumentLanguage \/>/);
});

// O canonical vinha do layout e era herdado por quem não declarava o seu, então
// a página de erro afirmava ser a home. O layout não define mais `alternates`;
// estes três testes cobrem a classe inteira do bug, nos dois sentidos.
async function prerenderedPages() {
  const root = new URL("../.next/server/app/", import.meta.url);
  const pages = [];
  async function walk(dir, prefix) {
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      if (entry.isDirectory()) await walk(`${dir}${entry.name}/`, `${prefix}${entry.name}/`);
      else if (entry.name.endsWith(".html")) {
        const name = `${prefix}${entry.name}`;
        pages.push({
          name,
          route: name === "index.html" ? "" : `/${name.replace(/\.html$/, "")}`,
          isError: entry.name.startsWith("_"),
          html: await readFile(new URL(`${dir}${entry.name}`, root), "utf8"),
        });
      }
    }
  }
  await walk("", "");
  return pages;
}

test("points every prerendered canonical at its own route", async () => {
  const pages = await prerenderedPages();
  assert.ok(pages.length > 40, "o build não produziu as páginas esperadas");
  for (const { name, route, isError, html } of pages) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (isError) {
      assert.equal(canonical, undefined, `${name}: página de erro não deve declarar canonical`);
      continue;
    }
    if (canonical) assert.equal(canonical, `https://clinicaqara.com.br${route}`, name);
  }
});

test("gives every prerendered route its own title", async () => {
  const pages = await prerenderedPages();
  const titles = pages.map(({ name, html }) => [name, html.match(/<title>([^<]*)<\/title>/)?.[1]]);
  for (const [name, title] of titles) assert.ok(title, `${name}: sem <title>`);
  const seen = new Map();
  for (const [name, title] of titles) {
    assert.equal(seen.get(title), undefined, `${name} repete o title de ${seen.get(title)}: ${title}`);
    seen.set(title, name);
  }
});

test("confines hreflang to the three routes that are actually translated", async () => {
  const translated = new Set(["", "/en", "/es"]);
  for (const { name, route, html } of await prerenderedPages()) {
    const links = (html.match(/rel="alternate" hrefLang/g) ?? []).length;
    assert.equal(links, translated.has(route) ? 4 : 0, `${name}: ${links} hreflang`);
  }
});

// O Bing corta a description em 160 caracteres e o Google em torno disso. Toda
// vez que uma passou do limite aqui, o pedaço perdido foi o diferencial
// comercial no fim da frase ("nota fiscal para reembolso", "hora marcada") —
// justamente o que faz clicar. O piso de 25 é o do próprio Bing: abaixo disso
// ele considera a description curta demais e monta o snippet a partir do corpo.
// Só página de erro pode não declarar description; a que declarar entra na faixa.
test("mantém cada meta description dentro do que o buscador exibe", async () => {
  const entities = { "&quot;": '"', "&#x27;": "'", "&lt;": "<", "&gt;": ">", "&amp;": "&" };
  const decode = value => value.replace(/&quot;|&#x27;|&lt;|&gt;|&amp;/g, match => entities[match]);
  for (const { name, isError, html } of await prerenderedPages()) {
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!description) {
      assert.ok(isError, `${name}: sem meta description`);
      continue;
    }
    const { length } = decode(description);
    assert.ok(length >= 25 && length <= 160, `${name}: ${length} caracteres, fora da faixa 25-160`);
  }
});
