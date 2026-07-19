import { IconPhone } from "./icons";

export default function FloatingContact() {
  return (
    <a
      href="tel:0355874856"
      aria-label="Gọi điện đặt máy"
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand-navy text-white shadow-soft transition-transform hover:scale-105 hover:bg-brand-navyHover"
    >
      <IconPhone className="h-6 w-6" />
    </a>
  );
}
