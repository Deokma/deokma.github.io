export type Result='perfect'|'playable'|'limited'|'unplayable'|'unsupported';
export type Report={
  id:string;implementationId:string;device:string;firmware:string;firmwareVersion:string|null;
  runtime:string;runtimeVersion:string|null;status:Result;confidence:'community'|'developer';
  fpsMin:number|null;fpsMax:number|null;settings:string;observations:string;
  testedAt:string|null;reviewedAt:string;source:string;
};
export type Summary={status:Result|'untested'|'conflicting';reports:number;verified:boolean};
export function summarize(reports:Report[],device:string,firmware:string):Summary{
  const applicable=reports.filter(r=>r.device===device&&r.firmware===firmware);
  if(!applicable.length)return {status:'untested',reports:0,verified:false};
  const results=new Set(applicable.map(r=>r.status));
  if(results.size!==1)return {status:'conflicting',reports:applicable.length,verified:false};
  const status=applicable[0].status;
  const verified=applicable.some(r=>r.confidence==='developer'&&r.firmwareVersion!==null&&r.runtimeVersion!==null&&r.testedAt!==null);
  return {status,reports:applicable.length,verified};
}
export function validateReport(r:Report){
  const date=(x:unknown)=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));
  if(!r.id||!r.implementationId||!r.device||!r.firmware||!r.runtime||
    !['perfect','playable','limited','unplayable','unsupported'].includes(r.status)||
    !['community','developer'].includes(r.confidence)||
    !date(r.reviewedAt)||(r.testedAt!==null&&!date(r.testedAt))||
    !r.settings||!r.observations||!/^https:\/\//.test(r.source)||
    [r.fpsMin,r.fpsMax].some(n=>n!==null&&(!Number.isFinite(n)||n<0))||
    (r.fpsMin!==null&&r.fpsMax!==null&&r.fpsMin>r.fpsMax))throw new Error('Invalid compatibility report: '+r.id);
}
export const resultLabel:Record<Summary['status'],string>={perfect:'Perfect',playable:'Playable',limited:'Limited',unplayable:'Unplayable',unsupported:'Unsupported',untested:'Untested',conflicting:'Conflicting reports'};
