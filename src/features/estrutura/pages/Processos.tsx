import IntegracaoProcessos from "@/features/estrategia/components/IntegracaoProcessos";

/**
 * Processos: página própria, no menu junto da Estrutura organizacional (que fica sendo a parte de
 * pessoas). Decisão d35 da Naira (14/12): a integração com processos sai do Impacto Estratégico.
 * Pela d39, aqui vem só o que é relevante; os processos continuam rodando no app de processos.
 * O acesso continua o mesmo de antes (módulo Estratégia), para ninguém ganhar nem perder acesso.
 */
export default function Processos() {
  return (
    <div className="min-w-0 space-y-4">
      <h2 className="text-lg font-semibold">Processos</h2>
      <IntegracaoProcessos />
    </div>
  );
}
