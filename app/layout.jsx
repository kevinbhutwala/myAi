import "./globals.css";

export const metadata = {
  title: "NativeGen",
  description: "Image → React Native Code Generator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}
