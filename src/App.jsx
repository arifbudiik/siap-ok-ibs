import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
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
  deleteDoc,
  onSnapshot,
  collection,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Download,
  Edit2,
  FileText,
  Home,
  KeyRound,
  Lock,
  LogOut,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Pause,
  Play,
  Plus,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  Tv,
  Upload,
  Users,
  Wrench,
  X,
} from 'lucide-react';

// ============================================================================
// KONFIGURASI FIREBASE & FALLBACK LOKAL
// ============================================================================
const LOCAL_STORAGE_KEY = 'siap_ok_ibs_state_v2';

// Jika dijalankan di Vercel/hosting mandiri, isi konfigurasi Firebase proyek siap-ok-ibs
// atau biarkan otomatis membaca __firebase_config saat berada di lingkungan pratinjau.
const MANUAL_FIREBASE_CONFIG = null;

function resolveFirebaseConfig() {
  try {
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
      return typeof __firebase_config === 'string'
        ? JSON.parse(__firebase_config)
        : __firebase_config;
    }
    if (typeof window !== 'undefined' && window.__firebase_config) {
      return typeof window.__firebase_config === 'string'
        ? JSON.parse(window.__firebase_config)
        : window.__firebase_config;
    }
  } catch (err) {
    console.warn('Gagal membaca __firebase_config:', err);
  }
  return MANUAL_FIREBASE_CONFIG;
}

function resolveAppId() {
  try {
    if (typeof __app_id !== 'undefined' && __app_id) return String(__app_id);
    if (typeof window !== 'undefined' && window.__app_id) return String(window.__app_id);
  } catch {
    // ignore
  }
  return 'siap-ok-ibs';
}

// ============================================================================
// KONSTANTA & DATA MASTER DEFAULT RSUD DR. H. KOESNADI BONDOWOSO
// ============================================================================
const ROOMS = ['OK 1', 'OK 2', 'OK 3', 'OK 4', 'OK 5', 'OK 6', 'OK 7'];
const ROOM_ROMAN_MAP = {
  'OK 1': 'OK I',
  'OK 2': 'OK II',
  'OK 3': 'OK III',
  'OK 4': 'OK IV',
  'OK 5': 'OK V',
  'OK 6': 'OK VI',
  'OK 7': 'OK VII',
  PACU: 'PACU',
};

const POKJA_LIST = [
  'Pokja 1',
  'Pokja 2',
  'Pokja 3',
  'Pokja 4',
  'Pokja 5',
  'Pokja 6',
  'Pokja 7',
];

const STATUS_OPTIONS = [
  'Menunggu ACC',
  'Terjadwal',
  'Persiapan',
  'Berlangsung',
  'Selesai',
  'Ditunda',
];

const ANESTHESIA_TYPES = [
  'GA (General Anesthesia)',
  'Spinal / SAB',
  'Epidural',
  'Blok Saraf / Regional',
  'Lokal + Sedasi',
  'Lokal',
];

const LEAVE_CATEGORIES = [
  'Libur Lepas Jaga',
  'Libur Rutin',
  'Cuti Tahunan',
  'Sakit',
  'Ijin',
  'Pelatihan / Tugas Luar',
];

const DELAY_REASON_PRESETS = [
  'Kondisi klinis / tensi pasien tinggi',
  'Pasien belum puasa / persiapan belum lengkap',
  'Alat / instrumen khusus belum siap',
  'Dokter operator / anestesi berhalangan',
  'Tergeser kasus Cito / Emergensi',
  'Lainnya',
];

const PREOP_ITEMS = [
  { key: 'consent', label: 'Informed Consent' },
  { key: 'fasting', label: 'Puasa Sesuai Anjuran' },
  { key: 'lab', label: 'Hasil Lab / Darah Siap' },
  { key: 'anesthesiaAcc', label: 'ACC Anestesi' },
  { key: 'siteMarking', label: 'Site Marking' },
];

const DEFAULT_MASTER = {
  surgeons: [
    'dr. Syahroni, Sp.B-KBD',
    'dr. Diantri, Sp.OG',
    'dr. Ratih, Sp.M',
    'dr. Hendra, Sp.OT',
    'dr. Budi Santoso, Sp.B',
    'dr. Rina Wijaya, Sp.THT-KL',
    'dr. Agus Salim, Sp.U',
  ],
  anesthesiologists: [
    'dr. Dian Ika, Sp.An',
    'dr. Anditya, Sp.An',
    'dr. Fajar Pratama, Sp.An',
  ],
  nurses: [
    'Edhi Purwanto',
    'Didik Dwi M',
    'Andro Wijaya',
    'Susanto',
    'Wahdani Arifani',
    'Arif Budi K',
    'Yolanda Dwi',
    'Arif Wijaya',
    'Wredhani Mai Asna',
    'Dwi Jonarko',
    'Subaedi',
    'Vanni Nur Cahya',
    'M. Zainur Roziqin',
    'Agung Prasetyo',
    'Rahayudi Hidayat',
    'Sundari',
    'Indah Novianti H',
    'Agung Apriyanto',
    'Almeida Feby',
    'Mustofa Al Idrus',
    'Conie Adila',
    'Meilani Saparingga',
    'Desinta Puspitasari',
    'Fityani Qomala',
    'Nabila Khoirotul',
    'M. Aditya Nurul',
    'Irmanda Dwi',
  ],
  anesthetists: [
    'Asmono',
    'Yudi Danandra',
    'Diah Kusuma Basuki',
    'Febby Dwi',
    'Retno Rizkiyah',
    'M. Naufal Zaki',
    'Vino Rizkyawan',
    'Yustian Damayana',
  ],
  equipment: [
    'Tower Laparoskopi HD',
    'C-Arm & Set Implan',
    'Mikroskop & Fakoemulsifikasi',
    'Set Endourologi / TURP',
    'Harmonic Scalpel',
    'Meja Bedah Ortopedi',
    'Set Craniotomi',
  ],
};

const DEFAULT_ROOM_ACCOUNTS = [
  { id: 'igd', name: 'IGD', pin: '1001' },
  { id: 'icu', name: 'ICU / ICCU', pin: '1002' },
  { id: 'nicu', name: 'NICU / PICU', pin: '1003' },
  { id: 'vk', name: 'VK / PONEK', pin: '1004' },
  { id: 'mawar', name: 'Ruang Mawar', pin: '1005' },
  { id: 'melati', name: 'Ruang Melati', pin: '1006' },
  { id: 'dahlia', name: 'Ruang Dahlia', pin: '1007' },
  { id: 'bougenville', name: 'Ruang Bougenville', pin: '1008' },
  { id: 'teratai', name: 'Ruang Teratai', pin: '1009' },
  { id: 'seroja', name: 'Ruang Seroja', pin: '1010' },
  { id: 'seruni', name: 'Ruang Seruni', pin: '1011' },
  { id: 'cempaka', name: 'Ruang Cempaka', pin: '1012' },
  { id: 'flamboyan', name: 'Ruang Flamboyan', pin: '1013' },
  { id: 'rengganis', name: 'Paviliun Rengganis', pin: '1014' },
  { id: 'poli_bedah', name: 'Poli Bedah', pin: '1015' },
  { id: 'poli_obsgyn', name: 'Poli Obsgyn', pin: '1016' },
  { id: 'poli_mata', name: 'Poli Mata', pin: '1017' },
  { id: 'poli_tht_ot', name: 'Poli THT & Ortopedi', pin: '1018' },
];

const POKJA_FACILITY_DEFAULTS = {
  'Pokja 1': 'Fasilitas Tower Laparoskopi HD (Dapat digunakan semua SMF)',
  'Pokja 2': 'Siaga Bedah Elektif & CITO (Dapat digunakan semua SMF)',
  'Pokja 3': 'Fasilitas C-Arm & Set Implan (Dapat digunakan semua SMF)',
  'Pokja 4': 'Fasilitas Bedah Terpadu (Dapat digunakan semua SMF)',
  'Pokja 5': 'Fasilitas Mikroskop & Fakoemulsifikasi (Dapat digunakan semua SMF)',
  'Pokja 6': 'Set Endourologi & Endoskopi (Dapat digunakan semua SMF)',
  'Pokja 7': 'Fasilitas Bedah Terpadu (Dapat digunakan semua SMF)',
};

function createDefaultTeamConfig() {
  return {
    pokjas: {
      'Pokja 1': {
        asisten1: 'Edhi Purwanto',
        asisten2: 'Arif Budi K',
        scrub: 'Arif Wijaya',
        sirkuler1: 'Rahayudi Hidayat',
        sirkuler2: 'Meilani Saparingga',
        cadangan: 'Agung Apriyanto',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 1'],
      },
      'Pokja 2': {
        asisten1: 'Didik Dwi M',
        asisten2: 'Edhi Purwanto',
        scrub: 'Wredhani Mai Asna',
        sirkuler1: 'Sundari',
        sirkuler2: 'Desinta Puspitasari',
        cadangan: 'Nabila Khoirotul',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 2'],
      },
      'Pokja 3': {
        asisten1: 'Andro Wijaya',
        asisten2: 'Susanto',
        scrub: 'Dwi Jonarko',
        sirkuler1: 'Indah Novianti H',
        sirkuler2: 'Fityani Qomala',
        cadangan: 'M. Zainur Roziqin',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 3'],
      },
      'Pokja 4': {
        asisten1: 'Susanto',
        asisten2: 'Andro Wijaya',
        scrub: 'Subaedi',
        sirkuler1: 'Agung Apriyanto',
        sirkuler2: 'Nabila Khoirotul',
        cadangan: 'Yolanda Dwi',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 4'],
      },
      'Pokja 5': {
        asisten1: 'Wahdani Arifani',
        asisten2: 'Arif Wijaya',
        scrub: 'Vanni Nur Cahya',
        sirkuler1: 'Almeida Feby',
        sirkuler2: 'M. Aditya Nurul',
        cadangan: 'Conie Adila',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 5'],
      },
      'Pokja 6': {
        asisten1: 'Arif Budi K',
        asisten2: 'Wahdani Arifani',
        scrub: 'M. Zainur Roziqin',
        sirkuler1: 'Mustofa Al Idrus',
        sirkuler2: 'Irmanda Dwi',
        cadangan: 'Subaedi',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 6'],
      },
      'Pokja 7': {
        asisten1: 'Yolanda Dwi',
        asisten2: 'Didik Dwi M',
        scrub: 'Agung Prasetyo',
        sirkuler1: 'Conie Adila',
        sirkuler2: 'Dwi Jonarko',
        cadangan: 'Mustofa Al Idrus',
        fasilitas: POKJA_FACILITY_DEFAULTS['Pokja 7'],
      },
    },
    anesthetistsByRoom: {
      'OK 1': 'Asmono',
      'OK 2': 'Yudi Danandra',
      'OK 3': 'Diah Kusuma Basuki',
      'OK 4': 'Febby Dwi',
      'OK 5': 'Retno Rizkiyah',
      'OK 6': 'M. Naufal Zaki',
      'OK 7': 'Vino Rizkyawan',
      PACU: 'Yustian Damayana',
    },
    onCall: {
      surgeon: 'dr. Budi Santoso, Sp.B',
      anesthesiologist: 'dr. Dian Ika, Sp.An',
      anesthetist: 'Yustian Damayana',
      nurse1: 'Meilani Saparingga',
      nurse2: 'Nabila Khoirotul',
      nurse3: 'M. Aditya Nurul',
      contact: 'Ext. 210 / HT IBS Ch. 1',
    },
    eveningDutyNurse: 'Irmanda Dwi',
    leaves: [],
  };
}

