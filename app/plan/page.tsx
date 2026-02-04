"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, MapPin, Users, Phone, Mail, Send, Star, Clock, DollarSign } from "lucide-react"
import { PageSpinner } from "@/components/ui/spinner"

// Force dynamic rendering to avoid useLanguage issues during static generation
export const dynamic = "force-dynamic"

interface Destination {
  id: string
  name: string
  nameKm: string
  description: string
  category: string
  location: string
  rating: number
  reviews: number
  imageUrl: string
  price: number
  duration: string
  featured: boolean
}

function PlanTripContent() {
  const searchParams = useSearchParams()
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([])
  const [selectedDestination, setSelectedDestination] = useState<string>("") 
  const [loading, setLoading] = useState(false)
  const [minDate, setMinDate] = useState<string>("") 
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    guests: "2",
    destinations: "",
    message: "",
    location: ""
  })

  useEffect(() => {
    fetchDestinations()
    // Set minimum date on client-side to avoid hydration mismatch
    setMinDate(new Date().toISOString().split('T')[0])
  }, [])

  useEffect(() => {
    if (destinations.length > 0) {
      // Get URL parameters
      const destinationParam = searchParams.get('destination')
      const categoryParam = searchParams.get('category')
      
      // Filter destinations by category if provided
      if (categoryParam) {
        const filtered = destinations.filter(d => 
          d.category.toLowerCase() === categoryParam.toLowerCase()
        )
        setFilteredDestinations(filtered)
      } else {
        setFilteredDestinations(destinations)
      }
      
      // Pre-select destination if provided in URL
      if (destinationParam) {
        const destination = destinations.find(d => d.id === destinationParam)
        if (destination) {
          setSelectedDestination(destination.id)
          setFormData(prev => ({ ...prev, destinations: destination.id }))
        }
      }
    }
  }, [destinations, searchParams])

  const fetchDestinations = async () => {
    try {
      const response = await fetch('/api/destinations')
      if (response.ok) {
        const data = await response.json()
        setDestinations(data.destinations || [])
      }
    } catch (error) {
      console.error('Error fetching destinations:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const selectedDest = destinations.find(d => d.id === formData.destination)
      if (!selectedDest) {
        alert('Please select a destination')
        return
      }

      const totalPrice = selectedDest.price * parseInt(formData.guests)

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          destinationId: formData.destination,
          totalPrice,
        }),
      })

      if (response.ok) {
        alert('Booking request submitted successfully! We will contact you soon.')
        setFormData({
          name: "",
          email: "",
          phone: "",
          date: "",
          guests: "2",
          destinations: "",
          message: ""
        })
        setSelectedDestination("")
      } else {
        alert('Failed to submit booking request. Please try again.')
      }
    } catch (error) {
      console.error('Error submitting bookings:', error)
      alert('Failed to submit booking request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (field === 'destination') {
      setSelectedDestination(value)
    }
  }

  const selectedDest = destinations.find(d => d.id === selectedDestination)
  const totalPrice = selectedDest ? selectedDest.price * parseInt(formData.guests || "1") : 0

  return (
    <div className="min-h-screen bg-gray-50" suppressHydrationWarning>
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-cambodia-500 via-heritage-500 to-cambodia-600 text-white overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full" />
        <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/5 rounded-full" />
        
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-yellow-300 font-semibold text-lg mb-3">Create Your Journey</p>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Plan Your Perfect <span className="text-yellow-300">Trip</span>
            </h1>
            <p className="text-lg text-white/90 mb-6 max-w-2xl mx-auto">
              From ancient temples to pristine beaches, create unforgettable memories with our personalized travel experiences.
            </p>
          </div>
        </div>
      </section>

      {/* Booking Form Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            
            {/* Booking Form */}
            <Card className="shadow-sm border-0 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">Book Your Experience</CardTitle>
                <CardDescription className="text-gray-500">
                  Fill out the form below and our travel experts will contact you within 24 hours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Personal Information */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2">
                        <Users size={16} />
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Your full name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                        suppressHydrationWarning
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <Mail size={16} />
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                        suppressHydrationWarning
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone size={16} />
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      required
                      suppressHydrationWarning
                    />
                  </div>

                  {/* Trip Details */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date" className="flex items-center gap-2">
                        <Calendar size={16} />
                        Preferred Date *
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => handleInputChange('date', e.target.value)}
                        min={minDate}
                        required
                        suppressHydrationWarning
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guests" className="flex items-center gap-2">
                        <Users size={16} />
                        Number of Guests *
                      </Label>
                      <Select value={formData.guests} onValueChange={(value) => handleInputChange('guests', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select guests" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {num === 1 ? 'Guest' : 'Guests'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Destination Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="destination" className="flex items-center gap-2">
                      <MapPin size={16} />
                      Choose Destination *
                      {searchParams.get('category') && (
                        <span className="text-xs text-muted-foreground">
                          (Filtered by {searchParams.get('category')})
                        </span>
                      )}
                    </Label>
                    <Select value={formData.destination} onValueChange={(value) => handleInputChange('destination', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredDestinations.map((dest) => (
                          <SelectItem key={dest.id} value={dest.id}>
                            {dest.name} - {dest.location} (${dest.price}/person)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location Input (replaces MapPicker) */}
                  <div className="space-y-2">
                    <Label htmlFor="location">Pickup Location (Optional)</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        id="location"
                        placeholder="Enter your hotel or pickup address..."
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <p className="text-xs text-gray-500">Our team will contact you to confirm the exact pickup location</p>
                  </div>

                  {/* Additional Message */}
                  <div className="space-y-2">
                    <Label htmlFor="message">Special Requests or Questions</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us about any special requirements, dietary needs, or questions you have..."
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      rows={4}
                    />
                  </div>

                  {/* Price Preview */}
                  {selectedDest && (
                    <div className="p-4 bg-cambodia-50 border border-cambodia-200 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">Price per person:</span>
                        <span className="font-semibold text-cambodia-600">${selectedDest.price}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">Number of guests:</span>
                        <span className="font-semibold">{formData.guests}</span>
                      </div>
                      <div className="border-t border-cambodia-200 pt-2 mt-2">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-gray-900">Total Estimated Cost:</span>
                          <span className="text-lg text-cambodia-600">${totalPrice}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base bg-cambodia-500 hover:bg-cambodia-600 text-white font-semibold shadow-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      "Submitting..."
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Submit Booking Request
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Destination Preview */}
            <div className="space-y-6">
              {selectedDest ? (
                <Card className="shadow-lg border border-gray-100 overflow-hidden">
                  <CardHeader className="p-0">
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <img
                        src={selectedDest.imageUrl}
                        alt={selectedDest.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/placeholder.jpg';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <h3 className="text-xl font-semibold">{selectedDest.name}</h3>
                        <p className="text-white/90">{selectedDest.location}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 fill-cambodia-500 text-cambodia-500" />
                          <span className="font-medium text-gray-900">{selectedDest.rating}</span>
                          <span className="text-gray-600 text-sm">({selectedDest.reviews.toLocaleString()} reviews)</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Clock size={16} />
                          <span className="text-sm">{selectedDest.duration}</span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {selectedDest.description}
                      </p>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                        <div className="flex items-center gap-1">
                          <DollarSign size={16} className="text-cambodia-600" />
                          <span className="text-2xl font-bold text-cambodia-600">{selectedDest.price}</span>
                          <span className="text-gray-600 text-sm">/person</span>
                        </div>
                        <div className="px-3 py-1 bg-cambodia-100 text-cambodia-700 rounded-full text-sm font-medium">
                          {selectedDest.category}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="shadow-lg border border-gray-100">
                  <CardContent className="p-12 text-center">
                    <MapPin className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Destination</h3>
                    <p className="text-gray-600">
                      Choose from our curated collection of Cambodia's most beautiful destinations 
                      to see details and pricing information.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Why Choose Us */}
              <Card className="border border-gray-100">
                <CardHeader className="bg-gradient-to-r from-temple-50 to-heritage-50 border-b border-gray-100">
                  <CardTitle className="text-lg font-bold text-gray-900">Why Plan With Us?</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 bg-cambodia-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">Expert local guides with deep knowledge of Cambodia's history and culture</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 bg-temple-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">Personalized itineraries tailored to your interests and budget</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 bg-heritage-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">24/7 support throughout your journey</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 bg-cambodia-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">Best price guarantee and flexible booking options</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default function PlanTripPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <PlanTripContent />
    </Suspense>
  )
}