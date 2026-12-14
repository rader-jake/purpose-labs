import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { Montserrat } from "next/font/google";
import { Anton } from "next/font/google";
import { Nunito } from "next/font/google";
import { Barlow_Condensed } from "next/font/google";
import { Inter } from "next/font/google";
import { ShellWrapper } from "@/components/ShellWrapper";
import { CartDrawer } from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cart/CartContext";
import { AgeGate } from "@/components/AgeGate";
import { DiscountAutoApply } from "@/components/DiscountAutoApply";
import { Suspense } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { PromoPopup } from "@/components/PromoPopup";
import { FbclidCapture } from "@/components/FbclidCapture";
import "./globals.css";

// Prevents a flash of the age gate for already-verified returning
// visitors: this key/logic must stay in sync with AgeGate.tsx's
// STORAGE_KEY. Deliberately a plain blocking <script>, not next/script
// — even next/script's `beforeInteractive` strategy is documented to
// not block first paint (only hydration), which isn't good enough here;
// a real HTML <script> tag executes synchronously during parsing,
// before the body below it paints, so it can add a CSS-hiding class to
// <html> before the SSR'd gate (which always renders open, since the
// server has no localStorage to check) ever becomes visible.
const AGE_GATE_NO_FLASH_SCRIPT = `(function(){try{var u=localStorage.getItem('pl_age_verified_until');if(u&&Number(u)>Date.now()){document.documentElement.classList.add('pl-age-ok');}}catch(e){}})();`;

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["900"],
  variable: "--font-nunito",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["900"],
  variable: "--font-barlow",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Purpose Labs | Research Peptides",
  description: "Research-grade peptides, third-party tested.",
};

const TIKTOK_PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || process.env.TIKTOK_PIXEL_ID || "DBFN6OBC77U4J2JQG780";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${montserrat.variable} ${anton.variable} ${nunito.variable} ${barlowCondensed.variable} ${inter.variable} h-full antialiased`}
      // The no-flash script below adds a "pl-age-ok" class to this
      // exact element before React hydrates, for already-verified
      // visitors — an intentional, expected mismatch against the
      // server-rendered className, not a bug. suppressHydrationWarning
      // is the React-documented escape hatch for exactly this case.
      suppressHydrationWarning
    >
      <head>
        <style>{`html.pl-age-ok #age-gate-root { display: none; }`}</style>
        <script dangerouslySetInnerHTML={{ __html: AGE_GATE_NO_FLASH_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var u=new URLSearchParams(window.location.search).get('aff');if(u){localStorage.setItem('pl_aff_id',u);}}catch(e){}})();` }} />
        {/* Meta fbp/fbc early-capture — runs synchronously before any CAPI events fire.
            _fbp: generated here if not already set (Meta pixel sets it too, but async).
            _fbc: captured from fbclid URL param immediately on ad-click landing. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{function gc(n){var m=document.cookie.match(new RegExp('(?:^|;\\\\s*)'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):null;}function sc(n,v,d){var e=new Date(Date.now()+d*864e5).toUTCString();document.cookie=n+'='+encodeURIComponent(v)+';expires='+e+';path=/;SameSite=Lax';}if(!gc('_fbp')){sc('_fbp','fb.1.'+Date.now()+'.'+Math.floor(Math.random()*9e9+1e9),180);}var cl=new URLSearchParams(window.location.search).get('fbclid');if(cl&&!gc('_fbc')){sc('_fbc','fb.1.'+Date.now()+'.'+cl,90);}}catch(e){}})();` }} />
        {/* Google Tag Manager */}
        <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-TJ2TPZN8');` }} />


        {/* Google Tag (gtag.js) — GA4 + Google Ads */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-CEQNESY8XS" />
        <script dangerouslySetInnerHTML={{ __html: `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-CEQNESY8XS');
gtag('config', 'AW-18463912185');
        ` }} />

        {/* Meta Pixel — 1289706786599978 */}
        <script dangerouslySetInnerHTML={{ __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1289706786599978');
fbq('track', 'PageView');
        ` }} />
        <noscript dangerouslySetInnerHTML={{ __html: `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1289706786599978&ev=PageView&noscript=1"/>` }} />

        {/* TikTok Pixel — DBFN6OBC77U4J2JQG780 */}
        <script dangerouslySetInnerHTML={{ __html: `
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('${TIKTOK_PIXEL_ID}');
  ttq.page();
}(window, document, 'ttq');
        ` }} />
        {/* Affiliatly — affiliate tracking (must load on every page) */}
        <script async src="https://static.affiliatly.com/v3/affiliatly.js?affiliatly_code=AF-1074151" />
        {/* Omnisend JS snippet — required for abandoned checkout automation */}
        <script dangerouslySetInnerHTML={{ __html: `
window.omnisend = window.omnisend || [];
omnisend.push(["accountID", "69f202c847c1686b941da296"]);
omnisend.push(["track", "$pageViewed"]);
!function(){var e=document.createElement("script");e.type="text/javascript",e.async=!0,e.src="https://omnisnippet1.com/inshop/launcher-v2.js";var t=document.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t)}();
        ` }} />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TJ2TPZN8" height="0" width="0" style={{display:"none",visibility:"hidden"}}></iframe></noscript>
        <AuthProvider>
        <CartProvider>
          <ShellWrapper>
          {children}
          </ShellWrapper>
          <CartDrawer />
          <Suspense fallback={null}><DiscountAutoApply /></Suspense>
        </CartProvider>
        </AuthProvider>
        {/* Layered on top, not wrapping — {children} above must still
            render normally (server-rendered, present in the DOM) for
            SEO. The gate is purely a visual/interactive overlay. */}
        <AgeGate />
        <PromoPopup />
        {/* Capture fbclid on landing → store as _fbc cookie for Meta CAPI EMQ */}
        <Suspense fallback={null}><FbclidCapture /></Suspense>
        {/* Tidio Live Chat */}
        <script async src="//code.tidio.co/irlvsqw5w3wlpqee1ighdosq96kpjfov.js" />
      </body>
    </html>
  );
}
