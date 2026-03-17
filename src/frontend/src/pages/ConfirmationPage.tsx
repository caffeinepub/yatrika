import { CheckCircle, Download, LayoutDashboard, Train } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Booking } from "../backend";
import { T__3 } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { useActor } from "../hooks/useActor";
import { CLASS_LABELS } from "../lib/constants";

export function ConfirmationPage() {
  const { pnr } = useParams<{ pnr: string }>();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor || !pnr) return;
    actor.getBookingByPNR(pnr).then((b) => {
      setBooking(b);
      setLoading(false);
    });
  }, [actor, pnr]);

  const statusColor = {
    [T__3.confirmed]: "bg-green-100 text-green-700",
    [T__3.pending]: "bg-yellow-100 text-yellow-700",
    [T__3.cancelled]: "bg-red-100 text-red-700",
  };

  if (loading)
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (!booking)
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Booking not found for PNR: {pnr}</p>
          <Button
            onClick={() => navigate("/")}
            className="mt-4 bg-blue-700 text-white"
          >
            Go Home
          </Button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-blue-50 print:bg-white">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-6 print:hidden">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-blue-900">
            Booking Confirmed
          </h1>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="railway-gradient text-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Train className="w-5 h-5" />
                <span className="font-bold text-lg">YATRIKA</span>
              </div>
              <Badge className={`${statusColor[booking.status]} font-semibold`}>
                {booking.status.toUpperCase()}
              </Badge>
            </div>
            <div className="mt-3">
              <div className="text-blue-200 text-xs uppercase tracking-widest">
                PNR Number
              </div>
              <div className="text-3xl font-mono font-bold">
                {booking.pnrNumber}
              </div>
            </div>
          </div>
          <div className="p-5 border-b border-gray-100">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-500 text-xs">Train Number</div>
                <div className="font-semibold">
                  {String(booking.trainNumber)}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Class</div>
                <div className="font-semibold">
                  {CLASS_LABELS[booking.seatClass] || booking.seatClass}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Travel Date</div>
                <div className="font-semibold">{booking.travelDate}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Coach</div>
                <div className="font-semibold">{booking.coachNumber}</div>
              </div>
              {booking.isTatkal && (
                <div className="col-span-2">
                  <Badge className="bg-orange-500 text-white text-xs">
                    TATKAL BOOKING
                  </Badge>
                </div>
              )}
            </div>
          </div>
          <div className="p-5">
            <h3 className="font-semibold text-blue-900 mb-3">Passengers</h3>
            <div className="space-y-3">
              {booking.passengers.map((p, i) => (
                <div
                  key={`${p.name}-${i}`}
                  className="bg-gray-50 rounded-lg p-3 grid grid-cols-3 gap-2 text-sm"
                >
                  <div>
                    <div className="text-gray-500 text-xs">Name</div>
                    <div className="font-medium">{p.name}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Age / Gender</div>
                    <div className="font-medium">
                      {String(p.age)} / {p.gender}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Seat</div>
                    <div className="font-medium">
                      {booking.coachNumber}-{p.seatNumber}
                    </div>
                  </div>
                  <div className="col-span-3">
                    <div className="text-gray-500 text-xs">
                      Food: <span className="text-gray-700">{p.foodPref}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between bg-blue-50 rounded-xl p-4">
              <div>
                <div className="text-xs text-gray-500">Total Amount Paid</div>
                <div className="text-2xl font-bold text-blue-800">
                  &#8377;{String(booking.totalAmount)}
                </div>
              </div>
            </div>
          </div>
          <div className="p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-3 print:hidden">
            <Button
              data-ocid="confirmation.download_button"
              onClick={() => window.print()}
              variant="outline"
              className="flex-1 border-blue-200 text-blue-700"
            >
              <Download className="w-4 h-4 mr-2" /> Download Ticket
            </Button>
            <Button
              onClick={() => navigate("/dashboard")}
              className="flex-1 bg-blue-700 text-white"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
