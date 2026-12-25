# Plano de otimização do site — Clínica QARA

**Data:** 25 de dezembro de 2026 · **Complementa:** `docs/seo-geo-plano.md` (SEO/GEO de julho), sem repetir o que já está lá.

## 1. Resumo

O site já está tecnicamente bem resolvido. O maior ganho disponível não é "deixar mais rápido": é **medir o que hoje não se mede** e **converter melhor o tráfego pago de celular**, que é quase todo o tráfego pago. Performance e SEO técnico entram como ajustes finos, não como reforma.

Ordem recomendada: Fase 0 (medição) → Fase 1 (conversão) → Fase 2 (performance) → Fase 3 (SEO e conteúdo) → Fase 4 (proteção contra regressão).

## 2. Diagnóstico (medido nesta auditoria)

### O que está bom

| Item | Resultado |
|---|---|
| Lighthouse mobile, build de produção local | Home 84 · `/acne` 97 · artigo 100 (performance); acessibilidade, SEO e boas práticas 100 nas três |
| CLS | 0 nas três páginas |
| LCP (lab, 4G simulado) | 1,4 s home e artigo · 2,4 s `/acne` |
| Peso total por página | 313 a 407 KB |
| HTML | 113 a 141 KB bruto, 18 a 24 KB comprimido |
| Estrutura | 70 páginas, todas estáticas; 65 URLs no sitemap; `/design-system` com `noindex` |
| Produção | Cache da Vercel em HIT, headers de segurança ativos, GTM `GTM-N7LK9MKH` carregando |
| Primeira dobra no celular | CTA de WhatsApp visível sem rolar na home e nas especialidades; 6 a 7 CTAs de WhatsApp por página |

### O que os dados de Google Ads mostram (últimos 30 dias)

Os números do Google Ads ficam no painel do Ads, não neste repositório (que é público). Aqui ficam só as conclusões:

- **A grande maioria dos cliques pagos vem de celular.**
- As conversões registradas são cliques de WhatsApp, não consultas agendadas.
- Por página de destino, em amostra parcial: `/dermatopediatria` tem a melhor taxa de conversão e o menor custo por conversão; a home fica no meio; `/cirurgia-dermatologica` e `/psoriase` têm as piores taxas e os maiores custos.
- Termos de busca: "dermatologista perto de mim" e variações convertem bem. Termos informativos sobre couro cabeludo ("qual o melhor shampoo para coceira…", "coceira na cabeça e corpo") recebem cliques e não convertem.

### O que não foi possível ver

| Lacuna | Motivo | Consequência |
|---|---|---|
| Core Web Vitals de usuários reais | Web Analytics e Speed Insights não estão ativos no projeto da Vercel | Os números de performance acima são de laboratório |
| Busca orgânica (cliques, posições, indexação) | Search Console não está acessível por aqui | Não dá para priorizar páginas por demanda orgânica |
| Backlinks e autoridade | O plano do Ahrefs conectado não libera esses dados | Sem linha de base de autoridade |
| Consultas efetivamente agendadas | A conversão medida termina no clique do WhatsApp | O Ads otimiza para clique, não para paciente |

### Problemas encontrados

1. **Imagem do hero no celular maior que o necessário** nas páginas de especialidade. O `<source>` de celular oferece só 640w e 1122w e não declara `sizes`; em telas de densidade 2x ou mais o navegador baixa a de 1122w. São 100 KB em `/acne` e 183 KB em `/rosacea`. É a causa provável do LCP de 2,4 s em `/acne`, contra 1,4 s nas outras.
2. **Imagem de compartilhamento em retrato** nas páginas de especialidade: `og:image` aponta para `dr-diego.webp`. Os heros em paisagem (`*-hero.webp`, 1672×941) já existem e servem.
3. **Ícone do WhatsApp flutuante é PNG com preload**, disputando prioridade com a imagem principal.
4. **Preload das fontes sai duplicado** no HTML (duas vezes cada).
5. **Nome acessível do logo não bate com o texto visível** (`aria-label="Clínica QARA, Início"`, texto "QARA Clínica Dermatológica"). Único ponto que o Lighthouse apontou em acessibilidade.
6. **14 KB de polyfills para navegadores antigos** no bundle (`Array.prototype.at`, `flat`, `flatMap`).
7. **`docs/seo-geo-plano.md` desatualizado**: ainda cita a Dra. Diana em transplante capilar.
8. **Plano Hobby da Vercel**: os termos restringem o Hobby a uso pessoal e não comercial. Vale confirmar se o site da clínica deve estar em um plano Pro.

