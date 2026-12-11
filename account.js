(()=>{
const AK='alerta_vecinal_account_v1',SK='alerta_vecinal_session',TV='2026-12-2',CONTACT='soporte@tudominio.com';
const enc=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let acc=null;try{acc=JSON.parse(localStorage.getItem(AK))}catch(e){}
const queue=[];let open_=false;
async function hash(p,s){if(!(window.crypto&&crypto.subtle))return'x'+btoa(s+p);const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:120000},k,256))}
const LEG={
t:`<h2>Términos y condiciones</h2><p class="av-m">Versión ${TV}</p>
<h3>1. Qué es SOS Hogar GT</h3><p>Es una herramienta comunitaria para avisar rápido a tus vecinos, a la seguridad de tu colonia y a tus contactos de confianza cuando tienes una emergencia. No es un servicio oficial de emergencias y no reemplaza a la policía, los bomberos ni los servicios médicos. En una emergencia grave, llama primero al número oficial de emergencias de tu país.</p>
<h3>2. Tu cuenta</h3><p>Debes tener 18 años o más. Eres responsable de que tus datos sean ciertos y de cuidar tu contraseña. Tu cuenta y tus datos se guardan en tu teléfono.</p>
<h3>3. Uso responsable</h3><p>Usa las alertas solo en situaciones reales. Están prohibidas las falsas alarmas, las bromas, el acoso, el uso de datos de otras personas sin su permiso y cualquier uso ilegal. El uso indebido puede tener consecuencias legales para ti.</p>
<h3>4. Cómo se envían las alertas</h3><p>Al activar el botón SOS, la app prepara un mensaje con tu nombre, teléfono, dirección, notas y ubicación, y lo ofrece por WhatsApp y llamada a tus contactos. Si configuraste un envío automático (webhook), también se envía a esa dirección. Tú decides a quién se avisa.</p>
<h3>5. Sin garantía de entrega</h3><p>El funcionamiento depende de tu señal de internet y GPS, de tu batería y de servicios de terceros como WhatsApp o tu operador. No podemos garantizar que una alerta llegue, que sea leída ni que alguien responda a tiempo. Por eso la app es un apoyo y no una garantía de seguridad.</p>
<h3>6. Limitación de responsabilidad</h3><p>En la medida que permita la ley, los responsables de la app no responden por daños, pérdidas o lesiones derivados de fallas de conexión, de servicios de terceros, de datos incorrectos o del uso indebido de la aplicación.</p>
<h3>7. Contactos de terceros</h3><p>Al guardar el número de otra persona confirmas que tienes su permiso para usarlo en esta app.</p>
<h3>8. Cambios y contacto</h3><p>Podemos actualizar estos términos. Si cambian de forma importante, te pediremos aceptarlos de nuevo. Se aplican las leyes de Guatemala. Contacto: ${CONTACT}</p>`,
p:`<h2>Política de privacidad</h2><p class="av-m">Versión ${TV}</p>
<h3>Qué datos usamos</h3><p>Tu nombre, teléfono, colonia, dirección, ficha médica y notas de emergencia opcionales (todo en tu teléfono). El audio o la foto de emergencia solo se crean si tú lo eliges y se quedan en tu teléfono hasta que los compartes, tus contactos de confianza y el historial de alertas. Se guardan solo en tu teléfono; no tenemos servidores que los almacenen.</p>
<h3>Ubicación</h3><p>Usamos el GPS para mostrar tu posición y para incluirla en la alerta cuando la activas. También puede incluir el nivel de batería de tu teléfono. No te rastreamos en segundo plano. Tu ficha médica se incluye en el mensaje de alerta que envías. Puedes quitar el permiso en los ajustes de tu teléfono.</p>
<h3>Con quién se comparte</h3><p>Solo cuando activas una alerta: el mensaje llega a los contactos que elijas por WhatsApp o llamada y, si lo configuraste, al servicio de automatización (Make, n8n, Zapier) cuya dirección indicaste. El mapa se descarga de OpenStreetMap. Estos servicios tienen sus propias políticas. No vendemos tus datos ni mostramos publicidad.</p>
<h3>Tus derechos</h3><p>Puedes corregir tus datos en "Mi hogar". Con "Eliminar mi cuenta y datos" borras todo de este teléfono al instante; no se puede deshacer. Los mensajes que ya enviaste por WhatsApp o al webhook quedan en esos servicios.</p>
<h3>Seguridad</h3><p>Tu contraseña se guarda cifrada en tu dispositivo y nunca se envía a ningún servidor.</p>
<h3>Contacto</h3><p>Dudas sobre privacidad: ${CONTACT}</p>`};
const G=()=>document.getElementById('av-gate');
function screen(title,sub,body){let g=G();if(!g){g=document.createElement('div');g.id='av-gate';document.body.appendChild(g)}g.hidden=false;
 g.innerHTML=`<div class="av-top"><div class="av-logo"></div><h1>${title}</h1><p>${sub}</p></div><div class="av-sheet"><div class="av-in">${body}</div></div>`;g.scrollTop=0;return g}
function legalView(k,back){screen(k==='t'?'Términos y condiciones':'Política de privacidad','SOS Hogar GT',`<div class="av-legal">${LEG[k]}</div>${back?'<button class="av-b sec" id="avx">Volver</button>':''}`);if(back)document.getElementById('avx').onclick=back}
function start(){const h=location.hash;
 if(h==='#terminos'||h==='#privacidad')return legalView(h==='#terminos'?'t':'p');
 if(!acc)return reg();if(acc.tv!==TV)return reaccept();if(localStorage.getItem(SK)!=='1')return login();enter()}
