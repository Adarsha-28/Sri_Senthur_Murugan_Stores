import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Banknote, Download, FileSpreadsheet, IndianRupee, Receipt, Smartphone } from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';
import { useToast } from '../../components/ToastContext';

export default function ReportsPage() {
  const toast = useToast();
  const [from, setFrom] = useState(todayIST());
  const [to, setTo] = useState(todayIST());
  const [exporting, setExporting] = useState(false);

  const { data } = useQuery({
    queryKey: ['report-range', from, to],
    queryFn: () => api.get(`/reports/weekly?from=${from}&to=${to}`).then((r) => r.data),
  });

  const applyPreset = (type) => {
    const today = todayIST();
    if (type === 'today') {
      setFrom(today);
      setTo(today);
    } else if (type === 'week') {
      const d = new Date(`${today}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() - 6);
      setFrom(d.toISOString().slice(0, 10));
      setTo(today);
    } else if (type === 'month') {
      setFrom(`${today.slice(0, 7)}-01`);
      setTo(today);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/reports/export', {
        params: { from, to },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SSMS_Sales_${from}_to_${to}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Excel report downloaded');
    } catch {
      toast.error('Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <div className="page-title">
        <div className="title-icon"><FileSpreadsheet size={19} /></div>
        <h1>Reports</h1>
      </div>
      <div className="card row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <label>From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label>To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <button type="button" className="btn ghost sm" onClick={() => applyPreset('today')}>Today</button>
          <button type="button" className="btn ghost sm" onClick={() => applyPreset('week')}>This Week</button>
          <button type="button" className="btn ghost sm" onClick={() => applyPreset('month')}>This Month</button>
        </div>
        <button type="button" className="btn" onClick={handleExport} disabled={exporting}>
          <Download size={16} /> {exporting ? 'Exporting...' : 'Export Excel'}
        </button>
      </div>

      <div className="grid" style={{ marginTop: '1rem' }}>
        <div className="card">
          <div className="stat-header">
            <div className="muted">Grand Total</div>
            <div className="stat-icon"><IndianRupee size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{formatINR(data?.grandTotal || 0)}</h2>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">Cash Total</div>
            <div className="stat-icon"><Banknote size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{formatINR(data?.cashTotal || 0)}</h2>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">GPay Total</div>
            <div className="stat-icon"><Smartphone size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{formatINR(data?.gpayTotal || 0)}</h2>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="muted">Entries</div>
            <div className="stat-icon"><Receipt size={17} /></div>
          </div>
          <h2 style={{ marginBottom: 0 }}>{data?.entryCount || 0}</h2>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3 className="card-title">Category Summary</h3>
        <table>
          <thead>
            <tr><th>Category</th><th>Cash</th><th>GPay</th><th>Entries</th><th>Total</th></tr>
          </thead>
          <tbody>
            {data?.byCategory?.map((c) => (
              <tr key={c.name}>
                <td>{c.name}</td>
                <td>{formatINR(c.cash || 0)}</td>
                <td>{formatINR(c.gpay || 0)}</td>
                <td>{c.count}</td>
                <td>{formatINR(c.total)}</td>
              </tr>
            ))}
            {!data?.byCategory?.length && (
              <tr><td colSpan="5" className="muted">No sales found for this date range.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
