import { NextRequest, NextResponse } from "next/server";
import { generateKoreanName, UserInput } from "@/lib/agents/orchestrator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, gender, birthDate } = body as UserInput;

    if (!name || !gender || !birthDate) {
      return NextResponse.json(
        { error: "name, gender, and birthDate are required" },
        { status: 400 }
      );
    }

    const result = await generateKoreanName({ name, gender, birthDate });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error generating Korean name:", error);
    return NextResponse.json(
      { error: "Failed to generate Korean name" },
      { status: 500 }
    );
  }
}
