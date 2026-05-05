import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'
import { ErrorBoundary } from '@/components/ErrorBoundary'

const inter = Inter({ subsets: ['latin'] })
const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-space-grotesk'
})

export const metadata: Metadata = {
  title: 'PromptChain | Registro Blockchain de Prompts de IA',
  description: 'Plataforma Web3 para registro imutável de autoria de prompts de inteligência artificial na blockchain Ethereum Sepolia. Desenvolvido por Natália Ramos Alcântara Vieira.',
  authors: [{ name: 'Natália Ramos Alcântara Vieira' }],
  keywords: ['blockchain', 'ethereum', 'web3', 'prompts', 'IA', 'autoria', 'NFT', 'smart contract', 'sepolia'],
  openGraph: {
    title: 'PromptChain - Registro Blockchain de Prompts',
    description: 'Registre a autoria de seus prompts de IA na blockchain',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
        <body className={`${inter.className} ${spaceGrotesk.variable}`}>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </body>
    </html>
  )
}
