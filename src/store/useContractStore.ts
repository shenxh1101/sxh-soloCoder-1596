import { create } from 'zustand';
import type { Contract } from '../types';
import { getStorage, setStorage } from '../utils/storage';
import { generateId } from '../utils/id';
import { mockContracts } from '../data/mockData';

interface ContractState {
  contracts: Contract[];
  isInitialized: boolean;
  initData: () => void;
  addContract: (contract: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContract: (id: string, data: Partial<Contract>) => void;
  deleteContract: (id: string) => void;
  getContractById: (id: string) => Contract | undefined;
  getContractsBySupplierId: (supplierId: string) => Contract[];
}

export const useContractStore = create<ContractState>((set, get) => ({
  contracts: [],
  isInitialized: false,

  initData: () => {
    if (get().isInitialized) return;

    const savedContracts = getStorage<Contract[]>('contracts', []);
    const isDataInited = getStorage<boolean>('data_inited', false);

    if (isDataInited && savedContracts.length > 0) {
      set({ contracts: savedContracts, isInitialized: true });
    } else {
      set({ contracts: mockContracts, isInitialized: true });
      setStorage('contracts', mockContracts);
    }
  },

  addContract: (contract) => {
    const now = new Date().toISOString();
    const newContract: Contract = {
      ...contract,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    const contracts = [...get().contracts, newContract];
    set({ contracts });
    setStorage('contracts', contracts);
  },

  updateContract: (id, data) => {
    const contracts = get().contracts.map((c) =>
      c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c
    );
    set({ contracts });
    setStorage('contracts', contracts);
  },

  deleteContract: (id) => {
    const contracts = get().contracts.filter((c) => c.id !== id);
    set({ contracts });
    setStorage('contracts', contracts);
  },

  getContractById: (id) => {
    return get().contracts.find((c) => c.id === id);
  },

  getContractsBySupplierId: (supplierId) => {
    return get()
      .contracts.filter((c) => c.supplierId === supplierId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
}));
