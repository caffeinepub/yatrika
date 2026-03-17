import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Lock,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBooking } from "../context/BookingContext";
import { useActor } from "../hooks/useActor";
import { CLASS_LABELS } from "../lib/constants";

export function PaymentPage() {
  const { actor } = useActor();
  const { bookingData } = useBooking();
  const navigate = useNavigate();

  const [cardType, setCardType] = useState("credit");
  const [cardNumber, setCardNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [cvv, setCvv] = useState("");
  const [expiry, setExpiry] = useState("");
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "failure">("idle");
  const [pnr, setPnr] = useState("");
  const [error, setError] = useState("");

  const {
    train,
    seatClass,
    passengers,
    coachNumber,
    isTatkal,
    totalAmount,
    travelDate,
  } = bookingData;

  const handlePay = async () => {
    if (!cardNumber || !holderName || !cvv || !expiry) {
      setError("Please fill in all card details.");
      return;
    }
    if (!actor || !train || passengers.length === 0) {
      setError("Missing booking data. Please start over.");
      return;
    }
    setError("");
    setProcessing(true);
    try {
      const result = await actor.createBooking(
        train.trainNumber,
        travelDate,
        seatClass,
        coachNumber,
        passengers as Parameters<typeof actor.createBooking>[4],
        isTatkal,
        true,
      );
      setPnr(result);
      setStatus("success");
    } catch {
      setStatus("failure");
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (val: string) =>
    val
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(\d{4})/g, "$1 ")
      .trim();

  if (status === "success") {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
        <div
          data-ocid="payment.success_state"
          className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center"
        >
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Booking Confirmed!
          </h2>
          <p className="text-gray-600 mb-4">Your PNR number is:</p>
          <div className="bg-green-50 border-2 border-green-200 rounded-xl py-4 px-6 text-3xl font-mono font-bold text-green-700 mb-6">
            {pnr}
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => navigate(`/confirmation/${pnr}`)}
              className="flex-1 bg-blue-700 text-white"
            >
              View Ticket
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="flex-1"
            >
              Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (status === "failure") {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center px-4">
        <div
          data-ocid="payment.error_state"
          className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center"
        >
          <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Booking Failed
          </h2>
          <p className="text-gray-600 mb-6">
            Something went wrong. Please try again or choose an alternate train.
          </p>
          <div className="flex gap-3">
            <Button
              onClick={() => setStatus("idle")}
              className="flex-1 bg-blue-700 text-white"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="flex-1"
            >
              Find Alternate
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
          <h1 className="text-xl font-bold text-blue-900">Payment</h1>
        </div>

        {train && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
            <h2 className="font-semibold text-blue-900 mb-3">
              Booking Summary
            </h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Train:</span>{" "}
                <span className="font-medium">{train.name}</span>
              </div>
              <div>
                <span className="text-gray-500">Class:</span>{" "}
                <span className="font-medium">{CLASS_LABELS[seatClass]}</span>
              </div>
              <div>
                <span className="text-gray-500">Date:</span>{" "}
                <span className="font-medium">{travelDate}</span>
              </div>
              <div>
                <span className="text-gray-500">Passengers:</span>{" "}
                <span className="font-medium">{passengers.length}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Total: </span>
                <span className="text-xl font-bold text-blue-700">
                  &#8377;{totalAmount}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <CreditCard className="w-5 h-5 text-blue-700" />
            <h2 className="font-bold text-blue-900">Card Details</h2>
            <div className="ml-auto flex items-center gap-1 text-xs text-green-600">
              <Lock className="w-3 h-3" /> Secure
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <Label htmlFor="card-type">Card Type</Label>
              <select
                id="card-type"
                data-ocid="payment.card_type_select"
                value={cardType}
                onChange={(e) => setCardType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mt-1"
              >
                <option value="credit">Credit Card</option>
                <option value="debit">Debit Card</option>
              </select>
            </div>
            <div>
              <Label htmlFor="card-num">Card Number</Label>
              <Input
                id="card-num"
                data-ocid="payment.card_number_input"
                value={cardNumber}
                onChange={(e) =>
                  setCardNumber(formatCardNumber(e.target.value))
                }
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
            </div>
            <div>
              <Label htmlFor="card-name">Card Holder Name</Label>
              <Input
                id="card-name"
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Name on card"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="card-expiry">Expiry Date</Label>
                <Input
                  id="card-expiry"
                  data-ocid="payment.expiry_input"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM/YY"
                  maxLength={5}
                />
              </div>
              <div>
                <Label htmlFor="card-cvv">CVV</Label>
                <Input
                  id="card-cvv"
                  data-ocid="payment.cvv_input"
                  value={cvv}
                  onChange={(e) =>
                    setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="CVV"
                  type="password"
                  maxLength={4}
                />
              </div>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <Button
            data-ocid="payment.submit_button"
            onClick={handlePay}
            disabled={processing}
            className="w-full mt-6 bg-blue-700 hover:bg-blue-800 text-white py-3 text-base font-semibold"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              `Pay \u20B9${totalAmount}`
            )}
          </Button>
          <p className="text-xs text-gray-400 text-center mt-3">
            <Lock className="w-3 h-3 inline mr-1" />
            256-bit SSL encryption. Your payment is secure.
          </p>
        </div>
      </div>
    </div>
  );
}
