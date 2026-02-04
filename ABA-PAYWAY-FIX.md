# ABA PayWay Quick Fix Summary

## ✅ Problem Solved

**Issue**: Form was posting to wrong URL causing "Unable to process" and "405 Method Not Allowed" errors.

**Root Cause**: We were posting to `/checkout` page instead of the API endpoint.

**Solution**: Updated form to POST to the correct API URL from your ABA PayWay credentials email.

## 🔧 Changes Made

### 1. Fixed Checkout URL in `lib/aba-payway.ts`

```typescript
// BEFORE (WRONG):
checkoutUrl: "https://checkout-sandbox.payway.com.kh/checkout";

// AFTER (CORRECT):
apiUrl: "https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase";
```

### 2. Updated Environment Variables in `.env`

```env
ABA_PAYWAY_API_URL=https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase
```

### 3. Simplified Test Page

- Now uses existing booking IDs instead of creating new ones
- Easier to test and debug
- No more JSON parsing errors

## 🧪 How to Test

### Quick Test (Recommended)

1. Go to http://localhost:3000/test/aba-payway
2. Enter booking ID: `24` (or any pending booking)
3. Click "Create Test Payment"
4. Click "Submit to PayWay"
5. Should redirect to PayWay payment page (not error)

### Full Checkout Flow

1. Go to http://localhost:3000/checkout/24?type=experience
2. Click "ABA PayWay" tab
3. Click "Pay with ABA PayWay"
4. Should redirect to PayWay payment page

### Expected Results

✅ Form redirects to PayWay payment page  
✅ Shows payment amount and details  
✅ Can enter test card: `4111 1111 1111 1111`  
✅ Can complete test payment

### Debug Checklist

If still having issues, check browser console for:

```javascript
🔐 Submitting to ABA PayWay: {...}
📤 Form submitted to PayWay
```

And in server terminal:

```javascript
✅ ABA PayWay request created: {
  transactionId: 'EC...',
  checkoutUrl: 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase'
}
```

## 📋 Server Restart Required

After updating `.env`, restart your dev server:

```bash
# Stop current server (Ctrl+C)
npm run dev
```

## 🎯 What This Fixes

- ❌ ~"Unable to process" error~ → ✅ Proper form submission
- ❌ ~"405 Method Not Allowed"~ → ✅ Correct POST endpoint
- ❌ ~Blank white page~ → ✅ PayWay payment interface
- ❌ ~JSON parsing errors~ → ✅ Simplified test flow

## 📝 Technical Details

### Form Submission Flow

```
Client (Browser)
  ↓
  Creates hidden HTML form with all payment data
  ↓
  POSTs to: https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase
  ↓
PayWay Server validates hash and processes payment
  ↓
Shows payment interface to user
  ↓
User enters card details
  ↓
PayWay processes payment
  ↓
Redirects back to: return_url
```

### Form Data Structure

```javascript
{
  hash: "base64-hash",                    // HMAC-SHA512 signature
  merchant_id: "ec461292",                // Your merchant ID
  req_time: "1738454400",                 // Unix timestamp
  tran_id: "EC123ABC",                    // Unique transaction ID
  amount: "50.00",                        // Amount with 2 decimals
  items: "base64-encoded-json",           // Product details
  firstname: "John",
  lastname: "Doe",
  email: "john@example.com",
  phone: "855123456789",                  // Digits only
  type: "purchase",
  currency: "USD",
  return_url: "http://localhost:3000/...",
  continue_success_url: "http://...",
  // ... optional fields
}
```

## 🔐 Security Notes

1. **Hash Validation**: PayWay validates the hash to ensure data integrity
2. **Merchant ID**: Must match your approved sandbox merchant
3. **Transaction ID**: Must be unique for each payment
4. **Amount Format**: Must be decimal with 2 places for USD

## 📞 Still Having Issues?

If the payment still doesn't work:

1. **Check Network Tab**: Look for the POST request to PayWay
2. **Verify Response**: Should be HTTP 200 or redirect
3. **Check Merchant Portal**: Login to https://merchant-sandbox.payway.com.kh/
4. **Contact Support**: digitalsupport@ababank.com

## 🎉 Success Indicators

You'll know it's working when:

- ✅ Browser redirects to PayWay (not shows error)
- ✅ PayWay shows payment amount correctly
- ✅ Can select payment method (cards, ABA PAY, KHQR, etc.)
- ✅ Test card works without errors
- ✅ Returns to your success page after payment

## 🚀 Next Steps

Once basic payment works:

1. Test refunds
2. Set up webhook/callback handling
3. Add transaction status checking
4. Implement retry logic
5. Add user-friendly error messages
6. Test edge cases (timeouts, cancellations, etc.)
