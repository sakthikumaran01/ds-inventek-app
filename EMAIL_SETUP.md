# Email Configuration Guide for DS Inventek Contact Form

## Overview
The contact form now sends emails to your inbox when users submit queries. Two emails are sent:
1. **Admin Email** — Full query details sent to you
2. **Confirmation Email** — Auto-reply sent to the user

## Setup Steps

All four forms (contact, enrolment, quotation, careers) send through the
account configured below and deliver leads to **admin@dsinventek.com**.

### 1. Get a password for the sending account
Mail for dsinventek.com is hosted on **Zoho Mail (India)**, so the simplest
setup is to send as `admin@dsinventek.com` through Zoho:

1. Sign in at [accounts.zoho.in](https://accounts.zoho.in) as `admin@dsinventek.com`
2. Go to **Security → App Passwords** and generate one for "Website forms"
   (if two-factor authentication is off, the mailbox password also works)
3. Confirm the SMTP host under **Zoho Mail → Settings → Mail Accounts → SMTP**

A Gmail account still works as the sender instead: use `smtp.gmail.com`,
port `587`, and a Gmail app password.

### 2. Update `.env.local`
Copy `.env.example` to `.env.local` in the project root and fill in the password:

```env
# Inbox that receives every lead (optional — this is the default)
RECIPIENT_EMAIL=admin@dsinventek.com

# Sending account. Port 465 = SSL/TLS, 587 = STARTTLS (picked automatically)
SMTP_HOST=smtp.zoho.in
SMTP_PORT=465
SMTP_USER=admin@dsinventek.com
SMTP_PASSWORD=your_app_password_here
```

`smtp.zoho.in` is the host that works for this account; `smtppro.zoho.in` rejects it with "Access Restricted".

On the live site set the same values in the hosting settings, and also
`COURSE_ACCESS_SECRET` (any long random text): it protects the curriculum PDFs.

### 3. Start the dev server
```bash
npm run dev
```
The dev server reloads `.env.local` on save; no restart is needed after edits.

### 4. Test the form
1. Open the contact page and submit the form
2. You should receive:
   - The lead in admin@dsinventek.com (Reply goes straight to the visitor)
   - A confirmation email at the address entered in the form

Both emails carry the same Reference ID.

## Email Template Features

### Admin Email Includes:
- Full Name, Email, Phone
- Subject line
- How they heard about you
- Complete message
- Reference ID for tracking

### User Confirmation Email Includes:
- Personalized greeting with their name
- Expected response time (24 hours)
- Reference ID
- Contact information
- Signature with company details

## Troubleshooting

### Issue: "Failed to send email" error
**Solution:** Check that:
- App password is correctly copied (16 characters)
- Gmail 2-Step Verification is enabled
- `.env.local` file has the correct values
- Restart the dev server after updating `.env.local`

### Issue: Emails not arriving
**Solution:**
- Check spam/junk folder
- Verify sender email in Gmail account
- Check browser console for error messages
- Look at terminal output for detailed error logs

### Issue: "SMTP Authentication failed"
**Solution:**
- Regenerate app password from Google Account
- Verify `SMTP_USER` matches your Gmail address
- Ensure there are no extra spaces in `.env.local`

## Production Deployment

For production, update environment variables:
1. In your hosting platform (Vercel, AWS, etc.)
2. Add the same variables to your environment configuration
3. Use the same Gmail account or switch to a dedicated email service

## Security Notes

⚠️ **Never commit `.env.local` to Git** — it contains sensitive credentials
- Add `.env.local` to `.gitignore` (already done)
- Use environment-specific configuration for production
- Consider using a dedicated email service (SendGrid, Mailgun) for production

## Contact Form Data Flow

```
User fills form on /contact page
    ↓
Submit button triggers POST request
    ↓
Data sent to /api/contact route
    ↓
Server validates and creates emails
    ↓
Nodemailer sends via Gmail SMTP
    ↓
Two emails delivered:
   → Admin inbox
   → User's email (confirmation)
    ↓
Success message shown to user
```
