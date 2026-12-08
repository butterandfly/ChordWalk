#!/usr/bin/env node
/**
 * Render one or more pages of a PDF at high resolution (and optional vertical crop bands)
 * using macOS native PDFKit via JXA (zero external dependencies).
 *
 * Usage:
 *   node scripts/render-pdf.mjs <pdfPath> <pageNumbersCsv> <outDir> [--width=2200] [--crop=y1,y2]
 *
 * Example:
 *   node scripts/render-pdf.mjs local_assets/chapters/01_Chapter_01_Playing_with_the_left_hand.pdf 2 local_assets/.crops/ch01 --width=2200 --crop=0.10,0.62
 *   (--crop uses top-to-bottom normalized fractions 0..1)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith('--'));
const flags = Object.fromEntries(
  args
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, v = 'true'] = a.slice(2).split('=');
      return [k, v];
    })
);

if (positional.length < 3) {
  console.error(
    'Usage: node scripts/render-pdf.mjs <pdfPath> <pagesCsv> <outDir> [--width=2200] [--crop=topFrac,bottomFrac]'
  );
  process.exit(1);
}

const pdfPath = path.resolve(positional[0]);
const pages = positional[1]
  .split(',')
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isInteger(n) && n > 0);
const outDir = path.resolve(positional[2]);
const width = Number(flags.width ?? 2200);
const crop = flags.crop
  ? flags.crop.split(',').map((s) => Number(s.trim()))
  : null;

fs.mkdirSync(outDir, { recursive: true });

const jxaScript = `
ObjC.import("PDFKit");
ObjC.import("AppKit");

const pdfPath = ${JSON.stringify(pdfPath)};
const outDir = ${JSON.stringify(outDir)};
const pages = ${JSON.stringify(pages)};
const targetWidth = ${width};
const crop = ${JSON.stringify(crop)};

const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(pdfPath));
if (!doc || doc.isNil()) {
  throw new Error("Cannot open PDF: " + pdfPath);
}

for (const p of pages) {
  if (p < 1 || p > doc.pageCount) {
    throw new Error("Page out of range: " + p + " (total " + doc.pageCount + ")");
  }
  const page = doc.pageAtIndex(p - 1);
  const bounds = page.boundsForBox($.kPDFDisplayBoxMediaBox);
  const aspect = bounds.size.height / bounds.size.width;
  const targetHeight = Math.round(targetWidth * aspect);

  const img = page.thumbnailOfSizeForBox(
    $.NSMakeSize(targetWidth, targetHeight),
    $.kPDFDisplayBoxMediaBox
  );

  let finalRep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);

  if (crop && crop.length === 2) {
    const [topFrac, bottomFrac] = crop;
    const cropYFromTop = Math.round(targetHeight * topFrac);
    const cropH = Math.round(targetHeight * (bottomFrac - topFrac));
    const cgImg = finalRep.CGImage;
    const rect = $.CGRectMake(0, cropYFromTop, targetWidth, cropH);
    const croppedCg = $.CGImageCreateWithImageInRect(cgImg, rect);
    finalRep = $.NSBitmapImageRep.alloc.initWithCGImage(croppedCg);
  }

  const suffix = crop ? "_crop" : "";
  const outPath = outDir + "/page_" + p + suffix + ".png";
  const png = finalRep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $({}));
  png.writeToFileAtomically(outPath, true);
  console.log("WROTE:", outPath, finalRep.pixelsWide + "x" + finalRep.pixelsHigh);
}
`;

execFileSync('osascript', ['-l', 'JavaScript', '-e', jxaScript], { stdio: 'inherit' });
