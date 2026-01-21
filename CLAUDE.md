# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Receipt Analysis App is a React + Vite application for analyzing receipt images and generating expense reports. Originally designed in Figma (https://www.figma.com/design/lwd5RqYrXKHopuUd8wWpNn/Receipt-Analysis-App), this app allows users to upload receipt images/PDFs, extracts data using mock OCR, and generates PDF expense reports.

## Development Commands

### Setup
```bash
npm i
```

### Development Server
```bash
npm run dev
```
Starts Vite dev server with hot module replacement.

### Build
```bash
npm run build
```
Creates production build in `dist/` directory.

## Architecture

### Application Flow
The app follows a single-page application pattern centered around [src/app/App.tsx](src/app/App.tsx):

1. **File Upload** → `ReceiptUpload` component accepts images/PDFs via drag-and-drop or file picker
2. **Data Extraction** → Mock OCR function `extractReceiptData()` simulates receipt parsing (vendor, date, amount, category)
3. **Display & Management** → `ReceiptList` shows uploaded receipts with extracted metadata
4. **Report Generation** → `ExpenseReport` aggregates data by category and displays summary
5. **PDF Export** → `generatePDF()` function uses jsPDF to create downloadable expense reports with embedded receipt images

### State Management
App uses React `useState` hooks in [App.tsx](src/app/App.tsx) for centralized state:
- `receipts`: Array of Receipt objects sorted by timestamp
- `isProcessing`: Boolean flag for OCR processing state

Each Receipt object contains:
```typescript
{
  id: string;
  file: File;
  preview: string;  // Object URL for image preview
  timestamp: number;
  extractedData?: {
    date: string;
    vendor: string;
    amount: number;
    category: string;
  };
}
```

### Component Structure

**Core Components** (in [src/app/components/](src/app/components/)):
- `receipt-upload.tsx` - File dropzone using react-dropzone, accepts images and PDFs
- `receipt-list.tsx` - Grid display of uploaded receipts with remove functionality, exports Receipt interface
- `expense-report.tsx` - Summary view with category grouping and chronological list

**UI Components** (in [src/app/components/ui/](src/app/components/ui/)):
- Radix UI primitives (dialogs, dropdowns, accordions, etc.)
- Shadcn/ui pattern components
- Do not manually edit these unless necessary - they follow Shadcn conventions

### Styling
- TailwindCSS 4.x with Vite plugin
- Utility-first approach
- Responsive design with breakpoints (md, lg)

### Path Aliases
Vite config defines `@` alias pointing to `./src` directory. Use for imports:
```typescript
import { Component } from '@/app/components/component'
```

## Key Implementation Notes

### OCR Integration Point
The `extractReceiptData()` function in [App.tsx:13-23](src/app/App.tsx#L13-L23) is a mock implementation that returns random Korean vendor/category data. Replace this with actual OCR API integration (e.g., Google Vision API, AWS Textract, Tesseract.js).

### Memory Management
Receipt previews create Object URLs that must be cleaned up. The `handleRemoveReceipt` callback in [App.tsx:56-64](src/app/App.tsx#L56-L64) properly revokes Object URLs using `URL.revokeObjectURL()`.

### PDF Generation
The `generatePDF()` function in [App.tsx:66-150](src/app/App.tsx#L66-L150) handles async image loading for embedding receipts in PDFs. Images are scaled to fit page dimensions while maintaining aspect ratio.

### Receipt Sorting
Receipts are automatically sorted by timestamp (file lastModified) in chronological order - see [App.tsx:50](src/app/App.tsx#L50). This ensures consistent ordering in reports.

## Technology Stack

- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 6.3.5
- **Styling**: TailwindCSS 4.1.12
- **UI Library**: Radix UI primitives + Shadcn/ui patterns
- **File Handling**: react-dropzone
- **PDF Generation**: jsPDF 4.x
- **Icons**: Lucide React

## Design System Notes

The project was generated from Figma and includes extensive Radix UI components. When modifying UI:
- Prefer composition over creating new primitives
- Follow existing Tailwind utility patterns
- Maintain responsive design for mobile/tablet/desktop
- Korean language is the primary UI language