Nota sobre o bloqueio da thread principal na home: o Lighthouse registrou 630 ms em uma execução, mas em oito medições repetidas ficou entre 60 e 130 ms em sete e 326 ms em uma. Não tratar como problema antes de ter dados de campo.

## 3. Plano

### Fase 0 — Medição (primeiro, porque decide o resto)

| # | Ação | Onde | Como verificar |
|---|---|---|---|
| 0.1 | Ativar Speed Insights e Web Analytics | Painel da Vercel + componente no layout | Dados de LCP/INP/CLS reais por rota após 7 dias |
| 0.2 | Confirmar propriedade no Search Console e envio do sitemap | Search Console | Relatório de páginas indexadas cobrindo as 65 URLs |
| 0.3 | Fechar o ciclo até a consulta agendada: o site já captura `gclid`/`msclkid`; levar esse identificador ao lead no Kommo e devolver "consulta agendada" ao Google Ads como conversão offline | Kommo + Google Ads | Conversão "consulta agendada" aparecendo no Ads com valor |
| 0.4 | Registrar linha de base: taxa de clique no WhatsApp por página e por dispositivo | GTM/GA4 | Planilha ou painel com as páginas da tabela do §2 |
| 0.5 | Decidir sobre o plano da Vercel | Clínica | — |

O item 0.1 adiciona um script pequeno; o orçamento de JS de `tests/performance-budget.test.mjs` precisa continuar passando.

### Fase 1 — Conversão no celular

| # | Ação | Motivo |
|---|---|---|
| 1.1 | Revisar `/cirurgia-dermatologica` e `/psoriase` contra os anúncios que apontam para elas: título, primeira dobra e mensagem de WhatsApp devem repetir a promessa do anúncio | São as páginas pagas com pior taxa e maior custo por conversão |
| 1.2 | Usar `/dermatopediatria` como referência do que funciona e comparar estrutura e texto da primeira dobra com as duas acima | É a página paga com melhor taxa e menor custo por conversão |
| 1.3 | Levar a prova social (nota e depoimentos reais do Doctoralia, já no site) para perto do primeiro CTA nas páginas de especialidade | Hoje o primeiro CTA aparece antes de qualquer sinal de confiança |
| 1.4 | Responder na primeira metade da página as dúvidas que travam o agendamento: convênio/reembolso, valor da consulta (se a clínica decidir publicar), tempo até a primeira vaga | Reduz a conversa de triagem no WhatsApp |
| 1.5 | Avaliar agendamento direto pelo Doctoralia como CTA secundário nas especialidades (hoje só a home tem o link) | Alternativa para quem não quer conversar |
| 1.6 | Negativar no Ads os termos informativos sem conversão (shampoo, coceira genérica) | Gasto sem retorno; ação fora do site |

Medição: comparar quatro semanas antes e depois por página. O volume por página não sustenta teste A/B.

### Fase 2 — Performance (ajuste fino)

| # | Ação | Ganho esperado |
|---|---|---|
| 2.1 | Gerar variante intermediária (~828w) das imagens de hero, declarar `sizes` no `<source>` de celular e recomprimir as que passam de 100 KB (`rosacea`, `dermatologia-da-gestante`, `cancer-de-pele`, `melasma`) | LCP das especialidades perto de 1,5 s; 40 a 100 KB a menos por visita de celular |
| 2.2 | Trocar o ícone do WhatsApp por SVG inline e remover o preload | Um request a menos competindo com o LCP |
| 2.3 | Remover o preload de fontes duplicado | Limpeza do `<head>` |
| 2.4 | Definir alvo de navegadores modernos para eliminar os polyfills | ~14 KB de JS a menos; conferir a forma correta na documentação do Next 16 |
| 2.5 | Corrigir o `aria-label` do logo para conter o texto visível | Zera o último apontamento de acessibilidade |

Deliberadamente fora: dividir o CSS global (11,7 KB transferidos, ganho estimado de 60 a 110 ms) e reduzir o payload RSC embutido no HTML. O retorno é pequeno para o risco de mexer no design system. Reavaliar só se os dados de campo da Fase 0 pedirem.

