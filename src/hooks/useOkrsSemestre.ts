import { useMemo } from "react";
import { useBaseOverrides } from "@/hooks/useBaseOverrides";
import { useConteudo } from "@/hooks/useConteudo";
import data from "@/features/metas/data/okrs20262.json";

export function useOkrsSemestre() {
  const { aplicar } = useBaseOverrides("okrs");
  const { data: base } = useConteudo("okrs.2026-2", data.okrs);
  return useMemo(() => base.map(o => ({
    ...o, krs: o.krs.map(k => aplicar("kr", k.codigo, k)),
  })), [base, aplicar]);
}
