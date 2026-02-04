# Destination Management System - Complete Guide

## 🎯 Overview

The Explore Cambodia tourism website now features a comprehensive destination management system with full Google Maps integration, image galleries, and real-time data synchronization between admin dashboard and client-side display.

## ✅ Features Implemented

### 1. Admin Dashboard - Destination Management

**Location:** `/admin/destinations`

#### Key Features:

- ✅ **Create/Edit/Delete Destinations**

  - Full CRUD operations
  - Real-time form validation
  - Image upload support

- ✅ **Google Maps Integration**

  - Google Maps URL input (recommended)
  - Latitude/Longitude coordinates (alternative)
  - Automatic location preview
  - Live map links

- ✅ **Image Management**

  - Primary destination image
  - Additional image gallery
  - Upload from computer
  - Add image URLs
  - Drag-and-drop support

- ✅ **Advanced Filtering**

  - Search by name, location, description
  - Filter by category (temple, beach, palace, nature, etc.)
  - Sort by name, rating, price, category
  - Pagination with customizable items per page

- ✅ **Data Fields**
  - Name, description, location
  - Category, rating, price
  - Best time to visit
  - Google Maps URL
  - GPS coordinates (latitude/longitude)
  - Province selection (optional)
  - Image gallery

### 2. Client-Side Display

**Location:** `/destinations`

#### Features:

- ✅ **Interactive Destination Cards**

  - High-quality images with lazy loading
  - Rating display
  - Price information
  - Category badges
  - Wishlist integration
  - Google Maps links

- ✅ **Google Maps Integration**

  - Direct "View on Maps" links
  - Opens in new tab
  - Shows exact location or searchable area

- ✅ **Detailed View Modal**

  - Full destination information
  - Image gallery
  - Tabbed interface (Overview, Attractions, Weather, Activities)
  - Booking functionality
  - Social sharing

- ✅ **Smart Filtering**
  - Search destinations
  - Filter by category
  - Price range filters
  - Sort options
  - Real-time results

## 🗺️ Google Maps Integration

### Three Ways to Add Location Data:

#### Method 1: Google Maps URL (Recommended) ⭐

```
Example: https://maps.app.goo.gl/3M9kLjZPekubKLz67
```

**How to get it:**

1. Open Google Maps
2. Search for the location
3. Click "Share"
4. Copy the link
5. Paste in the "Google Maps Link" field

**Benefits:**

- Most accurate
- Includes all Google Maps features
- Reviews, photos, directions
- Works immediately

#### Method 2: GPS Coordinates

```
Latitude: 13.4125
Longitude: 103.867
```

**How to get it:**

1. Right-click location on Google Maps
2. Copy coordinates
3. Paste in Latitude/Longitude fields

**Benefits:**

- Precise location
- Good for remote areas
- Automatic map link generation

#### Method 3: Location Name

```
Location: Siem Reap, Cambodia
```

**How it works:**

- System automatically searches Google Maps
- Generates search URL
- Opens search results

## 📊 Database Schema

### Destinations Table Fields:

```prisma
model destinations {
  id              Int      @id @default(autoincrement())
  name            String   // Destination name
  slug            String   // URL-friendly name
  description     String   // Full description
  location        String   // Location string
  provinceId      Int?     // Optional province relation
  category        String   // temple/beach/palace/nature/etc

  // Google Maps Integration
  latitude        Float?   // GPS latitude
  longitude       Float?   // GPS longitude
  googleMapsUrl   String?  // Google Maps share link

  // Visual Content
  image           String?  // Primary image URL
  images          Json?    // Array of additional images

  // Pricing & Ratings
  price           Decimal? // Entry fee/tour price
  rating          Float?   // Average rating (0-5)

  // Additional Info
  bestTime        String?  // Best time to visit
  featured        Boolean  // Featured destination
  isActive        Boolean  // Active/inactive

  // Metadata
  metaTitle       String?
  metaDescription String?
  metaKeywords    String?

  // Timestamps
  createdAt       DateTime
  updatedAt       DateTime
}
```