// ============================================================================
// FUNGSI UTILITAS TANGGAL, WAKTU, KEAMANAN HTML, & PRIVASI
// ============================================================================
const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateLongID(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateShortID(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatMonthLongID(ym) {
  if (!ym) return '-';
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

function shiftDateISO(iso, deltaDays) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

function shiftMonthISO(iso, deltaMonths) {
  const [y, m] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1 + deltaMonths, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-01`;
}

function getWeekDates(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0=Min, 1=Sen
  const diffToMon = day === 0 ? -6 : 1 - day;
  const start = new Date(y, m - 1, d + diffToMon);
  return Array.from({ length: 7 }, (_, i) => {
    const c = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, '0')}-${String(
      c.getDate()
    ).padStart(2, '0')}`;
  });
}

function getMonthGridDates(iso) {
  const [y, m] = iso.split('-').map(Number);
  const firstDay = new Date(y, m - 1, 1);
  const lastDay = new Date(y, m, 0);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    cells.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return cells;
}

function timeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function isTimeOverlap(s1, e1, s2, e2) {
  const a1 = timeToMinutes(s1);
  const b1 = timeToMinutes(e1);
  const a2 = timeToMinutes(s2);
  const b2 = timeToMinutes(e2);
  return a1 < b2 && a2 < b1;
}

function formatRoomRoman(room) {
  return ROOM_ROMAN_MAP[room] || room || '-';
}

function maskPatientName(name) {
  if (!name) return 'Pasien';
  return name
    .trim()
    .split(/\s+/)
    .map((part, idx) => {
      if (idx === 0 && /^(Tn\.?|Ny\.?|Nn\.?|An\.?|By\.?)$/i.test(part)) return part;
      if (part.length <= 2) return part[0] + '*';
      return part.slice(0, 2) + '***';
    })
    .join(' ');
}

function createSampleOperations(todayISO) {
  return [
    {
      id: 'sample-op-1',
      date: todayISO,
      startTime: '07:30',
      endTime: '09:30',
      tentativeTime: false,
      room: 'OK 1',
      patientName: 'Tn. Hendro Wicaksono',
      rm: 'RM-104928',
      age: '54',
      gender: 'L',
      originUnit: 'Ruang Mawar',
      diagnosis: 'Kolelitiasis Simptomatik',
      procedure: 'Kolesistektomi Laparoskopi',
      surgeon: 'dr. Syahroni, Sp.B-KBD',
      anesthesiologist: 'dr. Anditya, Sp.An',
      anesthesiaType: 'GA (General Anesthesia)',
      anesthetist: 'Asmono',
      pokja: 'Pokja 1',
      priority: 'Elektif',
      status: 'Berlangsung',
      equipment: ['Tower Laparoskopi HD', 'Harmonic Scalpel'],
      preOp: {
        consent: true,
        fasting: true,
        lab: true,
        anesthesiaAcc: true,
        siteMarking: true,
      },
      notes: 'Siapkan klip titanium ukuran medium-large.',
      delayReason: '',
      createdBy: 'Admin OK',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-op-2',
      date: todayISO,
      startTime: '08:00',
      endTime: '09:15',
      tentativeTime: false,
      room: 'OK 2',
      patientName: 'Ny. Siti Rahmawati',
      rm: 'RM-289412',
      age: '29',
      gender: 'P',
      originUnit: 'VK / PONEK',
      diagnosis: 'G2P1A0 Fetal Distress',
      procedure: 'Sectio Caesarea (SC) Emergensi',
      surgeon: 'dr. Diantri, Sp.OG',
      anesthesiologist: 'dr. Dian Ika, Sp.An',
      anesthesiaType: 'Spinal / SAB',
      anesthetist: 'Yudi Danandra',
      pokja: 'Pokja 2',
      priority: 'Cito',
      status: 'Berlangsung',
      equipment: [],
      preOp: {
        consent: true,
        fasting: false,
        lab: true,
        anesthesiaAcc: true,
        siteMarking: true,
      },
      notes: 'Tim perinatologi standby.',
      delayReason: '',
      createdBy: 'VK / PONEK',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-op-3',
      date: todayISO,
      startTime: '10:00',
      endTime: '11:30',
      tentativeTime: false,
      room: 'OK 1',
      patientName: 'Tn. Supardi',
      rm: 'RM-198201',
      age: '61',
      gender: 'L',
      originUnit: 'Ruang Melati',
      diagnosis: 'Hernia Inguinalis Lateralis Dextra',
      procedure: 'Herniorafi Mesh',
      surgeon: 'dr. Budi Santoso, Sp.B',
      anesthesiologist: 'dr. Anditya, Sp.An',
      anesthesiaType: 'Spinal / SAB',
      anesthetist: 'Asmono',
      pokja: 'Pokja 1',
      priority: 'Elektif',
      status: 'Persiapan',
      equipment: [],
      preOp: {
        consent: true,
        fasting: true,
        lab: true,
        anesthesiaAcc: true,
        siteMarking: false,
      },
      notes: '',
      delayReason: '',
      createdBy: 'Ruang Melati',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-op-4',
      date: todayISO,
      startTime: '11:00',
      endTime: '12:30',
      tentativeTime: false,
      room: '',
      patientName: 'An. Bagas Pratama',
      rm: 'RM-312099',
      age: '14',
      gender: 'L',
      originUnit: 'IGD',
      diagnosis: 'Apendisitis Akut Perforasi',
      procedure: 'Laparotomi Apendektomi',
      surgeon: 'dr. Budi Santoso, Sp.B',
      anesthesiologist: 'dr. Fajar Pratama, Sp.An',
      anesthesiaType: 'GA (General Anesthesia)',
      anesthetist: '',
      pokja: '',
      priority: 'Cito',
      status: 'Menunggu ACC',
      equipment: [],
      preOp: {
        consent: true,
        fasting: true,
        lab: true,
        anesthesiaAcc: false,
        siteMarking: true,
      },
      notes: 'Pasien sudah terpasang infus 2 jalur & antibiotik profilaksis.',
      delayReason: '',
      createdBy: 'IGD',
      createdAt: new Date().toISOString(),
    },
  ];
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Berlangsung':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Persiapan':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'Terjadwal':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Selesai':
      return 'bg-slate-200 text-slate-700 border-slate-300';
    case 'Ditunda':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Menunggu ACC':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

// ============================================================================
// KOMPONEN UTAMA APLIKASI SIAP-OK
// ============================================================================
function App() {
  const [clock, setClock] = useState(() => new Date());
  const todayISO = useMemo(
    () =>
      `${clock.getFullYear()}-${String(clock.getMonth() + 1).padStart(2, '0')}-${String(
        clock.getDate()
      ).padStart(2, '0')}`,
    [clock.getFullYear(), clock.getMonth(), clock.getDate()]
  );

  // Koneksi Cloud Firebase
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const dbRef = useRef(null);
  const appIdRef = useRef(resolveAppId());

  // Sesi Login
  const [session, setSession] = useState(null); // { role: 'admin' } | { role: 'room', roomId, roomName }
  const [loginTab, setLoginTab] = useState('admin');
  const [loginPin, setLoginPin] = useState('');
  const [loginRoomId, setLoginRoomId] = useState(DEFAULT_ROOM_ACCOUNTS[0].id);
  const [loginError, setLoginError] = useState('');

  // Navigasi Utama
  const [activeTab, setActiveTab] = useState('beranda'); // beranda | jadwal | tambah | tim | laporan
  const [timSubTab, setTimSubTab] = useState('pokja'); // pokja | penata | master
  const [masterSection, setMasterSection] = useState('surgeons'); // surgeons | anesthesiologists | nurses | anesthetists | equipment | accounts

  // Mode TV
  const [tvMode, setTvMode] = useState(null); // null | 'internal' | 'waiting'
  const [tvDarkTheme, setTvDarkTheme] = useState(false);
  const [tvAutoScroll, setTvAutoScroll] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const tvScrollRef = useRef(null);

  // Filter & Tanggal
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [scheduleView, setScheduleView] = useState('daily'); // daily | weekly | monthly
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRoom, setFilterRoom] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [reportMonth, setReportMonth] = useState(() => todayISO.slice(0, 7));

  // Pengaturan & Master Data (Tersinkron ke Cloud / LocalStorage)
  const [hospitalName, setHospitalName] = useState('RSUD DR. H. KOESNADI BONDOWOSO');
  const [hospitalAddress, setHospitalAddress] = useState(
    'Jl. Piere Tendean No. 3, Bondowoso, Jawa Timur · Telp. (0332) 421974'
  );
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [adminPin, setAdminPin] = useState('1234');
  const [headIbsName, setHeadIbsName] = useState('dr. Syahroni, Sp.B-KBD');
  const [headRoomName, setHeadRoomName] = useState('Edhi Purwanto, S.Kep., Ns');
  const [masterData, setMasterData] = useState(DEFAULT_MASTER);
  const [roomAccounts, setRoomAccounts] = useState(DEFAULT_ROOM_ACCOUNTS);
  const [roomsMaintenance, setRoomsMaintenance] = useState({});
  const [teamConfigs, setTeamConfigs] = useState(() => ({
    [todayISO]: createDefaultTeamConfig(),
  }));

  // Data Jadwal Operasi
  const [operations, setOperations] = useState(() => createSampleOperations(todayISO));

  // Form Tambah / Edit Operasi
  const emptyForm = useMemo(
    () => ({
      id: '',
      date: todayISO,
      startTime: '08:00',
      endTime: '09:30',
      tentativeTime: false,
      room: 'OK 1',
      patientName: '',
      rm: '',
      age: '',
      gender: 'L',
      originUnit: DEFAULT_ROOM_ACCOUNTS[0].name,
      diagnosis: '',
      procedure: '',
      surgeon: DEFAULT_MASTER.surgeons[0],
      anesthesiologist: DEFAULT_MASTER.anesthesiologists[0],
      anesthesiaType: ANESTHESIA_TYPES[0],
      anesthetist: '',
      pokja: '',
      priority: 'Elektif',
      status: 'Terjadwal',
      equipment: [],
      preOp: {
        consent: false,
        fasting: false,
        lab: false,
        anesthesiaAcc: false,
        siteMarking: false,
      },
      notes: '',
      delayReason: '',
    }),
    [todayISO]
  );
  const [opForm, setOpForm] = useState(emptyForm);

  // Modal & Interaksi
  const [selectedOpId, setSelectedOpId] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [printModal, setPrintModal] = useState(null); // null | 'daily' | 'team' | 'monthly'
  const [confirmClearModal, setConfirmClearModal] = useState(false);
  const [deleteTargetOp, setDeleteTargetOp] = useState(null);
  const [pendingRestoreData, setPendingRestoreData] = useState(null);
  const [delayModalOp, setDelayModalOp] = useState(null);
  const [delayPreset, setDelayPreset] = useState(DELAY_REASON_PRESETS[0]);
  const [delayCustomText, setDelayCustomText] = useState('');
  const [toast, setToast] = useState(null);

  // Input bantu untuk Master Data & Libur/Ijin
  const [newMasterItem, setNewMasterItem] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomPin, setNewRoomPin] = useState('');
  const [leaveStaff, setLeaveStaff] = useState('');
  const [leaveRole, setLeaveRole] = useState('Perawat');
  const [leaveCategory, setLeaveCategory] = useState(LEAVE_CATEGORIES[0]);
  const [leaveNote, setLeaveNote] = useState('');

  const toastTimerRef = useRef(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Jam digital real-time
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Pintasan ESC untuk keluar Mode TV & sinkronisasi status fullscreen
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && tvMode) {
        setTvMode(null);
      }
    };
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [tvMode]);

  // Auto-scroll Mode TV
  useEffect(() => {
    if (!tvMode || !tvAutoScroll) return;
    const el = tvScrollRef.current;
    if (!el) return;
    const interval = setInterval(() => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
        el.scrollTop = 0;
      } else {
        el.scrollTop += 1;
      }
    }, 45);
    return () => clearInterval(interval);
  }, [tvMode, tvAutoScroll]);

  // Muat fallback localStorage di awal
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.hospitalName) setHospitalName(parsed.hospitalName);
        if (parsed.hospitalAddress) setHospitalAddress(parsed.hospitalAddress);
        if (parsed.logoDataUrl !== undefined) setLogoDataUrl(parsed.logoDataUrl);
        if (parsed.adminPin) setAdminPin(parsed.adminPin);
        if (parsed.headIbsName) setHeadIbsName(parsed.headIbsName);
        if (parsed.headRoomName) setHeadRoomName(parsed.headRoomName);
        if (parsed.masterData) setMasterData(parsed.masterData);
        if (parsed.roomAccounts) setRoomAccounts(parsed.roomAccounts);
        if (parsed.roomsMaintenance) setRoomsMaintenance(parsed.roomsMaintenance);
        if (parsed.teamConfigs) setTeamConfigs(parsed.teamConfigs);
        if (Array.isArray(parsed.operations)) setOperations(parsed.operations);
      }
    } catch (err) {
      console.warn('Gagal memuat localStorage:', err);
    }
  }, []);

  // Simpan otomatis ke localStorage sebagai cadangan lokal
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          hospitalName,
          hospitalAddress,
          logoDataUrl,
          adminPin,
          headIbsName,
          headRoomName,
          masterData,
          roomAccounts,
          roomsMaintenance,
          teamConfigs,
          operations,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    hospitalName,
    hospitalAddress,
    logoDataUrl,
    adminPin,
    headIbsName,
    headRoomName,
    masterData,
    roomAccounts,
    roomsMaintenance,
    teamConfigs,
    operations,
  ]);

  // Inisialisasi Firebase & Live Sync Firestore
  useEffect(() => {
    const cfg = resolveFirebaseConfig();
    if (!cfg || !cfg.apiKey) {
      setCloudReady(false);
      return;
    }

    let unsubOps = null;
    let unsubSettings = null;
    let unsubAuth = null;

    try {
      const app = getApps().length ? getApps()[0] : initializeApp(cfg);
      const auth = getAuth(app);
      const db = getFirestore(app);
      dbRef.current = db;
      const appId = appIdRef.current;

      const startAuth = async () => {
        try {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
          } else {
            await signInAnonymously(auth);
          }
        } catch (authErr) {
          console.error('Firebase Auth error:', authErr);
          setCloudError('Auth gagal');
        }
      };
      startAuth();

      unsubAuth = onAuthStateChanged(auth, (user) => {
        if (!user) return;
        const opsCol = collection(db, 'artifacts', appId, 'public', 'data', 'operations');
        const settingsDoc = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'main');

        unsubOps = onSnapshot(
          opsCol,
          (snap) => {
            setCloudReady(true);
            setCloudError('');
            if (!snap.empty) {
              const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
              setOperations(list);
            } else {
              // Jika koleksi kosong tapi sebelumnya sudah sinkron, ikuti state kosong
              setOperations((prev) => (snap.metadata.fromCache ? prev : []));
            }
          },
          (err) => {
            console.error('Firestore ops listener error:', err);
            setCloudReady(false);
            setCloudError('Sinkronisasi terputus');
          }
        );

        unsubSettings = onSnapshot(
          settingsDoc,
          (snap) => {
            if (snap.exists()) {
              const d = snap.data();
              if (d.hospitalName) setHospitalName(d.hospitalName);
              if (d.hospitalAddress) setHospitalAddress(d.hospitalAddress);
              if (d.logoDataUrl !== undefined) setLogoDataUrl(d.logoDataUrl);
              if (d.adminPin) setAdminPin(d.adminPin);
              if (d.headIbsName) setHeadIbsName(d.headIbsName);
              if (d.headRoomName) setHeadRoomName(d.headRoomName);
              if (d.masterData) setMasterData(d.masterData);
              if (d.roomAccounts) setRoomAccounts(d.roomAccounts);
              if (d.roomsMaintenance) setRoomsMaintenance(d.roomsMaintenance);
              if (d.teamConfigs) setTeamConfigs(d.teamConfigs);
            }
          },
          (err) => console.warn('Firestore settings error:', err)
        );
      });
    } catch (err) {
      console.error('Firebase init error:', err);
      setCloudReady(false);
    }

    return () => {
      if (unsubOps) unsubOps();
      if (unsubSettings) unsubSettings();
      if (unsubAuth) unsubAuth();
    };
  }, []);

  // ============================================================================
  // HELPER PENYIMPANAN KE CLOUD FIRESTORE
  // ============================================================================
  const saveSettingsToCloud = async (overrides = {}) => {
    const payload = {
      hospitalName,
      hospitalAddress,
      logoDataUrl,
      adminPin,
      headIbsName,
      headRoomName,
      masterData,
      roomAccounts,
      roomsMaintenance,
      teamConfigs,
      ...overrides,
      updatedAt: new Date().toISOString(),
    };
    if (dbRef.current && cloudReady) {
      try {
        const ref = doc(
          dbRef.current,
          'artifacts',
          appIdRef.current,
          'public',
          'data',
          'settings',
          'main'
        );
        await setDoc(ref, payload, { merge: true });
      } catch (err) {
        console.warn('Gagal simpan settings ke cloud:', err);
      }
    }
  };

  const upsertOperationToCloud = async (op) => {
    if (dbRef.current && cloudReady) {
      try {
        const ref = doc(
          dbRef.current,
          'artifacts',
          appIdRef.current,
          'public',
          'data',
          'operations',
          op.id
        );
        await setDoc(ref, op, { merge: true });
      } catch (err) {
        console.warn('Gagal simpan operasi ke cloud:', err);
      }
    }
  };

  const deleteOperationFromCloud = async (id) => {
    if (dbRef.current && cloudReady) {
      try {
        const ref = doc(
          dbRef.current,
          'artifacts',
          appIdRef.current,
          'public',
          'data',
          'operations',
          id
        );
        await deleteDoc(ref);
      } catch (err) {
        console.warn('Gagal hapus operasi di cloud:', err);
      }
    }
  };

  // ============================================================================
  // DATA TERHITUNG (MEMOIZED)
  // ============================================================================
  const currentTeamConfig = useMemo(() => {
    return teamConfigs[selectedDate] || createDefaultTeamConfig();
  }, [teamConfigs, selectedDate]);

  const todayTeamConfig = useMemo(() => {
    return teamConfigs[todayISO] || createDefaultTeamConfig();
  }, [teamConfigs, todayISO]);

  const sortOps = (list) =>
    [...list].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.tentativeTime && !b.tentativeTime) return 1;
      if (!a.tentativeTime && b.tentativeTime) return -1;
      return (a.startTime || '99:99').localeCompare(b.startTime || '99:99');
    });

  // Jadwal pada tanggal yang dipilih
  const dayOps = useMemo(() => {
    return sortOps(operations.filter((o) => o.date === selectedDate));
  }, [operations, selectedDate]);

  // Jadwal hari ini (untuk TV Display)
  const todayOps = useMemo(() => {
    const activeToday = sortOps(
      operations.filter((o) => o.date === todayISO && o.status !== 'Menunggu ACC')
    );
    // Hitung nomor ronde per kamar OK
    const counters = {};
    return activeToday.map((op) => {
      const rKey = op.room || 'UNPLOTTED';
      counters[rKey] = (counters[rKey] || 0) + 1;
      return { ...op, rondeNum: counters[rKey] };
    });
  }, [operations, todayISO]);

  // Antrean Menunggu ACC (semua tanggal)
  const pendingAccOps = useMemo(() => {
    return sortOps(operations.filter((o) => o.status === 'Menunggu ACC'));
  }, [operations]);

  // Data per kamar OK untuk Beranda
  const computedRooms = useMemo(() => {
    const cfg = teamConfigs[selectedDate] || createDefaultTeamConfig();
    return ROOMS.map((roomName) => {
      const roomOps = sortOps(
        operations.filter(
          (o) =>
            o.date === selectedDate &&
            o.room === roomName &&
            o.status !== 'Menunggu ACC'
        )
      ).map((op, idx) => ({ ...op, rondeNum: idx + 1 }));

      const ongoing = roomOps.find((o) => o.status === 'Berlangsung');
      const nextUp =
        ongoing ||
        roomOps.find((o) => o.status === 'Persiapan' || o.status === 'Terjadwal') ||
        roomOps.find((o) => o.status === 'Ditunda') ||
        null;

      const queueOps = nextUp
        ? roomOps.filter((o) => o.id !== nextUp.id && o.status !== 'Selesai')
        : [];

      return {
        room: roomName,
        roman: formatRoomRoman(roomName),
        isMaintenance: Boolean(roomsMaintenance[roomName]),
        anesthetist: cfg.anesthetistsByRoom?.[roomName] || '-',
        allOps: roomOps,
        featuredOp: nextUp,
        queueOps,
        hasOngoing: Boolean(ongoing),
        hasCito: roomOps.some((o) => o.priority === 'Cito' && o.status !== 'Selesai'),
      };
    });
  }, [operations, selectedDate, roomsMaintenance, teamConfigs]);

  const pacuOps = useMemo(() => {
    return sortOps(
      operations.filter((o) => o.date === selectedDate && o.status === 'Selesai')
    );
  }, [operations, selectedDate]);

  // Deteksi bentrok jadwal (skip jam Tentatif, Menunggu ACC, Ditunda, Selesai)
  const conflictMap = useMemo(() => {
    const map = {};
    const activeList = operations.filter(
      (o) => o.status !== 'Menunggu ACC' && o.status !== 'Ditunda' && o.status !== 'Selesai'
    );
    for (let i = 0; i < activeList.length; i++) {
      for (let j = i + 1; j < activeList.length; j++) {
        const a = activeList[i];
        const b = activeList[j];
        if (a.date !== b.date) continue;
        if (a.tentativeTime || b.tentativeTime) continue;
        if (!isTimeOverlap(a.startTime, a.endTime, b.startTime, b.endTime)) continue;

        const reasons = [];
        if (a.room && b.room && a.room === b.room) reasons.push(`Kamar ${a.room} bentrok`);
        if (a.surgeon && b.surgeon && a.surgeon === b.surgeon)
          reasons.push(`Operator ${a.surgeon} bentrok`);
        if (a.pokja && b.pokja && a.pokja === b.pokja && a.pokja !== 'Tim Cito')
          reasons.push(`${a.pokja} bentrok`);

        if (reasons.length > 0) {
          map[a.id] = [...(map[a.id] || []), ...reasons];
          map[b.id] = [...(map[b.id] || []), ...reasons];
        }
      }
    }
    return map;
  }, [operations]);

  // Deteksi bentrok langsung di form
  const formConflicts = useMemo(() => {
    if (!opForm.date || opForm.tentativeTime || !opForm.startTime || !opForm.endTime) return [];
    const warnings = [];
    if (timeToMinutes(opForm.endTime) <= timeToMinutes(opForm.startTime)) {
      warnings.push('Jam selesai harus lebih besar daripada jam mulai.');
    }
    operations.forEach((other) => {
      if (other.id === opForm.id) return;
      if (other.date !== opForm.date) return;
      if (other.tentativeTime) return;
      if (
        other.status === 'Menunggu ACC' ||
        other.status === 'Ditunda' ||
        other.status === 'Selesai'
      )
        return;
      if (!isTimeOverlap(opForm.startTime, opForm.endTime, other.startTime, other.endTime)) return;

      if (opForm.room && other.room === opForm.room) {
        warnings.push(
          `Kamar ${opForm.room} bentrok dengan ${other.patientName} (${other.startTime}–${other.endTime}).`
        );
      }
      if (opForm.surgeon && other.surgeon === opForm.surgeon) {
        warnings.push(
          `Dokter ${opForm.surgeon} bentrok dengan ${other.patientName} (${other.startTime}–${other.endTime}).`
        );
      }
    });
    return warnings;
  }, [opForm, operations]);

  // Filter daftar jadwal di tab Jadwal
  const filteredDayOps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dayOps.filter((op) => {
      if (filterRoom !== 'ALL' && op.room !== filterRoom) return false;
      if (filterStatus !== 'ALL' && op.status !== filterStatus) return false;
      if (filterPriority !== 'ALL' && op.priority !== filterPriority) return false;
      if (q) {
        const hay = `${op.patientName} ${op.rm} ${op.procedure} ${op.diagnosis} ${op.surgeon} ${op.originUnit} ${op.room}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dayOps, searchQuery, filterRoom, filterStatus, filterPriority]);

  // Laporan Bulanan
  const monthlyReport = useMemo(() => {
    const list = sortOps(
      operations.filter((o) => (o.date || '').startsWith(reportMonth) && o.status !== 'Menunggu ACC')
    );
    const total = list.length;
    const cito = list.filter((o) => o.priority === 'Cito').length;
    const elektif = total - cito;
    const selesai = list.filter((o) => o.status === 'Selesai').length;
    const ditunda = list.filter((o) => o.status === 'Ditunda').length;

    const bySurgeon = {};
    const byRoom = {};
    list.forEach((o) => {
      const s = o.surgeon || 'Belum ditentukan';
      bySurgeon[s] = (bySurgeon[s] || 0) + 1;
      const r = o.room || 'Belum diplot';
      byRoom[r] = (byRoom[r] || 0) + 1;
    });

    return { list, total, cito, elektif, selesai, ditunda, bySurgeon, byRoom };
  }, [operations, reportMonth]);

  // Operasi yang sedang dibuka di modal detail (selalu live sync)
  const liveSelectedOp = useMemo(
    () => operations.find((o) => o.id === selectedOpId) || null,
    [operations, selectedOpId]
  );

  // ============================================================================
  // HANDLER LOGIN, CRUD OPERASI, TIM, MASTER DATA, BACKUP, EKSPOR, CETAK
  // ============================================================================
  const handleLogout = () => {
    setSession(null);
    setOpForm(emptyForm);
    setSelectedOpId(null);
    setNotifOpen(false);
    setPrintModal(null);
    setTvMode(null);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setLoginError('');
    if (loginTab === 'admin') {
      if (loginPin.trim() === adminPin.trim()) {
        setSession({ role: 'admin', name: 'Admin OK' });
        setLoginPin('');
        setOpForm(emptyForm);
        setActiveTab('beranda');
        showToast('Berhasil masuk sebagai Admin OK');
      } else {
        setLoginError('PIN Admin OK tidak sesuai.');
      }
    } else {
      const acc = roomAccounts.find((r) => r.id === loginRoomId) || roomAccounts[0];
      if (acc && loginPin.trim() === acc.pin.trim()) {
        setSession({ role: 'room', roomId: acc.id, roomName: acc.name });
        setLoginPin('');
        setOpForm({
          ...emptyForm,
          room: '',
          originUnit: acc.name,
          status: 'Menunggu ACC',
        });
        showToast(`Selamat datang, ${acc.name}`);
      } else {
        setLoginError('PIN Ruangan tidak sesuai.');
      }
    }
  };

  const handleOpenNewForm = (presetRoom = 'OK 1') => {
    const cfg = teamConfigs[selectedDate] || createDefaultTeamConfig();
    const defaultAnesthetist = cfg.anesthetistsByRoom?.[presetRoom] || '';
    setOpForm({
      ...emptyForm,
      date: selectedDate,
      room: session?.role === 'room' ? '' : presetRoom,
      originUnit: session?.role === 'room' ? session.roomName : roomAccounts[0]?.name || 'IGD',
      anesthetist: session?.role === 'room' ? '' : defaultAnesthetist,
      status: session?.role === 'room' ? 'Menunggu ACC' : 'Terjadwal',
    });
    if (session?.role === 'admin') setActiveTab('tambah');
  };

  const handleStartEditOperation = (op) => {
    const { rondeNum, ronde, ...cleanOp } = op;
    const roomVal = cleanOp.room || 'OK 1';
    const dateVal = cleanOp.date || todayISO;
    const mappedPenata =
      (teamConfigs[dateVal] || createDefaultTeamConfig()).anesthetistsByRoom?.[roomVal] || '';
    setOpForm({
      ...emptyForm,
      ...cleanOp,
      room: cleanOp.room || (session?.role === 'admin' ? 'OK 1' : ''),
      anesthetist: cleanOp.anesthetist || mappedPenata,
      equipment: Array.isArray(cleanOp.equipment) ? cleanOp.equipment : [],
      preOp: { ...emptyForm.preOp, ...(cleanOp.preOp || {}) },
    });
    setSelectedOpId(null);
    if (session?.role === 'admin') setActiveTab('tambah');
  };

  const handleSaveOperation = async (e) => {
    e.preventDefault();
    if (!opForm.patientName.trim() || !opForm.procedure.trim()) {
      showToast('Nama pasien dan tindakan operasi wajib diisi.', 'error');
      return;
    }

    const isRoomUser = session?.role === 'room';
    const isEdit = Boolean(opForm.id);
    const id = isEdit ? opForm.id : `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const { rondeNum, ronde, ...cleanForm } = opForm;

    const finalOp = {
      ...cleanForm,
      id,
      room: isRoomUser && !isEdit ? '' : cleanForm.room,
      pokja: isRoomUser && !isEdit ? '' : cleanForm.pokja,
      anesthetist: isRoomUser && !isEdit ? '' : cleanForm.anesthetist,
      originUnit: isRoomUser ? session.roomName : cleanForm.originUnit,
      status: isRoomUser && !isEdit ? 'Menunggu ACC' : cleanForm.status,
      delayReason: cleanForm.status === 'Ditunda' ? cleanForm.delayReason : '',
      createdBy: isEdit ? cleanForm.createdBy || 'Admin OK' : session?.roomName || 'Admin OK',
      createdAt: isEdit ? cleanForm.createdAt || new Date().toISOString() : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setOperations((prev) => {
      const exists = prev.some((o) => o.id === id);
      return exists ? prev.map((o) => (o.id === id ? finalOp : o)) : [...prev, finalOp];
    });
    await upsertOperationToCloud(finalOp);

    showToast(isEdit ? 'Jadwal operasi diperbarui' : 'Jadwal operasi berhasil disimpan');
    setOpForm(emptyForm);
    if (!isRoomUser) {
      setSelectedDate(finalOp.date);
      setActiveTab('beranda');
    }
  };

  const handleQuickStatusChange = async (op, newStatus) => {
    if (newStatus === 'Ditunda') {
      setDelayModalOp(op);
      setDelayPreset(DELAY_REASON_PRESETS[0]);
      setDelayCustomText('');
      return;
    }
    const updated = {
      ...op,
      status: newStatus,
      delayReason: '',
      updatedAt: new Date().toISOString(),
    };
    delete updated.rondeNum;
    setOperations((prev) => prev.map((o) => (o.id === op.id ? updated : o)));
    await upsertOperationToCloud(updated);
    showToast(`Status ${op.patientName} → ${newStatus}`);
  };

  const handleConfirmDelay = async () => {
    if (!delayModalOp) return;
    const reason =
      delayPreset === 'Lainnya' ? delayCustomText.trim() || 'Ditunda oleh IBS' : delayPreset;
    const updated = {
      ...delayModalOp,
      status: 'Ditunda',
      delayReason: reason,
      updatedAt: new Date().toISOString(),
    };
    delete updated.rondeNum;
    setOperations((prev) => prev.map((o) => (o.id === delayModalOp.id ? updated : o)));
    await upsertOperationToCloud(updated);
    setDelayModalOp(null);
    showToast(`Operasi ${delayModalOp.patientName} ditandai Ditunda`, 'info');
  };

  const handleTogglePreOp = async (op, key) => {
    const updated = {
      ...op,
      preOp: { ...(op.preOp || {}), [key]: !op.preOp?.[key] },
      updatedAt: new Date().toISOString(),
    };
    delete updated.rondeNum;
    setOperations((prev) => prev.map((o) => (o.id === op.id ? updated : o)));
    await upsertOperationToCloud(updated);
  };

  const handleConfirmDeleteOp = async () => {
    if (!deleteTargetOp) return;
    const id = deleteTargetOp.id;
    setOperations((prev) => prev.filter((o) => o.id !== id));
    await deleteOperationFromCloud(id);
    if (selectedOpId === id) setSelectedOpId(null);
    setDeleteTargetOp(null);
    showToast('Jadwal operasi dihapus');
  };

  const handleToggleMaintenance = async (roomName) => {
    const next = { ...roomsMaintenance, [roomName]: !roomsMaintenance[roomName] };
    setRoomsMaintenance(next);
    await saveSettingsToCloud({ roomsMaintenance: next });
    showToast(
      next[roomName] ? `${roomName} masuk Mode Perawatan` : `${roomName} kembali Aktif`
    );
  };

  // Update Konfigurasi Tim pada tanggal terpilih
  const updateTeamConfigForDate = async (updater, syncCloud = true) => {
    const base = teamConfigs[selectedDate] || createDefaultTeamConfig();
    const updated = updater(base);
    const nextConfigs = { ...teamConfigs, [selectedDate]: updated };
    setTeamConfigs(nextConfigs);
    if (syncCloud) {
      await saveSettingsToCloud({ teamConfigs: nextConfigs });
    }
  };

  const handleAddLeave = async () => {
    if (!leaveStaff) {
      showToast('Pilih nama petugas terlebih dahulu.', 'error');
      return;
    }
    const existing = currentTeamConfig.leaves || [];
    if (existing.some((l) => l.name === leaveStaff)) {
      showToast(`${leaveStaff} sudah tercatat libur/ijin pada tanggal ini.`, 'error');
      return;
    }
    const entry = {
      id: `lv-${Date.now()}`,
      name: leaveStaff,
      role: leaveRole,
      category: leaveCategory,
      note: leaveNote.trim(),
    };
    await updateTeamConfigForDate((cfg) => ({
      ...cfg,
      leaves: [...(cfg.leaves || []), entry],
    }));
    setLeaveStaff('');
    setLeaveNote('');
    showToast('Data libur / ijin ditambahkan');
  };

  const handleRemoveLeave = async (leaveId) => {
    await updateTeamConfigForDate((cfg) => ({
      ...cfg,
      leaves: (cfg.leaves || []).filter((l) => l.id !== leaveId),
    }));
    showToast('Data libur / ijin dihapus');
  };

  // Master Data CRUD
  const handleAddMasterItem = async () => {
    const val = newMasterItem.trim();
    if (!val) return;
    const list = masterData[masterSection] || [];
    if (list.includes(val)) {
      showToast('Data sudah ada dalam daftar.', 'error');
      return;
    }
    const nextMaster = { ...masterData, [masterSection]: [...list, val] };
    setMasterData(nextMaster);
    setNewMasterItem('');
    await saveSettingsToCloud({ masterData: nextMaster });
    showToast('Data master ditambahkan');
  };

  const handleDeleteMasterItem = async (item) => {
    const nextMaster = {
      ...masterData,
      [masterSection]: (masterData[masterSection] || []).filter((x) => x !== item),
    };
    setMasterData(nextMaster);
    await saveSettingsToCloud({ masterData: nextMaster });
    showToast('Data master dihapus');
  };

  const handleAddRoomAccount = async () => {
    const name = newRoomName.trim();
    const pin = newRoomPin.trim();
    if (!name || pin.length < 4) {
      showToast('Isi nama ruangan dan PIN minimal 4 digit.', 'error');
      return;
    }
    const next = [...roomAccounts, { id: `rm-${Date.now()}`, name, pin }];
    setRoomAccounts(next);
    setNewRoomName('');
    setNewRoomPin('');
    await saveSettingsToCloud({ roomAccounts: next });
    showToast(`Akun ${name} ditambahkan`);
  };

  const handleUpdateRoomPin = (id, newPin) => {
    const next = roomAccounts.map((r) => (r.id === id ? { ...r, pin: newPin } : r));
    setRoomAccounts(next);
  };

  const handleDeleteRoomAccount = async (id) => {
    const next = roomAccounts.filter((r) => r.id !== id);
    setRoomAccounts(next);
    await saveSettingsToCloud({ roomAccounts: next });
    showToast('Akun ruangan dihapus');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setLogoDataUrl(dataUrl);
      await saveSettingsToCloud({ logoDataUrl: dataUrl });
      showToast('Logo RSUD berhasil diperbarui');
    };
    reader.readAsDataURL(file);
  };

  const handleClearSampleData = async () => {
    const idsToDelete = operations.map((o) => o.id);
    setOperations([]);
    const cleanTeam = { ...teamConfigs };
    Object.keys(cleanTeam).forEach((d) => {
      cleanTeam[d] = { ...cleanTeam[d], leaves: [] };
    });
    setTeamConfigs(cleanTeam);
    await Promise.all([
      ...idsToDelete.map((id) => deleteOperationFromCloud(id)),
      saveSettingsToCloud({ teamConfigs: cleanTeam }),
    ]);
    setConfirmClearModal(false);
    showToast('Seluruh data contoh berhasil dikosongkan. Siap Go-Live!');
  };

  // Backup & Restore JSON
  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      hospitalName,
      hospitalAddress,
      logoDataUrl,
      adminPin,
      headIbsName,
      headRoomName,
      masterData,
      roomAccounts,
      roomsMaintenance,
      teamConfigs,
      operations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-siap-ok-${todayISO}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File backup (.json) berhasil diunduh');
  };

  const handleFileRestoreSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object') throw new Error('Format tidak valid');
        setPendingRestoreData(parsed);
      } catch {
        showToast('File JSON backup tidak valid.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestore = async () => {
    const d = pendingRestoreData;
    if (!d) return;
    const settingsPayload = {
      hospitalName: d.hospitalName || hospitalName,
      hospitalAddress: d.hospitalAddress || hospitalAddress,
      logoDataUrl: d.logoDataUrl ?? logoDataUrl,
      adminPin: d.adminPin || adminPin,
      headIbsName: d.headIbsName || headIbsName,
      headRoomName: d.headRoomName || headRoomName,
      masterData: d.masterData || masterData,
      roomAccounts: d.roomAccounts || roomAccounts,
      roomsMaintenance: d.roomsMaintenance || roomsMaintenance,
      teamConfigs: d.teamConfigs || teamConfigs,
    };
    setHospitalName(settingsPayload.hospitalName);
    setHospitalAddress(settingsPayload.hospitalAddress);
    setLogoDataUrl(settingsPayload.logoDataUrl);
    setAdminPin(settingsPayload.adminPin);
    setHeadIbsName(settingsPayload.headIbsName);
    setHeadRoomName(settingsPayload.headRoomName);
    setMasterData(settingsPayload.masterData);
    setRoomAccounts(settingsPayload.roomAccounts);
    setRoomsMaintenance(settingsPayload.roomsMaintenance);
    setTeamConfigs(settingsPayload.teamConfigs);

    await saveSettingsToCloud(settingsPayload);

    if (Array.isArray(d.operations)) {
      const restoredIds = new Set(d.operations.map((op) => op.id));
      const staleIds = operations.map((o) => o.id).filter((id) => !restoredIds.has(id));
      setOperations(d.operations);
      await Promise.all([
        ...staleIds.map((id) => deleteOperationFromCloud(id)),
        ...d.operations.map((op) => upsertOperationToCloud(op)),
      ]);
    }
    setPendingRestoreData(null);
    showToast('Data backup berhasil dipulihkan');
  };

  // Salin Jadwal Format WhatsApp
  const handleCopyWhatsApp = async () => {
    const list = dayOps.filter((o) => o.status !== 'Menunggu ACC');
    const lines = [
      `*JADWAL OPERASI IBS — ${hospitalName}*`,
      `Tanggal: ${formatDateLongID(selectedDate)}`,
      `Total: ${list.length} operasi`,
      '------------------------------------',
    ];
    if (list.length === 0) {
      lines.push('(Belum ada jadwal operasi)');
    } else {
      list.forEach((op, i) => {
        const jam = op.tentativeTime ? 'Tentatif' : `${op.startTime}-${op.endTime}`;
        const citoTag = op.priority === 'Cito' ? ' [CITO]' : '';
        lines.push(
          `${i + 1}. *${formatRoomRoman(op.room)}* (${jam})${citoTag}\n   Pasien: ${op.patientName} (${op.rm || '-'})\n   Tindakan: ${op.procedure}\n   Op: ${op.surgeon || '-'} | Tim: ${op.pokja || '-'}\n   Status: ${op.status}`
        );
      });
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Format WhatsApp berhasil disalin');
    } catch {
      showToast('Gagal menyalin otomatis. Coba lagi.', 'error');
    }
  };

  // Ekspor Excel (.xls) Laporan Bulanan
  const handleExportExcel = () => {
    const rowsHtml = monthlyReport.list
      .map(
        (op, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(formatDateShortID(op.date))}</td>
        <td>${op.tentativeTime ? 'Tentatif' : escapeHtml(`${op.startTime} - ${op.endTime}`)}</td>
        <td>${escapeHtml(op.room || '-')}</td>
        <td>${escapeHtml(op.patientName)}</td>
        <td>${escapeHtml(op.rm || '-')}</td>
        <td>${escapeHtml(op.age || '-')}</td>
        <td>${escapeHtml(op.originUnit || '-')}</td>
        <td>${escapeHtml(op.diagnosis || '-')}</td>
        <td>${escapeHtml(op.procedure)}</td>
        <td>${escapeHtml(op.surgeon || '-')}</td>
        <td>${escapeHtml(op.anesthesiologist || '-')}</td>
        <td>${escapeHtml(op.anesthetist || '-')}</td>
        <td>${escapeHtml(op.pokja || '-')}</td>
        <td>${escapeHtml(op.priority)}</td>
        <td>${escapeHtml(op.status)}</td>
        <td>${escapeHtml(op.delayReason || '')}</td>
      </tr>`
      )
      .join('');

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <h3>Laporan Bulanan Operasi IBS - ${escapeHtml(hospitalName)} (${escapeHtml(
      formatMonthLongID(reportMonth)
    )})</h3>
        <table border="1">
          <thead>
            <tr>
              <th>No</th><th>Tanggal</th><th>Waktu</th><th>Kamar</th><th>Pasien</th><th>No RM</th>
              <th>Umur</th><th>Ruangan</th><th>Diagnosis</th><th>Tindakan</th><th>Operator</th>
              <th>Dr. Anestesi</th><th>Penata Anestesi</th><th>Pokja/Tim</th><th>Prioritas</th>
              <th>Status</th><th>Ket. Tunda</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
      </html>`;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-ibs-${reportMonth}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan Excel (.xls) berhasil diunduh');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // ============================================================================
  // RENDER MODE TV DISPLAY (INTERNAL STAF & RUANG TUNGGU)
  // ============================================================================
  if (tvMode === 'internal') {
    const isDark = tvDarkTheme;
    const timeStr = clock.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    return (
      <div
        className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${
          isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
        {/* HEADER PAPAN JADWAL */}
        <header
          className={`px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-3">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Logo"
                className="w-11 h-11 rounded-full object-cover border border-slate-200 bg-white"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-base sm:text-xl font-black tracking-tight uppercase">
                  IBS {hospitalName}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Live Real-time
                </span>
              </div>
              <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {hospitalName} · {formatDateLongID(todayISO)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Kotak Jam Digital */}
            <div
              className={`px-4 py-1.5 rounded-xl border text-center ${
                isDark ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-100/90 border-slate-200'
              }`}
            >
              <div
                className={`font-mono text-lg sm:text-xl font-black leading-none tracking-wider ${
                  isDark ? 'text-teal-400' : 'text-teal-600'
                }`}
              >
                {timeStr}
              </div>
              <div
                className={`text-[9px] font-bold uppercase tracking-wider mt-1 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                WAKTU SERVER / LOKAL
              </div>
            </div>

            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-teal-300'
                  : 'bg-teal-50 border-teal-200 text-teal-800'
              }`}
            >
              <Users className="w-4 h-4" /> Mode Staf IBS
            </span>

            <button
              onClick={() => setTvDarkTheme((v) => !v)}
              title="Ubah Mode Gelap / Terang"
              className={`p-2.5 rounded-xl border transition ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-indigo-600 hover:bg-slate-100'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setTvAutoScroll((v) => !v)}
              title="Auto-Scroll Jadwal"
              className={`p-2.5 rounded-xl border transition ${
                tvAutoScroll
                  ? 'bg-teal-600 border-teal-600 text-white'
                  : isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tvAutoScroll ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleFullscreen}
              title="Layar Penuh"
              className={`p-2.5 rounded-xl border transition ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setTvMode(null)}
              title="Tutup Mode TV (ESC)"
              className="p-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white transition shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* TABEL PAPAN JADWAL */}
        <div ref={tvScrollRef} className="flex-1 overflow-auto">
          <table className="w-full border-collapse min-w-[960px]">
            <thead
              className={`sticky top-0 z-10 text-xs uppercase tracking-wider font-extrabold border-b ${
                isDark
                  ? 'bg-slate-900 text-slate-400 border-slate-800'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <tr>
                <th className="py-3.5 px-4 text-center">Kamar OK</th>
                <th className="py-3.5 px-4 text-left">Waktu</th>
                <th className="py-3.5 px-3 text-center">Ronde</th>
                <th className="py-3.5 px-4 text-left">Nama Pasien</th>
                <th className="py-3.5 px-4 text-left">Diagnosis &amp; Tindakan</th>
                <th className="py-3.5 px-4 text-left">Dokter Operator</th>
                <th className="py-3.5 px-4 text-left">Anestesi</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
              {todayOps.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className={`py-16 text-center text-base font-semibold ${
                      isDark ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    Belum ada jadwal operasi aktif untuk hari ini ({formatDateLongID(todayISO)}).
                  </td>
                </tr>
              ) : (
                todayOps.map((op) => {
                  const isOngoing = op.status === 'Berlangsung';
                  const isCito = op.priority === 'Cito';
                  const okBadgeClass = isCito
                    ? 'bg-rose-600 text-white'
                    : isOngoing
                    ? 'bg-emerald-600 text-white'
                    : isDark
                    ? 'bg-slate-800 text-teal-300 border border-slate-700'
                    : 'bg-teal-600 text-white';

                  return (
                    <tr
                      key={op.id}
                      className={
                        isOngoing
                          ? isDark
                            ? 'bg-emerald-950/35'
                            : 'bg-emerald-50/70'
                          : isDark
                          ? 'bg-slate-950 hover:bg-slate-900/60'
                          : 'bg-white hover:bg-slate-50'
                      }
                    >
                      {/* KAMAR OK */}
                      <td className="py-4 px-4 text-center align-middle">
                        <span
                          className={`inline-block px-3.5 py-1.5 rounded-lg font-mono font-black text-sm tracking-wide shadow-sm ${okBadgeClass}`}
                        >
                          {formatRoomRoman(op.room)}
                        </span>
                      </td>

                      {/* WAKTU */}
                      <td className="py-4 px-4 align-middle font-mono whitespace-nowrap">
                        {op.tentativeTime ? (
                          <div
                            className={`text-sm font-black ${
                              isDark ? 'text-amber-300' : 'text-amber-700'
                            }`}
                          >
                            Tentatif
                          </div>
                        ) : (
                          <>
                            <div
                              className={`text-base font-black leading-tight ${
                                isDark ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {op.startTime}
                            </div>
                            <div
                              className={`text-xs mt-0.5 ${
                                isDark ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              est. {op.endTime}
                            </div>
                          </>
                        )}
                      </td>

                      {/* RONDE */}
                      <td className="py-4 px-3 text-center align-middle">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md font-mono text-xs font-extrabold border ${
                            isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-200'
                              : 'bg-slate-100 border-slate-200 text-slate-700'
                          }`}
                        >
                          R-{op.rondeNum}
                        </span>
                      </td>

                      {/* NAMA PASIEN */}
                      <td className="py-4 px-4 align-middle">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-base font-black ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}
                          >
                            {op.patientName}
                          </span>
                          {isCito && (
                            <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
                              CITO
                            </span>
                          )}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {[
                            op.rm,
                            op.age ? `${op.age} th (${op.gender || '-'})` : null,
                            op.originUnit,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </td>

                      {/* DIAGNOSIS & TINDAKAN */}
                      <td className="py-4 px-4 align-middle">
                        <div
                          className={`text-sm font-extrabold ${
                            isDark ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          {op.procedure}
                        </div>
                        {op.diagnosis && (
                          <div
                            className={`text-xs mt-0.5 ${
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            Dx: {op.diagnosis}
                          </div>
                        )}
                        {(op.equipment || []).length > 0 && (
                          <div
                            className={`text-xs font-bold mt-1 ${
                              isDark ? 'text-amber-400' : 'text-amber-600'
                            }`}
                          >
                            ★ {op.equipment.join(', ')}
                          </div>
                        )}
                      </td>

                      {/* DOKTER OPERATOR */}
                      <td className="py-4 px-4 align-middle">
                        <div
                          className={`text-sm font-bold ${
                            isDark ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          {op.surgeon || '-'}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          Tim: {op.pokja || '-'}
                        </div>
                      </td>

                      {/* ANESTESI */}
                      <td className="py-4 px-4 align-middle">
                        <div
                          className={`text-sm font-bold ${
                            isDark ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          {op.anesthesiologist || '-'}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {[op.anesthesiaType, op.anesthetist ? `Penata: ${op.anesthetist}` : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="py-4 px-4 text-center align-middle">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusBadgeClass(
                            op.status
                          )}`}
                        >
                          {op.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER INFO TIM CITO & DINAS SORE */}
        <footer
          className={`px-4 sm:px-6 py-2.5 border-t text-xs flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-slate-400'
              : 'bg-slate-100 border-slate-200 text-slate-600'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <strong className={isDark ? 'text-teal-300' : 'text-teal-700'}>
                Dinas Sore (14:00–21:00):
              </strong>{' '}
              {todayTeamConfig.eveningDutyNurse || '-'}
            </span>
            <span>
              <strong className={isDark ? 'text-rose-400' : 'text-rose-700'}>
                Tim On Call Cito:
              </strong>{' '}
              {[
                todayTeamConfig.onCall?.nurse1,
                todayTeamConfig.onCall?.nurse2,
                todayTeamConfig.onCall?.nurse3,
              ]
                .filter(Boolean)
                .join(', ') || '-'}{' '}
              | Penata: {todayTeamConfig.onCall?.anesthetist || '-'}
            </span>
          </div>
          <div className="font-semibold">
            Tekan ESC untuk kembali ke panel kontrol · INSTALASI BEDAH SENTRAL (IBS)
          </div>
        </footer>
      </div>
    );
  }

  if (tvMode === 'waiting') {
    const timeStr = clock.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 text-white flex flex-col overflow-hidden">
        <header className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Logo"
                className="w-12 h-12 rounded-full object-cover bg-white"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-teal-600 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                INFORMASI STATUS OPERASI KELUARGA PASIEN
              </h1>
              <p className="text-sm text-teal-300 font-medium">
                {hospitalName} · {formatDateLongID(todayISO)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 font-mono text-2xl font-black text-teal-400">
              {timeStr}
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Layar Penuh"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setTvMode(null)}
              className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
              title="Tutup (ESC)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <table className="w-full border-collapse bg-slate-800/60 rounded-2xl overflow-hidden">
            <thead>
              <tr className="bg-slate-950/80 text-teal-300 text-sm uppercase tracking-wider">
                <th className="py-4 px-5 text-center">Kamar</th>
                <th className="py-4 px-5 text-left">Estimasi Jam</th>
                <th className="py-4 px-5 text-left">Inisial Pasien</th>
                <th className="py-4 px-5 text-left">Ruangan Asal</th>
                <th className="py-4 px-5 text-center">Status Terkini</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/70">
              {todayOps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400 text-lg">
                    Belum ada jadwal operasi hari ini.
                  </td>
                </tr>
              ) : (
                todayOps.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-800/80">
                    <td className="py-4 px-5 text-center">
                      <span className="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-mono font-black text-base">
                        {formatRoomRoman(op.room)}
                      </span>
                    </td>
                    <td className="py-4 px-5 align-middle font-mono whitespace-nowrap">
                      <div className="text-lg font-black text-white">
                        {op.tentativeTime ? 'Tentatif' : `${op.startTime} – ${op.endTime}`}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-lg font-black text-white">
                      {maskPatientName(op.patientName)}
                    </td>
                    <td className="py-4 px-5 text-base text-slate-300">{op.originUnit || '-'}</td>
                    <td className="py-4 px-5 text-center">
                      <span
                        className={`inline-block px-4 py-1.5 rounded-full text-sm font-black border ${getStatusBadgeClass(
                          op.status
                        )}`}
                      >
                        {op.status === 'Selesai' ? 'Selesai / Ruang Pemulihan (PACU)' : op.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="px-6 py-3 bg-slate-950 border-t border-slate-800 text-center text-sm text-slate-300">
          Mohon keluarga pasien tetap berada di ruang tunggu. Petugas IBS akan memanggil apabila
          operasi telah selesai.
        </footer>
      </div>
    );
  }

  // ============================================================================
  // RENDER HALAMAN LOGIN
  // ============================================================================
  if (!session) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex flex-col items-center px-4 py-6 overflow-y-auto">
        <div className="w-full max-w-md my-auto">
          <div className="text-center mb-5">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Logo RSUD"
                className="w-16 h-16 mx-auto rounded-2xl object-cover bg-white p-1 shadow-lg mb-3"
              />
            ) : (
              <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-500 text-white flex items-center justify-center shadow-lg mb-3">
                <ShieldCheck className="w-9 h-9" />
              </div>
            )}
            <h1 className="text-2xl font-black text-white tracking-tight">SIAP-OK</h1>
            <p className="text-xs text-teal-200 font-semibold uppercase tracking-wider mt-0.5">
              Sistem Informasi Antrean &amp; Penjadwalan Kamar Operasi
            </p>
            <p className="text-xs text-slate-300 mt-1">{hospitalName}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-bold">
              <span
                className={`w-2 h-2 rounded-full ${
                  cloudReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className={cloudReady ? 'text-emerald-300' : 'text-amber-200'}>
                {cloudReady ? 'Live Sync' : cloudError || 'Mode Lokal'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => {
                  setLoginTab('admin');
                  setLoginError('');
                }}
                className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
                  loginTab === 'admin'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Admin OK / IBS
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginTab('room');
                  setLoginError('');
                }}
                className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
                  loginTab === 'room'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Ruangan / Poli
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {loginTab === 'room' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Pilih Ruangan / Poliklinik
                  </label>
                  <select
                    value={loginRoomId}
                    onChange={(e) => setLoginRoomId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-base sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {roomAccounts.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Masukkan PIN {loginTab === 'admin' ? 'Admin OK' : 'Ruangan'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    enterKeyHint="go"
                    value={loginPin}
                    onChange={(e) => setLoginPin(e.target.value)}
                    placeholder="••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-base font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                {loginTab === 'admin' && (
                  <p className="text-[11px] text-slate-400 mt-1">PIN standar awal: 1234</p>
                )}
              </div>

              {loginError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-extrabold text-sm shadow-md transition"
              >
                Masuk ke Panel {loginTab === 'admin' ? 'Admin OK' : 'Ruangan'}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  setTvMode('internal');
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap transition"
              >
                <Monitor className="w-4 h-4 text-teal-400 shrink-0" /> Display Internal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  setTvMode('waiting');
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold whitespace-nowrap transition"
              >
                <Tv className="w-4 h-4 text-teal-600 shrink-0" /> Ruang Tunggu
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER PORTAL RUANGAN (18 RUANGAN / POLIKLINIK)
  // ============================================================================
  if (session.role === 'room') {
    const myOps = sortOps(operations.filter((o) => o.originUnit === session.roomName));
    return (
      <div className="min-h-screen bg-slate-100 pb-10">
        <style>{`@media screen and (max-width: 767px) { input, select, textarea { font-size: 16px !important; } }`}</style>
        <header className="bg-slate-900 text-white px-4 py-3.5 sticky top-0 z-30 shadow-md">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <div>
              <div className="text-xs text-teal-300 font-bold uppercase">Portal Ruangan SIAP-OK</div>
              <h1 className="text-base sm:text-lg font-black">{session.roomName}</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-[11px] font-bold">
                <span
                  className={`w-2 h-2 rounded-full ${
                    cloudReady ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {cloudReady ? 'Live Sync' : 'Lokal'}
              </span>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto p-4 space-y-6">
          {/* Form Pendaftaran Operasi Baru */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-base font-black text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-teal-600" /> Daftarkan Pasien Operasi Baru
            </h2>
            <form onSubmit={handleSaveOperation} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nama Pasien *</label>
                <input
                  type="text"
                  value={opForm.patientName}
                  onChange={(e) => setOpForm({ ...opForm, patientName: e.target.value })}
                  placeholder="Contoh: Tn. Ahmad"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-600 mb-1">No. RM</label>
                  <input
                    type="text"
                    value={opForm.rm}
                    onChange={(e) => setOpForm({ ...opForm, rm: e.target.value })}
                    placeholder="RM-..."
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Umur</label>
                  <input
                    type="text"
                    value={opForm.age}
                    onChange={(e) => setOpForm({ ...opForm, age: e.target.value })}
                    placeholder="Th"
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">JK</label>
                  <select
                    value={opForm.gender}
                    onChange={(e) => setOpForm({ ...opForm, gender: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="L">L</option>
                    <option value="P">P</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tanggal Rencana</label>
                <input
                  type="date"
                  value={opForm.date}
                  onChange={(e) => setOpForm({ ...opForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Prioritas</label>
                <select
                  value={opForm.priority}
                  onChange={(e) => setOpForm({ ...opForm, priority: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                >
                  <option value="Elektif">Elektif (Terencana)</option>
                  <option value="Cito">Cito (Emergensi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Diagnosis</label>
                <input
                  type="text"
                  value={opForm.diagnosis}
                  onChange={(e) => setOpForm({ ...opForm, diagnosis: e.target.value })}
                  placeholder="Diagnosis pra-operasi"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Rencana Tindakan *
                </label>
                <input
                  type="text"
                  value={opForm.procedure}
                  onChange={(e) => setOpForm({ ...opForm, procedure: e.target.value })}
                  placeholder="Nama tindakan operasi"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dokter Operator</label>
                <select
                  value={opForm.surgeon}
                  onChange={(e) => setOpForm({ ...opForm, surgeon: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="">-- Pilih Dokter --</option>
                  {masterData.surgeons.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Catatan Tambahan</label>
                <input
                  type="text"
                  value={opForm.notes}
                  onChange={(e) => setOpForm({ ...opForm, notes: e.target.value })}
                  placeholder="Alat khusus / darah / kondisi pasien"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-sm transition"
                >
                  Kirim Pendaftaran ke Admin IBS
                </button>
              </div>
            </form>
          </section>

          {/* Daftar Status Pasien Ruangan */}
          <section className="space-y-3">
            <h2 className="text-sm font-black text-slate-700 uppercase tracking-wider">
              Daftar Pendaftaran {session.roomName} ({myOps.length})
            </h2>
            {myOps.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-400 border border-slate-200">
                Belum ada pendaftaran operasi dari {session.roomName}.
              </div>
            ) : (
              myOps.map((op) => (
                <div
                  key={op.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-900">{op.patientName}</span>
                      {op.priority === 'Cito' && (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                          CITO
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                          op.status
                        )}`}
                      >
                        {op.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1 font-semibold">{op.procedure}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {formatDateShortID(op.date)} ·{' '}
                      {op.room ? `${formatRoomRoman(op.room)}` : 'Belum diplot kamar'} ·{' '}
                      {op.tentativeTime ? 'Jam Tentatif' : `${op.startTime}–${op.endTime}`}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PREOP_ITEMS.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => handleTogglePreOp(op, item.key)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                          op.preOp?.[item.key]
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        {op.preOp?.[item.key] ? '✓ ' : ''}
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </main>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-xl">
            {toast.msg}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // RENDER PANEL UTAMA ADMIN OK / IBS
  // ============================================================================
  const navItems = [
    { id: 'beranda', label: 'Beranda', icon: Home, badge: pendingAccOps.length },
    { id: 'jadwal', label: 'Jadwal', icon: Calendar, badge: 0 },
    { id: 'tambah', label: 'Tambah', icon: Plus, badge: 0 },
    { id: 'tim', label: 'Tim & Master', icon: Users, badge: 0 },
    { id: 'laporan', label: 'Laporan', icon: FileText, badge: 0 },
  ];

  // Helper pratinjau personel Tim/Pokja di Form Tambah/Edit
  const formDateTeamConfig = teamConfigs[opForm.date] || createDefaultTeamConfig();
  const formLeavesSet = new Set((formDateTeamConfig.leaves || []).map((l) => l.name));

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-24 md:pb-10">
      <style>{`@media screen and (max-width: 767px) { input, select, textarea { font-size: 16px !important; } }`}</style>
      {/* TOP BAR ADMIN */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Logo"
                className="w-9 h-9 rounded-xl object-cover bg-white p-0.5 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm sm:text-base tracking-tight">SIAP-OK</span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-extrabold">
                  Admin OK
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cloudReady
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cloudReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  {cloudReady ? 'Live Sync' : 'Lokal'}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">{hospitalName}</div>
            </div>
          </div>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => {
                    if (nav.id === 'tambah') handleOpenNewForm('OK 1');
                    else setActiveTab(nav.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{nav.label}</span>
                  {nav.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black leading-none">
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Aksi Cepat Kanan */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              title="Notifikasi Pendaftaran Baru"
            >
              <Bell className="w-4 h-4" />
              {pendingAccOps.length > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black leading-none">
                  {pendingAccOps.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setTvMode('internal')}
              className="p-2 rounded-xl bg-slate-800 hover:bg-teal-600 text-amber-300 hover:text-white transition"
              title="Mode TV Ruang Staf (Internal)"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTvMode('waiting')}
              className="p-2 rounded-xl bg-slate-800 hover:bg-teal-600 text-sky-300 hover:text-white transition"
              title="Mode TV Ruang Tunggu Keluarga"
            >
              <Tv className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setActiveTab('tim');
                setTimSubTab('master');
                setMasterSection('accounts');
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Pengaturan Master & PIN"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-600 text-rose-300 hover:text-white transition"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* DROPDOWN NOTIFIKASI */}
      {notifOpen && (
        <div className="fixed right-3 top-16 z-40 w-80 max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 print:hidden">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-black uppercase text-slate-700">
              Pendaftaran Menunggu ACC ({pendingAccOps.length})
            </h3>
            <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>
          {pendingAccOps.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Semua pendaftaran sudah di-ACC.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {pendingAccOps.map((op) => (
                <div
                  key={op.id}
                  className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {op.patientName}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {op.originUnit} · {op.procedure}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      handleStartEditOperation({ ...op, status: 'Terjadwal' });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-teal-600 text-white text-[11px] font-bold shrink-0"
                  >
                    ACC &amp; Plot
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KONTEN UTAMA */}
      <main className="max-w-7xl mx-auto p-3 sm:p-6 print:hidden">
        {/* ================================================================ */}
        {/* TAB 1: BERANDA (PUSAT KENDALI OK I–VII & PACU) */}
        {/* ================================================================ */}
        {activeTab === 'beranda' && (
          <div className="space-y-5">
            {/* Baris Tanggal & Ringkasan */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-lg font-black text-slate-900">Pusat Kendali Kamar Operasi</h2>
                <p className="text-xs text-slate-500 font-medium">
                  {formatDateLongID(selectedDate)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDate(shiftDateISO(selectedDate, -1))}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <button
                  onClick={() => setSelectedDate(shiftDateISO(selectedDate, 1))}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                {selectedDate !== todayISO && (
                  <button
                    onClick={() => setSelectedDate(todayISO)}
                    className="px-3 py-2 rounded-xl bg-teal-50 text-teal-700 text-xs font-extrabold"
                  >
                    Hari Ini
                  </button>
                )}
              </div>
            </div>

            {/* 4 Kartu Statistik */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Jadwal Tanggal Ini</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {dayOps.filter((o) => o.status !== 'Menunggu ACC').length}
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm">
                <div className="text-[11px] font-bold text-emerald-700 uppercase">Sedang Berlangsung</div>
                <div className="text-2xl font-black text-emerald-700 mt-1">
                  {dayOps.filter((o) => o.status === 'Berlangsung').length}
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm">
                <div className="text-[11px] font-bold text-rose-700 uppercase">Menunggu ACC</div>
                <div className="text-2xl font-black text-rose-600 mt-1">{pendingAccOps.length}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm">
                <div className="text-[11px] font-bold text-amber-700 uppercase">Kasus CITO</div>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {dayOps.filter((o) => o.priority === 'Cito').length}
                </div>
              </div>
            </div>

            {/* Banner Pendaftaran Menunggu ACC */}
            {pendingAccOps.length > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-rose-800 font-black text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  Antrean Pendaftaran Baru dari Ruangan ({pendingAccOps.length})
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pendingAccOps.map((op) => (
                    <div
                      key={op.id}
                      className="bg-white rounded-xl p-3 border border-rose-100 flex items-center justify-between gap-2 shadow-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-sm text-slate-900 truncate">
                            {op.patientName}
                          </span>
                          {op.priority === 'Cito' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black">
                              CITO
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {op.procedure} · {op.originUnit}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {formatDateShortID(op.date)} · {op.surgeon || 'Operator belum diisi'}
                        </div>
                      </div>
                      <button
                        onClick={() => handleStartEditOperation({ ...op, status: 'Terjadwal' })}
                        className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shrink-0"
                      >
                        ACC &amp; Plot
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grid Kartu OK I – OK VII + PACU */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {computedRooms.map((item) => {
                const { room, roman, isMaintenance, anesthetist, allOps, featuredOp, queueOps, hasCito } =
                  item;
                return (
                  <div
                    key={room}
                    className={`bg-white rounded-2xl border p-4 shadow-sm flex flex-col justify-between transition ${
                      isMaintenance
                        ? 'border-amber-300 bg-amber-50/40'
                        : hasCito
                        ? 'border-rose-300 ring-1 ring-rose-100'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Header Kartu Kamar */}
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono font-black text-sm text-slate-800 border border-slate-200">
                            {roman}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-slate-500">
                              {allOps.length} Jadwal
                            </div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                              Penata: {anesthetist}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                              isMaintenance
                                ? 'bg-amber-100 text-amber-800'
                                : featuredOp
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isMaintenance
                                  ? 'bg-amber-500'
                                  : featuredOp
                                  ? 'bg-emerald-500'
                                  : 'bg-slate-400'
                              }`}
                            />
                            {isMaintenance ? 'Perawatan' : featuredOp ? 'Aktif' : 'Tersedia'}
                          </span>
                          <button
                            onClick={() => handleToggleMaintenance(room)}
                            title={isMaintenance ? 'Matikan Mode Perawatan' : 'Aktifkan Mode Perawatan'}
                            className={`p-1.5 rounded-lg border transition ${
                              isMaintenance
                                ? 'bg-amber-500 border-amber-500 text-white'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
                            }`}
                          >
                            <Wrench className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenNewForm(room)}
                            title={`Tambah jadwal di ${roman}`}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-600 text-slate-600 hover:text-white transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Isi Operasi Aktif / Berikutnya */}
                      {isMaintenance ? (
                        <div className="py-8 text-center">
                          <Wrench className="w-7 h-7 text-amber-500 mx-auto mb-2" />
                          <div className="text-sm font-extrabold text-amber-800">
                            Kamar Dalam Mode Perawatan / Sterilisasi
                          </div>
                          <p className="text-xs text-amber-700/80 mt-1">
                            Klik ikon kunci inggris di kanan atas untuk mengaktifkan kembali.
                          </p>
                        </div>
                      ) : featuredOp ? (
                        <div className="pt-3 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div
                              onClick={() => setSelectedOpId(featuredOp.id)}
                              className="cursor-pointer min-w-0"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-500">
                                  Ronde {featuredOp.rondeNum}
                                </span>
                                {featuredOp.priority === 'Cito' && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                                    CITO
                                  </span>
                                )}
                              </div>
                              <div className="text-base font-black text-slate-900 mt-0.5 truncate hover:text-teal-700">
                                {featuredOp.patientName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {[
                                  featuredOp.rm,
                                  featuredOp.age
                                    ? `${featuredOp.age} th (${featuredOp.gender || '-'})`
                                    : null,
                                  featuredOp.originUnit,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                            </div>

                            <div className="text-right font-mono shrink-0">
                              {featuredOp.tentativeTime ? (
                                <div className="text-xs font-black text-amber-700">Tentatif</div>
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

                          {/* Kotak Tindakan */}
                          <div
                            onClick={() => setSelectedOpId(featuredOp.id)}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-teal-200 transition"
                          >
                            <div className="text-sm font-bold text-slate-800">
                              {featuredOp.procedure}
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-1 text-xs text-slate-500">
                              <span className="truncate">Op: {featuredOp.surgeon || '-'}</span>
                              <span className="font-bold text-teal-700 shrink-0">
                                {featuredOp.pokja || '-'}
                              </span>
                            </div>
                          </div>

                          {/* Dropdown Ubah Status Cepat */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-500">Status:</span>
                            <select
                              value={featuredOp.status}
                              onChange={(e) => handleQuickStatusChange(featuredOp, e.target.value)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer focus:outline-none ${getStatusBadgeClass(
                                featuredOp.status
                              )}`}
                            >
                              {STATUS_OPTIONS.filter((s) => s !== 'Menunggu ACC').map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Antrean Ronde Berikutnya */}
                          {queueOps.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 space-y-1.5">
                              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                Antrean Ronde Berikutnya ({queueOps.length})
                              </div>
                              {queueOps.map((q) => (
                                <div
                                  key={q.id}
                                  onClick={() => setSelectedOpId(q.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 flex items-center justify-between gap-2 cursor-pointer transition"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs font-bold text-slate-700 truncate">
                                      R-{q.rondeNum}: {q.patientName}
                                    </span>
                                    {q.priority === 'Cito' && (
                                      <span className="px-1 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black shrink-0 leading-none">
                                        CITO
                                      </span>
                                    )}
                                    {q.status === 'Ditunda' && (
                                      <span className="px-1 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black shrink-0 leading-none">
                                        Ditunda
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
                      ) : (
                        <div className="py-8 text-center">
                          <p className="text-xs text-slate-400 font-medium">
                            Belum ada jadwal aktif di {roman}
                          </p>
                          <button
                            onClick={() => handleOpenNewForm(room)}
                            className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold hover:bg-teal-100"
                          >
                            <Plus className="w-3.5 h-3.5" /> Tambah Jadwal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* KARTU PACU (RUANG PEMULIHAN) */}
              <div className="bg-white rounded-2xl border border-indigo-200 p-4 shadow-sm flex flex-col">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono font-black text-sm">
                      PACU
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-700">Ruang Pemulihan</div>
                      <div className="text-[11px] text-slate-400">
                        Penata: {currentTeamConfig.anesthetistsByRoom?.PACU || '-'}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold">
                    {pacuOps.length} Selesai
                  </span>
                </div>
                <div className="pt-3 space-y-2 flex-1">
                  {pacuOps.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      Belum ada pasien selesai operasi pada tanggal ini.
                    </div>
                  ) : (
                    pacuOps.map((op) => (
                      <div
                        key={op.id}
                        onClick={() => setSelectedOpId(op.id)}
                        className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-100 cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-900 truncate">
                            {op.patientName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {formatRoomRoman(op.room)} · {op.procedure}
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: JADWAL OPERASI (HARIAN / MINGGUAN / BULANAN) */}
        {/* ================================================================ */}
        {activeTab === 'jadwal' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                {[
                  { id: 'daily', label: 'Harian' },
                  { id: 'weekly', label: 'Mingguan' },
                  { id: 'monthly', label: 'Bulanan' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setScheduleView(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                      scheduleView === m.id
                        ? 'bg-white text-teal-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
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
                      scheduleView === 'monthly'
                        ? shiftMonthISO(selectedDate, -1)
                        : scheduleView === 'weekly'
                        ? shiftDateISO(selectedDate, -7)
                        : shiftDateISO(selectedDate, -1)
                    )
                  }
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs sm:text-sm font-black text-slate-800 px-2">
                  {scheduleView === 'monthly'
                    ? formatMonthLongID(selectedDate.slice(0, 7))
                    : formatDateLongID(selectedDate)}
                </span>
                <button
                  onClick={() =>
                    setSelectedDate(
                      scheduleView === 'monthly'
                        ? shiftMonthISO(selectedDate, 1)
                        : scheduleView === 'weekly'
                        ? shiftDateISO(selectedDate, 7)
                        : shiftDateISO(selectedDate, 1)
                    )
                  }
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin WA
                </button>
                <button
                  onClick={() => setPrintModal('daily')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak Jadwal
                </button>
              </div>
            </div>

            {/* MODE HARIAN */}
            {scheduleView === 'daily' && (
              <>
                <div className="bg-white rounded-2xl border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari pasien, RM, tindakan..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <select
                    value={filterRoom}
                    onChange={(e) => setFilterRoom(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="ALL">Semua Kamar OK</option>
                    {ROOMS.map((r) => (
                      <option key={r} value={r}>
                        {formatRoomRoman(r)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="ALL">Semua Status</option>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="ALL">Semua Prioritas</option>
                    <option value="Elektif">Elektif</option>
                    <option value="Cito">Cito</option>
                  </select>
                </div>

                <div className="space-y-2.5">
                  {filteredDayOps.length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-400 border border-slate-200">
                      Tidak ada jadwal operasi pada tanggal / filter ini.
                    </div>
                  ) : (
                    filteredDayOps.map((op) => {
                      const conflicts = conflictMap[op.id] || [];
                      return (
                        <div
                          key={op.id}
                          onClick={() => setSelectedOpId(op.id)}
                          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-teal-300 shadow-sm cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-mono text-xs font-black">
                                {formatRoomRoman(op.room)}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-700">
                                {op.tentativeTime ? 'Tentatif' : `${op.startTime}–${op.endTime}`}
                              </span>
                              {op.priority === 'Cito' && (
                                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                                  CITO
                                </span>
                              )}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                                  op.status
                                )}`}
                              >
                                {op.status}
                              </span>
                            </div>
                            <div className="text-base font-black text-slate-900">
                              {op.patientName}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                ({op.rm || '-'} · {op.originUnit || '-'})
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-slate-700">
                              {op.procedure} — Op: {op.surgeon || '-'} · Tim: {op.pokja || '-'}
                            </div>
                            {conflicts.length > 0 && (
                              <div className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" /> {conflicts[0]}
                              </div>
                            )}
                          </div>

                          <div
                            className="flex items-center gap-1.5 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => handleStartEditOperation(op)}
                              className="p-2 rounded-xl bg-slate-100 hover:bg-teal-100 text-slate-700"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTargetOp(op)}
                              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {/* MODE MINGGUAN */}
            {scheduleView === 'weekly' && (
              <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
                {getWeekDates(selectedDate).map((iso) => {
                  const list = sortOps(operations.filter((o) => o.date === iso));
                  const isSelected = iso === selectedDate;
                  return (
                    <div
                      key={iso}
                      onClick={() => {
                        setSelectedDate(iso);
                        setScheduleView('daily');
                      }}
                      className={`bg-white rounded-2xl p-3 border cursor-pointer transition min-h-[150px] ${
                        isSelected ? 'border-teal-500 ring-2 ring-teal-100' : 'border-slate-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-slate-400 uppercase">
                        {(() => {
                          const [wy, wm, wd] = iso.split('-').map(Number);
                          return new Date(wy, wm - 1, wd).toLocaleDateString('id-ID', {
                            weekday: 'short',
                          });
                        })()}
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-black text-slate-900">{iso.slice(8)}</span>
                        <span className="text-[10px] font-extrabold text-teal-700">
                          {list.length} op
                        </span>
                      </div>
                      <div className="space-y-1">
                        {list.slice(0, 4).map((op) => (
                          <div
                            key={op.id}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold truncate ${
                              op.priority === 'Cito'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {formatRoomRoman(op.room)} · {op.patientName}
                          </div>
                        ))}
                        {list.length > 4 && (
                          <div className="text-[10px] text-slate-400 font-bold">
                            +{list.length - 4} lainnya
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* MODE BULANAN */}
            {scheduleView === 'monthly' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-extrabold text-slate-400 uppercase mb-2">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {getMonthGridDates(selectedDate).map((iso, idx) => {
                    if (!iso) return <div key={`empty-${idx}`} />;
                    const list = operations.filter((o) => o.date === iso);
                    const count = list.length;
                    const citoCount = list.filter((o) => o.priority === 'Cito').length;
                    return (
                      <div
                        key={iso}
                        onClick={() => {
                          setSelectedDate(iso);
                          setScheduleView('daily');
                        }}
                        className={`p-2 rounded-xl border min-h-[72px] cursor-pointer hover:border-teal-400 transition ${
                          iso === todayISO
                            ? 'bg-teal-50/60 border-teal-400'
                            : 'bg-slate-50/40 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-black text-slate-800 mb-1">
                          {Number(iso.slice(8))}
                        </div>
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
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: FORM TAMBAH / EDIT JADWAL OPERASI */}
        {/* ================================================================ */}
        {activeTab === 'tambah' && (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900">
                {opForm.id ? 'Edit / ACC Jadwal Operasi' : 'Tambah Jadwal Operasi Baru'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOpForm(emptyForm);
                  setActiveTab('beranda');
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Batal
              </button>
            </div>

            {formConflicts.length > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1">
                <div className="font-black flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Peringatan Bentrok Jadwal:
                </div>
                {formConflicts.map((w, i) => (
                  <div key={i}>• {w}</div>
                ))}
              </div>
            )}

            <form onSubmit={handleSaveOperation} className="space-y-5">
              {/* Identitas Pasien */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Nama Pasien *
                  </label>
                  <input
                    type="text"
                    value={opForm.patientName}
                    onChange={(e) => setOpForm({ ...opForm, patientName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">No. RM</label>
                    <input
                      type="text"
                      value={opForm.rm}
                      onChange={(e) => setOpForm({ ...opForm, rm: e.target.value })}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Umur</label>
                    <input
                      type="text"
                      value={opForm.age}
                      onChange={(e) => setOpForm({ ...opForm, age: e.target.value })}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">JK</label>
                    <select
                      value={opForm.gender}
                      onChange={(e) => setOpForm({ ...opForm, gender: e.target.value })}
                      className="w-full px-2 py-2.5 rounded-xl border border-slate-200 text-sm"
                    >
                      <option value="L">L</option>
                      <option value="P">P</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Jadwal & Kamar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={opForm.date}
                    onChange={(e) => setOpForm({ ...opForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kamar OK</label>
                  <select
                    value={opForm.room}
                    onChange={(e) => {
                      const nextRoom = e.target.value;
                      const mapped =
                        (teamConfigs[opForm.date] || createDefaultTeamConfig())
                          .anesthetistsByRoom?.[nextRoom] || opForm.anesthetist;
                      setOpForm({ ...opForm, room: nextRoom, anesthetist: mapped });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  >
                    {ROOMS.map((r) => (
                      <option key={r} value={r}>
                        {formatRoomRoman(r)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Ruangan Asal</label>
                  <select
                    value={opForm.originUnit}
                    onChange={(e) => setOpForm({ ...opForm, originUnit: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {roomAccounts.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Jam & Prioritas */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    disabled={opForm.tentativeTime}
                    value={opForm.startTime}
                    onChange={(e) => setOpForm({ ...opForm, startTime: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Est. Selesai</label>
                  <input
                    type="time"
                    disabled={opForm.tentativeTime}
                    value={opForm.endTime}
                    onChange={(e) => setOpForm({ ...opForm, endTime: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-100"
                  />
                </div>
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={opForm.tentativeTime}
                    onChange={(e) => setOpForm({ ...opForm, tentativeTime: e.target.checked })}
                  />
                  Jam Tentatif
                </label>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Prioritas</label>
                  <select
                    value={opForm.priority}
                    onChange={(e) => setOpForm({ ...opForm, priority: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  >
                    <option value="Elektif">Elektif</option>
                    <option value="Cito">Cito (Emergensi)</option>
                  </select>
                </div>
              </div>

              {/* Klinis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Diagnosis</label>
                  <input
                    type="text"
                    value={opForm.diagnosis}
                    onChange={(e) => setOpForm({ ...opForm, diagnosis: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tindakan Operasi *
                  </label>
                  <input
                    type="text"
                    value={opForm.procedure}
                    onChange={(e) => setOpForm({ ...opForm, procedure: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Tim Medis & Pokja / Tim Cito */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Dokter Operator
                  </label>
                  <select
                    value={opForm.surgeon}
                    onChange={(e) => setOpForm({ ...opForm, surgeon: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Pilih Dokter --</option>
                    {masterData.surgeons.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Dokter Anestesi
                  </label>
                  <select
                    value={opForm.anesthesiologist}
                    onChange={(e) => setOpForm({ ...opForm, anesthesiologist: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Pilih Dokter Anestesi --</option>
                    {masterData.anesthesiologists.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jenis Anestesi
                  </label>
                  <select
                    value={opForm.anesthesiaType}
                    onChange={(e) => setOpForm({ ...opForm, anesthesiaType: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {ANESTHESIA_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Penata Anestesi
                  </label>
                  <select
                    value={opForm.anesthetist}
                    onChange={(e) => setOpForm({ ...opForm, anesthetist: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">-- Pilih Penata Anestesi --</option>
                    {masterData.anesthetists.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Pokja / Tim Bertugas
                  </label>
                  <select
                    value={opForm.pokja}
                    onChange={(e) => setOpForm({ ...opForm, pokja: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  >
                    <option value="">-- Pilih Pokja / Tim --</option>
                    {POKJA_LIST.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                    <option value="Tim Cito">Tim Cito (On Call / Luar Jam Kerja)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select
                    value={opForm.status}
                    onChange={(e) => setOpForm({ ...opForm, status: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pratinjau Personel Pokja / Tim Cito */}
              {opForm.pokja && (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-xs space-y-1">
                  <div className="font-extrabold text-teal-900">
                    Susunan Personel {opForm.pokja} ({formatDateShortID(opForm.date)}):
                  </div>
                  {opForm.pokja === 'Tim Cito' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-700">
                      <div>Dr. Bedah: {formDateTeamConfig.onCall?.surgeon || '-'}</div>
                      <div>Dr. Anestesi: {formDateTeamConfig.onCall?.anesthesiologist || '-'}</div>
                      <div>Penata: {formDateTeamConfig.onCall?.anesthetist || '-'}</div>
                      <div>
                        Perawat:{' '}
                        {[
                          formDateTeamConfig.onCall?.nurse1,
                          formDateTeamConfig.onCall?.nurse2,
                          formDateTeamConfig.onCall?.nurse3,
                        ]
                          .filter(Boolean)
                          .map((n, i) => (
                            <span
                              key={i}
                              className={formLeavesSet.has(n) ? 'text-rose-600 font-bold' : ''}
                            >
                              {i > 0 ? ', ' : ''}
                              {n}
                              {formLeavesSet.has(n) ? ' (IJIN)' : ''}
                            </span>
                          ))}
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const pk = formDateTeamConfig.pokjas?.[opForm.pokja] || {};
                      const roles = [
                        ['Asisten 1', pk.asisten1],
                        ['Asisten 2', pk.asisten2],
                        ['Scrub Nurse', pk.scrub],
                        ['Sirkuler 1', pk.sirkuler1],
                        ['Sirkuler 2', pk.sirkuler2],
                      ];
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-700">
                          {roles.map(([lbl, nm]) => (
                            <div key={lbl}>
                              {lbl}:{' '}
                              <span
                                className={
                                  nm && formLeavesSet.has(nm) ? 'text-rose-600 font-bold' : 'font-semibold'
                                }
                              >
                                {nm || '-'}
                                {nm && formLeavesSet.has(nm) ? ' (LIBUR/IJIN)' : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {/* Alat Khusus */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Alat / Instrumen Khusus
                </label>
                <div className="flex flex-wrap gap-2">
                  {masterData.equipment.map((eq) => {
                    const checked = (opForm.equipment || []).includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() =>
                          setOpForm({
                            ...opForm,
                            equipment: checked
                              ? opForm.equipment.filter((x) => x !== eq)
                              : [...(opForm.equipment || []), eq],
                          })
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                          checked
                            ? 'bg-amber-100 border-amber-400 text-amber-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {checked ? '★ ' : '+ '}
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Checklist Pre-Op */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Checklist Persiapan Pre-Op
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PREOP_ITEMS.map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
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
                      />
                      <span className="text-xs font-bold text-slate-700">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Catatan Khusus</label>
                <textarea
                  rows={2}
                  value={opForm.notes}
                  onChange={(e) => setOpForm({ ...opForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  placeholder="Catatan persiapan darah, implan, dll."
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-md transition"
              >
                {opForm.id ? 'Simpan Perubahan Jadwal' : 'Simpan Jadwal Operasi'}
              </button>
            </form>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: TIM & MASTER (POKJA, PENATA ANESTESI, MASTER DATA & PIN) */}
        {/* ================================================================ */}
        {activeTab === 'tim' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'pokja', label: 'Tim Perawat & Pokja' },
                  { id: 'penata', label: 'Penata Anestesi' },
                  { id: 'master', label: 'Master Data & PIN' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTimSubTab(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                      timSubTab === t.id
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {timSubTab !== 'master' && (
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                  />
                  <button
                    onClick={() => setPrintModal('team')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold shadow-sm"
                  >
                    <Printer className="w-4 h-4" /> Cetak Jadwal Tim &amp; Penata
                  </button>
                </div>
              )}
            </div>

            {/* SUB-TAB 1: TIM PERAWAT & POKJA */}
            {timSubTab === 'pokja' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {POKJA_LIST.map((pkName) => {
                    const pk = currentTeamConfig.pokjas?.[pkName] || {};
                    const fields = [
                      ['asisten1', 'Asisten Bedah 1'],
                      ['asisten2', 'Asisten Bedah 2'],
                      ['scrub', 'Scrub Nurse (Instrumen)'],
                      ['sirkuler1', 'Perawat Sirkuler 1'],
                      ['sirkuler2', 'Perawat Sirkuler 2'],
                      ['cadangan', 'Personel Cadangan'],
                    ];
                    return (
                      <div
                        key={pkName}
                        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5"
                      >
                        <div className="font-black text-sm text-teal-800 border-b border-slate-100 pb-2">
                          {pkName}
                        </div>
                        {fields.map(([key, label]) => (
                          <div key={key}>
                            <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                              {label}
                            </label>
                            <select
                              value={pk[key] || ''}
                              onChange={(e) =>
                                updateTeamConfigForDate((cfg) => ({
                                  ...cfg,
                                  pokjas: {
                                    ...cfg.pokjas,
                                    [pkName]: { ...(cfg.pokjas?.[pkName] || {}), [key]: e.target.value },
                                  },
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                            >
                              <option value="">-- Kosong --</option>
                              {masterData.nurses.map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                            Keterangan / Fasilitas
                          </label>
                          <input
                            type="text"
                            value={pk.fasilitas || ''}
                            onChange={(e) =>
                              updateTeamConfigForDate(
                                (cfg) => ({
                                  ...cfg,
                                  pokjas: {
                                    ...cfg.pokjas,
                                    [pkName]: {
                                      ...(cfg.pokjas?.[pkName] || {}),
                                      fasilitas: e.target.value,
                                    },
                                  },
                                }),
                                false
                              )
                            }
                            onBlur={() => saveSettingsToCloud({ teamConfigs })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tim On Call Cito, Dinas Sore (1 Perawat), & Libur/Ijin */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Tim On Call Cito */}
                  <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-sm space-y-2.5">
                    <h3 className="font-black text-sm text-rose-700">
                      Tim On Call Cito (14:00 – 07:00 WIB)
                    </h3>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                        Dokter Bedah On Call
                      </label>
                      <select
                        value={currentTeamConfig.onCall?.surgeon || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate((cfg) => ({
                            ...cfg,
                            onCall: { ...cfg.onCall, surgeon: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        <option value="">-- Pilih Dokter --</option>
                        {masterData.surgeons.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                        Dokter Anestesi On Call
                      </label>
                      <select
                        value={currentTeamConfig.onCall?.anesthesiologist || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate((cfg) => ({
                            ...cfg,
                            onCall: { ...cfg.onCall, anesthesiologist: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        <option value="">-- Pilih Dr. Anestesi --</option>
                        {masterData.anesthesiologists.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                        Penata Anestesi On Call
                      </label>
                      <select
                        value={currentTeamConfig.onCall?.anesthetist || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate((cfg) => ({
                            ...cfg,
                            onCall: { ...cfg.onCall, anesthetist: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        <option value="">-- Pilih Penata --</option>
                        {masterData.anesthetists.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    {['nurse1', 'nurse2', 'nurse3'].map((k, idx) => (
                      <div key={k}>
                        <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                          Perawat On Call {idx + 1}
                        </label>
                        <select
                          value={currentTeamConfig.onCall?.[k] || ''}
                          onChange={(e) =>
                            updateTeamConfigForDate((cfg) => ({
                              ...cfg,
                              onCall: { ...cfg.onCall, [k]: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                        >
                          <option value="">-- Pilih Perawat --</option>
                          {masterData.nurses.map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-0.5">
                        Kontak / HT IBS
                      </label>
                      <input
                        type="text"
                        value={currentTeamConfig.onCall?.contact || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate(
                            (cfg) => ({
                              ...cfg,
                              onCall: { ...cfg.onCall, contact: e.target.value },
                            }),
                            false
                          )
                        }
                        onBlur={() => saveSettingsToCloud({ teamConfigs })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  {/* Dinas Sore (1 Perawat) */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <h3 className="font-black text-sm text-slate-900">
                      Dinas Sore (1 Perawat · 14:00–21:00 WIB)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Perawat jaga dinas sore untuk kesiapsiagaan ruangan dan penerimaan kasus Cito.
                    </p>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        Perawat Jaga Sore
                      </label>
                      <select
                        value={currentTeamConfig.eveningDutyNurse || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate((cfg) => ({
                            ...cfg,
                            eveningDutyNurse: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      >
                        <option value="">-- Pilih Perawat Jaga Sore --</option>
                        {masterData.nurses.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Tabel Libur / Ijin / Cuti / Lepas Jaga */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <h3 className="font-black text-sm text-slate-900">
                      Tabel Libur / Ijin / Cuti / Pelatihan
                    </h3>
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={leaveRole}
                          onChange={(e) => {
                            setLeaveRole(e.target.value);
                            setLeaveStaff('');
                          }}
                          className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                        >
                          <option value="Perawat">Perawat</option>
                          <option value="Penata Anestesi">Penata Anestesi</option>
                          <option value="Dokter">Dokter</option>
                        </select>
                        <select
                          value={leaveStaff}
                          onChange={(e) => setLeaveStaff(e.target.value)}
                          className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        >
                          <option value="">-- Pilih Petugas --</option>
                          {(leaveRole === 'Perawat'
                            ? masterData.nurses
                            : leaveRole === 'Penata Anestesi'
                            ? masterData.anesthetists
                            : [...masterData.surgeons, ...masterData.anesthesiologists]
                          ).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={leaveCategory}
                          onChange={(e) => setLeaveCategory(e.target.value)}
                          className="flex-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        >
                          {LEAVE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleAddLeave}
                          className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold"
                        >
                          Tambah
                        </button>
                      </div>
                      <input
                        type="text"
                        value={leaveNote}
                        onChange={(e) => setLeaveNote(e.target.value)}
                        placeholder="Keterangan singkat (opsional)"
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>

                    <div className="space-y-1.5 max-h-52 overflow-y-auto">
                      {(currentTeamConfig.leaves || []).length === 0 ? (
                        <div className="text-xs text-slate-400 text-center py-4">
                          Tidak ada petugas libur / ijin pada tanggal ini.
                        </div>
                      ) : (
                        (currentTeamConfig.leaves || []).map((lv) => (
                          <div
                            key={lv.id}
                            className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-rose-900 truncate">
                                {lv.name}
                              </div>
                              <div className="text-[11px] text-rose-700">
                                {lv.category} · {lv.role}
                                {lv.note ? ` (${lv.note})` : ''}
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveLeave(lv.id)}
                              className="p-1.5 text-rose-500 hover:text-rose-700"
                            >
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

            {/* SUB-TAB 2: PENATA ANESTESI */}
            {timSubTab === 'penata' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h3 className="font-black text-base text-slate-900 mb-4">
                  Penugasan Penata Anestesi per Kamar OK &amp; PACU ({formatDateLongID(selectedDate)})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[...ROOMS, 'PACU'].map((rm) => (
                    <div key={rm} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="font-mono font-black text-sm text-teal-800 mb-2">
                        {formatRoomRoman(rm)}
                      </div>
                      <select
                        value={currentTeamConfig.anesthetistsByRoom?.[rm] || ''}
                        onChange={(e) =>
                          updateTeamConfigForDate((cfg) => ({
                            ...cfg,
                            anesthetistsByRoom: {
                              ...(cfg.anesthetistsByRoom || {}),
                              [rm]: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                      >
                        <option value="">-- Pilih Penata --</option>
                        {masterData.anesthetists.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 3: MASTER DATA & PIN */}
            {timSubTab === 'master' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'surgeons', label: `Dokter Operator (${masterData.surgeons.length})` },
                    {
                      id: 'anesthesiologists',
                      label: `Dr. Anestesi (${masterData.anesthesiologists.length})`,
                    },
                    { id: 'nurses', label: `Perawat (${masterData.nurses.length})` },
                    {
                      id: 'anesthetists',
                      label: `Penata Anestesi (${masterData.anesthetists.length})`,
                    },
                    { id: 'equipment', label: `Alat Khusus (${masterData.equipment.length})` },
                    {
                      id: 'accounts',
                      label: `Akun & PIN Ruangan (${roomAccounts.length})`,
                    },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setMasterSection(s.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                        masterSection === s.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {masterSection !== 'accounts' ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMasterItem}
                        onChange={(e) => setNewMasterItem(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddMasterItem()}
                        placeholder="Ketik nama baru lalu klik Tambah..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        onClick={handleAddMasterItem}
                        className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold"
                      >
                        Tambah
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {(masterData[masterSection] || []).map((item) => (
                        <div
                          key={item}
                          className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs font-bold text-slate-800"
                        >
                          <span className="truncate">{item}</span>
                          <button
                            onClick={() => handleDeleteMasterItem(item)}
                            className="text-rose-500 hover:text-rose-700 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Identitas RSUD, Logo, PIN Admin, TTD, Backup, & Kosongkan Data */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <h3 className="font-black text-sm text-slate-900">
                        Identitas RSUD, Logo, Pejabat TTD &amp; PIN Admin
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Nama Rumah Sakit
                          </label>
                          <input
                            type="text"
                            value={hospitalName}
                            onChange={(e) => setHospitalName(e.target.value)}
                            onBlur={() => saveSettingsToCloud({ hospitalName })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Alamat &amp; Telepon (Kop Cetak)
                          </label>
                          <input
                            type="text"
                            value={hospitalAddress}
                            onChange={(e) => setHospitalAddress(e.target.value)}
                            onBlur={() => saveSettingsToCloud({ hospitalAddress })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-600 mb-1">
                              Kepala IBS (TTD Cetak)
                            </label>
                            <input
                              type="text"
                              value={headIbsName}
                              onChange={(e) => setHeadIbsName(e.target.value)}
                              onBlur={() => saveSettingsToCloud({ headIbsName })}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-600 mb-1">
                              Kepala Ruang IBS (TTD Cetak)
                            </label>
                            <input
                              type="text"
                              value={headRoomName}
                              onChange={(e) => setHeadRoomName(e.target.value)}
                              onBlur={() => saveSettingsToCloud({ headRoomName })}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 items-end">
                          <div>
                            <label className="block text-xs font-bold text-slate-600 mb-1">
                              PIN Admin OK
                            </label>
                            <input
                              type="text"
                              value={adminPin}
                              onChange={(e) => setAdminPin(e.target.value)}
                              onBlur={() => {
                                saveSettingsToCloud({ adminPin });
                                showToast('PIN Admin OK disimpan');
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                            />
                          </div>
                          <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">
                            <Camera className="w-4 h-4 text-teal-600" /> Unggah Logo RSUD
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Backup & Restore */}
                      <div className="pt-4 border-t border-slate-100 space-y-2">
                        <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                          <Database className="w-4 h-4 text-teal-600" /> Cadangkan &amp; Pulihkan Data
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={handleDownloadBackup}
                            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-extrabold"
                          >
                            <Download className="w-4 h-4" /> Unduh Backup (.json)
                          </button>
                          <label className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer">
                            <Upload className="w-4 h-4" /> Pulihkan (.json)
                            <input
                              type="file"
                              accept=".json"
                              onChange={handleFileRestoreSelect}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Persiapan Go-Live */}
                      <div className="pt-4 border-t border-slate-100 space-y-2">
                        <div className="text-xs font-black text-rose-700">
                          Persiapan Mulai Pakai (Go-Live)
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Menghapus seluruh jadwal contoh &amp; data ijin simulasi. Master dokter,
                          perawat, penata, dan 18 PIN ruangan tetap aman.
                        </p>
                        <button
                          onClick={() => setConfirmClearModal(true)}
                          className="w-full py-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-extrabold transition"
                        >
                          Kosongkan Data Contoh
                        </button>
                      </div>
                    </div>

                    {/* Daftar 18 Ruangan & PIN */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <h3 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-teal-600" /> Akun &amp; PIN 18 Ruangan
                      </h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newRoomName}
                          onChange={(e) => setNewRoomName(e.target.value)}
                          placeholder="Nama ruangan baru"
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          value={newRoomPin}
                          onChange={(e) => setNewRoomPin(e.target.value)}
                          placeholder="PIN (4+ digit)"
                          className="w-28 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                        />
                        <button
                          onClick={handleAddRoomAccount}
                          className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-extrabold"
                        >
                          Tambah
                        </button>
                      </div>
                      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        {roomAccounts.map((acc) => (
                          <div
                            key={acc.id}
                            className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {acc.name}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <input
                                type="text"
                                value={acc.pin}
                                onChange={(e) => handleUpdateRoomPin(acc.id, e.target.value)}
                                onBlur={() => {
                                  saveSettingsToCloud({ roomAccounts });
                                  showToast(`PIN ${acc.name} disimpan`);
                                }}
                                className="w-20 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-center"
                              />
                              <button
                                onClick={() => handleDeleteRoomAccount(acc.id)}
                                className="text-rose-500 hover:text-rose-700"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: LAPORAN BULANAN */}
        {/* ================================================================ */}
        {activeTab === 'laporan' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  Laporan Bulanan Operasi IBS
                </h2>
                <p className="text-xs text-slate-500">{formatMonthLongID(reportMonth)}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="month"
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                />
                <button
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                >
                  <Download className="w-4 h-4" /> Ekspor Excel
                </button>
                <button
                  onClick={() => setPrintModal('monthly')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold"
                >
                  <Printer className="w-4 h-4" /> Cetak Laporan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-[11px] font-bold text-slate-500">Total Operasi</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{monthlyReport.total}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-[11px] font-bold text-indigo-600">Elektif</div>
                <div className="text-2xl font-black text-indigo-700 mt-1">
                  {monthlyReport.elektif}
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-[11px] font-bold text-rose-600">Cito</div>
                <div className="text-2xl font-black text-rose-600 mt-1">{monthlyReport.cito}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-[11px] font-bold text-emerald-600">Selesai</div>
                <div className="text-2xl font-black text-emerald-700 mt-1">
                  {monthlyReport.selesai}
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-[11px] font-bold text-amber-600">Ditunda</div>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {monthlyReport.ditunda}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[760px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                  <tr>
                    <th className="py-3 px-3 text-center">No</th>
                    <th className="py-3 px-3 text-left">Tanggal</th>
                    <th className="py-3 px-3 text-center">Kamar</th>
                    <th className="py-3 px-3 text-left">Pasien</th>
                    <th className="py-3 px-3 text-left">Tindakan</th>
                    <th className="py-3 px-3 text-left">Operator</th>
                    <th className="py-3 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlyReport.list.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Belum ada data operasi pada bulan ini.
                      </td>
                    </tr>
                  ) : (
                    monthlyReport.list.map((op, i) => (
                      <tr key={op.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 text-center font-bold">{i + 1}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {formatDateShortID(op.date)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">
                          {formatRoomRoman(op.room)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">
                          {op.patientName}
                          {op.priority === 'Cito' && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black">
                              CITO
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">{op.procedure}</td>
                        <td className="py-2.5 px-3">{op.surgeon || '-'}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                              op.status
                            )}`}
                          >
                            {op.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION MOBILE */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around z-30 print:hidden">
        {navItems.map((nav) => {
          const Icon = nav.icon;
          const active = activeTab === nav.id;
          if (nav.id === 'tambah') {
            return (
              <button
                key={nav.id}
                onClick={() => handleOpenNewForm('OK 1')}
                className="-mt-6 w-12 h-12 rounded-full bg-teal-600 text-white shadow-lg flex items-center justify-center border-4 border-slate-100"
                title="Tambah Jadwal"
              >
                <Plus className="w-6 h-6" />
              </button>
            );
          }
          return (
            <button
              key={nav.id}
              onClick={() => setActiveTab(nav.id)}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold ${
                active ? 'text-teal-700' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{nav.label.split(' ')[0]}</span>
              {nav.badge > 0 && (
                <span className="absolute -top-0.5 right-0 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black leading-none">
                  {nav.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ==================================================================== */}
      {/* MODAL DETAIL OPERASI (LIVE SYNC) */}
      {/* ==================================================================== */}
      {liveSelectedOp && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
          onClick={() => setSelectedOpId(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="text-xs font-bold text-teal-700">
                  {formatRoomRoman(liveSelectedOp.room) || 'Belum diplot'} ·{' '}
                  {formatDateShortID(liveSelectedOp.date)} (
                  {liveSelectedOp.tentativeTime
                    ? 'Tentatif'
                    : `${liveSelectedOp.startTime}-${liveSelectedOp.endTime}`}
                  )
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {liveSelectedOp.patientName}
                </h3>
                <div className="text-xs text-slate-500">
                  {[
                    liveSelectedOp.rm,
                    liveSelectedOp.age ? `${liveSelectedOp.age} th (${liveSelectedOp.gender})` : null,
                    liveSelectedOp.originUnit,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
              <button
                onClick={() => setSelectedOpId(null)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="font-black text-sm text-slate-900">{liveSelectedOp.procedure}</div>
              {liveSelectedOp.diagnosis && (
                <div className="text-slate-600">Diagnosis: {liveSelectedOp.diagnosis}</div>
              )}
              <div className="text-slate-700">Operator: {liveSelectedOp.surgeon || '-'}</div>
              <div className="text-slate-700">
                Anestesi: {liveSelectedOp.anesthesiologist || '-'} ({liveSelectedOp.anesthesiaType})
              </div>
              <div className="text-slate-700">
                Penata Anestesi: {liveSelectedOp.anesthetist || '-'} · Tim:{' '}
                {liveSelectedOp.pokja || '-'}
              </div>
              {(liveSelectedOp.equipment || []).length > 0 && (
                <div className="font-bold text-amber-700">
                  ★ Alat Khusus: {liveSelectedOp.equipment.join(', ')}
                </div>
              )}
              {liveSelectedOp.notes && (
                <div className="text-slate-600 italic">Catatan: {liveSelectedOp.notes}</div>
              )}
              {liveSelectedOp.delayReason && (
                <div className="text-amber-800 font-bold">
                  Alasan Ditunda: {liveSelectedOp.delayReason}
                </div>
              )}
            </div>

            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-2">
                Checklist Pre-Op (Klik untuk ubah)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PREOP_ITEMS.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => handleTogglePreOp(liveSelectedOp, item.key)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                      liveSelectedOp.preOp?.[item.key]
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {liveSelectedOp.preOp?.[item.key] ? '✓ ' : ''}
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-1.5">Ubah Status</div>
              <div className="grid grid-cols-3 gap-1.5">
                {STATUS_OPTIONS.filter((s) => s !== 'Menunggu ACC').map((st) => (
                  <button
                    key={st}
                    onClick={() => handleQuickStatusChange(liveSelectedOp, st)}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition ${
                      liveSelectedOp.status === st
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setDeleteTargetOp(liveSelectedOp)}
                className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-extrabold hover:bg-rose-100"
              >
                Hapus
              </button>
              <button
                onClick={() => handleStartEditOperation(liveSelectedOp)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800"
              >
                Edit Lengkap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL ALASAN PENUNDAAN */}
      {/* ==================================================================== */}
      {delayModalOp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Alasan Penundaan — {delayModalOp.patientName}
            </h3>
            <select
              value={delayPreset}
              onChange={(e) => setDelayPreset(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
            >
              {DELAY_REASON_PRESETS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {delayPreset === 'Lainnya' && (
              <input
                type="text"
                value={delayCustomText}
                onChange={(e) => setDelayCustomText(e.target.value)}
                placeholder="Tuliskan alasan penundaan..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDelayModalOp(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelay}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-extrabold"
              >
                Simpan Status Ditunda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL KONFIRMASI HAPUS / KOSONGKAN / RESTORE */}
      {/* ==================================================================== */}
      {deleteTargetOp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-slate-900">Hapus Jadwal Operasi?</h3>
            <p className="text-xs text-slate-600">
              Jadwal atas nama <strong>{deleteTargetOp.patientName}</strong> akan dihapus permanen.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTargetOp(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteOp}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClearModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-rose-700">Kosongkan Semua Data Contoh?</h3>
            <p className="text-xs text-slate-600">
              Seluruh jadwal operasi dan daftar ijin saat ini akan dikosongkan. Master dokter,
              perawat, penata, dan 18 PIN ruangan tetap aman.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmClearModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleClearSampleData}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold"
              >
                Ya, Kosongkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingRestoreData && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-slate-900">Pulihkan Data Backup?</h3>
            <p className="text-xs text-slate-600">
              Data jadwal &amp; pengaturan saat ini akan diganti dengan isi file backup (
              {pendingRestoreData.operations?.length || 0} jadwal operasi).
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPendingRestoreData(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmRestore}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-extrabold"
              >
                Ya, Pulihkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL CETAK 1: JADWAL TIM PERAWAT & PENATA ANESTESI (A4 PORTRAIT) */}
      {/* ==================================================================== */}
      {printModal === 'team' && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static">
          <style>{`@media print { @page { size: A4 portrait; margin: 10mm; } }`}</style>
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <span className="text-xs font-extrabold">
                Pratinjau Cetak — Jadwal Tim Perawat &amp; Penata Anestesi (A4 Portrait)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-500 text-white text-xs font-extrabold"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak Sekarang
                </button>
                <button
                  onClick={() => setPrintModal(null)}
                  className="p-1.5 rounded-lg bg-slate-700 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 text-[10px] text-slate-900 space-y-4">
              {/* Kop Resmi */}
              <div className="flex items-center gap-3 border-b-2 border-slate-900 pb-2">
                {logoDataUrl && (
                  <img src={logoDataUrl} alt="Logo" className="w-12 h-12 object-contain" />
                )}
                <div className="flex-1 text-center">
                  <div className="text-sm font-black uppercase">{hospitalName}</div>
                  <div className="text-xs font-extrabold">INSTALASI BEDAH SENTRAL (IBS)</div>
                  <div className="text-[9px] text-slate-600">{hospitalAddress}</div>
                  <div className="text-[11px] font-black mt-1 underline">
                    PAPAN SUSUNAN TIM OPERASI, TIM CITO &amp; PENATA ANESTESI
                  </div>
                  <div className="text-[10px] font-bold">
                    Hari / Tanggal: {formatDateLongID(selectedDate)}
                  </div>
                </div>
              </div>

              {/* 1. SUSUNAN TIM POKJA 1–7 */}
              <div>
                <div className="font-black text-[10px] mb-1">
                  1. SUSUNAN TIM POKJA 1 – 7 (TIM PERAWAT BEDAH IBS)
                </div>
                <table className="w-full border-collapse border border-slate-800 text-[9px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-800 p-1 text-left w-28">
                        POSISI / PERAN TIM
                      </th>
                      {POKJA_LIST.map((pk) => (
                        <th key={pk} className="border border-slate-800 p-1 text-center uppercase">
                          {pk}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['asisten1', '1. ASISTEN BEDAH 1 (DRP)'],
                      ['asisten2', 'ASISTEN BEDAH 2'],
                      ['scrub', '2. SCRUB NURSE (INSTRUMEN)'],
                      ['sirkuler1', '3. PERAWAT SIRKULER 1'],
                      ['sirkuler2', '4. PERAWAT SIRKULER 2'],
                      ['cadangan', 'PERSONEL CADANGAN (BACKUP)'],
                      ['fasilitas', 'KETERANGAN / FASILITAS'],
                    ].map(([field, label]) => (
                      <tr key={field}>
                        <td className="border border-slate-800 p-1 font-bold bg-slate-50">
                          {label}
                        </td>
                        {POKJA_LIST.map((pk) => (
                          <td
                            key={pk}
                            className="border border-slate-800 p-1 text-center align-middle"
                          >
                            {currentTeamConfig.pokjas?.[pk]?.[field] || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 2. PENUGASAN PENATA ANESTESI (2 KOLOM) */}
              <div>
                <div className="font-black text-[10px] mb-1">
                  2. PENUGASAN PENATA ANESTESI (PER KAMAR OK &amp; PACU)
                </div>
                <table className="w-full border-collapse border border-slate-800 text-[9px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-800 p-1 w-20">KAMAR BEDAH</th>
                      <th className="border border-slate-800 p-1 text-left">
                        PENATA ANESTESI STANDBY
                      </th>
                      <th className="border border-slate-800 p-1 w-24">KAMAR / RUANG</th>
                      <th className="border border-slate-800 p-1 text-left">
                        PENATA ANESTESI STANDBY
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['OK 1', 'OK 5'],
                      ['OK 2', 'OK 6'],
                      ['OK 3', 'OK 7'],
                      ['OK 4', 'PACU'],
                    ].map(([leftRm, rightRm]) => (
                      <tr key={leftRm}>
                        <td className="border border-slate-800 p-1 font-bold text-center">
                          {formatRoomRoman(leftRm)}
                        </td>
                        <td className="border border-slate-800 p-1">
                          {currentTeamConfig.anesthetistsByRoom?.[leftRm] || '-'}
                        </td>
                        <td className="border border-slate-800 p-1 font-bold text-center">
                          {rightRm === 'PACU' ? 'Ruang Pemulihan (PACU)' : formatRoomRoman(rightRm)}
                        </td>
                        <td className="border border-slate-800 p-1">
                          {currentTeamConfig.anesthetistsByRoom?.[rightRm] || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 3. PELAYANAN OPERASI CITO IBS */}
              <div>
                <div className="font-black text-[10px] mb-1">
                  3. PELAYANAN OPERASI CITO IBS (14:00 – 07:00 WIB)
                </div>
                <div className="grid grid-cols-2 gap-3 text-[9px]">
                  <div className="border border-slate-800 p-2 space-y-1">
                    <div className="font-black border-b border-slate-400 pb-0.5">
                      A. DINAS SORE (14:00 – 21:00 WIB)
                    </div>
                    <div>
                      <strong>Perawat Jaga Sore (1 Perawat):</strong>{' '}
                      {currentTeamConfig.eveningDutyNurse || '-'}
                    </div>
                    <div className="text-[8px] text-slate-600 italic">
                      Kesiapsiagaan kamar operasi dan penerimaan pendaftaran operasi Cito luar jam
                      kerja.
                    </div>
                  </div>
                  <div className="border border-slate-800 p-2 space-y-0.5">
                    <div className="font-black border-b border-slate-400 pb-0.5">
                      B. TIM ON CALL CITO (14:00 – 07:00 WIB)
                    </div>
                    <div>
                      <strong>Dokter Bedah:</strong> {currentTeamConfig.onCall?.surgeon || '-'}
                    </div>
                    <div>
                      <strong>Dokter Anestesi:</strong>{' '}
                      {currentTeamConfig.onCall?.anesthesiologist || '-'}
                    </div>
                    <div>
                      <strong>Penata Anestesi On Call:</strong>{' '}
                      {currentTeamConfig.onCall?.anesthetist || '-'}
                    </div>
                    <div>
                      <strong>Tim Perawat Siaga:</strong>{' '}
                      {[
                        currentTeamConfig.onCall?.nurse1,
                        currentTeamConfig.onCall?.nurse2,
                        currentTeamConfig.onCall?.nurse3,
                      ]
                        .filter(Boolean)
                        .join(', ') || '-'}
                    </div>
                    <div>
                      <strong>Kontak / HT IBS:</strong> {currentTeamConfig.onCall?.contact || '-'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. STATUS LIBUR & IZIN PETUGAS IBS */}
              <div>
                <div className="font-black text-[10px] mb-1">
                  4. STATUS LIBUR &amp; IZIN PETUGAS IBS
                </div>
                <table className="w-full border-collapse border border-slate-800 text-[9px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-800 p-1 w-8">NO</th>
                      <th className="border border-slate-800 p-1 text-left">NAMA STAF</th>
                      <th className="border border-slate-800 p-1">PERAN / PROFESI</th>
                      <th className="border border-slate-800 p-1">KATEGORI DINAS / IZIN</th>
                      <th className="border border-slate-800 p-1">TANGGAL</th>
                      <th className="border border-slate-800 p-1 text-left">KETERANGAN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(currentTeamConfig.leaves || []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="border border-slate-800 p-2 text-center text-slate-500"
                        >
                          Seluruh petugas hadir lengkap (tidak ada yang libur/ijin).
                        </td>
                      </tr>
                    ) : (
                      (currentTeamConfig.leaves || []).map((lv, idx) => (
                        <tr key={lv.id}>
                          <td className="border border-slate-800 p-1 text-center">{idx + 1}</td>
                          <td className="border border-slate-800 p-1 font-bold">{lv.name}</td>
                          <td className="border border-slate-800 p-1 text-center">{lv.role}</td>
                          <td className="border border-slate-800 p-1 text-center">{lv.category}</td>
                          <td className="border border-slate-800 p-1 text-center">
                            {selectedDate}
                          </td>
                          <td className="border border-slate-800 p-1">{lv.note || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* BLOK TANDA TANGAN GANDA */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-[10px]">
                <div>
                  <div>Mengetahui,</div>
                  <div className="font-bold">Kepala Instalasi Bedah Sentral (IBS)</div>
                  <div className="h-14" />
                  <div className="font-black underline">{headIbsName}</div>
                </div>
                <div>
                  <div>Bondowoso, {formatDateLongID(selectedDate)}</div>
                  <div className="font-bold">Kepala Ruang IBS</div>
                  <div className="h-14" />
                  <div className="font-black underline">{headRoomName}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL CETAK 2: JADWAL OPERASI HARIAN (A4 LANDSCAPE) */}
      {/* ==================================================================== */}
      {printModal === 'daily' && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static">
          <style>{`@media print { @page { size: A4 landscape; margin: 10mm; } }`}</style>
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <span className="text-xs font-extrabold">
                Pratinjau Cetak — Jadwal Operasi Harian (A4 Landscape)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-500 text-white text-xs font-extrabold"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak Sekarang
                </button>
                <button
                  onClick={() => setPrintModal(null)}
                  className="p-1.5 rounded-lg bg-slate-700 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 text-xs text-slate-900 space-y-4">
              <div className="flex items-center gap-3 border-b-2 border-slate-900 pb-2">
                {logoDataUrl && (
                  <img src={logoDataUrl} alt="Logo" className="w-12 h-12 object-contain" />
                )}
                <div className="flex-1 text-center">
                  <div className="text-base font-black uppercase">{hospitalName}</div>
                  <div className="font-extrabold">JADWAL OPERASI HARIAN — INSTALASI BEDAH SENTRAL</div>
                  <div className="text-xs font-bold mt-0.5">{formatDateLongID(selectedDate)}</div>
                </div>
              </div>

              <table className="w-full border-collapse border border-slate-800 text-[11px]">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 p-1.5">No</th>
                    <th className="border border-slate-800 p-1.5">Kamar</th>
                    <th className="border border-slate-800 p-1.5">Jam</th>
                    <th className="border border-slate-800 p-1.5 text-left">Pasien / RM / Ruang</th>
                    <th className="border border-slate-800 p-1.5 text-left">Diagnosis &amp; Tindakan</th>
                    <th className="border border-slate-800 p-1.5 text-left">Operator &amp; Anestesi</th>
                    <th className="border border-slate-800 p-1.5">Tim</th>
                    <th className="border border-slate-800 p-1.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dayOps.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="border border-slate-800 p-4 text-center">
                        Belum ada jadwal operasi.
                      </td>
                    </tr>
                  ) : (
                    dayOps.map((op, i) => (
                      <tr key={op.id}>
                        <td className="border border-slate-800 p-1.5 text-center">{i + 1}</td>
                        <td className="border border-slate-800 p-1.5 text-center font-bold">
                          {formatRoomRoman(op.room)}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center font-mono">
                          {op.tentativeTime ? 'Tentatif' : `${op.startTime}–${op.endTime}`}
                        </td>
                        <td className="border border-slate-800 py-2 px-2.5 font-extrabold text-slate-900">
                          {op.patientName}
                          {op.priority === 'Cito' && (
                            <span className="ml-1.5 px-1 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-black uppercase">
                              CITO
                            </span>
                          )}
                          <div className="font-normal text-[10px] text-slate-600">
                            {[op.rm, op.originUnit].filter(Boolean).join(' · ')}
                          </div>
                        </td>
                        <td className="border border-slate-800 p-1.5">
                          <div className="font-bold">{op.procedure}</div>
                          {op.diagnosis && (
                            <div className="text-[10px] text-slate-600">Dx: {op.diagnosis}</div>
                          )}
                        </td>
                        <td className="border border-slate-800 p-1.5">
                          <div className="font-semibold">{op.surgeon || '-'}</div>
                          <div className="text-[10px] text-slate-600">
                            Anest: {op.anesthesiologist || '-'} ({op.anesthetist || '-'})
                          </div>
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center">
                          {op.pokja || '-'}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center font-bold">
                          {op.status}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div>Mengetahui,</div>
                  <div className="font-bold">Kepala Instalasi Bedah Sentral (IBS)</div>
                  <div className="h-14" />
                  <div className="font-bold underline">{headIbsName}</div>
                </div>
                <div>
                  <div>Bondowoso, {formatDateLongID(selectedDate)}</div>
                  <div className="font-bold">Kepala Ruang IBS</div>
                  <div className="h-14" />
                  <div className="font-bold underline">{headRoomName}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL CETAK 3: LAPORAN BULANAN (A4 LANDSCAPE) */}
      {/* ==================================================================== */}
      {printModal === 'monthly' && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static">
          <style>{`@media print { @page { size: A4 landscape; margin: 10mm; } }`}</style>
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <span className="text-xs font-extrabold">
                Pratinjau Cetak — Laporan Bulanan Operasi IBS (A4 Landscape)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-500 text-white text-xs font-extrabold"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak Sekarang
                </button>
                <button
                  onClick={() => setPrintModal(null)}
                  className="p-1.5 rounded-lg bg-slate-700 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 text-xs text-slate-900 space-y-4">
              <div className="flex items-center gap-3 border-b-2 border-slate-900 pb-2">
                {logoDataUrl && (
                  <img src={logoDataUrl} alt="Logo" className="w-12 h-12 object-contain" />
                )}
                <div className="flex-1 text-center">
                  <div className="text-base font-black uppercase">{hospitalName}</div>
                  <div className="font-extrabold">LAPORAN BULANAN OPERASI — INSTALASI BEDAH SENTRAL</div>
                  <div className="text-xs font-bold mt-0.5">
                    Periode: {formatMonthLongID(reportMonth)} · Total: {monthlyReport.total} Operasi (
                    {monthlyReport.elektif} Elektif, {monthlyReport.cito} Cito)
                  </div>
                </div>
              </div>

              <table className="w-full border-collapse border border-slate-800 text-[10px]">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 p-1.5">No</th>
                    <th className="border border-slate-800 p-1.5">Tanggal</th>
                    <th className="border border-slate-800 p-1.5">Kamar</th>
                    <th className="border border-slate-800 p-1.5 text-left">Pasien</th>
                    <th className="border border-slate-800 p-1.5 text-left">Tindakan &amp; Dx</th>
                    <th className="border border-slate-800 p-1.5 text-left">Operator &amp; Anestesi</th>
                    <th className="border border-slate-800 p-1.5">Tim</th>
                    <th className="border border-slate-800 p-1.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.list.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="border border-slate-800 p-4 text-center">
                        Tidak ada data operasi pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    monthlyReport.list.map((op, i) => (
                      <tr key={op.id}>
                        <td className="border border-slate-800 p-1.5 text-center">{i + 1}</td>
                        <td className="border border-slate-800 p-1.5 text-center whitespace-nowrap">
                          {formatDateShortID(op.date)}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center font-bold">
                          {formatRoomRoman(op.room)}
                        </td>
                        <td className="border border-slate-800 py-1.5 px-2 font-extrabold text-slate-900">
                          {op.patientName}
                          {op.priority === 'Cito' && (
                            <span className="ml-1 px-1 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-black">
                              CITO
                            </span>
                          )}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-slate-800">
                          <div className="font-bold">{op.procedure}</div>
                          {op.diagnosis && (
                            <div className="text-[10px] text-slate-600">Dx: {op.diagnosis}</div>
                          )}
                          {(op.rm || op.originUnit) && (
                            <div className="text-[10px] text-slate-500">
                              {[op.rm, op.originUnit].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-slate-800">
                          <div className="font-semibold">{op.surgeon || '-'}</div>
                          {op.anesthesiologist && (
                            <div className="text-[10px] text-slate-600">
                              Anest: {op.anesthesiologist}
                            </div>
                          )}
                          {op.anesthetist && (
                            <div className="text-[10px] text-slate-500">
                              Penata: {op.anesthetist}
                            </div>
                          )}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center font-semibold text-slate-800">
                          {op.pokja || '-'}
                        </td>
                        <td className="border border-slate-800 p-1.5 text-center">
                          <div className="font-bold text-slate-900">{op.status}</div>
                          {op.delayReason && (
                            <div className="text-[9px] text-amber-700 mt-0.5">{op.delayReason}</div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="mt-8 grid grid-cols-2 gap-8 text-center text-xs text-slate-800">
                <div>
                  <div>Mengetahui,</div>
                  <div className="font-bold">Kepala Instalasi Bedah Sentral (IBS)</div>
                  <div className="h-16" />
                  <div className="font-bold underline">{headIbsName}</div>
                </div>
                <div>
                  <div>
                    {hospitalName} · {formatMonthLongID(reportMonth)}
                  </div>
                  <div className="font-bold">Kepala Ruang IBS</div>
                  <div className="h-16" />
                  <div className="font-bold underline">{headRoomName}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFIKASI */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-3 rounded-2xl text-xs font-extrabold shadow-xl flex items-center gap-2 print:hidden ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          <Check className="w-4 h-4 text-teal-400" />
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}

export default App;