### Fase 3 — SEO técnico e conteúdo

| # | Ação |
|---|---|
| 3.1 | Usar os heros em paisagem como `og:image` das páginas de especialidade |
| 3.2 | Atualizar `docs/seo-geo-plano.md` (equipe atual) e marcar o que do checklist de Google Business Profile e avaliações já foi feito |
| 3.3 | Conteúdo sobre couro cabeludo (coceira, doenças do couro cabeludo) ligado a `/cabelo`: há busca paga real por esses termos e hoje ela cai sem resposta específica |
| 3.4 | Com o Search Console acessível: listar páginas com muita impressão e pouca taxa de clique e reescrever título e descrição delas |
| 3.5 | Manter o ritmo de um artigo por mês com autoria médica, escolhendo temas pelo relatório de termos do Ads e pelo Search Console |

### Fase 4 — Proteção contra regressão

| # | Ação |
|---|---|
| 4.1 | Novo teste: nenhuma imagem servida ao celular acima de um teto de peso (sugestão: 90 KB) |
| 4.2 | Novo teste: toda página de especialidade tem `og:image` em paisagem |
| 4.3 | Revisão mensal de 15 minutos: Speed Insights, taxa de WhatsApp por página, custo por consulta agendada |

## 4. Decisões que dependem da clínica

1. Publicar valor da consulta e política de convênio/reembolso (1.4).
2. Oferecer agendamento direto pelo Doctoralia nas páginas de especialidade (1.5).
3. Integrar Kommo ao Google Ads para conversão offline (0.3).
4. Plano da Vercel (0.5).

## 5. O que não fazer

- Não trocar `<img>` por `next/image`: o markup atual é intencional e coberto por testes.
- Não adicionar bibliotecas de animação, teste A/B ou chat: o orçamento de JS é uma das vantagens do site.
- Não publicar `aggregateRating` no schema (decisão já documentada).
- Não alterar paleta, tipografia ou caráter visual aprovado.

## 6. Andamento

### Feito em 25/12/2026 (Fase 0 no código e ajustes rápidos da Fase 2)

| Item | O que mudou | Resultado medido |
|---|---|---|
| 0.1 | `app/vercel-insights.tsx`: Web Analytics e Speed Insights pela tag de script, sem pacote novo, ligados por `NEXT_PUBLIC_VERCEL_ANALYTICS_SRC` e `NEXT_PUBLIC_VERCEL_SPEED_INSIGHTS_SRC` | Sem as variáveis nada carrega; **falta ativar no painel da Vercel e definir as variáveis** |
| 2.1 | Variante de 828px das 8 fotos de especialidade; hero de celular com `sizes` e teto em 828w; a foto da introdução reaproveita o mesmo arquivo no celular | Imagem LCP de `/acne` de 97 KB para 32 KB e de `/rosacea` de 178 KB para 53 KB; LCP de laboratório em `/acne` de 2,4 s para 1,7 s |
| 2.2 | Ícone do WhatsApp sem preload (`loading="lazy"`); o PNG foi mantido para não alterar o visual aprovado | Um preload a menos disputando com o LCP |
| 2.3 | Preload das fontes via `preload()` do React | Cada fonte sai uma vez no HTML |
| 2.5 | `aria-label` do logo contém o texto visível | Apontamento de acessibilidade zerado |
| — | `npm audit fix` no lockfile | De 12 vulnerabilidades (1 crítica) para 0; `package.json` inalterado |
| 4.1 | Testes novos: teto de 70 KB e srcset do hero de celular, preloads, medição só por opção | 53 testes passando |

### Descartado

- **2.4 (polyfills):** os ~14 KB vêm do `next-polyfill-module`, que o Next envia a todo navegador moderno independentemente do `browserslist`. Não há configuração que os remova.

### Pendente fora do código

- 0.1: ativar Web Analytics e Speed Insights no painel da Vercel e definir as duas variáveis de ambiente.
- 0.2: confirmar a propriedade no Search Console e o envio do sitemap.
- 0.3: integração Kommo → Google Ads (conversão offline).
- 0.4: linha de base de conversão por página.
- 0.5: decisão sobre o plano da Vercel.
