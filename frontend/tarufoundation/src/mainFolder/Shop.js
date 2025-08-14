import React, { useEffect, useState } from 'react';
import { Search, ShoppingCart, Zap, Filter, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './style.css';

const ProductCard = ({ product, onAddToCart, onBuyNow }) => {
  const getImageUrl = (images) => {
    if (!images || images.length === 0) {
      return 'https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg?auto=compress&cs=tinysrgb&w=400';
    }
    const firstImage = images[0];
    if (Array.isArray(firstImage)) {
      return firstImage[0] || 'https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg?auto=compress&cs=tinysrgb&w=400';
    }
    return firstImage || 'https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg?auto=compress&cs=tinysrgb&w=400';
  };

  const imageUrl = getImageUrl(product.images);

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img
          src={imageUrl}
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg?auto=compress&cs=tinysrgb&w=400';
          }}
        />
        <div className="product-overlay">
          <span className="product-category-badge">{product.category}</span>
        </div>
      </div>
      <div className="product-details">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-description">{product.description || 'Beautiful handmade product'}</p>
        <div className="product-price-section">
          <span className="product-price">₹{product.price.toLocaleString()}</span>
        </div>
        <div className="product-seller">
          <span>By {product.seller && product.seller.fullname ? product.seller.fullname : 'Artisan Collective'}</span>
        </div>
        <div className="product-actions">
          <button 
            className="action-button add-to-cart" 
            onClick={() => onAddToCart(product)}
            title="Add to Cart"
          >
            <ShoppingCart size={18} />
            <span>Add to Cart</span>
          </button>
          <button 
            className="action-button buy-now" 
            onClick={() => onBuyNow(product)}
            title="Buy Now"
          >
            <Zap size={18} />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:2014';

  // Fetch products from the backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/products/viewall`);
        setProducts(response.data || []);
        setFilteredProducts(response.data || []);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [API_URL]);

  // Filter products based on search, category, and price
  useEffect(() => {
    if (products.length === 0) return;

    const filtered = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      return matchesSearch && matchesCategory && matchesPrice;
    });

    setFilteredProducts(filtered);
  }, [searchTerm, categoryFilter, priceRange, products]);

  // Add product to cart via API
const addProductToCart = async (productId, sellerName, quantity = 1) => {
  const userId = localStorage.getItem('userId'); // Get userId from localStorage

  if (!userId) {
    throw new Error('You need to log in to add items to the cart.');
  }

  try {
    const response = await axios.post(
      `${API_URL}/cart/add`,
      { productId, quantity, buyerId: userId, sellerName },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw new Error(error.response?.data?.message || 'Failed to add product to cart. Please try again.');
  }
};

// Handle Add to Cart
const handleAddToCart = async (product) => {
  try {
    await addProductToCart(product._id, product.seller?.fullname || 'Artisan Collective');
    alert(`Added "${product.name}" to cart!`);
  } catch (error) {
    alert(error.message);
    if (error.message.includes('log in')) {
      navigate('/login');
    }
  }
};

// Handle Buy Now
const handleBuyNow = async (product) => {
  try {
    await addProductToCart(product._id, product.seller?.fullname || 'Artisan Collective');
    alert(`Added "${product.name}" to cart! Proceeding to checkout...`);
    navigate('/checkout', { state: { productId: product._id } });
  } catch (error) {
    alert(error.message);
    if (error.message.includes('log in')) {
      navigate('/login');
    }
  }
};
  

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setPriceRange([0, 50000]);
  };

  const categories = ['All', ...new Set(products.map((product) => product.category))];

  if (loading) {
    return (
      <div className="shop-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shop-container">
        <div className="error-container">
          <p className="error-text">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="retry-button"
          >
            <RotateCcw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-container">
      <header className="shop-header">
        <h1 className="shop-title">Artisan Marketplace</h1>
        <p className="shop-subtitle">Discover unique handmade products</p>
      </header>

      <div className="filter-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        
        <div className="filter-controls">
          <div className="category-filter">
            <Filter size={18} />
            <select
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="category-select"
              value={categoryFilter}
            >
              {categories.map((category, index) => (
                <option key={index} value={category}>
                  {category === 'All' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          <button onClick={resetFilters} className="reset-filters-btn">
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>

      <div className="price-filter">
        <div className="price-filter-header">
          <span className="price-label">Price Range</span>
          <span className="price-range-display">₹{priceRange[0].toLocaleString()} - ₹{priceRange[1].toLocaleString()}</span>
        </div>
        <div className="price-sliders">
          <input
            type="range"
            min="0"
            max="50000"
            step="100"
            value={priceRange[0]}
            onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
            className="price-slider price-slider-min"
          />
          <input
            type="range"
            min="0"
            max="50000"
            step="100"
            value={priceRange[1]}
            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
            className="price-slider price-slider-max"
          />
        </div>
      </div>

      <div className="results-summary">
        <p>Showing {filteredProducts.length} of {products.length} products</p>
      </div>

      <div className="product-grid">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          ))
        ) : (
          <div className="no-products">
            <div className="no-products-icon">🔍</div>
            <h3 className="no-products-title">No products found</h3>
            <p className="no-products-text">
              Try adjusting your search criteria
            </p>
            <button onClick={resetFilters} className="reset-button">
              <RotateCcw size={18} />
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;