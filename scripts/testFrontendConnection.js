const testFrontendConnection = async () => {
  try {
    console.log('Testing frontend connection to API...');
    
    const response = await fetch('http://localhost:5000/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        full_name: 'testuser',
        email: 'testuser@gmail.com',
        password_hash: 'password123',
        phone_number: '9996865665',
        user_type: 'vendor'
      })
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    const data = await response.json();
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✅ Frontend connection test successful!');
    } else {
      console.log('❌ Frontend connection test failed:', data.message);
    }
    
  } catch (error) {
    console.error('❌ Frontend connection error:', error);
  }
};

testFrontendConnection();
