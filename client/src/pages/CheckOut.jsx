import { useState } from 'react';

/**
 * Check-Out Page Component
 * Self check-out form with booking reference, bill summary, and receipt preview
 */
const CheckOut = () => {
  const [bookingReference, setBookingReference] = useState('');
  const [bookingFound, setBookingFound] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  // Dummy booking data (in production, this would come from an API)
  const bookingData = {
    reference: 'SWB-2024-12345',
    guestName: 'John Doe',
    roomNumber: '201',
    roomType: 'Ocean View Suite',
    checkIn: '2024-12-15',
    checkOut: '2024-12-17',
    nights: 2,
    charges: {
      room: 300, // $150/night * 2 nights
      restaurant: 85,
      minibar: 45,
      spa: 120,
      taxes: 55,
    },
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (bookingReference === bookingData.reference) {
      setBookingFound(true);
    } else {
      alert('Booking reference not found. Please check and try again.');
    }
  };

  const handleCheckOut = () => {
    setShowReceipt(true);
    setTimeout(() => {
      alert('Check-out completed successfully! Thank you for staying with us.');
    }, 500);
  };

  const totalCharges =
    bookingData.charges.room +
    bookingData.charges.restaurant +
    bookingData.charges.minibar +
    bookingData.charges.spa +
    bookingData.charges.taxes;

  return (
    <div className="min-h-screen bg-light-bg pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-12 animate-fadeIn">
          <h1 className="text-5xl font-bold text-dark-blue mb-4">
            Self Check-Out
          </h1>
          <p className="text-xl text-gray-600">
            Quick and convenient check-out process
          </p>
        </div>

        {!bookingFound ? (
          /* Booking Reference Search */
          <div className="bg-white rounded-2xl p-8 shadow-lg animate-fadeIn">
            <h2 className="text-2xl font-bold text-dark-blue mb-6">
              Enter Your Booking Reference
            </h2>
            <form onSubmit={handleSearch} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Booking Reference Number
                </label>
                <input
                  type="text"
                  value={bookingReference}
                  onChange={(e) => setBookingReference(e.target.value)}
                  placeholder="e.g., SWB-2024-12345"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                />
                <p className="text-sm text-gray-500 mt-2">
                  You can find this in your booking confirmation email or check-in receipt
                </p>
              </div>
              <button
                type="submit"
                className="w-full bg-teal text-white py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
              >
                Find Booking
              </button>
            </form>
            <p className="text-center text-gray-500 mt-4 text-sm">
              Demo: Use reference <span className="font-semibold text-teal">SWB-2024-12345</span>
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Booking Summary */}
            <div className="bg-white rounded-2xl p-8 shadow-lg animate-fadeIn">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">
                Booking Summary
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Guest Name</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.guestName}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Room Number</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.roomNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Room Type</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.roomType}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Nights Stayed</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.nights} nights
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Check-In</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.checkIn}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Check-Out</p>
                    <p className="font-semibold text-dark-blue">
                      {bookingData.checkOut}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bill Summary */}
            <div className="bg-white rounded-2xl p-8 shadow-lg animate-fadeIn">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">
                Bill Summary
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Room Charges ({bookingData.nights} nights)</span>
                  <span className="font-semibold">${bookingData.charges.room.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Restaurant</span>
                  <span className="font-semibold">${bookingData.charges.restaurant.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Minibar</span>
                  <span className="font-semibold">${bookingData.charges.minibar.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Spa Services</span>
                  <span className="font-semibold">${bookingData.charges.spa.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Taxes & Service Charges</span>
                  <span className="font-semibold">${bookingData.charges.taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-4 border-t-2 border-teal mt-4">
                  <span className="text-xl font-bold text-dark-blue">Total</span>
                  <span className="text-2xl font-bold text-teal">
                    ${totalCharges.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Receipt Preview */}
            {showReceipt && (
              <div className="bg-white rounded-2xl p-8 shadow-lg animate-fadeIn border-2 border-teal">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-dark-blue mb-2">
                    Check-Out Receipt
                  </h3>
                  <p className="text-gray-600">SunWave Beach Hotel</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Reference:</span>
                    <span className="font-semibold">{bookingData.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-bold text-teal">${totalCharges.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-center text-gray-600 mt-6 text-sm">
                  A detailed receipt has been sent to your email.
                </p>
              </div>
            )}

            {/* Check-Out Button */}
            {!showReceipt && (
              <button
                onClick={handleCheckOut}
                className="w-full bg-teal text-white py-4 rounded-lg font-semibold text-lg hover:bg-aqua transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Confirm Check-Out
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckOut;

