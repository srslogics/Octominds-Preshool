import {fileURLToPath} from 'node:url'
export default {basePath:process.env.WEBSITE_ONLY==='1'?'':'/website',env:{NEXT_PUBLIC_SITE_BASE:process.env.WEBSITE_ONLY==='1'?'':'/website'},outputFileTracingRoot:fileURLToPath(new URL('.',import.meta.url)),output:'export',trailingSlash:true,devIndicators:false}
