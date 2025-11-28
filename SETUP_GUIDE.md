// SETUP_GUIDE.md

# SiteBinder - Complete Setup Guide

## Project Overview

SiteBinder is a modern, production-ready React application that converts websites to PDF files. It's built with Next.js 14, TypeScript, and Tailwind CSS, with a scalable architecture designed for future authentication and authorization integration.

## Architecture Highlights

### Modern React Techniques Implemented

1. **Server Components & Client Components**
   - `layout.tsx` - Server component for root layout
   - `page.tsx` - Client component with state management
   - Auth context with proper TypeScript typing

2. **State Management (Zustand)**
   - Lightweight store for PDF conversion state
   - Clean API for state mutations
   - Type-safe store hooks

3. **Type Safety**
   - Full TypeScript configuration
   - Centralized type definitions in `src/types/index.ts`
   - Type-safe API services

4. **Component Architecture**
   - Functional components with React.FC
   - Props interface definitions
   - Reusable UI components (Form, Spinner, Downloader)

5. **Separation of Concerns**
   - Services layer (`pdfService.ts`) - API communication
   - Utils layer - Validation and constants
   - Components layer - UI presentation
   - Context layer - Global state and auth

## Installation & Setup

### Prerequisites

- Node.js 18.17 or later
- npm or yarn package manager
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/vbpahuja/SiteBinder.git
cd SiteBinder
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration (see Environment Configuration section below).

### Step 4: Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Development

### Available Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run type checking
npm run type-check

# Run ESLint
npm run lint
```

### Project Structure Explained

```
src/
├── app/                          # Next.js app directory
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Home page component
│   ├── globals.css              # Global styles
│   └── api/
│       └── convert/
│           └── route.ts         # PDF conversion API endpoint
│
├── components/                   # Reusable React components
│   ├── UrlForm.tsx              # URL input form component
│   ├── PdfDownloader.tsx        # PDF download component
│   └── LoadingSpinner.tsx       # Loading indicator component
│
├── context/                      # React context
│   └── AuthContext.tsx          # Auth provider and hook (ready for enhancement)
│
├── services/                     # Business logic & API communication
│   └── pdfService.ts            # PDF conversion service
│
├── store/                        # State management with Zustand
│   └── conversionStore.ts       # Conversion state store
│
├── types/                        # TypeScript type definitions
│   └── index.ts                 # Centralized types
│
├── utils/                        # Utility functions
│   ├── constants.ts             # App constants and configuration
│   ├── validation.ts            # URL validation utilities
│   └── middleware.ts            # Auth middleware (for future use)
│
├── tsconfig.json                # TypeScript configuration with path aliases
└── tailwind.config.ts           # Tailwind CSS configuration
```

## Environment Configuration

### Required Variables

```
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000

# PDF Generation Configuration  
PUPPETEER_HEADLESS=true
PUPPETEER_TIMEOUT=30000

# Application Settings
NEXT_PUBLIC_APP_NAME=SiteBinder
NEXT_PUBLIC_MAX_URL_LENGTH=2048
```

### Future Auth Configuration

When implementing authentication:

```
# Uncomment and configure when adding auth
# NEXT_PUBLIC_AUTH_ENABLED=false
# NEXTAUTH_SECRET=your-generated-secret
# NEXTAUTH_URL=http://localhost:3000
# DATABASE_URL=your-database-url
```

## PDF Generation Implementation

The API endpoint at `/api/convert` is currently a placeholder. Choose your preferred implementation:

### Option 1: Puppeteer (Self-hosted)

**Best for:** Full control, custom styling

```bash
npm install puppeteer
```

```typescript
import puppeteer from 'puppeteer';

