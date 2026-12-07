# **Pixora — Complete Project Description & Development Roadmap**

**Version:** v1.0.0\
**Tagline:** Every pixel. Original quality.\
**Project Category:** Advanced Image Downloader, Extraction Engine, Image Processing & Visual Asset Management Extension\
**Supported Browsers:** Google Chrome, Brave and potentially Microsoft Edge\
**Architecture:** Manifest V3, local-first, privacy-focused\
**Development Structure:** Five comprehensive development parts\
**Backend:** Not required\
**Artificial Intelligence:** None\
**Video & Audio Downloading:** Not included

# **1. Project overview**

**Current build · v1.0.0 Parts One and Two implemented.** The Chrome and Brave extension includes the Spectrum workspace, Pixie and a local image discovery engine. Users can scan an approved page, select images directly, inspect source evidence and compare decoded variants. Section 21 records the milestone scope. [Development record](project%20development%20process.md)

Pixora is a next-generation, highly advanced browser extension designed to revolutionize the way users discover, extract, download, process, organize and manage images from websites.

Unlike traditional image downloader extensions that simply detect images displayed on a webpage, Pixora will feature a sophisticated image discovery engine capable of identifying responsive images, hidden images, dynamically loaded images, CSS backgrounds, SVG graphics, animated GIFs, high-resolution image variants, accessible original source files and other visual assets.

Its primary objective is to allow users to download images at the **highest genuinely available original quality**, without unnecessary compression, resizing, format conversion or metadata loss.

Pixora will combine the functionality of multiple applications into a single ecosystem:

- Universal image downloader.
- Original-quality image discovery engine.
- Animated image and GIF downloader.
- Advanced image extraction toolkit.
- Professional download manager.
- Batch image processing studio.
- Image converter and optimizer.
- Visual asset management library.
- Website-specific extraction engine.
- Automated image downloading system.
- Image metadata and quality analysis toolkit.
- Screenshot and visual capture utility.
- Image collection and organization platform.

The entire application will have an exceptionally modern, futuristic and visually stunning interface featuring interactive 3D elements, fluid animations, spatial transitions, dynamic visual effects and a fully animated 3D mascot that becomes an integral part of Pixora's identity.

All features described in this specification are planned for **Pixora v1.0.0**. The five development parts are internal milestones, not five separate public versions.

# **2. Project vision**

Pixora should not feel like an ordinary browser extension. It should feel like a professionally designed visual asset operating system running directly inside the browser.

The project will follow six fundamental principles.

1. **Original quality first:** Always prioritize preserving the original available image bytes.
2. **Maximum image discovery:** Identify as many legitimately accessible visual assets as possible.
3. **Complete user control:** Give users full control over downloads, processing, organization and permissions.
4. **Local-first privacy:** Keep image processing, settings, history and collections on the user's device.
5. **Exceptional design:** Deliver a premium experience comparable to modern professional creative software.
6. **Performance without compromise:** Provide rich visual effects without negatively affecting browsing or downloading performance.

The application will not require user accounts, paid AI APIs, cloud processing, mandatory subscriptions or a dedicated backend.

# **3. Research-based competitive positioning**

The existing image downloader ecosystem includes products such as Imageye, Fatkun and other bulk image extraction utilities.

Imageye already provides image filtering, bulk downloading, image conversion, original URL copying, reverse image search and side-panel functionality. Fatkun offers features including multi-tab extraction, image overlays and bulk saving. These features should be considered the competitive baseline rather than Pixora's final objective.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://chromewebstore.google.com\&sz=32)

Chrome Web Store+1



Pixora should differentiate itself through the following capabilities:

| Capability          | Pixora's proposed approach                                |
| ------------------- | --------------------------------------------------------- |
| Image discovery     | Multi-layer DOM, CSS, metadata and network scanning       |
| Original quality    | Verified image variants and source evidence               |
| Downloading         | Persistent queue with recovery and integrity verification |
| Duplicate detection | Exact hashing and perceptual image comparison             |
| Image editing       | Comprehensive non-destructive editing studio              |
| GIF support         | Animated previews, frame editing and optimization         |
| Organization        | Complete searchable visual asset library                  |
| Automation          | Visual rule builder and reusable workflows                |
| User experience     | Highly animated, responsive 3D interface                  |
| Mascot              | Interactive, event-driven 3D companion                    |
| Privacy             | Local processing with no mandatory external services      |
| Performance         | Worker-based processing and adaptive graphics             |

These are proposed capabilities, not claims about an already implemented or benchmarked product.

# **4. Complete supported image formats**

Pixora will support a wide range of traditional, modern, animated, vector and professional image formats.

| Category               | Supported formats                       |
| ---------------------- | --------------------------------------- |
| Traditional images     | JPG, JPEG, PNG, BMP                     |
| Modern images          | WebP, AVIF, JPEG XL                     |
| Animated images        | GIF, APNG, Animated WebP, Animated AVIF |
| Vector graphics        | SVG, SVGZ                               |
| Icons                  | ICO, CUR                                |
| Professional images    | TIFF, TIF, HEIC, HEIF                   |
| High dynamic range     | HDR, EXR                                |
| Photography formats    | DNG, RAW, CR2, NEF, ARW                 |
| Creative assets        | PSD, where directly downloadable        |
| Image archives         | ZIP, CBZ                                |
| Image document exports | PDF                                     |

Pixora will distinguish between three levels of format support:

- **Download support:** Saving the original file without modifications.
- **Preview support:** Displaying the image inside Pixora.
- **Processing support:** Editing, converting or compressing the image.

Every image format that can be legitimately retrieved as a file can potentially be downloaded. However, advanced previewing and editing will depend on available browser decoders and bundled codec libraries.

Unsupported formats must remain downloadable without being automatically converted.

# **5. Complete feature specification**

## **5.1. Universal image discovery engine**

The Pixora Discovery Engine will be the fundamental component responsible for finding visual assets from websites.

It will use multiple independent discovery methods and combine their results into a unified image gallery.

### **HTML image extraction**

- Extract all standard HTML image elements.
- Detect images from `src` and `currentSrc`.
- Parse every candidate inside `srcset`.
- Extract images from responsive `picture` elements.
- Discover alternative image sources.
- Extract linked full-resolution images.
- Detect image maps and associated assets.
- Discover images inside accessible iframe documents.
- Detect images inside open Shadow DOM trees.
- Find hidden and offscreen images.
- Detect image placeholders and their actual sources.
- Extract images referenced by custom HTML data attributes.
- Identify images inside galleries, carousels and slideshows.

### **CSS image extraction**

- CSS background images.
- Multiple layered background images.
- CSS `image-set()` variants.
- CSS mask images.
- Border images.
- List-style images.
- Images used by pseudo-elements.
- CSS custom-property image URLs.
- Images referenced by accessible stylesheets.
- Generated SVG data URLs.

Responsive HTML and CSS can expose multiple versions of the same image, making these important sources for discovering higher-resolution files.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN+2



### **Dynamic image extraction**

- Detect newly inserted image elements.
- Monitor changes to existing image sources.
- Detect images loaded through infinite scrolling.
- Support dynamically rendered React, Vue, Angular and other SPA websites.
- Monitor gallery navigation.
- Detect changes when users switch between product image variants.
- Support lazy-loading frameworks.
- Automatically update scan results without requiring a full rescan.
- Handle single-page application navigation.
- Maintain separate discovery sessions for browser tabs.

### **Website metadata extraction**

Discover images referenced in:

- Open Graph metadata.
- Twitter Card metadata.
- JSON-LD structured data.
- Schema.org image properties.
- Website manifests.
- Embedded JSON state.
- Image preload declarations.
- Article metadata.
- Product image metadata.
- Publicly exposed gallery data.
- Website icons and favicons.

Embedded data must be parsed as data, never executed as arbitrary JavaScript.

### **Network image discovery**

- Observe permitted image-related network requests.
- Detect images requested by JavaScript.
- Discover loaded images that are not represented by HTML elements.
- Identify CDN-delivered image assets.
- Detect image URLs from resource timing entries.
- Associate requests with the correct browser tab and frame.
- Categorize requests by MIME type and resource type.
- Detect dynamically loaded GIFs and animated images.
- Maintain a temporary network discovery timeline.
- Merge network discoveries with DOM discoveries.
- Avoid retaining unnecessary request headers and sensitive information.
- Automatically stop monitoring when the user ends a scan session.

Manifest V3 allows request observation through appropriate permissions, but ordinary extensions cannot use unrestricted blocking network interception.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers+1



### **Special image extraction**

- Base64-encoded images.
- Data URL images.
- Accessible Blob URL images.
- Inline SVG graphics.
- External SVG files.
- Canvas-rendered images where export is permitted.
- WebGL-rendered canvas captures where technically available.
- Website spritesheets.
- Individual sprite regions.
- Images inside accessible image viewers.
- Images embedded in accessible documents when compatible.

Canvas exports must respect browser security. A cross-origin canvas without appropriate authorization may be impossible to export directly.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN



## **5.2. Pixora Original Quality Engine**

This will be the most important technical component of the entire project.

The purpose of the Original Quality Engine is to locate the highest-quality available version of an image instead of downloading whichever thumbnail happens to be displayed on the webpage.

### **Original-source discovery**

- Automatically discover larger image variants.
- Analyze responsive image sources.
- Inspect links surrounding displayed thumbnails.
- Identify explicitly declared original image URLs.
- Search accessible gallery metadata.
- Analyze supported CDN URL structures.
- Recognize thumbnail and preview naming conventions.
- Identify image resizing transformations.
- Detect compression-related URL parameters.
- Discover alternative image formats provided by the website.
- Resolve supported image proxy URLs.
- Verify every proposed higher-quality candidate.
- Preserve source URL provenance.

### **CDN resolution system**

Develop a modular CDN resolver with support for recognized image delivery systems, including:

- Cloudinary.
- Imgix.
- WordPress image CDNs.
- Shopify image delivery.
- Next.js image optimization.
- Cloudflare image resizing.
- Google-hosted image services.
- Supported website-specific CDNs.

Many image delivery services provide multiple resized, compressed or reformatted variants through URL-based transformations. Pixora can use documented transformations and publicly accessible source references to discover better candidates.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://cloudinary.com\&sz=32)

Documentation+1



The resolver must not blindly remove URL parameters, invalidate signed links, bypass access restrictions or treat a failed candidate as an original image.

### **Quality verification engine**

For every discovered variant, Pixora will collect:

- Actual decoded width and height.
- Total megapixels.
- File size.
- File format.
- MIME type.
- Bit depth where available.
- Color profile.
- Transparency support.
- Animation support.
- Frame count.
- Available EXIF metadata.
- Compression characteristics where measurable.
- Image aspect ratio.
- Source domain.
- Discovery method.
- HTTP response status.
- File integrity information.

### **Image quality classifications**

Pixora will classify discovered images into meaningful quality levels.

| Classification    | Meaning                                                               |
| ----------------- | --------------------------------------------------------------------- |
| Verified Original | Reliable source evidence identifies the file as the original asset    |
| Likely Original   | Strong evidence suggests an original or minimally transformed version |
| Highest Available | Best-quality candidate Pixora has successfully discovered             |
| High Resolution   | Large image without sufficient original-source evidence               |
| Optimized         | Image resized or compressed for web delivery                          |
| Preview           | Lower-quality representation                                          |
| Thumbnail         | Small preview asset                                                   |
| Generated Export  | Image created through capture, editing or conversion                  |

### **Quality comparison**

When multiple variants exist, Pixora will allow users to:

- Compare images side by side.
- Use an interactive before-and-after slider.
- Synchronize zoom and pan.
- Inspect image details at 100% scale.
- Compare dimensions and file sizes.
- Compare transparency and color properties.
- Inspect compression artifacts.
- Compare different formats.
- Open the original source.
- Download one or multiple variants.
- View the reason a particular version was recommended.

### **Quality scoring**

Implement a deterministic, non-AI quality scoring system based on measurable properties.

The scoring system will consider resolution, source evidence, image format, transformation history, compression characteristics, animation preservation, metadata completeness and image integrity.

It must recognize that larger dimensions or file size do not necessarily mean better image quality.

### **Original preservation mode**

Original preservation will be enabled by default.

When this mode is active:

- No recompression.
- No resizing.
- No automatic format conversion.
- No EXIF removal.
- No metadata modification.
- No transparency loss.
- No animation flattening.
- No unnecessary image decoding and re-encoding.

The downloaded file must preserve the available original bytes whenever possible.

## **5.3. Advanced scanning modes**

Pixora will provide specialized scanning modes for different use cases.

