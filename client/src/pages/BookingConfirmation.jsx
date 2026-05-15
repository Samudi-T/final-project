import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';

const API_BASE = '/api';

/**
 * Booking Confirmation Page Component
 * Supports: (1) location.state from in-app submit, (2) ?ref= from Stripe redirect
 */
const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');
  const [bookingInfo, setBookingInfo] = useState(null);
  const [loading, setLoading] = useState(!!ref);

  useEffect(() => {
    if (location.state) {
      setBookingInfo(location.state);
      return;
    }
    if (ref) {
      fetch(`${API_BASE}/bookings/by-ref/${encodeURIComponent(ref)}`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((b) => {
          fetch(`${API_BASE}/bookings/confirm-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingReference: ref }),
          }).catch(() => {});
          setBookingInfo({
            bookingData: {
              bookingReference: b.bookingReference,
              guests: b.guests,
              checkIn: b.checkIn,
              checkOut: b.checkOut,
              firstName: b.firstName,
              lastName: b.lastName,
              email: b.email,
              phone: b.phone,
              specialRequests: b.specialRequests || '',
            },
            room: { name: b.roomName, price: b.total / (b.nights || 1) },
            nights: b.nights,
            subtotal: b.total / 1.1,
            tax: (b.total / 1.1) * 0.1,
            total: b.total,
          });
        })
        .catch(() => navigate('/rooms'))
        .finally(() => setLoading(false));
      return;
    }
    navigate('/rooms');
  }, [location.state, ref, navigate]);

  if (loading || !bookingInfo) {
    return (
      <div className="min-h-screen px-4 pt-32 pb-20 flex items-center justify-center">
        <p className="text-lg text-gray-500">Loading confirmation...</p>
      </div>
    );
  }

  const { bookingData, room, nights, subtotal, tax, total } = bookingInfo;

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="max-w-4xl mx-auto">
        {/* Success Icon */}
        <div className="mb-8 text-center animate-fadeIn">
          <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-teal">
            <span className="text-5xl text-white">✓</span>
          </div>
          <h1 className="mb-4 text-5xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            Booking Confirmed!
          </h1>
          <p className="text-xl text-gray-600">
            Your reservation has been successfully completed
          </p>
        </div>

        {/* Confirmation Card */}
        <div className="p-8 mb-8 modern-card animate-fadeIn">
          <div className="pb-6 mb-6 border-b border-gray-200">
            <h2 className="mb-2 text-2xl font-bold text-dark-blue">
              Booking Reference
            </h2>
            <p className="text-3xl text-black">
              {bookingData.bookingReference}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Please save this reference number for your records
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Room Details */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Room Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Room</p>
                  <p className="font-semibold text-dark-blue">{room.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Guests</p>
                  <p className="font-semibold text-dark-blue">
                    {bookingData.guests} {bookingData.guests === 1 ? 'Guest' : 'Guests'}
                  </p>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Stay Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Check-in</p>
                  <p className="font-semibold text-dark-blue">
                    {new Date(bookingData.checkIn).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Check-out</p>
                  <p className="font-semibold text-dark-blue">
                    {new Date(bookingData.checkOut).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Duration</p>
                  <p className="font-semibold text-dark-blue">
                    {nights} {nights === 1 ? 'night' : 'nights'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Guest Information */}
        <div className="p-8 mb-8 modern-card animate-fadeIn">
          <h3 className="mb-4 text-xl font-bold text-dark-blue">Guest Information</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-semibold text-dark-blue">
                {bookingData.firstName} {bookingData.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold text-dark-blue">{bookingData.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-semibold text-dark-blue">{bookingData.phone}</p>
            </div>
          </div>
          {bookingData.specialRequests && (
            <div className="mt-4">
              <p className="text-sm text-gray-600">Special Requests</p>
              <p className="font-semibold text-dark-blue">
                {bookingData.specialRequests}
              </p>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="p-8 mb-8 modern-card animate-fadeIn">
          <h3 className="mb-4 text-xl font-bold text-dark-blue">Payment Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">
                ${room.price} × {nights} night{nights !== 1 ? 's' : ''}
              </span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax (10%)</span>
              <span className="font-semibold">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t">
              <span className="font-bold text-dark-blue">Total Paid</span>
              <span className="text-2xl font-bold text-transparent gradient-teal bg-clip-text">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="p-6 mb-8 bg-teal/10 rounded-2xl animate-fadeIn">
          <h3 className="mb-4 text-xl font-bold text-dark-blue">
            Important Information
          </h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                A confirmation email has been sent to{' '}
                <span className="font-semibold">{bookingData.email}</span>
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Check-in time is from 3:00 PM. Early check-in may be available upon
                request.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Check-out time is before 11:00 AM. Late check-out may be available upon
                request.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Free cancellation up to 24 hours before check-in. Please contact us for
                any changes.
              </span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row animate-fadeIn">
          <Link
            to="/"
            className="flex-1 py-3 font-semibold text-center text-gray-700 transition-all duration-300 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Back to Home
          </Link>
          <Link
            to="/rooms"
            className="flex-1 py-3 text-center modern-btn"
          >
            Book Another Room
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;

