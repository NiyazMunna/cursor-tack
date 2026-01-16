# QUE SYSTEM - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase (Optional for POC)
If you want to use the database:
- Create account at [supabase.com](https://supabase.com)
- Create new project
- Run SQL from `src/lib/database/schema.sql`
- Copy URL and anon key to `.env.local`

**Note**: The app will work without Supabase in mock mode, but features will be limited.

### 3. Start Development Server
```bash
npm run dev
```

### 4. Login
1. Go to http://localhost:3000
2. Select a role (Admin, Doctor, or Patient)
3. Enter any phone number (e.g., `+1234567890`)
4. Use OTP code: `123456`
5. You're in! 🎉

## 📱 Test Users

For quick testing, use these phone numbers:

| Role | Phone | Email |
|------|-------|-------|
| Admin | +1234567890 | admin@clinic.com |
| Doctor | +1234567891 | doctor@clinic.com |
| Patient | +1234567892 | patient@example.com |

**OTP for all**: `123456`

## 🎯 Key Features to Test

### Admin
- Navigate to `/admin`
- Create clinics and doctors
- Manage doctor status

### Doctor
- Navigate to `/doctor`
- View queue for today
- Assign tokens to pending appointments
- Mark appointments as completed
- Real-time queue updates

### Patient
- Navigate to `/patient`
- Book online appointment
- Generate walk-in QR code
- View queue status
- Real-time status updates

## 🔧 Troubleshooting

### "Supabase credentials not configured"
- This is normal for POC mode
- App will work with mock data
- To use database, set up Supabase and add `.env.local`

### "Failed to load data"
- Check browser console for errors
- Verify Supabase connection if using database
- App will show empty states if database is not connected

### Login not working
- Make sure you're using OTP: `123456`
- Check browser console for errors
- Clear localStorage and try again

## 📚 Next Steps

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) for design decisions
2. Review [README.md](./README.md) for full documentation
3. Check `src/lib/database/schema.sql` for database structure
4. Explore code in `src/` directory

## 🎨 Customization

- **Styling**: Edit `tailwind.config.ts` and `src/app/globals.css`
- **Components**: Add reusable components in `src/components/`
- **Database**: Modify queries in `src/lib/database/queries.ts`
- **Auth**: Replace mock auth in `src/lib/auth/mock-auth.ts`

Happy coding! 🚀
