import { S3Client, PutObjectCommand, type S3ClientConfig } from "@aws-sdk/client-s3";
import { fromIni } from "@aws-sdk/credential-providers";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// The photo bucket has its own region and key, separate from the account-wide
// AWS_* settings other services (SNS SMS) use, so a bucket-only key can't
// break them. Falls back to AWS_REGION / AWS_PROFILE / the default chain.
export const S3_REGION = process.env.S3_REGION || process.env.AWS_REGION || "ap-south-1";

export function s3Config(): S3ClientConfig {
  const { S3_ACCESS_KEY_ID: accessKeyId, S3_SECRET_ACCESS_KEY: secretAccessKey, AWS_PROFILE } = process.env;
  if (accessKeyId && secretAccessKey) return { region: S3_REGION, credentials: { accessKeyId, secretAccessKey } };
  if (AWS_PROFILE) return { region: S3_REGION, credentials: fromIni({ profile: AWS_PROFILE }) };
  return { region: S3_REGION };
}

const s3Client = new S3Client(s3Config());

const BUCKET_NAME = process.env.S3_BUCKET_NAME || "farmyzest-images";

export async function uploadToS3({
  key,
  body,
  contentType,
}: {
  key: string;
  body: Buffer | Uint8Array;
  contentType: string;
}): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await s3Client.send(command);

  // Return public URL
  return `https://${BUCKET_NAME}.s3.${S3_REGION}.amazonaws.com/${key}`;
}

export async function getPresignedUploadUrl({
  key,
  contentType,
  expiresIn = 3600,
}: {
  key: string;
  contentType: string;
  expiresIn?: number;
}): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}

export function getPublicUrl(key: string): string {
  return `https://${BUCKET_NAME}.s3.${S3_REGION}.amazonaws.com/${key}`;
}