
import "./globals.css";

export const metadata = {
  title: "Krikbuzz Live | Real-Time Cricket",
  description:
    "Follow live cricket, predict match outcomes and interact with AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
