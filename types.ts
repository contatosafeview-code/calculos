
export type WorkStatus = 'Em Orçamento' | 'Agendado' | 'Em Execução' | 'Concluído' | 'Cancelado';

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
}

export interface Measurement {
  id: string;
  type: string; // "Sacada", "Janela Quarto", etc.
  material: string; // Novo: Tipo do material (ex: Vidro 8mm)
  width: number;
  height: number;
  area: number;
  unitPrice: number; // Preço de venda por m²
  unitCost: number; // Novo: Custo do material por m²
  cost: number; // Custo total do item (Area * unitCost)
  price: number; // Preço total do item (Area * unitPrice)
}

export interface Photo {
  id: string;
  url: string;
  description: string;
  timestamp: string;
}

export interface Payment {
  amount: number;
  method: string;
  date: string;
}

export interface StatusHistoryEntry {
  status: WorkStatus;
  timestamp: string;
}

export interface Work {
  id: string;
  clientId: string;
  projectName: string;
  scheduleDate: string;
  status: WorkStatus;
  statusHistory: StatusHistoryEntry[];
  observations: string;
  measurements: Measurement[];
  totalValue: number;
  discount: number;
  netValue: number;
  photos: Photo[];
  payments: Payment[];
}
