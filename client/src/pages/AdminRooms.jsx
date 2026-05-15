import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';

/**
 * Admin Rooms Page Component
 * Manage all hotel rooms, availability, and maintenance
 */
const AdminRooms = () => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [deleteConfirmRoom, setDeleteConfirmRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    type: 'Standard Room',
    floor: 1,
    capacity: 2,
    price: '',
    status: 'Available',
    amenities: [],
    lastCleaned: new Date().toISOString().split('T')[0],
    image: '',
  });
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState(null);

  // Available amenities options
  const availableAmenities = [
    'Wi-Fi',
    'AC',
    'TV',
    'Mini Bar',
    'Ocean View',
    'Balcony',
    'Jacuzzi',
    'Butler Service',
    'Room Service',
    'Safe',
    'Coffee Maker',
  ];

  // Room types
  const roomTypes = [
    'Standard Room',
    'Deluxe Ocean View',
    'Premium Suite',
    'Luxury Suite',
    'Presidential Suite',
  ];

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/rooms`);
      if (!res.ok) throw new Error('Failed to load rooms');
      const data = await res.json();
      setRooms(data.rooms || []);
    } catch (err) {
      setError(err.message);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'floor' || name === 'capacity' ? parseInt(value) : value,
    }));
  };

  // Handle amenity toggle
  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  // Open modal for adding new room
  const handleAddRoom = () => {
    setEditingRoom(null);
    setFormData({
      roomNumber: '',
      type: 'Standard Room',
      floor: 1,
      capacity: 2,
      price: '',
      status: 'Available',
      amenities: [],
      lastCleaned: new Date().toISOString().split('T')[0],
      image: '',
    });
    setImageError(null);
    setShowModal(true);
  };

  // Open modal for editing room
  const handleEditRoom = (room) => {
    setEditingRoom(room);
    const priceVal = typeof room.price === 'number' ? room.price : String(room.price).replace('$', '');
    setFormData({
      roomNumber: room.roomNumber,
      type: room.type,
      floor: room.floor,
      capacity: room.capacity,
      price: priceVal,
      status: room.status,
      amenities: [...(room.amenities || [])],
      lastCleaned: room.lastCleaned || new Date().toISOString().split('T')[0],
      image: room.image || '',
    });
    setImageError(null);
    setShowModal(true);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);
    if (!file.type.startsWith('image/')) {
      setImageError('Please select an image (JPEG, PNG, etc.)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image must be under 5 MB');
      return;
    }
    setImageUploading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      const imageUrl = data.url || data.secure_url || '';
      if (!imageUrl) throw new Error('Upload succeeded but no image URL returned');
      setFormData((prev) => ({ ...prev, image: imageUrl }));
    } catch (err) {
      setImageError(err.message || 'Upload failed');
    } finally {
      setImageUploading(false);
    }
  };

  // Handle save (add or update)
  const handleSave = async () => {
    if (!formData.roomNumber || formData.price === '' || formData.price == null) {
      alert('Please fill in all required fields');
      return;
    }

    const payload = {
      roomNumber: formData.roomNumber,
      type: formData.type,
      floor: formData.floor,
      capacity: formData.capacity,
      price: Number(formData.price),
      status: formData.status,
      amenities: formData.amenities,
      lastCleaned: formData.lastCleaned,
      image: formData.image || undefined,
    };

    try {
      if (editingRoom) {
        const res = await fetch(`${API_BASE}/rooms/${editingRoom._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to update room');
        }
        setSuccessMessage('Room updated successfully!');
      } else {
        const res = await fetch(`${API_BASE}/rooms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to add room');
        }
        setSuccessMessage('Room added successfully!');
      }
      setShowModal(false);
      fetchRooms();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      alert(err.message || 'Something went wrong');
    }
  };

  const handleDeleteRoomClick = (room) => setDeleteConfirmRoom(room);

  const handleDeleteRoomConfirm = async () => {
    if (!deleteConfirmRoom) return;
    try {
      const res = await fetch(`${API_BASE}/rooms/${deleteConfirmRoom._id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete room');
      }
      setDeleteConfirmRoom(null);
      setSuccessMessage('Room deleted permanently.');
      fetchRooms();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      alert(err.message || 'Something went wrong');
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesFilter = filter === 'all' || room.status.toLowerCase() === filter.toLowerCase();
    const matchesSearch =
      room.roomNumber.includes(searchTerm) ||
      room.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-green-200 text-green-700';
      case 'Occupied':
        return 'bg-aqua/20 text-aqua';
      case 'Reserved':
        return 'bg-teal/20 text-teal';
      case 'Maintenance':
        return 'bg-orange-200 text-orange-700';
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
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-dark-blue">Rooms Management</h1>
            <p className="text-gray-600">Manage room availability, status, and maintenance</p>
          </div>
          <button
            onClick={handleAddRoom}
            className="flex items-center gap-2 px-6 py-3 font-medium text-white transition-colors rounded-lg shadow-lg bg-teal hover:bg-teal/90"
          >
            <span>➕</span>
            <span>Add New Room</span>
          </button>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {['all', 'available', 'occupied', 'reserved', 'maintenance'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === status
                    ? 'bg-teal text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search rooms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 transition-colors border-2 border-gray-200 rounded-lg md:w-64 focus:outline-none focus:border-aqua"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div>

        {/* Loading / Error */}
        {loading && (
          <div className="py-12 text-center bg-white shadow-lg rounded-2xl">
            <p className="text-lg text-gray-500">Loading rooms...</p>
          </div>
        )}
        {error && (
          <div className="p-4 mb-6 text-red-700 bg-red-100 rounded-xl">
            {error} – Make sure the server is running on port 5000.
          </div>
        )}

        {/* Rooms Grid */}
        {!loading && (
        <>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 animate-fadeIn">
          {filteredRooms.map((room) => (
            <div
              key={room._id}
              className="overflow-hidden transition-all duration-300 bg-white shadow-lg rounded-2xl hover:shadow-2xl hover:-translate-y-2"
            >
              <div className="relative w-full h-48 bg-gray-200">
                {room.image ? (
                  <img
                    src={room.image}
                    alt={room.type}
                    className="object-cover w-full h-full"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      e.target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`absolute inset-0 flex items-center justify-center text-gray-500 ${room.image ? 'hidden' : ''}`}>
                  No image
                </div>
                <span className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-semibold shadow ${getStatusColor(room.status)}`}>
                  {room.status}
                </span>
              </div>
              <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-dark-blue">Room {room.roomNumber}</h3>
                  <p className="text-gray-600">{room.type}</p>
                </div>
              </div>

              <div className="mb-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Floor:</span>
                  <span className="font-medium">{room.floor}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Capacity:</span>
                  <span className="font-medium">{room.capacity} guests</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-bold text-teal">
                    {typeof room.price === 'number' ? `$${room.price}` : room.price}/night
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Cleaned:</span>
                  <span className="text-sm font-medium">{room.lastCleaned}</span>
                </div>
              </div>

              <div className="mb-4">
                <p className="mb-2 text-sm text-gray-600">Amenities:</p>
                <div className="flex flex-wrap gap-2">
                  {(room.amenities || []).map((amenity, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs rounded-lg bg-aqua/10 text-aqua"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEditRoom(room)}
                  className="flex-1 px-4 py-2 font-medium transition-colors rounded-lg bg-teal/20 text-teal hover:bg-teal/30"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteRoomClick(room)}
                  className="px-4 py-2 font-medium text-red-700 transition-colors bg-red-200 rounded-lg hover:bg-red-300"
                >
                  Delete
                </button>
              </div>
              </div>
            </div>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="py-12 text-center bg-white shadow-lg rounded-2xl">
            <p className="text-lg text-gray-500">No rooms found</p>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 gap-4 mt-6 md:grid-cols-4">
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Total Rooms</p>
            <p className="text-2xl font-bold text-dark-blue">{rooms.length}</p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Available</p>
            <p className="text-2xl font-bold text-green-600">
              {rooms.filter((r) => r.status === 'Available').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Occupied</p>
            <p className="text-2xl font-bold text-aqua">
              {rooms.filter((r) => r.status === 'Occupied').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Maintenance</p>
            <p className="text-2xl font-bold text-orange-600">
              {rooms.filter((r) => r.status === 'Maintenance').length}
            </p>
          </div>
        </div>
        </>
        )}

        {/* Add/Edit Room Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-dark-blue">
                  {editingRoom ? 'Edit Room' : 'Add New Room'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-2xl text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      Room Number *
                    </label>
                    <input
                      type="text"
                      name="roomNumber"
                      value={formData.roomNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                      placeholder="e.g., 101"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Room Type *</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                    >
                      {roomTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Floor *</label>
                    <input
                      type="number"
                      name="floor"
                      value={formData.floor}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      Capacity (Guests) *
                    </label>
                    <input
                      type="number"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      Price per Night ($) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                      placeholder="e.g., 160"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Status *</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                    >
                      <option value="Available">Available</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      Last Cleaned Date
                    </label>
                    <input
                      type="date"
                      name="lastCleaned"
                      value={formData.lastCleaned}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition-colors border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">Room Image</label>
                  <div className="flex flex-col gap-2">
                    {formData.image ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.image}
                          alt="Room"
                          className="object-cover w-full max-w-xs h-40 rounded-lg border-2 border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, image: '' }))}
                          className="absolute top-2 right-2 px-2 py-1 text-xs font-medium text-white bg-red-500 rounded hover:bg-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer">
                        <span className="inline-block px-4 py-2 text-sm font-medium text-white transition-colors rounded-lg bg-teal hover:bg-teal/90">
                          {imageUploading ? 'Uploading...' : (formData.image ? 'Change image' : 'Upload image')}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={imageUploading}
                          onChange={handleImageChange}
                        />
                      </label>
                    </div>
                    {imageError && <p className="text-sm text-red-600">{imageError}</p>}
                    <p className="text-xs text-gray-500">JPEG, PNG or GIF. Max 5 MB. Stored on Cloudinary.</p>
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">Amenities</label>
                  <div className="flex flex-wrap gap-2 p-4 border-2 border-gray-200 rounded-lg">
                    {availableAmenities.map((amenity) => (
                      <label
                        key={amenity}
                        className="flex items-center gap-2 px-3 py-2 transition-colors rounded-lg cursor-pointer bg-light-bg hover:bg-aqua/20"
                      >
                        <input
                          type="checkbox"
                          checked={formData.amenities.includes(amenity)}
                          onChange={() => handleAmenityToggle(amenity)}
                          className="w-4 h-4 text-aqua focus:ring-aqua"
                        />
                        <span className="text-sm">{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 font-medium text-white transition-colors rounded-lg bg-teal hover:bg-teal/90"
                >
                  {editingRoom ? 'Update Room' : 'Add Room'}
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 font-medium text-gray-700 transition-colors bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete room – permanent confirmation */}
        {deleteConfirmRoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
              <h3 className="text-xl font-bold text-dark-blue mb-2">Delete room permanently?</h3>
              <p className="text-gray-600 mb-6">
                Room {deleteConfirmRoom.roomNumber} ({deleteConfirmRoom.type}) will be removed. This cannot be undone.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setDeleteConfirmRoom(null)}
                  className="flex-1 px-6 py-3 font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteRoomConfirm}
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

export default AdminRooms;

