# Cambodia Tourism Collection - Project Instructions

- [x] Verify that the copilot-instructions.md file in the .github directory is created.
- [x] Clarify Project Requirements - Next.js tourism website for Cambodia
- [x] Scaffold the Project - Project structure created
- [x] Customize the Project - Components and pages created with dynamic features
- [x] Install Required Extensions - No extensions needed
- [x] Compile the Project - Dependencies installed successfully
- [x] Create and Run Task - Development server task created and running
- [x] Launch the Project - Running at http://localhost:3000
- [x] Ensure Documentation is Complete - README.md updated with full API documentation
- [x] Add Backend API - 8 API endpoints created (5 public + 3 auth)
- [x] Add Dynamic Features - Interactive components with state management
- [x] Add User Authentication - Login/Register system implemented
- [x] Add Admin Dashboard - Full admin panel with user management
- [x] Fix Tour Booking System - Tour IDs synchronized with database
- [x] Add 13 New Features - Weather, Compare, Live Chat, Tour Guide, etc.

## Project Type
Full-stack Next.js tourism website with Authentication, Role-based Access Control, and Admin Panel

## Summary
✅ Complete full-stack application with 13 NEW FEATURES successfully implemented!

The Cambodia Tourism Collection website is now live at http://localhost:3001

### 🆕 NEW FEATURES ADDED:

#### 1. Weather Information Widget
- Real-time weather display using Open-Meteo API (free, no API key needed)
- Shows temperature, humidity, wind speed, and weather conditions
- Auto-updates based on destination coordinates
- Component: `components/weather-widget.tsx`

#### 2. Nearby Attractions
- Shows related destinations, experiences, or tours near current location
- Uses Haversine formula for distance calculation
- Displays up to 4 nearby items with images and ratings
- Component: `components/nearby-attractions.tsx`

#### 3. Cancellation Policy Display
- Three policy types: Flexible, Moderate, Strict
- Visual refund schedule with icons
- Compact mode for booking cards
- Component: `components/cancellation-policy.tsx`

#### 4. Itinerary/Schedule Timeline
- Visual timeline with time-based coloring (morning/afternoon/evening)
- Custom icons for different activity types
- Default schedule if no custom data provided
- Component: `components/itinerary-timeline.tsx`

#### 5. Comparison Feature
- Compare up to 4 tours/experiences/destinations side-by-side
- Floating compare bar at bottom of screen
- Full comparison modal with all details
- localStorage persistence
- Component: `components/compare-feature.tsx`

#### 6. Currency Converter
- Support for 5 currencies: USD, EUR, KHR, THB, CNY
- Automatic price conversion throughout the site
- Currency selector dropdown
- Saves preference to localStorage
- Context: `contexts/currency-context.tsx`

#### 7. Group Discount Calculator
- Automatic discount tiers (5% for 4-6, 10% for 7-10, 15% for 11-15, 20% for 16+)
- Real-time price calculation
- Visual discount badges
- Hint for next tier savings
- Component: `components/group-discount.tsx`

#### 8. Live Chat Support Widget
- Floating chat button with online indicator
- Quick reply buttons for common questions
- Auto-responses for FAQs
- Message history with timestamps
- Component: `components/live-chat-widget.tsx`

#### 9. Tour Guide Profiles
- Display guide info: photo, rating, experience, languages
- Specialties badges
- Verified guide indicator
- Compact and full display modes
- Component: `components/tour-guide-profile.tsx`

#### 10. Push Notifications Center
- Browser push notification support
- Permission request flow
- Notification categories: promo, booking, reminder
- Mark as read/unread functionality
- Component: `components/notification-center.tsx`

#### 11. Related/Similar Tours
- Shows related items based on category
- Automatic filtering by type
- Responsive grid layout
- Component: `components/related-tours.tsx`

#### 12. Language Options (Enhanced)
- 6 languages: English, Khmer, Chinese, Japanese, Korean, French
- Translation dictionary for common UI elements
- Language selector with flags
- Saves preference to localStorage
- Context: `contexts/language-context-new.tsx`

### Authentication & Users:
- User registration and login system
- Role-based access control (User/Admin)
- Session management with React Context
- Protected admin routes
- Demo accounts available:
  * Admin: admin@cambodia-tourism.com / admin123
  * User: user@example.com / user123

### Admin Features (/admin):
- User management dashboard
- System statistics overview
- Review monitoring
- User analytics
- Delete user functionality
- Recent activity tracking
- Protected admin-only access

### Frontend Features:
- Modern responsive design with Tailwind CSS
- TypeScript for type safety
- Bilingual support (English and Khmer)
- 8 popular tourist destinations showcased
- Dynamic search and filtering
- Category-based filtering (Temple, Beach, Palace, Nature)
- Sort by rating, popularity, or name
- Interactive destination modals
- Real-time statistics dashboard
- Booking request system
- Review and rating system
- Contact form with validation
- User profile menu
- Authentication modal
- Interactive maps with OpenStreetMap/Leaflet
- Photo gallery with lightbox

### Backend API Features:
Public Endpoints:
- `/api/destinations` - List all destinations with filtering/sorting
- `/api/destinations/[id]` - Get destination details
- `/api/reviews` - GET/POST reviews
- `/api/bookings` - POST booking requests
- `/api/contact` - POST contact messages
- `/api/stats` - GET tourism statistics

Authentication Endpoints:
- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/auth/logout` - User logout

Admin Endpoints (Protected):
- `/api/admin/stats` - GET admin statistics
- `/api/admin/users` - GET/DELETE user management

### Components Created:
**New Components:**
- WeatherWidget - Real-time weather display
- NearbyAttractions - Location-based suggestions
- CancellationPolicy - Refund policy display
- ItineraryTimeline - Tour schedule visualization
- CompareBar & AddToCompareButton - Comparison feature
- LiveChatWidget - Customer support chat
- TourGuideProfile - Guide information display
- GroupDiscountCalculator - Dynamic pricing
- NotificationCenter - Push notifications
- RelatedTours - Similar items display
- CurrencySelector - Multi-currency support
- LanguageSelector - Multi-language support

**Existing Components:**
- Header - Navigation with auth and user menu
- Hero - Eye-catching introduction
- StatsSection - Live statistics dashboard
- DestinationsNew - Dynamic filterable destinations list
- DestinationCard - Interactive destination cards
- DestinationModal - Detailed view with booking and reviews
- BookingForm - Booking request with validation
- ReviewSection - Display and submit reviews
- ContactForm - Contact form with validation
- AuthModal - Login/Register modal
- UserMenu - User profile dropdown
- Footer - Footer with links and info
- LocationMap - Interactive OpenStreetMap
- GoogleMapsLink - Google Maps integration

### Data Layer:
- TypeScript interfaces for type safety
- MySQL database with Prisma ORM
- User management system
- Structured data for destinations, tours, experiences
- Review system with ratings
- Authentication context for state management
- Currency and Language contexts

To run the project:
- Development: `npm run dev`
- Build: `npm run build`
- Production: `npm start`
- Lint: `npm run lint`

Access the admin dashboard:
1. Sign in with admin credentials
2. Navigate to /admin or click "Admin Dashboard" in user menu

Future enhancements ready:
- Database integration (PostgreSQL/MongoDB)
- JWT tokens for authentication
- Password hashing (bcrypt)
- Image uploads
- Payment processing
- Email notifications
- User profiles
- Booking history
- Two-factor authentication
