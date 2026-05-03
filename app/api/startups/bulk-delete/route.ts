import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { deleteStartups } from "@/services/startupService";

export async function DELETE(request: Request) {
  const body = (await request.json()) as { ids?: unknown };

  if (!Array.isArray(body.ids) || body.ids.length === 0) {
    return NextResponse.json({ error: "ids must be a non-empty array" }, { status: 400 });
  }

  const ids = body.ids.filter((id): id is string => typeof id === "string");

  try {
    await deleteStartups(ids);
    revalidatePath("/startups");
    return NextResponse.json({ deleted: ids.length });
  } catch (error) {
    return NextResponse.json(
      {
        error: "DELETE_FAILED",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
