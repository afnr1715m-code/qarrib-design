import { supabase } from "./supabaseClient";

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = /data:(.*?);base64/.exec(header)?.[1] ?? "image/jpeg";
  const bytes = atob(base64);
  const array = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) array[i] = bytes.charCodeAt(i);
  return new Blob([array], { type: mime });
}

/** Uploads a data: URL (from a <input type="file"> FileReader read) to a
 * Supabase Storage bucket and returns its public URL. `path` must follow the
 * bucket's RLS path convention (see migration 9), e.g. `${projectId}/logo.jpg`. */
export async function uploadDataUrlToBucket(
  bucket: string,
  path: string,
  dataUrl: string
): Promise<string> {
  const blob = dataUrlToBlob(dataUrl);
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { upsert: true });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
