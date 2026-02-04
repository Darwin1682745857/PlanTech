# Phone Number Fix - ABA PayWay

## 🐛 Problem Found

The blank page was caused by **invalid phone number format**: `+1987654321`

ABA PayWay requires:

- ✅ **Digits only**: `1987654321`, `855123456789`
- ❌ **No symbols**: No `+`, `-`, `()`, spaces

## 🔧 Fix Applied

### 1. Enhanced Phone Number Cleaning

```typescript
// Removes ALL non-digit characters
const cleanPhone =
  (booking.phone || "")
    .replace(/[^\d]/g, "") // Remove +, -, (), spaces, etc.
    .replace(/^0+/, "") // Remove leading zeros
    .substring(0, 15) || // Limit to 15 digits
  "855123456789"; // Default Cambodian number
```

### 2. Name Validation

```typescript
// Remove numbers and special characters from names
const cleanFirstName =
  (booking.firstName || "Guest")
    .replace(/[^a-zA-Z\s]/g, "") // Only letters and spaces
    .substring(0, 20) || "Guest";
```

### 3. Added Parameter Validation

New validation function checks:

- ✅ Phone: digits only
- ✅ Names: no numbers or special chars
- ✅ Email: valid format
- ✅ Amount: meets minimum requirements
  - USD: minimum $0.01
  - KHR: minimum 100 KHR

### 4. Enhanced Debug Logging

Server now logs:

```javascript
✅ ABA PayWay request created: {
  transactionId: 'EC...',
  cleanedData: {
    firstName: 'user',    // validated
    lastName: 'one',      // validated
    email: 'user1@gmail.com',
    phone: '1987654321'   // cleaned (no + symbol!)
  }
}
```

## 🧪 Test Again

### Option 1: Create Fresh Booking

1. Go to [Experiences](http://localhost:3000/experiences)
2. Book "Apsara Dance Performance"
3. Use phone: `855123456789` (no + symbol!)
4. Complete booking
5. Try payment again

### Option 2: Test Existing Booking

1. Go to: http://localhost:3000/test/aba-payway
2. Click "Create Test Payment"
3. Check server logs for cleaned phone number
4. Click "Submit to PayWay"
5. **Should now redirect to PayWay checkout!**

## 🔍 What to Check

### In Browser Console:

```javascript
🔐 Submitting to ABA PayWay: {
  formDataKeys: [...],
  transactionId: 'EC...'
}

📤 Form submitted to PayWay
```

### In Server Terminal:

```javascript
✅ ABA PayWay request created: {
  cleanedData: {
    phone: '1987654321'  // ← Should be digits only!
  }
}

🔐 ABA PayWay Hash Debug: {
  decodedItems: [{
    name: "Experience: ...",
    quantity: "1",
    price: "25.00"
  }]
}
```

### Expected Result:

- ✅ Redirects to PayWay checkout page
- ✅ Shows amount: $25.00 USD
- ✅ Payment methods available
- ✅ Can enter test card details

## 📋 Valid Phone Number Examples

### ✅ CORRECT

```
855123456789     // Cambodia
1234567890       // Generic
66812345678      // Thailand
8612345678901    // China
```

### ❌ WRONG (Will be auto-cleaned)

```
+855-123-456-789 → 855123456789
(855) 123 4567   → 855123456
+1-987-654-321   → 1987654321
```

## 🚨 Common Validation Errors

### Error: "Invalid phone format"

**Cause**: Phone contains non-digit characters  
**Fix**: Use digits only, system will auto-clean

### Error: "Invalid firstName/lastName"

**Cause**: Name contains numbers or special chars  
**Fix**: Use letters and spaces only

### Error: "Invalid email"

**Cause**: Email format incorrect  
**Fix**: Use valid email format: `user@example.com`

### Error: "Amount must be at least..."

**Cause**: Amount too small  
**Fix**:

- USD: minimum $0.01
- KHR: minimum 100 KHR

## 🎯 Why This Matters

PayWay's validation is **strict**:

- Invalid phone → Blank page (no error shown)
- Invalid name → Code 16/17 error
- Invalid email → Code 19 error

Our validation catches these **before** sending to PayWay!

## ✅ Files Updated

1. `app/api/payment/aba-payway/purchase/route.ts`
   - Enhanced phone cleaning
   - Added name validation
   - Better debug logging

2. `lib/aba-payway.ts`
   - Added `validatePayWayParams()` function
   - Enhanced debug logging with decoded items
   - Automatic parameter validation

## 🔄 Next Steps

1. **Restart dev server** if not already done
2. **Test payment** with clean phone number
3. **Check logs** to verify cleaning worked
4. **Update user profile** to use valid format

## 📞 If Still Having Issues

Check server logs for:

```
❌ PayWay validation errors: [...]
```

This will tell you exactly which field is invalid!
