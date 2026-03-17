import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Passenger {
    age: bigint;
    name: string;
    email: string;
    idNumber: string;
    gender: T__1;
    mobile: string;
    seatNumber: string;
    foodPref: T;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Booking {
    status: T__3;
    trainNumber: bigint;
    pnrNumber: string;
    userId: Principal;
    seatClass: T__2;
    passengers: Array<Passenger>;
    totalAmount: bigint;
    createdTimestamp: Time;
    travelDate: string;
    isTatkal: boolean;
    coachNumber: string;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface Train {
    destination: string;
    trainNumber: bigint;
    source: string;
    arrivalTime: string;
    departureTime: string;
    availableSeats1A: bigint;
    availableSeats2A: bigint;
    availableSeats3A: bigint;
    availableSeatsSL: bigint;
    name: string;
    intermediateStations: Array<string>;
    basePrice1A: bigint;
    basePrice2A: bigint;
    basePrice3A: bigint;
    basePriceSL: bigint;
    totalSeats1A: bigint;
    totalSeats2A: bigint;
    totalSeats3A: bigint;
    totalSeatsSL: bigint;
    isTatkal: boolean;
}
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    contact: string;
    userId: Principal;
    name: string;
    email: string;
    address: string;
}
export enum T {
    vegLunch = "vegLunch",
    nonvegDinner = "nonvegDinner",
    nonvegLunch = "nonvegLunch",
    vegBreakfast = "vegBreakfast",
    vegDinner = "vegDinner",
    nonvegBreakfast = "nonvegBreakfast"
}
export enum T__1 {
    other = "other",
    female = "female",
    male = "male"
}
export enum T__2 {
    sleeper = "sleeper",
    secondA = "secondA",
    thirdA = "thirdA",
    firstA = "firstA"
}
export enum T__3 {
    cancelled = "cancelled",
    pending = "pending",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addTrain(train: Train): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(pnr: string): Promise<void>;
    checkSeatAvailability(trainNumber: bigint, seatClass: T__2): Promise<bigint>;
    createBooking(trainNumber: bigint, travelDate: string, seatClass: T__2, coachNumber: string, passengers: Array<Passenger>, isTatkal: boolean, paymentStatus: boolean): Promise<string>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteTrain(trainNumber: bigint): Promise<void>;
    getBookingByPNR(pnr: string): Promise<Booking | null>;
    getBookingsForUser(): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLiveTrainStatus(trainNumber: bigint): Promise<string>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTrainByNumber(trainNumber: bigint): Promise<Train | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchTrains(source: string, destination: string, _date: string): Promise<Array<Train>>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateTrain(train: Train): Promise<void>;
}
