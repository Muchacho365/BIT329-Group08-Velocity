import { NextResponse } from "next/server";
import { loginStudent } from "@/lib/bookingService";

export async function POST(request) {
	const body = await request.json();
	const result = await loginStudent(body);

	if (!result.ok) {
		return NextResponse.json(result, { status: 401 });
	}

	return NextResponse.json(result);
}
