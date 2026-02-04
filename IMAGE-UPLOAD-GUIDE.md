# Image Upload System - Complete Guide

## 🖼️ Overview

The Cambodia Tourism website now has a robust, production-ready image upload system that supports multiple image formats with comprehensive validation and error handling.

## ✅ Supported Image Formats

### Allowed Formats:

- **JPEG** (`.jpg`, `.jpeg`) - Best for photos
- **PNG** (`.png`) - Best for images with transparency
- **WebP** (`.webp`) - Modern format, smaller size
- **GIF** (`.gif`) - Animated or simple images

### File Size Limits:

- **Maximum:** 20MB per image
- **Minimum:** 1KB (prevents empty files)
- **Recommended:** Under 500KB for optimal performance

## 🎯 Features

### 1. **Comprehensive Validation**

- ✅ File type validation (MIME type checking)
- ✅ File extension validation
- ✅ File size validation (min & max)
- ✅ Empty file detection
- ✅ Duplicate filename prevention

### 2. **User-Friendly Error Messages**

```
Examples:
- "Invalid File Type - Please upload an image file. Supported: .jpg, .jpeg, .png, .webp, .gif"
- "File Too Large - Image size is 25.3MB. Maximum allowed is 20MB."
- "Invalid File Extension - Supported extensions: .jpg, .jpeg, .png, .webp, .gif"
- "File is empty - The selected file is empty"
```

### 3. **Smart File Processing**

- Automatic filename sanitization
- Timestamp + random string for uniqueness
- Safe character handling
- Organized folder structure

### 4. **Upload Progress Feedback**

- Loading indicators
- Success confirmations
- Error notifications with details
- File size display

## 📁 File Storage Structure

```
public/
└── uploads/
    └── destinations/
        ├── angkor-wat-1736612345678-abc123.jpg
        ├── royal-palace-1736612367890-def456.png
        └── koh-rong-1736612389012-ghi789.webp
```

## 🔧 API Endpoint

### POST `/api/upload`

**Request:**

```typescript
Content-Type: multipart/form-data

FormData {
  file: File  // The image file
}
```

**Success Response:**

```json
{
  "success": true,
  "url": "/uploads/destinations/image-name-1736612345678-abc123.jpg",
  "filename": "image-name-1736612345678-abc123.jpg",
  "size": 524288,
  "type": "image/jpeg"
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "Invalid file type. Allowed types: .jpg, .jpeg, .png, .webp, .gif"
}
```

## 🎨 Using the Upload System

### In Admin Dashboard

#### 1. Upload Primary Image

```typescript
// User selects file
<Input
  type="file"
  accept="image/*"
  onChange={handleImageUpload}
  ref={fileInputRef}
/>

// Validation happens automatically
// - File type check
// - File size check
// - Create preview
// - Show success/error message
```

#### 2. Upload Additional Images (Gallery)

```typescript
// User selects additional image
<Input
  type="file"
  accept="image/*"
  onChange={handleAdditionalImageUpload}
  ref={additionalImagesInputRef}
/>

// Image uploads immediately
// - Validation
// - Upload to server
// - Add to gallery array
// - Show in preview grid
```

#### 3. Manual URL Input

```typescript
// User can also paste image URL directly
<Input
  value={formData.image}
  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
  placeholder="Or paste image URL"
/>
```

## 🛡️ Security Features

### 1. **File Type Validation**

- MIME type checking (server-side)
- Extension validation (server & client)
- Prevents malicious file uploads

### 2. **Filename Sanitization**

```typescript
// Before: "My Photo!@#$%^&*().jpg"
// After:  "my-photo-1736612345678-abc123.jpg"
```

### 3. **Size Restrictions**

- Prevents server overload
- Protects storage space
- Maintains performance

### 4. **Directory Isolation**

- Images stored in `/public/uploads/destinations/`
- Separate from system files
- Easy to manage and backup

## 📊 Image Validation Flow

```
User Selects File
    ↓
Client-Side Validation
  - Check file type (MIME)
  - Check file extension
  - Check file size
  - Verify not empty
    ↓
Create Preview (if valid)
    ↓
User Clicks Submit
    ↓
Upload to Server
    ↓
Server-Side Validation
  - Re-validate file type
  - Re-validate size
  - Check file integrity
    ↓
Sanitize Filename
    ↓
Generate Unique Name
    ↓
Save to Disk
    ↓
Return URL to Client
    ↓
Store URL in Database
    ↓
Display on Website
```

## 🎯 Best Practices Implemented

### 1. **Double Validation**

- Client-side for UX (instant feedback)
- Server-side for security (cannot be bypassed)

### 2. **Atomic Operations**

- File saved first
- Then verified
- Then database updated
- Prevents orphaned files

### 3. **Error Recovery**

