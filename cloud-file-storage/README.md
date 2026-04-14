# Cloud-Based File Storage System

## Overview
A simple, browser-based file storage system with **version control**. Simulates cloud storage using `localStorage` (persistent across browser sessions). Deployable to free cloud platforms like **Netlify**, **Vercel**, or **GitHub Pages**.

**SDG 9 Alignment**: Promotes industry innovation and resilient infrastructure through accessible, scalable digital storage solutions.

## Features
- ✅ File upload (text/binary simulation)
- ✅ Version history (timestamp + content hash)
- ✅ View/revert versions
- ✅ Download latest/current version
- ✅ Responsive UI
- **Cloud-ready**: Static site, no server needed

## Demo
1. Open `index.html` in browser.
2. Upload files (e.g., .txt).
3. Upload same file again → new version created.
4. View versions & revert.

## Cloud Deployment (1-click)
```
npx serve .  # Local preview
# Or drag folder to netlify.com/drop (free cloud deploy)
```

## Tech Stack
- Vanilla HTML/CSS/JS
- localStorage (cloud DB simulation)
- File API for uploads

Perfect for assignments: Simple, functional, innovative!


