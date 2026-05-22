import { useState } from 'react';

const API_BASE = '/api';

/**
 * Contact Page Component
 * Contact form sends email via Brevo to hotel admin
 */
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error'

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setSubmitStatus(null);
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitStatus('error');
        return;
      }
      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setSubmitStatus('error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen px-4 pt-32 pb-20 bg-light-bg">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-12 text-center animate-fadeIn">
          <h1 className="mb-4 text-5xl font-bold text-dark-blue">
            Contact Us
          </h1>
          <p className="text-xl text-gray-600">
            We'd love to hear from you. Get in touch with us.!
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Contact Form */}
          <div className="p-8 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <h2 className="mb-6 text-2xl font-bold text-dark-blue">
              Send us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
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
                <label className="block mb-2 font-medium text-gray-700">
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
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-aqua"
                />
              </div>
              {submitStatus === 'success' && (
                <p className="p-3 text-sm text-green-700 bg-green-100 rounded-lg">
                  Thank you for your message! We will get back to you soon.
                </p>
              )}
              {submitStatus === 'error' && (
                <p className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
                  Could not send message. Please try again or email us directly.
                </p>
              )}
              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 font-semibold text-white transition-all duration-300 transform rounded-lg bg-teal hover:bg-aqua hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Hotel Address Card */}
            <div className="p-8 bg-white shadow-lg rounded-2xl animate-fadeIn">
              <h2 className="mb-6 text-2xl font-bold text-dark-blue">
                Visit Us
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">📍</span>
                  <div>
                    <p className="font-semibold text-dark-blue">Address</p>
                    <p className="text-gray-600">
                      No. 07, Crown Terrace,<br />
                      Miriswatte, Kamburupitiya
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">📞</span>
                  <div>
                    <p className="font-semibold text-dark-blue">Phone</p>
                    <p className="text-gray-600">+94 41 123 4567</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">✉️</span>
                  <div>
                    <p className="font-semibold text-dark-blue">Email</p>
                    <p className="text-gray-600">info@sunwavebeach.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🕐</span>
                  <div>
                    <p className="font-semibold text-dark-blue">Reception Hours</p>
                    <p className="text-gray-600">24/7 Available</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="overflow-hidden bg-white shadow-lg rounded-2xl animate-fadeIn">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.4!2d80.5!3d6.2!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMTInMDAuMCJOIDgwwrAzMCcwMC4wIkU!5e0!3m2!1sen!2sus!4v1234567890"
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Hotel Location"
                className="w-full h-64"
              />
            </div>

            {/* Quick Contact Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 text-center text-white transition-all duration-300 transform cursor-pointer bg-teal rounded-2xl hover:bg-aqua hover:scale-105">
                <div className="mb-2 text-3xl">📞</div>
                <p className="font-semibold">Call Us</p>
                <p className="text-sm opacity-90">+94 41 123 4567</p>
              </div>
              <div className="p-6 text-center text-white transition-all duration-300 transform cursor-pointer bg-aqua rounded-2xl hover:bg-teal hover:scale-105">
                <div className="mb-2 text-3xl">✉️</div>
                <p className="font-semibold">Email Us</p>
                <p className="text-sm opacity-90">info@sunwavebeach.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