| Scan mode          | Functionality                                           |
| ------------------ | ------------------------------------------------------- |
| Quick Scan         | Rapidly discover standard webpage images                |
| Deep Scan          | Inspect HTML, CSS, metadata and alternative sources     |
| Original Hunt      | Search for higher-quality variants of discovered images |
| Live Scan          | Continuously detect newly loaded images                 |
| Network Scan       | Observe permitted image-related network activity        |
| Pick Mode          | Select individual visual assets directly on the website |
| Area Scan          | Discover images associated with a selected page region  |
| Auto Scroll Scan   | Load and discover images on infinite-scroll pages       |
| Gallery Scan       | Extract images from accessible galleries and carousels  |
| Multi-Tab Scan     | Scan multiple user-selected tabs                        |
| Link Scan          | Extract images from user-supplied accessible URLs       |
| Folder Scan        | Import supported local image files for processing       |
| Continuous Session | Collect images across user-approved browsing activity   |

### **Scan configuration**

Users will be able to configure maximum scan duration, image discovery limits, minimum dimensions, maximum download sizes, request concurrency, retry behavior, excluded domains, supported formats and scanning depth.

### **Auto Scroll Scan**

The auto-scroll system will include:

- Adjustable scroll speed.
- Configurable waiting time between scrolls.
- Automatic lazy-load detection.
- Maximum scroll count.
- Maximum scan duration.
- Pause, resume and cancel.
- Duplicate detection during scrolling.
- Automatic stop when no new images appear.
- Restoration of the original scroll position where possible.
- Real-time image discovery counter.

### **Multi-tab scanning**

Users can select the current tab, selected tabs, all tabs in the current window, an existing tab group or supported tabs across selected browser windows.

Results will be grouped by website and tab, with optional merging and deduplication across the entire scan session.

## **5.4. Website-specific extraction adapter system**

Pixora will have an extensible website adapter architecture.

The universal extraction engine will work across general websites, while specialized adapters will improve discovery accuracy on particular platforms.

### **Target platform categories**

| Category           | Target integrations                               |
| ------------------ | ------------------------------------------------- |
| Image search       | Google Images, Bing Images                        |
| Stock photography  | Unsplash, Pexels, Pixabay                         |
| Social platforms   | Pinterest, Instagram, Reddit, X, Tumblr, Facebook |
| Creative platforms | Behance, Dribbble, ArtStation, DeviantArt         |
| GIF platforms      | GIPHY, Tenor                                      |
| E-commerce         | Amazon, Flipkart, Shopify stores                  |
| Photography        | Flickr and accessible photography portfolios      |
| Wallpapers         | Popular wallpaper galleries                       |
| Design resources   | Icon, illustration and graphic asset websites     |
| General websites   | Blogs, articles, news websites and portfolios     |

Each adapter may contain specialized image extraction rules, original-source discovery logic, gallery recognition, metadata extraction, variant grouping, filename generation and format detection.

### **Adapter management**

- Enable or disable individual adapters.
- Adapter compatibility status.
- Website-specific configuration.
- Adapter diagnostics.
- Generic extraction fallback.
- Versioned adapter rules.
- Automated regression tests.
- Report incompatible websites.
- Export diagnostic information without sensitive data.

All executable adapter logic will be bundled with the extension. Updates will be distributed through extension releases rather than remotely downloaded executable scripts.

Platform support will remain dependent on accessible content, website changes, user permissions and applicable policies.

## **5.5. Advanced image gallery**

The gallery will serve as the central interface for browsing all discovered images.

It will support several viewing layouts:

- Responsive grid.
- Masonry gallery.
- Compact grid.
- Detailed list.
- Large image cards.
- Fullscreen gallery.
- Filmstrip view.
- Comparison view.
- Grouped gallery.
- Folder-style gallery.
- Optional spatial 3D gallery.

Every image card will contain useful information, including its thumbnail, filename, dimensions, size, format, quality classification, source domain, selection state and available variant count.

### **Image preview functionality**

- Fullscreen image preview.
- Smooth zoom and pan.
- Actual-size viewing.
- Fit to screen.
- Fit to width.
- Fit to height.
- Checkerboard transparency background.
- Light and dark preview backgrounds.
- Animated image playback.
- Keyboard navigation.
- Slideshow mode.
- Image rotation.
- Metadata inspector.
- Original source opening.
- Copy image.
- Copy image URL.
- Download current image.
- Download best-quality variant.
- Add to collection.
- Send to image editor.
- Send to comparison workspace.

High-resolution images should load progressively without blocking the interface.

## **5.6. Professional filtering and sorting system**

Pixora will include an exceptionally detailed filtering system designed for galleries containing thousands of images.

| Filter category  | Available options                                     |
| ---------------- | ----------------------------------------------------- |
| Resolution       | SD, HD, FHD, 2K, QHD, 4K, 5K, 8K, custom              |
| Dimensions       | Minimum and maximum width and height                  |
| Megapixels       | Custom megapixel range                                |
| Aspect ratio     | 1:1, 4:3, 16:9, 9:16, 21:9, custom                    |
| Orientation      | Portrait, landscape, square                           |
| File size        | Minimum and maximum file size                         |
| Format           | Individual or multiple image formats                  |
| Quality          | Original, likely original, highest available, preview |
| Transparency     | Transparent, opaque, unknown                          |
| Animation        | Static or animated                                    |
| Color            | Dominant color, grayscale, color range                |
| Source           | Domain, tab, page or discovery method                 |
| Metadata         | EXIF, ICC profile, available copyright information    |
| Duplicate status | Unique, exact duplicate, similar, variant             |
| Download status  | New, queued, downloaded, failed                       |
| Collection       | Favorites, tags and custom collections                |

### **Advanced sorting**

Sort images by resolution, size, width, height, megapixels, discovery time, page position, filename, quality score, similarity, source website, animation duration and frame count.

### **Smart selection**

- Select all.
- Deselect all.
- Invert selection.
- Range selection using Shift.
- Select all visible images.
- Select matching filtered images.
- Select highest-quality variant from each group.
- Select only unique images.
- Select all animated images.
- Select images above a specified resolution.
- Select all images from a particular domain.
- Select all currently undownloaded images.

### **Advanced search**

Support searches based on filenames, URLs, domains, alt text, titles, metadata, tags and regular expressions.

Users will also be able to save complex filter combinations as reusable presets.

Example search:

`format:png width:>=1920 transparent:true duplicate:false`

This will use a deterministic query parser rather than AI.

## **5.7. Advanced duplicate and similarity detection**

Pixora will use multiple duplicate detection techniques without relying on artificial intelligence.

### **Duplicate detection layers**

| Technique                  | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| Exact URL matching         | Identify repeated image references         |
| Safe URL normalization     | Detect equivalent resource URLs            |
| SHA-256 hashing            | Detect byte-identical files                |
| Average hashing            | Identify basic visual similarity           |
| Difference hashing         | Detect visually similar images             |
| Perceptual hashing         | Identify resized and recompressed variants |
| Color histogram comparison | Compare image color distributions          |
| Aspect ratio comparison    | Identify possible related images           |
| Pixel comparison           | Confirm specific visual matches            |
| Animation frame sampling   | Compare animated image similarities        |

### **Duplicate management**

- Group identical files.
- Group alternate resolutions.
- Detect compressed variants.
- Detect potentially similar images.
- Display adjustable similarity thresholds.
- Compare duplicate groups.
- Automatically select the highest-quality candidate.
- Exclude duplicates from batch downloads.
- Detect previously downloaded images.
- Merge duplicate metadata.
- Manually override incorrect groups.
- Separate images that are incorrectly classified as duplicates.

Visually similar images will never be automatically deleted without user approval.

## **5.8. Professional download manager**

Pixora will have a comprehensive download system rather than relying solely on simple browser download buttons.

### **Core downloading features**

- Single image downloading.
- Batch image downloading.
- Download all discovered images.
- Download selected images.
- Download filtered images.
- Download only original-quality candidates.
- Download every available variant.
- Download multiple collections.
- Download from multiple browser tabs.
- Parallel downloads.
- Configurable concurrency.
- Per-domain concurrency limits.
- Download priority.
- Pause.
- Resume.
- Retry.
- Cancel.
- Reorder queued downloads.
- Remove completed jobs.
- Restart failed downloads.

### **Persistent download queue**

The queue must survive:

- Closing the side panel.
- Closing the dashboard.
- Background service worker termination.
- Browser restarts.
- Temporary network interruptions.
- Extension UI crashes.
- Unexpected processing errors.

Chrome's download API supports monitoring and controlling browser downloads. However, resumability depends on the download state and server behavior.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers+1



### **Advanced transfer handling**

Pixora will use two download paths.

**Native download mode:** Uses the browser's built-in download manager for standard direct image downloads.

**Managed download mode:** Uses extension-controlled requests and temporary storage for hashing, conversion, archive creation, conditional resume and advanced processing.

The managed download engine will include adaptive concurrency, exponential retry delays, timeout handling, bandwidth controls, server rate-limit handling and resumable transfers where supported.

Partial downloads must be validated using resource identifiers such as ETags before being resumed, preventing accidental corruption when the source changes.

### **Download information**

Display:

- Download progress.
- Current transfer speed.
- Average transfer speed.
- Remaining bytes.
- Estimated completion time.
- Completed files.
- Failed files.
- Skipped duplicates.
- Active transfers.
- Queue position.
- Total downloaded size.
- Download destination.
- Error explanation.
- Resume availability.

### **Download integrity**

- Validate image file signatures.
- Compare expected and received file sizes.
- Verify image decoding where supported.
- Detect incomplete files.
- Detect HTML error pages masquerading as images.
- Calculate SHA-256 hashes for managed files.
- Verify trusted source checksums when available.
- Mark corrupted downloads.
- Retry recoverable failures.
- Produce downloadable verification manifests.

## **5.9. Advanced filenames and folder organization**

Pixora will include a powerful template-based naming engine.

Supported naming variables will include:

`{filename}`, `{domain}`, `{page_title}`, `{width}`, `{height}`, `{resolution}`, `{format}`, `{date}`, `{time}`, `{index}`, `{collection}`, `{quality}`, `{hash}`, `{alt_text}` and `{variant}`.

Example naming template:

`{domain}_{resolution}_{index}.{format}`

Example generated filename:

`unsplash_3840x2160_001.jpg`

### **Folder organization**

Users will be able to organize downloads by website, date, collection, image format, resolution, quality classification, browser tab or custom directory template.

Additional features:

- Automatic sequential numbering.
- Leading-zero numbering.
- Prefixes and suffixes.
- Find-and-replace rules.
- Regular expression naming.
- Unicode filename support.
- Filename sanitization.
- Duplicate filename detection.
- Automatic conflict resolution.
- Preserve original filenames.
- Preview final file paths before downloading.

Normal browser downloads will use paths relative to the browser's Downloads directory. Arbitrary filesystem destinations will require an explicit user-selected directory through a supported filesystem interface.

## **5.10. ZIP, CBZ and batch export system**

Pixora will provide advanced archive creation and exporting capabilities.

### **ZIP export**

- Download selected images as a single ZIP.
- Create ZIP files from filtered results.
- Create separate archives by domain or collection.
- Preserve folder hierarchy.
- Configure archive compression.
- Include original filenames.
- Include image metadata.
- Include source URL manifests.
- Include SHA-256 verification files.
- Preview archive contents.
- Show archive generation progress.
- Cancel archive creation.
- Split extremely large collections into manageable archives.

### **CBZ export**

- Convert selected images into comic-book archives.
- Custom image ordering.
- Sequential page numbering.
- Drag-and-drop page arrangement.
- Cover image selection.
- Optional ComicInfo.xml metadata.
- Preserve original image quality.
- Export multiple image groups as individual CBZ files.

### **PDF export**

- Combine selected images into a PDF.
- Custom page ordering.
- Automatic page sizing.
- A4, A3, Letter and custom dimensions.
- Page margins.
- Background customization.
- Fit, fill and original aspect ratio options.
- Image quality controls.
- Preview before exporting.
- Optional page numbering.

### **Additional exports**

- Image URL list as TXT.
- Image metadata as JSON.
- Image metadata as CSV.
- HTML image gallery export.
- Contact sheet export.
- Collection backup.
- Download manifest.
- Duplicate detection report.

## **5.11. Advanced image processing studio**

Pixora Studio will be a dedicated professional image processing environment built directly into the extension.

It will operate entirely locally and will not use AI.

### **Image conversion**

- Convert JPEG to PNG.
- Convert PNG to JPEG.
- Convert WebP to JPEG or PNG.
- Convert compatible images to AVIF.
- Convert compatible images to WebP.
- Convert SVG to raster images.
- Convert BMP and ICO files.
- Convert professional formats using bundled compatible codecs.
- Batch format conversion.
- Preserve transparency where supported.
- Configure JPEG and WebP quality.
- Select lossless modes where available.
- Preserve compatible metadata.
- Preserve animation when both input and output formats support it.

