(() => {
'use strict';
const app = document.getElementById('app');
const FV = firebase.firestore.FieldValue;
let me = null, profile = null, chats = [], unsubChats = null, unsubMsgs = null;
let side = null, pane = null; // layout desktop (dua panel)
const mq = window.matchMedia('(min-width: 900px)');
let tab = 'chats', filter = 'all', query = '', authMode = 'login';
const peerCache = {};

/* ---------- pengaturan (disimpan di perangkat) ---------- */
const cfg = { notif: false, sound: true, theme: 'auto', size: 'md', card: 'lilac' };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('chatcfg') || '{}')); } catch (e) { /* abaikan */ }
let discoverable = true;

/* ---------- bahasa: Indonesia / Inggris ---------- */
const LANGS = { id: 'Indonesia', en: 'English' };
if (!LANGS[cfg.lang]) cfg.lang = (navigator.language || '').toLowerCase().startsWith('id') ? 'id' : 'en';
const EN = {"Nama panggilan": "Nickname", "Nama panggilan disimpan.": "Nickname saved.", "Kembali ke nama asli.": "Back to their real name.", "Simpan": "Save", "Nama asli: ": "Real name: ", "Kosongkan untuk memakai nama asli.": "Leave empty to use the real name.","Saling chat tiap hari, jangan putus.": "Chat daily, keep it going.", "/7 nyawa cadangan": "/7 backup lives","Runtutan Anda dengan ": "Your streak with ", "Saling kirim pesan setiap hari agar tetap menyala.": "Message each other daily to keep it lit.", "Padam? Bisa dipulihkan 7 kali per bulan.": "Went out? Restore it 7 times a month.", "Lanjutkan": "Continue","Streak menyala!": "Your streak is lit!", "Selamat! Streak Anda dan ": "Congrats! The streak between you and ", " sekarang aktif. Jaga terus dengan saling berkirim pesan setiap hari. Kalau sampai padam, ada 7 kesempatan pemulihan tiap bulan untuk chat ini.": " is now active. Keep it going by messaging each other every day. If it goes out, this chat has 7 restores each month.", "Siap, jaga streaknya": "Got it, keep the streak", "Streak dimatikan": "Streak off", "Matikan": "Turn off", "Nyalakan": "Turn on","Pulihkan streak": "Restore streak", "Streak dipulihkan.": "Streak restored.", "Streak aktif": "Streak on", "Jatah pulihkan bulan ini sudah habis.": "No restores left this month.", "Sisa jatah bulan ini: ": "Restores left this month: ", "Streak": "Streak","Panggilan suara": "Voice call", "Panggilan video": "Video call", "Panggilan suara masih dalam pengembangan.": "Voice calls are still in development.", "Panggilan video masih dalam pengembangan.": "Video calls are still in development.","Menunggu": "Pending", "Terkirim": "Sent", "Diterima": "Delivered", "Dibaca": "Read","Lampirkan": "Attach", "Pesan suara": "Voice message", "Pesan suara segera hadir.": "Voice messages are coming soon.", "Foto": "Photo", "Pilih dari galeri": "Choose from gallery", "Kamera": "Camera", "Ambil foto sekarang": "Take a photo now", "Dokumen": "Document", "PDF, Word, dll. maks 650 KB": "PDF, Word, etc. up to 650 KB", "Mengirim foto…": "Sending photo…", "Mengirim dokumen…": "Sending document…", "Dokumen maksimal 650 KB.": "Documents can be up to 650 KB.", "Ketuk untuk unduh": "Tap to download", "File tidak dapat dibaca.": "The file could not be read.","Lihat profil": "View profile", "Ketuk untuk lihat profil": "Tap to view profile", "Cari pesan": "Search messages", "Cari di chat ini": "Search this chat", "Belum ada deskripsi.": "No description yet.","Anda": "You", "Kirim pesan ke diri sendiri": "Message yourself", "Simpan catatan, tautan, atau pengingat untuk diri sendiri di sini.": "Save notes, links, or reminders for yourself here.","Masa aktif":"Validity","Masa aktif hampir habis.":"Your plan is about to expire.","Status":"Status","Paket": "Plan", "Berlaku hingga": "Valid until", "Tanpa batas waktu": "No expiry", "Sisa masa aktif": "Time remaining", "hari": "days", "Belum ditentukan": "Not set", "Akun terverifikasi": "Verified account", "Akses penuh tanpa masa berakhir.": "Full access with no expiry.", "Centang dan keuntungan premium aktif.": "Badge and premium benefits are active.", "Segera berakhir": "Expiring soon", "Aktif": "Active","Jenis kelamin tidak bisa diganti setelah dipilih.":"Gender can't be changed once chosen.","Jenis kelamin hanya bisa dipilih sekali.":"Gender can only be chosen once.","Otomatis":"Auto","Terang":"Light","Gelap":"Dark","Kecil":"Small","Besar":"Large","Biru":"Blue","Merah":"Red","Terverifikasi":"Verified","Ganti model centang":"Change badge style","Centang diganti":"Badge updated","Model centang":"Badge style","Tutup":"Close","Tambahkan deskripsi":"Add a description","Saya":"Me","Pengguna":"User","Hari ini":"Today","Kemarin":"Yesterday","Format email tidak valid.":"Invalid email format.","Password belum diisi.":"Password is required.","Password minimal 6 karakter.":"Password must be at least 6 characters.","Email sudah terdaftar. Silakan masuk.":"Email already registered. Please sign in.","Email atau password salah.":"Wrong email or password.","Terlalu banyak percobaan. Coba lagi nanti.":"Too many attempts. Try again later.","Tidak ada koneksi internet.":"No internet connection.","Domain ini belum diizinkan di Firebase (Authentication > Settings > Authorized domains).":"This domain is not authorized in Firebase (Authentication > Settings > Authorized domains).","Metode login ini belum diaktifkan di Firebase Console.":"This sign-in method is not enabled in Firebase Console.","Akses ditolak. Periksa aturan Firestore.":"Access denied. Check the Firestore rules.","Terjadi kesalahan.":"Something went wrong.","Buat akun":"Create account","Masuk":"Sign in","Lanjut dengan Google":"Continue with Google","Sudah punya akun? ":"Already have an account? ","Belum punya akun? ":"No account yet? ","Daftar":"Sign up","Selamat datang":"Welcome","Daftar untuk mulai ngobrol.":"Sign up to start chatting.","Masuk untuk membuka chat Anda.":"Sign in to open your chats.","atau":"or","Pilih chat di sebelah kiri, atau tekan + untuk mencari pengguna.":"Pick a chat on the left, or press + to find people.","Semua":"All","Belum dibaca (":"Unread (","Belum dibaca":"Unread","Panggilan":"Calls","Profil":"Profile","Cari chat":"Search chats","Halo, ":"Hello, ","Hari ini, ":"Today, ","Cari teman baru":"Find new friends","Temukan pengguna lewat nama atau email":"Find people by name or email","Chat Anda":"Your chats","Belum tersedia":"Not available yet","Fitur panggilan akan ditambahkan nanti.":"Calls will be added later.","Cari teman":"Find friends","Tidak ada hasil":"No results","Coba kata kunci atau filter lain.":"Try another keyword or filter.","Belum ada chat":"No chats yet","Cari pengguna lain untuk mulai ngobrol.":"Find someone to start chatting.","Cari pengguna":"Find users","Anda: ":"You: ","Pesan disalin":"Message copied","Salin pesan":"Copy message","Bagikan":"Share","Pesan baru":"New message","Laki-laki":"Male","Perempuan":"Female","Gambar tidak dapat dibaca.":"The image could not be read.","Nama panggilan":"Nickname","namapengguna":"username","Nama pengguna":"Username","Ubah foto":"Change photo","Pakai gambar default":"Use default picture","Tulis sedikit tentang Anda":"Write a little about yourself","Deskripsi":"Description","3–20 karakter: huruf kecil, angka, titik, atau garis bawah.":"3–20 characters: lowercase letters, numbers, dots or underscores.","Ini nama pengguna Anda saat ini.":"This is your current username.","Memeriksa…":"Checking…"," sudah dipakai.":" is taken."," tersedia.":" is available.","Nama pengguna bisa diganti lagi pada ":"You can change your username again on ","Nama pengguna hanya bisa diganti 7 hari sekali.":"Username can only be changed once every 7 days.","Jenis kelamin":"Gender","Nama panggilan minimal 2 huruf.":"Nickname needs at least 2 letters.","Pilih jenis kelamin.":"Choose a gender.","Nama pengguna belum diisi.":"Username is required.","Nama pengguna tidak valid.":"Invalid username.","Nama pengguna tidak tersedia.":"Username is not available.","Nama pengguna sudah dipakai atau belum bisa diganti (tunggu 7 hari).":"Username is taken or cannot be changed yet (wait 7 days).","Simpan dan mulai":"Save and start","Lengkapi profil":"Complete your profile","Atur nama, jenis kelamin, dan nama pengguna Anda.":"Set your name, gender and username.","Keluar":"Log out","Simpan":"Save","Edit profil":"Edit profile","Profil diperbarui":"Profile updated","Ubah password":"Change password","Tautan ubah password dikirim ke ":"Password reset link sent to ","Minta centang biru":"Request blue badge","Akun Anda sudah terverifikasi.":"Your account is already verified.","Permintaan centang biru masih dalam mode pengembangan.":"Badge requests are still in development.","Notifikasi pesan":"Message notifications","Browser ini tidak mendukung notifikasi.":"This browser does not support notifications.","Izin notifikasi ditolak di browser.":"Notification permission was denied.","Suara pesan masuk":"Message sound","Tema":"Theme","Ukuran teks chat":"Chat text size","Muncul di pencarian pengguna":"Show in user search","Versi":"Version","Kembali":"Back","Verified akun":"Verified account","Upgrade ke premium untuk mendapat keuntungan akun verified.":"Upgrade to premium to get verified account benefits.","Upgrade premium masih dalam pengembangan.":"Premium upgrade is still in development.","Ketik nama, @username, atau email lengkap.":"Type a name, @username or full email.","Nama, @username, atau email":"Name, @username or email","Tambah kontak":"Add contact","Pengguna tidak ditemukan":"User not found","Pastikan nama atau email benar dan orangnya sudah mendaftar.":"Check the name or email and that they have signed up.","Pesan":"Message","Kirim":"Send","Memuat…":"Loading…","Belum ada pesan. Sapa dulu!":"No messages yet. Say hello!"};
Object.assign(EN, {"Balas": "Reply", "Batalkan kirim": "Undo send", "Membalas ": "Replying to ", "Pesan dibatalkan": "Message unsent", "Lainnya": "More", "Reaksi": "Reaction", "Stiker nama": "Name sticker", "Tanpa stiker": "No sticker", "Stiker nama diganti": "Sticker updated", "Kucing": "Cat", "Kucing Topi": "Cap Cat"});
Object.assign(EN, {"Potong foto": "Crop photo", "Geser dan zoom untuk mengatur foto.": "Drag and zoom to adjust the photo.", "Batal": "Cancel", "Pakai foto": "Use photo", "Pratinjau": "Preview", "Pratinjau foto": "Photo preview", "Zoom": "Zoom", "Belum ada foto profil.": "No profile photo yet.", "Lihat foto profil": "View profile photo"});
Object.assign(EN, {"ID disalin": "ID copied", "Salin ID": "Copy ID"});
Object.assign(EN, {"Warna kartu": "Card color", "Warna-warni": "Colorful", "Lavender": "Lavender", "Langit": "Sky", "Mint": "Mint", "Persik": "Peach", "Mentega": "Butter", "Mawar": "Rose", "Sage": "Sage", "Aqua": "Aqua", "Pasir": "Sand", "Abu lembut": "Soft gray", "Warna kartu diganti": "Card color updated"});
Object.assign(EN, {"Nama pengguna disalin": "Username copied"});
Object.assign(EN, {"Tersalin": "Copied"});
Object.assign(EN, {"ID tersalin": "ID copied", "Nama pengguna tersalin": "Username copied", "Pesan tersalin": "Message copied"});
const tr = k => (cfg.lang === 'en' && EN[k]) || k;
const LOC = cfg.lang === 'en' ? 'en-US' : 'id-ID';
document.documentElement.lang = cfg.lang;
function switchLang() { cfg.lang = cfg.lang === 'id' ? 'en' : 'id'; saveCfg(); location.reload(); }

