import React, { useState, useEffect } from "react";

// RaptureEvents - Simple Event Vendor Marketplace
// Clean blue and white design with customer/vendor roles

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function RaptureEvents() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(''); // 'customer' or 'vendor'
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  // Data state
  const [vendors, setVendors] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    phone: '', 
    userType: 'customer' 
  });
  const [newService, setNewService] = useState({
    title: '',
    description: '',
    price: '',
    city: '',
    category: ''
  });

  // Fetch data from API
  const fetchData = async (endpoint, setter) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setter(data);
      setError(null);
    } catch (err) {
      console.error(`Error fetching ${endpoint}:`, err);
      setError(`Failed to load data from ${endpoint}`);
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    if (isLoggedIn) {
      loadUserData();
    }
  }, [isLoggedIn, userType]);

  const loadUserData = async () => {
    await Promise.all([
      fetchData('/vendors', setVendors),
      fetchData('/services', setServices),
      fetchData('/categories', setCategories)
    ]);
    
    if (userType === 'vendor') {
      // Load vendor's bookings
      await fetchData('/bookings', setBookings);
    }
  };

  // Authentication functions
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      if (!loginForm.email || !loginForm.password) {
        setError('Please fill in all fields');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        setIsLoggedIn(true);
        setCurrentUser(data.user);
        setUserType(data.user.user_type);
        setShowLogin(false);
        setLoginForm({ email: '', password: '' });
      } else {
        setError(data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      console.log('Registration form data:', registerForm);
      
      if (!registerForm.name || !registerForm.email || !registerForm.password) {
        setError('Please fill in all required fields');
        return;
      }

      const requestData = {
        full_name: registerForm.name,
        email: registerForm.email,
        password_hash: registerForm.password,
        phone_number: registerForm.phone,
        user_type: registerForm.userType
      };
      
      console.log('Sending registration request:', requestData);
      console.log('API URL:', `${API_BASE_URL}/users`);

      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        setIsLoggedIn(true);
        setCurrentUser(data);
        setUserType(data.user_type);
        setShowLogin(false);
        setShowRegister(false);
        setRegisterForm({ 
          name: '', 
          email: '', 
          password: '', 
          phone: '', 
          userType: 'customer' 
        });
        console.log('Registration successful!');
      } else {
        console.error('Registration failed:', data);
        setError(data.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Registration failed. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserType('');
    setCurrentUser(null);
    setShowLogin(true);
    setShowRegister(false);
    setServices([]);
    setBookings([]);
  };

  // Service management functions
  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      if (!newService.title || !newService.description || !newService.price || !newService.city || !newService.category) {
        setError('Please fill in all fields');
        return;
      }

      // Get vendor ID for the current user
      const vendorResponse = await fetch(`${API_BASE_URL}/users/${currentUser._id}/vendor`);
      if (!vendorResponse.ok) {
        setError('Vendor profile not found. Please contact support.');
        return;
      }
      const vendor = await vendorResponse.json();

      const serviceData = {
        title: newService.title,
        description: newService.description,
        price: parseFloat(newService.price),
        city: newService.city,
        category_name: newService.category,
        vendor_id: vendor._id
      };
      
      const response = await fetch(`${API_BASE_URL}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setNewService({ title: '', description: '', price: '', city: '', category: '' });
        await loadUserData(); // Reload data
        setError(null);
        alert('Service created successfully!');
      } else {
        setError(data.message || 'Failed to create service');
      }
    } catch (err) {
      console.error('Service creation error:', err);
      setError('Failed to create service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookService = async (serviceId) => {
    try {
      setLoading(true);
      setError(null);
      
      // Find the service to get its price
      const service = services.find(s => s._id === serviceId);
      if (!service) {
        setError('Service not found');
        return;
      }

      const bookingData = {
        user_id: currentUser._id,
        service_id: serviceId,
        total_amount: service.price,
        service_date: new Date().toISOString(),
        service_time: '10:00 AM', // Default time
        customer_notes: `Booking for ${service.title}`
      };
      
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        await loadUserData(); // Reload data
        setError(null);
        alert('Booking created successfully!');
      } else {
        setError(data.message || 'Failed to create booking');
      }
    } catch (err) {
      console.error('Booking error:', err);
      setError('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Login/Register UI
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-blue-600">Rapture Events</h1>
            <p className="text-gray-600 mt-2">Event Vendor Marketplace</p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {showLogin && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Login</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
              <p className="text-center mt-4 text-gray-600">
                Don't have an account?{' '}
                <button
                  onClick={() => { setShowLogin(false); setShowRegister(true); }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Register here
                </button>
              </p>
            </div>
          )}

          {showRegister && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Register</h2>
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={registerForm.name}
                    onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({...registerForm, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your phone number"
                  />
                </div>
                
                {/* --- REPLACED DROPDOWN --- */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center">
                      <input
                        id="type-customer"
                        name="accountType"
                        type="radio"
                        value="customer"
                        checked={registerForm.userType === 'customer'}
                        onChange={(e) => setRegisterForm({...registerForm, userType: e.target.value})}
                        className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                      />
                      <label htmlFor="type-customer" className="ml-2 block text-sm text-gray-900">
                        Customer
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="type-vendor"
                        name="accountType"
                        type="radio"
                        value="vendor"
                        checked={registerForm.userType === 'vendor'}
                        onChange={(e) => setRegisterForm({...registerForm, userType: e.target.value})}
                        className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                      />
                      <label htmlFor="type-vendor" className="ml-2 block text-sm text-gray-900">
                        Vendor
                      </label>
                    </div>
                  </div>
                </div>
                {/* --- END REPLACEMENT --- */}
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating account...' : 'Register'}
                </button>
              </form>
              <p className="text-center mt-4 text-gray-600">
                Already have an account?{' '}
                <button
                  onClick={() => { setShowLogin(true); setShowRegister(false); }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Login here
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main application UI
  return (
    <div className="min-h-screen bg-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-blue-600">Rapture Events</h1>
              <p className="text-sm text-gray-600">
                Welcome, {currentUser?.full_name} ({userType})
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mx-4 mt-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 mx-4 mt-4 rounded-lg">
          Loading...
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userType === 'customer' ? (
          <CustomerDashboard 
            services={services} 
            onBookService={handleBookService}
            loading={loading}
          />
        ) : (
          <VendorDashboard 
            services={services}
            bookings={bookings}
            onCreateService={handleCreateService}
            newService={newService}
            setNewService={setNewService}
            loading={loading}
          />
        )}
      </main>
    </div>
  );
}

// Customer Dashboard Component
function CustomerDashboard({ services, onBookService, loading }) {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-8">Available Services</h2>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="text-blue-600">Loading services...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div key={service._id || service.service_id} className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h3>
              <p className="text-gray-600 mb-4">{service.description}</p>
              <div className="flex justify-between items-center mb-4">
                <span className="text-2xl font-bold text-blue-600">${service.price}</span>
                <span className="text-sm text-gray-500">{service.city}</span>
              </div>
              <button
                onClick={() => onBookService(service._id || service.service_id)}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              >
                Book Service
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Vendor Dashboard Component
function VendorDashboard({ services, bookings, onCreateService, newService, setNewService, loading }) {
  const [showCreateForm, setShowCreateForm] = useState(false);

  return (
    <div className="space-y-8">
      {/* Create Service Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">My Services</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {showCreateForm ? 'Cancel' : 'Add New Service'}
          </button>
        </div>

        {showCreateForm && (
          <form onSubmit={onCreateService} className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Title
                </label>
                <input
                  type="text"
                  value={newService.title}
                  onChange={(e) => setNewService({...newService, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter service title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price
                </label>
                <input
                  type="number"
                  value={newService.price}
                  onChange={(e) => setNewService({...newService, price: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter price"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={newService.description}
                onChange={(e) => setNewService({...newService, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
                placeholder="Enter service description"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={newService.city}
                  onChange={(e) => setNewService({...newService, city: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter city"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={newService.category}
                  onChange={(e) => setNewService({...newService, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter category"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Service
            </button>
          </form>
        )}

        {/* Services List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <div key={service._id || service.service_id} className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-800">{service.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{service.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-blue-600">${service.price}</span>
                <span className="text-sm text-gray-500">{service.city}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bookings Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Bookings</h2>
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.slice(0, 5).map((booking) => (
              <div key={booking._id || booking.booking_id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {booking.event_name || 'Event Booking'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Amount: ${booking.total_amount}
                    </p>
                    <p className="text-sm text-gray-500">
                      Date: {new Date(booking.service_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No bookings yet</p>
        )}
      </div>
    </div>
  );
}