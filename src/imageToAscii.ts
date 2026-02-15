const DENSITY = ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';

export interface AsciiResult {
  plain: string;
  colored: { char: string; r: number; g: number; b: number }[][];
}

export function imageToAscii(
  img: HTMLImageElement,
  width: number,
  colored: boolean
): AsciiResult {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  const aspect = img.height / img.width;
  const height = Math.round(width * aspect * 0.5); // chars are ~2:1

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels = imageData.data;

  const lines: string[] = [];
  const colorLines: { char: string; r: number; g: number; b: number }[][] = [];

  for (let y = 0; y < height; y++) {
    let line = '';
    const colorLine: { char: string; r: number; g: number; b: number }[] = [];
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const charIdx = Math.floor(brightness * (DENSITY.length - 1));
      const ch = DENSITY[charIdx];
      line += ch;
      if (colored) colorLine.push({ char: ch, r, g, b });
    }
    lines.push(line);
    if (colored) colorLines.push(colorLine);
  }

  return { plain: lines.join('\n'), colored: colorLines };
}
