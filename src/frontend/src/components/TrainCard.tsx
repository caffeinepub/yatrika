import { ChevronDown, ChevronUp, Clock, MapPin, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Train } from "../backend";
import { useBooking } from "../context/BookingContext";
import { CLASS_LABELS } from "../lib/constants";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

interface Props {
  train: Train;
  travelDate: string;
  index: number;
  isTatkal?: boolean;
}

export function TrainCard({ train, travelDate, index, isTatkal }: Props) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const { setBookingData } = useBooking();

  const classInfo = [
    {
      key: "sleeper",
      label: CLASS_LABELS.sleeper,
      avail: train.availableSeatsSL,
      price: train.basePriceSL,
    },
    {
      key: "thirdA",
      label: CLASS_LABELS.thirdA,
      avail: train.availableSeats3A,
      price: train.basePrice3A,
    },
    {
      key: "secondA",
      label: CLASS_LABELS.secondA,
      avail: train.availableSeats2A,
      price: train.basePrice2A,
    },
    {
      key: "firstA",
      label: CLASS_LABELS.firstA,
      avail: train.availableSeats1A,
      price: train.basePrice1A,
    },
  ];

  const handleBook = () => {
    setBookingData({ train, travelDate, isTatkal: isTatkal || train.isTatkal });
    navigate(`/booking/${train.trainNumber}`);
  };

  return (
    <div
      className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
      data-ocid={`trains.item.${index}`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-gray-900 text-lg">
                {train.name}
              </span>
              <Badge
                variant="outline"
                className="text-xs text-blue-700 border-blue-200"
              >
                #{String(train.trainNumber)}
              </Badge>
              {train.isTatkal && (
                <Badge className="text-xs bg-orange-500 text-white">
                  <Zap className="w-3 h-3 mr-0.5" /> TATKAL
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-medium">{train.source}</span>
              </div>
              <span className="text-gray-400">--&gt;</span>
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                <span className="font-medium">{train.destination}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6 sm:gap-8">
            <div className="text-center">
              <div className="text-xl font-bold text-blue-800">
                {train.departureTime}
              </div>
              <div className="text-xs text-gray-500">Departure</div>
            </div>
            <div className="text-center">
              <Clock className="w-4 h-4 text-gray-400 mx-auto" />
              <div className="text-xs text-gray-400 mt-0.5">Duration</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-gray-800">
                {train.arrivalTime}
              </div>
              <div className="text-xs text-gray-500">Arrival</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
          {classInfo.map((cls) => (
            <div
              key={cls.key}
              className="bg-blue-50 rounded-lg p-2.5 text-center border border-blue-100"
            >
              <div className="text-xs font-semibold text-blue-700">
                {cls.label}
              </div>
              <div className="text-sm font-bold text-gray-800 mt-0.5">
                &#8377;{String(cls.price)}
              </div>
              <div
                className={`text-xs mt-0.5 font-medium ${Number(cls.avail) > 10 ? "text-green-600" : Number(cls.avail) > 0 ? "text-orange-500" : "text-red-500"}`}
              >
                {Number(cls.avail) > 0
                  ? `${String(cls.avail)} seats`
                  : "Waitlist"}
              </div>
            </div>
          ))}
        </div>

        {train.intermediateStations.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-3 font-medium"
          >
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            {expanded ? "Hide" : "Show"} {train.intermediateStations.length}{" "}
            intermediate stops
          </button>
        )}
        {expanded && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {train.intermediateStations.map((stn) => (
              <span
                key={stn}
                className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full border border-gray-200"
              >
                {stn}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="bg-gray-50 border-t border-gray-100 px-4 sm:px-5 py-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">Date: {travelDate}</span>
        <Button
          size="sm"
          data-ocid={`trains.book_button.${index}`}
          onClick={handleBook}
          className="bg-blue-700 hover:bg-blue-800 text-white"
        >
          Book Now
        </Button>
      </div>
    </div>
  );
}
