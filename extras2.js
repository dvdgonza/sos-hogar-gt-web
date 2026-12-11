(() => {
  const $ = id => document.getElementById(id);
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const st = document.createElement('style');
  st.textContent = `
    .reason{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}
    .reason button{border:0;border-radius:18px;padding:18px 12px;color:#fff;font-weight:700;font-size:15px;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:0 8px 20px rgba(0,0,0,.22);cursor:pointer}
    .reason button i{font-size:26px}
    .esc{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;background:#0F172A;color:#fff;border-radius:20px;padding:14px;box-shadow:0 16px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.12)}
    .esc-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;margin-bottom:8px}
    .esc-bar{height:6px;background:rgba(255,255,255,.15);border-radius:99px;overflow:hidden;margin-bottom:10px}
    .esc-bar i{display:block;height:100%;background:#22C55E;transition:width .3s linear}
    .esc-row{display:flex;gap:8px;margin-top:8px}
    .esc-row>*{flex:1;border:0;border-radius:12px;padding:10px 8px;font-weight:700;font-size:13px;text-align:center;text-decoration:none;cursor:pointer}
    .esc-row .ok{background:#16A34A;color:#fff}
    .esc-row .nx{background:#DC2626;color:#fff}
    .esc-row .sc{background:#1E293B;color:#E2E8F0}
    .esc-media audio,.esc-media img{width:100%;margin-top:8px;border-radius:12px;max-height:180px;object-fit:cover}
    .mf{position:fixed;inset:0;z-index:9999;background:#F8FAFC;color:#0F172A;overflow-y:auto;padding-bottom:calc(28px + env(safe-area-inset-bottom))}
    .mf-h{position:sticky;top:0;background:#14352B;color:#fff;padding:calc(14px + env(safe-area-inset-top)) 16px 14px;display:flex;align-items:center;gap:12px;font-weight:700;font-size:17px}
    .mf-h button{background:rgba(255,255,255,.14);border:0;color:#fff;width:36px;height:36px;border-radius:10px;cursor:pointer}
    .mf-b{padding:0 16px;max-width:540px;margin:0 auto}
    .mf-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
    .mf-chip{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #CBD5E1;border-radius:99px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer}
    .mf-c{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;margin-top:8px}
    .mf-c b{flex:1;font-size:14px}
    .mf-c button{border:1px solid #CBD5E1;background:#F1F5F9;border-radius:8px;width:32px;height:32px;font-weight:700;cursor:pointer}
  `;
  document.head.appendChild(st);

  function M() {
    if (!appState.medical || typeof appState.medical !== 'object') {
      appState.medical = { blood: '', allergies: '', conds: [], condOther: '', meds: '', esc: 60 };
    }
    return appState.medical;
  }

  function medLines() {
    const m = M();
    const out = [];
    const conds = [...(m.conds || []), m.condOther].filter(Boolean);
    if (m.blood) out.push('Tipo de sangre: ' + m.blood);
    if (m.allergies) out.push('Alergias graves: ' + m.allergies);
    if (conds.length) out.push('Condiciones médicas: ' + conds.join(', '));
    if (m.meds) out.push('Medicamentos actuales: ' + m.meds);
    return out;
  }

  const tel = { battery: 'No disponible en iOS/navegador', t: '' };
  const nowStr = () => new Date().toLocaleString('es-GT', { hour12: true });

  function readBattery() {
    try {
      if (navigator.getBattery) {
        navigator.getBattery().then(b => {
          tel.battery = Math.round(b.level * 100) + '%' + (b.charging ? ' (cargando)' : '');
        }).catch(() => {});
      }
    } catch (e) {}
  }
  readBattery();

  const baseMsg = window.buildEmergencyTextMessage;
  if (typeof baseMsg === 'function') {
    window.buildEmergencyTextMessage = function () {
      const L = baseMsg().split('\n');
      const tail = L.pop();
      const X = [];
      if (currentCoords && currentCoords.isReal) {
        X.push(`Apple Maps: https://maps.apple.com/?ll=${currentCoords.lat},${currentCoords.lng}&q=SOS%20Hogar%20GT`);
        if (currentCoords.accuracy) X.push(`Precisión GPS: ±${Math.round(currentCoords.accuracy)} m`);
      }
      X.push('Batería: ' + tel.battery, 'Hora exacta: ' + (tel.t || nowStr()), ...medLines());
      return [...L, ...X, tail].join('\n');
    };
  }

  const bwp = window.buildWebhookPayload;
  if (typeof bwp === 'function') {
    window.buildWebhookPayload = function () {
      const p = bwp.apply(this, arguments);
      if (p && typeof p === 'object') {
        const m = M();
        p.ficha_medica = {
          sangre: m.blood,
          alergias: m.allergies,
          enfermedades: [...(m.conds || []), m.condOther].filter(Boolean),
          medicamentos: m.meds
        };
        p.bateria = tel.battery;
        p.hora_exacta = tel.t || nowStr();
        if (currentCoords && currentCoords.isReal) {
          p.apple_maps = `https://maps.apple.com/?ll=${currentCoords.lat},${currentCoords.lng}`;
        }
      }
      return p;
    };
  }

  const realTrigger = window.triggerEmergencyAlert;
  let cd = null;
  const R = [
    ['medica', '🩺 Emergencia médica', 'fa-kit-medical', '#087F5B'],
    ['accidente', '🚗 Accidente', 'fa-car-burst', '#B45309'],
    ['robo', '🛡️ Inseguridad', 'fa-shield-halved', '#2563EB'],
    ['general', '❓ Otro', 'fa-circle-question', '#475569']
  ];

  function go(em, v) {
    selectedEmergency = em;
    tel.t = nowStr();
    readBattery();
    realTrigger(v);
    startEsc();
  }

  window.triggerEmergencyAlert = function (v) {
    if (isAlertActive || cd) return;
    try { refreshLocation(false); } catch (e) {}
    readBattery();
    if (appState.profile.autoCountdown === false) return go(selectedEmergency, v);

    let n = 5;
    const o = document.createElement('div');
    o.className = 'tz-ov cd';
    o.innerHTML = `<div class="tz-in" style="text-align:center">
      <p style="color:#fff;font-weight:700;margin:8px 0 0;font-size:22px">¿Qué está pasando?</p>
      <div class="reason">${R.map((r, i) => `<button type="button" data-i="${i}" style="background:${r[3]}"><i class="fa-solid ${r[2]}"></i>${r[1].replace(/^\S+\s/, '')}</button>`).join('')}</div>
      <p style="color:#FFD9D5;margin:0">Si no eliges, se envía una alerta general en</p>
      <div class="cd-n" id="cd-n" style="font-size:96px">${n}</div>
      <button class="tz-btn light" id="cd-x" style="margin-top:auto">Cancelar, fue un error</button>
    </div>`;
    document.body.appendChild(o);
    navigator.vibrate && navigator.vibrate(80);

    const end = () => { clearInterval(cd); cd = null; o.remove(); };
    o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const r = R[+b.dataset.i];
      end();
      go({ code: r[0], label: r[1] }, v);
    });
    $('cd-x').onclick = () => { end(); showToast('Alerta cancelada', 'info'); };
    cd = setInterval(() => {
      n--;
      if (n <= 0) {
        end();
        go({ code: 'general', label: 'Alerta general sin respuesta' }, v);
      } else {
        $('cd-n').textContent = n;
        navigator.vibrate && navigator.vibrate(80);
      }
    }, 1000);
  };

  let es = null, tm = 0;
  const list3 = () => {
    const t = typeof pickCallTarget === 'function' ? pickCallTarget() : null;
    const all = [...(appState.trustedContacts || []), ...(appState.securityGroup || [])].filter(c => c.active);
    return [t, ...all.filter(c => c !== t)].filter(Boolean).slice(0, 3);
  };

  function callC(c) {
    const n = sanitizePhoneForTel(c.phone);
    const P = typeof nativeCaller === 'function' ? nativeCaller() : null;
    if (P) P.call({ number: n }).catch(() => showToast('No se pudo llamar sola', 'error'));
    else location.href = 'tel:' + n;
  }

  function startEsc() {
    stopEsc();
    const l = list3();
    if (!l.length) return;
    es = { l, i: 0, t0: Date.now(), s: +M().esc || 60 };
    panel();
    tm = setInterval(tick, 1000);
  }

  function stopEsc() {
    clearInterval(tm);
    es = null;
    const p = $('esc');
    if (p) p.remove();
  }

  function tick() {
    if (!es) return;
    const L = Math.max(0, es.s - Math.floor((Date.now() - es.t0) / 1000));
    const t = $('esc-t'), b = $('esc-b');
    if (t) t.textContent = String(Math.floor(L / 60)).padStart(2, '0') + ':' + String(L % 60).padStart(2, '0');
    if (b) b.style.width = (L / es.s * 100) + '%';
    if (L <= 0) next(true);
  }

  function next(auto) {
    if (!es) return;
    if (es.i >= es.l.length - 1) {
      if (auto) endMsg('Se avisó a todos tus contactos. Sigue pidiendo ayuda.');
      return;
    }
    es.i++;
    es.t0 = Date.now();
    callC(es.l[es.i]);
    panel();
  }

  function endMsg(t) {
    clearInterval(tm);
    const p = $('esc');
    if (p) {
      p.innerHTML = `<div class="esc-top"><b>${E(t)}</b></div><div class="esc-row"><button class="sc" id="esc-c">Cerrar</button></div>`;
      $('esc-c').onclick = () => p.remove();
    }
  }

  function panel() {
    let p = $('esc');
    if (!p) {
      p = document.createElement('div');
      p.id = 'esc';
      p.className = 'esc';
      document.body.appendChild(p);
    }
    const c = es.l[es.i], last = es.i >= es.l.length - 1, nx = es.l[es.i + 1];
    p.innerHTML = `<div class="esc-top"><b>Contacto ${es.i + 1} de ${es.l.length}: ${E(c.name)}</b><span id="esc-t">--:--</span></div>
      <div class="esc-bar"><i id="esc-b"></i></div>
      <div class="esc-row">
        <button class="ok" id="esc-ok">✓ Atendida</button>
        ${last ? '' : `<button class="nx" id="esc-nx">Pasar a ${E(nx.name.split(' ')[0])} →</button>`}
      </div>
      <div class="esc-row">
        <button class="sc" id="esc-call">Llamar</button>
        <a class="sc" target="_blank" rel="noopener" href="${E(buildWhatsAppUrl(c.phone, buildEmergencyTextMessage()))}">WhatsApp</a>
      </div>
      <div class="esc-row">
        <button class="sc" id="esc-au">🎙 Audio 5 s</button>
        <button class="sc" id="esc-ph">📷 Foto</button>
      </div>
      <div class="esc-media" id="esc-m"></div>
      <input type="file" id="esc-f" accept="image/*" capture="environment" hidden>`;

    $('esc-ok').onclick = () => endMsg('✓ Alerta atendida: ' + c.name);
    const b = $('esc-nx');
    if (b) b.onclick = () => next(false);
    $('esc-call').onclick = () => callC(c);
    $('esc-au').onclick = rec;
    $('esc-ph').onclick = () => $('esc-f').click();
    $('esc-f').onchange = e => e.target.files[0] && show(e.target.files[0], 'foto-sos.jpg');
    tick();
  }

  async function rec() {
    const b = $('esc-au');
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(st);
      const ch = [];
      mr.ondataavailable = e => ch.push(e.data);
      mr.onstop = () => {
        st.getTracks().forEach(t => t.stop());
        const ty = mr.mimeType || 'audio/mp4';
        show(new Blob(ch, { type: ty }), 'audio-sos.' + (ty.includes('webm') ? 'webm' : ty.includes('ogg') ? 'ogg' : 'm4a'));
      };
      mr.start();
      let n = 5;
      b.disabled = true;
      b.textContent = 'Grabando ' + n + '…';
      const iv = setInterval(() => {
        n--;
        b.textContent = 'Grabando ' + n + '…';
        if (n <= 0) {
          clearInterval(iv);
          mr.stop();
          b.disabled = false;
          b.textContent = '🎙 Audio 5 s';
        }
      }, 1000);
    } catch (e) {
      showToast('No se pudo usar el micrófono', 'error');
    }
  }

  function show(blob, name) {
    const f = blob instanceof File ? blob : new File([blob], name, { type: blob.type });
    const u = URL.createObjectURL(f);
    const m = $('esc-m');
    if (!m) return;
    m.innerHTML = (f.type.startsWith('audio') ? `<audio controls src="${u}"></audio>` : `<img src="${u}" alt="Foto de emergencia">`) +
      `<div class="esc-row"><button class="ok" id="esc-sh">Compartir</button></div>`;
    $('esc-sh').onclick = () => {
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], text: buildEmergencyTextMessage() }).catch(() => {});
      } else {
        const a = document.createElement('a');
        a.href = u;
        a.download = f.name;
        a.click();
        showToast('Guardado: envíalo por WhatsApp', 'info');
      }
    };
  }

  const rs = window.confirmResolveAlert;
  if (typeof rs === 'function') {
    window.confirmResolveAlert = function () {
      stopEsc();
      return rs.apply(this, arguments);
    };
  }

  const CN = ['Diabetes', 'Epilepsia', 'Hipertensión', 'Asma', 'Cardiopatía'];
  window.showMedical = function () {
    const m = M();
    let o = $('mf');
    if (o) o.remove();
    o = document.createElement('div');
    o.id = 'mf';
    o.className = 'mf';
    document.body.appendChild(o);

    const draw = () => {
      o.innerHTML = `<div class="mf-h"><button type="button" id="mf-x" aria-label="Cerrar"><i class="fa-solid fa-arrow-left"></i></button>Ficha médica</div>
        <div class="mf-b">
          <p style="color:#64748B;margin:14px 0 0;font-size:14px">Se guarda solo en tu teléfono y se incluye en el mensaje de alerta.</p>
          <label class="av-l">Tipo de sangre<select id="mb" class="av-i"><option value="">Sin indicar</option>${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'No sé'].map(x => `<option>${x}</option>`).join('')}</select></label>
          <label class="av-l">Alergias graves<textarea id="ma" class="av-i" rows="2" placeholder="Penicilina, maní…"></textarea></label>
          <p class="av-l" style="margin-bottom:0">Enfermedades crónicas</p>
          <div class="mf-chips">${CN.map(x => `<label class="mf-chip"><input type="checkbox" data-c="${x}"><span>${x}</span></label>`).join('')}</div>
          <label class="av-l">Otra enfermedad<input id="mo" class="av-i"></label>
          <label class="av-l">Medicamentos actuales<textarea id="mm" class="av-i" rows="2" placeholder="Insulina, enalapril…"></textarea></label>
          <p class="av-l" style="margin-bottom:0">Orden en que se avisa a tus contactos de confianza</p>
          ${(appState.trustedContacts || []).map((c, i) => `<div class="mf-c"><b>${i + 1}. ${E(c.name)}</b><button type="button" data-u="${i}" aria-label="Subir">↑</button><button type="button" data-d="${i}" aria-label="Bajar">↓</button></div>`).join('') || '<p style="font-size:14px;color:#64748B">Aún no tienes contactos de confianza.</p>'}
          <label class="av-l">Tiempo para que un contacto responda<select id="me" class="av-i">${[60, 75, 90].map(x => `<option value="${x}">${x} segundos</option>`).join('')}</select></label>
          <button type="button" class="av-b" id="mf-s">Guardar ficha</button>
        </div>`;

      $('mb').value = m.blood || '';
      $('ma').value = m.allergies || '';
      $('mo').value = m.condOther || '';
      $('mm').value = m.meds || '';
      $('me').value = String(m.esc || 60);
      o.querySelectorAll('[data-c]').forEach(c => c.checked = (m.conds || []).includes(c.dataset.c));

      const grab = () => {
        m.blood = $('mb').value;
        m.allergies = $('ma').value.trim();
        m.condOther = $('mo').value.trim();
        m.meds = $('mm').value.trim();
        m.esc = +$('me').value;
        m.conds = [...o.querySelectorAll('[data-c]')].filter(c => c.checked).map(c => c.dataset.c);
      };

      const mv = (i, d) => {
        const a = appState.trustedContacts, j = i + d;
        if (j < 0 || j >= a.length) return;
        [a[i], a[j]] = [a[j], a[i]];
        grab();
        saveState();
        renderContacts();
        draw();
      };

      o.querySelectorAll('[data-u]').forEach(b => b.onclick = () => mv(+b.dataset.u, -1));
      o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => mv(+b.dataset.d, 1));
      $('mf-x').onclick = () => o.remove();
      $('mf-s').onclick = () => {
        grab();
        saveState();
        updateMedBtn();
        o.remove();
        showToast('Ficha médica guardada', 'success');
      };
    };
    draw();
  };

  function updateMedBtn() {
    const btn = $('open-medical-btn');
    if (!btn) return;
    const m = M();
    const ok = Boolean(m.blood || m.allergies || (m.conds && m.conds.length) || m.condOther || m.meds);
    btn.querySelector('small').textContent = ok
      ? `Configurada (${[m.blood, ...(m.conds || [])].filter(Boolean).join(' • ') || 'datos listos'})`
      : 'Tipo de sangre, alergias, condiciones y medicamentos';
  }

  window.addEventListener('DOMContentLoaded', () => {
    const notes = $('prof-notes');
    if (notes && notes.parentElement && !$('open-medical-btn')) {
      const box = document.createElement('div');
      box.className = 'mt-3';
      box.innerHTML = `<button type="button" id="open-medical-btn" class="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-left">
        <span class="flex items-center gap-3">
          <i class="fa-solid fa-kit-medical text-emerald-600 text-lg"></i>
          <span>
            <strong class="block text-sm font-bold text-slate-900 dark:text-white">Ficha médica de emergencia</strong>
            <small class="block text-xs text-slate-500 dark:text-slate-400"></small>
          </span>
        </span>
        <i class="fa-solid fa-chevron-right text-slate-400"></i>
      </button>`;
      notes.parentElement.insertAdjacentElement('afterend', box);
      $('open-medical-btn').onclick = window.showMedical;
      updateMedBtn();
    }
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();