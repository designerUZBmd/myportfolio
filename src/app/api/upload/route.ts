import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import cloudinary from "@/lib/cloudinary";
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

/** Fayl yuklash faqat adminkaga kirgan odam uchun */
async function isSignedIn(req: NextRequest): Promise<boolean> {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bwuelpuepfmptrekvejc.supabase.co";
  const supabaseUrl = rawUrl.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim() || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy";

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return req.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return !error && Boolean(user);
}

export async function POST(request: NextRequest) {
  if (!(await isSignedIn(request))) {
    return NextResponse.json(
      { message: "Sessiyangiz tugagan. Iltimos, qaytadan tizimga kiring." },
      { status: 401 }
    );
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    console.error("Cloudinary credentials are missing");
    return NextResponse.json(
      { message: "Cloudinary configuration is missing on server" },
      { status: 500 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ message: "No file" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { resource_type: "auto" },
        (error: UploadApiErrorResponse | undefined, res: UploadApiResponse | undefined) => {
          if (error || !res) reject(error || new Error("Upload failed"));
          else resolve(res);
        }
      )
      .end(buffer);
  });

  return NextResponse.json({
    url: result.secure_url,
    type: result.resource_type,
  });
}
