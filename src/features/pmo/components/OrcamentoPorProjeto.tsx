import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { custoDoProjeto } from "../lib/farolUnico";
import { CelulaCusto, useCustoProjetos } from "./FarolPorProjeto";

export default function OrcamentoPorProjeto() {
  const { user } = useAuth();
  const custo = useCustoProjetos(true);
  const [busca, setBusca] = useState("");
  const projetos = useQuery({
    queryKey: ["orcamento-portfolio-projetos", user?.id],
    enabled: !!user && custo.data?.pode === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("projetos").select("id,codigo,nome").order("codigo");
      if (error) throw error;
      return data ?? [];
    },
  });
  if (custo.isError || projetos.isError) return <p role="alert">Não foi possível consultar o orçamento dos projetos.</p>;
  if (custo.isPending) return <p>Consultando acesso ao orçamento…</p>;
  if (!custo.data.pode) return <p>Seu perfil não tem acesso ao orçamento por projeto.</p>;
  if (projetos.isPending) return <p>Carregando projetos…</p>;
  const { budgets, centros, espelho } = custo.data;
  const mes = new Date().toISOString().slice(0, 7);
  const filtro = busca.trim().toLowerCase();
  const linhas = projetos.data.filter(p => (p.codigo + " " + p.nome).toLowerCase().includes(filtro));
  return <section className="space-y-3">
    <h2 className="font-semibold">Orçado x realizado por projeto</h2>
    <p className="text-sm text-muted-foreground">O realizado soma os centros de custo confirmados até o mês atual. A data indica o último mês com dados.</p>
    <Input aria-label="Buscar projeto por código ou nome" placeholder="Buscar por código ou nome" value={busca} onChange={e => setBusca(e.target.value)} />
    {!linhas.length && <p>Nenhum projeto encontrado.</p>}
    <ul className="divide-y">
      {linhas.map(p => <li key={p.id} className="grid gap-2 py-4 text-sm sm:grid-cols-2">
        <strong className="break-words">{p.codigo} · {p.nome}</strong>
        <CelulaCusto c={custoDoProjeto(p.id, budgets, centros, espelho, mes)} />
      </li>)}
    </ul>
  </section>;
}