function enter(){G()&&(G().hidden=true);if(!open_){open_=true;queue.splice(0).forEach(f=>f())}}
function reg(){screen('Crea tu cuenta','Tu red de seguridad vive en este teléfono y solo se comparte cuando tú activas una alerta.',`
<label class="av-l">Nombre completo<input id="rn" class="av-i" autocomplete="name"></label>
<label class="av-l">Teléfono celular (con código de país)<input id="rp" class="av-i" type="tel" inputmode="tel" placeholder="502 5555 5555"></label>
<label class="av-l">Contraseña (mínimo 6 caracteres)<input id="r1" class="av-i" type="password" autocomplete="new-password"></label>
<label class="av-l">Repite la contraseña<input id="r2" class="av-i" type="password" autocomplete="new-password"></label>
<label class="av-c"><input type="checkbox" id="rt"><span>Tengo 18 años o más y acepto los <a href="#" id="lt">Términos y condiciones</a> y la <a href="#" id="lp">Política de privacidad</a>.</span></label>
<p class="av-e" id="re"></p><button class="av-b" id="rb">Crear cuenta</button>`);
 document.getElementById('lt').onclick=e=>{e.preventDefault();legalView('t',reg)};document.getElementById('lp').onclick=e=>{e.preventDefault();legalView('p',reg)};
 const v={};['rn','rp'].forEach(i=>v[i]='');
 document.getElementById('rb').onclick=async()=>{const n=rn.value.trim(),p=rp.value.replace(/\D/g,''),a=r1.value,e=m=>re.textContent=m;
  if(n.length<3)return e('Escribe tu nombre completo.');if(p.length<8||p.length>15)return e('Escribe un teléfono válido con código de país.');
  if(a.length<6)return e('La contraseña necesita al menos 6 caracteres.');if(a!==r2.value)return e('Las contraseñas no coinciden.');
  if(!rt.checked)return e('Para continuar debes aceptar los términos y la política de privacidad.');
  const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);acc={name:n,phone:p,salt,hash:await hash(a,salt),tv:TV,at:new Date().toISOString()};
  localStorage.setItem(AK,JSON.stringify(acc));localStorage.setItem(SK,'1');
  try{if(!appState.profile.name)appState.profile.name=n;if(!appState.profile.phone)appState.profile.phone='+'+p;saveState();syncProfileUI()}catch(x){}
  screen('Un último paso','Para avisar dónde estás',`<p>SOS Hogar GT usa tu ubicación solo cuando la consultas o activas una alerta, para que tus contactos sepan dónde ayudarte. Cuando el teléfono te lo pida, elige <b>permitir</b>.</p><button class="av-b" id="ok">Entendido</button>`);document.getElementById('ok').onclick=enter}}
function reaccept(){screen('Actualizamos los términos','Revísalos para seguir usando la app',`<div class="av-legal">${LEG.t}</div><label class="av-c"><input type="checkbox" id="ra"><span>Acepto los términos y la política de privacidad actualizados.</span></label><p class="av-e" id="re"></p><button class="av-b" id="rb">Continuar</button>`);
 document.getElementById('rb').onclick=()=>{if(!ra.checked)return re.textContent='Debes aceptar para continuar.';acc.tv=TV;localStorage.setItem(AK,JSON.stringify(acc));start()}}
function login(){screen('Hola, '+esc(acc.name.split(' ')[0]),'Ingresa tu contraseña para abrir tu red de seguridad.',`<label class="av-l">Contraseña<input id="lp" class="av-i" type="password" autocomplete="current-password"></label><p class="av-e" id="le"></p><button class="av-b" id="lb">Entrar</button><p class="av-f"><a href="#" id="lf">Olvidé mi contraseña</a></p>`);
 const go=async()=>{if(await hash(lp.value,acc.salt)===acc.hash){localStorage.setItem(SK,'1');enter()}else le.textContent='Contraseña incorrecta. Inténtalo de nuevo.'};
 lb.onclick=go;lp.onkeydown=e=>{if(e.key==='Enter')go()};
 lf.onclick=e=>{e.preventDefault();screen('¿Olvidaste tu contraseña?','No podemos recuperarla',`<p>Tus datos solo existen en este teléfono, por eso no hay forma de restablecerla. Puedes borrar la cuenta y crear una nueva; se perderán tus contactos y tu historial.</p><button class="av-b red" id="fz">Borrar todo y empezar de nuevo</button><button class="av-b sec" id="fb">Volver</button>`);fz.onclick=wipe;fb.onclick=login}}
function wipe(){try{localStorage.removeItem(AK);localStorage.removeItem(SK);localStorage.removeItem(STORAGE_KEY)}catch(e){}location.hash='';location.reload()}
window.AV={onReady:f=>open_?f():queue.push(f),check:async p=>!!acc&&await hash(p,acc.salt)===acc.hash,
 legal:k=>legalView(k,()=>{G().hidden=true}),
 logout:()=>{localStorage.removeItem(SK);location.reload()},
 del:()=>{const g=screen('¿Eliminar tu cuenta?','Esta acción no se puede deshacer',`<p>Se borrarán tu perfil, contactos, historial y ajustes de este teléfono.</p><label class="av-l">Confirma con tu contraseña<input id="dp" class="av-i" type="password"></label><p class="av-e" id="de"></p><button class="av-b red" id="dz">Sí, eliminar todo</button><button class="av-b sec" id="dx">Cancelar</button>`);
  dx.onclick=()=>{g.hidden=true};dz.onclick=async()=>{if(await AV.check(dp.value))wipe();else de.textContent='Contraseña incorrecta.'}}};
start();
})();
