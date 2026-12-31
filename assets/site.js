(()=>{"use strict";
// Tranquilitas destination sites: request form (31 Dec 2026). Config comes from window.TQ_CONFIG.
const cfg=window.TQ_CONFIG||{name:"",timezone:"UTC",rates:{},multi:false};
const zone=cfg.timezone||"UTC",rates=cfg.rates||{},WA="12428168286";
const $=id=>document.getElementById(id);
const form=$("bookingForm"),dlg=$("bookingDialog"),result=$("bookingResult"),nav=$("siteNav"),toggle=$("navToggle");
const NAMES={swedish:"Swedish massage",deep:"Deep tissue massage",couples:"Couples massage (two therapists)",couples1t:"Couples massage (one therapist, back to back)",aromatherapy:"Aromatherapy massage",lomi:"Lomi Lomi massage",allinclusive:"All-inclusive experience",group:"Group or event",yacht:"Yacht massage"};
function parts(date){const p=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date),o={};p.forEach(x=>{if(x.type!=="literal")o[x.type]=x.value});return{date:o.year+"-"+o.month+"-"+o.day,time:o.hour+":"+o.minute}}
const minDate=()=>parts(new Date(Date.now()+6*3600000));
if(toggle&&nav){toggle.addEventListener("click",()=>{const on=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(on));toggle.textContent=on?"×":"☰"});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false")}))}
function pick(){if(!form)return{};const [service,duration]=(form.elements.treatment.value||"|").split("|");return{service,duration}}
function priceFor(area,service,duration){const k=service+"|"+duration;return rates[(area||"")+"|"+k]||rates[k]||null}
function summary(){if(!form)return;const {service,duration}=pick(),area=form.elements.area.value,guests=form.elements.guests.value;
 if(service==="couples"||service==="couples1t")form.elements.guests.value="2";
 const bits=[service?NAMES[service]:null,duration&&duration!=="other"?duration+" min":null,guests?guests+(guests==="1"?" guest":" guests"):null,area||null].filter(Boolean);
 $("summaryDetails").textContent=bits.length?bits.join(" · "):"Choose a treatment";
 const p=service?priceFor(cfg.multi?area:"",service,duration):null;
 $("summaryPrice").textContent=p?(p[1]==="from"?"From "+p[0]:"Estimated from "+p[0]):(service?"Quoted with your request":"");
 $("summaryNote").textContent=p&&p[1]!=="from"?"Subject to therapist availability and final quote.":"Your price is confirmed before you pay."}
function open(btn){if(!form)return;const t=btn?.dataset?.service,a=btn?.dataset?.area;
 if(t&&[...form.elements.treatment.options].some(o=>o.value===t))form.elements.treatment.value=t;
 if(a&&[...form.elements.area.options].some(o=>o.value===a))form.elements.area.value=a;
 form.elements.date.min=minDate().date;summary();
 if(dlg){dlg.showModal();document.body.style.overflow="hidden"}else{form.scrollIntoView({behavior:"smooth",block:"start"})}
 setTimeout(()=>form.elements.treatment.focus(),120)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-enquiry]");if(b){e.preventDefault();open(b)}});
document.querySelectorAll("[data-close-dialog]").forEach(x=>x.addEventListener("click",()=>dlg?.close()));
dlg?.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});dlg?.addEventListener("close",()=>{document.body.style.overflow=""});
if(form){form.elements.date.min=minDate().date;form.addEventListener("input",summary);form.addEventListener("change",summary);summary();
 const q=new URLSearchParams(location.search);if(q.get("treatment")||q.get("area"))open({dataset:{service:q.get("treatment")||"",area:q.get("area")||""}})}
function say(msg){if(!result)return;result.textContent=msg;result.scrollIntoView({block:"nearest",behavior:"smooth"})}
const cut=(s,n=1300)=>String(s||"").trim().slice(0,n);
function details(){const f=new FormData(form),{service,duration}=pick();return{service,duration,guests:cut(f.get("guests")),area:cut(f.get("area")),property:cut(f.get("property")),date:cut(f.get("date")),time:cut(f.get("time")),name:cut(f.get("name")),phone:cut(f.get("phone")),email:cut(f.get("email")),notes:cut(f.get("notes")),website:cut(f.get("website"))}}
function check(d){if(d.website)return "Please try again.";if(!d.service)return "Choose a treatment.";if(!d.area||!d.property)return "Tell us where you're staying.";if(!d.date||!d.time)return "Choose a date and start time.";
 const mn=minDate();if(d.date+"T"+d.time<mn.date+"T"+mn.time)return "Please choose a start at least 6 hours from now ("+cfg.name+" time).";
 if(d.time<"10:00"||d.time>"19:00")return "Start times are 10am to 7pm, "+cfg.name+" time.";
 if(d.date>parts(new Date(Date.now()+366*86400000)).date)return "Please choose a date within the next year.";
 if(!d.name||!d.phone)return "Add your name and WhatsApp or phone number.";return ""}
function text(d){const p=priceFor(cfg.multi?d.area:"",d.service,d.duration);
 return "Hi Tranquilitas, I'd like to request a massage in "+cfg.name+".\n\n"+[["Treatment",NAMES[d.service]||d.service],["Length",d.duration==="other"?"To discuss":d.duration+" minutes"],["Guests",d.guests],["Area",d.area],["Hotel / address",d.property],["Date",d.date],["Start time",d.time+" ("+cfg.name+" time)"],["Name",d.name],["Phone",d.phone],["Email",d.email||"-"],["Notes",d.notes||"-"],["Price shown",p?(p[1]==="from"?"From ":"Estimated from ")+p[0]:"Quote"],["Page",location.href]].map(x=>x[0]+": "+x[1]).join("\n")}
async function submit(e){e.preventDefault();if(!form.reportValidity())return;const d=details(),v=check(d);if(v){say(v);return}
 const mode=e.submitter?.value||"whatsapp",msg=text(d);
 if(mode==="whatsapp"){const a=document.createElement("a");a.href="https://wa.me/"+WA+"?text="+encodeURIComponent(msg);a.target="_blank";a.rel="noopener noreferrer";a.textContent="tap here to open WhatsApp";window.open(a.href,"_blank","noopener");result.replaceChildren(document.createTextNode("Your request is ready in WhatsApp. Press Send there. If WhatsApp didn't open, "),a,document.createTextNode("."));return}
 const btn=e.submitter;if(btn)btn.disabled=true;say("Sending…");
 try{const r=await fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...d,source:location.pathname})});const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||"Email is unavailable right now.");say("Request sent. Reference "+j.reference+". We'll reply on WhatsApp or by email with availability and your price.");form.reset();summary()}
 catch(err){const m=Object.assign(document.createElement("a"),{href:"mailto:info@massagebahamas.com?subject="+encodeURIComponent(cfg.name+" massage request")+"&body="+encodeURIComponent(msg),textContent:"send it from your email app"});result.replaceChildren(document.createTextNode("We couldn't send that by email. Use WhatsApp, or "),m,document.createTextNode("."))}
 finally{if(btn)btn.disabled=false}}
form?.addEventListener("submit",submit);
})();
