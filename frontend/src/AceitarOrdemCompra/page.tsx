'use client';

import { useEffect, useState, useCallback } from "react";
import { useApi } from "../hooks/useApi";
import { useMensagem } from "../contexts/MensagemContext";
import Botao from "../components/Botao";
import CustomConfirmModal from "../components/customConfirmModal";
import AceitarParcialModal from "./aceitarParcial";

export interface ItemOC {
  codItem: number;
  descricao: string;
  quantidadeComprada: number;
  quantidadeRecebida: number;
}

export interface OC {
  codOC: number;
  nomFornecedor: string;
  numNFE: string;
  datPrevisaoEntrega: string;
  status: "Aguardando Conferência" | "Aceita Total" | "Aceita Parcial" | "Recusada";
  itens: ItemOC[];
}

// Dados de exemplo — remover quando o endpoint /oc/aguardando-conferencia existir no backend
const MOCK_OCS: OC[] = [
  {
    codOC: 501,
    nomFornecedor: "Ferragens Minas Ltda",
    numNFE: "NFE-000123",
    datPrevisaoEntrega: "2026-08-29",
    status: "Aguardando Conferência",
    itens: [
      { codItem: 1, descricao: "Cabo elétrico 2,5mm (rolo)", quantidadeComprada: 3, quantidadeRecebida: 3 },
      { codItem: 2, descricao: "Luva de segurança (par)", quantidadeComprada: 10, quantidadeRecebida: 8 },
    ],
  },
];

export default function page() {
  const [ocs, setOcs] = useState<OC[]>([]);
  const [ocSelecionada, setOcSelecionada] = useState<OC | null>(null);
  const [modalParcialAberto, setModalParcialAberto] = useState(false);
  const [modalRecusaAberto, setModalRecusaAberto] = useState(false);
  const { fetchApp, loading } = useApi();
  const { exibirMensagem } = useMensagem();

  const buscarOCsPendentes = useCallback(async () => {
    const data = await fetchApp("/oc/aguardando-conferencia", {}, false);
    setOcs(data && Array.isArray(data) ? data : MOCK_OCS);
  }, [fetchApp]);

  useEffect(() => {
    buscarOCsPendentes();
  }, [buscarOCsPendentes]);

  const aceitarTotal = async (oc: OC) => {
    await fetchApp(`/oc/${oc.codOC}/aceitar-total`, { method: "PUT" });
    exibirMensagem({
      tipo: "SUCESSO",
      mensagem: [`OC #${oc.codOC} aceita integralmente. RM(s) relacionadas serão atualizadas.`],
    });
    setOcs((prev) => prev.filter((o) => o.codOC !== oc.codOC));
  };

  const abrirAceitarParcial = (oc: OC) => {
    setOcSelecionada(oc);
    setModalParcialAberto(true);
  };

  const confirmarAceitarParcial = async (itensRecebidos: ItemOC[]) => {
    if (!ocSelecionada) return;
    await fetchApp(`/oc/${ocSelecionada.codOC}/aceitar-parcial`, {
      method: "PUT",
      body: JSON.stringify({ itens: itensRecebidos }),
    });
    exibirMensagem({
      tipo: "AVISO",
      mensagem: [`OC #${ocSelecionada.codOC} aceita parcialmente. NFD será emitida para os itens divergentes.`],
    });
    setOcs((prev) => prev.filter((o) => o.codOC !== ocSelecionada.codOC));
    setModalParcialAberto(false);
    setOcSelecionada(null);
  };

  const abrirRecusa = (oc: OC) => {
    setOcSelecionada(oc);
    setModalRecusaAberto(true);
  };

  const confirmarRecusa = async () => {
    if (!ocSelecionada) return;
    await fetchApp(`/oc/${ocSelecionada.codOC}/recusar`, { method: "PUT" });
    exibirMensagem({
      tipo: "ERRO",
      mensagem: [`Entrega da OC #${ocSelecionada.codOC} recusada. Gerente de Compras notificado.`],
    });
    setOcs((prev) => prev.filter((o) => o.codOC !== ocSelecionada.codOC));
    setModalRecusaAberto(false);
    setOcSelecionada(null);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Aceitar Ordem de Compra — Conferência de Entrega</h2>

      {loading && <p>Carregando...</p>}
      {!loading && ocs.length === 0 && (
        <p className="text-gray-500">Nenhuma entrega aguardando conferência.</p>
      )}

      <div className="space-y-4">
        {ocs.map((oc) => (
          <div key={oc.codOC} className="border border-gray-300 rounded-lg shadow-sm p-4 bg-white">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-bold">OC #{oc.codOC} — {oc.nomFornecedor}</p>
                <p className="text-sm text-gray-500">
                  NFE: {oc.numNFE} · Previsão: {oc.datPrevisaoEntrega}
                </p>
              </div>
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                {oc.status}
              </span>
            </div>

            <table className="w-full text-sm border-collapse mb-3">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-2 py-1 text-left">Item</th>
                  <th className="border border-gray-300 px-2 py-1 w-24">Comprado</th>
                  <th className="border border-gray-300 px-2 py-1 w-24">Recebido (NFE)</th>
                </tr>
              </thead>
              <tbody>
                {oc.itens.map((item) => (
                  <tr key={item.codItem} className={item.quantidadeRecebida < item.quantidadeComprada ? "bg-red-50" : ""}>
                    <td className="border border-gray-300 px-2 py-1">{item.descricao}</td>
                    <td className="border border-gray-300 px-2 py-1 text-center">{item.quantidadeComprada}</td>
                    <td className="border border-gray-300 px-2 py-1 text-center">{item.quantidadeRecebida}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex gap-3 justify-end">
              <Botao variante="Excluir" titulo="Recusar Entrega" onClick={() => abrirRecusa(oc)} loading={loading} />
              <Botao variante="Aviso" titulo="Aceitar Parcial" onClick={() => abrirAceitarParcial(oc)} loading={loading} />
              <Botao variante="Validar" titulo="Aceitar Total" onClick={() => aceitarTotal(oc)} loading={loading} />
            </div>
          </div>
        ))}
      </div>

      {modalParcialAberto && ocSelecionada && (
        <AceitarParcialModal
          oc={ocSelecionada}
          loading={loading}
          onClose={() => setModalParcialAberto(false)}
          onConfirm={confirmarAceitarParcial}
        />
      )}

      <CustomConfirmModal
        isOpen={modalRecusaAberto}
        onClose={() => setModalRecusaAberto(false)}
        onConfirm={confirmarRecusa}
        title="Confirmar Recusa de Entrega"
        message={`Tem certeza que deseja recusar a entrega da OC #${ocSelecionada?.codOC}? O fornecedor e o Gerente de Compras serão notificados.`}
      />
    </div>
  );
}
