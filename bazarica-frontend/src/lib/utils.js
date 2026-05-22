import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function isCloudinaryImage(src) {
  return typeof src === "string" && src.includes("res.cloudinary.com/");
}
