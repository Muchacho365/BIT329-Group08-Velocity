import { NextResponse } from "next/server";
import { getSeatsForSlot } from "@/lib/bookingService";

export async function GET(request) {
	const { searchParams } = new URL(request.url);
	const result = await getSeatsForSlot({
		roomName: searchParams.get("roomName"),
		bookingDate: searchParams.get("bookingDate"),
		timeSlot: searchParams.get("timeSlot"),
	});

	if (!result.ok) {
		return NextResponse.json(result, { status: 400 });
	}

	return NextResponse.json(result);
}
