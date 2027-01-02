import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
  BarChart3,
  CalendarRange,
  IndianRupee,
  LayoutDashboard,
  Receipt,
  Smartphone,
  Store,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { formatINR, todayIST } from '../../utils/format';
import stationeryImg from '../../assets/categories/stationery.jpg';
import fancyImg from '../../assets/categories/fancy.jpg';
import giftsImg from '../../assets/categories/gifts.jpg';
import tailoringImg from '../../assets/categories/tailoring.jpg';
import toysImg from '../../assets/categories/toys.jpg';
import printImg from '../../assets/categories/print.jpg';
import generalImg from '../../assets/categories/general.jpg';
import vinayagarImg from '../../assets/deities/vinayagar.jpg';
import lakshmiImg from '../../assets/deities/lakshmi.jpg';
import muruganImg from '../../assets/deities/murugan.jpg';
import saraswathiImg from '../../assets/deities/saraswathi.jpg';
import perumalImg from '../../assets/deities/perumal.jpg';

const HEADER_DEITIES = [
  { name: 'Vinayagar', image: vinayagarImg },
  { name: 'Lakshmi', image: lakshmiImg },
  { name: 'Murugan', image: muruganImg },
  { name: 'Saraswathi', image: saraswathiImg },
  { name: 'Perumal', image: perumalImg },
];

const CATEGORY_IMAGES = {
  stationery: stationeryImg,
  fancy: fancyImg,
  gifts: giftsImg,
  tailoring: tailoringImg,
  toys: toysImg,
  print: printImg,
};

function getCategoryImage(name = '') {
  const key = name.trim().toLowerCase();
  if (CATEGORY_IMAGES[key]) return CATEGORY_IMAGES[key];
  if (key.includes('toy')) return toysImg;
  if (key.includes('print') || key.includes('xerox') || key.includes('laminat')) return printImg;
  return generalImg;
}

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

  const { data: catData } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => api.get('/categories?activeOnly=true').then((r) => r.data),
  });

  const isPrintGroup = (name = '') => {
    const key = name.trim().toLowerCase();
    return key.includes('print') || key.includes('xerox') || key.includes('laminat');
  };

  const galleryCategories = (() => {
    const list = [];
    let hasPrint = false;

    for (const cat of catData?.categories || []) {
      const key = cat.name.toLowerCase();
      if (key.includes('scan')) continue;

      if (isPrintGroup(cat.name)) {
        if (!hasPrint) {
          hasPrint = true;
          list.push({
            _id: 'print-group',
            name: 'Print',
            description: 'Lamination, Printout (B/W & Colour), and Xerox (B/W & Colour)',
          });
        }
      } else {
        list.push(cat);
      }
    }

    return list;
  })();

  return (
    <div>
      <div className="tamil-header">
        <div className="pillayar-suzhi" aria-label="Pillayar Suzhi">௨</div>
        <p className="tamil-blessing">ஸ்ரீ அங்காளபரமேஸ்வரி துணை</p>
        <h2 className="tamil-store-name">ஸ்ரீ செந்தூர் முருகன் ஸ்டோர்ஸ்</h2>
        <div className="tamil-divider" />
        <div className="deity-row">
          {HEADER_DEITIES.map((d) => (
            <img key={d.name} src={d.image} alt={d.name} title={d.name} className="deity-avatar" />
          ))}
        </div>
      </div>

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
        <h3 className="card-title"><Store size={18} color="var(--primary)" /> About Sri Senthur Murugan Stores</h3>
        <p className="muted" style={{ margin: '0 0 0.5rem' }}>
          A neighbourhood retail store offering everyday essentials across <strong>Stationery</strong>,{' '}
          <strong>Fancy</strong>, <strong>Gifts</strong>, and <strong>Tailoring</strong> materials.</p>

        <div className="category-gallery">
          {galleryCategories.map((cat) => (
            <div key={cat._id || cat.name} className="category-tile" style={{ cursor: 'default' }}>
              <img src={getCategoryImage(cat.name)} alt={cat.name} className="category-thumb" />
              <div className="category-tile-body">
                <div className="category-tile-title">
                  <span>{cat.name}</span>
                </div>
                <div className="muted">{cat.description || 'Store category'}</div>
              </div>
            </div>
          ))}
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
