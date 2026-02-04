import nodemailer from 'nodemailer'

// Check if email is configured
const isEmailConfigured = () => {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASS)
}

// Email configuration - only create if credentials exist
const transporter = isEmailConfigured() ? nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    users: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
}) : null

// Verify transporter configuration
export const verifyEmailConfig = async () => {
  if (!isEmailConfigured()) {
    console.warn('⚠️  Email not configured - SMTP_USER and SMTP_PASS not set in .env')
    return false
  }
  
  try {
    await transporter!.verify()
    console.log('✅ Email server is ready to send messages')
    return true
  } catch (error) {
    console.error('❌ Email configuration error:', error)
    return false
  }
}

// Send booking confirmation email to customer
export const sendBookingConfirmation = async (bookingData: {
  email: string
  firstName: string
  lastName: string
  tourTitle: string
  destinationName: string
  date: string
  guests: number
  totalPrice: string
  bookingId: number
}) => {
  const {
    email,
    firstName,
    lastName,
    tourTitle,
    destinationName,
    date,
    guests,
    totalPrice,
    bookingId,
  } = bookingData

  const mailOptions = {
    from: `"Explore Cambodia" <${process.env.SMTP_USER || 'noreply@cambodiatrails.com'}>`,
    to: email,
    subject: `Booking Confirmation - ${tourTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmation</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #ea580c 0%, #f97316 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                      🎉 Booking Confirmed!
                    </h1>
                    <p style="margin: 10px 0 0 0; color: #fed7aa; font-size: 16px;">
                      Your Cambodia adventure awaits
                    </p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                      Dear ${firstName} ${lastName},
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                      Thank you for booking with Explore Cambodia! We're excited to confirm your reservation.
                    </p>

                    <!-- Booking Details Card -->
                    <table role="presentation" style="width: 100%; border-collapse: collapse; margin: 30px 0; border: 2px solid #f97316; border-radius: 8px; overflow: hidden;">
                      <tr>
                        <td style="background-color: #fff7ed; padding: 20px; border-bottom: 1px solid #fed7aa;">
                          <h2 style="margin: 0; color: #ea580c; font-size: 20px;">Booking Details</h2>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 20px;">
                          <table role="presentation" style="width: 100%; border-collapse: collapse;">
                            <tr>
                              <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Booking ID:</td>
                              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: bold;">#${bookingId}</td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Tour:</td>
                              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: bold;">${tourTitle}</td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Destination:</td>
                              <td style="padding: 8px 0; color: #111827; font-size: 14px;">${destinationName}</td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Date:</td>
                              <td style="padding: 8px 0; color: #111827; font-size: 14px;">${new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Guests:</td>
                              <td style="padding: 8px 0; color: #111827; font-size: 14px;">${guests} ${guests === 1 ? 'person' : 'people'}</td>
                            </tr>
                            <tr>
                              <td style="padding: 16px 0 8px 0; color: #6b7280; font-size: 14px; border-top: 2px solid #f3f4f6;">Total Price:</td>
                              <td style="padding: 16px 0 8px 0; color: #ea580c; font-size: 20px; font-weight: bold; border-top: 2px solid #f3f4f6;">$${totalPrice}</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- What's Next Section -->
                    <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 30px 0;">
                      <h3 style="margin: 0 0 10px 0; color: #065f46; font-size: 16px;">📋 What's Next?</h3>
                      <ul style="margin: 0; padding-left: 20px; color: #065f46;">
                        <li style="margin-bottom: 8px;">You will receive a confirmation call within 24 hours</li>
                        <li style="margin-bottom: 8px;">Please check your email for tour details and itinerary</li>
                        <li style="margin-bottom: 8px;">Prepare necessary documents (passport, visa if required)</li>
                        <li>Arrive at the meeting point 15 minutes before departure</li>
                      </ul>
                    </div>

                    <!-- Contact Info -->
                    <p style="margin: 30px 0 10px 0; font-size: 14px; color: #374151;">
                      If you have any questions or need to make changes to your booking, please contact us:
                    </p>
                    <p style="margin: 0; font-size: 14px; color: #6b7280;">
                      📧 Email: <a href="mailto:info@cambodiatrails.com" style="color: #ea580c; text-decoration: none;">info@cambodiatrails.com</a><br>
                      📞 Phone: +855 12 345 678<br>
                      🌐 Website: <a href="http://localhost:3000" style="color: #ea580c; text-decoration: none;">www.cambodiatrails.com</a>
                    </p>

                    <p style="margin: 30px 0 0 0; font-size: 16px; color: #374151;">
                      We look forward to showing you the wonders of Cambodia!
                    </p>
                    <p style="margin: 10px 0 0 0; font-size: 16px; color: #374151;">
                      Best regards,<br>
                      <strong>The Explore Cambodia Team</strong>
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 10px 0; font-size: 12px; color: #6b7280;">
                      Explore Cambodia - Discover the Kingdom of Wonder
                    </p>
                    <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                      This is an automated confirmation email. Please do not reply to this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `
Booking Confirmation - Explore Cambodia

Dear ${firstName} ${lastName},

Thank you for booking with Explore Cambodia! We're excited to confirm your reservation.

BOOKING DETAILS:
----------------
Booking ID: #${bookingId}
Tour: ${tourTitle}
Destination: ${destinationName}
Date: ${new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
Guests: ${guests} ${guests === 1 ? 'person' : 'people'}
Total Price: $${totalPrice}

WHAT'S NEXT?
------------
- You will receive a confirmation call within 24 hours
- Please check your email for tour details and itinerary
- Prepare necessary documents (passport, visa if required)
- Arrive at the meeting point 15 minutes before departure

CONTACT US:
-----------
Email: info@cambodiatrails.com
Phone: +855 12 345 678
Website: www.cambodiatrails.com

We look forward to showing you the wonders of Cambodia!

Best regards,
The Explore Cambodia Team
    `,
  }

  // Check if email is configured
  if (!isEmailConfigured()) {
    console.warn('⚠️  Email not configured - Booking confirmation not sent')
    console.log('📧 To enable emails, add SMTP_USER and SMTP_PASS to your .env file')
    return { success: false, error: 'Email not configured' }
  }

  try {
    const info = await transporter!.sendMail(mailOptions)
    console.log('✅ Booking confirmation email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error)
    return { success: false, error }
  }
}

// Send admin notification email
export const sendAdminNotification = async (bookingData: {
  firstName: string
  lastName: string
  email: string
  phone: string
  tourTitle: string
  destinationName: string
  date: string
  guests: number
  totalPrice: string
  bookingId: number
}) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    tourTitle,
    destinationName,
    date,
    guests,
    totalPrice,
    bookingId,
  } = bookingData

  const mailOptions = {
    from: `"Explore Cambodia System" <${process.env.SMTP_USER || 'noreply@cambodiatrails.com'}>`,
    to: process.env.ADMIN_EMAIL || 'admin@cambodiatrails.com',
    subject: `🔔 New Booking #${bookingId} - ${tourTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Booking Notification</title>
      </head>
      <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif; background-color: #f9fafb;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <div style="background-color: #1f2937; padding: 20px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 24px;">🔔 New Booking Alert</h1>
          </div>

          <div style="padding: 30px;">
            <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
              A new booking has been received on Explore Cambodia.
            </p>

            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr style="background-color: #f3f4f6;">
                <td colspan="2" style="padding: 12px; font-weight: bold; color: #111827;">Customer Information</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280; width: 40%;">Name:</td>
                <td style="padding: 8px; color: #111827; font-weight: bold;">${firstName} ${lastName}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Email:</td>
                <td style="padding: 8px; color: #111827;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Phone:</td>
                <td style="padding: 8px; color: #111827;">${phone}</td>
              </tr>
              
              <tr style="background-color: #f3f4f6;">
                <td colspan="2" style="padding: 12px; font-weight: bold; color: #111827;">Booking Information</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Booking ID:</td>
                <td style="padding: 8px; color: #111827; font-weight: bold;">#${bookingId}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Tour:</td>
                <td style="padding: 8px; color: #111827;">${tourTitle}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Destination:</td>
                <td style="padding: 8px; color: #111827;">${destinationName}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Date:</td>
                <td style="padding: 8px; color: #111827;">${new Date(date).toLocaleDateString()}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280;">Guests:</td>
                <td style="padding: 8px; color: #111827;">${guests}</td>
              </tr>
              <tr>
                <td style="padding: 8px; color: #6b7280; font-weight: bold;">Total Price:</td>
                <td style="padding: 8px; color: #ea580c; font-weight: bold; font-size: 18px;">$${totalPrice}</td>
              </tr>
            </table>

            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #92400e; font-weight: bold;">⚡ Action Required</p>
              <p style="margin: 5px 0 0 0; color: #92400e;">Please contact the customer within 24 hours to confirm the booking.</p>
            </div>

            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/admin" style="display: inline-block; background-color: #ea580c; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                View in Admin Dashboard
              </a>
            </div>
          </div>

          <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0; font-size: 12px; color: #6b7280;">
              Explore Cambodia Admin Notification System
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
NEW BOOKING NOTIFICATION - Explore Cambodia

Customer Information:
---------------------
Name: ${firstName} ${lastName}
Email: ${email}
Phone: ${phone}

Booking Information:
--------------------
Booking ID: #${bookingId}
Tour: ${tourTitle}
Destination: ${destinationName}
Date: ${new Date(date).toLocaleDateString()}
Guests: ${guests}
Total Price: $${totalPrice}

ACTION REQUIRED:
Please contact the customer within 24 hours to confirm the booking.

View booking in admin dashboard: http://localhost:3000/admin
    `,
  }

  // Check if email is configured
  if (!isEmailConfigured()) {
    console.warn('⚠️  Email not configured - Admin notification not sent')
    return { success: false, error: 'Email not configured' }
  }

  try {
    const info = await transporter!.sendMail(mailOptions)
    console.log('✅ Admin notification email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('❌ Error sending admin notification email:', error)
    return { success: false, error }
  }
}
