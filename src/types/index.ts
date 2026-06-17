export type SupplierRating = 'A' | 'B' | 'C' | 'D';

export type QualificationType = 'business_license' | 'qualification_cert' | 'iso_cert' | 'other';

export type ContractStatus = 'active' | 'expiring' | 'expired' | 'terminated';

export interface Supplier {
  id: string;
  name: string;
  industry: string;
  rating: SupplierRating;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Qualification {
  id: string;
  supplierId: string;
  type: QualificationType;
  name: string;
  certificateNo: string;
  issueDate: string;
  expiryDate: string;
  attachment: string;
  attachmentName: string;
  createdAt: string;
}

export interface Contract {
  id: string;
  supplierId: string;
  name: string;
  amount: number;
  signDate: string;
  expiryDate: string;
  status: ContractStatus;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Evaluation {
  id: string;
  supplierId: string;
  qualityScore: number;
  deliveryScore: number;
  cooperationScore: number;
  comment: string;
  createdAt: string;
}

export interface ExpiryItem {
  id: string;
  type: 'qualification' | 'contract';
  name: string;
  supplierName: string;
  supplierId: string;
  expiryDate: string;
  daysRemaining: number;
  level: 'normal' | 'warning' | 'urgent' | 'expired';
}

export const QUALIFICATION_TYPE_LABELS: Record<QualificationType, string> = {
  business_license: '营业执照',
  qualification_cert: '资质证书',
  iso_cert: 'ISO认证',
  other: '其他',
};

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  active: '有效',
  expiring: '即将到期',
  expired: '已过期',
  terminated: '已终止',
};

export const RATING_LABELS: Record<SupplierRating, string> = {
  A: 'A级 - 优秀',
  B: 'B级 - 良好',
  C: 'C级 - 合格',
  D: 'D级 - 待改进',
};

export const INDUSTRY_OPTIONS = [
  '电子制造',
  '机械加工',
  '化工原料',
  '建筑材料',
  '包装印刷',
  '物流运输',
  '信息技术',
  '食品加工',
  '纺织服装',
  '能源电力',
  '其他',
];
