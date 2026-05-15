import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

const API_BASE = '/api';
const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop',
];

function mapApiRoomToDetail(apiRoom) {
  if (!apiRoom) return null;
  const amenities = Array.isArray(apiRoom.amenities) && apiRoom.amenities.length
    ? apiRoom.amenities
    : ['Wi-Fi', 'AC', 'TV', 'Room service'];
  return {
    id: apiRoom._id,
    name: apiRoom.type || `Room ${apiRoom.roomNumber}`,
    images: apiRoom.image ? [apiRoom.image, ...DEFAULT_IMAGES].slice(0, 4) : DEFAULT_IMAGES,
    price: Number(apiRoom.price),
    description: apiRoom.description || `${apiRoom.type || 'Room'} — ${amenities.join(', ')}.`,
    amenities,
    beds: 'Standard',
    capacity: apiRoom.capacity ?? 2,
    size: '—',
  };
}

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) { navigate('/rooms'); return; }
    const fetchRoom = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/rooms/${id}`);
        if (!res.ok) {
          if (res.status === 404) navigate('/rooms');
          else throw new Error('Failed to load room');
          return;
        }
        const data = await res.json();
        setRoom(mapApiRoomToDetail(data));
      } catch (err) {
        setError(err.message);
        setRoom(null);
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg flex items-center justify-center">
        <p className="text-lg text-gray-500">Loading room...</p>
      </div>
    );
  }
  if (error || !room) {
    if (!room && !loading) navigate('/rooms');
    return error ? (
      <div className="min-h-screen px-4 pt-32 pb-20 flex items-center justify-center">
        <p className="text-red-600">{error}</p>
      </div>
    ) : null;
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % room.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) => (prev - 1 + room.images.length) % room.images.length
    );
  };

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="mx-auto max-w-7xl">
        {/* Back Button */}
        <Link
          to="/rooms"
          className="inline-flex items-center mb-6 space-x-2 transition-colors duration-300 text-teal hover:text-aqua"
        >
          <span>←</span>
          <span>Back to Rooms</span>
        </Link>

        {/* Room Header */}
        <div className="p-8 mb-8 modern-card animate-fadeIn">
          <h1 className="mb-4 text-4xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            {room.name}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-gray-600">
            <span className="flex items-center space-x-2">
              <span>🛏️</span>
              <span className="text-black">{room.beds} Bed</span>
            </span>
            <span className="flex items-center space-x-2">
              <span>👥</span>
              <span className="text-black">{room.capacity} Guests</span>
            </span>
            <span className="flex items-center space-x-2">
              <span>📐</span>
              <span className="text-black">{room.size} m²</span>
            </span>
            <span className="text-2xl font-bold text-black">
              ${room.price}/night
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Image Slider */}
          <div className="lg:col-span-2">
            <div className="relative overflow-hidden modern-card">
              <div className="relative h-96 md:h-[500px]">
                <img
                  src={room.images[currentImageIndex]}
                  alt={room.name}
                  className="object-cover w-full h-full"
                />

                {/* Navigation Arrows */}
                {room.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute flex items-center justify-center w-12 h-12 transition-all duration-300 transform -translate-y-1/2 rounded-full shadow-lg left-4 top-1/2 bg-white/80 hover:bg-white text-dark-blue"
                      aria-label="Previous image"
                    >
                      ←
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute flex items-center justify-center w-12 h-12 transition-all duration-300 transform -translate-y-1/2 rounded-full shadow-lg right-4 top-1/2 bg-white/80 hover:bg-white text-dark-blue"
                      aria-label="Next image"
                    >
                      →
                    </button>
                  </>
                )}

                {/* Image Indicators */}
                {room.images.length > 1 && (
                  <div className="absolute flex space-x-2 transform -translate-x-1/2 bottom-4 left-1/2">
                    {room.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          index === currentImageIndex
                            ? 'bg-teal w-8'
                            : 'bg-white/50 hover:bg-white/80'
                        }`}
                        aria-label={`Go to image ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky p-6 modern-card top-32 animate-fadeIn">
              <h3 className="mb-4 text-2xl font-bold text-dark-blue">
                Book This Room
              </h3>
              <div className="mb-6">
                <p className="mb-2 text-3xl font-bold text-[#2A5360]">
                  ${room.price}
                </p>
                <p className="text-black">per night</p>
              </div>
              <Link
                to={`/booking/${room.id}`}
                className="block w-full py-4 mb-4 text-lg text-center modern-btn"
              >
                Book Now
              </Link>
              <p className="text-sm text-center text-gray-600">
                Free cancellation up to 24 hours before check-in
              </p>
            </div>
          </div>
        </div>

        {/* Description and Amenities */}
        <div className="grid grid-cols-1 gap-8 mt-8 lg:grid-cols-2">
          {/* Description */}
          <div className="p-8 modern-card animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">
              Description
            </h2>
            <p className="leading-relaxed text-gray-600">{room.description}</p>
          </div>

          {/* Amenities */}
          <div className="p-8 modern-card animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">
              Amenities
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {room.amenities.map((amenity, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-2 text-gray-700"
                >
                  <span className="text-aqua">✓</span>
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetails;

