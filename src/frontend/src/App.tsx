import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import { AmendmentPage } from "./pages/AmendmentPage";
import { BookingPage } from "./pages/BookingPage";
import { CancellationPage } from "./pages/CancellationPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import { LiveTrainStatusPage } from "./pages/LiveTrainStatusPage";
import { LoginPage } from "./pages/LoginPage";
import { PNRStatusPage } from "./pages/PNRStatusPage";
import { PaymentPage } from "./pages/PaymentPage";
import { RegisterPage } from "./pages/RegisterPage";
import { TatkalPage } from "./pages/TatkalPage";
import { TrainSearchResultsPage } from "./pages/TrainSearchResultsPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BookingProvider>
          <div className="min-h-screen flex flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/trains" element={<TrainSearchResultsPage />} />
                <Route path="/booking/:trainNumber" element={<BookingPage />} />
                <Route path="/payment" element={<PaymentPage />} />
                <Route
                  path="/confirmation/:pnr"
                  element={<ConfirmationPage />}
                />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/pnr-status" element={<PNRStatusPage />} />
                <Route path="/live-status" element={<LiveTrainStatusPage />} />
                <Route path="/tatkal" element={<TatkalPage />} />
                <Route path="/amend/:pnr" element={<AmendmentPage />} />
                <Route path="/cancel/:pnr" element={<CancellationPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BookingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
