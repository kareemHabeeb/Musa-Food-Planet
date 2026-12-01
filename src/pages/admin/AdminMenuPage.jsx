import { useState } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminMenuPage() {
  const {
    menuItems,
    categories,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    addCategory,
    deleteCategory,
  } = useApp();

  const [newCatName, setNewCatName] = useState('');
  const [editingFood, setEditingFood] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    category: categories[0]?.name || 'Main Meals',
    description: '',
    image: '',
    price: 0,
    available: true,
    featured: false,
    sizesText: '',
  });

  const openCreateForm = () => {
    setEditingFood(null);
    setFormState({
      name: '',
      category: categories[0]?.name || 'Main Meals',
      description: '',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      price: 500,
      available: true,
      featured: false,
      sizesText: '',
    });
    setShowForm(true);
  };

  const openEditForm = (food) => {
    setEditingFood(food);
    const sizesText = (food.sizes || []).map((s) => `${s.label}:${s.price}`).join(', ');
    setFormState({
      name: food.name,
      category: food.category,
      description: food.description,
      image: food.image,
      price: food.price,
      available: food.available,
      featured: food.featured,
      sizesText,
    });
    setShowForm(true);
  };

  const handleSaveFood = (e) => {
    e.preventDefault();
    const parsedSizes = formState.sizesText
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [label, p] = part.split(':').map((x) => x.trim());
        return { label, price: Number(p) || 0 };
      })
      .filter((s) => s.label && s.price > 0);

    const payload = {
      name: formState.name.trim(),
      category: formState.category,
      description: formState.description.trim(),
      image: formState.image.trim(),
      price: Number(formState.price) || 0,
      available: formState.available,
      featured: formState.featured,
      sizes: parsedSizes,
      priceNote: '',
    };

    if (editingFood) {
      updateFoodItem(editingFood.id, payload);
    } else {
      addFoodItem(payload);
    }
    setShowForm(false);
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <h2>Menu & Category Management</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreateForm}>
          <Plus size={16} /> Add Food Item
        </button>
      </div>

      {/* Category Manager */}
      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <h4 style={{ marginBottom: 10 }}>Categories</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {categories.map((cat) => (
            <span key={cat.id} className="badge badge-primary" style={{ gap: 6, padding: '6px 12px' }}>
              {cat.name}
              <button type="button" onClick={() => deleteCategory(cat.id)} title="Remove category">
                ×
              </button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, maxWidth: 360 }}>
          <input
            type="text"
            className="form-control"
            placeholder="New category name"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              addCategory(newCatName);
              setNewCatName('');
            }}
          >
            Add
          </button>
        </div>
      </div>

      {/* Food Table */}
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Food Item</th>
              <th>Category</th>
              <th>Price / Sizes</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.map((food) => (
              <tr key={food.id}>
                <td>
                  <strong>{food.name}</strong>
                  {food.priceNote && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                      <AlertTriangle size={12} /> {food.priceNote}
                    </div>
                  )}
                </td>
                <td>{food.category}</td>
                <td>
                  {food.sizes?.length > 0
                    ? food.sizes.map((s) => `${s.label}: ${formatCurrency(s.price)}`).join(' | ')
                    : formatCurrency(food.price)}
                </td>
                <td>
                  <button
                    type="button"
                    className={`badge ${food.available ? 'badge-success' : 'badge-danger'}`}
                    onClick={() => updateFoodItem(food.id, { available: !food.available })}
                  >
                    {food.available ? 'Available' : 'Unavailable'}
                  </button>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditForm(food)}>
                      <Edit2 size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteFoodItem(food.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 14 }}>{editingFood ? 'Edit Food Item' : 'Add Food Item'}</h3>
            <form onSubmit={handleSaveFood}>
              <div className="form-group">
                <label className="form-label">Food Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Base Price (₦)</label>
                <input
                  type="number"
                  className="form-control"
                  value={formState.price}
                  onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sizes (Optional, e.g. Small:2000, Medium:2500, Large:3000)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formState.sizesText}
                  onChange={(e) => setFormState({ ...formState, sizesText: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={formState.image}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formState.available}
                    onChange={(e) => setFormState({ ...formState, available: e.target.checked })}
                  />
                  Available
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) => setFormState({ ...formState, featured: e.target.checked })}
                  />
                  Featured / Popular
                </label>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
