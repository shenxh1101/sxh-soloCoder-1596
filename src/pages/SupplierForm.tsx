import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Upload,
  X,
  Star,
} from 'lucide-react';
import { useSupplierStore } from '@/store/useSupplierStore';
import { INDUSTRY_OPTIONS, QUALIFICATION_TYPE_LABELS, type QualificationType, type SupplierRating } from '@/types';
import { getTodayStr } from '@/utils/date';

interface QualificationFormData {
  id?: string;
  type: QualificationType;
  name: string;
  certificateNo: string;
  issueDate: string;
  expiryDate: string;
  attachment: string;
  attachmentName: string;
}

interface EvaluationFormData {
  qualityScore: number;
  deliveryScore: number;
  cooperationScore: number;
  comment: string;
}

export default function SupplierForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const {
    getSupplierById,
    addSupplier,
    updateSupplier,
    getQualificationsBySupplierId,
    addQualification,
    updateQualification,
    deleteQualification,
    addEvaluation,
    getLatestEvaluation,
    suppliers,
  } = useSupplierStore();

  const [formData, setFormData] = useState({
    name: '',
    industry: INDUSTRY_OPTIONS[0],
    rating: 'B' as SupplierRating,
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    description: '',
  });

  const [qualifications, setQualifications] = useState<QualificationFormData[]>([]);
  const [showQualificationForm, setShowQualificationForm] = useState(!isEdit);
  const [qualFormData, setQualFormData] = useState<QualificationFormData>({
    type: 'business_license',
    name: '',
    certificateNo: '',
    issueDate: '',
    expiryDate: '',
    attachment: '',
    attachmentName: '',
  });

  const [showEvalForm, setShowEvalForm] = useState(false);
  const [evalData, setEvalData] = useState<EvaluationFormData>({
    qualityScore: 8,
    deliveryScore: 8,
    cooperationScore: 8,
    comment: '',
  });

  const originalQualificationIds = useRef<string[]>([]);
  const originalEvalData = useRef<EvaluationFormData | null>(null);
  const evalModified = useRef(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const supplier = getSupplierById(id);
      if (supplier) {
        setFormData({
          name: supplier.name,
          industry: supplier.industry,
          rating: supplier.rating as SupplierRating,
          contactPerson: supplier.contactPerson,
          phone: supplier.phone,
          email: supplier.email,
          address: supplier.address,
          description: supplier.description,
        });

        const quals = getQualificationsBySupplierId(id);
        const qualData = quals.map((q) => ({
          id: q.id,
          type: q.type,
          name: q.name,
          certificateNo: q.certificateNo,
          issueDate: q.issueDate,
          expiryDate: q.expiryDate,
          attachment: q.attachment,
          attachmentName: q.attachmentName,
        }));
        setQualifications(qualData);
        originalQualificationIds.current = quals.map((q) => q.id);

        const latestEval = getLatestEvaluation(id);
        if (latestEval) {
          const evalInit = {
            qualityScore: latestEval.qualityScore,
            deliveryScore: latestEval.deliveryScore,
            cooperationScore: latestEval.cooperationScore,
            comment: latestEval.comment,
          };
          setEvalData(evalInit);
          originalEvalData.current = evalInit;
        }
      }
    }
  }, [isEdit, id, getSupplierById, getQualificationsBySupplierId, getLatestEvaluation]);

  const handleEvalChange = (field: keyof EvaluationFormData, value: number | string) => {
    setEvalData((prev) => ({ ...prev, [field]: value }));
    evalModified.current = true;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入供应商名称';
    if (!formData.contactPerson.trim()) newErrors.contactPerson = '请输入联系人';
    if (!formData.phone.trim()) newErrors.phone = '请输入联系电话';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && id) {
      updateSupplier(id, formData);

      const currentQualIds = qualifications.filter((q) => q.id).map((q) => q.id!);
      const deletedIds = originalQualificationIds.current.filter(
        (origId) => !currentQualIds.includes(origId)
      );
      deletedIds.forEach((deletedId) => deleteQualification(deletedId));

      qualifications.forEach((qual) => {
        if (qual.id) {
          updateQualification(qual.id, qual);
        } else {
          addQualification({ ...qual, supplierId: id });
        }
      });

      const hasEvalContent = evalData.qualityScore > 0 || evalData.comment.trim() !== '';
      const didEvalChange =
        originalEvalData.current === null ||
        evalData.qualityScore !== originalEvalData.current.qualityScore ||
        evalData.deliveryScore !== originalEvalData.current.deliveryScore ||
        evalData.cooperationScore !== originalEvalData.current.cooperationScore ||
        evalData.comment !== originalEvalData.current.comment;

      if (hasEvalContent && evalModified.current && didEvalChange) {
        addEvaluation({ ...evalData, supplierId: id });
      }

      navigate(`/suppliers/${id}`);
    } else {
      const newSupplier = addSupplier({
        ...formData,
        rating: formData.rating as SupplierRating,
      });

      if (newSupplier) {
        qualifications.forEach((qual) => {
          addQualification({ ...qual, supplierId: newSupplier.id });
        });

        if (evalData.qualityScore > 0 || evalData.comment.trim() !== '') {
          addEvaluation({ ...evalData, supplierId: newSupplier.id });
        }
      }

      navigate('/suppliers');
    }
  };

  const handleAddQualification = () => {
    if (!qualFormData.name || !qualFormData.expiryDate) {
      return;
    }
    setQualifications([...qualifications, { ...qualFormData }]);
    setQualFormData({
      type: 'business_license',
      name: '',
      certificateNo: '',
      issueDate: '',
      expiryDate: '',
      attachment: '',
      attachmentName: '',
    });
    setShowQualificationForm(false);
  };

  const handleRemoveQualification = (index: number) => {
    setQualifications(qualifications.filter((_, i) => i !== index));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setQualFormData({
        ...qualFormData,
        attachment: event.target?.result as string,
        attachmentName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() =>
            navigate(isEdit && id ? `/suppliers/${id}` : '/suppliers')
          }
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? '编辑供应商' : '新增供应商'}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            基本信息
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">
                供应商名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`input ${errors.name ? 'border-red-500' : ''}`}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="请输入供应商名称"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="label">所属行业</label>
              <select
                className="select"
                value={formData.industry}
                onChange={(e) =>
                  setFormData({ ...formData, industry: e.target.value })
                }
              >
                {INDUSTRY_OPTIONS.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">供应商评级</label>
              <select
                className="select"
                value={formData.rating}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    rating: e.target.value as SupplierRating,
                  })
                }
              >
                <option value="A">A级 - 优秀</option>
                <option value="B">B级 - 良好</option>
                <option value="C">C级 - 合格</option>
                <option value="D">D级 - 待改进</option>
              </select>
            </div>
            <div>
              <label className="label">
                联系人 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`input ${errors.contactPerson ? 'border-red-500' : ''}`}
                value={formData.contactPerson}
                onChange={(e) =>
                  setFormData({ ...formData, contactPerson: e.target.value })
                }
                placeholder="请输入联系人姓名"
              />
              {errors.contactPerson && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.contactPerson}
                </p>
              )}
            </div>
            <div>
              <label className="label">
                联系电话 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                className={`input ${errors.phone ? 'border-red-500' : ''}`}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="请输入联系电话"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
              )}
            </div>
            <div>
              <label className="label">邮箱</label>
              <input
                type="email"
                className="input"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="请输入邮箱地址"
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">地址</label>
              <input
                type="text"
                className="input"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="请输入详细地址"
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">备注说明</label>
              <textarea
                className="input min-h-24"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="请输入备注说明"
              />
            </div>
          </div>
        </div>

        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              资质证书
            </h2>
            <button
              type="button"
              onClick={() => setShowQualificationForm(true)}
              className="btn-primary text-sm"
            >
              <Plus className="w-4 h-4" />
              添加资质
            </button>
          </div>

          {qualifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>暂无资质证书，点击上方按钮添加</p>
            </div>
          ) : (
            <div className="space-y-3">
              {qualifications.map((qual, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{qual.name}</p>
                    <p className="text-sm text-gray-500">
                      {QUALIFICATION_TYPE_LABELS[qual.type]} · 到期:{' '}
                      {qual.expiryDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveQualification(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {showQualificationForm && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">添加资质证书</h3>
                <button
                  type="button"
                  onClick={() => setShowQualificationForm(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs">资质类型</label>
                  <select
                    className="select text-sm"
                    value={qualFormData.type}
                    onChange={(e) =>
                      setQualFormData({
                        ...qualFormData,
                        type: e.target.value as QualificationType,
                      })
                    }
                  >
                    {Object.entries(QUALIFICATION_TYPE_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">证书名称</label>
                  <input
                    type="text"
                    className="input text-sm"
                    value={qualFormData.name}
                    onChange={(e) =>
                      setQualFormData({
                        ...qualFormData,
                        name: e.target.value,
                      })
                    }
                    placeholder="证书名称"
                  />
                </div>
                <div>
                  <label className="label text-xs">证书编号</label>
                  <input
                    type="text"
                    className="input text-sm"
                    value={qualFormData.certificateNo}
                    onChange={(e) =>
                      setQualFormData({
                        ...qualFormData,
                        certificateNo: e.target.value,
                      })
                    }
                    placeholder="证书编号"
                  />
                </div>
                <div>
                  <label className="label text-xs">发证日期</label>
                  <input
                    type="date"
                    className="input text-sm"
                    value={qualFormData.issueDate}
                    onChange={(e) =>
                      setQualFormData({
                        ...qualFormData,
                        issueDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label text-xs">到期日期</label>
                  <input
                    type="date"
                    className="input text-sm"
                    value={qualFormData.expiryDate}
                    onChange={(e) =>
                      setQualFormData({
                        ...qualFormData,
                        expiryDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label text-xs">附件上传</label>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors text-sm text-gray-600">
                    <Upload className="w-4 h-4" />
                    {qualFormData.attachmentName || '选择文件'}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleAddQualification}
                  className="btn-primary text-sm"
                >
                  确认添加
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              合作评价
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowEvalForm(!showEvalForm);
                if (!showEvalForm) {
                  evalModified.current = false;
                }
              }}
              className="btn-secondary text-sm"
            >
              <Star className="w-4 h-4" />
              {showEvalForm ? '收起' : isEdit ? '修改评价' : '添加评价'}
            </button>
          </div>

          {showEvalForm && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    key: 'qualityScore' as const,
                    label: '质量评分',
                    value: evalData.qualityScore,
                  },
                  {
                    key: 'deliveryScore' as const,
                    label: '交期评分',
                    value: evalData.deliveryScore,
                  },
                  {
                    key: 'cooperationScore' as const,
                    label: '配合度评分',
                    value: evalData.cooperationScore,
                  },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="label">{item.label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={item.value}
                        onChange={(e) =>
                          handleEvalChange(item.key, parseInt(e.target.value))
                        }
                        className="flex-1"
                      />
                      <span className="w-8 text-center font-semibold text-primary-600">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <label className="label">评价内容</label>
                <textarea
                  className="input min-h-24"
                  value={evalData.comment}
                  onChange={(e) =>
                    handleEvalChange('comment', e.target.value)
                  }
                  placeholder="请输入合作评价..."
                />
              </div>
            </div>
          )}

          {isEdit && !showEvalForm && originalEvalData.current && (
            <div className="text-sm text-gray-500">
              <p>当前评分：质量 {originalEvalData.current.qualityScore} / 交期 {originalEvalData.current.deliveryScore} / 配合度 {originalEvalData.current.cooperationScore}</p>
              {originalEvalData.current.comment && (
                <p className="mt-1">"{originalEvalData.current.comment}"</p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(isEdit && id ? `/suppliers/${id}` : '/suppliers')
            }
            className="btn-secondary"
          >
            取消
          </button>
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" />
            {isEdit ? '保存修改' : '创建供应商'}
          </button>
        </div>
      </form>
    </div>
  );
}
