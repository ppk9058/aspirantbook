import {
    S3Client,
    PutObjectCommand,
    DeleteObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    ListObjectsV2Command,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { buildPublicUrl, getPublicBaseUrl, getPublicBucketName } from './storage/public-url'
import { getPrivateBucketName, getPrivateBucketNameOrNull } from './storage/bucket-name'

// Lazily resolve S3 client with S3 / MinIO compatibility
export function getS3Client(): S3Client {
    const s3Endpoint = process.env.S3_ENDPOINT || process.env.AWS_ENDPOINT
    const s3ForcePathStyle =
        process.env.S3_FORCE_PATH_STYLE === 'true' ||
        process.env.AWS_S3_FORCE_PATH_STYLE === 'true' ||
        Boolean(s3Endpoint && (s3Endpoint.includes('127.0.0.1') || s3Endpoint.includes('localhost')))

    // Cloudflare R2 only accepts the pseudo-region "auto". Signing with
    // "us-east-1" against an R2 endpoint produces SignatureDoesNotMatch.
    let isR2Endpoint = false
    if (s3Endpoint) {
        try {
            isR2Endpoint = /\.r2\.cloudflarestorage\.com$/i.test(new URL(s3Endpoint).hostname)
        } catch {
            isR2Endpoint = false
        }
    }

    const region = process.env.AWS_REGION || process.env.S3_REGION || (isR2Endpoint ? 'auto' : 'us-east-1')

    return new S3Client({
        region,
        endpoint: s3Endpoint || undefined,
        forcePathStyle: s3ForcePathStyle,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY || '',
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || process.env.S3_SECRET_KEY || '',
        },
    })
}

export function getBucketName(): string {
    // Single source of truth lives in lib/storage/bucket-name.ts
    return getPrivateBucketName()
}

/** True when the private bucket and credentials are present. */
export function isPrivateStorageConfigured(): boolean {
    const hasKey = Boolean(process.env.AWS_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY)
    const hasSecret = Boolean(process.env.AWS_SECRET_ACCESS_KEY || process.env.S3_SECRET_KEY)
    const hasBucket = Boolean(getPrivateBucketNameOrNull())
    return hasKey && hasSecret && hasBucket
}

// File type configurations
export const FILE_CONFIGS = {
    video: {
        maxSize: 500 * 1024 * 1024, // 500MB
        allowedTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
        folder: 'videos',
    },
    pdf: {
        maxSize: 50 * 1024 * 1024, // 50MB
        allowedTypes: ['application/pdf'],
        folder: 'documents',
    },
    image: {
        maxSize: 10 * 1024 * 1024, // 10MB
        allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        folder: 'images',
    },
    dataset: {
        maxSize: 100 * 1024 * 1024, // 100MB
        allowedTypes: ['text/csv', 'application/json', 'application/zip'],
        folder: 'datasets',
    },
}

export type FileType = keyof typeof FILE_CONFIGS

export type StorageClass = 'public' | 'private'

export interface UploadToS3Options {
    /**
     * Explicit opt-in. When omitted, the legacy private-bucket URL response is
     * kept for every existing caller.
     */
    storageClass?: StorageClass
}

/**
 * Upload a file to S3
 */
export async function uploadToS3(
    file: File,
    fileType: FileType,
    customPath?: string,
    options: UploadToS3Options = {}
): Promise<{ url: string; key: string }> {
    const config = FILE_CONFIGS[fileType]

    // Validate file size
    if (file.size > config.maxSize) {
        throw new Error(
            `File size exceeds maximum allowed size of ${config.maxSize / (1024 * 1024)}MB`
        )
    }

    // Validate file type
    if (!config.allowedTypes.includes(file.type)) {
        throw new Error(
            `Invalid file type. Allowed types: ${config.allowedTypes.join(', ')}`
        )
    }

    // Generate unique key
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(7)
    const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const key = customPath || `${config.folder}/${timestamp}-${randomString}-${fileName}`

    const isPublicStorageClass = options.storageClass === 'public'
    const isPrivateStorageClass = options.storageClass === 'private'

    let bucketName: string
    if (isPublicStorageClass) {
        const publicBucketName = getPublicBucketName()
        if (!publicBucketName || !getPublicBaseUrl()) {
            throw new Error('Public file storage is not configured.')
        }
        bucketName = publicBucketName
    } else {
        bucketName = getBucketName()
    }

    try {
        const client = getS3Client()
        const s3Endpoint = process.env.S3_ENDPOINT || process.env.AWS_ENDPOINT
        const s3ForcePathStyle =
            process.env.S3_FORCE_PATH_STYLE === 'true' ||
            process.env.AWS_S3_FORCE_PATH_STYLE === 'true' ||
            Boolean(s3Endpoint && (s3Endpoint.includes('127.0.0.1') || s3Endpoint.includes('localhost')))

        // Convert File to Buffer
        const buffer = Buffer.from(await file.arrayBuffer())

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            ...(isPublicStorageClass
                ? { CacheControl: 'public, max-age=31536000, immutable' }
                : {}),
        })

        await client.send(command)

        if (isPublicStorageClass) {
            return { url: buildPublicUrl(key), key }
        }
        if (isPrivateStorageClass) {
            // Book Studio stores the relative object key, never an absolute URL.
            return { url: key, key }
        }

        // Construct URL (legacy response for callers that do not opt in)
        const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1'
        const url = s3Endpoint
            ? (s3ForcePathStyle ? `${s3Endpoint}/${bucketName}/${key}` : `https://${bucketName}.${new URL(s3Endpoint).host}/${key}`)
            : `https://${bucketName}.s3.${region}.amazonaws.com/${key}`

        return { url, key }
    } catch (error) {
        console.error('S3 upload error:', error)
        throw new Error('Failed to upload file to S3')
    }
}

