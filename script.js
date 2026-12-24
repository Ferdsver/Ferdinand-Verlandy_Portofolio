"use strict";
window.siap = true; // memberi tahu index.html bahwa script ini berhasil dimuat

/* ============ DATA PROYEK (isi modal) ============ */
const PROJECTS = {
  cluegg: {
    title: "Cluegg",
    image: "img/cluegg-simulasi.jpg",
    alt: "Simulasi Cluegg: tiga lintasan bola meriam dengan sudut berbeda",
    meta: "Web, 2026",
    problem: "Konsep fisika, matematika, dan informatika sulit dipahami kalau hanya dibaca. Pelajar perlu cara untuk mencoba konsepnya sendiri.",
    role: "Anggota tim VibeCoders. Menyusun evaluasi belajar: pertanyaan cek pemahaman di Briefing dan tes akhir di Sidang.",
    result: "Tiga kasus yang bisa dimainkan penuh di browser, dari HP sampai desktop. Finalis lomba Horizon 2026 Web Development.",
    tools: "HTML, CSS, JavaScript, Supabase",
    link: "https://cluegg.vercel.app",
    linkText: "Buka Cluegg",
  },
  billink: {
    title: "Billink",
    image: "img/billink.jpg",
    alt: "Dua layar Billink: pembagian tagihan per orang dan struk makan siang",
    meta: "Android, 2026",
    problem: "Membagi tagihan makan bersama itu merepotkan, apalagi kalau ada pajak, service, diskon, dan item yang dimakan berdua.",
    role: "Mengerjakan UI aplikasi serta logika dan datanya, dalam tim tiga orang untuk mata kuliah Mobile Application Programming.",
    result: "Aplikasi dengan pemindai struk, pembagian yang selalu pas sampai rupiah terakhir, dan mode offline yang tersinkron otomatis. Gambar di atas adalah ilustrasi dengan data contoh.",
    tools: "Kotlin, Jetpack Compose, Room, CameraX, ML Kit, Supabase",
    link: "https://drive.google.com/file/d/12ws_z8Y37yngr89vX2WCm6_LbUsytI8U/view",
    linkText: "Tonton video demo",
  },
  dungeon: {
    title: "Dungeon Crawler",
    image: "img/dungeon-crawler.png",
    alt: "Menu utama Dungeon Crawler bergaya pixel art",
    meta: "Game, 2026",
    problem: "Merancang game aksi yang tetap menantang sepanjang lima malam, dengan ruangan, musuh, dan senjata yang terus berganti.",
    role: "Mengerjakan gameplay dan kode, juga visual dan UI, bersama Nevan dan Osvaldo.",
    result: "Game Windows versi 1.0 dengan gelombang musuh, bos, toko senjata, inventory, dan minimap.",
    tools: "Unity 6, C#",
    link: "https://nevan-anderton-lie.itch.io/dungeon-crawler",
    linkText: "Download di itch.io",
  },
};

/* ============ UTILITAS ============ */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let toastTimer;
function toast(text) {
  const box = $("#toast");
  box.textContent = text;
  box.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("is-visible"), 2400);
}

/* ============ TEMA ============ */
const themeButton = $("#theme-toggle");

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-label", theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap");
  $('meta[name="theme-color"]').content = theme === "dark" ? "#141A1B" : "#F7F5F0";
}
function savedTheme() {
  try { return localStorage.getItem("tema"); } catch { return null; }
}

setTheme(root.dataset.theme);
themeButton.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("tema", next); } catch { /* penyimpanan diblokir: tema tetap berganti */ }
});
// Ikuti sistem selama pengunjung belum memilih sendiri
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
  if (!savedTheme()) setTheme(event.matches ? "dark" : "light");
});

/* ============ MENU MOBILE ============ */
const menuButton = $("#menu-toggle");
const desktop = matchMedia("(min-width: 960px)");

function setMenu(open) {
  root.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  $("main").inert = open;
  $(".footer").inert = open;
}
menuButton.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
$("#menu").addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
$(".navbar__brand").addEventListener("click", () => setMenu(false));
desktop.addEventListener("change", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && root.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

/* ============ SCROLL: PROGRESS, LINK AKTIF, KOLASE ============ */
const progress = $(".progress span");
const collage = $("#collage");
const navLinks = $$('.menu__list a[href^="#"]');
const sections = navLinks.map((link) => $(link.getAttribute("href")));
let ticking = false;

function onScroll() {
  ticking = false;
  const max = root.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  if (!reducedMotion.matches && scrollY < innerHeight * 1.2) collage.style.setProperty("--scroll", `${scrollY}px`);

  // Bagian aktif = bagian terakhir yang sudah melewati sepertiga atas layar
  const line = innerHeight / 3;
  let active = -1;
  sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) active = i; });
  if (max > 0 && scrollY >= max - 2) active = sections.length - 1;
  navLinks.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}
function requestScroll() {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}
addEventListener("scroll", requestScroll, { passive: true });
addEventListener("resize", requestScroll);
onScroll();

// Kolase hero ikut bergeser tipis mengikuti kursor
if (matchMedia("(hover: hover)").matches && !reducedMotion.matches) {
  $("#top").addEventListener("pointermove", (event) => {
    collage.style.setProperty("--mx", (event.clientX / innerWidth - 0.5) * 2);
    collage.style.setProperty("--my", (event.clientY / innerHeight - 0.5) * 2);
  });
}