```typescript
try {
  const url = await uploadImageToServer(file);
  // Success
} catch (error) {
  // Show error message
  // Don't save to database
  // Allow user to retry
  return;
}
```

### 4. **User Feedback**

```typescript
// Before upload
toast({ title: "Uploading Image", description: `Uploading ${file.name}...` });

// On success
toast({ title: "Success", description: `${file.name} uploaded successfully` });

// On error
toast({
  title: "Upload Failed",
  description: error.message,
  variant: "destructive",
});
```

### 5. **Input Reset**

```typescript
// Reset file input after upload or error
if (fileInputRef.current) {
  fileInputRef.current.value = "";
}
```

## 🧪 Testing the Upload System

### Test Case 1: Valid Image Upload

1. Go to `/admin/destinations`
2. Click "Add Destination"
3. Click "Upload Image"
4. Select a valid image file (.jpg, .png, .webp)
5. ✅ Should show preview
6. ✅ Should show success message
7. Click "Create Destination"
8. ✅ Image should upload and save

### Test Case 2: Invalid File Type

1. Try to upload a .pdf or .txt file
2. ❌ Should show error: "Invalid File Type"
3. ✅ Input should reset
4. ✅ No preview shown

### Test Case 3: File Too Large

1. Try to upload an image > 20MB
2. ❌ Should show error: "File Too Large - [size]MB. Maximum allowed is 20MB"
3. ✅ Input should reset

### Test Case 4: Empty File

1. Try to upload a 0-byte file
2. ❌ Should show error: "The selected file is empty"
3. ✅ Input should reset

### Test Case 5: Multiple Gallery Images

1. Upload primary image
2. Click "Add More Images"
3. Upload additional images one by one
4. ✅ Each should upload immediately
5. ✅ Should show in preview grid
6. ✅ Should be removable

## 🔍 Troubleshooting

### Issue: "Failed to upload image"

**Possible Causes:**

1. Network error
2. Server not running
3. Uploads folder doesn't exist
4. Permission issues

**Solutions:**

```bash
# 1. Check server is running
npm run dev

# 2. Create uploads directory manually
mkdir -p public/uploads/destinations

# 3. Check folder permissions (Unix/Mac)
chmod 755 public/uploads
chmod 755 public/uploads/destinations

# 4. Check console for detailed error
```

### Issue: "Invalid file type" for valid images

**Possible Causes:**

1. File extension doesn't match content
2. Corrupted file
3. Non-standard image format

**Solutions:**

1. Re-save image in standard format
2. Use different image
3. Check file in image editor

### Issue: Image uploaded but not showing

**Possible Causes:**

1. URL path incorrect
2. Image not in database
3. Cache issue

**Solutions:**

1. Check browser console for 404 errors
2. Verify image exists in `public/uploads/destinations/`
3. Clear browser cache
4. Check database for correct URL

## 📈 Performance Optimization

### Recommendations:

1. **Compress Images Before Upload**

   - Use tools like TinyPNG, ImageOptim
   - Target size: < 500KB
   - Maintains quality while reducing load time

2. **Use WebP Format**

   - Smaller file sizes (30% smaller than JPG)
   - Supported by modern browsers
   - Better compression

3. **Optimize Dimensions**

   - Recommended: 1920x1080px for destinations
   - Don't upload larger than needed
   - Browser will resize anyway

4. **Use Next.js Image Component**
   - Automatic optimization
   - Lazy loading
   - Responsive sizing
   - Already implemented in client display

## 📝 Code Examples

### Custom Upload Hook (Optional Enhancement)

```typescript
// hooks/use-image-upload.ts
export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = async (file: File) => {
    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setProgress(100);
      return data.url;
    } catch (error) {
      throw error;
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading, progress };
}
```

### Bulk Upload (Future Enhancement)

```typescript
// Upload multiple images at once
const uploadMultiple = async (files: File[]) => {
  const uploads = files.map((file) => uploadImageToServer(file));
  const urls = await Promise.all(uploads);
  return urls;
};
```

## 🎓 Summary

Your image upload system now features:

✅ **Multi-format support** (JPG, PNG, WebP, GIF)
✅ **Comprehensive validation** (client & server)
✅ **Smart error handling** with user-friendly messages
✅ **Secure file processing** (sanitization, validation)
✅ **Organized storage** structure
✅ **Upload progress feedback**
✅ **Image preview** before submission
✅ **Gallery support** (multiple images)
✅ **Best practices** implementation
✅ **Production-ready** code

Everything is working and tested! 🎉

## 🚀 Next Steps

Future enhancements to consider:

- [ ] Image compression on server
- [ ] Image cropping/resizing tool
- [ ] Drag & drop upload
- [ ] Progress bar for large files
- [ ] Bulk upload interface
- [ ] Image optimization API
- [ ] CDN integration
- [ ] Image format conversion
