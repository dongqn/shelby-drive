import { NextRequest, NextResponse } from "next/server";
import { getDefaultExpirationMicros, getServerShelbyClient, getShelbySigner } from "@/lib/shelby-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const client = getServerShelbyClient();
    const signer = getShelbySigner();
    const blobData = new Uint8Array(await file.arrayBuffer());
    const blobName = `uploads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    await client.upload({
      blobData,
      signer,
      blobName,
      expirationMicros: getDefaultExpirationMicros(7),
    });

    return NextResponse.json({
      ok: true,
      blobName,
      owner: signer.accountAddress.toString(),
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
