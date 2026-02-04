import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting to seed destinations...')

  const destinations = [
    {
      name: 'Angkor Wat',
      description: 'The magnificent temple complex of Angkor Wat is the crown jewel of Cambodia. Built in the 12th century, this UNESCO World Heritage site is the largest religious monument in the world. Watch the sunrise over the ancient temples and explore the intricate carvings and galleries.',
      location: 'Siem Reap',
      image: '/angkor-wat-sunrise-temple.jpg',
      rating: 4.9,
      price: 150.00,
      category: 'Cultural'
    },
    {
      name: 'Phnom Penh',
      description: 'Cambodia\'s vibrant capital city blends colonial charm with modern energy. Explore the Royal Palace, visit the sobering Tuol Sleng Genocide Museum, and enjoy the bustling riverside promenade. Experience the city\'s growing food scene and nightlife.',
      location: 'Phnom Penh',
      image: '/phnom-penh-royal-palace.png',
      rating: 4.5,
      price: 120.00,
      category: 'City'
    },
    {
      name: 'Sihanoukville Beaches',
      description: 'Discover pristine white sand beaches and crystal-clear waters along Cambodia\'s southern coast. Perfect for swimming, snorkeling, and relaxation. Enjoy fresh seafood at beachfront restaurants and stunning sunsets over the Gulf of Thailand.',
      location: 'Sihanoukville',
      image: '/sihanoukville-beach-cambodia.png',
      rating: 4.3,
      price: 80.00,
      category: 'Beach'
    },
    {
      name: 'Battambang Countryside',
      description: 'Experience rural Cambodia in the charming town of Battambang. Ride the famous bamboo train, explore ancient temples, visit local villages, and witness traditional arts. The surrounding countryside offers stunning rice paddies and friendly locals.',
      location: 'Battambang',
      image: '/battambang-cambodia-countryside.jpg',
      rating: 4.6,
      price: 90.00,
      category: 'Adventure'
    },
    {
      name: 'Tonle Sap Lake',
      description: 'Visit Southeast Asia\'s largest freshwater lake and explore the fascinating floating villages. Meet local families who live on the water, learn about their unique way of life, and witness the incredible biodiversity of this UNESCO Biosphere Reserve.',
      location: 'Siem Reap',
      image: '/tonle-sap-floating-village-cambodia.jpg',
      rating: 4.4,
      price: 70.00,
      category: 'Nature'
    },
    {
      name: 'Koh Rong Island',
      description: 'Escape to this tropical paradise with pristine beaches, bioluminescent plankton, and crystal-clear waters. Perfect for diving, snorkeling, kayaking, and beach relaxation. Experience untouched nature and stunning sunsets in this island getaway.',
      location: 'Koh Rong',
      image: '/koh-rong-beach-cambodia-tropical.jpg',
      rating: 4.7,
      price: 200.00,
      category: 'Beach'
    },
    {
      name: 'Mekong River Cruise',
      description: 'Journey along the mighty Mekong River and experience life along Cambodia\'s lifeline. Watch dolphins, visit floating markets, explore riverside villages, and enjoy stunning sunsets. A peaceful way to see rural Cambodia.',
      location: 'Kratie',
      image: '/mekong-river-sunset-cruise-cambodia.jpg',
      rating: 4.5,
      price: 110.00,
      category: 'Adventure'
    },
    {
      name: 'Khmer Cultural Experience',
      description: 'Immerse yourself in Khmer culture through traditional dance performances, cooking classes, and visits to local artisan workshops. Learn about Cambodia\'s rich heritage, sample authentic cuisine, and take home handmade souvenirs.',
      location: 'Siem Reap',
      image: '/cambodian-culture-traditional-dance.jpg',
      rating: 4.8,
      price: 95.00,
      category: 'Cultural'
    },
    {
      name: 'Angkor Temple Circuit',
      description: 'Explore the vast Angkor Archaeological Park beyond Angkor Wat. Visit the enigmatic faces of Bayon, the jungle-covered Ta Prohm, and many other ancient temples. A comprehensive journey through Khmer civilization.',
      location: 'Siem Reap',
      image: '/angkor-temple-cambodia-ancient.jpg',
      rating: 4.9,
      price: 180.00,
      category: 'Cultural'
    },
    {
      name: 'Cambodian Cooking Class',
      description: 'Learn to cook authentic Khmer cuisine in this hands-on cooking class. Visit local markets, discover exotic ingredients, and master traditional recipes like Fish Amok and Beef Lok Lak. Take home new culinary skills.',
      location: 'Siem Reap',
      image: '/khmer-cooking-class-cambodia.jpg',
      rating: 4.7,
      price: 65.00,
      category: 'Cultural'
    },
    {
      name: 'Tropical Paradise Beaches',
      description: 'Discover hidden beaches and secluded coves along Cambodia\'s stunning coastline. Enjoy water sports, beach parties, and island hopping. Perfect for both adventure seekers and those looking for peaceful relaxation.',
      location: 'Sihanoukville',
      image: '/cambodia-beach-tropical-paradise.jpg',
      rating: 4.5,
      price: 140.00,
      category: 'Beach'
    },
    {
      name: 'Tuk-Tuk Temple Tour',
      description: 'Experience the temples of Angkor in the most authentic way - by tuk-tuk! Your friendly driver will take you to both famous sites and hidden gems, providing local insights and photo opportunities along the way.',
      location: 'Siem Reap',
      image: '/tuk-tuk-cambodia-temple-tour.jpg',
      rating: 4.6,
      price: 55.00,
      category: 'Adventure'
    }
  ]

  for (const destination of destinations) {
    try {
      await prisma.destinations.create({
        data: destination
      })
      console.log(`✓ Created destinations: ${destination.name}`)
    } catch (error) {
      console.error(`✗ Failed to create ${destination.name}:`, error)
    }
  }

  console.log('\n✅ Destination seeding completed!')
  
  // Display summary
  const count = await prisma.destinations.count()
  console.log(`Total destinations in database: ${count}`)
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
