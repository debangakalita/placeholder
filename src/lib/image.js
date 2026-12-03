// Turns a photo picked from the phone into the same kind of image the camera makes:
// a tall 3:4 JPEG, cut from the middle, at most 1200 px tall.
export async function photoFromFile(file) {
  const { img, done } = await load(file)
  try {
    const iw = img.width
    const ih = img.height
    const w = Math.min(iw, ih * 0.75)
    const h = w / 0.75
    const outH = Math.round(Math.min(h, 1200))
    const outW = Math.round(outH * 0.75)
    const canvas = document.createElement('canvas')
    canvas.width = outW
    canvas.height = outH
    canvas.getContext('2d').drawImage(img, (iw - w) / 2, (ih - h) / 2, w, h, 0, 0, outW, outH)
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  } finally {
    done()
  }
}

// createImageBitmap turns phone photos the right way up (EXIF); an <img> is the fallback.
async function load(file) {
  if (window.createImageBitmap) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { img: bmp, done: () => bmp.close() }
    } catch { /* fall through */ }
  }
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  try { await img.decode() } catch (e) { URL.revokeObjectURL(url); throw e }
  return { img, done: () => URL.revokeObjectURL(url) }
}
