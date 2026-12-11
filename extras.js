(()=>{
const $=id=>document.getElementById(id),has=l=>(l||[]).some(c=>c.active);
/* ---------- guía: prepara tu red ---------- */
const steps=()=>{const p=appState.profile;return[
 {ok:has(appState.securityGroup),t:'Agrega la garita de seguridad',d:'Recibe la llamada en robo, sospechoso e incendio.',go:()=>{switchTab('contacts');openContactModal('security')}},
 {ok:has(appState.trustedContacts),t:'Agrega un contacto de confianza',d:'Recibe la llamada en emergencia médica.',go:()=>{switchTab('contacts');openContactModal('trusted')}},
 {ok:!!(appState.medical&&appState.medical.blood),t:'Completa tu ficha médica',d:'Sangre, alergias y medicamentos viajan en la alerta.',go:()=>window.showMedical()},
 {ok:!!(p.name&&p.address),t:'Completa tu nombre y dirección',d:'Van dentro del mensaje de alerta.',go:()=>switchTab('profile')}]};
function renderGuide(){const b=$('setup-guide');if(!b)return;const st=steps(),nx=st.findIndex(x=>!x.ok);if(nx<0){b.innerHTML='';return}
 b.innerHTML=`<div class="tz-card"><div class="tz-h"><b>Prepara tu red de seguridad</b><button type="button" id="tz-open">Ver tutorial</button></div>${st.map((x,i)=>`<div class="tz-step ${x.ok?'done':i===nx?'next':''}"><i class="fa-solid ${x.ok?'fa-circle-check':'fa-circle'}"></i><div><b>${x.t}</b>${i===nx?`<small>${x.d}</small><button type="button" class="tz-go" data-i="${i}">Hacerlo ahora</button>`:''}</div></div>`).join('')}</div>`;
 b.querySelectorAll('.tz-go').forEach(x=>x.onclick=()=>st[x.dataset.i].go());$('tz-open').onclick=()=>window.showTutorial()}
['switchTab','renderContacts','syncProfileUI'].forEach(n=>{const f=window[n];window[n]=function(){const r=f.apply(this,arguments);renderGuide();return r}});
/* ---------- tutorial de bienvenida ---------- */
const SL=[
 ['fa-hand-pointer','Mantén el botón SOS','Elige el tipo de emergencia y mantén presionado el botón rojo 2 segundos. Después tienes 5 segundos para cancelar si fue un error.'],
 ['fa-phone-volume','La app llama por ti','Robo, sospechoso e incendio: llama a la garita. Emergencia médica: llama a tu contacto de confianza. Sin tocar nada más.'],
 ['fa-bullhorn','Sirena y aviso','En incendio y emergencia médica suena la sirena. Tu nombre, dirección y ubicación viajan con la alerta.'],
 ['fa-users','Arma tu red','Agrega la garita y un contacto de confianza para que la app sepa a quién llamar. Te guiamos paso a paso.']];
window.showTutorial=function(){let i=0;const o=document.createElement('div');o.className='tz-ov';document.body.appendChild(o);
 const done=()=>{o.remove();appState.tutorialDone=true;saveState();switchTab('sos')};
 const draw=()=>{const s=SL[i],last=i===SL.length-1;
  o.innerHTML=`<div class="tz-in"><button type="button" class="tz-skip" id="tz-s">Omitir</button><div class="tz-ic"><i class="fa-solid ${s[0]}"></i></div><h2>${s[1]}</h2><p>${s[2]}</p><div class="tz-dots">${SL.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><button type="button" class="tz-btn" id="tz-n">${last?'Empezar':'Siguiente'}</button></div>`;
  $('tz-s').onclick=done;$('tz-n').onclick=()=>last?done():(i++,draw())};draw()};
window.addEventListener('DOMContentLoaded',()=>{renderGuide();AV.onReady(()=>{if(!appState.tutorialDone)setTimeout(window.showTutorial,400)})});
})();
