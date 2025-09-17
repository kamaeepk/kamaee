import './globals.css'
import { Inter } from 'next/font/google'
import { AuthProvider } from '@/lib/auth-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
    title: 'Kamaee - Freelance Marketplace',
    description: 'Connect with talented freelancers and find your next project',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    )
}