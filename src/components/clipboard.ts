export const canCopyImage =
  typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard?.write === 'function'

// Browsers only accept image/png on the clipboard: the image (PNG from the back,
// SVG from the mock) is redrawn on a canvas to get one.
async function toPng(src: string): Promise<Blob> {
  const image = new Image()
  image.src = src
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d')!.drawImage(image, 0, 0)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob'))), 'image/png'),
  )
}

export function copyImage(src: string): Promise<void> {
  // Safari requires clipboard.write to be called synchronously within the click:
  // the PNG is passed as a promise rather than awaited first.
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(src) })])
}
