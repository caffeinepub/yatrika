interface Props {
  totalSeats?: number;
  selectedSeats: string[];
  onToggle: (seat: string) => void;
  maxSelect?: number;
}

export function SeatMap({
  totalSeats = 72,
  selectedSeats,
  onToggle,
  maxSelect = 6,
}: Props) {
  // Simulate some occupied seats
  const occupied = new Set([
    "3",
    "7",
    "12",
    "19",
    "25",
    "31",
    "38",
    "45",
    "52",
    "61",
  ]);
  const seats = Array.from({ length: totalSeats }, (_, i) => String(i + 1));

  const handleClick = (seat: string) => {
    if (occupied.has(seat)) return;
    if (!selectedSeats.includes(seat) && selectedSeats.length >= maxSelect)
      return;
    onToggle(seat);
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-4 text-xs">
        <span className="flex items-center gap-1">
          <span className="w-4 h-4 rounded border-2 border-green-400 bg-green-100 inline-block" />{" "}
          Available
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-4 rounded border-2 border-gray-400 bg-gray-200 inline-block" />{" "}
          Occupied
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-4 rounded border-2 border-blue-600 bg-blue-600 inline-block" />{" "}
          Selected
        </span>
      </div>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}
      >
        {seats.map((seat, idx) => {
          const isOccupied = occupied.has(seat);
          const isSelected = selectedSeats.includes(seat);
          return (
            <button
              key={seat}
              type="button"
              data-ocid={idx < 8 ? `booking.seat.${idx + 1}` : undefined}
              onClick={() => handleClick(seat)}
              disabled={isOccupied}
              className={`w-full aspect-square text-xs font-semibold rounded border-2 transition-colors ${
                isSelected
                  ? "seat-selected"
                  : isOccupied
                    ? "seat-occupied"
                    : "seat-available"
              }`}
              title={`Seat ${seat}`}
            >
              {seat}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Selected: {selectedSeats.length}/{maxSelect} seats
        {selectedSeats.length > 0 && ` — Seats: ${selectedSeats.join(", ")}`}
      </p>
    </div>
  );
}
