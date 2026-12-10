const MAX_BYTES = 5 * 1024 * 1024
const SIZE = 256

/**
 * Reads a chosen photo and shrinks it to a 256px square JPEG data URL, small enough to keep with the account.
 * Rejects with 'type' or 'size' for files we don't accept.
 */
export function avatarFromFile(file) {
  if (!file.type.startsWith('image/')) return Promise.reject(new Error('type'))
  if (file.size > MAX_BYTES) return Promise.reject(new Error('size'))
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const side = Math.min(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = SIZE
      canvas.height = SIZE
      canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('type'))
    }
    img.src = url
  })
}
