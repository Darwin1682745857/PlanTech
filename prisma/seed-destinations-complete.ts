import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌍 Starting destination seeding with complete data...')

  // Sample destinations with complete Google Maps integration
  const destinations = [
    {
      name: 'Angkor Wat',
      slug: 'angkor-wat',
      description:
        '<p>Angkor Wat is a temple complex in Cambodia and one of the largest religious monuments in the world. Originally constructed as a Hindu temple dedicated to Vishnu for the Khmer Empire, it was gradually transformed into a Buddhist temple towards the end of the 12th century.</p><p>The temple is at the top of the high classical style of Khmer architecture. It has become a symbol of Cambodia, appearing on its national flag, and is the country\'s prime attraction for visitors. The temple reflects the high point of Khmer architecture and is a source of great national pride.</p>',
      location: 'Siem Reap',
      category: 'temple',
      price: 37.0,
      rating: 4.9,
      image: 'https://placehold.co/600x400',
      images: [
        'https://images.unsplash.com/photo-1548048026-5a1a941d93d3?w=1200',
        'https://images.unsplash.com/photo-1601108554321-42c7ed3e4dc3?w=1200',
        'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200',
      ],
      latitude: 13.4125,
      longitude: 103.867,
      googleMapsUrl: 'https://maps.app.goo.gl/3M9kLjZPekubKLz67',
      bestTime: 'November to March',
      featured: true,
    },
    {
      name: 'Bayon Temple',
      slug: 'bayon-temple',
      description:
        '<p>The Bayon is a richly decorated Khmer temple at Angkor in Cambodia. Built in the late 12th or early 13th century as the state temple of King Jayavarman VII, the Bayon stands at the centre of Angkor Thom.</p><p>Famous for its giant smiling stone faces, the temple features 216 serene stone faces on its towers. The temple is known for its beautiful bas-reliefs depicting scenes of daily life and historical events.</p>',
      location: 'Siem Reap',
      category: 'temple',
      price: 37.0,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1585870207044-c93c19b9c046?w=800',
      images: [
        'https://images.unsplash.com/photo-1585870207044-c93c19b9c046?w=1200',
        'https://images.unsplash.com/photo-1601979271930-6c4a1f6e2bf8?w=1200',
      ],
      latitude: 13.4412,
      longitude: 103.8586,
      googleMapsUrl: 'https://maps.app.goo.gl/XkEt8VyZ4hqZKQxM6',
      bestTime: 'November to February',
      featured: true,
    },
    {
      name: 'Royal Palace Phnom Penh',
      slug: 'royal-palace-phnom-penh',
      description:
        '<p>The Royal Palace of Cambodia is a complex of buildings which serves as the royal residence of the King of Cambodia. Its full name in Khmer is the Preah Barom Reachea Veang Chaktomuk Serey Mongkol.</p><p>The palace was constructed between 1866 and 1870 and features stunning examples of Khmer architecture. The Silver Pagoda within the palace grounds houses the Emerald Buddha and features a floor made of more than 5,000 silver tiles.</p>',
      location: 'Phnom Penh',
      category: 'palace',
      price: 10.0,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1584646098378-0874589d76b1?w=800',
      images: [
        'https://images.unsplash.com/photo-1584646098378-0874589d76b1?w=1200',
        'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200',
      ],
      latitude: 11.5624,
      longitude: 104.9280,
      googleMapsUrl: 'https://maps.app.goo.gl/w8LmxN7vP9QaT8QR7',
      bestTime: 'November to March',
      featured: true,
    },
    {
      name: 'Koh Rong Island',
      slug: 'koh-rong-island',
      description:
        '<p>Koh Rong is an island off the coast of Sihanoukville, Cambodia. Along the southwest coast, Coconut Beach has resorts and beachside bars.</p><p>Inland, jungle trails weave among the trees. The island offers pristine beaches, crystal-clear waters, and a laid-back atmosphere perfect for relaxation and water sports.</p>',
      location: 'Sihanoukville',
      category: 'beach',
      price: 50.0,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
      images: [
        'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200',
        'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?w=1200',
      ],
      latitude: 10.6978,
      longitude: 103.3063,
      googleMapsUrl: 'https://maps.app.goo.gl/Jw7kYnUqPZKz8NJN7',
      bestTime: 'November to May',
      featured: true,
    },
    {
      name: 'Tonle Sap Lake',
      slug: 'tonle-sap-lake',
      description:
        '<p>Tonlé Sap is a lake in the northwest of Cambodia. It is the largest freshwater lake in Southeast Asia and is an ecological hot spot that was designated as a UNESCO biosphere in 1997.</p><p>The lake is home to numerous floating villages and supports a diverse ecosystem. Visitors can experience unique floating markets and witness traditional fishing practices that have been passed down through generations.</p>',
      location: 'Siem Reap',
      category: 'nature',
      price: 25.0,
      rating: 4.6,
      image: 'https://placehold.co/600x400',
      images: [
        'https://placehold.co/600x400',
      ],
      latitude: 12.8794,
      longitude: 104.1075,
      googleMapsUrl: 'https://maps.app.goo.gl/5pYxqBvhPD3kTdkX8',
      bestTime: 'December to May',
      featured: false,
    },
    {
      name: 'Preah Vihear Temple',
      slug: 'preah-vihear-temple',
      description:
        'Preah Vihear Temple is an ancient Hindu temple built during the period of the Khmer Empire, situated atop a 525-metre cliff in the Dângrêk Mountains. It has the most spectacular setting of all the temples built during the six-centuries-long Khmer Empire.',
      location: 'Preah Vihear',
      category: 'temple',
      price: 10.0,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=800',
      images: [
        'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=1200',
      ],
      latitude: 14.3933,
      longitude: 104.6767,
      googleMapsUrl: 'https://maps.app.goo.gl/6sZQ9rKpNF8zqxhM6',
      bestTime: 'November to March',
      featured: false,
    },
    {
      name: 'Kep Beach',
      slug: 'kep-beach',
      description:
        'Kep is a small coastal town in southern Cambodia known for its beaches, national park and seafood. The town is famous for its crab market and the beautiful Kep National Park offers jungle trails and ocean views.',
      location: 'Kep',
      category: 'beach',
      price: 15.0,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      images: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
      ],
      latitude: 10.4833,
      longitude: 104.3000,
      googleMapsUrl: 'https://maps.app.goo.gl/4y8fNwxH2vPnJxZU9',
      bestTime: 'November to April',
      featured: false,
    },
    {
      name: 'Banteay Srei',
      slug: 'banteay-srei',
      description:
        'Banteay Srei is a 10th-century Cambodian temple dedicated to the Hindu god Shiva. Located in the area of Angkor, it is renowned for its intricate decorative wall carvings and pink sandstone construction.',
      location: 'Siem Reap',
      category: 'temple',
      price: 37.0,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1604003290878-d3029d726337?w=800',
      images: [
        'https://images.unsplash.com/photo-1604003290878-d3029d726337?w=1200',
      ],
      latitude: 13.6075,
      longitude: 103.9644,
      googleMapsUrl: 'https://maps.app.goo.gl/3B9xKpZQTF5kXqZW9',
      bestTime: 'November to February',
      featured: false,
    },
  ]

  for (const destination of destinations) {
    try {
      const created = await prisma.destinations.upsert({
        where: { slug: destination.slug },
        update: destination,
        create: destination,
      })
      console.log(`✅ Created/Updated destinations: ${created.name}`)
    } catch (error) {
      console.error(`❌ Error creating destination ${destination.name}:`, error)
    }
  }

  console.log('✨ Destination seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
