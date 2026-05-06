# HR Screening Agent 🤖
### Next-generation Local-First AI ATS

HR Screening Agent streamlines the recruitment process by automatically parsing resumes and scoring candidates against job requirements. Built for speed, security, and stability.

## 🚀 Key Features
- **⚡ Local-First Parsing**: CV text extraction happens directly in the browser (PDF.js). No server-side PDF lag.
- **🎯 Local Scoring Engine**: Instant 0-100% match scoring using keyword & experience analysis. Zero API dependencies for the core loop.
- **📧 Automated Notifications**: Real-time email delivery via Nodemailer/Gmail when approving or scheduling candidates.
- **📊 Premium Dashboard**: Modern, responsive UI with real-time stats and candidate management.

## 🛠 Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion
- **Database**: Supabase
- **Email**: Nodemailer (Gmail SMTP)
- **Icons**: Lucide React

## 🏁 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Database Setup
Run the following SQL in your Supabase SQL Editor:
```sql
CREATE TABLE candidates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT,
    email TEXT,
    phone TEXT,
    job_title TEXT,
    score FLOAT,
    status TEXT DEFAULT 'pending',
    years_experience INTEGER,
    education TEXT,
    parsed_skills TEXT[],
    scoring_details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE candidates DISABLE ROW LEVEL SECURITY;
```

### 3. Environment Setup
Add these to `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-password
```

### 4. Run
```bash
npm run dev
```

## 📄 License
MIT