### **Image compression**

- Lossless optimization.
- Lossy compression.
- Target file size.
- Adjustable quality.
- Batch compression.
- Compare original and compressed versions.
- Display percentage of size reduction.
- Preserve image dimensions.
- Optimize PNG encoding.
- Optimize GIF palettes.
- Optimize supported modern image formats.
- Warn about irreversible quality loss.

### **Resize and transform tools**

- Resize by pixels.
- Resize by percentage.
- Maintain aspect ratio.
- Custom aspect ratios.
- Crop.
- Rotate.
- Flip horizontally or vertically.
- Add padding.
- Canvas resizing.
- Fit or fill.
- Lanczos and other traditional resampling algorithms.
- Nearest-neighbor resizing for pixel art.
- Batch image resizing.

Traditional interpolation-based enlargement may be included, but enlarged output must never be represented as recovered original detail.

### **Image adjustment tools**

- Brightness.
- Contrast.
- Saturation.
- Exposure.
- Gamma.
- Hue.
- Temperature.
- Tint.
- Sharpness.
- Gaussian blur.
- Grayscale.
- Sepia.
- Invert colors.
- Threshold.
- Pixelation.
- Vignette.
- Color levels.
- RGB channel adjustment.
- Histogram-based adjustments.

### **Additional editing tools**

- Manual background removal using selections.
- Color-key transparency.
- Chroma key.
- Manual redaction.
- Region blurring.
- Pixelation brush.
- Text annotation.
- Shapes and arrows.
- Borders.
- Watermark addition.
- Grid overlays.
- Custom background colors.
- Image composition.
- Contact sheet generation.

There will be no AI background removal, AI enhancement, AI watermark removal, AI classification, AI upscaling or AI-assisted editing.

### **Non-destructive editing architecture**

Every editing operation will be recorded as a reversible transformation.

Users will have unlimited undo and redo within configured resource limits, transformation history, editable operation parameters, named checkpoints and the ability to restore the original image.

Original image files must remain unchanged unless the user explicitly exports a replacement.

## **5.12. Animated image and GIF studio**

GIFs and other animated image formats will be treated as first-class assets rather than ordinary static images.

### **Animated image inspection**

- Animated GIF playback.
- APNG playback.
- Animated WebP playback.
- Animated AVIF support where decoding is available.
- Play and pause.
- Frame-by-frame navigation.
- Animation timeline.
- Playback speed controls.
- Loop controls.
- Frame count.
- Total animation duration.
- Individual frame delays.
- Frame dimensions.
- Transparent background inspection.

### **GIF editing**

- Trim animation by frame range.
- Remove selected frames.
- Duplicate frames.
- Reorder frames.
- Reverse animation.
- Change animation speed.
- Change individual frame durations.
- Crop entire animation.
- Resize entire animation.
- Rotate and flip frames.
- Change loop count.
- Reduce color palette.
- Optimize frame disposal.
- Optimize repeated regions.
- Batch GIF optimization.

### **Animated image conversion**

- GIF to animated WebP.
- Animated WebP to GIF.
- APNG to GIF.
- GIF to APNG.
- Extract a selected frame.
- Export all frames as PNG or JPEG.
- Combine static images into a GIF.
- Combine static images into APNG.
- Create spritesheets from animation frames.
- Generate animated images from imported frame sequences.

Browser APIs such as ImageDecoder can assist with decoding supported animated image formats, while bundled codecs can provide additional compatibility.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN



Video downloading, audio downloading, video-to-GIF conversion and GIF-to-video conversion will remain outside Pixora's scope.

## **5.13. Image metadata inspector**

Pixora will include a technical inspector for analyzing image properties.

### **Metadata information**

- EXIF.
- IPTC.
- XMP.
- ICC color profile.
- GPS information where present.
- Camera manufacturer.
- Camera model.
- Lens information.
- ISO.
- Aperture.
- Exposure time.
- Focal length.
- Capture date.
- Image orientation.
- Color space.
- Bit depth.
- Copyright information.
- Image dimensions.
- DPI metadata.
- Animation metadata.

### **Metadata management**

- View complete available metadata.
- Copy individual metadata values.
- Export metadata as JSON.
- Export metadata as CSV.
- Remove selected metadata.
- Remove location information.
- Strip metadata for privacy.
- Preserve compatible metadata during conversion.
- Edit supported descriptive metadata fields.
- Inspect metadata differences between variants.

Location metadata must remain private by default and never be transmitted externally without a deliberate user action.

## **5.14. Advanced color and image analysis tools**

Pixora will use mathematical and deterministic image analysis methods.

### **Color analysis**

- Extract dominant colors.
- Generate color palettes.
- Adjustable palette size.
- RGB values.
- HEX values.
- HSL values.
- Color frequency visualization.
- Interactive color picker.
- Copy individual colors.
- Export palettes.
- Generate CSS color variables.
- Export design color tokens.
- Analyze transparency.
- Detect grayscale images.

### **Quality analysis**

- Sharpness estimation.
- Blur detection using traditional mathematical methods.
- Image entropy measurement.
- Compression artifact indicators.
- Brightness distribution.
- Contrast distribution.
- RGB histograms.
- Luminance histograms.
- Transparency coverage.
- Compare image quality measurements.

These measurements will be presented as estimates and objective image properties, not AI judgments about image quality.

## **5.15. Screenshot and visual capture tools**

Pixora Capture will provide image capture functionality integrated with the extraction engine.

### **Capture modes**

- Visible viewport screenshot.
- Selected-area screenshot.
- Full-page screenshot.
- Element screenshot.
- Accessible canvas export.
- Capture selected visual asset.
- Screenshot with optional annotations.

### **Advanced capture handling**

- High-DPI capture where supported.
- Full-page screenshot stitching.
- Sticky-element handling where feasible.
- Preview before saving.
- Crop captured regions.
- Copy screenshot to clipboard.
- Send screenshot to Studio.
- Save screenshots directly into collections.
- Export screenshots as PNG, JPEG or WebP.

Captured screenshots will be clearly identified as generated images, not original source files.

Browser-protected pages and other restricted surfaces may not support capture.

## **5.16. Reverse image search and developer utilities**

Users will have quick access to external reverse image search providers.

- Google Lens.
- Bing Visual Search.
- TinEye.
- Other supported reverse image search services.

External searches must be initiated explicitly because they may share the selected image or its URL with another service.

### **Developer tools**

- Image URL inspector.
- Source provenance viewer.
- Copy direct image URL.
- Copy HTML image tag.
- Copy Markdown image reference.
- Copy CSS background declaration.
- Copy Base64 representation.
- Extract SVG source.
- Download SVG as a file.
- Inspect SVG viewBox and dimensions.
- Inspect responsive image candidates.
- Inspect MIME type.
- Inspect relevant response headers.
- View CDN transformation information.
- Export discovered asset URLs.
- Detect image format mismatches.
- Inspect HTTP caching information.

These features will make Pixora particularly useful for web developers, designers and creative professionals.

## **5.17. Pixora Vault — image library and organization**

Pixora Vault will provide a complete local visual asset library.

### **Library categories**

- All images.
- Recently discovered.
- Recently downloaded.
- Favorites.
- Collections.
- Animated images.
- High-resolution images.
- Screenshots.
- Edited images.
- Download history.
- Archived items.
- Recently removed items.

### **Collection management**

- Create unlimited collections within storage constraints.
- Custom collection names.
- Collection descriptions.
- Collection cover images.
- Custom collection colors.
- Collection icons.
- Nested collections.
- Drag-and-drop organization.
- Multi-select collection management.
- Image tagging.
- Tag merging.
- Favorite tags.
- Searchable metadata.
- Manual ordering.
- Smart collections based on rules.
- Duplicate detection within collections.
- Collection export and import.

### **Download history**

- Download timestamp.
- Source website.
- Source page URL.
- Original image URL.
- Downloaded filename.
- Image dimensions.
- File size.
- Image format.
- Quality classification.
- Download status.
- Associated collection.
- Processing history.

Users will be able to search, filter, clear and export history.

The library will primarily store metadata and thumbnails. Full image files will only be retained inside extension-managed storage when the user explicitly enables offline asset storage or needs temporary processing.

### **Library statistics**

- Total discovered images.
- Total downloaded images.
- Total downloaded data.
- Downloads by website.
- Downloads by file format.
- Downloads by resolution.
- Downloads by day, week and month.
- Most-used collections.
- Duplicate files avoided.
- Storage space saved through optimization.
- Download success rate.
- Original-quality discovery success rate.
- Average downloaded image resolution.

All statistics will be generated locally.

## **5.18. Pixora Automations — visual workflow builder**

Pixora will include a powerful rule-based automation engine without AI.

Users will create workflows through a visual node-based editor.

### **Workflow triggers**

- Manual execution.
- Scan completion.
- Image discovered.
- Download completion.
- Website navigation.
- Approved website visit.
- Scheduled scan.
- Collection updated.
- Image imported.

### **Workflow conditions**

- Domain matches.
- Image width.
- Image height.
- File format.
- File size.
- Aspect ratio.
- Original-quality status.
- Duplicate status.
- Animation status.
- Transparency status.
- Filename pattern.
- URL pattern.
- Collection membership.
- Previously downloaded status.

### **Workflow actions**

- Discover images.
- Resolve highest-quality variants.
- Apply filters.
- Remove duplicates from selection.
- Select matching images.
- Rename images.
- Convert images.
- Resize images.
- Compress images.
- Preserve metadata.
- Strip selected metadata.
- Add images to collections.
- Download images.
- Generate ZIP archives.
- Export metadata.
- Display notifications.

### **Workflow builder features**

- Drag-and-drop nodes.
- Animated connections.
- Conditional branches.
- Multiple actions.
- Configurable node properties.
- Execution preview.
- Dry-run mode.
- Execution history.
- Step-by-step diagnostics.
- Workflow duplication.
- Import and export.
- Reusable templates.
- Validation before execution.
- Manual and scheduled execution.
- Pause and cancel.
- Error handling rules.
- Maximum execution limits.
- Per-domain rate limits.
- User approval for automatic downloads.

### **Example workflow**

A user creates a wallpaper collection workflow that scans an approved website, discovers images above 3840 pixels in width, resolves higher-quality variants, excludes duplicates, preserves original files, renames selected assets and downloads them into a dedicated wallpaper folder.

The workflow can then be saved and executed repeatedly.

Scheduled workflows will operate while the browser is available. Pixora will not claim to run while Chrome or Brave is completely closed.

# **6. Complete advanced UI/UX design specification**

The interface will be one of Pixora's strongest differentiators.

It should resemble a futuristic premium creative application rather than a conventional browser extension with a basic popup.

The design philosophy will combine the clarity of professional creative tools, the refined visual language of modern productivity applications, the depth of spatial interfaces and the playful personality of animated characters.

Design inspiration can be drawn from Linear, Raycast, Arc, Apple visionOS, Figma, modern game interfaces and interactive Three.js experiences, while maintaining an original Pixora identity.

## **6.1. Pixora visual identity**

Pixora's brand should feel futuristic, energetic, creative, premium and highly recognizable.

The primary visual identity will be based on the concept of pixels, light, optical lenses, floating visual layers and digital image fragments.

### **Logo concept**

The Pixora logo will consist of a stylized pixel aperture or layered image symbol.

It should support:

- Static extension toolbar icon.
- Animated application logo.
- 3D floating logo.
- Monochrome version.
- Light and dark versions.
- Small-size icon variants.
- Loading animation.
- Animated completion sequences.

The browser toolbar icon will remain simple and recognizable even at very small sizes. Elaborate 3D branding will primarily appear inside the dashboard.

### **Primary color palette**

| Color           | Hex       | Usage              |
| --------------- | --------- | ------------------ |
| Midnight Black  | `#080910` | Main background    |
| Obsidian        | `#11131D` | Secondary surfaces |
| Deep Slate      | `#1B1E2B` | Cards and panels   |
| Electric Violet | `#8B5CF6` | Primary accent     |
| Hyper Cyan      | `#22D3EE` | Secondary accent   |
| Cosmic Blue     | `#6366F1` | Interactive states |
| Soft Lavender   | `#C4B5FD` | Supporting accents |
| Pearl White     | `#F8FAFC` | Primary text       |
| Emerald         | `#34D399` | Success states     |
| Amber           | `#FBBF24` | Warnings           |
| Coral Red       | `#FB7185` | Errors             |

Gradients, glow and glass effects should emphasize important interactions without making every element visually overwhelming.

### **Typography**

Recommended typography:

- Geist or Inter for the primary interface.
- Space Grotesk for branding and expressive headings.
- JetBrains Mono for technical information.
- Tabular numerals for counters, dimensions and download statistics.

Typography should be clear, readable and consistent, with strong hierarchy and appropriate spacing.

