// Upload Service
// ──────────────
// Validates an incoming file, detects its format, and reads its bytes. In
// production this becomes a thin NestJS controller that issues a signed S3 PUT
// URL and enqueues a processing job; the validation logic below moves to a shared
// package so client and server agree on the rules.

import { ACCEPTED_EXTENSIONS, BROWSER_NATIVE, type ImportFormat } from "./types";

export const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB (Professional plan)

export interface UploadDescriptor {
  name: string;
  format: ImportFormat;
  size: number;
  /** False for formats that need server-side conversion first (e.g. SKP). */
  browserNative: boolean;
}

export class UploadError extends Error {}

export function detectFormat(fileName: string): ImportFormat {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  const fmt = ACCEPTED_EXTENSIONS[ext];
  if (!fmt) {
    throw new UploadError(
      `Unsupported file type ".${ext}". Accepted: ${Object.keys(ACCEPTED_EXTENSIONS).join(", ")}.`,
    );
  }
  return fmt;
}

export function validateUpload(file: File): UploadDescriptor {
  if (file.size === 0) throw new UploadError("File is empty.");
  if (file.size > MAX_FILE_BYTES) {
    throw new UploadError(`File exceeds the ${(MAX_FILE_BYTES / 1024 ** 3).toFixed(0)} GB limit.`);
  }
  const format = detectFormat(file.name);
  return {
    name: file.name,
    format,
    size: file.size,
    browserNative: BROWSER_NATIVE.includes(format),
  };
}

export function readAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export async function readAsText(file: File): Promise<string> {
  return file.text();
}
