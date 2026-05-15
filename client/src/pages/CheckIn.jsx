import { useState } from 'react';

/**
 * Check-In Page Component
 * Self check-in form with booking reference, guest details, and ID upload
 */
const CheckIn = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    bookingReference: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    idNumber: '',
    idFile: null,
  });

  const steps = [
    { number: 1, title: 'Booking Reference' },
    { number: 2, title: 'Guest Details' },
    { number: 3, title: 'ID Verification' },
    { number: 4, title: 'Confirmation' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, idFile: e.target.files[0] }));
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Check-in completed successfully! Your room key will be sent to your email.');
    // Reset form
    setStep(1);
    setFormData({
      bookingReference: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      idNumber: '',
      idFile: null,
    });
  };

  return (
    <div className="min-h-screen bg-light-bg pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-12 animate-fadeIn">
          <h1 className="text-5xl font-bold text-dark-blue mb-4">
            Self Check-In
          </h1>
          <p className="text-xl text-gray-600">
            Complete your check-in in just a few simple steps
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            {steps.map((stepItem, index) => (
              <div key={stepItem.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                      step >= stepItem.number
                        ? 'bg-teal text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {step > stepItem.number ? '✓' : stepItem.number}
                  </div>
                  <p
                    className={`mt-2 text-sm font-medium text-center ${
                      step >= stepItem.number ? 'text-teal' : 'text-gray-500'
                    }`}
                  >
                    {stepItem.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all duration-300 ${
                      step > stepItem.number ? 'bg-teal' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl p-8 shadow-lg animate-fadeIn">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Booking Reference */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-dark-blue mb-4">
                  Enter Your Booking Reference
                </h2>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Booking Reference Number
                  </label>
                  <input
                    type="text"
                    name="bookingReference"
                    value={formData.bookingReference}
                    onChange={handleInputChange}
                    placeholder="e.g., SWB-2024-12345"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    You can find this in your booking confirmation email
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full bg-teal text-white py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Step 2: Guest Details */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-dark-blue mb-4">
                  Guest Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 bg-teal text-white py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: ID Verification */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-dark-blue mb-4">
                  ID Verification
                </h2>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    ID Number / Passport Number
                  </label>
                  <input
                    type="text"
                    name="idNumber"
                    value={formData.idNumber}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Upload ID Document
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-aqua transition-colors duration-300">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="idUpload"
                      required
                    />
                    <label
                      htmlFor="idUpload"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <span className="text-4xl mb-2">📄</span>
                      <span className="text-gray-600 mb-2">
                        Click to upload or drag and drop
                      </span>
                      <span className="text-sm text-gray-500">
                        PNG, JPG, PDF up to 10MB
                      </span>
                    </label>
                  </div>
                  {formData.idFile && (
                    <p className="text-sm text-teal mt-2">
                      ✓ {formData.idFile.name}
                    </p>
                  )}
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 bg-teal text-white py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-teal rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl text-white">✓</span>
                  </div>
                  <h2 className="text-2xl font-bold text-dark-blue mb-4">
                    Review Your Information
                  </h2>
                </div>
                <div className="bg-light-bg rounded-lg p-6 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Booking Reference:</span>
                    <span className="font-semibold">{formData.bookingReference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-semibold">
                      {formData.firstName} {formData.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-semibold">{formData.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-semibold">{formData.phone}</span>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-teal text-white py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
                  >
                    Complete Check-In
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

export default CheckIn;

