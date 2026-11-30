export const DAY=86400000;
export const daysSince=(date,now=Date.now())=>Math.max(0,Math.floor((now-Date.parse(date))/DAY));
export const phoneKey=phone=>String(phone).startsWith('demo-')?String(phone):(String(phone).replace(/\D/g,'')||String(phone));
export function groupFor(client,now=Date.now()){
 if(client.optOut||(client.nextBooking&&Date.parse(client.nextBooking)>=now))return null;
 if(client.lastContact)return client.stage==='critical'&&daysSince(client.lastContact,now)>=7?'critical':'waiting';
 const days=daysSince(client.lastBooking,now);return days>=30?'30':days>=14?'14':null;
}
export function eligible(clients,client,now=Date.now()){
 const phone=phoneKey(client.phone);if(!phone||!['14','30','critical'].includes(groupFor(client,now)))return false;
 return !clients.some(c=>phoneKey(c.phone)===phone&&(c.optOut||(c.nextBooking&&Date.parse(c.nextBooking)>=now)||(c.lastContact&&daysSince(c.lastContact,now)<7)));
}
export function recipients(clients,ids,now=Date.now()){
 const seen=new Set();return clients.filter(c=>{const p=phoneKey(c.phone);if(!ids.includes(c.id)||!eligible(clients,c,now)||seen.has(p))return false;seen.add(p);return true;});
}
export function reviewFollowups(clients,now=Date.now()){
 let critical=0,returned=0;
 for(const c of clients){if(!c.lastContact||c.stage!=='waiting'||daysSince(c.lastContact,now)<7)continue;
 const booked=clients.some(other=>phoneKey(other.phone)===phoneKey(c.phone)&&((other.nextBooking&&Date.parse(other.nextBooking)>=now)||Date.parse(other.lastBooking)>Date.parse(c.lastContact)));
 if(booked){c.lastContact=null;c.stage=null;returned++;}else{c.stage='critical';critical++;}}
 return {critical,returned};
}
export function personalize(template,client){return template.replace(/\{(?:name|nome|pet)\}/g,token=>token==='{pet}'?client.pet:client.name.split(' ')[0]);}
const gsmBasic="@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ ÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
export function smsInfo(message){let units=0,unicode=false;for(const char of message){if(gsmBasic.includes(char))units++;else if('^{}\\[~]|€'.includes(char))units+=2;else unicode=true;}if(unicode)units=message.length;const limit=unicode?70:160;return {units,encoding:unicode?'Unicode':'GSM-7',limit,segments:units?Math.ceil(units/(units>limit?(unicode?67:153):limit)):0};}
export function simulateCampaign(state,ids,template,now=Date.now()){
 const selected=recipients(state.clients,ids,now);if(!template.trim()||!selected.length)return 0;
 const phones=new Set(selected.map(c=>phoneKey(c.phone)));
 for(const c of state.clients.filter(c=>phones.has(phoneKey(c.phone)))){c.lastContact=new Date(now).toISOString();c.stage='waiting';}
 state.history.unshift({id:crypto.randomUUID(),at:new Date(now).toISOString(),names:selected.map(c=>c.name),count:selected.length,template,messages:selected.map(c=>({name:c.name,pet:c.pet,text:personalize(template,c)}))});return selected.length;
}
export const DEFAULT_MESSAGE="Hi {name}! We haven't seen {pet} here in a while at Automatic SMS. How about scheduling a new appointment?";
export function createDemo(now=Date.now()){
 const ago=d=>new Date(now-d*DAY).toISOString();
 const raw=[['Emma Wilson','Luna','Shih Tzu',17],['Marina Souza','Thor','Golden Retriever',21],['Rafael Lima','Mel','Poodle',26],['Julia Costa','Bidu','Mixed Breed',28,3,'waiting'],['Pedro Alves','Nina','Husky',29,null,null,true],['Oliver Taylor','Milo','Cavoodle',34],['Charlotte Brown','Bella','Maltese',42],['Noah Williams','Charlie','Border Collie',31],['Ava Walker','Willow','Pomeranian',48,12,'critical'],['Lucas Hall','Buddy','Golden Retriever',65,15,'critical'],['Grace Young','Poppy','Cavoodle',24,8,'waiting'],['Chloe Wright','Ziggy','Terrier',22,8,'waiting',false,true],['Ethan Scott','Leo','Labrador',20,null,null,false,true],['Lily Baker','Frankie','Dachshund',5]];
 return {version:1,clients:raw.map((r,i)=>({id:'demo-'+i,name:r[0],pet:r[1],breed:r[2],lastBooking:ago(r[3]),lastContact:r[4]?ago(r[4]):null,stage:r[5]||null,optOut:!!r[6],nextBooking:r[7]?ago(-3):null,phone:'demo-phone-'+i})),history:[],preferences:{message:DEFAULT_MESSAGE}};
}

