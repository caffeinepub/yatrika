import { AlertTriangle, ArrowLeft, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Booking } from "../backend";
import { Button } from "../components/ui/button";
import { useActor } from "../hooks/useActor";
import { CLASS_LABELS } from "../lib/constants";

export function CancellationPage() {
  const { pnr } = useParams<{ pnr: string }>();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refundMethod, setRefundMethod] = useState<"ewallet" | "bank">(
    "ewallet",
  );
  const [cancelling, setCancelling] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!actor || !pnr) return;
    actor.getBookingByPNR(pnr).then((b) => {
      setBooking(b);
      setLoading(false);
    });
  }, [actor, pnr]);

  const handleCancel = async () => {
    if (!actor || !pnr) return;
    setCancelling(true);
    try {
      await actor.cancelBooking(pnr);
      setSuccess(true);
    } catch {
      alert("Cancellation failed. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (!booking)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Booking not found.</p>
      </div>
    );

  if (success) {
    return (
      <div
        data-ocid="cancel.success_state"
        className="min-h-screen bg-green-50 flex items-center justify-center px-4"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Booking Cancelled
          </h2>
          <p className="text-gray-600 text-sm mb-2">
            PNR: <strong>{pnr}</strong>
          </p>
          <p className="text-gray-600 text-sm mb-6">
            Refund of &#8377;{String(booking.totalAmount)} will be credited to
            your {refundMethod === "ewallet" ? "e-Wallet" : "bank account"}{" "}
            within 5-7 business days.
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-blue-700 text-white"
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-red-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="text-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <h1 className="text-xl font-bold text-red-700">Cancel Booking</h1>
        </div>

        {/* Booking details */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5">
          <div className="font-mono font-bold text-blue-800 text-xl mb-3">
            {booking.pnrNumber}
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">Train:</span> #
              {String(booking.trainNumber)}
            </div>
            <div>
              <span className="text-gray-500">Class:</span>{" "}
              {CLASS_LABELS[booking.seatClass] || booking.seatClass}
            </div>
            <div>
              <span className="text-gray-500">Date:</span> {booking.travelDate}
            </div>
            <div>
              <span className="text-gray-500">Passengers:</span>{" "}
              {booking.passengers.length}
            </div>
          </div>
          <div className="mt-3 text-lg font-bold text-gray-800">
            Refund Amount: &#8377;{String(booking.totalAmount)}
          </div>
        </div>

        {/* Cancellation policy */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
          <h3 className="font-semibold text-amber-800 mb-1">
            Cancellation Policy
          </h3>
          <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
            <li>Cancel 48+ hrs before departure: 90% refund</li>
            <li>Cancel 24-48 hrs before departure: 75% refund</li>
            <li>Cancel within 24 hrs: 50% refund</li>
            <li>Tatkal tickets: No refund after booking</li>
          </ul>
        </div>

        {/* Refund method */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5">
          <h3 className="font-semibold text-gray-900 mb-3">Refund Method</h3>
          <div className="grid grid-cols-2 gap-3">
            {(["ewallet", "bank"] as const).map((method) => (
              <label
                key={method}
                data-ocid="cancel.refund_select"
                className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                  refundMethod === method
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                }`}
              >
                <input
                  type="radio"
                  name="refund"
                  value={method}
                  checked={refundMethod === method}
                  onChange={() => setRefundMethod(method)}
                  className="sr-only"
                />
                <div>
                  <div className="font-semibold text-sm">
                    {method === "ewallet" ? "E-Wallet" : "Bank Account"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {method === "ewallet"
                      ? "Instant credit"
                      : "3-5 business days"}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">
            This action cannot be undone. Your booking will be permanently
            cancelled.
          </p>
        </div>

        <Button
          data-ocid="cancel.confirm_button"
          onClick={handleCancel}
          disabled={cancelling}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-3 font-semibold"
        >
          {cancelling ? "Cancelling..." : "Confirm Cancellation"}
        </Button>
      </div>
    </div>
  );
}
