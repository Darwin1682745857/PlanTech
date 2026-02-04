# ABA PayWay Integration Guide

## Overview

This guide covers the complete integration of ABA PayWay payment gateway for the Cambodia Tourism Collection website.

## Configuration

### Environment Variables (.env)

```env
# ABA PayWay Sandbox Configuration
ABA_PAYWAY_MERCHANT_ID=ec461292
ABA_PAYWAY_PUBLIC_KEY=bcd19ecdc2f4f92dee5bb12db3696c3eb8f99d2f
ABA_PAYWAY_SANDBOX=true
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Production Setup

For production, update:

- `ABA_PAYWAY_MERCHANT_ID` - Your production merchant ID
- `ABA_PAYWAY_PUBLIC_KEY` - Your production public key
- `ABA_PAYWAY_SANDBOX=false`
- `NEXT_PUBLIC_BASE_URL` - Your production domain

## Architecture

### Files Structure

```
lib/
  aba-payway.ts              # Core PayWay utilities
app/api/payment/aba-payway/
  purchase/route.ts          # Create payment requests
  callback/route.ts          # Handle PayWay callbacks
  check/route.ts             # Check transaction status
components/
  ABAPayWayCheckout.tsx      # Client-side checkout UI
app/checkout/[id]/page.tsx   # Main checkout page
app/test/aba-payway/page.tsx # Testing page
```

## Implementation Flow

### 1. User Initiates Payment

```
User → Checkout Page → ABAPayWayCheckout Component
```

### 2. Create Payment Request

```typescript
// Client calls API
const response = await fetch("/api/payment/aba-payway/purchase", {
  method: "POST",
  body: JSON.stringify({ bookingId, bookingType }),
});

const { checkoutUrl, formData, transactionId } = response.data;
```

### 3. Form Submission to PayWay

```typescript
// Creates hidden form and submits
const form = document.createElement("form");
form.method = "POST";
form.action = checkoutUrl; // https://checkout-sandbox.payway.com.kh/checkout

// Add all form fields
Object.entries(formData).forEach(([key, value]) => {
  const input = document.createElement("input");
  input.name = key;
  input.value = value;
  form.appendChild(input);
});

form.submit(); // Redirects to PayWay
```

### 4. Payment Processing

```
User → PayWay Checkout → Enter Card Details → Confirm Payment
```

### 5. Return to Website

```
PayWay → return_url (success page) with transaction details
PayWay → Pushback callback (optional webhook for confirmation)
```

## Hash Generation (Critical)

The hash is the most critical security component. ABA PayWay validates the hash to ensure the request is authentic.

### Hash Algorithm

```typescript
// HMAC-SHA512 with public key
const hmac = crypto.createHmac("sha512", publicKey);
hmac.update(hashString);
const hash = hmac.digest("base64");
```

### Hash String Order (MUST BE EXACT)

```typescript
const hashString = [
  req_time, // Unix timestamp (seconds)
  merchant_id, // Your merchant ID
  tran_id, // Unique transaction ID
  amount, // Formatted amount (e.g., "50.00")
  items, // Base64 encoded JSON array
  "", // shipping (empty if not used)
  "", // ctid (customer token ID)
  "", // pwt (payment wallet token)
  firstname, // Customer first name
  lastname, // Customer last name
  email, // Customer email
  phone, // Customer phone (digits only)
  "purchase", // Transaction type
  "", // payment_option (empty = all options)
  currency, // 'USD' or 'KHR'
  return_url, // Success return URL
  cancel_url, // Cancel URL (or empty)
  continue_success_url, // Continue success URL
  return_params, // Custom return params (or empty)
].join(""); // NO SEPARATOR - concatenate directly
```

### Items Format

Items must be base64 encoded JSON array:

```typescript
const items = [
  {
    name: "Tour: Angkor Wat - Siem Reap",
    quantity: "1",
    price: "50.00",
  },
];
const encodedItems = Buffer.from(JSON.stringify(items)).toString("base64");
```

## Required Form Fields

### Mandatory Fields

```javascript
{
  hash: "base64-encoded-hash",
  merchant_id: "ec461292",
  req_time: "1738454400",
  tran_id: "EC123ABC456",
  amount: "50.00",
  items: "base64-encoded-json",
  firstname: "John",
  lastname: "Doe",
  email: "john@example.com",
  phone: "855123456789",
  type: "purchase",
  currency: "USD",
  return_url: "http://localhost:3000/checkout/success?...",
  continue_success_url: "http://localhost:3000/checkout/success?..."
}
```

### Optional Fields

```javascript
{
  cancel_url: "http://localhost:3000/checkout/1?cancelled=true",
  return_params: '{"bookingId":1,"bookingType":"tour"}',
  custom_fields: { booking_id: "1", booking_type: "tour" },
  payment_option: "" // Empty = show all options
}
```

## Testing

### Test Page

Visit: `http://localhost:3000/test/aba-payway`

