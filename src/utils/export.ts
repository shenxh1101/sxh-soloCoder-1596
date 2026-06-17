import * as XLSX from 'xlsx';
import type { Supplier, Contract, Qualification } from '../types';
import { QUALIFICATION_TYPE_LABELS, RATING_LABELS } from '../types';
import { formatDate } from './date';

export const exportSuppliersToExcel = (
  suppliers: Supplier[],
  qualifications: Qualification[]
): void => {
  const supplierData = suppliers.map((supplier) => {
    const supplierQualifications = qualifications.filter(
      (q) => q.supplierId === supplier.id
    );
    const qualSummary = supplierQualifications
      .map(
        (q) =>
          `${QUALIFICATION_TYPE_LABELS[q.type]}(${q.name}, 到期:${formatDate(q.expiryDate)})`
      )
      .join('; ');

    return {
      '供应商名称': supplier.name,
      '所属行业': supplier.industry,
      '供应商评级': RATING_LABELS[supplier.rating],
      '联系人': supplier.contactPerson,
      '联系电话': supplier.phone,
      '邮箱': supplier.email,
      '地址': supplier.address,
      '资质情况': qualSummary || '暂无资质信息',
      '备注': supplier.description,
      '创建时间': formatDate(supplier.createdAt),
    };
  });

  const ws = XLSX.utils.json_to_sheet(supplierData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '供应商名录');

  ws['!cols'] = [
    { wch: 25 },
    { wch: 15 },
    { wch: 12 },
    { wch: 10 },
    { wch: 15 },
    { wch: 25 },
    { wch: 30 },
    { wch: 60 },
    { wch: 30 },
    { wch: 12 },
  ];

  XLSX.writeFile(wb, `供应商名录_${formatDate(new Date().toISOString())}.xlsx`);
};

export const exportContractsToExcel = (
  contracts: Contract[],
  suppliers: Supplier[]
): void => {
  const supplierMap = new Map(suppliers.map((s) => [s.id, s.name]));

  const contractData = contracts.map((contract) => ({
    '合同名称': contract.name,
    '供应商名称': supplierMap.get(contract.supplierId) || '未知',
    '合同金额(元)': contract.amount,
    '签订日期': formatDate(contract.signDate),
    '到期日期': formatDate(contract.expiryDate),
    '合同状态': getContractStatusText(contract.status),
    '合同描述': contract.description,
  }));

  const ws = XLSX.utils.json_to_sheet(contractData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '合同台账');

  ws['!cols'] = [
    { wch: 30 },
    { wch: 25 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 40 },
  ];

  XLSX.writeFile(wb, `合同台账_${formatDate(new Date().toISOString())}.xlsx`);
};

const getContractStatusText = (status: string): string => {
  const map: Record<string, string> = {
    active: '有效',
    expiring: '即将到期',
    expired: '已过期',
    terminated: '已终止',
  };
  return map[status] || status;
};
