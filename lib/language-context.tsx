"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Language = "en" | "km"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations = {
  en: {
    // Navigation
    "nav.destinations": "Destinations",
    "nav.experiences": "Experiences",
    "nav.planTrip": "Plan Trip",
    "nav.getStarted": "Get Started",
    "nav.brand": "Cambodia",
    "nav.signIn": "Sign In",
    "nav.signUp": "Sign Up",
    "nav.account": "Account",

    // Hero
    "hero.title": "Kingdom of Wonder",
    "hero.subtitle":
      "Journey through ancient temples, discover pristine coastlines, and immerse yourself in a culture that has captivated travelers for centuries",
    "hero.exploreBtn": "Explore Destinations",
    "hero.viewBtn": "View Experiences",
    "hero.scroll": "Scroll",

    // Featured Section
    "featured.title": "Experience Cambodia",
    "featured.subtitle":
      "A land where ancient history meets natural beauty, offering unforgettable journeys for every traveler",
    "featured.temples.title": "Ancient Temples",
    "featured.temples.desc":
      "Explore the magnificent Angkor Wat and hundreds of ancient temples that showcase Cambodia's extraordinary architectural heritage",
    "featured.coastal.title": "Coastal Paradise",
    "featured.coastal.desc":
      "Discover pristine beaches and tropical islands with crystal-clear waters perfect for relaxation and adventure",
    "featured.culture.title": "Living Culture",
    "featured.culture.desc":
      "Immerse yourself in traditional arts, exquisite cuisine, and the genuine warmth of Cambodian hospitality",

    // Destinations
    "destinations.title": "Destinations",
    "destinations.subtitle":
      "From ancient wonders to tropical paradises, discover the places that make Cambodia extraordinary",
    "destinations.explore": "Explore",
    "destinations.angkorWat": "Angkor Wat",
    "destinations.angkorWat.location": "Siem Reap",
    "destinations.angkorWat.desc": "The world's largest religious monument and a masterpiece of Khmer architecture",
    "destinations.phnomPenh": "Phnom Penh",
    "destinations.phnomPenh.location": "Capital City",
    "destinations.phnomPenh.desc": "A vibrant metropolis blending French colonial charm with modern Cambodian culture",
    "destinations.sihanoukville": "Sihanoukville",
    "destinations.sihanoukville.location": "Coastal Province",
    "destinations.sihanoukville.desc":
      "Gateway to pristine islands and some of Southeast Asia's most beautiful beaches",
    "destinations.tonleSap": "Tonlé Sap Lake",
    "destinations.tonleSap.location": "Central Cambodia",
    "destinations.tonleSap.desc": "Experience life on Southeast Asia's largest freshwater lake with floating villages",
    "destinations.battambang": "Battambang",
    "destinations.battambang.location": "Northwest Cambodia",
    "destinations.battambang.desc": "Colonial architecture, countryside charm, and the famous bamboo train experience",
    "destinations.kohRong": "Koh Rong",
    "destinations.kohRong.location": "Island Paradise",
    "destinations.kohRong.desc": "Untouched tropical island with bioluminescent waters and pristine beaches",
    "destinations.category.historical": "Historical",
    "destinations.category.urban": "Urban",
    "destinations.category.coastal": "Coastal",
    "destinations.category.nature": "Nature",
    "destinations.category.cultural": "Cultural",
    "destinations.category.island": "Island",

    // Newsletter
    "newsletter.title": "Start Your Journey",
    "newsletter.subtitle":
      "Subscribe to receive curated travel guides, insider tips, and exclusive offers for your Cambodia adventure",
    "newsletter.placeholder": "Enter your email address",
    "newsletter.subscribe": "Subscribe",
    "newsletter.count": "Join over 10,000 travelers exploring Cambodia",

    // Plan Trip
    "plan.title": "Plan Your Trip",
    "plan.subtitle": "Create your perfect Cambodian adventure",
    "plan.selectDestination": "Select Destination",
    "plan.selectDestinationPlaceholder": "Choose your destination",
    "plan.checkInDate": "Check-in Date",
    "plan.checkOutDate": "Check-out Date",
    "plan.guests": "Guests",
    "plan.guest": "guest",
    "plan.adults": "Adults",
    "plan.children": "Children",
    "plan.infants": "Infants",
    "plan.guestsInfo": "Ages 13 or above",
    "plan.childrenInfo": "Ages 2-12",
    "plan.infantsInfo": "Under 2",
    "plan.totalPrice": "Total Price",
    "plan.night": "night",
    "plan.nights": "nights",
    "plan.bookNow": "Book Now",
    "plan.bookingSuccess": "Booking request submitted successfully!",
    "plan.bookingError": "Failed to submit booking request. Please try again.",
    "plan.selectDates": "Please select dates",
    "plan.selectDestinationFirst": "Please select a destination",

    // Footer
    "footer.description":
      "Discover the Kingdom of Wonder through ancient temples, pristine beaches, and vibrant culture",
    "footer.destinations": "Destinations",
    "footer.resources": "Resources",
    "footer.contact": "Contact",
    "footer.travelGuide": "Travel Guide",
    "footer.visa": "Visa Information",
    "footer.bestTime": "Best Time to Visit",
    "footer.tips": "Travel Tips",
    "footer.faqs": "FAQs",
    "footer.copyright": "© 2025 Cambodia Tourism. All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",
  },
  km: {
    // Navigation
    "nav.destinations": "ទិសដៅ",
    "nav.experiences": "បទពិសោធន៍",
    "nav.planTrip": "រៀបចំដំណើរ",
    "nav.getStarted": "ចាប់ផ្តើម",
    "nav.brand": "កម្ពុជា",
    "nav.signIn": "ចូលគណនី",
    "nav.signUp": "ចុះឈ្មោះ",
    "nav.account": "គណនី",

    // Hero
    "hero.title": "ព្រះរាជាណាចក្រនៃភាពអស្ចារ្យ",
    "hero.subtitle": "ធ្វើដំណើរឆ្លងកាត់ប្រាសាទបុរាណ រកឃើញឆ្នេរសមុទ្រដ៏ស្អាត និងជ្រមុជក្នុងវប្បធម៌ដែលបានទាក់ទាញអ្នកទេសចរអស់រយៈពេលជាច្រើនសតវត្ស",
    "hero.exploreBtn": "ស្វែងរកទិសដៅ",
    "hero.viewBtn": "មើលបទពិសោធន៍",
    "hero.scroll": "រំកិល",

    // Featured Section
    "featured.title": "បទពិសោធន៍កម្ពុជា",
    "featured.subtitle": "ដែនដីដែលប្រវត្តិសាស្ត្របុរាណជួបនឹងសោភ័ណភាពធម្មជាតិ ផ្តល់នូវដំណើរដែលមិនអាចបំភ្លេចបានសម្រាប់អ្នកទេសចរគ្រប់រូប",
    "featured.temples.title": "ប្រាសាទបុរាណ",
    "featured.temples.desc": "ស្វែងរកប្រាសាទអង្គរវត្តដ៏អស្ចារ្យ និងប្រាសាទបុរាណរាប់រយដែលបង្ហាញពីបេតិកភណ្ឌស្ថាបត្យកម្មខ្មែរដ៏អស្ចារ្យ",
    "featured.coastal.title": "ឋានសួគ៌ឆ្នេរសមុទ្រ",
    "featured.coastal.desc": "រកឃើញឆ្នេរសមុទ្រស្អាត និងកោះត្រូពិចដែលមានទឹកថ្លាដ៏ល្អឥតខ្ចោះសម្រាប់ការសម្រាក និងការផ្សងព្រេង",
    "featured.culture.title": "វប្បធម៌រស់",
    "featured.culture.desc": "ជ្រមុជខ្លួនក្នុងសិល្បៈប្រពៃណី ម្ហូបអាហារឆ្ងាញ់ និងភាពកក់ក្តៅពិតប្រាកដនៃការស្វាគមន៍របស់ជនជាតិខ្មែរ",

    // Destinations
    "destinations.title": "ទិសដៅ",
    "destinations.subtitle": "ពីអព្ភូតហេតុបុរាណដល់ឋានសួគ៌ត្រូពិច រកឃើញកន្លែងដែលធ្វើឱ្យកម្ពុជាពិសេស",
    "destinations.explore": "ស្វែងរក",
    "destinations.angkorWat": "អង្គរវត្ត",
    "destinations.angkorWat.location": "សៀមរាប",
    "destinations.angkorWat.desc": "វិហារសាសនាធំបំផុតនៅលើពិភពលោក និងជាស្នាដៃនៃស្ថាបត្យកម្មខ្មែរ",
    "destinations.phnomPenh": "ភ្នំពេញ",
    "destinations.phnomPenh.location": "រាជធានី",
    "destinations.phnomPenh.desc": "ទីក្រុងដ៏រស់រវើកដែលរួមបញ្ចូលគ្នានូវមន្តស្រីអាណានិគមបារាំង និងវប្បធម៌កម្ពុជាសម័យទំនើប",
    "destinations.sihanoukville": "ព្រះសីហនុ",
    "destinations.sihanoukville.location": "ខេត្តឆ្នេរសមុទ្រ",
    "destinations.sihanoukville.desc": "ច្រកចូលទៅកាន់កោះស្អាត និងឆ្នេរសមុទ្រដ៏ស្រស់ស្អាតបំផុតមួយចំនួននៅអាស៊ីអាគ្នេយ៍",
    "destinations.tonleSap": "បឹងទន្លេសាប",
    "destinations.tonleSap.location": "កណ្តាលកម្ពុជា",
    "destinations.tonleSap.desc": "ជួបជាមួយជីវិតនៅលើបឹងទឹកសាបធំបំផុតនៅអាស៊ីអាគ្នេយ៍ជាមួយភូមិអណ្តែត",
    "destinations.battambang": "បាត់ដំបង",
    "destinations.battambang.location": "ភាគពាយ័ព្យកម្ពុជា",
    "destinations.battambang.desc": "ស្ថាបត្យកម្មអាណានិគម មន្តស្រីជនបទ និងបទពិសោធន៍រថភ្លើងឫស្សីដ៏ល្បីល្បាញ",
    "destinations.kohRong": "កោះរ៉ុង",
    "destinations.kohRong.location": "កោះឋានសួគ៌",
    "destinations.kohRong.desc": "កោះត្រូពិចដែលមិនទាន់ប៉ះពាល់ជាមួយទឹកពន្លឺជីវសាស្ត្រ និងឆ្នេរសមុទ្រស្អាត",
    "destinations.category.historical": "ប្រវត្តិសាស្ត្រ",
    "destinations.category.urban": "ទីក្រុង",
    "destinations.category.coastal": "ឆ្នេរសមុទ្រ",
    "destinations.category.nature": "ធម្មជាតិ",
    "destinations.category.cultural": "វប្បធម៌",
    "destinations.category.island": "កោះ",

    // Newsletter
    "newsletter.title": "ចាប់ផ្តើមដំណើររបស់អ្នក",
    "newsletter.subtitle":
      "ជាវដើម្បីទទួលបានការណែនាំការធ្វើដំណើរដែលបានជ្រើសរើស ព័ត៌មានផ្ទៃក្នុង និងការផ្តល់ជូនពិសេសសម្រាប់ការផ្សងព្រេងកម្ពុជារបស់អ្នក",
    "newsletter.placeholder": "បញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក",
    "newsletter.subscribe": "ជាវ",
    "newsletter.count": "ចូលរួមជាមួយអ្នកទេសចរជាង 10,000 នាក់កំពុងស្វែងរកកម្ពុជា",

    // Plan Trip
    "plan.title": "រៀបចំដំណើររបស់អ្នក",
    "plan.subtitle": "បង្កើតការផ្សងព្រេងកម្ពុជាដ៏ល្អឥតខ្ចោះរបស់អ្នក",
    "plan.selectDestination": "ជ្រើសរើសទិសដៅ",
    "plan.selectDestinationPlaceholder": "ជ្រើសរើសទិសដៅរបស់អ្នក",
    "plan.checkInDate": "កាលបរិច្ឆេទចូល",
    "plan.checkOutDate": "កាលបរិច្ឆេទចេញ",
    "plan.guests": "ភ្ញៀវ",
    "plan.guest": "ភ្ញៀវ",
    "plan.adults": "មនុស្សពេញវ័យ",
    "plan.children": "កុមារ",
    "plan.infants": "ទារក",
    "plan.guestsInfo": "អាយុ 13 ឆ្នាំឬលើស",
    "plan.childrenInfo": "អាយុ 2-12 ឆ្នាំ",
    "plan.infantsInfo": "ក្រោម 2 ឆ្នាំ",
    "plan.totalPrice": "តម្លៃសរុប",
    "plan.night": "យប់",
    "plan.nights": "យប់",
    "plan.bookNow": "កក់ឥឡូវ",
    "plan.bookingSuccess": "សំណើកក់ត្រូវបានដាក់ស្នើដោយជោគជ័យ!",
    "plan.bookingError": "មិនអាចដាក់ស្នើកក់បានទេ។ សូមព្យាយាមម្តងទៀត។",
    "plan.selectDates": "សូមជ្រើសរើសកាលបរិច្ឆេទ",
    "plan.selectDestinationFirst": "សូមជ្រើសរើសទិសដៅជាមុនសិន",

    // Footer
    "footer.description": "រកឃើញព្រះរាជាណាចក្រនៃភាពអស្ចារ្យតាមរយៈប្រាសាទបុរាណ ឆ្នេរសមុទ្រស្អាត និងវប្បធម៌រស់រវើក",
    "footer.destinations": "ទិសដៅ",
    "footer.resources": "ធនធាន",
    "footer.contact": "ទំនាក់ទំនង",
    "footer.travelGuide": "មគ្គុទ្ទេសក៍ការធ្វើដំណើរ",
    "footer.visa": "ព័ត៌មានទិដ្ឋាការ",
    "footer.bestTime": "ពេលវេលាល្អបំផុតក្នុងការទស្សនា",
    "footer.tips": "ព័ត៌មានជំនួយការធ្វើដំណើរ",
    "footer.faqs": "សំណួរញឹកញាប់",
    "footer.copyright": "© 2025 ទេសចរណ៍កម្ពុជា។ រក្សាសិទ្ធិគ្រប់យ៉ាង។",
    "footer.privacy": "គោលការណ៍ភាពឯកជន",
    "footer.terms": "លក្ខខណ្ឌសេវាកម្ម",
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")
  const [isLoading, setIsLoading] = useState(true)

  // Load saved language preference on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load saved language preference
      const savedLanguage = localStorage.getItem('language') as Language
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'km')) {
        setLanguage(savedLanguage)
        document.documentElement.setAttribute('data-language', savedLanguage)
      } else {
        // Set default language
        document.documentElement.setAttribute('data-language', 'en')
      }
      setIsLoading(false)
    }
  }, [])

  // Update document attribute and save to localStorage when language changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-language', language)
      localStorage.setItem('language', language)
    }
  }, [language])

  const t = (key: string): string => {
    return translations[language][key as keyof (typeof translations)["en"]] || key
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
