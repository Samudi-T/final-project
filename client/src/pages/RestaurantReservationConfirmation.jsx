import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

/**
 * Restaurant Reservation Confirmation Page Component
 * Displays reservation confirmation details after successful reservation
 */
const RestaurantReservationConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [reservationInfo, setReservationInfo] = useState(null);

  useEffect(() => {
    if (!location.state) {
      // If no reservation data, redirect to restaurant
      navigate('/restaurant');
    } else {
      setReservationInfo(location.state);
    }
  }, [location, navigate]);

  if (!reservationInfo) {
    return null;
  }

  const { reservationData } = reservationInfo;

  const occasions = [
    { value: '', label: 'None' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'business', label: 'Business Meeting' },
    { value: 'celebration', label: 'Celebration' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="max-w-4xl mx-auto">
        {/* Success Icon */}
        <div className="mb-8 text-center animate-fadeIn">
          <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full shadow-lg gradient-teal">
            <span className="text-5xl text-white">✓</span>
          </div>
          <h1 className="mb-4 text-5xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            Reservation Confirmed!
          </h1>
          <p className="text-xl text-gray-600">
            Your table reservation has been successfully completed
          </p>
        </div>

        {/* Confirmation Card */}
        <div className="p-8 mb-8 modern-card animate-fadeIn">
          <div className="pb-6 mb-6 border-b border-gray-200">
            <h2 className="mb-2 text-2xl font-bold text-dark-blue">
              Reservation Reference
            </h2>
            <p className="text-3xl font-bold text-transparent gradient-teal bg-clip-text">
              {reservationData.reservationReference}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Please save this reference number for your records
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Reservation Details */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Reservation Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-semibold text-dark-blue">
                    {new Date(reservationData.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-semibold text-dark-blue">{reservationData.time}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Guests</p>
                  <p className="font-semibold text-dark-blue">
                    {reservationData.guests} {reservationData.guests === 1 ? 'Guest' : 'Guests'}
                  </p>
                </div>
                {reservationData.occasion && (
                  <div>
                    <p className="text-sm text-gray-600">Occasion</p>
                    <p className="font-semibold text-dark-blue">
                      {occasions.find(o => o.value === reservationData.occasion)?.label}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Guest Information */}
            <div>
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Guest Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold text-dark-blue">
                    {reservationData.firstName} {reservationData.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-dark-blue">{reservationData.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold text-dark-blue">{reservationData.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {reservationData.specialRequests && (
            <div className="pt-6 mt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600">Special Requests</p>
              <p className="mt-1 font-semibold text-dark-blue">
                {reservationData.specialRequests}
              </p>
            </div>
          )}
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
                <span className="font-semibold">{reservationData.email}</span>
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                You'll receive an SMS reminder 24 hours before your reservation.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Please arrive 5-10 minutes early. We hold tables for 15 minutes past the reservation time.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Free cancellation up to 24 hours before your reservation. Please contact us for any changes.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="mt-1 text-teal">✓</span>
              <span>
                Smart casual dress code. We look forward to serving you!
              </span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row animate-fadeIn">
          <Link
            to="/restaurant"
            className="flex-1 py-3 font-semibold text-center text-gray-700 transition-all duration-300 bg-gray-100 rounded-xl hover:bg-gray-200"
          >
            Back to Restaurant
          </Link>
          <Link
            to="/"
            className="flex-1 py-3 text-center modern-btn"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RestaurantReservationConfirmation;