export async function convertToPdf(url: string) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle2' });
  const pdf = await page.pdf({ format: 'A4', margin: { top: '1cm' } });
  await browser.close();
  return pdf;
}
```

### Option 2: PDFShift API (Recommended for Production)

**Best for:** Serverless, scalable, no infrastructure

```bash
npm install node-fetch
```

Update `src/app/api/convert/route.ts`:

```typescript
const response = await fetch('https://api.pdfshift.io/v2/convert', {
  method: 'POST',
  headers: {
    'Authorization': `Basic ${Buffer.from(`api:${process.env.PDFSHIFT_API_KEY}`).toString('base64')}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ 
    source: { url }, 
    sandbox: true,
    // Optional customizations
    margin_top: 1,
    margin_bottom: 1,
    margin_left: 1,
    margin_right: 1,
  }),
});
```

### Option 3: Pdfcrowd API

```typescript
const pdfcrowd = require('pdfcrowd');

const client = new pdfcrowd.Client(username, process.env.PDFCROWD_API_KEY);
client.convertURI(url, (pdf, err) => {
  if (err) throw err;
  return pdf;
});
```

## Authentication & Authorization Integration

The project is structured to easily add authentication. Here's how to integrate it:

### Step 1: Install Authentication Library

```bash
npm install next-auth
```

### Step 2: Create Auth Configuration

Create `src/lib/auth.ts`:

```typescript
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Add your authentication logic here
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};
```

### Step 3: Create API Route

Create `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

### Step 4: Update AuthContext

The `AuthContext.tsx` is already set up to use authentication. Just update the initialization:

```typescript
const [user, setUser] = useState<User | null>(null);

useEffect(() => {
  const session = await getSession();
  if (session?.user) {
    setUser(session.user as User);
  }
}, []);
```

### Step 5: Protect API Routes

Update middleware to check auth:

```typescript
export function middleware(request: NextRequest) {
  const token = request.cookies.get('next-auth.session-token');
  
  if (!token && request.nextUrl.pathname.startsWith('/api/convert')) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
  
  return NextResponse.next();
}
```

## State Management

The app uses **Zustand** for lightweight state management:

```typescript
// Using the conversion store
import { useConversionStore } from '@/store/conversionStore';

function MyComponent() {
  const { isLoading, error, pdfBlob } = useConversionStore();
  const { setLoading, setError } = useConversionStore();
  
  // Use state and actions
}
```

## Styling

The project uses **Tailwind CSS** with custom configuration:

- Primary color: `#3b82f6` (blue)
- Secondary color: `#1e293b` (slate)
- Responsive design with mobile-first approach
- Dark mode ready (add to `tailwind.config.ts` when needed)

## Deployment

### Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

```bash
vercel
```

### Deploy to Other Platforms

**Docker:**

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t sitebinder .
docker run -p 3000:3000 sitebinder
```

## Performance Optimization

1. **Image Optimization** - Next.js automatic image optimization
2. **Code Splitting** - Automatic with Next.js
3. **CSS Optimization** - Tailwind purges unused styles
4. **API Route Caching** - Add caching headers for PDF generation
5. **Client-side Caching** - Consider IndexedDB for recently converted URLs

## Security Considerations

1. ✅ Input validation (URL validation in utils)
2. ✅ CORS headers (configured in middleware)
3. ✅ Security headers (X-Frame-Options, X-Content-Type-Options, etc.)
4. ✅ Environment variables for secrets
5. ✅ Rate limiting (implement in API route)
6. ✅ HTTPS in production (enable in deployment)

### Add Rate Limiting

```bash
npm install next-ratelimit
```

Use in API route:

```typescript
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),
});

const { success } = await ratelimit.limit('pdf-conversion');
if (!success) {
  return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
}
```

## Troubleshooting

### Build Errors

Clear `.next` directory and rebuild:

```bash
rm -rf .next
npm run build
```

### Module Not Found

Update TypeScript config paths if needed:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### PDF Generation Timeout

Increase timeout in `.env.local`:

```
PUPPETEER_TIMEOUT=60000
```

## Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## Future Enhancements

- [ ] User authentication & accounts
- [ ] Conversion history per user
- [ ] Batch URL processing
- [ ] Custom PDF styling options
- [ ] API rate limiting
- [ ] Email delivery of PDFs
- [ ] Cloud storage integration (S3, GCS)
- [ ] Advanced error reporting
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [NextAuth.js Documentation](https://next-auth.js.org/)

## Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review code comments

## License

MIT License - See LICENSE file for details

## Author

vbpahuja

---

**Last Updated:** November 2025
