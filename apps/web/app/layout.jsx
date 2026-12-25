import "./globals.css";
import { I18nProvider } from "../components/i18n-provider";

export const metadata = {
  title: "FixLink | Find Trusted Repair Professionals",
  description:
    "Connect with skilled local repair professionals, compare quotes, and get your appliances and devices fixed with confidence.",
};

const languageScript = `
(function () {
  try {
    var locale = localStorage.getItem('fixlink_locale');
    if (locale === 'en' || locale === 'am') {
      document.documentElement.lang = locale;
      document.documentElement.dataset.locale = locale;
    }
  } catch (_) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="notranslate" translate="no" suppressHydrationWarning>
      <head>
          <meta name="google" content="notranslate" />
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
