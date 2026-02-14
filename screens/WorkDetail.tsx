
import React, { useState, useMemo } from 'react';
import { Work, Client, WorkStatus } from '../types';
import { ChevronLeft, Phone, MessageCircle, MapPin, Camera, Image, FileText, CheckCircle2, DollarSign, Ruler, Download, History, Package, ClipboardCheck, PenTool } from 'lucide-react';
import { generateBudgetProposal } from '../services/geminiService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { PdfProposal } from '../components/PdfProposal';
import { ServiceOrderPdf } from '../components/ServiceOrderPdf';
import { SignatureModal } from '../components/SignatureModal';

interface WorkDetailProps {
  work: Work;
  client: Client;
  onUpdateWork: (updatedWork: Work) => void;
  onBack: () => void;
}

const WorkDetail: React.FC<WorkDetailProps> = ({ work, client, onUpdateWork, onBack }) => {
  const [isGeneratingProposal, setIsGeneratingProposal] = useState(false);
  const [proposalText, setProposalText] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingServiceOrder, setIsExportingServiceOrder] = useState(false);
  
  // Signature States
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [clientSignature, setClientSignature] = useState<string | null>(null);

  const totalArea = useMemo(() => work.measurements.reduce((acc, m) => acc + m.area, 0), [work.measurements]);
  const averagePricePerM2 = totalArea > 0 ? work.totalValue / totalArea : 0;

  const handleStatusChange = (newStatus: WorkStatus) => {
    // Se o status for o mesmo, não faz nada
    if (newStatus === work.status) return;

    const newHistoryEntry = {
      status: newStatus,
      timestamp: new Date().toISOString()
    };
    
    // Garante que work.statusHistory exista (para dados antigos)
    const currentHistory = work.statusHistory || [];

    onUpdateWork({ 
      ...work, 
      status: newStatus,
      statusHistory: [...currentHistory, newHistoryEntry]
    });
  };

  const handleGenerateProposal = async () => {
    setIsGeneratingProposal(true);
    const text = await generateBudgetProposal(work, client);
    setProposalText(text);
    setIsGeneratingProposal(false);
  };

  const handleAddPhoto = () => {
    const newPhoto = {
      id: Math.random().toString(36),
      url: `https://picsum.photos/seed/${Math.random()}/400/300`,
      description: 'Foto da Instalação',
      timestamp: new Date().toISOString()
    };
    onUpdateWork({ ...work, photos: [...work.photos, newPhoto] });
  };

  const generatePdfFromElement = async (elementId: string, fileName: string, callbackStateSetter: (val: boolean) => void) => {
    callbackStateSetter(true);
    
    // Timeout aumentado para 1000ms para garantir renderização em dispositivos mais lentos
    setTimeout(async () => {
      const pdfElement = document.getElementById(elementId);
      if (!pdfElement) {
        console.error("PDF content element not found!");
        alert("Erro ao preparar o PDF. Tente novamente em alguns segundos.");
        callbackStateSetter(false);
        return;
      }

      try {
        // html2canvas config
        const canvas = await html2canvas(pdfElement, { 
          scale: 2, 
          useCORS: true, 
          allowTaint: true,
          logging: false,
          backgroundColor: '#ffffff',
          windowWidth: 1200, // Força largura desktop
          // Correção para iOS/Safari onde imagens grandes falham
          onclone: (document) => {
            const el = document.getElementById(elementId);
            if (el) el.style.display = 'block'; 
          }
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(fileName);
      } catch (error) {
        console.error("Error generating PDF:", error);
        alert("Ocorreu um erro ao gerar o arquivo. Verifique se há permissões.");
      } finally {
        callbackStateSetter(false);
      }
    }, 1000);
  };

  const handleExportPdf = () => {
    generatePdfFromElement(
      'pdf-content', 
      `Proposta-${client.name.replace(/\s/g, '_')}-${work.projectName.replace(/\s/g, '_')}.pdf`,
      setIsExportingPdf
    );
  };

  const handleExportServiceOrder = () => {
    if (!clientSignature) {
      if(confirm("Esta Ordem de Serviço ainda não foi assinada pelo cliente. Deseja coletar a assinatura agora?")) {
        setIsSignatureModalOpen(true);
        return;
      }
    }
    
    generatePdfFromElement(
      'service-order-pdf-content',
      `OS_Garantia-${client.name.replace(/\s/g, '_')}.pdf`,
      setIsExportingServiceOrder
    );
  };

  const handleSignatureConfirmed = (signature: string) => {
    setClientSignature(signature);
    // Automaticamente dispara o download após assinar
    setTimeout(() => {
       generatePdfFromElement(
        'service-order-pdf-content',
        `OS_Garantia-${client.name.replace(/\s/g, '_')}.pdf`,
        setIsExportingServiceOrder
      );
    }, 1000);
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return '';
    }
  };

  return (
    <>
      <SignatureModal 
        isOpen={isSignatureModalOpen} 
        onClose={() => setIsSignatureModalOpen(false)} 
        onConfirm={handleSignatureConfirmed}
        clientName={client.name}
      />

      {/* 
        Hidden Render for PDF Generation 
        Mudança Crítica: Usando position absolute fora da tela (left: -9999px)
        Ao invés de opacity: 0 ou hidden. Isso garante que o html2canvas "veja" o elemento.
      */}
      <div style={{ position: 'absolute', top: 0, left: '-9999px', width: '210mm', zIndex: -50 }}>
        {isExportingPdf && (
          <PdfProposal work={work} client={client} proposalText={proposalText} />
        )}
        {(isExportingServiceOrder || clientSignature) && (
          <ServiceOrderPdf work={work} client={client} signatureUrl={clientSignature} />
        )}
      </div>

      <div className="space-y-6 pb-20 animate-in fade-in duration-300">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-white border border-gray-200 rounded-xl shadow-sm"><ChevronLeft /></button>
          <h2 className="text-xl font-bold truncate">{work.projectName}</h2>
        </div>

        {/* Header Info */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              work.status === 'Concluído' ? 'bg-green-100 text-green-600' :
              work.status === 'Agendado' ? 'bg-blue-100 text-blue-600' :
              work.status === 'Cancelado' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
            }`}>
              {work.status}
            </div>
            <div className="text-right">
               <div className="text-xs text-gray-400 font-bold uppercase mb-1">Valor Final</div>
               <div className="text-xl font-bold text-green-600">R$ {work.netValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
             <div className="flex items-center gap-2">
               <div className="p-1.5 bg-gray-50 text-gray-400 rounded-lg"><Ruler size={14} /></div>
               <div>
                 <div className="text-[10px] font-bold text-gray-400 uppercase">Área Total</div>
                 <div className="text-sm font-bold text-gray-700">{totalArea.toFixed(2)} m²</div>
               </div>
             </div>
             <div className="flex items-center gap-2">
               <div className="p-1.5 bg-blue-50 text-blue-400 rounded-lg"><DollarSign size={14} /></div>
               <div>
                 <div className="text-[10px] font-bold text-gray-400 uppercase">Preço p/ m² Médio</div>
                 <div className="text-sm font-bold text-blue-600">R$ {averagePricePerM2.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</div>
               </div>
             </div>
          </div>

          <div className="pt-4 border-t border-gray-100 space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><MapPin size={18} /></div>
              <div className="text-sm">
                <div className="font-bold text-gray-900">{client.name}</div>
                <div className="text-gray-500">{client.address || 'Endereço não informado'}, {client.city || ''}</div>
              </div>
            </div>
            <div className="flex gap-3">
              <a href={`tel:${client.phone}`} className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 active:bg-gray-100">
                <Phone size={16} /> Ligar
              </a>
              <a href={`https://wa.me/${client.phone}`} className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-50 border border-green-200 rounded-xl text-sm font-bold text-green-600 active:bg-green-100">
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Work Details List */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
           <h3 className="font-bold text-gray-900">Itens do Orçamento</h3>
           <div className="space-y-3">
             {work.measurements.map((item, idx) => (
               <div key={item.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                     <div>
                       <div className="font-bold text-gray-800 text-sm">{item.type}</div>
                       <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                         <Package size={10} /> {item.material || 'Material Padrão'}
                       </div>
                     </div>
                     <div className="text-right">
                       <div className="font-bold text-gray-900 text-sm">R$ {item.price.toLocaleString('pt-BR')}</div>
                       {item.unitPrice && <div className="text-[10px] text-gray-400">R$ {item.unitPrice}/m²</div>}
                     </div>
                  </div>
                  <div className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-gray-100 inline-block">
                    {item.width}m (L) x {item.height}m (A) = <strong>{item.area.toFixed(2)}m²</strong>
                  </div>
               </div>
             ))}
           </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={handleGenerateProposal}
            disabled={isGeneratingProposal}
            className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm active:bg-gray-50 disabled:opacity-50"
          >
            <div className="bg-blue-50 text-blue-600 p-3 rounded-full"><FileText size={24} /></div>
            <span className="text-xs font-bold text-gray-700 text-center">{isGeneratingProposal ? 'Gerando...' : 'Gerar Proposta'}</span>
          </button>

          <button 
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm active:bg-gray-50 disabled:opacity-50"
          >
            <div className="bg-green-50 text-green-600 p-3 rounded-full"><Download size={24} /></div>
            <span className="text-xs font-bold text-gray-700 text-center">{isExportingPdf ? 'Exportando...' : 'Baixar Orçamento'}</span>
          </button>

          <button 
            onClick={handleExportServiceOrder}
            disabled={isExportingServiceOrder}
            className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm active:bg-gray-50 disabled:opacity-50 relative overflow-hidden"
          >
            {clientSignature && (
              <div className="absolute top-2 right-2 text-green-500">
                <CheckCircle2 size={16} fill="white" />
              </div>
            )}
            <div className={`p-3 rounded-full ${clientSignature ? 'bg-purple-100 text-purple-600' : 'bg-slate-50 text-slate-600'}`}>
              <ClipboardCheck size={24} />
            </div>
            <span className="text-xs font-bold text-gray-700 text-center">
              {isExportingServiceOrder ? 'Gerando...' : clientSignature ? 'Baixar OS Assinada' : 'Ordem de Serviço'}
            </span>
          </button>
          
          <button 
             onClick={() => setIsSignatureModalOpen(true)}
             className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm active:bg-gray-50"
          >
            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-full"><PenTool size={24} /></div>
            <span className="text-xs font-bold text-gray-700 text-center">{clientSignature ? 'Refazer Assinatura' : 'Coletar Assinatura'}</span>
          </button>
        </div>

        <button 
          onClick={handleAddPhoto}
          className="w-full flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm active:bg-gray-50"
        >
          <div className="bg-orange-50 text-orange-600 p-2 rounded-full"><Camera size={20} /></div>
          <span className="text-xs font-bold text-gray-700">Adicionar Foto da Instalação</span>
        </button>

        {/* Gemini Proposal Result */}
        {proposalText && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 shadow-sm space-y-3 animate-in fade-in slide-in-from-top duration-300">
            <div className="flex justify-between items-center">
               <h3 className="font-bold text-blue-900 flex items-center gap-2">
                 <CheckCircle2 size={18} /> Proposta Gerada por IA
               </h3>
               <button onClick={() => setProposalText('')} className="text-blue-500 text-xs font-bold">Fechar</button>
            </div>
            <div className="text-sm text-blue-800 whitespace-pre-wrap italic max-h-48 overflow-y-auto p-1">
              {proposalText}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blue-200/50">
              <button 
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-100 active:scale-95 transition-all disabled:opacity-70"
              >
                <Download size={14} /> {isExportingPdf ? 'Exportando...' : 'Exportar PDF'}
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(proposalText);
                  alert("Copiado!");
                }}
                className="w-full flex items-center justify-center gap-2 py-2 bg-white text-blue-600 border border-blue-200 rounded-lg text-xs font-bold active:bg-blue-50 transition-colors"
              >
                Copiar Texto
              </button>
            </div>
          </div>
        )}

        {/* Status History Section */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <History size={18} className="text-gray-400" />
            Histórico de Status
          </h3>
          <div className="space-y-0 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
            {work.statusHistory && work.statusHistory.length > 0 ? (
              // Slice e reverse para mostrar do mais recente para o mais antigo
              work.statusHistory.slice().reverse().map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3 relative pb-4 last:pb-0">
                  <div className={`w-10 h-10 rounded-full border-4 border-white z-10 flex items-center justify-center shrink-0 ${
                    idx === 0 ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="pt-1.5">
                    <p className={`text-sm font-bold ${idx === 0 ? 'text-gray-900' : 'text-gray-500'}`}>{entry.status}</p>
                    <p className="text-xs text-gray-400">{formatDate(entry.timestamp)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-400 text-sm">Nenhum histórico disponível.</div>
            )}
          </div>
        </div>

        {/* Status Management */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900">Atualizar Status</h3>
          <div className="grid grid-cols-2 gap-2">
            {['Agendado', 'Em Execução', 'Concluído', 'Cancelado'].map((s) => (
              <button 
                key={s}
                onClick={() => handleStatusChange(s as WorkStatus)}
                className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  work.status === s 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' 
                    : 'bg-white text-gray-500 border-gray-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Photos Gallery */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Fotos da Obra</h3>
            <span className="text-xs text-gray-400">{work.photos.length} fotos</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {work.photos.length > 0 ? (
              work.photos.map(p => (
                <div key={p.id} className="aspect-square bg-gray-200 rounded-lg overflow-hidden relative shadow-sm border border-gray-100">
                  <img src={p.url} alt={p.description} className="w-full h-full object-cover" />
                </div>
              ))
            ) : (
              <div className="col-span-3 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400">
                <Image size={32} strokeWidth={1.5} className="mb-2" />
                <span className="text-xs font-medium">Nenhuma foto anexada</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkDetail;