/**
 * Get a presigned download URL for private files
 */
export async function getPrivateFileSignedUrl(
    key: string,
    expiresIn = 3600,
    options: { contentDisposition?: string } = {}
): Promise<string> {
    const client = getS3Client()
    const bucketName = getBucketName()
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
        ...(options.contentDisposition
            ? { ResponseContentDisposition: options.contentDisposition }
            : {}),
    })
    return getSignedUrl(client, command, { expiresIn })
}

/**
 * Delete a file from S3
 */
export async function deleteFromS3(key: string): Promise<void> {
    try {
        const client = getS3Client()
        const bucketName = getBucketName()
        const command = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key,
        })

        await client.send(command)
    } catch (error) {
        console.error('S3 delete error:', error)
        throw new Error('Failed to delete file from S3')
    }
}

/**
 * Generate a pre-signed URL for secure file access
 * Useful for private files that shouldn't be publicly accessible
 */
export async function getPresignedUrl(
    key: string,
    expiresIn: number = 3600 // 1 hour default
): Promise<string> {
    try {
        const command = new GetObjectCommand({
            Bucket: getBucketName(),
            Key: key,
        })

        const url = await getSignedUrl(getS3Client(), command, { expiresIn })
        return url
    } catch (error) {
        console.error('S3 presigned URL error:', error)
        throw new Error('Failed to generate presigned URL')
    }
}

/**
 * Upload from URL (useful for copying files)
 */
export async function uploadFromUrl(
    url: string,
    fileType: FileType,
    customPath?: string
): Promise<{ url: string; key: string }> {
    try {
        const response = await fetch(url)
        if (!response.ok) {
            throw new Error('Failed to fetch file from URL')
        }

        const blob = await response.blob()
        const file = new File([blob], 'file', { type: blob.type })

        return await uploadToS3(file, fileType, customPath)
    } catch (error) {
        console.error('Upload from URL error:', error)
        throw new Error('Failed to upload file from URL')
    }
}

/**
 * Extract S3 key from URL
 */
export function extractS3Key(url: string): string | null {
    try {
        const urlObj = new URL(url)
        const pathname = urlObj.pathname
        // Remove leading slash
        return pathname.startsWith('/') ? pathname.substring(1) : pathname
    } catch {
        return null
    }
}

/**
 * Check whether an object exists in the private bucket.
 */
export async function privateObjectExists(key: string): Promise<boolean> {
    if (!isPrivateStorageConfigured()) return false
    try {
        const client = getS3Client()
        await client.send(new HeadObjectCommand({ Bucket: getBucketName(), Key: key }))
        return true
    } catch (err: any) {
        if (err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404) {
            return false
        }
        return false
    }
}

/**
 * Download an object from the private bucket into a Buffer.
 */
export async function getPrivateObjectBuffer(key: string): Promise<Buffer> {
    const client = getS3Client()
    const res = await client.send(new GetObjectCommand({ Bucket: getBucketName(), Key: key }))
    if (!res.Body) {
        throw new Error(`Empty response body for object: ${key}`)
    }
    const bytes = await res.Body.transformToByteArray()
    return Buffer.from(bytes)
}

/**
 * Upload a Buffer directly to the private bucket.
 */
export async function putPrivateObjectBuffer(
    key: string,
    body: Buffer | Uint8Array,
    contentType = 'application/pdf'
): Promise<void> {
    const client = getS3Client()
    await client.send(
        new PutObjectCommand({
            Bucket: getBucketName(),
            Key: key,
            Body: body,
            ContentType: contentType,
        })
    )
}

/**
 * List object keys in the private bucket under a prefix.
 */
export async function listPrivateObjectKeys(prefix: string): Promise<string[]> {
    const client = getS3Client()
    const bucket = getBucketName()
    const keys: string[] = []
    let continuationToken: string | undefined

    do {
        const res = await client.send(
            new ListObjectsV2Command({
                Bucket: bucket,
                Prefix: prefix,
                ContinuationToken: continuationToken,
            })
        )
        for (const obj of res.Contents || []) {
            if (obj.Key) keys.push(obj.Key)
        }
        continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined
    } while (continuationToken)

    return keys
}

const s3ClientProxy = new Proxy({} as S3Client, {
    get(_target, prop) {
        return (getS3Client() as any)[prop]
    },
})

export default s3ClientProxy
