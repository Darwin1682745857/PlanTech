/**
 * Filter Constants - Centralized configuration for filters across the application
 * Following best practices for maintainability and consistency
 */

// Price Range Configurations
export const PRICE_RANGES = {
  destinations: [
    { value: "all", label: "All Prices" },
    { value: "budget", label: "Budget (< $100)" },
    { value: "moderate", label: "Moderate ($100-$300)" },
    { value: "luxury", label: "Luxury ($300+)" },
  ],
  tours: [
    { value: "all", label: "All Prices" },
    { value: "under-50", label: "Under $50" },
    { value: "50-100", label: "$50-$100" },
    { value: "over-100", label: "Over $100" },
  ],
  experiences: [
    { value: "all", label: "All Prices" },
    { value: "under-30", label: "Under $30" },
    { value: "30-50", label: "$30-$50" },
    { value: "50-100", label: "$50-$100" },
    { value: "over-100", label: "Over $100" },
  ],
};

// Price Range Labels for Active Filters Display
export const PRICE_RANGE_LABELS: Record<string, string> = {
  budget: "Budget (< $100)",
  moderate: "Moderate ($100-$300)",
  luxury: "Luxury ($300+)",
  "under-30": "Under $30",
  "30-50": "$30-$50",
  "under-50": "Under $50",
  "50-100": "$50-$100",
  "over-100": "Over $100",
};

// Price Range Filter Logic
export const filterByPriceRange = {
  destinations: (price: number, range: string): boolean => {
    switch (range) {
      case "budget":
        return price < 100;
      case "moderate":
        return price >= 100 && price < 300;
      case "luxury":
        return price >= 300;
      default:
        return true;
    }
  },
  tours: (price: number, range: string): boolean => {
    switch (range) {
      case "under-50":
        return price < 50;
      case "50-100":
        return price >= 50 && price <= 100;
      case "over-100":
        return price > 100;
      default:
        return true;
    }
  },
  experiences: (price: number, range: string): boolean => {
    switch (range) {
      case "under-30":
        return price < 30;
      case "30-50":
        return price >= 30 && price <= 50;
      case "50-100":
        return price > 50 && price <= 100;
      case "over-100":
        return price > 100;
      default:
        return true;
    }
  },
};

// Category Configurations
export const CATEGORIES = {
  destinations: ["all", "temple", "beach", "palace", "nature", "cultural"],
  tours: ["all", "cultural", "adventure", "nature", "historical"],
  experiences: [
    "all",
    "cultural",
    "culinary",
    "adventure",
    "relaxation",
    "photography",
  ],
};

// Difficulty Levels
export const DIFFICULTY_LEVELS = [
  { value: "all", label: "All Levels" },
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "challenging", label: "Challenging" },
];

// Duration Options
export const DURATION_OPTIONS = [
  { value: "all", label: "Any Duration" },
  { value: "half-day", label: "Half Day" },
  { value: "1-day", label: "1 Day" },
  { value: "2-3-days", label: "2-3 Days" },
  { value: "multi-day", label: "Multi-Day" },
];

// Sort Options
export const SORT_OPTIONS = {
  destinations: [
    { value: "featured", label: "Featured" },
    { value: "rating", label: "Highest Rated" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "name", label: "Name A-Z" },
  ],
  tours: [
    { value: "featured", label: "Featured" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "duration", label: "Duration" },
  ],
  experiences: [
    { value: "featured", label: "Featured" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "rating", label: "Highest Rated" },
  ],
};

// Helper function to capitalize category labels
export const formatCategoryLabel = (category: string): string => {
  return category.charAt(0).toUpperCase() + category.slice(1);
};
