import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Banknote, BarChart3, CalendarRange, IndianRupee, LayoutDashboard, Receipt, Smartphone } from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';

export default function DashboardPage() {
  const [date, setDate] = useState(todayIST());

  const { data: summary } = useQuery({
    queryKey: ['dashboard-summary', date],
    queryFn: () => api.get(`/dashboard/summary?date=${date}`).then((r) => r.data),
  });

  const { data: breakdown } = useQuery({
    queryKey: ['dashboard-breakdown', date],
    queryFn: () => api.get(`/dashboard/category-breakdown?date=${date}`).then((r) => r.data),
  });

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="page-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
          <div className="title-icon"><LayoutDashboard size={19} /></div>
          <h1>Dashboard</h1>
        </div>
        <label>
          Business Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      <div className="grid">
        <div className="card">
          <div className="stat-header">
            <div className="muted">Daily Total</div>
            <div className="stat-icon"><IndianRupee size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{formatINR(summary?.totalAmount || 0)}</h2>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">Cash Sales</div>
            <div className="stat-icon"><Banknote size={17} /></div>
          </div>
          <h2 style={{ marginBottom: '0.2rem' }}>{formatINR(summary?.cashAmount || 0)}</h2>
          <div className="muted">{summary?.cashCount || 0} entries</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">GPay Sales</div>
            <div className="stat-icon"><Smartphone size={17} /></div>
          </div>
          <h2 style={{ marginBottom: '0.2rem' }}>{formatINR(summary?.gpayAmount || 0)}</h2>
          <div className="muted">{summary?.gpayCount || 0} entries</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">This Month's Sales</div>
            <div className="stat-icon"><CalendarRange size={17} /></div>
          </div>
          <h2 style={{ marginBottom: '0.2rem' }}>{formatINR(summary?.monthAmount || 0)}</h2>
          <div className="muted">{summary?.monthCount || 0} entries</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">Total Entries</div>
            <div className="stat-icon"><Receipt size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{summary?.entryCount || 0}</h2>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3 className="card-title"><BarChart3 size={18} color="var(--primary)" /> Category Breakdown</h3>
        <table>
          <thead>
            <tr><th>Category</th><th>Cash</th><th>GPay</th><th>Entries</th><th>Total</th></tr>
          </thead>
          <tbody>
            {breakdown?.breakdown?.map((row) => {
              const pct = summary?.totalAmount > 0 ? Math.round((row.totalAmount / summary.totalAmount) * 100) : 0;
              return (
                <tr key={row.categoryId}>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span>{row.name}</span>
                      <span className="muted">{pct}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td>{formatINR(row.cashAmount || 0)}</td>
                  <td>{formatINR(row.gpayAmount || 0)}</td>
                  <td>{row.count}</td>
                  <td>{formatINR(row.totalAmount)}</td>
                </tr>
              );
            })}
            {!breakdown?.breakdown?.length && (
              <tr><td colSpan="5" className="muted">No sales recorded for {date}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