/* ============ JAM LOKAL ============ */
const clock = $("#clock");
const clockFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });
function tick() {
  const now = new Date();
  clock.textContent = `Jakarta, ${clockFormat.format(now)} WIB`;
  clock.dateTime = now.toISOString();
  setTimeout(tick, 60000 - (now.getTime() % 60000) + 50); // tepat di pergantian menit
}
tick();
$("#year").textContent = new Date().getFullYear();

/* ============ REVEAL + COUNT-UP ============ */
function countUp(element) {
  const target = Number(element.dataset.count);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(Math.max((now - start) / 900, 0), 1);
    element.textContent = Math.round(target * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const reveal = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
    entry.target.style.setProperty("--delay", `${i * 70}ms`);
    entry.target.classList.add("is-in");
    if (!reducedMotion.matches) $$("[data-count]", entry.target).forEach(countUp);
    reveal.unobserve(entry.target);
  });
}, { rootMargin: "0px 0px -8% 0px" });
$$("[data-reveal]").forEach((element) => reveal.observe(element));

/* ============ MARQUEE ============ */
{
  // Salinan kedua membuat putaran tidak terputus; disembunyikan dari pembaca layar
  const list = $("#marquee ul");
  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  list.after(copy);
}

/* ============ MODAL PROYEK ============ */
const modal = $("#modal");
let currentProject;

function fillModal(id) {
  const project = PROJECTS[id];
  currentProject = id;
  $("#modal-image").src = project.image;
  $("#modal-image").alt = project.alt;
  ["title", "meta", "problem", "role", "result", "tools"].forEach((key) => { $(`#modal-${key}`).textContent = project[key]; });
  const link = $("#modal-link");
  link.hidden = !project.link;
  $("#modal-nolink").hidden = Boolean(project.link);
  if (project.link) {
    link.href = project.link;
    link.textContent = project.linkText;
  } else {
    link.removeAttribute("href");
  }
  $(".modal__panel").scrollTop = 0;
}

$("#work").addEventListener("click", (event) => {
  const button = event.target.closest("[data-project]");
  if (!button) return;
  fillModal(button.dataset.project);
  modal.showModal(); // <dialog> menangani Esc, jebakan fokus, dan pengembalian fokus
  root.classList.add("modal-open");
});
modal.addEventListener("click", (event) => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => root.classList.remove("modal-open"));
$("#modal-close").addEventListener("click", () => modal.close());
$("#modal-next").addEventListener("click", () => {
  const ids = Object.keys(PROJECTS);
  fillModal(ids[(ids.indexOf(currentProject) + 1) % ids.length]);
});

/* ============ TESTIMONI ============ */
{
  const slides = $$("#quotes figure");
  let index = 0;
  const show = () => {
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    $("#quote-pos").textContent = `${index + 1} / ${slides.length}`;
  };
  $$("[data-quote]").forEach((button) => button.addEventListener("click", () => {
    index = (index + Number(button.dataset.quote) + slides.length) % slides.length;
    show();
  }));
  show();
}

/* ============ KONTAK ============ */
const EMAIL = $("#email").textContent.trim();

$("#copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    toast("Tersalin");
  } catch {
    // Izin clipboard ditolak: pilih teksnya supaya bisa disalin manual
    getSelection().selectAllChildren($("#email"));
    toast("Tekan Ctrl+C untuk menyalin");
  }
});

const form = $("#contact-form");
const rules = {
  name: (value) => (value ? "" : "Boleh tahu nama Anda?"),
  mail: (value) => {
    if (!value) return "Saya perlu email Anda untuk membalas.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "" : "Sepertinya ada yang kurang, contoh: nama@email.com.";
  },
  message: (value) => {
    if (!value) return "Tulis sedikit tentang yang Anda butuhkan.";
    return value.length >= 10 ? "" : "Tambahkan sedikit detail, minimal 10 karakter.";
  },
};

function validate(name) {
  const input = form.elements[name];
  const error = rules[name](input.value.trim());
  $(`#${name}-error`).textContent = error;
  input.setAttribute("aria-invalid", Boolean(error));
  return !error;
}

Object.keys(rules).forEach((name) => {
  const input = form.elements[name];
  input.addEventListener("blur", () => { if (input.value.trim()) validate(name); });
  input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") validate(name); });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const invalid = Object.keys(rules).filter((name) => !validate(name));
  if (invalid.length) {
    form.elements[invalid[0]].focus();
    return;
  }
  // Situs statis tidak punya server, jadi pesan diteruskan ke aplikasi email pengunjung.
  // GANTI: pakai fetch() ke layanan form kalau ingin pesan terkirim langsung.
  const value = (name) => form.elements[name].value.trim();
  const subject = encodeURIComponent(`Pesan dari ${value("name")}`);
  const body = encodeURIComponent(`${value("message")}\n\n${value("name")}\n${value("mail")}`);
  location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  toast("Membuka aplikasi email");
});

/* ============ GRID 12 KOLOM ============ */
$("#grid-toggle").addEventListener("click", (event) => {
  const overlay = $("#grid-overlay");
  overlay.hidden = !overlay.hidden;
  event.currentTarget.setAttribute("aria-pressed", !overlay.hidden);
  event.currentTarget.textContent = overlay.hidden ? "Lihat grid" : "Sembunyikan grid";
});
