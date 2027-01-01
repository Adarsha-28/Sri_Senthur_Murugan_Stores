import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, History, IndianRupee, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';
import { useToast } from '../../components/ToastContext';
import bannerImg from '../../assets/Murugan Devotional Temple Banner.png';

const DUPLICATE_WINDOW_MS = 5000;

export default function SalesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState({
    category: '',
    amount: '',
    businessDate: todayIST(),
    paymentMode: 'cash',
    description: '',
  });
  const [fromDate, setFromDate] = useState(todayIST());
  const [toDate, setToDate] = useState(todayIST());
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [pendingSale, setPendingSale] = useState(null);
  const [editingSale, setEditingSale] = useState(null);
  const [deletingSale, setDeletingSale] = useState(null);
  const lastAddedRef = useRef(null);

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['sales'] });
    qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    qc.invalidateQueries({ queryKey: ['dashboard-breakdown'] });
    qc.invalidateQueries({ queryKey: ['report-range'] });
  };

  const { data: catData } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => api.get('/categories?activeOnly=true').then((r) => r.data),
  });

  const { data: salesData } = useQuery({
    queryKey: ['sales', fromDate, toDate, filterCategory, filterPayment],
    queryFn: () =>
      api
        .get('/sales', {
          params: {
            from: fromDate,
            to: toDate,
            ...(filterCategory ? { category: filterCategory } : {}),
            ...(filterPayment ? { paymentMode: filterPayment } : {}),
          },
        })
        .then((r) => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (payload) => api.post('/sales', payload),
    onSuccess: (_res, variables) => {
      lastAddedRef.current = {
        amount: Number(variables.amount),
        timestamp: Date.now(),
      };
      setForm((prev) => ({ ...prev, amount: '', description: '' }));
      invalidateAll();
      toast.success('Sale recorded');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to record sale'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.put(`/sales/${id}`, payload),
    onSuccess: () => {
      setEditingSale(null);
      invalidateAll();
      toast.success('Sale updated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update sale'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/sales/${id}`),
    onSuccess: () => {
      setDeletingSale(null);
      invalidateAll();
      toast.success('Sale deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete sale'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (addMutation.isPending) return;

    const currentAmount = Number(form.amount);
    const last = lastAddedRef.current;
    if (last && currentAmount === last.amount && Date.now() - last.timestamp <= DUPLICATE_WINDOW_MS) {
      setPendingSale({ ...form });
      return;
    }

    addMutation.mutate(form);
  };

  const confirmDuplicateAdd = () => {
    if (!pendingSale) return;
    addMutation.mutate(pendingSale);
    setPendingSale(null);
  };

  return (
    <div>
      <div className="sales-banner">
        <img src={bannerImg} alt="Sri Senthur Murugan Stores Banner" />
      </div>
      <div className="page-title">
        <div className="title-icon"><IndianRupee size={19} /></div>
        <h1>Sales</h1>
      </div>
      <form className="card row" onSubmit={handleSubmit}>
        <label>
          Category
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          >
            <option value="">Select category</option>
            {catData?.categories?.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>
          Amount (INR)
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
        </label>
        <label>
          Date
          <input
            type="date"
            value={form.businessDate}
            onChange={(e) => setForm({ ...form, businessDate: e.target.value })}
            required
          />
        </label>
        <label>
          Payment Mode
          <select
            value={form.paymentMode}
            onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
            required
          >
            <option value="cash">Cash</option>
            <option value="gpay">GPay</option>
          </select>
        </label>
        <label style={{ flex: 1 }}>
          Description
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Optional note"
          />
        </label>
        <button className="btn" disabled={addMutation.isPending}>
          <PlusCircle size={16} /> Record Sale
        </button>
      </form>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="card-title" style={{ margin: 0 }}><History size={18} color="var(--primary)" /> Sales History</h3>
          <div className="row">
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" />
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="To date" />
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} aria-label="Filter category">
              <option value="">All Categories</option>
              {catData?.categories?.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)} aria-label="Filter payment mode">
              <option value="">All Modes</option>
              <option value="cash">Cash</option>
              <option value="gpay">GPay</option>
            </select>
          </div>
        </div>
        <div className="summary-strip">
          <span><strong>Total:</strong> {formatINR(salesData?.summary?.totalAmount || 0)}</span>
          <span><strong>Cash:</strong> {formatINR(salesData?.summary?.cashAmount || 0)}</span>
          <span><strong>GPay:</strong> {formatINR(salesData?.summary?.gpayAmount || 0)}</span>
          <span className="muted">({salesData?.pagination?.total || 0} entries)</span>
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Category</th><th>Payment</th><th>Amount</th><th>Description</th><th>Action</th></tr>
          </thead>
          <tbody>
            {salesData?.sales?.map((s) => (
              <tr key={s._id}>
                <td>{s.businessDate}</td>
                <td>{s.category?.name}</td>
                <td>
                  <span className={`badge ${s.paymentMode === 'gpay' ? 'gpay' : 'cash'}`}>
                    {s.paymentMode === 'gpay' ? 'GPay' : 'Cash'}
                  </span>
                </td>
                <td>{formatINR(s.amount)}</td>
                <td>{s.description || '—'}</td>
                <td>
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() =>
                        setEditingSale({
                          _id: s._id,
                          category: s.category?._id || '',
                          amount: String(s.amount),
                          businessDate: s.businessDate,
                          paymentMode: s.paymentMode || 'cash',
                          description: s.description || '',
                        })
                      }
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button type="button" className="btn danger sm" onClick={() => setDeletingSale(s)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!salesData?.sales?.length && (
              <tr><td colSpan="6" className="muted">No sales found for the selected filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editingSale && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form
            className="modal-card"
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate({
                id: editingSale._id,
                payload: {
                  category: editingSale.category,
                  amount: editingSale.amount,
                  businessDate: editingSale.businessDate,
                  paymentMode: editingSale.paymentMode,
                  description: editingSale.description,
                },
              });
            }}
          >
            <h3 className="card-title"><Pencil size={18} color="var(--primary)" /> Edit Sale</h3>
            <label>
              Category
              <select
                value={editingSale.category}
                onChange={(e) => setEditingSale({ ...editingSale, category: e.target.value })}
                required
              >
                {catData?.categories?.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label style={{ marginTop: '0.65rem' }}>
              Amount (INR)
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={editingSale.amount}
                onChange={(e) => setEditingSale({ ...editingSale, amount: e.target.value })}
                required
              />
            </label>
            <label style={{ marginTop: '0.65rem' }}>
              Date
              <input
                type="date"
                value={editingSale.businessDate}
                onChange={(e) => setEditingSale({ ...editingSale, businessDate: e.target.value })}
                required
              />
            </label>
            <label style={{ marginTop: '0.65rem' }}>
              Payment Mode
              <select
                value={editingSale.paymentMode}
                onChange={(e) => setEditingSale({ ...editingSale, paymentMode: e.target.value })}
                required
              >
                <option value="cash">Cash</option>
                <option value="gpay">GPay</option>
              </select>
            </label>
            <label style={{ marginTop: '0.65rem' }}>
              Description
              <input
                value={editingSale.description}
                onChange={(e) => setEditingSale({ ...editingSale, description: e.target.value })}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setEditingSale(null)}>Cancel</button>
              <button type="submit" className="btn" disabled={updateMutation.isPending}>Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {deletingSale && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 className="card-title" style={{ marginBottom: '0.5rem' }}>
              <AlertTriangle size={18} color="var(--danger)" /> Confirm Delete
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              Delete sale of {formatINR(deletingSale.amount)} ({deletingSale.category?.name}) on {deletingSale.businessDate}?
            </p>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setDeletingSale(null)}>Cancel</button>
              <button
                type="button"
                className="btn danger"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingSale._id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingSale && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 className="card-title" style={{ marginBottom: '0.5rem' }}>
              <AlertTriangle size={18} color="var(--warning)" /> Duplicate Amount
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              {formatINR(Number(pendingSale.amount))} was already added. Do you want to add it again?
            </p>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setPendingSale(null)}>
                No
              </button>
              <button type="button" className="btn" onClick={confirmDuplicateAdd}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
