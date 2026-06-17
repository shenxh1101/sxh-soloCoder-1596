import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
} from 'lucide-react';
import { useContractStore } from '@/store/useContractStore';
import { useSupplierStore } from '@/store/useSupplierStore';
import { getTodayStr, addDays } from '@/utils/date';
import type { ContractStatus } from '@/types';

export default function ContractForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { getContractById, addContract, updateContract } = useContractStore();
  const { suppliers } = useSupplierStore();

  const [formData, setFormData] = useState<{
    supplierId: string;
    name: string;
    amount: number;
    signDate: string;
    expiryDate: string;
    status: ContractStatus;
    description: string;
  }>({
    supplierId: '',
    name: '',
    amount: 0,
    signDate: getTodayStr(),
    expiryDate: addDays(getTodayStr(), 365),
    status: 'active',
    description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const contract = getContractById(id);
      if (contract) {
        setFormData({
          supplierId: contract.supplierId,
          name: contract.name,
          amount: contract.amount,
          signDate: contract.signDate,
          expiryDate: contract.expiryDate,
          status: contract.status,
          description: contract.description,
        });
      }
    } else if (suppliers.length > 0) {
      setFormData((prev) => ({ ...prev, supplierId: suppliers[0].id }));
    }
  }, [isEdit, id, getContractById, suppliers]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入合同名称';
    if (!formData.supplierId) newErrors.supplierId = '请选择供应商';
    if (formData.amount <= 0) newErrors.amount = '请输入有效的合同金额';
    if (!formData.signDate) newErrors.signDate = '请选择签订日期';
    if (!formData.expiryDate) newErrors.expiryDate = '请选择到期日期';
    if (formData.signDate && formData.expiryDate && new Date(formData.signDate) >= new Date(formData.expiryDate)) {
      newErrors.expiryDate = '到期日期必须晚于签订日期';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && id) {
      updateContract(id, formData);
      navigate(`/contracts/${id}`);
    } else {
      addContract(formData);
      navigate('/contracts');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() =>
            navigate(isEdit && id ? `/contracts/${id}` : '/contracts')
          }
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? '编辑合同' : '新增合同'}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            合同信息
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">
                合同名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`input ${errors.name ? 'border-red-500' : ''}`}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="请输入合同名称"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="label">
                关联供应商 <span className="text-red-500">*</span>
              </label>
              <select
                className={`select ${errors.supplierId ? 'border-red-500' : ''}`}
                value={formData.supplierId}
                onChange={(e) =>
                  setFormData({ ...formData, supplierId: e.target.value })
                }
              >
                <option value="">请选择供应商</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {errors.supplierId && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.supplierId}
                </p>
              )}
            </div>

            <div>
              <label className="label">
                合同金额（元） <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                className={`input ${errors.amount ? 'border-red-500' : ''}`}
                value={formData.amount || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="请输入合同金额"
                min="0"
              />
              {errors.amount && (
                <p className="mt-1 text-sm text-red-500">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="label">
                签订日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                className={`input ${errors.signDate ? 'border-red-500' : ''}`}
                value={formData.signDate}
                onChange={(e) =>
                  setFormData({ ...formData, signDate: e.target.value })
                }
              />
              {errors.signDate && (
                <p className="mt-1 text-sm text-red-500">{errors.signDate}</p>
              )}
            </div>

            <div>
              <label className="label">
                到期日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                className={`input ${errors.expiryDate ? 'border-red-500' : ''}`}
                value={formData.expiryDate}
                onChange={(e) =>
                  setFormData({ ...formData, expiryDate: e.target.value })
                }
              />
              {errors.expiryDate && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.expiryDate}
                </p>
              )}
            </div>

            <div>
              <label className="label">合同状态</label>
              <select
                className="select"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as ContractStatus,
                  })
                }
              >
                <option value="active">有效</option>
                <option value="expiring">即将到期</option>
                <option value="expired">已过期</option>
                <option value="terminated">已终止</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">合同描述</label>
              <textarea
                className="input min-h-32"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="请输入合同描述、主要条款等信息..."
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(isEdit && id ? `/contracts/${id}` : '/contracts')
            }
            className="btn-secondary"
          >
            取消
          </button>
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" />
            {isEdit ? '保存修改' : '创建合同'}
          </button>
        </div>
      </form>
    </div>
  );
}
