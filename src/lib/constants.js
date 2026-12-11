export const ROOMS = ["Study Room A", "Computer Lab 1", "Computer Lab 2"];

export const TIME_SLOTS = [
	"08:00 - 10:00",
	"10:00 - 12:00",
	"13:00 - 15:00",
	"15:00 - 17:00",
];

const ROOM_PREFIXES = {
	"Study Room A": "SRA",
	"Computer Lab 1": "CL1",
	"Computer Lab 2": "CL2",
};

export function createDefaultData() {
	const seats = Object.entries(ROOM_PREFIXES).flatMap(([roomName, prefix]) =>
		Array.from({ length: 6 }, (_, idx) => {
			const num = String(idx + 1).padStart(2, "0");
			return {
				seatId: `${prefix}-${num}`,
				roomName,
				seatLabel: `Seat ${num}`,
				status: "AVAILABLE",
			};
		}),
	);

	return {
		students: [
			{
				indexNumber: "BC/ITS/24/051",
				fullName: "Simon Mezampeh",
				password: "ttu2026",
			},
			{
				indexNumber: "BC/ITS/24/052",
				fullName: "Linus Nyamekye Opoku",
				password: "ttu2026",
			},
			{
				indexNumber: "BC/ITS/24/053",
				fullName: "Fuseini Baba Jamaldeen",
				password: "ttu2026",
			},
			{
				indexNumber: "BC/ITS/24/054",
				fullName: "Theophilus Amissah",
				password: "ttu2026",
			},
			{
				indexNumber: "BC/ITS/24/055",
				fullName: "Benjamin Eshun",
				password: "ttu2026",
			},
		],
		seats,
		bookings: [],
	};
}
