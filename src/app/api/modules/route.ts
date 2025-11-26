import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("main");
    const modules = await db.collection("modules").find({}).toArray();
    return NextResponse.json(modules);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: "Failed to fetch modules" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const client = await clientPromise;
    const db = client.db("main");
    const moduleData = await req.json();

    // Validate required fields
    if (!moduleData.title || !moduleData.title.trim()) {
      return NextResponse.json(
        { success: false, error: "Module title is required" },
        { status: 400 }
      );
    }

    if (!moduleData.levels || !Array.isArray(moduleData.levels) || moduleData.levels.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one program level is required" },
        { status: 400 }
      );
    }

    // Validate predefinedActivities if provided
    if (moduleData.predefinedActivities && Array.isArray(moduleData.predefinedActivities)) {
      for (const activity of moduleData.predefinedActivities) {
        if (!activity.name || !activity.type || !activity.total) {
          return NextResponse.json(
            { success: false, error: "Each activity must have name, type, and total points" },
            { status: 400 }
          );
        }
      }
    }

    // Insert the new module into the database
    const result = await db.collection("modules").insertOne({
      title: moduleData.title.trim(),
      levels: moduleData.levels,
      predefinedActivities: moduleData.predefinedActivities || [],
    });

    return NextResponse.json({ 
      success: true, 
      data: {
        _id: result.insertedId.toString(),
        ...moduleData
      }
    });
  } catch (error: any) {
    console.error("Error inserting module:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create module" },
      { status: 500 }
    );
  }
}
