const API_DB = "https://dtokqkson" + "rmzzdhafuqf.supabase.co/rest/v1";
const KEY_DB = "sb_publishable_DVDHb2-hEF94IW7hL-OtuQ_-KFYPR-Q";
const HEADERS_DB = { "apikey": KEY_DB, "Authorization": "Bearer " + KEY_DB, "Content-Type": "application/json", "Prefer": "return=representation" };

let perfil = JSON.parse(localStorage.getItem("veneks_activo")) || { nombre: "Miembro VENEK", usuario: "@venek" };
document.getElementById("sideNombre").innerText = perfil.nombre;
let posts = [];
let mensajes = [];
let fotoActualData = "";

let ultimoIdVisto = parseInt(localStorage.getItem("veneks_ultimo_msg")) || 0;
let sinLeer = 0;

function sonarAviso() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine"; osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
  } catch (e) {}
}

function actualizarBadgeChat() {
  const b = document.getElementById("badgeChat");
  if (!b) return;
  if (sinLeer > 0) { b.style.display = "inline-block"; b.innerText = sinLeer; }
  else { b.style.display = "none"; }
}


async function cargarNube() {
  try {
    const rP = await fetch(API_DB + "/posts?select=*&order=id.desc", { headers: HEADERS_DB });
    if (rP.ok) { posts = await rP.json(); renderizar(); }
    const rM = await fetch(API_DB + "/mensajes?select=*&order=id.asc&limit=100", { headers: HEADERS_DB });
    if (rM.ok) {
      mensajes = await rM.json();
      const relevantes = mensajes.filter(m => m.para === "Sala General 🇻🇪" || m.para === perfil.usuario || m.de === perfil.nombre);
      const maxId = relevantes.length ? relevantes[relevantes.length - 1].id : 0;
      const enChat = document.getElementById("seccionChat").style.display === "block";
      if (enChat) {
        sinLeer = 0;
        if (maxId > ultimoIdVisto) { ultimoIdVisto = maxId; localStorage.setItem("veneks_ultimo_msg", ultimoIdVisto); }
        actualizarBadgeChat();
        renderizarChat();
      } else if (maxId > ultimoIdVisto) {
        const nuevos = relevantes.filter(m => m.id > ultimoIdVisto && m.de !== perfil.nombre);
        if (nuevos.length > 0) {
          sinLeer += nuevos.length;
          ultimoIdVisto = maxId;
          localStorage.setItem("veneks_ultimo_msg", ultimoIdVisto);
          actualizarBadgeChat();
          sonarAviso();
        }
      }
    }
  } catch (e) {}
}

function cambiarModo(modo) {
  document.getElementById("seccionMuro").style.display = modo === "muro" ? "block" : "none";
  document.getElementById("seccionChat").style.display = modo === "chat" ? "block" : "none";
  document.getElementById("btnTabMuro").className = modo === "muro" ? "btn-accion-spot activo" : "btn-accion-spot";
  document.getElementById("btnTabChat").className = modo === "chat" ? "btn-accion-spot activo" : "btn-accion-spot";
  if (modo === "chat") { sinLeer = 0; actualizarBadgeChat(); renderizarChat(); }
}

function abrirChatCon(user) { cambiarModo("chat"); document.getElementById("destinatarioChat").value = user; }

