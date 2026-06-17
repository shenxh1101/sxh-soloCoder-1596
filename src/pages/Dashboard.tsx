import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  FileText,
  AlertTriangle,
  Clock,
  TrendingUp,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useSupplierStore } from '@/store/useSupplierStore';
import { useContractStore } from '@/store/useContractStore';
import { getDaysRemaining, getExpiryLevel, formatDate } from '@/utils/date';
import type { ExpiryItem } from '@/types';
import { PageHeader } from '@/components/common/Badges';

export default function Dashboard() {
  const navigate = useNavigate();
  const { suppliers, qualifications, getSupplierById } = useSupplierStore();
  const { contracts } = useContractStore();

  const stats = useMemo(() => {
    const expiringQualifications = qualifications.filter((q) => {
      const days = getDaysRemaining(q.expiryDate);
      return days >= 0 && days <= 30;
    }).length;

    const expiringContracts = contracts.filter((c) => {
      const days = getDaysRemaining(c.expiryDate);
      return days >= 0 && days <= 60;
    }).length;

    const expiredCount =
      qualifications.filter((q) => getDaysRemaining(q.expiryDate) < 0).length +
      contracts.filter((c) => getDaysRemaining(c.expiryDate) < 0).length;

    return {
      totalSuppliers: suppliers.length,
      totalContracts: contracts.length,
      expiringQualifications,
      expiringContracts,
      expiredCount,
    };
  }, [suppliers, qualifications, contracts]);

  const expiryItems = useMemo<ExpiryItem[]>(() => {
    const items: ExpiryItem[] = [];

    qualifications.forEach((q) => {
      const days = getDaysRemaining(q.expiryDate);
      const level = getExpiryLevel(days, 30);
      if (level !== 'normal') {
        const supplier = getSupplierById(q.supplierId);
        items.push({
          id: q.id,
          type: 'qualification',
          name: q.name,
          supplierName: supplier?.name || '未知',
          supplierId: q.supplierId,
          expiryDate: q.expiryDate,
          daysRemaining: days,
          level,
        });
      }
    });

    contracts.forEach((c) => {
      const days = getDaysRemaining(c.expiryDate);
      const level = getExpiryLevel(days, 60);
      if (level !== 'normal') {
        const supplier = getSupplierById(c.supplierId);
        items.push({
          id: c.id,
          type: 'contract',
          name: c.name,
          supplierName: supplier?.name || '未知',
          supplierId: c.supplierId,
          expiryDate: c.expiryDate,
          daysRemaining: days,
          level,
        });
      }
    });

    return items.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [qualifications, contracts, getSupplierById]);

  const industryStats = useMemo(() => {
    const map = new Map<string, number>();
    suppliers.forEach((s) => {
      map.set(s.industry, (map.get(s.industry) || 0) + 1);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [suppliers]);

  const maxIndustryCount = Math.max(...industryStats.map((s) => s[1]), 1);

  const statCards = [
    {
      label: '供应商总数',
      value: stats.totalSuppliers,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      link: '/suppliers',
    },
    {
      label: '合同总数',
      value: stats.totalContracts,
      icon: FileText,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      link: '/contracts',
    },
    {
      label: '即将到期资质',
      value: stats.expiringQualifications,
      icon: AlertTriangle,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
      link: '/suppliers',
    },
    {
      label: '即将到期合同',
      value: stats.expiringContracts,
      icon: Clock,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      iconColor: 'text-orange-600',
      link: '/contracts',
    },
  ];

  return (
    <div>
      <PageHeader
        title="仪表板"
        description="供应商资质与合同到期管理概览"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statCards.map((card, index) => (
          <div
            key={card.label}
            className="card-hover cursor-pointer"
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => navigate(card.link)}
          >
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${card.bgColor}`}>
                  <card.icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingUp className="w-4 h-4 text-emerald-500 mr-1" />
                <span className="text-emerald-600 font-medium">点击查看详情</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">到期预警</h2>
              <span className="badge bg-red-100 text-red-700 border border-red-200">
                {expiryItems.length} 项待处理
              </span>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {expiryItems.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无到期提醒</p>
                </div>
              ) : (
                expiryItems.map((item, index) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      item.level === 'expired' ? 'bg-red-50/50' : ''
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                    onClick={() =>
                      navigate(
                        item.type === 'qualification'
                          ? `/suppliers/${item.supplierId}`
                          : `/contracts/${item.id}`
                      )
                    }
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            item.level === 'expired'
                              ? 'bg-red-100'
                              : item.level === 'urgent'
                              ? 'bg-red-100'
                              : 'bg-amber-100'
                          }`}
                        >
                          {item.type === 'qualification' ? (
                            <Building2
                              className={`w-5 h-5 ${
                                item.level === 'expired' || item.level === 'urgent'
                                  ? 'text-red-600'
                                  : 'text-amber-600'
                              }`}
                            />
                          ) : (
                            <FileText
                              className={`w-5 h-5 ${
                                item.level === 'expired' || item.level === 'urgent'
                                  ? 'text-red-600'
                                  : 'text-amber-600'
                              }`}
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">
                            {item.supplierName}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`badge ${
                            item.level === 'expired'
                              ? 'bg-red-100 text-red-800 border border-red-200 animate-pulse-slow'
                              : item.level === 'urgent'
                              ? 'bg-red-100 text-red-800 border border-red-200 animate-pulse-slow'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {item.daysRemaining < 0
                            ? `已过期 ${Math.abs(item.daysRemaining)} 天`
                            : `还剩 ${item.daysRemaining} 天`}
                        </span>
                        <p className="mt-1 text-xs text-gray-400 flex items-center justify-end gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.expiryDate)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">行业分布</h2>
            </div>
            <div className="p-5 space-y-4">
              {industryStats.map(([industry, count]) => (
                <div key={industry}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {industry}
                    </span>
                    <span className="text-sm text-gray-500">{count} 家</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-primary-700 rounded-full transition-all duration-500"
                      style={{ width: `${(count / maxIndustryCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card bg-gradient-to-br from-primary-800 to-primary-900 text-white">
            <div className="p-5">
              <h3 className="text-lg font-semibold mb-2">快速操作</h3>
              <p className="text-primary-200 text-sm mb-4">
                快速添加新的供应商或合同
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/suppliers/new')}
                  className="w-full py-2.5 bg-white/15 hover:bg-white/25 rounded-lg transition-colors text-sm font-medium"
                >
                  + 新增供应商
                </button>
                <button
                  onClick={() => navigate('/contracts/new')}
                  className="w-full py-2.5 bg-white/15 hover:bg-white/25 rounded-lg transition-colors text-sm font-medium"
                >
                  + 新增合同
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
