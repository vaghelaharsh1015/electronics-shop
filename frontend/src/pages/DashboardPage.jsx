import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/api';
import SummaryCard from '../components/SummaryCard';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/dashboard/summary');
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) {
    return <div className="card state-box">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert-error">{error}</div>
        <button type="button" className="btn" onClick={fetchSummary}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventory Dashboard</h1>
        <Link to="/products" className="btn btn-primary">
          Manage Products
        </Link>
      </div>

      <div className="summary-grid">
        <SummaryCard label="Total Products" value={summary.totalProducts} />
        <SummaryCard label="Total Units in Stock" value={summary.totalUnits} />
        <SummaryCard
          label="Low-Stock Products"
          value={summary.lowStockCount}
          variant={summary.lowStockCount > 0 ? 'warning' : 'default'}
        />
      </div>

      <div className="card">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Low-Stock Alerts</h2>
          <Link to="/products?lowStock=true">View all low stock</Link>
        </div>

        {summary.lowStockProducts.length === 0 ? (
          <div className="state-box">All products are sufficiently stocked.</div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Threshold</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.lowStockProducts.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>{item.category}</td>
                    <td>{item.quantity}</td>
                    <td>{item.lowStockThreshold}</td>
                    <td>
                      {item.quantity === 0 ? (
                        <span className="badge badge-out">Out of Stock</span>
                      ) : (
                        <span className="badge badge-low">Low Stock</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
