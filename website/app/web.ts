export async function request(path:string,data?:unknown,token='',method=data?'POST':'GET'){
 const r=await fetch(process.env.NEXT_PUBLIC_SITE_BASE+'/web/'+path,{signal:AbortSignal.timeout(20000),method,cache:'no-store',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:data?JSON.stringify(data):undefined}).catch(()=>{throw Error("Could not confirm the request. Check your connection before trying again.")})
 const result=await r.json().catch(()=>null)
 if(!r.ok||!result)throw Error(typeof result?.detail==='string'?result.detail:r.status===422?'Check all required fields and links.':'Service unavailable. Please try again.')
 return result
}
export const categories=['Gallery','Event','Parent story','Blog']
export type Story={id:string,category:string,title:string,body:string,media:string,captions:string,day:string,approved:boolean,published:boolean,updated:string}
