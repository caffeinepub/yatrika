import { Edit, Eye, TicketCheck, Train, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Booking } from "../backend";
import { T__3 } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/AuthContext";
import { useActor } from "../hooks/useActor";
import { CLASS_LABELS } from "../lib/constants";

export function DashboardPage() {
  const { actor } = useActor();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (!actor) {
      setLoading(false);
      return;
    }
    actor
      .getBookingsForUser()
      .then((b) => {
        setBookings(b);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [actor, user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <Train className="w-12 h-12 text-blue-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-blue-900 mb-2">
            Login Required
          </h2>
          <p className="text-gray-600 text-sm mb-6">
            Please login to view your bookings.
          </p>
          <Link to="/login">
            <Button className="w-full bg-blue-700 text-white">Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  const confirmed = bookings.filter((b) => b.status === T__3.confirmed).length;
  const cancelled = bookings.filter((b) => b.status === T__3.cancelled).length;
  const pending = bookings.filter((b) => b.status === T__3.pending).length;

  const statusColor: Record<string, string> = {
    [T__3.confirmed]: "bg-green-100 text-green-700",
    [T__3.pending]: "bg-yellow-100 text-yellow-700",
    [T__3.cancelled]: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-blue-900">My Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back, {user.name}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Total Bookings",
              val: bookings.length,
              color: "text-blue-700 bg-blue-50 border-blue-100",
            },
            {
              label: "Confirmed",
              val: confirmed,
              color: "text-green-700 bg-green-50 border-green-100",
            },
            {
              label: "Pending",
              val: pending,
              color: "text-yellow-700 bg-yellow-50 border-yellow-100",
            },
            {
              label: "Cancelled",
              val: cancelled,
              color: "text-red-700 bg-red-50 border-red-100",
            },
          ].map(({ label, val, color }) => (
            <div key={label} className={`rounded-xl p-4 border ${color}`}>
              <div className="text-3xl font-bold">{val}</div>
              <div className="text-sm mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Bookings list */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <TicketCheck className="w-5 h-5 text-blue-700" />
            <h2 className="font-bold text-blue-900">My Bookings</h2>
          </div>

          {loading && (
            <div className="p-10 text-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-500">Loading bookings...</p>
            </div>
          )}

          {!loading && bookings.length === 0 && (
            <div
              data-ocid="dashboard.bookings_empty_state"
              className="p-10 text-center"
            >
              <Train className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500">No bookings yet.</p>
              <Button
                onClick={() => navigate("/")}
                className="mt-4 bg-blue-700 text-white"
              >
                Book a Train
              </Button>
            </div>
          )}

          {!loading && bookings.length > 0 && (
            <div
              data-ocid="dashboard.bookings_list"
              className="divide-y divide-gray-100"
            >
              {bookings.map((booking, i) => (
                <div
                  key={booking.pnrNumber}
                  data-ocid={`dashboard.booking.item.${i + 1}`}
                  className="p-4 hover:bg-blue-50/50 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-blue-800">
                          {booking.pnrNumber}
                        </span>
                        <Badge
                          className={`text-xs ${statusColor[booking.status]}`}
                        >
                          {booking.status}
                        </Badge>
                        {booking.isTatkal && (
                          <Badge className="bg-orange-100 text-orange-700 text-xs">
                            TATKAL
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Train #{String(booking.trainNumber)} &bull;{" "}
                        {CLASS_LABELS[booking.seatClass] || booking.seatClass}{" "}
                        &bull; {booking.travelDate}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.passengers.length} passenger(s) &bull; &#8377;
                        {String(booking.totalAmount)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          navigate(`/confirmation/${booking.pnrNumber}`)
                        }
                        className="text-blue-700 hover:bg-blue-100"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {booking.status !== T__3.cancelled && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            data-ocid={`dashboard.edit_button.${i + 1}`}
                            onClick={() =>
                              navigate(`/amend/${booking.pnrNumber}`)
                            }
                            className="text-gray-600 hover:bg-gray-100"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            data-ocid={`dashboard.cancel_button.${i + 1}`}
                            onClick={() =>
                              navigate(`/cancel/${booking.pnrNumber}`)
                            }
                            className="text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
