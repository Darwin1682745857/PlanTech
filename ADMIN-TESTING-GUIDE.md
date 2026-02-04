# Admin Dashboard Testing Guide

## Overview
This guide will help you test all features of the Experiences and Tours admin pages to ensure everything works properly.

---

## ✅ Prerequisites
1. Development server is running: `npm run dev`
2. Database is connected and accessible
3. You're logged in as an admin user
4. Navigate to `/admin/experiences` or `/admin/tours`

---

## 🧪 Test Scenarios

### **1. CREATE - Add New Experience/Tour**

#### Test: Basic Creation
1. Click **"Add New Experience"** or **"Add New Tour"**
2. Fill in required fields:
   - Title: "Test Experience" or "Test Tour"
   - Description: "This is a test"
   - Category/Difficulty: Select from dropdown
   - Duration: "3 hours" or "3 days"
   - Price: "50"
3. Click **"Create"**
4. ✅ **Expected**: Success toast appears, modal closes, new item appears in list

---

#### Test: Main Image Upload
1. Open **"Add New"** modal
2. Click **"Choose File"** under Main Image
3. Select an image file (JPG/PNG, < 20MB)
4. ✅ **Expected**: 
   - Preview appears immediately
   - No errors in console
5. Fill in other required fields
6. Click **"Create"**
7. ✅ **Expected**: 
   - "Uploading image..." toast appears
   - Success toast after upload
   - New item has the uploaded image

---

#### Test: Additional Images Gallery
1. Open **"Add New"** modal
2. Scroll to **"Additional Gallery Images"** section
3. Click **"Upload Images (Max 10)"**
4. Select 3-5 image files
5. ✅ **Expected**: 
   - Upload progress indicator appears
   - Images appear in 4-column grid
   - "X images uploaded successfully" toast
6. Click ❌ icon on one image to remove it
7. ✅ **Expected**: Image removed from grid
8. Click **"Add Image URL"** button
9. Enter: `https://picsum.photos/400/300`
10. ✅ **Expected**: URL image added to grid
11. Fill in other required fields and create
12. ✅ **Expected**: All images saved to database

---

#### Test: GPS Coordinates - Manual Entry
1. Open **"Add New"** modal
2. Scroll to **"Location Coordinates"** section
3. Enter Latitude: `13.4125`
4. Enter Longitude: `103.8670`
5. Enter Map Link: `https://maps.google.com/?q=13.4125,103.8670`
6. Fill in other required fields and create
7. ✅ **Expected**: 
   - Coordinates saved correctly
   - Can edit the item and see coordinates populated

---

#### Test: GPS Coordinates - Smart Paste
1. Open **"Add New"** modal
2. Copy this Google Maps URL: 
   ```
   https://www.google.com/maps/place/Angkor+Wat/@13.4124693,103.8670026,17z
   ```
3. Right-click in **Latitude** or **Longitude** field
4. Paste the URL
5. ✅ **Expected**: 
   - Coordinates automatically extracted
   - Latitude: `13.4124693`
   - Longitude: `103.8670026`
   - Map Link auto-populated
6. Alternative: Paste just coordinates `13.4124693, 103.8670026`
7. ✅ **Expected**: Fields auto-filled

---

### **2. READ - View Existing Items**

#### Test: List Display
1. View the main table
2. ✅ **Expected**: 
   - All items displayed
   - Images show correctly
   - Ratings/prices visible
   - Featured badge shows if applicable

---

#### Test: Search Functionality
1. Type in search box: "Test"
2. ✅ **Expected**: 
   - Filters items in real-time
   - Shows only matching items
3. Clear search
4. ✅ **Expected**: All items reappear

---

### **3. UPDATE - Edit Existing Item**

#### Test: Basic Edit
1. Click **Edit** (pencil icon) on any item
2. Modal opens with pre-filled data
3. ✅ **Expected**: 
   - All fields populated correctly
   - Current image shows in preview
   - Additional images show in gallery grid
   - GPS coordinates populated (if exist)
4. Change title: Add " - UPDATED"
5. Click **"Update"**
6. ✅ **Expected**: 
   - Success toast
   - Modal closes
   - List refreshes with updated title

---

