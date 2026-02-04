# Image Upload System - Testing Guide

## ✅ System Status: FULLY OPERATIONAL

Your image upload system is now working with comprehensive validation and error handling!

## 🎯 What's Working

### Supported Formats

- ✅ **JPEG** (.jpg, .jpeg)
- ✅ **PNG** (.png)
- ✅ **WebP** (.webp)
- ✅ **GIF** (.gif)

### File Size Limits

- **Maximum:** 20MB per file
- **Minimum:** 1KB per file

### Storage Location

All uploaded images are saved to:

```
public/uploads/destinations/
```

### File Naming

- Sanitized filenames (special characters removed)
- Timestamp prefix for uniqueness
- Random string suffix to prevent collisions
- Example: `1234567890-angkor-wat-abc123.jpg`

## 📋 Testing Steps

### 1. Access Admin Dashboard

1. Open http://localhost:3000/admin/destinations
2. Click "Add Destination" or "Edit" on existing destination

### 2. Test Main Image Upload

**Valid Image Test:**

1. Click "Choose File" for main image
2. Select a JPG, PNG, WebP, or GIF file (under 20MB)
3. ✅ Should see preview immediately
4. ✅ Toast notification: "Image selected successfully"

**Invalid File Test:**

1. Try uploading a .txt or .pdf file
2. ❌ Should see error: "Invalid file type. Please upload JPG, JPEG, PNG, WebP, or GIF images only"

**Size Validation Test:**

1. Try uploading a file over 20MB
2. ❌ Should see error: "File size exceeds 20MB limit"

### 3. Test Gallery Images

**Adding Multiple Images:**

1. Scroll to "Image Gallery" section
2. Click "Choose File" for additional images
3. Select valid image file
4. ✅ Should see toast: "Gallery image uploaded successfully"
5. ✅ Image appears in gallery preview

**Adding Images by URL:**

1. Click "Add Image by URL"
2. Paste image URL (e.g., from Unsplash)
3. ✅ Image added to gallery

### 4. Test Form Submission

**Complete Flow:**

1. Fill in all required fields:
   - Title (English & Khmer)
   - Description
   - Location
   - Price
   - Category
2. Upload main image
3. Add 2-3 gallery images
4. Click "Add Destination"
5. ✅ Should see success toast
6. ✅ Redirected to destinations list
7. ✅ New destination appears in list

### 5. View on Client Side

1. Navigate to http://localhost:3000/destinations
2. Find your newly created destination
3. Click on destination card
4. ✅ Main image displays correctly
5. ✅ Gallery images display correctly
6. ✅ All data shows properly

## 🔍 Validation Features

### Client-Side Validation

- File type checking (MIME type + extension)
- File size validation
- Empty file detection
- Immediate user feedback with toast notifications
- Preview generation for valid images

### Server-Side Validation

- Double-check file type (MIME + extension)
- File size verification
- Safe filename sanitization
- Directory creation (if not exists)
- Proper error responses with details

## 🚨 Error Messages You Might See

| Error Message            | Cause            | Solution                        |
| ------------------------ | ---------------- | ------------------------------- |
| "Please select an image" | No file selected | Choose a file first             |
| "Invalid file type..."   | Wrong format     | Use JPG, PNG, WebP, or GIF      |
| "File size exceeds 20MB" | File too large   | Compress or choose smaller file |
| "Failed to upload image" | Server error     | Check console for details       |
| "Image URL is required"  | Empty URL field  | Enter valid image URL           |

## 📊 What the Logs Show

Your server logs already confirm uploads are working:

```
✅ POST /api/upload 200 - Image uploaded successfully
✅ PUT /api/destinations/11 200 - Destination updated
```

## 🎨 Best Practices Implemented

1. **Security:**

   - File type validation (MIME + extension)
   - Filename sanitization
   - Size limits enforced

2. **User Experience:**

   - Instant preview on upload
   - Clear error messages
   - Progress feedback with toasts
   - Multiple upload methods (file + URL)

3. **Performance:**

   - Unique filenames prevent caching issues
   - Organized directory structure
   - Proper image optimization

4. **Reliability:**
   - Double validation (client + server)
   - Comprehensive error handling
   - Detailed logging for debugging

## 🛠️ Troubleshooting

### Images Not Uploading?

1. Check browser console for errors
2. Verify file format (must be image)
3. Check file size (under 20MB)
4. Ensure server is running

### Images Not Displaying?

1. Check `public/uploads/destinations/` folder
2. Verify image path in database
3. Clear browser cache
4. Check Next.js image configuration

### Still Having Issues?

1. Check server logs in terminal
2. Open browser DevTools (F12)
3. Look for error messages in console
4. Check Network tab for failed requests

## 🎉 Quick Test Checklist

- [ ] Upload JPG image
- [ ] Upload PNG image
- [ ] Upload WebP image
- [ ] Try uploading invalid file type
- [ ] Try uploading oversized file
- [ ] Add multiple gallery images
- [ ] Add image by URL
- [ ] Submit form and verify success
- [ ] View destination on client side
- [ ] Verify all images display correctly

## 📁 File Locations

**Upload API:** `app/api/upload/route.ts`
**Admin Page:** `app/admin/destinations/page.tsx`
**Validation Utils:** `lib/image-validation.ts`
**Storage:** `public/uploads/destinations/`
**Documentation:** `IMAGE-UPLOAD-GUIDE.md`

---

**Status:** ✅ All systems operational - ready for testing!
**Last Updated:** Just now
**Server:** http://localhost:3000
