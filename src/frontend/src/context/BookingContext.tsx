import { type ReactNode, createContext, useContext, useState } from "react";
import type { Passenger, Train } from "../backend";
import { T__2 } from "../backend";

export interface BookingData {
  train: Train | null;
  seatClass: T__2;
  selectedSeats: string[];
  passengers: Partial<Passenger>[];
  coachNumber: string;
  isTatkal: boolean;
  totalAmount: number;
  travelDate: string;
}

interface BookingContextType {
  bookingData: BookingData;
  setBookingData: (data: Partial<BookingData>) => void;
  clearBooking: () => void;
}

const defaultBooking: BookingData = {
  train: null,
  seatClass: T__2.sleeper,
  selectedSeats: [],
  passengers: [],
  coachNumber: "S1",
  isTatkal: false,
  totalAmount: 0,
  travelDate: "",
};

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookingData, setBookingDataState] =
    useState<BookingData>(defaultBooking);

  const setBookingData = (data: Partial<BookingData>) => {
    setBookingDataState((prev) => ({ ...prev, ...data }));
  };

  const clearBooking = () => setBookingDataState(defaultBooking);

  return (
    <BookingContext.Provider
      value={{ bookingData, setBookingData, clearBooking }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
