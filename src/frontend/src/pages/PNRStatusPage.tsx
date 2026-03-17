import { Search, Train } from "lucide-react";
import { useState } from "react";
import type { Booking } from "../backend";
import { T__3 } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useActor } from "../hooks/useActor";
import { CLASS_LABELS } from "../lib/constants";

export function PNRStatusPage() {
  const { actor } = useActor();
  const [pnr, setPnr] = useState("");
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!actor || !pnr.trim()) return;
    setLoading(true);
    const result = await actor.getBookingByPNR(pnr.trim()).catch(() => null);
    setBooking(result);
    setLoading(false);
  };

  const statusColor: Record<string, string> = {
    [T__3.confirmed]: "bg-green-100 text-green-700",
    [T__3.pending]: "bg-yellow-100 text-yellow-700",
    [T__3.cancelled]: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <Train className="w-12 h-12 text-blue-700 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-blue-900">PNR Status</h1>
          <p className="text-gray-500 text-sm mt-1">
            Enter your PNR to check booking status
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex gap-3">
            <Input
              data-ocid="pnr.input"
              value={pnr}
              onChange={(e) => setPnr(e.target.value)}
              placeholder="Enter PNR number"
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
              className="flex-1"
            />
            <Button
              data-ocid="pnr.submit_button"
              onClick={handleCheck}
              disabled={loading}
              className="bg-blue-700 text-white hover:bg-blue-800"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {booking === null && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-500">
            No booking found for PNR: <strong>{pnr}</strong>
          </div>
        )}

        {booking && (
          <div
            data-ocid="pnr.result_card"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="railway-gradient text-white p-5">
              <div className="text-blue-200 text-xs uppercase tracking-widest">
                PNR
              </div>
              <div className="text-2xl font-mono font-bold">
                {booking.pnrNumber}
              </div>
              <Badge className={`mt-2 ${statusColor[booking.status]}`}>
                {booking.status.toUpperCase()}
              </Badge>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-500 text-xs">Train</div>
                <div className="font-semibold">
                  #{String(booking.trainNumber)}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Class</div>
                <div className="font-semibold">
                  {CLASS_LABELS[booking.seatClass] || booking.seatClass}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Date</div>
                <div className="font-semibold">{booking.travelDate}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Coach</div>
                <div className="font-semibold">{booking.coachNumber}</div>
              </div>
              <div className="col-span-2">
                <div className="text-gray-500 text-xs">Passengers</div>
                {booking.passengers.map((p, i) => (
                  <div key={`${p.name}-${i}`} className="text-sm text-gray-700">
                    {p.name} &mdash; Age {String(p.age)}, {p.gender}, Seat{" "}
                    {p.seatNumber}
                  </div>
                ))}
              </div>
              <div className="col-span-2">
                <div className="text-gray-500 text-xs">Total Amount</div>
                <div className="text-xl font-bold text-blue-700">
                  &#8377;{String(booking.totalAmount)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
