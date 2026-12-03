const API_DB = "https://dtokqkson" + "rmzzdhafuqf.supabase.co/rest/v1";
const KEY_DB = "sb_publishable_DVDHb2-hEF94IW7hL-OtuQ_-KFYPR-Q";
const HEADERS_DB = { "apikey": KEY_DB, "Authorization": "Bearer " + KEY_DB, "Content-Type": "application/json", "Prefer": "return=representation" };

let perfil = JSON.parse(localStorage.getItem("veneks_activo")) || { nombre: "Miembro VENEK", usuario: "@venek" };
document.getElementById("sideNombre").innerText = perfil.nombre;
let posts = [];
let mensajes = [];
let fotoActualData = "";

async function cargarNube() {
  try {
    const rP = await fetch(API_DB + "/posts?select=*&order=id.desc", { headers: HEADERS_DB });
    if (rP.ok) { posts = await rP.json(); renderizar(); }
    const rM = await fetch(API_DB + "/mensajes?select=*&order=id.asc&limit=60", { headers: HEADERS_DB });
    if (rM.ok) { mensajes = await rM.json(); if (document.getElementById("seccionChat").style.display === "block") renderizarChat(); }
  } catch (e) {}
}

function cambiarModo(modo) {
  document.getElementById("seccionMuro").style.display = modo === "muro" ? "block" : "none";
  document.getElementById("seccionChat").style.display = modo === "chat" ? "block" : "none";
  document.getElementById("btnTabMuro").className = modo === "muro" ? "btn-accion-spot activo" : "btn-accion-spot";
  document.getElementById("btnTabChat").className = modo === "chat" ? "btn-accion-spot activo" : "btn-accion-spot";
  if (modo === "chat") renderizarChat();
}

function abrirChatCon(user) { cambiarModo("chat"); document.getElementById("destinatarioChat").value = user; }

function renderizarChat() {
  const caja = document.getElementById("listaMensajes");
  caja.innerHTML = mensajes.length ? mensajes.map(m => {
    const esMio = m.de === perfil.nombre;
    return `<div class="burbuja-chat ${esMio ? 'burbuja-mia' : ''}"><div style="font-size:11px;color:#f3d06b;font-weight:bold;">${m.de} ➔ ${m.para} • ${m.hora}</div><div>${m.texto}</div></div>`;
  }).join("") : "<div style='color:#aaa;font-size:13px;'>Aún no hay mensajes. ¡Escribe el primero!</div>";
  caja.scrollTop = caja.scrollHeight;
}
async function enviarMensaje() {
  const inp = document.getElementById("inputChat");
  if (!inp.value.trim()) return;
  const nuevo = { de: perfil.nombre, para: document.getElementById("destinatarioChat").value, texto: inp.value.trim(), hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  inp.value = "";
  await fetch(API_DB + "/mensajes", { method: "POST", headers: HEADERS_DB, body: JSON.stringify(nuevo) });
  cargarNube();
}

function actualizarContador() { document.getElementById("contadorChars").innerText = document.getElementById("nuevoTexto").value.length + " / 120"; }
function ponerEmoji(em) { const box = document.getElementById("nuevoTexto"); if (box.value.length + em.length <= 120) { box.value += em; actualizarContador(); box.focus(); } }

function mostrarPrevia(input) {
  const file = input.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = e => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const max = 800;
      const escala = img.width > max ? max / img.width : 1;
      c.width = img.width * escala; c.height = img.height * escala;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      fotoActualData = c.toDataURL("image/jpeg", 0.72);
      document.getElementById("imgPrevia").src = fotoActualData;
      document.getElementById("cajaPrevia").style.display = "block";
    };
    img.src = e.target.result;
  };
  r.readAsDataURL(file);
}

function limpiarFoto() { fotoActualData = ""; document.getElementById("inputFoto").value = ""; document.getElementById("cajaPrevia").style.display = "none"; }

