import { AlertTriangle, Clock, Search, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StationAutocomplete } from "../components/StationAutocomplete";
import { Button } from "../components/ui/button";

export function TatkalPage() {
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
    setError("");
    navigate(
      `/trains?source=${encodeURIComponent(source)}&dest=${encodeURIComponent(destination)}&date=${date}&tatkal=true`,
    );
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <div className="bg-gradient-to-r from-orange-600 to-orange-500 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Zap className="w-7 h-7" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">
            TATKAL BOOKING
          </h1>
          <p className="text-orange-100">
            Fast-track tickets available 24 hours before departure
          </p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <strong>Important:</strong> Tatkal booking opens 24 hours before the
            scheduled departure of the train. Tatkal tickets carry an additional
            surcharge over regular fare.
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-bold text-gray-900 mb-4">Search Tatkal Trains</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StationAutocomplete
              label="From"
              value={source}
              onChange={setSource}
              placeholder="Source station"
            />
            <StationAutocomplete
              label="To"
              value={destination}
              onChange={setDestination}
              placeholder="Destination station"
            />
            <div>
              <label
                htmlFor="tatkal-date"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Journey Date
              </label>
              <input
                id="tatkal-date"
                type="date"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="flex flex-col justify-end">
              <Button
                onClick={handleSearch}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Search className="w-4 h-4 mr-2" /> Search Tatkal Trains
              </Button>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          {[
            {
              icon: Clock,
              title: "Quick Confirmation",
              desc: "Get ticket confirmation within minutes",
            },
            {
              icon: Zap,
              title: "Priority Seats",
              desc: "Separate quota ensures seat availability",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">{title}</div>
                <div className="text-sm text-gray-500 mt-0.5">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
