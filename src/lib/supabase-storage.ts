import { createClient } from "@supabase/supabase-js";

const VIDEO_ADS_BUCKET = "video-ads";
const STATIC_ADS_BUCKET = "static-ads";
// Public (contrairement aux 2 buckets ci-dessus) : les images de signature
// sont chargées par le client mail du destinataire, qui n'a aucune auth
// Supabase — une URL signée (expirante) ne convient pas pour un email relu
// des mois plus tard.
const EMAIL_SIGNATURES_BUCKET = "email-signatures";

export { VIDEO_ADS_BUCKET, STATIC_ADS_BUCKET, EMAIL_SIGNATURES_BUCKET };

function getClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  }
  return createClient(url, key);
}

// Creates a bucket if it doesn't exist (private by default). Idempotent.
export async function ensureBucket(bucket: string, isPublic = false): Promise<void> {
  const supabase = getClient();
  const { error } = await supabase.storage.createBucket(bucket, {
    public: isPublic,
    fileSizeLimit: 52428800, // 50 MB
  });
  if (error && !error.message.toLowerCase().includes("already exists")) {
    console.warn(`[ensureBucket] ${bucket}:`, error.message);
  }
}

export async function uploadToStorage(
  buffer: Buffer,
  path: string,
  contentType: string,
  bucket = VIDEO_ADS_BUCKET
): Promise<string> {
  const supabase = getClient();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, { contentType, upsert: true });
  if (error) throw new Error(`Supabase upload failed: ${error.message}`);
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function getSignedUrl(
  path: string,
  expiresIn = 3600,
  bucket = VIDEO_ADS_BUCKET
): Promise<string> {
  const supabase = getClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  if (error || !data) throw new Error("Failed to create signed URL");
  return data.signedUrl;
}

export async function createSignedUploadUrl(
  path: string,
  bucket = VIDEO_ADS_BUCKET
): Promise<{ signedUrl: string; path: string; token: string }> {
  const supabase = getClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(path);
  if (error || !data) throw new Error(`Failed to create signed upload URL: ${error?.message}`);
  return data;
}
