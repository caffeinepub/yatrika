import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { STATIONS } from "../lib/constants";

interface Props {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  label?: string;
  "data-ocid"?: string;
}

export function StationAutocomplete({
  value,
  onChange,
  placeholder,
  label,
  "data-ocid": ocid,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const ref = useRef<HTMLDivElement>(null);
  const inputId = `station-${placeholder?.replace(/\s+/g, "-") ?? "input"}`;

  const filtered =
    query.length > 0
      ? STATIONS.filter((s) =>
          s.toLowerCase().includes(query.toLowerCase()),
        ).slice(0, 8)
      : STATIONS.slice(0, 8);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
        <input
          id={inputId}
          type="text"
          value={query}
          data-ocid={ocid}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
      </div>
      {open && filtered.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-52 overflow-auto">
          {filtered.map((station) => (
            <li
              key={station}
              className="px-4 py-2.5 text-sm hover:bg-blue-50 cursor-pointer text-gray-700 hover:text-blue-700 flex items-center gap-2"
              onMouseDown={() => {
                onChange(station);
                setQuery(station);
                setOpen(false);
              }}
            >
              <MapPin className="w-3 h-3 text-blue-400 flex-shrink-0" />
              {station}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
