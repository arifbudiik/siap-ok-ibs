import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  getDocs,
} from 'firebase/firestore';
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported as isMessagingSupported,
} from 'firebase/messaging';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  Edit2,
  FileText,
  Home,
  KeyRound,
  Lock,
  LogOut,
  Monitor,
  Pause,
  Play,
  Plus,
  Printer,
  Search,
  Settings,
  Trash2,
  Tv,
  Upload,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X
} from 'lucide-react';

// ============================================================================
// KONFIGURASI FIREBASE REAL-TIME (SIAP-OK IBS)
// ============================================================================

const USER_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyABkzCpM_YpVHMVnwManhwaKuCq2Tq_g98',
  authDomain: 'siap-ok-ibs.firebaseapp.com',
  projectId: 'siap-ok-ibs',
  storageBucket: 'siap-ok-ibs.firebasestorage.app',
  messagingSenderId: '1013936794064',
  appId: '1:1013936794064:web:6c9eddf266f6817168f1d5',
  measurementId: 'G-WCNSH5WF14',
};

// Web Push Certificate (VAPID Key) proyek Firebase SIAP-OK IBS
const FCM_VAPID_KEY =
  'BD9EPgOlIKx-EiDwhI2NvbwaSu6Fmy1nobXR7-wbMk3VuGfHHsFFWMYQkHTQrJEC78Z3hM06xEsoxgVbrAypx-Y';

const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : USER_FIREBASE_CONFIG;

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'siap-ok-ibs';

// ============================================================================
// KONSTANTA & DATA MASTER AWAL SIAP-OK (INSTALASI BEDAH SENTRAL)
// ============================================================================

const ROOMS_META = [
  { id: 'OK 1', name: 'OK 1', specialty: 'Urologi', isPacu: false },
  { id: 'OK 2', name: 'OK 2', specialty: 'Bedah Umum / Obgyn', isPacu: false },
  { id: 'OK 3', name: 'OK 3', specialty: 'Orthopedi', isPacu: false },
  { id: 'OK 4', name: 'OK 4', specialty: 'Bedah Saraf', isPacu: false },
  { id: 'OK 5', name: 'OK 5', specialty: 'Mata', isPacu: false },
  { id: 'OK 6', name: 'OK 6', specialty: 'Bedah Digestif', isPacu: false },
  { id: 'OK 7', name: 'OK 7', specialty: 'Bedah Umum / Kandungan', isPacu: false },
  { id: 'PACU', name: 'PACU', specialty: 'Ruang Pemulihan', isPacu: true },
];

const INITIAL_STAFF = {
  surgeons: [
    { id: 'sg-1', name: 'dr. Wahyu Prabowo, Sp. B', role: 'Bedah Umum', active: true },
    { id: 'sg-2', name: 'dr. Hariono, Sp. B', role: 'Bedah Umum', active: true },
    { id: 'sg-3', name: 'dr. Heri Wibowo., Sp.B.Subsp. Onk (K)', role: 'Onkologi', active: true },
    { id: 'sg-4', name: 'dr. Kadek Seta Prawira. Sp. O.T', role: 'Orthopedi', active: true },
    { id: 'sg-5', name: 'dr. Achmad Kurniawan., Sp. BS. M. Ked. Klin., FINPS', role: 'Bedah Saraf', active: true },
    { id: 'sg-6', name: 'dr. M. Syahroni. F., Sp. B-KBD', role: 'Bedah Digestif', active: true },
    { id: 'sg-7', name: 'dr. Dwi Novitasari, Sp. THT-KL', role: 'THT', active: true },
    { id: 'sg-8', name: 'dr. Diana Purnamasari, Sp. P', role: 'Paru', active: true },
    { id: 'sg-9', name: 'dr. Yus Priyatna A., Sp. P., FISR', role: 'Paru', active: true },
    { id: 'sg-10', name: 'dr. Ali Ridho Al Haddar, Sp. U', role: 'Urologi', active: true },
    { id: 'sg-11', name: 'dr. Agung Aditya Indra, Sp. U', role: 'Urologi', active: true },
    { id: 'sg-12', name: 'dr. Marzuki, Sp. M', role: 'Mata', active: true },
    { id: 'sg-13', name: 'dr. Ratih Justicia K., Sp. M, M.Ked.Klin', role: 'Mata', active: true },
    { id: 'sg-14', name: 'dr. Diantri Nari Ratih, Sp. OG', role: 'Obgyn', active: true },
    { id: 'sg-15', name: 'dr. Faqihatus Rahmah, Sp. OG', role: 'Obgyn', active: true },
  ],
  anesthesiologists: [
    { id: 'an-1', name: 'dr. Dian I. S., Sp. An-TI, Subsp.TI (K)', role: 'Anestesi', active: true },
    { id: 'an-2', name: 'dr. Anditya W., Sp. An', role: 'Anestesi', active: true },
    { id: 'an-3', name: 'dr. Arinald F. M., Sp.An, M.Ked.Klin', role: 'Anestesi', active: true },
  ],
  anesthetists: [
    { id: 'pa-1', name: 'Asmono', role: 'Penata Anestesi', active: true },
    { id: 'pa-2', name: 'Yudi Danuratno', role: 'Penata Anestesi', active: true },
    { id: 'pa-3', name: 'Ubah Suwasono Basuki', role: 'Penata Anestesi', active: true },
    { id: 'pa-4', name: 'Febby Dwi Erryono', role: 'Penata Anestesi', active: true },
    { id: 'pa-5', name: 'Retno Rizkiyah', role: 'Penata Anestesi', active: true },
    { id: 'pa-6', name: 'M. Naufal Zaki', role: 'Penata Anestesi', active: true },
    { id: 'pa-7', name: 'Vina Rizkyawan', role: 'Penata Anestesi', active: true },
    { id: 'pa-8', name: 'Rifki Rafif Ddhaifullah', role: 'Penata Anestesi', active: true },
    { id: 'pa-9', name: 'Yustian Damayana', role: 'Penata Anestesi', active: true },
  ],
  nurses: [
    { id: 'nr-1', name: 'Edhi Purwanto', role: 'Perawat IBS', active: true },
    { id: 'nr-2', name: 'Arif Wijaya', role: 'Perawat IBS', active: true },
    { id: 'nr-3', name: 'Rahayudi Hidayat', role: 'Perawat IBS', active: true },
    { id: 'nr-4', name: 'Didit Dwi M', role: 'Perawat IBS', active: true },
    { id: 'nr-5', name: 'Wredhani Mei Anna', role: 'Perawat IBS', active: true },
    { id: 'nr-6', name: 'Sundari', role: 'Perawat IBS', active: true },
    { id: 'nr-7', name: 'Andra Wijaya D', role: 'Perawat IBS', active: true },
    { id: 'nr-8', name: 'Dwi Jonarko', role: 'Perawat IBS', active: true },
    { id: 'nr-9', name: 'Indah Novianti H', role: 'Perawat IBS', active: true },
    { id: 'nr-10', name: 'Susanto', role: 'Perawat IBS', active: true },
    { id: 'nr-11', name: 'Subaedi', role: 'Perawat IBS', active: true },
    { id: 'nr-12', name: 'Agung Apriliyanto', role: 'Perawat IBS', active: true },
    { id: 'nr-13', name: 'Wahdani Arifani', role: 'Perawat IBS', active: true },
    { id: 'nr-14', name: 'Vaevi Nur Cahya Widiana', role: 'Perawat IBS', active: true },
    { id: 'nr-15', name: 'Anesta Roby', role: 'Perawat IBS', active: true },
    { id: 'nr-16', name: 'Arif Budi Kurniawan', role: 'Perawat IBS', active: true },
    { id: 'nr-17', name: 'Moh. Zainor Roziqin', role: 'Perawat IBS', active: true },
    { id: 'nr-18', name: 'Mustofa Al Idrus', role: 'Perawat IBS', active: true },
    { id: 'nr-19', name: 'Yolanda Dwi Anggraini', role: 'Perawat IBS', active: true },
    { id: 'nr-20', name: 'Agung Prasetyo', role: 'Perawat IBS', active: true },
    { id: 'nr-21', name: 'Conie Adila', role: 'Perawat IBS', active: true },
    { id: 'nr-22', name: 'Imanda Dwi Sovianto', role: 'Perawat IBS', active: true },
    { id: 'nr-23', name: 'Fhyzam Qotada', role: 'Perawat IBS', active: true },
    { id: 'nr-24', name: 'Deskita Prastiwi', role: 'Perawat IBS', active: true },
    { id: 'nr-25', name: 'Nabila Khoirotul Ummah', role: 'Perawat IBS', active: true },
    { id: 'nr-26', name: 'Muhammad Aditya Nurul H', role: 'Perawat IBS', active: true },
    { id: 'nr-27', name: 'Meilan Saparingga', role: 'Perawat IBS', active: true },
  ],
};

const INITIAL_UNITS = [
  'IGD', 'PONEK', 'VK', 'Rengganis Atas', 'Rengganis Bawah', 'Anggrek',
  'Dahlia', 'ICU', 'ICCU', 'Bougenvil I', 'Bougenvil III', 'Lavender',
  'Teratai', 'Melati', 'Camelia', 'Krisan', 'Mawar', 'Seruni',
].map((name, idx) => ({
  id: `unit-${idx + 1}`,
  name,
  pin: '0',
  active: true,
}));

const POKJA_ROLES = [
  { key: 'perawat1', label: 'Perawat 1', sub: 'Asisten 1' },
  { key: 'perawat2', label: 'Perawat 2', sub: 'Asisten 2' },
  { key: 'perawat3', label: 'Perawat 3', sub: 'Instrumen' },
  { key: 'perawat4', label: 'Perawat 4', sub: 'Sirkuler 1' },
  { key: 'perawat5', label: 'Perawat 5', sub: 'Sirkuler 2' },
];

const SPECIAL_EQUIPMENTS = [
  'C-Arm',
  'Mikroskop',
  'Laparoskopi',
  'Endoskopi / URS',
  'Set Implan Khusus',
];

const PREOP_CHECKLIST_ITEMS = [
  { key: 'puasa', label: 'Puasa Sesuai Anjuran' },
  { key: 'consent', label: 'Informed Consent Lengkap' },
  { key: 'lab', label: 'Hasil Lab / Darah Siap' },
  { key: 'anestesi', label: 'ACC Anestesi' },
  { key: 'marking', label: 'Penandaan Lokasi Operasi' },
];

const DELAY_REASON_PRESETS = [
  'Kondisi klinis / tensi pasien tinggi',
  'Pasien belum puasa / persiapan belum lengkap',
  'Alat / instrumen khusus belum siap',
  'Dokter operator / anestesi berhalangan',
  'Tergeser kasus Cito / Emergensi',
  'Lainnya',
];

const HOURS_GRID = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 - 21:00

// ============================================================================
// FUNGSI UTILITAS TANGGAL, WAKTU, & PRIVASI
// ============================================================================

const formatDateISO = (d) => {
  const dt = d instanceof Date ? d : new Date(d);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const addDaysISO = (iso, delta) => {
  if (!iso || !iso.includes('-')) return formatDateISO(new Date());
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return formatDateISO(dt);
};

const addMonthsISO = (iso, delta) => {
  if (!iso || !iso.includes('-')) return formatDateISO(new Date());
  const [y, m, d] = iso.split('-').map(Number);
  const targetFirst = new Date(y, m - 1 + delta, 1);
  const lastDay = new Date(targetFirst.getFullYear(), targetFirst.getMonth() + 1, 0).getDate();
  const dt = new Date(targetFirst.getFullYear(), targetFirst.getMonth(), Math.min(d, lastDay));
  return formatDateISO(dt);
};

const formatDateLongID = (iso) => {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const formatDateShortID = (iso) => {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
};

const formatMonthLongID = (ym) => {
  if (!ym || !ym.includes('-')) return ym || '-';
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

const timeToMinutes = (t) => {
  if (!t || !t.includes(':')) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};

const opSortMinutes = (op) => (op?.tentativeTime ? 9999 : timeToMinutes(op?.startTime));

const isTimeOverlap = (s1, e1, s2, e2) => {
  const a1 = timeToMinutes(s1);
  const b1 = timeToMinutes(e1);
  const a2 = timeToMinutes(s2);
  const b2 = timeToMinutes(e2);
  return a1 < b2 && a2 < b1;
};

const maskPatientName = (name) => {
  if (!name) return '***';
  return name
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 1) return word;
      if (word.length === 2) return `${word[0]}*`;
      return `${word[0]}${'*'.repeat(Math.min(4, word.length - 1))}`;
    })
    .join(' ');
};

const maskRM = (rm) => {
  if (!rm) return '••••';
  const clean = String(rm).replace(/\s+/g, '');
  if (clean.length <= 2) return '••••';
  return `••••${clean.slice(-2)}`;
};

// Format No. RM standar RSUD: 0-00-00-00 (7 digit)
const formatRMStandard = (raw) => {
  const digits = String(raw || '')
    .replace(/[Oo]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/\D/g, '');
  if (digits.length === 7) {
    return `${digits[0]}-${digits.slice(1, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 7)}`;
  }
  return String(raw || '').trim();
};

// Muat pustaka OCR Tesseract.js dari CDN secara dinamis (tanpa perlu instal paket tambahan)
const loadTesseractCDN = () =>
  new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Browser tidak tersedia'));
      return;
    }
    if (window.Tesseract) {
      resolve(window.Tesseract);
      return;
    }
    const existing = document.getElementById('tesseract-cdn-script');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Tesseract));
      existing.addEventListener('error', () => reject(new Error('Gagal memuat mesin OCR')));
      return;
    }
    const script = document.createElement('script');
    script.id = 'tesseract-cdn-script';
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.onload = () => resolve(window.Tesseract);
    script.onerror = () => reject(new Error('Gagal memuat mesin OCR'));
    document.head.appendChild(script);
  });

// Tingkatkan kontras & ubah ke grayscale agar tulisan di gelang pasien lebih tajam terbaca OCR
const preprocessWristbandImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1400;
        const scale = Math.min(1.5, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        const contrast = 1.45;
        const intercept = 128 * (1 - contrast);
        for (let i = 0; i < d.length; i += 4) {
          const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const val = Math.max(0, Math.min(255, gray * contrast + intercept));
          d[i] = val;
          d[i + 1] = val;
          d[i + 2] = val;
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Gagal membaca file foto'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Gagal memuat file foto'));
    reader.readAsDataURL(file);
  });

// Ekstrak No. RM (format 0-00-00-00), Nama Pasien, & Umur dari teks hasil OCR gelang
const parseWristbandOCRText = (rawText) => {
  const text = String(rawText || '').replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Cari No. RM format 0-00-00-00 (termasuk variasi pemisah titik/spasi atau salah baca O/I)
  let rm = '';
  const dashedRmMatch = text.match(
    /(?:^|[^\d])([0-9OoIl])\s*[-._—–\s]\s*([0-9OoIl]{2})\s*[-._—–\s]\s*([0-9OoIl]{2})\s*[-._—–\s]\s*([0-9OoIl]{2})(?:$|[^\d])/
  );
  if (dashedRmMatch) {
    rm = formatRMStandard(
      `${dashedRmMatch[1]}${dashedRmMatch[2]}${dashedRmMatch[3]}${dashedRmMatch[4]}`
    );
  }
  if (!rm) {
    const labeledRmMatch = text.match(
      /(?:NO\.?\s*RM|RM|MR|REKAM\s*MEDIS)\s*[:.#-]?\s*([0-9OoIl\s\-._]{7,14})/i
    );
    if (labeledRmMatch) {
      const candidate = formatRMStandard(labeledRmMatch[1]);
      if (/^\d-\d{2}-\d{2}-\d{2}$/.test(candidate)) rm = candidate;
    }
  }
  if (!rm) {
    const sevenDigitMatch = text.match(/(?:^|[^\d])(\d{7})(?:$|[^\d])/);
    if (sevenDigitMatch) {
      rm = formatRMStandard(sevenDigitMatch[1]);
    }
  }

  // 2. Cari Umur (langsung "XX th/tahun" atau hitung otomatis dari Tanggal Lahir di gelang)
  let age = '';
  const ageMatch = text.match(/(?:umur|usia)?\s*[:.]?\s*(\d{1,3})\s*(?:thn|tahun|th)\b/i);
  if (ageMatch && Number(ageMatch[1]) <= 125) {
    age = ageMatch[1];
  } else {
    const dobMatch = text.match(/\b(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*((?:19|20)\d{2})\b/);
    if (dobMatch) {
      const day = Number(dobMatch[1]);
      const month = Number(dobMatch[2]);
      const year = Number(dobMatch[3]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        const now = new Date();
        let calc = now.getFullYear() - year;
        if (
          now.getMonth() + 1 < month ||
          (now.getMonth() + 1 === month && now.getDate() < day)
        ) {
          calc -= 1;
        }
        if (calc >= 0 && calc <= 125) age = String(calc);
      }
    }
  }

  // 3. Cari Nama Pasien
  let patientName = '';
  const skipHeaderRe =
    /(RSUD|RUMAH SAKIT|KOESNADI|BONDOWOSO|INSTALASI|RAWAT|KELAS|RUANG|NO\.?\s*RM|TGL|LAHIR|TTL|UMUR|ALAMAT|BPJS|NIK|JENIS KELAMIN|PEREMPUAN|LAKI)/i;

  for (const line of lines) {
    const labeledName = line.match(/^(?:NAMA(?:\s*PASIEN)?)\s*[:.]\s*(.+)$/i);
    if (labeledName && labeledName[1].trim().length >= 3) {
      patientName = labeledName[1].replace(/[^a-zA-Z.,'\s]/g, '').trim();
      break;
    }
  }
  if (!patientName) {
    const titledLine = lines.find((l) => /^(?:TN|NY|NN|AN|BY)\.?\s+[A-Za-z]/i.test(l));
    if (titledLine) {
      patientName = titledLine.replace(/[^a-zA-Z.,'\s]/g, '').trim();
    }
  }
  if (!patientName) {
    const alphaLine = lines.find((l) => {
      if (skipHeaderRe.test(l)) return false;
      const cleaned = l.replace(/[^a-zA-Z.,'\s]/g, '').trim();
      return cleaned.length >= 4 && !/\d{4,}/.test(l) && /^[A-Za-z.,'\s]+$/.test(cleaned);
    });
    if (alphaLine) {
      patientName = alphaLine.replace(/[^a-zA-Z.,'\s]/g, '').trim();
    }
  }

  return { rm, patientName, age };
};

const createDefaultPreOp = (allChecked = false) => ({
  puasa: allChecked,
  consent: allChecked,
  lab: allChecked,
  anestesi: allChecked,
  marking: allChecked,
});

const countPreOpDone = (preOp = {}) =>
  PREOP_CHECKLIST_ITEMS.filter((item) => Boolean(preOp[item.key])).length;

const statusBadgeClass = (status) => {
  switch (status) {
    case 'Menunggu ACC':
      return 'bg-amber-100 text-amber-800 border border-amber-200';
    case 'Diterima':
      return 'bg-sky-100 text-sky-800 border border-sky-200';
    case 'Berjalan':
      return 'bg-teal-100 text-teal-800 border border-teal-200';
    case 'Selesai':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
    case 'Ditunda':
      return 'bg-slate-200 text-slate-700 border border-slate-300';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

const formatRoomRoman = (room) => {
  const map = {
    'OK 1': 'OK I',
    'OK 2': 'OK II',
    'OK 3': 'OK III',
    'OK 4': 'OK IV',
    'OK 5': 'OK V',
    'OK 6': 'OK VI',
    'OK 7': 'OK VII',
    'PACU': 'PACU',
  };
  return map[room] || room || '-';
};

// ============================================================================
// KONFIGURASI DEFAULT TIM & DATA CONTOH AWAL
// ============================================================================

const createDefaultTeamConfig = () => ({
  pokja: {
    'Pokja 1': { perawat1: 'Edhi Purwanto', perawat2: 'Arif Wijaya', perawat3: 'Rahayudi Hidayat', perawat4: 'Didit Dwi M', perawat5: '' },
    'Pokja 2': { perawat1: 'Wredhani Mei Anna', perawat2: 'Sundari', perawat3: 'Andra Wijaya D', perawat4: 'Dwi Jonarko', perawat5: '' },
    'Pokja 3': { perawat1: 'Indah Novianti H', perawat2: 'Susanto', perawat3: 'Subaedi', perawat4: 'Agung Apriliyanto', perawat5: '' },
    'Pokja 4': { perawat1: 'Wahdani Arifani', perawat2: 'Vaevi Nur Cahya Widiana', perawat3: 'Anesta Roby', perawat4: 'Arif Budi Kurniawan', perawat5: '' },
    'Pokja 5': { perawat1: 'Moh. Zainor Roziqin', perawat2: 'Mustofa Al Idrus', perawat3: 'Yolanda Dwi Anggraini', perawat4: 'Agung Prasetyo', perawat5: '' },
    'Pokja 6': { perawat1: 'Conie Adila', perawat2: 'Imanda Dwi Sovianto', perawat3: 'Fhyzam Qotada', perawat4: 'Deskita Prastiwi', perawat5: '' },
    'Pokja 7': { perawat1: 'Nabila Khoirotul Ummah', perawat2: 'Muhammad Aditya Nurul H', perawat3: 'Meilan Saparingga', perawat4: '', perawat5: '' },
  },
  anesthetistsByRoom: {
    'OK 1': 'Asmono',
    'OK 2': 'Yudi Danuratno',
    'OK 3': 'Ubah Suwasono Basuki',
    'OK 4': 'Febby Dwi Erryono',
    'OK 5': 'Retno Rizkiyah',
    'OK 6': 'M. Naufal Zaki',
    'OK 7': 'Vina Rizkyawan',
    'PACU': 'Yustian Damayana',
  },
  onCall: {
    surgeon: 'dr. Wahyu Prabowo, Sp. B',
    anesthesiologist: 'dr. Dian I. S., Sp. An-TI, Subsp.TI (K)',
    anesthetist: 'Rifki Rafif Ddhaifullah',
    nurse1: 'Edhi Purwanto',
    nurse2: 'Susanto',
    nurse3: 'Agung Prasetyo',
  },
  shiftSore: ['Arif Wijaya'],
  leaves: [
    { id: 'lv-1', name: 'Meilan Saparingga', reason: 'Cuti Tahunan' },
  ],
});

const createInitialOperations = (todayISO) => [
  {
    id: 'op-1',
    patientName: 'Slamet Riyadi',
    age: '58',
    rm: '42.18.92',
    originUnit: 'Rengganis Atas',
    diagnosis: 'BPH + Retensi Urin',
    procedure: 'TURP',
    room: 'OK 1',
    date: todayISO,
    startTime: '08:00',
    endTime: '10:00',
    surgeon: 'dr. Ali Ridho Al Haddar, Sp. U',
    anesthesiologist: 'dr. Dian I. S., Sp. An-TI, Subsp.TI (K)',
    anesthetist: 'Asmono',
    pokja: 'Pokja 1',
    priority: 'Elektif',
    status: 'Selesai',
    equipment: ['Endoskopi / URS'],
    preOp: createDefaultPreOp(true),
    delayReason: '',
    notes: 'Irigasi kontinyu pasca tindakan',
  },
  {
    id: 'op-2',
    patientName: 'Siti Aminah',
    age: '32',
    rm: '44.09.15',
    originUnit: 'VK',
    diagnosis: 'G2P1A0 BSC + KPD',
    procedure: 'Sectio Caesarea (SC)',
    room: 'OK 2',
    date: todayISO,
    startTime: '09:30',
    endTime: '11:30',
    surgeon: 'dr. Diantri Nari Ratih, Sp. OG',
    anesthesiologist: 'dr. Anditya W., Sp. An',
    anesthetist: 'Yudi Danuratno',
    pokja: 'Pokja 2',
    priority: 'Elektif',
    status: 'Berjalan',
    equipment: [],
    preOp: createDefaultPreOp(true),
    delayReason: '',
    notes: 'Siapkan infant warmer',
  },
  {
    id: 'op-3',
    patientName: 'Budi Santoso',
    age: '41',
    rm: '45.12.08',
    originUnit: 'Anggrek',
    diagnosis: 'Fraktur Femur Dextra',
    procedure: 'ORIF Femur',
    room: 'OK 3',
    date: todayISO,
    startTime: '10:00',
    endTime: '12:30',
    surgeon: 'dr. Kadek Seta Prawira. Sp. O.T',
    anesthesiologist: 'dr. Arinald F. M., Sp.An, M.Ked.Klin',
    anesthetist: 'Ubah Suwasono Basuki',
    pokja: 'Pokja 3',
    priority: 'Elektif',
    status: 'Berjalan',
    equipment: ['C-Arm', 'Set Implan Khusus'],
    preOp: createDefaultPreOp(true),
    delayReason: '',
    notes: 'PRC 2 kolf standby di BDRS',
  },
  {
    id: 'op-4',
    patientName: 'Hendra Wijaya',
    age: '52',
    rm: '46.77.31',
    originUnit: 'IGD',
    diagnosis: 'EDH Temporoparietal',
    procedure: 'Kraniotomi Evakuasi',
    room: 'OK 4',
    date: todayISO,
    startTime: '13:00',
    endTime: '16:00',
    surgeon: 'dr. Achmad Kurniawan., Sp. BS. M. Ked. Klin., FINPS',
    anesthesiologist: 'dr. Dian I. S., Sp. An-TI, Subsp.TI (K)',
    anesthetist: 'Febby Dwi Erryono',
    pokja: 'Pokja 4',
    priority: 'Cito',
    status: 'Diterima',
    equipment: ['Mikroskop'],
    preOp: { puasa: true, consent: true, lab: true, anestesi: true, marking: false },
    delayReason: '',
    notes: 'Booking tempat tidur ICU post op',
  },
  {
    id: 'op-5',
    patientName: 'Kartini',
    age: '67',
    rm: '39.44.10',
    originUnit: 'Dahlia',
    diagnosis: 'Katarak Senilis Matur OD',
    procedure: 'Fakoemulsifikasi + IOL',
    room: 'OK 5',
    date: todayISO,
    startTime: '08:30',
    endTime: '09:30',
    surgeon: 'dr. Marzuki, Sp. M',
    anesthesiologist: 'dr. Anditya W., Sp. An',
    anesthetist: 'Retno Rizkiyah',
    pokja: 'Pokja 5',
    priority: 'Elektif',
    status: 'Ditunda',
    equipment: ['Mikroskop'],
    preOp: { puasa: true, consent: true, lab: true, anestesi: false, marking: true },
    delayReason: 'Kondisi klinis / tensi pasien tinggi',
    notes: 'TD 185/100 mmHg saat di ruang terima',
  },
  {
    id: 'op-6',
    patientName: 'Rudi Hermawan',
    age: '49',
    rm: '47.21.55',
    originUnit: 'Rengganis Bawah',
    diagnosis: 'Kolelitiasis Simptomatik',
    procedure: 'Laparoskopi Kolesistektomi',
    room: 'OK 6',
    date: todayISO,
    startTime: '11:00',
    endTime: '13:00',
    surgeon: 'dr. M. Syahroni. F., Sp. B-KBD',
    anesthesiologist: 'dr. Arinald F. M., Sp.An, M.Ked.Klin',
    anesthetist: 'M. Naufal Zaki',
    pokja: 'Pokja 6',
    priority: 'Elektif',
    status: 'Diterima',
    equipment: ['Laparoskopi'],
    preOp: createDefaultPreOp(true),
    delayReason: '',
    notes: '',
  },
  {
    id: 'op-7',
    patientName: 'Dewi Lestari',
    age: '29',
    rm: '48.03.64',
    originUnit: 'IGD',
    diagnosis: 'Apendisitis Akut Perforasi',
    procedure: 'Laparotomi Apendektomi',
    room: '',
    date: todayISO,
    startTime: '14:00',
    endTime: '16:00',
    surgeon: 'dr. Wahyu Prabowo, Sp. B',
    anesthesiologist: '',
    anesthetist: '',
    pokja: '',
    priority: 'Cito',
    status: 'Menunggu ACC',
    equipment: [],
    preOp: { puasa: true, consent: true, lab: true, anestesi: false, marking: false },
    delayReason: '',
    notes: 'Pendaftaran Cito dari IGD, pasien sudah terpasang infus',
  },
];

// ============================================================================
// SISTEM AUDIO & NOTIFIKASI PENDAFTARAN OPERASI (ELEKTIF & CITO)
// ============================================================================

const ELECTIVE_TONES = [
  { id: 'bell', label: 'Bel RS Nyaring (Ding-Dong 2x)' },
  { id: 'chime', label: 'Chime Jelas (4 Nada Naik)' },
  { id: 'beep', label: 'Beep Monitor Tegas (3x)' },
];

const CITO_TONES = [
  { id: 'alarm', label: 'Alarm Emergensi Hi-Lo (2x)' },
  { id: 'rapid', label: 'Bel Darurat Cepat (6 Ketukan)' },
  { id: 'siren', label: 'Sirine Sweep Cito' },
];

const DEFAULT_NOTIF_SOUND = {
  enabled: true,
  volume: 'loud', // 'normal' | 'loud' | 'max'
  electiveTone: 'bell',
  citoTone: 'alarm',
  voiceAnnounce: true,
  repeatDurationSec: 30, // 0 = sekali, 15 / 30 / 60 detik berulang
};

let sharedAudioCtx = null;
let alarmRepeatIntervalId = null;
let alarmStopTimeoutId = null;
let voiceDelayTimeoutId = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
};

const stopRepeatingRegistrationAlert = () => {
  if (alarmRepeatIntervalId) {
    clearInterval(alarmRepeatIntervalId);
    alarmRepeatIntervalId = null;
  }
  if (alarmStopTimeoutId) {
    clearTimeout(alarmStopTimeoutId);
    alarmStopTimeoutId = null;
  }
  if (voiceDelayTimeoutId) {
    clearTimeout(voiceDelayTimeoutId);
    voiceDelayTimeoutId = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan jika speechSynthesis tidak tersedia
    }
  }
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(0);
    } catch {
      // Abaikan jika getar tidak didukung
    }
  }
};

const startRepeatingRegistrationAlert = (op, cfg = DEFAULT_NOTIF_SOUND, onFinish) => {
  stopRepeatingRegistrationAlert();
  if (!cfg?.enabled) {
    if (typeof onFinish === 'function') onFinish();
    return;
  }

  const priority = op?.priority || 'Elektif';
  const durationSec = Math.max(0, Number(cfg?.repeatDurationSec ?? 30));

  const playCycle = (withVoice = false) => {
    playRegistrationSound(priority, cfg);
    if (withVoice) {
      announceRegistrationVoice(op, cfg);
    }
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(priority === 'Cito' ? [350, 120, 350, 120, 500] : [200, 100, 200]);
      } catch {
        // Abaikan jika perangkat tidak mendukung getar
      }
    }
  };

  playCycle(true);

  if (durationSec <= 0) {
    alarmStopTimeoutId = setTimeout(() => {
      alarmStopTimeoutId = null;
      if (typeof onFinish === 'function') onFinish();
    }, 3500);
    return;
  }

  let tick = 0;
  alarmRepeatIntervalId = setInterval(() => {
    tick += 1;
    playCycle(tick % 2 === 0);
  }, 3800);

  alarmStopTimeoutId = setTimeout(() => {
    stopRepeatingRegistrationAlert();
    if (typeof onFinish === 'function') onFinish();
  }, durationSec * 1000);
};

const unlockAudioContext = () => {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Abaikan jika browser belum mengizinkan audio
  }
};

const playRegistrationSound = async (priority = 'Elektif', cfg = DEFAULT_NOTIF_SOUND) => {
  if (!cfg?.enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const volLevel = cfg.volume === 'max' ? 1.0 : cfg.volume === 'normal' ? 0.5 : 0.8;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.setValueAtTime(volLevel, ctx.currentTime);
    master.connect(compressor);

    const scheduleNote = (freq, startOffset, duration, type = 'triangle', peak = 0.7) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = ctx.currentTime + startOffset;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    };

    if (priority === 'Cito') {
      const tone = cfg.citoTone || 'alarm';
      if (tone === 'rapid') {
        for (let i = 0; i < 6; i += 1) {
          scheduleNote(i % 2 === 0 ? 1180 : 940, i * 0.14, 0.11, 'square', 0.55);
        }
      } else if (tone === 'siren') {
        for (let i = 0; i < 2; i += 1) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t0 = ctx.currentTime + i * 0.65;
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(680, t0);
          osc.frequency.linearRampToValueAtTime(1320, t0 + 0.3);
          osc.frequency.linearRampToValueAtTime(680, t0 + 0.6);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.45, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.6);
          osc.connect(gain);
          gain.connect(master);
          osc.start(t0);
          osc.stop(t0 + 0.62);
        }
      } else {
        // Alarm Emergensi Hi-Lo (2x)
        const pattern = [980, 740, 980, 740];
        pattern.forEach((f, idx) => {
          scheduleNote(f, idx * 0.24, 0.21, 'sawtooth', 0.45);
        });
      }
    } else {
      const tone = cfg.electiveTone || 'bell';
      if (tone === 'chime') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          scheduleNote(f, idx * 0.14, 0.28, 'triangle', 0.65);
        });
      } else if (tone === 'beep') {
        [0, 0.22, 0.44].forEach((offset) => {
          scheduleNote(1000, offset, 0.14, 'sine', 0.65);
        });
      } else {
        // Bel RS Nyaring (Ding-Dong 2x)
        scheduleNote(880, 0, 0.24, 'triangle', 0.7);
        scheduleNote(659.25, 0.22, 0.34, 'triangle', 0.7);
        scheduleNote(880, 0.62, 0.24, 'triangle', 0.7);
        scheduleNote(659.25, 0.84, 0.38, 'triangle', 0.7);
      }
    }
  } catch {
    // Abaikan jika audio diblokir oleh kebijakan browser
  }
};

