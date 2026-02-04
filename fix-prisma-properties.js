const fs = require('fs');
const path = require('path');

// Define the replacements
const replacements = {
  'prisma.adminUser': 'prisma.admin_users', 
  'prisma.user': 'prisma.users',
  'prisma.userss': 'prisma.users',
  'prisma.destination': 'prisma.destinations',
  'prisma.destinationss': 'prisma.destinations',
  'prisma.attraction': 'prisma.attractions',
  'prisma.tour': 'prisma.tours',
  'prisma.tourss': 'prisma.tours',
  'prisma.tourPricing': 'prisma.tour_pricing',
  'prisma.toursPricing': 'prisma.tour_pricing',
  'prisma.tourAvailability': 'prisma.tour_availability',
  'prisma.toursAvailability': 'prisma.tour_availability',
  'prisma.experience': 'prisma.experiences',
  'prisma.experiencess': 'prisma.experiences',
  'prisma.review': 'prisma.reviews',
  'prisma.reviewss': 'prisma.reviews',
  'prisma.reviews_responses': 'prisma.review_responses',
  'prisma.blog': 'prisma.blogs',
  'prisma.booking': 'prisma.bookings',
  'prisma.bookingss': 'prisma.bookings',
  'prisma.bookings_tours': 'prisma.booking_tours',
  'prisma.bookings_experiences': 'prisma.booking_experiences',
  'prisma.bookings_destinations': 'prisma.booking_destinations',
  'prisma.bookingDestination': 'prisma.booking_destinations',
  'prisma.bookingsDestination': 'prisma.booking_destinations',
  'prisma.bookingExperience': 'prisma.booking_experiences',
  'prisma.bookingsExperience': 'prisma.booking_experiences',
  'prisma.bookingsTour': 'prisma.booking_tours',
  'prisma.promoCode': 'prisma.promo_codes',
  'prisma.weatherInfo': 'prisma.weather_info',
  'prisma.fAQ': 'prisma.faqs',
  'prisma.testimonial': 'prisma.testimonials',
  'prisma.message': 'prisma.messages',
  'prisma.messagess': 'prisma.messages',
  'prisma.notification': 'prisma.notifications',
  'prisma.loyaltyPoint': 'prisma.loyalty_points',
  // Include properties in objects
  'user:': 'users:',
  'user: {': 'users: {',
  'destination:': 'destinations:',
  'destination: {': 'destinations: {',
  'review:': 'reviews:',
  'review: {': 'reviews: {',
  'booking:': 'bookings:',
  'booking: {': 'bookings: {',
  'tour:': 'tours:',
  'tour: {': 'tours: {',
  'experience:': 'experiences:',
  'experience: {': 'experiences: {'
};

// Function to process a file
function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    for (const [oldStr, newStr] of Object.entries(replacements)) {
      if (content.includes(oldStr)) {
        content = content.replace(new RegExp(oldStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newStr);
        modified = true;
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed: ${filePath}`);
    }
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
  }
}

// Function to walk through directory
function walkDirectory(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
      walkDirectory(filePath);
    } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx'))) {
      processFile(filePath);
    }
  }
}

// Start processing from current directory
console.log('Starting to fix Prisma property names...');
walkDirectory('.');
console.log('Finished fixing Prisma property names.');