This page allows you to:

- Create test payments with custom data
- View the exact form data being sent
- Debug hash generation
- Test the full checkout flow

### Test Credit Cards

```
Card Number: 4111 1111 1111 1111
Expiry: Any future date (e.g., 12/25)
CVV: Any 3 digits (e.g., 123)
Name: Any name
```

### Manual Testing Flow

1. Create a booking (tour/experience/destination)
2. Go to checkout page: `/checkout/{bookingId}?type={bookingType}`
3. Select "ABA PayWay" tab
4. Click "Pay with ABA PayWay"
5. Should redirect to PayWay sandbox
6. Enter test card details
7. Confirm payment
8. Should return to success page

## Debugging

### Common Issues & Solutions

#### 1. "Unable to process" Error

**Cause:** Hash validation failed or missing fields

**Solutions:**

- Verify hash string concatenation order
- Ensure items are base64 encoded
- Check all required fields are present
- Verify phone number format (digits only, no spaces)
- Check merchant ID matches exactly

**Debug:**

```javascript
// In browser console after clicking pay
// Check the form data being submitted
console.log(formData);

// Server logs will show:
// ✅ ABA PayWay request created: {...}
```

#### 2. Blank/White Page

**Cause:** Form submission failed or wrong URL

**Solutions:**

- Check checkout URL is correct
- Verify form is being created and submitted
- Check browser console for JavaScript errors

**Debug:**

```javascript
// Check Network tab in browser DevTools
// Look for POST to checkout-sandbox.payway.com.kh
```

#### 3. Transaction Not Found

**Cause:** Database not saving payment record

**Solutions:**

- Check Prisma connection
- Verify payments table exists
- Check server logs for database errors

#### 4. Return URL Not Working

**Cause:** Callback URL format incorrect

**Solutions:**

- Ensure `NEXT_PUBLIC_BASE_URL` is set correctly
- Check return URL includes all required params
- Verify success page route exists

### Debug Logging

Enable detailed logging:

**Server-side (API route):**

```typescript
console.log("✅ ABA PayWay request created:", {
  transactionId,
  amount,
  description,
  formDataKeys: Object.keys(result.data.formData),
});
```

**Client-side (Component):**

```typescript
console.log("🔐 Submitting to ABA PayWay:", {
  url: checkoutUrl,
  formDataKeys: Object.keys(formData),
  transactionId: formData.tran_id,
});
```

## API Reference

### POST /api/payment/aba-payway/purchase

Create a new payment request

**Request:**

```json
{
  "bookingId": "1",
  "bookingType": "tour",
  "returnUrl": "http://localhost:3000/success" // optional
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "transactionId": "EC123ABC456",
    "checkoutUrl": "https://checkout-sandbox.payway.com.kh/checkout",
    "formData": {
      "hash": "...",
      "merchant_id": "ec461292",
      "tran_id": "EC123ABC456",
      "amount": "50.00",
      ...
    },
    "amount": 50.00,
    "currency": "USD",
    "description": "Tour: Angkor Wat - Siem Reap",
    "isSandbox": true
  }
}
```

### GET /api/payment/aba-payway/check

Check transaction status

**Query Params:**

