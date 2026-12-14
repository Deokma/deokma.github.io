import {useEffect,useState} from 'react';
import {summarize,resultLabel,type Report} from '../lib/compatibility';
type Device={id:string;name:string;firmware:string[]};
export default function CompatibilityPanel({reports,devices,issue}:{reports:Report[];devices:Device[];issue:string}){
  const [device,setDevice]=useState(devices[0].id);
  const [firmware,setFirmware]=useState(devices[0].firmware[0]);
  useEffect(()=>{try{const p=JSON.parse(localStorage.getItem('pocketlibrary-v1')||'{}');const d=devices.find(x=>x.id===p.device)||devices[0];setDevice(d.id);setFirmware(d.firmware.includes(p.firmware)?p.firmware:d.firmware[0]);}catch{}},[devices]);
  const selected=devices.find(d=>d.id===device)||devices[0];
  const summary=summarize(reports,device,firmware);
  const applicable=reports.filter(r=>r.device===device&&r.firmware===firmware);
  return <section className="panel"><div className="eyebrow">EVIDENCE / DEVICE-SPECIFIC</div><h2>Will it run on my handheld?</h2><div className="compat-select"><label>Device<select aria-label="Device" value={device} onChange={e=>{const d=devices.find(x=>x.id===e.target.value)!;setDevice(d.id);setFirmware(d.firmware.includes(firmware)?firmware:d.firmware[0]);}}>{devices.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></label><label>Firmware<select aria-label="Firmware" value={firmware} onChange={e=>setFirmware(e.target.value)}>{selected.firmware.map(f=><option key={f}>{f}</option>)}</select></label></div><p className={'badge compat-'+summary.status}>{resultLabel[summary.status]} · {summary.verified?'Developer verified':summary.reports?'Reported, not independently tested':'No evidence'}</p>
  {applicable.length===0?<p>No reviewed report for this exact device and firmware. Reports from other devices are not inherited.</p>:applicable.map(r=><article key={r.id} className="report"><h3>{resultLabel[r.status]} — {r.confidence} report</h3><p>{r.observations}</p><dl><dt>Runtime</dt><dd>{r.runtime} {r.runtimeVersion||'(version unknown)'}</dd><dt>Firmware version</dt><dd>{r.firmwareVersion||'Unknown'}</dd><dt>Reported FPS</dt><dd>{r.fpsMin===null?'Unknown':r.fpsMax!==null&&r.fpsMax!==r.fpsMin?r.fpsMin+'–'+r.fpsMax:r.fpsMin}</dd><dt>Configuration</dt><dd>{r.settings}</dd><dt>Test date</dt><dd>{r.testedAt||'Not provided'}</dd></dl><a href={r.source} rel="noopener noreferrer">Read original evidence ↗</a></article>)}
  {reports.length>applicable.length&&<details><summary>Reports for other device/firmware combinations ({reports.length-applicable.length})</summary><ul>{reports.filter(r=>r.device!==device||r.firmware!==firmware).map(r=><li key={r.id}>{devices.find(d=>d.id===r.device)?.name||r.device} · {r.firmware} · <a href={r.source}>{resultLabel[r.status]}</a></li>)}</ul></details>}
  <p><a href={issue}>Submit a compatibility report ↗</a></p></section>;
}
