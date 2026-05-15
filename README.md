# SunWave Beach Hotel

Frontend (client) and backend (server) for the hotel website.

## When you get this code (clone or copy)

1. **Install dependencies** (run once):
   ```bash
   npm run install:all
   ```
   Or: `npm install` in root, then in `client`, then in `server`.

2. **Create server env file** (required for DB, email, etc.):
   - Copy `server/.env.example` to `server/.env`
   - Edit `server/.env` and add your MongoDB URI, Brevo key, etc.

3. **Run the app** – see Development below.

You should **not** commit `node_modules` or `.env`. The repo is set up so those are ignored; that way when someone else gets the code they run `npm install` and create their own `.env`, and Git won’t show thousands of “changes” from dependency or env files.

## Admin login

The **Admin** link is not shown on the public site. To open the admin panel:

1. Open **http://localhost:5173/admin** (or your frontend URL + `/admin`) in the browser.
2. Log in with these default credentials:
   - **Username:** `admin`
   - **Password:** `Admin@123`
3. After login you can use Dashboard, Bookings, Rooms, Restaurant, Reports, Settings. Use **Logout** in the sidebar to sign out.

For production, set `JWT_SECRET` in `server/.env` to a long random string and optionally change the admin password (see `server/.env.example`).

## Structure

- **client/** – React + Vite frontend (Tailwind, React Router)
- **server/** – Node.js + Express API

## Setup

Install dependencies for root, client, and server:

```bash
npm run install:all
```

Or manually:

```bash
npm install
cd client && npm install
cd ../server && npm install
```

## Development

Run both in separate terminals:

**Terminal 1 – backend (port 3001):**
```bash
npm run server
```

**Terminal 2 – frontend (Vite dev server):**
```bash
npm run client
```

The client proxies `/api` requests to the server during development.

## Payment (Sri Lanka & international)

### How to get PayHere API (free sandbox)

PayHere is the Sri Lankan payment gateway. For **sandbox (testing)** you get API credentials for free—no business registration.

**Step 1: Create a sandbox account**

1. Go to **https://sandbox.payhere.lk**
2. Click **Sign up** or **Merchant registration**
3. Fill the form (name, email, password). Use your real email so you can verify.
4. Confirm your email if they send a link.

**Step 2: Log in and get Merchant ID & Secret**

1. Log in at **https://sandbox.payhere.lk**
2. Open the **Merchant** or **Dashboard** section.
3. Find **Merchant ID** (and sometimes **App ID**) – copy this; it’s your `PAYHERE_MERCHANT_ID`.
4. Find **Merchant Secret** or **Secret Key** – copy this; it’s your `PAYHERE_MERCHANT_SECRET`.  
   - If you don’t see it, look under **Settings**, **Integration**, or **API credentials**.

**Step 3: Add your domain in PayHere**

PayHere does **not** accept `http://localhost:5173`. You must use a **public URL**. Use ngrok (free) as below.

**Step 4: Put keys in your project**

In **server/.env** add:

```env
PAYHERE_MERCHANT_ID=1223849
PAYHERE_MERCHANT_SECRET=MjExMjk0MTU5MzE2MzM0
PAYHERE_SANDBOX=true
```

(Use your real values from Step 2; the ones above are examples.)

Restart the server. When you complete a room booking, you’ll be sent to PayHere sandbox to pay (no real money).

### PayHere with ngrok (step-by-step when localhost is not accepted)

Use this when PayHere shows “Valid Domain Name is Required” for localhost.

**1. Install ngrok**

- Go to **https://ngrok.com/download**
- Download for Windows (or your OS) and unzip, or install with:  
  `winget install ngrok`  
  or from **https://ngrok.com/download** get the zip and put `ngrok.exe` in a folder in your PATH.

**2. Start your hotel app**

- **Terminal 1:** run the backend  
  `cd server` then `npm run dev`
- **Terminal 2:** run the frontend  
  `cd client` then `npm run dev`  
  Your app should be at **http://localhost:5173**

**3. Start ngrok**

- **Terminal 3:** run:
  ```bash
  ngrok http 5173
  ```
- In the ngrok window you’ll see a line like:
  ```text
  Forwarding   https://abc123.ngrok-free.app -> http://localhost:5173
  ```
- Copy the **https** URL (e.g. `https://abc123.ngrok-free.app`). This is your public URL.

**4. Add the domain in PayHere**

1. Log in at **https://sandbox.payhere.lk**
2. Go to **Integrations** → **Add new Domain/App**
3. **Domain / App:** select **Domain**
4. **Brand Name:** e.g. `hotel`
5. **Domain Name:** paste your ngrok URL, e.g. `https://abc123.ngrok-free.app`  
   (no slash at the end)
6. Click **Save**
7. In the table you’ll see a **Merchant Secret** for this domain. Copy it.

**5. Put credentials in your project**

- Open **server/.env**
- Set:
  ```env
  PAYHERE_MERCHANT_ID=1233943
  PAYHERE_MERCHANT_SECRET=the_secret_you_just_copied
  PAYHERE_SANDBOX=true
  ```
  (Use your real Merchant ID from the PayHere dashboard and the Secret from the table.)
- Restart the server (Terminal 1: stop with Ctrl+C, then `npm run dev` again).

**6. Test the payment flow**

1. In the browser, open your app **using the ngrok URL**, e.g.  
   `https://abc123.ngrok-free.app`  
   (Do **not** use localhost for this test, so that the return URL matches the domain you added.)
2. Go to **Rooms** → pick a room → **Book Now**
3. Fill the steps and click **Confirm Booking**
4. You should be redirected to PayHere sandbox. Pay with test details; you’ll be sent back to your ngrok URL and the confirmation page.

**Note:** Each time you restart ngrok (or use free ngrok), the URL can change. If it changes, add the new URL in PayHere **Integrations** (and use the new URL in the browser to test).

**If PayHere shows "Sub Domains not allowed":** PayHere sandbox does not accept subdomains (e.g. ngrok URLs like `xxxx.ngrok-free.dev`). For local or uni project demos, leave PayHere unconfigured (no `PAYHERE_MERCHANT_ID` in `.env`). The app still saves bookings and shows confirmation; only the payment redirect is skipped. Use PayHere when you have a real (non-subdomain) domain.

---

**Stripe** – use only if you need international cards and are not in Sri Lanka. Add `STRIPE_SECRET_KEY=sk_test_...` to use Stripe; the app tries PayHere first, then Stripe.

If neither PayHere nor Stripe is set, the app still works: booking is saved and the user is sent to confirmation without payment.

## Image upload (Cloudinary) – Admin room images

Admin **Add room** and **Edit room** support uploading a room image. Images are stored on **Cloudinary**.

**1. Create a Cloudinary account**

1. Go to **https://cloudinary.com** and sign up (free tier is enough).
2. Log in and open the **Dashboard**.

**2. Get your credentials**

In the Dashboard you’ll see:

- **Cloud name**
- **API Key**
- **API Secret** (click “Reveal” if hidden)

**3. Add them to the server**

In **server/.env** add:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Replace with your real values. Restart the server.

**4. Use it in Admin**

1. Go to **Admin → Rooms**.
2. Click **Add New Room** (or **Edit** on a room).
3. In the form, use **Upload image** to choose a JPEG/PNG (max 5 MB). The image is sent to Cloudinary and the URL is saved with the room.
4. Save the room. The image will show on the Rooms list and room details.

If Cloudinary is not configured, the upload button will show an error; rooms can still be added without an image (the site will use a default placeholder).

## Scripts

| Command | Description |
|--------|-------------|
| `npm run client` | Start frontend dev server |
| `npm run server` | Start backend with watch |
| `npm run client:build` | Build frontend for production |
| `npm run client:preview` | Preview production build |
| `npm run install:all` | Install deps in root, client, and server |
