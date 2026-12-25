import Script from "next/script";

/**
 * Web Analytics e Speed Insights da Vercel pela tag de script, sem os pacotes
 * @vercel/analytics e @vercel/speed-insights: o package.json tem três
 * dependências de runtime e continua com três.
 *
 * Mesma regra do GTM: cada medição só carrega quando a variável correspondente
 * existe. O valor é o caminho do script que o painel da Vercel mostra ao ativar
 * o recurso (aba "HTML" do guia de instalação), por exemplo
 * `/_vercel/insights/script.js`. Sem a variável não sai request nenhum — e ligar
 * a variável antes de ativar o recurso no painel só produziria um 404.
 *
 * Os dois scripts entram como afterInteractive, depois da hidratação, para não
 * competir com o LCP. As filas `va`/`si` guardam o que for chamado antes de o
 * script carregar.
 */
const SCRIPT_PATH = /^\/[\w\-./]+\.js$/;

export function VercelInsights({ analyticsSrc, speedInsightsSrc }: { analyticsSrc?: string; speedInsightsSrc?: string }) {
  const analytics = analyticsSrc && SCRIPT_PATH.test(analyticsSrc) ? analyticsSrc : undefined;
  const speedInsights = speedInsightsSrc && SCRIPT_PATH.test(speedInsightsSrc) ? speedInsightsSrc : undefined;

  return (
    <>
      {analytics && (
        <>
          <Script id="vercel-analytics-queue" strategy="afterInteractive">
            {"window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};"}
          </Script>
          <Script id="vercel-analytics" src={analytics} strategy="afterInteractive" />
        </>
      )}
      {speedInsights && (
        <>
          <Script id="vercel-speed-insights-queue" strategy="afterInteractive">
            {"window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};"}
          </Script>
          <Script id="vercel-speed-insights" src={speedInsights} strategy="afterInteractive" />
        </>
      )}
    </>
  );
}
