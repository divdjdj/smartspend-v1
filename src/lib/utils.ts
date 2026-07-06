import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getWhatsAppUrl(whatsappNumber: string, subscriptions?: string | string[]) {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
  
  if (!subscriptions || (Array.isArray(subscriptions) && subscriptions.length === 0)) {
    const text = "Hi! I got your number through your website. I'm looking for a subscription. Can I get more details?";
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  }
  
  const isMultiple = Array.isArray(subscriptions) && subscriptions.length > 1;
  let text = "";
  if (isMultiple && Array.isArray(subscriptions)) {
    const list = subscriptions.map(s => `- ${s}`).join("\n");
    text = `Hi! I got your number through your website. I'm looking for the following subscriptions.\n\nSubscriptions:\n${list}\n\nCan I get more details?`;
  } else {
    const singleName = Array.isArray(subscriptions) ? subscriptions[0] : subscriptions;
    text = `Hi! I got your number through your website. I'm looking for the following subscription.\n\nSubscription: ${singleName}\n\nCan I get more details?`;
  }
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}
