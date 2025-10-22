#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Rapture Events - Event Vendor Marketplace');
console.log('=====================================================\n');

// Check if Node.js is installed
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
  console.log(`✅ Node.js version: ${nodeVersion}`);
} catch (error) {
  console.error('❌ Node.js is not installed. Please install Node.js first.');
  process.exit(1);
}

// Check if MongoDB is running
try {
  execSync('mongod --version', { encoding: 'utf8' });
  console.log('✅ MongoDB is available');
} catch (error) {
  console.warn('⚠️  MongoDB might not be installed or running. Please ensure MongoDB is running.');
}

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  const envContent = `# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/rapture_events
PORT=5000

# JWT Secret (change this in production)
JWT_SECRET=your_jwt_secret_key_here

# Environment
NODE_ENV=development
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env file');
} else {
  console.log('✅ .env file already exists');
}

// Install backend dependencies
console.log('\n📦 Installing backend dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

// Install frontend dependencies
console.log('\n📦 Installing frontend dependencies...');
try {
  process.chdir('client');
  execSync('npm install', { stdio: 'inherit' });
  process.chdir('..');
  console.log('✅ Frontend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

// Create client/src directory if it doesn't exist
const clientSrcPath = path.join(__dirname, 'client', 'src');
if (!fs.existsSync(clientSrcPath)) {
  fs.mkdirSync(clientSrcPath, { recursive: true });
  console.log('✅ Created client/src directory');
}

// Create client/public directory if it doesn't exist
const clientPublicPath = path.join(__dirname, 'client', 'public');
if (!fs.existsSync(clientPublicPath)) {
  fs.mkdirSync(clientPublicPath, { recursive: true });
  console.log('✅ Created client/public directory');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running: mongod');
console.log('2. Seed the database: npm run seed');
console.log('3. Start the backend: npm run server');
console.log('4. Start the frontend: npm run client');
console.log('\n🌐 The application will be available at:');
console.log('- Frontend: http://localhost:3000');
console.log('- Backend API: http://localhost:5000');
console.log('\n📚 Check README.md for detailed documentation');
