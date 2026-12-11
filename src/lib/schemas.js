import { z } from "zod";
import { ROOMS, TIME_SLOTS } from "./constants.js";

const indexNumberSchema = z
	.string()
	.trim()
	.toUpperCase()
	.regex(
		/^BC\/ITS\/\d{2}\/\d{3}$/,
		"Enter a valid TTU index number (e.g., BC/ITS/24/051).",
	);

export const loginSchema = z.object({
	indexNumber: indexNumberSchema,
	password: z
		.string()
		.trim()
		.min(4, "Password must be at least 4 characters."),
});

export const slotQuerySchema = z.object({
	roomName: z.enum(ROOMS, {
		message: "Select a valid study room or computer lab.",
	}),
	bookingDate: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date (YYYY-MM-DD)."),
	timeSlot: z.enum(TIME_SLOTS, { message: "Select a valid time slot." }),
});

export const reserveSeatSchema = z.object({
	indexNumber: indexNumberSchema,
	seatId: z.string().trim().toUpperCase().min(4, "Seat ID is required."),
	bookingDate: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date (YYYY-MM-DD)."),
	timeSlot: z.enum(TIME_SLOTS, { message: "Select a valid time slot." }),
});

export const cancelBookingSchema = z.object({
	bookingId: z.coerce.number().int().positive("Invalid booking ID."),
	indexNumber: indexNumberSchema,
});
