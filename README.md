# Rapture Events - Event Vendor Marketplace

A comprehensive DBMS course project featuring an event vendor marketplace system built with MongoDB, Express.js, and React. This project demonstrates database relationships, complex queries, and full-stack development.

## 🎯 Project Overview

Rapture Events is a marketplace platform where:
- **Users** can browse and book event services
- **Vendors** can list their services and manage bookings
- **System** provides intelligent matching and booking management

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- **Database**: MongoDB with Mongoose ODM
- **API**: RESTful API with Express.js
- **Authentication**: JWT-based (ready for implementation)
- **Validation**: Express-validator for input validation

### Frontend (React)
- **Framework**: React 18 with functional components
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState, useEffect)
- **API Integration**: Fetch API for backend communication

## 📊 Database Schema

### Collections (MongoDB)

#### 1. Users Collection
```javascript
{
  _id: ObjectId,
  full_name: String,
  email: String (unique),
  password_hash: String,
  phone_number: String,
  created_at: Date
}
```

#### 2. Vendors Collection
```javascript
{
  _id: ObjectId,
  vendor_name: String,
  contact_email: String (unique),
  business_address: String,
  phone_number: String,
  description: String,
  rating: Number,
  total_reviews: Number,
  created_at: Date
}
```

#### 3. Categories Collection
```javascript
{
  _id: ObjectId,
  category_name: String (unique),
  description: String,
  icon: String,
  created_at: Date
}
```

#### 4. Services Collection
```javascript
{
  _id: ObjectId,
  vendor_id: ObjectId (ref: Vendors),
  category_id: ObjectId (ref: Categories),
  title: String,
  description: String,
  price: Number,
  city: String,
  images: [String],
  availability: String,
  rating: Number,
  total_bookings: Number,
  created_at: Date
}
```

#### 5. Events Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref: Users),
  event_name: String,
  event_date: Date,
  event_location: String,
  event_type: String,
  guest_count: Number,
  budget: Number,
  description: String,
  status: String,
  created_at: Date
}
```

#### 6. Bookings Collection
```javascript
{
  _id: ObjectId,
  event_id: ObjectId (ref: Events),
  service_id: ObjectId (ref: Services),
  booking_date: Date,
  status: String,
  total_amount: Number,
  payment_status: String,
  special_requirements: String,
  vendor_notes: String,
  customer_notes: String,
  service_date: Date,
  service_time: String,
  created_at: Date
}
```

## 🔗 Database Relationships

### Foreign Key Relationships
1. **Services** → **Vendors** (vendor_id)
2. **Services** → **Categories** (category_id)
3. **Events** → **Users** (user_id)
4. **Bookings** → **Events** (event_id)
5. **Bookings** → **Services** (service_id)

### Complex Queries Demonstrated
- **JOIN Operations**: Bookings with populated user, event, service, and vendor data
- **Aggregation**: Top vendors by booking count and revenue
- **Filtering**: Services by category, city, price range
- **Statistics**: Dashboard metrics and analytics

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd rapture-events
```

2. **Install backend dependencies**
```bash
npm install
```

3. **Install frontend dependencies**
```bash
cd client
npm install
cd ..
```

4. **Set up environment variables**
Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/rapture_events
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

5. **Start MongoDB**
Make sure MongoDB is running on your system:
```bash
mongod
```

6. **Seed the database**
```bash
npm run seed
```

7. **Start the backend server**
```bash
npm run server
```

8. **Start the frontend (in a new terminal)**
```bash
npm run client
```

## 📡 API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Vendors
- `GET /api/vendors` - Get all vendors
- `GET /api/vendors/:id` - Get vendor by ID
- `POST /api/vendors` - Create new vendor
- `PUT /api/vendors/:id` - Update vendor
- `DELETE /api/vendors/:id` - Delete vendor

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Services
- `GET /api/services` - Get all services (with filtering)
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create new service
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Bookings
- `GET /api/bookings` - Get all bookings (with populated data)
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/bookings-with-details` - Get bookings with full details
- `GET /api/dashboard/services-with-details` - Get services with vendor/category details
- `GET /api/dashboard/top-vendors` - Get top vendors by bookings
- `GET /api/dashboard/category-stats` - Get statistics by category
- `GET /api/dashboard/recent-activity` - Get recent activity

## 🎨 Frontend Features

### Dashboard Tabs
1. **Bookings Tab**: Shows complex JOIN operations across multiple collections
2. **Users Tab**: Displays all registered users
3. **Vendors Tab**: Shows vendor information and ratings
4. **Services Tab**: Lists services with vendor and category relationships

### Interactive Features
- **Real-time Data**: Fetches live data from MongoDB
- **Search & Filter**: Service filtering by city, price, category
- **Booking Form**: Interactive booking request form
- **Error Handling**: User-friendly error messages
- **Loading States**: Visual feedback during API calls

## 📈 DBMS Concepts Demonstrated

### 1. Database Design
- **Normalization**: Proper table structure with foreign keys
- **Indexing**: Performance optimization with MongoDB indexes
- **Data Types**: Appropriate data types for each field
- **Constraints**: Unique constraints and validation

### 2. Relationships
- **One-to-Many**: User → Events, Vendor → Services
- **Many-to-Many**: Events ↔ Services (through Bookings)
- **Referential Integrity**: Foreign key constraints

### 3. Complex Queries
- **JOIN Operations**: Populating related documents
- **Aggregation**: Grouping and statistical analysis
- **Filtering**: Multi-criteria search and filtering
- **Sorting**: Ordering results by various criteria

### 4. Performance Optimization
- **Indexing**: Strategic index placement for query performance
- **Population**: Efficient data fetching with Mongoose populate
- **Pagination**: Ready for large dataset handling

## 🛠️ Development Features

### Code Quality
- **Validation**: Input validation with express-validator
- **Error Handling**: Comprehensive error handling
- **Logging**: Console logging for debugging
- **Modular Structure**: Organized code structure

### Security
- **Password Hashing**: bcryptjs for password security
- **Input Sanitization**: XSS protection
- **CORS**: Cross-origin resource sharing configuration
- **Environment Variables**: Secure configuration management

## 📚 Learning Outcomes

This project demonstrates:
1. **Database Design**: Proper schema design and relationships
2. **API Development**: RESTful API design and implementation
3. **Frontend Integration**: React with backend API
4. **Full-Stack Development**: End-to-end application development
5. **MongoDB Operations**: CRUD operations and complex queries
6. **Modern JavaScript**: ES6+ features and async/await
7. **Project Structure**: Professional project organization

## 🔧 Troubleshooting

### Common Issues
1. **MongoDB Connection**: Ensure MongoDB is running
2. **Port Conflicts**: Check if ports 3000 and 5000 are available
3. **Dependencies**: Run `npm install` in both root and client directories
4. **Environment Variables**: Ensure `.env` file is properly configured

### Development Tips
- Use MongoDB Compass for database visualization
- Check browser console for frontend errors
- Monitor server logs for backend issues
- Use Postman for API testing

## 📄 License

This project is created for educational purposes as part of a DBMS course project.

## 👥 Contributors

- **Student**: [Your Name]
- **Course**: Database Management Systems
- **Institution**: [Your Institution]

---

**Note**: This is a demonstration project showcasing database concepts and full-stack development. For production use, additional security measures, testing, and optimization would be required.
