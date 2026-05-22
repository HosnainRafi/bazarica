import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isCloudinaryImage(src: string | undefined | null) {
  return typeof src === "string" && src.includes("res.cloudinary.com/");
}
