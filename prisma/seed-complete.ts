import { PrismaClient, Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // ==================== CLEAR EXISTING DATA ====================
  console.log('🗑️  Clearing existing data...');
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS=0');
  
  const tables = [
    'activity_logs',
    'review_responses',
    'reviews',
    'loyalty_points',
    'tour_availability',
    'tour_pricing',
    'bookings',
    'booking_tours',
    'booking_experiences',
    'booking_destinations',
    'weather_info',
    'attractions',
    'tours',
    'experiences',
    'blogs',
    'promo_codes',
    'messages',
    'notifications',
    'favorites',
    'wishlist',
    'payment_methods',
    'payments',
    'gallery',
    'faqs',
    'newsletter_subscribers',
    'testimonials',
    'destinations',
    'admin_users',
    'users',
  ];

  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE \`${table}\``);
    } catch (error) {
      // Table might not exist or already empty
    }
  }
  
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS=1');

  // ==================== ADMIN USERS ====================
  console.log('\n👨‍💼 Creating Admin Users...');
  
  const adminUsers = await Promise.all([
    prisma.admin_users.create({
      data: {
        email: 'admin@cambodia-tourism.com',
        passwordHash: await hashPassword('admin123'),
        name: 'Admin User',
        role: 'admin',
        isActive: true,
        permissions: {
          users: true,
          destinations: true,
          tours: true,
          bookings: true,
          reviews: true,
          analytics: true,
        },
      },
    }),
    prisma.admin_users.create({
      data: {
        email: 'manager@cambodia-tourism.com',
        passwordHash: await hashPassword('manager123'),
        name: 'Manager',
        role: 'manager',
        isActive: true,
        permissions: {
          destinations: true,
          tours: true,
          bookings: true,
          reviews: true,
        },
      },
    }),
  ]);

  console.log(`✅ Created ${adminUsers.length} admin users`);

  // ==================== REGULAR USERS ====================
  console.log('\n👥 Creating Regular Users...');

  const users = await Promise.all([
    prisma.users.create({
      data: {
        email: 'john@example.com',
        passwordHash: await hashPassword('user123'),
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        location: 'New York, USA',
        emailVerified: true,
        isActive: true,
      },
    }),
    prisma.users.create({
      data: {
        email: 'sarah@example.com',
        passwordHash: await hashPassword('user123'),
        firstName: 'Sarah',
        lastName: 'Johnson',
        phone: '+1987654321',
        location: 'London, UK',
        emailVerified: true,
        isActive: true,
      },
    }),
    prisma.users.create({
      data: {
        email: 'michael@example.com',
        passwordHash: await hashPassword('user123'),
        firstName: 'Michael',
        lastName: 'Chen',
        phone: '+8612345678',
        location: 'Shanghai, China',
        emailVerified: true,
        isActive: true,
      },
    }),
    prisma.users.create({
      data: {
        email: 'emma@example.com',
        passwordHash: await hashPassword('user123'),
        firstName: 'Emma',
        lastName: 'Wilson',
        phone: '+61234567890',
        location: 'Sydney, Australia',
        emailVerified: false,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} regular users`);

  // ==================== DESTINATIONS ====================
  console.log('\n🏛️  Creating Destinations...');

  const destinations = await Promise.all([
    prisma.destinations.create({
      data: {
        name: 'Angkor Wat',
        slug: 'angkor-wat',
        description:
          'The largest religious monument in the world, a stunning temple complex representing the pinnacle of Khmer architecture and art.',
        location: 'Siem Reap',
        latitude: 13.3667,
        longitude: 103.8667,
        image: 'https://images.unsplash.com/photo-1508217343373-87f963e5267c?w=500',
        rating: 4.8,
        price: new Prisma.Decimal('50.00'),
        category: 'Temple',
        featured: true,
        isActive: true,
        metaTitle: 'Angkor Wat - World Heritage Site',
        metaDescription: 'Explore the largest religious monument in the world',
        metaKeywords: 'Angkor Wat, temple, Cambodia, Siem Reap',
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Tonle Sap Lake',
        slug: 'tonle-sap-lake',
        description:
          'Southeast Asia\'s largest freshwater lake, known for its unique ecosystem and floating villages.',
        location: 'Siem Reap',
        latitude: 12.5,
        longitude: 104.5,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500',
        rating: 4.6,
        price: new Prisma.Decimal('40.00'),
        category: 'Nature',
        featured: true,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Phnom Penh Royal Palace',
        slug: 'royal-palace',
        description:
          'The official residence of the Cambodian monarch, featuring impressive Khmer and French colonial architecture.',
        location: 'Phnom Penh',
        latitude: 11.5564,
        longitude: 104.9282,
        image: '/phnom-penh-royal-palace-cambodia-golden-architectu.jpg',
        rating: 4.7,
        price: new Prisma.Decimal('35.00'),
        category: 'Palace',
        featured: true,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Sihanoukville Beach',
        slug: 'sihanoukville',
        description:
          'Popular coastal resort area with pristine beaches, water sports, and island hopping opportunities.',
        location: 'Sihanoukville',
        latitude: 10.6278,
        longitude: 103.5361,
        image: '/sihanoukville-beach-cambodia.png',
        rating: 4.4,
        price: new Prisma.Decimal('30.00'),
        category: 'Beach',
        featured: true,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Koh Rong Island',
        slug: 'koh-rong',
        description:
          'Cambodia\'s largest island offering white sand beaches, coral reefs, and bioluminescent waters.',
        location: 'Koh Rong',
        latitude: 10.3667,
        longitude: 103.3833,
        image: '/koh-rong-beach-cambodia-tropical.jpg',
        rating: 4.5,
        price: new Prisma.Decimal('45.00'),
        category: 'Beach',
        featured: true,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Battambang',
        slug: 'battambang',
        description:
          'Cambodia\'s second largest city, known as the gateway to the west with French architecture and riverfront charm.',
        location: 'Battambang',
        latitude: 13.0954,
        longitude: 103.2022,
        image: '/battambang-cambodia-countryside.jpg',
        rating: 4.3,
        price: new Prisma.Decimal('35.00'),
        category: 'City',
        featured: false,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Preah Vihear Temple',
        slug: 'preah-vihear',
        description:
          'An ancient temple perched on the border between Cambodia and Thailand, offering spectacular mountain views.',
        location: 'Preah Vihear',
        latitude: 14.5409,
        longitude: 104.7939,
        image: '/angkor-temple-cambodia-ancient.jpg',
        rating: 4.6,
        price: new Prisma.Decimal('55.00'),
        category: 'Temple',
        featured: false,
        isActive: true,
      },
    }),
    prisma.destinations.create({
      data: {
        name: 'Mondulkiri Province',
        slug: 'mondulkiri',
        description:
          'Remote eastern province famous for its waterfalls, forests, and encounters with wild elephants.',
        location: 'Mondulkiri',
        latitude: 12.2667,
        longitude: 106.85,
        image: '/bamboo-train-battambang-cambodia.jpg',
        rating: 4.7,
        price: new Prisma.Decimal('65.00'),
        category: 'Nature',
        featured: false,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${destinations.length} destinations`);

  // ==================== ATTRACTIONS ====================
  console.log('\n🎯 Creating Attractions...');

  const attractions = await Promise.all(
    destinations.map((dest, index) => {
      const attractionData = [
        [
          {
            name: 'Angkor Temple Complex',
            type: 'Temple',
            entryFee: new Prisma.Decimal('37.00'),
          },
          {
            name: 'Bayon Temple',
            type: 'Temple',
            entryFee: new Prisma.Decimal('37.00'),
          },
        ],
        [
          {
            name: 'Floating Villages',
            type: 'Village',
            entryFee: new Prisma.Decimal('25.00'),
          },
          {
            name: 'Bird Sanctuary',
            type: 'Nature',
            entryFee: new Prisma.Decimal('15.00'),
          },
        ],
        [
          {
            name: 'Silver Pagoda',
            type: 'Temple',
            entryFee: new Prisma.Decimal('10.00'),
          },
          {
            name: 'National Museum',
            type: 'Museum',
            entryFee: new Prisma.Decimal('8.00'),
          },
        ],
        [
          {
            name: 'Ochheuteal Beach',
            type: 'Beach',
            entryFee: new Prisma.Decimal('0.00'),
          },
          {
            name: 'Independence Monument',
            type: 'Monument',
            entryFee: new Prisma.Decimal('0.00'),
          },
        ],
        [
          {
            name: 'Koh Rong Dive Sites',
            type: 'Water Sports',
            entryFee: new Prisma.Decimal('60.00'),
          },
          {
            name: 'Paradise Lost Beach',
            type: 'Beach',
            entryFee: new Prisma.Decimal('0.00'),
          },
        ],
        [
          {
            name: 'Bamboo Train',
            type: 'Experience',
            entryFee: new Prisma.Decimal('12.00'),
          },
          {
            name: 'Psar Nat (Market)',
            type: 'Market',
            entryFee: new Prisma.Decimal('0.00'),
          },
        ],
        [
          {
            name: 'Temple Summit',
            type: 'Temple',
            entryFee: new Prisma.Decimal('25.00'),
          },
          {
            name: 'Border Viewpoint',
            type: 'Viewpoint',
            entryFee: new Prisma.Decimal('0.00'),
          },
        ],
        [
          {
            name: 'Waterfall Treks',
            type: 'Nature',
            entryFee: new Prisma.Decimal('20.00'),
          },
          {
            name: 'Elephant Sanctuary',
            type: 'Wildlife',
            entryFee: new Prisma.Decimal('80.00'),
          },
        ],
      ];

      return Promise.all(
        attractionData[index].map((attr) =>
          prisma.attractions.create({
            data: {
              destinationId: dest.id,
              name: attr.name,
              description: `Explore ${attr.name}, one of the highlights in ${dest.name}`,
              type: attr.type,
              latitude: dest.latitude ? dest.latitude + Math.random() * 0.1 : undefined,
              longitude: dest.longitude ? dest.longitude + Math.random() * 0.1 : undefined,
              image: '/placeholder.jpg',
              rating: 4.5 + Math.random() * 0.5,
              entryFee: attr.entryFee,
              isActive: true,
            },
          })
        )
      );
    })
  );

  console.log(`✅ Created ${attractions.flat().length} attractions`);

  // ==================== TOURS ====================
  console.log('\n🚌 Creating Tours...');

  const tours = await Promise.all([
    prisma.tours.create({
      data: {
        destinationId: destinations[0].id,
        title: 'Angkor Wat Sunrise Tour',
        slug: 'angkor-sunrise',
        description:
          'Experience the magical sunrise over the world\'s largest religious monument. This early morning tour includes guided exploration and breakfast.',
        duration: '6 hours',
        price: new Prisma.Decimal('65.00'),
        maxGroupSize: 12,
        difficulty: 'Easy',
        image: '/angkor-wat-temple-cambodia-sunrise-golden-hour.jpg',
        featured: true,
        rating: 4.9,
        highlights: ['Sunrise viewing', 'Temple exploration', 'Photography spots'],
        included: ['Breakfast', 'Transport', 'Guide', 'Entry fee'],
        excluded: ['Travel insurance', 'Personal items'],
        itinerary: [
          { time: '4:00 AM', activity: 'Hotel pickup' },
          { time: '5:30 AM', activity: 'Sunrise viewing' },
          { time: '7:00 AM', activity: 'Breakfast' },
          { time: '10:00 AM', activity: 'Return to hotel' },
        ],
        cancellationPolicy: 'Free cancellation up to 24 hours before',
        refundable: true,
        isActive: true,
      },
    }),
    prisma.tours.create({
      data: {
        destinationId: destinations[0].id,
        title: 'Grand Angkor Tour',
        slug: 'grand-angkor',
        description:
          'Complete tour of the Angkor Archaeological Park including Angkor Wat, Bayon Temple, and Ta Prohm.',
        duration: 'Full Day (8 hours)',
        price: new Prisma.Decimal('85.00'),
        maxGroupSize: 15,
        difficulty: 'Moderate',
        image: '/angkor-wat-temple-cambodia-ancient-stone-architect.jpg',
        featured: true,
        rating: 4.8,
        highlights: ['Angkor Wat', 'Bayon Temple', 'Ta Prohm'],
        included: ['Lunch', 'Transport', 'Guide', 'Entry fee'],
        excluded: ['Optional activities', 'Personal expenses'],
        cancellationPolicy: 'Free cancellation up to 48 hours before',
        refundable: true,
        isActive: true,
      },
    }),
    prisma.tours.create({
      data: {
        destinationId: destinations[1].id,
        title: 'Tonle Sap Floating Villages Tour',
        slug: 'tonle-sap-villages',
        description:
          'Visit the unique floating villages of Tonle Sap Lake. Experience local culture and wildlife.',
        duration: '5 hours',
        price: new Prisma.Decimal('55.00'),
        maxGroupSize: 10,
        difficulty: 'Easy',
        image: '/tonle-sap-floating-village-cambodia-lake-boats.jpg',
        featured: true,
        rating: 4.7,
        highlights: ['Floating villages', 'Local markets', 'Bird watching'],
        included: ['Boat tour', 'Guide', 'Water'],
        cancellationPolicy: 'Free cancellation up to 24 hours before',
        refundable: true,
        isActive: true,
      },
    }),
    prisma.tours.create({
      data: {
        destinationId: destinations[2].id,
        title: 'Royal Palace & Silver Pagoda',
        slug: 'royal-palace-tour',
        description:
          'Guided tour of the stunning Royal Palace and the famous Silver Pagoda in Phnom Penh.',
        duration: '3 hours',
        price: new Prisma.Decimal('35.00'),
        maxGroupSize: 20,
        difficulty: 'Easy',
        image: '/phnom-penh-royal-palace.png',
        featured: true,
        rating: 4.6,
        highlights: ['Royal Palace', 'Silver Pagoda', 'Gardens'],
        included: ['Guide', 'Entry fees', 'Bottled water'],
        cancellationPolicy: 'Free cancellation up to 12 hours before',
        refundable: true,
        isActive: true,
      },
    }),
    prisma.tours.create({
      data: {
        destinationId: destinations[3].id,
        title: 'Island Hopping Adventure',
        slug: 'island-hopping',
        description:
          'Visit multiple islands around Sihanoukville with snorkeling, swimming, and beach relaxation.',
        duration: 'Full Day (8 hours)',
        price: new Prisma.Decimal('75.00'),
        maxGroupSize: 25,
        difficulty: 'Easy',
        image: '/cambodia-beach-tropical-paradise.jpg',
        featured: true,
        rating: 4.5,
        highlights: ['Snorkeling', 'Island exploration', 'Beach time'],
        included: ['Lunch', 'Boat', 'Snorkeling gear', 'Guide'],
        cancellationPolicy: 'Free cancellation up to 48 hours before',
        refundable: true,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${tours.length} tours`);

  // ==================== TOUR PRICING ====================
  console.log('\n💰 Creating Tour Pricing...');

  const tourPricings = await Promise.all(
    tours.map((tour) =>
      Promise.all([
        prisma.tours_pricing.create({
          data: {
            tourId: tour.id,
            seasonType: 'Peak Season',
            adultPrice: tour.price,
            childPrice: tour.price.mul(0.5),
            minGroupSize: 2,
            maxGroupSize: tour.maxGroupSize || 20,
            isActive: true,
          },
        }),
        prisma.tours_pricing.create({
          data: {
            tourId: tour.id,
            seasonType: 'Off Season',
            adultPrice: tour.price.mul(0.75),
            childPrice: tour.price.mul(0.375),
            minGroupSize: 2,
            maxGroupSize: tour.maxGroupSize || 20,
            isActive: true,
          },
        }),
      ])
    )
  );

  console.log(`✅ Created ${tourPricings.flat().length} tour pricing records`);

  // ==================== TOUR AVAILABILITY ====================
  console.log('\n📅 Creating Tour Availability...');

  const tourAvailabilities = await Promise.all(
    tours.map((tour) => {
      const availabilities = [];
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        availabilities.push(
          prisma.tours_availability.create({
            data: {
              tourId: tour.id,
              date: date,
              totalSlots: 20,
              bookedSlots: Math.floor(Math.random() * 10),
              availableSlots: 20 - Math.floor(Math.random() * 10),
              isAvailable: true,
            },
          })
        );
      }
      return Promise.all(availabilities);
    })
  );

  console.log(`✅ Created ${tourAvailabilities.flat().length} tour availability records`);

  // ==================== EXPERIENCES ====================
  console.log('\n🎨 Creating Experiences...');

  const experiences = await Promise.all([
    prisma.experiences.create({
      data: {
        title: 'Khmer Cooking Class',
        slug: 'khmer-cooking',
        description:
          'Learn to cook traditional Khmer dishes from a professional chef in a local market setting.',
        category: 'Culinary',
        destinationId: destinations[0].id,
        image: '/khmer-cooking-class-cambodia.jpg',
        duration: '4 hours',
        price: new Prisma.Decimal('45.00'),
        rating: 4.8,
        featured: true,
        createdBy: adminUsers[0].id,
        isActive: true,
      },
    }),
    prisma.experiences.create({
      data: {
        title: 'Traditional Silk Weaving Workshop',
        slug: 'silk-weaving',
        description:
          'Visit a silk farm and learn the ancient art of silk weaving from master weavers.',
        category: 'Cultural',
        destinationId: destinations[5].id,
        image: '/cambodian-culture-traditional-dance.jpg',
        duration: '3 hours',
        price: new Prisma.Decimal('35.00'),
        rating: 4.7,
        featured: true,
        createdBy: adminUsers[0].id,
        isActive: true,
      },
    }),
    prisma.experiences.create({
      data: {
        title: 'Scuba Diving Adventure',
        slug: 'scuba-diving',
        description:
          'Explore the vibrant coral reefs and marine life around Koh Rong Island.',
        category: 'Water Sports',
        destinationId: destinations[4].id,
        image: '/koh-rong-beach-cambodia-tropical.jpg',
        duration: '5 hours',
        price: new Prisma.Decimal('120.00'),
        rating: 4.9,
        featured: true,
        createdBy: adminUsers[0].id,
        isActive: true,
      },
    }),
    prisma.experiences.create({
      data: {
        title: 'Elephant Sanctuary Visit',
        slug: 'elephant-sanctuary',
        description:
          'Interact with rescued elephants in their natural habitat and learn about conservation efforts.',
        category: 'Wildlife',
        destinationId: destinations[7].id,
        image: '/battambang-cambodia-countryside.jpg',
        duration: '6 hours',
        price: new Prisma.Decimal('150.00'),
        rating: 4.9,
        featured: true,
        createdBy: adminUsers[0].id,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${experiences.length} experiences`);

  // ==================== REVIEWS ====================
  console.log('\n⭐ Creating Reviews...');

  const reviews = await Promise.all([
    // Tour Reviews
    prisma.reviews.create({
      data: {
        tourId: tours[0].id,
        userId: users[0].id,
        rating: 5,
        title: 'Absolutely Breathtaking Sunrise at Angkor Wat!',
        comment: 'Waking up at 4:30 AM was totally worth it! Our guide picked us up on time and took us to the perfect spot to watch the sunrise over Angkor Wat. The temple complex is massive and our guide shared fascinating historical details about the Khmer Empire. We spent the whole day exploring different temples including Bayon and Ta Prohm (the Tomb Raider temple). The tour was well-paced with breaks for lunch and refreshments. Highly recommend this tour to anyone visiting Cambodia!',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        tourId: tours[0].id,
        userId: users[1].id,
        rating: 4.5,
        title: 'Great Experience but Very Crowded',
        comment: 'The tour itself was excellent - our guide was knowledgeable and spoke perfect English. The temples are absolutely stunning and worth every penny. However, be prepared for large crowds, especially at Angkor Wat during sunrise. The heat can also be intense, so bring lots of water and sunscreen. Despite the crowds, it\'s still a must-do experience. Would recommend going during the dry season.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        tourId: tours[1].id,
        userId: users[2].id,
        rating: 5,
        title: 'Perfect Introduction to Phnom Penh',
        comment: 'This was the perfect way to see all of Phnom Penh\'s main attractions in one day. The Royal Palace was stunning with its golden spires and intricate architecture. The Silver Pagoda floor made of silver tiles was mind-blowing! We also visited the National Museum which had an impressive collection of Khmer art. Our guide was very respectful when we visited Tuol Sleng and the Killing Fields - it was a sobering but important experience. The tour included lunch at a local restaurant with delicious Cambodian food. Great value for money!',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        tourId: tours[1].id,
        userId: users[3].id,
        rating: 4,
        title: 'Informative but Emotionally Heavy',
        comment: 'The tour was well-organized and our guide provided excellent historical context. The Royal Palace is absolutely beautiful and worth the visit. However, the visit to Tuol Sleng and Killing Fields was extremely heavy and emotional. While it\'s important to learn about this dark period of history, be mentally prepared. The guide handled it very sensitively. Overall a good tour but bring tissues and be ready for an emotional afternoon.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        tourId: tours[2].id,
        userId: users[0].id,
        rating: 5,
        title: 'Island Paradise - Better Than Expected!',
        comment: 'Koh Rong is absolutely stunning! The water is crystal clear and the beaches are pristine white sand. We did the full day tour which included snorkeling, kayaking, and beach time. The snorkeling spots had amazing coral reefs and colorful fish. Lunch was a beachside BBQ with fresh seafood. The boat ride was smooth and the crew was friendly. Perfect day trip from Sihanoukville. Don\'t forget your underwater camera!',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    // Destination Reviews
    prisma.reviews.create({
      data: {
        destinationId: destinations[0].id,
        userId: users[1].id,
        rating: 5,
        title: 'Siem Reap is More Than Just Temples',
        comment: 'While everyone comes for Angkor Wat, Siem Reap has so much more to offer! Pub Street is fantastic for nightlife with great bars and restaurants. The Old Market is perfect for souvenirs and trying local street food. I spent a week here and never got bored. The people are incredibly friendly and the food is amazing. Don\'t miss the traditional Apsara dance show and the night markets. Siem Reap has the perfect balance of culture, history, and modern amenities.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        destinationId: destinations[0].id,
        userId: users[2].id,
        rating: 4.5,
        title: 'Amazing But Get a Multi-Day Pass',
        comment: 'Siem Reap exceeded all expectations! The temple complex is so vast that you really need at least 3 days to see everything properly. I bought a 3-day pass and I\'m glad I did. Beyond the temples, I loved the cooking classes, the floating villages on Tonle Sap Lake, and the zip-lining adventure. The only downside is that it can get very touristy in high season. Book accommodations in advance and try to visit temples early morning or late afternoon to avoid the worst crowds and heat.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        destinationId: destinations[1].id,
        userId: users[3].id,
        rating: 4.5,
        title: 'Vibrant Capital with Rich History',
        comment: 'Phnom Penh is a fascinating city that combines modern development with deep historical significance. The riverside area is beautiful especially at sunset. The Central Market (Phsar Thmei) is a must-visit for its Art Deco architecture and variety of goods. The food scene is incredible - from street food to high-end restaurants. Traffic can be chaotic and it gets very hot and humid, but that\'s part of the adventure. Stay near the riverside for the best experience. Allow at least 2-3 days to really explore the city.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        destinationId: destinations[2].id,
        userId: users[0].id,
        rating: 4,
        title: 'Charming Small Town with Great Countryside',
        comment: 'Battambang is a hidden gem! Much less touristy than Siem Reap or Phnom Penh. The Bamboo Train is a unique and fun experience (though a bit scary!). The countryside is beautiful with rice paddies and traditional villages. The bat caves at Phnom Sampeau are spectacular - millions of bats flying out at sunset is an unforgettable sight. The town itself has nice colonial architecture and good restaurants. Perfect for 2-3 days if you want a more authentic Cambodian experience away from tourist crowds.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    // Experience Reviews
    prisma.reviews.create({
      data: {
        experienceId: experiences[0].id,
        userId: users[1].id,
        rating: 5,
        title: 'Best Cooking Class Ever!',
        comment: 'This cooking class was the highlight of my trip! We started with a market tour where we learned about Cambodian ingredients and spices. Then we cooked 4 traditional dishes including Fish Amok, Beef Lok Lak, and Spring Rolls. Everything was delicious! The chef was patient and explained everything clearly. The best part is we got to eat everything we cooked for lunch. They also provided recipe cards to take home. Perfect for food lovers and highly educational!',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
    prisma.reviews.create({
      data: {
        experienceId: experiences[1].id,
        userId: users[2].id,
        rating: 4.5,
        title: 'Beautiful Traditional Dance Performance',
        comment: 'The Apsara dance show was mesmerizing! The costumes were elaborate and beautiful, and the dancers were incredibly talented. The movements tell ancient stories from Hindu mythology. The show lasted about an hour with a buffet dinner included. The food was decent but the performance was the real star. Great way to experience Cambodian culture. Book in advance as it sells out quickly, especially in high season. Photography is allowed which is a nice bonus.',
        verified: true,
        verifiedPurchase: true,
        status: 'approved',
      },
    }),
  ]);

  console.log(`✅ Created ${reviews.length} reviews`);

  // ==================== BLOGS ====================
  console.log('\n📝 Creating Blog Posts...');

  const blogs = await Promise.all([
    prisma.blogs.create({
      data: {
        title: 'Exploring the Enchanting Temples of Angkor',
        slug: 'exploring-enchanting-temples-angkor',
        content: `Angkor Wat and the surrounding temple complexes represent one of the most significant archaeological sites in Southeast Asia. Discover the ancient wonders of the Khmer empire and the hidden temples that make Siem Reap a must-visit destination.
        
The main temple of Angkor Wat is the largest religious monument in the world, covering over 400 acres. Built in the early 12th century by King Suryavarman II, it was originally constructed as a Hindu temple dedicated to Vishnu, before gradually transforming into a Buddhist temple.

The best time to visit is during sunrise when the sun illuminates the five towers in a breathtaking display. The intricate bas-reliefs tell stories from Hindu mythology and Khmer history, covering over 1,200 square meters of wall space.

Beyond Angkor Wat, don't miss Bayon Temple with its 216 smiling stone faces, Ta Prohm where massive tree roots engulf ancient ruins, and Banteay Srei with its incredibly detailed pink sandstone carvings.

**Tips for Visiting:**
- Buy a multi-day pass to explore at a relaxed pace
- Hire a knowledgeable local guide to understand the history
- Wear modest clothing covering shoulders and knees
- Bring plenty of water and sun protection
- Visit during the cooler months (November to February)

The temples of Angkor are not just monuments; they are a testament to the ingenuity, artistry, and spiritual devotion of the Khmer civilization.`,
        excerpt: 'Discover the ancient wonders of Angkor Wat and the hidden temples that make Siem Reap a must-visit destination.',
        image: '/angkor-wat-sunrise-temple.jpg',
        author: 'Sarah Chen',
        category: 'Travel Guide',
        published: true,
        views: 342,
        destinationId: destinations[0]?.id,
        createdBy: adminUsers[0].id,
      },
    }),
    prisma.blogs.create({
      data: {
        title: 'Top Cambodian Dishes You Must Try',
        slug: 'top-cambodian-dishes-must-try',
        content: `Cambodian cuisine is a delightful blend of flavors, combining influences from neighboring countries while maintaining its unique identity. From Fish Amok to Nom Banh Chok, explore the rich flavors and culinary traditions of Cambodian cuisine.

**Fish Amok (Amok Trey)**
This is Cambodia's national dish - a creamy fish curry steamed in banana leaves. The combination of coconut milk, lemongrass, turmeric, and kaffir lime creates an unforgettable taste.

**Nom Banh Chok (Khmer Noodles)**
Often eaten for breakfast, these delicate rice noodles are topped with a fish-based green curry gravy made from lemongrass, turmeric root, and kaffir lime.

**Bai Sach Chrouk (Pork and Rice)**
A popular breakfast dish featuring thin slices of pork marinated in coconut milk or garlic, grilled over warm coals, and served with broken jasmine rice and pickled vegetables.

**Kuy Teav**
A hearty noodle soup that's perfect for any time of day. The pork-based broth is flavored with dried squid, giving it a unique umami taste.

**Lok Lak**
Stir-fried beef served on a bed of fresh lettuce, tomatoes, and onions, accompanied by a tangy lime and black pepper dipping sauce.

**Where to Try These Dishes:**
- Phnom Penh: Central Market food stalls
- Siem Reap: Pub Street restaurants
- Battambang: Local family restaurants
- Kampot: Riverside eateries

Don't forget to try the tropical fruits - mangosteen, rambutan, and dragon fruit are in abundance!`,
        excerpt: 'From Fish Amok to Nom Banh Chok, explore the rich flavors and culinary traditions of Cambodian cuisine.',
        image: '/khmer-cooking-class-cambodia.jpg',
        author: 'David Martinez',
        category: 'Food & Culture',
        published: true,
        views: 218,
        createdBy: adminUsers[0].id,
      },
    }),
    prisma.blogs.create({
      data: {
        title: 'Island Hopping in Southern Cambodia',
        slug: 'island-hopping-southern-cambodia',
        content: `Your complete guide to exploring the pristine beaches and crystal-clear waters of Cambodia's southern islands. Discover paradise in Koh Rong, Koh Rong Samloem, and other hidden gems.

**Koh Rong**
The largest island off Sihanoukville's coast offers stunning beaches, bioluminescent plankton, and a laid-back atmosphere. Long Beach (7km of white sand) is perfect for swimming and watching sunsets.

**Koh Rong Samloem**
Known for its tranquility, this island is ideal for those seeking a peaceful escape. Saracen Bay is the main hub, while Lazy Beach offers Robinson Crusoe-style isolation.

**Koh Ta Kiev**
A small, undeveloped island that's perfect for adventure seekers. Minimal development means pristine nature and authentic experiences.

**Best Activities:**
- Snorkeling and diving at coral reefs
- Kayaking through mangrove forests
- Night swimming with bioluminescent plankton
- Jungle trekking to hidden waterfalls
- Beach hopping by boat

**When to Visit:**
The dry season (November to April) offers the best weather. December to February is peak season with perfect conditions but higher prices.

**Getting There:**
Fast boats depart daily from Sihanoukville's Serendipity Pier. The journey takes 30-45 minutes depending on your destination.

**Accommodation:**
Options range from budget beach bungalows ($10-20/night) to upscale resorts ($100+/night).

Cambodia's islands remain relatively unspoiled compared to neighboring countries - visit now before they become too developed!`,
        excerpt: 'Your complete guide to exploring the pristine beaches and crystal-clear waters of Cambodia\'s southern islands.',
        image: '/koh-rong-beach-cambodia-tropical.jpg',
        author: 'Emma Thompson',
        category: 'Beach Guide',
        published: true,
        views: 189,
        destinationId: destinations[5]?.id,
        createdBy: adminUsers[0].id,
      },
    }),
    prisma.blogs.create({
      data: {
        title: '10 Essential Tips for First-Time Visitors to Cambodia',
        slug: '10-essential-tips-first-time-visitors-cambodia',
        content: `Planning your first trip to Cambodia? Here are essential tips to make your journey smooth, safe, and unforgettable.

**1. Visa Requirements**
Most nationalities can get a visa on arrival at airports or apply for an e-visa online. The tourist visa costs $30 and is valid for 30 days.

**2. Currency**
The local currency is the Cambodian Riel (KHR), but US dollars are widely accepted. Carry small bills as change is often given in riel.

**3. Best Time to Visit**
November to February offers cool, dry weather. March to May is hot, while June to October is the rainy season (but also low season with great deals).

**4. Respect Local Culture**
- Dress modestly when visiting temples
- Remove shoes before entering homes and temples
- Don't touch people's heads (considered sacred)
- Use both hands when giving or receiving items

**5. Transportation**
- Tuk-tuks: Negotiate prices before starting
- Grab app: Available in major cities
- Long-distance buses: Book with reputable companies
- Domestic flights: Quick way to cover long distances

**6. Health Precautions**
- Drink only bottled or filtered water
- Use mosquito repellent
- Consider malaria prophylaxis for rural areas
- Get travel insurance

**7. Food Safety**
Eat at busy restaurants where food turnover is high. Street food is generally safe if cooked fresh in front of you.

**8. Bargaining**
Expected in markets but not in malls or restaurants. Start at 50-60% of the asking price.

**9. Internet & Communication**
Buy a local SIM card with data for cheap internet access. Major providers are Smart, Cellcard, and Metfone.

**10. Tipping**
Not mandatory but appreciated. $1-2 for guides, 10% in upscale restaurants.

**Safety Tips:**
Cambodia is generally safe for tourists, but be aware of bag snatching in cities. Keep valuables secure and use hotel safes.`,
        excerpt: 'Essential tips and insider advice to help first-time visitors navigate Cambodia with confidence.',
        image: '/angkor-temple-cambodia-ancient.jpg',
        author: 'Michael Johnson',
        category: 'Travel Guide',
        published: true,
        views: 456,
        createdBy: adminUsers[0].id,
      },
    }),
    prisma.blogs.create({
      data: {
        title: 'The Rich History of the Khmer Empire',
        slug: 'rich-history-khmer-empire',
        content: `Dive deep into the fascinating history of the Khmer Empire, one of Southeast Asia's most powerful civilizations that flourished from the 9th to 15th centuries.

**The Golden Age (802-1431)**
Founded by Jayavarman II who declared himself "universal monarch," the Khmer Empire reached its zenith under Suryavarman II (builder of Angkor Wat) and Jayavarman VII (builder of Angkor Thom).

**Architectural Marvels**
The Khmers were master builders, creating elaborate temple complexes, sophisticated water management systems, and vast urban centers. Angkor was one of the world's largest pre-industrial cities.

**Religion and Culture**
Initially Hindu, the empire gradually embraced Buddhism. This religious transition is reflected in the temples - Angkor Wat was Hindu, while Bayon is Buddhist.

**Engineering Feats**
The baray (reservoir) system was an engineering marvel, storing water for the dry season and enabling multiple rice harvests per year.

**Decline**
The empire declined due to several factors:
- Overpopulation and resource depletion
- Climate change affecting water systems
- Invasions from neighboring kingdoms
- Shift in trade routes

**Modern Cambodia**
Today's Cambodia is the heir to this great civilization. The Khmer language, script, and cultural traditions continue to thrive.

**Places to Learn More:**
- Angkor National Museum, Siem Reap
- National Museum, Phnom Penh
- Preah Vihear Temple
- Beng Mealea (unrestored temple showing original state)

Understanding Khmer history enriches your visit, transforming ancient stones into stories of human achievement and endurance.`,
        excerpt: 'Discover the rise and fall of one of Southeast Asia\'s most powerful civilizations.',
        image: '/phnom-penh-royal-palace.png',
        author: 'Dr. Sophea Prak',
        category: 'Beach Guide',
        published: true,
        views: 167,
        createdBy: adminUsers[1].id,
      },
    }),
    prisma.blogs.create({
      data: {
        title: 'Adventure Activities in Cambodia',
        slug: 'adventure-activities-cambodia',
        content: `Beyond temples and beaches, Cambodia offers thrilling adventures for adrenaline junkies and nature lovers alike.

**Zip-lining in Angkor**
Flight of the Gibbon offers canopy tours through the jungle surrounding Angkor Archaeological Park.

**Rock Climbing in Kampot**
The limestone karsts around Kampot provide excellent climbing opportunities for all skill levels.

**Kayaking in Mondulkiri**
Navigate rivers and visit remote waterfalls in Cambodia's eastern highlands.

**Cycling Tours**
Explore the countryside, floating villages, and rural communities by bike. Several companies offer multi-day cycling adventures.

**Jungle Trekking**
Explore the Cardamom Mountains, home to endangered wildlife and pristine rainforest.

**Motorcycle Adventures**
Rent a motorcycle and explore the country's back roads. The northeast circuit is particularly scenic.

**Diving and Snorkeling**
The southern islands offer good diving with coral reefs and diverse marine life.

**Kitesurfing**
Kep and surrounding areas have good conditions for kitesurfing during the right season.

**Safety Considerations:**
Always use reputable operators, wear appropriate safety gear, and have proper insurance coverage.

**Best Seasons for Adventure:**
- Water sports: December to May
- Trekking: November to March
- Cycling: November to February

Cambodia's adventure scene is growing, with new activities and operators emerging regularly!`,
        excerpt: 'From zip-lining to rock climbing, discover the adventurous side of Cambodia.',
        image: '/battambang-cambodia-countryside.jpg',
        author: 'Alex Rivers',
        category: 'Travel Guide',
        published: false,
        views: 89,
        createdBy: adminUsers[0].id,
      },
    }),
  ]);

  console.log(`✅ Created ${blogs.length} blog posts`);

  // ==================== BOOKINGS ====================
  console.log('\n📝 Creating Bookings...');

  const bookings = await Promise.all(
    tours.slice(0, 3).map((tour, idx) => {
      const bookingDate = new Date();
      bookingDate.setDate(bookingDate.getDate() + Math.floor(Math.random() * 30) + 7);

      return prisma.bookings.create({
        data: {
          tourId: tour.id,
          userId: users[idx % users.length].id,
          firstName: users[idx % users.length].firstName,
          lastName: users[idx % users.length].lastName,
          email: users[idx % users.length].email,
          phone: users[idx % users.length].phone || '+1234567890',
          date: bookingDate,
          guests: Math.floor(Math.random() * 4) + 1,
          totalPrice: tour.price.mul(Math.floor(Math.random() * 4) + 1),
          status: ['pending', 'confirmed', 'completed'][Math.floor(Math.random() * 3)],
          specialRequests:
            idx % 2 === 0 ? 'Please arrange vegetarian meals' : undefined,
        },
      });
    })
  );

  console.log(`✅ Created ${bookings.length} bookings`);

  // ==================== BOOKING DESTINATIONS ====================
  console.log('\n🏨 Creating Booking Destinations...');

  const bookingDestinations = await Promise.all(
    destinations.slice(0, 3).map((dest, idx) => {
      const checkIn = new Date();
      checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30) + 7);
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 5) + 2);

      return prisma.booking_destinations.create({
        data: {
          destinationId: dest.id,
          userId: users[idx % users.length].id,
          firstName: users[idx % users.length].firstName,
          lastName: users[idx % users.length].lastName,
          email: users[idx % users.length].email,
          phone: users[idx % users.length].phone || '+1234567890',
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guests: Math.floor(Math.random() * 4) + 1,
          totalPrice: new Prisma.Decimal(Math.random() * 500 + 100),
          status: 'pending',
        },
      });
    })
  );

  console.log(`✅ Created ${bookingDestinations.length} destination bookings`);

  // ==================== BOOKING EXPERIENCES ====================
  console.log('\n🎯 Creating Booking Experiences...');

  const bookingExperiences = await Promise.all(
    experiences.slice(0, 3).map((exp, idx) => {
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + Math.floor(Math.random() * 30) + 7);

      return prisma.booking_experiences.create({
        data: {
          experienceId: exp.id,
          userId: users[idx % users.length].id,
          firstName: users[idx % users.length].firstName,
          lastName: users[idx % users.length].lastName,
          email: users[idx % users.length].email,
          phone: users[idx % users.length].phone || '+1234567890',
          date: expDate,
          guests: Math.floor(Math.random() * 3) + 1,
          totalPrice: exp.price || new Prisma.Decimal('50.00'),
          status: 'pending',
        },
      });
    })
  );

  console.log(`✅ Created ${bookingExperiences.length} experience bookings`);

  // ==================== PROMO CODES ====================
  console.log('\n🎟️  Creating Promo Codes...');

  const promoCodes = await Promise.all([
    prisma.promo_codes.create({
      data: {
        code: 'CAMBODIA20',
        description: '20% discount on all tours',
        discountType: 'percentage',
        discountValue: new Prisma.Decimal('20'),
        minPurchase: new Prisma.Decimal('50.00'),
        maxUses: 100,
        usedCount: 15,
        maxUsesPerUser: 1,
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2025-12-31'),
        isActive: true,
      },
    }),
    prisma.promo_codes.create({
      data: {
        code: 'WELCOME10',
        description: '$10 off first booking',
        discountType: 'fixed',
        discountValue: new Prisma.Decimal('10'),
        minPurchase: new Prisma.Decimal('30.00'),
        maxUses: 500,
        usedCount: 120,
        maxUsesPerUser: 1,
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2026-12-31'),
        isActive: true,
      },
    }),
    prisma.promo_codes.create({
      data: {
        code: 'FAMILY15',
        description: '15% discount for groups of 4+',
        discountType: 'percentage',
        discountValue: new Prisma.Decimal('15'),
        minPurchase: new Prisma.Decimal('100.00'),
        maxUses: 50,
        usedCount: 10,
        maxUsesPerUser: 3,
        validFrom: new Date('2024-06-01'),
        validTo: new Date('2025-12-31'),
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${promoCodes.length} promo codes`);

  // ==================== WEATHER INFO ====================
  console.log('\n🌤️  Creating Weather Information...');

  const weatherInfos = await Promise.all(
    destinations.flatMap((dest) => {
      const months = Array.from({ length: 12 }, (_, i) => i + 1);
      return months.map((month) =>
        prisma.weather_info.create({
          data: {
            destinationId: dest.id,
            month: month,
            avgTempHigh: 28 + Math.random() * 8,
            avgTempLow: 18 + Math.random() * 8,
            avgRainfall: Math.random() * 300,
            avgHumidity: 60 + Math.random() * 30,
            bestTime: month >= 11 || month <= 3,
            description: `${month <= 5 || month >= 11 ? 'Good' : 'Rainy'} season`,
          },
        })
      );
    })
  );

  console.log(`✅ Created ${weatherInfos.length} weather info records`);

  // ==================== FAQS ====================
  console.log('\n❓ Creating FAQs...');

  const faqs = await Promise.all([
    prisma.faqs.create({
      data: {
        category: 'Booking',
        question: 'How far in advance should I book a tour?',
        answer:
          'We recommend booking at least 2-3 weeks in advance, though same-day bookings are possible based on availability.',
        order: 1,
        isActive: true,
      },
    }),
    prisma.faqs.create({
      data: {
        category: 'Booking',
        question: 'What is your cancellation policy?',
        answer:
          'Most tours offer free cancellation up to 24-48 hours before the tour date. Check individual tour details for specific policies.',
        order: 2,
        isActive: true,
      },
    }),
    prisma.faqs.create({
      data: {
        category: 'Payment',
        question: 'What payment methods do you accept?',
        answer:
          'We accept credit cards (Visa, MasterCard), debit cards, and bank transfers. All payments are processed securely.',
        order: 1,
        isActive: true,
      },
    }),
    prisma.faqs.create({
      data: {
        category: 'Visas',
        question: 'Do I need a visa to visit Cambodia?',
        answer:
          'Most visitors require a visa. You can obtain one on arrival or apply online beforehand. Check your country requirements.',
        order: 1,
        isActive: true,
      },
    }),
    prisma.faqs.create({
      data: {
        category: 'Health',
        question: 'What vaccinations are recommended?',
        answer:
          'Consult with your doctor, but common recommendations include Japanese encephalitis, hepatitis A and B, and typhoid.',
        order: 1,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${faqs.length} FAQs`);

  // ==================== TESTIMONIALS ====================
  console.log('\n💬 Creating Testimonials...');

  const testimonials = await Promise.all([
    prisma.testimonials.create({
      data: {
        userId: users[0].id,
        name: 'John Doe',
        role: 'Travel Enthusiast',
        content:
          'Amazing experience! The tours were well-organized and our guides were incredibly knowledgeable. Highly recommended!',
        rating: 5,
        featured: true,
        isActive: true,
      },
    }),
    prisma.testimonials.create({
      data: {
        userId: users[1].id,
        name: 'Sarah Johnson',
        role: 'Adventure Seeker',
        content:
          'Cambodia exceeded all my expectations. The temples are stunning and the people are wonderful. Best trip ever!',
        rating: 5,
        featured: true,
        isActive: true,
      },
    }),
    prisma.testimonials.create({
      data: {
        userId: users[2].id,
        name: 'Michael Chen',
        role: 'Photography Enthusiast',
        content:
          'Incredible photo opportunities everywhere! The sunset tours were particularly spectacular. Worth every penny.',
        rating: 5,
        featured: true,
        isActive: true,
      },
    }),
    prisma.testimonials.create({
      data: {
        name: 'Emma Wilson',
        role: 'Cultural Explorer',
        content:
          'The cultural experiences were enlightening. Learned so much about Cambodian traditions and history.',
        rating: 4,
        featured: false,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${testimonials.length} testimonials`);

  // ==================== MESSAGES ====================
  console.log('\n📧 Creating Contact Messages...');

  const messages = await Promise.all([
    prisma.messages.create({
      data: {
        userId: users[0].id,
        name: 'John Doe',
        email: users[0].email,
        phone: users[0].phone,
        subject: 'Question about Angkor tour',
        message: 'Is the sunrise tour suitable for elderly travelers?',
        status: 'replied',
        priority: 'normal',
        reply: 'Yes, the tour is very accessible with plenty of rest stops.',
        repliedAt: new Date(),
        repliedBy: adminUsers[0].id,
      },
    }),
    prisma.messages.create({
      data: {
        name: 'Guest User',
        email: 'guest@example.com',
        subject: 'Special group booking inquiry',
        message: 'I have a group of 20 people interested in a 3-day tour.',
        status: 'unread',
        priority: 'high',
      },
    }),
    prisma.messages.create({
      data: {
        userId: users[2].id,
        name: 'Michael Chen',
        email: users[2].email,
        subject: 'Booking modification request',
        message: 'Can I change my tour date to next month?',
        status: 'replied',
        priority: 'normal',
        reply: 'Yes, you can modify up to 48 hours before the tour.',
        repliedAt: new Date(),
        repliedBy: adminUsers[0].id,
      },
    }),
  ]);

  console.log(`✅ Created ${messages.length} messages`);

  // ==================== WISHLISTS ====================
  console.log('\n❤️  Creating Wishlists...');

  const wishlists = await Promise.all([
    prisma.wishlist.create({
      data: {
        userId: users[0].id,
        itemType: 'tour',
        itemId: tours[0].id,
      },
    }),
    prisma.wishlist.create({
      data: {
        userId: users[1].id,
        itemType: 'destination',
        itemId: destinations[0].id,
      },
    }),
    prisma.wishlist.create({
      data: {
        userId: users[2].id,
        itemType: 'experience',
        itemId: experiences[0].id,
      },
    }),
  ]);

  console.log(`✅ Created ${wishlists.length} wishlist items`);

  // ==================== NOTIFICATIONS ====================
  console.log('\n🔔 Creating Notifications...');

  const notifications = await Promise.all([
    prisma.notifications.create({
      data: {
        userId: users[0].id,
        type: 'booking',
        title: 'Booking Confirmed',
        message: 'Your tour booking has been confirmed',
        relatedType: 'booking',
        relatedId: bookings[0].id,
        isRead: false,
      },
    }),
    prisma.notifications.create({
      data: {
        userId: users[1].id,
        type: 'review',
        title: 'Review Request',
        message: 'Please share your experience with our tour',
        isRead: false,
      },
    }),
    prisma.notifications.create({
      data: {
        userId: users[2].id,
        type: 'promo',
        title: 'Special Offer',
        message: 'Get 20% off with code CAMBODIA20',
        isRead: true,
        readAt: new Date(),
      },
    }),
  ]);

  console.log(`✅ Created ${notifications.length} notifications`);

  // ==================== LOYALTY POINTS ====================
  console.log('\n🏆 Creating Loyalty Points...');

  const loyaltyPoints = await Promise.all([
    prisma.loyalty_points.create({
      data: {
        userId: users[0].id,
        points: 150,
        type: 'booking',
        reason: 'Tour booking completed',
        bookingId: bookings[0].id,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.loyalty_points.create({
      data: {
        userId: users[1].id,
        points: 100,
        type: 'review',
        reason: 'Tour review submitted',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.loyalty_points.create({
      data: {
        userId: users[2].id,
        points: 75,
        type: 'referral',
        reason: 'Friend booking referral',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  console.log(`✅ Created ${loyaltyPoints.length} loyalty point records`);

  // ==================== SUMMARY ====================
  console.log('\n' + '='.repeat(50));
  console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
  console.log('='.repeat(50));
  console.log('\n📊 Summary:');
  console.log(`  • Admin Users: ${adminUsers.length}`);
  console.log(`  • Regular Users: ${users.length}`);
  console.log(`  • Destinations: ${destinations.length}`);
  console.log(`  • Attractions: ${attractions.flat().length}`);
  console.log(`  • Tours: ${tours.length}`);
  console.log(`  • Tour Pricing: ${tourPricings.flat().length}`);
  console.log(`  • Tour Availability: ${tourAvailabilities.flat().length}`);
  console.log(`  • Experiences: ${experiences.length}`);
  console.log(`  • Reviews: ${reviews.length}`);
  console.log(`  • Blog Posts: ${blogs.length}`);
  console.log(`  • Bookings: ${bookings.length}`);
  console.log(`  • Destination Bookings: ${bookingDestinations.length}`);
  console.log(`  • Experience Bookings: ${bookingExperiences.length}`);
  console.log(`  • Promo Codes: ${promoCodes.length}`);
  console.log(`  • Weather Info: ${weatherInfos.length}`);
  console.log(`  • FAQs: ${faqs.length}`);
  console.log(`  • Testimonials: ${testimonials.length}`);
  console.log(`  • Messages: ${messages.length}`);
  console.log(`  • Wishlist Items: ${wishlists.length}`);
  console.log(`  • Notifications: ${notifications.length}`);
  console.log(`  • Loyalty Points: ${loyaltyPoints.length}`);
  console.log('\n🔐 Demo Credentials:');
  console.log('  Admin:');
  console.log('    Email: admin@cambodia-tourism.com');
  console.log('    Password: admin123');
  console.log('  Regular User:');
  console.log('    Email: john@example.com');
  console.log('    Password: user123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