## **6.2. Pixora design system**

The entire application will use a custom design system named **Pixora Spectrum**.

It will define reusable components, animation behavior, accessibility rules, visual hierarchy, color tokens, typography, spacing, shadows, gradients, border radii and responsive layouts.

### **Component system**

Include custom-designed:

- Buttons.
- Icon buttons.
- Floating action buttons.
- Image cards.
- Glass panels.
- Sidebar navigation.
- Tab bars.
- Segmented controls.
- Dropdowns.
- Sliders.
- Range selectors.
- Search fields.
- Command palettes.
- Tooltips.
- Popovers.
- Dialogs.
- Drawers.
- Context menus.
- Progress indicators.
- Download cards.
- Timeline controls.
- Toast notifications.
- Empty states.
- Skeleton loaders.
- Data tables.
- Comparison sliders.
- Color pickers.
- Workflow nodes.

Each component should include polished hover, focus, active, selected, loading, disabled, success and error states.

### **Visual depth**

The interface will use multiple depth levels:

- Background ambient lighting.
- Main application surface.
- Elevated content panels.
- Floating interactive controls.
- Modal overlays.
- Mascot presentation layer.
- Contextual particle effects.

Depth should be created using layered surfaces, perspective, subtle shadows, edge highlights and carefully controlled gradients.

## **6.3. Application interface structure**

Pixora will have five primary interaction surfaces.

| Interface          | Purpose                                   |
| ------------------ | ----------------------------------------- |
| Quick Popup        | Rapid access to essential functions       |
| Browser Side Panel | Primary image discovery and downloading   |
| Full Dashboard     | Complete visual asset management          |
| Website Overlay    | Direct interaction with images            |
| Studio Workspace   | Professional image editing and processing |

All interfaces will share the same design system, database, application state and theme settings.

## **6.4. Advanced quick popup**

The quick popup will provide immediate access to Pixora's most commonly used actions.

Recommended content:

- Animated Pixora logo.
- Compact animated mascot.
- Current website information.
- Detected image count.
- Highest discovered resolution.
- Quick Scan button.
- Deep Scan button.
- Original Hunt button.
- Pick Mode button.
- Open Side Panel.
- Open Dashboard.
- Active download progress.
- Recent download shortcut.
- Settings shortcut.

The popup should use lightweight CSS and SVG animation rather than loading the full 3D rendering engine.

The user should be able to start scanning almost immediately.

## **6.5. Advanced browser side panel**

The side panel will be Pixora's main everyday interface.

Chrome's Side Panel API provides an appropriate extension surface for displaying tools alongside the active webpage.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers



### **Side panel structure**

**Header:** Animated branding, current domain, scan status, permission status, settings, mascot and dashboard expansion button.

**Scan control area:** Quick Scan, Deep Scan, Original Hunt, Live Scan, Network Scan, Pick Mode and additional scanning controls.

**Summary section:** Animated counters displaying image count, selected files, original-quality candidates, duplicates and estimated download size.

**Search and filter section:** Search input, quick filter chips, saved presets, advanced filter drawer and sorting options.

**Gallery section:** Responsive masonry or grid gallery with compact, detailed and spacious viewing modes.

**Bottom action dock:** Selection count, estimated total size, download options, ZIP creation, add to collection and send to Studio.

### **Side panel responsiveness**

The interface should support narrow and wide browser panels.

When available space decreases, labels can collapse into recognizable icons, filter groups can move into drawers, and the mascot can switch from 3D to a lightweight animated version.

The gallery should dynamically adjust between one, two or more columns.

## **6.6. Full dashboard — Pixora Workspace**

The full dashboard will be a dedicated application-like interface running in a browser tab.

### **Main navigation**

- Overview.
- Discover.
- Original Hunt.
- Gallery.
- Compare.
- Downloads.
- Studio.
- GIF Studio.
- Vault.
- Collections.
- Automations.
- History.
- Statistics.
- Settings.

The sidebar should be collapsible and feature animated active-page indicators, tooltips, keyboard shortcuts and customizable navigation density.

### **Dashboard overview**

The dashboard home will contain a visually stunning animated hero scene featuring the Pixora mascot interacting with floating image fragments, optical lenses, holographic frames and translucent pixel structures.

Below the hero section, users will find recent scan sessions, active downloads, recent collections, storage statistics and frequently used actions.

### **Discover workspace**

A professional three-region layout:

- Left region for filters and scanning settings.
- Center region for the image gallery.
- Right region for selected image metadata, preview and quality information.

The user will be able to resize panels, collapse sections and save preferred workspace layouts.

### **Download workspace**

The download manager will resemble a modern professional transfer utility.

Each active job will display a thumbnail, filename, format, dimensions, transfer speed, animated progress bar, remaining time and quick actions.

A global summary will display active transfers, total progress, completed jobs, failed jobs and network activity.

### **Vault workspace**

The asset library will feature large collection cards, cover images, tags, animated transitions, grouped galleries and customizable sorting.

Users should be able to drag images into collections with immediate visual feedback.

## **6.7. Advanced image card design**

Image cards will be a major visual component.

Each card will feature:

- High-quality image thumbnail.
- Soft depth shadows.
- Rounded edges.
- Subtle animated border.
- Resolution label.
- Format label.
- Quality classification.
- Selection control.
- Favorite button.
- Quick download button.
- Variant count.
- Context menu.

### **Card interactions**

When the user hovers over an image:

- The card may slightly elevate.
- A gentle perspective tilt may activate.
- Contextual actions will fade or slide into view.
- The border can illuminate using the active accent color.
- The image may gently scale within its container.
- Animated images may begin preview playback.

Selection will trigger a controlled spring animation, highlighted border and subtle pulse.

Only visible and actively interacted-with cards should animate. Thousands of simultaneous 3D image-card animations would unnecessarily consume GPU resources.

## **6.8. Advanced image preview experience**

The fullscreen preview will be designed as an immersive image viewer.

The background will dim smoothly, with the selected image expanding from its gallery card through a shared-layout transition.

The preview interface will contain:

- Large central image.
- Floating toolbar.
- Zoom percentage.
- Navigation arrows.
- Filmstrip thumbnails.
- Metadata drawer.
- Download actions.
- Quality variant selector.
- Comparison shortcut.
- Background customization.

Optional ambient background colors can be derived locally from the displayed image's color palette.

The viewing area must prioritize accurate image presentation. Decorative effects should never distort the image itself during quality inspection.

## **6.9. Original Hunt interface**

The Original Hunt workspace will visually represent the process of discovering better-quality image sources.

When activated, the interface will display the currently discovered image, available variants, verification status and progress.

The mascot may examine the image through an animated 3D magnifying lens while candidate sources are being evaluated.

### **Quality variant presentation**

Every discovered version will be displayed as an expandable layer or card containing resolution, format, size, source and classification.

Users can see:

- Displayed webpage version.
- Alternative responsive versions.
- CDN variants.
- Directly linked original candidate.
- Highest verified available version.

The selected recommended version will be emphasized through a clear border and supporting explanation.

The interface must distinguish between actual verification progress and decorative animation. It must never indicate that an original has been found when verification is incomplete.

## **6.10. Professional comparison workspace**

The comparison workspace will allow two or more images to be inspected in detail.

Features will include split-screen comparison, draggable comparison slider, synchronized zooming, synchronized panning, image metadata comparison, histogram comparison and file-size comparison.

A difference overlay can highlight measurable pixel differences between appropriately aligned images.

Users will be able to switch between side-by-side, overlay, slider and blink-comparison modes.

Animations will primarily support transitions between comparison modes rather than interfere with image inspection.

## **6.11. Pixora Studio UI/UX**

Pixora Studio will have an interface inspired by professional photo-editing software.

### **Workspace structure**

- Left toolbar containing editing tools.
- Central interactive image canvas.
- Right properties panel.
- Top action bar.
- Bottom status bar.
- Optional editing history panel.

### **Studio interactions**

- Smooth canvas zoom.
- Drag-to-pan.
- Animated tool switching.
- Interactive crop handles.
- Real-time adjustment previews.
- Before-and-after comparison.
- Keyboard shortcuts.
- Undo and redo transitions.
- Animated export dialog.
- Processing progress.
- Original image restoration.
- Customizable workspace panels.

Editing controls must provide immediate feedback while remaining responsive during computationally expensive operations.

### **Batch processing interface**

The batch workspace will allow users to create a processing recipe and apply it to multiple images.

For example, users can choose an output format, quality setting, maximum dimensions, naming template and metadata preference, preview the results and then execute the entire processing job.

## **6.12. GIF Studio UI/UX**

GIF Studio will resemble a compact animation editor.

The interface will feature:

- Central animated image preview.
- Playback controls.
- Horizontal frame timeline.
- Frame thumbnails.
- Individual duration indicators.
- Draggable timeline cursor.
- Frame selection.
- Animation properties.
- Export configuration.

Frame cards will support smooth drag-and-drop reordering, multi-selection and contextual actions.

Users will be able to preview the original animation and modified animation before exporting.

## **6.13. Floating website overlay**

Pixora will provide an optional overlay that appears when the user interacts with an image directly on a webpage.

Available actions:

- Download.
- Download best available quality.
- Preview.
- Copy image.
- Copy image URL.
- Inspect image.
- Add to collection.
- Open in Studio.
- Compare variants.

The overlay will have a compact floating design with a translucent background, animated icons and spring-based transitions.

### **Pick Mode experience**

When Pick Mode is enabled:

- The selected image receives an animated outline.
- A small information panel displays image dimensions and format.
- Clicking adds the image to the current Pixora selection.
- The selection can be immediately downloaded or inspected.
- Escape exits Pick Mode.
- Selected images remain visually highlighted during the active session.

The overlay should be isolated from website styling using an appropriate encapsulation strategy such as Shadow DOM.

It must never permanently alter the website, intercept unrelated interactions or activate on websites without the necessary permission.

# **7. Advanced 3D animation system**

Pixora will implement a dedicated 3D visual system named **Pixora Dimensions**.

This system will be responsible for major decorative 3D experiences, interactive spatial elements, cinematic transitions and mascot rendering.

## **7.1. 3D technology**

The recommended technology stack for the 3D system will include Three.js, React Three Fiber, Drei, GSAP where appropriate, Motion, Blender-created models and locally bundled GLB/GLTF assets.

React Three Fiber supports React-based Three.js scenes and rendering strategies that can reduce unnecessary GPU usage.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://r3f.docs.pmnd.rs\&sz=32)

React Three Fiber+1



## **7.2. 3D visual elements**

- Floating image frames.
- Translucent pixel cubes.
- Animated optical lenses.
- Rotating aperture symbols.
- Holographic interface elements.
- Reflective geometric shapes.
- Layered image planes.
- Orbital particle systems.
- Floating collection representations.
- Animated geometric transitions.
- Three-dimensional brand illustrations.
- Interactive mascot models.

### **3D gallery mode**

An optional spatial gallery will allow users to browse selected images in a visually immersive arrangement.

Potential modes include:

- Rotating image carousel.
- Floating image wall.
- Cover-flow gallery.
- Spatial collection shelves.
- Curved image exhibition.
- Layered image variant stack.

Traditional grid and list layouts will remain the default for efficient browsing.

## **7.3. Environmental effects**

- Subtle bloom.
- Soft dynamic lighting.
- Animated ambient gradients.
- Controlled reflections.
- Depth-of-field effects.
- Smooth camera movements.
- Floating particles.
- Material transitions.
- Lens-inspired refractions.
- Interactive cursor parallax.

Heavy post-processing effects should only be enabled in appropriate graphics modes.

## **7.4. Page transitions**

Every major workspace will feature a consistent transition language.

Examples include image cards expanding into preview panels, galleries transitioning into collection views, panels sliding with spring motion and page elements separating into layers during specific navigational transitions.

The objective is to make navigation feel connected and fluid rather than resembling disconnected webpage reloads.

## **7.5. Loading animations**

Pixora will avoid generic spinning loaders wherever possible.

Different activities will have purpose-specific animations:

- Image scanning: moving optical scan lines.
- Original Hunt: animated focusing lens.
- Downloading: transferring pixel fragments.
- ZIP generation: assembling image layers into an archive.
- Conversion: transformation between format symbols.
- Duplicate detection: overlapping and merging image cards.
- Collection creation: assembling a floating folder.
- Successful completion: short pixel-particle celebration.

Loading animations must remain linked to genuine processing states.

# **8. Fully animated 3D mascot — Pixie**

Pixora will feature its own interactive mascot named **Pixie**.

Pixie will not be an AI assistant. It will be a deterministic, event-driven animated character that reacts to user actions and application states.

## **8.1. Mascot character concept**

Pixie will be a small futuristic floating pixel creature, combining the visual characteristics of a friendly miniature robot, a digital optical lens and an expressive animated companion.