/* ---------- profil khusus developer ---------- */
const DEV_UID = 'zzrrzoDoa9eFDXq7G74XXxgBGI32';
const DEV_PID = '1903'; // ID tetap untuk developer; pengguna lain mendapat ID acak 8 digit
const pidOf = (uid, d) => uid === DEV_UID ? DEV_PID : ((d && d.pid) || '');
const randPid = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(10000000 + (a[0] % 90000000)); };
// Buat ID acak yang unik untuk akun yang belum punya (dicadangkan di koleksi pids agar tidak kembar).
async function ensurePid() {
  if (!me || me.uid === DEV_UID || !profile || profile.pid) return;
  for (let i = 0; i < 4; i++) {
    const pid = randPid();
    try {
      const b = db.batch();
      b.set(db.collection('pids').doc(pid), { uid: me.uid });
      b.update(db.collection('users').doc(me.uid), { pid });
      await b.commit();
      profile.pid = pid; return;
    } catch (e) { /* kemungkinan bentrok atau aturan belum aktif: coba lagi */ }
  }
}
function pidChip(pid) {
  if (!pid) return null;
  return el('button', { class: 'pidchip', type: 'button', 'aria-label': tr('Salin ID'), title: tr('Salin ID'), onclick: async e => {
    e.stopPropagation();
    try { await navigator.clipboard.writeText(pid); }
    catch (x) { const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = pid; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (_) { /* abaikan */ } ta.remove(); }
    toast(tr('ID tersalin'), 'ok');
  } }, el('span', { class: 'k' }, 'ID'), el('b', {}, pid), el('span', { class: 'cp' }, tr('Salin')));
}
const DEV = {
  id: ['Judul', 'Developer Independen', 'Deskripsi', 'Developer independen. Pendiri MELVIX. Antusias pada teknologi, kreativitas, dan membangun sesuatu yang berbeda.', 'Salin', 'Disalin'],
  en: ['Title', 'Independent Developer', 'Description', 'Independent developer. Founder of MELVIX. Passionate about technology, creativity, and building something different.', 'Copy', 'Copied']
};
function devCard() {
  const [, title, , desc] = DEV[cfg.lang];
  return el('div', { class: 'devinfo' }, el('b', {}, title), el('p', {}, desc));
}
// Lembar profil pengguna mana pun (dibuka dari header chat). Info developer hanya untuk DEV_UID.
/* ---------- nama panggilan buatan sendiri, ditandai # ---------- */
let headHook = null;
const chatWith = uid => chats.find(x => x.id === cid(me.uid, uid));
const nickOf = uid => { const c = !isSelf(uid) && chatWith(uid); return (c && c.nick && c.nick[me.uid]) || ''; };
const dispName = (uid, real) => nickOf(uid) ? '#' + nickOf(uid) : real;
function nickForm(uid, real, onSaved) {
  const c = chatWith(uid);
  if (!c || isSelf(uid)) return null;
  const input = el('input', { value: nickOf(uid), maxlength: '30', placeholder: tr('Nama panggilan'), 'aria-label': tr('Nama panggilan') });
  const save = el('button', { type: 'button', class: 'btn', onclick: async () => {
    const v = input.value.trim().replace(/^#+/, '').trim();
    save.disabled = true;
    try {
      await db.collection('chats').doc(c.id).update({ ['nick.' + me.uid]: v || FV.delete() });
      c.nick = Object.assign({}, c.nick, { [me.uid]: v });
      onSaved(); updateList(); if (headHook) headHook();
      toast(tr(v ? 'Nama panggilan disimpan.' : 'Kembali ke nama asli.'));
    } catch (e) { toast(errMsg(e)); }
    save.disabled = false;
  } }, tr('Simpan'));
  return el('div', { class: 'nickbox' }, el('div', { class: 'nickrow' }, input, save),
    el('small', {}, tr('Nama asli: ') + real + '. ' + tr('Kosongkan untuk memakai nama asli.')));
}
async function openUserProfile(uid, base) {
  const self = isSelf(uid);
  let u = Object.assign({}, base, self ? Object.assign({}, profile, myInfo()) : {});
  const sub = el('div', { class: 'sub' }, u.username ? '@' + u.username : '');
  const extra = el('div', { class: 'pextra' });
  const fill = () => {
    sub.textContent = u.username ? '@' + u.username : (self ? (me.email || '') : '');
    sub.classList.toggle('usercopy', !!u.username);
    const parts = [];
    const pc = pidChip(pidOf(uid, u)); if (pc) parts.push(pc);
    if (verified.has(uid)) parts.push(el('span', { class: 'tier gold' }, el('img', { src: diamondURI(true), alt: '' }), 'Premium Gold'));
    if (uid === DEV_UID) parts.push(devCard());
    if (u.bio) parts.push(el('div', { class: 'pbio' }, u.bio));
    if (!parts.length) parts.push(el('div', { class: 'pbio none' }, tr('Belum ada deskripsi.')));
    extra.replaceChildren(...parts);
  };
  fill();
  const nameBox = el('div');
  function drawName() { nameBox.replaceChildren(nameEl(uid, dispName(uid, u.name || tr('Pengguna')), 'div', self)); }
  const close = () => dismiss(scrim);
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('user', tr('Profil')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'profbox insheet' },
        el('div', { class: 'pcard upcard' }, el('button', { class: 'avbtn', type: 'button', 'aria-label': tr('Lihat foto profil'), onclick: () => openAvatarPreview(u, uid, self) }, avatar(u, 64)), el('div', { class: 'mid' }, nameBox, sub)),
        nickForm(uid, u.name || tr('Pengguna'), drawName), extra)));
  drawName();
  (pane && pane.isConnected ? side : app).append(scrim);
  if (!self) {
    try {
      const d = await db.collection('users').doc(uid).get();
      if (d.exists) { const x = d.data(); u = Object.assign(u, { username: x.username || '', bio: x.bio || '', deco: x.deco || '', pid: x.pid || '' }); peerCache[uid] = Object.assign({}, peerCache[uid], { deco: x.deco || '' }); fill(); }
    } catch (e) { /* abaikan */ }
  }
}
function openDevProfile(info) {
  const close = () => dismiss(scrim);
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('user', tr('Profil')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'profbox insheet' },
        el('div', { class: 'pcard' }, avatar(info, 48), el('div', { class: 'mid' }, nameEl(DEV_UID, info.name || tr('Pengguna')), el('div', { class: 'sub' }, '@vixzaa'))),
        el('div', { class: 'pextra' }, devCard()))));
  (pane && pane.isConnected ? side : app).append(scrim);
}
const THEMES = { auto: tr('Otomatis'), light: tr('Terang'), dark: tr('Gelap') };
const SIZES = { sm: tr('Kecil'), md: 'Normal', lg: tr('Besar') };
// Template warna lembut untuk kartu chat (dan aksen beranda). [nama, warna kartu, warna aksen]. 'mix' = warna-warni bergantian seperti dulu.
const PALETTES = {
  lilac: [tr('Lavender'), '#d8cefc', '#b9a6fb'], sky: [tr('Langit'), '#cfe3ff', '#a8cbff'], mint: [tr('Mint'), '#c8eedb', '#a9e3c6'],
  peach: [tr('Persik'), '#ffdfc4', '#ffc89a'], butter: [tr('Mentega'), '#fbf0bd', '#f6e08a'], rose: [tr('Mawar'), '#fbd5e6', '#f6b5d0'],
  sage: [tr('Sage'), '#d6e6ca', '#b9d4a4'], aqua: [tr('Aqua'), '#c6edef', '#9fdde1'], sand: [tr('Pasir'), '#ece1d0', '#d9c7aa'],
  slate: [tr('Abu lembut'), '#dfe2ea', '#c3c8d4'], mix: [tr('Warna-warni'), '', '']
};
const palBg = k => k === 'mix' ? 'conic-gradient(#ffbd5b,#a8cbff,#f8b1f0,#b6edd2,#d3c6fc,#ffbd5b)' : (PALETTES[k] || PALETTES.lilac)[1];
const dq = window.matchMedia('(prefers-color-scheme: dark)');
function applyCfg() {
  const dark = cfg.theme === 'dark' || (cfg.theme === 'auto' && dq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const root = document.documentElement, pal = PALETTES[cfg.card] || PALETTES.lilac;
  if (cfg.card === 'mix') { root.dataset.cardmix = '1'; root.style.removeProperty('--card-bg'); root.style.removeProperty('--violet'); }
  else { delete root.dataset.cardmix; root.style.setProperty('--card-bg', pal[1]); root.style.setProperty('--violet', pal[2]); }
  document.documentElement.style.setProperty('--msg', { sm: '13px', md: '14.5px', lg: '17px' }[cfg.size] || '14.5px');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#101116' : '#f4f3f7';
}
function saveCfg() { try { localStorage.setItem('chatcfg', JSON.stringify(cfg)); } catch (e) { /* abaikan */ } applyCfg(); }
dq.addEventListener('change', applyCfg);
applyCfg();
function dispMap(w, h, R, T) {
  // peta pembelokan cahaya: nol di tengah, makin kuat ke tepi, arah ke dalam (tidak pernah mengambil piksel di luar lensa)
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  const a = w / 2 - R, b = h / 2 - R;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + .5 - w / 2, py = y + .5 - h / 2;
    const dx = px - Math.max(-a, Math.min(a, px)), dy = py - Math.max(-b, Math.min(b, py));
    const d = Math.hypot(dx, dy) || 1e-6, depth = R - d;
    let m = depth >= T ? 0 : depth <= 0 ? 1 : (T - depth) / T;
    m = m * m * (3 - 2 * m);
    const i = (y * w + x) * 4;
    img.data[i] = 128 + Math.round(-dx / d * m * 127);
    img.data[i + 1] = 128 + Math.round(-dy / d * m * 127);
    img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}
function glassDefs() {
  const map = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none"><defs>' +
    '<linearGradient id="r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff0000"/><stop offset=".14" stop-color="#800000"/><stop offset=".86" stop-color="#800000"/><stop offset="1" stop-color="#000000"/></linearGradient>' +
    '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00ff00"/><stop offset=".3" stop-color="#008000"/><stop offset=".7" stop-color="#008000"/><stop offset="1" stop-color="#000000"/></linearGradient></defs>' +
    '<rect width="100" height="100" fill="#000"/><rect width="100" height="100" fill="url(#r)"/><rect width="100" height="100" fill="url(#g)" style="mix-blend-mode:screen"/></svg>';
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(map);
  let uriL = uri, uriM = uri;
  try { uriL = dispMap(170, 100, 50, 28); uriM = dispMap(200, 120, 26, 22); } catch (e) { /* pakai peta lama */ }
  const ch = (n, v, id) => '<feDisplacementMap in="SourceGraphic" in2="m" scale="' + n + '" xChannelSelector="R" yChannelSelector="G" result="d' + id + '"/>' +
    '<feColorMatrix in="d' + id + '" type="matrix" values="' + v + '" result="' + id + '"/>';
  const filt = (id, a, b, c, uri) => '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feImage href="' + uri + '" xlink:href="' + uri + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="m"/>' +
    ch(a, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 'r') + ch(b, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', 'g') + ch(c, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', 'b') +
    '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>';
  const xml = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    filt('lg', 26, 25, 24, uriL) + filt('lgm', 12, 11, 10, uriM) + '</defs></svg>';
  try {
    const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
    document.body.append(document.importNode(doc.documentElement, true));
    if (/Chrome\//.test(navigator.userAgent) && !/CriOS|FxiOS/.test(navigator.userAgent)) document.documentElement.dataset.refract = '1';
  } catch (e) { /* tetap tampil sebagai kaca buram */ }
}
glassDefs();
let actx;
function beep() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.connect(g); g.connect(actx.destination); o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
    o.start(t); o.stop(t + .25);
  } catch (e) { /* abaikan */ }
}

/* ---------- util ---------- */
const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  vol: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  type: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M16 7l3 3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  spark: '<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  userplus: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  up: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
  clip: '<path d="m20.5 11.5-8.3 8.3a5.4 5.4 0 0 1-7.7-7.7l8.6-8.6a3.6 3.6 0 0 1 5.1 5.1l-8.6 8.6a1.8 1.8 0 0 1-2.5-2.5l7.9-7.9"/>',
  mic: '<rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  wave: '<path d="M3 10.5v3M6 8v8M9 5v14M12 9v6M15 6.5v11M18 9v6M21 11v2"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4a4.6 4.6 0 0 0 4.6-4.6C22 6 17.5 2 12 2z"/>',
  sticker: '<path d="M20.9 13A9 9 0 1 1 11 3.1"/><path d="M11 3.1c0 5.5 4.4 9.9 9.9 9.9"/><path d="M11 3.1A9.9 9.9 0 0 0 20.9 13"/>',
  callvoice: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  callvideo: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10.5 5-3v9l-5-3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 15.5-4.8-4.8L7 20"/>',
  doc: '<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 16.5h4"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
  undo: '<path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-6.7L3 9"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'
};
const GOOGLE = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';

