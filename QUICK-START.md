# ⚡ Keep It Cut - Quick Start Guide

## 🎯 What You Need to Do (3 Steps)

### Step 1: Add Your Meevo Credentials (2 minutes)

1. Open the Excel file from Meevo's Welcome Kit email
2. Edit this file: `api/.env`
3. Replace the placeholder values with your actual credentials:
   - `MEEVO_API_KEY`
   - `MEEVO_USERNAME`
   - `MEEVO_PASSWORD`

### Step 2: Start Your Webhook Server (1 minute)

```bash
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent/api"
npm start
```

You should see:
```
✅ Keep It Cut Webhook running on port 3000
📞 Retell AI can call: http://localhost:3000/api/*
```

### Step 3: Make It Public with ngrok (1 minute)

In a NEW terminal window:

```bash
ngrok http 3000
```

Copy the **HTTPS URL** (looks like: `https://abc123.ngrok-free.app`)

---

## 📋 Copy This Into Retell AI

Open the full guide: **`RETELL-AI-SETUP.md`**

That file has everything you need to copy/paste into Retell AI:
- ✅ All 6 custom tools (with JSON configs)
- ✅ System prompt
- ✅ Greeting message
- ✅ Complete setup instructions

**Just replace `YOUR_URL_HERE` with your ngrok URL everywhere!**

---

## 🧪 Test It's Working

```bash
# In a new terminal:
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent/api"
npm test
```

This will test all 6 endpoints and show you if they're working.

---

## 📦 What You Got

### Files Created:
```
Keep It Cut Barbershop Voice Agent/
├── api/
│   ├── meevo-webhook.js       ← Main webhook server
│   ├── test-webhook.js        ← Test script
│   ├── package.json           ← Dependencies
│   ├── .env                   ← YOUR CREDENTIALS (edit this!)
│   └── .env.example           ← Template
├── RETELL-AI-SETUP.md         ← FULL GUIDE FOR RETELL AI
└── QUICK-START.md             ← This file
```

### The 6 API Endpoints:
1. **POST /api/lookup-caller** - Identify returning customers
2. **POST /api/find-availability** - Show available appointment times
3. **POST /api/book-appointment** - Book new appointments
4. **POST /api/cancel-appointment** - Cancel appointments
5. **POST /api/mark-late** - Mark running late (FAST!)
6. **POST /api/lookup-appointment** - Find customer's appointments

---

## 🚀 Next Steps

1. ✅ Fill in .env file with Meevo credentials
2. ✅ Start server (`npm start`)
3. ✅ Start ngrok (`ngrok http 3000`)
4. ✅ Copy ngrok URL
5. ⏭️ Open `RETELL-AI-SETUP.md` and follow instructions
6. ⏭️ Configure tools in Retell AI
7. ⏭️ Test with a phone call!

---

## ⚠️ Important Notes

- **Keep ngrok running** while testing (it gives you a public URL)
- **Don't commit .env file** to git (it has your secrets)
- **Use HTTPS** (ngrok gives you this automatically)
- **Check server logs** if something doesn't work

---

## 🆘 Troubleshooting

**Can't start server?**
```bash
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent/api"
npm install
npm start
```

**Retell AI can't reach webhook?**
- Make sure ngrok is running
- Use the HTTPS URL (not HTTP)
- Verify the URL in Retell AI matches ngrok exactly

**API errors?**
- Check your .env file has the right Meevo credentials
- Look at the server terminal for error messages
- Make sure Meevo sandbox is accessible

---

**Ready?** → Open `RETELL-AI-SETUP.md` for the full Retell AI configuration! 🎉
