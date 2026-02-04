'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

type Language = 'en' | 'km'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.tours': 'Tours',
    'nav.experiences': 'Experiences',
    'nav.destinations': 'Destinations',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.login': 'Login',
    'nav.signup': 'Sign Up',
    'nav.admin': 'Admin Dashboard',
    'nav.logout': 'Logout',
    
    // Common
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.confirm': 'Confirm',
    
    // Form Fields
    'form.firstName': 'First Name',
    'form.lastName': 'Last Name',
    'form.email': 'Email Address',
    'form.phone': 'Phone Number',
    'form.date': 'Date',
    'form.guests': 'Number of Guests',
    'form.message': 'Message',
    'form.password': 'Password',
    'form.confirmPassword': 'Confirm Password',
    
    // Placeholders
    'placeholder.firstName': 'Enter your first name',
    'placeholder.lastName': 'Enter your last name',
    'placeholder.email': 'Enter your email address',
    'placeholder.phone': 'Enter your phone number',
    'placeholder.message': 'Enter your message',
    'placeholder.search': 'Search tours, destinations...',
    
    // Booking
    'booking.title': 'Book Your Tour',
    'booking.selectDate': 'Select Date',
    'booking.selectGuests': 'Select Number of Guests',
    'booking.total': 'Total Price',
    'booking.confirm': 'Confirm Booking',
    'booking.success': 'Booking confirmed successfully!',
    'booking.error': 'Failed to create booking',
    
    // Admin
    'admin.dashboard': 'Dashboard',
    'admin.users': 'Users',
    'admin.bookings': 'Bookings',
    'admin.destinations': 'Destinations',
    'admin.tours': 'Tours',
    'admin.settings': 'Settings',
    'admin.statistics': 'Statistics',
    
    // Status
    'status.pending': 'Pending',
    'status.confirmed': 'Confirmed',
    'status.completed': 'Completed',
    'status.cancelled': 'Cancelled',
    'status.active': 'Active',
    'status.inactive': 'Inactive',
  },
  km: {
    // Navigation
    'nav.home': 'ទំព័រដើម',
    'nav.tours': 'ដំណើរកម្សាន្ត',
    'nav.experiences': 'បទពិសោធន៍',
    'nav.destinations': 'គោលដៅ',
    'nav.about': 'អំពីយើង',
    'nav.contact': 'ទំនាក់ទំនង',
    'nav.login': 'ចូលប្រើប្រាស់',
    'nav.signup': 'ចុះឈ្មោះ',
    'nav.admin': 'ផ្ទាំងគ្រប់គ្រង',
    'nav.logout': 'ចាកចេញ',
    
    // Common
    'common.search': 'ស្វែងរក',
    'common.filter': 'ជ្រើសរើស',
    'common.sort': 'តម្រៀប',
    'common.submit': 'ដាក់ស្នើ',
    'common.cancel': 'បោះបង់',
    'common.save': 'រក្សាទុក',
    'common.delete': 'លុប',
    'common.edit': 'កែសម្រួល',
    'common.view': 'មើល',
    'common.loading': 'កំពុងផ្ទុក...',
    'common.error': 'កំហុស',
    'common.success': 'ជោគជ័យ',
    'common.confirm': 'បញ្ជាក់',
    
    // Form Fields
    'form.firstName': 'នាមខ្លួន',
    'form.lastName': 'នាមត្រកូល',
    'form.email': 'អ៊ីមែល',
    'form.phone': 'លេខទូរស័ព្ទ',
    'form.date': 'កាលបរិច្ឆេទ',
    'form.guests': 'ចំនួនភ្ញៀវ',
    'form.message': 'សារ',
    'form.password': 'ពាក្យសម្ងាត់',
    'form.confirmPassword': 'បញ្ជាក់ពាក្យសម្ងាត់',
    
    // Placeholders
    'placeholder.firstName': 'បញ្ចូលនាមខ្លួន',
    'placeholder.lastName': 'បញ្ចូលនាមត្រកូល',
    'placeholder.email': 'បញ្ចូលអ៊ីមែល',
    'placeholder.phone': 'បញ្ចូលលេខទូរស័ព្ទ',
    'placeholder.message': 'បញ្ចូលសារ',
    'placeholder.search': 'ស្វែងរកដំណើរកម្សាន្ត, គោលដៅ...',
    
    // Booking
    'booking.title': 'កក់ដំណើរកម្សាន្ត',
    'booking.selectDate': 'ជ្រើសរើសកាលបរិច្ឆេទ',
    'booking.selectGuests': 'ជ្រើសរើសចំនួនភ្ញៀវ',
    'booking.total': 'តម្លៃសរុប',
    'booking.confirm': 'បញ្ជាក់ការកក់',
    'booking.success': 'បានកក់ដោយជោគជ័យ!',
    'booking.error': 'បរាជ័យក្នុងការកក់',
    
    // Admin
    'admin.dashboard': 'ផ្ទាំងគ្រប់គ្រង',
    'admin.users': 'អ្នកប្រើប្រាស់',
    'admin.bookings': 'ការកក់',
    'admin.destinations': 'គោលដៅ',
    'admin.tours': 'ដំណើរកម្សាន្ត',
    'admin.settings': 'ការកំណត់',
    'admin.statistics': 'ស្ថិតិ',
    
    // Status
    'status.pending': 'កំពុងរង់ចាំ',
    'status.confirmed': 'បានបញ្ជាក់',
    'status.completed': 'បានបញ្ចប់',
    'status.cancelled': 'បានបោះបង់',
    'status.active': 'សកម្ម',
    'status.inactive': 'អសកម្ម',
  },
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    // Load saved language preference
    const savedLanguage = localStorage.getItem('language') as Language
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'km')) {
      setLanguage(savedLanguage)
    }
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
  }

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
