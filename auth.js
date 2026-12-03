const URL_SB = "https://dtokqkson" + "rmzzdhafuqf.supabase.co/auth/v1";
const KEY_SB = "sb_publishable_DVDHb2-hEF94IW7hL-OtuQ_-KFYPR-Q";

function alternarVista(reg) {
  document.getElementById("cajaLogin").style.display = reg ? "none" : "block";
  document.getElementById("cajaRegistro").style.display = reg ? "block" : "none";
}

async function registrarUsuario(e) {
  e.preventDefault();
  const nombre = document.getElementById("regNombre").value.trim();
  const usuario = document.getElementById("regUser").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPass").value;
  const msg = document.getElementById("msgReg");
  msg.innerText = "Verificando correo único...";

  const res = await fetch(URL_SB + "/signup", {
    method: "POST",
    headers: { "apikey": KEY_SB, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, data: { nombre, usuario } })
  });
  const data = await res.json();
  if (!res.ok || (data.user && data.user.identities && data.user.identities.length === 0)) {
    msg.innerText = "❌ Este correo ya está registrado o no es válido.";
    return;
  }
  const uid = (data.user || data).id || Date.now();
  const pObj = { uid, nombre, usuario, email, ciudad: "Venezuela 🇻🇪", web: "", bio: "Conectando en VENEK'S 🇻🇪", avatar: "" }; localStorage.setItem("veneks_activo", JSON.stringify(pObj)); await sincronizarPerfilGlobal(pObj);
  if (data.access_token) window.location.href = "muro.html";
  else msg.innerText = "✅ ¡Cuenta creada! Revisa tu correo para confirmar o desactiva 'Confirm email' en Supabase.";
}
async function iniciarSesion(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPass").value;
  const msg = document.getElementById("msgLogin");
  msg.innerText = "Ingresando al Spot...";

  const res = await fetch(URL_SB + "/token?grant_type=password", {
    method: "POST",
    headers: { "apikey": KEY_SB, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) { msg.innerText = "❌ Correo o contraseña incorrectos (o falta confirmar correo)."; return; }
  const meta = (data.user && data.user.user_metadata) || {};
  localStorage.setItem("veneks_activo", JSON.stringify({ uid: data.user.id, nombre: meta.nombre || "Miembro VENEK", usuario: meta.usuario || "@venek", email, bio: "Conectando en VENEK'S 🇻🇪", avatar: "" }));
  window.location.href = "muro.html";
}

async function sincronizarPerfilGlobal(p) {
  const dbUrl = "https://dtokqkson" + "rmzzdhafuqf.supabase.co/rest/v1/perfiles?on_conflict=usuario";
  const key = "sb_publishable_DVDHb2-hEF94IW7hL-OtuQ_-KFYPR-Q";
  await fetch(dbUrl, {
    method: "POST",
    headers: { "apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({ usuario: p.usuario, nombre: p.nombre, ciudad: p.ciudad || "Venezuela 🇻🇪", web: p.web || "", bio: p.bio || "Conectando en VENEK'S 🇻🇪", avatar: p.avatar || "" })
  });
}
