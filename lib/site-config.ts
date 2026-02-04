/**
 * Site Configuration - Enable/Disable Features & Adjust Settings
 * 
 * Change these values to customize your website behavior.
 * Set to `true` to enable, `false` to disable features.
 */

export const siteConfig = {
  // ==================== FEATURE FLAGS ====================
  features: {
    // Show/Hide the search bar on pages
    showSearch: true,
    
    // Show/Hide filters (category, price range, etc.)
    showFilters: true,
    
    // Enable/Disable booking functionality
    enableBooking: true,
    
    // Enable/Disable reviews & ratings
    enableReviews: true,
    
    // Show/Hide the wishlist feature
    showWishlist: true,
    
    // Enable/Disable user registration
    enableRegistration: true,
    
    // Show/Hide featured badges
    showFeaturedBadges: true,
    
    // Enable/Disable sharing functionality
    enableSharing: true,
    
    // Show/Hide price on cards
    showPrices: true,
    
    // Show/Hide ratings on cards
    showRatings: true,
  },

  // ==================== DISPLAY SETTINGS ====================
  display: {
    // Number of items per page (pagination)
    itemsPerPage: 12,
    
    // Number of featured items to show on homepage
    featuredItemsCount: 6,
    
    // Maximum items in "Related" sections
    relatedItemsCount: 4,
    
    // Number of reviews to show initially
    reviewsToShow: 5,
    
    // Hero section height (in vh units)
    heroHeight: 80,
    
    // Card image aspect ratio (16/9, 4/3, 1/1)
    cardAspectRatio: "16/9",
  },

  // ==================== HOMEPAGE SECTIONS ====================
  homepage: {
    // Show/Hide hero section
    showHero: true,
    
    // Show/Hide statistics section
    showStats: true,
    
    // Show/Hide featured destinations
    showFeaturedDestinations: true,
    
    // Show/Hide featured tours
    showFeaturedTours: true,
    
    // Show/Hide featured experiences
    showFeaturedExperiences: true,
    
    // Show/Hide testimonials
    showTestimonials: true,
    
    // Show/Hide newsletter signup
    showNewsletter: true,
    
    // Show/Hide "Why Choose Us" section
    showWhyChooseUs: true,
  },

  // ==================== ADMIN SETTINGS ====================
  admin: {
    // Items per page in admin tables
    itemsPerPage: 10,
    
    // Show/Hide analytics dashboard
    showAnalytics: true,
    
    // Enable/Disable user management
    enableUserManagement: true,
    
    // Show/Hide quick actions
    showQuickActions: true,
  },

  // ==================== PRICE & CURRENCY ====================
  pricing: {
    // Currency symbol
    currencySymbol: "$",
    
    // Currency code
    currencyCode: "USD",
    
    // Show decimal places (true = $45.00, false = $45)
    showDecimals: false,
    
    // Minimum booking amount
    minBookingAmount: 10,
    
    // Maximum booking amount
    maxBookingAmount: 10000,
  },

  // ==================== CONTACT & BUSINESS INFO ====================
  contact: {
    // Business email
    email: "info@cambodia-tourism.com",
    
    // Business phone
    phone: "+855 23 123 456",
    
    // Business address
    address: "Phnom Penh, Cambodia",
    
    // Social media links
    social: {
      facebook: "https://facebook.com/cambodiatourism",
      instagram: "https://instagram.com/cambodiatourism",
      twitter: "https://twitter.com/cambodiatourism",
      youtube: "https://youtube.com/cambodiatourism",
    },
  },

  // ==================== SEO & META ====================
  seo: {
    siteName: "Explore Cambodia",
    defaultTitle: "Explore Cambodia - Discover the Kingdom of Wonder",
    defaultDescription: "Discover Cambodia's ancient temples, pristine beaches, and vibrant culture. Book tours, experiences, and destinations.",
    keywords: "Cambodia, tourism, Angkor Wat, Siem Reap, Phnom Penh, travel",
  },
};

// Type for the config
export type SiteConfig = typeof siteConfig;