#### Test: Replace Main Image
1. Click **Edit** on item
2. Current image shows in preview
3. Click **"Choose File"**
4. Select new image
5. ✅ **Expected**: Preview updates to new image
6. Click **"Update"**
7. ✅ **Expected**: 
   - "Uploading image..." toast
   - New image saved
   - Old image URL replaced

---

#### Test: Update Additional Images
1. Click **Edit** on item with images
2. ✅ **Expected**: All additional images show in grid
3. Remove one image (click ❌)
4. Add two new images via upload
5. Add one via URL
6. Click **"Update"**
7. ✅ **Expected**: 
   - Images array updated correctly
   - Old image removed
   - New images added
   - Total count reflects changes

---

#### Test: Update GPS Coordinates
1. Click **Edit** on item
2. Change Latitude: `11.5564`
3. Change Longitude: `104.9282`
4. Update Map Link
5. Click **"Update"**
6. ✅ **Expected**: 
   - Coordinates saved
   - Edit again to verify they persist

---

#### Test: MediaGallery Manager
1. Click **Edit** on item
2. Scroll to **"Media Gallery Manager"** section
3. This is the advanced media manager
4. Try uploading through this interface
5. ✅ **Expected**: Works independently from quick gallery

---

### **4. DELETE - Remove Items**

#### Test: Delete Item
1. Click **Delete** (trash icon) on test item
2. ✅ **Expected**: 
   - Confirmation dialog appears: "Are you sure?"
3. Click **Cancel**
4. ✅ **Expected**: Item still exists
5. Click **Delete** again
6. Click **Confirm**
7. ✅ **Expected**: 
   - Success toast: "Item deleted successfully"
   - Item removed from list
   - Database entry deleted

---

### **5. VALIDATION - Error Handling**

#### Test: Required Fields
1. Open **"Add New"** modal
2. Leave title empty
3. Click **"Create"**
4. ✅ **Expected**: 
   - Form validation prevents submission
   - Error message shows

---

#### Test: File Size Limit
1. Open **"Add New"** modal
2. Try uploading image > 20MB
3. ✅ **Expected**: 
   - Toast error: "File too large"
   - Upload rejected

---

#### Test: Invalid File Type
1. Try uploading a PDF or TXT file
2. ✅ **Expected**: 
   - Toast error: "Only images allowed"
   - Upload rejected

---

#### Test: Invalid GPS Coordinates
1. Enter Latitude: `abc` (not a number)
2. Try to save
3. ✅ **Expected**: 
   - API should handle gracefully
   - Or form validation prevents submission

---

### **6. EDGE CASES**

#### Test: Modal State Reset
1. Open **"Add New"** modal
2. Fill in some fields
3. Upload images
4. Add GPS coordinates
5. Click **Cancel** or close modal
6. Open **"Add New"** again
7. ✅ **Expected**: 
   - All fields empty
   - No images in gallery
   - GPS coordinates cleared
   - Clean slate for new entry

---

#### Test: Edit → Cancel → Edit
1. Edit an item
2. Change some values
3. Cancel
4. Edit same item again
5. ✅ **Expected**: 
   - Original values shown (not the cancelled changes)
   - No state leakage

---

#### Test: Multiple Images Upload
1. Upload exactly 10 images
2. ✅ **Expected**: All 10 upload successfully
3. Try uploading 11th image
4. ✅ **Expected**: Max limit enforced or warning shown

---

#### Test: Empty Image Array
1. Create item without any additional images
2. ✅ **Expected**: 
   - Creates successfully
   - `images` field is `null` or `[]` in database
3. Edit item and add images
4. ✅ **Expected**: Array populates correctly

---

## 🎯 Success Criteria

All tests should pass with these results:

### ✅ **CREATE Operations**
- [x] Can create new items with all fields
- [x] Main image uploads and saves
- [x] Additional images upload (multiple files)
- [x] Image URL input works
- [x] GPS coordinates save correctly
- [x] Smart paste extracts coordinates from Google Maps URLs
- [x] Form resets after creation

### ✅ **READ Operations**
- [x] All items display in table
- [x] Images render correctly
- [x] Search filters results
- [x] Data loads from database

