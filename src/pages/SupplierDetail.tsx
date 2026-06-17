import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Star,
  Calendar,
  Upload,
  Plus,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useSupplierStore } from '@/store/useSupplierStore';
import { useContractStore } from '@/store/useContractStore';
import { RatingBadge } from '@/components/common/Badges';
import {
  QUALIFICATION_TYPE_LABELS,
  type QualificationType,
} from '@/types';
import { formatDate, getDaysRemaining } from '@/utils/date';

type TabType = 'qualifications' | 'contracts' | 'evaluation';

export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getSupplierById,
    getQualificationsBySupplierId,
    getLatestEvaluation,
    getEvaluationsBySupplierId,
    deleteSupplier,
  } = useSupplierStore();
  const { getContractsBySupplierId } = useContractStore();

  const [activeTab, setActiveTab] = useState<TabType>('qualifications');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const supplier = useMemo(() => (id ? getSupplierById(id) : undefined), [
    id,
    getSupplierById,
  ]);

  const qualifications = useMemo(
    () => (id ? getQualificationsBySupplierId(id) : []),
    [id, getQualificationsBySupplierId]
  );

  const contracts = useMemo(
    () => (id ? getContractsBySupplierId(id) : []),
    [id, getContractsBySupplierId]
  );

  const latestEvaluation = useMemo(
    () => (id ? getLatestEvaluation(id) : undefined),
    [id, getLatestEvaluation]
  );

  if (!supplier) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-gray-500">
          <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>供应商不存在</p>
          <button
            onClick={() => navigate('/suppliers')}
            className="mt-4 btn-primary"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (id) {
      deleteSupplier(id);
      navigate('/suppliers');
    }
  };

  const avgScore = latestEvaluation
    ? Math.round(
        ((latestEvaluation.qualityScore +
          latestEvaluation.deliveryScore +
          latestEvaluation.cooperationScore) /
          3) *
          10
      ) / 10
    : 0;

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => navigate('/suppliers')}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回供应商列表
        </button>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center">
              <Building2 className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {supplier.name}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <RatingBadge rating={supplier.rating} />
                <span className="text-sm text-gray-500">{supplier.industry}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/suppliers/${id}/edit`)}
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
        <div className="card p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-3">基本信息</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">联系人</p>
                <p className="font-medium text-gray-900">
                  {supplier.contactPerson}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">联系电话</p>
                <p className="font-medium text-gray-900">{supplier.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">邮箱</p>
                <p className="font-medium text-gray-900">{supplier.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">地址</p>
                <p className="font-medium text-gray-900">{supplier.address}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-3">
            最新合作评价
          </h3>
          {latestEvaluation ? (
            <div>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-4xl font-bold text-primary-600">
                  {avgScore}
                </span>
                <span className="text-gray-500 mb-1">/ 10</span>
                <div className="flex ml-auto">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-5 h-5 ${
                        s <= Math.round(avgScore / 2)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">质量</span>
                  <span className="font-medium">
                    {latestEvaluation.qualityScore}/10
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">交期</span>
                  <span className="font-medium">
                    {latestEvaluation.deliveryScore}/10
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">配合度</span>
                  <span className="font-medium">
                    {latestEvaluation.cooperationScore}/10
                  </span>
                </div>
              </div>
              {latestEvaluation.comment && (
                <p className="mt-3 text-sm text-gray-600 border-t pt-3">
                  "{latestEvaluation.comment}"
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Star className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">暂无评价</p>
            </div>
          )}
        </div>

        <div className="card p-5 bg-gradient-to-br from-primary-50 to-blue-50">
          <h3 className="text-sm font-medium text-gray-600 mb-4">统计概览</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 text-primary-600 mb-1">
                <FileText className="w-4 h-4" />
                <span className="text-xs">资质证书</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {qualifications.length}
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-600 mb-1">
                <FileText className="w-4 h-4" />
                <span className="text-xs">合同数量</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{contracts.length}</p>
            </div>
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 text-amber-600 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs">即将到期</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {
                  qualifications.filter(
                    (q) =>
                      getDaysRemaining(q.expiryDate) <= 30 &&
                      getDaysRemaining(q.expiryDate) >= 0
                  ).length
                }
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 text-red-600 mb-1">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs">已过期</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {qualifications.filter((q) => getDaysRemaining(q.expiryDate) < 0).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="border-b border-gray-100">
          <nav className="flex gap-1 px-5">
            {[
              { key: 'qualifications', label: '资质证书', count: qualifications.length },
              { key: 'contracts', label: '关联合同', count: contracts.length },
              { key: 'evaluation', label: '合作评价', count: getEvaluationsBySupplierId(id || '').length },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
                className={`px-4 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                <span className="ml-1.5 px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5">
          {activeTab === 'qualifications' && (
            <QualificationsTab supplierId={id || ''} />
          )}
          {activeTab === 'contracts' && (
            <ContractsTab supplierId={id || ''} />
          )}
          {activeTab === 'evaluation' && (
            <EvaluationTab supplierId={id || ''} />
          )}
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md p-6 animate-slide-up">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              确认删除
            </h3>
            <p className="text-gray-600 mb-6">
              确定要删除该供应商吗？删除后相关的资质证书和评价也将一并删除，此操作不可恢复。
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

