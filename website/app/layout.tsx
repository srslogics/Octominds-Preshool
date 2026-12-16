import {Guide,Finder} from './features'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
export const metadata={title:{default:'OctoMinds Preschool & Daycare | Nagpur',template:'%s | OctoMinds Nagpur'},description:'Explore preschool programs, play-based learning and daycare at OctoMinds in Nagpur.'}
const visit=process.env.NEXT_PUBLIC_SITE_BASE+'/requests/#visit'
const links=<><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/about/`}>About us</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/programs/`}>Programs</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/approach/`}>Our approach</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/life/`}>School life</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/admissions/`}>Admissions</a><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/#centres`}>Centres</a></>
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body>
<header><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/`}><img width="158" src={`${process.env.NEXT_PUBLIC_SITE_BASE}/logo.webp`} alt="OctoMinds home"/></a><nav>{links}</nav><a className="btn" href={visit}>Plan a visit</a><details><summary>Menu</summary><nav>{links}</nav></details></header>
<Guide/><main>{children}</main>
<a className="mobileVisit btn" href={visit}>Plan a visit</a><footer id="centres"><div><div className="octo"><img src={`${process.env.NEXT_PUBLIC_SITE_BASE}/octo.webp`} alt="OctoMinds"/></div><small>VISIT US IN NAGPUR</small><h2>Seven centres in Nagpur</h2><p>Choose a centre to load Google Maps and ask about a visit.</p>
<Finder/>
<hr/><a href={`${process.env.NEXT_PUBLIC_SITE_BASE}/staff/`}>Staff access</a> · <a href="tel:+918805044455">+91 88050 44455</a> · <a href="mailto:octominds.branding@gmail.com">octominds.branding@gmail.com</a></div></footer></body></html>}
