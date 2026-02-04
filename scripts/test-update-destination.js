(async () => {
  try {
    const id = 8
    const res = await fetch(`http://localhost:3000/api/destinations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: '<p>Update <img src="x" onerror="alert(2)" style="position:absolute;left:-9999px">OK</p>'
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
