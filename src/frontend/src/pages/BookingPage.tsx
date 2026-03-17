import {
  ArrowLeft,
  ArrowRight,
  Train as TrainIcon,
  Users,
  Utensils,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Train } from "../backend";
import { T__1, T__2 } from "../backend";
import { SeatMap } from "../components/SeatMap";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBooking } from "../context/BookingContext";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { CLASS_LABELS, FOOD_OPTIONS } from "../lib/constants";

const STEPS = ["Select Class", "Choose Seats", "Passenger Details"];

export function BookingPage() {
  const { trainNumber } = useParams<{ trainNumber: string }>();
  const { actor } = useActor();
  const { identity, login } = useInternetIdentity();
  const navigate = useNavigate();
  const { bookingData, setBookingData } = useBooking();

  const [step, setStep] = useState(0);
  const [train, setTrain] = useState<Train | null>(bookingData.train);
  const [loading, setLoading] = useState(!bookingData.train);
  const [seatClass, setSeatClass] = useState<T__2>(T__2.sleeper);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengers, setPassengers] = useState<
    Array<{
      name: string;
      age: string;
      gender: T__1;
      idNumber: string;
      email: string;
      mobile: string;
      foodPref: string;
    }>
  >([]);

  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const fetchTrain = useCallback(async () => {
    if (!bookingData.train && actor && trainNumber) {
      const t = await actor.getTrainByNumber(BigInt(trainNumber));
      if (t) {
        setTrain(t);
        setBookingData({ train: t });
      }
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [actor, trainNumber, bookingData.train, setBookingData]);

  useEffect(() => {
    void fetchTrain();
  }, [fetchTrain]);

  useEffect(() => {
    setPassengers(
      selectedSeats.map(() => ({
        name: "",
        age: "",
        gender: T__1.male,
        idNumber: "",
        email: "",
        mobile: "",
        foodPref: "vegLunch",
      })),
    );
  }, [selectedSeats]);

  const toggleSeat = (seat: string) => {
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat],
    );
  };

  const getClassPrice = (cls: T__2): bigint => {
    if (!train) return 0n;
    if (cls === T__2.sleeper) return train.basePriceSL;
    if (cls === T__2.thirdA) return train.basePrice3A;
    if (cls === T__2.secondA) return train.basePrice2A;
    return train.basePrice1A;
  };

  const totalAmount = Number(getClassPrice(seatClass)) * selectedSeats.length;

  const handleProceedToPayment = () => {
    if (!isLoggedIn) {
      login();
      return;
    }
    if (passengers.some((p) => !p.name || !p.age)) {
      alert("Please fill in all passenger details.");
      return;
    }
    setBookingData({
      seatClass,
      selectedSeats,
      passengers: passengers.map((p, i) => ({
        name: p.name,
        age: BigInt(p.age || 0),
        gender: p.gender,
        idNumber: p.idNumber,
        email: p.email,
        mobile: p.mobile,
        seatNumber: selectedSeats[i],
        foodPref: p.foodPref as import("../backend").T,
      })),
      coachNumber: `${seatClass === T__2.sleeper ? "S" : seatClass === T__2.thirdA ? "B" : seatClass === T__2.secondA ? "A" : "H"}1`,
      totalAmount,
    });
    navigate("/payment");
  };

  if (loading)
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );

  if (!train)
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Train not found.</p>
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
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="text-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-xl font-bold text-blue-900">{train.name}</h1>
            <p className="text-sm text-gray-500">
              {train.source} &rarr; {train.destination}
            </p>
          </div>
        </div>

        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < step ? "bg-green-500 text-white" : i === step ? "bg-blue-700 text-white" : "bg-gray-200 text-gray-500"}`}
              >
                {i < step ? "\u2713" : i + 1}
              </div>
              <div
                className={`text-xs ml-1.5 font-medium hidden sm:block ${i === step ? "text-blue-700" : "text-gray-400"}`}
              >
                {s}
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${i < step ? "bg-green-400" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {step === 0 && (
            <div>
              <h2 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <TrainIcon className="w-5 h-5" /> Select Seat Class
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      key: T__2.sleeper,
                      label: CLASS_LABELS.sleeper,
                      price: train.basePriceSL,
                      avail: train.availableSeatsSL,
                    },
                    {
                      key: T__2.thirdA,
                      label: CLASS_LABELS.thirdA,
                      price: train.basePrice3A,
                      avail: train.availableSeats3A,
                    },
                    {
                      key: T__2.secondA,
                      label: CLASS_LABELS.secondA,
                      price: train.basePrice2A,
                      avail: train.availableSeats2A,
                    },
                    {
                      key: T__2.firstA,
                      label: CLASS_LABELS.firstA,
                      price: train.basePrice1A,
                      avail: train.availableSeats1A,
                    },
                  ] as const
                ).map(({ key, label, price, avail }) => (
                  <button
                    type="button"
                    key={key}
                    data-ocid="booking.class_select"
                    onClick={() => setSeatClass(key)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${seatClass === key ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}
                  >
                    <div className="font-semibold text-gray-900">{label}</div>
                    <div className="text-xl font-bold text-blue-700 mt-1">
                      &#8377;{String(price)}
                    </div>
                    <div
                      className={`text-xs mt-1 ${Number(avail) > 0 ? "text-green-600" : "text-red-500"}`}
                    >
                      {Number(avail)} seats available
                    </div>
                  </button>
                ))}
              </div>
              <Button
                onClick={() => setStep(1)}
                className="w-full mt-6 bg-blue-700 hover:bg-blue-800 text-white"
              >
                Continue <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-lg font-bold text-blue-900 mb-4">
                Select Seats &mdash; {CLASS_LABELS[seatClass]}
              </h2>
              <SeatMap
                selectedSeats={selectedSeats}
                onToggle={toggleSeat}
                maxSelect={6}
              />
              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setStep(0)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (selectedSeats.length === 0) {
                      alert("Please select at least one seat.");
                      return;
                    }
                    setStep(2);
                  }}
                  className="flex-1 bg-blue-700 hover:bg-blue-800 text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" /> Passenger Details
              </h2>
              <div className="space-y-6" data-ocid="booking.passenger_form">
                {selectedSeats.map((seat, i) => (
                  <div
                    key={seat}
                    className="border border-gray-200 rounded-xl p-4"
                  >
                    <div className="font-semibold text-blue-800 mb-3">
                      Passenger {i + 1} &mdash; Seat {seat}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2 sm:col-span-1">
                        <Label htmlFor={`name-${i}`}>Full Name *</Label>
                        <Input
                          id={`name-${i}`}
                          value={passengers[i]?.name || ""}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], name: e.target.value };
                            setPassengers(p);
                          }}
                          placeholder="Passenger name"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`age-${i}`}>Age *</Label>
                        <Input
                          id={`age-${i}`}
                          type="number"
                          min="1"
                          max="120"
                          value={passengers[i]?.age || ""}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], age: e.target.value };
                            setPassengers(p);
                          }}
                          placeholder="Age"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`gender-${i}`}>Gender *</Label>
                        <select
                          id={`gender-${i}`}
                          value={passengers[i]?.gender || T__1.male}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], gender: e.target.value as T__1 };
                            setPassengers(p);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value={T__1.male}>Male</option>
                          <option value={T__1.female}>Female</option>
                          <option value={T__1.other}>Other</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor={`id-${i}`}>ID Number</Label>
                        <Input
                          id={`id-${i}`}
                          value={passengers[i]?.idNumber || ""}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], idNumber: e.target.value };
                            setPassengers(p);
                          }}
                          placeholder="Aadhaar / PAN"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`mobile-${i}`}>Mobile</Label>
                        <Input
                          id={`mobile-${i}`}
                          value={passengers[i]?.mobile || ""}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], mobile: e.target.value };
                            setPassengers(p);
                          }}
                          placeholder="Mobile number"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`email-${i}`}>Email</Label>
                        <Input
                          id={`email-${i}`}
                          type="email"
                          value={passengers[i]?.email || ""}
                          onChange={(e) => {
                            const p = [...passengers];
                            p[i] = { ...p[i], email: e.target.value };
                            setPassengers(p);
                          }}
                          placeholder="Email"
                        />
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-medium flex items-center gap-1 mb-2">
                        <Utensils className="w-3.5 h-3.5" /> Food Preference
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {FOOD_OPTIONS.map((food) => (
                          <label
                            key={food.value}
                            className={`flex items-center gap-1.5 p-2 rounded-lg border cursor-pointer text-xs ${passengers[i]?.foodPref === food.value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:bg-gray-50"}`}
                          >
                            <input
                              type="radio"
                              name={`food-${i}`}
                              value={food.value}
                              checked={passengers[i]?.foodPref === food.value}
                              onChange={() => {
                                const p = [...passengers];
                                p[i] = { ...p[i], foodPref: food.value };
                                setPassengers(p);
                              }}
                              className="sr-only"
                            />
                            <span>{food.icon}</span>
                            {food.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 bg-blue-50 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600">Total Amount</div>
                  <div className="text-2xl font-bold text-blue-800">
                    &#8377;{totalAmount}
                  </div>
                  <div className="text-xs text-gray-500">
                    {selectedSeats.length} seat(s) &times; &#8377;
                    {String(getClassPrice(seatClass))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button
                    data-ocid="booking.submit_button"
                    onClick={handleProceedToPayment}
                    className="bg-blue-700 hover:bg-blue-800 text-white"
                  >
                    Pay Now <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
