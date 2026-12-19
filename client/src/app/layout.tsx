import './globals.css';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import MotionProvider from '@/components/MotionProvider';

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-newsreader',
  display: 'swap',
  adjustFontFallback: false,
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const THEME_INIT_SCRIPT = `(function(){try{var stored=localStorage.getItem('theme');var systemDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;var theme=stored==='dark'||stored==='light'?stored:(systemDark?'dark':'light');var el=document.documentElement;el.setAttribute('data-theme',theme);if(theme==='dark'){el.classList.add('dark');}else{el.classList.remove('dark');}}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export const metadata = {
  title: 'Ndemy — Learn Skills That Matter | Online Courses, Live Classes & Workshops',
  description:
    'A calm, structured learning platform for self-paced courses, interactive lessons, live classes, and workshops across business, technology, design, science, and personal growth.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </head>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased selection:bg-[var(--accent)]/15 selection:text-[var(--accent)]">
        <MotionProvider>
          <AuthProvider>{children}</AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
