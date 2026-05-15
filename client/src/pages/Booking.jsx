import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

const API_BASE = '/api';
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop';

/**
 * Booking Page Component
 * Multi-step booking form: Dates & Guests → Guest Info → Payment → Review → Confirm
 */
const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [bookingData, setBookingData] = useState({
    roomId: id,
    checkIn: '',
    checkOut: '',
    guests: 1,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: '',
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  useEffect(() => {
    if (!id) {
      navigate('/rooms');
      return;
    }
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
        setRoom({
          id: data._id,
          name: data.type || `Room ${data.roomNumber}`,
          price: Number(data.price),
          image: data.image || DEFAULT_IMAGE,
          capacity: data.capacity ?? 2,
        });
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

  const steps = [
    { number: 1, title: 'Dates & Guests' },
    { number: 2, title: 'Guest Info' },
    { number: 3, title: 'Review' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateStep = (stepNumber) => {
    const e = {};
    if (stepNumber === 1) {
      if (!bookingData.checkIn?.trim()) e.checkIn = 'Please select check-in date';
      if (!bookingData.checkOut?.trim()) e.checkOut = 'Please select check-out date';
      if (bookingData.checkIn && bookingData.checkOut) {
        const inD = new Date(bookingData.checkIn);
        const outD = new Date(bookingData.checkOut);
        if (outD <= inD) e.checkOut = 'Check-out must be after check-in';
      }
    }
    if (stepNumber === 2) {
      if (!bookingData.firstName?.trim()) e.firstName = 'First name is required';
      if (!bookingData.lastName?.trim()) e.lastName = 'Last name is required';
      if (!bookingData.email?.trim()) e.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.email)) e.email = 'Please enter a valid email';
      if (!bookingData.phone?.trim()) e.phone = 'Phone number is required';
    }
    return e;
  };

  const calculateNights = () => {
    if (bookingData.checkIn && bookingData.checkOut) {
      const checkIn = new Date(bookingData.checkIn);
      const checkOut = new Date(bookingData.checkOut);
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    }
    return 0;
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    const subtotal = nights * room.price;
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;
    return { nights, subtotal, tax, total };
  };

  const handleNext = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    setErrors({});
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const step1Errors = validateStep(1);
    const step2Errors = validateStep(2);
    const allErrors = { ...step1Errors, ...step2Errors };
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setStep(Object.keys(step1Errors).length > 0 ? 1 : 2);
      return;
    }

    const totals = calculateTotal();
    const bookingRef = `SWB-${Date.now()}`;

    const payload = {
      roomId: id,
      roomName: room.name,
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: Number(bookingData.guests),
      firstName: bookingData.firstName,
      lastName: bookingData.lastName,
      email: bookingData.email,
      phone: bookingData.phone,
      specialRequests: bookingData.specialRequests || '',
      total: totals.total,
      nights: totals.nights,
      bookingReference: bookingRef,
      status: 'pending_payment',
    };

    setSubmitLoading(true);

    try {
      // 1. Save booking first
      const bookRes = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!bookRes.ok) {
        const err = await bookRes.json().catch(() => ({}));
        throw new Error(err.error || 'Booking failed');
      }

      // 2. Get hash from backend
      const payhereRes = await fetch(`${API_BASE}/create-payhere-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totals.total,
          bookingRef,
          firstName: bookingData.firstName,
          lastName: bookingData.lastName,
          email: bookingData.email,
          phone: bookingData.phone,
        }),
      });
      const data = await payhereRes.json();
      if (!payhereRes.ok) throw new Error(data.error || 'PayHere init failed');

      const { formData } = data;

      // 3. Set up PayHere event handlers
      window.payhere.onCompleted = async function (orderId) {
        // Confirm payment in your DB
        await fetch(`${API_BASE}/bookings/confirm-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingReference: orderId }),
        });
        navigate(`/booking-confirmation?ref=${encodeURIComponent(orderId)}`);
      };

      window.payhere.onDismissed = function () {
        alert('Payment cancelled. Your booking is saved — you can complete payment later.');
      };

      window.payhere.onError = function (error) {
        alert('Payment error: ' + error);
      };

      // 4. Start PayHere popup
      const payment = {
        sandbox: formData.sandbox,          // ← false in production
        merchant_id: formData.merchant_id,
        return_url: undefined,   // handled by onCompleted
        cancel_url: undefined,   // handled by onDismissed
        notify_url: formData.notify_url,
        order_id: formData.order_id,
        items: formData.items,
        amount: formData.amount,
        currency: formData.currency,
        hash: formData.hash,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone,
        address: 'SunWave Beach Hotel',
        city: 'Colombo',
        country: 'Sri Lanka',
      };

      window.payhere.startPayment(payment);

    } catch (err) {
      console.error(err);
      alert(err.message || 'Could not complete booking');
    } finally {
      setSubmitLoading(false);
    }
  };

  const totals = calculateTotal();
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-gradient-to-br from-light-bg via-[#f5ebe6] to-light-bg">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Link
          to={`/rooms/${id}`}
          className="inline-flex items-center mb-6 space-x-2 transition-all duration-300 text-teal hover:text-aqua group"
        >
          <span className="transition-transform transform group-hover:-translate-x-1">←</span>
          <span>Back to Room Details</span>
        </Link>

        {/* Page Header */}
        <div className="mb-8 text-center animate-fadeIn">
          <h1 className="mb-4 text-5xl font-bold text-transparent bg-gradient-to-r from-dark-blue to-teal bg-clip-text">
            Book Your Stay
          </h1>
          <p className="text-xl font-medium text-gray-600">{room.name}</p>
        </div>

        {/* Progress Steps */}
        <div className="p-6 mb-8 modern-card animate-fadeIn">
          <div className="flex items-center justify-between">
            {steps.map((stepItem, index) => (
              <div key={stepItem.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${step >= stepItem.number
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
                    className={`mt-3 text-sm font-semibold text-center transition-colors duration-300 ${step >= stepItem.number ? 'text-teal' : 'text-gray-400'
                      }`}
                  >
                    {stepItem.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1.5 mx-3 rounded-full transition-all duration-500 ${step > stepItem.number
                      ? 'gradient-teal'
                      : 'bg-gray-200'
                      }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="p-8 modern-card animate-fadeIn">
              <form onSubmit={handleSubmit}>
                {/* Step 1: Dates & Guests */}
                {step === 1 && (
                  <div className="space-y-6">
                    <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                      Select Dates & Guests
                    </h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Check-In Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="checkIn"
                          value={bookingData.checkIn}
                          onChange={handleInputChange}
                          min={minDate}
                          className={`w-full modern-input ${errors.checkIn ? 'border-red-500' : ''}`}
                        />
                        {errors.checkIn && <p className="mt-1 text-sm text-red-500">{errors.checkIn}</p>}
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Check-Out Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="checkOut"
                          value={bookingData.checkOut}
                          onChange={handleInputChange}
                          min={bookingData.checkIn || minDate}
                          className={`w-full modern-input ${errors.checkOut ? 'border-red-500' : ''}`}
                        />
                        {errors.checkOut && <p className="mt-1 text-sm text-red-500">{errors.checkOut}</p>}
                      </div>
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Number of Guests <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="guests"
                        value={bookingData.guests}
                        onChange={handleInputChange}
                        className="w-full modern-input"
                      >
                        {[...Array(room.capacity)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                    {totals.nights > 0 && (
                      <div className="p-4 border rounded-xl bg-gradient-to-r from-teal/10 to-aqua/10 border-teal/20">
                        <p className="font-medium text-gray-700">
                          <span className="font-bold text-teal">{totals.nights}</span> night
                          {totals.nights !== 1 ? 's' : ''} selected
                        </p>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleNext}
                      className="w-full py-4 text-lg modern-btn"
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
                          First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          value={bookingData.firstName}
                          onChange={handleInputChange}
                          className={`w-full modern-input ${errors.firstName ? 'border-red-500' : ''}`}
                        />
                        {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={bookingData.lastName}
                          onChange={handleInputChange}
                          className={`w-full modern-input ${errors.lastName ? 'border-red-500' : ''}`}
                        />
                        {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
                      </div>
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={bookingData.email}
                        onChange={handleInputChange}
                        className={`w-full modern-input ${errors.email ? 'border-red-500' : ''}`}
                      />
                      {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={bookingData.phone}
                        onChange={handleInputChange}
                        className={`w-full modern-input ${errors.phone ? 'border-red-500' : ''}`}
                      />
                      {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Special Requests (Optional)
                      </label>
                      <textarea
                        name="specialRequests"
                        value={bookingData.specialRequests}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full resize-none modern-input"
                        placeholder="Any special requests or preferences..."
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


                {/* Step : Review */}
                {step === 3 && (
                  <div className="space-y-6">
                    <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                      Review Your Booking
                    </h2>
                    <div className="space-y-4">
                      <div className="p-5 border rounded-xl bg-gradient-to-br from-teal/5 to-aqua/5 border-teal/20">
                        <h3 className="mb-3 font-bold text-dark-blue">Room Details</h3>
                        <p className="font-medium text-gray-800">{room.name}</p>
                        <p className="mt-1 text-sm text-gray-600">
                          {bookingData.guests} {bookingData.guests === 1 ? 'Guest' : 'Guests'}
                        </p>
                      </div>
                      <div className="p-5 border rounded-xl bg-gradient-to-br from-teal/5 to-aqua/5 border-teal/20">
                        <h3 className="mb-3 font-bold text-dark-blue">Dates</h3>
                        <p className="font-medium text-gray-800">
                          Check-in: {new Date(bookingData.checkIn).toLocaleDateString()}
                        </p>
                        <p className="font-medium text-gray-800">
                          Check-out: {new Date(bookingData.checkOut).toLocaleDateString()}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          {totals.nights} {totals.nights === 1 ? 'night' : 'nights'}
                        </p>
                      </div>
                      <div className="p-5 border rounded-xl bg-gradient-to-br from-teal/5 to-aqua/5 border-teal/20">
                        <h3 className="mb-3 font-bold text-dark-blue">Guest Information</h3>
                        <p className="font-medium text-gray-800">
                          {bookingData.firstName} {bookingData.lastName}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">{bookingData.email}</p>
                        <p className="text-sm text-gray-600">{bookingData.phone}</p>
                      </div>
                    </div>
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={handleBack}
                        className="flex-1 py-3 font-semibold text-gray-700 transition-all duration-300 bg-gray-200 rounded-lg hover:bg-gray-300"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={submitLoading}
                        className="flex-1 py-3 text-lg modern-btn disabled:opacity-70"
                      >
                        {submitLoading ? 'Processing...' : 'Confirm Booking'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Booking Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky p-6 modern-card top-32 animate-fadeIn">
              <h3 className="mb-4 text-xl font-bold text-dark-blue">Booking Summary</h3>
              <div className="mb-4">
                <img
                  src={room.image}
                  alt={room.name}
                  className="object-cover w-full h-32 rounded-lg"
                />
              </div>
              <div className="mb-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    ${room.price} × {totals.nights || 0} night{totals.nights !== 1 ? 's' : ''}
                  </span>
                  <span className="font-semibold">${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (10%)</span>
                  <span className="font-semibold">${totals.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t">
                  <span className="font-bold text-dark-blue">Total</span>
                  <span className="text-2xl font-bold text-teal">
                    ${totals.total.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="space-y-1 text-xs text-gray-500">
                <p>✓ Free cancellation up to 24 hours</p>
                <p>✓ No prepayment needed</p>
                <p>✓ Best price guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;

