import { getDb } from "./db.js";
import {
	cancelBookingSchema,
	loginSchema,
	reserveSeatSchema,
	slotQuerySchema,
} from "./schemas.js";

function formatZodError(error) {
	return error.issues[0]?.message || "Invalid request input.";
}

// GROUP8-2: Student sign-in with TTU index number and password
export async function loginStudent(payload) {
	const parsed = loginSchema.safeParse(payload);
	if (!parsed.success) {
		return { ok: false, error: formatZodError(parsed.error) };
	}

	const db = await getDb();
	const student = db.data.students.find(
		(s) =>
			s.indexNumber === parsed.data.indexNumber &&
			s.password === parsed.data.password,
	);

	if (!student) {
		return { ok: false, error: "Invalid index number or password." };
	}

	return {
		ok: true,
		student: {
			indexNumber: student.indexNumber,
			fullName: student.fullName,
		},
	};
}

// GROUP8-3: View seat availability by room/lab, date, and time slot
export async function getSeatsForSlot(query) {
	const parsed = slotQuerySchema.safeParse(query);
	if (!parsed.success) {
		return { ok: false, error: formatZodError(parsed.error) };
	}

	const { roomName, bookingDate, timeSlot } = parsed.data;
	const db = await getDb();

	const activeMap = new Map(
		db.data.bookings
			.filter(
				(b) =>
					b.bookingDate === bookingDate &&
					b.timeSlot === timeSlot &&
					b.status === "ACTIVE",
			)
			.map((b) => [b.seatId, b.indexNumber]),
	);

	const seats = db.data.seats
		.filter((seat) => seat.roomName === roomName)
		.map((seat) => ({
			...seat,
			isReserved: activeMap.has(seat.seatId),
			reservedBy: activeMap.get(seat.seatId) || null,
		}));

	return { ok: true, seats };
}

// GROUP8-4 & GROUP8-5: Reserve an available seat & prevent double-booking
export async function reserveSeat(payload) {
	const parsed = reserveSeatSchema.safeParse(payload);
	if (!parsed.success) {
		return { ok: false, error: formatZodError(parsed.error) };
	}

	const { indexNumber, seatId, bookingDate, timeSlot } = parsed.data;
	const db = await getDb();

	const student = db.data.students.find((s) => s.indexNumber === indexNumber);
	if (!student) {
		return { ok: false, error: "Student account not found." };
	}

	const seat = db.data.seats.find((s) => s.seatId === seatId);
	if (!seat) {
		return { ok: false, error: `Seat ${seatId} does not exist.` };
	}

	if (seat.status === "OUT_OF_SERVICE") {
		return {
			ok: false,
			error: `Seat ${seatId} is currently out of service.`,
		};
	}

	const conflict = db.data.bookings.find(
		(b) =>
			b.seatId === seatId &&
			b.bookingDate === bookingDate &&
			b.timeSlot === timeSlot &&
			b.status === "ACTIVE",
	);

	if (conflict) {
		return {
			ok: false,
			error: `Blocked: Seat ${seatId} is already reserved for ${bookingDate} (${timeSlot}).`,
		};
	}

	const nextId = db.data.bookings.length
		? Math.max(...db.data.bookings.map((b) => b.id)) + 1
		: 1;

	const booking = {
		id: nextId,
		indexNumber,
		seatId,
		roomName: seat.roomName,
		bookingDate,
		timeSlot,
		status: "ACTIVE",
	};

	db.data.bookings.push(booking);
	await db.write();

	return { ok: true, booking };
}

// GROUP8-6: List and cancel active seat reservations
export async function getStudentBookings(indexNumber) {
	const db = await getDb();
	const normalized = String(indexNumber || "")
		.trim()
		.toUpperCase();
	return db.data.bookings.filter(
		(b) => b.indexNumber === normalized && b.status === "ACTIVE",
	);
}

export async function cancelBooking(payload) {
	const parsed = cancelBookingSchema.safeParse(payload);
	if (!parsed.success) {
		return { ok: false, error: formatZodError(parsed.error) };
	}

	const { bookingId, indexNumber } = parsed.data;
	const db = await getDb();

	const booking = db.data.bookings.find(
		(b) =>
			b.id === bookingId &&
			b.indexNumber === indexNumber &&
			b.status === "ACTIVE",
	);

	if (!booking) {
		return { ok: false, error: "Active reservation not found." };
	}

	booking.status = "CANCELLED";
	await db.write();

	return { ok: true };
}
