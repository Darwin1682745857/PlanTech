# ABA PayWay Integration - Complete Fix

## 🎯 Root Cause Analysis

### The Problem

We were trying to use the **backend API endpoint** (`/api/payment-gateway/v1/payments/purchase`) which:

- Requires IP/domain whitelisting
- Returns JSON responses
- Is meant for server-to-server communication
- Needs different parameters and hash calculation

### The Solution

We should use the **Ecommerce Checkout** flow which:

- POSTs a form to the checkout page URL
- Redirects user to PayWay's hosted payment page
- Doesn't require IP whitelisting
- Uses simpler hash calculation

## 🔧 What Was Fixed

### 1. Checkout URL

```typescript
// ❌ WRONG - API endpoint (requires whitelisting)
https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase

// ✅ CORRECT - Checkout page (no whitelisting needed)
https://checkout-sandbox.payway.com.kh
```

### 2. Hash Calculation Order

The hash field order is **different** for ecommerce checkout vs QR API:

**Ecommerce Checkout (what we use):**

```
req_time + merchant_id + tran_id + amount + items + shipping +
firstname + lastname + email + phone + type + payment_option + currency +
return_url + cancel_url + continue_success_url + return_params
```

**QR API (different, includes ctid/pwt):**

```
req_time + merchant_id + tran_id + amount + items + shipping + ctid + pwt +
firstname + lastname + email + phone + purchase_type + payment_option +
callback_url + return_deeplink + currency + custom_fields + return_params +
payout + lifetime + qr_image_template
```

### 3. Form Submission Method

```javascript
// Create hidden HTML form
const form = document.createElement("form");
form.method = "POST";
form.action = "https://checkout-sandbox.payway.com.kh"; // Checkout page, not API

// Add all payment data as hidden fields
Object.entries(formData).forEach(([key, value]) => {
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = key;
  input.value = value;
  form.appendChild(input);
});

// Submit form - this redirects user to PayWay
form.submit();
```

## 📋 Integration Flow

### Current Implementation (Ecommerce Checkout)

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ 1. User clicks "Pay with ABA PayWay"
       ↓
┌──────────────────────┐
│  Your Next.js App    │
│  /api/payment/       │
│  aba-payway/purchase │
└──────┬───────────────┘
       │ 2. Generate form data with hash
       │    - Transaction ID
       │    - Amount, currency
       │    - Customer info
       │    - Items (base64 JSON)
       │    - Return URLs
       │    - HMAC-SHA512 hash
       ↓
┌──────────────────────┐
│  Browser             │
│  (Hidden Form POST)  │
└──────┬───────────────┘
       │ 3. POST form to PayWay
       │    https://checkout-sandbox.payway.com.kh
       ↓
┌──────────────────────┐
│  PayWay Checkout     │
│  Hosted Page         │
└──────┬───────────────┘
       │ 4. User selects payment method
       │    - ABA PAY
       │    - KHQR
       │    - Credit/Debit Cards
       │    - WeChat, Alipay
       │
       │ 5. User completes payment
       ↓
┌──────────────────────┐
│  Your Success Page   │
│  /checkout/success   │
└──────────────────────┘
```

### Alternative: QR API (For Future Use)

If you want to generate QR codes for in-store payments:

```
POST https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/generate-qr

Response:
{
  "qrString": "...",
  "qrImage": "data:image/png;base64,...",
  "abapay_deeplink": "abamobilebank://...",
  "status": { "code": "0", "message": "Success" }
}
```

## 🔑 Key Parameters

### Required Fields

```javascript
{
  hash: "base64-hash",              // HMAC-SHA512 of concatenated fields
  merchant_id: "ec461292",          // Your merchant ID
  req_time: "1738454400",           // Unix timestamp (seconds)
  tran_id: "EC123ABC",              // Unique transaction ID
  amount: "50.00",                  // 2 decimals for USD
  items: "W3sibmFtZSI6IlRvdXIi...", // Base64 JSON array
  firstname: "John",
  lastname: "Doe",
  email: "john@example.com",
  phone: "855123456789",            // Digits only
  type: "purchase",                 // or "pre-auth"
  currency: "USD",                  // or "KHR"
  return_url: "http://...",         // Success return page
  continue_success_url: "http://...", // Continue button URL
}
```

### Optional Fields

```javascript
{
  cancel_url: "http://...",         // Cancel button URL
  return_params: "...",             // Custom data to return
  shipping: "",                     // Shipping amount
  payment_option: "",               // Empty = show all methods
  custom_fields: {...}              // Additional metadata
}
```

## 🧪 Testing Checklist

### ✅ Before Testing

- [x] Environment variables set in `.env`
- [x] Dev server restarted
- [x] Booking created with pending status
- [x] Browser console open for debugging

### ✅ During Test

1. Go to checkout page
2. Select "ABA PayWay" tab
3. Click "Pay with ABA PayWay"
4. **Expected**: Redirect to PayWay (no error)
5. **Check**: Browser console shows form submission logs
6. **Check**: Network tab shows POST to checkout-sandbox.payway.com.kh

### ✅ On PayWay Page

1. See payment amount displayed correctly
2. See merchant name: Your merchant name
3. Payment methods available:
   - ABA PAY
   - KHQR
   - Cards
   - WeChat (USD only)
   - Alipay (USD only)

### ✅ Test Cards

```
Visa: 4111 1111 1111 1111
Expiry: any future date (12/25)
CVV: any 3 digits (123)
Name: any name
```

## 🐛 Debugging Guide

### Check Form Data

In browser console after clicking pay:

```javascript
// Look for this log:
🔐 Submitting to ABA PayWay: {
  url: 'https://checkout-sandbox.payway.com.kh',
  formDataKeys: [...],
  transactionId: 'EC...'
}
```

### Check Hash Generation

In server logs:

```javascript
🔐 ABA PayWay Hash Debug: {
  hashStringLength: 456,
  hashPreview: '1738454400ec461292EC123ABC...',
  hashResult: 'AbC123XyZ...',
  encodedItemsLength: 86
}
```

### Common Errors & Fixes

#### Error Code 1: Wrong Hash

**Cause**: Hash calculation incorrect
**Fix**:

- Verify field concatenation order
- Ensure items are base64 encoded
- Check no extra spaces in values

#### Error Code 6: Domain Not Whitelisted

**Cause**: Using API endpoint instead of checkout page
**Fix**: Use `https://checkout-sandbox.payway.com.kh` (no `/api/...`)

