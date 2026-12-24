import type { Metadata } from 'next'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource/caprasimo/latin.css'
import './globals.css'

const title = 'The World of Trappy | Lillypad Junction'
const description =
  'Watch six short films in five languages, read the illustrated story, and meet Trappy and his friends at Lillypad Junction.'
const home = 'https://keithwilliams.org/trappy-story/'
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: home },
  icons: { icon: '/trappy-story/frog.svg' },
  openGraph: {
    title,
    description,
    type: 'website',
    url: home,
    images: [
      {
        url: home + 'images/hero.webp',
        width: 1942,
        height: 809,
        alt: 'Trappy with his compass and map at the pond.',
      },
    ],
  },
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
