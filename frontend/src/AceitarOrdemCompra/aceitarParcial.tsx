import React, { useState } from "react";
import Botao from "../components/Botao";
import { OC, ItemOC } from "./page";

interface AceitarParcialModalProps {
  oc: OC;
  loading: boolean;
  onClose: () => void;
  onConfirm: (itens: ItemOC[]) => void;
}

const AceitarParcialModal: React.FC<AceitarParcialModalProps> = ({
  oc,
  loading,
  onClose,
  onConfirm,
}) => {
  const [itens, setItens] = useState<ItemOC[]>(oc.itens);

  const atualizarQuantidade = (codItem: number, valor: number) => {
    setItens((prev) =>
      prev.map((item) =>
        item.codItem === codItem
          ? { ...item, quantidadeRecebida: Math.max(0, Math.min(valor, item.quantidadeComprada)) }
          : item
      )
    );
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg">
        <h3 className="text-xl font-bold mb-4 border-b pb-2">
          Aceitar Parcialmente — OC #{oc.codOC}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Ajuste a quantidade efetivamente recebida. Itens abaixo do comprado gerarão Nota Fiscal
          de Devolução (NFD).
        </p>

        <table className="w-full text-sm border-collapse mb-4">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-1 text-left">Item</th>
              <th className="border border-gray-300 px-2 py-1 w-24">Comprado</th>
              <th className="border border-gray-300 px-2 py-1 w-28">Recebido</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item) => (
              <tr key={item.codItem}>
                <td className="border border-gray-300 px-2 py-1">{item.descricao}</td>
                <td className="border border-gray-300 px-2 py-1 text-center">{item.quantidadeComprada}</td>
                <td className="border border-gray-300 px-2 py-1">
                  <input
                    type="number"
                    min={0}
                    max={item.quantidadeComprada}
                    value={item.quantidadeRecebida}
                    onChange={(e) => atualizarQuantidade(item.codItem, Number(e.target.value))}
                    className="w-full p-1 border border-gray-400 rounded text-center"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-center gap-4 border-t pt-4">
          <Botao titulo="Cancelar" variante="Cancelar" onClick={onClose} />
          <Botao
            variante="Salvar"
            titulo="Confirmar Aceite Parcial"
            onClick={() => onConfirm(itens)}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default AceitarParcialModal;
