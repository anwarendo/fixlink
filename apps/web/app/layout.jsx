import "./globals.css";

export const metadata = {
  title: "FixLink",
  description: "Find trusted repair technicians near you.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

