import { useState } from 'react';

export default function StockModal({ product, onSubmit, onCancel, loading }) {
  const [action, setAction] = useState('in');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }

    if (action === 'out' && qty > product.quantity) {
      setError(`Cannot stock out ${qty} unit(s). Only ${product.quantity} available.`);
      return;
    }

    try {
      await onSubmit(product._id, { action, quantity: qty });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Update Stock</h2>
          <button type="button" className="btn btn-sm" onClick={onCancel}>
            Close
          </button>
        </div>

        <p style={{ marginBottom: '1rem', color: 'var(--muted)', fontSize: '0.92rem' }}>
          <strong>{product.name}</strong> ({product.sku}) — Current Stock:{' '}
          <strong>{product.quantity}</strong>
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="action">Operation</label>
            <select
              id="action"
              className="form-control"
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              <option value="in">Stock In (Add Inventory)</option>
              <option value="out">Stock Out (Sell / Remove)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="stockQty">Quantity</label>
            <input
              id="stockQty"
              type="number"
              min="1"
              className="form-control"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : action === 'in' ? 'Add Stock' : 'Remove Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