function renderizar() {
  const muro = document.getElementById("muro");
  muro.innerHTML = posts.length ? "" : "<div class='tarjeta' style='text-align:center;'>Aún no hay publicaciones globales. ¡Sube la primera foto con frase arriba! 🛹</div>";
  posts.forEach(p => {
    const imgHTML = p.imagen ? `<img src="${p.imagen}" class="foto-post">` : "";
    const linkHTML = p.enlace ? `<a href="${p.enlace}" target="_blank" class="tarjeta-enlace">🔗 ${p.enlace}</a>` : "";
    const coms = Array.isArray(p.comentarios) ? p.comentarios : [];
    const comsHTML = coms.map(c => `<div class="item-comentario"><strong>${c.autor}:</strong> ${c.texto}</div>`).join("");
    const fecha = p.created_at ? new Date(p.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : "Reciente";
    muro.innerHTML += `<article class="tarjeta"><div class="cabecera"><strong>${p.autor}</strong><span>${fecha}</span></div><div class="texto">${p.texto || ""}</div>${imgHTML}${linkHTML}<div class="acciones"><button class="btn-oro" onclick="apoyar(${p.id}, ${p.likes})">✨ Apoyar (${p.likes})</button><span style="font-size:13px; align-self:center;">💬 ${coms.length} comentarios</span></div><div class="zona-comentarios"><div class="lista-comentarios">${comsHTML}</div><div class="form-comentario"><input type="text" id="com-${p.id}" class="input-comentario" placeholder="Escribe un comentario..." onkeypress="if(event.key==='Enter') comentar(${p.id})"><button class="btn-oro" onclick="comentar(${p.id})">Enviar</button></div></div></article>`;
  });
}

async function apoyar(id, actual) {
  await fetch(API_DB + "/posts?id=eq." + id, { method: "PATCH", headers: HEADERS_DB, body: JSON.stringify({ likes: actual + 1 }) });
  cargarNube();
}

async function comentar(id) {
  const inp = document.getElementById("com-" + id); if (!inp.value.trim()) return;
  const post = posts.find(x => x.id === id);
  const lista = Array.isArray(post.comentarios) ? [...post.comentarios] : [];
  lista.push({ autor: perfil.nombre, texto: inp.value.trim() });
  inp.value = "";
  await fetch(API_DB + "/posts?id=eq." + id, { method: "PATCH", headers: HEADERS_DB, body: JSON.stringify({ comentarios: lista }) });
  cargarNube();
}

async function publicarAhora() {
  const txt = document.getElementById("nuevoTexto").value.trim().slice(0, 120);
  const url = document.getElementById("inputEnlace").value.trim();
  if (!txt && !url && !fotoActualData) return;
  const nuevo = { autor: `${perfil.nombre} (${perfil.usuario}) 🛹`, texto: txt, imagen: fotoActualData, enlace: url, likes: 1, comentarios: [] };
  document.getElementById("nuevoTexto").value = ""; document.getElementById("inputEnlace").value = "";
  actualizarContador(); limpiarFoto();
  await fetch(API_DB + "/posts", { method: "POST", headers: HEADERS_DB, body: JSON.stringify(nuevo) });
  cargarNube();
}

cargarNube();
setInterval(cargarNube, 5000);

async function cargarPanasReales() {
  try {
    await fetch(API_DB + "/perfiles?on_conflict=usuario", {
      method: "POST",
      headers: { ...HEADERS_DB, "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({ usuario: perfil.usuario, nombre: perfil.nombre, ciudad: perfil.ciudad || "Venezuela 🇻🇪", bio: perfil.bio || "En línea en VENEK'S", avatar: perfil.avatar || "" })
    });
    const res = await fetch(API_DB + "/perfiles?select=usuario,nombre&order=updated_at.desc", { headers: HEADERS_DB });
    if (!res.ok) return;
    const reales = (await res.json()).filter(u => u.usuario && u.usuario !== perfil.usuario);
    const ul = document.getElementById("listaPanasReales");
    const sel = document.getElementById("destinatarioChat");
    if (ul) {
      ul.innerHTML = reales.length
        ? reales.map(u => `<li>🟢 ${u.nombre} <a href="#" onclick="abrirChatCon('${u.usuario}')" style="color:#f3d06b;text-decoration:none;font-weight:bold;">[Chat]</a></li>`).join("")
        : "<li style='color:#aaa;'>Sin otros miembros aún. ¡Invita a tus panas!</li>";
    }
    if (sel) {
      const actual = sel.value;
      sel.innerHTML = `<option value="Sala General 🇻🇪">Sala General 🇻🇪</option>` +
        reales.map(u => `<option value="${u.usuario}">${u.nombre} (${u.usuario})</option>`).join("");
      if ([...sel.options].some(o => o.value === actual)) sel.value = actual;
    }
  } catch (e) {}
}

cargarPanasReales();
setInterval(cargarPanasReales, 10000);
