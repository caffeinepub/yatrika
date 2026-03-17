import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Random "mo:core/Random";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import OutCall "http-outcalls/outcall";
import Stripe "stripe/stripe";

actor {
  // TYPES
  module Gender {
    public type T = {
      #male;
      #female;
      #other;
    };
  };

  module FoodPref {
    public type T = {
      #vegBreakfast;
      #nonvegBreakfast;
      #vegLunch;
      #nonvegLunch;
      #vegDinner;
      #nonvegDinner;
    };
  };

  module SeatClass {
    public type T = {
      #sleeper;
      #thirdA;
      #secondA;
      #firstA;
    };
  };

  module BookingStatus {
    public type T = {
      #confirmed;
      #cancelled;
      #pending;
    };
  };

  module PaymentStatus {
    public type T = {
      #success;
      #failed;
      #pending;
    };
  };

  type Train = {
    trainNumber : Nat;
    name : Text;
    source : Text;
    destination : Text;
    departureTime : Text;
    arrivalTime : Text;
    intermediateStations : [Text];
    totalSeatsSL : Nat;
    totalSeats3A : Nat;
    totalSeats2A : Nat;
    totalSeats1A : Nat;
    availableSeatsSL : Nat;
    availableSeats3A : Nat;
    availableSeats2A : Nat;
    availableSeats1A : Nat;
    basePriceSL : Nat;
    basePrice3A : Nat;
    basePrice2A : Nat;
    basePrice1A : Nat;
    isTatkal : Bool;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    contact : Text;
    address : Text;
    userId : Principal;
  };

  type Passenger = {
    name : Text;
    age : Nat;
    gender : Gender.T;
    idNumber : Text;
    email : Text;
    mobile : Text;
    seatNumber : Text;
    foodPref : FoodPref.T;
  };

  type Booking = {
    pnrNumber : Text;
    userId : Principal;
    trainNumber : Nat;
    travelDate : Text;
    seatClass : SeatClass.T;
    coachNumber : Text;
    passengers : [Passenger];
    totalAmount : Nat;
    status : BookingStatus.T;
    isTatkal : Bool;
    createdTimestamp : Time.Time;
  };

  type Payment = {
    pnrNumber : Text;
    amount : Nat;
    status : PaymentStatus.T;
    cardType : Text;
    transactionId : Text;
    timestamp : Time.Time;
  };

  // CUSTOM TRAIN NUMBER COMPARISON
  module Train {
    public func compare(t1 : Train, t2 : Train) : Order.Order {
      Nat.compare(t1.trainNumber, t2.trainNumber);
    };
  };

  // STATE
  let trains = Map.empty<Nat, Train>();
  let bookings = Map.empty<Text, Booking>();
  let payments = Map.empty<Text, Payment>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization system data
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Payment service
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // PAYMENT / STRIPE INTEGRTATION
  public query ({ caller }) func isStripeConfigured() : async Bool {
    switch (stripeConfig) {
      case (null) { false };
      case (?_) { true };
    };
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  // UTILS
  func generatePNR( ) : async Text {
    let random = Random.crypto();
    let number = await* random.nat64();
    let numberString = number.toText();
    "PNR" # numberString;
  };

  func getSeatPrice(seatClass : SeatClass.T, isTatkal : Bool, train : Train) : Nat {
    var price = switch (seatClass) {
      case (#sleeper) { train.basePriceSL };
      case (#thirdA) { train.basePrice3A };
      case (#secondA) { train.basePrice2A };
      case (#firstA) { train.basePrice1A };
    };
    if (isTatkal) { price *= 2 };
    price;
  };

  // USER PROFILE FUNCTIONS (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user: Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile = { profile with userId = caller };
    userProfiles.add(caller, updatedProfile);
  };

  // FUNCTIONS

  public query ({ caller }) func searchTrains(source : Text, destination : Text, _date : Text) : async [Train] {
    // No auth check - available to all including guests
    trains.values().toArray().filter(
      func(t) {
        t.source.contains(#text source) and t.destination.contains(#text destination);
      }
    );
  };

  public query ({ caller }) func getTrainByNumber(trainNumber : Nat) : async ?Train {
    // No auth check - available to all including guests
    trains.get(trainNumber);
  };

  public shared ({ caller }) func createBooking(
    trainNumber : Nat,
    travelDate : Text,
    seatClass : SeatClass.T,
    coachNumber : Text,
    passengers : [Passenger],
    isTatkal : Bool,
    paymentStatus : Bool,
  ) : async Text {
    // Auth guard - only authenticated users can create bookings
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    // Validate train existence and seat availability
    switch (trains.get(trainNumber)) {
      case (null) { Runtime.trap("Train does not exist") };
      case (?train) {
        // Calculate remaining seats for the specific class
        let seatsAvailable = switch (seatClass) {
          case (#sleeper) { train.availableSeatsSL };
          case (#thirdA) { train.availableSeats3A };
          case (#secondA) { train.availableSeats2A };
          case (#firstA) { train.availableSeats1A };
        };

        // Validate seats enough
        if (passengers.size() > seatsAvailable) {
          Runtime.trap("Not enough seats available");
        };

        // Calculate total amount including food preferences
        let totalPrice = passengers.foldLeft(0, func(acc, _p) { acc + getSeatPrice(seatClass, isTatkal, train) });

        // Payment status check
        if (not paymentStatus) { Runtime.trap("Payment failed") };

        let booking : Booking = {
          pnrNumber = await generatePNR();
          userId = caller;
          trainNumber;
          travelDate;
          seatClass;
          coachNumber;
          passengers;
          totalAmount = totalPrice;
          status = #confirmed;
          isTatkal;
          createdTimestamp = Time.now();
        };

        bookings.add(booking.pnrNumber, booking);

        // Update train seat availability
        let updatedTrain = switch (seatClass) {
          case (#sleeper) {
            { train with availableSeatsSL = train.availableSeatsSL - passengers.size() };
          };
          case (#thirdA) {
            { train with availableSeats3A = train.availableSeats3A - passengers.size() };
          };
          case (#secondA) {
            { train with availableSeats2A = train.availableSeats2A - passengers.size() };
          };
          case (#firstA) {
            { train with availableSeats1A = train.availableSeats1A - passengers.size() };
          };
        };
        trains.add(trainNumber, updatedTrain);

        // Return PNR for payment reference
        booking.pnrNumber;
      };
    };
  };

  public query ({ caller }) func getBookingByPNR(pnr : Text) : async ?Booking {
    // Auth guard - only authenticated users can view bookings
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    switch (bookings.get(pnr)) {
      case (null) { null };
      case (?booking) {
        // Ownership verification - users can only view their own bookings, admins can view all
        if (booking.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own bookings");
        };
        ?booking;
      };
    };
  };

  public query ({ caller }) func getBookingsForUser() : async [Booking] {
    // Auth guard - only authenticated users can view bookings
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    switch (AccessControl.getUserRole(accessControlState, caller)) {
      case (#admin) {
        // Admins can see all bookings
        bookings.values().toArray();
      };
      case (_) {
        // Regular users can only see their own bookings
        bookings.values().toArray().filter(func(b) { b.userId == caller });
      };
    };
  };

  public shared ({ caller }) func cancelBooking(pnr : Text) : async () {
    // Auth guard - only authenticated users can cancel bookings
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    switch (bookings.get(pnr)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        // Ownership verification - users can only cancel their own bookings
        if (booking.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only cancel your own bookings");
        };

        if (booking.status == #cancelled) {
          Runtime.trap("Booking already cancelled");
        };

        // Update booking status
        let cancelledBooking = { booking with status = #cancelled };
        bookings.add(pnr, cancelledBooking);

        // Update train seats
        switch (trains.get(booking.trainNumber)) {
          case (null) {};
          case (?train) {
            let updatedTrain = switch (booking.seatClass) {
              case (#sleeper) {
                {
                  train with availableSeatsSL = train.availableSeatsSL + booking.passengers.size();
                };
              };
              case (#thirdA) {
                {
                  train with availableSeats3A = train.availableSeats3A + booking.passengers.size();
                };
              };
              case (#secondA) {
                {
                  train with availableSeats2A = train.availableSeats2A + booking.passengers.size();
                };
              };
              case (#firstA) {
                {
                  train with availableSeats1A = train.availableSeats1A + booking.passengers.size();
                };
              };
            };
            trains.add(booking.trainNumber, updatedTrain);
          };
        };
      };
    };
  };

  // Live Train Status (mock implementation)
  public query ({ caller }) func getLiveTrainStatus(trainNumber : Nat) : async Text {
    // No auth check - available to all including guests
    switch (trains.get(trainNumber)) {
      case (null) { Runtime.trap("Train not found") };
      case (?_) { "Train is running on time (mock status)" };
    };
  };

  public query ({ caller }) func checkSeatAvailability(trainNumber : Nat, seatClass : SeatClass.T) : async Nat {
    // No auth check - available to all including guests
    switch (trains.get(trainNumber)) {
      case (null) { Runtime.trap("Train not found") };
      case (?train) {
        switch (seatClass) {
          case (#sleeper) { train.availableSeatsSL };
          case (#thirdA) { train.availableSeats3A };
          case (#secondA) { train.availableSeats2A };
          case (#firstA) { train.availableSeats1A };
        };
      };
    };
  };

  // ADMIN Functions
  public shared ({ caller }) func addTrain(train : Train) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add trains");
    };
    trains.add(train.trainNumber, train);
  };

  public shared ({ caller }) func updateTrain(train : Train) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update trains");
    };
    trains.add(train.trainNumber, train);
  };

  public shared ({ caller }) func deleteTrain(trainNumber : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete trains");
    };
    trains.remove(trainNumber);
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