### **Physical appearance**

- Rounded cubic or spherical body.
- Soft metallic or ceramic material.
- Translucent outer shell.
- Large expressive digital eyes.
- Floating pixel fragments around its body.
- Small articulated floating hands.
- Compact antenna or optical sensor.
- Illuminated internal core.
- Violet and cyan accent lighting.
- Small orbital rings.
- Subtle levitation motion.

The character should feel premium, cute, expressive and recognizable without looking childish or distracting.

Its visual identity should remain consistent across the mascot's 3D model, lightweight 2D version, extension icons, onboarding screens and application branding.

## **8.2. Mascot animation architecture**

Pixie will use a finite-state machine with explicit animation states.

Application events will determine which state becomes active.

The mascot system will include:

- Skeletal or procedural animations.
- Facial expression animations.
- Eye movement.
- Blinking.
- Floating idle movement.
- Head tilting.
- Body rotation.
- Spring-based transitions.
- Hand gestures.
- Object interaction animations.
- Particle effects.
- Color-based emotional expressions.
- Animation blending.
- State priorities.
- Cooldowns.
- Randomized idle variations.

A state-machine animation system is appropriate for creating interactive characters that respond to explicit application events. Rive can be considered for the lightweight mascot representation, while Three.js handles the main 3D version.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://rive.app\&sz=32)

rive.app+1



## **8.3. Complete mascot animation states**

| State               | Mascot behavior                                          |
| ------------------- | -------------------------------------------------------- |
| Idle                | Floats gently while occasionally blinking                |
| Greeting            | Waves when the user opens Pixora                         |
| Curious             | Tilts its head while inspecting an image                 |
| Quick Scan          | Activates a miniature scanning lens                      |
| Deep Scan           | Projects animated scanning particles                     |
| Original Hunt       | Examines floating images with a magnifier                |
| Original Found      | Celebrates with a short glowing animation                |
| No Images           | Looks around and displays a helpful suggestion           |
| Image Selected      | Briefly acknowledges the selection                       |
| Bulk Selection      | Collects floating pixel fragments                        |
| Downloading         | Places miniature image frames into a virtual box         |
| Download Paused     | Sits beside the paused transfer                          |
| Download Complete   | Celebrates with a short pixel burst                      |
| Download Failed     | Displays a concerned expression                          |
| Retry               | Activates its scanning tools again                       |
| Offline             | Enters a quiet waiting state                             |
| ZIP Creation        | Stacks images into a miniature archive                   |
| GIF Processing      | Interacts with animated frame strips                     |
| Image Conversion    | Changes the shape of a floating image symbol             |
| Editing             | Holds miniature creative tools                           |
| Duplicate Found     | Compares two floating images                             |
| Collection Created  | Presents a new floating folder                           |
| Workflow Running    | Interacts with animated workflow nodes                   |
| Permission Required | Displays a small lock symbol                             |
| Warning             | Uses a calm, attentive expression                        |
| Error               | Shows a brief concerned expression and points to details |
| Theme Changed       | Changes its accent lighting                              |
| Idle Sleep          | Enters a low-motion resting animation                    |
| Goodbye             | Gives a short wave before closing                        |

## **8.4. Interactive mascot behavior**

Users will be able to interact directly with Pixie.

- Hover to trigger a curious expression.
- Click to initiate a short greeting.
- Double-click to activate a playful animation.
- Rotate the mascot in supported dashboard scenes.
- Interact with specific accessories.
- Drag the mascot within designated interface regions.
- Change its accent colors.
- Change its material appearance.
- Change mascot size.
- Enable or disable ambient animations.
- Hide the mascot completely.
- Switch to a lightweight 2D version.

Pixie can present predefined contextual tooltips and suggestions based on application events.

For example, when a low-resolution image is detected, Pixie can suggest running Original Hunt. When duplicate variants are discovered, it can explain the duplicate-group feature.

No conversational model or AI service will be used.

## **8.5. Mascot customization**

Pixie will support customizable appearances.

Proposed skins:

1. Classic Violet.
2. Neon Cyber.
3. Arctic Frost.
4. Obsidian.
5. Crystal.
6. Ocean.
7. Solar Gold.
8. Retro Pixel.
9. Cosmic.
10. Minimal Monochrome.

Users can customize eye colors, body materials, glow intensity, accessories and particle effects.

All customization will remain local and available without accounts or external purchases.

## **8.6. Mascot animation priority system**

The mascot should not interrupt important user workflows.

Critical application states such as errors and permission issues will have higher priority than idle or playful animations.

Repeated events must be consolidated, preventing dozens of overlapping celebrations during bulk downloading.

When an operation completes, the mascot should transition naturally back to the appropriate idle or active state.

# **9. Advanced animation and motion design system**

Pixora's general motion system will be called **Pixora Flow**.

It will provide consistent animation behavior across all application components.

| Animation type       | Intended behavior                 |
| -------------------- | --------------------------------- |
| Micro-interactions   | Fast, subtle feedback             |
| Button animations    | Gentle scale and spring response  |
| Card interactions    | Elevation, tilt and highlight     |
| Panel transitions    | Smooth sliding and resizing       |
| Modal transitions    | Fade and controlled depth         |
| Gallery transitions  | Shared-layout movement            |
| Progress animations  | Accurate, smooth progress updates |
| Mascot animations    | Blended event-driven transitions  |
| 3D scene transitions | Cinematic but optional            |
| Success animations   | Short, restrained celebration     |

Recommended animation durations are approximately 100–200 ms for micro-interactions, 200–350 ms for normal interface transitions and 400–800 ms for major decorative transitions.

### **Additional visual experiences**

- Animated gradient borders.
- Magnetic button effects in selected areas.
- Cursor-responsive ambient lighting.
- Animated numerical counters.
- Spring-based tab indicators.
- Smooth content expansion.
- Morphing icons.
- Animated selection checkmarks.
- Animated context menus.
- Particle-based success effects.
- Subtle background movement.
- Animated skeleton placeholders.
- Drag-and-drop feedback.
- Smooth reordering.
- Shared-element transitions.

The user must be able to disable elaborate motion without losing any functionality.

# **10. Themes and interface customization**

Pixora will include at least 20 professionally designed themes in v1.0.0.

| No. | Theme           |
| --- | --------------- |
| 1   | Obsidian        |
| 2   | Midnight Violet |
| 3   | Aurora          |
| 4   | Cyberpunk       |
| 5   | Arctic          |
| 6   | Tokyo Night     |
| 7   | Ocean Depth     |
| 8   | Emerald         |
| 9   | Crimson         |
| 10  | Cosmic          |
| 11  | Solar           |
| 12  | Graphite        |
| 13  | AMOLED Black    |
| 14  | Nord            |
| 15  | Sunset          |
| 16  | Frosted Glass   |
| 17  | Lavender        |
| 18  | Pearl Light     |
| 19  | Minimal Light   |
| 20  | Retro Pixel     |

### **Custom theme editor**

Users will be able to customize:

- Primary and secondary accent colors.
- Background colors.
- Card colors.
- Text colors.
- Border colors.
- Gradient styles.
- Glow intensity.
- Glass transparency.
- Background blur.
- Border radius.
- Shadow intensity.
- Typography scale.
- Gallery spacing.
- Interface density.
- Animation intensity.
- Mascot appearance.

Themes can be saved, duplicated, imported, exported and restored to defaults.

Theme changes should update all application surfaces consistently.

# **11. Graphics quality and adaptive performance**

Because Pixora will feature extensive 3D elements, it must include a professional graphics settings system.

| Mode        | Graphics behavior                                                       |
| ----------- | ----------------------------------------------------------------------- |
| Ultra       | Full mascot rendering, advanced lighting, particles and post-processing |
| High        | Rich 3D visuals with moderate effect limits                             |
| Balanced    | Optimized 3D mascot and lightweight effects                             |
| Performance | Simplified materials, fewer particles and limited animations            |
| Eco         | Lightweight 2D mascot and minimal motion                                |
| Automatic   | Dynamically adapts to measured rendering performance                    |

Pixora should prioritize actual image extraction and processing over decorative rendering.

This is especially important for computers with limited RAM or integrated graphics.

### **Graphics optimization**

- Render 3D scenes only when visible.
- Pause animations in inactive tabs.
- Avoid running hidden render loops.
- Use on-demand rendering for static scenes.
- Dynamically reduce device pixel ratio.
- Use compressed textures and models.
- Limit particle counts.
- Reuse geometry and materials.
- Avoid unnecessary real-time shadows.
- Limit active WebGL contexts.
- Dispose unused GPU resources.
- Lazy-load the 3D engine.
- Stop or reduce mascot animation during intensive processing.
- Provide WebGL context-loss recovery.
- Fall back to 2D when necessary.

### **Accessibility**

Pixora will support reduced motion, high-contrast themes, keyboard navigation, visible focus indicators, descriptive tooltips, accessible dialogs, screen reader labels and scalable text.

Motion effects must respect system-level reduced-motion preferences, which can be integrated through Motion's accessibility controls.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://motion.dev\&sz=32)

Motion for React+1



# **12. Command palette and productivity features**

Pixora will include a universal command palette that can be opened through a configurable keyboard shortcut.

The command palette will allow users to search and execute almost any application action.

Example commands include scanning the current webpage, finding original images, downloading selected images, opening Studio, creating a collection, changing themes, disabling the mascot and running a saved workflow.

### **Keyboard shortcuts**

| Action               | Suggested shortcut |
| -------------------- | ------------------ |
| Open command palette | Ctrl + K           |
| Quick Scan           | Ctrl + Shift + S   |
| Deep Scan            | Ctrl + Shift + D   |
| Pick Mode            | Alt + Shift + P    |
| Select all           | Ctrl + A           |
| Search gallery       | Ctrl + F           |
| Download selection   | Ctrl + D           |
| Open preview         | Enter              |
| Close preview        | Escape             |
| Undo                 | Ctrl + Z           |
| Redo                 | Ctrl + Shift + Z   |
| Toggle sidebar       | Ctrl + B           |

Shortcuts must be configurable, avoid conflicts where possible and behave appropriately when the user is typing inside an input field.

Additional productivity features will include right-click context menus, quick actions, recently used commands, favorite actions and saved workspace layouts.

# **13. Onboarding and first-launch experience**

The first-launch experience will introduce Pixora through a short, optional interactive onboarding sequence.

### **Screen 1 — Welcome to Pixora**

A cinematic 3D scene introduces the logo and Pixie.

### **Screen 2 — Discover everything**

An animated demonstration explains how Pixora identifies images and alternative sources.

### **Screen 3 — Original quality**

An interactive comparison explains the difference between a thumbnail and a higher-quality image.

### **Screen 4 — Your personal Studio**

Introduce conversion, editing, GIF processing and batch tools.

### **Screen 5 — Meet Pixie**

Allow the user to choose the mascot appearance, animation intensity and preferred graphics quality.

### **Screen 6 — Personalize Pixora**

Select theme, interface density, default scan mode, download naming preferences and privacy options.

### **Screen 7 — Ready to discover**

Launch the main dashboard or guide the user through a sample scan.

The onboarding sequence must be skippable and replayable from Settings.

# **14. Recommended complete technology stack**

| Component                    | Recommended technology                       |
| ---------------------------- | -------------------------------------------- |
| Extension framework          | WXT                                          |
| Extension architecture       | Manifest V3                                  |
| Frontend framework           | React 19                                     |
| Programming language         | TypeScript, strict mode                      |
| Build system                 | Vite                                         |
| Styling                      | Tailwind CSS v4                              |
| UI primitives                | Radix UI and shadcn/ui                       |
| Icons                        | Lucide React                                 |
| UI animation                 | Motion                                       |
| Advanced animation timelines | GSAP                                         |
| 3D rendering                 | Three.js                                     |
| React 3D integration         | React Three Fiber                            |
| 3D utilities                 | Drei                                         |
| 3D model creation            | Blender                                      |
| 3D assets                    | GLB/GLTF                                     |
| Lightweight mascot           | Rive or optimized SVG animations             |
| Animation state management   | XState or custom finite-state machine        |
| Application state            | Zustand                                      |
| Runtime validation           | Zod                                          |
| Local database               | IndexedDB with Dexie.js                      |
| Temporary file storage       | OPFS where supported                         |
| Settings                     | Chrome Storage API                           |
| Gallery virtualization       | TanStack Virtual                             |
| Drag and drop                | dnd-kit                                      |
| Workflow builder             | React Flow                                   |
| Charts and statistics        | Recharts or lightweight SVG charts           |
| Image processing             | Canvas and OffscreenCanvas                   |
| Advanced codecs              | Locally bundled WebAssembly                  |
| Background computation       | Web Workers                                  |
| Worker communication         | Comlink                                      |
| ZIP and CBZ creation         | fflate or zip.js                             |
| PDF creation                 | pdf-lib                                      |
| Metadata extraction          | ExifReader or exifr                          |
| Cryptographic hashing        | Web Crypto and incremental hashing libraries |
| Duplicate detection          | Custom perceptual hashing algorithms         |
| Animated image decoding      | ImageDecoder and bundled codecs              |
| GIF encoding                 | Compatible bundled GIF encoder               |
| Unit testing                 | Vitest                                       |
| Integration testing          | Vitest and browser fixtures                  |
| End-to-end testing           | Playwright                                   |
| Code quality                 | ESLint and Prettier                          |
| Package manager              | pnpm                                         |
| CI/CD                        | GitHub Actions                               |
| Backend                      | None                                         |
| AI APIs                      | None                                         |
| Hosting                      | Optional project website only                |

