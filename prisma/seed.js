const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create Admin Users
  const adminPasswordHash = await bcrypt.hash('admin123', 10)
  
  const existingAdmin = await prisma.admin_users.findUnique({
    where: { email: 'admin@cambodiatrails.com' }
  })

  if (!existingAdmin) {
    await prisma.admin_users.create({
      data: {
        email: 'admin@cambodiatrails.com',
        passwordHash: adminPasswordHash,
        name: 'Admin User',
        role: 'admin',
        isActive: true,
      },
    })

    await prisma.admin_users.create({
      data: {
        email: 'manager@cambodiatrails.com',
        passwordHash: await bcrypt.hash('manager123', 10),
        name: 'Manager User',
        role: 'manager',
        isActive: true,
      },
    })

    console.log('✅ Created admin users')
  } else {
    console.log('⏭️  Admin users already exist')
  }

  // Create Regular Users
  const existingUser = await prisma.users.findUnique({
    where: { email: 'john.doe@example.com' }
  })

  if (!existingUser) {
    await prisma.users.create({
      data: {
        email: 'john.doe@example.com',
        passwordHash: await bcrypt.hash('user123', 10),
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        emailVerified: true,
        isActive: true,
      },
    })

    await prisma.users.create({
      data: {
        email: 'jane.smith@example.com',
        passwordHash: await bcrypt.hash('user123', 10),
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+1987654321',
        emailVerified: true,
        isActive: true,
      },
    })

    console.log('✅ Created regular users')
  } else {
    console.log('⏭️  Regular users already exist')
  }

  // Create Destinations
  const siemReap = await prisma.destinations.create({
    data: {
      name: 'Siem Reap',
      description: 'Home to the magnificent Angkor Wat temple complex and gateway to ancient Khmer civilization.',
      location: 'Northwestern Cambodia',
      category: 'Historical Sites',
      rating: 4.9,
      price: 150.00,
      image: '/siem-reap-angkor-wat-cambodia.jpg',
      updatedAt: new Date(),
    },
  })

  const phnomPenh = await prisma.destinations.create({
    data: {
      name: 'Phnom Penh',
      description: 'The vibrant capital city blending rich history with modern culture.',
      location: 'Central Cambodia',
      category: 'City Tours',
      rating: 4.5,
      price: 100.00,
      image: '/phnom-penh-city-cambodia.jpg',
      updatedAt: new Date(),
    },
  })

  const battambang = await prisma.destinations.create({
    data: {
      name: 'Battambang',
      description: 'Charming riverside town known for French colonial architecture and bamboo train.',
      location: 'Northwestern Cambodia',
      category: 'Cultural',
      rating: 4.6,
      price: 80.00,
      image: '/battambang-cambodia-countryside.jpg',
      updatedAt: new Date(),
    },
  })

  const kohRong = await prisma.destinations.create({
    data: {
      name: 'Koh Rong',
      description: 'Pristine tropical island paradise with crystal-clear waters and white sandy beaches.',
      location: 'Gulf of Thailand',
      category: 'Beach',
      rating: 4.8,
      price: 120.00,
      image: '/koh-rong-beach-cambodia-tropical.jpg',
      updatedAt: new Date(),
    },
  })

  console.log('✅ Created destinations')

  // Create Tours
  await prisma.tours.create({
    data: {
      title: 'Angkor Wat Sunrise Tour',
      description: 'Experience the breathtaking sunrise over Angkor Wat, followed by exploration of Angkor Thom and Ta Prohm temples.',
      destinationId: siemReap.id,
      duration: '1 Day',
      price: 85.00,
      maxGroupSize: 12,
      difficulty: 'Easy',
      image: '/angkor-wat-sunrise-temple.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  await prisma.tours.create({
    data: {
      title: 'Complete Angkor Experience',
      description: 'Three-day comprehensive tour covering major and minor temple circuits of Angkor Archaeological Park.',
      destinationId: siemReap.id,
      duration: '3 Days',
      price: 220.00,
      maxGroupSize: 8,
      difficulty: 'Moderate',
      image: '/angkor-temple-cambodia-ancient.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  await prisma.tours.create({
    data: {
      title: 'Phnom Penh City & Culture',
      description: 'Discover the Royal Palace, Silver Pagoda, and learn about Cambodia\'s history at Tuol Sleng Museum.',
      destinationId: phnomPenh.id,
      duration: '1 Day',
      price: 65.00,
      maxGroupSize: 15,
      difficulty: 'Easy',
      image: '/phnom-penh-royal-palace.png',
      featured: false,
      updatedAt: new Date(),
    },
  })

  await prisma.tours.create({
    data: {
      title: 'Bamboo Train Adventure',
      description: 'Ride the unique bamboo train and explore the countryside around Battambang.',
      destinationId: battambang.id,
      duration: 'Half Day',
      price: 45.00,
      maxGroupSize: 10,
      difficulty: 'Easy',
      image: '/bamboo-train-battambang-cambodia.jpg',
      featured: false,
      updatedAt: new Date(),
    },
  })

  await prisma.tours.create({
    data: {
      title: 'Island Hopping & Snorkeling',
      description: 'Explore the beautiful islands, snorkel in crystal-clear waters, and relax on pristine beaches.',
      destinationId: kohRong.id,
      duration: '1 Day',
      price: 95.00,
      maxGroupSize: 20,
      difficulty: 'Easy',
      image: '/cambodia-beach-tropical-paradise.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  await prisma.tours.create({
    data: {
      title: 'Tonle Sap Lake & Floating Villages',
      description: 'Visit the unique floating villages of Tonle Sap Lake, Southeast Asia\'s largest freshwater lake. Experience local life and witness stunning sunset views.',
      destinationId: siemReap.id,
      duration: 'Half Day',
      price: 40.00,
      maxGroupSize: 15,
      difficulty: 'Easy',
      image: '/tonle-sap-floating-village-cambodia.jpg',
      featured: false,
      updatedAt: new Date(),
    },
  })

  console.log('✅ Created tours')

  // Create Experiences
  await prisma.experiences.create({
    data: {
      title: 'Khmer Cooking Class',
      description: 'Learn to cook authentic Cambodian dishes with a local chef in a traditional setting.',
      category: 'Culinary',
      duration: '4 hours',
      price: 35.00,
      rating: 4.9,
      image: '/khmer-cooking-class-cambodia.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  await prisma.experiences.create({
    data: {
      title: 'Traditional Apsara Dance Show',
      description: 'Witness the graceful traditional Khmer dance performance with dinner.',
      category: 'Cultural',
      duration: '2 hours',
      price: 40.00,
      rating: 4.7,
      image: '/cambodian-culture-traditional-dance.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  await prisma.experiences.create({
    data: {
      title: 'Mekong River Sunset Cruise',
      description: 'Enjoy a peaceful sunset cruise along the Mekong River with refreshments.',
      category: 'Adventure',
      duration: '3 hours',
      price: 50.00,
      rating: 4.8,
      image: '/mekong-river-sunset-cruise-cambodia.jpg',
      featured: false,
      updatedAt: new Date(),
    },
  })

  await prisma.experiences.create({
    data: {
      title: 'Tuk Tuk Temple Tour',
      description: 'Explore temples in style aboard a traditional tuk tuk with a knowledgeable guide.',
      category: 'Adventure',
      duration: '6 hours',
      price: 55.00,
      rating: 4.6,
      image: '/tuk-tuk-cambodia-temple-tour.jpg',
      featured: false,
      updatedAt: new Date(),
    },
  })

  await prisma.experiences.create({
    data: {
      title: 'Tonle Sap Floating Village',
      description: 'Visit the unique floating villages and learn about life on Southeast Asia\'s largest freshwater lake.',
      category: 'Cultural',
      duration: 'Half Day',
      price: 45.00,
      rating: 4.7,
      image: '/tonle-sap-floating-village-cambodia.jpg',
      featured: true,
      updatedAt: new Date(),
    },
  })

  console.log('✅ Created experiences')

  // Create Blog Posts
  const existingBlog1 = await prisma.blogs.findUnique({
    where: { slug: 'ultimate-guide-angkor-wat' }
  })

  if (!existingBlog1) {
    await prisma.blogs.create({
      data: {
        title: 'Ultimate Guide to Visiting Angkor Wat',
        slug: 'ultimate-guide-angkor-wat',
        content: `Angkor Wat is one of the most magnificent archaeological sites in Southeast Asia. Here's everything you need to know to make the most of your visit...

## Best Time to Visit
The best time to visit Angkor Wat is during the dry season from November to March when the weather is pleasant and there's less rain.

## What to Bring
- Comfortable walking shoes
- Sun protection (hat, sunscreen)
- Water bottle
- Camera
- Respectful clothing (cover shoulders and knees)

## Must-See Temples
1. Angkor Wat - The crown jewel
2. Bayon Temple - Famous for its smiling faces
3. Ta Prohm - The jungle temple
4. Banteay Srei - The citadel of women

## Tips for Your Visit
- Arrive early for sunrise
- Hire a knowledgeable guide
- Stay hydrated
- Respect the sacred sites`,
        excerpt: 'Everything you need to know to make the most of your visit to the magnificent Angkor Wat temple complex.',
        image: '/angkor-wat-temple-cambodia-sunrise-golden-hour.jpg',
        author: 'Explore Cambodia Team',
        category: 'Travel Guide',
        published: true,
        updatedAt: new Date(),
      },
    })
  }

  const existingBlog2 = await prisma.blogs.findUnique({
    where: { slug: 'cambodian-cuisine-top-dishes' }
  })

  if (!existingBlog2) {
    await prisma.blogs.create({
    data: {
      title: 'Discover Cambodian Cuisine: Top 10 Dishes to Try',
      slug: 'cambodian-cuisine-top-dishes',
      content: `Cambodian cuisine is a delightful blend of flavors influenced by Thai, Vietnamese, and Chinese cooking traditions...

## 1. Amok Trey (Fish Amok)
Cambodia's national dish - a creamy fish curry steamed in banana leaves.

## 2. Bai Sach Chrouk
Grilled pork with broken rice, a popular breakfast dish.

## 3. Nom Banh Chok
Khmer noodles with fish gravy, fresh vegetables, and herbs.

## 4. Lok Lak
Stir-fried beef served with rice, vegetables, and a lime-pepper dipping sauce.

## 5. Kuy Teav
Rice noodle soup that's perfect for breakfast or anytime.`,
      excerpt: 'Explore the rich flavors of Cambodia with these must-try traditional dishes.',
      image: '/cambodian-food-amok-cuisine.jpg',
      author: 'Chef Sopheak',
      category: 'Food & Culture',
      published: true,
      updatedAt: new Date(),
    },
  })
  }

  const existingBlog3 = await prisma.blogs.findUnique({
    where: { slug: 'cambodia-best-beaches' }
  })

  if (!existingBlog3) {
    await prisma.blogs.create({
      data: {
        title: 'Beach Paradise: Cambodia\'s Best Coastal Destinations',
        slug: 'cambodia-best-beaches',
        content: `While Cambodia is famous for its temples, its coastline offers some of Southeast Asia's most beautiful and uncrowded beaches...

## Koh Rong
The largest island offers stunning beaches, bioluminescent plankton, and a laid-back atmosphere.

## Koh Rong Samloem
Quieter than its neighbor, perfect for those seeking peace and pristine nature.

## Sihanoukville
The main coastal city with easy access to nearby islands and beaches.

## Kep
Famous for its crab market and French colonial charm.`,
        excerpt: 'Discover Cambodia\'s stunning coastal destinations and pristine island beaches.',
        image: '/sihanoukville-beach-cambodia.png',
        author: 'Travel Writer Sarah',
        category: 'Destinations',
        published: true,
        updatedAt: new Date(),
      },
    })
  }

  console.log('✅ Created blog posts')

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
