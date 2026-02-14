
import React, { useReducer, useMemo, useState } from 'react';
import { Client, Measurement } from '../types';
import { AREA_TYPES, MATERIALS, DEFAULT_PRICE_PER_M2, DEFAULT_COST_PER_M2 } from '../constants';
import { ChevronLeft, Plus, Trash2, Check, Calculator, Info, Ruler, DollarSign, Package, TrendingUp } from 'lucide-react';

// 1. Definição do Estado, Ações e Reducer
interface QuoteFormState {
  clientId: string;
  projectName: string;
  scheduleDate: string;
  observations: string;
  pricePerM2: number; // Preço base global
  measurements: Measurement[];
  discount: number;
}

type Action =
  | { type: 'UPDATE_FIELD'; payload: { field: keyof Omit<QuoteFormState, 'measurements'>; value: string | number } }
  | { type: 'ADD_MEASUREMENT' }
  | { type: 'UPDATE_MEASUREMENT'; payload: { id: string; field: keyof Measurement; value: any } }
  | { type: 'REMOVE_MEASUREMENT'; payload: { id: string } }
  | { type: 'RESET' };

const initialState: QuoteFormState = {
  clientId: '',
  projectName: '',
  scheduleDate: new Date().toISOString().split('T')[0],
  observations: '',
  pricePerM2: DEFAULT_PRICE_PER_M2,
  measurements: [],
  discount: 0,
};

function quoteReducer(state: QuoteFormState, action: Action): QuoteFormState {
  switch (action.type) {
    case 'UPDATE_FIELD': {
      const { field, value } = action.payload;
      // Se atualizar o preço base global, atualiza todos os itens que usam o preço padrão
      if (field === 'pricePerM2') {
        const newPrice = Number(value) || 0;
        return {
          ...state,
          pricePerM2: newPrice,
          measurements: state.measurements.map(m => ({
            ...m,
            unitPrice: newPrice,
            price: m.area * newPrice,
          })),
        };
      }
      return { ...state, [field]: value };
    }
    case 'ADD_MEASUREMENT': {
      const newMeasurement: Measurement = {
        id: Math.random().toString(36).substr(2, 9),
        type: AREA_TYPES[0],
        material: MATERIALS[0], // Inicializa com o primeiro material da lista
        width: 0, 
        height: 0, 
        area: 0, 
        unitPrice: state.pricePerM2, // Inicia com o preço base
        unitCost: DEFAULT_COST_PER_M2, // Inicia com o custo base
        cost: 0, 
        price: 0
      };
      return { ...state, measurements: [...state.measurements, newMeasurement] };
    }
    case 'UPDATE_MEASUREMENT': {
      const { id, field, value } = action.payload;
      return {
        ...state,
        measurements: state.measurements.map(m => {
          if (m.id === id) {
            const updated = { ...m, [field]: value };
            
            // Recalcula área se mudar dimensões
            if (field === 'width' || field === 'height') {
              const w = field === 'width' ? parseFloat(value) || 0 : Number(updated.width);
              const h = field === 'height' ? parseFloat(value) || 0 : Number(updated.height);
              updated.area = w * h;
            }

            // Recalcula preço e custo se mudar área, preço unitário ou custo unitário
            if (field === 'width' || field === 'height' || field === 'unitPrice' || field === 'unitCost') {
              const uPrice = field === 'unitPrice' ? parseFloat(value) || 0 : Number(updated.unitPrice);
              const uCost = field === 'unitCost' ? parseFloat(value) || 0 : Number(updated.unitCost);
              
              updated.price = updated.area * uPrice;
              updated.cost = updated.area * uCost;
            }

            return updated;
          }
          return m;
        }),
      };
    }
    case 'REMOVE_MEASUREMENT':
      return { ...state, measurements: state.measurements.filter(m => m.id !== action.payload.id) };
    case 'RESET':
      return initialState;
    default:
      throw new Error('Unhandled action in quoteReducer');
  }
}

