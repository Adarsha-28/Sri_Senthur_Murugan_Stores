import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, History, IndianRupee, PlusCircle, Trash2 } from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';

const DUPLICATE_WINDOW_MS = 5000;

export default function SalesPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ category: '', amount: '', businessDate: todayIST(), description: '' });
  const [filterDate, setFilterDate] = useState(todayIST());
  const [pendingSale, setPendingSale] = useState(null);
  const lastAddedRef = useRef(null);

  const { data: catData } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => api.get('/categories?activeOnly=true').then((r) => r.data),
  });

  const { data: salesData } = useQuery({
    queryKey: ['sales', filterDate],
    queryFn: () => api.get(`/sales?from=${filterDate}&to=${filterDate}`).then((r) => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (payload) => api.post('/sales', payload),
    onSuccess: (_res, variables) => {
      lastAddedRef.current = {
        amount: Number(variables.amount),
        timestamp: Date.now(),
      };
      setForm((prev) => ({ ...prev, amount: '', description: '' }));
      qc.invalidateQueries({ queryKey: ['sales'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      qc.invalidateQueries({ queryKey: ['dashboard-breakdown'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/sales/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sales'] }),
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
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3 className="card-title" style={{ margin: 0 }}><History size={18} color="var(--primary)" /> Sales History</h3>
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Category</th><th>Amount</th><th>Description</th><th>Action</th></tr>
          </thead>
          <tbody>
            {salesData?.sales?.map((s) => (
              <tr key={s._id}>
                <td>{s.businessDate}</td>
                <td>{s.category?.name}</td>
                <td>{formatINR(s.amount)}</td>
                <td>{s.description || '—'}</td>
                <td>
                  <button className="btn danger" onClick={() => deleteMutation.mutate(s._id)}>
                    <Trash2 size={15} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
