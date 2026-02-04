import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding chat auto-responses...')

  const autoResponses = [
    {
      trigger: 'book',
      response: 'To book a tour, visit our Tours page and select your preferred tour. You can also call us at +855-123-456-789 for assistance.',
      category: 'Booking',
      isActive: true,
      priority: 10,
    },
    {
      trigger: 'price',
      response: 'Our tour prices vary based on duration and group size. Visit individual tour pages for detailed pricing or contact us for custom quotes.',
      category: 'Pricing',
      isActive: true,
      priority: 9,
    },
    {
      trigger: 'cancel',
      response: 'Our cancellation policy: Free cancellation up to 48 hours before the tour. 50% refund for cancellations within 24-48 hours. No refund for cancellations less than 24 hours.',
      category: 'Policy',
      isActive: true,
      priority: 8,
    },
    {
      trigger: 'refund',
      response: 'Refunds are processed within 5-7 business days. Full refund for cancellations made 48+ hours in advance. Contact support@explorecambodia.com for refund requests.',
      category: 'Policy',
      isActive: true,
      priority: 8,
    },
    {
      trigger: 'hello',
      response: 'Hello! Welcome to Explore Cambodia Support. How can I help you today?',
      category: 'Greeting',
      isActive: true,
      priority: 5,
    },
    {
      trigger: 'hi',
      response: 'Hi there! Welcome to Explore Cambodia. What can I help you with?',
      category: 'Greeting',
      isActive: true,
      priority: 5,
    },
    {
      trigger: 'hours',
      response: 'We operate tours from 6:00 AM to 6:00 PM daily. Our customer support is available 24/7 online.',
      category: 'General',
      isActive: true,
      priority: 6,
    },
    {
      trigger: 'contact',
      response: 'You can reach us at: Email: support@explorecambodia.com | Phone: +855-123-456-789 | Or use this live chat!',
      category: 'Contact',
      isActive: true,
      priority: 7,
    },
    {
      trigger: 'guide',
      response: 'All our tour guides are licensed, experienced locals fluent in English. Private guide upgrades are available for most tours.',
      category: 'Tours',
      isActive: true,
      priority: 6,
    },
    {
      trigger: 'group',
      response: 'We offer group discounts! 5% off for 4-6 people, 10% off for 7-10, 15% off for 11-15, and 20% off for 16+ guests.',
      category: 'Pricing',
      isActive: true,
      priority: 7,
    },
    {
      trigger: 'temple',
      response: 'We offer amazing temple tours including Angkor Wat, Bayon, Ta Prohm, and more! Check our Experiences page for temple tours.',
      category: 'Tours',
      isActive: true,
      priority: 6,
    },
    {
      trigger: 'angkor',
      response: 'Angkor Wat tours start from $49 per person. We offer sunrise, sunset, and full-day options. Would you like me to help you book?',
      category: 'Tours',
      isActive: true,
      priority: 7,
    },
    {
      trigger: 'siem reap',
      response: 'Siem Reap is our most popular destination! We offer Angkor temple tours, floating village visits, cooking classes, and more.',
      category: 'Destinations',
      isActive: true,
      priority: 6,
    },
    {
      trigger: 'phnom penh',
      response: 'Phnom Penh offers the Royal Palace, Tuol Sleng Museum, Killing Fields tours, and amazing food tours. Check our Experiences page!',
      category: 'Destinations',
      isActive: true,
      priority: 6,
    },
    {
      trigger: 'payment',
      response: 'We accept major credit cards (Visa, Mastercard), PayPal, and local payment methods. All payments are secure and encrypted.',
      category: 'Payment',
      isActive: true,
      priority: 7,
    },
    {
      trigger: 'thanks',
      response: "You're welcome! Is there anything else I can help you with?",
      category: 'Greeting',
      isActive: true,
      priority: 4,
    },
    {
      trigger: 'thank you',
      response: "You're welcome! Feel free to ask if you have any other questions. Have a great day!",
      category: 'Greeting',
      isActive: true,
      priority: 4,
    },
    {
      trigger: 'bye',
      response: 'Thank you for chatting with Explore Cambodia! Have a wonderful trip planning experience. 🇰🇭',
      category: 'Greeting',
      isActive: true,
      priority: 3,
    },
  ]

  // Clear existing auto-responses
  await prisma.chat_auto_responses.deleteMany({})

  // Create all auto-responses
  await prisma.chat_auto_responses.createMany({
    data: autoResponses,
  })

  console.log(`✅ Added ${autoResponses.length} auto-responses`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
