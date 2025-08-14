import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './sellerstyle.css';

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    tags: '',
    images: ''
  });

  // Fetch seller's products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:2014/products/seller/products', {
        withCredentials: true,
      });
      console.log('Fetched products:', res.data); // Debug
      setProducts(Array.isArray(res.data) ? res.data : []);
      setError(null);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.response?.data?.message || 'Unable to fetch products. Please check your login or server status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Create new product
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        images: formData.images ? formData.images.split(',').map(img => img.trim()).filter(img => img) : []
      };
      console.log('Creating product:', payload); // Debug
      const res = await axios.post('http://localhost:2014/products/create', payload, {
        withCredentials: true,
      });
      console.log('Create response:', res.data); // Debug
      setProducts([...products, res.data.product]);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        tags: '',
        images: ''
      });
      setShowModal(false);
      setSuccess('Product added successfully!');
      fetchProducts(); // Refresh
    } catch (err) {
      console.error('Create error:', err);
      setError(err.response?.data?.message || 'Failed to create product. Please check the form data.');
    } finally {
      setLoading(false);
    }
  };

  // Set product to edit
  const handleEditClick = (product) => {
    setEditingProduct(product._id);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price ? product.price.toString() : '',
      category: product.category || '',
      stock: product.stock ? product.stock.toString() : '',
      tags: product.tags ? product.tags.join(',') : '',
      images: product.images ? product.images.join(',') : ''
    });
    setShowModal(true);
    setError(null);
    setSuccess(null);
    console.log('Editing product:', product); // Debug
  };

  // Update product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        images: formData.images ? formData.images.split(',').map(img => img.trim()).filter(img => img) : []
      };
      console.log('Updating product:', { id: editingProduct, payload }); // Debug
      const res = await axios.put(
        `http://localhost:2014/products/update/${editingProduct}`,
        payload,
        { withCredentials: true }
      );
      console.log('Update response:', res.data); // Debug
      setProducts(products.map(p => p._id === editingProduct ? res.data.product : p));
      setEditingProduct(null);
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        tags: '',
        images: ''
      });
      setSuccess('Product updated successfully!');
      fetchProducts(); // Refresh
    } catch (err) {
      console.error('Update error:', err);
      setError(err.response?.data?.message || 'Failed to update product. Please check the form data.');
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      console.log('Deleting product ID:', productId); // Debug
      await axios.delete(`http://localhost:2014/products/delete/${productId}`, {
        withCredentials: true,
      });
      setProducts(products.filter(p => p._id !== productId));
      setSuccess('Product deleted successfully!');
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setLoading(false);
    }
  };

  // Open modal
  const handleOpenModal = () => {
    setShowModal(true);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      tags: '',
      images: ''
    });
    setError(null);
    setSuccess(null);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      tags: '',
      images: ''
    });
    setError(null);
    setSuccess(null);
  };

  // Stock badge class
  const getStockBadgeClass = (stock) => {
    if (stock > 50) return 'stock-high';
    if (stock > 10) return 'stock-medium';
    return 'stock-low';
  };

  return (
    <div className="seller-products-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h1>My Products</h1>
        <ul className="sidebar-nav">
          <li><a href="/seller/profile">Profile</a></li>
          <li><a href="/seller/orders">Orders</a></li>
          <li>
            <button onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}>
              Logout
            </button>
          </li>
        </ul>
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <button className="add-product-btn" onClick={handleOpenModal}>
            Add New Product
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="dashboard-header">
          <h1>Product Management</h1>
        </div>

        {/* Products Section */}
        <div className="products-section">
          <div className="products-header">
            <h2>Your Products</h2>
            <div className="search-filter">
              <input
                type="text"
                className="search-input"
                placeholder="Search products..."
                onChange={(e) => {/* Add search later */}}
              />
            </div>
          </div>

          {success && <div className="success-message">{success}</div>}
          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Add a new product to get started.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <img
                          src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/50'}
                          alt={product.name || 'Product'}
                          className="product-image"
                        />
                      </td>
                      <td>{product.name || 'N/A'}</td>
                      <td>{product.description ? product.description.substring(0, 50) + '...' : 'N/A'}</td>
                      <td>₹{product.price ? product.price.toFixed(2) : '0.00'}</td>
                      <td>
                        <span className={`stock-badge ${getStockBadgeClass(product.stock || 0)}`}>
                          {product.stock || 0} in stock
                        </span>
                      </td>
                      <td>{product.category || 'N/A'}</td>
                      <td className="actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditClick(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteProduct(product._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            </div>
            <div className="modal-body">
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
              <form className="product-form" onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      placeholder="Describe the product"
                    />
                  </div>
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      required
                      placeholder="e.g., 999.99"
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      min="0"
                      required
                      placeholder="e.g., 100"
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Books">Books</option>
                      <option value="Home">Home & Garden</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Tags (comma-separated)</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      placeholder="e.g., tech, gadget"
                    />
                  </div>
                  <div className="form-group">
                    <label>Image URLs (comma-separated)</label>
                    <input
                      type="text"
                      name="images"
                      value={formData.images}
                      onChange={handleInputChange}
                      placeholder="e.g., https://example.com/image.jpg"
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? (editingProduct ? 'Updating...' : 'Adding...') : (editingProduct ? 'Update Product' : 'Add Product')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;