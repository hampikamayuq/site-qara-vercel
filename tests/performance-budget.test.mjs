import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { brotliCompressSync } from "node:zlib";
import test from "node:test";

// O budget antes media o bundle único do vinext em dist/client/assets. O Next
// divide o runtime em chunks sob /_next/static, então medimos o que a rota
// realmente carrega: todo asset referenciado no HTML pré-renderizado.
//
// 175KB de JS é o baseline do runtime do App Router do Next 16 (~163KB) com
// folga para código da aplicação. O objetivo do teste é pegar regressão nossa,
// não o custo fixo do framework — se este número subir, investigue o que foi
// adicionado antes de aumentá-lo.
const budget = {
  javascriptBrotli: 175 * 1024,
  cssBrotli: 15 * 1024,
};

async function measureRouteBudget(route) {
  const name = route === "/" ? "index" : route.replace(/^\//, "");
  const html = await readFile(new URL(`../.next/server/app/${name}.html`, import.meta.url), "utf8");
  const assets = [...new Set([...html.matchAll(/\/_next\/static\/[^"\s>]+?\.(?:js|css)/g)].map(match => match[0]))];

  const measured = { route, javascriptBrotli: 0, cssBrotli: 0, assets: [] };
  for (const asset of assets) {
    const contents = await readFile(new URL(`../.next/${asset.slice("/_next/".length)}`, import.meta.url));
    const brotli = brotliCompressSync(contents).length;
    const type = asset.endsWith(".css") ? "css" : "javascript";
    measured.assets.push({ asset, type, brotli });
    if (type === "css") measured.cssBrotli += brotli;
    else measured.javascriptBrotli += brotli;
  }
  return measured;
}

for (const route of ["/", "/blog"]) {
  test(`keeps ${route} within the Brotli asset budget`, async () => {
    const metrics = await measureRouteBudget(route);

    assert.ok(metrics.assets.some(asset => asset.type === "javascript"), `${route} did not discover JavaScript assets`);
    assert.ok(metrics.assets.some(asset => asset.type === "css"), `${route} did not discover CSS assets`);
    assert.ok(
      metrics.javascriptBrotli <= budget.javascriptBrotli,
      `${route}: JavaScript ${(metrics.javascriptBrotli / 1024).toFixed(1)}KB excede o budget de ${budget.javascriptBrotli / 1024}KB`,
    );
    assert.ok(
      metrics.cssBrotli <= budget.cssBrotli,
      `${route}: CSS ${(metrics.cssBrotli / 1024).toFixed(1)}KB excede o budget de ${budget.cssBrotli / 1024}KB`,
    );
  });
}

test("does not retain Tailwind imports or dependencies", async () => {
  const [css, packageJson] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(css, /@import\s+["']tailwindcss["']/);
  assert.doesNotMatch(packageJson, /["'](?:@tailwindcss\/postcss|tailwindcss)["']\s*:/);
});

test("keeps the minimal browser reset that the design depends on", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\*,\s*::before,\s*::after\s*\{[^}]*box-sizing:\s*border-box/s);
  assert.match(css, /body,\s*h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6,\s*p,\s*figure,\s*blockquote,\s*dl,\s*dd\s*\{[^}]*margin:\s*0/s);
  assert.match(css, /ul,\s*ol,\s*menu\s*\{[^}]*list-style:\s*none[^}]*margin:\s*0[^}]*padding:\s*0/s);
  assert.match(css, /img,\s*svg,\s*video,\s*canvas,\s*audio,\s*iframe,\s*embed,\s*object\s*\{[^}]*display:\s*block[^}]*vertical-align:\s*middle/s);
  assert.match(css, /img,\s*video\s*\{[^}]*height:\s*auto[^}]*max-width:\s*100%/s);
  assert.match(css, /button,\s*input,\s*optgroup,\s*select,\s*textarea\s*\{[^}]*background-color:\s*transparent[^}]*border:\s*0 solid[^}]*color:\s*inherit[^}]*font:\s*inherit[^}]*letter-spacing:\s*inherit/s);
});

