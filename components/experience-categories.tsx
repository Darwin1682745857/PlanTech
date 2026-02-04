import { Card } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";

const categories = [
  {
    name: "Temple Tours",
    image: "/angkor-temple-cambodia-ancient.jpg",
    href: "/tours?category=temple",
  },
  {
    name: "Beach Escapes",
    image: "/cambodia-beach-tropical-paradise.jpg",
    href: "/destinations?category=Beach",
  },
  {
    name: "Cultural Heritage",
    image: "/cambodian-culture-traditional-dance.jpg",
    href: "/experiences?category=Cultural",
  },
  {
    name: "Food & Cuisine",
    image: "/cambodian-food-amok-cuisine.jpg",
    href: "/experiences?category=Culinary",
  },
  {
    name: "Adventure",
    image:
      "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800&q=80",
    href: "/experiences?category=Adventure",
  },
];

export function ExperienceCategories() {
  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-cambodia-500 text-xs font-semibold uppercase tracking-wider mb-2 block">
            Categories
          </span>
          <h2 className="text-2xl md:text-3xl font-bold mb-3 text-gray-900">
            Discover Travel Experiences
          </h2>
          <p className="text-base text-gray-500 max-w-2xl mx-auto leading-relaxed">
            From ancient temples to pristine beaches, Cambodia offers
            unforgettable moments that will stay with you forever
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category, index) => (
            <Link key={index} href={category.href}>
              <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-gray-200 rounded-2xl py-0 gap-0">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={category.image || "/placeholder.svg"}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-white font-bold text-center text-base">
                      {category.name}
                    </h3>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