function icon(n) { const s = document.createElement('span'); s.style.display = 'inline-flex'; s.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[n]}</svg>`; return s; }
const sheetTitle = (ic, text) => el('h2', {}, el('span', { class: 'hicon', 'aria-hidden': 'true' }, icon(ic)), text);
function shapes() { return el('div', { class: 'shapes' }, el('i', { class: 's1' }), el('i', { class: 's2' }), el('i', { class: 's3' }), el('i', { class: 's4' })); }
function tone(k) { let h = 0; for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 't' + (h % 5); }
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
const cid = (a, b) => [a, b].sort().join('_');
const ms = t => (t && t.toMillis) ? t.toMillis() : (t instanceof Date ? t.getTime() : 0);
const COLORS = ['#7c5cf0', '#f59e0b', '#3b82f6', '#ec4899', '#10b981', '#ef4444', '#14b8a6', '#8b5cf6'];
const AVATAR_SVG = { male: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 240\"><rect width=\"240\" height=\"240\" fill=\"#e9e2ff\"/><g transform=\"translate(120 130) scale(.86) translate(-120 -130)\"><path d=\"M104 120L104 158Q120 168 136 158L136 120Z\" fill=\"#f9d6c8\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 280C38 200 62 174 96 166L144 166C178 174 202 200 206 280Z\" fill=\"#5f2db3\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"97\" cy=\"167\" rx=\"17\" ry=\"11\" transform=\"rotate(-18 97 167)\" fill=\"#5f2db3\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"143\" cy=\"167\" rx=\"17\" ry=\"11\" transform=\"rotate(18 143 167)\" fill=\"#5f2db3\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M64 198L56 240M182 202L186 240\" fill=\"none\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M62 92C60 60 90 44 120 46C156 48 178 72 176 100C175 118 164 130 148 132C130 136 100 136 84 128C68 120 63 108 62 92Z\" fill=\"#f9d6c8\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"88\" cy=\"100\" r=\"4.5\" fill=\"#111\"/><circle cx=\"106\" cy=\"100\" r=\"4.5\" fill=\"#111\"/><path d=\"M58 116L58 102Q42 92 57 81Q46 68 65 62Q62 46 82 47Q87 30 105 39Q118 24 131 39Q149 30 154 47Q174 46 171 62Q190 68 179 81Q194 92 178 102L180 116C180 128 170 132 164 124C168 100 160 92 148 90C140 76 118 70 100 74C84 78 72 90 70 106L62 108Z\" fill=\"#111\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(128 46) scale(1.22) translate(-128 -40)\"><path d=\"M168 36C190 30 198 12 190 0\" fill=\"none\" stroke=\"#111\" stroke-width=\"12\" stroke-linecap=\"round\"/><path d=\"M168 36C190 30 198 12 190 0\" fill=\"none\" stroke=\"#6d6568\" stroke-width=\"5\" stroke-linecap=\"round\"/><ellipse cx=\"142\" cy=\"34\" rx=\"28\" ry=\"17\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M96 22L98 4L110 14ZM112 14L124 4L124 22Z\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"110\" cy=\"28\" r=\"16\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"110\" cy=\"34\" rx=\"9\" ry=\"7\" fill=\"#fff\"/><circle cx=\"104\" cy=\"28\" r=\"2.4\" fill=\"#111\"/><circle cx=\"116\" cy=\"28\" r=\"2.4\" fill=\"#111\"/><path d=\"M104 46C108 52 118 52 122 46\" fill=\"#fff\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g></g></svg>", female: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 240\"><rect width=\"240\" height=\"240\" fill=\"#ffe3ef\"/><g transform=\"translate(120 130) scale(.86) translate(-120 -130)\"><path d=\"M54 96C50 60 84 40 120 42C158 44 186 66 184 104C184 128 192 150 178 164C160 170 150 152 148 132L90 132C88 152 78 170 62 164C48 150 56 128 54 96Z\" fill=\"#111\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M104 120L104 158Q120 168 136 158L136 120Z\" fill=\"#f9d6c8\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 280C38 200 62 174 96 166L144 166C178 174 202 200 206 280Z\" fill=\"#d6438c\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"97\" cy=\"167\" rx=\"17\" ry=\"11\" transform=\"rotate(-18 97 167)\" fill=\"#d6438c\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"143\" cy=\"167\" rx=\"17\" ry=\"11\" transform=\"rotate(18 143 167)\" fill=\"#d6438c\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M64 198L56 240M182 202L186 240\" fill=\"none\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M62 92C60 60 90 44 120 46C156 48 178 72 176 100C175 118 164 130 148 132C130 136 100 136 84 128C68 120 63 108 62 92Z\" fill=\"#f9d6c8\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"88\" cy=\"100\" r=\"4.5\" fill=\"#111\"/><circle cx=\"106\" cy=\"100\" r=\"4.5\" fill=\"#111\"/><ellipse cx=\"80\" cy=\"112\" rx=\"6\" ry=\"3.5\" fill=\"#f29aa8\" opacity=\".7\"/><path d=\"M58 100C50 76 60 56 80 52C80 36 100 28 118 34C136 26 160 34 168 50C184 58 186 84 178 102C172 92 164 88 154 90C140 78 112 74 98 80C84 84 74 96 70 110C62 110 58 106 58 100Z\" fill=\"#111\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(128 46) scale(1.22) translate(-128 -40)\"><path d=\"M168 36C190 30 198 12 190 0\" fill=\"none\" stroke=\"#111\" stroke-width=\"12\" stroke-linecap=\"round\"/><path d=\"M168 36C190 30 198 12 190 0\" fill=\"none\" stroke=\"#6d6568\" stroke-width=\"5\" stroke-linecap=\"round\"/><ellipse cx=\"142\" cy=\"34\" rx=\"28\" ry=\"17\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M96 22L98 4L110 14ZM112 14L124 4L124 22Z\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"110\" cy=\"28\" r=\"16\" fill=\"#6d6568\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"110\" cy=\"34\" rx=\"9\" ry=\"7\" fill=\"#fff\"/><circle cx=\"104\" cy=\"28\" r=\"2.4\" fill=\"#111\"/><circle cx=\"116\" cy=\"28\" r=\"2.4\" fill=\"#111\"/><path d=\"M104 46C108 52 118 52 122 46\" fill=\"#fff\" stroke=\"#111\" stroke-width=\"6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g></g></svg>" };
const avCache = {};
function defAvatar(g) { return avCache[g] || (avCache[g] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(AVATAR_SVG[g])); }
function avatar(info, size = 48) {
  info = info || {};
  if (info.photoURL) return el('img', { class: 'av', src: info.photoURL, width: size, height: size, referrerpolicy: 'no-referrer', alt: '', style: `width:${size}px;height:${size}px` });
  if (info.gender === 'male' || info.gender === 'female') return el('img', { class: 'av', src: defAvatar(info.gender), width: size, height: size, alt: '', style: `width:${size}px;height:${size}px` });
  const n = (info.name || '?').trim();
  let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return el('div', { class: 'av', style: `width:${size}px;height:${size}px;background:${COLORS[h % COLORS.length]};font-size:${size * .4}px` }, n[0].toUpperCase());
}
function fmtTime(t) { const d = new Date(ms(t) || Date.now()); return d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }).replace('.', ':'); }
function fmtList(t) {
  const m = ms(t); if (!m) return '';
  const d = new Date(m), n = new Date();
  return d.toDateString() === n.toDateString() ? fmtTime(t) : d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
}
function fmtDay(m) {
  const d = new Date(m), n = new Date(), y = new Date(Date.now() - 864e5);
  if (d.toDateString() === n.toDateString()) return tr('Hari ini');
  if (d.toDateString() === y.toDateString()) return tr('Kemarin');
  return d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
}
let toastT;
function toast(msg, kind, emoji) {
  const t = document.getElementById('toast');
  const ok = kind === 'ok';
  t.classList.toggle('cute', ok);
  t.replaceChildren(...(ok ? [emoji ? el('span', { class: 'te', 'aria-hidden': 'true' }, emoji) : icon('check')] : []), msg);
  t.classList.add('show'); clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), ok ? 2300 : 3200);
}
// Notifikasi sukses yang lucu: emoji + kalimat acak (sesuai bahasa).
const CUTE = {
  deco: { id: ['🎀', 'Stiker nama berhasil diganti'], en: ['🎀', 'Name sticker updated'] },
  card: { id: ['🎨', 'Warna kartu berhasil diganti'], en: ['🎨', 'Card color updated'] },
  badge: { id: ['💙', 'Model centang berhasil diganti'], en: ['💙', 'Badge style updated'] }
};
function cuteToast(key) {
  const [e, t] = CUTE[key][cfg.lang === 'en' ? 'en' : 'id'];
  toast(t, 'ok', e);
}

const ERR = {
  'auth/invalid-email': tr('Format email tidak valid.'),
  'auth/missing-password': tr('Password belum diisi.'),
  'auth/weak-password': tr('Password minimal 6 karakter.'),
  'auth/email-already-in-use': tr('Email sudah terdaftar. Silakan masuk.'),
  'auth/invalid-credential': tr('Email atau password salah.'),
  'auth/user-not-found': tr('Email atau password salah.'),
  'auth/wrong-password': tr('Email atau password salah.'),
  'auth/too-many-requests': tr('Terlalu banyak percobaan. Coba lagi nanti.'),
  'auth/network-request-failed': tr('Tidak ada koneksi internet.'),
  'auth/unauthorized-domain': tr('Domain ini belum diizinkan di Firebase (Authentication > Settings > Authorized domains).'),
  'auth/operation-not-allowed': tr('Metode login ini belum diaktifkan di Firebase Console.'),
  'permission-denied': tr('Akses ditolak. Periksa aturan Firestore.')
};
const errMsg = e => ERR[e.code] || e.message || tr('Terjadi kesalahan.');
const myInfo = () => ({ name: (profile && profile.name) || me.displayName || tr('Saya'), photoURL: (profile && profile.photoURL) || '', gender: (profile && profile.gender) || '', deco: (profile && profile.deco) || '' });

/* ---------- centang biru ---------- */
// Daftar akun terverifikasi: koleksi verified/{uid}, hanya bisa diisi lewat Firebase Console.
let verified = new Map(), unsubVerified = null; // uid -> warna centang
let vExpiry = new Map(); // uid -> tanggal berakhir (Date) dari field expiresAt; developer tidak pernah berakhir
const BADGES = { blue: [tr('Biru'), '#55b8f8', '#369ff0', '#2180e0', '#1565b8'], red: [tr('Merah'), '#ff7a7a', '#f04452', '#d92638', '#9f1626'] };
const badgeURI = color => {
  const [, c1, c2, c3, shade] = BADGES[color] || BADGES.blue;
  const pt = d => { const a = d * Math.PI / 180; return (50 + 41 * Math.sin(a)).toFixed(2) + ' ' + (50 - 41 * Math.cos(a)).toFixed(2); };
  let p = 'M' + pt(-15);
  for (let i = 0; i < 12; i++) p += 'A12.5 12.5 0 0 1 ' + pt(i * 30 + 15);
  const check = 'fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="M33 51L45 63L68 39"';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".5" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></linearGradient></defs>' +
    '<path fill="url(#g)" d="' + p + 'Z"/><path ' + check + ' stroke="' + shade + '" opacity=".35" transform="translate(1.5 3)"/><path ' + check + ' stroke="#fff"/></svg>');
};
/* ---------- stiker di samping nama (berlaku untuk semua pengguna) ---------- */
// Tambah template baru: cukup satu baris { nama, src } berisi PNG transparan (data URI atau nama file).
const DECOS = {
  kucing: { name: tr('Kucing'), src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAI8AAACECAYAAACppHhQAAB3Z0lEQVR42uz9d7Sl6X3XC36e8Mad98mVq3NSq6VuBctBLcnCQQZfA9I1mbW4XIYZFndxYRguM4ysmWGAgcvcewGTLmAyVoMDtgE5dWNldVdHdazurlx16uSd3vw8z/zxvOeobWRbxmqpZy3ttc6qXVWnau+z39/7e37hG+Bbj289fpOHc0588pOfVN/6JL71+C093hg0zrmRc27pW5/Ktx6/abZ59NFHdfu82zTz/+v5V5698corL/wbgI9+9KNKf+tj+tbjqwSOFEJYoHHOvXd//+Zf/vwXfuGDTz19jgfu//bjh3//reD51uNXZZvHHntMCSEa51xYVdO/+KXHH/3zzz3zRPLC8+caHWrV6yRngT5w8K3g+dbjq2WbO65cOf/Pnn3u3Hu+/NyTNFVhBt2BWDu2Tq+TXAZmgPhW8HwraASAEMI652Jj8j//mc/8pz/1wotPrewf7Jo4imWFUzWueeih94k7737bS0II8+ijj2r9jYhoQAIOcG10f+vxlgicTyohhGmv0weu33jtrz773OPvfvaZpxgNe2bQ7am9vX2yRWZPnz6jNtbPbqfdlf+3EIKHH374za952mCxv7b9++hHP/qtQPrmZhwlhDDOuUFRzf/pFx//zz/4+OOfYW9v05zYOC6rqlY7Ozs0dUmnE/COdz7E8srGXxRCvHoYdOLNPkMXi8V7lFLfE0XRs8CTSqnL1tr2exA+GX0riL5JgfO+m1uX/tfPf+EzD/3iL/28W15asmdPnlRZvmBz8zpBAEoZ+453PMS73/WhG+PlW24HijYpOPlmvcHHHntMAgSKb7t27fVP/NRP//Of/NKXHn32hRee+ML29rV/4px7UAh/jD366KP68Oz91uNNDxzdBs4HX7/w6s/+i3/1rx76j//pPzUbG8fELWdvVXmeM5nu0+mkxFHExsZxHnzn++V4+fT/SwiRP/LII1II4QDetGPr4YcfNh//+MdlEKWPXL588c+dO/f4xtPqicF4NHrPyVNn3nNs/eQfmE42f7nXX/tLQojHD89g+Kg9fHPfenx9C+Nz585pIUTtnPvguaee+LePPPLjo729rea2227R4/GIssyZz6YI50A4ojg073zHe1SaDn/83Dn1jw6vz+H/+aYFjxDCffzjHxfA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' },
  kucingtopi: { name: tr('Kucing Topi'), src: 'data:image/png;base64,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nv6ffyqy8yP1+JGYqdYIXt0//tP/6+ePnTj8nqcO7J0lMubSS67EqVOn6Nix41i/fhZjY2OQKkO9XoNRoj1SW/e51//4m//k6qtftJeIinJ7979c7l5ySGj3butT/T8JT+KFQv7h/rcaY4zz3z76f7/l+KlD7z16bP/F7dWeufLKK3H27Dw9/vjjmJ5eh63bNkDr3LhuQKoQKAo8cfHFl33+V/7tu/+0NG2kH9WCeaGQn0fF7AgHf/LR37/h6ImDv3Py9PGXLK8sY+uWrabb7dL+/fthjMHOnRchDAOjlDIGYFmaYmJs08dvevPPvfv6669f+GFXXLwwIz/vpwwQUYFf+Llfu/PTf/GRXwfot9Zv2PjaifEJd3lpyayf3UhHjx3B8ePHsGHDRqrVGmZqarrf6XQUA2u6rusDViz7Qld+oSM/L/7djDFz++2fnr3t619/186dF/3b2dlJ97777jedzjIlad+sLHUpL4A3//O3fm52/caPRLE8+JbXv+Wozcp4hoXsC48XCvn7156tbdSZM92J3/39X3v3hRdsffull18yeu9939JLi/P0yle+Nj5zcumO1kL3D97127vveqEBvzBaPD+vYoLZtQtsdra+pLXZ9c5f+YWnOp3eb19z3bVbjhw+iCee2N9/279++0fWT59/1y/+4pXOunVvUj8q0qEXOvIPNqLB3/e+335DP1n51auvufZlvV4slhdaf/Qbv/7e37TGfy8c8F7oyM/zKQOW56wEF1/89Cc+/tg37rzrHVdceeXbrrr6mj4sTfN7JgW98Hjh8by5S83NzY3vet97fubWW2/dVsIdL1Tx8/jx/wH0V65yMBf3fgAAAABJRU5ErkJggg==' },
};
const decoOf = uid => {
  let k = me && uid === me.uid ? (profile || {}).deco : (peerCache[uid] || {}).deco;
  if (k === undefined && me && uid !== me.uid) { const c = chats.find(x => (x.members || []).includes(uid)); k = c && ((c.memberInfo || {})[uid] || {}).deco; }
  return DECOS[k] ? k : '';
};
const decoEl = k => el('img', { class: 'deco', src: DECOS[k].src, alt: '', draggable: 'false' });
async function setDeco(key) {
  try {
    const b = db.batch();
    b.set(db.collection('users').doc(me.uid), { deco: key }, { merge: true });
    chats.forEach(c => b.update(db.collection('chats').doc(c.id), { ['memberInfo.' + me.uid + '.deco']: key }));
    await b.commit();
    if (profile) profile.deco = key;
    document.querySelectorAll('[data-vuid]').forEach(paintBadge);
    cuteToast('deco');
  } catch (e) { toast(errMsg(e)); }
}
function openCardPicker(onPick) {
  const close = () => dismiss(scrim);
  const options = Object.keys(PALETTES).map(k => el('button', {
    class: 'dopt' + (k === cfg.card ? ' on' : ''), type: 'button', 'aria-pressed': k === cfg.card ? 'true' : 'false',
    onclick: () => { close(); cfg.card = k; saveCfg(); cuteToast('card'); if (onPick) onPick(k); }
  }, el('span', { class: 'cswatch', style: 'background:' + palBg(k) }), el('span', {}, PALETTES[k][0])));
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('palette', tr('Warna kartu')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'dopts' }, options)));
  (side && side.isConnected ? side : app).append(scrim);
}
function openDecoPicker(onPick) {
  const close = () => dismiss(scrim);
  const cur = decoOf(me.uid);
  const options = [['', tr('Tanpa stiker')]].concat(Object.entries(DECOS).map(([k, d]) => [k, d.name])).map(([k, label]) => el('button', {
    class: 'dopt' + (k === cur ? ' on' : ''), type: 'button', 'aria-pressed': k === cur ? 'true' : 'false',
    onclick: async () => { close(); await setDeco(k); if (onPick) onPick(label); }
  }, k ? el('img', { src: DECOS[k].src, alt: '' }) : el('span', { class: 'dnone' }, icon('x')), el('span', {}, label)));
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('sticker', tr('Stiker nama')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'dopts' }, options)));
  (side && side.isConnected ? side : app).append(scrim);
}
const badge = color => el('img', { class: 'vbadge', src: badgeURI(color), alt: tr('Terverifikasi'), title: tr('Terverifikasi') });
function paintBadge(n) {
  n.querySelectorAll('.vbadge, .devtag, .deco').forEach(x => x.remove());
  const st = n.querySelector('.selftag'); if (st) st.remove();
  const done = () => { if (st) n.append(st); };
  const uid = n.dataset.vuid;
  const tag = () => { if (uid === DEV_UID) n.append(el('span', { class: 'devtag' }, 'Developer')); const dk = decoOf(uid); if (dk) { const d = decoEl(dk); if (me && uid === me.uid) { d.classList.add('mine'); d.title = tr('Stiker nama'); d.addEventListener('click', e => { if (!n.closest('.profbox')) return; e.stopPropagation(); e.preventDefault(); openDecoPicker(); }); } n.append(d); } };
  if (!verified.has(uid)) { tag(); done(); return; }
  const b = badge(verified.get(uid));
  if (me && uid === me.uid) {
    b.classList.add('mine'); b.title = tr('Ganti model centang');
    b.addEventListener('click', e => { e.stopPropagation(); openBadgePicker(); });
  }
  n.append(b);
  tag(); done();
}
// Badge level: premium (akun verified) = gold, belum premium = silver.
function diamondURI(gold) {
  const [a, b, c] = gold ? ['#ffe9a3', '#f5bd2f', '#c98a0c'] : ['#f4f6fa', '#bcc4d1', '#848e9f'];
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 44">' +
    '<path fill="' + b + '" d="M12 3h24l10 13-22 25L2 16z"/><path fill="' + a + '" d="M12 3l5 13H2zM17 16l7-13 7 13z"/>' +
    '<path fill="' + c + '" d="M31 16h15L24 41zM36 3l10 13H31z"/></svg>');
}
function paintTier(n) {
  const gold = verified.has(me.uid);
  n.className = 'tier ' + (gold ? 'gold' : 'silver');
  n.replaceChildren(el('img', { src: diamondURI(gold), alt: '' }), gold ? 'Premium Gold' : 'Silver');
}
// Kartu status verified: belum verified = ajakan upgrade; verified = masa aktif; developer = tanpa batas.
function paintPlan(n) {
  if (!me) return;
  const isDev = me.uid === DEV_UID;
  if (!verified.has(me.uid)) {
    n.className = 'promo';
    n.replaceChildren(el('img', { src: badgeURI('blue'), alt: '', width: 28, height: 28, style: 'flex:none' }),
      el('div', { class: 'mid' }, el('b', {}, tr('Verified akun')), el('p', {}, tr('Upgrade ke premium untuk mendapat keuntungan akun verified.'))),
      el('button', { onclick: () => toast(tr('Upgrade premium masih dalam pengembangan.')) }, 'Upgrade'));
    return;
  }
  const exp = isDev ? null : vExpiry.get(me.uid);
  const days = exp ? Math.max(0, Math.ceil((exp.getTime() - Date.now()) / 864e5)) : null;
  const soon = days !== null && days <= 7;
  const cell = (label, value, big) => el('div', { class: 'vp-cell' }, el('span', {}, label), el('b', { class: big ? 'big' : '' }, value));
  const foot = isDev
    ? [cell(tr('Berlaku hingga'), '∞', true), cell(tr('Masa aktif'), tr('Tanpa batas waktu'))]
    : exp
      ? [cell(tr('Berlaku hingga'), fmtDate(exp)), cell(tr('Sisa masa aktif'), days + ' ' + tr('hari'), true)]
      : [cell(tr('Berlaku hingga'), tr('Belum ditentukan')), cell(tr('Status'), tr('Aktif'))];
  n.className = 'vplan' + (isDev ? ' dev' : '') + (soon ? ' soon' : '');
  n.replaceChildren(
    el('i', { class: 'vp-ring', 'aria-hidden': 'true' }), el('i', { class: 'vp-ring two', 'aria-hidden': 'true' }),
    el('div', { class: 'vp-body' },
      el('div', { class: 'vp-kick' }, el('img', { src: badgeURI(verified.get(me.uid)), alt: '', width: 18, height: 18 }), tr('Akun terverifikasi')),
      el('div', { class: 'vp-title' }, isDev ? 'Developer' : 'Premium Gold'),
      el('p', {}, isDev ? tr('Akses penuh tanpa masa berakhir.') : soon ? tr('Masa aktif hampir habis.') : tr('Centang dan keuntungan premium aktif.'))),
    el('div', { class: 'vp-cut', 'aria-hidden': 'true' }),
    el('div', { class: 'vp-foot' }, foot));
}
function profileExtra() {
  const tier = el('span', { 'data-tier': '1' }); paintTier(tier);
  const bio = (profile && profile.bio) || '';
  return el('div', { class: 'pextra' }, pidChip(pidOf(me.uid, profile)), tier, me.uid === DEV_UID ? devCard() : null,
    me.uid === DEV_UID && !bio ? null : el('button', { class: 'pbio' + (bio ? '' : ' none'), type: 'button', onclick: openEdit }, bio || tr('Tambahkan deskripsi')));
}
function openBadgePicker() {
  const close = () => dismiss(scrim);
  const current = verified.get(me.uid);
  const options = Object.keys(BADGES).map(k => el('button', {
    class: 'bopt' + (k === current ? ' on' : ''), type: 'button', 'aria-pressed': k === current ? 'true' : 'false',
    onclick: async () => {
      close();
      try { await db.collection('verified').doc(me.uid).update({ color: k }); cuteToast('badge'); }
      catch (e) { toast(errMsg(e)); }
    }
  }, el('img', { src: badgeURI(k), alt: '' }), el('span', {}, BADGES[k][0])));
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('check', tr('Model centang')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'bopts' }, options)));
  (side && side.isConnected ? side : app).append(scrim);
}
function nameEl(uid, name, tag = 'div', self = false) {
  const n = el(tag, { class: 'name vname', 'data-vuid': uid }, el('span', { class: 'nm' }, name));
  paintBadge(n); if (self) n.append(selfTag()); return n;
}
function listenVerified() {
  if (unsubVerified) unsubVerified();
  unsubVerified = db.collection('verified').onSnapshot(s => {
    const now = Date.now(), v = new Map(), x = new Map();
    s.docs.forEach(d => {
      const data = d.data(), exp = data.expiresAt && data.expiresAt.toDate ? data.expiresAt.toDate() : null;
      if (d.id !== DEV_UID && exp && exp.getTime() <= now) return; // masa aktif habis = tidak verified lagi
      v.set(d.id, data.color || 'blue');
      if (d.id !== DEV_UID && exp) x.set(d.id, exp);
    });
    verified = v; vExpiry = x;
    document.querySelectorAll('[data-vuid]').forEach(paintBadge);
    document.querySelectorAll('[data-tier]').forEach(paintTier);
    document.querySelectorAll('[data-vplan]').forEach(paintPlan);
  }, () => { /* tanpa centang jika gagal dibaca */ });
}

/* ---------- auth ---------- */
// Email tidak disimpan di profil publik. Pencarian lewat email memakai indeks emails/{hash}.
async function emailKey(email) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase()));
  return Array.from(new Uint8Array(buf), x => x.toString(16).padStart(2, '0')).join('');
}
async function protectEmail(u, ref, data) {
  if ('email' in data || 'emailLower' in data) {
    try { await ref.update({ email: FV.delete(), emailLower: FV.delete() }); delete data.email; delete data.emailLower; }
    catch (e) { console.warn('Gagal menghapus email dari profil', e); }
  }
  if (!u.email) return;
  try { await db.collection('emails').doc(await emailKey(u.email)).set({ uid: u.uid }); }
  catch (e) { console.warn('Gagal membuat indeks email', e); }
}
async function ensureUser(u) {
  const ref = db.collection('users').doc(u.uid);
  const snap = await ref.get();
  if (snap.exists) { const old = snap.data(); await protectEmail(u, ref, old); return old; }
  const name = u.displayName || tr('Pengguna');
  const data = { uid: u.uid, name, nameLower: name.toLowerCase(), photoURL: '', createdAt: FV.serverTimestamp(), discoverable: true };
  await ref.set(data);
  await protectEmail(u, ref, data);
  return data;
}

function renderAuth() {
  cleanup();
  const reg = authMode === 'register';
  const err = el('div', { class: 'err' });
  const email = el('input', { class: 'field', type: 'email', placeholder: 'Email', autocomplete: 'email' });
  const pass = el('input', { class: 'field', type: 'password', placeholder: 'Password', autocomplete: reg ? 'new-password' : 'current-password' });
  const go = el('button', { class: 'btn', type: 'button' }, reg ? tr('Buat akun') : tr('Masuk'));
  go.onclick = async () => {
    err.textContent = '';
    go.disabled = true;
    try {
      if (reg) {
        await auth.createUserWithEmailAndPassword(email.value.trim(), pass.value);
      } else {
        await auth.signInWithEmailAndPassword(email.value.trim(), pass.value);
      }
    } catch (e) { err.textContent = errMsg(e); go.disabled = false; }
  };
  const g = el('button', { class: 'gbtn', type: 'button' });
  g.innerHTML = GOOGLE; g.append(tr('Lanjut dengan Google'));
  g.onclick = async () => {
    err.textContent = '';
    const p = new firebase.auth.GoogleAuthProvider();
    try { await auth.signInWithPopup(p); }
    catch (e) {
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { auth.signInWithRedirect(p); }
      else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') err.textContent = errMsg(e);
    }
  };
  const swap = el('div', { class: 'swap' }, reg ? tr('Sudah punya akun? ') : tr('Belum punya akun? '),
    el('button', { type: 'button', onclick: () => { authMode = reg ? 'login' : 'register'; renderAuth(); } }, reg ? tr('Masuk') : tr('Daftar')));
  app.replaceChildren(el('div', { class: 'auth' },
    el('div', { class: 'banner hero' }, el('div', { class: 'bt' },
      el('h1', {}, reg ? tr('Buat akun') : tr('Selamat datang')),
      el('p', {}, reg ? tr('Daftar untuk mulai ngobrol.') : tr('Masuk untuk membuka chat Anda.'))), shapes()),
    email, pass, err, go,
    el('div', { class: 'or' }, tr('atau')), g, swap,
    el('div', { class: 'swap' }, el('button', { type: 'button', onclick: switchLang }, cfg.lang === 'id' ? 'English' : 'Bahasa Indonesia'))));
}

auth.onAuthStateChanged(async u => {
  me = u; profile = null;
  if (!u) { renderAuth(); return; }
  try { profile = await ensureUser(u); } catch (e) { toast(errMsg(e)); profile = {}; }
  if (me !== u) return;
  try { await ensurePid(); } catch (e) { /* abaikan */ }
  if (me !== u) return;
  if (!profile.profileDone) { renderSetup(); return; }
  start();
});
function start() {
  discoverable = !profile || profile.discoverable !== false;
  listenVerified();
  listenChats();
  route();
}

function cleanup() {
  app.classList.remove('wide'); side = pane = null;
  if (unsubChats) { unsubChats(); unsubChats = null; }
  if (unsubMsgs) { unsubMsgs(); unsubMsgs = null; }
  tickHook = null;
  if (unsubVerified) { unsubVerified(); unsubVerified = null; }
  verified = new Map(); vExpiry = new Map();
  chats = [];
}

/* ---------- data chat ---------- */
function listenChats() {
  if (unsubChats) unsubChats();
  let first = true; const seen = {};
  unsubChats = db.collection('chats').where('members', 'array-contains', me.uid).onSnapshot(s => {
    chats = s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
      .sort((a, b) => ms(b.lastAt) - ms(a.lastAt));
    chats.forEach(c => {
      const t = ms(c.lastAt);
      if (!first && t > (seen[c.id] || 0) && c.lastFrom !== me.uid) { try { notifyIncoming(c); } catch (_) { /* abaikan */ } }
      seen[c.id] = Math.max(t, seen[c.id] || 0);
    });
    first = false;
    markDelivered();
    updateList(); markRead();
    if (tickHook) tickHook();
    if (fireHook) fireHook();
  }, e => {
    toast(errMsg(e));
    if (e && e.code !== 'permission-denied') setTimeout(() => { if (me && unsubChats) listenChats(); }, 4000);
  });
}
// chat dengan diri sendiri: ID uid_uid, members [uid, uid]
const otherOf = c => c.members.find(x => x !== me.uid) || me.uid;
const isSelf = uid => !!me && uid === me.uid;
const selfTag = () => el('span', { class: 'selftag' }, tr('Anda'));
const unreadOf = c => (c.unread && c.unread[me.uid]) || 0;
// Status centang ala WhatsApp: delivered.{uid} = waktu pesan sampai ke aplikasi penerima, read.{uid} = waktu chat dibuka.
let fireHook = null;
let tickHook = null; const busyDeliv = {}, busyRead = {};
const stampOf = (c, f, uid) => ms(((c && c[f]) || {})[uid]);
function markDelivered() {
  chats.forEach(c => {
    const t = ms(c.lastAt);
    if (!c.lastFrom || c.lastFrom === me.uid || t <= stampOf(c, 'delivered', me.uid) || busyDeliv[c.id] >= t) return;
    busyDeliv[c.id] = t;
    db.collection('chats').doc(c.id).update({ ['delivered.' + me.uid]: FV.serverTimestamp() }).catch(() => { delete busyDeliv[c.id]; });
  });
}
document.addEventListener('visibilitychange', () => { if (me && !document.hidden) markRead(); });
function currentPeer() { const m = location.hash.match(/^#c\/(.+)$/); return m ? decodeURIComponent(m[1]) : null; }
function markRead() {
  const p = currentPeer(); if (!p) return;
  const c = chats.find(x => x.id === cid(me.uid, p));
  if (!c || document.hidden) return;
  const t = ms(c.lastAt);
  const need = unreadOf(c) > 0 || (c.lastFrom && c.lastFrom !== me.uid && t > stampOf(c, 'read', me.uid));
  if (!need || busyRead[c.id] >= t) return;
  busyRead[c.id] = t;
  db.collection('chats').doc(c.id).update({ ['unread.' + me.uid]: 0, ['read.' + me.uid]: FV.serverTimestamp(), ['delivered.' + me.uid]: FV.serverTimestamp() })
    .catch(() => { delete busyRead[c.id]; });
}

/* ---------- routing ---------- */
window.addEventListener('hashchange', route);
mq.addEventListener('change', () => { if (me) route(); });
function route() {
  if (!me) return;
  const p = currentPeer();
  if (unsubMsgs) { unsubMsgs(); unsubMsgs = null; }
  if (mq.matches) {
    // DESKTOP: daftar chat di kiri, percakapan di kanan (seperti WhatsApp Web)
    if (!(side && side.isConnected && app.classList.contains('wide'))) {
      app.classList.add('wide');
      side = el('div', { class: 'side' });
      pane = el('div', { class: 'pane' });
      app.replaceChildren(side, pane);
      mountMain();
    }
    if (p) renderChat(p);
    else pane.replaceChildren(el('div', { class: 'welcome' }, icon('chat'), el('b', {}, 'Chat web'), tr('Pilih chat di sebelah kiri, atau tekan + untuk mencari pengguna.')));
    updateList();
  } else {
    // MOBILE: satu layar penuh
    app.classList.remove('wide'); side = pane = null;
    if (p) renderChat(p); else mountMain('back');
  }
}
function mountMain(cls) {
  const n = buildMain(cls);
  if (side && side.isConnected) side.replaceChildren(n); else app.replaceChildren(n);
  updateList(); // daftar baru bisa digambar setelah layarnya terpasang (di buildMain belum terpasang, jadi kosong)
}

/* ---------- layar utama ---------- */
const ui = { list: null, stack: null, chips: null };
function logout() { location.hash = ''; auth.signOut(); }
function drawChips() {
  if (!ui.chips || !ui.chips.isConnected) return;
  const n = chats.filter(c => unreadOf(c) > 0).length;
  ui.chips.replaceChildren(...[['all', tr('Semua')], ['unread', n ? tr('Belum dibaca (') + n + ')' : tr('Belum dibaca')]].map(([k, l]) =>
    el('button', { class: 'chip' + (filter === k ? ' on' : ''), onclick: () => { filter = k; updateList(); } }, l)));
}
function buildMain(cls) {
  ui.list = ui.stack = ui.chips = null; ui.stag = !!cls;
  const navItems = [['chats', 'chat', 'Chat'], ['calls', 'phone', tr('Panggilan')], ['settings', 'user', tr('Profil')]];
  const nav = buildNav(navItems);
  let body;
  if (tab === 'chats') {
    const sbar = el('div', { class: 'sbar' + (query ? ' open' : '') });
    const search = el('input', { placeholder: tr('Cari chat'), value: query, 'aria-label': tr('Cari chat') });
    search.oninput = () => { query = search.value; updateList(); };
    sbar.append(search);
    const date = new Date().toLocaleDateString(LOC, { day: 'numeric', month: 'long' });
    ui.stack = el('div', { class: 'stack' });
    ui.chips = el('div', { class: 'chips' });
    ui.list = el('div', { class: 'cards' });
    body = el('div', { class: 'screen' },
      el('div', { class: 'hd2' },
        el('button', { class: 'avbtn', 'aria-label': tr('Profil'), onclick: () => { tab = 'settings'; mountMain('tab'); } }, avatar(myInfo(), 44)),
        el('div', { class: 'hello' }, nameEl(me.uid, myInfo().name, 'b'),
          el('span', {}, tr('Hari ini, ') + date)),
        el('button', { class: 'circ', 'aria-label': tr('Cari chat'), onclick: () => { sbar.classList.toggle('open'); if (sbar.classList.contains('open')) search.focus(); } }, icon('search'))),
      sbar,
      el('div', { class: 'scroll' },
        el('div', { class: 'banner', role: 'button', onclick: openSearch },
          el('div', { class: 'bt' }, el('h2', {}, tr('Cari teman baru')), el('p', {}, tr('Temukan pengguna lewat nama atau email')), ui.stack), shapes()),
        el('div', { class: 'secrow' }, el('h3', {}, tr('Chat Anda')), ui.chips),
        ui.list));
    updateList();
  } else if (tab === 'calls') {
    body = el('div', { class: 'screen' }, el('div', { class: 'top' }, el('h1', {}, tr('Panggilan'))),
      el('div', { class: 'scroll' }, el('div', { class: 'empty' }, el('b', {}, tr('Belum tersedia')), tr('Fitur panggilan akan ditambahkan nanti.'))));
  } else {
    body = buildSettings();
  }
  if (cls) body.classList.add(cls === 'back' ? 'in-back' : 'in-tab');
  const fab = el('button', { class: 'fab', type: 'button', 'aria-label': tr('Cari teman'), title: tr('Cari teman'),
    onclick: e => { const b = e.currentTarget; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); openSearch(); } }, icon('plus'));
  return el('div', { class: 'mainwrap' }, body, nav, fab);
}

// bergerak hanya jika hari ini sudah saling chat; selain itu diam dan abu-abu
const fireLit = f => f.s.last === dayNo();
const fireImg = f => el('img', { src: fireLit(f) ? 'api2.webp' : 'api-diam.png', class: fireLit(f) ? '' : 'idle', alt: tr('Streak') });
function listFire(c) {
  if (isSelf(otherOf(c))) return null;
  const f = fireState(c.streak);
  return f.on ? el('span', { class: 'lfire' + (fireLit(f) ? '' : ' idle') }, fireImg(f), el('b', {}, String(f.s.n))) : null;
}
// ganti hari: segarkan tampilan streak walau tidak ada pesan baru
let fireDay = new Date().toDateString();
setInterval(() => {
  const d = new Date().toDateString();
  if (d === fireDay || !me) return;
  fireDay = d; updateList(); if (fireHook) fireHook();
}, 30000);
function updateList() {
  if (!ui.list || !ui.list.isConnected) return;
  drawChips();
  if (ui.stack && ui.stack.isConnected) {
    const rec = chats.slice(0, 3).map(c => avatar((c.memberInfo || {})[otherOf(c)], 30));
    if (chats.length > 3) rec.push(el('span', { class: 'more' }, '+' + (chats.length - 3)));
    if (!rec.length) rec.push(el('span', { class: 'more' }, icon('plus')));
    ui.stack.replaceChildren(...rec);
  }
  const q = query.trim().toLowerCase();
  const items = chats.filter(c => {
    const info = (c.memberInfo || {})[otherOf(c)] || {};
    if (q && !((info.name || '') + ' ' + dispName(otherOf(c), '')).toLowerCase().includes(q)) return false;
    if (filter === 'unread' && !unreadOf(c)) return false;
    return true;
  });
  if (!items.length) {
    ui.list.replaceChildren(chats.length
      ? el('div', { class: 'empty' }, el('b', {}, tr('Tidak ada hasil')), tr('Coba kata kunci atau filter lain.'))
      : el('div', { class: 'empty' }, el('b', {}, tr('Belum ada chat')), tr('Cari pengguna lain untuk mulai ngobrol.'),
        el('div', {}, el('button', { class: 'btn', onclick: openSearch }, tr('Cari pengguna')))));
    return;
  }
  const anim = !!ui.stag; if (anim) ui.stag = false;
  ui.list.replaceChildren(...items.map((c, i) => {
    const o = otherOf(c), info = isSelf(o) ? myInfo() : (c.memberInfo || {})[o] || {};
    peerCache[o] = Object.assign({ uid: o }, peerCache[o], info);
    const n = unreadOf(c);
    return el('button', { class: 'card ' + tone(o) + (o === currentPeer() ? ' act' : '') + (anim ? ' cin' : ''), style: anim ? '--d:' + Math.min(i, 8) : null, onclick: () => { location.hash = '#c/' + encodeURIComponent(o); } },
      avatar(info, 50),
      el('div', { class: 'mid' }, el('div', { class: 'nrow' }, isSelf(o) ? nameEl(o, myInfo().name, 'div', true) : nameEl(o, dispName(o, info.name || tr('Pengguna'))), listFire(c)),
        el('div', { class: 'sub' }, (c.lastFrom === me.uid && !isSelf(o) ? tr('Anda: ') : '') + (c.lastMessage || ''))),
      el('div', { class: 'meta' }, el('span', {}, fmtList(c.lastAt)), n ? el('span', { class: 'badge' }, n > 99 ? '99+' : n) : null));
  }));
}

/* ---------- liquid glass: menu bawah geser ---------- */
function buildNav(items) {
  const N = items.length;
  const activeIdx = Math.max(0, items.findIndex(x => x[0] === tab));
  const btns = items.map(([k, i, l], n) => el('button', {
    class: 'nv' + (n === activeIdx ? ' on' : ''), type: 'button', 'aria-label': l, title: l,
    style: '--k:' + (n === activeIdx ? 1 : 0),
    onclick: e => { if (e.detail === 0) { measure(); settle(n); } } }, icon(i)));
  const lens = el('div', { class: 'lens' });
  const nav = el('div', { class: 'nav', style: '--i:' + activeIdx + ';--n:' + N }, lens, ...btns);
  let r, cell = 0, drag = false, lastX = 0;
  // fisika pegas: lensa bergerak seperti cairan (melar saat cepat, bergoyang saat berhenti)
  let x = null, vx = 0, tx = 0, sx = 1, sy = 1, vsx = 0, vsy = 0, tsx = 1, tsy = 1, raf = 0, last = 0;
  const measure = () => { r = nav.getBoundingClientRect(); cell = (r.width - 12) / N; if (x === null) { x = tx = activeIdx * cell; } };
  const clampX = v => Math.max(0, Math.min(cell * (N - 1), v));
  const idxAt = px => Math.max(0, Math.min(N - 1, Math.round((px - r.left - 6 - cell / 2) / cell)));
  const frame = t => {
    const dt = Math.min(.03, Math.max(.001, (t - last) / 1000)); last = t;
    vx += ((tx - x) * 300 - vx * 21) * dt; x += vx * dt;
    vsx += ((tsx - sx) * 320 - vsx * 17) * dt; sx += vsx * dt;
    vsy += ((tsy - sy) * 320 - vsy * 17) * dt; sy += vsy * dt;
    const st = Math.min(.3, Math.abs(vx) / 2800);
    lens.style.transform = 'translateX(' + x + 'px) scale(' + (sx + st) + ',' + (sy - st * .5) + ')';
    // ikon di bawah lensa: makin dekat makin putih dan makin besar (zoom)
    btns.forEach((b, j) => {
      let k = Math.max(0, 1 - Math.abs(x - j * cell) / cell);
      k = k * k * (3 - 2 * k);
      b.style.setProperty('--k', k.toFixed(3));
    });
    const calm = !drag && Math.abs(tx - x) < .15 && Math.abs(vx) < .4 &&
      Math.abs(tsx - sx) < .002 && Math.abs(vsx) < .01 && Math.abs(tsy - sy) < .002 && Math.abs(vsy) < .01;
    raf = calm ? 0 : requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const settle = n => {
    const key = items[n][0];
    if (key === 'find') { tx = activeIdx * cell; kick(); openSearch(); return; }
    tx = n * cell; kick();
    btns.forEach((b, j) => b.classList.toggle('on', j === n));
    if (n !== activeIdx) setTimeout(() => { tab = key; mountMain('tab'); }, 420);
  };
  nav.addEventListener('pointerdown', e => {
    if (e.button) return;
    measure(); drag = true; lastX = e.clientX;
    nav.setPointerCapture(e.pointerId); nav.classList.add('drag');
    tx = clampX(e.clientX - r.left - 6 - cell / 2); tsx = 1.3; tsy = 1.14; kick();
  });
  nav.addEventListener('pointermove', e => {
    if (!drag) return;
    lastX = e.clientX; tx = clampX(e.clientX - r.left - 6 - cell / 2);
  });
  const end = e => {
    if (!drag) return;
    drag = false;
    const n = idxAt(e.type === 'pointercancel' ? lastX : e.clientX);
    nav.classList.remove('drag'); tsx = tsy = 1; settle(n);
  };
  nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
  return nav;
}

/* ---------- menu pesan ala iPhone: tekan lama → blur, reaksi, aksi (lentur) ---------- */
const EMO_CDN = ['https://cdn.jsdelivr.net/gh/iamcal/emoji-data@v15.1.2/img-apple-64/', 'https://raw.githubusercontent.com/iamcal/emoji-data/v15.1.2/img-apple-64/'];
const RX_MAIN = ['1fa77', '1f44d', '1f44e', 'haha', 'excl', 'ques'];
const RX_MORE = ['2764-fe0f', '1f970', '1f60d', '1f618', '1f923', '1f62d', '1f979', '1f97a', '1f62e', '1f631', '1f621', '1f60e',
  '1f929', '1f605', '1f917', '1fae1', '1f64f', '1f44f', '1f64c', '1f4aa', '1f525', '2728', '1f389', '1f4af',
  '1f480', '1f440', '1f494', '1f496', '1f914', '1f634', '1f92f', '1f973', '1f60b', '1fae0', '1f338', '2615'];
const rxChar = h => h.split('-').map(x => String.fromCodePoint(parseInt(x, 16))).join('');
// gambar emoji gaya Apple (iPhone); kalau gagal dimuat, jatuh ke emoji bawaan perangkat
function rxGlyph(key, size = 30) {
  if (key === 'haha') return el('span', { class: 'tg haha', style: `--s:${size}px` }, el('i', {}, 'HA'), el('i', {}, 'HA'));
  if (key === 'excl') return el('span', { class: 'tg excl', style: `--s:${size}px` }, '!!');
  if (key === 'ques') return el('span', { class: 'tg ques', style: `--s:${size}px` }, '?');
  let n = 0;
  const img = el('img', { class: 'em', alt: rxChar(key), draggable: 'false', width: size, height: size, src: EMO_CDN[0] + key + '.png' });
  img.onerror = () => {
    if (++n < EMO_CDN.length) img.src = EMO_CDN[n] + key + '.png';
    else img.replaceWith(el('span', { class: 'em', style: `font-size:${Math.round(size * .85)}px;line-height:1` }, rxChar(key)));
  };
  return img;
}
let mlayer = null;
function closeMsgMenu(instant) {
  const l = mlayer; if (!l) return; mlayer = null;
  if (instant) { l.remove(); if (l._show) l._show(); return; }
  l.classList.add('out');
  if (l._rest) l._rest();
  setTimeout(() => { l.remove(); if (l._show) l._show(); }, 280);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMsgMenu(); });
// Ketuk @username (di profil / pratinjau) untuk menyalinnya.
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('.usercopy');
  if (!t) return;
  const v = t.textContent.trim();
  if (!/^@[a-z0-9_.]{3,20}$/.test(v)) return;
  e.stopPropagation(); e.preventDefault();
  try { await navigator.clipboard.writeText(v); }
  catch (x) { const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = v; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (_) { /* abaikan */ } ta.remove(); }
  toast(tr('Nama pengguna tersalin'), 'ok');
}, true);
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) {
    const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = t; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) { /* abaikan */ } ta.remove();
  }
  closeMsgMenu(); toast(tr('Pesan tersalin'), 'ok');
}
async function setReaction(ctx, key) {
  closeMsgMenu();
  const cur = ((ctx.m && ctx.m.reactions) || {})[me.uid];
  try { await ctx.ref.update({ ['reactions.' + me.uid]: cur === key ? FV.delete() : key }); }
  catch (e) { toast(errMsg(e)); }
}
// lencana reaksi di sudut gelembung
function rxBadge(m, pop) {
  const r = m.reactions || {}, vals = Object.values(r).filter(Boolean);
  if (!vals.length) return null;
  const cnt = {}; vals.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; });
  const mineK = r[me.uid];
  return el('div', { class: 'rx' + (pop ? ' pop' : '') },
    Object.entries(cnt).map(([k, n]) => el('span', { class: 'rxi' + (k === mineK ? ' me' : '') }, rxGlyph(k, 16), n > 1 ? el('b', {}, String(n)) : null)));
}
function openMsgMenu(node, text, ctx) {
  closeMsgMenu(true);
  ctx = ctx || {};
  const r = node.getBoundingClientRect(), mine = node.classList.contains('out');
  const cur = ((ctx.m && ctx.m.reactions) || {})[me.uid];
  const clone = node.cloneNode(true);
  clone.classList.remove('new', 'pressing', 'flash'); clone.classList.add('lift');
  Object.assign(clone.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: '0', maxWidth: 'none', transition: '' });
  const side = mine ? ' r' : '';

  // baris reaksi
  const rxBtn = (k, i) => el('button', { type: 'button', class: 'rb' + (cur === k ? ' on' : ''), style: '--d:' + i, 'aria-label': tr('Reaksi'), onclick: () => setReaction(ctx, k) }, rxGlyph(k, 34));
  const bar = el('div', { class: 'rbar' + side });
  RX_MAIN.forEach((k, i) => bar.append(rxBtn(k, i)));
  bar.append(el('button', { type: 'button', class: 'rb more', style: '--d:' + RX_MAIN.length, 'aria-label': tr('Lainnya'), onclick: () => openPicker() }, icon('plus')));

  // daftar aksi
  const row = (label, ic, fn, cls, i) => el('button', { type: 'button', class: cls || '', style: '--d:' + i, onclick: fn }, el('span', {}, label), icon(ic));
  let n = 0;
  const g1 = [], g2 = [], g3 = [];
  if (ctx.reply) g1.push(row(tr('Balas'), 'reply', () => { closeMsgMenu(); ctx.reply(); }, '', n++));
  if (text) g2.push(row(tr('Salin pesan'), 'copy', () => copyText(text), '', n++));
  if (text && navigator.share) g2.push(row(tr('Bagikan'), 'share', () => { closeMsgMenu(); navigator.share({ text }).catch(() => {}); }, '', n++));
  const canUndo = ctx.ref && ctx.mine && ctx.m && ctx.m.at && Date.now() - ms(ctx.m.at) < 110000;
  if (canUndo) g3.push(row(tr('Batalkan kirim'), 'undo', async () => {
    closeMsgMenu();
    try {
      await ctx.ref.delete();
      if (ctx.last) await ctx.ref.parent.parent.update({ lastMessage: tr('Pesan dibatalkan') });
    } catch (e) { toast(errMsg(e)); }
  }, 'danger', n++));
  const items = [];
  [g1, g2, g3].filter(g => g.length).forEach((g, i) => { if (i) items.push(el('div', { class: 'sep' })); items.push(...g); });
  const menu = el('div', { class: 'gmenu' + side }, items);

  const layer = el('div', { class: 'mlayer screen chat' }, el('div', { class: 'mscrim', onclick: () => closeMsgMenu() }), clone, bar, menu);
  mlayer = layer;

  // panel emoji lengkap (tombol +)
  const openPicker = () => {
    bar.classList.add('away'); menu.classList.add('away');
    layer.append(el('div', { class: 'rpick' }, el('div', { class: 'rgrid' }, RX_MORE.map((k, j) => rxBtn(k, Math.min(j, 18))))));
  };

  document.body.append(layer);
  const M = 12, G = 10, bh = bar.offsetHeight, bw = bar.offsetWidth, mh = menu.offsetHeight, mw = menu.offsetWidth;
  const minTop = 56 + bh + G, maxTop = innerHeight - M - mh - G - r.height - 4;
  const top = Math.max(minTop, Math.min(r.top, maxTop));
  const px = w => Math.min(innerWidth - w - M, Math.max(M, mine ? r.right - w : r.left));
  bar.style.top = (top - bh - G) + 'px'; bar.style.left = px(bw) + 'px';
  menu.style.top = Math.min(top + r.height + G, innerHeight - M - mh) + 'px'; menu.style.left = px(mw) + 'px';
  node.style.visibility = 'hidden';
  layer._show = () => { node.style.visibility = ''; };
  layer._rest = () => { clone.style.top = r.top + 'px'; };
  requestAnimationFrame(() => { clone.style.top = top + 'px'; }); // gelembung bergeser lentur ke posisi yang muat
}
function wireBubble(node, text, ctx) {
  let tm, sx = 0, sy = 0;
  const cancel = () => { clearTimeout(tm); node.classList.remove('pressing'); };
  node.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; // mouse: tahan klik kiri; klik kanan lewat contextmenu
    sx = e.clientX; sy = e.clientY; clearTimeout(tm);
    node.classList.add('pressing'); // gelembung menciut lentur selagi ditahan
    tm = setTimeout(() => {
      node.style.transition = 'none'; node.classList.remove('pressing');
      if (navigator.vibrate) navigator.vibrate(12);
      openMsgMenu(node, text, ctx);
      requestAnimationFrame(() => { node.style.transition = ''; });
    }, 420);
  });
  node.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) cancel(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => node.addEventListener(t, cancel));
  node.addEventListener('contextmenu', e => { e.preventDefault(); if (mlayer) return; cancel(); openMsgMenu(node, text, ctx); });
}

/* ---------- sheet: tarik pegangan ke bawah untuk menutup ---------- */
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('.grab, .sheet .hd'); if (!g || e.target.closest('button')) return;
  const scrim = g.closest('.scrim'), sheet = g.closest('.sheet'); if (!sheet || !scrim) return;
  try { g.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
  const y0 = e.clientY, h = sheet.offsetHeight;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = '';
  sheet.getAnimations().forEach(an => an.cancel());
  sheet.style.animation = 'none'; sheet.style.transition = 'none';
  const mv = ev => {
    const d = ev.clientY - y0;
    // ke atas: melar seperti karet. ke bawah: ikut turun sambil sedikit menyempit.
    const k = d < 0 ? 70 * (1 - Math.exp(d / 180)) : 0;
    const sq = calm ? 0 : Math.min(.05, Math.max(0, d) / 3000);
    last = d < 0
      ? (calm ? '' : 'scale(' + (1 - k / h * .3) + ',' + (1 + k / h) + ')')
      : 'translateY(' + d + 'px) scale(' + (1 - sq) + ',' + (1 - sq * .5) + ')';
    sheet.style.transform = last;
  };
  const up = ev => {
    document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
    if (ev.type === 'pointerup' && ev.clientY - y0 > 110) {
      sheet.style.transition = 'transform .23s ease-in';
      scrim.classList.add('out'); sheet.style.transform = 'translateY(110%)'; setTimeout(() => scrim.remove(), 230);
      return;
    }
    sheet.style.transform = '';
    // sekali tekan (tanpa digeser): melar ke atas otomatis lalu memantul
    const tap = ev.type === 'pointerup' && Math.abs(ev.clientY - y0) < 8;
    if (tap) last = 'scale(.975,1.07)';
    if (last && !calm && sheet.animate) sheet.animate([
      { transform: tap ? 'none' : last }, ...(tap ? [{ transform: last, offset: .18 }] : []), { transform: 'scale(1.025,.955)', offset: .35 }, { transform: 'scale(.985,1.025)', offset: .6 },
      { transform: 'scale(1.006,.993)', offset: .82 }, { transform: 'none' }
    ], { duration: 520, easing: 'ease-out' });
  };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
});

/* ---------- profil & pengaturan ---------- */
function notifyIncoming(c) {
  const o = otherOf(c), info = (c.memberInfo || {})[o] || {};
  if (currentPeer() === o && document.visibilityState === 'visible') return;
  if (cfg.sound) beep();
  if (cfg.notif && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const n = new Notification(dispName(o, info.name || tr('Pesan baru')), { body: c.lastMessage || '', tag: c.id });
      n.onclick = () => { window.focus(); location.hash = '#c/' + encodeURIComponent(o); n.close(); };
    } catch (e) { /* abaikan */ }
  }
}
const chev = () => { const c = icon('chev'); c.classList.add('chev'); return c; };
const nextKey = (obj, cur) => { const k = Object.keys(obj); return k[(k.indexOf(cur) + 1) % k.length]; };
function row(ic, label, right, onclick, cls) {
  return el('button', { class: 'srow' + (cls ? ' ' + cls : ''), onclick }, icon(ic), el('span', { class: 'sl' }, label), right);
}
function switchRow(ic, label, on, onChange) {
  const sw = el('span', { class: 'sw' + (on ? ' on' : '') }, el('i'));
  let v = !!on;
  const r = row(ic, label, sw, async () => {
    const nv = !v;
    if ((await onChange(nv)) === false) return;
    v = nv; sw.classList.toggle('on', v);
  });
  r.setAttribute('role', 'switch');
  return r;
}
function dismiss(scrim) {
  if (!scrim.isConnected || scrim.dataset.closing) return;
  scrim.dataset.closing = '1';
  const sheet = scrim.querySelector('.sheet');
  scrim.classList.add('out');
  if (sheet) { sheet.style.animation = 'none'; sheet.style.transform = 'translateY(100%)'; }
  setTimeout(() => scrim.remove(), 260);
}
const UNAME_RE = /^[a-z0-9_.]{3,20}$/;
const GENDERS = { male: tr('Laki-laki'), female: tr('Perempuan') };
const COOLDOWN = 7 * 864e5;
const cooldownEnd = p => { const t = ms(p && p.usernameChangedAt); return t ? t + COOLDOWN : 0; };
const fmtDate = m => new Date(m).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
// Kualitas gambar: perkecil bertahap (hasil tajam, tidak bergerigi) dan pakai WebP bila didukung (lebih tajam per ukuran file).
const WEBP_OK = (() => { try { return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'); } catch (e) { return false; } })();
function scaledCanvas(img, sx, sy, sw, sh, dw, dh) {
  let src = img, cx = sx, cy = sy, cw = sw, ch = sh;
  while (cw / 2 >= dw && ch / 2 >= dh) {
    const c = document.createElement('canvas'); c.width = Math.round(cw / 2); c.height = Math.round(ch / 2);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, cx, cy, cw, ch, 0, 0, c.width, c.height);
    src = c; cx = 0; cy = 0; cw = c.width; ch = c.height;
  }
  const out = document.createElement('canvas'); out.width = dw; out.height = dh;
  const g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, dw, dh); g.imageSmoothingQuality = 'high';
  g.drawImage(src, cx, cy, cw, ch, 0, 0, dw, dh);
  return out;
}
function encodeCanvas(c, limit, qs) {
  let out = '';
  for (const q of qs) { out = c.toDataURL(WEBP_OK ? 'image/webp' : 'image/jpeg', q); if (out.length <= limit) return out; }
  return out;
}
// Crop foto profil: geser untuk memosisikan, slider / cubit / scroll untuk zoom. Hasil persegi 256px (JPEG).
function cropPhoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(tr('Gambar tidak dapat dibaca.'))); };
    img.onload = () => {
      const BOX = Math.max(200, Math.min(320, innerWidth - 56));
      const base = BOX / Math.min(img.width, img.height);
      const MAXZ = 4;
      let zoom = 1, ox = 0, oy = 0;
      const im = el('img', { class: 'cropimg', src: url, alt: '', draggable: 'false', style: `width:${img.width}px;height:${img.height}px` });
      const vp = el('div', { class: 'cropvp', style: `width:${BOX}px;height:${BOX}px` }, im, el('div', { class: 'cropmask' }));
      const range = el('input', { type: 'range', min: '1', max: String(MAXZ), step: '0.01', value: '1', 'aria-label': tr('Zoom') });
      const paint = () => {
        const s = base * zoom, mx = Math.max(0, (img.width * s - BOX) / 2), my = Math.max(0, (img.height * s - BOX) / 2);
        ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy));
        im.style.transform = `translate(-50%,-50%) translate(${ox}px,${oy}px) scale(${s})`;
      };
      const setZoom = z => { zoom = Math.max(1, Math.min(MAXZ, z)); range.value = zoom; paint(); };
      const pts = new Map(); let d0 = 1, z0 = 1;
      const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
      vp.addEventListener('pointerdown', e => { try { vp.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { d0 = dist(); z0 = zoom; } });
      vp.addEventListener('pointermove', e => {
        const p = pts.get(e.pointerId); if (!p) return;
        if (pts.size === 1) { ox += e.clientX - p.x; oy += e.clientY - p.y; }
        p.x = e.clientX; p.y = e.clientY;
        if (pts.size === 2) setZoom(z0 * dist() / d0); else paint();
      });
      const up = e => { pts.delete(e.pointerId); };
      vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
      vp.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
      range.addEventListener('input', () => setZoom(parseFloat(range.value)));
      const done = v => { URL.revokeObjectURL(url); lay.classList.add('out'); setTimeout(() => lay.remove(), 200); v === null ? res(null) : res(v); };
      const save = () => {
        const s = base * zoom, W = img.width * s, H = img.height * s;
        const sx = (W / 2 - BOX / 2 - ox) / s, sy = (H / 2 - BOX / 2 - oy) / s, sw = BOX / s;
        const OUT = Math.max(256, Math.min(512, Math.round(sw))); // HD: sampai 512px, tanpa memperbesar kalau sumber kecil
        done(encodeCanvas(scaledCanvas(img, sx, sy, sw, sw, OUT, OUT), 160000, [.93, .88, .82, .74]));
      };
      const lay = el('div', { class: 'cropper' },
        el('div', { class: 'crophd' }, el('b', {}, tr('Potong foto')), el('span', {}, tr('Geser dan zoom untuk mengatur foto.'))),
        vp,
        el('div', { class: 'cropzoom' }, range),
        el('div', { class: 'cropact' },
          el('button', { class: 'cbtn ghost', type: 'button', onclick: () => done(null) }, tr('Batal')),
          el('button', { class: 'cbtn', type: 'button', onclick: save }, tr('Pakai foto'))));
      document.body.append(lay);
      paint();
    };
    img.src = url;
  });
}
// Pratinjau foto profil (milik sendiri atau kontak): kartu besar dengan nama, centang, dan username.
function openAvatarPreview(info, uid, self) {
  info = info || {};
  const close = () => { lay.classList.add('out'); setTimeout(() => lay.remove(), 200); };
  const SZ = Math.min(360, innerWidth - 56);
  const pic = avatar(info, SZ);
  pic.classList.add('apv-pic');
  const lay = el('div', { class: 'pview apv', role: 'dialog', 'aria-label': tr('Pratinjau foto'), onclick: close },
    el('div', { class: 'apv-card', onclick: e => e.stopPropagation() },
      pic,
      el('div', { class: 'apv-meta' },
        uid ? nameEl(uid, info.name || tr('Pengguna'), 'div', !!self) : el('div', { class: 'name' }, info.name || tr('Pengguna')),
        info.username ? el('div', { class: 'sub usercopy' }, '@' + info.username) : null,
        info.photoURL ? null : el('div', { class: 'sub' }, tr('Belum ada foto profil.')))),
    el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x')));
  document.body.append(lay);
}
function resizeImage(file, size = 128) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'), s = Math.min(img.width, img.height);
      g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
      g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(tr('Gambar tidak dapat dibaca.'))); };
    img.src = url;
  });
}
// Foto untuk chat: diperkecil (maks 1280px) dan dikompres agar muat di dokumen Firestore (< 1 MB).
function compressPhoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      let out = '';
      // Mulai dari resolusi tinggi; turun hanya kalau belum muat di batas dokumen Firestore (< 1 MB).
      for (const [max, q] of [[2560, .92], [2048, .9], [1600, .86], [1280, .82], [1024, .76], [800, .7], [640, .6]]) {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = scaledCanvas(img, 0, 0, img.width, img.height, Math.max(1, Math.round(img.width * k)), Math.max(1, Math.round(img.height * k)));
        out = encodeCanvas(c, 880000, [q, q - .06]); if (out.length <= 880000) break;
      }
      URL.revokeObjectURL(url); res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(tr('Gambar tidak dapat dibaca.'))); };
    img.src = url;
  });
}
const readDataURL = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error(tr('File tidak dapat dibaca.'))); r.readAsDataURL(f); });
const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
const DOC_MAX = 650 * 1024;
function openPhoto(src) {
  const close = () => { lay.classList.add('out'); setTimeout(() => lay.remove(), 200); };
  const lay = el('div', { class: 'pview', onclick: close }, el('img', { src, alt: '' }),
    el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x')));
  document.body.append(lay);
}
// Menu kaca yang muncul dari sebuah tombol (lampiran / emoji).
function popMenu(anchor, cls, content, align, onClose) {
  const r = anchor.getBoundingClientRect();
  const menu = el('div', { class: 'apop ' + cls }, content);
  const close = () => { if (onClose) onClose(); menu.classList.add('out'); layer.classList.add('out'); setTimeout(() => layer.remove(), 220); };
  const layer = el('div', { class: 'alayer', onclick: e => { if (e.target === layer) close(); } }, menu);
  document.body.append(layer);
  const mw = menu.offsetWidth;
  let left = align === 'right' ? r.right - mw : r.left;
  left = Math.max(10, Math.min(left, innerWidth - mw - 10));
  Object.assign(menu.style, { left: left + 'px', bottom: (innerHeight - r.top + 12) + 'px', transformOrigin: (align === 'right' ? 'right' : 'left') + ' bottom' });
  return close;
}
const EMOJI = '😀 😂 🥹 😍 😘 😎 🤔 😅 😭 😡 🥳 😴 👍 👎 👏 🙏 💪 👀 🔥 ✨ ❤️ 💜 💔 💯 🎉 ✅ ❌ ☕ 🍕 🌙 ⭐ 🚀'.split(' ');
function profileForm(init, setup) {
  const st = { photo: init.photoURL || '', gender: init.gender || '' };
  const locked = !setup && cooldownEnd(init) > Date.now();
  const gLocked = !!init.gender; // jenis kelamin yang sudah dipilih tidak bisa diganti
  const err = el('div', { class: 'err' });
  const avBox = el('div', { class: 'pav' });
  const file = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  const nameIn = el('input', { class: 'field', placeholder: tr('Nama panggilan'), maxlength: '24', value: init.name || '', autocomplete: 'nickname', 'aria-label': tr('Nama panggilan') });
  const unIn = el('input', { placeholder: tr('namapengguna'), maxlength: '20', value: init.username || '', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-label': tr('Nama pengguna'), disabled: locked });
  const status = el('div', { class: 'ustat' });
  const bioIn = el('textarea', { class: 'field bio', rows: '3', maxlength: '150', placeholder: tr('Tulis sedikit tentang Anda'), 'aria-label': tr('Deskripsi') });
  bioIn.value = init.bio || '';
  const drawAv = () => {
    const links = [el('button', { class: 'linkb', type: 'button', onclick: () => file.click() }, tr('Ubah foto'))];
    links.push(el('button', { class: 'linkb', type: 'button', onclick: () => openAvatarPreview({ photoURL: st.photo, gender: st.gender, name: nameIn.value || init.name || '', username: init.username || '' }, me && me.uid, true) }, tr('Pratinjau')));
    if (st.photo) links.push(el('button', { class: 'linkb mute', type: 'button', onclick: () => { st.photo = ''; drawAv(); } }, tr('Pakai gambar default')));
    avBox.replaceChildren(
      el('button', { class: 'pav-b', type: 'button', 'aria-label': tr('Ubah foto'), onclick: () => file.click() },
        avatar({ photoURL: st.photo, gender: st.gender, name: nameIn.value || '?' }, 96), el('span', { class: 'cam' }, icon('camera'))),
      el('div', { class: 'pav-l' }, links));
  };
  file.onchange = async () => {
    const f = file.files && file.files[0]; file.value = '';
    if (!f) return;
    try { const out = await cropPhoto(f); if (out) { st.photo = out; err.textContent = ''; drawAv(); } } catch (e) { err.textContent = e.message; }
  };
  const keys = Object.keys(GENDERS);
  const segBtns = keys.map(k => el('button', { class: 'seg', type: 'button', role: 'radio', disabled: gLocked && k !== st.gender, 'aria-disabled': gLocked ? 'true' : 'false', onclick: () => { if (gLocked) return; st.gender = k; syncSeg(); if (!st.photo) drawAv(); } },
    avatar({ gender: k }, 44), el('span', {}, GENDERS[k])));
  const syncSeg = () => segBtns.forEach((b, i) => { const on = keys[i] === st.gender; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  let uState = init.username ? 'ok' : 'empty', utimer, useq = 0;
  const setStat = (kind, text) => { status.className = 'ustat ' + kind; status.textContent = text; };
  const checkUser = () => {
    clearTimeout(utimer); useq++;
    const v = unIn.value.trim().toLowerCase();
    if (!v) { setStat('', ''); uState = 'empty'; return; }
    if (!UNAME_RE.test(v)) { setStat('bad', tr('3–20 karakter: huruf kecil, angka, titik, atau garis bawah.')); uState = 'bad'; return; }
    if (v === (init.username || '')) { setStat('ok', tr('Ini nama pengguna Anda saat ini.')); uState = 'ok'; return; }
    setStat('', tr('Memeriksa…')); uState = 'pending';
    utimer = setTimeout(async () => {
      const my = useq;
      try {
        const d = await db.collection('usernames').doc(v).get();
        if (my !== useq) return;
        if (d.exists) { setStat('bad', '@' + v + tr(' sudah dipakai.')); uState = 'bad'; } else { setStat('ok', '@' + v + tr(' tersedia.')); uState = 'ok'; }
      } catch (e) { if (my === useq) { setStat('bad', errMsg(e)); uState = 'bad'; } }
    }, 350);
  };
  unIn.oninput = () => { unIn.value = unIn.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''); checkUser(); };
  nameIn.oninput = () => { if (!st.photo && !st.gender) drawAv(); };
  drawAv(); syncSeg();
  const note = el('div', { class: 'unote' }, locked ? tr('Nama pengguna bisa diganti lagi pada ') + fmtDate(cooldownEnd(init)) + '.' : tr('Nama pengguna hanya bisa diganti 7 hari sekali.'));
  const node = el('div', { class: 'pform' }, avBox, file,
    el('div', { class: 'flabel' }, tr('Nama panggilan')), nameIn,
    setup ? null : el('div', { class: 'flabel' }, tr('Deskripsi')), setup ? null : bioIn,
    el('div', { class: 'flabel' }, tr('Jenis kelamin')), el('div', { class: 'segs' + (gLocked ? ' lock' : ''), role: 'radiogroup' }, segBtns),
    el('div', { class: 'unote' }, gLocked ? tr('Jenis kelamin tidak bisa diganti setelah dipilih.') : tr('Jenis kelamin hanya bisa dipilih sekali.')),
    el('div', { class: 'flabel' }, tr('Nama pengguna')), el('label', { class: 'ufield' + (locked ? ' lock' : '') }, el('span', {}, '@'), unIn), status, note, err);
  const read = () => ({ name: nameIn.value.trim(), gender: st.gender, photo: st.photo, bio: bioIn.value.trim(), username: unIn.value.trim().toLowerCase() });
  const validate = () => {
    const v = read();
    if (v.name.length < 2) return tr('Nama panggilan minimal 2 huruf.');
    if (!st.gender) return tr('Pilih jenis kelamin.');
    if (!locked) {
      if (!v.username) return tr('Nama pengguna belum diisi.');
      if (!UNAME_RE.test(v.username)) return tr('Nama pengguna tidak valid.');
      if (uState === 'bad') return tr('Nama pengguna tidak tersedia.');
    }
    return '';
  };
  return { node, read, validate, err };
}
async function saveProfile(v, prev) {
  const data = { name: v.name, nameLower: v.name.toLowerCase(), gender: prev.gender || v.gender, photoURL: v.photo || '', bio: v.bio || '', profileDone: true };
  const b = db.batch(), oldU = prev.username || '';
  if (v.username !== oldU) {
    data.username = v.username; data.usernameChangedAt = FV.serverTimestamp();
    b.set(db.collection('usernames').doc(v.username), { uid: me.uid });
    if (oldU) b.delete(db.collection('usernames').doc(oldU));
  }
  b.set(db.collection('users').doc(me.uid), data, { merge: true });
  const mi = { name: data.name, photoURL: data.photoURL, gender: data.gender, deco: prev.deco || '' };
  chats.forEach(c => b.update(db.collection('chats').doc(c.id), { ['memberInfo.' + me.uid]: mi }));
  await b.commit();
  profile = Object.assign({}, prev, data);
  if (data.usernameChangedAt) profile.usernameChangedAt = new Date();
  try { await me.updateProfile({ displayName: data.name }); } catch (e) { /* abaikan */ }
}
const saveErr = (e, v, prev) => (e.code === 'permission-denied' && v.username !== (prev.username || '')) ? tr('Nama pengguna sudah dipakai atau belum bisa diganti (tunggu 7 hari).') : errMsg(e);
function renderSetup() {
  cleanup();
  const f = profileForm({ name: (profile && profile.name) || '', username: '', gender: '', photoURL: '' }, true);
  const go = el('button', { class: 'btn', type: 'button' }, tr('Simpan dan mulai'));
  go.onclick = async () => {
    f.err.textContent = '';
    const bad = f.validate(); if (bad) { f.err.textContent = bad; return; }
    const v = f.read(); go.disabled = true;
    try { await saveProfile(v, profile || {}); start(); }
    catch (e) { f.err.textContent = saveErr(e, v, profile || {}); go.disabled = false; }
  };
  app.replaceChildren(el('div', { class: 'auth setup' },
    el('div', { class: 'banner hero' }, el('div', { class: 'bt' },
      el('h1', {}, tr('Lengkapi profil')), el('p', {}, tr('Atur nama, jenis kelamin, dan nama pengguna Anda.'))), shapes()),
    f.node, go, el('div', { class: 'swap' }, el('button', { type: 'button', onclick: logout }, tr('Keluar')))));
}
function openEdit() {
  const prev = profile || {};
  const f = profileForm(Object.assign({}, prev, { name: prev.name || myInfo().name }), false);
  const save = el('button', { class: 'btn', type: 'button' }, tr('Simpan'));
  const close = () => dismiss(scrim);
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('edit', tr('Edit profil')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'sform' }, f.node, save)));
  (side && side.isConnected ? side : app).append(scrim);
  save.onclick = async () => {
    f.err.textContent = '';
    const bad = f.validate(); if (bad) { f.err.textContent = bad; return; }
    const v = f.read(); save.disabled = true;
    try { await saveProfile(v, prev); close(); toast(tr('Profil diperbarui')); mountMain(); }
    catch (e) { f.err.textContent = saveErr(e, v, prev); save.disabled = false; }
  };
}
const PREVIEW = { id: 'ID', en: 'EN', auto: '◐', light: '☀\uFE0E', dark: '☾' };
function openChooser(ic, title, options, current, onPick) {
  const close = () => dismiss(scrim);
  const items = Object.entries(options).map(([k, label], i) => el('button', {
    class: 'copt t' + (i % 5) + (k === current ? ' on' : ''), type: 'button', role: 'radio', 'aria-checked': k === current ? 'true' : 'false', style: '--d:' + i,
    onclick: e => {
      items.forEach(o => { const on = o === e.currentTarget; o.classList.toggle('on', on); o.setAttribute('aria-checked', on ? 'true' : 'false'); });
      setTimeout(() => { close(); onPick(k); }, 220);
    }
  }, el('i', { class: 'cprev p-' + k, 'aria-hidden': 'true' }, PREVIEW[k] || 'Aa'), el('span', {}, label), icon('check')));
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle(ic, title), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('div', { class: 'copts', role: 'radiogroup' }, items)));
  (side && side.isConnected ? side : app).append(scrim);
}
function buildSettings() {
  const info = myInfo();
  const acc = [row('edit', tr('Edit profil'), chev(), openEdit)];
  if (me.providerData.some(p => p.providerId === 'password')) {
    acc.push(row('key', tr('Ubah password'), chev(), async () => {
      try { await auth.sendPasswordResetEmail(me.email); toast(tr('Tautan ubah password dikirim ke ') + me.email); }
      catch (e) { toast(errMsg(e)); }
    }));
  }
  acc.push(row('check', tr('Minta centang biru'), chev(), () => {
    toast(verified.has(me.uid) ? tr('Akun Anda sudah terverifikasi.') : tr('Permintaan centang biru masih dalam mode pengembangan.'));
  }));
  acc.push(switchRow('bell', tr('Notifikasi pesan'), cfg.notif && 'Notification' in window && Notification.permission === 'granted', async v => {
    if (v) {
      if (!('Notification' in window)) { toast(tr('Browser ini tidak mendukung notifikasi.')); return false; }
      if ((await Notification.requestPermission()) !== 'granted') { toast(tr('Izin notifikasi ditolak di browser.')); return false; }
    }
    cfg.notif = v; saveCfg();
  }));
  acc.push(switchRow('vol', tr('Suara pesan masuk'), cfg.sound, v => { cfg.sound = v; saveCfg(); if (v) beep(); }));
  const dv = el('span', { class: 'sv' }, decoOf(me.uid) ? DECOS[decoOf(me.uid)].name : tr('Tanpa stiker'));
  const dIco = el('span', { class: 'dico' });
  const drawDico = () => { const k = decoOf(me.uid); dIco.classList.toggle('has', !!k); dIco.replaceChildren(k ? el('img', { src: DECOS[k].src, alt: '' }) : icon('sticker')); };
  drawDico();
  const stickerRow = row('sticker', tr('Stiker nama'), [dv, chev()], () => openDecoPicker(l => { dv.textContent = l; drawDico(); }));
  stickerRow.firstChild.replaceWith(dIco);
  const cv = el('span', { class: 'sv' }, PALETTES[cfg.card] ? PALETTES[cfg.card][0] : PALETTES.lilac[0]);
  const cDot = el('span', { class: 'dico cdot', style: 'background:' + palBg(cfg.card) });
  const cardRow = row('palette', tr('Warna kartu'), [cv, chev()], () => openCardPicker(k => { cv.textContent = PALETTES[k][0]; cDot.style.background = palBg(k); }));
  cardRow.firstChild.replaceWith(cDot);
  const tv = el('span', { class: 'sv' }, THEMES[cfg.theme]), zv = el('span', { class: 'sv' }, SIZES[cfg.size]);
  const look = [
    row('globe', cfg.lang === 'en' ? 'Language' : 'Bahasa', [el('span', { class: 'sv' }, LANGS[cfg.lang]), chev()],
      () => openChooser('globe', cfg.lang === 'en' ? 'Language' : 'Bahasa', LANGS, cfg.lang, k => { if (k !== cfg.lang) switchLang(); })),
    stickerRow,
    cardRow,
    row('moon', tr('Tema'), [tv, chev()],
      () => openChooser('moon', tr('Tema'), THEMES, cfg.theme, k => { cfg.theme = k; saveCfg(); tv.textContent = THEMES[k]; })),
    row('type', tr('Ukuran teks chat'), [zv, chev()],
      () => openChooser('type', tr('Ukuran teks chat'), SIZES, cfg.size, k => { cfg.size = k; saveCfg(); zv.textContent = SIZES[k]; }))
  ];
  const priv = [switchRow('eye', tr('Muncul di pencarian pengguna'), discoverable, async v => {
    try { await db.collection('users').doc(me.uid).update({ discoverable: v }); discoverable = v; if (profile) profile.discoverable = v; }
    catch (e) { toast(errMsg(e)); return false; }
  })];
  const other = [row('info', tr('Versi'), el('span', { class: 'sv' }, '1.0'), null, 'static'), row('logout', tr('Keluar'), null, logout, 'danger')];
  return el('div', { class: 'screen' },
    el('div', { class: 'shead' },
      el('button', { class: 'circ', 'aria-label': tr('Kembali'), onclick: () => { tab = 'chats'; mountMain('tab'); } }, icon('back')),
      el('h1', {}, tr('Profil')), el('span', { class: 'circ', style: 'visibility:hidden' })),
    el('div', { class: 'scroll' },
      el('div', { class: 'profbox' }, el('button', { class: 'pcard', onclick: openEdit }, avatar(info, 48),
        el('div', { class: 'mid' }, nameEl(me.uid, info.name), el('div', { class: 'sub' + ((profile && profile.username) ? ' usercopy' : '') }, (profile && profile.username) ? '@' + profile.username : (me.email || ''))), chev()),
      profileExtra()),
      (() => { const n = el('div', { 'data-vplan': '1' }); paintPlan(n); return n; })(),
      el('div', { class: 'sgroup' }, ...acc), el('div', { class: 'sgroup' }, ...look),
      el('div', { class: 'sgroup' }, ...priv), el('div', { class: 'sgroup' }, ...other)));
}

/* ---------- cari / tambah kontak ---------- */
function openSearch() {
  const results = el('div', { class: 'list' }, el('div', { class: 'empty' }, tr('Ketik nama, @username, atau email lengkap.')));
  const input = el('input', { placeholder: tr('Nama, @username, atau email'), autocomplete: 'off', 'aria-label': tr('Cari pengguna') });
  const close = () => dismiss(scrim);
  const scrim = el('div', { class: 'scrim', onclick: e => { if (e.target === scrim) close(); } },
    el('div', { class: 'sheet' },
      el('div', { class: 'grab' }), el('div', { class: 'hd' }, sheetTitle('userplus', tr('Tambah kontak')), el('button', { class: 'ib', 'aria-label': tr('Tutup'), onclick: close }, icon('x'))),
      el('label', { class: 'search' }, icon('search'), input),
      el('button', { class: 'row selfrow', type: 'button', onclick: () => { close(); location.hash = '#c/' + encodeURIComponent(me.uid); } },
        avatar(myInfo(), 46), el('div', { class: 'mid' }, nameEl(me.uid, myInfo().name, 'div', true), el('div', { class: 'sub' }, tr('Kirim pesan ke diri sendiri')))),
      results));
  (side && side.isConnected ? side : app).append(scrim);
  input.focus({ preventScroll: true });
  let timer, seq = 0;
  input.oninput = () => {
    clearTimeout(timer);
    const t = input.value.trim().toLowerCase();
    if (t.length < 2) { results.replaceChildren(el('div', { class: 'empty' }, tr('Ketik nama, @username, atau email lengkap.'))); return; }
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const col = db.collection('users');
        let docs;
        if (t.includes('@') && !t.startsWith('@')) {
          const hit = await db.collection('emails').doc(await emailKey(t)).get();
          const d = hit.exists ? await col.doc(hit.data().uid).get() : null;
          docs = d && d.exists ? [d] : [];
        }
        else {
          const q = t.replace(/^@/, '');
          const range = f => col.where(f, '>=', q).where(f, '<=', q + '\uf8ff').limit(15).get();
          const qid = q.replace(/^#/, '');
          const idParts = !t.startsWith('@') && /^\d{4,8}$/.test(qid) ? [qid === DEV_PID ? col.doc(DEV_UID).get().then(d => ({ docs: d.exists ? [d] : [] })) : col.where('pid', '==', qid).limit(1).get()] : [];
          const parts = t.startsWith('@') ? [await range('username')] : await Promise.all([range('nameLower'), range('username'), ...idParts]);
          const seen = new Set(); docs = [];
          parts.forEach(s => s.docs.forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); docs.push(d); } }));
        }
        if (my !== seq) return;
        const found = docs.map(d => d.data()).filter(u => u.uid !== me.uid && u.discoverable !== false);
        results.replaceChildren(...(found.length ? found.map(u => el('button', {
          class: 'row', onclick: () => { peerCache[u.uid] = { uid: u.uid, name: u.name, photoURL: u.photoURL || '', gender: u.gender || '' }; close(); location.hash = '#c/' + encodeURIComponent(u.uid); }
        }, avatar(u, 46), el('div', { class: 'mid' }, nameEl(u.uid, u.name), el('div', { class: 'sub' }, u.username ? '@' + u.username : '')))) :
          [el('div', { class: 'empty' }, el('b', {}, tr('Pengguna tidak ditemukan')), tr('Pastikan nama atau email benar dan orangnya sudah mendaftar.'))]));
      } catch (e) { results.replaceChildren(el('div', { class: 'empty' }, errMsg(e))); }
    }, 300);
  };
}

/* ---------- layar chat ---------- */
/* ---------- api (streak) ---------- */
const FIRE_MIN = 3, RESTORE_MAX = 7;
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const monthKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
function fireState(st) {
  const s = Object.assign({ n: 0, last: 0, lost: 0, sent: {}, rm: '', ru: 0 }, st);
  const dead = s.n > 0 && dayNo() - s.last > 1; // terlewat 1 hari penuh
  const lost = dead ? (s.n >= FIRE_MIN ? s.n : s.lost) : s.lost;
  const left = RESTORE_MAX - (s.rm === monthKey() ? s.ru : 0);
  return { s, dead, lost, left, on: !dead && s.n >= FIRE_MIN };
}
function fireTx(chatId, change) {
  const ref = db.collection('chats').doc(chatId);
  return db.runTransaction(async t => {
    const d = await t.get(ref);
    if (!d.exists) return;
    const next = change(fireState(d.data().streak));
    if (next) t.update(ref, { streak: next });
  });
}
// hari dihitung kalau KEDUA orang mengirim pesan di hari itu
const fireOnSend = (chatId, peer) => fireTx(chatId, f => {
  const today = dayNo(), s = f.s;
  const next = Object.assign({}, s, { sent: Object.assign({}, s.sent, { [me.uid]: today }), lost: f.lost });
  if (f.dead) next.n = 0;
  if (next.sent[peer] === today && (f.dead || s.last !== today)) { next.n += 1; next.last = today; if (next.n === FIRE_MIN) next.born = Date.now(); }
  return next;
});
const fireRestore = chatId => fireTx(chatId, f => {
  if (!f.lost || f.left <= 0) return null;
  return Object.assign({}, f.s, { n: f.dead ? f.lost : f.lost + f.s.n, last: Math.max(f.s.last, dayNo() - 1), lost: 0, born: Date.now(), rm: monthKey(), ru: RESTORE_MAX - f.left + 1 });
});
// khusus developer: matikan / nyalakan ulang kapan saja, tanpa batas
const fireDev = (chatId, off) => fireTx(chatId, f => Object.assign({}, f.s, off
  ? { n: 0, last: 0, lost: 0 }
  : { n: Math.max(FIRE_MIN, f.s.n, f.lost), last: dayNo(), lost: 0, born: Date.now() }));
// perayaan di tengah layar, sekali untuk setiap kali api menyala
const fireSeen = {};
// lapisan "lengket": bentuk diburamkan lalu tepinya dipertajam lagi
function gooLayer() {
  const g = el('div', { class: 'fpgoo', 'aria-hidden': 'true' });
  g.innerHTML = '<svg width="0" height="0"><filter id="fpgoo" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="9"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg><div class="gooin"><i class="goo left"></i><i class="goomid"></i><i class="goo right"></i></div>';
  return g;
}
async function fireParty(chatId, c, born, tapped) {
  const key = 'fire-' + me.uid + '-' + chatId;
  let seen = fireSeen[key];
  try { seen = seen || Number(localStorage.getItem(key)); } catch (e) { /* abaikan */ }
  if (!tapped && (seen === born || document.hidden)) return;
  if (born) {
    fireSeen[key] = born;
    try { localStorage.setItem(key, born); } catch (e) { /* abaikan */ }
  }
  const peer = otherOf(c);
  let u = peerCache[peer] || {};
  if (!u.username) { try { u = (await db.collection('users').doc(peer).get()).data() || u; } catch (e) { /* pakai nama */ } }
  const who = nickOf(peer) ? '#' + nickOf(peer) : u.username ? '@' + u.username : u.name || ((c.memberInfo || {})[peer] || {}).name || tr('Pengguna');
  const box = el('div', { class: 'fireparty', role: 'dialog', 'aria-modal': 'true' },
    el('div', { class: 'fpwrap' },
      el('img', { class: 'fpfire', src: 'api2.webp', alt: '' }),
      el('div', { class: 'fpduo' },
        gooLayer(),
        el('div', { class: 'fpone left' }, avatar(myInfo(), 54), el('span', {}, tr('Anda'))),
        el('div', { class: 'fpone right' }, avatar(Object.assign({}, (c.memberInfo || {})[peer], u), 54), el('span', {}, who))),
      el('strong', {}, String(fireState(c.streak).s.n)),
      el('h2', {}, tr('Streak menyala!')),
      el('p', { class: 'fplead' }, tr('Saling chat tiap hari, jangan putus.')),
      el('div', { class: 'fplives', 'aria-hidden': 'true' }, Array.from({ length: RESTORE_MAX }, (_, i) => el('i', { class: i < fireState(c.streak).left ? 'on' : '' }))),
      el('small', { class: 'fpnote' }, fireState(c.streak).left + tr('/7 nyawa cadangan')),
      el('button', { type: 'button', onclick: () => leave() }, tr('Lanjutkan'))));
  if (document.querySelector('.fireparty')) return;
  document.body.append(box);
  // total 5 detik: menyatu, mencar lagi, lalu api kembali ke tempatnya
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let leaving = false;
  // pisah lentur: kedua sisi ditarik, jembatan di tengah menipis lalu putus
  const split = () => {
    const opt = { duration: 1300, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };
    [['.left', -38], ['.right', 38]].forEach(([side, x]) => box.querySelectorAll('.fpone' + side + ', .goo' + side).forEach(n =>
      n.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + x + 'px)' }], opt)));
    box.querySelector('.goomid').animate([
      { transform: 'scale(1, 1)' }, { transform: 'scale(1.5, .62)', offset: .35 },
      { transform: 'scale(2.2, .24)', offset: .65 }, { transform: 'scale(2.4, 0)', offset: .82 }, { transform: 'scale(2.4, 0)' }], opt);
  };
  const fly = () => {
    if (leaving) return;
    leaving = true;
    const img = box.querySelector('.fpfire'), to = document.querySelector('.firebar .fire:not(.dead) img');
    if (calm || !to) { box.remove(); return; }
    const a = img.getBoundingClientRect(), b = to.getBoundingClientRect();
    const move = 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(' + b.width / a.width + ')';
    const opt = { duration: 900, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' };
    box.style.pointerEvents = 'none';
    box.querySelectorAll('.fpwrap > :not(.fpfire)').forEach(n => n.animate([{ opacity: 0 }], { duration: 300, fill: 'forwards' }));
    box.animate([{ backgroundColor: 'transparent', backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' }], opt);
    img.animate([{ transform: 'none' }, { transform: move }], opt).onfinish = () => box.remove();
  };
  const timers = calm ? [] : [setTimeout(split, 2700)];
  timers.push(setTimeout(() => leave(), calm ? 5000 : 4100));
  function leave() { timers.forEach(clearTimeout); fly(); }
}
function fireBar(chatId, c) {
  const f = fireState(c.streak), fail = e => toast(errMsg(e)), items = [];
  const img = () => fireImg(f);
  if (f.on && f.s.born) fireParty(chatId, c, f.s.born);
  if (f.on) items.push(el('button', { class: 'fire', type: 'button', 'aria-label': tr('Streak') + ' ' + f.s.n, onclick: () => fireParty(chatId, c, f.s.born, true) }, img(), el('b', {}, String(f.s.n))));
  if (f.lost) items.push(el('button', { class: 'fire dead', type: 'button', onclick: () => {
    if (f.left <= 0) return toast(tr('Jatah pulihkan bulan ini sudah habis.'));
    if (window.confirm(tr('Pulihkan streak') + '? ' + tr('Sisa jatah bulan ini: ') + f.left)) fireRestore(chatId).then(() => toast(tr('Streak dipulihkan.'))).catch(fail);
  } }, el('img', { src: 'api-diam.png', alt: '' }), el('b', {}, String(f.lost)), el('span', {}, tr('Pulihkan streak'))));
  if (me.uid === DEV_UID) items.push(el('button', { class: 'fire devfire', type: 'button', onclick: () => fireDev(chatId, f.on).then(() => toast(tr(f.on ? 'Streak dimatikan' : 'Streak aktif'))).catch(fail) }, 'DEV: ' + tr(f.on ? 'Matikan' : 'Nyalakan')));
  return items.length ? el('div', { class: 'firebar' }, items) : '';
}

/* ---------- kaca pembesar "kaca cair" saat menyeleksi / menyalin teks di kolom ketik ---------- */
const LW = 196, LH = 148, LP = 40, LZ = 1.9, LR = 70; // lebar, tinggi, ruang bias di luar lensa, pembesaran
let loupeFx = false;
// peta bias lensa cembung: tengah jernih, tepi makin kuat membelokkan isi di sekitarnya
function loupeDefs() {
  if (loupeFx || !document.documentElement.dataset.refract) return;
  try {
    const W = LW + LP * 2, H = LH + LP * 2, a = LW / 2, b = LH / 2;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x + .5 - W / 2, py = y + .5 - H / 2;
      const dx = px - Math.max(LR - a, Math.min(a - LR, px)), dy = py - Math.max(LR - b, Math.min(b - LR, py));
      const d = Math.hypot(dx, dy);
      const t = Math.max(0, Math.min(1, (d - LR + 30) / 30)), m = 1 - Math.sqrt(1 - t * t); // tajam hanya di bibir, seperti lensa iPhone
      const nx = d ? dx / d : 0, ny = d ? dy / d : 0;
      const i = (y * W + x) * 4;
      img.data[i] = 128 + Math.round(nx * m * 127);
      img.data[i + 1] = 128 + Math.round(ny * m * 127);
      img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // tiga kanal warna dibelokkan berbeda sedikit, menghasilkan pinggiran pelangi
    const ch = (scale, row, id) => '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G" result="d' + id + '"/>' +
      '<feColorMatrix in="d' + id + '" type="matrix" values="' + row + '" result="' + id + '"/>';
    const box = 'x="0" y="0" width="' + W + '" height="' + H + '"';
    const xml = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="loupefx" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" ' + box + ' color-interpolation-filters="sRGB">' +
      '<feImage href="' + c.toDataURL('image/png') + '" ' + box + ' preserveAspectRatio="none" result="map"/>' +
      ch(66, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 'r') + ch(63, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', 'g') + ch(60, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', 'b') +
      '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter></svg>';
    const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
    document.body.append(document.importNode(doc.documentElement, true));
    loupeFx = true;
  } catch (e) { /* tampil tanpa bias */ }
}
function attachLoupe(input) {
  let lens = null, down = false, hold = 0, timer = 0, x = null, raf = 0;
  let tx = 0, ty = 0, px = 0, py = 0, vx = 0, vy = 0;
  const ctx = document.createElement('canvas').getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hide = () => {
    clearTimeout(hold); clearTimeout(timer); cancelAnimationFrame(raf);
    const old = lens; lens = null;
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 240); }
  };
  // fisika pegas: lensa mengikuti jari, melar saat cepat, bergoyang saat berhenti
  const spring = () => {
    if (!lens) return;
    if (!input.isConnected) return hide();
    if (still.matches) { px = tx; py = ty; vx = vy = 0; }
    else {
      vx = (vx + (tx - px) * .2) * .68; vy = (vy + (ty - py) * .2) * .68;
      px += vx; py += vy;
    }
    const s = 1 + Math.min(.24, Math.abs(vx) * .016);
    lens.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) scale(' + s + ',' + (1 / Math.sqrt(s)) + ')';
    raf = requestAnimationFrame(spring);
  };
  const show = () => {
    const v = input.value;
    if (!v || !input.isConnected || v.includes('\n') || input.scrollHeight > 60) return hide();
    const r = input.getBoundingClientRect(), cs = getComputedStyle(input);
    const ar = app.getBoundingClientRect();
    const pad = parseFloat(cs.paddingLeft) || 0;
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const a = input.selectionStart, b = input.selectionEnd;
    const width = i => ctx.measureText(v.slice(0, i)).width;
    // titik fokus: posisi jari, atau ujung seleksi
    const focus = Math.max(0, Math.min(width(v.length), x === null ? width(b) : x - r.left - pad + input.scrollLeft));
    const cx = r.left + pad + focus - input.scrollLeft;
    const born = !lens;
    if (born) {
      loupeDefs();
      // salinan layar asli, supaya isi di sekitar kolom ketik ikut terlihat dan terbias di lensa
      const copy = app.cloneNode(true);
      copy.querySelectorAll('input, textarea').forEach(n => { n.value = ''; n.removeAttribute('placeholder'); n.removeAttribute('autofocus'); });
      const world = el('div', { class: 'lworld' }, copy, el('div', { class: 'ltext' }));
      world.style.width = ar.width + 'px'; world.style.height = ar.height + 'px';
      copy.style.cssText += ';width:' + ar.width + 'px;height:' + ar.height + 'px;margin:0';
      const view = el('div', { class: loupeFx ? 'lview fx' : 'lview' }, world);
      view.style.background = getComputedStyle(document.body).background;
      lens = el('div', { class: 'loupe', 'aria-hidden': 'true' }, el('div', { class: 'lbody' }, view, el('div', { class: 'lglass' })));
      lens.inert = true;
      document.body.append(lens);
      // samakan posisi gulir dengan layar asli
      const from = app.querySelectorAll('*'), to = copy.querySelectorAll('*');
      from.forEach((n, i) => { if (to[i] && (n.scrollTop || n.scrollLeft)) { to[i].scrollTop = n.scrollTop; to[i].scrollLeft = n.scrollLeft; } });
    }
    const world = lens.querySelector('.lworld'), line = lens.querySelector('.ltext');
    const fx = cx - ar.left, fy = r.top + r.height / 2 - ar.top;
    line.replaceChildren(v.slice(0, a), a === b ? el('span', { class: 'lcaret' }) : el('mark', {}, v.slice(a, b)), v.slice(b));
    line.style.font = ctx.font;
    line.style.left = (r.left - ar.left + pad - input.scrollLeft) + 'px';
    line.style.top = fy + 'px';
    world.style.transform = 'translate(' + (LW / 2 + LP - fx * LZ) + 'px,' + (LH / 2 + LP - fy * LZ) + 'px) scale(' + LZ + ')';
    tx = Math.max(8, Math.min(window.innerWidth - LW - 8, cx - LW / 2));
    ty = Math.max(8, r.top - LH - 14);
    if (born) { px = tx; py = ty; vx = vy = 0; cancelAnimationFrame(raf); spring(); }
  };
  const start = px => { down = true; x = px; clearTimeout(timer); hold = setTimeout(show, 280); };
  const move = px => { if (!down) return; x = px; if (lens) show(); };
  const end = () => { down = false; clearTimeout(hold); if (lens) timer = setTimeout(hide, 250); };
  input.addEventListener('touchstart', e => start(e.touches[0].clientX), { passive: true });
  input.addEventListener('touchmove', e => move(e.touches[0].clientX), { passive: true });
  input.addEventListener('touchend', end);
  input.addEventListener('touchcancel', end);
  input.addEventListener('mousedown', e => {
    start(e.clientX);
    const mv = ev => move(ev.clientX);
    const up = () => { end(); window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  });
  const selected = () => {
    if (input.selectionStart === input.selectionEnd) { if (!down) hide(); return; }
    if (!down) x = null;
    show(); clearTimeout(timer);
    if (!down) timer = setTimeout(hide, 1400);
  };
  input.addEventListener('select', selected);
  input.addEventListener('selectionchange', selected);
  input.addEventListener('copy', () => { x = null; show(); if (lens) lens.classList.add('copied'); clearTimeout(timer); timer = setTimeout(hide, 700); });
  input.addEventListener('input', hide);
  input.addEventListener('blur', hide);
}

async function renderChat(peerUid) {
  const id = cid(me.uid, peerUid);
  const head = el('div', { class: 'chead' });
  const msgs = el('div', { class: 'msgs' }, el('div', { class: 'hint' }, tr('Memuat…')));
  const input = el('textarea', { rows: '1', placeholder: tr('Pesan'), autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: 'enter', 'aria-label': tr('Pesan') });
  const send = el('button', { class: 'send', type: 'button', 'aria-label': tr('Kirim') }, icon('up'));

  // balas pesan: pratinjau di atas kolom ketik, kutipan di gelembung
  let replyTo = null;
  const rprev = el('div', { class: 'rprev' });
  const peerName = () => isSelf(peerUid) ? tr('Anda') : dispName(peerUid, (peerCache[peerUid] || {}).name || tr('Pengguna'));
  const previewOf = m => (m.type === 'image' ? '📷 ' + tr('Foto') : m.type === 'file' ? '📄 ' + (m.name || tr('Dokumen')) : (m.text || '')).slice(0, 120);
  const setReply = r => {
    replyTo = r;
    rprev.classList.toggle('on', !!r);
    if (!r) { rprev.replaceChildren(); return; }
    rprev.replaceChildren(icon('reply'),
      el('div', { class: 'rtx' }, el('b', {}, tr('Membalas ') + (r.from === me.uid ? tr('Anda') : peerName())), el('span', {}, r.text)),
      el('button', { class: 'rclose', type: 'button', 'aria-label': tr('Tutup'), onclick: () => setReply(null) }, icon('x')));
    input.focus(); msgs.scrollTop = msgs.scrollHeight;
  };
  const replyQuote = r => el('div', { class: 'rq', onclick: e => {
    e.stopPropagation();
    const t = msgs.querySelector('.b[data-id="' + r.id + '"]');
    if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
  } }, el('b', {}, r.from === me.uid ? tr('Anda') : peerName()), el('span', {}, r.text || ''));
  const rxSeen = new Map();

  const drawHead = () => {
    const c = chats.find(x => x.id === id);
    const self = isSelf(peerUid);
    const info = self ? myInfo() : peerCache[peerUid] || (c && (c.memberInfo || {})[peerUid]) || {};
    const subTxt = self ? tr('Kirim pesan ke diri sendiri') : info.username ? '@' + info.username : tr('Ketuk untuk lihat profil');
    head.replaceChildren(
      el('button', { class: 'ib back', 'aria-label': tr('Kembali'), onclick: () => { location.hash = ''; } }, icon('back')),
      el('button', { class: 'cpill', type: 'button', 'aria-label': tr('Lihat profil'), onclick: () => openUserProfile(peerUid, info) },
        avatar(info, 42), el('div', { class: 'mid' }, nameEl(peerUid, dispName(peerUid, info.name || tr('Pengguna')), 'div', self), el('div', { class: 'sub' }, subTxt))),
      self ? '' : el('div', { class: 'callgrp' },
        el('button', { class: 'ib callbtn', type: 'button', 'aria-label': tr('Panggilan suara'), onclick: () => toast(tr('Panggilan suara masih dalam pengembangan.')) }, icon('callvoice')),
        el('button', { class: 'ib callbtn', type: 'button', 'aria-label': tr('Panggilan video'), onclick: () => toast(tr('Panggilan video masih dalam pengembangan.')) }, icon('callvideo'))),
      el('button', { class: 'ib csbtn' + (finding ? ' on' : ''), 'aria-label': tr('Cari pesan'), onclick: toggleFind }, icon(finding ? 'x' : 'search')));
    if (finding) head.append(findBox);
    if (c && !self) head.querySelector('.cpill').after(fireBar(id, c));
  };
  let finding = false;
  const findIn = el('input', { placeholder: tr('Cari di chat ini'), autocomplete: 'off', 'aria-label': tr('Cari pesan') });
  const findBox = el('label', { class: 'cfind' }, icon('search'), findIn);
  const applyFind = () => {
    const q = finding ? findIn.value.trim().toLowerCase() : '';
    msgs.classList.toggle('finding', !!q);
    msgs.querySelectorAll('.b').forEach(b => { const t = b.querySelector('.t'); b.classList.toggle('hit', !!q && t.textContent.toLowerCase().includes(q)); });
  };
  findIn.oninput = applyFind;
  const toggleFind = () => { finding = !finding; if (!finding) findIn.value = ''; drawHead(); applyFind(); if (finding) findIn.focus(); };
  const host = (pane && pane.isConnected) ? pane : app;
  const imgIn = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  const camIn = el('input', { type: 'file', accept: 'image/*', capture: 'environment', style: 'display:none' });
  const docIn = el('input', { type: 'file', style: 'display:none' });
  const clip = el('button', { class: 'cround', type: 'button', 'aria-label': tr('Lampirkan') }, icon('clip'));
  const waveB = el('button', { class: 'cin-ic', type: 'button', 'aria-label': tr('Pesan suara'), onclick: () => toast(tr('Pesan suara segera hadir.')) }, icon('wave'));
  const emoB = el('button', { class: 'cin-ic', type: 'button', 'aria-label': 'Emoji' }, icon('sticker'));
  const box = el('div', { class: 'cbox' }, input, waveB, emoB);
  const grow = () => { input.style.height = 'auto'; if (input.value) input.style.height = Math.min(input.scrollHeight, 120) + 'px'; };
  const sync = () => { grow(); const has = !!input.value.trim(); send.classList.toggle('ready', has); box.classList.toggle('typing', has); send.replaceChildren(icon(has ? 'up' : 'mic')); send.setAttribute('aria-label', has ? tr('Kirim') : tr('Pesan suara')); };
  input.addEventListener('input', sync);
  attachLoupe(input);
  // seperti WhatsApp: menekan tombol kirim tidak menutup keyboard
  send.addEventListener('pointerdown', e => e.preventDefault());
  send.addEventListener('mousedown', e => e.preventDefault());
  // saat keyboard muncul atau kolom membesar, pesan terbawah tetap terlihat
  if (window.ResizeObserver) {
    let last = 0;
    new ResizeObserver(() => {
      const h = msgs.clientHeight;
      if (last && h < last && msgs.scrollHeight - msgs.scrollTop - last < 80) msgs.scrollTop = msgs.scrollHeight;
      last = h;
    }).observe(msgs);
  }
  clip.onclick = () => {
    clip.classList.add('on');
    const item = (ic, cls, label, desc, inp, i) => el('button', { class: 'aitem', type: 'button', style: '--d:' + i, onclick: () => { close(); inp.click(); } },
      el('span', { class: 'aic ' + cls }, icon(ic)), el('span', { class: 'atx' }, el('b', {}, label), el('small', {}, desc)));
    const close = popMenu(clip, 'attach', [
      item('image', 'a-img', tr('Foto'), tr('Pilih dari galeri'), imgIn, 0),
      item('camera', 'a-cam', tr('Kamera'), tr('Ambil foto sekarang'), camIn, 1),
      item('doc', 'a-doc', tr('Dokumen'), tr('PDF, Word, dll. maks 650 KB'), docIn, 2)], 'left', () => clip.classList.remove('on'));
  };
  emoB.onclick = () => {
    popMenu(emoB, 'emoji', EMOJI.map((e, i) => el('button', { type: 'button', style: '--d:' + Math.min(i, 16), onclick: () => {
      const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a;
      input.value = input.value.slice(0, a) + e + input.value.slice(b); input.setSelectionRange(a + e.length, a + e.length); sync();
    } }, e)), 'right');
  };
  send.onclick = () => { if (input.value.trim()) doSend(); else toast(tr('Pesan suara segera hadir.')); };
  const pick = (inp, kind) => { inp.onchange = async () => {
    const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
    try {
      if (kind === 'image') { toast(tr('Mengirim foto…')); await sendMsg({ type: 'image', data: await compressPhoto(f), text: '' }, '📷 ' + tr('Foto')); }
      else {
        if (f.size > DOC_MAX) { toast(tr('Dokumen maksimal 650 KB.')); return; }
        toast(tr('Mengirim dokumen…'));
        await sendMsg({ type: 'file', data: await readDataURL(f), name: f.name.slice(0, 120), size: f.size, mime: (f.type || '').slice(0, 100), text: '' }, '📄 ' + f.name.slice(0, 100));
      }
    } catch (e) { toast(errMsg(e)); }
  }; };
  pick(imgIn, 'image'); pick(camIn, 'image'); pick(docIn, 'file');
  host.replaceChildren(el('div', { class: 'screen chat go' }, head, msgs, el('div', { class: 'bar' }, rprev, clip, box, send, imgIn, camIn, docIn)));
  drawHead();
  headHook = () => { if (head.isConnected) drawHead(); };
  fireHook = () => {
    if (!head.isConnected || isSelf(peerUid)) return;
    const old = head.querySelector('.firebar'), c = chats.find(x => x.id === id);
    if (old) old.remove();
    if (c) head.querySelector('.cpill').after(fireBar(id, c));
  };
  if (mq.matches) input.focus();
  if (!isSelf(peerUid) && (!peerCache[peerUid] || !peerCache[peerUid].name || !peerCache[peerUid].username)) {
    try {
      const d = await db.collection('users').doc(peerUid).get();
      if (d.exists) { const u = d.data(); peerCache[peerUid] = { uid: u.uid, name: u.name, photoURL: u.photoURL || '', gender: u.gender || '', username: u.username || '', deco: u.deco || '' }; drawHead(); }
    } catch (e) { /* abaikan */ }
  }
  if (currentPeer() !== peerUid) return;
  markRead();

  const seenIds = new Set(); let firstSnap = true;
  const ticks = new Map(); // id pesan -> { el, t, pending } (elemen dipakai ulang agar perubahan status beranimasi)
  const tickEl = () => el('span', { class: 'tick wait', 'data-st': 'wait', 'aria-hidden': 'true' });
  const TICK_SVG = '<svg viewBox="0 0 18 12"><g class="clk"><circle cx="6" cy="6" r="4.6"/><path class="hand" d="M6 3.4V6l1.7 1.1"/></g><path class="c1" d="M1.6 6.6 4.6 9.4 10.4 2.8"/><path class="c2" d="M7.6 8.8l.6.6 5.8-6.6"/></svg>';
  const paintTicks = () => {
    if (!msgs.isConnected) return;
    const c = chats.find(x => x.id === id), self = isSelf(peerUid);
    const rd = stampOf(c, 'read', peerUid), dv = Math.max(rd, stampOf(c, 'delivered', peerUid));
    ticks.forEach(k => {
      const fresh0 = k.fresh;
      const st = k.pending ? 'wait' : self || (k.t && k.t <= rd) ? 'read' : k.t && k.t <= dv ? 'recv' : 'sent';
      if (k.el.dataset.st === st) return;
      if (k.fresh) { // pesan lama saat chat dibuka: langsung tampil tanpa animasi
        k.el.className = 'tick noanim ' + st; requestAnimationFrame(() => k.el.classList.remove('noanim'));
      } else {
        void k.el.offsetWidth; // pastikan status lama sudah tergambar agar transisi berjalan
        k.el.className = 'tick ' + st + (st === 'read' ? ' pop' : '');
      }
      k.el.dataset.st = st;
      if (fresh0) k.fresh = false;
      k.el.setAttribute('title', { wait: tr('Menunggu'), sent: tr('Terkirim'), recv: tr('Diterima'), read: tr('Dibaca') }[st]);
    });
  };
  tickHook = paintTicks;
  unsubMsgs = db.collection('chats').doc(id).collection('messages').orderBy('at').limitToLast(300).onSnapshot({ includeMetadataChanges: true }, s => {
    const stick = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 120 || !msgs.dataset.init;
    msgs.dataset.init = '1';
    if (s.empty) { msgs.replaceChildren(el('div', { class: 'hint' }, isSelf(peerUid) ? tr('Simpan catatan, tautan, atau pengingat untuk diri sendiri di sini.') : tr('Belum ada pesan. Sapa dulu!'))); return; }
    const out = []; let lastDay = '';
    s.docs.forEach((d, di) => {
      const m = d.data({ serverTimestamps: 'estimate' });
      const t = ms(m.at) || Date.now();
      const day = new Date(t).toDateString();
      if (day !== lastDay) { out.push(el('div', { class: 'day' }, fmtDay(t))); lastDay = day; }
      const mine = m.from === me.uid;
      const fresh = !firstSnap && !seenIds.has(d.id); seenIds.add(d.id);
      let body;
      if (m.type === 'image' && m.data) body = el('div', { class: 't media' }, el('img', { src: m.data, alt: tr('Foto'), loading: 'lazy', onclick: () => openPhoto(m.data) }), m.text ? el('span', { class: 'cap' }, m.text) : null);
      else if (m.type === 'file' && m.data) {
        const ext = ((m.name || '').split('.').pop() || 'file').slice(0, 4).toUpperCase();
        body = el('a', { class: 't fileb', href: m.data, download: m.name || 'file' }, el('span', { class: 'fic' }, icon('doc'), el('i', {}, ext)),
          el('span', { class: 'fmeta' }, el('b', {}, m.name || tr('Dokumen')), el('small', {}, fmtSize(m.size || 0) + ' · ' + tr('Ketuk untuk unduh'))));
      } else body = el('div', { class: 't' }, m.text);
      let tk = null;
      if (mine) {
        let k = ticks.get(d.id);
        if (!k) { const e = tickEl(); e.innerHTML = TICK_SVG; k = { el: e, fresh: !d.metadata.hasPendingWrites }; ticks.set(d.id, k); }
        k.t = ms(m.at); k.pending = d.metadata.hasPendingWrites; tk = k.el;
      }
      const sig = JSON.stringify(m.reactions || {});
      const rxChanged = rxSeen.has(d.id) ? rxSeen.get(d.id) !== sig : (!firstSnap && sig !== '{}');
      rxSeen.set(d.id, sig);
      const rb = rxBadge(m, rxChanged);
      const node = el('div', { class: 'b ' + (mine ? 'out' : 'in') + (m.type ? ' has-media' : '') + (fresh ? ' new' : '') + (rb ? ' has-rx' : ''), 'data-id': d.id },
        m.reply ? replyQuote(m.reply) : null, body, rb, el('small', {}, fmtTime(m.at), tk));
      wireBubble(node, m.text || '', { ref: d.ref, m, mine, last: di === s.docs.length - 1, reply: () => setReply({ id: d.id, from: m.from, text: previewOf(m) }) });
      out.push(node);
    });
    msgs.replaceChildren(...out);
    paintTicks();
    applyFind();
    firstSnap = false;
    if (stick) msgs.scrollTop = msgs.scrollHeight;
    markRead();
  }, e => { msgs.replaceChildren(el('div', { class: 'hint' }, errMsg(e))); });

  // kirim pesan apa pun (teks / foto / dokumen) dan perbarui ringkasan chat
  const sendMsg = async (msg, preview) => {
    if (replyTo) { msg = Object.assign({ reply: { id: replyTo.id, from: replyTo.from, text: replyTo.text.slice(0, 120) } }, msg); setReply(null); }
    const peer = peerCache[peerUid] || {};
    const chatRef = db.collection('chats').doc(id);
    const batch = db.batch();
    batch.set(chatRef.collection('messages').doc(), Object.assign({ from: me.uid, at: FV.serverTimestamp() }, msg));
    const known = chats.some(x => x.id === id);
    batch.set(chatRef, {
      members: [me.uid, peerUid].sort(),
      memberInfo: known || isSelf(peerUid) ? { [me.uid]: myInfo() } : { [me.uid]: myInfo(), [peerUid]: { name: peer.name || tr('Pengguna'), photoURL: peer.photoURL || '', gender: peer.gender || '', deco: peer.deco || '' } },
      lastMessage: preview.slice(0, 120), lastFrom: me.uid, lastAt: FV.serverTimestamp(),
      unread: isSelf(peerUid) ? { [me.uid]: 0 } : { [peerUid]: FV.increment(1), [me.uid]: 0 }
    }, { merge: true });
    await batch.commit();
    if (!isSelf(peerUid)) fireOnSend(id, peerUid).catch(() => {});
    msgs.scrollTop = msgs.scrollHeight;
  };
  const doSend = async () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = ''; sync(); input.focus();
    try { await sendMsg({ text }, text); }
    catch (e) { input.value = text; sync(); toast(errMsg(e)); }
  };
  // komputer: Enter mengirim, Shift+Enter baris baru. HP: Enter selalu baris baru.
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(pointer: fine)').matches) { e.preventDefault(); doSend(); }
  };
}

/* hasil login via redirect (jika popup diblokir) */
auth.getRedirectResult().catch(e => toast(errMsg(e)));
})();
