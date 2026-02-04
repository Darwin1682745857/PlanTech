"use client"

import { useLanguage } from "@/lib/language-context"
import Link from "next/link"
import { ArrowUpRight, Sparkles } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function FeaturedSection() {
  const { t } = useLanguage()

  const experiences = [
    {
      id: "temples",
      icon: "🏛️",
      titleKey: "featured.temples.title",
      descKey: "featured.temples.desc",
      link: "/plan?category=historical",
      buttonText: "Explore Temples",
      gradient: "from-amber-500/20 to-orange-500/20",
      iconBg: "bg-amber-100 dark:bg-amber-900/30",
      iconColor: "text-amber-600 dark:text-amber-400",
    },
    {
      id: "coastal",
      icon: "🏖️",
      titleKey: "featured.coastal.title",
      descKey: "featured.coastal.desc",
      link: "/plan?category=coastal",
      buttonText: "Explore Beaches",
      gradient: "from-blue-500/20 to-cyan-500/20",
      iconBg: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      id: "culture",
      icon: "🎭",
      titleKey: "featured.culture.title",
      descKey: "featured.culture.desc",
      link: "/plan?category=cultural",
      buttonText: "Explore Culture",
      gradient: "from-purple-500/20 to-pink-500/20",
      iconBg: "bg-purple-100 dark:bg-purple-900/30",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
  ]

  return (
    <section className="py-24 lg:py-32 relative overflow-hidden" id="about">
      {/* Low Light Background with 50% opacity */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/30 to-background/50 opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent opacity-50" />
      
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <Badge variant="outline" className="mb-4 text-sm font-medium px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 mr-2 inline" />
            Cambodia Experiences
          </Badge>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">
            {t("featured.title")}
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-pretty">
            {t("featured.subtitle")}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {experiences.map((experience) => (
            <Link 
              key={experience.id}
              href={experience.link}
              className="group block"
            >
              <Card className={`relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 h-full transform hover:-translate-y-2 bg-gradient-to-br ${experience.gradient}`}>
                <CardContent className="p-8">
                  {/* Icon with gradient background */}
                  <div className={`w-20 h-20 rounded-2xl ${experience.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-lg`}>
                    <span className="text-4xl">{experience.icon}</span>
                  </div>

                  <h3 className="font-serif text-2xl lg:text-3xl font-bold mb-4 text-foreground group-hover:text-primary transition-colors">
                    {t(experience.titleKey)}
                  </h3>
                  
                  <p className="text-muted-foreground leading-relaxed text-pretty mb-6 min-h-[80px]">
                    {t(experience.descKey)}
                  </p>

                  {/* Enhanced Button */}
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:text-primary/80 group-hover:gap-3 transition-all">
                    <span className="relative">
                      {experience.buttonText}
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>

                  {/* Decorative corner accent */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/20 to-transparent rounded-bl-full transform translate-x-8 -translate-y-8 group-hover:translate-x-6 group-hover:-translate-y-6 transition-transform duration-500"></div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
