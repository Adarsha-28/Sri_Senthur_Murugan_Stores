import { useState } from 'react';
import { KeyRound, Settings } from 'lucide-react';
import { api } from '../../services/apiClient';

export default function SettingsPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setStatus('Password updated.');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <div className="page-title">
        <div className="title-icon"><Settings size={19} /></div>
        <h1>Settings</h1>
      </div>
      <form className="card" style={{ maxWidth: 420 }} onSubmit={handleSubmit}>
        <h3 className="card-title"><KeyRound size={18} color="var(--primary)" /> Change Password</h3>
        <label>
          Current Password
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </label>
        <label style={{ marginTop: '0.75rem' }}>
          New Password
          <input type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </label>
        <button className="btn" style={{ marginTop: '1rem' }}>Update Password</button>
        {status && <p className="muted">{status}</p>}
      </form>
    </div>
  );
}
