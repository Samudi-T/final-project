import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = '/api';

const menuCategories = [
  { id: 'all', name: 'All Items' },
  { id: 'appetizers', name: 'Appetizers' },
  { id: 'mains', name: 'Main Courses' },
  { id: 'desserts', name: 'Desserts' },
  { id: 'beverages', name: 'Beverages' },
];

/**
 * Restaurant Page Component
 * Menu display with table reservation and order (cart) flow
 */
const Restaurant = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [orderForm, setOrderForm] = useState({ guestName: '', email: '', phone: '' });

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/menu`);
        if (!res.ok) throw new Error('Failed to load menu');
        const data = await res.json();
        setMenuItems(data.items || []);
      } catch (err) {
        setError(err.message);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredMenu =
    selectedCategory === 'all'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  const addToOrder = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c._id === item._id);
      if (existing) {
        return prev.map((c) => (c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { _id: item._id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateCartQuantity = (itemId, delta) => {
    setCart((prev) => {
      const item = prev.find((c) => c._id === itemId);
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty <= 0) return prev.filter((c) => c._id !== itemId);
      return prev.map((c) => (c._id === itemId ? { ...c, quantity: newQty } : c));
    });
  };

  const cartTotal = cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const { guestName, email, phone } = orderForm;
    if (!guestName?.trim() || !email?.trim()) {
      alert('Please enter your name and email.');
      return;
    }
    setOrderSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/restaurant/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ menuItemId: i._id, name: i.name, price: i.price, quantity: i.quantity })),
          guestName: guestName.trim(),
          email: email.trim(),
          phone: (phone || '').trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to place order');
      }
      const data = await res.json();
      setOrderSuccess({ ref: data.orderReference });
      setCart([]);
      setShowOrderModal(false);
      setOrderForm({ guestName: '', email: '', phone: '' });
    } catch (err) {
      alert(err.message || 'Could not place order');
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="mx-auto max-w-7xl">
        {/* Order success message */}
        {orderSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-green-100 border border-green-300 text-green-800 font-medium animate-fadeIn">
            Order placed! Reference: <strong>{orderSuccess.ref}</strong> — The restaurant will prepare your order.
          </div>
        )}

        {/* Page Header */}
        <div className="mb-12 text-center animate-fadeIn">
          <h1 className="mb-4 text-5xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            Beachfront Restaurant
          </h1>
          <p className="text-xl text-gray-600">
            Savor exquisite cuisine with stunning ocean views
          </p>
        </div>

        {/* Reservation Card */}
        <div className="p-8 mb-12 modern-card animate-fadeIn">
          <h2 className="mb-6 text-3xl font-bold text-dark-blue">
            Reserve a Table
          </h2>
          <p className="mb-6 text-gray-600">
            Experience our fine dining with a reservation. Choose your preferred date, time, and party size.
          </p>
          <Link
            to="/restaurant/reservation"
            className="inline-block px-8 py-4 text-lg modern-btn"
          >
            Make a Reservation
          </Link>
        </div>

        {/* Menu Section */}
        <div className="mb-8">
          <h2 className="mb-6 text-3xl font-bold text-center text-dark-blue">
            Our Menu
          </h2>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {menuCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-teal text-white'
                    : 'bg-white text-dark-blue hover:bg-aqua hover:text-white'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          {loading && (
            <div className="py-12 text-center">
              <p className="text-lg text-gray-500">Loading menu...</p>
            </div>
          )}
          {error && (
            <div className="p-4 mb-6 text-red-700 bg-red-100 rounded-xl text-center">
              {error}
            </div>
          )}
          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredMenu.map((item, index) => (
                <div
                  key={item._id}
                  className="overflow-hidden transition-all duration-300 transform modern-card hover:shadow-2xl hover:-translate-y-2 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="object-cover w-full h-full transition-transform duration-500 hover:scale-110"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold text-dark-blue">
                        {item.name}
                      </h3>
                      <span className="text-2xl font-bold text-transparent gradient-teal bg-clip-text">
                        ${Number(item.price)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                    <button
                      type="button"
                      onClick={() => addToOrder(item)}
                      className="w-full py-2.5 px-4 rounded-lg font-medium bg-teal text-white hover:bg-teal/90 transition-colors"
                    >
                      Add to order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!loading && !error && filteredMenu.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              No menu items in this category.
            </div>
          )}
        </div>

        {/* Cart / Place order bar */}
        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] border-t border-gray-200">
            <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full sm:w-auto">
                <p className="text-sm text-gray-600 mb-1">Your order ({cart.reduce((s, i) => s + i.quantity, 0)} items)</p>
                <p className="text-xl font-bold text-dark-blue">Total: ${cartTotal.toFixed(2)}</p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(true)}
                  className="px-6 py-3 rounded-lg font-medium bg-teal text-white hover:bg-teal/90 transition-colors"
                >
                  Place order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Place order modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-xl">
            <h2 className="text-2xl font-bold text-dark-blue mb-4">Place your order</h2>
            <div className="mb-4 max-h-40 overflow-y-auto space-y-2">
              {cart.map((i) => (
                <div key={i._id} className="flex justify-between text-sm">
                  <span>{i.name} × {i.quantity}</span>
                  <span>${(Number(i.price) * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <p className="text-lg font-bold text-dark-blue mb-4">Total: ${cartTotal.toFixed(2)}</p>
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={orderForm.guestName}
                  onChange={(e) => setOrderForm((p) => ({ ...p, guestName: e.target.value }))}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal"
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={orderForm.email}
                  onChange={(e) => setOrderForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal"
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal"
                  placeholder="+94 77 123 4567"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="flex-1 py-3 rounded-lg font-medium bg-gray-200 text-gray-700 hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={orderSubmitting}
                  className="flex-1 py-3 rounded-lg font-medium bg-teal text-white hover:bg-teal/90 disabled:opacity-70"
                >
                  {orderSubmitting ? 'Placing…' : 'Confirm order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Restaurant;
