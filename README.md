# Aero Compress

Aero Compress is a modern, high-performance, and privacy-first client-side image compressor and format converter. Built using **TanStack Start**, **React**, **Tailwind CSS**, and **TypeScript**, the entire application runs directly in the user's browser. No images are uploaded to any server, guaranteeing absolute data privacy.

---

## Key Features

- **100% Client-Side Privacy**: Images are processed locally on your machine. No file uploads or network transfers required.
- **Multithreaded Speed**: Leverages **Web Workers** via `browser-image-compression` to offload work from the main UI thread, keeping the application fast and responsive.
- **Adaptive SaaS Interface**: Features a custom space-black design system with subtle dot-grids, glowing border highlights, and dark-themed inputs.
- **Inline Quality Comparison**: An interactive split slider is built directly into every image queue card to compare the original image side-by-side with the compressed output.
- **Format Conversion**: Convert images on the fly between JPEGs, PNGs, and WebPs.
- **Smart Sizing Modes**:
  - **Balanced Quality**: Automatically finds optimal compression ratios based on a percentage slider.
  - **Target File Size**: Adjusts compression quality to approach a custom file size boundary in KB.
- **Batch Processing & ZIP packaging**: Queue multiple files, compress them sequentially, and package the results into a single ZIP file for one-click downloading.

---

## Getting Started

### Installation

Clone the repository and install the project dependencies:

```bash
npm install
```

### Development Server

Start the development server locally:

```bash
npm run dev
```

### Production Build

Compile and optimize the application for production deployment:

```bash
npm run build
```

### Preview

Start the production build server

```bash
npm run preview
```

### Linting & Formatting

Format code and check for issues:

```bash
npm run lint
npm run format
```
