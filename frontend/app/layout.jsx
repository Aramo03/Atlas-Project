import './globals.css';

export const metadata = {
  title: 'ATLAS — Interactive World Atlas',
  description: 'Turn the globe, choose a central meridian and explore the territories of the world.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
