import {programs,Enquire,Art} from '../../content'
type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return programs.map(([slug])=>({slug}))}
async function get({params}:Props){const {slug}=await params;return programs.find(p=>p[0]===slug)!}
export async function generateMetadata(props:Props){const [,title,,description]=await get(props);return {title,description}}
export default async function Program(props:Props){const [,name,tag,body,idea,question]=await get(props);return <article className="read"><a className="more" href={`${process.env.NEXT_PUBLIC_SITE_BASE}/programs/`}>← All programs</a><Art i={programs.findIndex(p=>p[1]===name)}/><h1>{name}</h1><h2>{tag}</h2><p>{body}</p><aside><h3>Try this together</h3>{idea}</aside><h3>A question for your visit</h3><p>{question}</p><Enquire topic={name}/></article>}
