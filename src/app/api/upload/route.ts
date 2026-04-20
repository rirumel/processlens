import { NextRequest, NextResponse } from "next/server";
import { parseCSV } from "@/lib/csvParser";
import { UploadResponse } from "@/types";

export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith(".csv")) {
      return NextResponse.json(
        { success: false, error: "Only CSV files are accepted" },
        { status: 400 }
      );
    }

    // Size limit: 5MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 5MB limit" },
        { status: 400 }
      );
    }

    const csvText = await file.text();
    const { data, errors } = parseCSV(csvText);

    if (data.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: errors.length > 0
            ? `Parsing failed: ${errors[0]}`
            : "No valid data rows found in CSV",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      rowCount: data.length,
      ...(errors.length > 0 && {
        error: `Parsed with ${errors.length} warning(s): ${errors[0]}`,
      }),
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process file" },
      { status: 500 }
    );
  }
}