// 2. Componente refatorado
interface NewQuoteProps {
  clients: Client[];
  onSave: (quoteData: any) => void;
  onCancel: () => void;
}

const NewQuote: React.FC<NewQuoteProps> = ({ clients, onSave, onCancel }) => {
  const [state, dispatch] = useReducer(quoteReducer, initialState);
  const [step, setStep] = useState(1);
  const { clientId, projectName, scheduleDate, pricePerM2, measurements, discount } = state;

  const totalValue = useMemo(() => measurements.reduce((acc, m) => acc + m.price, 0), [measurements]);
  const totalCost = useMemo(() => measurements.reduce((acc, m) => acc + m.cost, 0), [measurements]);
  const totalArea = useMemo(() => measurements.reduce((acc, m) => acc + m.area, 0), [measurements]);
  const netValue = useMemo(() => totalValue * (1 - (discount / 100)), [totalValue, discount]);
  const estimatedProfit = netValue - totalCost;

  const handleSave = () => {
    if (!clientId || !projectName) {
      alert("Por favor selecione um cliente e defina um nome para a obra.");
      return;
    }
    if (measurements.length === 0) {
      alert("Adicione pelo menos uma medição ao orçamento.");
      return;
    }

    // Sanitização final para garantir que tudo seja número
    const sanitizedMeasurements = measurements.map(m => ({
      ...m,
      width: Number(m.width),
      height: Number(m.height),
      area: Number(m.area),
      unitPrice: Number(m.unitPrice),
      unitCost: Number(m.unitCost),
      price: Number(m.price),
      cost: Number(m.cost)
    }));

    onSave({ ...state, measurements: sanitizedMeasurements, totalValue, netValue });
    dispatch({ type: 'RESET' });
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="p-2 text-gray-500"><ChevronLeft /></button>
        <h2 className="text-xl font-bold">Novo Orçamento</h2>
        <div className="w-10"></div>
      </div>

      <div className="flex justify-between items-center mb-8 px-2">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className="flex flex-col items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step > s ? <Check size={16} /> : s}
            </div>
            <div className="h-1 w-full mt-2 relative">
               <div className={`absolute inset-0 rounded-full bg-gray-200`}></div>
               {step >= s && <div className={`absolute inset-0 rounded-full bg-blue-600 transition-all duration-300`} style={{ width: step > s ? '100%' : '50%' }}></div>}
            </div>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4 animate-in slide-in-from-right">
          <h3 className="text-lg font-bold">1. Selecionar Cliente</h3>
          <div className="space-y-3">
            {clients.length > 0 ? clients.map(c => (
              <button key={c.id} onClick={() => dispatch({ type: 'UPDATE_FIELD', payload: { field: 'clientId', value: c.id } })}
                className={`w-full text-left p-4 rounded-xl border transition-all ${clientId === c.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'}`}>
                <div className="font-bold">{c.name}</div>
                <div className="text-xs text-gray-500">{c.city} • {c.phone}</div>
              </button>
            )) : <p className="text-center py-10 text-gray-400">Nenhum cliente cadastrado.</p>}
          </div>
          <button disabled={!clientId} onClick={() => setStep(2)}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-200 disabled:opacity-50 mt-4 active:scale-95 transition-transform">
            Continuar
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-in slide-in-from-right">
          <h3 className="text-lg font-bold">2. Configuração do Projeto</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Nome da Obra</label>
              <input type="text" placeholder="Ex: Sacada e Janelas - Marcelo"
                className="w-full p-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={projectName}
                onChange={e => dispatch({ type: 'UPDATE_FIELD', payload: { field: 'projectName', value: e.target.value } })}
              />
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
               <div className="flex items-center gap-2 mb-2">
                 <Info size={16} className="text-blue-600" />
                 <label className="text-xs font-bold text-blue-900 uppercase">Preço p/ m² Base (Sugestão)</label>
               </div>
               <div className="flex items-center gap-3">
                 <span className="text-lg font-bold text-blue-600">R$</span>
                 <input type="number"
                  className="flex-1 p-2 bg-white border border-blue-200 rounded-lg font-bold text-lg text-blue-700 outline-none focus:ring-2 focus:ring-blue-500"
                  value={pricePerM2}
                  onChange={e => dispatch({ type: 'UPDATE_FIELD', payload: { field: 'pricePerM2', value: e.target.value } })}
                />
               </div>
               <p className="text-[10px] text-blue-400 mt-2">Este valor será usado como padrão para novos itens, mas você poderá editar o preço de cada item individualmente.</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Data do Orçamento</label>
              <input type="date" className="w-full p-4 bg-white border border-gray-200 rounded-xl outline-none"
                value={scheduleDate}
                onChange={e => dispatch({ type: 'UPDATE_FIELD', payload: { field: 'scheduleDate', value: e.target.value } })}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setStep(1)} className="flex-1 py-4 border border-gray-200 rounded-2xl font-bold text-gray-500 active:bg-gray-50">Voltar</button>
            <button onClick={() => setStep(3)} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold active:bg-blue-700">Adicionar Itens</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-in slide-in-from-right relative">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">3. Calcular Itens (Medições)</h3>
            <button onClick={() => dispatch({ type: 'ADD_MEASUREMENT' })} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-100 active:scale-95 transition-transform">
              <Plus size={18} /> Novo Item
            </button>
          </div>
          <div className="space-y-4">
            {measurements.map((m, idx) => (
              <div key={m.id} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Item {idx + 1}</span>
                  <button onClick={() => dispatch({ type: 'REMOVE_MEASUREMENT', payload: { id: m.id } })} className="text-red-500 p-1 active:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {/* Tipo e Material */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Local</label>
                    <select className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold truncate" value={m.type}
                      onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'type', value: e.target.value } })}>
                      {AREA_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Material</label>
                    <select className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold truncate" value={m.material}
                      onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'material', value: e.target.value } })}>
                      {MATERIALS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  {/* Dimensões */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Largura (m)</label>
                    <input type="number" step="0.01" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold"
                      value={m.width || ''} placeholder="0,00"
                      onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'width', value: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Altura (m)</label>
                    <input type="number" step="0.01" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold"
                      value={m.height || ''} placeholder="0,00"
                      onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'height', value: e.target.value } })}
                    />
                  </div>

                  {/* Preços e Custos (Side by Side) */}
                  <div className="col-span-2 grid grid-cols-2 gap-3 bg-gray-50 p-2 rounded-xl border border-gray-100 mt-2">
                    <div>
                      <label className="text-[10px] font-bold text-blue-500 uppercase flex items-center gap-1 mb-1">
                        <DollarSign size={10} /> Venda (R$/m²)
                      </label>
                      <input type="number" step="0.01" className="w-full p-2 bg-white border border-blue-200 rounded-lg font-bold text-blue-700 shadow-sm"
                        value={m.unitPrice || ''}
                        onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'unitPrice', value: e.target.value } })}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-1">
                        <TrendingUp size={10} /> Custo (R$/m²)
                      </label>
                      <input type="number" step="0.01" className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-600 shadow-sm"
                        value={m.unitCost || ''}
                        onChange={e => dispatch({ type: 'UPDATE_MEASUREMENT', payload: { id: m.id, field: 'unitCost', value: e.target.value } })}
                      />
                    </div>
                  </div>

                  {/* Totais */}
                  <div className="col-span-2 bg-slate-800 rounded-xl p-3 flex justify-between items-center text-white mt-1 shadow-md">
                    <div className="flex items-center gap-2">
                       <Ruler size={14} className="text-slate-400" />
                       <span className="text-sm font-bold">{Number(m.area).toFixed(2)} m²</span>
                    </div>
                    <div className="font-bold text-lg text-green-400">R$ {Number(m.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                  </div>
                </div>
              </div>
            ))}
            {measurements.length === 0 && (
              <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-3xl text-gray-400 bg-white">
                <Calculator size={48} className="mx-auto mb-3 opacity-20" />
                <p className="font-medium text-sm">Toque em "Novo Item" para<br/>começar os cálculos da obra.</p>
              </div>
            )}
          </div>

          {measurements.length > 0 && (
            <div className="fixed bottom-20 left-4 right-4 bg-white border border-gray-200 p-4 rounded-2xl shadow-2xl flex justify-between items-center z-40 max-w-lg mx-auto">
               <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Total Parcial ({measurements.length} itens)</div>
                  <div className="text-lg font-bold text-gray-900">{totalArea.toFixed(2)} m²</div>
               </div>
               <div className="text-right">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Valor Total</div>
                  <div className="text-xl font-black text-blue-600">R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
               </div>
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <button onClick={() => setStep(2)} className="flex-1 py-4 border border-gray-200 rounded-2xl font-bold text-gray-500 active:bg-gray-50">Voltar</button>
            <button onClick={() => setStep(4)} disabled={measurements.length === 0} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold disabled:opacity-50 shadow-lg shadow-blue-200">Ver Resumo Final</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6 animate-in slide-in-from-right">
          <h3 className="text-lg font-bold">4. Resumo Final do Orçamento</h3>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
              <span className="text-gray-500 font-medium">Quantidade de Itens:</span>
              <span className="font-bold text-gray-900">{measurements.length}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
              <span className="text-gray-500 font-medium">Área Total da Obra:</span>
              <span className="font-bold text-gray-900">{totalArea.toFixed(2)} m²</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
              <span className="text-gray-500 font-medium">Custo Estimado (Material):</span>
              <span className="font-bold text-red-400">R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
              <span className="text-gray-500 font-medium">Valor Bruto:</span>
              <span className="font-bold text-gray-900">R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center text-sm bg-blue-50 p-3 rounded-xl">
              <span className="text-blue-700 font-bold">Desconto (%):</span>
              <input type="number" className="w-20 p-2 bg-white border border-blue-200 rounded-lg text-right font-bold text-blue-600 outline-none focus:ring-2 focus:ring-blue-500"
                value={discount}
                onChange={e => dispatch({ type: 'UPDATE_FIELD', payload: { field: 'discount', value: parseFloat(e.target.value) || 0 } })}
              />
            </div>
            
            <div className="pt-2 flex justify-between items-center">
              <div className="text-xs font-bold text-gray-400 uppercase">Lucro Estimado:</div>
              <div className="text-sm font-bold text-emerald-600">R$ {estimatedProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <div className="text-lg font-black text-gray-900 uppercase tracking-tighter">Preço Final:</div>
              <div className="text-2xl font-black text-green-600">R$ {netValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>
          <div className="space-y-2">
             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Detalhamento para Conferência</h4>
             <div className="space-y-2">
                {measurements.map(m => (
                  <div key={m.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-gray-800 text-sm">{m.type}</div>
                        <div className="text-gray-500 flex items-center gap-1">
                           <Package size={10} /> {m.material}
                        </div>
                        <div className="text-gray-400 mt-0.5">{m.width}m x {m.height}m</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-900 text-sm">R$ {Number(m.price).toLocaleString('pt-BR')}</div>
                        <div className="text-gray-400 text-[10px]">Venda: R$ {m.unitPrice}/m²</div>
                        <div className="text-red-300 text-[10px]">Custo: R$ {m.unitCost}/m²</div>
                      </div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
          <div className="flex gap-3 pt-6">
            <button onClick={() => setStep(3)} className="flex-1 py-4 border border-gray-200 rounded-2xl font-bold text-gray-500 active:bg-gray-50">Ajustar Itens</button>
            <button onClick={handleSave} className="flex-2 py-4 bg-green-600 text-white rounded-2xl font-black shadow-xl shadow-green-200 flex items-center justify-center gap-3 active:scale-95 transition-transform">
              <Check size={24} /> SALVAR ORÇAMENTO
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewQuote;
