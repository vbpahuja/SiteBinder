// QUICK_REFERENCE.md

# SiteBinder - Quick Reference Guide

## 🚀 Getting Started (Copy & Paste)

### 1. Installation
```bash
cd SiteBinder
npm install
```

### 2. Development
```bash
npm run dev
# Open http://localhost:3000
```

### 3. Build
```bash
npm run build
npm start
```

## 📂 File Locations (Cheat Sheet)

### Add new page
Create `src/app/about/page.tsx`

### Add new API endpoint
Create `src/app/api/users/route.ts`

### Add new component
Create `src/components/MyComponent.tsx`

### Add new utility
Create `src/utils/myUtility.ts`

### Add new type
Add to `src/types/index.ts`

## 🏗️ Common Code Patterns

### Create a Component
```typescript
// src/components/MyComponent.tsx
'use client';

import React from 'react';

interface MyComponentProps {
  title: string;
  onClick: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onClick }) => {
  return (
    <button onClick={onClick} className="px-4 py-2 bg-blue-500 text-white rounded">
      {title}
    </button>
  );
};
```

### Create a Store (Zustand)
```typescript
// src/store/myStore.ts
import { create } from 'zustand';

interface MyState {
  count: number;
  increment: () => void;
  decrement: () => void;
}

export const useMyStore = create<MyState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
}));
```

### Use Store in Component
```typescript
'use client';

import { useMyStore } from '@/store/myStore';

export default function Counter() {
  const { count, increment, decrement } = useMyStore();
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
    </div>
  );
}
```

### Create API Route
```typescript
// src/app/api/myroute/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const data = await request.json();
  
  // Process data
  
  return NextResponse.json({ success: true, data });
}

export async function GET() {
  return NextResponse.json({ message: 'Hello' });
}
```

### Use Validation
```typescript
import { validateUrl } from '@/utils/validation';

const validation = validateUrl(userInput);
if (!validation.isValid) {
  setError(validation.error);
  return;
}
```

### Call API from Component
```typescript
'use client';

import axios from 'axios';
import { useConversionStore } from '@/store/conversionStore';

export default function MyComponent() {
  const { setLoading, setError } = useConversionStore();

  const handleClick = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/myroute', { data: 'value' });
      console.log(response.data);
    } catch (error) {
      setError('Failed to process');
    } finally {
      setLoading(false);
    }
  };

  return <button onClick={handleClick}>Click Me</button>;
}
```

### Create Type Definition
```typescript
// In src/types/index.ts
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

## 🎨 Tailwind CSS Quick Tips

### Common Patterns
```typescript
// Flexbox centered
<div className="flex items-center justify-center h-screen">

// Grid layout
<div className="grid grid-cols-3 gap-4">

// Responsive text size
<h1 className="text-2xl md:text-3xl lg:text-4xl">

// Button styling
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">

// Card styling
<div className="p-6 bg-white rounded-lg shadow-md">

// Error message
<p className="text-red-600 text-sm mt-1">
```

## 🔗 Path Aliases (Use These)

```typescript
// Instead of:
import { validateUrl } from '../../../utils/validation';

// Use:
import { validateUrl } from '@/utils/validation';
```

Available aliases:
- `@/components/*`
- `@/pages/*`
- `@/utils/*`
- `@/services/*`
- `@/types/*`
- `@/context/*`
- `@/store/*`

## 📦 Useful npm Commands

```bash
# Install new package
npm install package-name

# Install dev dependency
npm install --save-dev package-name

# Update all packages
npm update

# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

## 🔄 Git Workflow

```bash
# Check status
git status

# Add changes
git add .

# Commit
git commit -m "Add feature description"

# Push
git push origin main

# Pull latest
git pull origin main
```

## 🐛 Debugging Tips

### Use Browser DevTools
- F12 to open developer tools
- Console tab for logs
- Network tab to see API calls
- React DevTools extension recommended

### Add Logging
```typescript
console.log('Debug info:', variable);
console.error('Error occurred:', error);
console.warn('Warning:', message);
```

### TypeScript Errors
- Check red squiggles in editor
- Hover over errors to see message
- Use `npm run type-check` to verify all types

## 📱 Responsive Breakpoints

```
xs: 0px      (default)
sm: 640px    (tablets)
md: 768px    (small desktops)
lg: 1024px   (desktops)
xl: 1280px   (large desktops)
2xl: 1536px  (very large screens)
```

Usage:
```typescript
className="w-full md:w-1/2 lg:w-1/3"
```

## 🔐 Environment Variables

Access in component:
```typescript
const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
```

Access in API route:
```typescript
const apiKey = process.env.SECRET_API_KEY; // Not prefixed with NEXT_PUBLIC
```

## ✅ Pre-commit Checklist

Before pushing code:

- [ ] Run `npm run build` successfully
- [ ] Run `npm run type-check` with no errors
- [ ] Run `npm run lint` with no critical issues
- [ ] Tested functionality locally
- [ ] No console errors in browser
- [ ] Environment variables documented

## 🎯 Component Best Practices

1. **Always use interfaces for props**
   ```typescript
   interface Props { ... }
   export const Component: React.FC<Props> = ({ ... }) => { ... }
   ```

2. **Keep components small and focused**
   - One responsibility per component
   - Easier to test and reuse

3. **Use custom hooks for logic**
   ```typescript
   const { data } = useCustomLogic();
   ```

4. **Extract magic strings to constants**
   ```typescript
   const ERROR_MESSAGES = { ... }
   ```

5. **Use Tailwind classes, not inline styles**
   ```typescript
   // Good
   className="p-4 bg-blue-500"
   
   // Avoid
   style={{ padding: '1rem', backgroundColor: 'blue' }}
   ```

## 🚀 Performance Tips

1. Use `'use client'` only when needed
2. Memoize expensive computations
3. Use images from `/public` folder
4. Lazy load heavy components
5. Minimize component re-renders
6. Use Zustand instead of Context for frequently changing state

## 📚 Documentation Files

- **README.md** - Project overview
- **SETUP_GUIDE.md** - Detailed setup instructions
- **DEPLOYMENT.md** - Deployment to various platforms
- **PROJECT_SUMMARY.md** - Architecture and patterns
- **QUICK_REFERENCE.md** - This file!

## 🆘 Common Issues & Fixes

### Port 3000 Already in Use
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

### Module Not Found Error
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check all types
npm run type-check

# If still issues, verify tsconfig.json paths
```

### CSS Not Applying
1. Check class name spelling
2. Run `npm run dev` to rebuild Tailwind
3. Clear browser cache (Ctrl+Shift+Del)

## 💡 Pro Tips

1. **Use VS Code extensions:**
   - ES7+ React/Redux/React-Native snippets
   - Tailwind CSS IntelliSense
   - TypeScript Vue Plugin
   - Prettier

2. **Keyboard shortcuts:**
   - Ctrl/Cmd+` - Terminal
   - Ctrl/Cmd+P - File search
   - Ctrl/Cmd+F - Find in file
   - Alt+Up/Down - Move line

3. **Format on save:**
   Add to VS Code settings:
   ```json
   "[typescript]": {
     "editor.defaultFormatter": "esbenp.prettier-vscode",
     "editor.formatOnSave": true
   }
   ```

## 📞 Getting Help

1. Check documentation files (README.md, SETUP_GUIDE.md)
2. Review code comments for implementation details
3. Search issues on GitHub
4. Check Next.js docs: https://nextjs.org/docs
5. Check React docs: https://react.dev

---

**Last Updated:** November 2025

Start with small changes and test frequently. Happy coding! 🎉
