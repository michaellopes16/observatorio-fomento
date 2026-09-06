import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Observatório de Editais de Fomento",description:"Oportunidades oficiais de fomento, prazos e documentos para pesquisa e inovação.",icons:{icon:"/observatorio-logo-v2.webp",shortcut:"/observatorio-logo-v2.webp"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
