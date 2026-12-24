import "./globals.css";

export const metadata = {
  title: "FixLink | Find Trusted Repair Professionals",
  description:
    "Connect with skilled repair professionals, compare quotes, and get your appliances and devices fixed with confidence.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
