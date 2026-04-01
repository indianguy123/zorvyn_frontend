import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { getSummaryApi, getCategoryBreakdownApi, getTrendsApi, getRecentActivityApi } from '../api/dashboard.api';
import { SummaryData, CategoryBreakdown, TrendDataPoint, RecentActivity } from '../types';
import { useAuth } from '../hooks/useAuth';

const DashboardPage: React.FC = () => {
  const { user, isAdmin, isViewer } = useAuth();
  const canViewAnalytics = !isViewer; // analyst + admin can see charts

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [trends, setTrends] = useState<TrendDataPoint[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [trendPeriod, setTrendPeriod] = useState<'monthly' | 'weekly'>('monthly');

  useEffect(() => {
    loadDashboardData();
  }, [trendPeriod]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Base calls — all roles
      const [summaryRes, activityRes] = await Promise.all([
        getSummaryApi(),
        getRecentActivityApi({ limit: 8 }),
      ]);

      setSummary(summaryRes.data);
      setRecentActivity(activityRes.data);

      // Analytics calls — analyst + admin only
      if (canViewAnalytics) {
        const [catRes, trendsRes] = await Promise.all([
          getCategoryBreakdownApi(),
          getTrendsApi({ period: trendPeriod }),
        ]);
        setCategories(catRes.data);
        setTrends(trendsRes.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: 'Total Income',
      value: formatCurrency(summary?.totalIncome || 0),
      icon: '💰',
      gradient: 'from-emerald-500/20 to-emerald-600/5',
      border: 'border-emerald-500/30',
      textColor: 'text-emerald-400',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(summary?.totalExpenses || 0),
      icon: '💸',
      gradient: 'from-red-500/20 to-red-600/5',
      border: 'border-red-500/30',
      textColor: 'text-red-400',
    },
    {
      label: 'Net Balance',
      value: formatCurrency(summary?.netBalance || 0),
      icon: '📈',
      gradient: 'from-primary-500/20 to-primary-600/5',
      border: 'border-primary-500/30',
      textColor: (summary?.netBalance || 0) >= 0 ? 'text-emerald-400' : 'text-red-400',
    },
    {
      label: 'Total Records',
      value: summary?.recordCount?.toString() || '0',
      icon: '📋',
      gradient: 'from-amber-500/20 to-amber-600/5',
      border: 'border-amber-500/30',
      textColor: 'text-amber-400',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-surface-100">Dashboard</h1>
          <p className="text-surface-400 mt-0.5 sm:mt-1 text-sm">Financial overview and analytics</p>
        </div>
        {isViewer && (
          <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs self-start sm:self-auto">
            Viewer mode — upgrade to Analyst for charts & export
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className={`glass rounded-xl sm:rounded-2xl p-3 sm:p-5 bg-gradient-to-br ${card.gradient} border ${card.border} hover:scale-[1.02] transition-transform duration-200`}
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <span className="text-lg sm:text-2xl">{card.icon}</span>
            </div>
            <p className="text-xs sm:text-sm text-surface-400 mb-0.5 sm:mb-1">{card.label}</p>
            <p className={`text-lg sm:text-2xl font-bold ${card.textColor}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row — analyst + admin only */}
      {canViewAnalytics && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
          {/* Trends Chart */}
          <div className="glass rounded-xl sm:rounded-2xl p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-6">
              <h2 className="text-lg font-semibold text-surface-200">Income vs Expenses</h2>
              <div className="flex gap-1 bg-surface-800/50 rounded-lg p-1">
                {(['monthly', 'weekly'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setTrendPeriod(p)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      trendPeriod === p
                        ? 'bg-primary-600 text-white'
                        : 'text-surface-400 hover:text-surface-200'
                    }`}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="period" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      color: '#e2e8f0',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend wrapperStyle={{ color: '#94a3b8' }} />
                  <Area type="monotone" dataKey="income" stroke="#34d399" fill="url(#incomeGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stroke="#f87171" fill="url(#expenseGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-surface-500">No trend data available</div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className="glass rounded-xl sm:rounded-2xl p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold text-surface-200 mb-4 sm:mb-6">Category Breakdown</h2>

            {categories.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={categories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="category" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
                  <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      color: '#e2e8f0',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar dataKey="total" fill="#818cf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-surface-500">No category data available</div>
            )}
          </div>
        </div>
      )}

      {/* Viewer notice — charts locked */}
      {isViewer && (
        <div className="glass rounded-2xl p-8 text-center">
          <div className="text-4xl mb-3">🔒</div>
          <h3 className="text-lg font-semibold text-surface-300 mb-2">Analytics Locked</h3>
          <p className="text-sm text-surface-500 max-w-md mx-auto">
            Trend charts, category breakdowns, and data export are available for Analyst and Admin roles.
            Contact an administrator to upgrade your access.
          </p>
        </div>
      )}

      {/* Recent Activity */}
      <div className="glass rounded-xl sm:rounded-2xl p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-surface-200 mb-3 sm:mb-4">Recent Activity</h2>

        {recentActivity.length > 0 ? (
          <div className="space-y-2 sm:space-y-3">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-surface-800/30 hover:bg-surface-800/50 transition-colors gap-3"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center text-sm sm:text-lg flex-shrink-0 ${
                      activity.type === 'income'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {activity.type === 'income' ? '↗' : '↘'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-surface-200 truncate">{activity.category}</p>
                    <p className="text-[10px] sm:text-xs text-surface-500 truncate">
                      {activity.creator.name} · {new Date(activity.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs sm:text-sm font-semibold flex-shrink-0 ${
                    activity.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {activity.type === 'income' ? '+' : '-'}
                  {formatCurrency(activity.amount)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-surface-500 text-center py-8">No recent activity</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
