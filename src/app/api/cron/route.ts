import { NextRequest, NextResponse } from "next/server";
import { generateDailyStory } from "@/lib/generate-story";
import { generateIllustrations } from "@/lib/generate-illustrations";

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Step 1: Generate the story
    const { date, story } = await generateDailyStory();

    // Step 2: Generate illustrations
    const illustrationPaths = await generateIllustrations(
      date,
      story.illustrations
    );

    return NextResponse.json({
      success: true,
      date,
      title: story.title,
      wordCount: story.content.split(/\s+/).length,
      lesson: story.lesson,
      illustrations: illustrationPaths,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    // If story already exists, that's okay (idempotency)
    if (message.includes("already exists")) {
      return NextResponse.json({
        success: true,
        message: "Story already generated for today",
      });
    }

    console.error("Story generation failed:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
