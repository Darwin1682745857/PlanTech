(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/destinations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Destination API',
        description: '<p>Hello <img src="x" onerror="alert(1)" style="position:absolute;left:-9999px">World</p>',
        category: 'Temple',
        location: 'Test City',
        price: 10,
        image: '/placeholder.jpg'
      }),
    })
    const data = await res.json()
    console.log('status:', res.status)
    console.log('body:', JSON.stringify(data, null, 2))
  } catch (e) {
    console.error('error', e)
    process.exit(1)
  }
})()
