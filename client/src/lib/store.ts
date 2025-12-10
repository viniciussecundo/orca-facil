import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Customer, Service, Budget, BudgetItem } from './types';
import { nanoid } from 'nanoid';

interface StoreState {
  customers: Customer[];
  services: Service[];
  budgets: Budget[];
  
  // Actions
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (id: string, service: Partial<Service>) => void;
  deleteService: (id: string) => void;
  
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt'>) => string; // Returns ID
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  duplicateBudget: (id: string) => void;
  deleteBudget: (id: string) => void;
}

// Initial Mock Data
const initialCustomers: Customer[] = [
  { id: '1', name: 'Empresa ABC Ltda', email: 'contato@abc.com', phone: '11 99999-9999', createdAt: new Date().toISOString() },
  { id: '2', name: 'João da Silva', email: 'joao@email.com', phone: '11 98888-8888', createdAt: new Date().toISOString() },
];

const initialServices: Service[] = [
  { id: '1', name: 'Consultoria Técnica', description: 'Hora técnica de consultoria especializada', defaultPrice: 250 },
  { id: '2', name: 'Instalação de Software', description: 'Instalação e configuração de ambiente', defaultPrice: 500 },
  { id: '3', name: 'Manutenção Mensal', description: 'Pacote de manutenção preventiva', defaultPrice: 1200 },
];

const initialBudgets: Budget[] = [
  { 
    id: '1', 
    customerId: '1', 
    status: 'draft', 
    createdAt: new Date().toISOString(), 
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    discount: 0,
    items: [
      { id: '1', serviceId: '1', name: 'Consultoria Técnica', description: 'Levantamento de requisitos', quantity: 4, unitPrice: 250 },
      { id: '2', serviceId: '2', name: 'Instalação de Software', description: 'Servidor principal', quantity: 1, unitPrice: 500 }
    ]
  }
];

// Simple nanoid replacement for frontend-only
const generateId = () => Math.random().toString(36).substring(2, 9);

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      customers: initialCustomers,
      services: initialServices,
      budgets: initialBudgets,

      addCustomer: (data) => set((state) => ({
        customers: [...state.customers, { ...data, id: generateId(), createdAt: new Date().toISOString() }]
      })),
      
      updateCustomer: (id, data) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...data } : c)
      })),
      
      deleteCustomer: (id) => set((state) => ({
        customers: state.customers.filter(c => c.id !== id)
      })),

      addService: (data) => set((state) => ({
        services: [...state.services, { ...data, id: generateId() }]
      })),
      
      updateService: (id, data) => set((state) => ({
        services: state.services.map(s => s.id === id ? { ...s, ...data } : s)
      })),
      
      deleteService: (id) => set((state) => ({
        services: state.services.filter(s => s.id !== id)
      })),

      addBudget: (data) => {
        const id = generateId();
        set((state) => ({
          budgets: [...state.budgets, { ...data, id, createdAt: new Date().toISOString() }]
        }));
        return id;
      },
      
      updateBudget: (id, data) => set((state) => ({
        budgets: state.budgets.map(b => b.id === id ? { ...b, ...data } : b)
      })),
      
      duplicateBudget: (id) => set((state) => {
        const original = state.budgets.find(b => b.id === id);
        if (!original) return {};
        return {
          budgets: [...state.budgets, { 
            ...original, 
            id: generateId(), 
            status: 'draft', 
            createdAt: new Date().toISOString(),
            items: original.items.map(item => ({ ...item, id: generateId() })) 
          }]
        };
      }),
      
      deleteBudget: (id) => set((state) => ({
        budgets: state.budgets.filter(b => b.id !== id)
      })),
    }),
    {
      name: 'budget-app-storage',
    }
  )
);
