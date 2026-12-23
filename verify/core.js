/* LATTIVANE: deterministic documentation-stage comparison; not a security test. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.QuantumVerify=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const thresholds={proposal:1,testing:2,mainnet:3,default:4};
const codes=["proposal","testing","mainnet","default","secure"];
const validStage=s=>s===null||(Number.isInteger(s)&&s>=0&&s<=4);
function validate(data){
 if(!data||data.schema!==1||!data.snapshot||!/^\d{4}-\d{2}-\d{2}$/.test(data.snapshot.reviewed)||!Array.isArray(data.networks))throw Error("Unsupported snapshot");
 const ids=new Set();
 for(const row of data.networks){
  if(typeof row.ticker!=="string"||!row.ticker||ids.has(row.ticker)||typeof row.network!=="string"||!validStage(row.stage)||!Array.isArray(row.sources)||row.sources.some(u=>{try{return new URL(u).protocol!=="https:"}catch{return true}}))throw Error("Invalid network record");
  ids.add(row.ticker);
 }
 if(ids.size!==data.snapshot.total||data.networks.filter(r=>r.stage!==null).length!==data.snapshot.classified||data.networks.filter(r=>r.stage>=3).length!==data.snapshot.mainnet)throw Error("Snapshot counts disagree");
 return data;
}
function evaluate(record,claim){
 if(!record||!validStage(record.stage)||!codes.includes(claim))throw Error("Invalid comparison");
 if(claim==="secure")return "out_of_scope";
 if(record.stage===null)return "insufficient";
 return record.stage>=thresholds[claim]?"documented":"not_established";
}
function card(data,ticker,claim){
 const row=data.networks.find(r=>r.ticker===ticker);if(!row)throw Error("Unknown ticker");
 return {schema:1,reviewed:data.snapshot.reviewed,ticker:row.ticker,network:row.network,scope:"documented transaction authorization",stage:row.stage,claim,outcome:evaluate(row,claim),sources:[...row.sources],question:row.question??null,methodology:"https://github.com/Lattivane/quantum-intelligence/blob/main/METHODOLOGY.md",dataset:"https://lattivane.com/verify/snapshot.json"};
}
function baseline(data,ticker){
 const row=data.networks.find(r=>r.ticker===ticker);
 if(!row)throw Error("Unknown ticker");
 return {reviewed:data.snapshot.reviewed,stage:row.stage,sources:[...row.sources].sort()};
}
function changes(previous,current){
 if(!current)return ["missing"];
 if(!previous||!validStage(previous.stage)||!Array.isArray(previous.sources)||typeof previous.reviewed!=="string")return ["no_baseline"];
 if(current.reviewed<previous.reviewed)return ["older_snapshot"];
 const result=[];
 if(previous.stage!==current.stage)result.push("stage");
 if(JSON.stringify([...previous.sources].sort())!==JSON.stringify([...current.sources].sort()))result.push("sources");
 if(previous.reviewed!==current.reviewed)result.push("date");
 return result;
}
return {validate,evaluate,card,baseline,changes,codes};
});
