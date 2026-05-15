import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import dotenv from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '.env') });

const require = createRequire(import.meta.url);

import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import streamifier from 'streamifier';
import { v2 as cloudinary } from 'cloudinary';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB, getDB } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sunwave-hotel-admin-secret-change-in-production';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2b$10$0qTGZcJHZbuuuvpNxlyel.NJnFF3vOGNbL4iazkhLD.EBC6fJ6P4q';

let stripe = null;
try {
  const Stripe = require('stripe');
  stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
} catch (err) {
  console.warn('Stripe not loaded (payment will be disabled):', err.message);
}

const app = express();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY || '';
const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET || '';
if (cloudName && cloudinaryApiKey && cloudinaryApiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: cloudinaryApiKey,
    api_secret: cloudinaryApiSecret,
  });
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const payhereMerchantId = process.env.PAYHERE_MERCHANT_ID;
const payhereMerchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
const payhereSandbox = process.env.PAYHERE_SANDBOX;
const PORT = process.env.PORT || 5000;

const brevoApiKey = process.env.BREVO_API_KEY || '';
const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL || 'noreply@sunwavebeach.com';
const brevoSenderName = process.env.BREVO_SENDER_NAME || 'SunWave Beach Hotel';
const bookingNotificationEmail = process.env.BOOKING_NOTIFICATION_EMAIL || 'samuditharusha082@gmail.com';

/**
 * Send booking notification email via Brevo. Does not throw; logs errors.
 * Recipient: BOOKING_NOTIFICATION_EMAIL (default samuditharusha082@gmail.com)
 * Uses an HTML template for better deliverability.
 */
