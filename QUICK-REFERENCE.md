# Quick Reference - Admin Dashboard Features

## 🚀 Access URLs
- **Experiences Admin**: http://localhost:3001/admin/experiences
- **Tours Admin**: http://localhost:3001/admin/tours
- **Main Site**: http://localhost:3001

---

## 📸 Image Upload - 3 Ways

### 1️⃣ Main Image (Single)
```
Click "Choose File" → Select image → See preview → Submit
```
- Max size: 20MB
- Formats: JPG, PNG, GIF, WebP
- Shows preview immediately

### 2️⃣ Quick Gallery (Bulk Upload)
```
Click "Upload Images (Max 10)" → Select multiple → See grid → Submit
```
- Upload up to 10 images at once
- Click ❌ to remove
- Displays in 4-column grid

### 3️⃣ Add via URL
```
Click "Add Image URL" → Enter URL → Click OK
```
- Quick way to add hosted images
- No file size limit (external)

---

## 🗺️ GPS Coordinates - 2 Ways

### 1️⃣ Smart Paste (Recommended)
```
Copy Google Maps URL → Paste in Latitude or Longitude field
```

**Supported formats:**
- `https://www.google.com/maps/@13.4125,103.8670,17z`
- `https://maps.google.com/?q=13.4125,103.8670`
- `13.4125, 103.8670`

✅ Auto-fills both fields and map link!

### 2️⃣ Manual Entry
```
Latitude: 13.4125
Longitude: 103.8670  
Map Link: https://maps.google.com/?q=13.4125,103.8670
```

---

## 🎯 CRUD Operations

### ✅ CREATE
1. Click **"Add New"**
2. Fill form fields
3. Upload images (optional)
4. Add GPS (optional)
5. Click **"Create"**
6. ✅ Success toast → Modal closes → Item appears

### ✏️ UPDATE
1. Click **Edit** (pencil icon)
2. Modal pre-fills with data
3. Modify fields / images / GPS
4. Click **"Update"**
5. ✅ Changes saved → List refreshes

### 🗑️ DELETE
1. Click **Delete** (trash icon)
2. Confirm deletion
3. ✅ Item removed from database

### 🔍 SEARCH
1. Type in search box
2. Results filter in real-time
3. Clear to see all

---

## ⚡ Keyboard Shortcuts

- `Esc` - Close modal
- `Ctrl + S` - Submit form (if focused)
- `Tab` - Navigate fields
- `Enter` - Submit (when in text input)

---

## 🎨 Features Checklist

**Before submitting, verify:**
- [ ] Required fields filled (red asterisk *)
- [ ] Images uploaded/previewed correctly
- [ ] GPS coordinates entered (if applicable)
- [ ] Price is a valid number
- [ ] Duration is filled in
- [ ] Category/Difficulty selected

---

## 🐛 Troubleshooting

### ❌ Image won't upload
- Check file size < 20MB
- Ensure it's an image file (not PDF/DOC)
- Check console for errors
- Verify `/public/uploads` folder exists

### ❌ GPS not parsing
- Use Google Maps URL format
- Try manual entry as backup
- Check for typos in coordinates

### ❌ Form won't submit
- Fill all required fields (marked with *)
- Check browser console for errors
- Ensure price is a valid number

### ❌ Changes not saving
- Check network tab for API errors
- Verify database connection
- Look for toast error messages

---

## 📊 Field Validation

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Title | Text | ✅ Yes | Max 255 chars |
| Description | Textarea | ✅ Yes | No limit |
| Category | Select | ✅ Yes | Predefined list |
| Duration | Text | ✅ Yes | e.g., "3 hours" |
| Price | Number | ✅ Yes | USD, no $ symbol |
| Image | File | ❌ No | But recommended |
| Images | Array | ❌ No | Gallery |
| Latitude | Float | ❌ No | -90 to 90 |
| Longitude | Float | ❌ No | -180 to 180 |
| Map Link | URL | ❌ No | Google Maps |
| Featured | Boolean | ❌ No | Default: false |

---

## 💡 Pro Tips

### 🎯 Smart Workflow
1. **Batch create**: Prepare images/data beforehand
2. **Use URLs**: For faster bulk image addition
3. **Copy coordinates**: Open one Google Maps tab, copy coords for multiple items
4. **Test first**: Create test item before real data

### 🚀 Performance
- Upload images in batches of 5-10 (don't do 50 at once)
- Close modals when done (frees memory)
- Clear search when browsing all items
- Use featured flag sparingly (affects frontend queries)

### ✅ Best Practices
- Always add at least 1 image (improves UX)
- Include GPS for location-based items
- Write descriptive titles (helps SEO)
- Price in whole numbers or .00 decimals
- Test edits before deleting originals

---

## 🎓 Common Workflows

### Creating a Tourism Experience
```
1. Click "Add New Experience"
2. Title: "Sunset Kayaking at Tonle Sap"  
3. Description: "Watch the sunset while paddling..."
4. Category: "Adventure"
5. Duration: "2 hours"
6. Price: "45"
7. Upload main image (kayak photo)
8. Add 3 gallery images (sunset, lake, equipment)
9. Paste Google Maps link for Tonle Sap
10. Set Featured: true (if spotlight item)
11. Click "Create"
```

### Creating a Tour Package  
```
1. Click "Add New Tour"
2. Title: "3-Day Angkor Temples Tour"
3. Description: "Explore the magnificent temples..."  
4. Duration: "3 days / 2 nights"
5. Price: "299"
6. Max Group: "12"
7. Difficulty: "Easy"
8. Upload main image (Angkor Wat)
9. Add gallery: temple photos, guide photo, hotel
10. Paste coordinates for Angkor Wat
11. Link destination (select from dropdown)
12. Click "Create"
```

### Updating Existing Item
```
1. Search for item name
2. Click Edit icon
3. Update price: "49" → "59"
4. Remove old gallery image (click ❌)
5. Add new promotional image
6. Update description
7. Click "Update"
8. Verify changes in list
```

---

## 📱 Mobile Responsive

- ✅ Works on tablets
- ✅ Works on phones (portrait/landscape)
- ✅ Touch-friendly buttons
- ✅ Scrollable modals

---

## 🎉 Success Indicators

When everything works, you'll see:
- ✅ Green success toasts
- ✅ Smooth modal transitions  
- ✅ Instant image previews
- ✅ Fast list updates
- ✅ No console errors
- ✅ Data persists in database

---

**Happy Administrating! 🚀**
