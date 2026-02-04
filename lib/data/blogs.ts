export interface Blog {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  image: string;
  category: string;
  readTime: string;
}

export const blogs: Blog[] = [
  {
    id: 1,
    title: "Exploring Angkor Wat: A Journey Through Ancient Cambodia",
    excerpt: "Discover the magnificent temples of Angkor Wat and the rich history of the Khmer Empire.",
    author: "Cambodia Explorer",
    date: "2024-01-15",
    image: "/assets/blog/angkor-wat.jpg",
    category: "History",
    readTime: "5 min read"
  },
  {
    id: 2,
    title: "Hidden Gems: Lesser-Known Temples in Siem Reap",
    excerpt: "Beyond Angkor Wat lies a world of undiscovered temples waiting to be explored.",
    author: "Temple Hunter",
    date: "2024-01-12",
    image: "/assets/blog/siem-reap-temples.jpg",
    category: "Adventure",
    readTime: "4 min read"
  },
  {
    id: 3,
    title: "Cambodian Cuisine: Flavors of the Kingdom",
    excerpt: "A culinary journey through Cambodia's diverse and delicious food culture.",
    author: "Food Critic",
    date: "2024-01-10",
    image: "/assets/blog/cambodian-food.jpg",
    category: "Culture",
    readTime: "6 min read"
  },
  {
    id: 4,
    title: "Phnom Penh: The Heart of Modern Cambodia",
    excerpt: "From royal palaces to bustling markets, explore the vibrant capital city.",
    author: "City Guide",
    date: "2024-01-08",
    image: "/assets/blog/phnom-penh.jpg",
    category: "Travel",
    readTime: "7 min read"
  },
  {
    id: 5,
    title: "Beach Paradise: Sihanoukville's Coastal Beauty",
    excerpt: "Relax on pristine beaches and discover underwater wonders in Cambodia's coastal gem.",
    author: "Beach Lover",
    date: "2024-01-05",
    image: "/assets/blog/sihanoukville.jpg",
    category: "Beach",
    readTime: "5 min read"
  },
  {
    id: 6,
    title: "Apsara Dance: The Soul of Cambodian Culture",
    excerpt: "Witness the graceful Apsara dance and learn about its cultural significance.",
    author: "Culture Expert",
    date: "2024-01-03",
    image: "/assets/blog/apsara-dance.jpg",
    category: "Culture",
    readTime: "4 min read"
  },
  {
    id: 7,
    title: "Cardamom Mountains: Trekking Adventures",
    excerpt: "Embark on thrilling treks through Cambodia's lush mountain ranges.",
    author: "Adventure Seeker",
    date: "2023-12-28",
    image: "/assets/blog/cardamom-mountains.jpg",
    category: "Adventure",
    readTime: "6 min read"
  },
  {
    id: 8,
    title: "Floating Villages on Tonle Sap Lake",
    excerpt: "Experience life on the water in Cambodia's largest freshwater lake.",
    author: "Water Explorer",
    date: "2023-12-25",
    image: "/assets/blog/tonle-sap.jpg",
    category: "Nature",
    readTime: "5 min read"
  },
  {
    id: 9,
    title: "Silk Weaving Traditions in Takeo Province",
    excerpt: "Discover the ancient art of silk weaving and its role in Cambodian heritage.",
    author: "Artisan",
    date: "2023-12-20",
    image: "/assets/blog/silk-weaving.jpg",
    category: "Culture",
    readTime: "4 min read"
  },
  {
    id: 10,
    title: "Koh Rong: Island Paradise Uncovered",
    excerpt: "Escape to pristine beaches and crystal-clear waters on this tropical island.",
    author: "Island Hopper",
    date: "2023-12-18",
    image: "/assets/blog/koh-rong.jpg",
    category: "Beach",
    readTime: "5 min read"
  },
  {
    id: 11,
    title: "The Killing Fields: Remembering Cambodia's Dark History",
    excerpt: "A somber reflection on Cambodia's tragic past and path to healing.",
    author: "History Scholar",
    date: "2023-12-15",
    image: "/assets/blog/killing-fields.jpg",
    category: "History",
    readTime: "8 min read"
  },
  {
    id: 12,
    title: "Night Markets: Siem Reap After Dark",
    excerpt: "Experience the vibrant nightlife and street food scene in Siem Reap.",
    author: "Night Owl",
    date: "2023-12-12",
    image: "/assets/blog/siem-reap-night.jpg",
    category: "Travel",
    readTime: "4 min read"
  },
  {
    id: 13,
    title: "Elephant Sanctuaries: Ethical Wildlife Tourism",
    excerpt: "Learn about responsible elephant conservation and rehabilitation efforts.",
    author: "Wildlife Advocate",
    date: "2023-12-10",
    image: "/assets/blog/elephant-sanctuary.jpg",
    category: "Nature",
    readTime: "6 min read"
  },
  {
    id: 14,
    title: "Traditional Khmer Architecture",
    excerpt: "Explore the intricate designs and cultural significance of Khmer buildings.",
    author: "Architecture Buff",
    date: "2023-12-08",
    image: "/assets/blog/khmer-architecture.jpg",
    category: "Culture",
    readTime: "5 min read"
  },
  {
    id: 15,
    title: "Mekong River Cruises: Scenic Journeys",
    excerpt: "Sail along the mighty Mekong and witness breathtaking landscapes.",
    author: "River Guide",
    date: "2023-12-05",
    image: "/assets/blog/mekong-cruise.jpg",
    category: "Adventure",
    readTime: "5 min read"
  },
  {
    id: 16,
    title: "Cambodian Coffee Culture",
    excerpt: "From plantation tours to perfect brewing, discover Cambodia's coffee scene.",
    author: "Coffee Enthusiast",
    date: "2023-12-03",
    image: "/assets/blog/cambodian-coffee.jpg",
    category: "Culture",
    readTime: "4 min read"
  },
  {
    id: 17,
    title: "Battambang's Bamboo Railway",
    excerpt: "Ride the unique bamboo train through rural Cambodian countryside.",
    author: "Railway Fan",
    date: "2023-12-01",
    image: "/assets/blog/bamboo-train.jpg",
    category: "Adventure",
    readTime: "4 min read"
  },
  {
    id: 18,
    title: "Preah Vihear Temple: Mountain Majesty",
    excerpt: "Climb to one of Cambodia's most spectacular temple complexes.",
    author: "Temple Explorer",
    date: "2023-11-28",
    image: "/assets/blog/preah-vihear.jpg",
    category: "History",
    readTime: "6 min read"
  },
  {
    id: 19,
    title: "Freshwater Fishing in Kampot",
    excerpt: "Cast your line in pristine rivers and learn traditional fishing techniques.",
    author: "Angler",
    date: "2023-11-25",
    image: "/assets/blog/kampot-fishing.jpg",
    category: "Nature",
    readTime: "5 min read"
  },
  {
    id: 20,
    title: "Royal Palace Photography Tips",
    excerpt: "Capture stunning images of Phnom Penh's architectural masterpiece.",
    author: "Photographer",
    date: "2023-11-22",
    image: "/assets/blog/royal-palace.jpg",
    category: "Travel",
    readTime: "4 min read"
  },
  {
    id: 21,
    title: "Sustainable Tourism in Cambodia",
    excerpt: "How to travel responsibly and support local communities.",
    author: "Eco Traveler",
    date: "2023-11-20",
    image: "/assets/blog/sustainable-tourism.jpg",
    category: "Travel",
    readTime: "7 min read"
  }
];