async function sendBookingNotificationEmail(booking) {
  if (!brevoApiKey) {
    console.warn('Brevo: BREVO_API_KEY not set – skipping booking email');
    return;
  }
  const guestName = [booking.firstName, booking.lastName].filter(Boolean).join(' ').trim() || 'Guest';
  const checkIn = booking.checkIn ? new Date(booking.checkIn).toLocaleDateString() : '—';
  const checkOut = booking.checkOut ? new Date(booking.checkOut).toLocaleDateString() : '—';
  const total = booking.total != null ? `$${Number(booking.total).toFixed(2)}` : '—';
  const ref = booking.bookingReference || '—';
  const roomName = booking.roomName || booking.roomId || '—';
  const specialRequests = booking.specialRequests ? String(booking.specialRequests).replace(/</g, '&lt;') : '';

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0;">
    <h1 style="margin: 0; font-size: 22px;">New Room Booking</h1>
    <p style="margin: 8px 0 0; opacity: 0.95;">SunWave Beach Hotel</p>
  </div>
  <div style="background: #f8fafc; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="margin: 0 0 16px;"><strong>Booking reference:</strong> ${ref}</p>
    <p style="margin: 0 0 16px;"><strong>Guest:</strong> ${guestName}</p>
    <p style="margin: 0 0 16px;"><strong>Email:</strong> ${(booking.email || '—').replace(/</g, '&lt;')}</p>
    <p style="margin: 0 0 16px;"><strong>Phone:</strong> ${(booking.phone || '—').replace(/</g, '&lt;')}</p>
    <p style="margin: 0 0 16px;"><strong>Room:</strong> ${roomName}</p>
    <p style="margin: 0 0 16px;"><strong>Check-in:</strong> ${checkIn}</p>
    <p style="margin: 0 0 16px;"><strong>Check-out:</strong> ${checkOut}</p>
    <p style="margin: 0 0 16px;"><strong>Guests:</strong> ${booking.guests ?? '—'}</p>
    <p style="margin: 0 0 16px;"><strong>Total:</strong> ${total}</p>
    <p style="margin: 0 0 16px;"><strong>Status:</strong> ${booking.status || '—'}</p>
    ${specialRequests ? `<p style="margin: 0 0 16px;"><strong>Special requests:</strong> ${specialRequests}</p>` : ''}
    <p style="margin: 24px 0 0; font-size: 12px; color: #64748b;">SunWave Beach Hotel – Booking system</p>
  </div>
</body>
</html>`;

  try {
    const payload = {
      sender: { email: brevoSenderEmail, name: brevoSenderName },
      to: [{ email: bookingNotificationEmail, name: 'Hotel Admin' }],
      subject: `New booking: ${ref} – ${guestName}`,
      htmlContent: html,
    };
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const bodyText = await res.text();
    if (res.ok) {
      console.log('Brevo: Booking email sent to', bookingNotificationEmail, 'for', ref);
    } else {
      console.error('Brevo email failed:', res.status, bodyText);
    }
  } catch (err) {
    const detail = err.cause ? ` (${err.cause.message || err.cause})` : '';
    console.error('Brevo email error:', err.message, detail);
  }
}

/**
 * Send restaurant order confirmation email via Brevo.
 * Recipients: guest (order.email) and hotel admin (BOOKING_NOTIFICATION_EMAIL).
 */
async function sendOrderConfirmationEmail(order) {
  if (!brevoApiKey) {
    console.warn('Brevo: BREVO_API_KEY not set – skipping order confirmation email');
    return;
  }
  const toEmail = order.email ? String(order.email).trim() : '';
  if (!toEmail) {
    console.warn('Order has no email – skipping order confirmation');
    return;
  }
  const ref = order.orderReference || '—';
  const guestName = (order.guestName && String(order.guestName).trim()) || 'Guest';
  const total = order.total != null ? `$${Number(order.total).toFixed(2)}` : '—';
  const itemsList = (order.items || [])
    .map((i) => `${(i.name || 'Item').replace(/</g, '&lt;')} × ${i.quantity} — $${(Number(i.price) * (i.quantity || 1)).toFixed(2)}`)
    .join('<br/>') || '—';

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0;">
    <h1 style="margin: 0; font-size: 22px;">Order Confirmed</h1>
    <p style="margin: 8px 0 0; opacity: 0.95;">Beachfront Restaurant – SunWave Beach Hotel</p>
  </div>
  <div style="background: #f8fafc; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="margin: 0 0 16px;">Hi ${guestName.replace(/</g, '&lt;')},</p>
    <p style="margin: 0 0 16px;">Your order has been received and will be prepared shortly.</p>
    <p style="margin: 0 0 16px;"><strong>Order reference:</strong> ${ref}</p>
    <p style="margin: 0 0 8px;"><strong>Items:</strong></p>
    <p style="margin: 0 0 16px;">${itemsList}</p>
    <p style="margin: 0 0 16px;"><strong>Total:</strong> ${total}</p>
    <p style="margin: 16px 0 0; font-size: 14px; color: #64748b;">Thank you for dining with us. Present your order reference at the restaurant.</p>
    <p style="margin: 24px 0 0; font-size: 12px; color: #64748b;">SunWave Beach Hotel – Restaurant</p>
  </div>
</body>
</html>`;

  const toList = [{ email: toEmail, name: guestName }];
  if (bookingNotificationEmail && bookingNotificationEmail !== toEmail) {
    toList.push({ email: bookingNotificationEmail, name: 'Hotel Admin' });
  }
  const payload = {
    sender: { email: brevoSenderEmail, name: brevoSenderName },
    to: toList,
    subject: `Order confirmed: ${ref} – Beachfront Restaurant`,
    htmlContent: html,
  };

  const send = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res;
  };

  try {
    let res = await send();
    if (!res.ok) {
      const bodyText = await res.text();
      console.error('Brevo order email failed:', res.status, bodyText);
      return;
    }
    console.log('Brevo: Order confirmation email sent to', toEmail, bookingNotificationEmail ? '+ hotel' : '', 'for', ref);
  } catch (err) {
    const msg = String(err.message || '') + String(err.cause?.message || '');
    const isTimeout = err.name === 'AbortError' || /timeout|ETIMEDOUT|connect timeout/i.test(msg);
    if (isTimeout) {
      await new Promise((r) => setTimeout(r, 3000));
      try {
        const res = await send();
        if (res.ok) {
          console.log('Brevo: Order confirmation email sent to', toEmail, bookingNotificationEmail ? '+ hotel' : '', 'for', ref, '(after retry)');
          return;
        }
        const bodyText = await res.text();
        console.error('Brevo order email failed (retry):', res.status, bodyText);
      } catch (retryErr) {
        const d = retryErr.cause ? ` (${retryErr.cause.message || retryErr.cause})` : '';
        console.error('Brevo order email error after retry:', retryErr.message, d);
      }
    } else {
      const detail = err.cause ? ` (${err.cause.message || err.cause})` : '';
      console.error('Brevo order email error:', err.message, detail);
    }
  }
}

/**
 * Send contact form email via Brevo to BOOKING_NOTIFICATION_EMAIL.
 */
