import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// --- DATA ---

const provinces = [
  { provinceCode: '01', provinceKh: 'បន្ទាយមានជ័យ', provinceEn: 'Banteay Meanchey' },
  { provinceCode: '02', provinceKh: 'បាត់ដំបង', provinceEn: 'Battambang' },
  { provinceCode: '03', provinceKh: 'កំពង់ចាម', provinceEn: 'Kampong Cham' },
  { provinceCode: '04', provinceKh: 'កំពង់ឆ្នាំង', provinceEn: 'Kampong Chhnang' },
  { provinceCode: '05', provinceKh: 'កំពង់ស្ពឺ', provinceEn: 'Kampong Speu' },
  { provinceCode: '06', provinceKh: 'កំពង់ធំ', provinceEn: 'Kampong Thom' },
  { provinceCode: '07', provinceKh: 'កំពត', provinceEn: 'Kampot' },
  { provinceCode: '08', provinceKh: 'កណ្ដាល', provinceEn: 'Kandal' },
  { provinceCode: '09', provinceKh: 'កោះកុង', provinceEn: 'Koh Kong' },
  { provinceCode: '10', provinceKh: 'ក្រចេះ', provinceEn: 'Kratie' },
  { provinceCode: '11', provinceKh: 'មណ្ឌលគិរី', provinceEn: 'Mondul Kiri' },
  { provinceCode: '12', provinceKh: 'រាជធានីភ្នំពេញ', provinceEn: 'Phnom Penh' },
  { provinceCode: '13', provinceKh: 'ព្រះវិហារ', provinceEn: 'Preah Vihear' },
  { provinceCode: '14', provinceKh: 'ព្រៃវែង', provinceEn: 'Prey Veng' },
  { provinceCode: '15', provinceKh: 'ពោធិ៍សាត់', provinceEn: 'Pursat' },
  { provinceCode: '16', provinceKh: 'រតនគិរី', provinceEn: 'Ratanak Kiri' },
  { provinceCode: '17', provinceKh: 'សៀមរាប', provinceEn: 'Siemreap' },
  { provinceCode: '18', provinceKh: 'ព្រះសីហនុ', provinceEn: 'Sihanoukville' },
  { provinceCode: '19', provinceKh: 'ស្ទឹងត្រែង', provinceEn: 'Stung Treng' },
  { provinceCode: '20', provinceKh: 'ស្វាយរៀង', provinceEn: 'Svay Rieng' },
  { provinceCode: '21', provinceKh: 'តាកែវ', provinceEn: 'Takeo' },
  { provinceCode: '22', provinceKh: 'ឧត្ដរមានជ័យ', provinceEn: 'Otdar Meanchey' },
  { provinceCode: '23', provinceKh: 'កែប', provinceEn: 'Kep' },
  { provinceCode: '24', provinceKh: 'ប៉ៃលិន', provinceEn: 'Pailin' },
  { provinceCode: '25', provinceKh: 'ត្បូងឃ្មុំ', provinceEn: 'Tboung Khmum' },
]

