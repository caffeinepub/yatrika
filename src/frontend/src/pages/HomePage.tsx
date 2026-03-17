import { RotateCcw, Search, Shield, Train, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StationAutocomplete } from "../components/StationAutocomplete";
import { Button } from "../components/ui/button";

export function HomePage() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  const handleSearch = () => {
    if (!source || !destination || !date) {
      setError("Please fill in all fields.");
      return;
    }
    if (source === destination) {
      setError("Source and destination cannot be the same.");
      return;
    }
    setError("");
    navigate(
      `/trains?source=${encodeURIComponent(source)}&dest=${encodeURIComponent(destination)}&date=${date}`,
    );
  };

  const features = [
    {
      icon: Zap,
      title: "Instant Booking",
      desc: "Book tickets in seconds with our streamlined booking flow",
    },
    {
      icon: Shield,
      title: "Secure Payments",
      desc: "Your payment data is encrypted and secure at every step",
    },
    {
      icon: RotateCcw,
      title: "Easy Cancellation",
      desc: "Cancel and get refunds hassle-free with our simple process",
    },
  ];

  return (
    <div className="flex flex-col">
      <div className="relative min-h-[480px] sm:min-h-[560px] flex items-center justify-center overflow-hidden">
        <img
          src="/assets/generated/railway-hero.dim_1920x900.jpg"
          alt="Indian Railway"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Train className="w-7 h-7 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-3 tracking-tight">
              YATRIKA
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 font-light">
              Your Journey, Our Priority
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-lg font-bold text-blue-900 mb-4">
              Find Your Train
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StationAutocomplete
                label="From"
                value={source}
                onChange={setSource}
                placeholder="Source station"
                data-ocid="home.source_input"
              />
              <StationAutocomplete
                label="To"
                value={destination}
                onChange={setDestination}
                placeholder="Destination station"
                data-ocid="home.destination_input"
              />
              <div>
                <label
                  htmlFor="travel-date"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Travel Date
                </label>
                <input
                  id="travel-date"
                  type="date"
                  value={date}
                  min={today}
                  data-ocid="home.date_input"
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex flex-col justify-end">
                <Button
                  onClick={handleSearch}
                  data-ocid="home.search_button"
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white py-2.5 font-semibold"
                >
                  <Search className="w-4 h-4 mr-2" /> Search Trains
                </Button>
              </div>
            </div>
            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
            <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100">
              {[
                "Delhi to Mumbai",
                "Mumbai to Bangalore",
                "Chennai to Hyderabad",
              ].map((route) => {
                const [s, d] = route.split(" to ");
                const srcMap: Record<string, string> = {
                  Delhi: "New Delhi",
                  Mumbai: "Mumbai Central",
                  Bangalore: "KSR Bengaluru",
                  Chennai: "Chennai Central",
                  Hyderabad: "Hyderabad Deccan",
                };
                return (
                  <button
                    type="button"
                    key={route}
                    onClick={() => {
                      setSource(srcMap[s] || s);
                      setDestination(srcMap[d] || d);
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-full transition-colors"
                  >
                    {route}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl font-bold text-blue-900 mb-10">
            Why Choose YATRIKA?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="text-center p-6 rounded-xl bg-blue-50 border border-blue-100 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-blue-700 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-blue-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="railway-gradient py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { num: "10M+", label: "Tickets Booked" },
            { num: "500+", label: "Train Routes" },
            { num: "98%", label: "Satisfaction Rate" },
            { num: "24/7", label: "Support" },
          ].map(({ num, label }) => (
            <div key={label}>
              <div className="text-3xl font-extrabold text-white">{num}</div>
              <div className="text-blue-200 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
