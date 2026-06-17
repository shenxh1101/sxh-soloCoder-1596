import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  FileText,
  Building2,
  DollarSign,
} from 'lucide-react';
import { useContractStore } from '@/store/useContractStore';
import { useSupplierStore } from '@/store/useSupplierStore';
import { PageHeader, ContractStatusBadge } from '@/components/common/Badges';
import { formatDate, getDaysRemaining, isExpired, isExpiringSoon } from '@/utils/date';
import { exportContractsToExcel } from '@/utils/export';
import type { ContractStatus } from '@/types';

export default function ContractList() {
  const navigate = useNavigate();
  const { contracts, deleteContract } = useContractStore();
  const { suppliers } = useSupplierStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const supplierMap = useMemo(() => {
    return new Map(suppliers.map((s) => [s.id, s.name]));
  }, [suppliers]);

  const contractsWithStatus = useMemo(() => {
    return contracts.map((c) => {
      let status: ContractStatus = c.status;
      if (isExpired(c.expiryDate)) {
        status = 'expired';
      } else if (isExpiringSoon(c.expiryDate, 60)) {
        status = 'expiring';
      }
      return { ...c, displayStatus: status };
    });
  }, [contracts]);

  const filteredContracts = useMemo(() => {
    return contractsWithStatus.filter((c) => {
      if (searchKeyword && !c.name.toLowerCase().includes(searchKeyword.toLowerCase())) {
        return false;
      }
      if (supplierFilter && c.supplierId !== supplierFilter) {
        return false;
      }
      if (statusFilter && c.displayStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [contractsWithStatus, searchKeyword, supplierFilter, statusFilter]);

  const handleDelete = (id: string) => {
    deleteContract(id);
    setShowDeleteConfirm(null);
  };

  const handleExport = () => {
    exportContractsToExcel(filteredContracts, suppliers);
  };

  const totalAmount = useMemo(() => {
    return filteredContracts.reduce((sum, c) => sum + c.amount, 0);
  }, [filteredContracts]);

  return (
    <div>
      <PageHeader
        title="合同管理"
        description={`共 ${filteredContracts.length} 份合同，总金额 ¥${totalAmount.toLocaleString()}`}
        actions={
          <>
            <button onClick={handleExport} className="btn-secondary">
              <Download className="w-4 h-4" />
              导出Excel
            </button>
            <button
              onClick={() => navigate('/contracts/new')}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              新增合同
            </button>
          </>
        }
      />

      <div className="card mb-6">
        <div className="p-4 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索合同名称..."
                className="input pl-10"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              className="select w-44"
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
            >
              <option value="">全部供应商</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              className="select w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">全部状态</option>
              <option value="active">有效</option>
              <option value="expiring">即将到期</option>
              <option value="expired">已过期</option>
              <option value="terminated">已终止</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">合同名称</th>
                <th className="table-th">供应商</th>
                <th className="table-th">合同金额</th>
                <th className="table-th">签订日期</th>
                <th className="table-th">到期日期</th>
                <th className="table-th">剩余天数</th>
                <th className="table-th">状态</th>
                <th className="table-th text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>暂无合同数据</p>
                  </td>
                </tr>
              ) : (
                filteredContracts.map((contract) => {
                  const daysRemaining = getDaysRemaining(contract.expiryDate);
                  return (
                    <tr
                      key={contract.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {contract.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-48">
                              {contract.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          <span>{supplierMap.get(contract.supplierId) || '未知'}</span>
                        </div>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-1 font-medium text-gray-900">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          ¥{contract.amount.toLocaleString()}
                        </div>
                      </td>
                      <td className="table-td text-gray-600">
                        {formatDate(contract.signDate)}
                      </td>
                      <td className="table-td">
                        <span
                          className={
                            daysRemaining < 0
                              ? 'text-red-600 font-medium'
                              : daysRemaining <= 60
                              ? 'text-amber-600 font-medium'
                              : 'text-gray-600'
                          }
                        >
                          {formatDate(contract.expiryDate)}
                        </span>
                      </td>
                      <td className="table-td">
                        {daysRemaining < 0 ? (
                          <span className="text-red-600 font-medium">
                            已过期 {Math.abs(daysRemaining)} 天
                          </span>
                        ) : (
                          <span
                            className={
                              daysRemaining <= 60
                                ? 'text-amber-600 font-medium'
                                : 'text-gray-600'
                            }
                          >
                            {daysRemaining} 天
                          </span>
                        )}
                      </td>
                      <td className="table-td">
                        <ContractStatusBadge status={contract.displayStatus} />
                      </td>
                      <td className="table-td text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/contracts/${contract.id}`)}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="查看详情"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/contracts/${contract.id}/edit`)
                            }
                            className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(contract.id)}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
                onClick={() => setShowDeleteConfirm(null)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="btn-danger"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