## 🔄 Data Flow

### Admin → Database → Client

```
1. Admin creates/edits destination
   ↓
2. Form validation
   ↓
3. Image upload (if new image)
   ↓
4. API call to /api/destinations
   ↓
5. Prisma saves to MySQL database
   ↓
6. Success response
   ↓
7. Admin table refreshes
   ↓
8. Client page auto-updates on next visit
```

## 🎨 UI/UX Enhancements

### Admin Dashboard:

- **Modern Table View** (desktop)
- **Card View** (mobile)
- **Real-time Search**
- **Sortable Columns**
- **Batch Operations Ready**
- **Inline Edit** (via modal)
- **Live Preview** (view on site link)

### Client Display:

- **Grid Layout** (responsive)
- **Image Optimization** (Next.js Image)
- **Skeleton Loading**
- **Smooth Animations**
- **Touch-Friendly** (mobile)
- **Accessibility** (ARIA labels)

## 🚀 How to Use

### For Administrators:

#### Adding a New Destination:

1. **Go to Admin Dashboard**

   ```
   http://localhost:3000/admin/destinations
   ```

2. **Click "Add Destination"**

3. **Fill Required Fields:**

   - Name (e.g., "Angkor Wat")
   - Description (detailed info)
   - Location (e.g., "Siem Reap, Cambodia")
   - Category (select from dropdown)
   - Price (USD)
   - Rating (0-5)

4. **Add Google Maps Location:**

   - **Option A:** Paste Google Maps share link
   - **Option B:** Enter GPS coordinates
   - **Option C:** Just use location name

5. **Upload Images:**

   - Click "Upload Image" for primary photo
   - Click "Add More Images" for gallery
   - Or paste image URLs

6. **Set Additional Info:**

   - Best Time to Visit (e.g., "November to March")
   - Province (optional)

7. **Click "Create Destination"**

#### Editing a Destination:

1. Find destination in the table
2. Click the **Edit icon** (pencil)
3. Update any fields
4. Click "Update Destination"

#### Viewing Live:

1. Click the **View icon** (external link) next to any destination
2. Opens destination page in new tab
3. See exactly how visitors will see it

### For Developers:

#### API Endpoints:

```typescript
// Get all destinations
GET /api/destinations
Response: { success: true, data: Destination[] }

// Get single destination
GET /api/destinations/[id]
Response: { success: true, data: Destination }

// Create destination
POST /api/destinations
Body: { name, description, location, category, ... }
Response: { success: true, data: Destination }

// Update destination
PUT /api/destinations/[id]
Body: { any fields to update }
Response: { success: true, data: Destination }

// Delete destination
DELETE /api/destinations/[id]
Response: { success: true, message: "..." }
```

#### Component Usage:

```tsx
// Google Maps Link Component
import { GoogleMapsLink } from "@/components/google-maps-link";

<GoogleMapsLink
  latitude={13.4125}
  longitude={103.867}
  locationName="Angkor Wat"
  googleMapsUrl="https://maps.app.goo.gl/..."
  variant="button" // or "link" or "icon"
  size="default" // or "sm" or "lg"
/>;
```

## 📈 Performance Optimizations

1. **Database Indexing**

   - Indexed on: slug, category, featured, provinceId
   - Fast queries and searches

2. **Image Optimization**

   - Next.js Image component
   - Lazy loading
   - Responsive sizing
   - WebP format

3. **API Caching**

   - Ready for Redis caching
   - Revalidation on updates
   - Edge caching support

4. **Query Optimization**
   - Prisma includes for relations
   - Pagination for large datasets
   - Selective field loading

## 🔒 Data Validation

### Client-Side:

- Required fields marked with \*
- Number validation for price, rating, coordinates
- URL validation for Google Maps links
- File type validation for images
- File size limits (20MB max)

### Server-Side:

- Type checking with TypeScript
- Prisma schema validation
- Required field validation
- Data sanitization
- Error handling with try-catch

## 🐛 Troubleshooting

### Issue: Google Maps link doesn't work

**Solution:** Make sure you copied the full share link from Google Maps. It should start with `https://maps.app.goo.gl/` or `https://www.google.com/maps/`

### Issue: Images not uploading

**Solution:**

- Check file size (max 20MB)
- Ensure file type is image (jpg, png, webp)
- Check `/api/upload` endpoint is working

### Issue: Destination not showing on client

**Solution:**

- Check `isActive` is set to true
- Verify data saved in database
- Clear browser cache
- Check console for errors

### Issue: Province dropdown empty

**Solution:**

- Run province seed script: `npx tsx prisma/seed-provinces.ts`
- Or leave province blank (it's optional)

## 📚 Sample Data

8 sample destinations have been seeded with complete data:

1. **Angkor Wat** (Temple, Siem Reap)
2. **Bayon Temple** (Temple, Siem Reap)
3. **Royal Palace** (Palace, Phnom Penh)
4. **Koh Rong Island** (Beach, Sihanoukville)
5. **Tonle Sap Lake** (Nature, Siem Reap)
6. **Preah Vihear Temple** (Temple, Preah Vihear)
7. **Kep Beach** (Beach, Kep)
8. **Banteay Srei** (Temple, Siem Reap)

All include:

- ✅ Complete descriptions
- ✅ Google Maps URLs
- ✅ GPS coordinates
- ✅ High-quality images
- ✅ Image galleries
- ✅ Best time to visit
- ✅ Ratings and prices

## 🎓 Best Practices

### For Content Managers:

1. **Always add Google Maps links** - Most accurate way for visitors to find locations
2. **Use high-quality images** - Minimum 800x600px, preferably 1920x1080px
3. **Write detailed descriptions** - Include history, features, what to expect
4. **Set accurate prices** - Update regularly for currency changes
5. **Keep ratings honest** - Based on actual reviews
6. **Update best time to visit** - Seasonal changes matter

### For Developers:

1. **Type safety** - Use TypeScript interfaces
2. **Error handling** - Always use try-catch
3. **Loading states** - Show spinners during API calls
4. **Validation** - Both client and server side
5. **Accessibility** - ARIA labels, keyboard navigation
6. **Performance** - Lazy load images, paginate data
7. **SEO** - Meta tags, slugs, structured data

## 🌟 Future Enhancements

Potential improvements for future versions:

- [ ] Drag-and-drop image reordering
- [ ] Bulk import from CSV
- [ ] Multi-language support
- [ ] 360° virtual tours
- [ ] Weather widget integration
- [ ] Visitor reviews and comments
- [ ] Social media auto-posting
- [ ] Analytics dashboard
- [ ] Email notifications
- [ ] Calendar availability
- [ ] Dynamic pricing
- [ ] Package deals

## 🛠️ Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** MySQL with Prisma ORM
- **File Upload:** `/api/upload` endpoint
- **Maps:** Google Maps integration
- **UI Components:** Custom components with shadcn/ui
- **Forms:** React Hook Form + Validation
- **State Management:** React Context + useState
- **Icons:** React Icons (Font Awesome)

## 📞 Support

For issues or questions:

1. Check this documentation
2. Review error messages in browser console
3. Check server logs for API errors
4. Verify database connection
5. Ensure Prisma client is generated

## ✨ Summary

You now have a complete, professional destination management system with:

- Full CRUD operations from admin dashboard
- Google Maps integration (3 methods)
- Image galleries
- Advanced filtering and search
- Beautiful client-side display
- Real-time data synchronization
- Mobile-responsive design
- Best practices for performance and security

Everything is working and ready for production use! 🎉