const announceRegistrationVoice = (op, cfg = DEFAULT_NOTIF_SOUND) => {
  if (!cfg?.enabled || !cfg?.voiceAnnounce) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const isCito = op?.priority === 'Cito';
    const unit = op?.originUnit || 'ruangan';
    const patient = op?.patientName || 'pasien baru';
    const diag = op?.diagnosis ? `, diagnosa ${op.diagnosis}` : '';
    const surgeon = op?.surgeon ? `, dokter bedah ${op.surgeon}` : '';
    const text = isCito
      ? `Perhatian! Pendaftaran operasi cito baru dari ${unit}, pasien ${patient}${diag}${surgeon}.`
      : `Pendaftaran operasi elektif baru dari ${unit}, pasien ${patient}${diag}${surgeon}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = isCito ? 1.05 : 1.0;
    utter.volume = cfg.volume === 'normal' ? 0.7 : 1.0;
    if (voiceDelayTimeoutId) clearTimeout(voiceDelayTimeoutId);
    voiceDelayTimeoutId = setTimeout(() => {
      voiceDelayTimeoutId = null;
      try {
        window.speechSynthesis.speak(utter);
      } catch {
        // Abaikan error speechSynthesis
      }
    }, isCito ? 950 : 1150);
  } catch {
    // Abaikan jika TTS tidak didukung perangkat
  }
};

// Tampilkan notifikasi sistem HP + getar (berfungsi saat aplikasi terbuka / di-minimize)
const showLocalSystemNotification = async (op) => {
  if (typeof window === 'undefined') return;
  const isCito = op?.priority === 'Cito';
  if (navigator.vibrate) {
    try {
      navigator.vibrate(isCito ? [350, 120, 350, 120, 500] : [200, 100, 200]);
    } catch {
      // Abaikan jika perangkat tidak mendukung getar
    }
  }
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const title = isCito
    ? `🚨 CITO BARU · ${op?.originUnit || 'Ruangan'}`
    : `🔔 Daftar Operasi Baru · ${op?.originUnit || 'Ruangan'}`;
  const body = `Ruang: ${op?.originUnit || '-'} | Pasien: ${op?.patientName || 'Pasien baru'} | Dx: ${op?.diagnosis || '-'} | Dr. Bedah: ${op?.surgeon || '-'}`;
  const options = {
    body,
    icon: '/icon.png',
    badge: '/icon.png',
    tag: op?.id || `siap-ok-${Date.now()}`,
    renotify: true,
    requireInteraction: isCito,
    vibrate: isCito ? [350, 120, 350, 120, 500] : [200, 100, 200],
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg?.showNotification) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    // Abaikan jika browser membatasi notifikasi lokal
  }
};

// ============================================================================
// KOMPONEN LOGO VEKTOR SIAP-OK / LOGO RSUD
// ============================================================================

function SiapOkLogo({ customLogo, size = 'md' }) {
  const dim =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  if (customLogo) {
    return (
      <div className={`${dim} rounded-xl bg-white p-1 flex items-center justify-center shadow-sm overflow-hidden shrink-0`}>
        <img src={customLogo} alt="Logo RSUD" className="w-full h-full object-contain" />
      </div>
    );
  }
  return (
    <div className={`${dim} rounded-xl bg-gradient-to-br from-teal-500 to-emerald-700 flex items-center justify-center shadow-md shrink-0`}>
      <svg viewBox="0 0 48 48" className="w-3/4 h-3/4" fill="none">
        <path
          d="M24 4L8 10.5V22.5C8 32.8 14.8 41.2 24 44C33.2 41.2 40 32.8 40 22.5V10.5L24 4Z"
          fill="rgba(255,255,255,0.16)"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M15 24.5H19.5L22.5 18L26 30L28.8 24.5H33.5"
          stroke="#A7F3D0"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// ============================================================================
// KOMPONEN UTAMA APLIKASI
// ============================================================================

export default function App() {
  const [todayISO, setTodayISO] = useState(() => formatDateISO(new Date()));
  const [nowClock, setNowClock] = useState(() => new Date());

  // Perbarui jam & tanggal otomatis (berganti otomatis saat melewati tengah malam)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setNowClock(now);
      const iso = formatDateISO(now);
      setTodayISO((prev) => (prev !== iso ? iso : prev));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // State Autentikasi & Status Koneksi Cloud Firestore
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState('connecting'); // 'connecting' | 'online' | 'error'
  const [cloudErrorMsg, setCloudErrorMsg] = useState('');
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // State Data Utama (Tersinkron Real-Time dengan Firestore)
  const [hospitalName, setHospitalName] = useState('RSUD DR H KOESNADI BONDOWOSO');
  const [hospitalAddress, setHospitalAddress] = useState(
    'Jl. Piere Tendean No. 1, Bondowoso, Jawa Timur — Telp: (0332) 421974'
  );
  const [customLogo, setCustomLogo] = useState('');
  const [adminPin, setAdminPin] = useState('1234');
  const [units, setUnits] = useState(INITIAL_UNITS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [operations, setOperations] = useState(() =>
    createInitialOperations(formatDateISO(new Date()))
  );
  const [maintenanceRooms, setMaintenanceRooms] = useState({});
  const [teamConfigs, setTeamConfigs] = useState(() => ({
    [formatDateISO(new Date())]: createDefaultTeamConfig(),
  }));

  // Referensi dokumen & koleksi Firestore (Strict Path: /artifacts/{appId}/public/data/...)
  const settingsDocRef = useMemo(
    () => doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'main'),
    []
  );
  const operationsColRef = useMemo(
    () => collection(db, 'artifacts', appId, 'public', 'data', 'operations'),
    []
  );
  const pushTokensColRef = useMemo(
    () => collection(db, 'artifacts', appId, 'public', 'data', 'push_tokens'),
    []
  );

  // State Push Notification HP (FCM Background & Notifikasi Sistem)
  const [pushPermission, setPushPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [pushToken, setPushToken] = useState(() => {
    try {
      return localStorage.getItem('siap_ok_fcm_token_v1') || '';
    } catch {
      return '';
    }
  });
  const [pushLoading, setPushLoading] = useState(false);
  const [pushError, setPushError] = useState('');

  // 1. Inisialisasi Autentikasi Firebase terlebih dahulu (RULE 3)
  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Firebase Auth fallback (Test Mode):', err?.code || err?.message);
        if (active) {
          // Tetap lanjutkan jika Firestore dalam Test Mode tanpa Anonymous Auth aktif
          setFirebaseUser({ uid: 'test-mode-guest', isGuest: true });
        }
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u && active) {
        setFirebaseUser(u);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Pengaturan Suara Notifikasi Pendaftaran (Elektif & Cito) per perangkat
  const [notifSound, setNotifSound] = useState(() => {
    try {
      const saved = localStorage.getItem('siap_ok_notif_sound_v1');
      if (saved) return { ...DEFAULT_NOTIF_SOUND, ...JSON.parse(saved) };
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return DEFAULT_NOTIF_SOUND;
  });
  const [incomingRegAlert, setIncomingRegAlert] = useState(null);
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const incomingAlertTimerRef = useRef(null);
  const currentUserRef = useRef(null);
  const tvModeRef = useRef(null);
  const notifSoundRef = useRef(notifSound);

  useEffect(() => {
    notifSoundRef.current = notifSound;
    try {
      localStorage.setItem('siap_ok_notif_sound_v1', JSON.stringify(notifSound));
    } catch {
      // Abaikan error penyimpanan lokal
    }
  }, [notifSound]);

  // Buka kunci AudioContext saat interaksi pertama pengguna
  useEffect(() => {
    const unlock = () => unlockAudioContext();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      stopRepeatingRegistrationAlert();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (incomingAlertTimerRef.current) clearTimeout(incomingAlertTimerRef.current);
    };
  }, []);

  // 2. Langganan Real-Time Firestore untuk Pengaturan & Jadwal Operasi
  useEffect(() => {
    if (!firebaseUser) return;

    let seededOnce = false;
    let initialOpsLoaded = false;
    const seenPendingIds = new Set();

    const unsubSettings = onSnapshot(
      settingsDocRef,
      async (snap) => {
        setCloudStatus('online');
        setCloudErrorMsg('');
        if (snap.exists()) {
          const d = snap.data();
          if (typeof d.hospitalName === 'string') {
            setHospitalName(d.hospitalName);
            setHospitalNameInput(d.hospitalName);
          }
          if (typeof d.hospitalAddress === 'string') {
            setHospitalAddress(d.hospitalAddress);
            setHospitalAddressInput(d.hospitalAddress);
          }
          if (typeof d.customLogo === 'string') setCustomLogo(d.customLogo);
          if (typeof d.adminPin === 'string') {
            setAdminPin(d.adminPin);
            setAdminPinInput(d.adminPin);
          }
          if (Array.isArray(d.units) && d.units.length > 0) setUnits(d.units);
          if (d.staff && typeof d.staff === 'object') {
            setStaff({
              surgeons: Array.isArray(d.staff.surgeons) ? d.staff.surgeons : INITIAL_STAFF.surgeons,
              anesthesiologists: Array.isArray(d.staff.anesthesiologists)
                ? d.staff.anesthesiologists
                : INITIAL_STAFF.anesthesiologists,
              anesthetists: Array.isArray(d.staff.anesthetists)
                ? d.staff.anesthetists
                : INITIAL_STAFF.anesthetists,
              nurses: Array.isArray(d.staff.nurses) ? d.staff.nurses : INITIAL_STAFF.nurses,
            });
          }
          if (d.maintenanceRooms && typeof d.maintenanceRooms === 'object') {
            setMaintenanceRooms(d.maintenanceRooms);
          }
          if (d.teamConfigs && typeof d.teamConfigs === 'object') {
            setTeamConfigs(d.teamConfigs);
          }
          if (typeof d.headIbsName === 'string') setHeadIbsName(d.headIbsName);
          if (typeof d.headRoomIbsName === 'string') setHeadRoomIbsName(d.headRoomIbsName);
          setSettingsLoaded(true);
        } else if (!seededOnce) {
          // Inisialisasi database cloud pertama kali dengan data awal SIAP-OK
          seededOnce = true;
          const initDate = formatDateISO(new Date());
          const defaultTeam = { [initDate]: createDefaultTeamConfig() };
          try {
            await setDoc(settingsDocRef, {
              hospitalName: 'RSUD DR H KOESNADI BONDOWOSO',
              hospitalAddress: 'Jl. Piere Tendean No. 1, Bondowoso, Jawa Timur — Telp: (0332) 421974',
              customLogo: '',
              adminPin: '1234',
              units: INITIAL_UNITS,
              staff: INITIAL_STAFF,
              maintenanceRooms: {},
              teamConfigs: defaultTeam,
              initialized: true,
            });
            const seedOps = createInitialOperations(initDate);
            await Promise.all(
              seedOps.map((op) =>
                setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'operations', op.id), op)
              )
            );
            setSettingsLoaded(true);
          } catch (seedErr) {
            console.error('Gagal inisialisasi awal Firestore:', seedErr);
          }
        }
      },
      (err) => {
        console.error('Firestore settings listener error:', err);
        setCloudStatus('error');
        setCloudErrorMsg(err?.code || 'Gagal terhubung ke Firestore');
      }
    );

    const unsubOps = onSnapshot(
      operationsColRef,
      (querySnap) => {
        setCloudStatus('online');
        const list = [];
        querySnap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        setOperations(list);

        const pendingList = list.filter((o) => o.status === 'Menunggu ACC');
        if (!initialOpsLoaded) {
          pendingList.forEach((o) => seenPendingIds.add(o.id));
          initialOpsLoaded = true;
          return;
        }

        const newlyArrived = pendingList.filter((o) => !seenPendingIds.has(o.id));
        pendingList.forEach((o) => seenPendingIds.add(o.id));

        if (newlyArrived.length > 0) {
          const shouldAlert =
            currentUserRef.current?.role === 'admin' || tvModeRef.current === 'internal';
          if (shouldAlert) {
            const topOp = newlyArrived.find((o) => o.priority === 'Cito') || newlyArrived[0];
            const cfg = notifSoundRef.current;
            if (cfg?.enabled) {
              setIsAlarmRinging(true);
              startRepeatingRegistrationAlert(topOp, cfg, () => setIsAlarmRinging(false));
            }
            showLocalSystemNotification(topOp);
            setIncomingRegAlert({
              op: topOp,
              count: newlyArrived.length,
              receivedAt: new Date().toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            });
            const bannerDurationMs = Math.max(30000, Number(cfg?.repeatDurationSec ?? 30) * 1000);
            if (incomingAlertTimerRef.current) clearTimeout(incomingAlertTimerRef.current);
            incomingAlertTimerRef.current = setTimeout(() => {
              setIncomingRegAlert(null);
            }, bannerDurationMs);
            showToast(
              topOp.priority === 'Cito'
                ? `CITO BARU · ${topOp.originUnit || 'Ruangan'} · ${topOp.patientName} · Dx: ${topOp.diagnosis || '-'} · ${topOp.surgeon || '-'}`
                : `Daftar Baru · ${topOp.originUnit || 'Ruangan'} · ${topOp.patientName} · Dx: ${topOp.diagnosis || '-'} · ${topOp.surgeon || '-'}`,
              topOp.priority === 'Cito' ? 'error' : 'success'
            );
          }
        }
      },
      (err) => {
        console.error('Firestore operations listener error:', err);
        setCloudStatus('error');
        setCloudErrorMsg(err?.code || 'Gagal memuat jadwal dari cloud');
      }
    );

    return () => {
      unsubSettings();
      unsubOps();
    };
  }, [firebaseUser, settingsDocRef, operationsColRef]);

  // Helper sinkronisasi tulis ke Cloud Firestore
  const saveSettingsToCloud = async (partial) => {
    if (!firebaseUser) return;
    try {
      await setDoc(settingsDocRef, partial, { merge: true });
    } catch (err) {
      console.error('Gagal menyimpan pengaturan ke cloud:', err);
      showToast('Gagal menyinkronkan pengaturan ke server', 'error');
    }
  };

  const upsertOperationToCloud = async (opObj) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'operations', opObj.id);
      await setDoc(ref, opObj);
    } catch (err) {
      console.error('Gagal menyimpan jadwal ke cloud:', err);
      showToast('Gagal menyinkronkan jadwal ke server', 'error');
    }
  };

  const updateOperationFieldsCloud = async (opId, fields) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'operations', opId);
      await updateDoc(ref, fields);
    } catch (err) {
      console.error('Gagal memperbarui status di cloud:', err);
      showToast('Gagal memperbarui data ke server', 'error');
    }
  };

  const deleteOperationFromCloud = async (opId) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'operations', opId);
      await deleteDoc(ref);
    } catch (err) {
      console.error('Gagal menghapus jadwal di cloud:', err);
      showToast('Gagal menghapus jadwal dari server', 'error');
    }
  };

  // Daftarkan perangkat Admin OK untuk menerima Push Notification FCM (walau aplikasi ditutup)
  const handleEnablePushNotifications = async () => {
    setPushError('');
    if (typeof window === 'undefined' || !('Notification' in window)) {
      const msg = 'Browser ini belum mendukung notifikasi HP. Buka lewat Google Chrome (Android) atau Safari Layar Utama (iPhone).';
      setPushError(msg);
      showToast(msg, 'error');
      return;
    }
    if (!window.isSecureContext) {
      const msg = 'Notifikasi HP hanya bisa aktif pada alamat HTTPS (siap-ok-ibs.vercel.app).';
      setPushError(msg);
      showToast(msg, 'error');
      return;
    }
    setPushLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPushPermission(perm);
      if (perm !== 'granted') {
        const msg = 'Izin notifikasi ditolak. Buka ikon gembok di bilah alamat Chrome → Izin → Aktifkan Notifikasi.';
        setPushError(msg);
        showToast('Izin notifikasi ditolak', 'error');
        setPushLoading(false);
        return;
      }

      if (!FCM_VAPID_KEY) {
        showToast('Notifikasi HP lokal & getar aktif! (Isi FCM_VAPID_KEY untuk mode aplikasi tertutup)');
        setPushLoading(false);
        return;
      }

      const supported = await isMessagingSupported().catch(() => false);
      if (!supported || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        const msg = 'Mode browser ini (misal browser bawaan WA / Incognito) belum mendukung Push latar belakang. Buka langsung di Chrome.';
        setPushError(msg);
        showToast('Notifikasi lokal aktif, tapi FCM latar belakang tidak didukung browser ini', 'error');
        setPushLoading(false);
        return;
      }

      // Pastikan Service Worker /sw.js terdaftar DAN benar-benar aktif sebelum meminta token FCM
      await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      const swReg = await navigator.serviceWorker.ready;

      const messaging = getMessaging(firebaseApp);
      let token = '';
      try {
        token = await getToken(messaging, {
          vapidKey: FCM_VAPID_KEY,
          serviceWorkerRegistration: swReg,
        });
      } catch (firstErr) {
        // Jika ada langganan push lama yang bentrok, bersihkan lalu coba ulang sekali
        const existingSub = await swReg.pushManager.getSubscription().catch(() => null);
        if (existingSub) {
          await existingSub.unsubscribe().catch(() => {});
          token = await getToken(messaging, {
            vapidKey: FCM_VAPID_KEY,
            serviceWorkerRegistration: swReg,
          });
        } else {
          throw firstErr;
        }
      }

      if (token && firebaseUser) {
        setPushToken(token);
        try {
          localStorage.setItem('siap_ok_fcm_token_v1', token);
        } catch {
          // Abaikan error penyimpanan lokal
        }
        setPushError('');
        const tokenId = token.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'push_tokens', tokenId), {
          token,
          role: 'admin',
          userAgent: navigator.userAgent.slice(0, 120),
          updatedAt: new Date().toISOString(),
        });
        showToast('Push Notifikasi HP (Mode Latar Belakang) berhasil diaktifkan!');
      } else {
        const msg = 'Izin aktif, namun token FCM belum didapat. Coba tutup lalu buka ulang aplikasi.';
        setPushError(msg);
        showToast(msg, 'error');
      }
    } catch (err) {
      console.error('Enable push error:', err);
      const errName = err?.name || '';
      const errMsg = err?.message || String(err?.code || 'Unknown error');
      const isPushServiceErr =
        err?.code === 20 || errName === 'AbortError' || /push service/i.test(errMsg);
      const msg = isPushServiceErr
        ? `Gagal terhubung ke layanan Push Google (${errName || 'AbortError'}: ${errMsg}). Pastikan pakai Google Chrome (bukan Brave/Mi Browser), matikan VPN/Private DNS/AdBlocker, lalu coba lagi.`
        : `Gagal mengaktifkan push (${errName ? `${errName}: ` : ''}${errMsg}).`;
      setPushError(msg);
      showToast(`Gagal mengaktifkan push: ${errMsg}`, 'error');
    } finally {
      setPushLoading(false);
    }
  };

  // Kirim notifikasi Push FCM ke seluruh HP Admin OK yang terdaftar
  const sendPushToAdmins = async (op) => {
    try {
      const snap = await getDocs(pushTokensColRef);
      const tokens = [];
      const tokenDocMap = {};
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d?.token) {
          tokens.push(d.token);
          tokenDocMap[d.token] = docSnap.id;
        }
      });
      if (tokens.length === 0) return;

      const res = await fetch('/api/send-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens,
          priority: op?.priority || 'Elektif',
          patientName: op?.patientName || '',
          originUnit: op?.originUnit || '',
          diagnosis: op?.diagnosis || '',
          surgeon: op?.surgeon || '',
          procedure: op?.procedure || '',
          opId: op?.id || '',
        }),
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (Array.isArray(data?.invalidTokens) && data.invalidTokens.length > 0) {
          await Promise.all(
            data.invalidTokens
              .map((t) => tokenDocMap[t])
              .filter(Boolean)
              .map((docId) =>
                deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'push_tokens', docId)).catch(
                  () => {}
                )
              )
          );
        }
      }
    } catch (err) {
      console.warn('sendPushToAdmins skipped:', err?.message || err);
    }
  };

  // Dengarkan pesan FCM saat aplikasi sedang terbuka (foreground)
  useEffect(() => {
    let unsub = null;
    isMessagingSupported()
      .then((supported) => {
        if (!supported) return;
        const messaging = getMessaging(firebaseApp);
        unsub = onMessage(messaging, (payload) => {
          // Saat tab sedang aktif di layar, listener Firestore (onSnapshot) sudah membunyikan alarm & notifikasi
          if (typeof document !== 'undefined' && document.visibilityState === 'visible') return;
          const data = payload?.data || payload?.notification || {};
          if (currentUserRef.current?.role === 'admin') {
            showLocalSystemNotification({
              id: data.opId || `fcm-${Date.now()}`,
              priority: data.priority || 'Elektif',
              originUnit: data.originUnit || 'Ruangan',
              patientName: data.patientName || 'Pasien baru',
              diagnosis: data.diagnosis || '-',
              surgeon: data.surgeon || '-',
              procedure: data.procedure || 'Tindakan operasi',
            });
          }
        });
      })
      .catch(() => {});
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Auth & Navigasi (Sesi tersimpan otomatis di perangkat agar tidak auto logout)
  const SESSION_STORAGE_KEY = 'siap_ok_session_v1';
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === 'admin' || parsed.role === 'unit') && parsed.name) {
        return parsed;
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return null;
  }); // { role: 'admin'|'unit', name, unitId?, pinSnapshot? }
  const [loginMode, setLoginMode] = useState('admin'); // 'admin' | 'unit'
  const [loginUnitId, setLoginUnitId] = useState(units[0]?.id || 'unit-1');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.role === 'unit') return 'unit_antrean';
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return 'beranda';
  });
  const [tvMode, setTvMode] = useState(null); // null | 'internal' | 'waiting'
  const [tvAutoScroll, setTvAutoScroll] = useState(true);
  const tvScrollRef = useRef(null);
  const tvPauseHoverRef = useRef(false);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    tvModeRef.current = tvMode;
  }, [tvMode]);

  // Validasi otomatis sesi tersimpan jika PIN diubah atau akun ruangan dinonaktifkan
  useEffect(() => {
    if (!settingsLoaded || !currentUser) return;

    if (currentUser.role === 'admin') {
      if (currentUser.pinSnapshot && String(adminPin).trim() !== currentUser.pinSnapshot) {
        try {
          localStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
          // Abaikan error penyimpanan lokal
        }
        setCurrentUser(null);
        setTvMode(null);
        showToast('PIN Admin OK telah diubah, silakan login ulang', 'error');
      }
      return;
    }

    const matchedUnit =
      units.find((u) => u.id === currentUser.unitId) ||
      units.find((u) => u.name === currentUser.name);

    if (
      !matchedUnit ||
      !matchedUnit.active ||
      (currentUser.pinSnapshot && String(matchedUnit.pin).trim() !== currentUser.pinSnapshot)
    ) {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // Abaikan error penyimpanan lokal
      }
      setCurrentUser(null);
      setTvMode(null);
      showToast('Sesi ruangan berakhir karena PIN berubah atau akun dinonaktifkan', 'error');
      return;
    }

    if (matchedUnit.name !== currentUser.name) {
      const updatedUser = { ...currentUser, name: matchedUnit.name };
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedUser));
      } catch {
        // Abaikan error penyimpanan lokal
      }
    }
  }, [settingsLoaded, currentUser, adminPin, units]);

  const handleStopAlarmSound = () => {
    stopRepeatingRegistrationAlert();
    setIsAlarmRinging(false);
  };

  const handleToggleNotifSound = () => {
    unlockAudioContext();
    setNotifSound((prev) => {
      const nextEnabled = !prev.enabled;
      if (!nextEnabled) {
        stopRepeatingRegistrationAlert();
        setIsAlarmRinging(false);
      }
      showToast(
        nextEnabled ? 'Suara notifikasi pendaftaran AKTIF' : 'Suara notifikasi dibisukan'
      );
      return { ...prev, enabled: nextEnabled };
    });
  };

  const handleTestNotifAlert = (priority) => {
    unlockAudioContext();
    const sampleOp = {
      id: `test-${Date.now()}`,
      patientName: priority === 'Cito' ? 'Ny. Siti Aminah (Contoh)' : 'Tn. Budi Santoso (Contoh)',
      originUnit: priority === 'Cito' ? 'IGD' : 'Rengganis Atas',
      diagnosis: priority === 'Cito' ? 'Apendisitis Akut Perforasi' : 'Hernia Inguinalis',
      surgeon: 'dr. Wahyu Prabowo, Sp. B',
      procedure: priority === 'Cito' ? 'Laparotomi Cito' : 'Herniorafi Elektif',
      priority,
    };
    const testCfg = { ...notifSound, enabled: true };
    setIsAlarmRinging(true);
    startRepeatingRegistrationAlert(sampleOp, testCfg, () => setIsAlarmRinging(false));
    showLocalSystemNotification(sampleOp);
    showToast(
      priority === 'Cito'
        ? 'Tes Alarm Notifikasi CITO diputar'
        : 'Tes Bel Notifikasi ELEKTIF diputar',
      priority === 'Cito' ? 'error' : 'success'
    );
  };

  const handleTestServerPush = async () => {
    const sampleOp = {
      id: `test-push-${Date.now()}`,
      patientName: 'Tes Push SIAP-OK',
      originUnit: 'IGD',
      diagnosis: 'Apendisitis Akut',
      surgeon: 'dr. Wahyu Prabowo, Sp. B',
      procedure: 'Uji Coba Notifikasi Latar Belakang',
      priority: 'Cito',
    };
    showLocalSystemNotification(sampleOp);
    await sendPushToAdmins(sampleOp);
    showToast('Sinyal uji Push Notifikasi HP telah dikirim');
  };

  // Navigasi Tanggal & Sub-Tab
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [teamDate, setTeamDate] = useState(todayISO);
  const [calendarMode, setCalendarMode] = useState('harian'); // harian | mingguan | bulanan
  const [roomSubTab, setRoomSubTab] = useState('perawat'); // perawat | anestesi | master
  const [masterCat, setMasterCat] = useState('surgeons'); // surgeons | anesthesiologists | anesthetists | nurses | units

  // Laporan Bulanan
  const [reportMonth, setReportMonth] = useState(() => todayISO.slice(0, 7));
  const [reportRoom, setReportRoom] = useState('ALL');

  // Form Jadwal Operasi
  const emptyForm = useMemo(
    () => ({
      id: null,
      patientName: '',
      age: '',
      rm: '',
      originUnit: '',
      diagnosis: '',
      procedure: '',
      room: 'OK 1',
      date: todayISO,
      startTime: '08:00',
      endTime: '10:00',
      tentativeTime: false,
      surgeon: '',
      anesthesiologist: '',
      anesthetist: 'Asmono',
      pokja: '',
      priority: 'Elektif',
      status: 'Diterima',
      equipment: [],
      preOp: createDefaultPreOp(false),
      delayReason: '',
      notes: '',
    }),
    [todayISO]
  );

  const [opForm, setOpForm] = useState(emptyForm);
  const [scanningSticker, setScanningSticker] = useState(false);

  // Modal Detail, Penundaan, Master Data, & Toast
  const [selectedOp, setSelectedOp] = useState(null);
  const [confirmDeleteOpId, setConfirmDeleteOpId] = useState(null);
  const [showDelayPrompt, setShowDelayPrompt] = useState(false);
  const [delayReasonPreset, setDelayReasonPreset] = useState(DELAY_REASON_PRESETS[0]);
  const [delayReasonCustom, setDelayReasonCustom] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [pendingRestoreData, setPendingRestoreData] = useState(null);

  // Input Tabel Ijin & Master Data
  const [leaveNurse, setLeaveNurse] = useState('');
  const [leaveReason, setLeaveReason] = useState('Cuti Tahunan');
  const [masterSearch, setMasterSearch] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('');
  const [editingStaff, setEditingStaff] = useState(null);

  const [newUnitName, setNewUnitName] = useState('');
  const [newUnitPin, setNewUnitPin] = useState('0');
  const [editingUnitId, setEditingUnitId] = useState(null);
  const [adminPinInput, setAdminPinInput] = useState(adminPin);
  const [hospitalNameInput, setHospitalNameInput] = useState(hospitalName);
  const [hospitalAddressInput, setHospitalAddressInput] = useState(hospitalAddress);
  const [showDailyPrintPreview, setShowDailyPrintPreview] = useState(false);
  const [includeDelayedInPrint, setIncludeDelayedInPrint] = useState(false);
  const [showMonthlyPrintPreview, setShowMonthlyPrintPreview] = useState(false);
  const [showTeamPrintPreview, setShowTeamPrintPreview] = useState(false);
  const [teamPrintShowExtraRows, setTeamPrintShowExtraRows] = useState(false);
  const [headIbsName, setHeadIbsName] = useState('');
  const [headRoomIbsName, setHeadRoomIbsName] = useState('');

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  // Sinkronkan modal detail yang sedang terbuka dengan pembaruan Real-Time Firestore
  const liveSelectedOp = useMemo(
    () => (selectedOp ? operations.find((o) => o.id === selectedOp.id) || selectedOp : null),
    [selectedOp, operations]
  );

  // Pintasan ESC untuk keluar dari Mode TV
  useEffect(() => {
    if (!tvMode) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setTvMode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tvMode]);

  // Auto-Scroll Halus khusus Display TV Ruang Tunggu
  useEffect(() => {
    if (tvMode !== 'waiting') return;
    if (tvScrollRef.current) tvScrollRef.current.scrollTop = 0;
    if (!tvAutoScroll) return;
    let pauseTicks = 0;
    const interval = setInterval(() => {
      const el = tvScrollRef.current;
      if (!el || tvPauseHoverRef.current) return;
      if (el.scrollHeight <= el.clientHeight + 4) return;
      if (pauseTicks > 0) {
        pauseTicks -= 1;
        return;
      }
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      if (atBottom) {
        el.scrollTo({ top: 0, behavior: 'smooth' });
        pauseTicks = 55;
      } else {
        el.scrollTop += 1;
      }
    }, 45);
    return () => clearInterval(interval);
  }, [tvMode, tvAutoScroll]);

  // ============================================================================
  // DATA TURUNAN (MEMOIZED)
  // ============================================================================

  const activeSurgeons = useMemo(() => staff.surgeons.filter((s) => s.active), [staff.surgeons]);
  const activeAnesthesiologists = useMemo(
    () => staff.anesthesiologists.filter((s) => s.active),
    [staff.anesthesiologists]
  );
  const activeAnesthetists = useMemo(() => staff.anesthetists.filter((s) => s.active), [staff.anesthetists]);
  const activeNurses = useMemo(() => staff.nurses.filter((s) => s.active), [staff.nurses]);

  const currentTeamConfig = useMemo(
    () => teamConfigs[teamDate] || createDefaultTeamConfig(),
    [teamConfigs, teamDate]
  );

  const todayTeamConfig = useMemo(
    () => teamConfigs[todayISO] || createDefaultTeamConfig(),
    [teamConfigs, todayISO]
  );

  const pendingApprovals = useMemo(
    () => operations.filter((o) => o.status === 'Menunggu ACC'),
    [operations]
  );

  const todayOps = useMemo(
    () =>
      operations
        .filter((o) => o.date === todayISO && o.status !== 'Menunggu ACC')
        .sort((a, b) => opSortMinutes(a) - opSortMinutes(b)),
    [operations, todayISO]
  );

  const dayOps = useMemo(
    () =>
      operations
        .filter((o) => o.date === selectedDate && o.status !== 'Menunggu ACC')
        .sort((a, b) => opSortMinutes(a) - opSortMinutes(b)),
    [operations, selectedDate]
  );

  // Kalkulasi status kamar OK 1-7 & PACU hari ini
  const computedRooms = useMemo(() => {
    return ROOMS_META.map((rm) => {
      const roomOps = todayOps.filter((o) => o.room === rm.id && o.status !== 'Ditunda');
      const activeOp = roomOps.find((o) => o.status === 'Berjalan') || null;
      const nextOp = roomOps.find((o) => o.status === 'Diterima') || null;
      const isMaint = Boolean(maintenanceRooms[rm.id]);
      let totalMins = 0;
      roomOps.forEach((o) => {
        if (!o.tentativeTime) {
          totalMins += Math.max(0, timeToMinutes(o.endTime) - timeToMinutes(o.startTime));
        }
      });
      const status = isMaint ? 'Perawatan' : activeOp ? 'Digunakan' : 'Tersedia';
      return {
        ...rm,
        status,
        isMaint,
        activeOp,
        nextOp,
        ops: roomOps,
        totalHours: Math.round((totalMins / 60) * 10) / 10,
      };
    });
  }, [todayOps, maintenanceRooms]);

  // Deteksi bentrok jadwal (Kamar, Dokter Bedah, Dokter Anestesi, Penata Anestesi, Alat Khusus)
  const conflictMap = useMemo(() => {
    const map = {};
    const scheduled = operations.filter((o) => o.status !== 'Menunggu ACC' && o.status !== 'Ditunda');
    for (let i = 0; i < scheduled.length; i += 1) {
      for (let j = i + 1; j < scheduled.length; j += 1) {
        const a = scheduled[i];
        const b = scheduled[j];
        if (a.date !== b.date) continue;
        if (a.tentativeTime || b.tentativeTime) continue;
        if (!isTimeOverlap(a.startTime, a.endTime, b.startTime, b.endTime)) continue;
        const reasons = [];
        if (a.room && a.room === b.room) reasons.push(`Kamar ${a.room}`);
        if (a.surgeon && a.surgeon === b.surgeon) reasons.push(`Operator (${a.surgeon})`);
        if (a.anesthesiologist && a.anesthesiologist === b.anesthesiologist)
          reasons.push(`Dr. Anestesi`);
        if (a.anesthetist && a.anesthetist === b.anesthetist)
          reasons.push(`Penata Anestesi (${a.anesthetist})`);
        const sharedEquip = (a.equipment || []).filter((eq) => (b.equipment || []).includes(eq));
        if (sharedEquip.length > 0) reasons.push(`Alat: ${sharedEquip.join(', ')}`);

        if (reasons.length > 0) {
          map[a.id] = [...(map[a.id] || []), ...reasons];
          map[b.id] = [...(map[b.id] || []), ...reasons];
        }
      }
    }
    return map;
  }, [operations]);

  // Validasi form bentrok real-time saat input jadwal
  const formConflicts = useMemo(() => {
    if (!opForm.date || opForm.tentativeTime || !opForm.startTime || !opForm.endTime) return [];
    const warnings = [];
    operations.forEach((o) => {
      if (o.id === opForm.id) return;
      if (o.status === 'Menunggu ACC' || o.status === 'Ditunda') return;
      if (o.date !== opForm.date || o.tentativeTime) return;
      if (!isTimeOverlap(opForm.startTime, opForm.endTime, o.startTime, o.endTime)) return;

      if (opForm.room && o.room === opForm.room)
        warnings.push(`Kamar ${opForm.room} bentrok dengan ${o.patientName} (${o.startTime}-${o.endTime})`);
      if (opForm.surgeon && o.surgeon === opForm.surgeon)
        warnings.push(`Dokter Bedah bentrok dengan ${o.patientName} di ${o.room}`);
      if (opForm.anesthesiologist && o.anesthesiologist === opForm.anesthesiologist)
        warnings.push(`Dokter Anestesi bentrok dengan ${o.patientName} di ${o.room}`);
      if (opForm.anesthetist && o.anesthetist === opForm.anesthetist)
        warnings.push(`Penata Anestesi bentrok dengan ${o.patientName} di ${o.room}`);
      const sharedEq = (opForm.equipment || []).filter((eq) => (o.equipment || []).includes(eq));
      if (sharedEq.length > 0)
        warnings.push(`Alat ${sharedEq.join(', ')} sudah dipesan ${o.room} (${o.startTime}-${o.endTime})`);
    });
    return warnings;
  }, [opForm, operations]);

  // Validasi Papan Tim Pokja (bentrok & ijin) tanpa memblokir pilihan
  const pokjaAudit = useMemo(() => {
    const leaveMap = {};
    (currentTeamConfig.leaves || []).forEach((lv) => {
      leaveMap[lv.name] = lv.reason;
    });
    const nurseLocations = {};
    let filledSlots = 0;

    [1, 2, 3, 4, 5, 6, 7].forEach((pNum) => {
      const pName = `Pokja ${pNum}`;
      const members = currentTeamConfig.pokja?.[pName] || {};
      POKJA_ROLES.forEach((r) => {
        const name = members[r.key];
        if (name) {
          filledSlots += 1;
          if (!nurseLocations[name]) nurseLocations[name] = [];
          nurseLocations[name].push({ pokja: pName, roleKey: r.key, roleLabel: r.label });
        }
      });
    });

    const warnings = [];
    Object.entries(nurseLocations).forEach(([name, locs]) => {
      if (leaveMap[name]) {
        locs.forEach((loc) => {
          warnings.push({
            type: 'leave',
            name,
            pokja: loc.pokja,
            roleKey: loc.roleKey,
            text: `${name} — sedang ${leaveMap[name]}, masih terpasang di ${loc.pokja} · ${loc.roleLabel}`,
          });
        });
      }
      if (locs.length > 1) {
        warnings.push({
          type: 'duplicate',
          name,
          pokja: locs[locs.length - 1].pokja,
          roleKey: locs[locs.length - 1].roleKey,
          text: `${name} — bentrok terpasang di ${locs.map((l) => `${l.pokja} (${l.roleLabel})`).join(' & ')}`,
        });
      }
    });

    return { leaveMap, nurseLocations, filledSlots, warnings };
  }, [currentTeamConfig]);

  // Laporan Bulanan
  const monthlyReport = useMemo(() => {
    const filtered = operations.filter((o) => {
      if (o.status === 'Menunggu ACC') return false;
      if (!o.date?.startsWith(reportMonth)) return false;
      if (reportRoom !== 'ALL' && o.room !== reportRoom) return false;
      return true;
    });
    const total = filtered.length;
    const selesai = filtered.filter((o) => o.status === 'Selesai').length;
    const cito = filtered.filter((o) => o.priority === 'Cito').length;
    const ditunda = filtered.filter((o) => o.status === 'Ditunda').length;

    const delaySummary = {};
    const delayedList = filtered
      .filter((o) => o.status === 'Ditunda')
      .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    delayedList.forEach((o) => {
      const r = o.delayReason || 'Tidak disebutkan';
      delaySummary[r] = (delaySummary[r] || 0) + 1;
    });

    // Hitung 10 Besar Kasus per Diagnosa & per Tindakan
    const diagMap = {};
    const procMap = {};

    filtered.forEach((o) => {
      const rawDiag = (o.diagnosis || '').trim();
      if (rawDiag && rawDiag !== '-') {
        const key = rawDiag.toLowerCase();
        if (!diagMap[key]) diagMap[key] = { label: rawDiag, count: 0 };
        diagMap[key].count += 1;
      }

      const rawProc = (o.procedure || '').trim();
      if (rawProc && rawProc !== '-') {
        const key = rawProc.toLowerCase();
        if (!procMap[key]) procMap[key] = { label: rawProc, count: 0 };
        procMap[key].count += 1;
      }
    });

    const top10Diagnoses = Object.values(diagMap)
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 10)
      .map((item) => ({
        ...item,
        pct: total > 0 ? ((item.count / total) * 100).toFixed(1) : '0.0',
      }));

    const top10Procedures = Object.values(procMap)
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 10)
      .map((item) => ({
        ...item,
        pct: total > 0 ? ((item.count / total) * 100).toFixed(1) : '0.0',
      }));

    return {
      list: filtered,
      total,
      selesai,
      cito,
      ditunda,
      delayedList,
      delaySummary,
      top10Diagnoses,
      top10Procedures,
    };
  }, [operations, reportMonth, reportRoom]);

  // ============================================================================
  // HANDLERS UTAMA
  // ============================================================================

  const handleLogin = (e) => {
    e.preventDefault();
    unlockAudioContext();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setLoginError('');
    if (loginMode === 'admin') {
      if (loginPin.trim() === String(adminPin).trim()) {
        const sessionUser = {
          role: 'admin',
          name: 'Admin OK',
          pinSnapshot: String(adminPin).trim(),
        };
        setCurrentUser(sessionUser);
        try {
          localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
        } catch {
          // Abaikan error penyimpanan lokal
        }
        setActiveTab('beranda');
        setLoginPin('');
      } else {
        setLoginError('PIN Admin OK tidak sesuai.');
      }
      return;
    }

    const activeUnits = units.filter((u) => u.active);
    const chosenUnit =
      activeUnits.find((u) => u.id === loginUnitId) || activeUnits[0] || null;
    if (!chosenUnit) {
      setLoginError('Belum ada akun ruangan yang aktif.');
      return;
    }
    if (loginPin.trim() === String(chosenUnit.pin).trim()) {
      const sessionUser = {
        role: 'unit',
        name: chosenUnit.name,
        unitId: chosenUnit.id,
        pinSnapshot: String(chosenUnit.pin).trim(),
      };
      setCurrentUser(sessionUser);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
      } catch {
        // Abaikan error penyimpanan lokal
      }
      setActiveTab('unit_antrean');
      setLoginPin('');
    } else {
      setLoginError(`PIN untuk ruangan ${chosenUnit.name} tidak sesuai.`);
    }
  };

  const handleLogout = () => {
    stopRepeatingRegistrationAlert();
    setIsAlarmRinging(false);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Abaikan error penyimpanan lokal
    }
    setCurrentUser(null);
    setTvMode(null);
    setLoginPin('');
    setLoginError('');
    setSelectedOp(null);
    setOpForm(emptyForm);
    setIncomingRegAlert(null);
  };

  const handleScanSticker = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setScanningSticker(true);
    try {
      const processedDataUrl = await preprocessWristbandImage(file);
      const Tesseract = await loadTesseractCDN();
      const result = await Tesseract.recognize(processedDataUrl, 'ind+eng');
      const parsed = parseWristbandOCRText(result?.data?.text || '');

      if (!parsed.rm && !parsed.patientName && !parsed.age) {
        showToast(
          'Tulisan gelang kurang jelas terbaca. Dekatkan kamera & pastikan pencahayaan terang.',
          'error'
        );
        return;
      }

      setOpForm((prev) => ({
        ...prev,
        patientName: parsed.patientName || prev.patientName,
        age: parsed.age || prev.age,
        rm: parsed.rm || prev.rm,
      }));

      const foundParts = [];
      if (parsed.rm) foundParts.push(`RM ${parsed.rm}`);
      if (parsed.patientName) foundParts.push(parsed.patientName);
      if (parsed.age) foundParts.push(`${parsed.age} th`);
      showToast(`Gelang terbaca: ${foundParts.join(' · ')}`);
    } catch (err) {
      console.error('OCR Gelang error:', err);
      showToast('Gagal memindai foto gelang. Pastikan koneksi internet aktif lalu coba lagi.', 'error');
    } finally {
      setScanningSticker(false);
    }
  };

  const handleSaveOperation = (e) => {
    e.preventDefault();
    if (!opForm.patientName.trim() || !opForm.procedure.trim()) {
      showToast('Nama pasien dan jenis operasi wajib diisi', 'error');
      return;
    }
    if (!opForm.date) {
      showToast('Tanggal rencana operasi wajib diisi', 'error');
      return;
    }

    // Pastikan properti sementara UI (seperti rondeNum) tidak ikut tersimpan ke Firestore
    const { rondeNum: _ignoredRonde, ...cleanForm } = opForm;

    if (currentUser?.role === 'unit') {
      // Simpan pendaftaran dari Poli / Bangsal (Menunggu ACC)
      if (cleanForm.id) {
        const updatedOp = {
          ...cleanForm,
          originUnit: currentUser.name,
          status: 'Menunggu ACC',
        };
        setOperations((prev) => prev.map((o) => (o.id === cleanForm.id ? updatedOp : o)));
        upsertOperationToCloud(updatedOp);
        showToast('Pendaftaran pasien berhasil diperbarui');
      } else {
        const newOp = {
          ...cleanForm,
          id: `op-${Date.now()}`,
          originUnit: currentUser.name,
          room: '',
          anesthesiologist: '',
          anesthetist: '',
          pokja: '',
          status: 'Menunggu ACC',
        };
        setOperations((prev) => [newOp, ...prev]);
        upsertOperationToCloud(newOp);
        sendPushToAdmins(newOp);
        showToast('Pendaftaran terkirim ke Admin OK (Menunggu ACC)');
      }
      setOpForm(emptyForm);
      setActiveTab('unit_antrean');
      return;
    }

    // Admin OK: Validasi jam (kecuali jam tentatif)
    if (
      !cleanForm.tentativeTime &&
      (!cleanForm.startTime ||
        !cleanForm.endTime ||
        timeToMinutes(cleanForm.endTime) <= timeToMinutes(cleanForm.startTime))
    ) {
      showToast('Jam selesai harus lebih besar dari jam mulai', 'error');
      return;
    }

    if (cleanForm.id) {
      const updatedStatus = cleanForm.status === 'Menunggu ACC' ? 'Diterima' : cleanForm.status;
      const updatedOp = { ...cleanForm, status: updatedStatus };
      setOperations((prev) => prev.map((o) => (o.id === cleanForm.id ? updatedOp : o)));
      upsertOperationToCloud(updatedOp);
      showToast(
        cleanForm.status === 'Menunggu ACC'
          ? 'Pendaftaran di-ACC dan dijadwalkan ke kamar OK'
          : 'Jadwal operasi berhasil diperbarui'
      );
    } else {
      const newOp = {
        ...cleanForm,
        id: `op-${Date.now()}`,
        status: cleanForm.status || 'Diterima',
      };
      setOperations((prev) => [...prev, newOp]);
      upsertOperationToCloud(newOp);
      showToast('Jadwal operasi baru berhasil disimpan');
    }
    setOpForm(emptyForm);
    setSelectedDate(cleanForm.date || todayISO);
    setActiveTab('jadwal');
  };

  const handleStartEditOperation = (op) => {
    const { rondeNum: _ignoredRonde, ...cleanOp } = op;
    const targetRoom = cleanOp.room || 'OK 1';
    const dateTeam = teamConfigs[cleanOp.date] || todayTeamConfig;
    setOpForm({
      ...emptyForm,
      ...cleanOp,
      room: targetRoom,
      anesthetist: cleanOp.anesthetist || dateTeam.anesthetistsByRoom?.[targetRoom] || '',
      equipment: cleanOp.equipment || [],
      preOp: cleanOp.preOp || createDefaultPreOp(false),
    });
    setSelectedOp(null);
    setShowDelayPrompt(false);
    setActiveTab(currentUser?.role === 'unit' ? 'unit_daftar' : 'tambah');
  };

  const handleUpdateStatus = (opId, newStatus, reason = '') => {
    const nextDelayReason = newStatus === 'Ditunda' ? reason : '';
    setOperations((prev) =>
      prev.map((o) =>
        o.id === opId
          ? {
              ...o,
              status: newStatus,
              delayReason: nextDelayReason,
            }
          : o
      )
    );
    updateOperationFieldsCloud(opId, {
      status: newStatus,
      delayReason: nextDelayReason,
    });
    setSelectedOp((prev) =>
      prev && prev.id === opId
        ? { ...prev, status: newStatus, delayReason: nextDelayReason }
        : prev
    );
    setShowDelayPrompt(false);
    showToast(`Status diubah menjadi ${newStatus}`);
  };

  const handleTogglePreOp = (opId, key) => {
    const target = operations.find((o) => o.id === opId);
    const nextPreOp = {
      ...(target?.preOp || createDefaultPreOp(false)),
      [key]: !target?.preOp?.[key],
    };
    setOperations((prev) =>
      prev.map((o) => (o.id === opId ? { ...o, preOp: nextPreOp } : o))
    );
    updateOperationFieldsCloud(opId, { preOp: nextPreOp });
    setSelectedOp((prev) =>
      prev && prev.id === opId ? { ...prev, preOp: nextPreOp } : prev
    );
  };

  const handleDeleteOp = (opId) => {
    setOperations((prev) => prev.filter((o) => o.id !== opId));
    deleteOperationFromCloud(opId);
    setSelectedOp(null);
    showToast('Jadwal operasi berhasil dihapus');
  };

  const handleCopyWA = () => {
    const dateTitle = formatDateLongID(selectedDate);
    let text = `*JADWAL OPERASI — ${hospitalName.toUpperCase()}*\n`;
    text += `Hari/Tgl: ${dateTitle}\n`;
    text += `==============================\n\n`;

    let any = false;
    ROOMS_META.filter((r) => !r.isPacu).forEach((rm) => {
      const list = dayOps.filter((o) => o.room === rm.id);
      if (list.length === 0) return;
      any = true;
      text += `*${rm.name} (${rm.specialty})*\n`;
      list.forEach((op, idx) => {
        text += `${idx + 1}. ${op.patientName} (${op.age || '-'} th / RM ${op.rm || '-'})\n`;
        text += `   • Jam: ${op.tentativeTime ? 'Tentatif' : `${op.startTime}-${op.endTime}`} [${op.priority} | ${op.status}]\n`;
        text += `   • Dx: ${op.diagnosis || '-'} | Tindakan: ${op.procedure}\n`;
        text += `   • Operator: ${op.surgeon || '-'}\n`;
        if (op.anesthetist || op.pokja) {
          text += `   • Tim: ${op.pokja || '-'} | Penata: ${op.anesthetist || '-'}\n`;
        }
        if ((op.equipment || []).length > 0) {
          text += `   • Alat: ${op.equipment.join(', ')}\n`;
        }
      });
      text += `\n`;
    });

    if (!any) {
      text += `_Belum ada jadwal operasi terjadwal pada tanggal ini._`;
    }

    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text.trim();
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Format jadwal WA berhasil disalin');
      } catch {
        showToast('Gagal menyalin ke clipboard', 'error');
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text.trim())
        .then(() => showToast('Format jadwal WA berhasil disalin'))
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  // Update Tim Pokja / On Call / Shift Sore / Ijin / Penata Anestesi
  const updateTeamConfig = (updater) => {
    setTeamConfigs((prev) => {
      const base = prev[teamDate] || createDefaultTeamConfig();
      const next = { ...prev, [teamDate]: updater(base) };
      saveSettingsToCloud({ teamConfigs: next });
      return next;
    });
  };

  const handleCopyTeamFromYesterday = () => {
    const yesterday = addDaysISO(teamDate, -1);
    const source = teamConfigs[yesterday];
    if (!source) {
      showToast('Tidak ada data tim di hari sebelumnya', 'error');
      return;
    }
    const copied = JSON.parse(JSON.stringify(source));
    copied.leaves = [];
    const next = {
      ...teamConfigs,
      [teamDate]: copied,
    };
    setTeamConfigs(next);
    saveSettingsToCloud({ teamConfigs: next });
    showToast(`Susunan tim disalin dari ${formatDateShortID(yesterday)} (daftar libur/ijin dikosongkan)`);
  };

  const handleAddLeave = () => {
    if (!leaveNurse) return;
    const alreadyListed = (currentTeamConfig.leaves || []).some((l) => l.name === leaveNurse);
    if (alreadyListed) {
      showToast(`${leaveNurse} sudah tercatat pada daftar libur/ijin hari ini`, 'error');
      return;
    }
    updateTeamConfig((cfg) => ({
      ...cfg,
      leaves: [...(cfg.leaves || []), { id: `lv-${Date.now()}`, name: leaveNurse, reason: leaveReason }],
    }));
    setLeaveNurse('');
    showToast('Data libur/ijin ditambahkan');
  };

  const handleRemoveLeave = (id) => {
    updateTeamConfig((cfg) => ({
      ...cfg,
      leaves: (cfg.leaves || []).filter((l) => l.id !== id),
    }));
  };

  // Master Data Staf
  const handleSaveStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim()) return;
    if (editingStaff) {
      const nextStaff = {
        ...staff,
        [masterCat]: staff[masterCat].map((item) =>
          item.id === editingStaff.id
            ? { ...item, name: newStaffName.trim(), role: newStaffRole.trim() || item.role }
            : item
        ),
      };
      setStaff(nextStaff);
      saveSettingsToCloud({ staff: nextStaff });
      setEditingStaff(null);
      showToast('Data staf diperbarui');
    } else {
      const defaultRole =
        masterCat === 'surgeons'
          ? 'Spesialis'
          : masterCat === 'anesthesiologists'
          ? 'Anestesi'
          : masterCat === 'anesthetists'
          ? 'Penata Anestesi'
          : 'Perawat IBS';
      const nextStaff = {
        ...staff,
        [masterCat]: [
          ...staff[masterCat],
          {
            id: `${masterCat}-${Date.now()}`,
            name: newStaffName.trim(),
            role: newStaffRole.trim() || defaultRole,
            active: true,
          },
        ],
      };
      setStaff(nextStaff);
      saveSettingsToCloud({ staff: nextStaff });
      showToast('Staf baru ditambahkan');
    }
    setNewStaffName('');
    setNewStaffRole('');
  };

  const handleToggleStaffActive = (id) => {
    const nextStaff = {
      ...staff,
      [masterCat]: staff[masterCat].map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    };
    setStaff(nextStaff);
    saveSettingsToCloud({ staff: nextStaff });
  };

  const handleDeleteStaff = (id) => {
    const nextStaff = {
      ...staff,
      [masterCat]: staff[masterCat].filter((s) => s.id !== id),
    };
    setStaff(nextStaff);
    saveSettingsToCloud({ staff: nextStaff });
    showToast('Data staf dihapus');
  };

  // Master Data Ruangan & Identitas RSUD
  const handleSaveUnitAccount = (e) => {
    e.preventDefault();
    const cleanName = newUnitName.trim();
    const cleanPin = newUnitPin.trim();
    if (!cleanName || !cleanPin) return;

    const duplicate = units.some(
      (u) => u.id !== editingUnitId && u.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      showToast(`Ruangan "${cleanName}" sudah terdaftar`, 'error');
      return;
    }

    if (editingUnitId) {
      const oldUnit = units.find((u) => u.id === editingUnitId);
      const nextUnits = units.map((u) =>
        u.id === editingUnitId ? { ...u, name: cleanName, pin: cleanPin } : u
      );
      setUnits(nextUnits);
      saveSettingsToCloud({ units: nextUnits });
      if (oldUnit && oldUnit.name !== cleanName) {
        setOperations((prev) =>
          prev.map((o) => (o.originUnit === oldUnit.name ? { ...o, originUnit: cleanName } : o))
        );
        operations
          .filter((o) => o.originUnit === oldUnit.name)
          .forEach((o) => updateOperationFieldsCloud(o.id, { originUnit: cleanName }));
      }
      setEditingUnitId(null);
      showToast('Akun ruangan diperbarui');
    } else {
      const nextUnits = [
        ...units,
        { id: `unit-${Date.now()}`, name: cleanName, pin: cleanPin, active: true },
      ];
      setUnits(nextUnits);
      saveSettingsToCloud({ units: nextUnits });
      showToast('Akun ruangan baru ditambahkan');
    }
    setNewUnitName('');
    setNewUnitPin('0');
  };

  const handleToggleUnitActive = (id) => {
    const nextUnits = units.map((u) => (u.id === id ? { ...u, active: !u.active } : u));
    setUnits(nextUnits);
    saveSettingsToCloud({ units: nextUnits });
  };

  const handleDeleteUnitAccount = (id) => {
    if (units.length <= 1) {
      showToast('Minimal harus ada 1 akun ruangan terdaftar', 'error');
      return;
    }
    const nextUnits = units.filter((u) => u.id !== id);
    setUnits(nextUnits);
    saveSettingsToCloud({ units: nextUnits });
    showToast('Akun ruangan dihapus');
  };

  const handleUpdateHospitalIdentity = () => {
    const nextName = hospitalNameInput.trim() || hospitalName;
    const nextAddr = hospitalAddressInput.trim() || hospitalAddress;
    const nextPin = adminPinInput.trim() || adminPin;
    setHospitalName(nextName);
    setHospitalAddress(nextAddr);
    setAdminPin(nextPin);
    if (currentUser?.role === 'admin') {
      const updatedSession = { ...currentUser, pinSnapshot: String(nextPin).trim() };
      setCurrentUser(updatedSession);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
      } catch {
        // Abaikan error penyimpanan lokal
      }
    }
    saveSettingsToCloud({
      hospitalName: nextName,
      hospitalAddress: nextAddr,
      adminPin: nextPin,
    });
    showToast('Pengaturan RSUD & PIN Admin berhasil disimpan');
  };

  const handleUploadHospitalLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedLogo = canvas.toDataURL('image/png', 0.85);
        setCustomLogo(compressedLogo);
        saveSettingsToCloud({ customLogo: compressedLogo });
        showToast('Logo RSUD berhasil dipasang');
      };
      img.onerror = () => showToast('Gagal memproses file gambar', 'error');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleClearSampleData = async () => {
    const currentOps = [...operations];
    const clearedTeams = { [todayISO]: { ...createDefaultTeamConfig(), leaves: [] } };
    setOperations([]);
    setTeamConfigs(clearedTeams);
    setIncomingRegAlert(null);
    setResetConfirmOpen(false);
    await Promise.all([
      ...currentOps.map((o) => deleteOperationFromCloud(o.id)),
      saveSettingsToCloud({ teamConfigs: clearedTeams }),
    ]);
    showToast('Seluruh data contoh berhasil dibersihkan');
  };

  // Backup seluruh state aplikasi ke file JSON
  const handleExportBackupJSON = () => {
    try {
      const payload = {
        app: 'SIAP-OK',
        version: 4,
        exportedAt: new Date().toISOString(),
        data: {
          hospitalName,
          hospitalAddress,
          customLogo,
          adminPin,
          units,
          staff,
          operations,
          maintenanceRooms,
          teamConfigs,
        },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Backup-SIAP-OK-${todayISO}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Backup berhasil diunduh (${operations.length} jadwal operasi)`);
    } catch {
      showToast('Gagal membuat file backup', 'error');
    }
  };

  // Baca & validasi file JSON sebelum konfirmasi restore
  const handleSelectRestoreFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const backupData = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (
          !backupData ||
          (!Array.isArray(backupData.operations) &&
            !Array.isArray(backupData.units) &&
            !backupData.staff)
        ) {
          showToast('Format file backup tidak valid', 'error');
          return;
        }
        setPendingRestoreData({
          fileName: file.name,
          exportedAt: parsed?.exportedAt || '',
          data: backupData,
        });
      } catch {
        showToast('File JSON rusak atau tidak dapat dibaca', 'error');
      }
    };
    reader.onerror = () => showToast('Gagal membaca file backup', 'error');
    reader.readAsText(file);
    e.target.value = '';
  };

  // Terapkan data backup yang telah dikonfirmasi & sinkronkan ke Cloud
  const handleConfirmRestore = async () => {
    if (!pendingRestoreData?.data) return;
    const d = pendingRestoreData.data;
    const oldOps = [...operations];

    const nextHospitalName =
      typeof d.hospitalName === 'string' && d.hospitalName.trim() ? d.hospitalName : hospitalName;
    const nextHospitalAddress =
      typeof d.hospitalAddress === 'string' ? d.hospitalAddress : hospitalAddress;
    const nextCustomLogo = typeof d.customLogo === 'string' ? d.customLogo : customLogo;
    const nextAdminPin =
      typeof d.adminPin === 'string' && d.adminPin.trim() ? d.adminPin : adminPin;
    const nextUnits = Array.isArray(d.units) && d.units.length > 0 ? d.units : units;
    const nextStaff =
      d.staff && typeof d.staff === 'object'
        ? {
            surgeons: Array.isArray(d.staff.surgeons) ? d.staff.surgeons : staff.surgeons,
            anesthesiologists: Array.isArray(d.staff.anesthesiologists)
              ? d.staff.anesthesiologists
              : staff.anesthesiologists,
            anesthetists: Array.isArray(d.staff.anesthetists)
              ? d.staff.anesthetists
              : staff.anesthetists,
            nurses: Array.isArray(d.staff.nurses) ? d.staff.nurses : staff.nurses,
          }
        : staff;
    const nextMaint =
      d.maintenanceRooms && typeof d.maintenanceRooms === 'object'
        ? d.maintenanceRooms
        : maintenanceRooms;
    const nextTeamConfigs =
      d.teamConfigs && typeof d.teamConfigs === 'object' ? d.teamConfigs : teamConfigs;
    const nextOperations = Array.isArray(d.operations) ? d.operations : operations;

    setHospitalName(nextHospitalName);
    setHospitalNameInput(nextHospitalName);
    setHospitalAddress(nextHospitalAddress);
    setHospitalAddressInput(nextHospitalAddress);
    setCustomLogo(nextCustomLogo);
    setAdminPin(nextAdminPin);
    setAdminPinInput(nextAdminPin);
    setUnits(nextUnits);
    setStaff(nextStaff);
    setMaintenanceRooms(nextMaint);
    setTeamConfigs(nextTeamConfigs);
    setOperations(nextOperations);
    setPendingRestoreData(null);

    const newIds = new Set(nextOperations.map((o) => o.id));
    await Promise.all([
      saveSettingsToCloud({
        hospitalName: nextHospitalName,
        hospitalAddress: nextHospitalAddress,
        customLogo: nextCustomLogo,
        adminPin: nextAdminPin,
        units: nextUnits,
        staff: nextStaff,
        maintenanceRooms: nextMaint,
        teamConfigs: nextTeamConfigs,
      }),
      ...oldOps.filter((o) => !newIds.has(o.id)).map((o) => deleteOperationFromCloud(o.id)),
      ...nextOperations.map((o) => upsertOperationToCloud(o)),
    ]);

    showToast(`Data berhasil dipulihkan & disinkronkan (${nextOperations.length} jadwal operasi)`);
  };

  const escapeExcelHTML = (val) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleExportExcel = () => {
    const sortedRows = monthlyReport.list
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const roomFilterLabel =
      reportRoom === 'ALL'
        ? 'Semua Kamar Operasi (OK 1 - OK 7)'
        : `${formatRoomRoman(reportRoom)} (${ROOMS_META.find((r) => r.id === reportRoom)?.specialty || ''})`;

    const colWidths = [42, 95, 95, 72, 165, 65, 95, 120, 175, 195, 195, 185, 145, 75, 80, 145, 95, 195];
    const headers = [
      'No', 'Tanggal', 'Jam', 'Kamar OK', 'Nama Pasien', 'Umur (Th)', 'No. RM', 'Asal Ruangan',
      'Diagnosa', 'Tindakan Operasi', 'Dokter Operator', 'Dokter Anestesi', 'Penata Anestesi',
      'Pokja', 'Prioritas', 'Alat Khusus', 'Status', 'Alasan Penundaan',
    ];

    const tableRowsHTML =
      sortedRows.length === 0
        ? `<tr><td colspan="18" style="text-align:center;padding:14px;color:#64748b;border:0.5pt solid #94a3b8;">Tidak ada data tindakan operasi pada periode ${escapeExcelHTML(formatMonthLongID(reportMonth))}.</td></tr>`
        : sortedRows
            .map((o, idx) => {
              const bg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';
              const statusColor =
                o.status === 'Selesai'
                  ? '#047857'
                  : o.status === 'Ditunda'
                  ? '#b91c1c'
                  : o.status === 'Berjalan'
                  ? '#0f766e'
                  : '#1e293b';
              const priorityColor = o.priority === 'Cito' ? '#be123c' : '#334155';

              return `<tr style="background:${bg};">
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;">${idx + 1}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;mso-number-format:'\\@';">${escapeExcelHTML(formatDateShortID(o.date))}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;mso-number-format:'\\@';">${escapeExcelHTML(o.tentativeTime ? 'Tentatif' : `${o.startTime} - ${o.endTime}`)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;font-weight:bold;vertical-align:middle;">${escapeExcelHTML(formatRoomRoman(o.room))}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;font-weight:bold;vertical-align:middle;">${escapeExcelHTML(o.patientName)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;">${escapeExcelHTML(o.age || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;mso-number-format:'\\@';">${escapeExcelHTML(o.rm || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;">${escapeExcelHTML(o.originUnit || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.diagnosis || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;font-weight:bold;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.procedure)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.surgeon || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.anesthesiologist || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.anesthetist || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;">${escapeExcelHTML(o.pokja || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;font-weight:bold;color:${priorityColor};vertical-align:middle;">${escapeExcelHTML(o.priority)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML((o.equipment || []).join(', ') || '-')}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;font-weight:bold;color:${statusColor};vertical-align:middle;">${escapeExcelHTML(o.status)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(o.status === 'Ditunda' ? (o.delayReason || '-') : '-')}</td>
              </tr>`;
            })
            .join('');

    const buildTop10ExcelRows = (items, emptyText) =>
      items.length === 0
        ? `<tr><td colspan="6" style="border:0.5pt solid #94a3b8;padding:8px;text-align:center;color:#64748b;">${escapeExcelHTML(emptyText)}</td></tr>`
        : items
            .map(
              (item, idx) => `<tr style="background:${idx % 2 === 1 ? '#f8fafc' : '#ffffff'};">
                <td style="border:0.5pt solid #94a3b8;padding:5px;text-align:center;font-weight:bold;">${idx + 1}</td>
                <td colspan="3" style="border:0.5pt solid #94a3b8;padding:5px;font-weight:bold;white-space:normal;">${escapeExcelHTML(item.label)}</td>
                <td style="border:0.5pt solid #94a3b8;padding:5px;text-align:center;font-weight:bold;">${item.count}</td>
                <td style="border:0.5pt solid #94a3b8;padding:5px;text-align:center;">${item.pct}%</td>
              </tr>`
            )
            .join('');

    const excelHTML = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="UTF-8" />
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>Laporan IBS ${escapeExcelHTML(reportMonth)}</x:Name>
          <x:WorksheetOptions>
            <x:DisplayGridlines/>
            <x:FreezePanes/>
            <x:FrozenNoSplit/>
            <x:SplitHorizontal>5</x:SplitHorizontal>
            <x:TopRowBottomPane>5</x:TopRowBottomPane>
            <x:ActivePane>2</x:ActivePane>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body, table { font-family: Calibri, Arial, sans-serif; font-size: 10pt; color: #0f172a; }
  </style>
</head>
<body>
  <table border="0" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
    ${colWidths.map((w) => `<col width="${w}" />`).join('')}
    <tr>
      <td colspan="18" style="font-size:14pt;font-weight:bold;padding:6px 4px 2px;color:#0f172a;">
        ${escapeExcelHTML(hospitalName.toUpperCase())} — INSTALASI BEDAH SENTRAL (IBS)
      </td>
    </tr>
    <tr>
      <td colspan="18" style="font-size:11pt;font-weight:bold;padding:2px 4px;color:#0f766e;">
        LAPORAN BULANAN TINDAKAN OPERASI · PERIODE ${escapeExcelHTML(formatMonthLongID(reportMonth).toUpperCase())} (${escapeExcelHTML(roomFilterLabel)})
      </td>
    </tr>
    <tr>
      <td colspan="18" style="font-size:9.5pt;padding:4px 4px 10px;color:#334155;">
        Total Operasi: <b>${monthlyReport.total}</b> &nbsp;|&nbsp; Selesai: <b>${monthlyReport.selesai}</b> &nbsp;|&nbsp; Kasus Cito: <b>${monthlyReport.cito}</b> &nbsp;|&nbsp; Ditunda: <b>${monthlyReport.ditunda}</b>
      </td>
    </tr>
    <tr><td colspan="18" height="6"></td></tr>
    <tr style="background:#0f766e;color:#ffffff;font-weight:bold;text-align:center;">
      ${headers
        .map(
          (h) =>
            `<th style="border:0.5pt solid #0f172a;padding:8px 6px;background:#0f766e;color:#ffffff;vertical-align:middle;white-space:normal;">${escapeExcelHTML(h)}</th>`
        )
        .join('')}
    </tr>
    ${tableRowsHTML}
    <tr><td colspan="18" height="14"></td></tr>
    <tr>
      <td colspan="6" style="font-size:11pt;font-weight:bold;padding:6px 4px;color:#0f766e;">
        10 BESAR KASUS PER DIAGNOSA
      </td>
    </tr>
    <tr style="background:#1e293b;color:#ffffff;font-weight:bold;text-align:center;">
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Rank</th>
      <th colspan="3" style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;text-align:left;">Diagnosa</th>
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Jumlah</th>
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Persentase</th>
    </tr>
    ${buildTop10ExcelRows(monthlyReport.top10Diagnoses, 'Belum ada data diagnosa pada periode ini.')}
    <tr><td colspan="18" height="14"></td></tr>
    <tr>
      <td colspan="6" style="font-size:11pt;font-weight:bold;padding:6px 4px;color:#0f766e;">
        10 BESAR KASUS PER TINDAKAN OPERASI
      </td>
    </tr>
    <tr style="background:#1e293b;color:#ffffff;font-weight:bold;text-align:center;">
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Rank</th>
      <th colspan="3" style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;text-align:left;">Jenis Tindakan</th>
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Jumlah</th>
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#1e293b;color:#ffffff;">Persentase</th>
    </tr>
    ${buildTop10ExcelRows(monthlyReport.top10Procedures, 'Belum ada data tindakan pada periode ini.')}
    <tr><td colspan="18" height="14"></td></tr>
    <tr>
      <td colspan="18" style="font-size:11pt;font-weight:bold;padding:6px 4px;color:#b45309;">
        LAPORAN PENUNDAAN OPERASI (INDIKATOR MUTU IBS) — ${monthlyReport.delayedList.length} KASUS
      </td>
    </tr>
    <tr style="background:#b45309;color:#ffffff;font-weight:bold;text-align:center;">
      <th style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;">No</th>
      <th colspan="2" style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;">Tanggal &amp; Kamar OK</th>
      <th colspan="4" style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;text-align:left;">Identitas Pasien (Nama / No. RM / Umur / Ruang)</th>
      <th colspan="4" style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;text-align:left;">Diagnosa &amp; Rencana Tindakan</th>
      <th colspan="3" style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;text-align:left;">Dokter Operator</th>
      <th colspan="4" style="border:0.5pt solid #0f172a;padding:6px;background:#b45309;color:#ffffff;text-align:left;">Alasan Penundaan</th>
    </tr>
    ${
      monthlyReport.delayedList.length === 0
        ? `<tr><td colspan="18" style="border:0.5pt solid #94a3b8;padding:8px;text-align:center;color:#64748b;">Tidak ada kasus operasi ditunda pada periode ini.</td></tr>`
        : monthlyReport.delayedList
            .map(
              (op, idx) => `<tr style="background:${idx % 2 === 1 ? '#fffbeb' : '#ffffff'};">
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;font-weight:bold;vertical-align:middle;">${idx + 1}</td>
                <td colspan="2" style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;mso-number-format:'\\@';">${escapeExcelHTML(formatDateShortID(op.date))} · ${escapeExcelHTML(formatRoomRoman(op.room))} (${escapeExcelHTML(op.startTime)})</td>
                <td colspan="4" style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;"><b>${escapeExcelHTML(op.patientName)}</b><br/>RM: ${escapeExcelHTML(op.rm || '-')} · Umur: ${escapeExcelHTML(op.age ? `${op.age} th` : '-')} · Ruang: ${escapeExcelHTML(op.originUnit || '-')}</td>
                <td colspan="4" style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;"><b>${escapeExcelHTML(op.diagnosis || '-')}</b><br/>Tindakan: ${escapeExcelHTML(op.procedure)}</td>
                <td colspan="3" style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;white-space:normal;">${escapeExcelHTML(op.surgeon || '-')}</td>
                <td colspan="4" style="border:0.5pt solid #94a3b8;padding:6px;vertical-align:middle;font-weight:bold;color:#b91c1c;white-space:normal;">${escapeExcelHTML(op.delayReason || 'Tidak disebutkan')}</td>
              </tr>`
            )
            .join('')
    }
  </table>
</body>
</html>`;

    const blob = new Blob(['\uFEFF' + excelHTML], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan-SIAP-OK-${reportMonth}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan Excel (.xls) terformat rapi berhasil diunduh');
  };

  const buildStandalonePrintHTML = (sheetElementId, docTitle, orientation = 'portrait') => {
    const el = document.getElementById(sheetElementId);
    if (!el) return '';
    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${docTitle}</title>
  <style>
    @page { size: A4 ${orientation}; margin: 6mm; }
    * { box-sizing: border-box; }
    html, body {
      width: 100%;
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-text-size-adjust: 100%;
      text-size-adjust: 100%;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      font-size: 11pt;
      line-height: 1.35;
      padding: 8px;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      z-index: 50;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      margin: -8px -8px 12px -8px;
      background: #0f172a;
      color: #ffffff;
      border-bottom: 2px solid #0f766e;
    }
    .no-print-btn {
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-back { background: #334155; color: #ffffff; }
    .btn-print { background: #0d9488; color: #ffffff; }
    @media print {
      body { padding: 0; }
      .no-print-bar { display: none !important; }
    }
    .kop-row { display: flex; align-items: center; gap: 12px; padding-bottom: 8px; border-bottom: 2px solid #0f172a; }
    .kop-logo { width: 54px; height: 54px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .kop-logo img, .kop-logo svg { width: 54px; height: 54px; object-fit: contain; }
    .kop-text { flex: 1; text-align: center; padding-right: 36px; }
    .kop-text h1 { margin: 0; font-size: 15pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; }
    .kop-text p { margin: 2px 0 0; font-size: 10pt; color: #334155; }
    .kop-text .sub { font-weight: 700; text-transform: uppercase; color: #1e293b; font-size: 10.5pt; }
    .meta-row { display: flex; justify-content: space-between; align-items: flex-end; margin: 10px 0 8px; gap: 12px; }
    .meta-row h2 { margin: 0; font-size: 12.5pt; font-weight: 900; text-decoration: underline; text-transform: uppercase; }
    .meta-row p { margin: 3px 0 0; font-size: 10.5pt; color: #334155; }
    .meta-right { font-size: 10pt; text-align: right; color: #334155; }
    .sec-head { display: flex; justify-content: space-between; align-items: flex-end; margin: 10px 0 4px; gap: 8px; }
    .sec-title { font-size: 10.5pt; font-weight: 900; text-transform: uppercase; color: #0f172a; }
    .sec-note { font-size: 8.5pt; color: #475569; font-style: italic; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
    .kpi-box { border: 1px solid #94a3b8; border-radius: 6px; padding: 6px 8px; background: #f8fafc; }
    .kpi-box .lbl { font-size: 9pt; color: #475569; text-transform: uppercase; font-weight: 700; }
    .kpi-box .val { font-size: 14pt; font-weight: 900; margin-top: 2px; }
    .top10-grid, .two-col-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 8px; }
    .top10-card h3 { margin: 0 0 5px; font-size: 10.5pt; font-weight: 800; text-transform: uppercase; color: #0f172a; }
    .cito-box { border: 1px solid #1e293b; padding: 6px 8px; font-size: 10pt; line-height: 1.45; }
    .cito-box-title { font-weight: 900; font-size: 10pt; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 4px; }
    .delay-box { border: 1px solid #cbd5e1; padding: 8px 10px; margin-bottom: 10px; font-size: 10pt; background: #fffbeb; }
    .overflow-x-auto { overflow: visible !important; }
    table { width: 100%; border-collapse: collapse; font-size: 9pt; table-layout: auto; }
    th, td {
      border: 1px solid #1e293b;
      padding: 4px 4px;
      vertical-align: middle;
      white-space: normal;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    th { background: #f1f5f9; font-weight: 800; text-transform: uppercase; font-size: 8.5pt; }
    .text-center { text-align: center; }
    .text-left { text-align: left; }
    .font-bold, .font-extrabold { font-weight: 700; }
    .font-mono { font-family: "Courier New", Courier, monospace; }
    .badge-cito { display: inline-block; margin-left: 4px; padding: 1px 4px; background: #ffe4e6; color: #9f1239; font-size: 8.5pt; font-weight: 800; border-radius: 3px; }
    .sign-row { display: flex; justify-content: flex-end; margin-top: 18px; }
    .sign-dual { display: flex; justify-content: space-between; margin-top: 18px; padding: 0 16px; }
    .sign-box { width: 220px; text-align: center; font-size: 10pt; }
    .sign-space { height: 46px; }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <button type="button" class="no-print-btn btn-back" onclick="if(window.opener){window.close();}else if(history.length>1){history.back();}else{window.location.href='/';}">← Kembali ke Aplikasi</button>
    <button type="button" class="no-print-btn btn-print" onclick="window.print();">Cetak / Simpan PDF</button>
  </div>
  ${el.innerHTML}
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.focus();
        window.print();
      }, 250);
    };
  </script>
</body>
</html>`;
  };

  const handlePrintSheet = (sheetElementId, docTitle, fileName, orientation = 'portrait') => {
    const html = buildStandalonePrintHTML(sheetElementId, docTitle, orientation);
    if (!html) {
      showToast('Lembar cetak tidak ditemukan', 'error');
      return;
    }

    // Khusus HP (Android & iPhone/iPad) atau mode PWA Layar Utama (standalone),
    // cetak langsung dari jendela aktif agar font PDF konsisten (tidak mengecil) dan langsung kembali ke aplikasi.
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isMobileOrTablet =
      /Android|iPad|iPhone|iPod/i.test(ua) ||
      (typeof navigator !== 'undefined' &&
        navigator.platform === 'MacIntel' &&
        navigator.maxTouchPoints > 1);
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.navigator?.standalone === true ||
        window.matchMedia?.('(display-mode: standalone)').matches);

    if (isMobileOrTablet || isStandalone) {
      const prevTitle = document.title;
      document.title = docTitle;
      try {
        window.print();
      } finally {
        setTimeout(() => {
          document.title = prevTitle;
        }, 500);
      }
      return;
    }

    let opened = false;
    try {
      const printWin = window.open('', '_blank', 'width=1100,height=780');
      if (printWin && printWin.document) {
        printWin.document.open();
        printWin.document.write(html);
        printWin.document.close();
        opened = true;
      }
    } catch {
      opened = false;
    }

    if (!opened) {
      try {
        window.print();
      } catch {
        // Abaikan jika diblokir sandbox iframe
      }
      handleDownloadPrintableHTML(sheetElementId, docTitle, fileName, true, orientation);
    }
  };

  const handleDownloadPrintableHTML = (
    sheetElementId,
    docTitle,
    fileName,
    fromFallback = false,
    orientation = 'portrait'
  ) => {
    const html = buildStandalonePrintHTML(sheetElementId, docTitle, orientation);
    if (!html) return;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      fromFallback
        ? 'File siap cetak diunduh — buka file di Chrome lalu pilih Bagikan > Cetak / Simpan PDF'
        : 'File siap cetak berhasil diunduh'
    );
  };

  // ============================================================================
  // MODE DISPLAY TV — MODE TERANG (BOARD PER OK & RUANG TUNGGU)
  // ============================================================================

  if (tvMode === 'internal' || tvMode === 'waiting') {
    const isInternal = tvMode === 'internal';
    const timeStr = nowClock.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    // MODE 1: DISPLAY TV INTERNAL — PAPAN WHITEBOARD RENCANA OPERASI PER OK (OK I–VII, TANPA PACU)
    if (isInternal) {
      const okRooms = computedRooms.filter((r) => !r.isPacu);

      return (
        <div className="min-h-screen w-full bg-slate-100 text-slate-900 flex flex-col p-2 sm:p-3 select-none">
          <div className="flex-1 bg-white rounded-xl border-2 border-slate-400 shadow-lg flex flex-col overflow-hidden">
            {/* HEADER WHITEBOARD */}
            <header className="bg-white border-b-2 border-slate-800 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <SiapOkLogo customLogo={customLogo} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-black tracking-widest uppercase">
                      PAPAN JADWAL IBS
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                      Live Real-Time
                    </span>
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wide truncate">
                      {hospitalName}
                    </span>
                  </div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 uppercase truncate mt-0.5">
                    PAPAN RENCANA OPERASI KAMAR BEDAH (OK I – OK VII)
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="hidden xl:flex items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-300">
                    Total: {todayOps.length}
                  </span>
                  <span className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300">
                    Berjalan: {todayOps.filter((o) => o.status === 'Berjalan').length}
                  </span>
                  <span className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-300">
                    Cito: {todayOps.filter((o) => o.priority === 'Cito').length}
                  </span>
                </div>
                <button
                  onClick={handleToggleNotifSound}
                  title={notifSound.enabled ? 'Suara Notifikasi Aktif' : 'Suara Notifikasi Dibisukan'}
                  className={`px-3 py-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition ${
                    notifSound.enabled
                      ? 'bg-teal-50 text-teal-800 border-teal-300'
                      : 'bg-slate-100 text-slate-500 border-slate-300'
                  }`}
                >
                  {notifSound.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span className="hidden sm:inline">{notifSound.enabled ? 'Suara ON' : 'Bisu'}</span>
                </button>
                <div className="text-right font-mono bg-slate-50 border-2 border-slate-300 px-3.5 py-1 rounded-lg">
                  <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none">{timeStr}</div>
                  <div className="text-[10px] text-slate-600 font-sans font-bold uppercase mt-0.5">
                    {formatDateLongID(todayISO)}
                  </div>
                </div>
                <button
                  onClick={() => setTvMode(null)}
                  className="px-3.5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <X className="w-4 h-4" /> Tutup
                </button>
              </div>
            </header>

            {/* BANNER NOTIFIKASI PENDAFTARAN BARU DI TV INTERNAL */}
            {incomingRegAlert?.op && (
              <div
                className={`px-4 sm:px-5 py-2.5 border-b-2 flex flex-wrap items-center justify-between gap-2 shrink-0 ${
                  incomingRegAlert.op.priority === 'Cito'
                    ? 'bg-rose-600 text-white border-rose-800'
                    : 'bg-amber-100 text-amber-950 border-amber-400'
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-extrabold">
                  <Bell className="w-4 h-4 shrink-0 animate-bounce" />
                  <span>
                    {incomingRegAlert.op.priority === 'Cito'
                      ? 'PENDAFTARAN CITO BARU'
                      : 'PENDAFTARAN ELEKTIF BARU'}
                    {' · '}
                    {incomingRegAlert.op.originUnit || 'Ruangan'}: {incomingRegAlert.op.patientName} · Dx:{' '}
                    {incomingRegAlert.op.diagnosis || '-'} · Dr. Bedah:{' '}
                    {incomingRegAlert.op.surgeon || '-'}
                  </span>
                </div>
                <button
                  onClick={() => setIncomingRegAlert(null)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    incomingRegAlert.op.priority === 'Cito'
                      ? 'bg-white/20 hover:bg-white/30 text-white'
                      : 'bg-amber-200 hover:bg-amber-300 text-amber-950'
                  }`}
                >
                  Tutup
                </button>
              </div>
            )}

            {/* TABEL WHITEBOARD PER KAMAR OK (OK I - OK VII, TANPA PACU) */}
            <main className="flex-1 overflow-x-auto bg-white">
              <table className="w-full border-collapse text-left min-w-[960px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border-b-2 border-slate-800 text-[11px] sm:text-xs font-black uppercase tracking-wider">
                    <th className="py-2.5 px-3 border-r-2 border-slate-400 w-44">KAMAR OK &amp; PENATA</th>
                    <th className="py-2.5 px-2 border-r border-slate-300 text-center w-14">RONDE</th>
                    <th className="py-2.5 px-2.5 border-r border-slate-300 text-center w-28">JAM</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 w-56">PASIEN / RM / RUANG</th>
                    <th className="py-2.5 px-3 border-r border-slate-300">DIAGNOSA &amp; TINDAKAN</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 w-60">OPERATOR &amp; POKJA</th>
                    <th className="py-2.5 px-3 text-center w-32">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {okRooms.map((r) => {
                    const roomAllOps = todayOps.filter((o) => o.room === r.id);
                    const penataName = todayTeamConfig.anesthetistsByRoom?.[r.id] || 'Belum diplot';

                    const okCell = (rowSpan) => (
                      <td
                        rowSpan={rowSpan}
                        className={`py-2.5 px-3 border-r-2 border-slate-400 align-top ${
                          r.isMaint
                            ? 'bg-rose-50/70'
                            : r.status === 'Digunakan'
                            ? 'bg-emerald-50/60'
                            : 'bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono font-black text-base text-slate-900 tracking-tight">
                            {formatRoomRoman(r.id)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                              r.status === 'Digunakan'
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : r.status === 'Perawatan'
                                ? 'bg-rose-600 text-white border-rose-700'
                                : 'bg-white text-slate-600 border-slate-300'
                            }`}
                          >
                            {r.status === 'Digunakan' && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            )}
                            {r.status === 'Digunakan' ? 'AKTIF' : r.status}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-slate-600 mt-0.5 truncate">
                          {r.specialty}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 pt-1 border-t border-slate-200 truncate">
                          Penata: <strong className="text-slate-800">{penataName}</strong>
                        </div>
                      </td>
                    );

                    if (roomAllOps.length === 0) {
                      return (
                        <tr key={r.id} className="border-b-2 border-slate-400">
                          {okCell(1)}
                          <td
                            colSpan={6}
                            className="py-4 px-4 text-xs font-semibold text-slate-400 italic bg-white"
                          >
                            {r.isMaint
                              ? 'Kamar sedang dalam mode perawatan / sterilisasi'
                              : '— Belum ada rencana operasi terjadwal hari ini —'}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <React.Fragment key={r.id}>
                        {roomAllOps.map((op, idx) => {
                          const preDone = countPreOpDone(op.preOp);
                          const isLastInRoom = idx === roomAllOps.length - 1;
                          const isRunning = op.status === 'Berjalan';
                          const isDelayed = op.status === 'Ditunda';
                          const isDone = op.status === 'Selesai';

                          return (
                            <tr
                              key={op.id}
                              className={`${
                                isLastInRoom
                                  ? 'border-b-2 border-slate-400'
                                  : 'border-b border-slate-200'
                              } ${
                                isRunning
                                  ? 'bg-emerald-50/50'
                                  : isDelayed
                                  ? 'bg-slate-50 text-slate-500'
                                  : isDone
                                  ? 'bg-sky-50/40'
                                  : op.priority === 'Cito'
                                  ? 'bg-rose-50/40'
                                  : 'bg-white'
                              }`}
                            >
                              {idx === 0 && okCell(roomAllOps.length)}

                              {/* Ronde */}
                              <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono font-black text-xs text-slate-800 align-top">
                                R-{idx + 1}
                              </td>

                              {/* Jam */}
                              <td className="py-2.5 px-2.5 border-r border-slate-300 text-center font-mono font-extrabold text-xs text-slate-900 whitespace-nowrap align-top">
                                {op.tentativeTime ? (
                                  <span className="text-slate-500 italic font-sans">Tentatif</span>
                                ) : (
                                  <span>
                                    {op.startTime}–{op.endTime}
                                  </span>
                                )}
                              </td>

                              {/* Pasien */}
                              <td className="py-2.5 px-3 border-r border-slate-300 align-top">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-black text-sm text-slate-900 leading-snug">
                                    {op.patientName}
                                  </span>
                                  {op.priority === 'Cito' && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black uppercase">
                                      CITO
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                                  RM {op.rm || '-'} · {op.age ? `${op.age} th` : '-'} · {op.originUnit || '-'}
                                </div>
                              </td>

                              {/* Diagnosa & Tindakan */}
                              <td className="py-2.5 px-3 border-r border-slate-300 align-top">
                                <div className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">
                                  {op.procedure}
                                </div>
                                {op.diagnosis && (
                                  <div className="text-[11px] text-slate-600 mt-0.5">
                                    Dx: {op.diagnosis}
                                  </div>
                                )}
                                {(op.equipment || []).length > 0 && (
                                  <div className="text-[11px] font-bold text-amber-800 mt-0.5">
                                    ★ Alat: {op.equipment.join(', ')}
                                  </div>
                                )}
                              </td>

                              {/* Operator & Pokja */}
                              <td className="py-2.5 px-3 border-r border-slate-300 align-top text-xs">
                                <div className="font-bold text-teal-900 leading-snug">
                                  {op.surgeon || '-'}
                                </div>
                                <div className="text-[11px] text-slate-600 mt-0.5">
                                  {op.pokja || 'Belum Pokja'}
                                  {op.anesthesiologist ? ` · ${op.anesthesiologist}` : ''}
                                </div>
                              </td>

                              {/* Status & Pre-Op */}
                              <td className="py-2.5 px-3 text-center align-top">
                                <div className="flex flex-col items-center gap-1">
                                  <span
                                    className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase ${
                                      isRunning
                                        ? 'bg-emerald-600 text-white'
                                        : isDone
                                        ? 'bg-sky-100 text-sky-900 border border-sky-300'
                                        : isDelayed
                                        ? 'bg-slate-200 text-slate-700 border border-slate-300'
                                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                                    }`}
                                  >
                                    {op.status}
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono font-bold ${
                                      preDone === 5 ? 'text-emerald-700' : 'text-amber-700'
                                    }`}
                                  >
                                    Pre-Op {preDone}/5
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </main>

            {/* FOOTER WHITEBOARD */}
            <footer className="bg-slate-50 border-t-2 border-slate-400 px-4 sm:px-5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-3 text-slate-700">
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-black uppercase text-[10px]">
                  TIM ON CALL CITO
                </span>
                <span>
                  Bedah: <strong className="text-slate-900">{todayTeamConfig.onCall?.surgeon || '-'}</strong>
                </span>
                <span>
                  Anestesi:{' '}
                  <strong className="text-slate-900">{todayTeamConfig.onCall?.anesthesiologist || '-'}</strong>
                </span>
                <span>
                  Penata: <strong className="text-slate-900">{todayTeamConfig.onCall?.anesthetist || '-'}</strong>
                </span>
                <span>
                  Perawat:{' '}
                  <strong className="text-slate-900">
                    {[
                      todayTeamConfig.onCall?.nurse1,
                      todayTeamConfig.onCall?.nurse2,
                      todayTeamConfig.onCall?.nurse3,
                    ]
                      .filter(Boolean)
                      .join(', ') || '-'}
                  </strong>
                </span>
              </div>
              <div className="text-slate-700">
                Dinas Sore:{' '}
                <strong className="text-teal-800">{todayTeamConfig.shiftSore?.[0] || '-'}</strong>
              </div>
            </footer>
          </div>
        </div>
      );
    }

    // MODE 2: DISPLAY TV RUANG TUNGGU KELUARGA (MODE TERANG)
    return (
      <div className="h-screen w-screen bg-slate-50 text-slate-900 flex flex-col overflow-hidden select-none">
        {/* HEADER RUANG TUNGGU MODE TERANG */}
        <header className="bg-white border-b-2 border-teal-700 px-5 py-3 flex items-center justify-between gap-4 shadow-sm shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <SiapOkLogo customLogo={customLogo} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-teal-700 text-white text-[10px] font-black tracking-wider uppercase">
                  PATIENT STATUS BOARD
                </span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide truncate">
                  {hospitalName}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-slate-900 uppercase truncate">
                SIAP-OK · INFORMASI STATUS OPERASI RUANG TUNGGU
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setTvAutoScroll((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                tvAutoScroll
                  ? 'bg-teal-50 text-teal-800 border-teal-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              {tvAutoScroll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{tvAutoScroll ? 'Auto-Scroll ON' : 'Dijeda'}</span>
            </button>
            <div className="text-right font-mono bg-teal-50 border border-teal-200 px-3.5 py-1.5 rounded-xl">
              <div className="text-xl sm:text-2xl font-black text-teal-800 leading-none">{timeStr}</div>
              <div className="text-[10px] text-teal-700 font-sans font-bold uppercase mt-1">
                {formatDateLongID(todayISO)}
              </div>
            </div>
            <button
              onClick={() => setTvMode(null)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <X className="w-4 h-4" /> Tutup
            </button>
          </div>
        </header>

        {/* TABEL STATUS PASIEN RUANG TUNGGU (MODE TERANG) */}
        <div
          ref={tvScrollRef}
          onMouseEnter={() => { tvPauseHoverRef.current = true; }}
          onMouseLeave={() => { tvPauseHoverRef.current = false; }}
          onTouchStart={() => { tvPauseHoverRef.current = true; }}
          onTouchEnd={() => { setTimeout(() => { tvPauseHoverRef.current = false; }, 2500); }}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 z-10 bg-teal-700 text-white text-xs sm:text-sm uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 text-left">ESTIMASI JAM</th>
                  <th className="py-3.5 px-4 text-left">KAMAR</th>
                  <th className="py-3.5 px-4 text-left">INISIAL PASIEN</th>
                  <th className="py-3.5 px-4 text-left">NO. RM</th>
                  <th className="py-3.5 px-4 text-left">KETERANGAN</th>
                  <th className="py-3.5 px-4 text-right">STATUS TERKINI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {todayOps.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-400 text-lg font-bold">
                      BELUM ADA JADWAL OPERASI TERDAFTAR HARI INI
                    </td>
                  </tr>
                ) : (
                  todayOps.map((op, idx) => {
                    const waitingStatusLabel =
                      op.status === 'Berjalan'
                        ? 'SEDANG OPERASI'
                        : op.status === 'Selesai'
                        ? 'SELESAI / PEMULIHAN'
                        : op.status === 'Ditunda'
                        ? 'DIJADWALKAN ULANG'
                        : 'PERSIAPAN';
                    const waitingNote =
                      op.status === 'Berjalan'
                        ? 'Tindakan berlangsung di kamar operasi'
                        : op.status === 'Selesai'
                        ? 'Pasien di ruang pemulihan (PACU)'
                        : op.status === 'Ditunda'
                        ? 'Silakan hubungi petugas ruangan'
                        : 'Menunggu panggilan masuk kamar operasi';

                    return (
                      <tr
                        key={op.id}
                        className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/80'} text-base sm:text-xl`}
                      >
                        <td className="py-4 px-4 font-mono font-bold text-teal-800 whitespace-nowrap">
                          {op.tentativeTime ? 'Tentatif' : `${op.startTime} – ${op.endTime}`}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="px-3 py-1 rounded-lg bg-teal-100 text-teal-900 border border-teal-200 font-mono font-black">
                            {formatRoomRoman(op.room)}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-slate-900 tracking-wider font-mono">
                          {maskPatientName(op.patientName)}
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-600">{maskRM(op.rm)}</td>
                        <td className="py-4 px-4 text-sm sm:text-base text-slate-600 font-medium">
                          {waitingNote}
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-3.5 py-1.5 rounded-xl font-black text-sm sm:text-base uppercase ${
                              op.status === 'Berjalan'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : op.status === 'Selesai'
                                ? 'bg-sky-100 text-sky-900 border border-sky-300'
                                : op.status === 'Ditunda'
                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                : 'bg-amber-100 text-amber-900 border border-amber-300'
                            }`}
                          >
                            {waitingStatusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* FOOTER RUANG TUNGGU MODE TERANG */}
        <footer className="bg-teal-700 text-white font-semibold text-xs sm:text-sm py-2.5 shrink-0">
          <div className="px-5 flex flex-wrap items-center justify-between gap-4">
            <span>
              INFORMASI KELUARGA: Identitas pasien disamarkan demi menjaga privasi medis · Mohon tetap menunggu di area ruang tunggu hingga petugas memanggil keluarga pasien.
            </span>
            <span className="text-xs font-black uppercase bg-white text-teal-800 px-2.5 py-0.5 rounded-md">
              SIAP-OK · {hospitalName}
            </span>
          </div>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // PORTAL LOGIN PIN (TANPA INFO PIN DEFAULT)
  // ============================================================================

  if (!currentUser) {
    const activeUnits = units.filter((u) => u.active);
    const effectiveLoginUnitId = activeUnits.some((u) => u.id === loginUnitId)
      ? loginUnitId
      : activeUnits[0]?.id || '';

    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md my-auto space-y-5">
          {/* Branding */}
          <div className="text-center space-y-2.5">
            <div className="flex justify-center">
              <SiapOkLogo customLogo={customLogo} size="lg" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white">SIAP-OK</h1>
              <p className="text-xs font-semibold text-teal-300 uppercase tracking-wider">
                Sistem Informasi Antrean & Penjadwalan Kamar Operasi
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{hospitalName}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-slate-200">
                <span
                  className={`w-2 h-2 rounded-full ${
                    cloudStatus === 'online'
                      ? 'bg-emerald-400 animate-pulse'
                      : cloudStatus === 'error'
                      ? 'bg-rose-400'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                {cloudStatus === 'online'
                  ? 'Cloud Real-Time Terhubung'
                  : cloudStatus === 'error'
                  ? `Koneksi Cloud Terkendala (${cloudErrorMsg || 'Cek Rules'})`
                  : 'Menghubungkan ke Server...'}
              </div>
            </div>
          </div>

          {/* Kartu Login */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 space-y-5">
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setLoginMode('admin'); setLoginError(''); setLoginPin(''); }}
                className={`py-2.5 rounded-lg text-xs font-bold transition ${
                  loginMode === 'admin'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Admin OK (IBS)
              </button>
              <button
                type="button"
                onClick={() => { setLoginMode('unit'); setLoginError(''); setLoginPin(''); }}
                className={`py-2.5 rounded-lg text-xs font-bold transition ${
                  loginMode === 'unit'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Poli / Bangsal
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {loginMode === 'unit' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pilih Ruangan Asal
                  </label>
                  <select
                    value={effectiveLoginUnitId}
                    onChange={(e) => { setLoginUnitId(e.target.value); setLoginError(''); }}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-base font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {activeUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Masukkan PIN Akses
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={loginPin}
                    onChange={(e) => { setLoginPin(e.target.value); setLoginError(''); }}
                    placeholder="Masukkan PIN..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-base font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                Masuk ke {loginMode === 'admin' ? 'Panel Admin OK' : 'Portal Ruangan'}
              </button>
            </form>

            {/* Akses Display TV Tanpa PIN */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
                Mode Monitor TV (Tanpa PIN)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => { unlockAudioContext(); setTvMode('internal'); }}
                  className="py-2.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition"
                >
                  <Monitor className="w-4 h-4 shrink-0" /> Display Internal
                </button>
                <button
                  type="button"
                  onClick={() => setTvMode('waiting')}
                  className="py-2.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition"
                >
                  <Tv className="w-4 h-4 shrink-0" /> Ruang Tunggu
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // HALAMAN UTAMA (ADMIN OK & PORTAL POLI/BANGSAL)
  // ============================================================================

  const isAdminUser = currentUser.role === 'admin';
  const myUnitOps = !isAdminUser
    ? operations
        .filter((o) => o.originUnit === currentUser.name)
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
    : [];

  const totalAlerts =
    pendingApprovals.length +
    Object.keys(conflictMap).length +
    pokjaAudit.warnings.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-28 md:pb-8 print:pb-0 print:min-h-0 print:bg-white">
      <style>{`
        @media (max-width: 767px) {
          input, select, textarea { font-size: 16px !important; }
        }
      `}</style>
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 print:hidden ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-200" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          {toast.msg}
        </div>
      )}

      {/* HEADER UTAMA */}
      <header className="bg-slate-950 text-white sticky top-0 z-30 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SiapOkLogo customLogo={customLogo} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-base tracking-tight">SIAP-OK</span>
                <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold border border-teal-500/30 truncate">
                  {currentUser.name}
                </span>
                <span
                  title={
                    cloudStatus === 'online'
                      ? 'Sinkronisasi Real-Time Aktif'
                      : cloudErrorMsg || 'Menghubungkan...'
                  }
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cloudStatus === 'online'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : cloudStatus === 'error'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cloudStatus === 'online'
                        ? 'bg-emerald-400 animate-pulse'
                        : cloudStatus === 'error'
                        ? 'bg-rose-400'
                        : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {cloudStatus === 'online'
                      ? 'Live Sync'
                      : cloudStatus === 'error'
                      ? 'Offline'
                      : 'Syncing'}
                  </span>
                </span>
              </div>
              <div className="text-[11px] text-slate-400 truncate">{hospitalName}</div>
            </div>
          </div>

          {/* Desktop Navigation */}
          {isAdminUser ? (
            <nav className="hidden md:flex items-center gap-1 bg-slate-900 p-1 rounded-xl">
              {[
                { id: 'beranda', label: 'Beranda', icon: Home },
                { id: 'jadwal', label: 'Jadwal', icon: Calendar },
                { id: 'tambah', label: 'Tambah', icon: Plus },
                { id: 'kamar', label: 'Tim & Master', icon: Users },
                { id: 'notif', label: 'Notif', icon: Bell, badge: totalAlerts },
                { id: 'laporan', label: 'Laporan', icon: FileText },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <button
                    key={nav.id}
                    onClick={() => {
                      if (nav.id === 'tambah') setOpForm(emptyForm);
                      setActiveTab(nav.id);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition relative ${
                      activeTab === nav.id
                        ? 'bg-teal-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {nav.label}
                    {nav.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black leading-none">
                        {nav.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          ) : (
            <nav className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('unit_antrean')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  activeTab === 'unit_antrean' ? 'bg-teal-600 text-white' : 'text-slate-300'
                }`}
              >
                Antrean Saya
              </button>
              <button
                onClick={() => {
                  setOpForm({ ...emptyForm, originUnit: currentUser.name });
                  setActiveTab('unit_daftar');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  activeTab === 'unit_daftar' ? 'bg-teal-600 text-white' : 'text-slate-300'
                }`}
              >
                + Daftar Operasi
              </button>
            </nav>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {isAdminUser && (
              <>
                <button
                  onClick={handleToggleNotifSound}
                  title={notifSound.enabled ? 'Suara Notifikasi Aktif (Klik untuk bisukan)' : 'Suara Notifikasi Dibisukan (Klik untuk aktifkan)'}
                  className={`p-1.5 sm:p-2 rounded-xl transition ${
                    notifSound.enabled
                      ? 'bg-emerald-600/25 text-emerald-300 hover:bg-emerald-600/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {notifSound.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setActiveTab('notif')}
                  title="Notifikasi & Validasi"
                  className={`md:hidden relative p-1.5 sm:p-2 rounded-xl transition ${
                    activeTab === 'notif'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {totalAlerts > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-slate-950">
                      {totalAlerts}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setTvMode('internal')}
                  title="Display Internal IBS"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1"
                >
                  <Monitor className="w-4 h-4" />
                  <span className="hidden lg:inline">TV Internal</span>
                </button>
                <button
                  onClick={() => setTvMode('waiting')}
                  title="Display Ruang Tunggu"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold flex items-center gap-1"
                >
                  <Tv className="w-4 h-4" />
                  <span className="hidden lg:inline">TV Tunggu</span>
                </button>
              </>
            )}
            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-1.5 sm:p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5 space-y-5 print:hidden">
        {/* BANNER NOTIFIKASI PENDAFTARAN BARU (ADMIN OK) */}
        {isAdminUser && incomingRegAlert?.op && (
          <div
            className={`rounded-2xl p-4 border-2 shadow-md flex flex-wrap items-center justify-between gap-3 ${
              incomingRegAlert.op.priority === 'Cito'
                ? 'bg-rose-600 text-white border-rose-800'
                : 'bg-amber-50 text-amber-950 border-amber-400'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  incomingRegAlert.op.priority === 'Cito'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                <Bell className="w-5 h-5 animate-bounce" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-black uppercase tracking-wider opacity-90">
                  {incomingRegAlert.op.priority === 'Cito'
                    ? '🚨 PENDAFTARAN CITO BARU MASUK'
                    : '🔔 PENDAFTARAN OPERASI BARU MASUK'}
                  {' · '}
                  {incomingRegAlert.op.originUnit || 'Ruangan'} · {incomingRegAlert.receivedAt}
                </div>
                <div className="font-black text-sm sm:text-base mt-0.5 truncate">
                  {incomingRegAlert.op.patientName} — Dx: {incomingRegAlert.op.diagnosis || '-'}
                </div>
                <div className="text-xs opacity-90 truncate">
                  Dr. Bedah: <strong>{incomingRegAlert.op.surgeon || '-'}</strong>
                  {incomingRegAlert.op.procedure
                    ? ` · Tindakan: ${incomingRegAlert.op.procedure}`
                    : ''}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isAlarmRinging && (
                <button
                  onClick={handleStopAlarmSound}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 ${
                    incomingRegAlert.op.priority === 'Cito'
                      ? 'bg-rose-800 hover:bg-rose-900 text-white'
                      : 'bg-amber-200 hover:bg-amber-300 text-amber-950'
                  }`}
                >
                  <VolumeX className="w-3.5 h-3.5" /> Matikan Suara
                </button>
              )}
              <button
                onClick={() => {
                  const target = incomingRegAlert.op;
                  handleStopAlarmSound();
                  setIncomingRegAlert(null);
                  handleStartEditOperation(target);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-sm ${
                  incomingRegAlert.op.priority === 'Cito'
                    ? 'bg-white text-rose-700 hover:bg-rose-50'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
                }`}
              >
                ACC &amp; Plot Sekarang
              </button>
              <button
                onClick={() => {
                  handleStopAlarmSound();
                  setIncomingRegAlert(null);
                }}
                className={`p-2 rounded-xl ${
                  incomingRegAlert.op.priority === 'Cito'
                    ? 'bg-white/15 hover:bg-white/25 text-white'
                    : 'bg-amber-200/70 hover:bg-amber-200 text-amber-900'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* PORTAL POLI / BANGSAL: DAFTAR ANTREAN RUANGAN                    */}
        {/* ================================================================ */}
        {!isAdminUser && activeTab === 'unit_antrean' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">Portal Ruangan</div>
                <h2 className="text-2xl font-black text-slate-900">
                  Antrean Operasi — {currentUser.name}
                </h2>
              </div>
              <button
                onClick={() => {
                  setOpForm({ ...emptyForm, originUnit: currentUser.name, date: todayISO });
                  setActiveTab('unit_daftar');
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Daftar Pasien Baru
              </button>
            </div>

            {myUnitOps.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-sm text-sm text-slate-400">
                Belum ada pendaftaran operasi dari ruangan {currentUser.name}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myUnitOps.map((op) => (
                  <div
                    key={op.id}
                    className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs font-bold text-slate-500">
                            {formatDateShortID(op.date)}
                          </span>
                          {op.room && (
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-[10px] font-black">
                              {formatRoomRoman(op.room)}
                            </span>
                          )}
                          {op.priority === 'Cito' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                              CITO
                            </span>
                          )}
                        </div>
                        <div className="font-black text-slate-900 mt-1 truncate">
                          {op.patientName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          RM {op.rm || '-'} · {op.age ? `${op.age} th` : '-'}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${statusBadgeClass(
                          op.status
                        )}`}
                      >
                        {op.status}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 text-xs space-y-1">
                      <div className="font-bold text-slate-900">{op.procedure}</div>
                      <div className="text-[11px] text-slate-600">Dx: {op.diagnosis || '-'}</div>
                      <div className="text-[11px] text-slate-600">
                        Dr. Bedah: <strong>{op.surgeon || '-'}</strong>
                      </div>
                      {op.status !== 'Menunggu ACC' && (
                        <div className="text-[11px] text-teal-800 font-semibold">
                          Jam:{' '}
                          {op.tentativeTime
                            ? 'Tentatif'
                            : `${op.startTime || '-'} – ${op.endTime || '-'}`}
                        </div>
                      )}
                      {op.status === 'Ditunda' && op.delayReason && (
                        <div className="text-[11px] text-rose-700 font-semibold">
                          Alasan Ditunda: {op.delayReason}
                        </div>
                      )}
                    </div>

                    {op.status === 'Menunggu ACC' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        {confirmDeleteOpId === op.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                handleDeleteOp(op.id);
                                setConfirmDeleteOpId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                            >
                              Yakin Hapus?
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOpId(null)}
                              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteOpId(op.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteOpId(null);
                            handleStartEditOperation(op);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-1"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit Pendaftaran
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB BERANDA (PUSAT KENDALI OK I-VII & PACU)            */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'beranda' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">Ringkasan Operasional</div>
                <h2 className="text-2xl font-black text-slate-900">Beranda IBS</h2>
                <p className="text-xs text-slate-500">{formatDateLongID(todayISO)}</p>
              </div>
              <button
                onClick={() => {
                  setOpForm({ ...emptyForm, date: todayISO });
                  setActiveTab('tambah');
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Tambah Jadwal
              </button>
            </div>

            {/* KPI Harian */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Jadwal Hari Ini</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{todayOps.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Sedang Berjalan</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {todayOps.filter((o) => o.status === 'Berjalan').length}
                </div>
              </div>
              <div
                onClick={() => pendingApprovals.length > 0 && setActiveTab('notif')}
                className={`bg-white rounded-2xl p-4 border shadow-sm transition ${
                  pendingApprovals.length > 0
                    ? 'border-amber-300 bg-amber-50/40 cursor-pointer hover:bg-amber-50'
                    : 'border-slate-100'
                }`}
              >
                <div className="text-xs font-semibold text-slate-500">Menunggu ACC</div>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {pendingApprovals.length}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Kasus Cito Hari Ini</div>
                <div className="text-2xl font-black text-rose-600 mt-1">
                  {todayOps.filter((o) => o.priority === 'Cito').length}
                </div>
              </div>
            </div>

            {/* Daftar Menunggu ACC dari Poli / Bangsal */}
            {pendingApprovals.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-600" />
                    Pendaftaran Baru dari Ruangan ({pendingApprovals.length} Menunggu ACC)
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pendingApprovals.map((op) => (
                    <div
                      key={op.id}
                      className="bg-white rounded-xl p-3 border border-amber-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-900 truncate">{op.patientName}</span>
                          {op.priority === 'Cito' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black">
                              CITO
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">
                          {op.originUnit || '-'} · {op.procedure}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Tgl {formatDateShortID(op.date)} · {op.surgeon || 'Operator belum diisi'}
                        </div>
                      </div>
                      <button
                        onClick={() => handleStartEditOperation(op)}
                        className="px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shrink-0"
                      >
                        ACC &amp; Plot
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Kamar OK 1-7 & PACU (Ringkas, Interaktif & Fleksibel) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {computedRooms.map((r) => {
                const penataName = todayTeamConfig.anesthetistsByRoom?.[r.id] || 'Belum diplot';

                // Kartu khusus PACU (Ruang Pemulihan)
                if (r.isPacu) {
                  const finishedToday = todayOps.filter((o) => o.status === 'Selesai');
                  return (
                    <div
                      key={r.id}
                      className={`bg-white rounded-2xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 transition ${
                        r.isMaint ? 'border-rose-300 bg-rose-50/20' : 'border-sky-200'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 font-mono font-black text-sky-900 text-xs shrink-0">
                              PACU
                            </span>
                            <span className="text-xs font-bold text-slate-600 truncate">
                              {finishedToday.length} Pasien Pemulihan
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                r.isMaint
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  r.isMaint ? 'bg-rose-500' : 'bg-sky-500'
                                }`}
                              />
                              {r.isMaint ? 'Perawatan' : 'Siaga'}
                            </span>
                            <button
                              type="button"
                              title={r.isMaint ? 'Matikan Mode Perawatan' : 'Aktifkan Mode Perawatan'}
                              onClick={() => {
                                const nextMaint = { ...maintenanceRooms, [r.id]: !maintenanceRooms[r.id] };
                                setMaintenanceRooms(nextMaint);
                                saveSettingsToCloud({ maintenanceRooms: nextMaint });
                              }}
                              className={`p-1.5 rounded-lg border transition ${
                                r.isMaint
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <Wrench className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Ruang Pemulihan Pasca Operasi</span>
                          <span className="font-semibold text-slate-700 truncate max-w-[55%]">
                            Penata: {penataName}
                          </span>
                        </div>

                        {finishedToday.length === 0 ? (
                          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                            Belum ada pasien selesai operasi hari ini
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                              Pasien Selesai Hari Ini ({finishedToday.length})
                            </div>
                            {finishedToday.slice(0, 4).map((op) => (
                              <div
                                key={op.id}
                                onClick={() => setSelectedOp(op)}
                                className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-100 cursor-pointer flex items-center justify-between gap-2 text-xs transition"
                              >
                                <div className="min-w-0">
                                  <span className="font-mono font-bold text-sky-800 mr-1.5">
                                    {formatRoomRoman(op.room)}
                                  </span>
                                  <span className="font-bold text-slate-800 truncate">{op.patientName}</span>
                                </div>
                                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                                  {op.endTime}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                // Kartu Kamar Operasi (OK I - OK VII)
                const opsWithRonde = r.ops.map((op, idx) => ({ ...op, rondeNum: idx + 1 }));
                const featuredOp =
                  opsWithRonde.find((o) => o.status === 'Berjalan') ||
                  opsWithRonde.find((o) => o.status === 'Diterima') ||
                  opsWithRonde[opsWithRonde.length - 1] ||
                  null;
                const queueOps = featuredOp
                  ? opsWithRonde.filter((o) => o.id !== featuredOp.id && o.status !== 'Selesai')
                  : [];
                const isFeaturedCito = featuredOp?.priority === 'Cito' && featuredOp?.status !== 'Selesai';

                const cardBorderClass = r.isMaint
                  ? 'border-rose-300 bg-rose-50/20'
                  : isFeaturedCito
                  ? 'border-rose-300'
                  : r.status === 'Digunakan'
                  ? 'border-emerald-300'
                  : 'border-slate-200';

                return (
                  <div
                    key={r.id}
                    className={`bg-white rounded-2xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 transition ${cardBorderClass}`}
                  >
                    <div className="space-y-3">
                      {/* Header Kartu: OK I · Jumlah Jadwal · Status · Perawatan · Tambah (+) */}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono font-black text-slate-900 text-xs shrink-0">
                            {formatRoomRoman(r.id)}
                          </span>
                          <span className="text-xs font-bold text-slate-500 truncate">
                            {r.ops.length} Jadwal
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              r.status === 'Digunakan'
                                ? 'bg-emerald-100 text-emerald-800'
                                : r.status === 'Perawatan'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                r.status === 'Digunakan'
                                  ? 'bg-emerald-500 animate-pulse'
                                  : r.status === 'Perawatan'
                                  ? 'bg-rose-500'
                                  : 'bg-slate-400'
                              }`}
                            />
                            {r.status === 'Digunakan' ? 'Aktif' : r.status}
                          </span>

                          <button
                            type="button"
                            title={r.isMaint ? 'Matikan Mode Perawatan' : 'Aktifkan Mode Perawatan'}
                            onClick={() => {
                              const nextMaint = { ...maintenanceRooms, [r.id]: !maintenanceRooms[r.id] };
                              setMaintenanceRooms(nextMaint);
                              saveSettingsToCloud({ maintenanceRooms: nextMaint });
                            }}
                            className={`p-1.5 rounded-lg border transition ${
                              r.isMaint
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <Wrench className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            title={`Tambah jadwal ke ${r.name}`}
                            onClick={() => {
                              setOpForm({
                                ...emptyForm,
                                date: todayISO,
                                room: r.id,
                                anesthetist: todayTeamConfig.anesthetistsByRoom?.[r.id] || '',
                              });
                              setActiveTab('tambah');
                            }}
                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-700 border border-slate-200 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Info Ringkas Spesialisasi & Penata Anestesi */}
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="truncate">{r.specialty}</span>
                        <span className="font-semibold text-slate-700 truncate max-w-[55%]">
                          Penata: {penataName}
                        </span>
                      </div>

                      {/* Operasi Aktif / Berikutnya */}
                      {featuredOp ? (
                        <div className="space-y-2.5">
                          <div
                            onClick={() => setSelectedOp(featuredOp)}
                            className="cursor-pointer group space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="text-xs font-bold text-slate-500">
                                    Ronde {featuredOp.rondeNum}
                                  </span>
                                  {featuredOp.priority === 'Cito' && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black tracking-wide">
                                      CITO
                                    </span>
                                  )}
                                </div>
                                <div className="font-black text-base text-slate-900 group-hover:text-teal-700 transition truncate">
                                  {featuredOp.patientName}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 truncate">
                                  RM {featuredOp.rm || '-'} · {featuredOp.age ? `${featuredOp.age} th` : '-'}
                                  {featuredOp.originUnit ? ` · ${featuredOp.originUnit}` : ''}
                                </div>
                              </div>

                              <div className="text-right font-mono shrink-0">
                                {featuredOp.tentativeTime ? (
                                  <div className="text-xs font-sans font-bold italic text-slate-500">
                                    Tentatif
                                  </div>
                                ) : (
                                  <>
                                    <div className="text-sm font-black text-slate-900">
                                      {featuredOp.startTime}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      s/d {featuredOp.endTime}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Kotak Tindakan, Operator, & Pokja */}
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 group-hover:border-teal-200 transition space-y-1">
                              <div className="font-bold text-xs text-slate-900 leading-snug">
                                {featuredOp.procedure}
                              </div>
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-slate-600 truncate">
                                  Op: {featuredOp.surgeon || '-'}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-bold text-[10px] shrink-0">
                                  {featuredOp.pokja || 'Belum Pokja'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Ubah Status Cepat Langsung di Kartu */}
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-xs font-semibold text-slate-500">Status:</span>
                            <select
                              value={featuredOp.status}
                              onChange={(e) => {
                                const nextSt = e.target.value;
                                if (nextSt === 'Ditunda') {
                                  setSelectedOp(featuredOp);
                                  setShowDelayPrompt(true);
                                } else {
                                  handleUpdateStatus(featuredOp.id, nextSt);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none ${
                                featuredOp.status === 'Berjalan'
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : featuredOp.status === 'Selesai'
                                  ? 'bg-sky-50 border-sky-300 text-sky-800'
                                  : featuredOp.status === 'Ditunda'
                                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                                  : 'bg-slate-50 border-slate-300 text-slate-700'
                              }`}
                            >
                              <option value="Diterima">Persiapan (Diterima)</option>
                              <option value="Berjalan">Berlangsung (Aktif)</option>
                              <option value="Selesai">Selesai / Pemulihan</option>
                              <option value="Ditunda">Ditunda...</option>
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div className="p-5 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                          Kamar tersedia — belum ada jadwal hari ini
                        </div>
                      )}

                      {/* Antrean Ronde Berikutnya */}
                      {queueOps.length > 0 && (
                        <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                          <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Antrean Ronde Berikutnya ({queueOps.length})
                          </div>
                          {queueOps.map((q) => (
                            <div
                              key={q.id}
                              onClick={() => setSelectedOp(q)}
                              className="px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-100 cursor-pointer flex items-center justify-between gap-2 text-xs transition"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-mono font-bold text-slate-500 shrink-0">
                                  R-{q.rondeNum}:
                                </span>
                                <span className="font-semibold text-slate-800 truncate">
                                  {q.patientName}
                                </span>
                                {q.priority === 'Cito' && (
                                  <span className="px-1 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black shrink-0">
                                    CITO
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-[11px] text-slate-500 shrink-0">
                                {q.tentativeTime ? 'Tentatif' : q.startTime}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB JADWAL OPERASI                                     */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'jadwal' && (() => {
          // Hitung rentang minggu (Senin - Minggu) dari selectedDate
          const [sy, sm, sd] = selectedDate.split('-').map(Number);
          const selDt = new Date(sy, sm - 1, sd);
          const dayOfWeek = selDt.getDay(); // 0=Min, 1=Sen, ...
          const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
          const weekDates = Array.from({ length: 7 }, (_, i) =>
            addDaysISO(selectedDate, mondayOffset + i)
          );

          // Hitung grid kalender bulanan
          const firstDayOfMonth = new Date(sy, sm - 1, 1);
          const daysInMonth = new Date(sy, sm, 0).getDate();
          const leadingBlanks = (firstDayOfMonth.getDay() + 6) % 7; // Mulai Senin
          const monthCells = [
            ...Array.from({ length: leadingBlanks }, () => null),
            ...Array.from({ length: daysInMonth }, (_, i) =>
              formatDateISO(new Date(sy, sm - 1, i + 1))
            ),
          ];

          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-teal-700 uppercase">Penjadwalan</div>
                  <h2 className="text-2xl font-black text-slate-900">Jadwal Operasi</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleCopyWA}
                    className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin WA
                  </button>
                  <button
                    onClick={() => setShowDailyPrintPreview(true)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak Jadwal
                  </button>
                  <button
                    onClick={() => {
                      setOpForm({ ...emptyForm, date: selectedDate });
                      setActiveTab('tambah');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
              </div>

              {/* Bar Kontrol Mode & Tanggal */}
              <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'harian', label: 'Harian' },
                    { id: 'mingguan', label: 'Mingguan' },
                    { id: 'bulanan', label: 'Bulanan' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setCalendarMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        calendarMode === m.id ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setSelectedDate(
                        calendarMode === 'bulanan'
                          ? addMonthsISO(selectedDate, -1)
                          : addDaysISO(selectedDate, calendarMode === 'mingguan' ? -7 : -1)
                      )
                    }
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value || todayISO)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                  />
                  <button
                    onClick={() =>
                      setSelectedDate(
                        calendarMode === 'bulanan'
                          ? addMonthsISO(selectedDate, 1)
                          : addDaysISO(selectedDate, calendarMode === 'mingguan' ? 7 : 1)
                      )
                    }
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedDate(todayISO)}
                    className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 text-xs font-bold"
                  >
                    Hari Ini
                  </button>
                </div>
              </div>

              {/* MODE HARIAN */}
              {calendarMode === 'harian' && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-600">
                    {formatDateLongID(selectedDate)} · {dayOps.length} jadwal operasi
                  </div>

                  {dayOps.length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-sm text-sm text-slate-400">
                      Belum ada jadwal operasi terjadwal pada tanggal ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {dayOps.map((op) => {
                        const conflicts = conflictMap[op.id] || [];
                        return (
                          <div
                            key={op.id}
                            onClick={() => setSelectedOp(op)}
                            className={`bg-white rounded-2xl p-4 border shadow-sm cursor-pointer hover:border-teal-300 transition space-y-2.5 ${
                              conflicts.length > 0 ? 'border-rose-300 bg-rose-50/20' : 'border-slate-100'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 font-mono text-[11px] font-black">
                                    {formatRoomRoman(op.room)}
                                  </span>
                                  <span className="font-mono text-xs font-bold text-slate-700">
                                    {op.tentativeTime ? 'Tentatif' : `${op.startTime}–${op.endTime}`}
                                  </span>
                                  {op.priority === 'Cito' && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                                      CITO
                                    </span>
                                  )}
                                </div>
                                <div className="font-black text-slate-900 mt-1 truncate">{op.patientName}</div>
                                <div className="text-[11px] text-slate-500">
                                  RM {op.rm || '-'} · {op.age ? `${op.age} th` : '-'} · {op.originUnit || '-'}
                                </div>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${statusBadgeClass(op.status)}`}>
                                {op.status}
                              </span>
                            </div>

                            <div className="p-2.5 rounded-xl bg-slate-50 text-xs space-y-1">
                              <div className="font-bold text-slate-900">{op.procedure}</div>
                              <div className="text-[11px] text-slate-600">Dx: {op.diagnosis || '-'}</div>
                              <div className="text-[11px] text-slate-600">
                                Op: <strong>{op.surgeon || '-'}</strong> · {op.pokja || 'Belum Pokja'}
                              </div>
                            </div>

                            {conflicts.length > 0 && (
                              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700 flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                Bentrok: {[...new Set(conflicts)].join(', ')}
                              </div>
                            )}

                            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                              <span>Penata: {op.anesthetist || '-'}</span>
                              <span className="font-bold text-teal-700">Pre-Op: {countPreOpDone(op.preOp)}/5</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* MODE MINGGUAN */}
              {calendarMode === 'mingguan' && (
                <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
                  {weekDates.map((iso) => {
                    const list = operations
                      .filter((o) => o.date === iso && o.status !== 'Menunggu ACC')
                      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
                    const isSelected = iso === selectedDate;
                    const isToday = iso === todayISO;
                    return (
                      <div
                        key={iso}
                        className={`bg-white rounded-2xl p-3 border shadow-sm space-y-2 ${
                          isSelected ? 'border-teal-500 ring-1 ring-teal-500' : 'border-slate-100'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(iso);
                            setCalendarMode('harian');
                          }}
                          className="w-full text-left pb-2 border-b border-slate-100"
                        >
                          <div className="text-[10px] font-bold text-slate-400 uppercase">
                            {new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short' })}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-black ${isToday ? 'text-teal-700' : 'text-slate-900'}`}>
                              {iso.slice(8, 10)}/{iso.slice(5, 7)}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {list.length}
                            </span>
                          </div>
                        </button>

                        <div className="space-y-1.5 max-h-72 overflow-y-auto">
                          {list.length === 0 ? (
                            <div className="text-[11px] text-slate-300 text-center py-4">Kosong</div>
                          ) : (
                            list.map((op) => (
                              <div
                                key={op.id}
                                onClick={() => setSelectedOp(op)}
                                className={`p-2 rounded-xl border text-[11px] cursor-pointer transition ${
                                  op.priority === 'Cito'
                                    ? 'bg-rose-50 border-rose-200 hover:bg-rose-100'
                                    : 'bg-slate-50 border-slate-100 hover:bg-teal-50'
                                }`}
                              >
                                <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                                  <span>{formatRoomRoman(op.room)}</span>
                                  <span>{op.tentativeTime ? 'Tentatif' : op.startTime}</span>
                                </div>
                                <div className="font-bold text-slate-900 truncate mt-0.5">{op.patientName}</div>
                                <div className="text-[10px] text-slate-500 truncate">{op.procedure}</div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* MODE BULANAN */}
              {calendarMode === 'bulanan' && (
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                  <div className="text-sm font-black text-slate-900">
                    {formatMonthLongID(selectedDate.slice(0, 7))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400">
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                      <div key={d} className="py-1">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {monthCells.map((iso, idx) => {
                      if (!iso) return <div key={`blank-${idx}`} className="h-16 rounded-xl bg-slate-50/50" />;
                      const count = operations.filter((o) => o.date === iso && o.status !== 'Menunggu ACC').length;
                      const citoCount = operations.filter(
                        (o) => o.date === iso && o.status !== 'Menunggu ACC' && o.priority === 'Cito'
                      ).length;
                      const isToday = iso === todayISO;
                      const isSel = iso === selectedDate;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            setSelectedDate(iso);
                            setCalendarMode('harian');
                          }}
                          className={`h-16 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                            isSel
                              ? 'border-teal-600 bg-teal-50/50'
                              : isToday
                              ? 'border-teal-300 bg-white'
                              : 'border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          <span className={`text-xs font-black ${isToday ? 'text-teal-700' : 'text-slate-700'}`}>
                            {Number(iso.slice(8, 10))}
                          </span>
                          {count > 0 && (
                            <div className="flex flex-wrap gap-1">
                              <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 text-[9px] font-black leading-none">
                                {count} op
                              </span>
                              {citoCount > 0 && (
                                <span className="px-1 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black leading-none">
                                  {citoCount} C
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* FORM TAMBAH / EDIT JADWAL (ADMIN OK & PENDAFTARAN RUANGAN)       */}
        {/* ================================================================ */}
        {((isAdminUser && activeTab === 'tambah') || (!isAdminUser && activeTab === 'unit_daftar')) && (() => {
          const formDateTeam = teamConfigs[opForm.date] || createDefaultTeamConfig();
          const formLeaveMap = {};
          (formDateTeam.leaves || []).forEach((lv) => {
            formLeaveMap[lv.name] = lv.reason;
          });

          return (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-teal-700 uppercase">
                    {isAdminUser ? 'Penjadwalan IBS' : `Pendaftaran — ${currentUser.name}`}
                  </div>
                  <h2 className="text-2xl font-black text-slate-900">
                    {opForm.id
                      ? opForm.status === 'Menunggu ACC' && isAdminUser
                        ? 'ACC & Plot Jadwal Operasi'
                        : 'Edit Jadwal Operasi'
                      : isAdminUser
                      ? 'Tambah Jadwal Operasi'
                      : 'Daftar Pasien Operasi'}
                  </h2>
                </div>

                {/* Tombol Scan Stiker Pasien */}
                <label className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-sm">
                  <Camera className="w-4 h-4" />
                  {scanningSticker ? 'Membaca Stiker...' : 'Scan Stiker Pasien'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleScanSticker}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Peringatan Bentrok Real-Time (Khusus Admin OK) */}
              {isAdminUser && formConflicts.length > 0 && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 space-y-1.5">
                  <div className="text-xs font-extrabold text-rose-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Terdeteksi Potensi Bentrok Jadwal:
                  </div>
                  {formConflicts.map((w, idx) => (
                    <div key={idx} className="text-xs text-rose-700">• {w}</div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSaveOperation} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-5">
                {/* 1. Identitas Pasien */}
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-teal-800 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                    1. Identitas Pasien
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Pasien *</label>
                      <input
                        type="text"
                        required
                        value={opForm.patientName}
                        onChange={(e) => setOpForm((f) => ({ ...f, patientName: e.target.value }))}
                        placeholder="Contoh: Tn. Slamet Riyadi"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">No. Rekam Medis (RM)</label>
                      <input
                        type="text"
                        value={opForm.rm}
                        onChange={(e) => setOpForm((f) => ({ ...f, rm: e.target.value }))}
                        onBlur={(e) =>
                          setOpForm((f) => ({ ...f, rm: formatRMStandard(e.target.value) }))
                        }
                        placeholder="Contoh: 0-42-18-92"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Umur (Tahun)</label>
                      <input
                        type="number"
                        min="0"
                        max="130"
                        value={opForm.age}
                        onChange={(e) => setOpForm((f) => ({ ...f, age: e.target.value }))}
                        placeholder="Contoh: 54"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">Asal Ruangan / Poli</label>
                      {isAdminUser ? (
                        <select
                          value={opForm.originUnit}
                          onChange={(e) => setOpForm((f) => ({ ...f, originUnit: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="">-- Pilih Ruangan Asal --</option>
                          {units.filter((u) => u.active).map((u) => (
                            <option key={u.id} value={u.name}>{u.name}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          disabled
                          value={currentUser.name}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-600"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Data Klinis & Waktu */}
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-teal-800 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                    2. Data Klinis &amp; Jadwal
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Diagnosa Medis</label>
                      <input
                        type="text"
                        value={opForm.diagnosis}
                        onChange={(e) => setOpForm((f) => ({ ...f, diagnosis: e.target.value }))}
                        placeholder="Contoh: Kolelitiasis"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Rencana Tindakan Operasi *</label>
                      <input
                        type="text"
                        required
                        value={opForm.procedure}
                        onChange={(e) => setOpForm((f) => ({ ...f, procedure: e.target.value }))}
                        placeholder="Contoh: Laparoskopi Kolesistektomi"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Tanggal Operasi *</label>
                      <input
                        type="date"
                        required
                        value={opForm.date}
                        onChange={(e) => setOpForm((f) => ({ ...f, date: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Prioritas</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Elektif', 'Cito'].map((pr) => (
                          <button
                            key={pr}
                            type="button"
                            onClick={() => setOpForm((f) => ({ ...f, priority: pr }))}
                            className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                              opForm.priority === pr
                                ? pr === 'Cito'
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-teal-700 text-white border-teal-700'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}
                          >
                            {pr}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">Dokter Operator</label>
                      <select
                        value={opForm.surgeon}
                        onChange={(e) => setOpForm((f) => ({ ...f, surgeon: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="">-- Pilih Dokter Operator --</option>
                        {activeSurgeons.map((s) => (
                          <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Plotting Kamar & Tim (Khusus Admin OK) */}
                {isAdminUser && (
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold text-teal-800 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                      3. Plotting Kamar OK &amp; Tim Bertugas
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Kamar Operasi</label>
                        <select
                          value={opForm.room}
                          onChange={(e) => {
                            const nextRoom = e.target.value;
                            const mappedPenata = formDateTeam.anesthetistsByRoom?.[nextRoom] || '';
                            setOpForm((f) => ({
                              ...f,
                              room: nextRoom,
                              anesthetist: mappedPenata || f.anesthetist,
                            }));
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                        >
                          {ROOMS_META.filter((r) => !r.isPacu).map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} — {r.specialty}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Jam Mulai</label>
                        <input
                          type="time"
                          value={opForm.startTime}
                          onChange={(e) => setOpForm((f) => ({ ...f, startTime: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Estimasi Selesai</label>
                        <input
                          type="time"
                          value={opForm.endTime}
                          onChange={(e) => setOpForm((f) => ({ ...f, endTime: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(opForm.tentativeTime)}
                        onChange={(e) => setOpForm((f) => ({ ...f, tentativeTime: e.target.checked }))}
                        className="rounded text-teal-600"
                      />
                      Jam masih tentatif (kosongkan kolom jam saat dicetak)
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Dokter Anestesi</label>
                        <select
                          value={opForm.anesthesiologist}
                          onChange={(e) => setOpForm((f) => ({ ...f, anesthesiologist: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="">-- Pilih Dr. Anestesi --</option>
                          {activeAnesthesiologists.map((a) => (
                            <option key={a.id} value={a.name}>{a.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Penata Anestesi</label>
                        <select
                          value={opForm.anesthetist}
                          onChange={(e) => setOpForm((f) => ({ ...f, anesthetist: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="">-- Pilih Penata --</option>
                          {activeAnesthetists.map((a) => (
                            <option key={a.id} value={a.name}>{a.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Pokja / Tim Bertugas</label>
                        <select
                          value={opForm.pokja}
                          onChange={(e) => setOpForm((f) => ({ ...f, pokja: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                        >
                          <option value="">-- Pilih Pokja --</option>
                          {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                            <option key={p} value={`Pokja ${p}`}>Pokja {p}</option>
                          ))}
                          <option value="Tim Cito">Tim Cito (On Call / Luar Jam Kerja)</option>
                        </select>
                      </div>
                    </div>

                    {/* Pratinjau Otomatis Personel Pokja / Tim Cito */}
                    {opForm.pokja && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                        <div className="font-bold text-slate-700">
                          Pratinjau Personel {opForm.pokja} ({formatDateShortID(opForm.date)}):
                        </div>
                        {opForm.pokja === 'Tim Cito' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-700">
                            <div>• Dr. Bedah: <strong>{formDateTeam.onCall?.surgeon || '-'}</strong></div>
                            <div>• Dr. Anestesi: <strong>{formDateTeam.onCall?.anesthesiologist || '-'}</strong></div>
                            <div>• Penata Anestesi: <strong>{formDateTeam.onCall?.anesthetist || '-'}</strong></div>
                            <div>
                              • Perawat On Call:{' '}
                              {[formDateTeam.onCall?.nurse1, formDateTeam.onCall?.nurse2, formDateTeam.onCall?.nurse3]
                                .filter(Boolean)
                                .map((n, i) => (
                                  <span
                                    key={i}
                                    className={`inline-block mr-1.5 font-bold ${
                                      formLeaveMap[n] ? 'text-rose-600 underline' : 'text-slate-900'
                                    }`}
                                  >
                                    {n}{formLeaveMap[n] ? ` (${formLeaveMap[n]})` : ''}
                                  </span>
                                ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {POKJA_ROLES.map((r) => {
                              const n = formDateTeam.pokja?.[opForm.pokja]?.[r.key];
                              if (!n) return null;
                              const isLv = Boolean(formLeaveMap[n]);
                              return (
                                <span
                                  key={r.key}
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-semibold ${
                                    isLv
                                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                                      : 'bg-white border-slate-200 text-slate-700'
                                  }`}
                                >
                                  {r.sub}: <strong>{n}</strong>
                                  {isLv ? ` (${formLeaveMap[n]})` : ''}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Alat Khusus, Checklist Pre-Op & Catatan */}
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-teal-800 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                    {isAdminUser ? '4.' : '3.'} Alat Khusus &amp; Persiapan Pre-Op
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-1.5">Kebutuhan Alat Khusus</div>
                    <div className="flex flex-wrap gap-2">
                      {SPECIAL_EQUIPMENTS.map((eq) => {
                        const active = (opForm.equipment || []).includes(eq);
                        return (
                          <button
                            key={eq}
                            type="button"
                            onClick={() =>
                              setOpForm((f) => ({
                                ...f,
                                equipment: active
                                  ? (f.equipment || []).filter((x) => x !== eq)
                                  : [...(f.equipment || []), eq],
                              }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                              active
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {eq}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-1.5">Checklist Persiapan Pre-Op</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PREOP_CHECKLIST_ITEMS.map((item) => {
                        const checked = Boolean(opForm.preOp?.[item.key]);
                        return (
                          <label
                            key={item.key}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                              checked
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setOpForm((f) => ({
                                  ...f,
                                  preOp: {
                                    ...(f.preOp || createDefaultPreOp(false)),
                                    [item.key]: !checked,
                                  },
                                }))
                              }
                              className="rounded text-teal-600"
                            />
                            {item.label}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Tambahan</label>
                    <textarea
                      rows={2}
                      value={opForm.notes}
                      onChange={(e) => setOpForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Contoh: Siapkan darah PRC 2 kolf / booking ICU..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setOpForm(emptyForm);
                      setActiveTab(isAdminUser ? 'beranda' : 'unit_antrean');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm"
                  >
                    {opForm.id
                      ? opForm.status === 'Menunggu ACC' && isAdminUser
                        ? 'ACC & Simpan ke Jadwal'
                        : 'Simpan Perubahan'
                      : isAdminUser
                      ? 'Simpan Jadwal Operasi'
                      : 'Kirim Pendaftaran ke IBS'}
                  </button>
                </div>
              </form>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB TIM & MASTER DATA                                  */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'kamar' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold text-teal-700 uppercase">Manajemen</div>
              <h2 className="text-2xl font-black text-slate-900">Tim &amp; Master Data IBS</h2>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-200/70 p-1 rounded-2xl w-fit">
              {[
                { id: 'perawat', label: 'Tim Perawat & Pokja' },
                { id: 'anestesi', label: 'Penata Anestesi' },
                { id: 'master', label: 'Master Data & PIN' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setRoomSubTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    roomSubTab === t.id ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* SUB-TAB 1: TIM PERAWAT & POKJA */}
            {roomSubTab === 'perawat' && (
              <div className="space-y-4">
                {/* Kontrol Tanggal Tugas */}
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setTeamDate(addDaysISO(teamDate, -1))}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <input
                      type="date"
                      value={teamDate}
                      onChange={(e) => setTeamDate(e.target.value || todayISO)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                    <button
                      onClick={() => setTeamDate(addDaysISO(teamDate, 1))}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleCopyTeamFromYesterday}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Salin dari kemarin
                    </button>
                    <button
                      onClick={() => setShowTeamPrintPreview(true)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" /> Cetak Jadwal Tim &amp; Penata
                    </button>
                  </div>
                </div>

                {/* Banner Peringatan Pokja (Ijin / Bentrok) */}
                {pokjaAudit.warnings.length > 0 && (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2">
                    <div className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      {pokjaAudit.warnings.length} penugasan perlu ditinjau (warna kuning = bentrok, merah = ijin)
                    </div>
                    <div className="space-y-1.5">
                      {pokjaAudit.warnings.map((w, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 text-xs text-amber-900 bg-white/70 px-3 py-1.5 rounded-lg">
                          <span>• {w.text}</span>
                          <button
                            onClick={() =>
                              updateTeamConfig((cfg) => ({
                                ...cfg,
                                pokja: {
                                  ...cfg.pokja,
                                  [w.pokja]: { ...cfg.pokja[w.pokja], [w.roleKey]: '' },
                                },
                              }))
                            }
                            className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[11px] shrink-0"
                          >
                            Kosongkan
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Papan Tim Pokja (Tanpa Blokir Dropdown, Tanda Warna Bentrok/Ijin) */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">Papan Tim Pokja (1–7)</h3>
                    <span className="text-xs font-bold text-teal-700">{pokjaAudit.filledSlots}/35 slot terisi</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse min-w-[1050px]">
                      <thead>
                        <tr className="bg-teal-50/70 border-b border-slate-200 text-xs">
                          <th className="sticky left-0 z-10 bg-teal-50 p-3 text-left font-bold text-slate-600 w-36">Peran</th>
                          {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                            <th key={p} className="p-3 text-left font-black text-teal-800">Pokja {p}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {POKJA_ROLES.map((role) => (
                          <tr key={role.key}>
                            <td className="sticky left-0 z-10 bg-white p-3 border-r border-slate-100">
                              <div className="text-xs font-bold text-slate-900">{role.label}</div>
                              <div className="text-[11px] text-slate-400">{role.sub}</div>
                            </td>
                            {[1, 2, 3, 4, 5, 6, 7].map((p) => {
                              const pKey = `Pokja ${p}`;
                              const val = currentTeamConfig.pokja?.[pKey]?.[role.key] || '';
                              const onLeave = val && pokjaAudit.leaveMap[val];
                              const locs = val ? pokjaAudit.nurseLocations[val] || [] : [];
                              const isDup = locs.length > 1;
                              return (
                                <td key={pKey} className="p-2">
                                  <select
                                    value={val}
                                    onChange={(e) =>
                                      updateTeamConfig((cfg) => ({
                                        ...cfg,
                                        pokja: {
                                          ...cfg.pokja,
                                          [pKey]: { ...(cfg.pokja?.[pKey] || {}), [role.key]: e.target.value },
                                        },
                                      }))
                                    }
                                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                                      onLeave
                                        ? 'bg-rose-50 border-rose-400 text-rose-800'
                                        : isDup
                                        ? 'bg-amber-50 border-amber-400 text-amber-900'
                                        : 'bg-white border-slate-200 text-slate-800'
                                    }`}
                                  >
                                    <option value="">-- Pilih Perawat --</option>
                                    {activeNurses.map((n) => (
                                      <option key={n.id} value={n.name}>{n.name}</option>
                                    ))}
                                  </select>
                                  {onLeave && (
                                    <div className="text-[10px] font-bold text-rose-600 mt-0.5">Ijin: {onLeave}</div>
                                  )}
                                  {!onLeave && isDup && (
                                    <div className="text-[10px] font-bold text-amber-700 mt-0.5">
                                      Bentrok: {locs.filter((l) => l.pokja !== pKey).map((l) => l.pokja).join(', ')}
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tim On Call (3 Perawat On Call), Shift Sore, & Tabel Ijin */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Tim On Call */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Tim On Call (3 Perawat)</h3>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Dokter Bedah On Call</label>
                        <select
                          value={currentTeamConfig.onCall?.surgeon || ''}
                          onChange={(e) => updateTeamConfig((c) => ({ ...c, onCall: { ...c.onCall, surgeon: e.target.value } }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        >
                          <option value="">-- Pilih --</option>
                          {activeSurgeons.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Dokter Anestesi On Call</label>
                        <select
                          value={currentTeamConfig.onCall?.anesthesiologist || ''}
                          onChange={(e) => updateTeamConfig((c) => ({ ...c, onCall: { ...c.onCall, anesthesiologist: e.target.value } }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        >
                          <option value="">-- Pilih --</option>
                          {activeAnesthesiologists.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Penata Anestesi On Call</label>
                        <select
                          value={currentTeamConfig.onCall?.anesthetist || ''}
                          onChange={(e) => updateTeamConfig((c) => ({ ...c, onCall: { ...c.onCall, anesthetist: e.target.value } }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        >
                          <option value="">-- Pilih --</option>
                          {activeAnesthetists.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                        </select>
                      </div>
                      {['nurse1', 'nurse2', 'nurse3'].map((nk, idx) => {
                        const val = currentTeamConfig.onCall?.[nk] || '';
                        const isLeave = val && pokjaAudit.leaveMap[val];
                        return (
                          <div key={nk}>
                            <label className="block font-bold text-slate-600 mb-1">Perawat On Call {idx + 1}</label>
                            <select
                              value={val}
                              onChange={(e) =>
                                updateTeamConfig((c) => ({
                                  ...c,
                                  onCall: { ...c.onCall, [nk]: e.target.value },
                                }))
                              }
                              className={`w-full px-3 py-2 rounded-xl border ${
                                isLeave ? 'bg-rose-50 border-rose-400 text-rose-800' : 'border-slate-200 bg-white'
                              }`}
                            >
                              <option value="">-- Pilih Perawat --</option>
                              {activeNurses.map((n) => (
                                <option key={n.id} value={n.name}>{n.name}</option>
                              ))}
                            </select>
                            {isLeave && (
                              <div className="text-[10px] font-bold text-rose-600 mt-0.5">
                                Ijin: {isLeave}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dinas Sore */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Dinas Sore (1 Perawat)</h3>
                    <div className="space-y-2.5 text-xs">
                      {(() => {
                        const val = currentTeamConfig.shiftSore?.[0] || '';
                        const isLeave = val && pokjaAudit.leaveMap[val];
                        return (
                          <div>
                            <label className="block font-bold text-slate-600 mb-1">
                              Perawat Dinas Sore (14:00 – 21:00 WIB)
                            </label>
                            <select
                              value={val}
                              onChange={(e) =>
                                updateTeamConfig((c) => ({
                                  ...c,
                                  shiftSore: [e.target.value],
                                }))
                              }
                              className={`w-full px-3 py-2 rounded-xl border ${
                                isLeave ? 'bg-rose-50 border-rose-400 text-rose-800' : 'border-slate-200 bg-white'
                              }`}
                            >
                              <option value="">-- Pilih Perawat --</option>
                              {activeNurses.map((n) => <option key={n.id} value={n.name}>{n.name}</option>)}
                            </select>
                            {isLeave && (
                              <div className="text-[10px] font-bold text-rose-600 mt-1">
                                Ijin: {isLeave}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                      <p className="text-[11px] text-slate-400">
                        Hanya 1 perawat jaga dinas sore (bukan tim operasi).
                      </p>
                    </div>
                  </div>

                  {/* Tabel Ijin / Cuti / Libur */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Tabel Libur / Ijin / Cuti / Pelatihan</h3>
                    <div className="space-y-2 text-xs">
                      <select
                        value={leaveNurse}
                        onChange={(e) => setLeaveNurse(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="">-- Pilih Perawat --</option>
                        {activeNurses.map((n) => <option key={n.id} value={n.name}>{n.name}</option>)}
                      </select>
                      <div className="flex gap-2">
                        <select
                          value={leaveReason}
                          onChange={(e) => setLeaveReason(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        >
                          <option value="Libur Lepas Jaga">Libur Lepas Jaga</option>
                          <option value="Cuti Tahunan">Cuti Tahunan</option>
                          <option value="Sakit">Sakit</option>
                          <option value="Pelatihan / Dinas Luar">Pelatihan / Dinas Luar</option>
                          <option value="Ijin Pribadi">Ijin Pribadi</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleAddLeave}
                          className="px-3.5 py-2 rounded-xl bg-teal-700 text-white font-bold"
                        >
                          Tambah
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {(currentTeamConfig.leaves || []).length === 0 ? (
                        <div className="text-xs text-slate-400">Tidak ada perawat ijin pada tanggal ini.</div>
                      ) : (
                        (currentTeamConfig.leaves || []).map((lv) => (
                          <div key={lv.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                            <div>
                              <div className="font-bold text-rose-900">{lv.name}</div>
                              <div className="text-[11px] text-rose-700">{lv.reason}</div>
                            </div>
                            <button onClick={() => handleRemoveLeave(lv.id)} className="text-rose-600 hover:text-rose-800 p-1">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: PENATA ANESTESI (OK 1-7 & PACU) */}
            {roomSubTab === 'anestesi' && (
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Plotting Penata Anestesi (OK 1–7 & PACU)</h3>
                    <p className="text-xs text-slate-500">Tanggal tugas: {formatDateLongID(teamDate)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
                      {ROOMS_META.filter((r) => currentTeamConfig.anesthetistsByRoom?.[r.id]).length}/8 terisi
                    </span>
                    <button
                      onClick={() => setShowTeamPrintPreview(true)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" /> Cetak Jadwal Tim &amp; Penata
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {ROOMS_META.map((rm) => (
                    <div key={rm.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div>
                        <div className="font-black text-slate-900 text-sm">{rm.name}</div>
                        <div className="text-[11px] text-slate-500">{rm.specialty}</div>
                      </div>
                      <select
                        value={currentTeamConfig.anesthetistsByRoom?.[rm.id] || ''}
                        onChange={(e) =>
                          updateTeamConfig((cfg) => ({
                            ...cfg,
                            anesthetistsByRoom: { ...(cfg.anesthetistsByRoom || {}), [rm.id]: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        <option value="">-- Pilih Penata --</option>
                        {activeAnesthetists.map((a) => (
                          <option key={a.id} value={a.name}>{a.name}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 4: MASTER DATA & PENGATURAN PIN / RSUD */}
            {roomSubTab === 'master' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'surgeons', label: `Dokter Bedah (${staff.surgeons.length})` },
                    { id: 'anesthesiologists', label: `Dr. Anestesi (${staff.anesthesiologists.length})` },
                    { id: 'anesthetists', label: `Penata (${staff.anesthetists.length})` },
                    { id: 'nurses', label: `Perawat (${staff.nurses.length})` },
                    { id: 'units', label: `Akun & PIN Ruangan (${units.length})` },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { setMasterCat(cat.id); setEditingStaff(null); setNewStaffName(''); setNewStaffRole(''); }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                        masterCat === cat.id
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {masterCat === 'units' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Identitas RSUD, Logo, PIN Admin, & Reset Data */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-900 text-sm">Identitas RSUD, Logo & PIN Admin</h3>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Nama Rumah Sakit / Instalasi</label>
                          <input
                            type="text"
                            value={hospitalNameInput}
                            onChange={(e) => setHospitalNameInput(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Alamat & Telepon (Kop Cetak)</label>
                          <input
                            type="text"
                            value={hospitalAddressInput}
                            onChange={(e) => setHospitalAddressInput(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">PIN Admin OK</label>
                          <input
                            type="text"
                            value={adminPinInput}
                            onChange={(e) => setAdminPinInput(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleUpdateHospitalIdentity}
                          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold"
                        >
                          Simpan Pengaturan RSUD & PIN Admin
                        </button>
                      </div>

                      <div className="pt-4 border-t border-slate-100 space-y-2.5">
                        <div className="text-xs font-bold text-slate-700">Logo RSUD (Otomatis dikompres)</div>
                        <div className="flex items-center gap-3">
                          <SiapOkLogo customLogo={customLogo} size="md" />
                          <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                            <Upload className="w-4 h-4" /> Upload Logo RSUD
                            <input type="file" accept="image/*" onChange={handleUploadHospitalLogo} className="hidden" />
                          </label>
                          {customLogo && (
                            <button
                              type="button"
                              onClick={() => {
                                setCustomLogo('');
                                saveSettingsToCloud({ customLogo: '' });
                                showToast('Kembali ke logo bawaan SIAP-OK');
                              }}
                              className="text-xs font-bold text-rose-600"
                            >
                              Hapus Logo
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <Database className="w-4 h-4 text-teal-700" /> Backup &amp; Restore Database (.json)
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            {operations.length} jadwal · {units.length} ruang
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Cadangkan seluruh data jadwal operasi, susunan tim Pokja, master staf, dan pengaturan PIN ke file JSON.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleExportBackupJSON}
                            className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" /> Unduh Backup (.json)
                          </button>
                          <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" /> Pulihkan dari File (.json)
                            <input
                              type="file"
                              accept=".json,application/json"
                              onChange={handleSelectRestoreFile}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {pendingRestoreData && (
                          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-xs">
                            <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                              Konfirmasi Pemulihan Data Backup
                            </div>
                            <div className="space-y-1 text-amber-900/90 text-[11px]">
                              <div>
                                File: <strong className="font-mono">{pendingRestoreData.fileName}</strong>
                              </div>
                              {pendingRestoreData.exportedAt && (
                                <div>
                                  Dibuat pada:{' '}
                                  <strong>
                                    {new Date(pendingRestoreData.exportedAt).toLocaleString('id-ID')}
                                  </strong>
                                </div>
                              )}
                              <div>
                                Isi data:{' '}
                                <strong>{pendingRestoreData.data.operations?.length || 0} jadwal operasi</strong> ·{' '}
                                <strong>{pendingRestoreData.data.units?.length || 0} ruangan</strong> ·{' '}
                                <strong>
                                  {(pendingRestoreData.data.staff?.surgeons?.length || 0) +
                                    (pendingRestoreData.data.staff?.anesthesiologists?.length || 0) +
                                    (pendingRestoreData.data.staff?.anesthetists?.length || 0) +
                                    (pendingRestoreData.data.staff?.nurses?.length || 0)}{' '}
                                  staf
                                </strong>
                              </div>
                              <p className="text-rose-700 font-semibold pt-0.5">
                                Data saat ini di browser akan digantikan dengan isi file backup tersebut.
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={handleConfirmRestore}
                                className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold"
                              >
                                Ya, Pulihkan Sekarang
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingRestoreData(null)}
                                className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-bold border border-slate-200"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-100 space-y-2">
                        <div className="text-xs font-bold text-rose-700">Persiapan Mulai Pakai (Go-Live)</div>
                        {resetConfirmOpen ? (
                          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                            <p className="text-xs text-rose-800 font-semibold">
                              Yakin hapus seluruh jadwal operasi contoh & data ijin simulasi? (Master staf & 18 ruangan tetap aman.)
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={handleClearSampleData}
                                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                              >
                                Ya, Kosongkan Sekarang
                              </button>
                              <button
                                onClick={() => setResetConfirmOpen(false)}
                                className="px-3 py-1.5 rounded-lg bg-white text-slate-700 text-xs font-bold border"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setResetConfirmOpen(true)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Kosongkan Data Contoh
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Kelola 18 Akun Ruangan & PIN */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-900 text-sm">Daftar Akun & PIN Ruangan ({units.length})</h3>
                      <form onSubmit={handleSaveUnitAccount} className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={newUnitName}
                          onChange={(e) => setNewUnitName(e.target.value)}
                          placeholder="Nama Ruangan / Poli"
                          className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          value={newUnitPin}
                          onChange={(e) => setNewUnitPin(e.target.value)}
                          placeholder="PIN"
                          className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                        />
                        <button type="submit" className="px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold">
                          {editingUnitId ? 'Update' : 'Tambah'}
                        </button>
                      </form>

                      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                        {units.map((u) => (
                          <div key={u.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                            <div>
                              <span className={`font-bold ${u.active ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                                {u.name}
                              </span>
                              <span className="ml-2 px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-600">
                                PIN: {u.pin}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => { setEditingUnitId(u.id); setNewUnitName(u.name); setNewUnitPin(u.pin); }}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleToggleUnitActive(u.id)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                                  u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {u.active ? 'Aktif' : 'Off'}
                              </button>
                              <button
                                onClick={() => handleDeleteUnitAccount(u.id)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* CRUD Master Staf */
                  <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                    <form onSubmit={handleSaveStaff} className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={newStaffName}
                        onChange={(e) => setNewStaffName(e.target.value)}
                        placeholder="Nama lengkap beserta gelar..."
                        className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <input
                        type="text"
                        value={newStaffRole}
                        onChange={(e) => setNewStaffRole(e.target.value)}
                        placeholder="Spesialisasi / Peran"
                        className="w-44 px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <button type="submit" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold">
                        {editingStaff ? 'Simpan Edit' : '+ Tambah Staf'}
                      </button>
                    </form>

                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={masterSearch}
                        onChange={(e) => setMasterSearch(e.target.value)}
                        placeholder="Cari nama staf..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>

                    <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                      {staff[masterCat]
                        .filter((s) => s.name.toLowerCase().includes(masterSearch.toLowerCase()))
                        .map((s) => (
                          <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                            <div>
                              <div className={`font-bold ${s.active ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                                {s.name}
                              </div>
                              <div className="text-[11px] text-slate-500">{s.role}</div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => { setEditingStaff(s); setNewStaffName(s.name); setNewStaffRole(s.role); }}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleToggleStaffActive(s.id)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                                  s.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {s.active ? 'Aktif' : 'Nonaktif'}
                              </button>
                              <button
                                onClick={() => handleDeleteStaff(s.id)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB NOTIFIKASI                                         */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'notif' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold text-teal-700 uppercase">Pusat Peringatan</div>
              <h2 className="text-2xl font-black text-slate-900">Notifikasi & Validasi</h2>
            </div>

            {/* Pengaturan Suara Notifikasi Pendaftaran (Elektif & Cito) */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-xl ${
                      notifSound.enabled ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {notifSound.enabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Suara &amp; Alarm Notifikasi Pendaftaran
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Berbunyi otomatis saat ada pendaftaran Elektif atau Cito baru masuk (saat aplikasi terbuka)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleNotifSound}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    notifSound.enabled
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  {notifSound.enabled ? 'Suara Aktif' : 'Dibisukan'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nada Pendaftaran Elektif</label>
                  <select
                    value={notifSound.electiveTone}
                    onChange={(e) => setNotifSound((prev) => ({ ...prev, electiveTone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
                  >
                    {ELECTIVE_TONES.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-rose-700 mb-1">Nada Pendaftaran CITO (Darurat)</label>
                  <select
                    value={notifSound.citoTone}
                    onChange={(e) => setNotifSound((prev) => ({ ...prev, citoTone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/40 font-semibold text-rose-900"
                  >
                    {CITO_TONES.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Durasi Bunyi Berulang</label>
                  <select
                    value={Number(notifSound.repeatDurationSec ?? 30)}
                    onChange={(e) =>
                      setNotifSound((prev) => ({ ...prev, repeatDurationSec: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
                  >
                    <option value={0}>Sekali saja (1x)</option>
                    <option value={15}>Berulang 15 Detik</option>
                    <option value={30}>Berulang 30 Detik</option>
                    <option value={60}>Berulang 60 Detik</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tingkat Volume</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'normal', label: 'Normal' },
                      { id: 'loud', label: 'Nyaring' },
                      { id: 'max', label: 'Maksimal' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setNotifSound((prev) => ({ ...prev, volume: v.id }))}
                        className={`py-2 rounded-xl text-[11px] font-bold border transition ${
                          notifSound.volume === v.id
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(notifSound.voiceAnnounce)}
                    onChange={(e) =>
                      setNotifSound((prev) => ({ ...prev, voiceAnnounce: e.target.checked }))
                    }
                    className="rounded text-teal-600"
                  />
                  Bacakan pengumuman suara otomatis (Bahasa Indonesia)
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  {isAlarmRinging && (
                    <button
                      type="button"
                      onClick={handleStopAlarmSound}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <VolumeX className="w-3.5 h-3.5" /> Hentikan Alarm
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleTestNotifAlert('Elektif')}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Tes Elektif
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestNotifAlert('Cito')}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Bell className="w-3.5 h-3.5" /> Tes Alarm Cito
                  </button>
                </div>
              </div>
            </div>

            {/* Push Notifikasi HP (Mode Latar Belakang / Layar Terkunci) */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                    <Bell className="w-4 h-4 text-teal-700" />
                    Push Notifikasi HP (Saat Aplikasi Ditutup / Layar Terkunci)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Aktifkan di HP Admin OK agar pendaftaran Elektif &amp; Cito tetap masuk ke bilah notifikasi HP beserta getar.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    pushPermission === 'granted'
                      ? 'bg-emerald-100 text-emerald-800'
                      : pushPermission === 'denied'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {pushPermission === 'granted'
                    ? pushToken
                      ? 'FCM Aktif di HP Ini'
                      : 'Izin Aktif (Lokal)'
                    : pushPermission === 'denied'
                    ? 'Izin Diblokir'
                    : 'Belum Aktif'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={pushLoading}
                  onClick={handleEnablePushNotifications}
                  className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm"
                >
                  {pushLoading
                    ? 'Menghubungkan...'
                    : pushPermission === 'granted'
                    ? 'Perbarui Koneksi Push HP Ini'
                    : 'Aktifkan Notifikasi HP'}
                </button>
                {pushPermission === 'granted' && (
                  <button
                    type="button"
                    onClick={handleTestServerPush}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Tes Push ke HP
                  </button>
                )}
              </div>
              {pushError && (
                <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 font-semibold">
                  {pushError}
                </div>
              )}
              {!FCM_VAPID_KEY && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  <strong>Catatan Setup:</strong> Notifikasi HP + getar saat aplikasi terbuka sudah aktif. Untuk menerima notifikasi saat aplikasi ditutup total, isi <code>FCM_VAPID_KEY</code> di <code>App.jsx</code> dan tambahkan <code>FIREBASE_SERVICE_ACCOUNT_JSON</code> di Vercel.
                </p>
              )}
            </div>

            {totalAlerts === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-sm text-sm font-semibold text-slate-500">
                Semua jadwal dan susunan tim aman tanpa bentrok.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingApprovals.map((op) => (
                  <div key={op.id} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="text-xs">
                      <div className="font-extrabold text-amber-900">Pendaftaran Menunggu ACC · {op.originUnit}</div>
                      <div className="text-amber-800">{op.patientName} — {op.procedure} ({op.priority})</div>
                    </div>
                    <button
                      onClick={() => handleStartEditOperation(op)}
                      className="px-3 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold shrink-0"
                    >
                      ACC & Plot
                    </button>
                  </div>
                ))}

                {Object.entries(conflictMap).map(([opId, reasons]) => {
                  const op = operations.find((o) => o.id === opId);
                  if (!op) return null;
                  return (
                    <div
                      key={opId}
                      onClick={() => setSelectedOp(op)}
                      className="bg-rose-50 border border-rose-200 rounded-2xl p-4 cursor-pointer text-xs"
                    >
                      <div className="font-extrabold text-rose-900">Bentrok Jadwal: {op.patientName} ({op.room})</div>
                      <div className="text-rose-700 mt-0.5">{[...new Set(reasons)].join(' · ')}</div>
                    </div>
                  );
                })}

                {pokjaAudit.warnings.map((w, idx) => (
                  <div key={idx} className="bg-white border border-amber-300 rounded-2xl p-4 text-xs text-amber-900">
                    <strong>Papan Tim Pokja:</strong> {w.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB LAPORAN BULANAN                                    */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'laporan' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">Indikator Mutu & Rekapitulasi</div>
                <h2 className="text-2xl font-black text-slate-900">Laporan Bulanan — {hospitalName}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowMonthlyPrintPreview(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Cetak Laporan
                </button>
                <button
                  onClick={handleExportExcel}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-4 h-4" /> Unduh Excel
                </button>
              </div>
            </div>

            {/* Filter Periode Bulan & Kamar OK */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Periode Bulan</label>
                <input
                  type="month"
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value || todayISO.slice(0, 7))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter Kamar OK</label>
                <select
                  value={reportRoom}
                  onChange={(e) => setReportRoom(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                >
                  <option value="ALL">Semua Kamar (OK 1 – OK 7)</option>
                  {ROOMS_META.filter((r) => !r.isPacu).map((r) => (
                    <option key={r.id} value={r.id}>{r.name} — {r.specialty}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Ringkasan KPI Bulanan */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Total Operasi</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{monthlyReport.total}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Selesai</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">{monthlyReport.selesai}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Kasus Cito</div>
                <div className="text-2xl font-black text-rose-600 mt-1">{monthlyReport.cito}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Ditunda</div>
                <div className="text-2xl font-black text-amber-600 mt-1">{monthlyReport.ditunda}</div>
              </div>
            </div>

            {monthlyReport.delayedList.length > 0 && (
              <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                      Laporan Penundaan Operasi (Indikator Mutu IBS)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Rincian identitas pasien, diagnosa, dokter operator, dan alasan penundaan
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                    Total {monthlyReport.delayedList.length} Kasus Ditunda
                  </span>
                </div>

                {/* Ringkasan per Alasan */}
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(monthlyReport.delaySummary).map(([reason, count]) => (
                    <span
                      key={reason}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900"
                    >
                      {reason}: <strong className="text-rose-700">{count}</strong>
                    </span>
                  ))}
                </div>

                {/* Tabel Rincian Penundaan */}
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs min-w-[760px]">
                    <thead>
                      <tr className="bg-amber-50/80 border-b border-amber-200 text-amber-950 font-extrabold text-[11px]">
                        <th className="p-2.5 text-center w-10">No</th>
                        <th className="p-2.5 w-28">Tgl / Kamar</th>
                        <th className="p-2.5">Identitas Pasien</th>
                        <th className="p-2.5">Diagnosa &amp; Tindakan</th>
                        <th className="p-2.5">Dokter Operator</th>
                        <th className="p-2.5">Alasan Penundaan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {monthlyReport.delayedList.map((op, idx) => (
                        <tr key={op.id} className="hover:bg-amber-50/30">
                          <td className="p-2.5 text-center font-mono text-slate-500">{idx + 1}</td>
                          <td className="p-2.5 font-mono text-[11px]">
                            <div className="font-bold text-slate-800">{formatDateShortID(op.date)}</div>
                            <div className="text-slate-500">{op.room || '-'} · {op.startTime}</div>
                          </td>
                          <td className="p-2.5">
                            <div className="font-bold text-slate-900">{op.patientName}</div>
                            <div className="text-[11px] text-slate-500">
                              RM {op.rm || '-'} · {op.age ? `${op.age} th` : '-'} · {op.originUnit || '-'}
                            </div>
                          </td>
                          <td className="p-2.5">
                            <div className="font-bold text-slate-800">{op.diagnosis || '-'}</div>
                            <div className="text-[11px] text-slate-500">Rencana: {op.procedure}</div>
                          </td>
                          <td className="p-2.5 font-semibold text-slate-800">{op.surgeon || '-'}</td>
                          <td className="p-2.5">
                            <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-[11px]">
                              {op.delayReason || 'Tidak disebutkan'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 10 Besar Kasus per Diagnosa & per Tindakan */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* 10 Besar Diagnosa */}
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                    10 Besar Kasus per Diagnosa
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {formatMonthLongID(reportMonth)}
                  </span>
                </div>
                {monthlyReport.top10Diagnoses.length === 0 ? (
                  <div className="text-xs text-slate-400 py-6 text-center">
                    Belum ada data diagnosa pada periode ini.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {monthlyReport.top10Diagnoses.map((item, idx) => {
                      const maxCount = monthlyReport.top10Diagnoses[0]?.count || 1;
                      const barWidth = Math.max(8, Math.round((item.count / maxCount) * 100));
                      return (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 ${
                                  idx < 3
                                    ? 'bg-teal-700 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="font-bold text-slate-800 truncate">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                              <span className="font-extrabold text-teal-800">{item.count} kasus</span>
                              <span className="text-slate-400">({item.pct}%)</span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${barWidth}%` }}
                              className="h-full bg-teal-600 rounded-full"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 10 Besar Tindakan */}
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                    10 Besar Kasus per Tindakan
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {formatMonthLongID(reportMonth)}
                  </span>
                </div>
                {monthlyReport.top10Procedures.length === 0 ? (
                  <div className="text-xs text-slate-400 py-6 text-center">
                    Belum ada data tindakan pada periode ini.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {monthlyReport.top10Procedures.map((item, idx) => {
                      const maxCount = monthlyReport.top10Procedures[0]?.count || 1;
                      const barWidth = Math.max(8, Math.round((item.count / maxCount) * 100));
                      return (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 ${
                                  idx < 3
                                    ? 'bg-sky-700 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="font-bold text-slate-800 truncate">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                              <span className="font-extrabold text-sky-800">{item.count} kasus</span>
                              <span className="text-slate-400">({item.pct}%)</span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${barWidth}%` }}
                              className="h-full bg-sky-600 rounded-full"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Kamar</th>
                    <th className="p-3">Pasien / RM</th>
                    <th className="p-3">Tindakan</th>
                    <th className="p-3">Operator</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlyReport.list.map((op) => (
                    <tr key={op.id}>
                      <td className="p-3 font-mono">{formatDateShortID(op.date)} {op.startTime}</td>
                      <td className="p-3 font-bold">{op.room}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{op.patientName}</div>
                        <div className="text-[11px] text-slate-500">RM {op.rm || '-'}</div>
                      </td>
                      <td className="p-3">{op.procedure}</td>
                      <td className="p-3">{op.surgeon || '-'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(op.status)}`}>
                          {op.status}
                        </span>
                        {op.status === 'Ditunda' && op.delayReason && (
                          <div className="text-[10px] text-rose-600 mt-0.5">{op.delayReason}</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION MOBILE (KHUSUS ADMIN OK) */}
      {isAdminUser && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 rounded-t-2xl shadow-[0_-6px_24px_rgba(15,23,42,0.08)] px-2 pt-1.5 pb-2.5 print:hidden">
          <div className="grid grid-cols-5 items-end max-w-md mx-auto">
            {[
              { id: 'beranda', label: 'Beranda', icon: Home },
              { id: 'jadwal', label: 'Jadwal', icon: Calendar },
              { id: 'tambah', label: 'Tambah', icon: Plus, center: true },
              { id: 'kamar', label: 'Tim', icon: Users },
              { id: 'laporan', label: 'Laporan', icon: FileText },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              if (item.center) {
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setOpForm(emptyForm);
                      setActiveTab('tambah');
                    }}
                    className="flex flex-col items-center justify-end group"
                  >
                    <div
                      className={`-mt-6 w-12 h-12 rounded-full bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-lg shadow-teal-700/30 ring-4 ring-white flex items-center justify-center transition-transform active:scale-95 ${
                        isActive ? 'scale-105 from-teal-700 to-emerald-800' : ''
                      }`}
                    >
                      <Icon className="w-6 h-6" strokeWidth={2.5} />
                    </div>
                    <span
                      className={`text-[10px] mt-1 leading-none ${
                        isActive ? 'text-teal-700 font-bold' : 'text-slate-500 font-semibold'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className="flex flex-col items-center justify-center gap-0.5 py-0.5 transition active:scale-95"
                >
                  <div
                    className={`px-3 py-1 rounded-full transition-colors ${
                      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
                  </div>
                  <span
                    className={`text-[10px] leading-none ${
                      isActive ? 'text-teal-700 font-bold' : 'text-slate-500 font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* MODAL DETAIL OPERASI */}
      {liveSelectedOp && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => { setSelectedOp(null); setShowDelayPrompt(false); setConfirmDeleteOpId(null); }}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="text-xs font-bold text-teal-700">
                  {liveSelectedOp.room || 'Belum diplot'} · {formatDateShortID(liveSelectedOp.date)} (
                  {liveSelectedOp.tentativeTime
                    ? 'Tentatif'
                    : `${liveSelectedOp.startTime}-${liveSelectedOp.endTime}`}
                  )
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{liveSelectedOp.patientName}</h3>
                <p className="text-xs text-slate-500">
                  RM {liveSelectedOp.rm || '-'} · {liveSelectedOp.age || '-'} tahun · {liveSelectedOp.priority}
                  {liveSelectedOp.originUnit ? ` · ${liveSelectedOp.originUnit}` : ''}
                </p>
              </div>
              <button
                onClick={() => { setSelectedOp(null); setShowDelayPrompt(false); setConfirmDeleteOpId(null); }}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 text-xs space-y-1.5">
              <div><strong>Diagnosa:</strong> {liveSelectedOp.diagnosis || '-'}</div>
              <div><strong>Tindakan:</strong> {liveSelectedOp.procedure}</div>
              <div><strong>Operator:</strong> {liveSelectedOp.surgeon || '-'}</div>
              <div><strong>Dr. Anestesi:</strong> {liveSelectedOp.anesthesiologist || '-'}</div>
              <div><strong>Penata / Pokja:</strong> {liveSelectedOp.anesthetist || '-'} · {liveSelectedOp.pokja || '-'}</div>
              {(liveSelectedOp.equipment || []).length > 0 && (
                <div><strong>Alat Khusus:</strong> {liveSelectedOp.equipment.join(', ')}</div>
              )}
              {liveSelectedOp.notes && <div><strong>Catatan:</strong> {liveSelectedOp.notes}</div>}
              {liveSelectedOp.status === 'Ditunda' && liveSelectedOp.delayReason && (
                <div className="text-rose-700"><strong>Alasan Ditunda:</strong> {liveSelectedOp.delayReason}</div>
              )}
            </div>

            {/* Checklist Pre-Op Interaktif */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><ClipboardCheck className="w-4 h-4 text-teal-700" /> Checklist Pre-Op</span>
                <span className="text-teal-700">{countPreOpDone(liveSelectedOp.preOp)}/5</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PREOP_CHECKLIST_ITEMS.map((item) => {
                  const checked = Boolean(liveSelectedOp.preOp?.[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleTogglePreOp(liveSelectedOp.id, item.key)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                        checked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{item.label}</span>
                      {checked && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ubah Status */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">Ubah Status Operasi</div>
              <div className="grid grid-cols-2 gap-2">
                {['Diterima', 'Berjalan', 'Selesai'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatus(liveSelectedOp.id, st)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      liveSelectedOp.status === st
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  onClick={() => setShowDelayPrompt(true)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    liveSelectedOp.status === 'Ditunda'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  Ditunda
                </button>
              </div>

              {showDelayPrompt && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                  <div className="font-bold text-amber-900">Pilih Alasan Penundaan (Indikator Mutu)</div>
                  <select
                    value={delayReasonPreset}
                    onChange={(e) => setDelayReasonPreset(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white"
                  >
                    {DELAY_REASON_PRESETS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  {delayReasonPreset === 'Lainnya' && (
                    <input
                      type="text"
                      value={delayReasonCustom}
                      onChange={(e) => setDelayReasonCustom(e.target.value)}
                      placeholder="Tuliskan alasan penundaan..."
                      className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white"
                    />
                  )}
                  <button
                    onClick={() => {
                      const finalReason =
                        delayReasonPreset === 'Lainnya'
                          ? delayReasonCustom.trim() || 'Lainnya'
                          : delayReasonPreset;
                      handleUpdateStatus(liveSelectedOp.id, 'Ditunda', finalReason);
                      setDelayReasonCustom('');
                    }}
                    className="w-full py-2 rounded-lg bg-amber-600 text-white font-bold"
                  >
                    Simpan Status Ditunda
                  </button>
                </div>
              )}
            </div>

            {/* Footer Modal: Hapus 2 Langkah + Edit Jadwal */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap justify-between items-center gap-2">
              {confirmDeleteOpId === liveSelectedOp.id ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { handleDeleteOp(liveSelectedOp.id); setConfirmDeleteOpId(null); }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                  >
                    Yakin Hapus?
                  </button>
                  <button
                    onClick={() => setConfirmDeleteOpId(null)}
                    className="text-xs font-bold text-slate-500"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteOpId(liveSelectedOp.id)}
                  className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setConfirmDeleteOpId(null); handleStartEditOperation(liveSelectedOp); }}
                  className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Jadwal
                </button>
                <button
                  onClick={() => { setSelectedOp(null); setShowDelayPrompt(false); setConfirmDeleteOpId(null); }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU & CETAK JADWAL TIM PERAWAT & PENATA ANESTESI */}
      {showTeamPrintPreview && (() => {
        const pokjaRows = [
          { key: 'perawat1', label: '1. ASISTEN BEDAH 1 (DRP)' },
          { key: 'perawat2', label: 'ASISTEN BEDAH 2' },
          { key: 'perawat3', label: '2. SCRUB NURSE (INSTRUMEN)' },
          { key: 'perawat4', label: '3. PERAWAT SIRKULER 1' },
          { key: 'perawat5', label: '4. PERAWAT SIRKULER 2' },
        ].filter((r) =>
          teamPrintShowExtraRows
            ? true
            : r.key !== 'perawat5' ||
              [1, 2, 3, 4, 5, 6, 7].some((p) => currentTeamConfig.pokja?.[`Pokja ${p}`]?.perawat5)
        );
        const leftRooms = ['OK 1', 'OK 2', 'OK 3', 'OK 4'];
        const rightRooms = ['OK 5', 'OK 6', 'OK 7', 'PACU'];
        const dinasSoreNurse = currentTeamConfig.shiftSore?.[0] || '';
        const onCallNurses = [
          currentTeamConfig.onCall?.nurse1,
          currentTeamConfig.onCall?.nurse2,
          currentTeamConfig.onCall?.nurse3,
        ].filter(Boolean);
        const leaveList = currentTeamConfig.leaves || [];
        const printedTimeStr = nowClock
          .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          .replace(':', '.');

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto print:overflow-visible">
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 6mm;
                }
                html, body {
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  -webkit-text-size-adjust: 100% !important;
                  text-size-adjust: 100% !important;
                }
                #team-schedule-print-sheet {
                  position: static !important;
                  width: 100% !important;
                  max-width: none !important;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  border: 0 !important;
                  font-size: 9.5pt !important;
                }
                #team-schedule-print-sheet .overflow-x-auto {
                  overflow: visible !important;
                }
                #team-schedule-print-sheet h1 { font-size: 13.5pt !important; }
                #team-schedule-print-sheet h2 { font-size: 11pt !important; }
                #team-schedule-print-sheet table {
                  width: 100% !important;
                  font-size: 8.5pt !important;
                  table-layout: auto !important;
                }
                #team-schedule-print-sheet th,
                #team-schedule-print-sheet td {
                  padding: 3.5px 3px !important;
                  white-space: normal !important;
                  word-wrap: break-word !important;
                  overflow-wrap: break-word !important;
                }
              }
            `}</style>

            {/* Toolbar Kontrol Cetak Tim */}
            <div className="max-w-5xl mx-auto mb-3 bg-slate-900 text-white rounded-2xl px-4 py-3 space-y-2.5 shadow-lg print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                    Pratinjau Cetak Jadwal Tim &amp; Penata
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={teamPrintShowExtraRows}
                      onChange={(e) => setTeamPrintShowExtraRows(e.target.checked)}
                      className="rounded text-teal-500"
                    />
                    Tampilkan baris Sirkuler 2
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      handlePrintSheet(
                        'team-schedule-print-sheet',
                        `Jadwal Tim IBS - ${formatDateLongID(teamDate)}`,
                        `Jadwal-Tim-IBS-${teamDate}`,
                        'portrait'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Printer className="w-4 h-4" /> Cetak / Simpan PDF
                  </button>
                  <button
                    onClick={() =>
                      handleDownloadPrintableHTML(
                        'team-schedule-print-sheet',
                        `Jadwal Tim IBS - ${formatDateLongID(teamDate)}`,
                        `Jadwal-Tim-IBS-${teamDate}`,
                        false,
                        'portrait'
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Unduh Lembar Cetak
                  </button>
                  <button
                    onClick={() => setShowTeamPrintPreview(false)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
                  >
                    <X className="w-4 h-4" /> Tutup
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                <input
                  type="text"
                  value={headIbsName}
                  onChange={(e) => setHeadIbsName(e.target.value)}
                  onBlur={() => saveSettingsToCloud({ headIbsName })}
                  placeholder="Nama Kepala IBS (opsional untuk tanda tangan)..."
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400"
                />
                <input
                  type="text"
                  value={headRoomIbsName}
                  onChange={(e) => setHeadRoomIbsName(e.target.value)}
                  onBlur={() => saveSettingsToCloud({ headRoomIbsName })}
                  placeholder="Nama Kepala Ruang IBS (opsional untuk tanda tangan)..."
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Lembar Kertas Resmi Jadwal Tim & Penata */}
            <div
              id="team-schedule-print-sheet"
              className="max-w-5xl mx-auto bg-white text-slate-900 rounded-xl shadow-2xl p-5 sm:p-8 border border-slate-200 print:border-0 print:rounded-none space-y-4"
            >
              {/* Kop Surat RSUD */}
              <div className="kop-row flex items-center gap-4 pb-3 border-b-2 border-slate-900">
                <div className="kop-logo w-16 h-16 shrink-0 flex items-center justify-center">
                  {customLogo ? (
                    <img src={customLogo} alt="Logo RSUD" className="w-full h-full object-contain" />
                  ) : (
                    <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none">
                      <circle cx="32" cy="32" r="29" fill="#E6F4EA" stroke="#15803D" strokeWidth="2.5" />
                      <circle cx="32" cy="32" r="23" stroke="#166534" strokeWidth="1.2" strokeDasharray="3 2" />
                      <path d="M32 18V46M18 32H46" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="32" cy="32" r="5" fill="#FACC15" />
                    </svg>
                  )}
                </div>
                <div className="kop-text flex-1 text-center pr-0 sm:pr-12">
                  <h1 className="text-lg sm:text-xl font-black tracking-wide text-slate-900 uppercase">
                    {hospitalName}
                  </h1>
                  <p className="sub text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide mt-0.5">
                    INSTALASI BEDAH SENTRAL (IBS) · JADWAL DINAS HARIAN
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-600 mt-0.5">{hospitalAddress}</p>
                </div>
              </div>

              {/* Judul & Tanggal */}
              <div className="meta-row flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 underline uppercase tracking-wide">
                    JADWAL TIM PERAWAT POKJA &amp; PENATA ANESTESI
                  </h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Hari / Tanggal: <span className="font-semibold">{formatDateLongID(teamDate)}</span>
                  </p>
                </div>
                <div className="meta-right text-xs font-mono text-slate-700">
                  Dicetak: <strong>{printedTimeStr} WIB</strong>
                </div>
              </div>

              {/* Tabel 1: Susunan Tim Pokja 1-7 */}
              <div>
                <div className="sec-head mb-1.5">
                  <span className="sec-title text-xs font-black uppercase">A. Susunan Tim Perawat Pokja (1 – 7)</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-800 text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                        <th className="border border-slate-800 py-1.5 px-2 text-left">PERAN</th>
                        {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                          <th key={p} className="border border-slate-800 py-1.5 px-1.5 text-center">
                            POKJA {p}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pokjaRows.map((row) => (
                        <tr key={row.key}>
                          <td className="border border-slate-800 py-1.5 px-2 font-bold bg-slate-50">
                            {row.label}
                          </td>
                          {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                            <td key={p} className="border border-slate-800 py-1.5 px-1.5 text-center">
                              {currentTeamConfig.pokja?.[`Pokja ${p}`]?.[row.key] || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabel 2: Penata Anestesi per Kamar OK & PACU */}
              <div>
                <div className="sec-head mb-1.5">
                  <span className="sec-title text-xs font-black uppercase">B. Plotting Penata Anestesi (OK I – VII &amp; PACU)</span>
                </div>
                <div className="two-col-grid grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[leftRooms, rightRooms].map((group, gIdx) => (
                    <table key={gIdx} className="w-full border-collapse border border-slate-800 text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                          <th className="border border-slate-800 py-1.5 px-2 text-center w-20">KAMAR</th>
                          <th className="border border-slate-800 py-1.5 px-2 text-left">PENATA ANESTESI</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.map((rm) => (
                          <tr key={rm}>
                            <td className="border border-slate-800 py-1.5 px-2 text-center font-mono font-bold">
                              {formatRoomRoman(rm)}
                            </td>
                            <td className="border border-slate-800 py-1.5 px-2 font-semibold">
                              {currentTeamConfig.anesthetistsByRoom?.[rm] || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ))}
                </div>
              </div>

              {/* Bagian C: Tim On Call Cito, Dinas Sore, & Libur/Ijin */}
              <div className="two-col-grid grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="cito-box border border-slate-800 p-2.5 text-xs space-y-1">
                  <div className="cito-box-title font-black uppercase border-b border-slate-300 pb-1">
                    C. Tim On Call Cito &amp; Dinas Sore
                  </div>
                  <div><strong>Dr. Bedah On Call:</strong> {currentTeamConfig.onCall?.surgeon || '-'}</div>
                  <div><strong>Dr. Anestesi On Call:</strong> {currentTeamConfig.onCall?.anesthesiologist || '-'}</div>
                  <div><strong>Penata On Call:</strong> {currentTeamConfig.onCall?.anesthetist || '-'}</div>
                  <div><strong>Perawat On Call:</strong> {onCallNurses.length > 0 ? onCallNurses.join(', ') : '-'}</div>
                  <div><strong>Perawat Dinas Sore:</strong> {dinasSoreNurse || '-'}</div>
                </div>

                <div className="cito-box border border-slate-800 p-2.5 text-xs space-y-1">
                  <div className="cito-box-title font-black uppercase border-b border-slate-300 pb-1">
                    D. Perawat Libur / Ijin / Cuti / Pelatihan
                  </div>
                  {leaveList.length === 0 ? (
                    <div className="text-slate-500 italic">Tidak ada perawat ijin / cuti pada tanggal ini.</div>
                  ) : (
                    leaveList.map((lv, idx) => (
                      <div key={lv.id}>
                        {idx + 1}. <strong>{lv.name}</strong> ({lv.reason})
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Tanda Tangan Ganda */}
              <div className="sign-dual flex justify-between pt-4 px-2 sm:px-6">
                <div className="sign-box w-56 text-center text-xs">
                  <p>Mengetahui,</p>
                  <p className="font-bold mt-0.5">Kepala Instalasi Bedah Sentral</p>
                  <div className="sign-space h-14" />
                  <p className="font-bold underline uppercase">
                    {headIbsName.trim() || '( ........................................ )'}
                  </p>
                </div>
                <div className="sign-box w-56 text-center text-xs">
                  <p>Bondowoso, {formatDateLongID(teamDate)}</p>
                  <p className="font-bold mt-0.5">Kepala Ruang IBS</p>
                  <div className="sign-space h-14" />
                  <p className="font-bold underline uppercase">
                    {headRoomIbsName.trim() || '( ........................................ )'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL PRATINJAU & CETAK JADWAL OPERASI HARIAN */}
      {showDailyPrintPreview && (() => {
        const printableOps = dayOps
          .filter((o) => includeDelayedInPrint || o.status !== 'Ditunda')
          .slice()
          .sort((a, b) => {
            const roomOrder = (r) => ROOMS_META.findIndex((m) => m.id === r);
            const diffRoom = roomOrder(a.room) - roomOrder(b.room);
            if (diffRoom !== 0) return diffRoom;
            return opSortMinutes(a) - opSortMinutes(b);
          });
        const rondeCounter = {};
        const rowsWithRonde = printableOps.map((op) => {
          const rKey = op.room || 'UNASSIGNED';
          rondeCounter[rKey] = (rondeCounter[rKey] || 0) + 1;
          return { ...op, ronde: rondeCounter[rKey] };
        });
        const printedTimeStr = nowClock
          .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          .replace(':', '.');

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto print:overflow-visible">
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 6mm;
                }
                html, body {
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  -webkit-text-size-adjust: 100% !important;
                  text-size-adjust: 100% !important;
                }
                #daily-schedule-print-sheet {
                  position: static !important;
                  width: 100% !important;
                  max-width: none !important;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  border: 0 !important;
                  font-size: 9.5pt !important;
                }
                #daily-schedule-print-sheet .overflow-x-auto {
                  overflow: visible !important;
                }
                #daily-schedule-print-sheet h1 { font-size: 13.5pt !important; }
                #daily-schedule-print-sheet h2 { font-size: 11pt !important; }
                #daily-schedule-print-sheet p,
                #daily-schedule-print-sheet .meta-right { font-size: 9pt !important; }
                #daily-schedule-print-sheet table {
                  width: 100% !important;
                  font-size: 8.5pt !important;
                  table-layout: auto !important;
                }
                #daily-schedule-print-sheet th {
                  font-size: 8pt !important;
                  padding: 3.5px 3px !important;
                }
                #daily-schedule-print-sheet td {
                  font-size: 8.5pt !important;
                  padding: 3.5px 3px !important;
                  white-space: normal !important;
                  word-wrap: break-word !important;
                  overflow-wrap: break-word !important;
                }
              }
            `}</style>

            {/* Toolbar Kontrol Cetak (Tidak ikut tercetak) */}
            <div className="max-w-5xl mx-auto mb-3 bg-slate-900 text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg print:hidden">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                  Pratinjau Cetak Jadwal Harian
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeDelayedInPrint}
                    onChange={(e) => setIncludeDelayedInPrint(e.target.checked)}
                    className="rounded text-teal-500"
                  />
                  Sertakan status Ditunda
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handlePrintSheet(
                      'daily-schedule-print-sheet',
                      `Jadwal Operasi Harian - ${formatDateLongID(selectedDate)}`,
                      `Jadwal-Operasi-${selectedDate}`,
                      'portrait'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" /> Cetak / Simpan PDF
                </button>
                <button
                  onClick={() =>
                    handleDownloadPrintableHTML(
                      'daily-schedule-print-sheet',
                      `Jadwal Operasi Harian - ${formatDateLongID(selectedDate)}`,
                      `Jadwal-Operasi-${selectedDate}`,
                      false,
                      'portrait'
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Unduh Lembar Cetak
                </button>
                <button
                  onClick={() => setShowDailyPrintPreview(false)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> Tutup
                </button>
              </div>
            </div>

            {/* Lembar Kertas Resmi */}
            <div
              id="daily-schedule-print-sheet"
              className="max-w-5xl mx-auto bg-white text-slate-900 rounded-xl shadow-2xl p-5 sm:p-8 border border-slate-200 print:border-0 print:rounded-none"
            >
              {/* Kop Surat RSUD */}
              <div className="kop-row flex items-center gap-4 pb-3.5 border-b-2 border-slate-900">
                <div className="kop-logo w-16 h-16 shrink-0 flex items-center justify-center">
                  {customLogo ? (
                    <img src={customLogo} alt="Logo RSUD" className="w-full h-full object-contain" />
                  ) : (
                    <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none">
                      <circle cx="32" cy="32" r="29" fill="#E6F4EA" stroke="#15803D" strokeWidth="2.5" />
                      <circle cx="32" cy="32" r="23" stroke="#166534" strokeWidth="1.2" strokeDasharray="3 2" />
                      <path d="M32 18V46M18 32H46" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="32" cy="32" r="5" fill="#FACC15" />
                    </svg>
                  )}
                </div>

                <div className="kop-text flex-1 text-center pr-0 sm:pr-12">
                  <h1 className="text-lg sm:text-xl font-black tracking-wide text-slate-900 uppercase">
                    {hospitalName}
                  </h1>
                  <p className="sub text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide mt-0.5">
                    {hospitalName.toUpperCase().includes('KOESNADI')
                      ? 'RUMAH SAKIT UMUM DAERAH DR. H. KOESNADI BONDOWOSO · INSTALASI BEDAH SENTRAL (IBS)'
                      : 'INSTALASI BEDAH SENTRAL (IBS) · PELAYANAN BEDAH TERPADU'}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-600 mt-0.5">
                    {hospitalAddress}
                  </p>
                </div>
              </div>

              {/* Judul Dokumen & Info Tanggal */}
              <div className="meta-row mt-4 mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 underline uppercase tracking-wide">
                    DAFTAR JADWAL TINDAKAN OPERASI HARIAN
                  </h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Hari / Tanggal: <span className="font-semibold">{formatDateLongID(selectedDate)}</span>
                  </p>
                </div>
                <div className="meta-right text-xs font-mono text-slate-700">
                  Total Operasi: <strong className="font-sans font-extrabold">{rowsWithRonde.length} Pasien</strong>
                  <span className="mx-2 text-slate-400">|</span>
                  Dicetak: <strong>{printedTimeStr} WIB</strong>
                </div>
              </div>

              {/* Tabel 10 Kolom */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-slate-800 text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[11px]">
                      <th className="border border-slate-800 py-2.5 px-2 text-center w-14">OK</th>
                      <th className="border border-slate-800 py-2.5 px-1.5 text-center w-14">RONDE</th>
                      <th className="border border-slate-800 py-2.5 px-2 text-center w-16">JAM</th>
                      <th className="border border-slate-800 py-2.5 px-2.5 text-left">NAMA PASIEN</th>
                      <th className="border border-slate-800 py-2.5 px-1.5 text-center w-14">UMUR</th>
                      <th className="border border-slate-800 py-2.5 px-2.5 text-left">DIAGNOSA</th>
                      <th className="border border-slate-800 py-2.5 px-2.5 text-left">RENCANA TINDAKAN</th>
                      <th className="border border-slate-800 py-2.5 px-2.5 text-left">DOKTER OPERATOR</th>
                      <th className="border border-slate-800 py-2.5 px-2 text-center">ASAL RUANGAN</th>
                      <th className="border border-slate-800 py-2.5 px-2 text-center w-20">POKJA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowsWithRonde.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="border border-slate-800 py-8 text-center text-slate-500">
                          Belum ada jadwal operasi terjadwal pada tanggal {formatDateLongID(selectedDate)}.
                        </td>
                      </tr>
                    ) : (
                      rowsWithRonde.map((op) => (
                        <tr key={op.id} className="align-middle">
                          <td className="border border-slate-800 py-2 px-2 text-center font-mono font-extrabold text-slate-900">
                            {formatRoomRoman(op.room)}
                          </td>
                          <td className="border border-slate-800 py-2 px-1.5 text-center font-mono text-slate-800">
                            {op.ronde}
                          </td>
                          <td className="border border-slate-800 py-2 px-2 text-center font-mono font-extrabold text-slate-900">
                            {op.tentativeTime ? '' : op.startTime || ''}
                          </td>
                          <td className="border border-slate-800 py-2 px-2.5 font-extrabold text-slate-900">
                            {op.patientName}
                            {op.priority === 'Cito' && (
                              <span className="badge-cito ml-1.5 px-1 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-black uppercase">
                                CITO
                              </span>
                            )}
                          </td>
                          <td className="border border-slate-800 py-2 px-1.5 text-center text-slate-800">
                            {op.age ? op.age : '—'}
                          </td>
                          <td className="border border-slate-800 py-2 px-2.5 text-slate-800">
                            {op.diagnosis || '-'}
                          </td>
                          <td className="border border-slate-800 py-2 px-2.5 font-extrabold text-slate-900">
                            {op.procedure}
                          </td>
                          <td className="border border-slate-800 py-2 px-2.5 font-bold text-slate-900">
                            {op.surgeon || '-'}
                          </td>
                          <td className="border border-slate-800 py-2 px-2 text-center text-slate-800">
                            {op.originUnit || '-'}
                          </td>
                          <td className="border border-slate-800 py-2 px-2 text-center font-extrabold text-slate-900">
                            {op.pokja || '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL PRATINJAU & CETAK LAPORAN BULANAN IBS */}
      {showMonthlyPrintPreview && (() => {
        const sortedMonthly = monthlyReport.list
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
        const printedTimeStr = nowClock
          .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          .replace(':', '.');
        const roomFilterLabel =
          reportRoom === 'ALL'
            ? 'Semua Kamar Operasi (OK 1 – OK 7)'
            : `${formatRoomRoman(reportRoom)} (${ROOMS_META.find((r) => r.id === reportRoom)?.specialty || ''})`;

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto print:overflow-visible">
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 6mm;
                }
                html, body {
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  -webkit-text-size-adjust: 100% !important;
                  text-size-adjust: 100% !important;
                }
                #monthly-report-print-sheet {
                  position: static !important;
                  width: 100% !important;
                  max-width: none !important;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  border: 0 !important;
                  font-size: 9.5pt !important;
                }
                #monthly-report-print-sheet .overflow-x-auto {
                  overflow: visible !important;
                }
                #monthly-report-print-sheet h1 { font-size: 13.5pt !important; }
                #monthly-report-print-sheet h2 { font-size: 11pt !important; }
                #monthly-report-print-sheet table {
                  width: 100% !important;
                  font-size: 8.5pt !important;
                  table-layout: auto !important;
                }
                #monthly-report-print-sheet th,
                #monthly-report-print-sheet td {
                  padding: 3.5px 3px !important;
                  white-space: normal !important;
                  word-wrap: break-word !important;
                  overflow-wrap: break-word !important;
                }
              }
            `}</style>

            {/* Toolbar Kontrol Cetak */}
            <div className="max-w-5xl mx-auto mb-3 bg-slate-900 text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg print:hidden">
              <div>
                <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                  Pratinjau Cetak Laporan Bulanan
                </span>
                <p className="text-[11px] text-slate-300">
                  Periode {formatMonthLongID(reportMonth)} · {roomFilterLabel}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    handlePrintSheet(
                      'monthly-report-print-sheet',
                      `Laporan Bulanan IBS - ${formatMonthLongID(reportMonth)}`,
                      `Laporan-Bulanan-IBS-${reportMonth}`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" /> Cetak / Simpan PDF
                </button>
                <button
                  onClick={() =>
                    handleDownloadPrintableHTML(
                      'monthly-report-print-sheet',
                      `Laporan Bulanan IBS - ${formatMonthLongID(reportMonth)}`,
                      `Laporan-Bulanan-IBS-${reportMonth}`
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Unduh Lembar Cetak
                </button>
                <button
                  onClick={() => setShowMonthlyPrintPreview(false)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> Tutup
                </button>
              </div>
            </div>

            {/* Lembar Kertas Resmi Laporan Bulanan */}
            <div
              id="monthly-report-print-sheet"
              className="max-w-5xl mx-auto bg-white text-slate-900 rounded-xl shadow-2xl p-5 sm:p-8 border border-slate-200 print:border-0 print:rounded-none space-y-4"
            >
              {/* Kop Surat RSUD */}
              <div className="kop-row flex items-center gap-4 pb-3.5 border-b-2 border-slate-900">
                <div className="kop-logo w-16 h-16 shrink-0 flex items-center justify-center">
                  {customLogo ? (
                    <img src={customLogo} alt="Logo RSUD" className="w-full h-full object-contain" />
                  ) : (
                    <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none">
                      <circle cx="32" cy="32" r="29" fill="#E6F4EA" stroke="#15803D" strokeWidth="2.5" />
                      <circle cx="32" cy="32" r="23" stroke="#166534" strokeWidth="1.2" strokeDasharray="3 2" />
                      <path d="M32 18V46M18 32H46" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="32" cy="32" r="5" fill="#FACC15" />
                    </svg>
                  )}
                </div>

                <div className="kop-text flex-1 text-center pr-0 sm:pr-12">
                  <h1 className="text-lg sm:text-xl font-black tracking-wide text-slate-900 uppercase">
                    {hospitalName}
                  </h1>
                  <p className="sub text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide mt-0.5">
                    INSTALASI BEDAH SENTRAL (IBS) · LAPORAN KEGIATAN & INDIKATOR MUTU
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-600 mt-0.5">
                    {hospitalAddress}
                  </p>
                </div>
              </div>

              {/* Judul Laporan Bulanan & Periode */}
              <div className="meta-row flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 underline uppercase tracking-wide">
                    LAPORAN BULANAN TINDAKAN OPERASI
                  </h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Periode: <strong className="font-bold">{formatMonthLongID(reportMonth)}</strong> · {roomFilterLabel}
                  </p>
                </div>
                <div className="meta-right text-xs font-mono text-slate-700">
                  Dicetak: <strong>{printedTimeStr} WIB</strong>
                </div>
              </div>

              {/* Ringkasan KPI Bulanan (Cetak) */}
              <div className="kpi-grid grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="kpi-box border border-slate-400 rounded-lg p-2.5 bg-slate-50">
                  <div className="lbl text-[10px] font-bold text-slate-600 uppercase">Total Operasi</div>
                  <div className="val text-lg font-black text-slate-900">{monthlyReport.total}</div>
                </div>
                <div className="kpi-box border border-slate-400 rounded-lg p-2.5 bg-slate-50">
                  <div className="lbl text-[10px] font-bold text-slate-600 uppercase">Tindakan Selesai</div>
                  <div className="val text-lg font-black text-emerald-700">{monthlyReport.selesai}</div>
                </div>
                <div className="kpi-box border border-slate-400 rounded-lg p-2.5 bg-slate-50">
                  <div className="lbl text-[10px] font-bold text-slate-600 uppercase">Kasus Cito</div>
                  <div className="val text-lg font-black text-rose-700">{monthlyReport.cito}</div>
                </div>
                <div className="kpi-box border border-slate-400 rounded-lg p-2.5 bg-slate-50">
                  <div className="lbl text-[10px] font-bold text-slate-600 uppercase">Operasi Ditunda</div>
                  <div className="val text-lg font-black text-amber-700">{monthlyReport.ditunda}</div>
                </div>
              </div>

              {/* Laporan Rincian Penundaan Operasi */}
              {monthlyReport.delayedList.length > 0 && (
                <div className="delay-box border border-slate-800 rounded-lg p-3 bg-amber-50/50 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-slate-900 uppercase">
                      Laporan Penundaan Operasi (Indikator Mutu IBS) — {monthlyReport.delayedList.length} Kasus
                    </div>
                    <div className="text-[10px] text-slate-700">
                      {Object.entries(monthlyReport.delaySummary)
                        .map(([reason, count]) => `${reason} (${count})`)
                        .join(' · ')}
                    </div>
                  </div>
                  <table className="w-full border-collapse border border-slate-800 text-[11px] bg-white">
                    <thead>
                      <tr className="bg-amber-100/80 text-slate-900 font-extrabold uppercase text-[10px]">
                        <th className="border border-slate-800 py-1.5 px-1.5 text-center w-9">NO</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-center w-24">TGL / OK</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">IDENTITAS PASIEN</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">DIAGNOSA &amp; TINDAKAN</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">DOKTER OPERATOR</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">ALASAN PENUNDAAN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyReport.delayedList.map((op, idx) => (
                        <tr key={op.id} className="align-middle">
                          <td className="border border-slate-800 py-1.5 px-1.5 text-center font-mono">
                            {idx + 1}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 text-center font-mono text-[10px]">
                            <div>{formatDateShortID(op.date)}</div>
                            <div className="font-bold">{formatRoomRoman(op.room)} ({op.startTime})</div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2">
                            <div className="font-extrabold text-slate-900">{op.patientName}</div>
                            <div className="text-[10px] text-slate-600">
                              RM: {op.rm || '-'} · {op.age ? `${op.age} th` : '-'} · {op.originUnit || '-'}
                            </div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2">
                            <div className="font-bold text-slate-900">{op.diagnosis || '-'}</div>
                            <div className="text-[10px] text-slate-600">Tindakan: {op.procedure}</div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 font-semibold">
                            {op.surgeon || '-'}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 font-bold text-rose-800">
                            {op.delayReason || 'Tidak disebutkan'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabel 10 Besar Diagnosa & Tindakan (Cetak) */}
              <div className="top10-grid grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="top10-card">
                  <h3 className="text-[11px] font-extrabold text-slate-900 uppercase mb-1.5">
                    10 Besar Kasus per Diagnosa
                  </h3>
                  <table className="w-full border-collapse border border-slate-800 text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                        <th className="border border-slate-800 py-1.5 px-1.5 text-center w-10">NO</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">DIAGNOSA</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-center w-16">JUMLAH</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-center w-14">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyReport.top10Diagnoses.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-800 py-3 text-center text-slate-500">
                            Tidak ada data diagnosa.
                          </td>
                        </tr>
                      ) : (
                        monthlyReport.top10Diagnoses.map((item, idx) => (
                          <tr key={item.label}>
                            <td className="border border-slate-800 py-1 px-1.5 text-center font-mono">{idx + 1}</td>
                            <td className="border border-slate-800 py-1 px-2 font-semibold">{item.label}</td>
                            <td className="border border-slate-800 py-1 px-2 text-center font-bold">{item.count}</td>
                            <td className="border border-slate-800 py-1 px-2 text-center font-mono">{item.pct}%</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="top10-card">
                  <h3 className="text-[11px] font-extrabold text-slate-900 uppercase mb-1.5">
                    10 Besar Kasus per Tindakan
                  </h3>
                  <table className="w-full border-collapse border border-slate-800 text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                        <th className="border border-slate-800 py-1.5 px-1.5 text-center w-10">NO</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-left">JENIS TINDAKAN</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-center w-16">JUMLAH</th>
                        <th className="border border-slate-800 py-1.5 px-2 text-center w-14">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyReport.top10Procedures.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-800 py-3 text-center text-slate-500">
                            Tidak ada data tindakan.
                          </td>
                        </tr>
                      ) : (
                        monthlyReport.top10Procedures.map((item, idx) => (
                          <tr key={item.label}>
                            <td className="border border-slate-800 py-1 px-1.5 text-center font-mono">{idx + 1}</td>
                            <td className="border border-slate-800 py-1 px-2 font-semibold">{item.label}</td>
                            <td className="border border-slate-800 py-1 px-2 text-center font-bold">{item.count}</td>
                            <td className="border border-slate-800 py-1 px-2 text-center font-mono">{item.pct}%</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabel Rincian Operasi Bulanan */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-slate-800 text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                      <th className="border border-slate-800 py-2 px-1.5 text-center w-9">NO</th>
                      <th className="border border-slate-800 py-2 px-2 text-center w-24">TGL / JAM</th>
                      <th className="border border-slate-800 py-2 px-1.5 text-center w-14">OK</th>
                      <th className="border border-slate-800 py-2 px-2 text-left">NAMA PASIEN</th>
                      <th className="border border-slate-800 py-2 px-2 text-center w-24">RM / UMUR</th>
                      <th className="border border-slate-800 py-2 px-2 text-center">ASAL RUANG</th>
                      <th className="border border-slate-800 py-2 px-2 text-left">DIAGNOSA & TINDAKAN</th>
                      <th className="border border-slate-800 py-2 px-2 text-left">DOKTER OPERATOR</th>
                      <th className="border border-slate-800 py-2 px-2 text-center w-24">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMonthly.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="border border-slate-800 py-8 text-center text-slate-500">
                          Tidak ada data tindakan operasi pada periode {formatMonthLongID(reportMonth)}.
                        </td>
                      </tr>
                    ) : (
                      sortedMonthly.map((op, idx) => (
                        <tr key={op.id} className="align-middle">
                          <td className="border border-slate-800 py-1.5 px-1.5 text-center font-mono">
                            {idx + 1}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 text-center font-mono text-[11px]">
                            <div>{formatDateShortID(op.date)}</div>
                            <div className="text-slate-600">
                              {op.tentativeTime ? 'Tentatif' : `${op.startTime}–${op.endTime}`}
                            </div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-1.5 text-center font-mono font-extrabold">
                            {formatRoomRoman(op.room)}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 font-extrabold text-slate-900">
                            {op.patientName}
                            {op.priority === 'Cito' && (
                              <span className="badge-cito ml-1 px-1 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-black">
                                CITO
                              </span>
                            )}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 text-center text-[11px]">
                            <div className="font-mono">{op.rm || '-'}</div>
                            <div className="text-slate-600">{op.age ? `${op.age} th` : '-'}</div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 text-center">
                            {op.originUnit || '-'}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2">
                            <div className="font-bold text-slate-900">{op.procedure}</div>
                            <div className="text-[11px] text-slate-600">{op.diagnosis || '-'}</div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 font-semibold">
                            {op.surgeon || '-'}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 text-center">
                            <div className="font-extrabold">{op.status}</div>
                            {op.status === 'Ditunda' && op.delayReason && (
                              <div className="text-[10px] text-rose-700 mt-0.5">{op.delayReason}</div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Blok Tanda Tangan */}
              <div className="sign-row flex justify-end pt-4">
                <div className="sign-box w-60 text-center text-xs">
                  <p>Bondowoso, {formatDateLongID(todayISO)}</p>
                  <p className="font-bold mt-0.5">Kepala Instalasi Bedah Sentral (IBS)</p>
                  <div className="sign-space h-14" />
                  <p className="font-bold underline uppercase">
                    {headIbsName.trim() || '( .................................................... )'}
                  </p>
                  <p className="text-[11px] text-slate-600">NIP. ...........................................</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
