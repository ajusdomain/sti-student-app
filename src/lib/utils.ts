import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Sheet "Year" values arrive as raw JS Date strings (e.g.
// "Fri Jun 01 1984 00:00:00 GMT+0530 ..."). Show them as "01 Jun 1984".
export function formatContentLabel(name: string): string {
  if (/GMT|UTC/.test(name)) {
    const d = new Date(name);
    if (!Number.isNaN(d.getTime())) {
      return format(d, "dd MMM yyyy");
    }
  }
  return name;
}
