import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import AdminGuard from './components/AdminGuard';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import Booking from './pages/Booking';
import BookingConfirmation from './pages/BookingConfirmation';
import Restaurant from './pages/Restaurant';
import RestaurantReservation from './pages/RestaurantReservation';
import RestaurantReservationConfirmation from './pages/RestaurantReservationConfirmation';
import CheckIn from './pages/CheckIn';
import CheckOut from './pages/CheckOut';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import AdminBookings from './pages/AdminBookings';
import AdminGuests from './pages/AdminGuests';
import AdminRooms from './pages/AdminRooms';
import AdminRestaurant from './pages/AdminRestaurant';
import AdminReports from './pages/AdminReports';
import AdminSettings from './pages/AdminSettings';
import './styles/theme.css';

/**
 * Main App Component
 * Sets up routing for all pages and includes global components (Navbar, Footer, Chatbot)
 */
function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminRoute && <Navbar />}
      <main className={isAdminRoute ? "flex-grow" : "flex-grow"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />
          <Route path="/booking/:id" element={<Booking />} />
          <Route path="/booking-confirmation" element={<BookingConfirmation />} />
          <Route path="/restaurant" element={<Restaurant />} />
          <Route path="/restaurant/reservation" element={<RestaurantReservation />} />
          <Route path="/restaurant/reservation-confirmation" element={<RestaurantReservationConfirmation />} />
          <Route path="/check-in" element={<CheckIn />} />
          <Route path="/check-out" element={<CheckOut />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminGuard />}>
            <Route index element={<AdminDashboard />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="guests" element={<AdminGuests />} />
            <Route path="rooms" element={<AdminRooms />} />
            <Route path="restaurant" element={<AdminRestaurant />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <Chatbot />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
