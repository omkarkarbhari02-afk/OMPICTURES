window.OMOS = window.OMOS || {};
OMOS.DB = (() => {
  const KEY = "omos_state_v2";
  const defaults = {
    version: 2, settings: {brandName:"OM PICTURES",ownerName:"",phone:"",whatsapp:"",email:"",address:"",upiId:"",payeeName:"OM PICTURES",dmTemplate:"Hello {business_name}, I am {sender_name} from OM PICTURES. I help businesses in {city} with professional websites. Would you like to see a demo?", masterDeviceId:"", gistId:"", workerUrl:""},
    clients:[], leads:[], projects:[], reminders:[], paymentRequests:[], transactions:[], invoices:[], quotations:[], rateCards:[], auditTrail:[], bankFeed:[], tasks:[], auth:{configured:false,passwordHash:"",question:"",answerHash:""}, session:{}, sync:{lastSync:null,version:1}
  };
  let state = structuredClone(defaults);
  const clone = v => JSON.parse(JSON.stringify(v));
  function load(){ try { const raw=localStorage.getItem(KEY); if(raw){const parsed=JSON.parse(raw);state={...clone(defaults),...parsed}; for(const k of Object.keys(defaults)) if(Array.isArray(defaults[k])) state[k]=Array.isArray(parsed[k])?parsed[k]:[]; state.settings={...defaults.settings,...(parsed.settings||{})};} } catch(e){console.error("State load failed",e);} return state; }
  function save(){ try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(e){OMOS.toast("Storage limit reached. Export a backup and remove large files.");return false;} }
  function uid(prefix="ID"){return prefix+"-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,7).toUpperCase();}
  function add(collection,record){const item={id:record.id||uid(collection.slice(0,3).toUpperCase()),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),...record};state[collection].unshift(item);save();return item;}
  function update(collection,id,patch){const i=state[collection].findIndex(x=>x.id===id);if(i<0)return null;state[collection][i]={...state[collection][i],...patch,updatedAt:new Date().toISOString()};save();return state[collection][i];}
  function remove(collection,id){const i=state[collection].findIndex(x=>x.id===id);if(i<0)return false;state[collection].splice(i,1);save();return true;}
  function audit(event,details={}){add("auditTrail",{event,details,at:new Date().toISOString()});}
  function exportData(){return JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2);}
  function importData(obj,replace=false){if(!obj||obj.version!==2)throw new Error("Unsupported backup format. Expected version 2.");const allowed=Object.keys(defaults);if(replace){state={...clone(defaults),...obj,settings:{...defaults.settings,...obj.settings}};}else{for(const k of allowed){if(Array.isArray(defaults[k])&&Array.isArray(obj[k])){const ids=new Set(state[k].map(x=>x.id));state[k]=[...state[k],...obj[k].filter(x=>x.id&&!ids.has(x.id))];}}state.settings={...state.settings,...(obj.settings||{})};}save();}
  return {state,load,save,uid,add,update,remove,audit,exportData,importData};
})();
OMOS.DB.load();
