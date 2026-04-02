import React, { useEffect, useState, useCallback } from 'react';
import { listRecordsApi, createRecordApi, updateRecordApi, deleteRecordApi } from '../api/records.api';
import api from '../api/axios';
import { FinancialRecord, Pagination } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';

const RecordsPage: React.FC = () => {
  const { isAdmin, isViewer } = useAuth();
  const canExport = !isViewer;
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const debouncedCategory = useDebounce(categoryFilter, 400);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<FinancialRecord | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: '',
    date: '',
    notes: '',
  });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (typeFilter) params.type = typeFilter;
      if (debouncedCategory) params.category = debouncedCategory;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const res = await listRecordsApi(params);
      setRecords(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to load records:', err);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, debouncedCategory, dateFrom, dateTo]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const openCreateModal = () => {
    setEditRecord(null);
    setFormData({ amount: '', type: 'expense', category: '', date: '', notes: '' });
    setDocFile(null);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (record: FinancialRecord) => {
    setEditRecord(record);
    setFormData({
      amount: String(record.amount),
      type: record.type,
      category: record.category,
      date: record.date.split('T')[0],
      notes: record.notes || '',
    });
    setDocFile(null);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('amount', formData.amount);
      fd.append('type', formData.type);
      fd.append('category', formData.category);
      fd.append('date', formData.date);
      if (formData.notes) fd.append('notes', formData.notes);
      if (docFile) fd.append('document', docFile);
      if (editRecord) {
        await updateRecordApi(editRecord.id, fd);
      } else {
        await createRecordApi(fd);
      }
      setShowModal(false);
      loadRecords(pagination.page);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await deleteRecordApi(id);
      loadRecords(pagination.page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete record');
    }
  };

  const handleExport = async () => {
    try {
      const params: any = {};
      if (typeFilter) params.type = typeFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const response = await api.get('/records/export', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'financial_records.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to export records');
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-surface-100">Financial Records</h1>
          <p className="text-surface-400 mt-0.5 sm:mt-1 text-sm">Manage income and expense records</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {canExport && (
            <button
              id="export-records-btn"
              onClick={handleExport}
              className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl border border-surface-600 text-surface-300 text-xs sm:text-sm font-medium hover:bg-surface-800 transition-colors"
            >
              ⬇ Export
            </button>
          )}
          {isAdmin && (
            <button
              id="create-record-btn"
              onClick={openCreateModal}
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs sm:text-sm font-semibold hover:from-primary-500 hover:to-primary-400 transition-all shadow-lg shadow-primary-500/25"
            >
              + New Record
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="glass rounded-xl sm:rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          <select
            id="type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input
            id="category-filter"
            type="text"
            placeholder="Category..."
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500 placeholder-surface-500"
          />
          <input
            id="date-from-filter"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500"
          />
          <input
            id="date-to-filter"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-surface-800/50 border border-surface-700 text-surface-300 text-xs sm:text-sm focus:outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {/* Records */}
      <div className="glass rounded-xl sm:rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-surface-500">No records found</div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="desktop-table overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700/50">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Date</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Type</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Category</th>
                    <th className="text-right px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Amount</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Notes</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Doc</th>
                    {isAdmin && (
                      <th className="text-right px-5 py-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                      <td className="px-5 py-4 text-surface-300 whitespace-nowrap">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                          record.type === 'income'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {record.type}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-surface-300">{record.category}</td>
                      <td className={`px-5 py-4 text-right font-semibold ${record.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {record.type === 'income' ? '+' : '-'}{formatCurrency(Number(record.amount))}
                      </td>
                      <td className="px-5 py-4 text-surface-400 max-w-[200px] truncate">{record.notes || '—'}</td>
                      <td className="px-5 py-4">
                        {record.documentUrl ? (
                          <a href={record.documentUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-xs underline">View</a>
                        ) : (
                          <span className="text-surface-600 text-xs">—</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button onClick={() => openEditModal(record)} className="text-xs text-primary-400 hover:text-primary-300 mr-3 transition-colors">Edit</button>
                          <button onClick={() => handleDelete(record.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="mobile-card-list p-3">
              {records.map((record) => (
                <div key={record.id} className="rounded-xl bg-surface-800/30 p-3.5 border border-surface-700/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        record.type === 'income'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {record.type}
                      </span>
                      <span className="text-xs text-surface-500">{new Date(record.date).toLocaleDateString()}</span>
                    </div>
                    <span className={`text-sm font-bold ${record.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {record.type === 'income' ? '+' : '-'}{formatCurrency(Number(record.amount))}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-surface-200 mb-1">{record.category}</p>
                  {record.notes && (
                    <p className="text-xs text-surface-500 truncate mb-2">{record.notes}</p>
                  )}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-700/30">
                    <div className="flex items-center gap-2">
                      {record.documentUrl && (
                        <a href={record.documentUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 text-xs underline">
                          📎 Doc
                        </a>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-3">
                        <button onClick={() => openEditModal(record)} className="text-xs text-primary-400 hover:text-primary-300">Edit</button>
                        <button onClick={() => handleDelete(record.id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 border-t border-surface-700/50">
            <p className="text-[10px] sm:text-xs text-surface-500">
              {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </p>
            <div className="flex gap-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => loadRecords(p)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-medium transition-colors ${
                    p === pagination.page ? 'bg-primary-600 text-white' : 'text-surface-400 hover:bg-surface-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative glass rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-surface-100 mb-4">
              {editRecord ? 'Edit Record' : 'New Record'}
            </h2>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2.5 rounded-xl bg-surface-800/50 border border-surface-700 text-surface-200 text-sm focus:outline-none focus:border-primary-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">Type</label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2.5 rounded-xl bg-surface-800/50 border border-surface-700 text-surface-200 text-sm focus:outline-none focus:border-primary-500"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">Category</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2.5 rounded-xl bg-surface-800/50 border border-surface-700 text-surface-200 text-sm focus:outline-none focus:border-primary-500"
                    placeholder="e.g. Salary"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2.5 rounded-xl bg-surface-800/50 border border-surface-700 text-surface-200 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 sm:px-4 py-2.5 rounded-xl bg-surface-800/50 border border-surface-700 text-surface-200 text-sm focus:outline-none focus:border-primary-500 resize-none"
                  placeholder="Optional notes..."
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-surface-400 mb-1.5">
                  Document {editRecord?.documentUrl && <span className="text-surface-500">(replace)</span>}
                </label>
                <input
                  type="file"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.csv"
                  className="w-full text-sm text-surface-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-primary-600/20 file:text-primary-400 hover:file:bg-primary-600/30 file:cursor-pointer cursor-pointer"
                />
                {editRecord?.documentUrl && (
                  <a href={editRecord.documentUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-xs text-primary-400 hover:text-primary-300 underline">
                    View current document
                  </a>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-surface-700 text-surface-400 text-sm hover:bg-surface-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-primary-500/25"
                >
                  {submitting ? 'Saving...' : editRecord ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordsPage;
