export const STATIONS = [
  "Mumbai Central",
  "New Delhi",
  "Chennai Central",
  "Howrah Junction",
  "KSR Bengaluru",
  "Hyderabad Deccan",
  "Pune Junction",
  "Ahmedabad Junction",
  "Jaipur Junction",
  "Lucknow Charbagh",
  "Patna Junction",
  "Bhopal Junction",
  "Nagpur Junction",
  "Surat",
  "Vadodara Junction",
  "Ernakulam Junction",
  "Coimbatore Junction",
  "Visakhapatnam",
  "Amritsar Junction",
  "Chandigarh",
  "Jodhpur Junction",
  "Udaipur City",
  "Goa",
  "Mangalore Central",
  "Mysuru Junction",
];

export const CLASS_LABELS: Record<string, string> = {
  sleeper: "Sleeper (SL)",
  thirdA: "3rd AC (3A)",
  secondA: "2nd AC (2A)",
  firstA: "1st AC (1A)",
};

export const CLASS_COLORS: Record<string, string> = {
  sleeper: "bg-yellow-100 text-yellow-800 border-yellow-300",
  thirdA: "bg-green-100 text-green-800 border-green-300",
  secondA: "bg-blue-100 text-blue-800 border-blue-300",
  firstA: "bg-purple-100 text-purple-800 border-purple-300",
};

export const FOOD_OPTIONS = [
  { value: "vegBreakfast", label: "Veg Breakfast", icon: "🌿" },
  { value: "vegLunch", label: "Veg Lunch", icon: "🌿" },
  { value: "vegDinner", label: "Veg Dinner", icon: "🌿" },
  { value: "nonvegBreakfast", label: "Non-Veg Breakfast", icon: "🍗" },
  { value: "nonvegLunch", label: "Non-Veg Lunch", icon: "🍗" },
  { value: "nonvegDinner", label: "Non-Veg Dinner", icon: "🍗" },
];