function renderizarChat() {
  const caja = document.getElementById("listaMensajes");
  const dest = document.getElementById("destinatarioChat")?.value || "Sala General 🇻🇪";
  const filtrados = dest === "Sala General 🇻🇪"
    ? mensajes.filter(m => m.para === "Sala General 🇻🇪")
    : mensajes.filter(m => (m.de === perfil.nombre && m.para === dest) || (m.para === perfil.usuario && m.de.includes(dest.replace("@",""))) || (m.para === perfil.usuario && (todosLosPanas.find(u => u.usuario === dest)?.nombre === m.de)));
  caja.innerHTML = filtrados.length ? filtrados.map(m => {
    const esMio = m.de === perfil.nombre;
    return `<div class="burbuja-chat ${esMio ? 'burbuja-mia' : ''}"><div style="font-size:11px;color:#f3d06b;font-weight:bold;">${m.de} • ${m.hora}</div><div>${m.texto}</div></div>`;
  }).join("") : `<div style='color:#aaa;font-size:13px;'>Sin mensajes aún en ${dest}. ¡Inicia la conversación!</div>`;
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
    const esMio = p.autor && p.autor.includes(perfil.usuario);
    const btnBorrar = esMio ? `<button class="btn-oro" style="margin-left:auto;border-color:#ff5555;color:#ff8888;padding:4px 10px;" onclick="borrarPost(${p.id})">🗑️ Borrar</button>` : "";
    muro.innerHTML += `<article class="tarjeta"><div class="cabecera"><strong>${p.autor}</strong><span>${fecha}</span></div><div class="texto">${p.texto || ""}</div>${imgHTML}${linkHTML}<div class="acciones"><button class="btn-oro" onclick="apoyar(${p.id}, ${p.likes})">✨ Apoyar (${p.likes})</button><span style="font-size:13px; align-self:center;">💬 ${coms.length} comentarios</span>${btnBorrar}</div><div class="zona-comentarios"><div class="lista-comentarios">${comsHTML}</div><div class="form-comentario"><input type="text" id="com-${p.id}" class="input-comentario" placeholder="Escribe un comentario..." onkeypress="if(event.key==='Enter') comentar(${p.id})"><button class="btn-oro" onclick="comentar(${p.id})">Enviar</button></div></div></article>`;
  });
}


async function borrarPost(id) {
  if (!confirm("¿Seguro que quieres eliminar esta publicación?")) return;
  await fetch(API_DB + "/posts?id=eq." + id, { method: "DELETE", headers: HEADERS_DB });
  cargarNube();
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

let todosLosPanas = [];

function esActivoReciente(fechaIso) {
  if (!fechaIso) return false;
  return (Date.now() - new Date(fechaIso).getTime()) < 5 * 60 * 1000;
}

function pintarSelectorChat(lista) {
  const sel = document.getElementById("destinatarioChat");
  if (!sel) return;
  const actual = sel.value;
  sel.innerHTML = `<option value="Sala General 🇻🇪">Sala General 🇻🇪</option>` +
    lista.map(u => {
      const estado = esActivoReciente(u.updated_at) ? "🟢" : "⚪";
      return `<option value="${u.usuario}">${estado} ${u.nombre} (${u.usuario})</option>`;
    }).join("");
  if ([...sel.options].some(o => o.value === actual)) sel.value = actual;
  else if (lista.length === 1) sel.value = lista[0].usuario;
}

function filtrarUsuariosChat() {
  const q = (document.getElementById("buscarUsuarioChat")?.value || "").trim().toLowerCase();
  const filtrados = q
    ? todosLosPanas.filter(u => u.nombre.toLowerCase().includes(q) || u.usuario.toLowerCase().includes(q))
    : todosLosPanas;
  pintarSelectorChat(filtrados);
}

async function cargarPanasReales() {
  try {
    await fetch(API_DB + "/perfiles?on_conflict=usuario", {
      method: "POST",
      headers: { ...HEADERS_DB, "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        usuario: perfil.usuario,
        nombre: perfil.nombre,
        ciudad: perfil.ciudad || "Venezuela 🇻🇪",
        bio: perfil.bio || "En línea en VENEK'S",
        avatar: perfil.avatar || "",
        updated_at: new Date().toISOString()
      })
    });
    const res = await fetch(API_DB + "/perfiles?select=usuario,nombre,updated_at&order=updated_at.desc", { headers: HEADERS_DB });
    if (!res.ok) return;
    todosLosPanas = (await res.json()).filter(u => u.usuario && u.usuario !== perfil.usuario);
    const ul = document.getElementById("listaPanasReales");
    if (ul) {
      ul.innerHTML = todosLosPanas.length
        ? todosLosPanas.map(u => {
            const activo = esActivoReciente(u.updated_at);
            const punto = activo ? `<span class="dot-online" title="Activo hace menos de 5 min"></span>` : `<span class="dot-offline" title="Desconectado"></span>`;
            return `<li>${punto}${u.nombre} <a href="#" onclick="abrirChatCon('${u.usuario}')" style="color:#f3d06b;text-decoration:none;font-weight:bold;">[Chat]</a></li>`;
          }).join("")
        : "<li style='color:#aaa;'>Sin otros miembros aún. ¡Invita a tus panas!</li>";
    }
    filtrarUsuariosChat();
  } catch (e) {}
}

cargarPanasReales();
setInterval(cargarPanasReales, 15000);
