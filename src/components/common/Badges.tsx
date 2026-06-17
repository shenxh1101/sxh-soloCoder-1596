import type { SupplierRating, ContractStatus } from '@/types';
import { RATING_LABELS, CONTRACT_STATUS_LABELS } from '@/types';

interface RatingBadgeProps {
  rating: SupplierRating;
}

export function RatingBadge({ rating }: RatingBadgeProps) {
  const colors: Record<SupplierRating, string> = {
    A: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    B: 'bg-blue-100 text-blue-800 border-blue-200',
    C: 'bg-amber-100 text-amber-800 border-amber-200',
    D: 'bg-red-100 text-red-800 border-red-200',
  };

  return (
    <span className={`badge border ${colors[rating]}`}>
      {RATING_LABELS[rating]}
    </span>
  );
}

interface StatusBadgeProps {
  status: ContractStatus;
}

export function ContractStatusBadge({ status }: StatusBadgeProps) {
  const colors: Record<ContractStatus, string> = {
    active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    expiring: 'bg-amber-100 text-amber-800 border-amber-200',
    expired: 'bg-red-100 text-red-800 border-red-200',
    terminated: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  return (
    <span className={`badge border ${colors[status]}`}>
      {CONTRACT_STATUS_LABELS[status]}
    </span>
  );
}

interface ExpiryBadgeProps {
  daysRemaining: number;
  type?: 'qualification' | 'contract';
}

export function ExpiryBadge({ daysRemaining }: ExpiryBadgeProps) {
  if (daysRemaining < 0) {
    return (
      <span className="badge bg-red-100 text-red-800 border border-red-200 animate-pulse-slow">
        已过期 {Math.abs(daysRemaining)} 天
      </span>
    );
  }

  if (daysRemaining <= 7) {
    return (
      <span className="badge bg-red-100 text-red-800 border border-red-200 animate-pulse-slow">
        还剩 {daysRemaining} 天
      </span>
    );
  }

  if (daysRemaining <= 30) {
    return (
      <span className="badge bg-amber-100 text-amber-800 border border-amber-200">
        还剩 {daysRemaining} 天
      </span>
    );
  }

  return (
    <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-200">
      还剩 {daysRemaining} 天
    </span>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}