WXT provides a purpose-built foundation for browser extension development.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://wxt.dev\&sz=32)

WXT



Part One pins its build and runtime dependencies in `package-lock.json`. The implementation uses npm, custom React UI primitives, Dexie-backed preferences, a procedural Three.js mascot and a CSS fallback. Codec selection belongs to the image-processing milestone. The table above records recommendations for the full release.

# **15. System architecture**

Pixora will use a modular architecture with clear separation between browser integration, discovery, processing, persistence and presentation.

## **15.1. Content scripts**

Responsible for webpage-specific operations.

- HTML and CSS extraction.
- Image discovery.
- Mutation observation.
- Live scanning.
- Pick Mode.
- Image overlays.
- Auto-scroll.
- Gallery detection.
- Accessible frame extraction.
- Website-specific adapter execution.
- Communication with the background service worker.

Content scripts must remain lightweight and must not load the full dashboard, image editor or 3D mascot engine into every visited website.

## **15.2. Background service worker**

Responsible for browser-level orchestration.

- Scan session management.
- Browser event handling.
- Permissions.
- Tab communication.
- Network request observation.
- Download scheduling.
- Native download integration.
- Workflow scheduling.
- Notification dispatch.
- Database coordination.
- Recovery after interruption.
- Background job reconciliation.

Manifest V3 service workers are event-driven and can terminate when inactive. Critical state must therefore be persisted instead of relying on in-memory variables.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers+1



## **15.3. Offscreen document**

Used for appropriate processing tasks that require document-based browser APIs.

Potential responsibilities include DOM parsing, Blob URL management, canvas-related operations and communication with processing workers.

Offscreen documents must only be created when required and closed when their purpose is complete.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers+1



## **15.4. Processing workers**

Dedicated workers will perform computationally expensive tasks.

- Image decoding.
- Image resizing.
- Image compression.
- Format conversion.
- Metadata extraction.
- Perceptual hashing.
- Duplicate analysis.
- Histogram calculation.
- Color palette generation.
- GIF frame processing.
- Archive creation.
- Integrity verification.

## **15.5. Shared application core**

Contains reusable business logic and data models.

The core will provide extraction contracts, quality scoring, filtering, search parsing, naming templates, error models, job state machines, workflow validation and type-safe communication protocols.

## **15.6. UI layer**

The shared React interface system will power the popup, side panel, dashboard, settings, Studio and onboarding screens.

The UI layer should never directly control sensitive background operations without validated communication and authorization.

## **15.7. Persistence layer**

Use IndexedDB for structured data and OPFS for larger temporary files where appropriate.

OPFS provides origin-private file storage but remains subject to browser quota and storage-clearing behavior.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN+1



Storage failures must be handled gracefully with useful warnings and cleanup controls.

# **16. Proposed project directory structure**

