import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import backgroundImage from '../assets/background.jpg';

/**
 * Home Page Component
 * Hero section with feature cards and call-to-action buttons
 */
const Home = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: '🛏️',
      title: 'Room Booking',
      description: 'Browse our luxurious rooms and suites with stunning ocean views',
      link: '/rooms',
    },
    {
      icon: '🍽️',
      title: 'Restaurant Booking',
      description: 'Reserve a table at our award-winning beachfront restaurant',
      link: '/restaurant',
    },
    {
      icon: '✅',
      title: 'Self Check-In & Check-Out',
      description: 'Quick and convenient check-in/out process available 24/7',
      link: '/check-in',
    },
    {
      icon: '🤖',
      title: '24/7 AI Assistant',
      description: 'Get instant answers to your questions with our AI chatbot',
      link: '#',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative flex items-center justify-center h-screen bg-center bg-no-repeat bg-cover"
        style={{
          backgroundImage: `url(${backgroundImage})`,
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Hero Content */}
        <div
          className={`relative z-10 text-center text-white px-4 transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <h1 className="mb-6 text-5xl font-bold md:text-7xl animate-fadeIn">
            SunWave Beach Hotel
          </h1>
          <p className="mb-8 text-xl md:text-2xl text-aqua animate-fadeIn">
            Your Perfect Beachside Getaway
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row animate-fadeIn">
            <Link
              to="/rooms"
              className="px-8 py-4 text-lg font-semibold text-white transition-all duration-300 transform rounded-lg shadow-lg bg-teal hover:bg-aqua hover:scale-105"
            >
              Book a Room
            </Link>
            <Link
              to="/check-in"
              className="px-8 py-4 text-lg font-semibold text-white transition-all duration-300 transform rounded-lg shadow-lg bg-aqua hover:bg-teal hover:scale-105"
            >
              Self Check-In
            </Link>
          </div>
        </div>

        
        
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 bg-light-bg">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-4xl font-bold text-center text-dark-blue">
            Our Services
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-6 transition-all duration-300 transform bg-white shadow-lg rounded-2xl hover:shadow-2xl hover:-translate-y-2 animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mb-4 text-5xl text-center">{feature.icon}</div>
                <h3 className="mb-3 text-xl font-bold text-center text-dark-blue">
                  {feature.title}
                </h3>
                <p className="mb-4 text-sm text-center text-gray-600">
                  {feature.description}
                </p>
                {feature.link !== '#' && (
                  <Link
                    to={feature.link}
                    className="block font-semibold text-center transition-colors duration-300 text-teal hover:text-aqua"
                  >
                    Learn More →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="px-4 py-20 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-4xl font-bold text-dark-blue">
                Welcome to SunWave Beach Hotel
              </h2>
              <p className="mb-4 leading-relaxed text-gray-600">
                Experience the perfect blend of luxury and comfort at our
                stunning beachfront property. Located in the heart of
                Kamburupitiya, we offer world-class amenities and exceptional
                service.
              </p>
              <p className="mb-6 leading-relaxed text-gray-600">
                Whether you're here for a romantic getaway, family vacation, or
                business trip, our dedicated team ensures your stay is
                unforgettable.
              </p>
              <Link
                to="/contact"
                className="inline-block px-6 py-3 font-semibold text-white transition-all duration-300 transform rounded-lg bg-teal hover:bg-aqua hover:scale-105"
              >
                Contact Us
              </Link>
            </div>
            <div className="overflow-hidden shadow-2xl rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop"
                alt="Hotel exterior"
                className="object-cover w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

