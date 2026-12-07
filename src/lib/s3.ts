import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { fromIni } from "@aws-sdk/credential-providers";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// The bucket's region can differ from the account's main region (SNS SMS uses
// AWS_REGION), so S3 reads S3_REGION first.
const S3_REGION = process.env.S3_REGION || process.env.AWS_REGION || "ap-south-1";

const s3Client = new S3Client({
  region: S3_REGION,
  ...(process.env.AWS_PROFILE
    ? { credentials: fromIni({ profile: process.env.AWS_PROFILE }) }
    : {}),
});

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