const destinations = [
  {
    name: 'Angkor Wat Temple',
    nameKm: 'ប្រាសាទអង្គរវត្ត',
    description: 'The magnificent Angkor Wat is a temple complex in Cambodia and one of the largest religious monuments in the world. Built in the early 12th century, it represents the pinnacle of Khmer architecture.',
    category: 'Temple',
    location: 'Siem Reap',
    rating: 4.9,
    reviews: 15420,
    imageUrl: '/angkor-wat-temple-cambodia-sunrise-ancient-archite.jpg',
    price: 37,
    duration: '1 day',
    featured: true,
  },
  {
    name: 'Royal Palace',
    nameKm: 'ព្រះបរមរាជវាំង',
    description: 'The Royal Palace of Cambodia is a complex of buildings which serves as the royal residence of the King of Cambodia. Built in 1866, it showcases traditional Khmer architecture with French influences.',
    category: 'Palace',
    location: 'Phnom Penh',
    rating: 4.7,
    reviews: 8932,
    imageUrl: '/phnom-penh-royal-palace-cambodia-golden-architectu.jpg',
    price: 25,
    duration: '3 hours',
    featured: true,
  },
  {
    name: 'Koh Rong Island',
    nameKm: 'កោះរ៉ុង',
    description: 'Koh Rong is Cambodia\'s second-largest island, known for its pristine beaches, crystal-clear waters, and vibrant marine life. Perfect for swimming, snorkeling, and relaxation.',
    category: 'Beach',
    location: 'Sihanoukville',
    rating: 4.8,
    reviews: 6234,
    imageUrl: '/koh-rong-island-cambodia-tropical-beach-clear-wate.jpg',
    price: 45,
    duration: '2 days',
    featured: true,
  },
  {
    name: 'Tonle Sap Lake',
    nameKm: 'បឹងទន្លេសាប',
    description: 'Tonle Sap is Southeast Asia\'s largest freshwater lake and a UNESCO Biosphere Reserve. Visit floating villages and experience the unique lifestyle of communities living on the water.',
    category: 'Nature',
    location: 'Siem Reap',
    rating: 4.6,
    reviews: 4521,
    imageUrl: '/tonle-sap-floating-village-cambodia-lake-boats.jpg',
    price: 30,
    duration: '4 hours',
    featured: false,
  },
  {
    name: 'Battambang Colonial Architecture',
    nameKm: 'ស្ថាបត្យកម្មអាណានិគមបាត់ដំបង',
    description: 'Battambang features some of Cambodia\'s best-preserved French colonial architecture. Explore charming streets, historic buildings, and experience traditional Khmer culture.',
    category: 'Cultural',
    location: 'Battambang',
    rating: 4.5,
    reviews: 3142,
    imageUrl: '/battambang-cambodia-colonial-architecture-countrys.jpg',
    price: 20,
    duration: '5 hours',
    featured: false,
  },
  {
    name: 'Cambodian Tropical Beaches',
    nameKm: 'ឆ្នេរសមុទ្រត្រូពិកកម្ពុជា',
    description: 'Cambodia\'s southern coast offers stunning tropical beaches with palm trees, golden sand, and spectacular sunsets. Perfect for beach lovers and photography enthusiasts.',
    category: 'Beach',
    location: 'Kep & Kampot',
    rating: 4.7,
    reviews: 5678,
    imageUrl: '/cambodia-beach-tropical-ocean-palm-trees-sunset.jpg',
    price: 35,
    duration: '3 days',
    featured: true,
  },
  {
    name: 'Angkor Wat Sunrise Tour',
    nameKm: 'ទស្សនាព្រះអាទិត្យរះនៅអង្គរវត្ត',
    description: 'Experience the breathtaking sunrise at Angkor Wat, one of the world\'s most iconic views. Watch as the sun illuminates the ancient stone architecture in golden light.',
    category: 'Temple',
    location: 'Siem Reap',
    rating: 5.0,
    reviews: 12890,
    imageUrl: '/angkor-wat-temple-cambodia-ancient-stone-architect.jpg',
    price: 40,
    duration: '5 hours',
    featured: true,
  },
]

// --- MAIN LOGIC ---

async function main() {
  console.log('🌱 Starting database seed...')

  // 1. Create admin user
  // (Optional: Wrap in try/catch if you want to skip if exists)
  try {
    const adminPassword = await bcrypt.hash('admin123', 10)
    const admin = await prisma.users.upsert({
      where: { email: 'admin@cambodia-tourism.com' },
      update: {},
      create: {
        email: 'admin@cambodia-tourism.com',
        name: 'Admin User',
        password: adminPassword,
        role: 'admin',
      },
    })
    console.log('✅ Admin user created:', admin.email)
  } catch (error) {
    console.log('Admin user might already exist or schema mismatch')
  }

  // 2. Create regular user
  try {
    const userPassword = await bcrypt.hash('user123', 10)
    const user = await prisma.users.upsert({
      where: { email: 'user@example.com' },
      update: {},
      create: {
        email: 'user@example.com',
        name: 'Regular User',
        password: userPassword,
        role: 'user',
      },
    })
    console.log('✅ Regular user created:', user.email)
  } catch (error) {
    console.log('User might already exist')
  }

  // 3. Create destinations
  console.log('⏳ Seeding Destinations...')
  for (const dest of destinations) {
    try {
      const destination = await prisma.destinations.upsert({
        where: { id: dest.name.toLowerCase().replace(/\s+/g, '-') },
        update: {},
        create: {
          id: dest.name.toLowerCase().replace(/\s+/g, '-'),
          ...dest,
        },
      })
      console.log(`  ✓ Destination: ${destination.name}`)
    } catch (e) {
      console.error(`Failed destination ${dest.name}:`, e)
    }
  }

  // 4. Create Provinces
  console.log('⏳ Seeding Provinces...')
  for (const province of provinces) {
    // Uses "provinces" (plural) to match your schema
    const result = await prisma.provinces.upsert({ 
      where: { provinceCode: province.provinceCode },
      update: {
        provinceKh: province.provinceKh,
        provinceEn: province.provinceEn,
      },
      create: province,
    })
    console.log(`  ✓ Province: ${result.provinceEn} (${result.provinceKh})`)
  }

  console.log('🎉 Database seeding completed!')
} // <--- THIS BRACE WAS MISSING BEFORE!

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })