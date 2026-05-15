import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

/**
 * Restaurant Reservation Page Component
 * Multi-step reservation form with date/time selection, guest information, and confirmation
 */
const RestaurantReservation = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [reservationData, setReservationData] = useState({
    date: '',
    time: '',
    guests: 2,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: '',
    occasion: '',
  });

  const steps = [
    { number: 1, title: 'Date & Time' },
    { number: 2, title: 'Guest Info' },
    { number: 3, title: 'Review' },
  ];

  const timeSlots = [
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
  ];

  const occasions = [
    { value: '', label: 'None' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'business', label: 'Business Meeting' },
    { value: 'celebration', label: 'Celebration' },
    { value: 'other', label: 'Other' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReservationData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    const reservationRef = `RST-${Date.now()}`;
    try {
      const res = await fetch('/api/restaurant/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: reservationData.date,
          time: reservationData.time,
          guests: reservationData.guests,
          firstName: reservationData.firstName,
          lastName: reservationData.lastName,
          email: reservationData.email,
          phone: reservationData.phone,
          specialRequests: reservationData.specialRequests || '',
          occasion: reservationData.occasion || '',
          reservationReference: reservationRef,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create reservation');
      }
      navigate('/restaurant/reservation-confirmation', {
        state: {
          reservationData: { ...reservationData, reservationReference: reservationRef },
        },
      });
    } catch (err) {
      setSubmitError(err.message || 'Could not submit reservation');
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link
          to="/restaurant"
          className="inline-flex items-center mb-6 space-x-2 transition-colors duration-300 text-teal hover:text-aqua group"
        >
          <span className="transition-transform transform group-hover:-translate-x-1">←</span>
          <span>Back to Restaurant</span>
        </Link>

        {/* Page Header */}
        <div className="mb-8 text-center animate-fadeIn">
          <h1 className="mb-4 text-5xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            Make a Reservation
          </h1>
          <p className="text-xl font-medium text-gray-600">Beachfront Restaurant</p>
        </div>

        {/* Progress Steps */}
        <div className="p-6 mb-8 modern-card animate-fadeIn">
          <div className="flex items-center justify-between">
            {steps.map((stepItem, index) => (
              <div key={stepItem.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${
                      step >= stepItem.number
                        ? 'gradient-teal text-white shadow-lg scale-110'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {step > stepItem.number ? (
                      <span className="text-xl">✓</span>
                    ) : (
                      <span className="text-lg">{stepItem.number}</span>
                    )}
                  </div>
                  <p
                    className={`mt-3 text-sm font-semibold text-center transition-colors duration-300 ${
                      step >= stepItem.number ? 'text-teal' : 'text-gray-400'
                    }`}
                  >
                    {stepItem.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1.5 mx-3 rounded-full transition-all duration-500 ${
                      step > stepItem.number
                        ? 'gradient-teal'
                        : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main Form */}
        <div className="p-8 modern-card animate-fadeIn">
          {submitError && (
            <div className="mb-6 p-4 text-red-700 bg-red-100 rounded-xl">{submitError}</div>
          )}
          <form onSubmit={handleSubmit}>
            {/* Step 1: Date & Time */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                  Select Date & Time
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Reservation Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={reservationData.date}
                      onChange={handleInputChange}
                      min={minDate}
                      max={maxDate}
                      required
                      className="w-full modern-input"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Reservations available up to 90 days in advance
                    </p>
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Number of Guests
                    </label>
                    <select
                      name="guests"
                      value={reservationData.guests}
                      onChange={handleInputChange}
                      required
                      className="w-full modern-input"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Preferred Time
                  </label>
                  <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setReservationData((prev) => ({ ...prev, time }))}
                        className={`py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                          reservationData.time === time
                            ? 'gradient-teal text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                  {!reservationData.time && (
                    <p className="mt-2 text-sm text-red-500">
                      Please select a time
                    </p>
                  )}
                </div>
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Special Occasion (Optional)
                  </label>
                  <select
                    name="occasion"
                    value={reservationData.occasion}
                    onChange={handleInputChange}
                    className="w-full modern-input"
                  >
                    {occasions.map((occ) => (
                      <option key={occ.value} value={occ.value}>
                        {occ.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!reservationData.date || !reservationData.time}
                  className="w-full py-4 text-lg modern-btn disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Step 2: Guest Information */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                  Guest Information
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={reservationData.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full modern-input"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={reservationData.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full modern-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={reservationData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full modern-input"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={reservationData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full modern-input"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    name="specialRequests"
                    value={reservationData.specialRequests}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full resize-none modern-input"
                    placeholder="Dietary restrictions, seating preferences, etc..."
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 py-3 font-semibold text-gray-700 transition-all duration-300 bg-gray-100 border-2 border-transparent rounded-xl hover:bg-gray-200 hover:border-gray-300"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 py-3 modern-btn"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                  Review Your Reservation
                </h2>
                <div className="space-y-4">
                  <div className="p-5 border rounded-xl bg-gradient-to-br from-teal/5 to-aqua/5 border-teal/20">
                    <h3 className="mb-3 font-bold text-dark-blue">Reservation Details</h3>
                    <p className="font-medium text-gray-800">
                      Date: {new Date(reservationData.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="font-medium text-gray-800">
                      Time: {reservationData.time}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {reservationData.guests} {reservationData.guests === 1 ? 'Guest' : 'Guests'}
                    </p>
                    {reservationData.occasion && (
                      <p className="mt-1 text-sm text-gray-600">
                        Occasion: {occasions.find(o => o.value === reservationData.occasion)?.label}
                      </p>
                    )}
                  </div>
                  <div className="p-5 border rounded-xl bg-gradient-to-br from-teal/5 to-aqua/5 border-teal/20">
                    <h3 className="mb-3 font-bold text-dark-blue">Guest Information</h3>
                    <p className="font-medium text-gray-800">
                      {reservationData.firstName} {reservationData.lastName}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">{reservationData.email}</p>
                    <p className="text-sm text-gray-600">{reservationData.phone}</p>
                    {reservationData.specialRequests && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-600">Special Requests:</p>
                        <p className="text-sm font-medium text-gray-800">
                          {reservationData.specialRequests}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-4 border rounded-xl bg-gradient-to-r from-teal/10 to-aqua/10 border-teal/20">
                  <p className="text-sm font-medium text-gray-700">
                    💡 We'll send you a confirmation email and SMS reminder 24 hours before your reservation.
                  </p>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 py-3 font-semibold text-gray-700 transition-all duration-300 bg-gray-100 border-2 border-transparent rounded-xl hover:bg-gray-200 hover:border-gray-300"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 text-lg modern-btn disabled:opacity-70"
                  >
                    {submitting ? 'Submitting…' : 'Confirm Reservation'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default RestaurantReservation;

