import { NextResponse } from "next/server";

// Default promotional banners (fallback)
const defaultBanners = [
  {
    id: 1,
    title: "Early Bird Special",
    subtitle: "Book Now & Save",
    description: "Get 20% off on all temple tours when you book 7 days in advance",
    image: "/angkor-wat-sunrise-temple.jpg",
    buttonText: "Book Now",
    buttonLink: "/tours",
    promoCode: "EARLYBIRD20",
    discount: "20% OFF",
    bgColor: "from-cambodia-600 to-heritage-600",
    active: true,
  },
  {
    id: 2,
    title: "Weekend Getaway",
    subtitle: "Beach Paradise Awaits",
    description: "Explore Sihanoukville beaches with exclusive weekend packages",
    image: "/sihanoukville-beach-cambodia.png",
    buttonText: "View Deals",
    buttonLink: "/destinations",
    promoCode: "BEACH25",
    discount: "25% OFF",
    bgColor: "from-temple-600 to-cambodia-600",
    active: true,
  },
  {
    id: 3,
    title: "Cultural Experience",
    subtitle: "Immerse Yourself",
    description: "Free cooking class with every cultural experience booking",
    image: "/phnom-penh-royal-palace.png",
    buttonText: "Explore",
    buttonLink: "/experiences",
    discount: "FREE BONUS",
    bgColor: "from-heritage-600 to-temple-600",
    active: true,
  },
];

export async function GET() {
  // Return default banners
  // In production, you would fetch from database:
  // const banners = await prisma.promoBanner.findMany({ where: { active: true }, orderBy: { order: "asc" } });
  return NextResponse.json({ success: true, data: defaultBanners });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // In production, save to database:
    // const banner = await prisma.promoBanner.create({ data: { ... } });
    
    // For now, just return the created banner
    const newBanner = {
      id: Date.now(),
      ...body,
      active: body.active ?? true,
    };

    return NextResponse.json({ success: true, data: newBanner });
  } catch (error) {
    console.error("Error creating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create banner" },
      { status: 500 }
    );
  }
}
