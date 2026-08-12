# Image Conversion to WebP

This document provides quick steps to convert any image (PNG, JPG, etc.) into the highly optimized WebP format right from your terminal, without needing to install complex desktop software.

## The Quickest Method: Using NPX

If you have Node.js and `npm` installed (which you likely do for this project), you can use a single command to download and run the WebP converter.

Run the following command in your terminal:

```bash
npx -y cwebp-bin <input-image-path> -o <output-image-path>
```

### Example Usage

To convert `src/assets/hero-bg.png` to WebP:

```bash
npx -y cwebp-bin src/assets/hero-bg.png -o src/assets/hero-bg.webp
```

## Quality and Optimization Settings

By default, the converter uses a quality setting of 75 (out of 100). You can customize the quality by adding the `-q` flag:

```bash
# Convert with 90% quality (better visual quality, slightly larger file size)
npx -y cwebp-bin src/assets/hero-bg.png -q 90 -o src/assets/hero-bg.webp

# Convert with 50% quality (smaller file size, noticeable compression)
npx -y cwebp-bin src/assets/hero-bg.png -q 50 -o src/assets/hero-bg.webp
```

## Why WebP?

- **Smaller Sizes:** WebP images are typically 25-35% smaller than comparable PNGs or JPEGs.
- **Better Performance:** Smaller files mean faster load times and better scores on tools like Lighthouse.
- **Supports Transparency:** Like PNGs, WebP supports full alpha transparency.
- **Supports Animation:** Can replace heavy GIFs.

Remember to update your codebase to reference the new `.webp` file once the conversion is complete!
