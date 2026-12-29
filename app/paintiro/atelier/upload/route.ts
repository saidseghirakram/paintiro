import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { MAX_UPLOAD_BYTES, saveImage } from "@/lib/images";

/** Admin-only image upload: multipart field "file" → { url }. Lives under /paintiro/atelier because the session cookie is scoped to that path. */
export async function POST(req: Request) {
  const session = await decrypt((await cookies()).get("__pt_atelier")?.value);
  if (!session) return Response.json({ error: "Not signed in" }, { status: 401 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Expected a file upload" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "No file" }, { status: 400 });
  if (!file.type.startsWith("image/")) return Response.json({ error: "Only images can be uploaded" }, { status: 415 });
  if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: "Image is larger than 12 MB" }, { status: 413 });

  try {
    const image = await saveImage(Buffer.from(await file.arrayBuffer()), file.name || null);
    console.log(JSON.stringify({ tag: "[upload]", id: image.id, bytes: image.bytes, from: file.size }));
    return Response.json(image);
  } catch (err) {
    console.error("[upload]", err);
    return Response.json({ error: "That file could not be read as an image" }, { status: 422 });
  }
}
