import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/app/contexts/LanguageContext";
import { ThemeProvider } from "@/app/components/ThemeProvider";
import { AuthProvider } from "@/app/components/AuthProvider";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const display = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  variable: "--font-display",
  display: "swap",
});

const PT_TITLE = "Energon | Soluções Digitais para o Seu Negócio";
const PT_DESCRIPTION = "Sistemas e sites sob medida para aumentar vendas, visibilidade e credibilidade da sua empresa no mercado.";
const EN_TITLE = "Energon | Digital Solutions for Your Business";
const EN_DESCRIPTION = "Custom systems and websites that solve real business problems — organization, sales, customer service, and a professional market presence.";

export function generateMetadata(): Metadata {
  const english = cookies().get("energon-language")?.value === "en";
  const title = english ? EN_TITLE : PT_TITLE;
  const description = english ? EN_DESCRIPTION : PT_DESCRIPTION;
  return {
    title,
    description,
    keywords: english
      ? ["custom systems", "professional website", "increase sales", "business management", "digital presence"]
      : ["sistemas sob medida", "site profissional", "aumentar vendas", "gestão de negócios", "presença digital"],
    openGraph: {
      title,
      description: english
        ? "Custom systems and websites that increase sales, visibility, and credibility for your business."
        : "Sistemas e sites sob medida para aumentar vendas, visibilidade e credibilidade da sua empresa.",
      type: "website",
      locale: english ? "en_US" : "pt_BR",
    },
    twitter: {
      card: "summary",
      title,
      description: english
        ? "Custom systems and websites that increase sales, visibility, and credibility for your business."
        : "Sistemas e sites sob medida para aumentar vendas, visibilidade e credibilidade da sua empresa.",
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }],
      apple: [{ url: "/apple-icon.png" }],
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const storedLanguage = cookies().get("energon-language")?.value === "en" ? "en" : "pt";
  return (
    <html lang={storedLanguage === "en" ? "en" : "pt-BR"} className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{if(location.pathname!=="/")return;function read(){var raw=sessionStorage.getItem("energon-home-scroll");if(!raw)return null;var place=null;try{place=JSON.parse(raw);}catch(e){place={y:Number(raw),id:"",top:0};}if(!place||!(place.y>0))return null;return place;}function apply(place){var section=place.id==="footer"?document.querySelector("footer"):place.id?document.getElementById(place.id):null;if(section){var delta=section.getBoundingClientRect().top-place.top;window.scrollTo(0,Math.max(0,window.scrollY+delta));var heading=section.querySelector("h1, h2");var headingTop=heading?heading.getBoundingClientRect().top:section.getBoundingClientRect().top;var header=document.querySelector("header");var clear=Math.max(104,Math.round(((header&&header.getBoundingClientRect().bottom)||96)+18));if(headingTop<clear)window.scrollTo(0,Math.max(0,window.scrollY+headingTop-clear));}else if(document.documentElement.scrollHeight>place.y+40){window.scrollTo(0,place.y);}}function boot(){if(document.querySelector("svg[data-guide]")){document.getElementById("energon-guide-boot")&&document.getElementById("energon-guide-boot").remove();return;}if(!document.body){requestAnimationFrame(boot);return;}var saved=null;try{saved=JSON.parse(sessionStorage.getItem("energon-guide-path")||"null");}catch(e){}if(!saved||!saved.d)return;var svg=document.getElementById("energon-guide-boot");if(!svg){svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.id="energon-guide-boot";svg.setAttribute("aria-hidden","true");svg.style.cssText="pointer-events:none;position:fixed;left:0;top:0;z-index:1;overflow:visible";document.body.appendChild(svg);}svg.setAttribute("width",String(saved.width||document.documentElement.clientWidth));svg.setAttribute("height",String(saved.view||window.innerHeight));svg.setAttribute("viewBox","0 0 "+(saved.width||document.documentElement.clientWidth)+" "+(saved.view||window.innerHeight));var y=window.__energonRestoreY||window.scrollY;svg.innerHTML="<g transform=\\"translate(0 "+(-y)+")\\"><path d=\\""+saved.d+"\\" fill=\\"none\\" stroke=\\"#d7e6f7\\" stroke-width=\\"2\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\" opacity=\\"0.72\\"/><path d=\\""+saved.d+"\\" fill=\\"none\\" stroke=\\"#2563EB\\" stroke-width=\\"1.75\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\"/></g>";}function restore(){if(sessionStorage.getItem("energon-home-top")==="1"){sessionStorage.removeItem("energon-home-top");sessionStorage.removeItem("energon-home-scroll");window.scrollTo(0,0);return;}var place=read();if(!place)return;window.__energonRestoreY=place.y;var root=document.documentElement;root.dataset.homeRestored="1";history.scrollRestoration="manual";var start=performance.now();(function keep(){apply(place);boot();if(performance.now()-start<1400)requestAnimationFrame(keep);})();}restore();window.addEventListener("pageshow",function(e){if(e.persisted)restore();});}catch(e){}})();',
          }}
        />
      </head>
      <body className="font-body">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <LanguageProvider initialLanguage={storedLanguage}>
              {children}
              <Toaster />
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
