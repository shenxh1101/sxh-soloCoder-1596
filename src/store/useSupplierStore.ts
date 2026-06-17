import { create } from 'zustand';
import type { Supplier, Qualification, Evaluation } from '../types';
import { getStorage, setStorage } from '../utils/storage';
import { generateId } from '../utils/id';
import { mockSuppliers, mockQualifications, mockEvaluations } from '../data/mockData';

interface SupplierState {
  suppliers: Supplier[];
  qualifications: Qualification[];
  evaluations: Evaluation[];
  isInitialized: boolean;
  initData: () => void;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => Supplier;
  updateSupplier: (id: string, data: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  getSupplierById: (id: string) => Supplier | undefined;
  addQualification: (qualification: Omit<Qualification, 'id' | 'createdAt'>) => void;
  updateQualification: (id: string, data: Partial<Qualification>) => void;
  deleteQualification: (id: string) => void;
  getQualificationsBySupplierId: (supplierId: string) => Qualification[];
  addEvaluation: (evaluation: Omit<Evaluation, 'id' | 'createdAt'>) => void;
  getEvaluationsBySupplierId: (supplierId: string) => Evaluation[];
  getLatestEvaluation: (supplierId: string) => Evaluation | undefined;
}

export const useSupplierStore = create<SupplierState>((set, get) => ({
  suppliers: [],
  qualifications: [],
  evaluations: [],
  isInitialized: false,

  initData: () => {
    if (get().isInitialized) return;

    const savedSuppliers = getStorage<Supplier[]>('suppliers', []);
    const savedQualifications = getStorage<Qualification[]>('qualifications', []);
    const savedEvaluations = getStorage<Evaluation[]>('evaluations', []);
    const isDataInited = getStorage<boolean>('data_inited', false);

    if (isDataInited && savedSuppliers.length > 0) {
      set({
        suppliers: savedSuppliers,
        qualifications: savedQualifications,
        evaluations: savedEvaluations,
        isInitialized: true,
      });
    } else {
      set({
        suppliers: mockSuppliers,
        qualifications: mockQualifications,
        evaluations: mockEvaluations,
        isInitialized: true,
      });
      setStorage('suppliers', mockSuppliers);
      setStorage('qualifications', mockQualifications);
      setStorage('evaluations', mockEvaluations);
      setStorage('data_inited', true);
    }
  },

  addSupplier: (supplier) => {
    const now = new Date().toISOString();
    const newSupplier: Supplier = {
      ...supplier,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    const suppliers = [...get().suppliers, newSupplier];
    set({ suppliers });
    setStorage('suppliers', suppliers);
    return newSupplier;
  },

  updateSupplier: (id, data) => {
    const suppliers = get().suppliers.map((s) =>
      s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s
    );
    set({ suppliers });
    setStorage('suppliers', suppliers);
  },

  deleteSupplier: (id) => {
    const suppliers = get().suppliers.filter((s) => s.id !== id);
    const qualifications = get().qualifications.filter((q) => q.supplierId !== id);
    const evaluations = get().evaluations.filter((e) => e.supplierId !== id);
    set({ suppliers, qualifications, evaluations });
    setStorage('suppliers', suppliers);
    setStorage('qualifications', qualifications);
    setStorage('evaluations', evaluations);
  },

  getSupplierById: (id) => {
    return get().suppliers.find((s) => s.id === id);
  },

  addQualification: (qualification) => {
    const newQualification: Qualification = {
      ...qualification,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const qualifications = [...get().qualifications, newQualification];
    set({ qualifications });
    setStorage('qualifications', qualifications);
  },

  updateQualification: (id, data) => {
    const qualifications = get().qualifications.map((q) =>
      q.id === id ? { ...q, ...data } : q
    );
    set({ qualifications });
    setStorage('qualifications', qualifications);
  },

  deleteQualification: (id) => {
    const qualifications = get().qualifications.filter((q) => q.id !== id);
    set({ qualifications });
    setStorage('qualifications', qualifications);
  },

  getQualificationsBySupplierId: (supplierId) => {
    return get().qualifications.filter((q) => q.supplierId === supplierId);
  },

  addEvaluation: (evaluation) => {
    const newEvaluation: Evaluation = {
      ...evaluation,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const evaluations = [...get().evaluations, newEvaluation];
    set({ evaluations });
    setStorage('evaluations', evaluations);
  },

  getEvaluationsBySupplierId: (supplierId) => {
    return get()
      .evaluations.filter((e) => e.supplierId === supplierId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getLatestEvaluation: (supplierId) => {
    const evals = get().getEvaluationsBySupplierId(supplierId);
    return evals.length > 0 ? evals[0] : undefined;
  },
}));
