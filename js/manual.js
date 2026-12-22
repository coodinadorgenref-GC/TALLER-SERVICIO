/* Manual de procesos: touch points de servicio (borrador).
   Contenido inicial en MAN_DEF; el administrador lo edita desde la app y se
   comparte por la configuración del taller (clave manual_procesos). */
const MAN_DEF=[
 {id:'TP09',n:'Cita de servicio',w:11.7,e:'m',ap:'Agenda',
  obj:'Que cada moto llegue con un servicio y un tiempo estimado definidos.',
  hoy:'Las motos se atienden conforme llegan; no hay citas ni tiempos medidos y el precio es empírico.',
  pasos:['Preguntar qué servicio necesita la moto','Registrar la cita en la Agenda con el tipo de servicio','Dar una hora estimada de entrega','Confirmar la cita por WhatsApp un día antes'],
  resp:'Asesor de servicio',med:'Órdenes con cita y tiempo real por tipo de servicio'},
 {id:'TP10',n:'Bienvenida al cliente',w:11.1,e:'m',ap:'Recepción',
  obj:'Documentar la moto y acordar el trabajo con el cliente presente.',
  hoy:'El cliente cuenta su situación (reparación, garantía, diagnóstico o mantenimiento), se va y meten la moto al taller.',
  pasos:['Datos del cliente y la moto (placa o VIN, km)','Motivo con sus palabras y tipo de orden','Fotos de recorrido en Carrocería','Tiempo y costo estimado','Firma de autorización; el cliente se retira'],
  resp:'Asesor de servicio',med:'Órdenes con fotos y firma'},
 {id:'TP11',n:'Diagnóstico',w:0.5,e:'p',ap:'Taller',obj:'',hoy:'',pasos:[],resp:'',med:''},
 {id:'TP12',n:'Trabajo adicional',w:1.1,e:'p',ap:'Cotización',obj:'',hoy:'',pasos:[],resp:'',med:''},
 {id:'TP13',n:'Realización del trabajo',w:1.3,e:'p',ap:'Taller',obj:'',hoy:'',pasos:[],resp:'',med:''},
 {id:'TP14',n:'Inspección del trabajo realizado',w:3.1,e:'p',ap:'Lavado (por definir)',obj:'',hoy:'',pasos:[],resp:'',med:''},
 {id:'TP15',n:'Entrega al cliente',w:11.7,e:'m',ap:'Entregado',
  obj:'Entregar la moto explicando lo que se hizo y cerrar la orden con el cliente presente.',
  hoy:'Se manda un mensaje y a veces se llama al cliente.',
  pasos:['Revisión final del jefe de taller antes de avisar','Avisar siempre por WhatsApp con un mensaje fijo (moto lista, horario y monto)','Entregar con el cliente presente: explicar lo hecho y mostrar las piezas cambiadas','Cobrar, pasar la orden a Entregado y confirmar el WhatsApp del cliente'],
  resp:'Asesor de servicio y jefe de taller',med:'Entregas a tiempo y aviso al cliente'},
 {id:'TP16',n:'Seguimiento de servicio',w:1.5,e:'p',ap:'Seguimientos',obj:'',hoy:'',pasos:[],resp:'',med:''}
];
let manSel='TP10',manEd=false;
const manAdmin=()=>!!(sesion&&sesion.esAdmin);
const manFmt=n=>String(Math.round((+n||0)*10)/10);
function manNorm(L){return(Array.isArray(L)?L:[]).filter(x=>x&&typeof x==='object'&&x.id).map(x=>({id:String(x.id).slice(0,12),n:String(x.n||'').slice(0,80),w:+x.w||0,e:x.e==='m'?'m':'p',ap:String(x.ap||'').slice(0,40),obj:String(x.obj||'').slice(0,300),hoy:String(x.hoy||'').slice(0,400),pasos:(Array.isArray(x.pasos)?x.pasos:[]).map(p=>String(p).slice(0,200)).slice(0,15),resp:String(x.resp||'').slice(0,80),med:String(x.med||'').slice(0,120)}))}
function manDatos(){const m=S.manual;return m&&Array.isArray(m.tps)&&m.tps.length?m.tps:MAN_DEF}
function manDet(x){
 if(manEd&&manAdmin())return manForm(x);
 const P=x.pasos||[],vacio=!x.obj&&!x.hoy&&!P.length;
 return`<div class="mn-d">${x.ap?`<div>En la app: <span class="chip n">${esc(x.ap)}</span></div>`:''}${vacio?'<p class="mut">Aún sin mapear. Se completa al definir cómo se hace hoy en el taller.</p>':''}${x.obj?`<p>${esc(x.obj)}</p>`:''}${x.hoy?`<h3 class="mn-h">Cómo se hace hoy</h3><p class="mut">${esc(x.hoy)}</p>`:''}${P.length?`<h3 class="mn-h">Pasos</h3><ol class="mn-p">${P.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:''}${x.resp||x.med?`<div class="mn-g"><div><span class="mn-k">Responsable</span>${esc(x.resp||'Por definir')}</div><div><span class="mn-k">Se mide</span>${esc(x.med||'Por definir')}</div></div>`:''}${manAdmin()?'<div class="row"><button type="button" class="btn sm" data-a="manEdit">Editar</button></div>':''}</div>`}
function manForm(x){
 return`<div class="mn-d"><div class="row wrap"><label class="f">Estado<select id="mn-e"><option value="m" ${x.e==='m'?'selected':''}>Mapeado</option><option value="p" ${x.e!=='m'?'selected':''}>Pendiente</option></select></label><label class="f">En la app<input id="mn-ap" value="${esc(x.ap)}" maxlength="40" autocomplete="off"></label></div><label class="f">Objetivo<textarea id="mn-o" maxlength="300">${esc(x.obj)}</textarea></label><label class="f">Cómo se hace hoy<textarea id="mn-h" maxlength="400">${esc(x.hoy)}</textarea></label><label class="f">Pasos (uno por línea)<textarea id="mn-ps" maxlength="900" rows="5">${esc((x.pasos||[]).join('\n'))}</textarea></label><div class="row wrap"><label class="f">Responsable<input id="mn-r" value="${esc(x.resp)}" maxlength="80" autocomplete="off"></label><label class="f">Se mide<input id="mn-m" value="${esc(x.med)}" maxlength="120" autocomplete="off"></label></div><div class="row"><button type="button" class="btn pri" data-a="manSave">Guardar</button><button type="button" class="btn" data-a="manCancel">Cancelar</button></div></div>`}
function manualV(){
 const L=manDatos(),tot=L.reduce((a,x)=>a+(+x.w||0),0)||1,ok=L.filter(x=>x.e==='m'),pk=ok.reduce((a,x)=>a+(+x.w||0),0),pct=Math.round(pk/tot*100);
 const pend=S.manualPend?'<span class="chip w">Pendiente de sincronizar</span>':'';
 const rows=L.map(x=>{const on=x.id===manSel;return`<button type="button" class="mn-r${on?' on':''}" data-a="manSel" data-k="${esc(x.id)}" aria-expanded="${on}"><span class="mn-c">${esc(x.id)}</span><span class="mn-n">${esc(x.n)}</span><span class="mn-w">${manFmt(x.w)}%</span><span class="chip ${x.e==='m'?'g':'n'}">${x.e==='m'?'Mapeado':'Pendiente'}</span></button>${on?manDet(x):''}`}).join('');
 return`<div class="mn"><div class="ph"><h2>Manual de procesos</h2><span class="chip w">Borrador</span>${pend}</div><p class="mut mn-s">Touch points de servicio. Mapeados ${ok.length} de ${L.length}: ${pct}% del peso de Servicio.${manAdmin()?'':' Solo el administrador puede editarlo.'}</p><section class="cl-card mn-l" aria-label="Touch points de servicio">${rows}</section></div>`}
function rxManual(cfg){const v=cfg&&cfg.manual_procesos;if(!v||S.manualPend)return;try{const j=typeof v==='string'?JSON.parse(v):v,n=manNorm(j&&j.tps);if(n.length&&JSON.stringify(n)!==JSON.stringify(manDatos())){S.manual={tps:n};save();if(view==='man'&&!manEd&&!escribiendo())renderMain()}}catch{}}
async function subeManual(){if(!S.manualPend)return'ok';try{const x=await api.taller({action:'guardarConfig',cfgK:'manual_procesos',cfgV:JSON.stringify({tps:(S.manual&&S.manual.tps)||MAN_DEF})});if(x&&x.success){S.manualPend=false;save();return'ok'}return/inv[aá]lida/i.test((x&&x.message)||'')?'viejo':'error'}catch{return'error'}}
Object.assign(acts,{
 manSel:d=>{manSel=manSel===d.k?null:d.k;manEd=false;renderMain()},
 manEdit:()=>{if(!manAdmin())return;manEd=true;renderMain()},
 manCancel:()=>{manEd=false;renderMain()},
 manSave:()=>{if(!manAdmin()||!manSel)return;
  const g=id=>(document.getElementById(id)||{}).value||'',L=manNorm(manDatos()),t=L.find(x=>x.id===manSel);if(!t)return;
  t.e=g('mn-e')==='m'?'m':'p';t.ap=g('mn-ap').trim();t.obj=g('mn-o').trim();t.hoy=g('mn-h').trim();
  t.pasos=g('mn-ps').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,15);t.resp=g('mn-r').trim();t.med=g('mn-m').trim();
  S.manual={tps:manNorm(L)};S.manualPend=true;manEd=false;save();renderMain();
  subeManual().then(r=>{if(view==='man'&&!manEd&&!escribiendo())renderMain();
   if(r==='ok')toast('Manual guardado');
   else if(r==='viejo')toast('Se guardó en este dispositivo. Actualiza el script del taller para compartir el manual con las demás pantallas.','inf');
   else toast('Sin conexión: el manual se compartirá al sincronizar','inf')})}
});