- `transactionId` - The transaction ID
- `bookingId` - The booking ID
- `type` - Booking type (tour/experience/destination)

**Response:**

```json
{
  "success": true,
  "data": {
    "status": "completed",
    "transactionId": "EC123ABC456",
    "amount": 50.0,
    "payment_status": "APPROVED"
  }
}
```

### POST /api/payment/aba-payway/callback

Receive PayWay pushback notifications (webhook)

**PayWay sends:**

```json
{
  "tran_id": "EC123ABC456",
  "status": "0",
  "amount": "50.00",
  "hash": "...",
  "apv": "..."
}
```

## Payment Status Flow

```
pending → processing → completed/failed

Status Codes from PayWay:
0 = APPROVED (completed)
1 = DECLINED (failed)
2 = PENDING (pending)
11 = ERROR (failed)
4 = REFUNDED (refunded)
```

## Security Best Practices

### 1. Hash Validation

Always verify the hash on callbacks:

```typescript
const isValid = verifyWebhookSignature(hash, tran_id, amount, status, apv);
if (!isValid) {
  // Reject the callback
  return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
}
```

### 2. Amount Verification

Always verify the amount matches:

```typescript
if (parseFloat(amount) !== booking.totalPrice) {
  // Report suspicious activity
  console.error("Amount mismatch!");
}
```

### 3. Transaction ID Uniqueness

Ensure transaction IDs are unique:

```typescript
function generateTransactionId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `EC${timestamp}${random}`;
}
```

### 4. HTTPS in Production

Always use HTTPS for:

- Your website
- All callback URLs
- API endpoints

### 5. Environment Variables

Never commit sensitive data:

```env
# ❌ DON'T commit to Git
ABA_PAYWAY_PUBLIC_KEY=your-secret-key

# ✅ Use .env.local (gitignored)
# ✅ Use environment secrets in production
```

## Production Checklist

- [ ] Update merchant ID and public key
- [ ] Set `ABA_PAYWAY_SANDBOX=false`
- [ ] Update `NEXT_PUBLIC_BASE_URL` to production domain
- [ ] Ensure all URLs use HTTPS
- [ ] Test with real cards (small amounts first)
- [ ] Set up webhook callback URL
- [ ] Monitor payment logs
- [ ] Set up error alerting
- [ ] Remove debug console logs
- [ ] Test refund flow
- [ ] Document customer support procedures

## Troubleshooting Checklist

When payment fails, check:

1. **Hash Generation**
   - [ ] Field order matches exactly
   - [ ] Items are base64 encoded
   - [ ] No extra spaces or characters
   - [ ] Using correct public key

2. **Form Data**
   - [ ] All required fields present
   - [ ] Amount formatted correctly (2 decimals for USD)
   - [ ] Phone number is digits only
   - [ ] Email is valid format
   - [ ] URLs are properly encoded

3. **Server Configuration**
   - [ ] Environment variables set
   - [ ] Database connection working
   - [ ] Prisma schema up to date
   - [ ] Server can reach PayWay API

4. **Client-Side**
   - [ ] Form submits correctly
   - [ ] No JavaScript errors
   - [ ] Network request succeeds
   - [ ] Redirects to PayWay

## Support

### ABA PayWay Resources

- Developer Portal: https://developer.payway.com.kh/
- Support Email: support@payway.com.kh
- Sandbox Dashboard: https://merchant-sandbox.payway.com.kh/

### Internal Resources

- Test Page: `/test/aba-payway`
- Payment Logs: Database `payment_logs` table
- Server Logs: Check terminal/console output

## Changelog

### Version 1.0 (Current)

- ✅ Basic payment integration
- ✅ Sandbox testing support
- ✅ Hash generation
- ✅ Transaction status checking
- ✅ Callback handling
- ✅ Debug logging
- ✅ Test page

### Planned Features

- [ ] Multiple currency support (KHR, EUR, etc.)
- [ ] Recurring payments
- [ ] Refund automation
- [ ] Payment analytics dashboard
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Multi-language support for checkout
- [ ] Mobile app integration
