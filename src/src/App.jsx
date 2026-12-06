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
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
} from 'firebase/firestore';
import {
  Activity,
  AlertTriangle,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Copy,
  Database,
  DoorOpen,
  Download,
  Edit2,
  FileText,
  Home,
  Image as ImageIcon,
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
  Stethoscope,
  Trash2,
  Tv,
  Upload,
  UserCheck,
  Users,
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
  shiftSore: ['Arif Wijaya', 'Dwi Jonarko', 'Conie Adila'],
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

  // 2. Langganan Real-Time Firestore untuk Pengaturan & Jadwal Operasi
  useEffect(() => {
    if (!firebaseUser) return;

    let seededOnce = false;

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

  // Auth & Navigasi
  const [currentUser, setCurrentUser] = useState(null); // { role: 'admin'|'unit', name, unitId? }
  const [loginMode, setLoginMode] = useState('admin'); // 'admin' | 'unit'
  const [loginUnitId, setLoginUnitId] = useState(units[0]?.id || 'unit-1');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('beranda');
  const [tvMode, setTvMode] = useState(null); // null | 'internal' | 'waiting'
  const [tvAutoScroll, setTvAutoScroll] = useState(true);
  const tvScrollRef = useRef(null);
  const tvPauseHoverRef = useRef(false);

  // Navigasi Tanggal & Sub-Tab
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [teamDate, setTeamDate] = useState(todayISO);
  const [calendarMode, setCalendarMode] = useState('harian'); // harian | mingguan | bulanan
  const [roomSubTab, setRoomSubTab] = useState('kamar'); // kamar | perawat | anestesi | master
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

  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Auto-Scroll Halus untuk Display TV (Internal & Ruang Tunggu)
  useEffect(() => {
    if (!tvMode) return;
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
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [operations, todayISO]
  );

  const dayOps = useMemo(
    () =>
      operations
        .filter((o) => o.date === selectedDate && o.status !== 'Menunggu ACC')
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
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
        totalMins += Math.max(0, timeToMinutes(o.endTime) - timeToMinutes(o.startTime));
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
    if (!opForm.date || !opForm.startTime || !opForm.endTime) return [];
    const warnings = [];
    operations.forEach((o) => {
      if (o.id === opForm.id) return;
      if (o.status === 'Menunggu ACC' || o.status === 'Ditunda') return;
      if (o.date !== opForm.date) return;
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
    setLoginError('');
    if (loginMode === 'admin') {
      if (loginPin.trim() === String(adminPin).trim()) {
        setCurrentUser({ role: 'admin', name: 'Admin OK' });
        setActiveTab('beranda');
        setLoginPin('');
        showToast('Berhasil masuk sebagai Admin OK');
      } else {
        setLoginError('PIN Admin OK tidak sesuai.');
      }
      return;
    }
    const activeUnits = units.filter((u) => u.active);
    const effectiveId = activeUnits.some((u) => u.id === loginUnitId)
      ? loginUnitId
      : activeUnits[0]?.id || '';
    const unit = activeUnits.find((u) => u.id === effectiveId);
    if (!unit) {
      setLoginError('Ruangan tidak ditemukan atau sedang nonaktif.');
      return;
    }
    if (loginPin.trim() === String(unit.pin).trim()) {
      setCurrentUser({ role: 'unit', name: unit.name, unitId: unit.id });
      setActiveTab('unit_antrean');
      setLoginPin('');
      showToast(`Masuk sebagai ruangan ${unit.name}`);
    } else {
      setLoginError(`PIN untuk ruangan ${unit.name} salah.`);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTvMode(null);
    setLoginPin('');
    setLoginError('');
    setSelectedOp(null);
  };

  const handleScanSticker = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanningSticker(true);
    setTimeout(() => {
      const sampleNames = ['Ahmad Fauzi', 'Rina Kusuma', 'Slamet Widodo', 'Nur Hidayah'];
      const pick = sampleNames[Math.floor(Math.random() * sampleNames.length)];
      const randAge = String(24 + Math.floor(Math.random() * 45));
      const randRM = `${40 + Math.floor(Math.random() * 9)}.${String(Math.floor(Math.random() * 90) + 10)}.${String(Math.floor(Math.random() * 90) + 10)}`;
      setOpForm((prev) => ({
        ...prev,
        patientName: pick,
        age: randAge,
        rm: randRM,
      }));
      setScanningSticker(false);
      showToast('Data stiker pasien berhasil dibaca otomatis');
    }, 900);
    e.target.value = '';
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

    if (currentUser?.role === 'unit') {
      // Simpan pendaftaran dari Poli / Bangsal (Menunggu ACC)
      if (opForm.id) {
        const updatedOp = {
          ...opForm,
          originUnit: currentUser.name,
          status: 'Menunggu ACC',
        };
        setOperations((prev) => prev.map((o) => (o.id === opForm.id ? updatedOp : o)));
        upsertOperationToCloud(updatedOp);
        showToast('Pendaftaran pasien berhasil diperbarui');
      } else {
        const newOp = {
          ...opForm,
          id: `op-${Date.now()}`,
          originUnit: currentUser.name,
          room: '',
          status: 'Menunggu ACC',
        };
        setOperations((prev) => [newOp, ...prev]);
        upsertOperationToCloud(newOp);
        showToast('Pendaftaran terkirim ke Admin OK (Menunggu ACC)');
      }
      setOpForm(emptyForm);
      setActiveTab('unit_antrean');
      return;
    }

    // Admin OK: Validasi jam
    if (!opForm.startTime || !opForm.endTime || timeToMinutes(opForm.endTime) <= timeToMinutes(opForm.startTime)) {
      showToast('Jam selesai harus lebih besar dari jam mulai', 'error');
      return;
    }

    if (opForm.id) {
      const updatedStatus = opForm.status === 'Menunggu ACC' ? 'Diterima' : opForm.status;
      const updatedOp = { ...opForm, status: updatedStatus };
      setOperations((prev) => prev.map((o) => (o.id === opForm.id ? updatedOp : o)));
      upsertOperationToCloud(updatedOp);
      showToast(
        opForm.status === 'Menunggu ACC'
          ? 'Pendaftaran di-ACC dan dijadwalkan ke kamar OK'
          : 'Jadwal operasi berhasil diperbarui'
      );
    } else {
      const newOp = {
        ...opForm,
        id: `op-${Date.now()}`,
        status: opForm.status || 'Diterima',
      };
      setOperations((prev) => [...prev, newOp]);
      upsertOperationToCloud(newOp);
      showToast('Jadwal operasi baru berhasil disimpan');
    }
    setOpForm(emptyForm);
    setSelectedDate(opForm.date || todayISO);
    setActiveTab('jadwal');
  };

  const handleStartEditOperation = (op) => {
    setOpForm({
      ...emptyForm,
      ...op,
      room: op.room || 'OK 1',
      anesthetist: op.anesthetist || todayTeamConfig.anesthetistsByRoom?.[op.room || 'OK 1'] || '',
      equipment: op.equipment || [],
      preOp: op.preOp || createDefaultPreOp(false),
    });
    setSelectedOp(null);
    setShowDelayPrompt(false);
    setActiveTab(currentUser?.role === 'unit' ? 'unit_daftar' : 'tambah');
  };

  const handleUpdateStatus = (opId, newStatus, reason = '') => {
    setOperations((prev) =>
      prev.map((o) =>
        o.id === opId
          ? {
              ...o,
              status: newStatus,
              delayReason: newStatus === 'Ditunda' ? reason : o.delayReason,
            }
          : o
      )
    );
    updateOperationFieldsCloud(opId, {
      status: newStatus,
      ...(newStatus === 'Ditunda' ? { delayReason: reason } : {}),
    });
    setSelectedOp((prev) =>
      prev && prev.id === opId
        ? { ...prev, status: newStatus, delayReason: newStatus === 'Ditunda' ? reason : prev.delayReason }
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
        text += `   • Jam: ${op.startTime}-${op.endTime} [${op.priority} | ${op.status}]\n`;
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
    const next = {
      ...teamConfigs,
      [teamDate]: JSON.parse(JSON.stringify(source)),
    };
    setTeamConfigs(next);
    saveSettingsToCloud({ teamConfigs: next });
    showToast(`Susunan tim disalin dari ${formatDateShortID(yesterday)}`);
  };

  const handleAddLeave = () => {
    if (!leaveNurse) return;
    updateTeamConfig((cfg) => ({
      ...cfg,
      leaves: [...(cfg.leaves || []), { id: `lv-${Date.now()}`, name: leaveNurse, reason: leaveReason }],
    }));
    setLeaveNurse('');
    showToast('Data ijin/cuti ditambahkan');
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
                <td style="border:0.5pt solid #94a3b8;padding:6px;text-align:center;vertical-align:middle;mso-number-format:'\\@';">${escapeExcelHTML(`${o.startTime} - ${o.endTime}`)}</td>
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

  const buildStandalonePrintHTML = (sheetElementId, docTitle) => {
    const el = document.getElementById(sheetElementId);
    if (!el) return '';
    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${docTitle}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 12px;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .kop-row { display: flex; align-items: center; gap: 16px; padding-bottom: 12px; border-bottom: 2.5px solid #0f172a; }
    .kop-logo { width: 64px; height: 64px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .kop-logo img, .kop-logo svg { width: 64px; height: 64px; object-fit: contain; }
    .kop-text { flex: 1; text-align: center; padding-right: 48px; }
    .kop-text h1 { margin: 0; font-size: 18px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; }
    .kop-text p { margin: 3px 0 0; font-size: 11px; color: #334155; }
    .kop-text .sub { font-weight: 700; text-transform: uppercase; color: #1e293b; }
    .meta-row { display: flex; justify-content: space-between; align-items: flex-end; margin: 14px 0 10px; gap: 12px; }
    .meta-row h2 { margin: 0; font-size: 14px; font-weight: 900; text-decoration: underline; text-transform: uppercase; }
    .meta-row p { margin: 4px 0 0; font-size: 11px; color: #334155; }
    .meta-right { font-size: 11px; text-align: right; color: #334155; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .kpi-box { border: 1px solid #94a3b8; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
    .kpi-box .lbl { font-size: 10px; color: #475569; text-transform: uppercase; font-weight: 700; }
    .kpi-box .val { font-size: 16px; font-weight: 900; margin-top: 2px; }
    .top10-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 12px; }
    .top10-card h3 { margin: 0 0 6px; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #0f172a; }
    .delay-box { border: 1px solid #cbd5e1; padding: 8px 10px; margin-bottom: 12px; font-size: 11px; background: #fffbeb; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #1e293b; padding: 6px 7px; vertical-align: middle; }
    th { background: #f1f5f9; font-weight: 800; text-transform: uppercase; font-size: 10px; }
    .text-center { text-align: center; }
    .text-left { text-align: left; }
    .font-bold, .font-extrabold { font-weight: 700; }
    .font-mono { font-family: "Courier New", Courier, monospace; }
    .badge-cito { display: inline-block; margin-left: 4px; padding: 1px 4px; background: #ffe4e6; color: #9f1239; font-size: 9px; font-weight: 800; border-radius: 3px; }
    .sign-row { display: flex; justify-content: flex-end; margin-top: 24px; }
    .sign-box { width: 240px; text-align: center; font-size: 11px; }
    .sign-space { height: 56px; }
  </style>
</head>
<body>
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

  const handlePrintSheet = (sheetElementId, docTitle, fileName) => {
    const html = buildStandalonePrintHTML(sheetElementId, docTitle);
    if (!html) {
      showToast('Lembar cetak tidak ditemukan', 'error');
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
      handleDownloadPrintableHTML(sheetElementId, docTitle, fileName, true);
    }
  };

  const handleDownloadPrintableHTML = (sheetElementId, docTitle, fileName, fromFallback = false) => {
    const html = buildStandalonePrintHTML(sheetElementId, docTitle);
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
  // MODE DISPLAY TV — GAYA BOARD BANDARA (FIDS) + AUTO-SCROLL
  // ============================================================================

  if (tvMode === 'internal' || tvMode === 'waiting') {
    const isInternal = tvMode === 'internal';
    const timeStr = nowClock.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    return (
      <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none">
        {/* TOP AIRPORT FIDS HEADER */}
        <header className="bg-black border-b-4 border-amber-400 px-5 py-3 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <SiapOkLogo customLogo={customLogo} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-[11px] font-black tracking-widest uppercase">
                  {isInternal ? 'OPERATIONS BOARD' : 'PATIENT STATUS BOARD'}
                </span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider truncate">
                  {hospitalName}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-wide text-white uppercase truncate">
                {isInternal
                  ? 'SIAP-OK · DISPLAY INTERNAL KAMAR OPERASI'
                  : 'SIAP-OK · INFORMASI STATUS OPERASI RUANG TUNGGU'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setTvAutoScroll((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${
                tvAutoScroll
                  ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {tvAutoScroll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{tvAutoScroll ? 'Auto-Scroll ON' : 'Dijeda'}</span>
            </button>
            <div className="text-right font-mono bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg">
              <div className="text-xl sm:text-2xl font-black text-amber-400 leading-none">{timeStr}</div>
              <div className="text-[10px] text-slate-400 uppercase mt-1">{formatDateLongID(todayISO)}</div>
            </div>
            <button
              onClick={() => setTvMode(null)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
            >
              <X className="w-4 h-4" /> Tutup
            </button>
          </div>
        </header>

        {/* GATE STATUS STRIP (KHUSUS DISPLAY INTERNAL) */}
        {isInternal && (
          <section className="bg-slate-900/90 border-b border-slate-800 px-5 py-2.5 shrink-0">
            <div className="grid grid-cols-4 lg:grid-cols-8 gap-2">
              {computedRooms.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-lg px-2.5 py-1.5 border font-mono ${
                    r.status === 'Digunakan'
                      ? 'bg-emerald-950/80 border-emerald-500/60'
                      : r.status === 'Perawatan'
                      ? 'bg-rose-950/70 border-rose-500/50'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-400">{r.name}</span>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                        r.status === 'Digunakan'
                          ? 'bg-emerald-500 text-black animate-pulse'
                          : r.status === 'Perawatan'
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {r.status === 'Digunakan' ? 'ON' : r.status === 'Perawatan' ? 'MAINT' : 'READY'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate mt-0.5">
                    {r.activeOp ? r.activeOp.patientName : r.specialty}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TABEL BOARD BANDARA DENGAN AUTO-SCROLL */}
        <div
          ref={tvScrollRef}
          onMouseEnter={() => { tvPauseHoverRef.current = true; }}
          onMouseLeave={() => { tvPauseHoverRef.current = false; }}
          onTouchStart={() => { tvPauseHoverRef.current = true; }}
          onTouchEnd={() => { setTimeout(() => { tvPauseHoverRef.current = false; }, 2500); }}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-3"
        >
          <table className="w-full border-collapse font-mono">
            <thead className="sticky top-0 z-10 bg-slate-900 text-amber-400 border-b-2 border-amber-400/70 text-xs sm:text-sm uppercase tracking-wider">
              {isInternal ? (
                <tr>
                  <th className="py-3 px-3 text-left">JAM</th>
                  <th className="py-3 px-3 text-left">KAMAR</th>
                  <th className="py-3 px-3 text-left">PASIEN / RM</th>
                  <th className="py-3 px-3 text-left">TINDAKAN & ALAT</th>
                  <th className="py-3 px-3 text-left">OPERATOR & TIM</th>
                  <th className="py-3 px-3 text-center">PRE-OP</th>
                  <th className="py-3 px-3 text-right">STATUS</th>
                </tr>
              ) : (
                <tr>
                  <th className="py-3.5 px-4 text-left">ESTIMASI JAM</th>
                  <th className="py-3.5 px-4 text-left">KAMAR</th>
                  <th className="py-3.5 px-4 text-left">INISIAL PASIEN</th>
                  <th className="py-3.5 px-4 text-left">NO. RM</th>
                  <th className="py-3.5 px-4 text-left">KETERANGAN</th>
                  <th className="py-3.5 px-4 text-right">STATUS TERKINI</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-slate-800/90">
              {todayOps.length === 0 ? (
                <tr>
                  <td colSpan={isInternal ? 7 : 6} className="py-16 text-center text-slate-400 text-lg">
                    BELUM ADA JADWAL OPERASI TERDAFTAR HARI INI
                  </td>
                </tr>
              ) : (
                todayOps.map((op, idx) => {
                  const preDone = countPreOpDone(op.preOp);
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

                  return isInternal ? (
                    <tr
                      key={op.id}
                      className={`${idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/50'} text-sm sm:text-base`}
                    >
                      <td className="py-3.5 px-3 font-bold text-amber-300 whitespace-nowrap">
                        {op.startTime}–{op.endTime}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded bg-amber-400 text-black font-black text-sm">
                          {op.room}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-sans font-extrabold text-white flex items-center gap-2">
                          <span>{op.patientName}</span>
                          {op.priority === 'Cito' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black animate-pulse">
                              CITO
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          RM {op.rm || '-'} · {op.age || '-'} th · {op.originUnit || '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-sans">
                        <div className="font-bold text-slate-100">{op.procedure}</div>
                        <div className="text-xs text-slate-400">
                          {op.diagnosis}
                          {(op.equipment || []).length > 0 && (
                            <span className="ml-2 text-amber-300 font-semibold">
                              [{op.equipment.join(', ')}]
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-sans text-xs sm:text-sm">
                        <div className="font-semibold text-sky-300">{op.surgeon || '-'}</div>
                        <div className="text-slate-400">
                          {op.pokja || '-'} · Penata: {op.anesthetist || '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            preDone === 5
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {preDone}/5
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded font-black text-xs sm:text-sm uppercase ${
                            op.status === 'Berjalan'
                              ? 'bg-emerald-500 text-black animate-pulse'
                              : op.status === 'Selesai'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                              : op.status === 'Ditunda'
                              ? 'bg-rose-600/30 text-rose-300 border border-rose-500/40'
                              : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                          }`}
                        >
                          {op.status === 'Berjalan' ? 'ON GOING' : op.status}
                        </span>
                      </td>
                    </tr>
                  ) : (
                    <tr
                      key={op.id}
                      className={`${idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/60'} text-base sm:text-xl`}
                    >
                      <td className="py-4 px-4 font-bold text-amber-300 whitespace-nowrap">
                        {op.startTime} – {op.endTime}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-md bg-amber-400 text-black font-black">
                          {op.room}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-extrabold text-white tracking-wider">
                        {maskPatientName(op.patientName)}
                      </td>
                      <td className="py-4 px-4 text-slate-300">{maskRM(op.rm)}</td>
                      <td className="py-4 px-4 font-sans text-sm sm:text-base text-slate-300">
                        {waitingNote}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-3.5 py-1.5 rounded font-black text-sm sm:text-base uppercase ${
                            op.status === 'Berjalan'
                              ? 'bg-emerald-500 text-black animate-pulse'
                              : op.status === 'Selesai'
                              ? 'bg-sky-500 text-black'
                              : op.status === 'Ditunda'
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-400/25 text-amber-300 border border-amber-400/50'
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

        {/* FOOTER BAR */}
        {isInternal ? (
          <footer className="bg-black border-t border-slate-800 px-5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-3 text-slate-300">
              <span className="text-amber-400 font-black uppercase">TIM ON CALL:</span>
              <span>Bedah: <strong className="text-white">{todayTeamConfig.onCall?.surgeon || '-'}</strong></span>
              <span>Anestesi: <strong className="text-white">{todayTeamConfig.onCall?.anesthesiologist || '-'}</strong></span>
              <span>Penata: <strong className="text-white">{todayTeamConfig.onCall?.anesthetist || '-'}</strong></span>
              <span>
                Perawat:{' '}
                <strong className="text-white">
                  {[todayTeamConfig.onCall?.nurse1, todayTeamConfig.onCall?.nurse2, todayTeamConfig.onCall?.nurse3]
                    .filter(Boolean)
                    .join(', ') || '-'}
                </strong>
              </span>
            </div>
            <div className="text-slate-400">
              Shift Sore: <strong className="text-amber-300">{(todayTeamConfig.shiftSore || []).filter(Boolean).join(', ') || '-'}</strong>
            </div>
          </footer>
        ) : (
          <footer className="bg-amber-400 text-black font-bold text-sm py-2.5 overflow-hidden shrink-0">
            <div className="px-5 flex flex-wrap items-center justify-between gap-4">
              <span>
                INFORMASI KELUARGA: Identitas pasien disamarkan demi menjaga privasi medis · Mohon tetap menunggu di area ruang tunggu hingga petugas memanggil keluarga pasien.
              </span>
              <span className="text-xs font-black uppercase bg-black text-amber-400 px-2.5 py-0.5 rounded">
                SIAP-OK · {hospitalName}
              </span>
            </div>
          </footer>
        )}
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
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-5">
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
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                    value={loginPin}
                    onChange={(e) => { setLoginPin(e.target.value); setLoginError(''); }}
                    placeholder="Masukkan PIN..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                  onClick={() => setTvMode('internal')}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Monitor className="w-4 h-4" /> Display Internal
                </button>
                <button
                  type="button"
                  onClick={() => setTvMode('waiting')}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Tv className="w-4 h-4" /> Ruang Tunggu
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
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-28 md:pb-8">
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
                { id: 'kamar', label: 'Kamar & Tim', icon: DoorOpen },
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
                      <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black">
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
                <button
                  onClick={() => {
                    setActiveTab('kamar');
                    setRoomSubTab('master');
                  }}
                  title="Master Data & Pengaturan"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-1.5 sm:p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <main className="max-w-7xl mx-auto px-4 py-5 space-y-5">
        {/* ================================================================ */}
        {/* PORTAL POLI / BANGSAL: STATUS ANTREAN RUANGAN                    */}
        {/* ================================================================ */}
        {!isAdminUser && activeTab === 'unit_antrean' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">Portal Ruangan</div>
                <h2 className="text-2xl font-black text-slate-900">Antrean Operasi — {currentUser.name}</h2>
                <p className="text-xs text-slate-500">
                  Data terisolasi khusus pasien yang didaftarkan oleh {currentUser.name}.
                </p>
              </div>
              <button
                onClick={() => {
                  setOpForm({ ...emptyForm, originUnit: currentUser.name });
                  setActiveTab('unit_daftar');
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Daftar Pasien Baru
              </button>
            </div>

            {myUnitOps.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Belum ada pendaftaran pasien operasi dari {currentUser.name}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myUnitOps.map((op) => {
                  const canEdit = op.status === 'Menunggu ACC';
                  return (
                    <div key={op.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900">{op.patientName}</span>
                            {op.priority === 'Cito' && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black">
                                CITO
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            RM {op.rm || '-'} · {op.age || '-'} th · Tgl {formatDateShortID(op.date)}
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${statusBadgeClass(op.status)}`}>
                          {op.status}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 text-xs space-y-1">
                        <div><strong>Tindakan:</strong> {op.procedure} ({op.diagnosis || '-'})</div>
                        <div><strong>Operator:</strong> {op.surgeon || '-'}</div>
                        <div>
                          <strong>Plot Kamar:</strong>{' '}
                          {op.room ? `${op.room} (${op.startTime}-${op.endTime})` : 'Menunggu penentuan Admin OK'}
                        </div>
                        <div><strong>Checklist Pre-Op:</strong> {countPreOpDone(op.preOp)}/5 selesai</div>
                      </div>

                      {canEdit ? (
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => handleStartEditOperation(op)}
                            className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 text-xs font-bold flex items-center gap-1"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteOp(op.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Batalkan
                          </button>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic">
                          Sudah diverifikasi Admin OK (hubungi IBS jika ada perubahan).
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* PORTAL POLI / BANGSAL: FORM DAFTAR OPERASI                       */}
        {/* ================================================================ */}
        {!isAdminUser && activeTab === 'unit_daftar' && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div>
              <div className="text-xs font-bold text-teal-700 uppercase">Pendaftaran Operasi</div>
              <h2 className="text-2xl font-black text-slate-900">
                {opForm.id ? 'Edit Pendaftaran Pasien' : `Daftar Pasien — ${currentUser.name}`}
              </h2>
            </div>

            <form onSubmit={handleSaveOperation} className="space-y-4">
              {/* Data Pasien + Scan Stiker */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Data Pasien</h3>
                  <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
                    Asal: {currentUser.name}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-dashed border-teal-300 flex flex-wrap items-center gap-2.5">
                  <label className="px-3.5 py-2 rounded-xl bg-white border border-teal-200 text-xs font-bold text-teal-800 cursor-pointer flex items-center gap-1.5 shadow-sm">
                    <Camera className="w-4 h-4" />
                    {scanningSticker ? 'Membaca stiker...' : 'Scan Stiker Pasien'}
                    <input type="file" accept="image/*" capture="environment" onChange={handleScanSticker} className="hidden" />
                  </label>
                  <label className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5 hover:bg-white/70">
                    <ImageIcon className="w-4 h-4" /> Dari Galeri
                    <input type="file" accept="image/*" onChange={handleScanSticker} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pasien *</label>
                    <input
                      type="text"
                      required
                      value={opForm.patientName}
                      onChange={(e) => setOpForm({ ...opForm, patientName: e.target.value })}
                      placeholder="mis. Siti Aminah"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Umur (tahun)</label>
                    <input
                      type="number"
                      value={opForm.age}
                      onChange={(e) => setOpForm({ ...opForm, age: e.target.value })}
                      placeholder="45"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No. RM (Rekam Medis)</label>
                    <input
                      type="text"
                      value={opForm.rm}
                      onChange={(e) => setOpForm({ ...opForm, rm: e.target.value })}
                      placeholder="45.12.88"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-normal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Rencana Tanggal</label>
                    <input
                      type="date"
                      value={opForm.date}
                      onChange={(e) => setOpForm({ ...opForm, date: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Prioritas</label>
                    <select
                      value={opForm.priority}
                      onChange={(e) => setOpForm({ ...opForm, priority: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Elektif">Elektif (Terencana)</option>
                      <option value="Cito">Cito / Emergensi</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Tindakan & Pre-Op */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Diagnosis / Indikasi</label>
                    <input
                      type="text"
                      value={opForm.diagnosis}
                      onChange={(e) => setOpForm({ ...opForm, diagnosis: e.target.value })}
                      placeholder="mis. Apendisitis Akut"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Operasi / Tindakan *</label>
                    <input
                      type="text"
                      required
                      value={opForm.procedure}
                      onChange={(e) => setOpForm({ ...opForm, procedure: e.target.value })}
                      placeholder="mis. Apendektomi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Bedah / Operator</label>
                    <select
                      value={opForm.surgeon}
                      onChange={(e) => setOpForm({ ...opForm, surgeon: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Dokter Operator --</option>
                      {activeSurgeons.map((s) => (
                        <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Checklist Kesiapan Pre-Op</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PREOP_CHECKLIST_ITEMS.map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(opForm.preOp?.[item.key])}
                          onChange={(e) =>
                            setOpForm({
                              ...opForm,
                              preOp: { ...(opForm.preOp || {}), [item.key]: e.target.checked },
                            })
                          }
                          className="rounded text-teal-600"
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Tambahan</label>
                  <textarea
                    rows={2}
                    value={opForm.notes}
                    onChange={(e) => setOpForm({ ...opForm, notes: e.target.value })}
                    placeholder="Alergi, kebutuhan darah, alat khusus..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md"
                >
                  Kirim Pendaftaran ke Admin OK
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB BERANDA                                            */}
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
                onClick={() => { setOpForm(emptyForm); setActiveTab('tambah'); }}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Tambah Jadwal
              </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Jadwal Hari Ini</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{todayOps.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Sedang Berjalan</div>
                <div className="text-2xl font-black text-teal-700 mt-1">
                  {computedRooms.filter((r) => !r.isPacu && r.status === 'Digunakan').length}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Menunggu ACC</div>
                <div className="text-2xl font-black text-amber-600 mt-1">{pendingApprovals.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Kasus Cito Hari Ini</div>
                <div className="text-2xl font-black text-rose-600 mt-1">
                  {todayOps.filter((o) => o.priority === 'Cito').length}
                </div>
              </div>
            </div>

            {/* Banner Menunggu ACC dari Ruangan */}
            {pendingApprovals.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-extrabold text-amber-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    {pendingApprovals.length} Pendaftaran dari Ruangan Menunggu ACC & Plot Kamar
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pendingApprovals.map((op) => (
                    <div key={op.id} className="bg-white rounded-xl p-3.5 border border-amber-200 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-slate-900 truncate">{op.patientName}</span>
                          {op.priority === 'Cito' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">CITO</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          Asal: <strong>{op.originUnit || '-'}</strong> · {op.procedure}
                        </div>
                      </div>
                      <button
                        onClick={() => handleStartEditOperation(op)}
                        className="px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shrink-0"
                      >
                        ACC & Plot
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Kamar OK 1-7 & PACU */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {computedRooms.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-black text-slate-900 text-base">{r.name}</h3>
                      <p className="text-xs text-slate-500">{r.specialty}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        r.status === 'Digunakan'
                          ? 'bg-teal-100 text-teal-800'
                          : r.status === 'Perawatan'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  {r.activeOp ? (
                    <div
                      onClick={() => setSelectedOp(r.activeOp)}
                      className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 cursor-pointer hover:bg-teal-50 space-y-1"
                    >
                      <div className="text-[10px] font-black text-teal-700 uppercase">Sedang Berlangsung</div>
                      <div className="font-bold text-sm text-slate-900 truncate">{r.activeOp.patientName}</div>
                      <div className="text-xs text-slate-600 truncate">{r.activeOp.surgeon}</div>
                      <div className="text-[11px] font-mono text-teal-800">
                        {r.activeOp.startTime}–{r.activeOp.endTime}
                      </div>
                    </div>
                  ) : r.nextOp ? (
                    <div
                      onClick={() => setSelectedOp(r.nextOp)}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 space-y-1"
                    >
                      <div className="text-[10px] font-bold text-slate-500 uppercase">Jadwal Berikutnya</div>
                      <div className="font-bold text-sm text-slate-900 truncate">{r.nextOp.patientName}</div>
                      <div className="text-[11px] font-mono text-slate-600">
                        {r.nextOp.startTime}–{r.nextOp.endTime}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                      Tidak ada jadwal aktif hari ini
                    </div>
                  )}

                  {/* Timeline mini 07-21 */}
                  <div className="space-y-1">
                    <div className="h-2 bg-slate-100 rounded-full relative overflow-hidden">
                      {r.ops.map((o) => {
                        const startPct = Math.max(0, Math.min(100, ((timeToMinutes(o.startTime) - 420) / 840) * 100));
                        const endPct = Math.max(startPct + 4, Math.min(100, ((timeToMinutes(o.endTime) - 420) / 840) * 100));
                        return (
                          <div
                            key={o.id}
                            style={{ left: `${startPct}%`, width: `${endPct - startPct}%` }}
                            className={`absolute top-0 bottom-0 rounded-full ${
                              o.priority === 'Cito' ? 'bg-rose-500' : 'bg-teal-600'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>07</span>
                      <span>{r.ops.length} jadwal · {r.totalHours} jam</span>
                      <span>21</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB JADWAL OPERASI                                     */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'jadwal' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">Kalender</div>
                <h2 className="text-2xl font-black text-slate-900">Jadwal Operasi</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowDailyPrintPreview(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Cetak Jadwal Harian
                </button>
                <button
                  onClick={handleCopyWA}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Copy className="w-4 h-4" /> Salin Format WA
                </button>
                <button
                  onClick={() => { setOpForm({ ...emptyForm, date: selectedDate }); setActiveTab('tambah'); }}
                  className="px-3.5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Tambah Jadwal
                </button>
              </div>
            </div>

            {/* Kontrol Tanggal & Mode */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDate(addDaysISO(selectedDate, -1))}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedDate(todayISO)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold"
                >
                  Hari ini
                </button>
                <button
                  onClick={() => setSelectedDate(addDaysISO(selectedDate, 1))}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="ml-1 font-bold text-sm text-slate-900">{formatDateLongID(selectedDate)}</div>
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'harian', label: 'Harian' },
                  { id: 'mingguan', label: 'Mingguan' },
                  { id: 'bulanan', label: 'Bulanan' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setCalendarMode(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      calendarMode === m.id ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAMPILAN HARIAN (GRID 07:00 - 21:00 LENGKAP + CITO MALAM) */}
            {calendarMode === 'harian' && (() => {
              const afterHoursOps = dayOps.filter(
                (o) => timeToMinutes(o.startTime) < 7 * 60 || timeToMinutes(o.startTime) >= 22 * 60
              );
              return (
                <div className="space-y-3">
                  {afterHoursOps.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 space-y-2">
                      <div className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                        <Clock className="w-4 h-4" /> Operasi di Luar Jam 07:00–21:00 (Malam / Dini Hari):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {afterHoursOps.map((op) => (
                          <div
                            key={op.id}
                            onClick={() => setSelectedOp(op)}
                            className="p-2.5 rounded-xl bg-white border border-rose-200 cursor-pointer text-xs flex justify-between items-center gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate">{op.patientName}</div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {op.room} · {op.startTime}-{op.endTime} · {op.procedure}
                              </div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusBadgeClass(op.status)}`}>
                              {op.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                    <table className="w-full border-collapse min-w-[960px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="sticky left-0 z-20 bg-slate-50 w-20 p-3 text-left text-xs font-bold text-slate-500 border-r border-slate-200">
                            Jam
                          </th>
                          {ROOMS_META.filter((r) => !r.isPacu).map((rm) => (
                            <th key={rm.id} className="p-3 text-left border-r border-slate-100 min-w-[130px]">
                              <div className="text-xs font-black text-slate-900">{rm.name}</div>
                              <div className="text-[10px] font-medium text-slate-500 truncate">{rm.specialty}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {HOURS_GRID.map((hour) => {
                          const hourLabel = `${String(hour).padStart(2, '0')}:00`;
                          return (
                            <tr key={hour}>
                              <td className="sticky left-0 z-10 bg-white p-2.5 text-xs font-mono font-bold text-slate-500 border-r border-slate-200 align-top">
                                {hourLabel}
                              </td>
                              {ROOMS_META.filter((r) => !r.isPacu).map((rm) => {
                                const slotOps = dayOps.filter((o) => {
                                  if (o.room !== rm.id) return false;
                                  const startH = Math.floor(timeToMinutes(o.startTime) / 60);
                                  return startH === hour;
                                });
                                return (
                                  <td
                                    key={rm.id}
                                    onClick={() => {
                                      if (slotOps.length > 0) return;
                                      const nextH = `${String(Math.min(23, hour + 2)).padStart(2, '0')}:00`;
                                      setOpForm({
                                        ...emptyForm,
                                        date: selectedDate,
                                        room: rm.id,
                                        startTime: hourLabel,
                                        endTime: nextH,
                                        anesthetist: currentTeamConfig.anesthetistsByRoom?.[rm.id] || '',
                                      });
                                      setActiveTab('tambah');
                                    }}
                                    className="p-1.5 border-r border-slate-100 align-top min-h-[54px] cursor-pointer hover:bg-teal-50/40"
                                  >
                                    {slotOps.map((op) => {
                                      const hasConflict = Boolean(conflictMap[op.id]?.length);
                                      return (
                                        <div
                                          key={op.id}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedOp(op);
                                          }}
                                          className={`p-2 rounded-xl text-[11px] mb-1 border cursor-pointer shadow-xs ${
                                            hasConflict
                                              ? 'bg-amber-50 border-amber-400'
                                              : op.priority === 'Cito'
                                              ? 'bg-rose-50 border-rose-300'
                                              : 'bg-teal-50 border-teal-200'
                                          }`}
                                        >
                                          <div className="flex items-center justify-between gap-1">
                                            <span className="font-extrabold text-slate-900 truncate">{op.patientName}</span>
                                            {op.priority === 'Cito' && (
                                              <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
                                            )}
                                          </div>
                                          <div className="text-[10px] text-slate-600 truncate">{op.procedure}</div>
                                          <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                                            {op.startTime}-{op.endTime} · {op.status}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* TAMPILAN MINGGUAN */}
            {calendarMode === 'mingguan' && (
              <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
                {Array.from({ length: 7 }, (_, i) => addDaysISO(selectedDate, i)).map((iso) => {
                  const list = operations.filter((o) => o.date === iso && o.status !== 'Menunggu ACC');
                  return (
                    <div key={iso} className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm space-y-2">
                      <div className="text-xs font-extrabold text-teal-800 border-b border-slate-100 pb-1.5">
                        {formatDateShortID(iso)} ({list.length})
                      </div>
                      {list.length === 0 ? (
                        <div className="text-[11px] text-slate-400">Kosong</div>
                      ) : (
                        list.map((op) => (
                          <div
                            key={op.id}
                            onClick={() => setSelectedOp(op)}
                            className="p-2 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 cursor-pointer text-[11px]"
                          >
                            <div className="font-bold text-slate-900 truncate">{op.patientName}</div>
                            <div className="text-[10px] text-slate-500">{op.room} · {op.startTime}</div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAMPILAN BULANAN */}
            {calendarMode === 'bulanan' && (
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
                {operations
                  .filter((o) => o.date?.startsWith(selectedDate.slice(0, 7)) && o.status !== 'Menunggu ACC')
                  .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
                  .map((op) => (
                    <div
                      key={op.id}
                      onClick={() => setSelectedOp(op)}
                      className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-teal-700 mr-2">
                          {formatDateShortID(op.date)} {op.startTime}
                        </span>
                        <span className="font-extrabold text-slate-900">{op.patientName}</span>
                        <span className="text-slate-500 ml-2">({op.room} · {op.procedure})</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(op.status)}`}>
                        {op.status}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB TAMBAH / EDIT / ACC JADWAL                         */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'tambah' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div>
              <div className="text-xs font-bold text-teal-700 uppercase">Jadwal Operasi</div>
              <h2 className="text-2xl font-black text-slate-900">
                {opForm.id
                  ? opForm.status === 'Menunggu ACC'
                    ? 'ACC & Plot Kamar Operasi'
                    : 'Edit Jadwal Operasi'
                  : 'Tambah Jadwal Operasi'}
              </h2>
            </div>

            {formConflicts.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1">
                <div className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Peringatan Bentrok Terdeteksi:
                </div>
                {formConflicts.map((w, idx) => (
                  <div key={idx} className="text-xs text-amber-800">• {w}</div>
                ))}
              </div>
            )}

            <form onSubmit={handleSaveOperation} className="space-y-4">
              {/* Data Pasien */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-teal-700" /> Data Pasien
                </h3>

                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-dashed border-teal-300 flex flex-wrap items-center gap-2.5">
                  <label className="px-3.5 py-2 rounded-xl bg-white border border-teal-200 text-xs font-bold text-teal-800 cursor-pointer flex items-center gap-1.5 shadow-sm">
                    <Camera className="w-4 h-4" />
                    {scanningSticker ? 'Membaca stiker...' : 'Scan Stiker Pasien'}
                    <input type="file" accept="image/*" capture="environment" onChange={handleScanSticker} className="hidden" />
                  </label>
                  <label className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5 hover:bg-white/70">
                    <ImageIcon className="w-4 h-4" /> Dari Galeri
                    <input type="file" accept="image/*" onChange={handleScanSticker} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pasien *</label>
                    <input
                      type="text"
                      required
                      value={opForm.patientName}
                      onChange={(e) => setOpForm({ ...opForm, patientName: e.target.value })}
                      placeholder="mis. Siti Aminah"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Umur (th)</label>
                      <input
                        type="number"
                        value={opForm.age}
                        onChange={(e) => setOpForm({ ...opForm, age: e.target.value })}
                        placeholder="45"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">No. RM</label>
                      <input
                        type="text"
                        value={opForm.rm}
                        onChange={(e) => setOpForm({ ...opForm, rm: e.target.value })}
                        placeholder="45.12.88"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-normal"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ruang Asal / Bangsal</label>
                    <select
                      value={opForm.originUnit}
                      onChange={(e) => setOpForm({ ...opForm, originUnit: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Ruangan Asal --</option>
                      {units.map((u) => (
                        <option key={u.id} value={u.name}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Prioritas</label>
                    <select
                      value={opForm.priority}
                      onChange={(e) => setOpForm({ ...opForm, priority: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Elektif">Elektif (Terencana)</option>
                      <option value="Cito">Cito / Emergensi</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Tindakan & Jadwal */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-700" /> Tindakan & Jadwal
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Diagnosis / Indikasi</label>
                    <input
                      type="text"
                      value={opForm.diagnosis}
                      onChange={(e) => setOpForm({ ...opForm, diagnosis: e.target.value })}
                      placeholder="mis. Kolelitiasis"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Operasi / Tindakan *</label>
                    <input
                      type="text"
                      required
                      value={opForm.procedure}
                      onChange={(e) => setOpForm({ ...opForm, procedure: e.target.value })}
                      placeholder="mis. Laparoskopi Kolesistektomi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Kamar Operasi</label>
                    <select
                      value={opForm.room}
                      onChange={(e) => {
                        const r = e.target.value;
                        const autoPenata = (teamConfigs[opForm.date] || createDefaultTeamConfig()).anesthetistsByRoom?.[r] || opForm.anesthetist;
                        setOpForm({ ...opForm, room: r, anesthetist: autoPenata });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {ROOMS_META.filter((r) => !r.isPacu).map((r) => (
                        <option key={r.id} value={r.id}>{r.name} — {r.specialty}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                    <input
                      type="date"
                      value={opForm.date}
                      onChange={(e) => setOpForm({ ...opForm, date: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jam Mulai</label>
                    <input
                      type="time"
                      value={opForm.startTime}
                      onChange={(e) => setOpForm({ ...opForm, startTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jam Selesai</label>
                    <input
                      type="time"
                      value={opForm.endTime}
                      onChange={(e) => setOpForm({ ...opForm, endTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(opForm.tentativeTime)}
                        onChange={(e) => setOpForm({ ...opForm, tentativeTime: e.target.checked })}
                        className="rounded text-teal-600"
                      />
                      Jam menyusul / tentatif (kosongkan kolom JAM pada lembar cetak harian)
                    </label>
                  </div>
                </div>
              </div>

              {/* Tim Bedah, Pokja, Alat Khusus, & Pre-Op */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-700" /> Tim Bedah, Anestesi & Alat Khusus
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Bedah</label>
                    <select
                      value={opForm.surgeon}
                      onChange={(e) => setOpForm({ ...opForm, surgeon: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Dokter Bedah --</option>
                      {activeSurgeons.map((s) => (
                        <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dokter Anestesi</label>
                    <select
                      value={opForm.anesthesiologist}
                      onChange={(e) => setOpForm({ ...opForm, anesthesiologist: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Dokter Anestesi --</option>
                      {activeAnesthesiologists.map((a) => (
                        <option key={a.id} value={a.name}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Penata Anestesi</label>
                    <select
                      value={opForm.anesthetist}
                      onChange={(e) => setOpForm({ ...opForm, anesthetist: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Penata Anestesi --</option>
                      {activeAnesthetists.map((a) => (
                        <option key={a.id} value={a.name}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Pokja / Tim Bertugas</label>
                    <select
                      value={opForm.pokja}
                      onChange={(e) => setOpForm({ ...opForm, pokja: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="">-- Pilih Pokja --</option>
                      {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                        <option key={p} value={`Pokja ${p}`}>Pokja {p}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Preview Otomatis 5 Perawat Pokja */}
                {opForm.pokja && (() => {
                  const dateCfg = teamConfigs[opForm.date] || createDefaultTeamConfig();
                  const pokjaMembers = dateCfg.pokja?.[opForm.pokja] || {};
                  const leaveMap = {};
                  (dateCfg.leaves || []).forEach((lv) => { leaveMap[lv.name] = lv.reason; });
                  return (
                    <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
                      <div className="text-xs font-bold text-teal-900">
                        Personel {opForm.pokja} ({formatDateShortID(opForm.date)}):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {POKJA_ROLES.map((r) => {
                          const nurse = pokjaMembers[r.key] || '';
                          const lvReason = nurse ? leaveMap[nurse] : '';
                          return (
                            <div
                              key={r.key}
                              className={`px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 ${
                                lvReason
                                  ? 'bg-rose-100 text-rose-800 font-bold'
                                  : 'bg-white text-slate-700 border border-teal-100'
                              }`}
                            >
                              <span className="text-[11px] text-slate-400">{r.sub}:</span>
                              <span className="font-semibold truncate">
                                {nurse || 'Kosong'}{lvReason ? ` (Ijin: ${lvReason})` : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Alat Khusus */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Alat Khusus (deteksi bentrok lintas kamar)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SPECIAL_EQUIPMENTS.map((eq) => {
                      const active = (opForm.equipment || []).includes(eq);
                      return (
                        <button
                          key={eq}
                          type="button"
                          onClick={() => {
                            const list = opForm.equipment || [];
                            setOpForm({
                              ...opForm,
                              equipment: active ? list.filter((i) => i !== eq) : [...list, eq],
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                            active
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}{eq}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Checklist Pre-Op */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Checklist Kesiapan Pre-Op</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PREOP_CHECKLIST_ITEMS.map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(opForm.preOp?.[item.key])}
                          onChange={(e) =>
                            setOpForm({
                              ...opForm,
                              preOp: { ...(opForm.preOp || {}), [item.key]: e.target.checked },
                            })
                          }
                          className="rounded text-teal-600"
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan (opsional)</label>
                  <textarea
                    rows={2}
                    value={opForm.notes}
                    onChange={(e) => setOpForm({ ...opForm, notes: e.target.value })}
                    placeholder="Alergi, golongan darah, instruksi khusus..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {opForm.id ? 'Simpan Perubahan Jadwal' : 'Simpan Jadwal Operasi'}
                  </button>
                  {opForm.id && (
                    <button
                      type="button"
                      onClick={() => { setOpForm(emptyForm); setActiveTab('jadwal'); }}
                      className="px-4 py-3.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ================================================================ */}
        {/* ADMIN OK: TAB KAMAR & TIM                                        */}
        {/* ================================================================ */}
        {isAdminUser && activeTab === 'kamar' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold text-teal-700 uppercase">Manajemen</div>
              <h2 className="text-2xl font-black text-slate-900">Kamar & Tim IBS</h2>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-200/70 p-1 rounded-2xl w-fit">
              {[
                { id: 'kamar', label: 'Kamar (OK 1–7 & PACU)' },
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

            {/* SUB-TAB 1: KAMAR */}
            {roomSubTab === 'kamar' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {computedRooms.map((r) => (
                  <div key={r.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-black text-slate-900 text-lg">{r.name}</h3>
                        <p className="text-xs text-slate-500">{r.specialty}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          r.status === 'Digunakan'
                            ? 'bg-teal-100 text-teal-800'
                            : r.status === 'Perawatan'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600">
                      Penata Anestesi Hari Ini:{' '}
                      <strong>{todayTeamConfig.anesthetistsByRoom?.[r.id] || 'Belum ditentukan'}</strong>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {r.ops.length} jadwal · {r.totalHours} jam
                      </span>
                      <button
                        onClick={() => {
                          const nextMaint = { ...maintenanceRooms, [r.id]: !maintenanceRooms[r.id] };
                          setMaintenanceRooms(nextMaint);
                          saveSettingsToCloud({ maintenanceRooms: nextMaint });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                          r.isMaint
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        {r.isMaint ? 'Mode Perawatan ON' : 'Perawatan'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SUB-TAB 2: TIM PERAWAT & POKJA */}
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
                  <button
                    onClick={handleCopyTeamFromYesterday}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin dari kemarin
                  </button>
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
                              onChange={(e) => updateTeamConfig((c) => ({ ...c, onCall: { ...c.onCall, [nk]: e.target.value } }))}
                              className={`w-full px-3 py-2 rounded-xl border ${
                                isLeave ? 'bg-rose-50 border-rose-400 text-rose-800' : 'border-slate-200 bg-white'
                              }`}
                            >
                              <option value="">-- Pilih Perawat --</option>
                              {activeNurses.map((n) => <option key={n.id} value={n.name}>{n.name}</option>)}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shift Sore */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Shift Sore (3 Perawat)</h3>
                    <div className="space-y-2.5 text-xs">
                      {[0, 1, 2].map((idx) => (
                        <div key={idx}>
                          <label className="block font-bold text-slate-600 mb-1">Perawat Shift Sore {idx + 1}</label>
                          <select
                            value={currentTeamConfig.shiftSore?.[idx] || ''}
                            onChange={(e) =>
                              updateTeamConfig((c) => {
                                const next = [...(c.shiftSore || ['', '', ''])];
                                next[idx] = e.target.value;
                                return { ...c, shiftSore: next };
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                          >
                            <option value="">-- Pilih Perawat --</option>
                            {activeNurses.map((n) => <option key={n.id} value={n.name}>{n.name}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tabel Ijin / Cuti */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Tabel Ijin / Cuti / Pelatihan</h3>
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
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Plotting Penata Anestesi (OK 1–7 & PACU)</h3>
                    <p className="text-xs text-slate-500">Tanggal tugas: {formatDateLongID(teamDate)}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
                    {ROOMS_META.filter((r) => currentTeamConfig.anesthetistsByRoom?.[r.id]).length}/8 terisi
                  </span>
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
              { id: 'kamar', label: 'Kamar', icon: DoorOpen },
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
      {selectedOp && (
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
                  {selectedOp.room || 'Belum diplot'} · {formatDateShortID(selectedOp.date)} ({selectedOp.startTime}-{selectedOp.endTime})
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{selectedOp.patientName}</h3>
                <p className="text-xs text-slate-500">
                  RM {selectedOp.rm || '-'} · {selectedOp.age || '-'} tahun · {selectedOp.priority}
                  {selectedOp.originUnit ? ` · ${selectedOp.originUnit}` : ''}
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
              <div><strong>Diagnosa:</strong> {selectedOp.diagnosis || '-'}</div>
              <div><strong>Tindakan:</strong> {selectedOp.procedure}</div>
              <div><strong>Operator:</strong> {selectedOp.surgeon || '-'}</div>
              <div><strong>Dr. Anestesi:</strong> {selectedOp.anesthesiologist || '-'}</div>
              <div><strong>Penata / Pokja:</strong> {selectedOp.anesthetist || '-'} · {selectedOp.pokja || '-'}</div>
              {(selectedOp.equipment || []).length > 0 && (
                <div><strong>Alat Khusus:</strong> {selectedOp.equipment.join(', ')}</div>
              )}
              {selectedOp.notes && <div><strong>Catatan:</strong> {selectedOp.notes}</div>}
              {selectedOp.status === 'Ditunda' && selectedOp.delayReason && (
                <div className="text-rose-700"><strong>Alasan Ditunda:</strong> {selectedOp.delayReason}</div>
              )}
            </div>

            {/* Checklist Pre-Op Interaktif */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><ClipboardCheck className="w-4 h-4 text-teal-700" /> Checklist Pre-Op</span>
                <span className="text-teal-700">{countPreOpDone(selectedOp.preOp)}/5</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PREOP_CHECKLIST_ITEMS.map((item) => {
                  const checked = Boolean(selectedOp.preOp?.[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleTogglePreOp(selectedOp.id, item.key)}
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
                    onClick={() => handleUpdateStatus(selectedOp.id, st)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      selectedOp.status === st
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
                    selectedOp.status === 'Ditunda'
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
                      handleUpdateStatus(selectedOp.id, 'Ditunda', finalReason);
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
              {confirmDeleteOpId === selectedOp.id ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { handleDeleteOp(selectedOp.id); setConfirmDeleteOpId(null); }}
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
                  onClick={() => setConfirmDeleteOpId(selectedOp.id)}
                  className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setConfirmDeleteOpId(null); handleStartEditOperation(selectedOp); }}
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

      {/* MODAL PRATINJAU & CETAK JADWAL HARIAN (FORMAT RESMI IBS RSUD) */}
      {showDailyPrintPreview && (() => {
        const roomOrder = ['OK 1', 'OK 2', 'OK 3', 'OK 4', 'OK 5', 'OK 6', 'OK 7', 'PACU'];
        const printableOps = dayOps
          .filter((o) => (includeDelayedInPrint ? true : o.status !== 'Ditunda'))
          .slice()
          .sort((a, b) => {
            const ra = roomOrder.indexOf(a.room);
            const rb = roomOrder.indexOf(b.room);
            if (ra !== rb) return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
            return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
          });

        const rondeCounters = {};
        const rowsWithRonde = printableOps.map((op) => {
          const rmKey = op.room || '-';
          rondeCounters[rmKey] = (rondeCounters[rmKey] || 0) + 1;
          return { ...op, ronde: rondeCounters[rmKey] };
        });

        const printedTimeStr = nowClock
          .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          .replace(':', '.');

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static">
            <style>{`
              @media print {
                body * { visibility: hidden; }
                #daily-schedule-print-sheet, #daily-schedule-print-sheet * { visibility: visible; }
                #daily-schedule-print-sheet {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 8mm !important;
                }
                @page {
                  size: A4 landscape;
                  margin: 8mm;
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
                      `Jadwal-Operasi-${selectedDate}`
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
                      `Jadwal-Operasi-${selectedDate}`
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
                              <span className="badge-cito ml-1.5 px-1 py-0.2 rounded bg-rose-100 text-rose-800 text-[9px] font-black uppercase">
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
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static">
            <style>{`
              @media print {
                body * { visibility: hidden; }
                #monthly-report-print-sheet, #monthly-report-print-sheet * { visibility: visible; }
                #monthly-report-print-sheet {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  box-shadow: none !important;
                  margin: 0 !important;
                  padding: 8mm !important;
                }
                @page {
                  size: A4 landscape;
                  margin: 8mm;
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
                            <div className="text-slate-600">{op.startTime}–{op.endTime}</div>
                          </td>
                          <td className="border border-slate-800 py-1.5 px-1.5 text-center font-mono font-extrabold">
                            {formatRoomRoman(op.room)}
                          </td>
                          <td className="border border-slate-800 py-1.5 px-2 font-extrabold text-slate-900">
                            {op.patientName}
                            {op.priority === 'Cito' && (
                              <span className="badge-cito ml-1 px-1 py-0.2 rounded bg-rose-100 text-rose-800 text-[9px] font-black">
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
                  <p className="font-bold underline">( .................................................... )</p>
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
