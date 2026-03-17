import { ArrowLeft, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Train } from "../backend";
import { TrainCard } from "../components/TrainCard";
import { Button } from "../components/ui/button";
import { getDummyTrains } from "../data/dummyTrains";
import { useActor } from "../hooks/useActor";

export function TrainSearchResultsPage() {
  const [params] = useSearchParams();
  const source = params.get("source") || "";
  const dest = params.get("dest") || "";
  const date = params.get("date") || "";
  const { actor } = useActor();
  const [trains, setTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingDummy, setUsingDummy] = useState(false);

  useEffect(() => {
    setLoading(true);
    setUsingDummy(false);

    if (!actor) {
      // No actor yet — show dummy trains immediately
      setTrains(getDummyTrains(source, dest));
      setUsingDummy(true);
      setLoading(false);
      return;
    }

    actor
      .searchTrains(source, dest, date)
      .then((result) => {
        if (result.length > 0) {
          setTrains(result);
        } else {
          // Backend returned nothing, fall back to dummy data
          setTrains(getDummyTrains(source, dest));
          setUsingDummy(true);
        }
        setLoading(false);
      })
      .catch(() => {
        setTrains(getDummyTrains(source, dest));
        setUsingDummy(true);
        setLoading(false);
      });
  }, [actor, source, dest, date]);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/">
            <Button variant="ghost" size="sm" className="text-blue-700">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-blue-900">
              {source || "Any"} &rarr; {dest || "Any"}
            </h1>
            <p className="text-sm text-gray-500">{date}</p>
          </div>
        </div>

        {loading && (
          <div data-ocid="trains.loading_state" className="text-center py-16">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Searching trains...</p>
          </div>
        )}

        {!loading && trains.length > 0 && (
          <div className="space-y-4">
            {usingDummy && (
              <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
                <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  Showing sample trains for prototype. Real search results will
                  appear once data is seeded.
                </span>
              </div>
            )}
            <p className="text-sm text-gray-600 font-medium">
              {trains.length} train{trains.length > 1 ? "s" : ""} found
            </p>
            <div data-ocid="trains.list">
              {trains.map((train, i) => (
                <div key={String(train.trainNumber)} className="mb-4">
                  <TrainCard train={train} travelDate={date} index={i + 1} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
