import React, { useState } from "react";
import Botao from "../components/Botao";
import { RM } from "./page";

interface SolicitarAlteracaoModalProps {
  rm: RM;
  loading: boolean;
  onClose: () => void;
  onConfirm: (observacao: string) => void;
}

const SolicitarAlteracaoModal: React.FC<SolicitarAlteracaoModalProps> = ({
  rm,
  loading,
  onClose,
  onConfirm,
}) => {
  const [observacao, setObservacao] = useState("");

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h3 className="text-xl font-bold mb-4 border-b pb-2">
          Solicitar Alteração — RM #{rm.codRM}
        </h3>

        <label className="block text-gray-700 font-medium">
          O que precisa ser alterado? *
          <textarea
            className="w-full mt-1 p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-200"
            rows={4}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Ex.: Corrigir quantidade do item 2, especificar modelo do item 1..."
          />
        </label>

        <div className="mt-6 flex justify-center gap-4 border-t pt-4">
          <Botao titulo="Cancelar" variante="Cancelar" onClick={onClose} />
          <Botao
            variante="Salvar"
            titulo="Enviar ao Solicitante"
            onClick={() => onConfirm(observacao)}
            loading={loading}
            disabled={observacao.trim().length === 0}
          />
        </div>
      </div>
    </div>
  );
};

export default SolicitarAlteracaoModal;
