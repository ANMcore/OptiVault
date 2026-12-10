export interface Video {
    id: string
    title: string
    description: string | null
    publicId: string
    originalSize: string
    compressedSize: string
    duration: number
    compressionQuality: string
    targetResolution: string
    createdAt: Date
    updatedAt: Date
}

export interface StoredImage {
    publicId: string
    title: string
    originalSize: number
    compressedSize: number
    width: number
    height: number
    format: string
    compressionQuality: string
    outputFormat: string
    secureUrl: string
    createdAt: string
}