async function sendContactEmail(data) {
  if (!brevoApiKey) {
    console.warn('Brevo: BREVO_API_KEY not set – skipping contact email');
    return { ok: false, error: 'Email service not configured' };
  }
  const { name, email, phone, subject, message } = data;
  const safe = (s) => String(s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0;">
    <h1 style="margin: 0; font-size: 22px;">Contact form – SunWave Beach Hotel</h1>
  </div>
  <div style="background: #f8fafc; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="margin: 0 0 16px;"><strong>From:</strong> ${safe(name)}</p>
    <p style="margin: 0 0 16px;"><strong>Email:</strong> ${safe(email)}</p>
    <p style="margin: 0 0 16px;"><strong>Phone:</strong> ${safe(phone)}</p>
    <p style="margin: 0 0 16px;"><strong>Subject:</strong> ${safe(subject)}</p>
    <p style="margin: 0 0 8px;"><strong>Message:</strong></p>
    <p style="margin: 0; white-space: pre-wrap;">${safe(message)}</p>
    <p style="margin: 24px 0 0; font-size: 12px; color: #64748b;">Sent via Contact Us form – SunWave Beach Hotel</p>
  </div>
</body>
</html>`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: brevoSenderEmail, name: brevoSenderName },
        to: [{ email: bookingNotificationEmail, name: 'Hotel Admin' }],
        replyTo: { email: email || brevoSenderEmail, name: name || 'Contact' },
        subject: `Contact: ${(subject || 'No subject').slice(0, 60)}`,
        htmlContent: html,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const bodyText = await res.text();
    if (res.ok) {
      console.log('Brevo: Contact email sent to', bookingNotificationEmail);
      return { ok: true };
    }
    console.error('Brevo contact email failed:', res.status, bodyText);
    return { ok: false, error: bodyText };
  } catch (err) {
    const detail = err.cause ? ` (${err.cause.message || err.cause})` : '';
    console.error('Brevo contact email error:', err.message, detail);
    return { ok: false, error: err.message };
  }
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB and start server
connectDB()
  .then((db) => {
    // Health check
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', message: 'Hotel API is running', database: 'connected' });
    });

    // Admin auth – JWT login (default: username admin, password Admin@123)
    app.post('/api/auth/login', (req, res) => {
      try {
        const { username, password } = req.body || {};
        if (!username || !password) {
          return res.status(400).json({ error: 'Username and password required' });
        }
        if (String(username).trim().toLowerCase() !== ADMIN_USERNAME.toLowerCase()) {
          return res.status(401).json({ error: 'Invalid username or password' });
        }
        const valid = bcrypt.compareSync(String(password), ADMIN_PASSWORD_HASH);
        if (!valid) {
          return res.status(401).json({ error: 'Invalid username or password' });
        }
        const token = jwt.sign(
          { sub: ADMIN_USERNAME, role: 'admin' },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        res.json({ token, user: { username: ADMIN_USERNAME } });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.get('/api/auth/me', (req, res) => {
      try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        if (!token) {
          return res.status(401).json({ error: 'Not authenticated' });
        }
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ ok: true, user: { username: decoded.sub } });
      } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
    });

    // Contact form – send email via Brevo
    app.post('/api/contact', async (req, res) => {
      try {
        const { name, email, phone, subject, message } = req.body;
        if (!name || !email || !message) {
          return res.status(400).json({ error: 'Name, email, and message are required' });
        }
        const result = await sendContactEmail({ name, email, phone, subject, message });
        if (!result.ok) {
          return res.status(502).json({ error: result.error || 'Failed to send email' });
        }
        res.json({ success: true, message: 'Message sent successfully' });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Image upload – Cloudinary (for admin room images)
    app.post('/api/upload/image', upload.single('image'), async (req, res) => {
      try {
        if (!cloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
          return res.status(503).json({ error: 'Cloudinary not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env' });
        }
        if (!req.file || !req.file.buffer) {
          return res.status(400).json({ error: 'No image file provided. Use field name "image".' });
        }
        const mime = req.file.mimetype || '';
        if (!mime.startsWith('image/')) {
          return res.status(400).json({ error: 'File must be an image (e.g. JPEG, PNG)' });
        }
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'hotel-rooms' },
            (err, data) => (err ? reject(err) : resolve(data))
          );
          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
        res.json({ url: result.secure_url });
      } catch (err) {
        console.error('Upload error:', err.message);
        res.status(500).json({ error: err.message || 'Upload failed' });
      }
    });

    // Rooms – MongoDB (admin CRUD + public list)
    app.get('/api/rooms', async (req, res) => {
      try {
        const rooms = await getDB().collection('rooms').find({}).toArray();
        res.json({ rooms });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.get('/api/rooms/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid room id' });
        const room = await getDB().collection('rooms').findOne({ _id: new ObjectId(req.params.id) });
        if (!room) return res.status(404).json({ error: 'Room not found' });
        res.json(room);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/rooms', async (req, res) => {
      try {
        const { roomNumber, type, floor, capacity, price, status, amenities, lastCleaned, image } = req.body;
        if (!roomNumber || price == null) return res.status(400).json({ error: 'roomNumber and price required' });
        const doc = {
          roomNumber: String(roomNumber),
          type: type || 'Standard Room',
          floor: parseInt(floor, 10) || 1,
          capacity: parseInt(capacity, 10) || 2,
          price: Number(price),
          status: status || 'Available',
          amenities: Array.isArray(amenities) ? amenities : [],
          lastCleaned: lastCleaned || new Date().toISOString().split('T')[0],
          image: image && String(image).trim() ? String(image).trim() : undefined,
          createdAt: new Date(),
        };
        const result = await getDB().collection('rooms').insertOne(doc);
        res.status(201).json({ _id: result.insertedId, ...doc });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.put('/api/rooms/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid room id' });
        const { roomNumber, type, floor, capacity, price, status, amenities, lastCleaned, image } = req.body;
        const update = {};
        if (roomNumber != null) update.roomNumber = String(roomNumber);
        if (type != null) update.type = type;
        if (floor != null) update.floor = parseInt(floor, 10);
        if (capacity != null) update.capacity = parseInt(capacity, 10);
        if (price != null) update.price = Number(price);
        if (status != null) update.status = status;
        if (amenities != null) update.amenities = Array.isArray(amenities) ? amenities : [];
        if (lastCleaned != null) update.lastCleaned = lastCleaned;
        if (image !== undefined) update.image = image && String(image).trim() ? String(image).trim() : null;
        update.updatedAt = new Date();
        const result = await getDB().collection('rooms').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: update }
        );
        if (result.matchedCount === 0) return res.status(404).json({ error: 'Room not found' });
        const room = await getDB().collection('rooms').findOne({ _id: new ObjectId(req.params.id) });
        res.json(room);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.delete('/api/rooms/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid room id' });
        const result = await getDB().collection('rooms').deleteOne({ _id: new ObjectId(req.params.id) });
        if (result.deletedCount === 0) return res.status(404).json({ error: 'Room not found' });
        res.json({ success: true });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });
    app.post('/api/payhere-notify', async (req, res) => {
      try {

        const {
          order_id,
          status_code,
          payment_id
        } = req.body;

        console.log('PayHere Notify:', req.body);

        if (status_code === '2') {

          await getDB().collection('bookings').updateOne(
            { bookingReference: order_id },
            {
              $set: {
                status: 'confirmed',
                paymentId: payment_id,
                paidAt: new Date(),
              },
            }
          );
        }

        res.status(200).send('OK');

      } catch (err) {
        console.error(err);
        res.status(500).send('ERROR');
      }
    });

    // Payment – PayHere (Sri Lanka; free sandbox for uni projects)
    const crypto = require('crypto');

    app.post('/api/create-payhere-checkout', (req, res) => {

      if (!payhereMerchantId || !payhereMerchantSecret) {
        return res.status(503).json({
          error: 'PayHere not configured'
        });
      }

      try {

        const {
          amount,
          bookingRef,
          firstName,
          lastName,
          email,
          phone
        } = req.body;

        const amtUSD = Number(amount);

        if (!amtUSD || amtUSD <= 0) {
          return res.status(400).json({
            error: 'Invalid amount'
          });
        }

        // USD -> LKR
        const amt = Number((amtUSD * 320).toFixed(2));

        const formattedAmount = amt.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
          useGrouping: false
        });

        const orderId = bookingRef || `SWB-${Date.now()}`;
        const currency = 'LKR';

        const secretHash = crypto
          .createHash('md5')
          .update(payhereMerchantSecret)
          .digest('hex')
          .toUpperCase();

        const hash = crypto
          .createHash('md5')
          .update(
            payhereMerchantId +
            orderId +
            formattedAmount +
            currency +
            secretHash
          )
          .digest('hex')
          .toUpperCase();

        const formUrl = payhereSandbox
          ? 'https://sandbox.payhere.lk/pay/checkout'
          : 'https://www.payhere.lk/pay/checkout';

        const baseUrl = process.env.BASE_URL;

        const formData = {
          sandbox: payhereSandbox === 'true',
          merchant_id: payhereMerchantId,

          return_url: `${baseUrl}/payment-success`,
          cancel_url: `${baseUrl}/payment-cancel`,
          notify_url: `${baseUrl}/api/payhere-notify`,

          order_id: orderId,
          items: `Room Booking ${orderId}`,

          currency: currency,
          amount: formattedAmount,

          first_name: firstName || 'Guest',
          last_name: lastName || '',
          email: email || '',
          phone: phone || '',

          address: 'SunWave Beach Hotel',
          city: 'Colombo',
          country: 'Sri Lanka',

          hash: hash
        };

        console.log(formData);

        return res.json({
          success: true,
          formUrl,
          formData
        });

      } catch (err) {

        console.error(err);

        return res.status(500).json({
          error: err.message
        });
      }
    });
    // Payment – Stripe Checkout (if not in Sri Lanka / international)
    app.post('/api/create-checkout-session', async (req, res) => {
      if (!stripe) return res.status(503).json({ error: 'Stripe not configured. Add STRIPE_SECRET_KEY to .env' });
      try {
        const { amount, bookingRef, customerEmail, successUrl, cancelUrl } = req.body;
        const amountCents = Math.round(Number(amount) * 100);
        if (!amountCents || amountCents < 50) return res.status(400).json({ error: 'Invalid amount' });
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [{
            price_data: {
              currency: 'usd',
              product_data: { name: `Room Booking ${bookingRef}`, description: 'SunWave Beach Hotel' },
              unit_amount: amountCents,
            },
            quantity: 1,
          }],
          mode: 'payment',
          success_url: successUrl || `${req.headers.origin || ''}/booking-confirmation?ref=${encodeURIComponent(bookingRef || '')}`,
          cancel_url: cancelUrl || `${req.headers.origin || ''}/booking`,
          customer_email: customerEmail || undefined,
          metadata: { bookingRef: bookingRef || '' },
        });
        res.json({ url: session.url });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Bookings – MongoDB
    app.get('/api/bookings', async (req, res) => {
      try {
        const bookings = await getDB().collection('bookings').find({}).toArray();
        res.json({ bookings });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Reports – aggregated from bookings + rooms
    app.get('/api/reports', async (req, res) => {
      try {
        const [bookings, rooms] = await Promise.all([
          getDB().collection('bookings').find({}).toArray(),
          getDB().collection('rooms').find({}).toArray(),
        ]);

        const now = new Date();
        const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
        const startOfWeek = (d) => { const x = new Date(d); const day = x.getDay(); x.setDate(x.getDate() - (day === 0 ? 6 : day - 1)); x.setHours(0, 0, 0, 0); return x; };
        const startOfMonth = (d) => { const x = new Date(d); x.setDate(1); x.setHours(0, 0, 0, 0); return x; };
        const startOfYear = (d) => { const x = new Date(d); x.setMonth(0, 1); x.setHours(0, 0, 0, 0); return x; };

        const inRange = (date, period) => {
          const t = date instanceof Date ? date : new Date(date);
          if (!t || isNaN(t.getTime())) return false;
          const start = period === 'today' ? startOfDay(now)
            : period === 'week' ? startOfWeek(now)
              : period === 'month' ? startOfMonth(now)
                : startOfYear(now);
          return t >= start && t <= now;
        };

        const confirmedBookings = bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed');
        const getAmount = (b) => Number(b.total ?? b.totalAmount ?? 0) || 0;

        const revenueByPeriod = (period) => {
          const list = confirmedBookings.filter((b) => inRange(b.createdAt, period) || inRange(b.paidAt, period));
          const amount = list.reduce((sum, b) => sum + getAmount(b), 0);
          return { amount, bookings: list.length };
        };

        const occupancyForPeriod = (period) => {
          const numRooms = rooms.length || 1;
          const start = period === 'today' ? startOfDay(now) : period === 'week' ? startOfWeek(now) : period === 'month' ? startOfMonth(now) : startOfYear(now);
          const end = new Date(now);
          const days = Math.max(1, Math.ceil((end - start) / (24 * 60 * 60 * 1000)));
          const roomNightsAvailable = numRooms * days;
          let roomNightsBooked = 0;
          for (const b of confirmedBookings) {
            const cin = b.checkIn ? new Date(b.checkIn) : null;
            const cout = b.checkOut ? new Date(b.checkOut) : null;
            if (!cin || !cout || isNaN(cin.getTime()) || isNaN(cout.getTime())) continue;
            const overlapStart = new Date(Math.max(cin.getTime(), start.getTime()));
            const overlapEnd = new Date(Math.min(cout.getTime(), end.getTime()));
            if (overlapStart < overlapEnd) roomNightsBooked += Math.ceil((overlapEnd - overlapStart) / (24 * 60 * 60 * 1000));
          }
          return Math.min(100, Math.round((roomNightsBooked / roomNightsAvailable) * 100));
        };

        const today = revenueByPeriod('today');
        const week = revenueByPeriod('week');
        const month = revenueByPeriod('month');
        const year = revenueByPeriod('year');

        const revenueData = {
          today: { amount: today.amount, bookings: today.bookings, occupancy: occupancyForPeriod('today') },
          week: { amount: week.amount, bookings: week.bookings, occupancy: occupancyForPeriod('week') },
          month: { amount: month.amount, bookings: month.bookings, occupancy: occupancyForPeriod('month') },
          year: { amount: year.amount, bookings: year.bookings, occupancy: occupancyForPeriod('year') },
        };

        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthlyRevenue = [];
        for (let m = 0; m < 12; m++) {
          const monthStart = new Date(now.getFullYear(), m, 1);
          const monthEnd = new Date(now.getFullYear(), m + 1, 0);
          const rev = confirmedBookings
            .filter((b) => {
              const paid = b.paidAt ? new Date(b.paidAt) : b.createdAt ? new Date(b.createdAt) : null;
              return paid && paid >= monthStart && paid <= monthEnd;
            })
            .reduce((s, b) => s + getAmount(b), 0);
          monthlyRevenue.push({ month: monthNames[m], revenue: rev });
        }

        const roomTypeLabel = (b) => (b.roomName && String(b.roomName).trim()) || (b.roomType && String(b.roomType).trim()) || 'Room';
        const byType = {};
        confirmedBookings.forEach((b) => {
          const type = roomTypeLabel(b);
          if (!byType[type]) byType[type] = { bookings: 0, revenue: 0 };
          byType[type].bookings += 1;
          byType[type].revenue += getAmount(b);
        });
        const totalRoomNights = (typeBookings, typeRevenue, type) => {
          const room = rooms.find((r) => (r.type || '').trim() === (type || '').trim());
          const price = room ? Number(room.price) : 0;
          const nights = price > 0 ? Math.round(typeRevenue / price) : typeBookings * 2;
          const available = rooms.length * 30;
          return available > 0 ? Math.min(100, Math.round((nights / available) * 100)) : 0;
        };
        const topRooms = Object.entries(byType)
          .map(([type, v]) => ({
            type,
            bookings: v.bookings,
            revenue: v.revenue,
            occupancy: totalRoomNights(v.bookings, v.revenue, type),
          }))
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 8);

        const totalRevenue = confirmedBookings.reduce((s, b) => s + getAmount(b), 0);
        const avgRate = confirmedBookings.length ? totalRevenue / confirmedBookings.length : 0;
        const roomNightsAvail = rooms.length * 30;
        const revPar = roomNightsAvail > 0 ? totalRevenue / roomNightsAvail : 0;

        res.json({
          revenueData,
          monthlyRevenue,
          topRooms,
          stats: {
            averageDailyRate: confirmedBookings.length ? Math.round((totalRevenue / confirmedBookings.length) * 10) / 10 : 0,
            revPerAvailableRoom: Math.round(revPar * 100) / 100,
            totalBookings: confirmedBookings.length,
            totalRooms: rooms.length,
          },
        });
      } catch (err) {
        console.error('Reports error:', err);
        res.status(500).json({ error: err.message });
      }
    });

    app.get('/api/bookings/by-ref/:ref', async (req, res) => {
      try {
        const booking = await getDB().collection('bookings').findOne({ bookingReference: req.params.ref });
        if (!booking) return res.status(404).json({ error: 'Booking not found' });
        res.json(booking);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/bookings/confirm-payment', async (req, res) => {
      try {
        const { bookingReference } = req.body;
        if (!bookingReference) return res.status(400).json({ error: 'bookingReference required' });
        const result = await getDB().collection('bookings').updateOne(
          { bookingReference },
          { $set: { status: 'confirmed', paidAt: new Date() } }
        );
        if (result.matchedCount === 0) return res.status(404).json({ error: 'Booking not found' });
        res.json({ success: true });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/bookings', async (req, res) => {
      try {
        const skipPayment = req.body.skipPayment === true;
        const status = skipPayment ? 'confirmed' : (req.body.status || 'confirmed');
        const { skipPayment: _, ...rest } = req.body;
        const doc = { ...rest, status, createdAt: new Date() };
        if (skipPayment) doc.paidAt = new Date();
        const result = await getDB().collection('bookings').insertOne(doc);
        const savedBooking = { _id: result.insertedId, ...doc };
        res.status(201).json(savedBooking);
        // Send booking email only if admin has "Email notifications" enabled in Settings
        const settingsDoc = await getDB().collection('settings').findOne({ _id: 'hotel' });
        const emailAlertsOn = settingsDoc == null || settingsDoc.enableEmailAlerts !== false;
        if (emailAlertsOn) {
          sendBookingNotificationEmail(savedBooking).catch((err) => console.error('Booking email catch:', err));
        }
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Settings – single document in MongoDB (admin only)
    const SETTINGS_ID = 'hotel';

    const defaultSettings = () => ({
      email: 'info@sunwavebeach.com',
      phone: '+94 77 123 4567',
      address: '123 Beach Road, Colombo, Sri Lanka',
      currency: 'USD',
      timezone: 'Asia/Colombo',
      checkInTime: '14:00',
      checkOutTime: '11:00',
      enableNotifications: true,
      enableEmailAlerts: true,
      enableSMSAlerts: false,
      maintenanceMode: false,
      allowOnlineBooking: true,
      requireDeposit: true,
      depositPercentage: 30,
      updatedAt: new Date(),
    });

    app.get('/api/settings', async (req, res) => {
      try {
        const doc = await getDB().collection('settings').findOne({ _id: SETTINGS_ID });
        const settings = doc ? { ...defaultSettings(), ...doc, updatedAt: doc.updatedAt } : defaultSettings();
        delete settings._id;
        res.json(settings);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.put('/api/settings', async (req, res) => {
      try {
        const allowed = [
          'email', 'phone', 'address', 'currency', 'timezone',
          'checkInTime', 'checkOutTime', 'enableNotifications', 'enableEmailAlerts',
          'enableSMSAlerts', 'maintenanceMode', 'allowOnlineBooking', 'requireDeposit', 'depositPercentage',
        ];
        const updates = {};
        for (const key of allowed) {
          if (req.body[key] !== undefined) {
            if (key === 'depositPercentage') updates[key] = Math.max(0, Math.min(100, Number(req.body[key]) || 0));
            else if (typeof req.body[key] === 'boolean') updates[key] = !!req.body[key];
            else updates[key] = req.body[key] == null ? '' : String(req.body[key]).trim();
          }
        }
        updates.updatedAt = new Date();
        await getDB().collection('settings').updateOne(
          { _id: SETTINGS_ID },
          { $set: updates },
          { upsert: true }
        );
        const doc = await getDB().collection('settings').findOne({ _id: SETTINGS_ID });
        const out = { ...defaultSettings(), ...doc };
        delete out._id;
        res.json(out);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Menu – MongoDB (admin CRUD + public list)
    app.get('/api/menu', async (req, res) => {
      try {
        const items = await getDB().collection('menu').find({}).toArray();
        res.json({ items });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.get('/api/menu/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
        const item = await getDB().collection('menu').findOne({ _id: new ObjectId(req.params.id) });
        if (!item) return res.status(404).json({ error: 'Menu item not found' });
        res.json(item);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    const defaultMenuImage = 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=300&h=200&fit=crop';
    app.post('/api/menu', async (req, res) => {
      try {
        const { name, category, description, price, image } = req.body;
        if (!name || price == null) return res.status(400).json({ error: 'name and price required' });
        const imageUrl = (image && String(image).trim()) ? String(image).trim() : defaultMenuImage;
        const doc = {
          name: String(name),
          category: category || 'appetizers',
          description: description || '',
          price: Number(price),
          image: imageUrl,
          createdAt: new Date(),
        };
        const result = await getDB().collection('menu').insertOne(doc);
        res.status(201).json({ _id: result.insertedId, ...doc });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.put('/api/menu/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
        const { name, category, description, price, image } = req.body;
        const update = {};
        if (name != null) update.name = String(name);
        if (category != null) update.category = category;
        if (description != null) update.description = description;
        if (price != null) update.price = Number(price);
        if (image != null) update.image = (image && String(image).trim()) ? String(image).trim() : defaultMenuImage;
        update.updatedAt = new Date();
        const result = await getDB().collection('menu').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: update }
        );
        if (result.matchedCount === 0) return res.status(404).json({ error: 'Menu item not found' });
        const item = await getDB().collection('menu').findOne({ _id: new ObjectId(req.params.id) });
        res.json(item);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.delete('/api/menu/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
        const result = await getDB().collection('menu').deleteOne({ _id: new ObjectId(req.params.id) });
        if (result.deletedCount === 0) return res.status(404).json({ error: 'Menu item not found' });
        res.json({ success: true });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Restaurant reservations – MongoDB
    app.get('/api/restaurant/reservations', async (req, res) => {
      try {
        const reservations = await getDB().collection('reservations').find({}).toArray();
        res.json({ reservations });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/restaurant/reservations', async (req, res) => {
      try {
        const doc = { ...req.body, status: req.body.status || 'Confirmed', createdAt: new Date() };
        const result = await getDB().collection('reservations').insertOne(doc);
        res.status(201).json({ _id: result.insertedId, ...doc });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.patch('/api/restaurant/reservations/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
        const { status } = req.body;
        const allowed = ['Pending', 'Confirmed', 'Cancelled'];
        if (!status || !allowed.includes(status)) return res.status(400).json({ error: 'status must be Pending, Confirmed, or Cancelled' });
        const result = await getDB().collection('reservations').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: { status, updatedAt: new Date() } }
        );
        if (result.matchedCount === 0) return res.status(404).json({ error: 'Reservation not found' });
        const reservation = await getDB().collection('reservations').findOne({ _id: new ObjectId(req.params.id) });
        res.json(reservation);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.delete('/api/restaurant/reservations/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
        const result = await getDB().collection('reservations').deleteOne({ _id: new ObjectId(req.params.id) });
        if (result.deletedCount === 0) return res.status(404).json({ error: 'Reservation not found' });
        res.json({ success: true });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Restaurant orders – MongoDB (guest places order; admin sees in Reservations section)
    app.get('/api/restaurant/orders', async (req, res) => {
      try {
        const orders = await getDB().collection('orders').find({}).sort({ createdAt: -1 }).toArray();
        res.json({ orders });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/restaurant/orders', async (req, res) => {
      try {
        const { items, guestName, email, phone, reservationId } = req.body;
        if (!items || !Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ error: 'items array required with at least one item' });
        }
        const orderRef = `ORD-${Date.now()}`;
        const orderItems = items.map((i) => ({
          menuItemId: i.menuItemId || i._id,
          name: i.name || 'Item',
          price: Number(i.price) || 0,
          quantity: Math.max(1, parseInt(i.quantity, 10) || 1),
        }));
        const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const doc = {
          orderReference: orderRef,
          items: orderItems,
          total: Math.round(total * 100) / 100,
          guestName: guestName ? String(guestName).trim() : '',
          email: email ? String(email).trim() : '',
          phone: phone ? String(phone).trim() : '',
          reservationId: reservationId ? String(reservationId).trim() : undefined,
          status: 'pending',
          createdAt: new Date(),
        };
        const result = await getDB().collection('orders').insertOne(doc);
        const savedOrder = { _id: result.insertedId, ...doc };
        res.status(201).json(savedOrder);
        if (savedOrder.email) {
          sendOrderConfirmationEmail(savedOrder).catch((err) => console.error('Order email catch:', err));
        }
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.patch('/api/restaurant/orders/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid order id' });
        const { status } = req.body;
        const allowed = ['pending', 'preparing', 'ready', 'served', 'cancelled'];
        if (!status || !allowed.includes(status)) {
          return res.status(400).json({ error: 'status must be one of: ' + allowed.join(', ') });
        }
        const result = await getDB().collection('orders').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: { status, updatedAt: new Date() } }
        );
        if (result.matchedCount === 0) return res.status(404).json({ error: 'Order not found' });
        const order = await getDB().collection('orders').findOne({ _id: new ObjectId(req.params.id) });
        res.json(order);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // Contact messages – MongoDB
    app.get('/api/messages', async (req, res) => {
      try {
        const messages = await getDB().collection('messages').find({}).toArray();
        res.json({ messages });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post('/api/messages', async (req, res) => {
      try {
        const doc = { ...req.body, createdAt: new Date() };
        const result = await getDB().collection('messages').insertOne(doc);
        res.status(201).json({ _id: result.insertedId, ...doc });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log('Database connected – MongoDB Atlas');
    });
  })
  .catch((err) => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });
