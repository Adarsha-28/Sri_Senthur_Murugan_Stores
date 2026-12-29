import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Tags } from 'lucide-react';
import { api } from '../../services/apiClient';

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/categories', payload),
    onSuccess: () => {
      setName('');
      setDescription('');
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => api.patch(`/categories/${id}/status`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });

  return (
    <div>
      <div className="page-title">
        <div className="title-icon"><Tags size={19} /></div>
        <h1>Categories</h1>
      </div>
      <form
        className="card row"
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate({ name, description });
        }}
      >
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label style={{ flex: 1 }}>
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button className="btn"><Plus size={16} /> Add Category</button>
      </form>

      <div className="card" style={{ marginTop: '1rem' }}>
        <table>
          <thead>
            <tr><th>Name</th><th>Description</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {data?.categories?.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.description || '—'}</td>
                <td>{c.isActive ? 'Active' : 'Inactive'}</td>
                <td>
                  <button
                    className="btn ghost"
                    onClick={() => toggleMutation.mutate({ id: c._id, isActive: !c.isActive })}
                  >
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
