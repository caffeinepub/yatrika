import { Clock, MapPin, Train } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useActor } from "../hooks/useActor";

export function LiveTrainStatusPage() {
  const { actor } = useActor();
  const [trainNum, setTrainNum] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    if (!actor || !trainNum.trim()) return;
    setLoading(true);
    setError("");
    try {
      const result = await actor.getLiveTrainStatus(BigInt(trainNum));
      setStatus(result);
    } catch {
      setError("Could not fetch train status. Check the train number.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-blue-700 flex items-center justify-center mx-auto mb-3">
            <Train className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-blue-900">
            Live Train Status
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Track your train in real time
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex gap-3">
            <Input
              data-ocid="livestatus.input"
              value={trainNum}
              onChange={(e) => setTrainNum(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter train number (e.g. 12301)"
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
              className="flex-1"
            />
            <Button
              data-ocid="livestatus.submit_button"
              onClick={handleCheck}
              disabled={loading}
              className="bg-blue-700 text-white hover:bg-blue-800"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                "Track"
              )}
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
            {error}
          </div>
        )}

        {status && (
          <div
            data-ocid="livestatus.result_card"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="railway-gradient text-white p-4 flex items-center gap-3">
              <Train className="w-6 h-6" />
              <div>
                <div className="font-bold text-lg">Train #{trainNum}</div>
                <div className="text-blue-200 text-xs">Live Status</div>
              </div>
              <div className="ml-auto">
                <span className="bg-green-400 text-green-900 text-xs px-2 py-1 rounded-full font-semibold">
                  LIVE
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                    <Clock className="w-3 h-3" /> Last updated: just now
                  </div>
                  <p className="text-gray-800 font-medium">{status}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
