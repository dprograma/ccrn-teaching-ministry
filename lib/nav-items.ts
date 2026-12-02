export type NavItem = {
  label: string;
  href: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Past Talks", href: "/past-talks" },
  { label: "Bible Study", href: "/bible-study" },
  { label: "Teach the Teacher", href: "/teachers" },
  { label: "Upcoming Talks", href: "/upcoming-talks" },
  { label: "Q & A", href: "/qa" },
  { label: "School of the Word", href: "/school" },
  { label: "Recharge Room", href: "/recharge-room" },
  { label: "Gallery", href: "/gallery" },
  { label: "News", href: "/news" },
];

// Kept out of the main nav (which was getting crowded enough to wrap on
// desktop) and linked from the footer instead.
export const FOOTER_NAV_ITEMS: NavItem[] = [
  { label: "Partner with us", href: "/partner" },
  { label: "Contact", href: "/contact" },
];
