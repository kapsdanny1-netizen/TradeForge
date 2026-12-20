import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'TradeForge — Trade with clarity', description: 'A smarter space to practice trading.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html> }
