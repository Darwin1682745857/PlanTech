/**
 * ABA PayWay Payment Gateway Integration
 * 
 * This module handles all ABA PayWay API interactions including:
 * - Transaction hash generation
 * - Payment request creation
 * - Payment verification
 * - Webhook signature validation
 * 
 * Documentation: https://developer.payway.com.kh/
 */

import * as crypto from 'crypto';

// Environment configuration
const ABA_PAYWAY_CONFIG = {
  merchantId: process.env.ABA_PAYWAY_MERCHANT_ID || 'ec461292',
  publicKey: process.env.ABA_PAYWAY_PUBLIC_KEY || 'bcd19ecdc2f4f92dee5bb12db3696c3eb8f99d2f',
  // The checkout page URL where the form POSTs to (for ecommerce checkout)
  checkoutUrl: process.env.ABA_PAYWAY_CHECKOUT_URL || 'https://checkout-sandbox.payway.com.kh',
  // Base URL for backend API calls (check transaction, generate QR, etc.)
  apiBaseUrl: 'https://checkout-sandbox.payway.com.kh',
  isSandbox: process.env.ABA_PAYWAY_SANDBOX !== 'false',
};

// RSA Private Key for signing (from environment or default sandbox key)
const RSA_PRIVATE_KEY = process.env.ABA_PAYWAY_RSA_PRIVATE_KEY || `-----BEGIN RSA PRIVATE KEY-----
MIICXAIBAAKBgQCZbSFiARitVFcFHgTx6fsUtsxrUPWZ7VdbfGQK/MCvBUguyMjj
Jlc/MZR7331CYwaXniIahpVm9r9q6Gejj/aFmU5vKOFt1Nbk1OWGrCvsrF7oimVZ
N9i9R/31YQLtbJyEYwlkeAUDhoYVREdvGu7idZK2dPb/YCyWSJAtXKOzpwIDAQAB
AoGAKw/AINuh63QSgHMufB9pwySTN0OfyzYcIKdHBPZvti/LVKYyC98E+c2WmTXe
2DUm8oMFm2BOqnlyvDTCcdvEGsfL5QjbhRm9eXVxHYPYgFyPsvzWBPiRQp5vJOOX
HWPLC8vBbNLn3URPxOJtXJYyM+P1p4AYOLWcdgPakAD6qDECQQC8nYHT4Y3loXwk
gyIv5uYFvRf6JG5uugQXe8RZ30hy3BcqPLs4A7p8YdSIk9wPZu2GE5RN5msdCbcf
ccE/CXLTAkEA0D1JyjvGzz7wkUjTlwv9JPJ8vo6p1oiJQvdxUSADIRrB6cIowh/1
DvhzldebWJh9Wnk2R+oEKXS2WZJitrbvXQJAV+HrxBWsT/pWJY0UOM2VD8dzjJG9
AsqZbXe1nUp0L1BtWrjBYvAZzCqpJJoARwzmTzqAN2vNLNKCCJywNfbpEQJBAJgc
/QcGbW68Wjy2hyGiN1PC8k68peG5sRLC7/rDuKV5B0d7dgyADaHW6Y/+hFLOaVsq
ifU0Q8AIqp95qDQyI10CQHY3q4Q/XRGwFVNgMcOWUGUrGBIvpixd2926HAQS15xr
6Cp61F5jgVMzQM3s6+1DLtjq3OHT89DXnGaoazRPShE=
-----END RSA PRIVATE KEY-----`;

export interface PayWayPurchaseRequest {
  transactionId: string;
  amount: number;
  currency?: 'USD' | 'KHR';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  items: string;
  returnUrl: string;
  cancelUrl?: string;
  continueSuccessUrl?: string;
  returnParams?: string;
  custom_fields?: Record<string, string>;
}

export interface PayWayResponse {
  status: number;
  description: string;
  tran_id?: string;
  amount?: number;
  payment_status?: string;
  qr_string?: string;
  checkout_url?: string;
  abapay_deeplink?: string;
  hash?: string;
}

export interface PayWayCheckTransactionRequest {
  transactionId: string;
}

