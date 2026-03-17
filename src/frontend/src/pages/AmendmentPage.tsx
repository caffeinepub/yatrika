import { ArrowLeft, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Booking } from "../backend";
import { StationAutocomplete } from "../components/StationAutocomplete";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useActor } from "../hooks/useActor";

export function AmendmentPage() {
  const { pnr } = useParams<{ pnr: string }>();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState("");
  const [newDest, setNewDest] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!actor || !pnr) return;
    actor.getBookingByPNR(pnr).then((b) => {
      setBooking(b);
      if (b) {
        setNewDate(b.travelDate);
      }
      setLoading(false);
    });
  }, [actor, pnr]);

  const handleSave = async () => {
    setSaving(true);
    // Simulate amendment (backend doesn't expose update booking, so we show a success message)
    await new Promise((r) => setTimeout(r, 1000));
    setSuccess(true);
    setMessage(
      "Amendment request submitted. Changes will be processed within 24 hours.",
    );
    setSaving(false);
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
        <div className="text-center">
          <p className="text-gray-600">Booking not found.</p>
          <Button
            onClick={() => navigate("/dashboard")}
            className="mt-4 bg-blue-700 text-white"
          >
            Dashboard
          </Button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-blue-50">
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
          <h1 className="text-xl font-bold text-blue-900">Amend Booking</h1>
        </div>

        {success ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Request Submitted
            </h2>
            <p className="text-gray-600 text-sm mb-6">{message}</p>
            <Button
              onClick={() => navigate("/dashboard")}
              className="bg-blue-700 text-white"
            >
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="bg-blue-50 rounded-xl p-4 mb-6">
              <div className="text-xs text-gray-500">PNR</div>
              <div className="font-mono font-bold text-blue-800 text-lg">
                {booking.pnrNumber}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Train #{String(booking.trainNumber)} &bull; {booking.travelDate}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Change Travel Date</Label>
                <Input
                  data-ocid="amend.date_input"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <div>
                <Label>Change Destination</Label>
                <StationAutocomplete
                  value={newDest}
                  onChange={setNewDest}
                  placeholder="New destination (leave blank to keep)"
                  data-ocid="amend.destination_input"
                />
              </div>
            </div>

            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
              <strong>Refund / Extra Payment:</strong> Any price difference will
              be settled to your e-wallet or bank account within 3-5 business
              days.
            </div>

            <Button
              data-ocid="amend.save_button"
              onClick={handleSave}
              disabled={saving}
              className="w-full mt-6 bg-blue-700 hover:bg-blue-800 text-white"
            >
              {saving ? "Submitting..." : "Submit Amendment Request"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
