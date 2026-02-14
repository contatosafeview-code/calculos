
import React from 'react';
import { Work, Client } from '../types';

interface PdfProposalProps {
  work: Work;
  client: Client;
  proposalText: string;
}

export const PdfProposal: React.FC<PdfProposalProps> = ({ work, client, proposalText }) => {
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('pt-BR');
    } catch {
      return '';
    }
  };

  return (
    <div id="pdf-content" className="bg-white p-8 font-sans text-gray-800" style={{ width: '210mm', minHeight: '297mm' }}>
      {/* Header */}
      <header className="flex justify-between items-center pb-6 border-b-2 border-blue-600">
        <div>
          <h1 className="text-4xl font-extrabold text-blue-700">SafeView Pro</h1>
          <p className="text-gray-500">Soluções em Redes de Proteção</p>
        </div>
        <div className="text-right">
          <p className="font-bold">Proposta Comercial</p>
          <p className="text-sm text-gray-600">Data: {formatDate(work.scheduleDate)}</p>
          <p className="text-sm text-gray-600">Validade: 30 dias</p>
        </div>
      </header>

      {/* Client Info */}
      <section className="my-8">
        <h2 className="text-sm font-bold uppercase text-gray-500 mb-2">Preparado para</h2>
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="font-bold text-lg text-gray-900">{client.name}</p>
          <p className="text-sm text-gray-600">
            {client.address ? client.address : 'Endereço não cadastrado'}
            {client.city ? `, ${client.city}` : ''}
          </p>
          <p className="text-sm text-gray-600">{client.phone} {client.email ? `| ${client.email}` : ''}</p>
        </div>
      </section>

      {/* Project */}
      <section className="my-8">
        <h2 className="text-sm font-bold uppercase text-gray-500 mb-2">Projeto</h2>
        <p className="text-lg font-bold text-gray-800">{work.projectName}</p>
      </section>

      {/* Gemini Proposal Text */}
      {proposalText && (
        <section className="my-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
           <h3 className="font-bold text-blue-800 mb-2">Introdução à Proposta</h3>
           <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{proposalText}</p>
        </section>
      )}

      {/* Measurements Table */}
      <section className="my-8">
        <h2 className="text-sm font-bold uppercase text-gray-500 mb-2">Detalhamento dos Serviços</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left font-bold uppercase py-2">Item / Material</th>
              <th className="text-right font-bold uppercase py-2">Medidas (L x A)</th>
              <th className="text-right font-bold uppercase py-2">Área (m²)</th>
              <th className="text-right font-bold uppercase py-2">Valor (R$)</th>
            </tr>
          </thead>
          <tbody>
            {work.measurements.map((item) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="py-3">
                  <div className="font-bold">{item.type}</div>
                  <div className="text-xs text-gray-500">{item.material}</div>
                </td>
                <td className="text-right py-3">{Number(item.width).toFixed(2)}m x {Number(item.height).toFixed(2)}m</td>
                <td className="text-right py-3">{Number(item.area).toFixed(2)}</td>
                <td className="text-right py-3">{Number(item.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Financial Summary */}
      <section className="flex justify-end my-8">
        <div className="w-full max-w-sm space-y-3">
          <div className="flex justify-between text-base">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">R$ {work.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          {work.discount > 0 && (
            <div className="flex justify-between text-base">
              <span className="text-gray-600">Desconto ({work.discount}%):</span>
              <span className="font-medium text-red-500">- R$ {(work.totalValue * work.discount / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="!mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg uppercase text-blue-800">Valor Final:</span>
              <span className="font-black text-2xl text-blue-700">R$ {work.netValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Status History */}
      {work.statusHistory && work.statusHistory.length > 0 && (
        <section className="my-8 border-t border-gray-100 pt-6">
          <h2 className="text-sm font-bold uppercase text-gray-500 mb-4">Histórico de Status</h2>
          <div className="space-y-2">
            {work.statusHistory.map((entry, index) => (
              <div key={index} className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded border border-gray-100">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    entry.status === 'Concluído' ? 'bg-green-500' :
                    entry.status === 'Em Orçamento' ? 'bg-amber-500' :
                    entry.status === 'Agendado' ? 'bg-blue-500' : 'bg-gray-400'
                  }`}></div>
                  <span className="font-bold text-gray-700">{entry.status}</span>
                </div>
                <span className="text-gray-500">
                    {(() => {
                        try {
                            return new Date(entry.timestamp).toLocaleString('pt-BR');
                        } catch {
                            return '';
                        }
                    })()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
      
      {/* Footer */}
      <footer className="pt-6 border-t border-gray-200 text-center text-xs text-gray-500 mt-16">
        <p>Agradecemos a oportunidade de apresentar esta proposta.</p>
        <p className="font-bold">SafeView Pro | (11) 91234-5678 | contato@safeview.pro</p>
      </footer>
    </div>
  );
};
