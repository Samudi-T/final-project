import { Link } from 'react-router-dom';

/**
 * Footer Component
 * Footer with links, contact info, and social media icons
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { path: '/', label: 'Home' },
    { path: '/rooms', label: 'Rooms' },
    { path: '/restaurant', label: 'Restaurant' },
    { path: '/contact', label: 'Contact' },
  ];

  const services = [
    { path: '/check-in', label: 'Self Check-In' },
    { path: '/check-out', label: 'Self Check-Out' },
    { path: '/restaurant', label: 'Restaurant Booking' },
    { path: '/rooms', label: 'Room Booking' },
  ];
  

  return (
    <footer className="mt-auto text-white bg-dark-blue">
      <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Hotel Info */}
          <div className="space-y-4">
            <h3 className="flex items-center space-x-2 text-2xl font-bold">
              <span>🌊</span>
              <span>SunWave Beach Hotel</span>
            </h3>
            <p className="text-sm leading-relaxed text-gray-300">
              Your perfect beachside getaway. Experience luxury, comfort, and
              world-class service at our stunning coastal resort.
            </p>
            <div className="flex pt-2 space-x-4">
              <a
                href="#"
                className="flex items-center justify-center w-10 h-10 transition-colors duration-300 rounded-full bg-aqua/20 hover:bg-aqua"
                aria-label="Facebook"
              >
                <span className="text-lg">📘</span>
              </a>
              <a
                href="#"
                className="flex items-center justify-center w-10 h-10 transition-colors duration-300 rounded-full bg-aqua/20 hover:bg-aqua"
                aria-label="Instagram"
              >
                <span className="text-lg">📷</span>
              </a>
              <a
                href="#"
                className="flex items-center justify-center w-10 h-10 transition-colors duration-300 rounded-full bg-aqua/20 hover:bg-aqua"
                aria-label="Twitter"
              >
                <span className="text-lg">🐦</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-300 transition-colors duration-300 hover:text-aqua"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Services</h4>
            <ul className="space-y-2">
              {services.map((service) => (
                <li key={service.path}>
                  <Link
                    to={service.path}
                    className="text-sm text-gray-300 transition-colors duration-300 hover:text-aqua"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Contact Us</h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start space-x-2">
                <span>📍</span>
                <span>
                  No. 07, Crown Terrace,<br />
                  Miriswatte, Kamburupitiya
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <span>📞</span>
                <span>+94 41 123 4567</span>
              </li>
              <li className="flex items-center space-x-2">
                <span>✉️</span>
                <span>info@sunwavebeach.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 text-sm text-center text-gray-300 border-t border-aqua/20">
          <p>
            © {currentYear} SunWave Beach Hotel. All rights reserved. | Designed
            with ❤️ for your comfort
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

