import { useState } from 'react';

const DEFAULT_CATEGORIES = [
  'Laptops',
  'Smartphones',
  'Audio',
  'Accessories',
  'Components',
  'Monitors',
  'Networking',
];

export default function ProductForm({ initialData = null, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    sku: initialData?.sku || '',
    category: initialData?.category || 'Accessories',
    price: initialData?.price ?? '',
    quantity: initialData?.quantity ?? '',
    lowStockThreshold: initialData?.lowStockThreshold ?? 5,
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.sku.trim() || !form.category.trim()) {
      setError('Name, SKU, and Category are required.');
      return;
    }

    const price = Number(form.price);
    const quantity = Number(form.quantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!Number.isFinite(price) || price <= 0) {
      setError('Price must be greater than 0.');
      return;
    }
    if (!Number.isFinite(quantity) || quantity < 0) {
      setError('Quantity cannot be negative.');
      return;
    }
    if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
      setError('Low-stock threshold cannot be negative.');
      return;
    }

    try {
      await onSubmit({
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        category: form.category.trim(),
        price,
        quantity,
        lowStockThreshold,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{initialData ? 'Edit Product' : 'Add Product'}</h2>
          <button type="button" className="btn btn-sm" onClick={onCancel}>
            Close
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Product Name</label>
            <input
              id="name"
              name="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. USB-C Fast Charger 65W"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sku">SKU (Unique)</label>
              <input
                id="sku"
                name="sku"
                className="form-control"
                value={form.sku}
                onChange={handleChange}
                placeholder="e.g. CHG-65W-01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                className="form-control"
                value={form.category}
                onChange={handleChange}
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price ($)</label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="0"
                className="form-control"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="lowStockThreshold">Low-Stock Threshold</label>
              <input
                id="lowStockThreshold"
                name="lowStockThreshold"
                type="number"
                min="0"
                className="form-control"
                value={form.lowStockThreshold}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