// O parallax do hero já foi dirigido por listener de scroll escrevendo em --hero-shift, que é
// consumida por um transform: dois frames de layout read/write por scroll. O caminho normal
// agora é o compositor via view timeline; o JS só entra onde o navegador não suporta.
test("resolves the hero parallax on the compositor, with scroll only as fallback", async () => {
  const [css, controller] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/motion-controller.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(css, /@supports \(animation-timeline: view\(\)\)/);
  assert.match(css, /@keyframes qara-hero-parallax/);
  assert.match(css, /animation-timeline:\s*view\(\)/);

  const reduceMotionBlock = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(reduceMotionBlock, "o bloco de prefers-reduced-motion desapareceu");
  assert.match(reduceMotionBlock, /\.specialty-portrait img \{ animation: none !important; \}/);

  assert.match(controller, /CSS\.supports\("animation-timeline", "view\(\)"\)/);
  assert.match(controller, /if \(hero\) \{\s*updateHero\(\);\s*window\.addEventListener\("scroll"/);
});

// O hero das especialidades é a imagem LCP no celular. Sem `sizes` e com 1122w no
// srcset, telas 2x ou mais baixavam o arquivo grande (100 a 180KB). A fonte de
// celular agora para em 828w, e cada variante tem teto de peso.
test("caps the mobile hero image of every photo specialty page", async () => {
  const { readdir, stat } = await import("node:fs/promises");
  const appDir = new URL("../.next/server/app/", import.meta.url);
  const pages = (await readdir(appDir)).filter(name => name.endsWith(".html"));
  let checked = 0;

  for (const page of pages) {
    const html = await readFile(new URL(page, appDir), "utf8");
    const source = html.match(/<picture class="specialty-photo-hero-media"><source media="\(max-width: 620px\)" srcSet="([^"]+)"( sizes="100vw")?\/>/);
    if (!source) continue;
    checked += 1;

    assert.ok(source[2], `${page}: a fonte de celular do hero precisa declarar sizes`);
    const candidates = source[1].split(", ").map(candidate => candidate.split(" "));
    assert.deepEqual(candidates.map(([, width]) => width), ["640w", "828w"], `${page}: srcset de celular inesperado`);
    for (const [path] of candidates) {
      const { size } = await stat(new URL(`../public${path}`, import.meta.url));
      assert.ok(size <= 70 * 1024, `${path}: ${(size / 1024).toFixed(1)}KB excede o teto de 70KB do hero de celular`);
    }
  }

  assert.ok(checked >= 8, `esperava ao menos 8 páginas com hero fotográfico, achei ${checked}`);
});

// O React emite <link rel="preload"> para todo <img> sem loading="lazy" e iça os
// <link> literais do <head>. As duas coisas já vazaram para o HTML: o ícone do
// WhatsApp disputando prioridade com o LCP e cada fonte declarada duas vezes.
test("preloads each font once and never the WhatsApp icon", async () => {
  for (const page of ["index", "acne", "blog"]) {
    const html = await readFile(new URL(`../.next/server/app/${page}.html`, import.meta.url), "utf8");
    const preloads = html.match(/<link rel="preload"[^>]*>/g) ?? [];
    for (const font of ["Telegraf-Regular.woff2", "roboto-400-latin.woff2"]) {
      assert.equal(preloads.filter(tag => tag.includes(font)).length, 1, `${page}: ${font} deveria ter exatamente um preload`);
    }
    assert.equal(preloads.filter(tag => tag.includes("whatsapp-icon")).length, 0, `${page}: o ícone do WhatsApp não deve ter preload`);
  }
});

// Mesma regra do GTM: medição é decisão explícita. Sem as variáveis de ambiente,
// nenhum script da Vercel pode aparecer no HTML.
test("loads no Vercel measurement script unless it is configured", async () => {
  if (process.env.NEXT_PUBLIC_VERCEL_ANALYTICS_SRC || process.env.NEXT_PUBLIC_VERCEL_SPEED_INSIGHTS_SRC) return;
  const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /vercel-analytics|vercel-speed-insights|window\.va=|window\.si=/);
});
