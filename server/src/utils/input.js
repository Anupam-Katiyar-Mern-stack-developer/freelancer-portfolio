export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const textHtml=value=>escapeHtml(value).replace(/\r?\n/g,'<br/>');
export const fail=(message,statusCode=400)=>{throw Object.assign(new Error(message),{statusCode});};
export function requiredText(value,label,max=10000){if(typeof value!=='string'||!value.trim()||value.length>max)fail(`${label} is required (max ${max} characters)`);return value.trim();}
