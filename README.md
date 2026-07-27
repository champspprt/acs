This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## Client-Side Image Optimization Pipeline

This project uses a production-ready client-side image optimization pipeline to automatically optimize images in the browser before they are uploaded directly to Cloudflare R2/S3 storage via Next.js presigned URLs.

### Optimization Workflow
1. **Selection**: User drops or selects image file(s) (or captures directly using the in-app viewfinder camera).
2. **Web Worker Offloading**: Image compression processes off the main UI thread inside a **Web Worker** using `browser-image-compression`, preventing UI lag or freezing.
3. **Resizing**: Images are scaled down to a maximum of **1600px** (width or height) while fully maintaining the original aspect ratio.
4. **Format & Metadata**: Images are converted to modern **WebP** format. All **EXIF/GPS metadata** is automatically stripped to guarantee customer privacy and reduce file overhead.
5. **Adaptive Quality Degradation Loop**:
   - The compressor tries to hit a **~300 KB** target size.
   - It begins by compressing the image at **85% quality**.
   - If the size exceeds 300 KB, it decrements the quality in 5% steps (down to **75% quality** minimum).
   - If the file is still larger than 300 KB at 75% quality, it halts quality degradation to preserve critical visual quality, ensuring that images remain premium and clear.
6. **Direct PUT Upload**: The optimized WebP file is sent directly from the client browser to the bucket using the presigned URL, bypassing server uploads and saving backend resources.

### Performance & Storage Benefits
* **Fast Load Times**: Page load speed and **Largest Contentful Paint (LCP)** are drastically improved, especially for mobile users, by avoiding loading bloated images.
* **Storage Efficiency**: Standardizing on optimized WebP reduces storage requirements on Cloudflare R2/S3 by **75% to 90%** compared to raw JPEG/PNG formats.
* **Bandwidth & Cost Savings**: Server egress bandwidth is minimized, significantly lowering network costs for cloud storage.

