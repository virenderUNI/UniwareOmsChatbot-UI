# PWA Icons

This directory should contain all the PWA icons referenced in the `manifest.json` file.

## Required Icons

Based on the manifest.json configuration, you need the following icons:

### Main App Icons
- `icon-72x72.png` (72x72 pixels)
- `icon-96x96.png` (96x96 pixels)
- `icon-128x128.png` (128x128 pixels)
- `icon-144x144.png` (144x144 pixels)
- `icon-152x152.png` (152x152 pixels)
- `icon-192x192.png` (192x192 pixels)
- `icon-384x384.png` (384x384 pixels)
- `icon-512x512.png` (512x512 pixels)

### Shortcut Icons
- `chat-shortcut.png` (96x96 pixels)
- `dashboard-shortcut.png` (96x96 pixels)

## Apple Touch Icons (for iOS)
These should be placed in the root public directory:
- `apple-touch-icon.png` (180x180 pixels)
- `apple-touch-icon-152x152.png` (152x152 pixels)
- `apple-touch-icon-167x167.png` (167x167 pixels)
- `apple-touch-icon-180x180.png` (180x180 pixels)

## Icon Requirements

1. **Format**: PNG with transparency
2. **Purpose**: Both "maskable" and "any" for main icons
3. **Design**: Should work well on both light and dark backgrounds
4. **Branding**: Include your app logo/icon

## Generating Icons

You can use online tools like:
- [PWA Builder](https://www.pwabuilder.com/imageGenerator)
- [Real Favicon Generator](https://realfavicongenerator.net/)
- [Favicon.io](https://favicon.io/)

Or use design tools like:
- Figma
- Adobe Illustrator
- Sketch

## Icon Design Tips

1. **Simple and recognizable**: Icons should be clear even at small sizes
2. **Consistent style**: Use the same design language across all sizes
3. **Safe area**: Keep important elements within the safe area (especially for maskable icons)
4. **High contrast**: Ensure good visibility on various backgrounds
5. **Brand colors**: Use your brand colors consistently

## Testing

After adding icons:
1. Test the PWA installation on different devices
2. Verify icons appear correctly in app launchers
3. Check that maskable icons work properly on Android
4. Test on iOS to ensure Apple touch icons display correctly
