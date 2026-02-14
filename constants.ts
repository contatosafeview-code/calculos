
import { Client, Work } from './types';

export const COLORS = {
  primary: '#2563eb', // Blue 600
  secondary: '#64748b', // Slate 500
  success: '#22c55e', // Green 500
  danger: '#ef4444', // Red 500
  warning: '#f59e0b', // Amber 500
};

export const AREA_TYPES = [
  "Sacada",
  "Janela Quarto",
  "Janela Sala",
  "Janela Cozinha",
  "Janela Banheiro",
  "Vão Escada",
  "Mezanino",
  "Piscina",
  "Quadra Esportiva",
  "Outro"
];

export const MATERIALS = [
  "Rede Polietileno 5x5 Branca (Cristal)",
  "Rede Polietileno 5x5 Preta",
  "Rede Polietileno 5x5 Areia",
  "Rede Polietileno 5x5 Marrom",
  "Rede Polietileno 3x3 (Anti-Pássaros)",
  "Rede Poliamida Têxtil (Interna)",
  "Estrutura Alumínio Branco",
  "Estrutura Alumínio Preto",
  "Estrutura Alumínio Bronze",
  "Limitador de Abertura"
];

// Valores base para cálculos (Média de mercado para redes instaladas)
export const DEFAULT_PRICE_PER_M2 = 55.00; 
export const DEFAULT_COST_PER_M2 = 20.00;

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Marcelo Silva',
    phone: '11988887777',
    email: 'marcelo@example.com',
    address: 'Rua das Flores, 123',
    city: 'São Paulo'
  },
  {
    id: 'c2',
    name: 'André Santos',
    phone: '11977776666',
    email: 'andre@example.com',
    address: 'Av. Paulista, 1000',
    city: 'São Paulo'
  }
];

export const INITIAL_WORKS: Work[] = [
  {
    id: 'w1',
    clientId: 'c1',
    projectName: 'Proteção Sacada e Quartos',
    scheduleDate: '2024-05-20',
    status: 'Agendado',
    statusHistory: [
      { status: 'Em Orçamento', timestamp: '2024-05-18T10:00:00.000Z' },
      { status: 'Agendado', timestamp: '2024-05-19T14:30:00.000Z' }
    ],
    observations: 'Cliente tem dois gatos. Usar ganchos inox.',
    measurements: [
      { 
        id: 'm1', 
        type: 'Sacada', 
        material: 'Rede Polietileno 5x5 Branca (Cristal)',
        width: 4.5, 
        height: 2.1, 
        area: 9.45, 
        unitPrice: 55.00,
        unitCost: 20.00,
        cost: 189.00, 
        price: 519.75 
      },
      { 
        id: 'm2', 
        type: 'Janela Quarto', 
        material: 'Rede Polietileno 5x5 Branca (Cristal)',
        width: 1.5, 
        height: 1.2, 
        area: 1.8, 
        unitPrice: 55.00,
        unitCost: 20.00,
        cost: 36.00, 
        price: 99.00 
      }
    ],
    totalValue: 618.75,
    discount: 0,
    netValue: 618.75,
    photos: [],
    payments: []
  },
  {
    id: 'w2',
    clientId: 'c2',
    projectName: 'Rede Escada Interna',
    scheduleDate: '2024-05-22',
    status: 'Em Orçamento',
    statusHistory: [
      { status: 'Em Orçamento', timestamp: '2024-05-21T09:15:00.000Z' }
    ],
    observations: 'Proteção para crianças pequenas.',
    measurements: [
      { 
        id: 'm3', 
        type: 'Vão Escada', 
        material: 'Rede Polietileno 5x5 Areia',
        width: 3.0, 
        height: 2.5, 
        area: 7.5, 
        unitPrice: 65.00,
        unitCost: 20.00,
        cost: 150.00, 
        price: 487.50 
      }
    ],
    totalValue: 487.50,
    discount: 5,
    netValue: 463.12,
    photos: [],
    payments: []
  }
];