#### Error Code 11: Something Went Wrong

**Cause**: Invalid parameters or merchant issue
**Fix**:

- Check merchant ID matches credentials
- Verify all required fields present
- Contact digitalsupport@ababank.com

#### Error Code 403: Duplicate Transaction ID

**Cause**: Transaction ID already used
**Fix**: Generate new unique transaction ID

#### 405 Method Not Allowed

**Cause**: Using GET instead of POST
**Fix**: Ensure form method is POST

## 🔒 Security Best Practices

### 1. Hash Generation

```typescript
// Always use HMAC-SHA512 with public key
const hmac = crypto.createHmac("sha512", publicKey);
hmac.update(hashString);
const hash = hmac.digest("base64");
```

### 2. Transaction ID Uniqueness

```typescript
// Include timestamp + random for uniqueness
function generateTransactionId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `EC${timestamp}${random}`; // e.g., ECML6B9759N65GKU
}
```

### 3. Amount Validation

```typescript
// Always validate on server-side
if (amount !== booking.totalPrice) {
  throw new Error("Amount mismatch");
}
```

### 4. Return URL Validation

```typescript
// Only allow whitelisted return URLs
const allowedDomains = [
  "https://yourdomain.com",
  "http://localhost:3000", // Development only
];
```

## 📊 Environment Variables

### Development (.env)

```env
ABA_PAYWAY_MERCHANT_ID=ec461292
ABA_PAYWAY_PUBLIC_KEY=bcd19ecdc2f4f92dee5bb12db3696c3eb8f99d2f
ABA_PAYWAY_CHECKOUT_URL=https://checkout-sandbox.payway.com.kh
ABA_PAYWAY_SANDBOX=true
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Production (.env.production)

```env
ABA_PAYWAY_MERCHANT_ID=your_production_merchant_id
ABA_PAYWAY_PUBLIC_KEY=your_production_public_key
ABA_PAYWAY_CHECKOUT_URL=https://checkout.payway.com.kh
ABA_PAYWAY_SANDBOX=false
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

## 📞 Support Contacts

### ABA PayWay Support

- **Email**: digitalsupport@ababank.com
- **Integration Team**: For whitelisting and technical issues
- **Merchant Portal**: https://merchant-sandbox.payway.com.kh/

### Documentation

- **Developer Portal**: https://developer.payway.com.kh/
- **API Reference**: Check documentation for QR API, Checkout API
- **Sandbox Testing**: Use test merchant credentials

## ✅ Production Deployment Checklist

Before going live:

- [ ] Update to production merchant ID and public key
- [ ] Set `ABA_PAYWAY_SANDBOX=false`
- [ ] Update `NEXT_PUBLIC_BASE_URL` to production domain
- [ ] Ensure all URLs use HTTPS
- [ ] Test with small real amounts first
- [ ] Set up transaction monitoring
- [ ] Implement error logging
- [ ] Remove debug console.log statements
- [ ] Test return URL and callback handling
- [ ] Verify payment status checking works
- [ ] Test refund flow (if applicable)
- [ ] Document customer support procedures

## 🎉 Success Indicators

You'll know it's working when:

1. ✅ Form submits without JavaScript errors
2. ✅ Browser redirects to PayWay (not shows error)
3. ✅ PayWay page shows correct amount and currency
4. ✅ Payment methods are available to select
5. ✅ Test card processes successfully
6. ✅ Returns to success page with transaction details
7. ✅ Payment recorded in database
8. ✅ Booking status updates to "confirmed"

## 🔄 Next Steps

After basic checkout works:

1. Implement callback/webhook handling
2. Add transaction status polling
3. Implement refund functionality
4. Add payment receipt emails
5. Create admin dashboard for payments
6. Set up payment analytics
7. Implement retry logic for failed payments
8. Add multi-currency support
9. Test edge cases thoroughly
10. Prepare customer support documentation
