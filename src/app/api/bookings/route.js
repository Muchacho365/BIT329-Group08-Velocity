import { NextResponse } from "next/server";
import {
	cancelBooking,
	getStudentBookings,
	reserveSeat,
} from "@/lib/bookingService";

export async function GET(request) {
	const { searchParams } = new URL(request.url);
	const bookings = await getStudentBookings(searchParams.get("indexNumber"));
	return NextResponse.json({ ok: true, bookings });
}

export async function POST(request) {
	const body = await request.json();
	const result = await reserveSeat(body);

	if (!result.ok) {
		return NextResponse.json(result, { status: 409 });
	}

	return NextResponse.json(result, { status: 201 });
}

export async function PATCH(request) {
	const body = await request.json();
	const result = await cancelBooking(body);

	if (!result.ok) {
		return NextResponse.json(result, { status: 400 });
	}

	return NextResponse.json(result);
}