### ✅ **UPDATE Operations**
- [x] Edit modal pre-fills all data
- [x] Can update text fields
- [x] Can replace main image
- [x] Can add/remove additional images
- [x] GPS coordinates update
- [x] Changes persist to database

### ✅ **DELETE Operations**
- [x] Delete confirmation works
- [x] Items removed from list
- [x] Database records deleted
- [x] No orphaned data

### ✅ **VALIDATION**
- [x] Required fields enforced
- [x] File size limits work (20MB max)
- [x] File type validation (images only)
- [x] GPS coordinate parsing robust
- [x] Error messages display properly

### ✅ **USER EXPERIENCE**
- [x] Toast notifications for all actions
- [x] Loading states during uploads
- [x] Modal state management correct
- [x] No console errors
- [x] Responsive design works
- [x] Images preview before upload

---

## 🐛 Common Issues & Solutions

### Issue: "Image upload fails"
**Solution**: 
- Check `/api/upload` endpoint is working
- Verify file permissions on `/public/uploads` directory
- Check browser console for errors
- Ensure FormData is sent correctly

### Issue: "GPS coordinates not saving"
**Solution**:
- Verify Prisma schema has `latitude`, `longitude`, `mapLink` fields as `Float?` and `String?`
- Check API route accepts these fields
- Confirm parseFloat() is called on values

### Issue: "Images array not updating"
**Solution**:
- Check `images` field in database is `Json` type
- Verify API route handles `images` array
- Confirm frontend sends `images: additionalImages.length > 0 ? additionalImages : null`

### Issue: "Modal doesn't reset after closing"
**Solution**:
- Check `handleCloseModal` resets all state:
  ```typescript
  setFormData(initialFormData)
  setUploadedImage(null)
  setImagePreview("")
  setAdditionalImages([])
  setFormData({ ...initialFormData, latitude: "", longitude: "" })
  ```

### Issue: "Edit loads wrong data"
**Solution**:
- Verify `handleOpenModal` correctly loads:
  ```typescript
  setAdditionalImages(item.images || [])
  setFormData({
    ...item,
    latitude: item.latitude?.toString() || "",
    longitude: item.longitude?.toString() || "",
  })
  ```

---

## 📊 Performance Benchmarks

- **Create**: < 3 seconds (including image upload)
- **Update**: < 2 seconds  
- **Delete**: < 1 second
- **List Load**: < 1 second
- **Image Upload**: < 5 seconds per image
- **Multiple Images**: < 10 seconds for 10 images

---

## 🔍 Browser Console Checks

During testing, monitor console for:
- ❌ No TypeScript errors
- ❌ No API errors (except expected validation failures)
- ❌ No 404s or 500s
- ❌ No CORS issues
- ✅ Successful API responses logged
- ✅ State updates logged (if debugging)

---

## 📝 Testing Checklist

Print or use this checklist:

**Experiences Page** (`/admin/experiences`)
- [ ] Create with main image
- [ ] Create with additional images  
- [ ] Create with GPS coordinates
- [ ] Edit existing item
- [ ] Update images
- [ ] Update GPS
- [ ] Delete item
- [ ] Search works
- [ ] Form resets properly

**Tours Page** (`/admin/tours`)
- [ ] Create with main image
- [ ] Create with additional images
- [ ] Create with GPS coordinates
- [ ] Edit existing item
- [ ] Update images
- [ ] Update GPS
- [ ] Delete item
- [ ] Search works
- [ ] Form resets properly

**Cross-cutting Concerns**
- [ ] No console errors
- [ ] Toast notifications work
- [ ] Loading states show
- [ ] Validation prevents bad data
- [ ] Mobile responsive
- [ ] Database persists changes

---

## 🎉 Final Verification

After completing all tests:

1. **Database Check**: 
   - Open Prisma Studio or database client
   - Verify data saved correctly
   - Check `images` arrays are JSON
   - Confirm GPS coordinates are floats

2. **Performance Check**:
   - All operations complete quickly
   - No lag during uploads
   - List loads fast

3. **UX Check**:
   - Intuitive to use
   - Error messages helpful
   - Success feedback clear

**If all checks pass: ✅ Admin dashboard is working perfectly!**
