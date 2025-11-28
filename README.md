# SiteBinder - Website to PDF Converter

A modern React application that converts websites to PDF files for download. Built with Next.js, TypeScript, and Tailwind CSS, with extensible architecture for future authentication and authorization.

## Features

- 🌐 Convert any website URL to PDF
- ⚡ Fast and efficient processing
- 🎨 Modern, responsive UI
- 🔐 Built for future auth integration
- 📦 TypeScript for type safety
- 🎯 Production-ready architecture

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Backend**: Node.js (Next.js API Routes)

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. Clone the repository
```bash
git clone https://github.com/vbpahuja/SiteBinder.git
cd SiteBinder
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env.local
```

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```

## Project Structure

```
SiteBinder/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── api/
│   │       └── convert/       # PDF conversion endpoint
│   ├── components/
│   │   ├── UrlForm.tsx        # URL input component
│   │   ├── PdfDownloader.tsx  # Download manager
│   │   └── LoadingSpinner.tsx # Loading indicator
│   ├── services/
│   │   └── pdfService.ts      # PDF generation service
│   ├── context/
│   │   └── AuthContext.tsx    # Auth context (for future use)
│   ├── types/
│   │   └── index.ts           # TypeScript definitions
│   └── utils/
│       ├── validation.ts      # URL validation
│       └── constants.ts       # App constants
├── public/                     # Static assets
└── .env.example               # Environment template
```

## Usage

1. Enter a website URL in the input field
2. Click "Convert to PDF"
3. Wait for processing
4. Download the generated PDF

## Future Enhancements

- ✅ Authentication & Authorization (ready for integration)
- User accounts and conversion history
- Batch URL processing
- Custom PDF styling options
- Rate limiting and quotas
- Email delivery of PDFs
- Cloud storage integration

## Environment Variables

See `.env.example` for all available configuration options.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Author

vbpahuja
