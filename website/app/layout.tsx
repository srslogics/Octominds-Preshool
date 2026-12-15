import {Guide,Finder} from './features'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/caveat'
import './style.css'
export const metadata={title:{default:'OctoMinds Preschool & Daycare | Nagpur',template:'%s | OctoMinds Nagpur'},description:'Explore preschool programs, play-based learning and daycare at OctoMinds in Nagpur.'}
const visit='/website/admissions/#visit'
const links=<><a href="/website/about/">About us</a><a href="/website/programs/">Programs</a><a href="/website/approach/">Our approach</a><a href="/website/life/">School life</a><a href="/website/admissions/">Admissions</a><a href="/website/#centres">Centres</a></>
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body>
<header><a href="/website/"><img width="158" src="/website/logo.png" alt="OctoMinds home"/></a><nav>{links}</nav><a className="btn" href={visit}>Plan a visit</a><details><summary>Menu</summary><nav>{links}</nav></details></header>
<Guide/><main>{children}</main>
<a className="mobileVisit btn" href={visit}>Plan a visit</a><footer id="centres"><div><div className="octo"><img src="/website/octo.png" alt="OctoMinds"/></div><small>VISIT US IN NAGPUR</small><h2>Seven centres in Nagpur</h2><p>Choose a centre to load Google Maps and ask about a visit.</p>
<Finder/>
<hr/><a href="/website/staff/">Staff access</a> · <a href="tel:+918805044455">+91 88050 44455</a> · <a href="mailto:hello@octominds.co.in">hello@octominds.co.in</a></div></footer></body></html>}
