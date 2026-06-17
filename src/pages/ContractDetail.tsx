import { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  FileText,
  Building2,
  DollarSign,
  Calendar,
  Clock,
  FileCheck,
} from 'lucide-react';
import { useState } from 'react';
import { useContractStore } from '@/store/useContractStore';
import { useSupplierStore } from '@/store/useSupplierStore';
import { ContractStatusBadge } from '@/components/common/Badges';
import { formatDate, getDaysRemaining } from '@/utils/date';
import { isExpired, isExpiringSoon } from '@/utils/date';
import type { ContractStatus } from '@/types';

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getContractById, deleteContract } = useContractStore();
  const { getSupplierById } = useSupplierStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const contract = useMemo(() => (id ? getContractById(id) : undefined), [
    id,
    getContractById,
  ]);

  const supplier = useMemo(
    () => (contract ? getSupplierById(contract.supplierId) : undefined),
    [contract, getSupplierById]
  );

  if (!contract) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>合同不存在</p>
          <button
            onClick={() => navigate('/contracts')}
            className="mt-4 btn-primary"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const daysRemaining = getDaysRemaining(contract.expiryDate);
  let displayStatus: ContractStatus = contract.status;
  if (isExpired(contract.expiryDate)) {
    displayStatus = 'expired';
  } else if (isExpiringSoon(contract.expiryDate, 60)) {
    displayStatus = 'expiring';
  }

  const handleDelete = () => {
    if (id) {
      deleteContract(id);
      navigate('/contracts');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => navigate('/contracts')}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回合同列表
        </button>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {contract.name}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <ContractStatusBadge status={displayStatus} />
                {supplier && (
                  <Link
                    to={`/suppliers/${supplier.id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    <Building2 className="w-4 h-4" />
                    {supplier.name}
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/contracts/${id}/edit`)}
              className="btn-secondary"
            >
              <Edit className="w-4 h-4" />
              编辑
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="btn-danger"
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              合同信息
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">合同名称</p>
                <p className="font-medium text-gray-900">{contract.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">合同金额</p>
                <p className="font-medium text-emerald-600 text-lg">
                  ¥{contract.amount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">签订日期</p>
                <p className="font-medium text-gray-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {formatDate(contract.signDate)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">到期日期</p>
                <p
                  className={`font-medium flex items-center gap-2 ${
                    daysRemaining < 0
                      ? 'text-red-600'
                      : daysRemaining <= 60
                      ? 'text-amber-600'
                      : 'text-gray-900'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  {formatDate(contract.expiryDate)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">合同状态</p>
                <ContractStatusBadge status={displayStatus} />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">剩余天数</p>
                <p
                  className={`font-semibold text-lg ${
                    daysRemaining < 0
                      ? 'text-red-600'
                      : daysRemaining <= 60
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {daysRemaining < 0
                    ? `已过期 ${Math.abs(daysRemaining)} 天`
                    : `还剩 ${daysRemaining} 天`}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              合同描述
            </h2>
            <p className="text-gray-600 whitespace-pre-wrap">
              {contract.description || '暂无描述'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              供应商信息
            </h2>
            {supplier ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <Link
                      to={`/suppliers/${supplier.id}`}
                      className="font-medium text-gray-900 hover:text-primary-600"
                    >
                      {supplier.name}
                    </Link>
                    <p className="text-sm text-gray-500">{supplier.industry}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">联系人</span>
                    <span className="text-gray-700">
                      {supplier.contactPerson}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">电话</span>
                    <span className="text-gray-700">{supplier.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">邮箱</span>
                    <span className="text-gray-700">{supplier.email}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/suppliers/${supplier.id}`)}
                  className="w-full mt-4 btn-secondary text-sm"
                >
                  查看供应商详情
                </button>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">供应商信息不存在</p>
            )}
          </div>

          <div
            className={`card p-6 ${
              daysRemaining < 0
                ? 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
                : daysRemaining <= 60
                ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'
                : 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  daysRemaining < 0
                    ? 'bg-red-200'
                    : daysRemaining <= 60
                    ? 'bg-amber-200'
                    : 'bg-emerald-200'
                }`}
              >
                <FileCheck
                  className={`w-5 h-5 ${
                    daysRemaining < 0
                      ? 'text-red-700'
                      : daysRemaining <= 60
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                />
              </div>
              <h3
                className={`font-semibold ${
                  daysRemaining < 0
                    ? 'text-red-800'
                    : daysRemaining <= 60
                    ? 'text-amber-800'
                    : 'text-emerald-800'
                }`}
              >
                {daysRemaining < 0
                  ? '合同已过期'
                  : daysRemaining <= 60
                  ? '合同即将到期'
                  : '合同正常有效'}
              </h3>
            </div>
            <p
              className={`text-sm ${
                daysRemaining < 0
                  ? 'text-red-700'
                  : daysRemaining <= 60
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {daysRemaining < 0
                ? `该合同已过期 ${Math.abs(daysRemaining)} 天，请及时处理续签或终止事宜。`
                : daysRemaining <= 60
                ? `距离合同到期还有 ${daysRemaining} 天，建议尽快安排续签或重新招标。`
                : `合同有效期充足，距离到期还有 ${daysRemaining} 天。`}
            </p>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md p-6 animate-slide-up">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              确认删除
            </h3>
            <p className="text-gray-600 mb-6">
              确定要删除该合同吗？此操作不可恢复。
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button onClick={handleDelete} className="btn-danger">
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
