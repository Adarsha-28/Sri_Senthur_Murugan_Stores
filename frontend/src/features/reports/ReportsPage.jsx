import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, FileSpreadsheet } from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';

export default function ReportsPage() {
  const [from, setFrom] = useState(todayIST());
  const [to, setTo] = useState(todayIST());

  const { data } = useQuery({
    queryKey: ['report-range', from, to],
    queryFn: () => api.get(`/reports/weekly?from=${from}&to=${to}`).then((r) => r.data),
  });

  const exportUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'}/reports/export?from=${from}&to=${to}`;

  return (
    <div>
      <div className="page-title">
        <div className="title-icon"><FileSpreadsheet size={19} /></div>
        <h1>Reports</h1>
      </div>
      <div className="card row">
        <label>From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <a className="btn" href={exportUrl} style={{ textDecoration: 'none' }}><Download size={16} /> Export Excel</a>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Grand Total: {formatINR(data?.grandTotal || 0)} ({data?.entryCount || 0} entries)</h3>
        <table>
          <thead>
            <tr><th>Category</th><th>Entries</th><th>Total</th></tr>
          </thead>
          <tbody>
            {data?.byCategory?.map((c) => (
              <tr key={c.name}>
                <td>{c.name}</td>
                <td>{c.count}</td>
                <td>{formatINR(c.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
