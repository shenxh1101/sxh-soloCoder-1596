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
  Building2,
  Phone,
  Mail,
} from 'lucide-react';
import { useSupplierStore } from '@/store/useSupplierStore';
import { PageHeader, RatingBadge } from '@/components/common/Badges';
import { INDUSTRY_OPTIONS, type SupplierRating } from '@/types';
import { getDaysRemaining } from '@/utils/date';
import { exportSuppliersToExcel } from '@/utils/export';

export default function SupplierList() {
  const navigate = useNavigate();
  const { suppliers, qualifications, deleteSupplier } = useSupplierStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      if (searchKeyword && !s.name.toLowerCase().includes(searchKeyword.toLowerCase()) &&
          !s.contactPerson.includes(searchKeyword) && !s.phone.includes(searchKeyword)) {
        return false;
      }
      if (industryFilter && s.industry !== industryFilter) {
        return false;
      }
      if (ratingFilter && s.rating !== ratingFilter) {
        return false;
      }
      return true;
    });
  }, [suppliers, searchKeyword, industryFilter, ratingFilter]);

  const getSupplierStatus = (supplierId: string): { hasWarning: boolean; hasExpired: boolean } => {
    const quals = qualifications.filter((q) => q.supplierId === supplierId);
    let hasWarning = false;
    let hasExpired = false;

    quals.forEach((q) => {
      const days = getDaysRemaining(q.expiryDate);
      if (days < 0) hasExpired = true;
      else if (days <= 30) hasWarning = true;
    });

    return { hasWarning, hasExpired };
  };

  const handleDelete = (id: string) => {
    deleteSupplier(id);
    setShowDeleteConfirm(null);
  };

  const handleExport = () => {
    exportSuppliersToExcel(filteredSuppliers, qualifications);
  };

  return (
    <div>
      <PageHeader
        title="供应商管理"
        description={`共 ${filteredSuppliers.length} 家供应商`}
        actions={
          <>
            <button onClick={handleExport} className="btn-secondary">
              <Download className="w-4 h-4" />
              导出Excel
            </button>
            <button
              onClick={() => navigate('/suppliers/new')}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              新增供应商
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
                placeholder="搜索供应商名称、联系人、电话..."
                className="input pl-10"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              className="select w-40"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="">全部行业</option>
              {INDUSTRY_OPTIONS.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            <select
              className="select w-36"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
            >
              <option value="">全部评级</option>
              <option value="A">A级 - 优秀</option>
              <option value="B">B级 - 良好</option>
              <option value="C">C级 - 合格</option>
              <option value="D">D级 - 待改进</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">供应商名称</th>
                <th className="table-th">行业分类</th>
                <th className="table-th">评级</th>
                <th className="table-th">联系人</th>
                <th className="table-th">联系电话</th>
                <th className="table-th">资质状态</th>
                <th className="table-th text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>暂无供应商数据</p>
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => {
                  const status = getSupplierStatus(supplier.id);
                  return (
                    <tr
                      key={supplier.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-5 h-5 text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{supplier.name}</p>
                            <p className="text-xs text-gray-500">{supplier.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td">{supplier.industry}</td>
                      <td className="table-td">
                        <RatingBadge rating={supplier.rating as SupplierRating} />
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-1">
                          <Phone className="w-4 h-4 text-gray-400" />
                          {supplier.contactPerson}
                        </div>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Mail className="w-4 h-4 text-gray-400" />
                          {supplier.phone}
                        </div>
                      </td>
                      <td className="table-td">
                        {status.hasExpired ? (
                          <span className="badge bg-red-100 text-red-800 border border-red-200">
                            有资质过期
                          </span>
                        ) : status.hasWarning ? (
                          <span className="badge bg-amber-100 text-amber-800 border border-amber-200">
                            资质即将到期
                          </span>
                        ) : (
                          <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-200">
                            正常
                          </span>
                        )}
                      </td>
                      <td className="table-td text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/suppliers/${supplier.id}`)}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="查看详情"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/suppliers/${supplier.id}/edit`)}
                            className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(supplier.id)}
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
            <h3 className="text-lg font-semibold text-gray-900 mb-2">确认删除</h3>
            <p className="text-gray-600 mb-6">
              确定要删除该供应商吗？删除后相关的资质证书和评价也将一并删除，此操作不可恢复。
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
