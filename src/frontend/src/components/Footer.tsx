import { Train } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-blue-900 text-blue-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                <Train className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">YATRIKA</span>
            </div>
            <p className="text-sm text-blue-300">
              Your trusted railway reservation platform. Book tickets, check PNR
              status, and travel with confidence.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/pnr-status"
                  className="hover:text-white transition-colors"
                >
                  PNR Status
                </Link>
              </li>
              <li>
                <Link
                  to="/live-status"
                  className="hover:text-white transition-colors"
                >
                  Live Train Status
                </Link>
              </li>
              <li>
                <Link
                  to="/tatkal"
                  className="hover:text-white transition-colors"
                >
                  Tatkal Booking
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Help Center
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Cancellation Policy
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Refund Status
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-blue-800 mt-8 pt-6 text-center text-xs text-blue-400">
          &copy; {new Date().getFullYear()} YATRIKA Railway Reservation System.
          All rights reserved.
        </div>
      </div>
    </footer>
  );
}
