/**
 * Cloudflare R2 image upload helper.
 *
 * Requires these env vars (see .env.local.example):
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 *   R2_BUCKET_NAME, R2_PUBLIC_URL
 *
 * Usage (server-side only — API route or Server Action):
 *   const url = await uploadToR2(buffer, "products/irovella.webp", "image/webp");
 */

type UploadResult = { url: string; key: string };

export async function uploadToR2(
  body: Buffer | Uint8Array,
  key: string,
  contentType: string
): Promise<UploadResult> {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKey = process.env.R2_ACCESS_KEY_ID;
  const secretKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket    = process.env.R2_BUCKET_NAME;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

  if (!accountId || !accessKey || !secretKey || !bucket || !publicUrl) {
    throw new Error("R2 environment variables are not fully configured");
  }

  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  const url      = `${endpoint}/${bucket}/${key}`;

  // AWS Signature V4 — R2 is S3-compatible
  const date = new Date();
  const dateStr  = date.toISOString().replace(/[:\-]|\.\d{3}/g, "").slice(0, 15) + "Z";
  const dateShort = dateStr.slice(0, 8);

  const { createHmac, createHash } = await import("node:crypto");

  const payloadHash = createHash("sha256").update(body).digest("hex");

  const headers: Record<string, string> = {
    Host:                 `${accountId}.r2.cloudflarestorage.com`,
    "Content-Type":       contentType,
    "Content-Length":     String(body.byteLength),
    "x-amz-date":         dateStr,
    "x-amz-content-sha256": payloadHash,
  };

  const signedHeaders = Object.keys(headers).sort().join(";").toLowerCase();
  const canonicalHeaders = Object.entries(headers)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k.toLowerCase()}:${v.trim()}`)
    .join("\n") + "\n";

  const canonicalRequest = [
    "PUT",
    `/${bucket}/${key}`,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateShort}/auto/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    dateStr,
    credentialScope,
    createHash("sha256").update(canonicalRequest).digest("hex"),
  ].join("\n");

  function hmac(key: Buffer | string, data: string) {
    return createHmac("sha256", key).update(data).digest();
  }
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${secretKey}`, dateShort), "auto"), "s3"),
    "aws4_request"
  );
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(url, {
    method: "PUT",
    headers: { ...headers, Authorization: authorization },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body: body as any,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`R2 upload failed (${response.status}): ${text}`);
  }

  return { url: `${publicUrl}/${key}`, key };
}

/** Delete a file from R2 by its key. */
export async function deleteFromR2(key: string): Promise<void> {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKey = process.env.R2_ACCESS_KEY_ID;
  const secretKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket    = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKey || !secretKey || !bucket) {
    throw new Error("R2 environment variables are not fully configured");
  }

  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  const url      = `${endpoint}/${bucket}/${key}`;

  const date = new Date();
  const dateStr   = date.toISOString().replace(/[:\-]|\.\d{3}/g, "").slice(0, 15) + "Z";
  const dateShort = dateStr.slice(0, 8);

  const { createHmac, createHash } = await import("node:crypto");

  const headers: Record<string, string> = {
    Host:          `${accountId}.r2.cloudflarestorage.com`,
    "x-amz-date":  dateStr,
    "x-amz-content-sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  };

  const signedHeaders = Object.keys(headers).sort().join(";").toLowerCase();
  const canonicalHeaders = Object.entries(headers)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k.toLowerCase()}:${v.trim()}`)
    .join("\n") + "\n";

  const canonicalRequest = [
    "DELETE",
    `/${bucket}/${key}`,
    "",
    canonicalHeaders,
    signedHeaders,
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  ].join("\n");

  const credentialScope = `${dateShort}/auto/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    dateStr,
    credentialScope,
    createHash("sha256").update(canonicalRequest).digest("hex"),
  ].join("\n");

  function hmac(key: Buffer | string, data: string) {
    return createHmac("sha256", key).update(data).digest();
  }
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${secretKey}`, dateShort), "auto"), "s3"),
    "aws4_request"
  );
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(url, {
    method: "DELETE",
    headers: { ...headers, Authorization: authorization },
  });

  if (!response.ok && response.status !== 204) {
    throw new Error(`R2 delete failed (${response.status})`);
  }
}
