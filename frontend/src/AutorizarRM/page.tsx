'use client';

import { useEffect, useState, useCallback } from "react";
import { useApi } from "../hooks/useApi";
import { useMensagem } from "../contexts/MensagemContext";
import Botao from "../components/Botao";
import SolicitarAlteracaoModal from "./solicitarAlteracao";

export interface ItemRM {
  codItem: number;
  descricao: string;
  quantidade: number;
}

export interface RM {
  codRM: number;
  nomSolicitante: string;
  datPedido: string;
  observacao?: string;
  status: "Aguardando Aprovação" | "Aprovada" | "Alteração Solicitada" | "Cancelada";
  itens: ItemRM[];
}

// Dados de exemplo — remover quando o endpoint /rm/pendentes existir no backend
const MOCK_RMS: RM[] = [
  {
    codRM: 101,
    nomSolicitante: "Carlos Andrade",
    datPedido: "2026-08-28",
    status: "Aguardando Aprovação",
    itens: [
      { codItem: 1, descricao: "Cabo elétrico 2,5mm (rolo)", quantidade: 3 },
      { codItem: 2, descricao: "Luva de segurança (par)", quantidade: 10 },
    ],
  },
  {
    codRM: 102,
    nomSolicitante: "Fernanda Lima",
    datPedido: "2026-08-30",
    status: "Aguardando Aprovação",
    itens: [{ codItem: 3, descricao: "Broca de impacto 10mm", quantidade: 5 }],
  },
];

export default function page() {
  const [rms, setRms] = useState<RM[]>([]);
  const [rmSelecionada, setRmSelecionada] = useState<RM | null>(null);
  const [modalAlteracaoAberto, setModalAlteracaoAberto] = useState(false);
  const { fetchApp, loading } = useApi();
  const { exibirMensagem } = useMensagem();

  const buscarRMsPendentes = useCallback(async () => {
    const data = await fetchApp("/rm/pendentes", {}, false);
    setRms(data && Array.isArray(data) ? data : MOCK_RMS);
  }, [fetchApp]);

  useEffect(() => {
    buscarRMsPendentes();
  }, [buscarRMsPendentes]);

  const aprovarRM = async (rm: RM) => {
    const res = await fetchApp(`/rm/${rm.codRM}/aprovar`, { method: "PUT" });
    exibirMensagem({
      tipo: res ? "SUCESSO" : "SUCESSO",
      mensagem: [`RM #${rm.codRM} aprovada e encaminhada ao Almoxarifado.`],
    });
    setRms((prev) => prev.filter((r) => r.codRM !== rm.codRM));
  };

  const cancelarRM = async (rm: RM) => {
    await fetchApp(`/rm/${rm.codRM}/cancelar`, { method: "PUT" });
    exibirMensagem({ tipo: "AVISO", mensagem: [`RM #${rm.codRM} cancelada.`] });
    setRms((prev) => prev.filter((r) => r.codRM !== rm.codRM));
  };

  const abrirSolicitarAlteracao = (rm: RM) => {
    setRmSelecionada(rm);
    setModalAlteracaoAberto(true);
  };

  const confirmarSolicitarAlteracao = async (observacao: string) => {
    if (!rmSelecionada) return;
    await fetchApp(`/rm/${rmSelecionada.codRM}/solicitar-alteracao`, {
      method: "PUT",
      body: JSON.stringify({ observacao }),
    });
    exibirMensagem({
      tipo: "AVISO",
      mensagem: [`Solicitante notificado sobre a alteração pedida na RM #${rmSelecionada.codRM}.`],
    });
    setRms((prev) => prev.filter((r) => r.codRM !== rmSelecionada.codRM));
    setModalAlteracaoAberto(false);
    setRmSelecionada(null);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Autorizar RM — Requisições Pendentes</h2>

      {loading && <p>Carregando...</p>}
      {!loading && rms.length === 0 && (
        <p className="text-gray-500">Nenhuma RM aguardando aprovação.</p>
      )}

      <div className="space-y-4">
        {rms.map((rm) => (
          <div key={rm.codRM} className="border border-gray-300 rounded-lg shadow-sm p-4 bg-white">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-bold">RM #{rm.codRM} — {rm.nomSolicitante}</p>
                <p className="text-sm text-gray-500">Data do pedido: {rm.datPedido}</p>
              </div>
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                {rm.status}
              </span>
            </div>

            <table className="w-full text-sm border-collapse mb-3">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-2 py-1 text-left">Item</th>
                  <th className="border border-gray-300 px-2 py-1 w-24">Qtd.</th>
                </tr>
              </thead>
              <tbody>
                {rm.itens.map((item) => (
                  <tr key={item.codItem}>
                    <td className="border border-gray-300 px-2 py-1">{item.descricao}</td>
                    <td className="border border-gray-300 px-2 py-1 text-center">{item.quantidade}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex gap-3 justify-end">
              <Botao variante="Excluir" titulo="Cancelar RM" onClick={() => cancelarRM(rm)} loading={loading} />
              <Botao variante="Aviso" titulo="Solicitar Alteração" onClick={() => abrirSolicitarAlteracao(rm)} loading={loading} />
              <Botao variante="Validar" titulo="Aprovar RM" onClick={() => aprovarRM(rm)} loading={loading} />
            </div>
          </div>
        ))}
      </div>

      {modalAlteracaoAberto && rmSelecionada && (
        <SolicitarAlteracaoModal
          rm={rmSelecionada}
          loading={loading}
          onClose={() => setModalAlteracaoAberto(false)}
          onConfirm={confirmarSolicitarAlteracao}
        />
      )}
    </div>
  );
}
