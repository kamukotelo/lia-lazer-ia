import imageCompression from 'browser-image-compression'

export async function compressImage(file, options = {}) {
  const defaultOptions = {
    maxSizeMB: 0.8,
    maxWidthOrHeight: 1280,
    useWebWorker: true,
    fileType: 'image/webp',
    ...options
  }

  try {
    return await imageCompression(file, defaultOptions)
  } catch (error) {
    console.error('Erro na compressão de imagem:', error)
    return file
  }
}