function QualificationsTab({ supplierId }: { supplierId: string }) {
  const navigate = useNavigate();
  const { getQualificationsBySupplierId } = useSupplierStore();
  const qualifications = getQualificationsBySupplierId(supplierId);

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => navigate(`/suppliers/${supplierId}/edit`)}
          className="btn-primary text-sm"
        >
          <Plus className="w-4 h-4" />
          添加资质
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {qualifications.length === 0 ? (
          <div className="md:col-span-2 text-center py-12 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>暂无资质证书</p>
          </div>
        ) : (
          qualifications.map((qual) => {
            const daysRemaining = getDaysRemaining(qual.expiryDate);
            const isExpired = daysRemaining < 0;
            const isWarning = daysRemaining >= 0 && daysRemaining <= 30;

            return (
              <div
                key={qual.id}
                className={`border rounded-xl p-4 transition-all hover:shadow-md ${
                  isExpired
                    ? 'border-red-200 bg-red-50/50'
                    : isWarning
                    ? 'border-amber-200 bg-amber-50/50'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isExpired
                          ? 'bg-red-100'
                          : isWarning
                          ? 'bg-amber-100'
                          : 'bg-emerald-100'
                      }`}
                    >
                      <FileText
                        className={`w-5 h-5 ${
                          isExpired
                            ? 'text-red-600'
                            : isWarning
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{qual.name}</p>
                      <p className="text-xs text-gray-500">
                        {QUALIFICATION_TYPE_LABELS[qual.type]}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      isExpired
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : isWarning
                        ? 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse-slow'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isExpired
                      ? `已过期 ${Math.abs(daysRemaining)} 天`
                      : `还剩 ${daysRemaining} 天`}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">证书编号</span>
                    <span className="font-mono text-gray-700">
                      {qual.certificateNo}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">发证日期</span>
                    <span className="text-gray-700">
                      {formatDate(qual.issueDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">到期日期</span>
                    <span
                      className={`font-medium ${
                        isExpired
                          ? 'text-red-600'
                          : isWarning
                          ? 'text-amber-600'
                          : 'text-gray-700'
                      }`}
                    >
                      {formatDate(qual.expiryDate)}
                    </span>
                  </div>
                </div>
                {qual.attachment && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <a
                      href={qual.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      <Upload className="w-4 h-4" />
                      查看附件
                    </a>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ContractsTab({ supplierId }: { supplierId: string }) {
  const navigate = useNavigate();
  const { getContractsBySupplierId } = useContractStore();
  const contracts = getContractsBySupplierId(supplierId);

  return (
    <div>
      {contracts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>暂无关联合同</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contracts.map((contract) => {
            const daysRemaining = getDaysRemaining(contract.expiryDate);
            const isExpired = daysRemaining < 0;
            const isWarning = daysRemaining >= 0 && daysRemaining <= 60;

            return (
              <div
                key={contract.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(`/contracts/${contract.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{contract.name}</p>
                    <p className="text-sm text-gray-500">
                      金额: ¥{contract.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-medium ${
                      isExpired
                        ? 'text-red-600'
                        : isWarning
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {isExpired
                      ? `已过期 ${Math.abs(daysRemaining)} 天`
                      : `还剩 ${daysRemaining} 天`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    到期: {formatDate(contract.expiryDate)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EvaluationTab({ supplierId }: { supplierId: string }) {
  const navigate = useNavigate();
  const { getEvaluationsBySupplierId } = useSupplierStore();
  const evaluations = getEvaluationsBySupplierId(supplierId);

  return (
    <div>
      {evaluations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>暂无合作评价</p>
          <button
            onClick={() => navigate(`/suppliers/${supplierId}/edit`)}
            className="mt-4 btn-primary"
          >
            添加评价
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {evaluations.map((evaluation) => (
            <div
              key={evaluation.id}
              className="p-4 border border-gray-200 rounded-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    {formatDate(evaluation.createdAt)}
                  </span>
                </div>
                <span className="text-lg font-bold text-primary-600">
                  {Math.round(
                    ((evaluation.qualityScore +
                      evaluation.deliveryScore +
                      evaluation.cooperationScore) /
                      3) *
                      10
                  ) / 10}
                  <span className="text-sm text-gray-400 font-normal">/10</span>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {evaluation.qualityScore}
                  </p>
                  <p className="text-xs text-gray-500">质量</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {evaluation.deliveryScore}
                  </p>
                  <p className="text-xs text-gray-500">交期</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {evaluation.cooperationScore}
                  </p>
                  <p className="text-xs text-gray-500">配合度</p>
                </div>
              </div>
              {evaluation.comment && (
                <p className="text-sm text-gray-600 border-t pt-3">
                  "{evaluation.comment}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
