import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding tours...')

  // First, get destination IDs (assuming destinations are already seeded)
  const destinations = await prisma.destinations.findMany({
    take: 10
  })

  if (destinations.length === 0) {
    console.error('❌ No destinations found. Please run seed-destinations first.')
    return
  }

  const tours = [
    {
      title: 'Angkor Wat Sunrise Tour',
      description: 'Experience the breathtaking sunrise at Angkor Wat, one of the world\'s most iconic temples. Explore the ancient Khmer empire\'s architectural masterpiece with an expert guide.\n\nThis comprehensive tour includes:\n• Pre-dawn departure to catch the magical sunrise\n• Guided exploration of Angkor Wat\'s intricate galleries and towers\n• Learn about the history, architecture, and religious significance\n• Professional photography opportunities at the best vantage points\n• Visit to the central towers with stunning panoramic views\n• Traditional Khmer breakfast included\n• Small group sizes for personalized experience\n\nPerfect for first-time visitors and photography enthusiasts!',
      destinationId: destinations[0].id,
      duration: '1 Day',
      price: 45.00,
      maxGroupSize: 15,
      difficulty: 'Easy',
      image: '/angkor-wat-sunrise-temple.jpg',
      featured: true,
    },
    {
      title: 'Phnom Penh City & Culture Tour',
      description: 'Discover Cambodia\'s vibrant capital city. Visit the Royal Palace, Silver Pagoda, and learn about the country\'s history at the Genocide Museum.\n\nHighlights include:\n• Royal Palace and Silver Pagoda\n• National Museum of Cambodia\n• Tuol Sleng Genocide Museum\n• Choeung Ek Killing Fields\n• Local market exploration\n• Traditional Khmer lunch\n• Air-conditioned transportation',
      destinationId: destinations[1]?.id || destinations[0].id,
      duration: '1 Day',
      price: 35.00,
      maxGroupSize: 20,
      difficulty: 'Easy',
      image: '/phnom-penh-royal-palace.png',
      featured: true,
    },
    {
      title: 'Tonle Sap Floating Village Experience',
      description: 'Explore the unique floating villages of Tonle Sap Lake. Meet local families and witness their fascinating way of life on Southeast Asia\'s largest freshwater lake.',
      destinationId: destinations[0].id,
      duration: 'Half Day',
      price: 40.00,
      maxGroupSize: 12,
      difficulty: 'Easy',
      image: '/tonle-sap-floating-village-cambodia.jpg',
      featured: false,
    },
    {
      title: 'Koh Rong Island Paradise',
      description: 'Escape to pristine beaches and crystal-clear waters. Enjoy snorkeling, swimming, and relaxing on one of Cambodia\'s most beautiful islands.',
      destinationId: destinations[2]?.id || destinations[0].id,
      duration: '2 Days',
      price: 85.00,
      maxGroupSize: 10,
      difficulty: 'Easy',
      image: '/koh-rong-beach-cambodia-tropical.jpg',
      featured: true,
    },
    {
      title: 'Battambang Countryside Adventure',
      description: 'Ride the famous bamboo train, explore ancient temples, and experience rural Cambodian life. Visit local villages and witness traditional crafts.',
      destinationId: destinations[3]?.id || destinations[0].id,
      duration: '1 Day',
      price: 50.00,
      maxGroupSize: 8,
      difficulty: 'Moderate',
      image: '/battambang-cambodia-countryside.jpg',
      featured: false,
    },
    {
      title: 'Angkor Temple Complex Full Day',
      description: 'Comprehensive tour of Angkor\'s greatest temples including Angkor Wat, Bayon, Ta Prohm, and Banteay Srei. Perfect for first-time visitors.',
      destinationId: destinations[0].id,
      duration: '1 Day',
      price: 60.00,
      maxGroupSize: 15,
      difficulty: 'Moderate',
      image: '/angkor-temple-cambodia-ancient.jpg',
      featured: true,
    },
    {
      title: 'Mekong River Cruise & Dolphin Watching',
      description: 'Cruise along the mighty Mekong River to spot rare Irrawaddy dolphins. Enjoy scenic views and visit riverside villages along the way.',
      destinationId: destinations[4]?.id || destinations[0].id,
      duration: 'Half Day',
      price: 55.00,
      maxGroupSize: 12,
      difficulty: 'Easy',
      image: '/mekong-river-sunset-cruise-cambodia.jpg',
      featured: false,
    },
    {
      title: 'Cardamom Mountains Trekking',
      description: 'Adventure through Cambodia\'s largest national park. Encounter wildlife, visit waterfalls, and camp in the jungle with experienced guides.',
      destinationId: destinations[5]?.id || destinations[0].id,
      duration: '3 Days',
      price: 180.00,
      maxGroupSize: 8,
      difficulty: 'Challenging',
      image: '/cambodia-beach-tropical-paradise.jpg',
      featured: false,
    },
    {
      title: 'Siem Reap Food & Market Tour',
      description: 'Taste your way through Siem Reap\'s best street food and markets. Sample authentic Khmer dishes and learn about local ingredients.',
      destinationId: destinations[0].id,
      duration: 'Half Day',
      price: 30.00,
      maxGroupSize: 10,
      difficulty: 'Easy',
      image: '/cambodian-food-amok-cuisine.jpg',
      featured: false,
    },
    {
      title: 'Kampot Pepper Farm & Bokor Mountain',
      description: 'Visit famous pepper plantations and explore the abandoned French hill station on Bokor Mountain. Includes lunch with local pepper-infused dishes.',
      destinationId: destinations[6]?.id || destinations[0].id,
      duration: '1 Day',
      price: 65.00,
      maxGroupSize: 12,
      difficulty: 'Moderate',
      image: '/sihanoukville-beach-cambodia.png',
      featured: false,
    },
  ]

  for (const tour of tours) {
    const existingTour = await prisma.tours.findFirst({
      where: { title: tour.title }
    })

    if (!existingTour) {
      await prisma.tours.create({
        data: {
          ...tour,
          updatedAt: new Date(),
        }
      })
      console.log(`✅ Created tours: ${tour.title}`)
    } else {
      console.log(`⏭️  Tour already exists: ${tour.title}`)
    }
  }

  console.log('✅ Tours seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding tours:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
