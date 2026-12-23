"use client"

import { useState, useRef } from "react"
import { Upload, X, Image as ImageIcon, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

interface ImageUploadProps {
    value?: string
    onChange: (url: string) => void
    onRemove?: () => void
    disabled?: boolean
    folder?: string
    /** Server-side upload endpoint (multipart POST, returns { url }). */
    uploadUrl?: string
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const MAX_UPLOAD_DIMENSION = 1600
const WEBP_QUALITY = 0.85

/**
 * Resize and convert static raster images to WebP in the browser before upload
 * so multi-megabyte PNGs upload ~10x faster and load instantly from R2.
 * Falls back to the original file if compression is unsupported or not smaller.
 */
async function optimizeImageForUpload(file: File): Promise<File> {
    if (
        typeof window === "undefined" ||
        file.type === "image/gif" ||
        (file.type === "image/webp" && file.size <= 350 * 1024)
    ) {
        return file
    }

    let bitmap: ImageBitmap | null = null
    try {
        bitmap = await createImageBitmap(file)
        const scale = Math.min(1, MAX_UPLOAD_DIMENSION / Math.max(bitmap.width, bitmap.height))
        const targetWidth = Math.max(1, Math.round(bitmap.width * scale))
        const targetHeight = Math.max(1, Math.round(bitmap.height * scale))

        const canvas = document.createElement("canvas")
        canvas.width = targetWidth
        canvas.height = targetHeight
        const ctx = canvas.getContext("2d")
        if (!ctx) return file

        ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight)

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", WEBP_QUALITY)
        )
        if (!blob || blob.size >= file.size) return file

        const baseName = file.name.replace(/\.[^.]+$/, "") || "image"
        return new File([blob], `${baseName}.webp`, { type: "image/webp" })
    } catch {
        return file
    } finally {
        bitmap?.close()
    }
}

export function ImageUpload({
    value,
    onChange,
    onRemove,
    disabled = false,
    folder = "test-series-banners",
    uploadUrl = "/api/exam/series/upload",
}: ImageUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target
        const selectedFile = input.files?.[0]
        if (!selectedFile) return

        setError(null)

        // Validate file type
        if (!ALLOWED_IMAGE_TYPES.includes(selectedFile.type)) {
            setError("Please select a PNG, JPG, WEBP or GIF image.")
            input.value = ""
            return
        }

        // Validate file size (5MB max)
        if (selectedFile.size > MAX_IMAGE_BYTES) {
            setError("Image must be less than 5MB.")
            input.value = ""
            return
        }

        try {
            setUploading(true)

            const file = await optimizeImageForUpload(selectedFile)

            const formData = new FormData()
            formData.append("file", file)
            formData.append("folder", folder)

            const response = await fetch(uploadUrl, {
                method: "POST",
                body: formData,
            })

            let payload: any = null
            try {
                payload = await response.json()
            } catch (parseError) {
                console.error("Upload response was not JSON:", parseError)
                payload = null
            }

            if (!response.ok) {
                throw new Error(payload?.error || "Failed to upload image")
            }
            if (!payload?.url) {
                throw new Error("Upload response did not include a file URL")
            }

            onChange(payload.url)
        } catch (uploadError) {
            console.error("Upload error:", uploadError)
            setError(
                uploadError instanceof Error ? uploadError.message : "Failed to upload image"
            )
        } finally {
            setUploading(false)
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
        }
    }

    const handleRemove = () => {
        setError(null)
        if (onRemove) {
            onRemove()
        } else {
            onChange("")
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    return (
        <div className="space-y-2.5">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileSelect}
                disabled={disabled || uploading}
                className="hidden"
            />

            {value ? (
                <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden border">
                    <Image
                        src={value}
                        alt="Uploaded image"
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 448px"
                        className="object-cover"
                    />
                    {!disabled && (
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            aria-label="Remove image"
                            className="absolute top-2 right-2"
                            onClick={handleRemove}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            ) : (
                <div
                    role="button"
                    tabIndex={0}
                    aria-disabled={disabled || uploading}
                    onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && !disabled && !uploading) {
                            e.preventDefault()
                            fileInputRef.current?.click()
                        }
                    }}
                    className={`
                        relative aspect-video w-full max-w-md rounded-lg border-2 border-dashed
                        flex flex-col items-center justify-center gap-2
                        ${disabled || uploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-primary"}
                    `}
                >
                    {uploading ? (
                        <>
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">Uploading...</p>
                        </>
                    ) : (
                        <>
                            <ImageIcon className="h-8 w-8 text-muted-foreground" />
                            <div className="text-center">
                                <p className="text-sm font-medium">Click to upload image</p>
                                <p className="text-xs text-muted-foreground">PNG, JPG, WEBP up to 5MB</p>
                            </div>
                        </>
                    )}
                </div>
            )}

            {error && (
                <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                </p>
            )}
        </div>
    )
}