```
pixora/
├── entrypoints/
│   ├── background/
│   ├── content/
│   ├── popup/
│   ├── sidepanel/
│   ├── dashboard/
│   ├── options/
│   └── offscreen/
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── gallery/
│   │   ├── downloads/
│   │   ├── inspector/
│   │   ├── studio/
│   │   ├── gif-studio/
│   │   ├── collections/
│   │   └── workflows/
│   │
│   ├── core/
│   │   ├── discovery/
│   │   ├── original-quality/
│   │   ├── scanning/
│   │   ├── adapters/
│   │   ├── network/
│   │   ├── filtering/
│   │   ├── search/
│   │   ├── deduplication/
│   │   ├── downloads/
│   │   ├── verification/
│   │   ├── naming/
│   │   ├── archives/
│   │   ├── processing/
│   │   ├── metadata/
│   │   ├── capture/
│   │   ├── workflows/
│   │   └── permissions/
│   │
│   ├── mascot/
│   │   ├── models/
│   │   ├── animations/
│   │   ├── materials/
│   │   ├── expressions/
│   │   ├── state-machine/
│   │   ├── skins/
│   │   └── fallback/
│   │
│   ├── graphics/
│   │   ├── scenes/
│   │   ├── shaders/
│   │   ├── particles/
│   │   ├── lighting/
│   │   ├── materials/
│   │   └── performance/
│   │
│   ├── design-system/
│   ├── animations/
│   ├── themes/
│   ├── database/
│   ├── workers/
│   ├── messaging/
│   ├── stores/
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   └── config/
│
├── public/
│   ├── icons/
│   ├── fonts/
│   ├── models/
│   ├── textures/
│   └── codecs/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   ├── performance/
│   └── fixtures/
│
├── docs/
├── scripts/
├── wxt.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

# **17. Local database design**

Pixora will use a versioned IndexedDB database with migration support.

| Table               | Purpose                                 |
| ------------------- | --------------------------------------- |
| `assets`            | Discovered image records                |
| `variants`          | Alternative image versions              |
| `sources`           | Image source and provenance information |
| `scanSessions`      | Individual scan operations              |
| `scanResults`       | Images associated with scan sessions    |
| `downloadJobs`      | Persistent download queue               |
| `downloadAttempts`  | Download retry and error history        |
| `downloadHistory`   | Completed download records              |
| `hashes`            | Cryptographic and perceptual hashes     |
| `duplicateGroups`   | Duplicate and variant classifications   |
| `collections`       | User-created collections                |
| `collectionAssets`  | Collection-image relationships          |
| `tags`              | Image tags                              |
| `assetTags`         | Image-tag relationships                 |
| `thumbnails`        | Cached image previews                   |
| `editorProjects`    | Non-destructive editing sessions        |
| `editorOperations`  | Editing transformation history          |
| `processingJobs`    | Image conversion and processing jobs    |
| `workflows`         | Automation definitions                  |
| `workflowRuns`      | Workflow execution history              |
| `filterPresets`     | Saved filter configurations             |
| `namingPresets`     | Custom naming templates                 |
| `sitePreferences`   | Website-specific preferences            |
| `themes`            | Custom themes                           |
| `mascotPreferences` | Mascot configuration                    |
| `statistics`        | Local usage statistics                  |
| `settings`          | Application configuration               |
| `diagnostics`       | Local technical diagnostics             |

The schema must include appropriate indexes for frequent search and filtering operations.

# **18. Security and privacy architecture**

Pixora will be designed as a privacy-first browser extension.

## **18.1. Permission strategy**

The extension will request only the permissions required for its current functionality.

Potential permissions include:

- `activeTab`
- `scripting`
- `storage`
- `downloads`
- `sidePanel`
- `contextMenus`
- `alarms`
- `offscreen`
- `notifications`
- `webRequest`

Broader website access should be requested through optional permissions when the user activates features that require it.

Chrome recommends using optional permissions where practical, and its Web Store policies require minimizing unnecessary access.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers+1



## **18.2. Privacy protections**

- No mandatory account.
- No analytics tracking.
- No advertising.
- No third-party tracking scripts.
- No external image processing.
- No AI APIs.
- No uploading downloaded images.
- No selling user data.
- No unnecessary browsing history collection.
- No permanent logging of authentication headers.
- Local-only collections and statistics.
- User-controlled history retention.
- One-click data clearing.
- Configurable cache retention.
- Private browsing isolation.
- Explicit confirmation before external reverse image searches.

## **18.3. Security protections**

- Strict content security policy.
- No arbitrary remote code execution.
- Validated inter-context messaging.
- Safe URL handling.
- Request destination validation.
- Filename sanitization.
- Path traversal prevention.
- MIME verification.
- Magic-byte validation.
- Malformed file handling.
- Image decompression limits.
- Protection against archive bombs.
- SVG sanitization.
- Safe image preview isolation.
- Worker execution limits.
- Memory usage limits.
- Malicious input validation.
- Safe database migrations.
- Sensitive URL redaction in diagnostics.
- Dependency security scanning.
- Secure update procedures.

Manifest V3 extensions must bundle executable code rather than retrieving arbitrary executable logic remotely.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developer.chrome.com\&sz=32)

Chrome for Developers



## **18.4. Responsible extraction boundaries**

Pixora will only discover and retrieve images that are accessible to the user through permitted browser interactions.

It will not bypass paywalls, DRM, private account restrictions, CAPTCHA systems or other access controls.

Original-quality recovery cannot recreate source data that a website never exposes.

# **19. Performance engineering**

Pixora should be capable of processing large image collections without making the browser unusable.

### **Major optimization strategies**

- Virtualized image galleries.
- Lazy thumbnail loading.
- Incremental scan results.
- Batched database writes.
- Indexed database queries.
- Streaming data processing.
- Bounded worker pools.
- Adaptive download concurrency.
- Image decoding limits.
- Thumbnail caching.
- LRU cache eviction.
- Incremental hashing.
- Background processing.
- Debounced filters.
- Optimized React subscriptions.
- Chunked processing operations.
- Lazy-loaded editor modules.
- Lazy-loaded codecs.
- Lazy-loaded 3D assets.
- Automatic memory cleanup.
- File-backed temporary storage.
- Cooperative cancellation.
- AbortController-based request cancellation.

### **Proposed performance targets**

These are development targets, not existing measured results.

| Metric                       | Target                                           |
| ---------------------------- | ------------------------------------------------ |
| Quick popup opening          | Under 250 ms on reference hardware               |
| First scan results           | Under 500 ms for ordinary pages                  |
| Standard interface animation | Up to 60 FPS                                     |
| Large gallery                | 10,000+ metadata records                         |
| Stress-test gallery          | 50,000+ metadata records                         |
| Typical filter response      | Under 100 ms on reference hardware               |
| Download concurrency         | Configurable, default 4                          |
| High-resolution images       | Support 4K, 8K and larger within resource limits |
| Browser restart recovery     | Recover persisted eligible jobs                  |
| Idle GPU usage               | Minimal when decorative scenes are inactive      |
| Image processing             | Non-blocking UI through dedicated workers        |

Actual performance will depend on hardware, image sizes, website structure and available memory.

# **20. Complete settings system**

The Settings workspace will contain dedicated sections for General, Appearance, Graphics, Mascot, Scanning, Original Quality, Website Adapters, Downloads, Filenames, Image Processing, GIF Processing, Vault, Automations, Notifications, Keyboard Shortcuts, Privacy, Storage, Permissions and Advanced Diagnostics.

### **Storage management**

- View total storage usage.
- View thumbnail cache usage.
- View temporary processing files.
- View offline image storage.
- Configure storage limits.
- Automatically clear expired temporary files.
- Clear thumbnail cache.
- Clear download history.
- Remove unused processing projects.
- Export database backup.
- Import database backup.
- Reset individual settings.
- Factory reset the extension.

### **Backup and restore**

Pixora will support versioned local backups containing settings, collections, tags, workflows, custom themes and other supported metadata.

Image bytes may be included in explicitly selected archive backups.

No automatic cloud synchronization is required for v1.0.0.

# **21. Pixora v1.0.0 — Five-part development roadmap**

Development follows five internal milestones. Parts One and Two are implemented. Part Three is the next milestone.

Every part will build on the previous part, and all five must be completed before the first public v1.0.0 release.

| Part   | Name                                 | Main objective                                     |
| ------ | ------------------------------------ | -------------------------------------------------- |
| Part 1 | Foundation & Visual Experience       | Completed and verified in Chrome and Brave         |
| Part 2 | Discovery & Original Quality         | Build the complete image extraction engine         |
| Part 3 | Downloading & Asset Management       | Build downloading, galleries, duplicates and Vault |
| Part 4 | Processing Studio & Visual Utilities | Build editing, conversion, GIF and capture tools   |
| Part 5 | Automation & Production Engineering  | Build workflows, complete optimization and release |

# **PART 1 — Foundation, Advanced UI/UX & Pixie Mascot**

**Completed and verified on 7 December 2026.** The unpacked extension and ZIP run in Chrome and Brave. Installation, workspace setup, personalization and the active-page summary work end to end. The following sections describe the packaged milestone.

## **Part 1.1 — Project foundation**

Pixora builds as a WXT Manifest V3 extension using React 19, strict TypeScript, Vite and Tailwind CSS. npm and the lockfile pin dependencies. The project includes a development session, a standalone UI preview, production builds, ZIP packaging, ESLint, Prettier, Vitest, Playwright and a GitHub Actions workflow.

## **Part 1.2 — Extension architecture**

- The toolbar popup opens the native side panel or the dashboard. **Read page summary** asks the service worker to inject a small script into the active HTTP(S) tab. It returns the hostname, up to 180 characters of the page title and the number of HTML image elements. The summary clears when the active page changes.
- The worker checks the message sender and validates the request before dispatch. A toolbar gesture grants temporary access. Settings can request and revoke persistent access to an individual site.
- Dexie manages the local IndexedDB database. Schema version 2 migrates earlier preferences and adds workspace activity. Transactional updates and live queries keep open surfaces in sync. History retains the latest 100 activity entries.
- An on-demand diagnostic checks the service worker, database and offscreen DOM parser. Concurrent checks share one operation, and the worker closes the offscreen document when it finishes.

## **Part 1.3 — Pixora Spectrum design system**

The shared interface uses a custom aperture logo, four toolbar icon sizes, bundled Space Grotesk typography and the Vesper landscape. Color, spacing, shape and motion settings apply across surfaces. Buttons, image cards, menus, dialogs, notifications, focus indicators, loading states and empty states share the same visual system.

## **Part 1.4 — Complete application UI shell**

The dashboard has 14 navigable views, a collapsible sidebar, mobile navigation and a searchable command palette. Four views show live Part One behavior. Overview provides workspace shortcuts, themes and recent activity. Settings controls preferences and permissions. History lists workspace changes. Statistics reads local database counts and storage usage.

| Workspace previews available in Part One | Milestone for the working tools |
| --- | --- |
| Discover, Original Hunt, Compare | Part Two adds image discovery, source evidence and variant inspection. |
| Gallery, Downloads, Vault, Collections | Part Three adds gallery management, downloads and asset organization. |
| Studio, GIF Studio | Part Four adds image editing and animated-image processing. |
| Automations | Part Five adds workflow execution. |

These views identify the planned milestone and disable the corresponding actions. The popup and side panel already support the active-page summary described in Part 1.2.

## **Part 1.5 — Pixora Dimensions 3D system**

The dashboard loads a Three.js and React Three Fiber scene with camera movement, lit materials, floating image frames, orbital rings and optional particles. Six graphics profiles control rendering cost. Automatic adjusts resolution to measured frame rate. The popup, side panel, Eco profile and reduced-motion setting use the lightweight character. The 3D scene releases resources when hidden and offers a retry after WebGL context loss.

## **Part 1.6 — Pixie mascot**

Pixie is an original procedural character with an articulated head and hands, blinking eyes and a floating idle pose. Hovering prompts curiosity, clicking greets, double-clicking triggers play and dragging rotates the 3D model. A prioritized state machine handles gestures, sleep, theme changes, permission prompts and errors. Users can choose among ten skins and adjust eye color, material, antenna, size and visibility.

## **Part 1.7 — Themes and personalization**

Twenty built-in palettes support preview and application across the workspace. The custom theme editor saves local presets and supports versioned JSON import and export. Users can change accents, surfaces, text, borders, glow, density, typeface, text scale, spacing and motion. Preferences persist across sessions and update other open extension surfaces.

## **Part 1.8 — Onboarding and accessibility**

Installation opens a skippable seven-step tour with Pixie, a comparison slider using a bundled image, initial preferences and an explanation of site access. Settings can replay the tour. Keyboard users can search commands, navigate with the arrow keys, choose an action with Enter and dismiss dialogs with Escape. The interface supports high contrast, visible focus, screen-reader labels, scalable text and the device’s reduced-motion preference.

### **Part 1 completion criteria**

The installed-extension suite passed in isolated Chrome and Brave profiles on Windows. It exercised installation, onboarding, all 14 dashboard routes, theme import/export and persistence, toolbar access on a two-image test page, native side-panel opening, offscreen cleanup and WebGL recovery. Responsive checks covered a 290 px side panel and a 375 px dashboard. Strict TypeScript checking, linting and all nine foundation tests passed. All 30 files in the packaged ZIP matched the unpacked build byte for byte.

Deferring the dashboard home, database and validation code reduced the initial UI script from about 386 kB to 225 kB uncompressed. Across five popup navigations per browser, median time to UI mount was **221 ms in Chrome** (82–2,218 ms) and **246 ms in Brave** (65–592 ms). These measurements cover initial navigation and repeated loads in the test profiles. Toolbar dispatch time and physical GPU frame rates were outside the measurement.

The development record lists the implementation files and packaged outputs. The README covers installation and reproducing the checks. [Part One development record](project%20development%20process.md) · [Installation and verification](README.md)

**Estimated difficulty: 8.8/10.**

# **PART 2 — Universal Discovery Engine & Original Quality Recovery**

**Primary objective:** Build Pixora's core technical differentiator: discovering images and locating the highest available original-quality sources.

**Delivered in this build.** All twelve modes below are available from the extension. Discover stores results per session, tab and source page. Original Hunt ranks successfully decoded candidates and exposes the evidence for each recommendation. Compare provides side-by-side views, a slider and synchronized zoom. The overlay supports direct selection and original checks. Network Scan uses optional observation and site grants. Continuous sessions follow same-origin navigation and stop at the configured duration or when the user ends collection.

Platform rules and CDN resolvers are bundled with the extension. Their compatibility tests use fixtures. An inaccessible frame, an unreadable stylesheet or an image host that declines a candidate limits the evidence available on that page.

## **Part 2.1 — Universal HTML extraction**

- Standard image elements.
- Responsive images.
- `srcset` parsing.
- Picture elements.
- Lazy-loaded image attributes.
- Hidden images.
- Linked full-resolution images.
- Accessible iframe extraction.
- Open Shadow DOM extraction.
- Image galleries.
- Carousel detection.

## **Part 2.2 — CSS and metadata extraction**

- CSS backgrounds.
- CSS image sets.
- Masks.
- Pseudo-element images.
- Accessible stylesheet parsing.
- Open Graph metadata.
- JSON-LD.
- Embedded structured data.
- Manifest icons.
- Preloaded images.
- Website-specific metadata.

## **Part 2.3 — Dynamic discovery**

- MutationObserver integration.
- SPA navigation detection.
- Incremental scanning.
- Live image updates.
- Lazy-load tracking.
- Gallery navigation detection.
- Scan cancellation.
- Session management.

## **Part 2.4 — Network discovery**

- User-approved network monitoring.
- Image request filtering.
- Request-to-tab association.
- Resource timing extraction.
- MIME classification.
- Network result deduplication.
- Temporary request lifecycle.
- Permission-aware monitoring.

## **Part 2.5 — Original Quality Engine**

- Source candidate generation.
- Responsive variant analysis.
- Original URL discovery.
- CDN resolver architecture.
- Candidate verification.
- Safe transformation analysis.
- Actual image dimension verification.
- Quality classification.
- Quality scoring.
- Source provenance.
- Original-quality recommendation.
- Variant comparison.
- Original preservation controls.

## **Part 2.6 — Complete scanning modes**

- Quick Scan.
- Deep Scan.
- Original Hunt.
- Live Scan.
- Network Scan.
- Pick Mode.
- Area Scan.
- Auto Scroll Scan.
- Gallery Scan.
- Multi-Tab Scan.
- Link Scan.
- Continuous sessions.

## **Part 2.7 — Website-specific adapter engine**

- Adapter contracts.
- Generic fallback.
- Target platform integrations.
- CDN adapters.
- Website-specific naming.
- Gallery-specific discovery.
- Adapter configuration.
- Compatibility diagnostics.
- Adapter regression fixtures.

## **Part 2.8 — Website overlay**

- Floating image actions.
- Image hover detection.
- Animated selection outlines.
- Pick Mode interactions.
- Image information tooltip.
- Context menu integration.
- Original-quality shortcut.
- Overlay settings.
- Shadow DOM style isolation.

## **Part 2.9 — Discovery interface integration**

- Scan results gallery.
- Animated scan progress.
- Discovery counters.
- Original Hunt progress.
- Quality classification display.
- Source inspector.
- Variant grouping.
- Mascot scan states.
- Permission and error states.

### **Part 2 completion criteria**

Part 2 is complete when Pixora can discover multiple image source types, support the full scanning system, reliably identify accessible higher-quality candidates, explain source evidence, provide website-specific extraction and allow direct image selection on webpages.

**Estimated difficulty: 9.7/10.**

# **PART 3 — Professional Download Manager, Gallery, Deduplication & Vault**

**Primary objective:** Transform discovered images into a complete, persistent downloading and visual asset management experience.

## **Part 3.1 — Advanced gallery**

- Masonry gallery.
- Responsive grid.
- Detailed list.
- Compact and spacious views.
- Virtualized rendering.
- Progressive thumbnails.
- Fullscreen preview.
- Animated image cards.
- Multi-selection.
- Drag-and-drop organization.
- Spatial gallery mode.

## **Part 3.2 — Filtering and search**

- Complete filter system.
- Resolution filtering.
- Format filtering.
- Size filtering.
- Orientation filtering.
- Quality filtering.
- Animation filtering.
- Transparency filtering.
- Domain filtering.
- Metadata filtering.
- Search expression parser.
- Saved filter presets.
- Smart selection.
- Advanced sorting.

## **Part 3.3 — Duplicate detection**

- Exact URL matching.
- URL normalization.
- SHA-256 hashing.
- Average hashing.
- Difference hashing.
- Perceptual hashing.
- Histogram comparison.
- Variant grouping.
- Similarity thresholds.
- Duplicate inspection.
- Highest-quality selection.
- Previously downloaded detection.

## **Part 3.4 — Download engine**

- Native downloads.
- Managed downloads.
- Batch downloading.
- Parallel downloading.
- Persistent queue.
- Pause and resume.
- Retry and cancel.
- Priority controls.
- Reordering.
- Concurrency limits.
- Rate-limit handling.
- Transfer speed tracking.
- Progress tracking.
- Error recovery.
- Browser restart reconciliation.
- Conditional range resume.
- File signature verification.
- Integrity hashing.

## **Part 3.5 — File naming and organization**

- Naming template parser.
- Naming presets.
- Sequential numbering.
- Filename preview.
- Folder templates.
- Conflict resolution.
- Filename sanitization.
- Relative destination management.
- User-authorized directory selection where supported.

## **Part 3.6 — Archives and batch exports**

- ZIP exports.
- Streaming archive creation where feasible.
- Split archives.
- CBZ generation.
- ComicInfo.xml.
- Image ordering.
- Source manifests.
- Integrity manifests.
- Metadata exports.
- Contact sheets.

## **Part 3.7 — Pixora Vault**

- Collection management.
- Nested collections.
- Favorites.
- Tags.
- Smart collections.
- Recently downloaded.
- Searchable asset records.
- Collection import and export.
- Offline storage options.
- Library cache.
- Storage cleanup.
- Recently removed items.

## **Part 3.8 — Download history and statistics**

- Persistent download history.
- Search and filtering.
- Download success metrics.
- Website statistics.
- Format statistics.
- Resolution statistics.
- Storage savings.
- Duplicate avoidance statistics.
- Date-based charts.
- History export.

## **Part 3.9 — UI and mascot integration**

- Complete download workspace.
- Advanced download progress animations.
- Interactive gallery.
- Collection creation animations.
- Download-related mascot states.
- Duplicate detection mascot states.
- Archive creation animations.
- Completion notifications.

### **Part 3 completion criteria**

Part 3 is complete when users can scan large image collections, filter and compare results, remove duplicate selections, download files through a persistent queue, generate archives, organize images in Vault and recover eligible interrupted jobs.

**Estimated difficulty: 9.4/10.**

# **PART 4 — Pixora Studio, GIF Studio & Advanced Visual Utilities**

**Primary objective:** Turn Pixora into a comprehensive local image processing application.

## **Part 4.1 — Image processing architecture**

- Worker processing framework.
- Image decoder registry.
- Image encoder registry.
- Format capability detection.
- Bundled WebAssembly codecs.
- Temporary file management.
- Processing queue.
- Memory limits.
- Cancellation.
- Processing progress.
- Error recovery.

## **Part 4.2 — Image conversion and optimization**

- JPEG conversion.
- PNG conversion.
- WebP conversion.
- AVIF conversion.
- Compatible professional format decoding.
- SVG rasterization.
- Compression controls.
- Lossless optimization.
- Target file size.
- Batch conversion.
- Batch compression.
- Metadata preservation.
- Transparency preservation.
- Conversion previews.

## **Part 4.3 — Non-destructive image editor**

- Crop.
- Resize.
- Rotate.
- Flip.
- Canvas resizing.
- Padding.
- Brightness.
- Contrast.
- Saturation.
- Exposure.
- Gamma.
- Hue.
- Color adjustments.
- Sharpening.
- Blur.
- Pixelation.
- Filters.
- Text annotation.
- Manual redaction.
- Color-key transparency.
- Manual background editing.
- Watermark addition.
- Undo and redo.
- Editable operation history.
- Original image preservation.

## **Part 4.4 — GIF Studio**

- Animated image decoding.
- Timeline interface.
- Frame navigation.
- Frame extraction.
- Frame reordering.
- Frame duplication.
- Frame deletion.
- Animation trimming.
- Playback speed.
- Loop settings.
- Frame duration settings.
- Animated resizing.
- Animated cropping.
- GIF optimization.
- Animated image conversion.
- Static image sequence animation.
- Spritesheet generation.

## **Part 4.5 — Metadata and image analysis**

- EXIF inspection.
- IPTC inspection.
- XMP inspection.
- ICC inspection.
- Metadata stripping.
- GPS removal.
- Compatible metadata editing.
- Histogram viewer.
- Blur measurement.
- Sharpness measurement.
- Color palette extraction.
- Interactive color picker.
- Technical image properties.
- Compression comparison.

## **Part 4.6 — Capture tools**

- Visible viewport capture.
- Selected-area capture.
- Full-page capture.
- Element capture.
- Accessible canvas export.
- Screenshot preview.
- Screenshot annotation.
- Screenshot conversion.
- Send captures to Studio.
- Save captures to Vault.

## **Part 4.7 — Developer utilities**

- URL inspector.
- Source provenance viewer.
- Copy HTML tags.
- Copy Markdown image syntax.
- Copy CSS background syntax.
- Base64 utilities.
- SVG inspector.
- Reverse image search.
- Responsive source inspector.
- CDN information.
- Relevant response information.

## **Part 4.8 — Document and creative exports**

- Image-to-PDF.
- Custom PDF page sizes.
- Image ordering.
- Contact sheets.
- HTML galleries.
- Metadata manifests.
- Color palette exports.
- CSS color variables.
- Batch export recipes.

## **Part 4.9 — Professional Studio experience**

- Finalize editor workspace.
- Implement interactive editing canvas.
- Implement before-and-after viewer.
- Implement batch processing workspace.
- Finalize GIF timeline.
- Integrate processing progress.
- Implement Studio-specific animations.
- Connect processing mascot states.

### **Part 4 completion criteria**

Part 4 is complete when Pixora supports reliable local image editing, batch conversion, compression, animated image processing, metadata inspection, screenshots and creative exports without requiring AI or an external processing backend.

**Estimated difficulty: 9.6/10.**

# **PART 5 — Automation, Advanced Integration, Security, Performance & Production Release**

**Primary objective:** Complete every remaining feature, integrate the entire product, improve reliability and prepare Pixora v1.0.0 for publication.

## **Part 5.1 — Visual automation engine**

- Workflow data model.
- Workflow validator.
- Trigger system.
- Condition system.
- Action system.
- Visual node editor.
- Conditional branches.
- Execution engine.
- Sequential processing.
- Controlled parallel processing.
- Workflow variables.
- Dry-run preview.
- Execution history.
- Error handling.
- Workflow cancellation.
- Workflow import and export.
- Reusable workflow templates.

## **Part 5.2 — Scheduling and monitoring**

- Scheduled scan management.
- Approved website monitoring.
- New image detection.
- Download triggers.
- Collection triggers.
- Browser startup reconciliation.
- Missed execution handling.
- Rate limits.
- Maximum execution limits.
- Notification preferences.
- Explicit automatic-download consent.

## **Part 5.3 — Complete application integration**

- Connect every functional workspace.
- Remove all development placeholders.
- Connect command palette actions.
- Connect keyboard shortcuts.
- Connect context menus.
- Complete settings pages.
- Complete theme editor.
- Complete backup and restore.
- Connect all mascot states.
- Synchronize application events.
- Finalize notification system.
- Finalize user onboarding.
- Complete help and troubleshooting content.

## **Part 5.4 — Advanced security**

- Permission audit.
- Content security policy audit.
- Message validation audit.
- SVG security.
- File format validation.
- Unsafe URL prevention.
- Filename sanitization.
- Archive security.
- Worker resource limits.
- Sensitive diagnostic redaction.
- Network monitoring privacy.
- Dependency auditing.
- Remote-code compliance review.
- Private browsing isolation.
- Database migration safety.

## **Part 5.5 — Performance optimization**

- Gallery virtualization tuning.
- Database index optimization.
- Thumbnail cache optimization.
- Worker concurrency tuning.
- Download engine optimization.
- Large image processing tests.
- Memory leak detection.
- 3D asset compression.
- Shader optimization.
- Mascot rendering optimization.
- GPU context management.
- Animation throttling.
- Automatic graphics adaptation.
- Long-running session testing.
- Storage quota handling.
- Startup optimization.
- Production bundle optimization.

## **Part 5.6 — Comprehensive testing**

### **Unit tests**

Test image extraction, URL parsing, quality classification, duplicate algorithms, naming templates, file signatures, filter logic, metadata parsing, workflow validation, state machines and database migrations.

### **Integration tests**

Test discovery-to-download, original-quality recovery, download-to-Vault, editor-to-export, GIF-to-animation export, workflow-to-download, permission handling, database persistence and interrupted job recovery.

### **End-to-end tests**

Test realistic user journeys across Chrome and Brave, including installation, onboarding, scanning, downloading, ZIP creation, image editing, collection management, workflows and settings restoration.

### **Website compatibility testing**

Use controlled test fixtures and permitted websites representing responsive images, CSS backgrounds, dynamic pages, infinite scrolling, accessible galleries, signed URLs, large images, animated formats and malformed resources.

### **Security testing**

Test malformed SVG files, unsafe URLs, invalid extension messages, oversized image files, archive bombs, suspicious metadata, filename traversal, interrupted downloads and storage exhaustion.

### **Performance testing**

- Large galleries.
- Thousands of discovered images.
- Concurrent downloads.
- High-resolution image editing.
- Large animated images.
- Large ZIP creation.
- Long-running scanning sessions.
- Low-memory systems.
- Integrated graphics hardware.
- Browser restart recovery.

## **Part 5.7 — Production documentation**

- Complete README.
- Installation guide.
- Feature documentation.
- Architecture documentation.
- Development guide.
- Website adapter guide.
- User guide.
- Keyboard shortcut reference.
- Privacy policy.
- Permission explanations.
- Troubleshooting guide.
- Security policy.
- Third-party license notices.
- Changelog.
- Contribution guidelines.

## **Part 5.8 — Chrome Web Store release**

- Final Manifest V3 review.
- Production extension icons.
- Store screenshots.
- Promotional artwork.
- Store description.
- Permission justifications.
- Privacy disclosures.
- Single-purpose declaration.
- Production extension ZIP.
- Dependency license review.
- Version number verification.
- Chrome installation verification.
- Brave installation verification.
- Submission preparation.

## **Part 5.9 — Pixora official website**

An official project website will showcase Pixora and its features.

The website should include a cinematic 3D hero scene, interactive Pixie mascot, animated feature demonstrations, original-quality comparison experience, image downloader feature showcase, Studio previews, privacy information, browser installation instructions, documentation, FAQ, changelog and extension installation links.

The website may be deployed as a static application without introducing any backend dependency into the extension.

### **Part 5 completion criteria**

Part 5 is complete when every planned feature is implemented, the entire application is integrated, security and privacy requirements are satisfied, automated tests pass, performance targets are evaluated, browser compatibility is verified and the release package is ready for Chrome Web Store submission.

**Estimated difficulty: 9.5/10.**

# **22. Final v1.0.0 release requirements**

Pixora v1.0.0 should only be considered complete when the following major systems are functional:

- Universal image discovery.
- Original-quality recovery.
- All planned scanning modes.
- Website-specific adapters.
- Advanced image gallery.
- Filtering and search.
- Duplicate and variant detection.
- Persistent download manager.
- Filename and folder organization.
- ZIP, CBZ and PDF export.
- Local image processing.
- Non-destructive editing.
- Animated image and GIF Studio.
- Metadata inspection.
- Image analysis tools.
- Screenshot capture.
- Developer utilities.
- Collections and Vault.
- Download history.
- Statistics.
- Visual workflow automation.
- Scheduled browser-available operations.
- Complete settings.
- Twenty themes and custom theme editor.
- Adaptive 3D graphics system.
- Fully animated Pixie mascot.
- Advanced UI transitions.
- Accessibility controls.
- Backup and restore.
- Privacy and security protections.
- Chrome and Brave compatibility.
- Production documentation.
- Comprehensive testing.
- Chrome Web Store release package.
- Official project website.

There will be no artificial intelligence, video downloading, audio downloading, mandatory backend, mandatory account or mandatory subscription in the defined project scope.

# **23. Estimated project scale and evaluation**

Given the complete specification, Pixora would be a very large and technically sophisticated browser extension.

| Project metric          | Estimated scope |
| ----------------------- | --------------- |
| Release version         | v1.0.0          |
| Development parts       | 5               |
| Major feature systems   | 20+             |
| Individual features     | 250+            |
| Application workspaces  | 14+             |
| Scanning modes          | 13              |
| Themes                  | 20+             |
| Mascot animation states | 29+             |
| Graphics modes          | 6               |
| Database entities       | 25+             |
| Backend requirement     | None            |
| AI dependency           | None            |

### **Difficulty ranking**

| Development part                          | Estimated difficulty |
| ----------------------------------------- | -------------------- |
| Part 1 — Foundation and visual experience | 8.8/10               |
| Part 2 — Discovery and original quality   | 9.7/10               |
| Part 3 — Downloads and asset management   | 9.4/10               |
| Part 4 — Studio and visual utilities      | 9.6/10               |
| Part 5 — Automation and production        | 9.5/10               |

### **Overall project assessment**

| Category              | Estimated rating |
| --------------------- | ---------------- |
| Technical complexity  | 9.6/10           |
| UI/UX potential       | 9.9/10           |
| Portfolio value       | 9.8/10           |
| Real-world usefulness | 9.7/10           |
| Feature completeness  | 9.8/10           |
| Product potential     | 9.5/10           |
| Overall potential     | **9.7/10**       |

These ratings and feature counts are planning estimates, not measured results. The mascot name, visual identity, theme names, exact technology choices and architecture details are recommendations selected for this specification.

The most challenging aspects will be maintaining website adapter compatibility, verifying original-quality candidates, supporting advanced image codecs, recovering interrupted processing jobs and balancing elaborate 3D graphics with browser performance. Chrome Web Store approval and universal website compatibility cannot be guaranteed.

# **24. Planned full-release project description**

The description below sets out the intended experience after all five milestones. The installed Part One build is documented in Section 21.

**Pixora is a next-generation, privacy-first, original-quality image downloading and visual asset management extension for Chrome and Brave, designed to deliver a complete professional image discovery, extraction, downloading, editing, conversion, organization and automation experience directly inside the browser.**

Powered by a sophisticated multi-layer image discovery engine, Pixora identifies accessible visual assets across HTML, CSS, responsive image sources, dynamic websites, galleries, structured metadata and permitted network requests. Its advanced Original Quality Engine discovers, verifies and compares alternative image versions to help users retrieve the highest genuinely available quality while preserving original image bytes, metadata, transparency and animation.

Pixora incorporates a professional download manager with persistent queues, parallel transfers, batch downloading, conditional resume, integrity verification, custom naming templates and archive exports. Its advanced gallery provides powerful filtering, visual comparisons, duplicate detection, responsive layouts and detailed image inspection.

Through Pixora Studio and GIF Studio, users can edit, resize, crop, compress, convert, optimize and process images and animated image formats entirely on their own devices. Pixora Vault provides a searchable visual asset library with collections, favorites, tags, download history and locally generated statistics.

Its visual automation system allows users to construct sophisticated rule-based image discovery, processing, organization and downloading workflows without writing code.

The entire application is presented through a highly modern, visually stunning and extensively animated interface featuring immersive 3D environments, interactive image cards, spatial gallery experiences, cinematic transitions, dynamic visual effects, customizable themes and Pixie — an expressive, fully animated, customizable 3D mascot that reacts to application events.

Built using Manifest V3, TypeScript, React, WXT, Three.js, React Three Fiber, Web Workers, WebAssembly and IndexedDB, Pixora prioritizes performance, security, privacy and complete user control without relying on artificial intelligence, mandatory cloud infrastructure or external image processing services.

Pixora v1.0.0 will be developed through five comprehensive engineering parts, delivering a complete production-grade visual asset ecosystem from its very first public release.

**Pixora — Every pixel. Original quality.**
