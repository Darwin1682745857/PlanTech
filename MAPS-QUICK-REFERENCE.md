# 🗺️ Maps Quick Reference Guide

## Quick Start

### 1. Simple Map Link (Button)
```tsx
<GoogleMapsLink
  latitude={13.3628}
  longitude={103.8605}
  locationName="Angkor Wat"
/>
```

### 2. Embedded Interactive Map
```tsx
<GoogleMapsLink
  latitude={13.3628}
  longitude={103.8605}
  locationName="Angkor Wat"
  variant="embed"
  height="450px"
  showDirections={true}
/>
```

### 3. Icon Only
```tsx
<GoogleMapsLink
  latitude={13.3628}
  longitude={103.8605}
  variant="icon"
  size="sm"
/>
```

### 4. Text Link
```tsx
<GoogleMapsLink
  locationName="Siem Reap"
  variant="link"
  size="sm"
/>
```

## Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `latitude` | `number \| null` | - | GPS latitude |
| `longitude` | `number \| null` | - | GPS longitude |
| `locationName` | `string` | - | Location name |
| `googleMapsUrl` | `string \| null` | - | Direct Maps URL |
| `variant` | `'button' \| 'link' \| 'icon' \| 'embed'` | `'button'` | Display style |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | Component size |
| `showDirections` | `boolean` | `false` | Show directions button |
| `height` | `string` | `'400px'` | Map height (embed only) |
| `className` | `string` | `''` | Additional CSS classes |

## Import

```tsx
import { GoogleMapsLink } from '@/components/google-maps-link'
```

## Helper Functions

### Get Map URL
```tsx
import { getGoogleMapsUrl } from '@/components/google-maps-link'

const url = getGoogleMapsUrl(
  latitude,
  longitude,
  locationName,
  googleMapsUrl
)
```

### Get Directions URL
```tsx
import { getGoogleMapsDirectionsUrl } from '@/components/google-maps-link'

const url = getGoogleMapsDirectionsUrl(
  latitude,
  longitude,
  locationName
)
```

### Get Embed URL
```tsx
import { getGoogleMapsEmbedUrl } from '@/components/google-maps-link'

const url = getGoogleMapsEmbedUrl(
  latitude,
  longitude,
  locationName,
  googleMapsUrl
)
```

## Examples by Use Case

### Destination Card
```tsx
<Card>
  <CardContent>
    <h3>{destination.name}</h3>
    <GoogleMapsLink
      latitude={destination.latitude}
      longitude={destination.longitude}
      variant="icon"
      size="sm"
    />
  </CardContent>
</Card>
```

### Detail Modal
```tsx
<div className="location-section">
  <GoogleMapsLink
    latitude={destination.latitude}
    longitude={destination.longitude}
    locationName={destination.name}
    variant="embed"
    height="400px"
    showDirections={true}
  />
</div>
```

### Inline Text
```tsx
<p>
  Located in {destination.location}
  <GoogleMapsLink
    locationName={destination.location}
    variant="link"
    size="sm"
    className="ml-2"
  />
</p>
```

### Action Bar
```tsx
<div className="actions">
  <Button>Book Now</Button>
  <GoogleMapsLink
    latitude={destination.latitude}
    longitude={destination.longitude}
    variant="button"
    size="lg"
  />
</div>
```

## Styling

### Custom Card Style
```tsx
<GoogleMapsLink
  variant="embed"
  height="500px"
  className="rounded-2xl shadow-xl border-2"
/>
```

### Compact Mobile
```tsx
<GoogleMapsLink
  variant="embed"
  height="300px"
  className="sm:h-[450px]"
/>
```

## Priority Order

The component uses this priority for generating URLs:

1. **googleMapsUrl** - Direct Maps URL (highest priority)
2. **latitude + longitude** - Exact coordinates
3. **locationName** - Search by name (lowest priority)

## Common Patterns

### With Coordinates
```tsx
<GoogleMapsLink
  latitude={13.4125}
  longitude={103.8670}
  locationName="Phnom Penh"
  variant="embed"
/>
```

### Without Coordinates
```tsx
<GoogleMapsLink
  locationName="Royal Palace, Phnom Penh"
  variant="button"
/>
```

### With Direct URL
```tsx
<GoogleMapsLink
  googleMapsUrl="https://goo.gl/maps/xyz123"
  variant="link"
/>
```

## Troubleshooting

### Map Not Loading
✅ Check latitude/longitude are valid numbers  
✅ Verify location name is spelled correctly  
✅ Add ", Cambodia" to location name for accuracy  

### Wrong Location
✅ Use coordinates instead of name  
✅ Verify coordinates are correct  
✅ Check googleMapsUrl is valid  

### Button Not Working
✅ Check onClick handler  
✅ Verify URL is generated  
✅ Test in different browsers  

## Tips

💡 **Use coordinates** for precise locations  
💡 **Add showDirections** for better UX  
💡 **Match variant** to design context  
💡 **Responsive heights** for mobile  
💡 **Test all variants** before deploying  

## Files Modified

- ✅ `components/google-maps-link.tsx`
- ✅ `components/destination-detail-modal.tsx`
- ✅ `app/destinations/[id]/page.tsx`

---

**Need Help?** Check [MAPS-UPDATE.md](./MAPS-UPDATE.md) for full documentation.
