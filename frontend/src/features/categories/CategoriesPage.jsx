import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Tags } from 'lucide-react';
import { api } from '../../services/apiClient';
import { useToast } from '../../components/ToastContext';

export default function CategoriesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState(null);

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
      qc.invalidateQueries({ queryKey: ['categories-active'] });
      toast.success('Category added');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add category'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.put(`/categories/${id}`, payload),
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['categories-active'] });
      toast.success('Category updated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update category'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => api.patch(`/categories/${id}/status`, { isActive }),
    onSuccess: (_res, variables) => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['categories-active'] });
      toast.success(variables.isActive ? 'Category activated' : 'Category deactivated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update status'),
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
        <button className="btn" disabled={createMutation.isPending}><Plus size={16} /> Add Category</button>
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
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => setEditing({ _id: c._id, name: c.name, description: c.description || '' })}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => toggleMutation.mutate({ id: c._id, isActive: !c.isActive })}
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form
            className="modal-card"
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate({
                id: editing._id,
                payload: { name: editing.name, description: editing.description },
              });
            }}
          >
            <h3 className="card-title"><Pencil size={18} color="var(--primary)" /> Edit Category</h3>
            <label>
              Name
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
              />
            </label>
            <label style={{ marginTop: '0.65rem' }}>
              Description
              <input
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn" disabled={updateMutation.isPending}>Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
