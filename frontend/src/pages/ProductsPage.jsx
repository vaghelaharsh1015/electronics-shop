import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import ProductForm from '../components/ProductForm';
import StockModal from '../components/StockModal';

const CATEGORIES = [
  'All',
  'Laptops',
  'Smartphones',
  'Audio',
  'Accessories',
  'Components',
  'Monitors',
  'Networking',
];

export default function ProductsPage() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [lowStockOnly, setLowStockOnly] = useState(
    searchParams.get('lowStock') === 'true'
  );

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [stockProduct, setStockProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (lowStockOnly) params.set('lowStock', 'true');

      const data = await apiRequest(`/products?${params.toString()}`);
      setProducts(data.products);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStockOnly]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSaveProduct = async (payload) => {
    setSubmitting(true);
    try {
      if (editingProduct) {
        await apiRequest(`/products/${editingProduct._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowForm(false);
      setEditingProduct(null);
      await fetchProducts();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockUpdate = async (id, payload) => {
    setSubmitting(true);
    try {
      await apiRequest(`/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setStockProduct(null);
      await fetchProducts();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" (${product.sku})?`)) {
      return;
    }
    try {
      await apiRequest(`/products/${product._id}`, { method: 'DELETE' });
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const getStatusBadge = (product) => {
    if (product.quantity === 0) {
      return <span className="badge badge-out">Out of Stock</span>;
    }
    if (product.quantity <= product.lowStockThreshold) {
      return <span className="badge badge-low">Low Stock</span>;
    }
    return <span className="badge badge-ok">In Stock</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products Inventory</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingProduct(null);
            setShowForm(true);
          }}
        >
          + Add Product
        </button>
      </div>

      <div className="card">
        <div className="filters-bar">
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-control select-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
            />
            Low Stock Only
          </label>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <div className="state-box">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="state-box">
            No products found. Try adjusting your filters or add a new product.
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.category}</td>
                    <td>${Number(product.price).toFixed(2)}</td>
                    <td>{product.quantity}</td>
                    <td>{getStatusBadge(product)}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setStockProduct(product)}
                        >
                          Stock In/Out
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setEditingProduct(product);
                            setShowForm(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <ProductForm
          initialData={editingProduct}
          onSubmit={handleSaveProduct}
          onCancel={() => {
            setShowForm(false);
            setEditingProduct(null);
          }}
          loading={submitting}
        />
      )}

      {stockProduct && (
        <StockModal
          product={stockProduct}
          onSubmit={handleStockUpdate}
          onCancel={() => setStockProduct(null)}
          loading={submitting}
        />
      )}
    </div>
  );
}
