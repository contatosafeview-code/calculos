
import React from 'react';
import { Work, Client } from '../types';

interface ServiceOrderPdfProps {
  work: Work;
  client: Client;
  signatureUrl?: string | null;
}

export const ServiceOrderPdf: React.FC<ServiceOrderPdfProps> = ({ work, client, signatureUrl }) => {
  return (
    <div id="service-order-pdf-content" className="bg-white p-8 font-sans text-gray-800" style={{ width: '210mm', minHeight: '297mm' }}>
      {/* Header */}
      <header className="flex justify-between items-center pb-6 border-b-2 border-blue-600">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-700">SafeView Pro</h1>
          <p className="text-gray-500 text-sm">Instalação de Redes de Proteção</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-lg">Ordem de Serviço & Garantia</p>
          <p className="text-sm text-gray-600">OS Nº: {work.id.toUpperCase()}</p>
          <p className="text-sm text-gray-600">Data: {new Date().toLocaleDateString('pt-BR')}</p>
        </div>
      </header>

      {/* Client Info */}
      <section className="my-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
        <h2 className="text-xs font-bold uppercase text-gray-500 mb-2">Dados do Cliente</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
                <p><span className="font-bold">Nome:</span> {client.name}</p>
                <p><span className="font-bold">Endereço:</span> {client.address}</p>
                <p><span className="font-bold">Cidade:</span> {client.city}</p>
            </div>
            <div>
                <p><span className="font-bold">Telefone:</span> {client.phone}</p>
                <p><span className="font-bold">E-mail:</span> {client.email}</p>
            </div>
        </div>
      </section>

      {/* Services Executed */}
      <section className="my-6">
        <h2 className="text-sm font-bold uppercase text-gray-500 mb-2 border-b border-gray-200 pb-1">Serviços Executados</h2>
        <table className="w-full text-sm mt-2">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left font-bold py-2 px-2">Local / Material</th>
              <th className="text-center font-bold py-2 px-2">Medidas</th>
              <th className="text-center font-bold py-2 px-2">Área</th>
            </tr>
          </thead>
          <tbody>
            {work.measurements.map((item) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="py-2 px-2">
                  <div className="font-bold">{item.type}</div>
                  <div className="text-xs text-gray-500">{item.material}</div>
                </td>
                <td className="text-center py-2 px-2">{Number(item.width).toFixed(2)}m x {Number(item.height).toFixed(2)}m</td>
                <td className="text-center py-2 px-2">{Number(item.area).toFixed(2)}m²</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-2 text-right text-sm">
            <span className="font-bold">Total Instalado: </span>
            {work.measurements.reduce((acc, m) => acc + Number(m.area), 0).toFixed(2)} m²
        </div>
      </section>

      {/* Warranty Terms */}
      <section className="my-6">
        <h2 className="text-sm font-bold uppercase text-gray-500 mb-2 border-b border-gray-200 pb-1">Termo de Garantia e Instruções</h2>
        <div className="text-xs text-justify text-gray-700 space-y-2 leading-relaxed">
            <p>
                <strong>1. GARANTIA:</strong> A SafeView Pro oferece garantia de <strong>3 (três) anos</strong> contra defeitos de fabricação da rede (tratamento anti-UV e apodrecimento) e corrosão dos ganchos, a contar da data de instalação.
            </p>
            <p>
                <strong>2. EXCLUSÕES:</strong> A garantia perde a validade em casos de: cortes feitos por tesouras ou objetos cortantes; queimaduras por fogo ou pontas de cigarro; danos causados por produtos químicos; remoção ou alteração da instalação original feita pelo cliente ou terceiros; danos causados por animais (mordidas de cães, roedores, etc, salvo defeito prévio do material).
            </p>
            <p>
                <strong>3. MANUTENÇÃO E LIMPEZA:</strong> Para limpeza, utilize apenas pano úmido com água e sabão neutro. <strong>NUNCA</strong> utilize produtos químicos abrasivos, alvejantes ou removedores, pois eles danificam o tratamento UV das fibras e comprometem a resistência da rede.
            </p>
            <p>
                <strong>4. DECLARAÇÃO:</strong> O cliente declara ter conferido a instalação e recebido as instruções de uso e conservação, estando de acordo com o serviço executado.
            </p>
        </div>
      </section>

      {/* Observations */}
      {work.observations && (
          <section className="my-6 p-3 bg-yellow-50 border border-yellow-200 rounded text-xs text-gray-800">
              <span className="font-bold">Observações Técnicas:</span> {work.observations}
          </section>
      )}

      {/* Signatures */}
      <section className="mt-16 grid grid-cols-2 gap-12">
        <div className="text-center">
            <div className="border-t border-gray-800 pt-2 h-20 flex flex-col justify-end">
                <p className="font-bold text-sm">SafeView Pro</p>
                <p className="text-xs text-gray-500">Técnico Responsável</p>
            </div>
        </div>
        <div className="text-center">
            <div className="border-t border-gray-800 pt-2 relative h-20 flex flex-col justify-end">
                {signatureUrl && (
                  <img 
                    src={signatureUrl} 
                    alt="Assinatura Cliente" 
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 max-h-16 w-auto mix-blend-multiply" 
                  />
                )}
                <p className="font-bold text-sm">{client.name}</p>
                <p className="text-xs text-gray-500">Cliente</p>
            </div>
        </div>
      </section>

      <footer className="mt-auto pt-8 text-center text-[10px] text-gray-400">
        <p>Documento gerado eletronicamente em {new Date().toLocaleString('pt-BR')}</p>
        <p>SafeView Pro - Soluções em Segurança Residencial</p>
      </footer>
    </div>
  );
};
