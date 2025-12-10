export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  defaultPrice: number;
}

export interface BudgetItem {
  id: string;
  serviceId?: string; // If null, it's a manual custom item
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Budget {
  id: string;
  customerId: string;
  items: BudgetItem[];
  status: 'draft' | 'completed';
  createdAt: string;
  validUntil: string;
  notes?: string;
  discount: number;
}

export interface AppState {
  customers: Customer[];
  services: Service[];
  budgets: Budget[];
}
