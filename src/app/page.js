"use client";

import { useCallback, useEffect, useState } from "react";
import {
	AlertTriangle,
	BookOpen,
	Calendar,
	CheckCircle2,
	Clock,
	LogIn,
	LogOut,
	MapPin,
	Monitor,
	XCircle,
} from "lucide-react";
import { ROOMS, TIME_SLOTS } from "@/lib/constants";

export default function SeatBookerPage() {
	const [student, setStudent] = useState(null);
	const [indexInput, setIndexInput] = useState("BC/ITS/24/051");
	const [passwordInput, setPasswordInput] = useState("ttu2026");

	const [roomName, setRoomName] = useState(ROOMS[0]);
	const [bookingDate, setBookingDate] = useState("2026-12-11");
	const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);

	const [seats, setSeats] = useState([]);
	const [myBookings, setMyBookings] = useState([]);
	const [banner, setBanner] = useState(null);
	const [loading, setLoading] = useState(false);

	const refreshDashboard = useCallback(async () => {
		if (!student) return;
		const params = new URLSearchParams({ roomName, bookingDate, timeSlot });
		const [seatsRes, bookingsRes] = await Promise.all([
			fetch(`/api/seats?${params.toString()}`),
			fetch(
				`/api/bookings?indexNumber=${encodeURIComponent(student.indexNumber)}`,
			),
		]);
		const seatsData = await seatsRes.json();
		const bookingsData = await bookingsRes.json();

		if (seatsData.ok) setSeats(seatsData.seats);
		if (bookingsData.ok) setMyBookings(bookingsData.bookings);
	}, [student, roomName, bookingDate, timeSlot]);

	useEffect(() => {
		refreshDashboard();
	}, [refreshDashboard]);

	async function handleLogin(e) {
		e.preventDefault();
		setBanner(null);
		setLoading(true);

		const res = await fetch("/api/auth", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				indexNumber: indexInput,
				password: passwordInput,
			}),
		});
		const data = await res.json();
		setLoading(false);

		if (!data.ok) {
			setBanner({ type: "error", text: data.error });
			return;
		}

		setStudent(data.student);
	}

	async function handleReserve(seatId) {
		setBanner(null);
		setLoading(true);

		const res = await fetch("/api/bookings", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				indexNumber: student.indexNumber,
				seatId,
				bookingDate,
				timeSlot,
			}),
		});
		const data = await res.json();
		setLoading(false);

		if (!data.ok) {
			setBanner({ type: "error", text: data.error });
			await refreshDashboard();
			return;
		}

		setBanner({
			type: "success",
			text: `Reserved ${seatId} in ${roomName} for ${bookingDate} (${timeSlot}).`,
		});
		await refreshDashboard();
	}

	async function handleCancel(bookingId) {
		setBanner(null);
		setLoading(true);

		const res = await fetch("/api/bookings", {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				bookingId,
				indexNumber: student.indexNumber,
			}),
		});
		const data = await res.json();
		setLoading(false);

		if (!data.ok) {
			setBanner({ type: "error", text: data.error });
			return;
		}

		setBanner({
			type: "success",
			text: "Reservation cancelled and seat released.",
		});
		await refreshDashboard();
	}

	if (!student) {
		return (
			<main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
				<div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
					<div className="flex items-center gap-3 mb-2">
						<BookOpen className="h-7 w-7 text-emerald-400" />
						<h1 className="text-xl font-bold tracking-tight">
							TTU Study & Lab Seat Booker
						</h1>
					</div>
					<p className="text-sm text-slate-400 mb-6">
						BIT329 Group 08 Velocity • Sign in with your TTU index
						number
					</p>

					{banner && (
						<div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2.5 text-sm text-rose-200">
							<AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
							<span>{banner.text}</span>
						</div>
					)}

					<form onSubmit={handleLogin} className="space-y-4">
						<div>
							<label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
								TTU Index Number
							</label>
							<input
								type="text"
								value={indexInput}
								onChange={(e) => setIndexInput(e.target.value)}
								placeholder="BC/ITS/24/051"
								className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
								required
							/>
						</div>

						<div>
							<label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
								Password
							</label>
							<input
								type="password"
								value={passwordInput}
								onChange={(e) =>
									setPasswordInput(e.target.value)
								}
								className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
								required
							/>
						</div>

						<button
							type="submit"
							disabled={loading}
							className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50"
						>
							<LogIn className="h-4 w-4" />
							{loading ? "Signing in..." : "Sign In"}
						</button>
					</form>

					<div className="mt-6 border-t border-slate-800 pt-4">
						<p className="text-xs text-slate-400 mb-2">
							Quick Demo Accounts:
						</p>
						<div className="flex flex-wrap gap-2">
							{[
								"BC/ITS/24/051",
								"BC/ITS/24/052",
								"BC/ITS/24/053",
							].map((id) => (
								<button
									key={id}
									type="button"
									onClick={() => {
										setIndexInput(id);
										setPasswordInput("ttu2026");
									}}
									className="rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs text-slate-300 hover:border-emerald-500"
								>
									{id}
								</button>
							))}
						</div>
					</div>
				</div>
			</main>
		);
	}

	return (
		<main className="min-h-screen bg-slate-950 text-slate-100">
			<header className="border-b border-slate-800 bg-slate-900/90">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
					<div className="flex items-center gap-3">
						<BookOpen className="h-6 w-6 text-emerald-400" />
						<div>
							<h1 className="text-lg font-bold">
								TTU Study & Lab Seat Booker
							</h1>
							<p className="text-xs text-slate-400">
								BIT329 Group 08 Velocity • Sprint 1 Core
							</p>
						</div>
					</div>

					<div className="flex items-center gap-4">
						<div className="text-right">
							<p className="text-sm font-semibold text-white">
								{student.fullName}
							</p>
							<p className="text-xs text-emerald-400">
								{student.indexNumber}
							</p>
						</div>
						<button
							type="button"
							onClick={() => {
								setStudent(null);
								setBanner(null);
							}}
							className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
						>
							<LogOut className="h-3.5 w-3.5" />
							Sign Out
						</button>
					</div>
				</div>
			</header>

			<div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
				{banner && (
					<div
						className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
							banner.type === "error"
								? "border-rose-500/40 bg-rose-950/60 text-rose-200"
								: "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
						}`}
					>
						{banner.type === "error" ? (
							<AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
						) : (
							<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
						)}
						<span>{banner.text}</span>
					</div>
				)}

				{/* Slot Filter Bar (GROUP8-3) */}
				<section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-3">
					<div>
						<label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
							<MapPin className="h-3.5 w-3.5 text-emerald-400" />
							Study Room / Lab
						</label>
						<select
							value={roomName}
							onChange={(e) => setRoomName(e.target.value)}
							className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
						>
							{ROOMS.map((room) => (
								<option key={room} value={room}>
									{room}
								</option>
							))}
						</select>
					</div>

					<div>
						<label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
							<Calendar className="h-3.5 w-3.5 text-emerald-400" />
							Booking Date
						</label>
						<input
							type="date"
							value={bookingDate}
							onChange={(e) => setBookingDate(e.target.value)}
							className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
						/>
					</div>

					<div>
						<label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
							<Clock className="h-3.5 w-3.5 text-emerald-400" />
							Time Slot
						</label>
						<select
							value={timeSlot}
							onChange={(e) => setTimeSlot(e.target.value)}
							className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
						>
							{TIME_SLOTS.map((slot) => (
								<option key={slot} value={slot}>
									{slot}
								</option>
							))}
						</select>
					</div>
				</section>

				<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
					{/* Visual Seat Grid (GROUP8-3, GROUP8-4, GROUP8-5) */}
					<section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
						<div className="mb-4 flex items-center justify-between">
							<h2 className="text-base font-semibold text-white">
								{roomName} — Seat Availability
							</h2>
							<span className="text-xs text-slate-400">
								{bookingDate} • {timeSlot}
							</span>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
							{seats.map((seat) => {
								const isMine =
									seat.reservedBy === student.indexNumber;
								const isBlocked =
									seat.isReserved ||
									seat.status === "OUT_OF_SERVICE";

								return (
									<div
										key={seat.seatId}
										className={`rounded-xl border p-4 transition ${
											isMine
												? "border-sky-500/50 bg-sky-950/30"
												: isBlocked
													? "border-rose-500/40 bg-rose-950/20"
													: "border-emerald-500/40 bg-emerald-950/20"
										}`}
									>
										<div className="flex items-center justify-between mb-2">
											<span className="font-mono text-sm font-bold text-white">
												{seat.seatId}
											</span>
											<Monitor
												className={`h-4 w-4 ${
													isMine
														? "text-sky-400"
														: isBlocked
															? "text-rose-400"
															: "text-emerald-400"
												}`}
											/>
										</div>

										<p className="text-xs text-slate-400 mb-3">
											{seat.seatLabel}
										</p>

										{seat.isReserved ? (
											<div className="rounded-lg bg-slate-950/70 px-2.5 py-2 text-center text-xs font-medium text-rose-300">
												{isMine
													? "Reserved by You"
													: `Taken (${seat.reservedBy})`}
											</div>
										) : (
											<button
												type="button"
												disabled={loading}
												onClick={() =>
													handleReserve(seat.seatId)
												}
												className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white transition disabled:opacity-50"
											>
												Reserve Seat
											</button>
										)}
									</div>
								);
							})}
						</div>
					</section>

					{/* My Active Reservations (GROUP8-6) */}
					<section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
						<h2 className="mb-4 text-base font-semibold text-white">
							My Active Reservations ({myBookings.length})
						</h2>

						{myBookings.length === 0 ? (
							<p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
								No active reservations yet. Click any green seat
								to reserve it.
							</p>
						) : (
							<div className="space-y-3">
								{myBookings.map((booking) => (
									<div
										key={booking.id}
										className="rounded-xl border border-slate-800 bg-slate-950 p-4"
									>
										<div className="flex items-center justify-between mb-1">
											<span className="font-mono text-sm font-bold text-emerald-400">
												{booking.seatId}
											</span>
											<span className="text-xs text-slate-400">
												{booking.roomName}
											</span>
										</div>
										<p className="text-xs text-slate-300 mb-3">
											{booking.bookingDate} •{" "}
											{booking.timeSlot}
										</p>
										<button
											type="button"
											disabled={loading}
											onClick={() =>
												handleCancel(booking.id)
											}
											className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/60 px-3 py-1.5 text-xs font-medium text-rose-200 transition disabled:opacity-50"
										>
											<XCircle className="h-3.5 w-3.5" />
											Cancel Reservation
										</button>
									</div>
								))}
							</div>
						)}
					</section>
				</div>
			</div>
		</main>
	);
}