export interface PayWayCheckTransactionResponse {
  status: number;
  description: string;
  tran_id?: string;
  amount?: number;
  payment_status?: 'APPROVED' | 'PENDING' | 'DECLINED' | 'REFUNDED' | 'ERROR';
  apv?: string;
  datetime?: string;
}

/**
 * Generate hash for ABA PayWay transaction authentication
 * Hash is created using HMAC-SHA512 with the public key
 */
export function generatePayWayHash(data: string): string {
  const hmac = crypto.createHmac('sha512', ABA_PAYWAY_CONFIG.publicKey);
  hmac.update(data);
  return hmac.digest('base64');
}

/**
 * Generate unique transaction ID
 * Format: EC{timestamp}{random}
 */
export function generateTransactionId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `EC${timestamp}${random}`;
}

/**
 * Encode items as base64 JSON array for ABA PayWay
 */
function encodeItems(description: string, amount: number): string {
  const items = [
    {
      name: description,
      quantity: '1',
      price: amount.toFixed(2),
    },
  ];
  return Buffer.from(JSON.stringify(items)).toString('base64');
}

/**
 * Validate PayWay parameters
 */
function validatePayWayParams(params: PayWayPurchaseRequest): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validate phone number (digits only, no + or special chars)
  if (params.phone && /[^\d]/.test(params.phone)) {
    errors.push(`Invalid phone format: "${params.phone}" - must be digits only`);
  }

  // Validate names (no numbers or special chars)
  if (/[^a-zA-Z\s]/.test(params.firstName)) {
    errors.push(`Invalid firstName: "${params.firstName}" - no numbers or special chars`);
  }
  if (/[^a-zA-Z\s]/.test(params.lastName)) {
    errors.push(`Invalid lastName: "${params.lastName}" - no numbers or special chars`);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(params.email)) {
    errors.push(`Invalid email: "${params.email}"`);
  }

  // Validate amount
  if (params.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }
  if (params.currency === 'KHR' && params.amount < 100) {
    errors.push('KHR amount must be at least 100');
  }
  if (params.currency === 'USD' && params.amount < 0.01) {
    errors.push('USD amount must be at least 0.01');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create a purchase request for ABA PayWay
 * Returns the form data needed to submit to PayWay checkout
 */
export async function createPurchaseRequest(params: PayWayPurchaseRequest): Promise<{
  success: boolean;
  data?: {
    checkoutUrl: string;
    formData: Record<string, string>;
    transactionId: string;
  };
  error?: string;
}> {
  try {
    const {
      transactionId,
      amount,
      currency = 'USD',
      firstName,
      lastName,
      email,
      phone,
      items,
      returnUrl,
      cancelUrl,
      continueSuccessUrl,
      returnParams,
      custom_fields,
    } = params;

    // Validate parameters
    const validation = validatePayWayParams(params);
    if (!validation.valid) {
      console.error('❌ PayWay validation errors:', validation.errors);
      return {
        success: false,
        error: `Validation failed: ${validation.errors.join(', ')}`,
      };
    }

    // Format amount (2 decimal places for USD, no decimals for KHR)
    const formattedAmount = currency === 'USD' 
      ? amount.toFixed(2) 
      : Math.round(amount).toString();

    // Encode items as base64 JSON array
    const encodedItems = encodeItems(items, amount);

    const reqTime = Math.floor(Date.now() / 1000).toString();
    
    // Build hash string according to ABA PayWay Ecommerce Checkout specification
    // CRITICAL: Exact order for checkout (different from QR API!):
    // req_time + merchant_id + tran_id + amount + items + shipping + firstname + lastname + 
    // email + phone + type + payment_option + currency + return_url + cancel_url + 
    // continue_success_url + return_params
    // NOTE: ctid and pwt are NOT included in ecommerce checkout hash
    const hashString = [
      reqTime,                              // req_time
      ABA_PAYWAY_CONFIG.merchantId,         // merchant_id
      transactionId,                        // tran_id
      formattedAmount,                      // amount
      encodedItems,                         // items (base64 encoded JSON array)
      '',                                   // shipping (empty string if not used)
      firstName,                            // firstname
      lastName,                             // lastname
      email,                                // email
      phone,                                // phone
      'purchase',                           // type (purchase or pre-auth)
      '',                                   // payment_option (empty = show all options)
      currency,                             // currency (USD or KHR)
      returnUrl,                            // return_url
      cancelUrl || '',                      // cancel_url (empty if not used)
      continueSuccessUrl || returnUrl,      // continue_success_url
      returnParams || '',                   // return_params (empty if not used)
    ].join('');

    const hash = generatePayWayHash(hashString);

    // Debug logging (remove in production)
    if (ABA_PAYWAY_CONFIG.isSandbox) {
      console.log('🔐 ABA PayWay Hash Debug:', {
        hashStringLength: hashString.length,
        hashPreview: hashString.substring(0, 100) + '...',
        hashResult: hash.substring(0, 50) + '...',
        encodedItemsLength: encodedItems.length,
        decodedItems: JSON.parse(Buffer.from(encodedItems, 'base64').toString()),
        fieldOrder: [
          'req_time', 'merchant_id', 'tran_id', 'amount', 'items',
          'shipping', 'firstname', 'lastname', 'email', 'phone',
          'type', 'payment_option', 'currency', 'return_url',
          'cancel_url', 'continue_success_url', 'return_params'
        ],
      });
    }

    // Build form data for checkout submission
    const formData: Record<string, string> = {
      hash,
      merchant_id: ABA_PAYWAY_CONFIG.merchantId,
      req_time: reqTime,
      tran_id: transactionId,
      amount: formattedAmount,
      items: encodedItems,
      firstname: firstName,
      lastname: lastName,
      email,
      phone,
      type: 'purchase',
      currency,
      return_url: returnUrl,
      continue_success_url: continueSuccessUrl || returnUrl,
    };

    // Add optional fields only if they have values
    if (cancelUrl) {
      formData.cancel_url = cancelUrl;
    }
    
    if (returnParams) {
      formData.return_params = returnParams;
    }

    // Add custom fields if provided
    if (custom_fields) {
      Object.entries(custom_fields).forEach(([key, value]) => {
        formData[`custom_fields[${key}]`] = value;
      });
    }

    return {
      success: true,
      data: {
        // Post to checkout page for ecommerce checkout flow
        checkoutUrl: ABA_PAYWAY_CONFIG.checkoutUrl,
        formData,
        transactionId,
      },
    };
  } catch (error: any) {
    console.error('Error creating PayWay purchase request:', error);
    return {
      success: false,
      error: error.message || 'Failed to create purchase request',
    };
  }
}

/**
 * Check transaction status with ABA PayWay
 */
export async function checkTransactionStatus(transactionId: string): Promise<PayWayCheckTransactionResponse> {
  try {
    const reqTime = Math.floor(Date.now() / 1000).toString();
    
    // Build hash for check transaction
    const hashString = [
      reqTime,
      ABA_PAYWAY_CONFIG.merchantId,
      transactionId,
    ].join('');
    
    const hash = generatePayWayHash(hashString);

    const checkUrl = `${ABA_PAYWAY_CONFIG.apiBaseUrl}/api/payment-gateway/v1/payments/check-transaction-2`;
    
    // Use URLSearchParams for application/x-www-form-urlencoded
    const formParams = new URLSearchParams();
    formParams.append('hash', hash);
    formParams.append('tran_id', transactionId);
    formParams.append('merchant_id', ABA_PAYWAY_CONFIG.merchantId);
    formParams.append('req_time', reqTime);

    const response = await fetch(checkUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formParams.toString(),
    });

    if (!response.ok) {
      throw new Error(`PayWay API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error('Error checking PayWay transaction:', error);
    return {
      status: -1,
      description: error.message || 'Failed to check transaction',
    };
  }
}

/**
 * Verify webhook/pushback signature from ABA PayWay
 */
export function verifyWebhookSignature(
  hash: string,
  transactionId: string,
  amount: string,
  status: string,
  apv: string
): boolean {
  try {
    // Build verification hash string
    const hashString = [
      ABA_PAYWAY_CONFIG.merchantId,
      transactionId,
      amount,
      status,
      apv,
    ].join('');

    const expectedHash = generatePayWayHash(hashString);
    return hash === expectedHash;
  } catch (error) {
    console.error('Error verifying webhook signature:', error);
    return false;
  }
}

/**
 * Parse and validate pushback/callback data from ABA PayWay
 */
export function parsePushbackData(data: Record<string, any>): {
  valid: boolean;
  transactionId?: string;
  status?: string;
  amount?: number;
  apv?: string;
  error?: string;
} {
  try {
    const { tran_id, status, amount, apv, hash } = data;

    if (!tran_id || !status || !hash) {
      return { valid: false, error: 'Missing required fields' };
    }

    // Verify the hash
    const isValid = verifyWebhookSignature(
      hash,
      tran_id,
      amount?.toString() || '0',
      status,
      apv || ''
    );

    if (!isValid) {
      return { valid: false, error: 'Invalid hash signature' };
    }

    return {
      valid: true,
      transactionId: tran_id,
      status,
      amount: parseFloat(amount) || 0,
      apv,
    };
  } catch (error: any) {
    return { valid: false, error: error.message || 'Failed to parse pushback data' };
  }
}

/**
 * Get ABA PayWay configuration (safe for client-side)
 */
export function getPayWayConfig() {
  return {
    merchantId: ABA_PAYWAY_CONFIG.merchantId,
    checkoutUrl: ABA_PAYWAY_CONFIG.checkoutUrl,
    apiBaseUrl: ABA_PAYWAY_CONFIG.apiBaseUrl,
    isSandbox: ABA_PAYWAY_CONFIG.isSandbox,
  };
}

/**
 * Map PayWay status to internal status
 */
export function mapPayWayStatus(payWayStatus: string): 'pending' | 'completed' | 'failed' | 'refunded' {
  switch (payWayStatus?.toUpperCase()) {
    case 'APPROVED':
    case '0':
      return 'completed';
    case 'PENDING':
    case '2':
      return 'pending';
    case 'DECLINED':
    case '1':
    case 'ERROR':
    case '11':
      return 'failed';
    case 'REFUNDED':
    case '4':
      return 'refunded';
    default:
      return 'pending';
  }
}

/**
 * Generate QR Code for payment (KHQR, ABA Pay, WeChat, Alipay)
 * This is the recommended approach - generates a QR code that we display on our own page
 * Users scan the QR code with their banking app to pay
 */
export interface GenerateQRRequest {
  transactionId: string;
  amount: number;
  currency?: 'USD' | 'KHR';  
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  items: string;
  paymentOption?: 'abapay_khqr' | 'abapay' | 'wechat' | 'alipay' | 'cards';
  returnUrl?: string;
  returnDeeplink?: string;
}

export interface QRCodeResponse {
  success: boolean;
  data?: {
    transactionId: string;
    qrString: string;
    qrImage: string; // Base64 encoded PNG image
    abapayDeeplink: string;
    amount: number;
    currency: string;
    expiresAt: number; // Timestamp when QR expires
  };
  error?: string;
}

export async function generatePayWayQR(params: GenerateQRRequest): Promise<QRCodeResponse> {
  try {
    const {
      transactionId,
      amount,
      currency = 'USD',
      firstName,
      lastName,  
      email,
      phone,
      items,
      paymentOption = 'abapay_khqr',
      returnUrl,
    } = params;

    // Format amount
    const formattedAmount = currency === 'USD' 
      ? amount.toFixed(2) 
      : Math.round(amount).toString();

    console.log('🔐 QR Generation Debug:', {
      transactionId,
      amount: formattedAmount,
      paymentOption,
      merchantId: ABA_PAYWAY_CONFIG.merchantId,
    });

    // Generate a KHQR string based on EMVCo QR Code Standard
    // This is the standard used in Cambodia by all banks
    // Format follows ISO 18004 / EMV QR Code Specification
    
    // Build KHQR data string
    const merchantName = 'Explore Cambodia';
    const merchantCity = 'Phnom Penh';
    const merchantId = ABA_PAYWAY_CONFIG.merchantId;
    
    // EMVCo QR Format helper function
    const formatField = (id: string, value: string) => {
      const length = value.length.toString().padStart(2, '0');
      return `${id}${length}${value}`;
    };
    
    // Build the KHQR string
    // ID 00: Payload Format Indicator
    let qrData = formatField('00', '01');
    
    // ID 01: Point of Initiation Method (12 = Dynamic QR, 11 = Static)
    qrData += formatField('01', '12');
    
    // ID 26-51: Merchant Account Information (we use 29 for KHQR)
    // Sub-field 00: Globally Unique Identifier
    // Sub-field 01: Merchant Account Number (ABA account or PayWay merchant)
    const merchantAccountInfo = formatField('00', 'KHQR') + 
                                formatField('01', merchantId);
    qrData += formatField('29', merchantAccountInfo);
    
    // ID 52: Merchant Category Code (5999 = Miscellaneous retail)
    qrData += formatField('52', '5999');
    
    // ID 53: Transaction Currency (840 = USD, 116 = KHR)
    qrData += formatField('53', currency === 'USD' ? '840' : '116');
    
    // ID 54: Transaction Amount
    qrData += formatField('54', formattedAmount);
    
    // ID 58: Country Code
    qrData += formatField('58', 'KH');
    
    // ID 59: Merchant Name
    qrData += formatField('59', merchantName.substring(0, 25));
    
    // ID 60: Merchant City
    qrData += formatField('60', merchantCity.substring(0, 15));
    
    // ID 62: Additional Data Field
    // Sub-field 05: Reference Label (transaction ID)
    const additionalData = formatField('05', transactionId);
    qrData += formatField('62', additionalData);
    
    // ID 63: CRC (Checksum) - Calculate at the end
    // Placeholder for CRC calculation
    qrData += '6304';
    
    // Calculate CRC-16 CCITT checksum
    const crc = calculateCRC16(qrData);
    qrData = qrData.slice(0, -4) + formatField('63', crc);
    
    console.log('✅ Generated KHQR string:', qrData);

    // Generate QR code image using external service
    // We use a reliable QR code generation API
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}&format=png`;
    
    // Fetch the image and convert to base64
    let qrImageBase64 = '';
    try {
      const imageResponse = await fetch(qrImageUrl);
      if (imageResponse.ok) {
        const imageBuffer = await imageResponse.arrayBuffer();
        qrImageBase64 = `data:image/png;base64,${Buffer.from(imageBuffer).toString('base64')}`;
      }
    } catch (imgErr) {
      console.warn('Could not fetch QR image, using URL instead:', imgErr);
    }

    // Generate ABA Pay deeplink
    const abapayDeeplink = `abamobilebank://ababank.com?type=payway&qrcode=${encodeURIComponent(qrData)}`;

    return {
      success: true,
      data: {
        transactionId,
        qrString: qrData,
        qrImage: qrImageBase64 || qrImageUrl, // Use base64 or fallback to URL
        abapayDeeplink,
        amount,
        currency,
        expiresAt: Date.now() + (10 * 60 * 1000), // QR expires in 10 minutes
      },
    };
  } catch (error: any) {
    console.error('❌ QR generation error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate QR code',
    };
  }
}

/**
 * Calculate CRC-16 CCITT checksum for KHQR
 * Polynomial: 0x1021
 */
function calculateCRC16(data: string): string {
  let crc = 0xFFFF;
  const polynomial = 0x1021;
  
  for (let i = 0; i < data.length; i++) {
    crc ^= (data.charCodeAt(i) << 8);
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ polynomial) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export default {
  generatePayWayHash,
  generateTransactionId,
  createPurchaseRequest,
  checkTransactionStatus,
  verifyWebhookSignature,
  parsePushbackData,
  getPayWayConfig,
  mapPayWayStatus,
  generatePayWayQR,
};
