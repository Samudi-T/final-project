import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';
const DEFAULT_MENU_IMAGE = 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=300&h=200&fit=crop';

/**
 * Admin Restaurant Page Component
 * Manage restaurant menu items, reservations, and settings
 */
const AdminRestaurant = () => {
  const [activeTab, setActiveTab] = useState('menu');
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [menuFormData, setMenuFormData] = useState({
    name: '',
    category: 'appetizers',
    description: '',
    price: '',
    image: '',
  });

  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(null);
  const [menuImageUploading, setMenuImageUploading] = useState(false);
  const [menuImageError, setMenuImageError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  // Reservations & orders from API
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const fetchReservations = async () => {
    try {
      setReservationsLoading(true);
      const res = await fetch(`${API_BASE}/restaurant/reservations`);
      if (!res.ok) throw new Error('Failed to load reservations');
      const data = await res.json();
      setReservations(data.reservations || []);
    } catch (err) {
      setReservations([]);
    } finally {
      setReservationsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await fetch(`${API_BASE}/restaurant/orders`);
      if (!res.ok) throw new Error('Failed to load orders');
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'reservations') {
      fetchReservations();
      fetchOrders();
    }
  }, [activeTab]);

  const fetchMenu = async () => {
    try {
      setMenuLoading(true);
      setMenuError(null);
      const res = await fetch(`${API_BASE}/menu`);
      if (!res.ok) throw new Error('Failed to load menu');
      const data = await res.json();
      setMenuItems(data.items || []);
    } catch (err) {
      setMenuError(err.message);
      setMenuItems([]);
    } finally {
      setMenuLoading(false);
    }
  };

  const categories = [
    { id: 'appetizers', name: 'Appetizers' },
    { id: 'mains', name: 'Main Courses' },
    { id: 'desserts', name: 'Desserts' },
    { id: 'beverages', name: 'Beverages' },
  ];

  // Menu Management Functions
  const handleMenuInputChange = (e) => {
    const { name, value } = e.target;
    setMenuFormData((prev) => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) : value,
    }));
  };

  const handleAddMenuItem = () => {
    setEditingItem(null);
    setMenuFormData({
      name: '',
      category: 'appetizers',
      description: '',
      price: '',
      image: '',
    });
    setMenuImageError(null);
    setShowMenuModal(true);
  };

  const handleEditMenuItem = (item) => {
    setEditingItem(item);
    setMenuFormData({
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      image: item.image || '',
    });
    setMenuImageError(null);
    setShowMenuModal(true);
  };

  const handleMenuImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMenuImageError(null);
    if (!file.type.startsWith('image/')) {
      setMenuImageError('Please select an image (JPEG, PNG, etc.)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMenuImageError('Image must be under 5 MB');
      return;
    }
    setMenuImageUploading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setMenuFormData((prev) => ({ ...prev, image: data.url }));
    } catch (err) {
      setMenuImageError(err.message || 'Upload failed');
    } finally {
      setMenuImageUploading(false);
    }
  };

  const handleSaveMenuItem = async () => {
    if (!menuFormData.name || menuFormData.price === '' || menuFormData.price == null) {
      alert('Please fill in all required fields');
      return;
    }
    const payload = {
      name: menuFormData.name,
      category: menuFormData.category,
      description: menuFormData.description,
      price: Number(menuFormData.price),
      image: menuFormData.image || 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=300&h=200&fit=crop',
    };
    try {
      if (editingItem) {
        const res = await fetch(`${API_BASE}/menu/${editingItem._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to update item');
        }
        setSuccessMessage('Menu item updated successfully!');
      } else {
        const res = await fetch(`${API_BASE}/menu`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to add item');
        }
        setSuccessMessage('Menu item added successfully!');
      }
      setShowMenuModal(false);
      fetchMenu();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      alert(err.message || 'Something went wrong');
    }
  };

  const handleDeleteMenuItemClick = (item) => setDeleteConfirmItem(item);

  const handleDeleteMenuItemConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      const res = await fetch(`${API_BASE}/menu/${deleteConfirmItem._id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete item');
      }
      setDeleteConfirmItem(null);
      setSuccessMessage('Menu item deleted permanently.');
      fetchMenu();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      alert(err.message || 'Something went wrong');
    }
  };

  const getReservationGuestName = (r) => {
    if (r.guestName) return r.guestName;
    const first = r.firstName || '';
    const last = r.lastName || '';
    return [first, last].filter(Boolean).join(' ').trim() || '—';
  };

  const handleReservationStatusChange = async (reservationId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/restaurant/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update');
      const updated = await res.json();
      setReservations((prev) => prev.map((r) => (r._id === reservationId ? updated : r)));
      setSuccessMessage('Reservation status updated.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      alert(err.message || 'Could not update reservation');
    }
  };

  const handleDeleteReservation = async (reservationId) => {
    if (!window.confirm('Delete this reservation? This cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE}/restaurant/reservations/${reservationId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setReservations((prev) => prev.filter((r) => r._id !== reservationId));
      setSuccessMessage('Reservation deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      alert(err.message || 'Could not delete reservation');
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/restaurant/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update order');
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      setSuccessMessage('Order status updated.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      alert(err.message || 'Could not update order');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-200 text-green-700';
      case 'Pending':
        return 'bg-yellow-200 text-yellow-700';
      case 'Cancelled':
        return 'bg-red-200 text-red-700';
      default:
        return 'bg-gray-200 text-gray-600';
    }
  };

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-green-100 border border-green-300 text-green-800 font-medium animate-fadeIn">
            ✓ {successMessage}
          </div>
        )}
        {/* Page Header */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="mb-2 text-4xl font-bold text-dark-blue">Restaurant Management</h1>
          <p className="text-gray-600">Manage menu items and reservations</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              activeTab === 'menu'
                ? 'bg-teal text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua'
            }`}
          >
            🍽️ Menu Items
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              activeTab === 'reservations'
                ? 'bg-teal text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua'
            }`}
          >
            📅 Reservations
          </button>
        </div>

        {/* Menu Items Tab */}
        {activeTab === 'menu' && (
          <div className="animate-fadeIn">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-dark-blue">Menu Items</h2>
              <button
                onClick={handleAddMenuItem}
                className="px-6 py-3 bg-teal text-white rounded-lg hover:bg-teal/90 transition-colors font-medium shadow-lg flex items-center gap-2"
              >
                <span>➕</span>
                <span>Add Menu Item</span>
              </button>
            </div>

            {menuLoading && (
              <div className="py-12 text-center bg-white shadow-lg rounded-2xl">
                <p className="text-lg text-gray-500">Loading menu...</p>
              </div>
            )}
            {menuError && (
              <div className="p-4 mb-6 text-red-700 bg-red-100 rounded-xl">
                {menuError} – Make sure the server is running on port 5000.
              </div>
            )}
            {!menuLoading && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {menuItems.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white shadow-lg rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2"
                  >
                    <img
                      src={item.image || DEFAULT_MENU_IMAGE}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_MENU_IMAGE;
                      }}
                    />
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-bold text-dark-blue">{item.name}</h3>
                        <span className="px-2 py-1 text-xs bg-aqua/20 text-aqua rounded-lg">
                          {categories.find((c) => c.id === item.category)?.name}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{item.description}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-teal">${Number(item.price)}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditMenuItem(item)}
                          className="flex-1 px-4 py-2 bg-teal/20 text-teal rounded-lg hover:bg-teal/30 transition-colors font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteMenuItemClick(item)}
                          className="px-4 py-2 bg-red-200 text-red-700 rounded-lg hover:bg-red-300 transition-colors font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!menuLoading && menuItems.length === 0 && !menuError && (
              <div className="py-12 text-center bg-white shadow-lg rounded-2xl">
                <p className="text-lg text-gray-500">No menu items yet. Add one to get started.</p>
              </div>
            )}
          </div>
        )}

        {/* Reservations Tab – Reservations + Orders from API */}
        {activeTab === 'reservations' && (
          <div className="animate-fadeIn space-y-8">
            <h2 className="text-2xl font-bold text-dark-blue">Reservations & Orders</h2>

            {/* Orders (from restaurant "Place order") */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Orders</h3>
              {ordersLoading ? (
                <div className="py-8 text-center text-gray-500 bg-white shadow-lg rounded-2xl">Loading orders…</div>
              ) : (
                <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-dark-blue text-white">
                        <tr>
                          <th className="px-6 py-4 text-left font-semibold">Order Ref</th>
                          <th className="px-6 py-4 text-left font-semibold">Guest</th>
                          <th className="px-6 py-4 text-left font-semibold">Items</th>
                          <th className="px-6 py-4 text-left font-semibold">Total</th>
                          <th className="px-6 py-4 text-left font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                              No orders yet. Orders appear here when guests place an order from the restaurant menu.
                            </td>
                          </tr>
                        ) : (
                          orders.map((order) => (
                            <tr key={order._id} className="transition-colors border-b border-gray-100 hover:bg-light-bg">
                              <td className="px-6 py-4 font-medium text-dark-blue">{order.orderReference}</td>
                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium">{order.guestName || '—'}</p>
                                  <p className="text-sm text-gray-500">{order.email || '—'}</p>
                                  <p className="text-sm text-gray-500">{order.phone || '—'}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm">
                                {(order.items || []).map((i, idx) => (
                                  <span key={idx}>{i.name} × {i.quantity}{idx < (order.items.length - 1) ? ', ' : ''}</span>
                                ))}
                                {(!order.items || order.items.length === 0) && '—'}
                              </td>
                              <td className="px-6 py-4 font-semibold text-teal">${Number(order.total || 0).toFixed(2)}</td>
                              <td className="px-6 py-4">
                                <select
                                  value={order.status || 'pending'}
                                  onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                                  className="px-3 py-1 rounded-full text-xs font-semibold border-0 bg-aqua/20 text-aqua"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="preparing">Preparing</option>
                                  <option value="ready">Ready</option>
                                  <option value="served">Served</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Table Reservations */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Table Reservations</h3>
              {reservationsLoading ? (
                <div className="py-8 text-center text-gray-500 bg-white shadow-lg rounded-2xl">Loading reservations…</div>
              ) : (
                <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-dark-blue text-white">
                        <tr>
                          <th className="px-6 py-4 text-left font-semibold">Ref</th>
                          <th className="px-6 py-4 text-left font-semibold">Guest</th>
                          <th className="px-6 py-4 text-left font-semibold">Date & Time</th>
                          <th className="px-6 py-4 text-left font-semibold">Guests</th>
                          <th className="px-6 py-4 text-left font-semibold">Status</th>
                          <th className="px-6 py-4 text-left font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservations.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                              No reservations yet.
                            </td>
                          </tr>
                        ) : (
                          reservations.map((reservation) => (
                            <tr key={reservation._id} className="transition-colors border-b border-gray-100 hover:bg-light-bg">
                              <td className="px-6 py-4 font-medium text-dark-blue">
                                {reservation.reservationReference || `RST-${String(reservation._id).slice(-6)}`}
                              </td>
                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium">{getReservationGuestName(reservation)}</p>
                                  <p className="text-sm text-gray-500">{reservation.email || '—'}</p>
                                  <p className="text-sm text-gray-500">{reservation.phone || '—'}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium">{reservation.date || '—'}</p>
                                  <p className="text-sm text-gray-500">{reservation.time || '—'}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4">{reservation.guests ?? '—'} guests</td>
                              <td className="px-6 py-4">
                                <select
                                  value={reservation.status === 'confirmed' ? 'Confirmed' : (reservation.status || 'Confirmed')}
                                  onChange={(e) => handleReservationStatusChange(reservation._id, e.target.value)}
                                  className={`px-3 py-1 rounded-full text-xs font-semibold border-0 ${getStatusColor(reservation.status === 'confirmed' ? 'Confirmed' : (reservation.status || 'Confirmed'))}`}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td className="px-6 py-4">
                                <button
                                  onClick={() => handleDeleteReservation(reservation._id)}
                                  className="px-3 py-1 text-sm bg-red-200 text-red-700 rounded-lg hover:bg-red-300 transition-colors"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="p-4 bg-white shadow-lg rounded-xl">
                <p className="text-sm text-gray-600">Total Reservations</p>
                <p className="text-2xl font-bold text-dark-blue">{reservations.length}</p>
              </div>
              <div className="p-4 bg-white shadow-lg rounded-xl">
                <p className="text-sm text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-green-600">
                  {reservations.filter((r) => r.status === 'Confirmed').length}
                </p>
              </div>
              <div className="p-4 bg-white shadow-lg rounded-xl">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {reservations.filter((r) => r.status === 'Pending').length}
                </p>
              </div>
              <div className="p-4 bg-white shadow-lg rounded-xl">
                <p className="text-sm text-gray-600">Orders (all)</p>
                <p className="text-2xl font-bold text-teal">{orders.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Menu Item Modal */}
        {showMenuModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-dark-blue">
                  {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h2>
                <button
                  onClick={() => setShowMenuModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={menuFormData.name}
                    onChange={handleMenuInputChange}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    placeholder="e.g., Crispy Calamari"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select
                    name="category"
                    value={menuFormData.category}
                    onChange={handleMenuInputChange}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={menuFormData.description}
                    onChange={handleMenuInputChange}
                    rows="3"
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    placeholder="Describe the menu item..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price ($) *</label>
                  <input
                    type="number"
                    name="price"
                    value={menuFormData.price}
                    onChange={handleMenuInputChange}
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    placeholder="e.g., 18"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image (optional)
                  </label>
                  <div className="flex flex-col gap-2">
                    {menuFormData.image ? (
                      <div className="relative inline-block">
                        <img
                          src={menuFormData.image}
                          alt="Menu"
                          className="object-cover w-full max-w-xs h-40 rounded-lg border-2 border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => setMenuFormData((p) => ({ ...p, image: '' }))}
                          className="absolute top-2 right-2 px-2 py-1 text-xs font-medium text-white bg-red-500 rounded hover:bg-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer">
                        <span className="inline-block px-4 py-2 text-sm font-medium text-white transition-colors rounded-lg bg-teal hover:bg-teal/90">
                          {menuImageUploading ? 'Uploading...' : (menuFormData.image ? 'Change image' : 'Upload image')}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={menuImageUploading}
                          onChange={handleMenuImageChange}
                        />
                      </label>
                    </div>
                    {menuImageError && <p className="text-sm text-red-600">{menuImageError}</p>}
                    <p className="text-xs text-gray-500">JPEG, PNG or GIF. Max 5 MB. Stored on Cloudinary.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleSaveMenuItem}
                  className="flex-1 px-6 py-3 bg-teal text-white rounded-lg hover:bg-teal/90 transition-colors font-medium"
                >
                  {editingItem ? 'Update Item' : 'Add Item'}
                </button>
                <button
                  onClick={() => setShowMenuModal(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete menu item – permanent confirmation */}
        {deleteConfirmItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
              <h3 className="text-xl font-bold text-dark-blue mb-2">Delete menu item permanently?</h3>
              <p className="text-gray-600 mb-6">
                &quot;{deleteConfirmItem.name}&quot; will be removed. This cannot be undone.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setDeleteConfirmItem(null)}
                  className="flex-1 px-6 py-3 font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteMenuItemConfirm}
                  className="flex-1 px-6 py-3 font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                >
                  Delete permanently
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRestaurant;

