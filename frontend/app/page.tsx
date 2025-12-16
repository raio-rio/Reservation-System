"use client";

import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Seat = {
  id: string;
  row: number;
  cabin: "Business" | "Economy";
  position: "Window" | "Aisle" | "Middle";
  reservedBy?: string;
};

const defaultSeats: Seat[] = [
  { id: "1A", row: 1, cabin: "Business", position: "Window"},
  { id: "1B", row: 1, cabin: "Business", position: "Aisle" },
  { id: "1C", row: 1, cabin: "Business", position: "Aisle" },
  { id: "1D", row: 1, cabin: "Business", position: "Window" },
  { id: "1E", row: 1, cabin: "Business", position: "Aisle" },
  { id: "1F", row: 1, cabin: "Business", position: "Window" },
];

export default function Home() {
  const [passenger, setPassenger] = useState("Default Name");
  const [seats, setSeats] = useState<Seat[]>(defaultSeats);
  const [activeSeatId, setActiveSeatId] = useState<string | null>(null);
  const [message, setMessage] = useState("Pick any open seat or let us auto-assign the next open one.");
  const seatMapRef = useRef<HTMLDivElement>(null);

  const availableSeats = useMemo(() => seats.filter((seat) => !seat.reservedBy), [seats]);
  const activeSeat = useMemo(() => seats.find((seat) => seat.id === activeSeatId), [activeSeatId, seats]);

  const groupedRows = useMemo(() => {
    const rows = seats.reduce<Record<number, Seat[]>>((acc, seat) => {
      acc[seat.row] = acc[seat.row] ? [...acc[seat.row], seat] : [seat];
      return acc;
    }, {});

    return Object.entries(rows)
      .map(([rowNumber, seatsInRow]) => ({
        row: Number(rowNumber),
        seats: seatsInRow.sort((a, b) => a.id.localeCompare(b.id)),
      }))
      .sort((a, b) => a.row - b.row);
  }, [seats]);

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

  const hitMockApi = async (path: string, payload: Record<string, unknown>) => {
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data?.status || "MOCK RESPONSE";
    } catch (error) {
      console.error("Mock API call failed:", error);
      return "MOCK RESPONSE";
    }
  };

  const reserveSeat = async (seatId: string, source: "auto" | "manual") => {
    const trimmedPassenger = passenger.trim();
    if (!trimmedPassenger) {
      setMessage("Add the passenger name first.");
      return;
    }

    const seat = seats.find((item) => item.id === seatId);
    if (!seat) {
      setMessage("Seat not found.");
      return;
    }
    if (seat.reservedBy) {
      setMessage(`Seat ${seat.id} is already taken.`);
      return;
    }

    const apiStatus = await hitMockApi(
      source === "auto" ? "/reservations/auto" : "/reservations",
      { passenger: trimmedPassenger, seat_id: seatId, source }
    );

    setSeats((prev) =>
      prev.map((item) =>
        item.id === seatId ? { ...item, reservedBy: trimmedPassenger } : item
      )
    );
    setActiveSeatId(seatId);
    setMessage(`${apiStatus}: ${source === "auto" ? "Assigned" : "Reserved"} seat ${seatId}.`);
  };

  const handleAutoAssign = async () => {
    if (activeSeatId) {
      setMessage(`You already have seat ${activeSeatId}.`);
      return;
    }
    const openSeat = availableSeats[0];
    if (!openSeat) {
      setMessage("No seats left to assign.");
      return;
    }
    await reserveSeat(openSeat.id, "auto");
  };

  const handleSeatClick = async (seat: Seat) => {
    if (activeSeatId && activeSeatId !== seat.id) {
      setMessage(`You already have seat ${activeSeatId}.`);
      return;
    }
    if (activeSeatId && activeSeatId === seat.id) {
      setMessage(`Seat ${seat.id} is already assigned to you.`);
      return;
    }
    if (seat.reservedBy) {
      setMessage(`Seat ${seat.id} is already taken.`);
      return;
    }
    await reserveSeat(seat.id, "manual");
  };

  const handlePrint = async () => {
    if (!activeSeat) {
      setMessage("Assign a seat before printing.");
      return;
    }
    const apiStatus = await hitMockApi("/print", { passenger, seat_id: activeSeat.id });
    window.print();
    setMessage(`${apiStatus}: Boarding pass sent to your browser print dialog. Save as PDF if you like.`);
  };

  const businessOpen = availableSeats.filter((seat) => seat.cabin === "Business").length;

  return (
    <main className="relative min-h-screen px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/95 via-white/75 to-slate-100" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col items-center gap-5 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 shadow-sm backdrop-blur">
            Airline Sandbox
          </div>
          <h1 className="text-4xl font-semibold text-slate-900 sm:text-5xl">
            Mock Reservation Desk
          </h1>
          <div className="text-sm font-medium text-slate-600">{message}</div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.2fr,1fr]">
          <div className="rounded-3xl bg-white/90 p-6 shadow-xl backdrop-blur">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Flight
                </p>
                <h2 className="text-2xl font-semibold text-slate-900">Philippine Airlines PR 318</h2>
                <p className="text-sm text-slate-600">Manila (MNL) → Hong Kong (HKG)</p>
                <p className="text-sm text-slate-500">Gate B6 · Boards 21:10 · Departs 21:45</p>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 px-5 py-4 text-white shadow-lg">
                <div className="text-xs uppercase tracking-[0.24em] text-white/70">Open Seats</div>
                <div className="mt-2 text-3xl font-semibold">{availableSeats.length}</div>
                <div className="mt-1 text-sm text-white/80">{businessOpen} business</div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Passenger
                </span>
                <input
                  value={passenger}
                  onChange={(event) => setPassenger(event.target.value)}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-inner outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  placeholder="Enter passenger name"
                />
                <p className="text-xs text-slate-500">
                  Name will be printed on the boarding pass.
                </p>
              </label>

              <div className="flex flex-col justify-between gap-2 rounded-2xl border border-dashed border-slate-200 bg-white p-4 shadow-inner">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Quick actions
                    </p>
                    <p className="text-sm text-slate-700">Auto-assign the next open seat.</p>
                  </div>
                  <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                    Mock only
                  </div>
                </div>
                <Button className="w-full" onClick={handleAutoAssign}>
                  Give me a seat
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/95 p-6 shadow-xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Boarding pass
                </p>
                <h3 className="text-2xl font-semibold text-slate-900">
                  {activeSeat ? `Seat ${activeSeat.id}` : "No seat assigned yet"}
                </h3>
                <p className="text-sm text-slate-600">
                  {activeSeat
                    ? `${activeSeat.cabin} · ${activeSeat.position}`
                    : "Use the buttons below to assign a seat."}
                </p>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-accent to-accent-muted px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md">
                Print
              </div>
            </div>

            <div className="mt-6 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Passenger</span>
                <span className="font-semibold text-slate-900">{passenger || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Flight · Date</span>
                <span className="font-semibold text-slate-900">PR 318 · 28 Jul</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">From → To</span>
                <span className="font-semibold text-slate-900">MNL → HKG</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Seat</span>
                <span className="font-semibold text-slate-900">
                  {activeSeat ? `${activeSeat.id} (${activeSeat.cabin})` : "Not assigned"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button onClick={handlePrint} disabled={!activeSeat}>
                Print / Save as PDF
              </Button>
            </div>
          </div>
        </section>

        <section ref={seatMapRef} className="grid gap-5">
          <div className="rounded-3xl bg-white/90 p-6 shadow-xl backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Seat map
                </p>
                <h3 className="text-xl font-semibold text-slate-900">Tap a seat to reserve</h3>
                <p className="text-sm text-slate-600">
                  Blue seats are available, gray are taken, and outlined is your current pick.
                </p>
              </div>
              <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                {availableSeats.length} open
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {groupedRows.map((row) => (
                <div
                  key={row.row}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 shadow-inner sm:flex-row sm:items-center"
                >
                  <div className="flex h-10 w-16 items-center justify-center rounded-xl bg-white text-sm font-semibold text-slate-600 shadow-sm">
                    Row {row.row}
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {row.seats.map((seat) => {
                      const isActive = activeSeatId === seat.id;
                      const isAvailable = !seat.reservedBy;
                      const hasSeatAlready = !!activeSeatId && activeSeatId !== seat.id;

                      return (
                        <button
                          key={seat.id}
                          type="button"
                          onClick={() => handleSeatClick(seat)}
                          disabled={hasSeatAlready || !isAvailable}
                          className={cn(
                            "relative flex h-16 flex-col items-start justify-center rounded-xl border px-3 text-left text-sm transition-all",
                            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                            isAvailable && !hasSeatAlready
                              ? "border-accent/30 bg-white text-slate-900 hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
                              : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400",
                            isActive && "ring-2 ring-accent"
                          )}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="font-semibold">{seat.id}</span>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                                isAvailable && !hasSeatAlready
                                  ? "bg-accent/10 text-accent"
                                  : "bg-slate-200 text-slate-500"
                              )}
                            >
                              {isAvailable && !hasSeatAlready ? "Open" : "Held"}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] uppercase text-slate-500">
                            {seat.cabin} · {seat.position}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
