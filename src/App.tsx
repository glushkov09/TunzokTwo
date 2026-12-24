/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, User, Users, Settings, Youtube, Send, Video, Moon, Sun, Wind, Play, X, Music, Clock, Mail, Trophy, Share2, Activity, Sparkles, ExternalLink, Camera, Footprints, Dumbbell, Plus, History, Info, Bell, LogIn } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp, getDocs, collection, query, where, getDocFromServer, deleteDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Connectivity Test
async function testConnection() {
  try {
    const testDoc = doc(db, '_connection_test', 'test');
    await getDocFromServer(testDoc);
    console.log('[Firebase] Connection verified');
  } catch (error: any) {
    console.log('[Firebase] Connection check:', error?.message);
    if (error?.message?.includes('client is offline')) {
      console.error("[Firebase] Client is offline. Please check your network.");
    }
  }
}
testConnection();

type Tab = 'home' | 'profile' | 'community' | 'settings';
type Language = 'English' | 'Spanish' | 'Japanese' | 'Serbian' | 'Russian' | 'French';

type Notification = {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'achievement' | 'update' | 'message';
};

const TRANSLATIONS: Record<Language, any> = {
  English: {
    home: "Home",
    profile: "Profile",
    community: "Community",
    settings: "Settings",
    welcome: "Welcome to the future of wellness.",
    signInPrompt: "Please sign in to continue your journey.",
    sleepTracker: "Sleep Tracker",
    sleepStart: "Sleep Start",
    wakeUp: "Wake Up",
    saveEntry: "Save Entry",
    lastSleep: "Last Sleep",
    communityFeature: "Community Feature",
    monthlyAnalytics: "Monthly Analytics",
    activities: "Activities",
    addWalk: "Add Walk",
    addWorkout: "Add Workout",
    activityHistory: "Activity History",
    noActivities: "No activities recorded",
    meditation: "Meditation",
    sessionsToday: "Sessions Today",
    minutesToday: "Minutes Today",
    recentHistory: "Recent History",
    noSessions: "No sessions yet",
    latestNews: "Latest News",
    contacts: "Contacts",
    physicalMetrics: "Physical Metrics",
    weight: "Weight",
    height: "Height",
    age: "Age",
    personalNote: "Personal Note",
    achievements: "Achievements",
    prestige: "Prestige",
    beginner: "Beginner",
    tunZokPlus: "Tunzok Plus",
    referSave: "Refer & Save",
    copyLink: "Copy Referral Link",
    language: "Language",
    theme: "Theme",
    dangerZone: "Danger Zone",
    deleteAccount: "Delete Account",
    deleteConfirm: "Are you absolutely sure? This will permanently delete all your progress, history, and account data. This action cannot be undone.",
    medicalDisclaimer: "Medical Disclaimer",
    disclaimerText: "This website is not a medical service. All information provided is for educational and tracking purposes only. Consult with a healthcare professional before starting any new fitness or wellness program.",
    privacyPolicy: "Privacy Policy",
    publicOffer: "Public Offer",
    inhale: "Inhale",
    exhale: "Exhale",
    endSession: "End Session",
    activeWalk: "Active Walk",
    steps: "Steps",
    distance: "Distance",
    calories: "Calories",
    time: "Time",
    finishWalk: "Finish Walk",
    trainingSession: "Training Session",
    completedSets: "Completed Sets",
    finishWorkout: "Finish Workout",
    freeForever: "Free Forever",
    welcomeBack: "Welcome back,",
    pressEnter: "Press Enter to save",
    underDevelopment: "Application is under development",
    somethingExciting: "Something exciting is coming soon...",
    relaxation: "Relaxation",
    focus: "Focus",
    deepsleep: "Deep Sleep",
    antistress: "Anti-Stress",
    logout: "Logout",
    logoutConfirm: "Are you sure you want to logout?",
    friends: "Friends",
    friendsDesc: "Connect with your wellness circle",
    noFriends: "No friends added yet",
    addFriend: "Add Friend",
    searchFriends: "Search friends...",
    prestigeDesc: "Master of all wellness disciplines",
    beginnerDesc: "Your journey has just begun",
    sleepMaster: "Sleep Master",
    sleepMasterDesc: "Track 7 days of quality sleep",
    meditationGuru: "Meditation Guru",
    meditationGuruDesc: "Complete 10 meditation sessions",
    athlete: "Athlete",
    athleteDesc: "Complete 5 workout sessions",
    explorer: "Explorer",
    explorerDesc: "Walk a total of 10 kilometers",
    social: "Social",
    socialDesc: "Add your first friend",
    marathon: "Marathon",
    marathonDesc: "Walk a total of 20 kilometers",
    enlightened: "Enlightened",
    enlightenedDesc: "Complete 60 meditation sessions",
    showAchievements: "Show all achievements",
    hideAchievements: "Hide achievements",
    claim: "Claim",
    claimed: "Claimed",
    progress: "Progress",
    madeBy: "MADE IN GLUSHKOV STUDIO",
    meditationDesc: "Listen to the waves and follow the rhythm",
    walkDesc: "Keep moving to track your progress",
    workoutDesc: "Focus on your form and intensity",
    customTimer: "Custom Timer (Premium)",
    plusDesc: "Get advanced analytics and exclusive tracks for free during beta.",
    betaAccess: "Free Beta Access",
    referDesc: "Invite friends via your unique link and earn Community Points for exclusive badges (max 10).",
    linkCopied: "Referral link copied to clipboard!",
    newsTitle: "AI Assistant Beta",
    newsContent: "Tunzok has officially added an AI Assistant to the platform! Currently in beta testing, this assistant will help you track your wellness journey more effectively.",
    weightPlaceholder: "kg",
    heightPlaceholder: "cm",
    agePlaceholder: "yrs",
    notePlaceholder: "Write something for yourself...",
    music: "Music",
    km: "km",
    kcal: "kcal",
    googleLogin: "Continue with Google",
    notifications: "Notifications",
    noNotifications: "No new notifications",
    markAllRead: "Mark all as read",
    clearAll: "Clear all",
    newAchievement: "New Achievement Unlocked!",
    welcomeNotification: "Welcome to Tunzok! Start your wellness journey today.",
    register: "Register",
    login: "Login",
    username: "Username",
    password: "Password",
    confirmPassword: "Confirm Password",
    passwordRules: "Min 10 characters and 2 digits",
    passwordsDoNotMatch: "Passwords do not match",
    usernameTaken: "Username already taken",
    captchaTitle: "Select the correct number",
    createAccount: "Create Account",
    forgotPassword: "Forgot Password?",
    forgotPasswordDesc: "Password reset is under development",
    registrationSuccess: "Registration successful! Welcome to the family.",
    loginSuccess: "Welcome back! Great to see you again.",
    invalidCredentials: "Invalid username or password",
    fillAllFields: "Please fill all required fields",
    or: "or",
    confirm: "Confirm",
    cancel: "Cancel",
    premiumFeatures: "Premium Features",
    premiumPrice: "$29 / month",
    premiumBenefit1: "Monthly sleep analytics",
    premiumBenefit2: "Custom time and music in meditations",
    premiumBenefit3: "Add more than 20 friends",
    premiumBenefit4: "+50 EXP every month",
    showMore: "Show More",
    showLess: "Show Less",
    levelInfoTitle: "Leveling System",
    levelInfoDesc: "There are 100 levels in total. Reach level 50 for 48h Premium, and level 100 for 1 month Premium. Every 10 levels you get special gifts!",
    exp: "EXP",
    level: "Level",
    levelUp: "Level Up!",
    aiAssistant: "AI Assistant",
    mayChatGreeting: "Hey there, how can I help?",
    buyTokens: "Buy Tokens",
    spinWheel: "Spin Wheel",
    wheelReward: "You won {amount} requests!",
    noRequests: "No requests left",
    requestsLeft: "Requests left: {amount}",
    spinAgainIn: "Spin again in {time}",
    active: "Active",
    upgrade: "Upgrade",
    plus: "Plus",
    light: "Light",
    dark: "Dark",
    close: "Close",
    typeMessage: "Type a message...",
    byStudio: "by Glushkov Studio",
    requestsDesc: "50 requests monthly + all premium features",
  },
  Serbian: {
    home: "Početna",
    profile: "Profil",
    community: "Zajednica",
    settings: "Podešavanja",
    welcome: "Dobrodošli u budućnost blagostanja.",
    signInPrompt: "Molimo prijavite se da nastavite svoje putovanje.",
    sleepTracker: "Praćenje spavanja",
    sleepStart: "Početak spavanja",
    wakeUp: "Buđenje",
    saveEntry: "Sačuvaj unos",
    lastSleep: "Poslednje spavanje",
    communityFeature: "Funkcija zajednice",
    monthlyAnalytics: "Mesečna analitika",
    activities: "Aktivnosti",
    addWalk: "Dodaj šetnju",
    addWorkout: "Dodaj trening",
    activityHistory: "Istorija aktivnosti",
    noActivities: "Nema zabeleženih aktivnosti",
    meditation: "Meditacija",
    sessionsToday: "Sesije danas",
    minutesToday: "Minuti danas",
    recentHistory: "Nedavna istorija",
    noSessions: "Još nema sesija",
    latestNews: "Najnovije vesti",
    contacts: "Kontakti",
    physicalMetrics: "Fizički parametri",
    weight: "Težina",
    height: "Visina",
    age: "Starost",
    personalNote: "Lična beleška",
    achievements: "Dostignuća",
    prestige: "Prestiž",
    beginner: "Početnik",
    tunZokPlus: "Tunzok Plus",
    referSave: "Preporuči i uštedi",
    copyLink: "Kopiraj link za preporuku",
    language: "Jezik",
    theme: "Tema",
    dangerZone: "Opasna zona",
    deleteAccount: "Obriši nalog",
    deleteConfirm: "Da li ste apsolutno sigurni? Ovo će trajno obrisati sav vaš napredak, istoriju i podatke o nalogu. Ova radnja se ne može poništiti.",
    medicalDisclaimer: "Medicinsko odricanje odgovornosti",
    disclaimerText: "Ova veb stranica nije medicinska usluga. Sve pružene informacije su isključivo u edukativne svrhe i svrhe praćenja. Konsultujte se sa zdravstvenim radnikom pre započinjanja bilo kog novog programa fitnesa ili blagostanja.",
    privacyPolicy: "Politika privatnosti",
    publicOffer: "Javna ponuda",
    inhale: "Udahnite",
    exhale: "Izdahnite",
    endSession: "Završi sesiju",
    activeWalk: "Aktivna šetnja",
    steps: "Koraci",
    distance: "Distanca",
    calories: "Kalorije",
    time: "Vreme",
    finishWalk: "Završi šetnju",
    trainingSession: "Trening",
    completedSets: "Završene serije",
    finishWorkout: "Završi trening",
    freeForever: "Besplatno zauvek",
    welcomeBack: "Dobrodošli nazad,",
    pressEnter: "Pritisnite Enter da sačuvate",
    underDevelopment: "Aplikacija je u razvoju",
    somethingExciting: "Nešto uzbudljivo dolazi uskoro...",
    relaxation: "Relaksacija",
    focus: "Fokus",
    deepsleep: "Dubok san",
    antistress: "Antistres",
    logout: "Odjavi se",
    logoutConfirm: "Da li ste sigurni da želite da se odjavite?",
    friends: "Prijatelji",
    friendsDesc: "Povežite se sa svojim krugom blagostanja",
    noFriends: "Još nema prijatelja",
    addFriend: "Dodaj prijatelja",
    searchFriends: "Traži prijatelje...",
    prestigeDesc: "Majstor svih disciplina blagostanja",
    beginnerDesc: "Vaše putovanje je tek počelo",
    sleepMaster: "Gospodar sna",
    sleepMasterDesc: "Pratite 7 dana kvalitetnog sna",
    meditationGuru: "Guru meditacije",
    meditationGuruDesc: "Završite 10 sesija meditacije",
    athlete: "Sportista",
    athleteDesc: "Završite 5 treninga",
    explorer: "Istraživač",
    explorerDesc: "Prepešačite ukupno 10 kilometara",
    social: "Društvenjak",
    socialDesc: "Dodajte prvog prijatelja",
    marathon: "Maraton",
    marathonDesc: "Prepešačite ukupno 20 kilometara",
    enlightened: "Prosvetljeni",
    enlightenedDesc: "Završite 60 sesija meditacije",
    showAchievements: "Prikaži sva dostignuća",
    hideAchievements: "Sakrij dostignuća",
    claim: "Preuzmi",
    claimed: "Preuzeto",
    progress: "Napredak",
    madeBy: "NAPRAVLJENO U GLUSHKOV STUDIO",
    meditationDesc: "Slušajte talase i pratite ritam",
    walkDesc: "Nastavite da se krećete da biste pratili svoj napredak",
    workoutDesc: "Fokusirajte se na svoju formu i intenzitet",
    customTimer: "Prilagođeni tajmer (Premium)",
    plusDesc: "Dobijte naprednu analitiku i ekskluzivne numere besplatno tokom beta faze.",
    betaAccess: "Besplatan Beta pristup",
    referDesc: "Pozovite prijatelje putem svog jedinstvenog linka i zaradite Community poene za ekskluzivne bedževe (maksimalno 10).",
    linkCopied: "Link za preporuku je kopiran u privremenu memoriju!",
    newsTitle: "AI asistent Beta",
    newsContent: "Tunzok je zvanično dodao AI asistenta na platformu! Trenutno u beta testiranju, ovaj asistent će vam pomoći da efikasnije pratite svoje putovanje blagostanja.",
    weightPlaceholder: "kg",
    heightPlaceholder: "cm",
    agePlaceholder: "god",
    notePlaceholder: "Napišite nešto za sebe...",
    music: "Muzika",
    km: "km",
    kcal: "kcal",
    googleLogin: "Nastavi sa Google-om",
    notifications: "Obaveštenja",
    noNotifications: "Nema novih obaveštenja",
    markAllRead: "Označi sve kao pročitano",
    clearAll: "Obriši sve",
    newAchievement: "Novo dostignuće otključano!",
    welcomeNotification: "Dobrodošli u Tunzok! Započnite svoje putovanje blagostanja danas.",
    register: "Registracija",
    login: "Prijava",
    username: "Korisničko ime",
    password: "Lozinka",
    confirmPassword: "Potvrdite lozinku",
    passwordRules: "Min 10 karaktera i 2 cifre",
    passwordsDoNotMatch: "Lozinke se ne podudaraju",
    usernameTaken: "Korisničko ime je zauzeto",
    captchaTitle: "Izaberite tačan broj",
    createAccount: "Napravi nalog",
    forgotPassword: "Zaboravili ste lozinku?",
    forgotPasswordDesc: "Resetovanje lozinke je u razvoju",
    registrationSuccess: "Registracija uspešna! Dobrodošli u porodicu.",
    loginSuccess: "Dobrodošli nazad! Drago nam je što vas ponovo vidimo.",
    invalidCredentials: "Neispravno korisničko ime ili lozinka",
    fillAllFields: "Molimo popunite sva obavezna polja",
    or: "ili",
    confirm: "Potvrdi",
    cancel: "Otkaži",
    premiumFeatures: "Premium funkcije",
    premiumPrice: "$29 / mesečno",
    premiumBenefit1: "Mesečna analitika sna",
    premiumBenefit2: "Prilagođeno vreme i muzika u meditacijama",
    premiumBenefit3: "Dodajte više od 20 prijatelja",
    premiumBenefit4: "+50 EXP svakog meseca",
    showMore: "Prikaži više",
    showLess: "Prikaži manje",
    levelInfoTitle: "Sistem nivoa",
    levelInfoDesc: "Ukupno ima 100 nivoa. Dostignite nivo 50 za 48h Premium, a nivo 100 za 1 mesec Premium. Svakih 10 nivoa dobijate posebne poklone!",
    exp: "EXP",
    level: "Nivo",
    levelUp: "Novi nivo!",
    aiAssistant: "AI asistent",
    mayChatGreeting: "Zdravo, kako mogu da pomognem?",
    buyTokens: "Kupi tokene",
    spinWheel: "Okreni točak",
    wheelReward: "Osvojili ste {amount} upita!",
    noRequests: "Nema više upita",
    requestsLeft: "Preostalo upita: {amount}",
    spinAgainIn: "Okreni ponovo za {time}",
    mayChatDesc: "MayChat je AI asistent kompanije Glushkov Studio.",
    active: "Aktivno",
    upgrade: "Nadogradi",
    plus: "Plus",
    light: "Svetla",
    dark: "Tamna",
    close: "Zatvori",
    typeMessage: "Napišite poruku...",
    byStudio: "Glushkov Studio",
    requestsDesc: "50 upita mesečno + sve premium funkcije",
  },
  Spanish: {
    home: "Inicio",
    profile: "Perfil",
    community: "Comunidad",
    settings: "Ajustes",
    welcome: "Bienvenido al futuro del bienestar.",
    signInPrompt: "Inicie sesión para continuar su viaje.",
    sleepTracker: "Seguimiento del sueño",
    sleepStart: "Inicio del sueño",
    wakeUp: "Despertar",
    saveEntry: "Guardar entrada",
    lastSleep: "Último sueño",
    communityFeature: "Función de comunidad",
    monthlyAnalytics: "Analítica mensual",
    activities: "Actividades",
    addWalk: "Añadir caminata",
    addWorkout: "Añadir entrenamiento",
    activityHistory: "Historial de actividad",
    noActivities: "No hay actividades registradas",
    meditation: "Meditación",
    sessionsToday: "Sesiones hoy",
    minutesToday: "Minutos hoy",
    recentHistory: "Historial reciente",
    noSessions: "No hay sesiones aún",
    latestNews: "Últimas noticias",
    contacts: "Contactos",
    physicalMetrics: "Métricas físicas",
    weight: "Peso",
    height: "Altura",
    age: "Edad",
    personalNote: "Nota personal",
    achievements: "Logros",
    prestige: "Prestigio",
    beginner: "Principiante",
    tunZokPlus: "Tunzok Plus",
    referSave: "Recomienda y ahorra",
    copyLink: "Copiar enlace de referido",
    language: "Idioma",
    theme: "Tema",
    dangerZone: "Zona de peligro",
    deleteAccount: "Eliminar cuenta",
    deleteConfirm: "¿Está absolutamente seguro? Esto eliminará permanentemente todo su progreso, historial y datos de la cuenta. Esta acción no se puede deshacer.",
    medicalDisclaimer: "Aviso médico",
    disclaimerText: "Este sitio web no es un servicio médico. Toda la información proporcionada es solo para fines educativos y de seguimiento. Consulte con un profesional de la salud antes de comenzar cualquier nuevo programa de fitness o bienestar.",
    privacyPolicy: "Política de privacidad",
    publicOffer: "Oferta pública",
    inhale: "Inhala",
    exhale: "Exhala",
    endSession: "Terminar sesión",
    activeWalk: "Caminata activa",
    steps: "Pasos",
    distance: "Distancia",
    calories: "Calorías",
    time: "Tiempo",
    finishWalk: "Terminar caminata",
    trainingSession: "Sesión de entrenamiento",
    completedSets: "Series completadas",
    finishWorkout: "Terminar entrenamiento",
    freeForever: "Gratis para siempre",
    welcomeBack: "Bienvenido de nuevo,",
    pressEnter: "Presione Enter para guardar",
    underDevelopment: "La aplicación está en desarrollo",
    somethingExciting: "Algo emocionante viene pronto...",
    relaxation: "Relajación",
    focus: "Enfoque",
    deepsleep: "Sueño profundo",
    antistress: "Anti-estrés",
    logout: "Cerrar sesión",
    logoutConfirm: "¿Estás seguro de que quieres cerrar sesión?",
    friends: "Amigos",
    friendsDesc: "Conéctate con tu círculo de bienestar",
    noFriends: "No hay amigos añadidos aún",
    addFriend: "Añadir amigo",
    searchFriends: "Buscar amigos...",
    prestigeDesc: "Maestro de todas las disciplinas de bienestar",
    beginnerDesc: "Tu viaje acaba de comenzar",
    sleepMaster: "Maestro del sueño",
    sleepMasterDesc: "Registra 7 días de sueño de calidad",
    meditationGuru: "Gurú de la meditación",
    meditationGuruDesc: "Completa 10 sesiones de meditación",
    athlete: "Atleta",
    athleteDesc: "Completa 5 sesiones de entrenamiento",
    explorer: "Explorador",
    explorerDesc: "Camina un total de 10 kilómetros",
    social: "Social",
    socialDesc: "Añade tu primer amigo",
    marathon: "Maratón",
    marathonDesc: "Camina un total de 20 kilómetros",
    enlightened: "Iluminado",
    enlightenedDesc: "Completa 60 sesiones de meditación",
    showAchievements: "Mostrar todos los logros",
    hideAchievements: "Ocultar logros",
    claim: "Reclamar",
    claimed: "Reclamado",
    progress: "Progreso",
    madeBy: "HECHO EN GLUSHKOV STUDIO",
    meditationDesc: "Escucha las olas y sigue el ritmo",
    walkDesc: "Sigue moviéndote para seguir tu progreso",
    workoutDesc: "Concéntrate en tu forma e intensidad",
    customTimer: "Temporizador personalizado (Premium)",
    plusDesc: "Obtén analíticas avanzadas y pistas exclusivas gratis durante la beta.",
    betaAccess: "Acceso Beta gratuito",
    referDesc: "Invita a amigos a través de tu enlace único y gana puntos de la comunidad para insignias exclusivas (máx. 10).",
    linkCopied: "¡Enlace de referido copiado al portapapeles!",
    newsTitle: "Beta del Asistente IA",
    newsContent: "¡Tunzok ha añadido oficialmente un Asistente IA a la plataforma! Actualmente en fase beta, este asistente te ayudará a seguir tu viaje de bienestar más eficazmente.",
    weightPlaceholder: "kg",
    heightPlaceholder: "cm",
    agePlaceholder: "años",
    notePlaceholder: "Escribe algo para ti...",
    music: "Música",
    km: "km",
    kcal: "kcal",
    googleLogin: "Continuar con Google",
    notifications: "Notificaciones",
    noNotifications: "No hay notificaciones nuevas",
    markAllRead: "Marcar todo como leído",
    clearAll: "Borrar todo",
    newAchievement: "¡Nuevo logro desbloqueado!",
    welcomeNotification: "¡Bienvenido a Tunzok! Comienza tu viaje de bienestar hoy.",
    register: "Registrarse",
    login: "Iniciar sesión",
    username: "Nombre de usuario",
    password: "Contraseña",
    confirmPassword: "Confirmar contraseña",
    passwordRules: "Mínimo 10 caracteres y 2 dígitos",
    passwordsDoNotMatch: "Las contraseñas no coinciden",
    usernameTaken: "Nombre de usuario ya ocupado",
    captchaTitle: "Selecciona el número correcto",
    createAccount: "Crear cuenta",
    forgotPassword: "¿Olvidaste tu contraseña?",
    forgotPasswordDesc: "El restablecimiento de contraseña está en desarrollo",
    registrationSuccess: "¡Registro exitoso! Bienvenido a la familia.",
    loginSuccess: "¡Bienvenido de nuevo! Qué bueno verte otra vez.",
    invalidCredentials: "Nombre de usuario o contraseña incorrectos",
    fillAllFields: "Por favor, completa todos los campos obligatorios",
    or: "o",
    confirm: "Confirmar",
    cancel: "Cancelar",
    premiumFeatures: "Funciones Premium",
    premiumPrice: "$29 / mes",
    premiumBenefit1: "Analítica de sueño mensual",
    premiumBenefit2: "Tiempo y música personalizados en meditaciones",
    premiumBenefit3: "Añadir más de 20 amigos",
    premiumBenefit4: "+50 EXP cada mes",
    showMore: "Mostrar más",
    showLess: "Mostrar menos",
    levelInfoTitle: "Sistema de niveles",
    levelInfoDesc: "Hay 100 niveles en total. ¡Alcanza el nivel 50 para 48h de Premium, y el nivel 100 para 1 mes de Premium. ¡Cada 10 niveles recibes regalos especiales!",
    exp: "EXP",
    level: "Nivel",
    levelUp: "¡Sube de nivel!",
    aiAssistant: "Asistente de IA",
    mayChatGreeting: "Hola, ¿en qué puedo ayudarte?",
    buyTokens: "Comprar tokens",
    spinWheel: "Girar la rueda",
    wheelReward: "¡Ganaste {amount} solicitudes!",
    noRequests: "No quedan solicitudes",
    requestsLeft: "Solicitudes restantes: {amount}",
    spinAgainIn: "Gira de nuevo en {time}",
    mayChatDesc: "MayChat es un asistente de IA de Glushkov Studio.",
    active: "Activo",
    upgrade: "Actualizar",
    plus: "Plus",
    light: "Claro",
    dark: "Oscuro",
    close: "Cerrar",
    typeMessage: "Escribe un mensaje...",
    byStudio: "de Glushkov Studio",
    requestsDesc: "50 solicitudes mensuales + todas las funciones premium",
  },
  Japanese: {
    home: "ホーム",
    profile: "プロフィール",
    community: "コミュニティ",
    settings: "設定",
    welcome: "ウェルネスの未来へようこそ。",
    signInPrompt: "旅を続けるにはサインインしてください。",
    sleepTracker: "睡眠トラッカー",
    sleepStart: "就寝時間",
    wakeUp: "起床時間",
    saveEntry: "入力を保存",
    lastSleep: "前回の睡眠",
    communityFeature: "コミュニティ機能",
    monthlyAnalytics: "月間分析",
    activities: "アクティビティ",
    addWalk: "ウォーキングを追加",
    addWorkout: "ワークアウトを追加",
    activityHistory: "アクティビティ履歴",
    noActivities: "記録されたアクティビティはありません",
    meditation: "瞑想",
    sessionsToday: "今日のセッション",
    minutesToday: "今日の分数",
    recentHistory: "最近の履歴",
    noSessions: "セッションはまだありません",
    latestNews: "最新ニュース",
    contacts: "連絡先",
    physicalMetrics: "身体データ",
    weight: "体重",
    height: "身長",
    age: "年齢",
    personalNote: "個人メモ",
    achievements: "実績",
    prestige: "プレステージ",
    beginner: "ビギナー",
    tunZokPlus: "Tunzok Plus",
    referSave: "紹介して節約",
    copyLink: "紹介リンクをコピー",
    language: "言語",
    theme: "テーマ",
    dangerZone: "デンジャーゾーン",
    deleteAccount: "アカウントを削除",
    deleteConfirm: "本当によろしいですか？これにより、すべての進行状況、履歴、アカウントデータが完全に削除されます。この操作は取り消せません。",
    medicalDisclaimer: "免責事項",
    disclaimerText: "このウェブサイトは医療サービスではありません。提供されるすべての情報は、教育および追跡のみを目的としています。新しいフィットネスやウェルネスプログラムを開始する前に、医療専門家に相談してください。",
    privacyPolicy: "プライバシーポリシー",
    publicOffer: "公募",
    inhale: "吸う",
    exhale: "吐く",
    endSession: "セッションを終了",
    activeWalk: "アクティブウォーク",
    steps: "歩数",
    distance: "距離",
    calories: "カロリー",
    time: "時間",
    finishWalk: "ウォーキングを終了",
    trainingSession: "トレーニングセッション",
    completedSets: "完了したセット",
    finishWorkout: "ワークアウトを終了",
    freeForever: "永久無料",
    welcomeBack: "おかえりなさい、",
    pressEnter: "Enterキーで保存",
    underDevelopment: "アプリケーションは開発中です",
    somethingExciting: "エキサイティングな何かがもうすぐ来ます...",
    relaxation: "リラクゼーション",
    focus: "集中",
    deepsleep: "深い眠り",
    antistress: "ストレス解消",
    logout: "ログアウト",
    logoutConfirm: "本当にログアウトしますか？",
    friends: "友達",
    friendsDesc: "ウェルネスサークルとつながる",
    noFriends: "友達はまだ追加されていません",
    addFriend: "友達を追加",
    searchFriends: "友達を検索...",
    prestigeDesc: "すべてのウェルネス分野のマスター",
    beginnerDesc: "あなたの旅はまだ始まったばかりです",
    sleepMaster: "睡眠マスター",
    sleepMasterDesc: "7日間の質の高い睡眠を記録する",
    meditationGuru: "瞑想の達人",
    meditationGuruDesc: "10回の瞑想セッションを完了する",
    athlete: "アスリート",
    athleteDesc: "5回のワークアウトセッションを完了する",
    explorer: "エクスプローラー",
    explorerDesc: "合計10キロメートル歩く",
    social: "ソーシャル",
    socialDesc: "最初の友達を追加する",
    marathon: "マラソン",
    marathonDesc: "合計20キロメートル歩く",
    enlightened: "悟りを開いた者",
    enlightenedDesc: "60回の瞑想セッションを完了する",
    showAchievements: "すべての実績を表示",
    hideAchievements: "実績を隠す",
    claim: "受け取る",
    claimed: "取得済み",
    progress: "進捗",
    madeBy: "GLUSHKOV STUDIO製",
    meditationDesc: "波の音を聞き、リズムに従ってください",
    walkDesc: "動き続けて進捗を追跡しましょう",
    workoutDesc: "フォームと強度に集中してください",
    customTimer: "カスタムタイマー（プレミアム）",
    plusDesc: "ベータ期間中は、高度な分析と独占トラックを無料で入手できます。",
    betaAccess: "無料ベータアクセス",
    referDesc: "独自のリンクを介して友達を招待し、独占バッジのコミュニティポイントを獲得してください（最大10）。",
    linkCopied: "紹介リンクをクリップボードにコピーしました！",
    newsTitle: "AIアシスタント ベータ",
    newsContent: "TunzokにAIアシスタントが正式に追加されました！現在ベータテスト中で、このアシスタントはあなたのウェルネスの旅をより効果的に追跡するのを助けます。",
    weightPlaceholder: "kg",
    heightPlaceholder: "cm",
    agePlaceholder: "歳",
    notePlaceholder: "自分のために何か書いてください...",
    music: "音楽",
    km: "km",
    kcal: "kcal",
    googleLogin: "Googleで続ける",
    notifications: "通知",
    noNotifications: "新しい通知はありません",
    markAllRead: "すべて既読にする",
    clearAll: "すべて消去",
    newAchievement: "新しい実績が解除されました！",
    welcomeNotification: "Tunzokへようこそ！今日からウェルネスの旅を始めましょう。",
    register: "登録",
    login: "ログイン",
    username: "ユーザー名",
    password: "パスワード",
    confirmPassword: "パスワードの確認",
    passwordRules: "10文字以上、数字2つ以上",
    passwordsDoNotMatch: "パスワードが一致しません",
    usernameTaken: "ユーザー名は既に使用されています",
    captchaTitle: "正しい数字を選択してください",
    createAccount: "アカウント作成",
    forgotPassword: "パスワードを忘れましたか？",
    forgotPasswordDesc: "パスワードのリセットは開発中です",
    registrationSuccess: "登録が完了しました！ようこそ。",
    loginSuccess: "おかえりなさい！またお会いできて光栄です。",
    invalidCredentials: "ユーザー名またはパスワードが無効です",
    fillAllFields: "すべての必須項目を入力してください",
    or: "または",
    confirm: "確認",
    cancel: "キャンセル",
    premiumFeatures: "プレミアム機能",
    premiumPrice: "$29 / 月",
    premiumBenefit1: "月間睡眠分析",
    premiumBenefit2: "瞑想の時間と音楽のカスタマイズ",
    premiumBenefit3: "20人以上の友達を追加",
    premiumBenefit4: "毎月+50 EXP",
    showMore: "もっと見る",
    showLess: "閉じる",
    levelInfoTitle: "レベルシステム",
    levelInfoDesc: "合計100レベルあります。レベル50で48時間のプレミアム、レベル100で1ヶ月のプレミアムがもらえます。10レベルごとに特別なギフトがあります！",
    exp: "EXP",
    level: "レベル",
    levelUp: "レベルアップ！",
    aiAssistant: "AIアシスタント",
    mayChatGreeting: "こんにちは、何かお手伝いしましょうか？",
    buyTokens: "トークンを購入",
    spinWheel: "ホイールを回す",
    wheelReward: "{amount}件のリクエストを獲得しました！",
    noRequests: "リクエストが残っていません",
    requestsLeft: "残りリクエスト：{amount}",
    spinAgainIn: "{time}後に再試行",
    mayChatDesc: "MayChatはGlushkov StudioによるAIアシスタントです。",
    active: "アクティブ",
    upgrade: "アップグレード",
    plus: "プラス",
    light: "ライト",
    dark: "ダーク",
    close: "閉じる",
    typeMessage: "メッセージを入力...",
    byStudio: "Glushkov Studio製",
    requestsDesc: "毎月50件のリクエスト + すべてのプレミアム機能",
  },
  Russian: {
    home: "Главная",
    profile: "Профиль",
    community: "Сообщество",
    settings: "Настройки",
    welcome: "Добро пожаловать в будущее велнеса.",
    signInPrompt: "Пожалуйста, войдите, чтобы продолжить свое путешествие.",
    sleepTracker: "Трекер сна",
    sleepStart: "Начало сна",
    wakeUp: "Пробуждение",
    saveEntry: "Сохранить запись",
    lastSleep: "Последний сон",
    communityFeature: "Функция сообщества",
    monthlyAnalytics: "Месячная аналитика",
    activities: "Активности",
    addWalk: "Добавить прогулку",
    addWorkout: "Добавить тренировку",
    activityHistory: "История активностей",
    noActivities: "Активностей не записано",
    meditation: "Медитация",
    sessionsToday: "Сессий сегодня",
    minutesToday: "Минут сегодня",
    recentHistory: "Недавняя история",
    noSessions: "Сессий пока нет",
    latestNews: "Последние новости",
    contacts: "Контакты",
    physicalMetrics: "Физические показатели",
    weight: "Вес",
    height: "Рост",
    age: "Возраст",
    personalNote: "Личная заметка",
    achievements: "Достижения",
    prestige: "Престиж",
    beginner: "Новичок",
    tunZokPlus: "Tunzok Plus",
    referSave: "Пригласи и сэкономь",
    copyLink: "Копировать ссылку",
    language: "Язык",
    theme: "Тема",
    dangerZone: "Опасная зона",
    deleteAccount: "Удалить аккаунт",
    deleteConfirm: "Вы абсолютно уверены? Это навсегда удалит весь ваш прогресс, историю и данные аккаунта. Это действие нельзя отменить.",
    medicalDisclaimer: "Отказ от ответственности",
    disclaimerText: "Этот сайт не является медицинской услугой. Вся предоставленная информация предназначена только для образовательных целей и отслеживания. Проконсультируйтесь с врачом перед началом любой новой программы фитнеса или велнеса.",
    privacyPolicy: "Политика конфиденциальности",
    publicOffer: "Публичная оферта",
    inhale: "Вдох",
    exhale: "Выдох",
    endSession: "Завершить сессию",
    activeWalk: "Активная прогулка",
    steps: "Шаги",
    distance: "Дистанция",
    calories: "Калории",
    time: "Время",
    finishWalk: "Завершить прогулку",
    trainingSession: "Тренировка",
    completedSets: "Завершенные подходы",
    finishWorkout: "Завершить тренировку",
    freeForever: "Бесплатно навсегда",
    welcomeBack: "С возвращением,",
    pressEnter: "Нажмите Enter для сохранения",
    underDevelopment: "Приложение находится в разработке",
    somethingExciting: "Скоро появится что-то интересное...",
    relaxation: "Релаксация",
    focus: "Фокус",
    deepsleep: "Глубокий сон",
    antistress: "Антистресс",
    logout: "Выйти",
    logoutConfirm: "Вы уверены, что хотите выйти?",
    friends: "Друзья",
    friendsDesc: "Общайтесь со своим кругом велнеса",
    noFriends: "Друзья еще не добавлены",
    addFriend: "Добавить друга",
    searchFriends: "Поиск друзей...",
    prestigeDesc: "Мастер всех дисциплин велнеса",
    beginnerDesc: "Ваше путешествие только началось",
    sleepMaster: "Мастер сна",
    sleepMasterDesc: "Записывайте 7 дней качественного сна",
    meditationGuru: "Гуру медитации",
    meditationGuruDesc: "Завершите 10 сеансов медитации",
    athlete: "Атлет",
    athleteDesc: "Завершите 5 тренировок",
    explorer: "Исследователь",
    explorerDesc: "Пройдите в общей сложности 10 километров",
    social: "Социум",
    socialDesc: "Добавьте одного друга",
    marathon: "Марафон",
    marathonDesc: "Пройдите в общей сложности 20 километров",
    enlightened: "Просветлённый",
    enlightenedDesc: "Завершите 60 сеансов медитации",
    showAchievements: "Показать все достижения",
    hideAchievements: "Скрыть достижения",
    claim: "Получить",
    claimed: "Получено",
    progress: "Прогресс",
    madeBy: "СДЕЛАНО В GLUSHKOV STUDIO",
    meditationDesc: "Слушайте волны и следуйте ритму",
    walkDesc: "Продолжайте двигаться, чтобы отслеживать свой прогресс",
    workoutDesc: "Сосредоточьтесь на форме и интенсивности",
    customTimer: "Пользовательский таймер (Premium)",
    plusDesc: "Получите расширенную аналитику и эксклюзивные треки бесплатно во время бета-тестирования.",
    betaAccess: "Бесплатный бета-доступ",
    referDesc: "Приглашайте друзей по своей уникальной ссылке и зарабатывайте баллы сообщества для получения эксклюзивных значков (макс. 10).",
    linkCopied: "Реферальная ссылка скопирована в буфер обмена!",
    newsTitle: "Бета-версия ИИ-помощника",
    newsContent: "Tunzok официально добавил ИИ-помощника на платформу! В настоящее время он находится на стадии бета-тестирования и поможет вам эффективнее отслеживать ваш путь к здоровью.",
    weightPlaceholder: "кг",
    heightPlaceholder: "см",
    agePlaceholder: "лет",
    notePlaceholder: "Напишите что-нибудь для себя...",
    music: "Музыка",
    km: "км",
    kcal: "ккал",
    googleLogin: "Войти через Google",
    notifications: "Уведомления",
    noNotifications: "Нет новых уведомлений",
    markAllRead: "Отметить все как прочитанные",
    clearAll: "Очистить все",
    newAchievement: "Разблокировано новое достижение!",
    welcomeNotification: "Добро пожаловать в Tunzok! Начните свой путь к здоровью сегодня.",
    register: "Регистрация",
    login: "Вход",
    username: "Имя пользователя",
    password: "Пароль",
    confirmPassword: "Подтвердите пароль",
    passwordRules: "Мин. 10 символов и 2 цифры",
    passwordsDoNotMatch: "Пароли не совпадают",
    usernameTaken: "Имя пользователя уже занято",
    captchaTitle: "Выберите правильное число",
    createAccount: "Создать аккаунт",
    forgotPassword: "Забыли пароль?",
    forgotPasswordDesc: "Сброс пароля находится в разработке",
    registrationSuccess: "Регистрация прошла успешно! Добро пожаловать в семью.",
    loginSuccess: "С возвращением! Рады видеть вас снова.",
    invalidCredentials: "Неверное имя пользователя или пароль",
    fillAllFields: "Пожалуйста, заполните все обязательные поля",
    or: "или",
    confirm: "Подтвердить",
    cancel: "Отмена",
    premiumFeatures: "Премиум Функции",
    premiumPrice: "$29 / месяц",
    premiumBenefit1: "Аналитика сна за месяц",
    premiumBenefit2: "Настройка времени и музыки в медитациях",
    premiumBenefit3: "Добавление больше чем 20 друзей",
    premiumBenefit4: "+50 EXP каждый месяц",
    showMore: "Показать больше",
    showLess: "Показать меньше",
    levelInfoTitle: "Система Уровней",
    levelInfoDesc: "Всего 100 уровней. На 50 уровне вы получите Премиум на 48 часов, а на 100 уровне — на месяц. Каждые 10 уровней даются подарки!",
    exp: "EXP",
    level: "Уровень",
    levelUp: "Новый уровень!",
    aiAssistant: "ИИ Помощник",
    mayChatGreeting: "Здорова, чем помочь?",
    buyTokens: "Купить токены",
    spinWheel: "Крутить колесо",
    wheelReward: "Вы выиграли {amount} запросов!",
    noRequests: "Запросы закончились",
    requestsLeft: "Осталось запросов: {amount}",
    spinAgainIn: "Крутить снова через {time}",
    mayChatDesc: "MayChat — это ИИ помощник от Glushkov Studio.",
    active: "Активен",
    upgrade: "Улучшить",
    plus: "Плюс",
    light: "Светлая",
    dark: "Темная",
    close: "Закрыть",
    typeMessage: "Введите сообщение...",
    byStudio: "от Glushkov Studio",
    requestsDesc: "50 запросов ежемесячно + все премиум функции",
  },
  French: {
    home: "Accueil",
    profile: "Profil",
    community: "Communauté",
    settings: "Paramètres",
    welcome: "Bienvenue dans le futur du bien-être.",
    signInPrompt: "Veuillez vous connecter pour continuer votre voyage.",
    sleepTracker: "Suivi du Sommeil",
    sleepStart: "Début du Sommeil",
    wakeUp: "Réveil",
    saveEntry: "Enregistrer l'Entrée",
    lastSleep: "Dernier Sommeil",
    communityFeature: "Fonction Communauté",
    monthlyAnalytics: "Analyses Mensuelles",
    activities: "Activités",
    addWalk: "Ajouter Marche",
    addWorkout: "Ajouter Entraînement",
    activityHistory: "Historique des Activités",
    noActivities: "Aucune activité enregistrée",
    meditation: "Méditation",
    sessionsToday: "Sessions Aujourd'hui",
    minutesToday: "Minutes Aujourd'hui",
    recentHistory: "Historique Récent",
    noSessions: "Pas encore de sessions",
    latestNews: "Dernières Nouvelles",
    contacts: "Contacts",
    physicalMetrics: "Métriques Physiques",
    weight: "Poids",
    height: "Taille",
    age: "Âge",
    personalNote: "Note Personnelle",
    achievements: "Succès",
    prestige: "Prestige",
    beginner: "Débutant",
    tunZokPlus: "Tunzok Plus",
    referSave: "Parrainez et Économisez",
    copyLink: "Copier le Lien",
    language: "Langue",
    theme: "Thème",
    dangerZone: "Zone de Danger",
    deleteAccount: "Supprimer le Compte",
    deleteConfirm: "Êtes-vous absolument sûr ? Cela supprimera définitivement tous vos progrès, votre historique et vos données de compte. Cette action est irréversible.",
    medicalDisclaimer: "Avis Médical",
    disclaimerText: "Ce site n'est pas un service médical. Toutes les informations fournies sont uniquement à des fins éducatives et de suivi. Consultez un professionnel de la santé avant de commencer tout nouveau programme de fitness ou de bien-être.",
    privacyPolicy: "Politique de Confidentialité",
    publicOffer: "Offre Publique",
    inhale: "Inhaler",
    exhale: "Exhaler",
    endSession: "Terminer la Session",
    activeWalk: "Marche Active",
    steps: "Pas",
    distance: "Distance",
    calories: "Calories",
    time: "Temps",
    finishWalk: "Terminer la Marche",
    trainingSession: "Session d'Entraînement",
    completedSets: "Séries Complétées",
    finishWorkout: "Terminer l'Entraînement",
    freeForever: "Gratuit à Jamais",
    welcomeBack: "Bon retour,",
    pressEnter: "Appuyez sur Entrée pour sauvegarder",
    underDevelopment: "L'application est en développement",
    somethingExciting: "Quelque chose d'excitant arrive bientôt...",
    relaxation: "Relaxation",
    focus: "Concentration",
    deepsleep: "Sommeil Profond",
    antistress: "Anti-Stress",
    logout: "Déconnexion",
    logoutConfirm: "Êtes-vous sûr de vouloir vous déconnecter ?",
    friends: "Amis",
    friendsDesc: "Connectez-vous avec votre cercle de bien-être",
    noFriends: "Pas encore d'amis ajoutés",
    addFriend: "Ajouter un Ami",
    searchFriends: "Rechercher des amis...",
    prestigeDesc: "Maître de toutes les disciplines du bien-être",
    beginnerDesc: "Votre voyage vient de commencer",
    sleepMaster: "Maître du Sommeil",
    sleepMasterDesc: "Suivez 7 jours de sommeil de qualité",
    meditationGuru: "Gourou de la Méditation",
    meditationGuruDesc: "Complétez 10 sessions de méditation",
    athlete: "Athlète",
    athleteDesc: "Complétez 5 sessions d'entraînement",
    explorer: "Explorateur",
    explorerDesc: "Marchez un total de 10 kilomètres",
    social: "Sociable",
    socialDesc: "Ajoutez votre premier ami",
    marathon: "Marathon",
    marathonDesc: "Marchez un total de 20 kilomètres",
    enlightened: "Éveillé",
    enlightenedDesc: "Complétez 60 sessions de méditation",
    showAchievements: "Afficher tous les succès",
    hideAchievements: "Masquer les succès",
    claim: "Réclamer",
    claimed: "Réclamé",
    progress: "Progrès",
    madeBy: "CRÉÉ PAR GLUSHKOV STUDIO",
    meditationDesc: "Écoutez les vagues et suivez le rythme",
    walkDesc: "Continuez à bouger pour suivre vos progrès",
    workoutDesc: "Concentrez-vous sur votre forme et votre intensité",
    customTimer: "Chronomètre Personnalisé (Premium)",
    plusDesc: "Obtenez des analyses avancées et des pistes exclusives gratuitement pendant la bêta.",
    betaAccess: "Accès Bêta Gratuit",
    referDesc: "Invitez des amis via votre lien unique et gagnez des points communautaires pour des badges exclusifs (max 10).",
    linkCopied: "Lien de parrainage copié !",
    newsTitle: "Assistant IA Bêta",
    newsContent: "Tunzok a officiellement ajouté un assistant IA à la plateforme ! Actuellement en test bêta, cet assistant vous aidera à suivre votre parcours de bien-être plus efficacement.",
    weightPlaceholder: "kg",
    heightPlaceholder: "cm",
    agePlaceholder: "ans",
    notePlaceholder: "Écrivez quelque chose pour vous...",
    music: "Musique",
    km: "km",
    kcal: "kcal",
    googleLogin: "Continuer avec Google",
    notifications: "Notifications",
    noNotifications: "Aucune nouvelle notification",
    markAllRead: "Tout marquer comme lu",
    clearAll: "Tout effacer",
    newAchievement: "Nouveau Succès Débloqué !",
    welcomeNotification: "Bienvenue sur Tunzok ! Commencez votre voyage aujourd'hui.",
    register: "S'inscrire",
    login: "Se connecter",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    passwordRules: "Min 10 caractères et 2 chiffres",
    passwordsDoNotMatch: "Les mots de passe ne correspondent pas",
    usernameTaken: "Nom d'utilisateur déjà pris",
    captchaTitle: "Sélectionnez le bon chiffre",
    createAccount: "Créer un compte",
    forgotPassword: "Mot de passe oublié ?",
    forgotPasswordDesc: "La réinitialisation du mot de passe est en cours de développement",
    registrationSuccess: "Inscription réussie ! Bienvenue dans la famille.",
    loginSuccess: "Bon retour ! Ravi de vous revoir.",
    invalidCredentials: "Nom d'utilisateur ou mot de passe invalide",
    fillAllFields: "Veuillez remplir tous les champs obligatoires",
    or: "ou",
    confirm: "Confirmer",
    cancel: "Annuler",
    premiumFeatures: "Fonctions Premium",
    premiumPrice: "29 $ / mois",
    premiumBenefit1: "Analyse mensuelle du sommeil",
    premiumBenefit2: "Temps et musique personnalisés en méditation",
    premiumBenefit3: "Ajouter plus de 20 amis",
    premiumBenefit4: "+50 EXP chaque mois",
    showMore: "Afficher Plus",
    showLess: "Afficher Moins",
    levelInfoTitle: "Système de Niveaux",
    levelInfoDesc: "Il y a 100 niveaux au total. Atteignez le niveau 50 pour 48h de Premium, et le niveau 100 pour 1 mois de Premium. Des cadeaux spéciaux tous les 10 niveaux !",
    exp: "EXP",
    level: "Niveau",
    levelUp: "Niveau Supérieur !",
    aiAssistant: "Assistant IA",
    mayChatGreeting: "Salut, comment puis-je t'aider ?",
    buyTokens: "Acheter des Jetons",
    spinWheel: "Lancer la Roue",
    wheelReward: "Vous avez gagné {amount} requêtes !",
    noRequests: "Plus de requêtes",
    requestsLeft: "Requêtes restantes : {amount}",
    spinAgainIn: "Relancer dans {time}",
    mayChatDesc: "MayChat est un assistant IA par Glushkov Studio.",
    active: "Actif",
    upgrade: "Améliorer",
    plus: "Plus",
    light: "Clair",
    dark: "Sombre",
    close: "Fermer",
    typeMessage: "Tapez un message...",
    byStudio: "par Glushkov Studio",
    requestsDesc: "50 requêtes mensuelles + toutes les fonctions premium",
  },
};

const UnderDevelopment = ({ title, t }: { title: string; t: (k: string) => string; key?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center h-[60vh] text-center px-4"
  >
    <h2 className="text-3xl font-bold mb-4 neon-text">{title}</h2>
    <p className="text-secondary text-lg">{t('underDevelopment')}</p>
    <div className="mt-8 p-4 glass-card neon-border">
      <p className="text-sm italic text-primary">{t('somethingExciting')}</p>
    </div>
  </motion.div>
);

const SleepCard = ({ t, onActivityComplete, isPremium }: { t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void; isPremium: boolean }) => {
  const [startTime, setStartTime] = useState(() => localStorage.getItem('tunzok_sleep_start') || '');
  const [endTime, setEndTime] = useState(() => localStorage.getItem('tunzok_sleep_end') || '');
  const [lastSleep, setLastSleep] = useState<{ duration: string; date: string } | null>(() => {
    const saved = localStorage.getItem('tunzok_last_sleep');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('tunzok_sleep_start', startTime);
  }, [startTime]);

  useEffect(() => {
    localStorage.setItem('tunzok_sleep_end', endTime);
  }, [endTime]);

  useEffect(() => {
    if (lastSleep) {
      localStorage.setItem('tunzok_last_sleep', JSON.stringify(lastSleep));
    }
  }, [lastSleep]);

  const calculateDuration = () => {
    if (!startTime || !endTime) return;
    const start = new Date(`2000-01-01T${startTime}`);
    let end = new Date(`2000-01-01T${endTime}`);
    
    if (end < start) {
      end = new Date(`2000-01-02T${endTime}`);
    }
    
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    setLastSleep({
      duration: `${hours}h ${minutes}m`,
      date: new Date().toLocaleDateString()
    });

    // Update achievements
    onActivityComplete('beginner', 1);
    onActivityComplete('sleepMaster', 1);
  };

  return (
    <div className="glass-card p-6 neon-border mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Moon className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">{t('sleepTracker')}</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-[10px] text-secondary uppercase font-bold tracking-wider mb-2">{t('sleepStart')}</label>
          <input 
            type="time" 
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 focus:border-purple-500 outline-none transition-all text-sm text-primary"
          />
        </div>
        <div>
          <label className="block text-[10px] text-secondary uppercase font-bold tracking-wider mb-2">{t('wakeUp')}</label>
          <input 
            type="time" 
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 focus:border-purple-500 outline-none transition-all text-sm text-primary"
          />
        </div>
      </div>

      <button 
        onClick={calculateDuration}
        className="w-full py-4 bg-purple-600 text-white font-bold rounded-xl mb-6 hover:bg-purple-500 transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98]"
      >
        {t('saveEntry')}
      </button>

      {lastSleep && (
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10 mb-6 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">{t('lastSleep')} ({lastSleep.date})</p>
            <p className="text-2xl font-bold text-purple-400">{lastSleep.duration}</p>
          </div>
          <div className="p-2 bg-purple-500/10 rounded-full">
            <Clock className="text-purple-400" size={16} />
          </div>
        </div>
      )}

      <div className="relative group overflow-hidden rounded-xl">
        {!isPremium && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center">
            <Sparkles className="text-purple-400 mb-2" size={20} />
            <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{t('tunZokPlus')}</p>
          </div>
        )}
        <div className="p-4 border border-secondary/5 rounded-xl opacity-40">
          <p className="text-xs font-bold mb-3 text-secondary uppercase tracking-wider">{t('monthlyAnalytics')}</p>
          <div className="h-20 flex items-end gap-1.5">
            {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-purple-500/30 rounded-t-sm" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MeditationModal = ({ isOpen, onClose, mode, t, onActivityComplete, isPremium }: { isOpen: boolean; onClose: () => void; mode: string; t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void; isPremium: boolean }) => {
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    if (isOpen) {
      const interval = setInterval(() => {
        setPhase(p => p === 'inhale' ? 'exhale' : 'inhale');
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const handleEnd = () => {
    onActivityComplete('meditationGuru', 1);
    onActivityComplete('enlightened', 1);
    onActivityComplete('beginner', 1);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl"
      onClick={onClose}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/10 blur-[150px] rounded-full animate-pulse" />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-[#0a0a0a]/95 backdrop-blur-2xl p-8 md:p-12 flex flex-col items-center text-center border border-white/10 rounded-[2.5rem] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-[0.2em]">{t(mode.toLowerCase().replace(' ', '')) || mode}</h2>
        <p className="text-secondary mb-12 text-sm font-medium">{t('meditationDesc')}</p>

        <motion.div 
          key={phase}
          initial={{ scale: phase === 'inhale' ? 0.85 : 1.15, opacity: 0.5 }}
          animate={{ scale: phase === 'inhale' ? 1.15 : 0.85, opacity: 1 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-64 h-64 rounded-full border border-purple-500/20 flex items-center justify-center mb-12 relative"
        >
          <div className="absolute inset-0 rounded-full bg-purple-500/5 animate-ping" />
          <div className="absolute inset-4 rounded-full border border-purple-500/10" />
          <span className="text-3xl font-black uppercase tracking-[0.15em] neon-text">{t(phase)}</span>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <button className="flex items-center justify-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group relative">
            <Clock size={18} className="text-purple-400" />
            <span className="font-bold text-xs text-primary">{t('time')}</span>
            {!isPremium && (
              <div className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-purple-600 rounded text-[8px] font-black uppercase tracking-widest text-white shadow-lg">
                {t('plus')}
              </div>
            )}
          </button>
          <button className="flex items-center justify-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group relative">
            <Music size={18} className="text-purple-400" />
            <span className="font-bold text-xs text-primary">{t('music')}</span>
            {!isPremium && (
              <div className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-purple-600 rounded text-[8px] font-black uppercase tracking-widest text-white shadow-lg">
                {t('plus')}
              </div>
            )}
          </button>
        </div>

        <button 
          onClick={handleEnd}
          className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-purple-500/20 active:scale-95"
        >
          {t('endSession')}
        </button>
      </motion.div>
    </motion.div>
  );
};

const WalkModal = ({ isOpen, onClose, onSave, t, onActivityComplete }: { isOpen: boolean; onClose: () => void; onSave: (walk: any) => void; t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void }) => {
  const [steps, setSteps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const lastAccel = useRef({ x: 0, y: 0, z: 0 });
  const lastStepTime = useRef(0);

  useEffect(() => {
    let interval: any;
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    if (!isOpen) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.accelerationIncludingGravity;
      if (!accel) return;

      const x = accel.x || 0;
      const y = accel.y || 0;
      const z = accel.z || 0;

      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const delta = Math.abs(magnitude - 9.8); // Simple threshold

      const now = Date.now();
      if (delta > 3 && now - lastStepTime.current > 300) {
        setSteps(s => s + 1);
        lastStepTime.current = now;
      }
    };

    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('devicemotion', handleMotion);
          }
        });
    } else {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isOpen]);

  if (!isOpen) return null;

  const distance = (steps * 0.000762).toFixed(2);
  const calories = (steps * 0.04).toFixed(1);
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    onSave({
      type: 'walk',
      steps,
      distance,
      calories,
      duration: formatTime(seconds),
      date: new Date().toLocaleString()
    });
    
    // Update achievements
    onActivityComplete('explorer', parseFloat(distance));
    onActivityComplete('marathon', parseFloat(distance));
    onActivityComplete('beginner', 1);
    
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-[#0a0a0a]/95 backdrop-blur-2xl p-8 md:p-12 flex flex-col items-center text-center border border-white/10 rounded-[2.5rem] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-widest">{t('activeWalk')}</h2>
        <p className="text-secondary mb-12 text-sm">{t('walkDesc')}</p>

        <div className="w-56 h-56 rounded-full border-2 border-purple-500/20 flex flex-col items-center justify-center mb-12 relative">
          <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin" style={{ animationDuration: '3s' }} />
          <Footprints size={40} className="text-purple-400 mb-2" />
          <span className="text-4xl font-black neon-text">{steps}</span>
          <span className="text-[10px] uppercase font-bold text-secondary tracking-widest">{t('steps')}</span>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full mb-10">
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">{t('distance')}</p>
            <p className="text-lg font-bold text-primary">{distance}<span className="text-[10px] ml-1">{t('km')}</span></p>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">{t('calories')}</p>
            <p className="text-lg font-bold text-primary">{calories}<span className="text-[10px] ml-1">{t('kcal')}</span></p>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">{t('time')}</p>
            <p className="text-lg font-bold text-primary">{formatTime(seconds)}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button className="w-full py-4 bg-white/5 border border-white/5 rounded-xl opacity-50 cursor-not-allowed flex items-center justify-center gap-2">
            <Clock size={16} />
            <span className="font-bold text-[10px] uppercase tracking-widest">{t('customTimer')}</span>
          </button>
          <button 
            onClick={handleFinish}
            className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-purple-500/20 active:scale-95"
          >
            {t('finishWalk')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const WorkoutModal = ({ isOpen, onClose, onSave, t, onActivityComplete }: { isOpen: boolean; onClose: () => void; onSave: (workout: any) => void; t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void }) => {
  const [seconds, setSeconds] = useState(0);
  const [sets, setSets] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval: any;
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isOpen) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    onSave({
      type: 'workout',
      sets,
      duration: formatTime(seconds),
      date: new Date().toLocaleString()
    });

    // Update achievements
    onActivityComplete('athlete', 1);
    onActivityComplete('beginner', 1);

    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-[#0a0a0a]/95 backdrop-blur-2xl p-8 md:p-12 flex flex-col items-center text-center border border-white/10 rounded-[2.5rem] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-widest">{t('trainingSession')}</h2>
        <p className="text-secondary mb-12 text-sm">{t('workoutDesc')}</p>

        <div className="w-56 h-56 rounded-full border-2 border-purple-500/20 flex flex-col items-center justify-center mb-12 relative">
          <Dumbbell size={40} className="text-purple-400 mb-2" />
          <span className="text-4xl font-black neon-text">{formatTime(seconds)}</span>
          <span className="text-[10px] uppercase font-bold text-secondary tracking-widest">{t('time')}</span>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-2xl p-8 w-full mb-10 flex flex-col items-center">
          <p className="text-[10px] text-secondary uppercase font-bold mb-6 tracking-widest">{t('completedSets')}</p>
          <div className="flex items-center gap-10">
            <button onClick={() => setSets(s => Math.max(0, s - 1))} className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold hover:bg-white/20 transition-colors">-</button>
            <span className="text-6xl font-black text-primary">{sets}</span>
            <button onClick={() => setSets(s => s + 1)} className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-2xl font-bold hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/20">+</button>
          </div>
        </div>

        <button 
          onClick={handleFinish}
          className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-purple-500/20 active:scale-95"
        >
          {t('finishWorkout')}
        </button>
      </motion.div>
    </motion.div>
  );
};

const ActivityCard = ({ t, onActivityComplete }: { t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void }) => {
  const [isWalkOpen, setIsWalkOpen] = useState(false);
  const [isWorkoutOpen, setIsWorkoutOpen] = useState(false);
  const [history, setHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('tunzok_activity_history');
    return saved ? JSON.parse(saved) : [];
  });

  const saveActivity = (activity: any) => {
    const newHistory = [activity, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('tunzok_activity_history', JSON.stringify(newHistory));
  };

  return (
    <div className="glass-card p-6 neon-border mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Activity className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">{t('activities')}</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => setIsWalkOpen(true)}
          className="flex flex-col items-center gap-3 p-6 glass-card hover:bg-purple-500/10 transition-all border border-white/5 group"
        >
          <Footprints className="text-purple-400 group-hover:scale-110 transition-transform" size={32} />
          <span className="font-black uppercase tracking-widest text-[10px]">{t('addWalk')}</span>
        </button>
        <button 
          onClick={() => setIsWorkoutOpen(true)}
          className="flex flex-col items-center gap-3 p-6 glass-card hover:bg-purple-500/10 transition-all border border-white/5 group"
        >
          <Dumbbell className="text-purple-400 group-hover:scale-110 transition-transform" size={32} />
          <span className="font-black uppercase tracking-widest text-[10px]">{t('addWorkout')}</span>
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 px-1">
          <h4 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em]">{t('activityHistory')}</h4>
          <History size={14} className="text-secondary/40" />
        </div>
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-secondary/40 italic px-1">{t('noActivities')}</p>
          ) : (
            history.map((item, i) => (
              <div key={i} className="p-4 bg-secondary/5 rounded-xl border border-secondary/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {item.type === 'walk' ? <Footprints size={16} className="text-purple-400" /> : <Dumbbell size={16} className="text-purple-400" />}
                  <div>
                    <p className="text-xs font-bold text-primary uppercase tracking-wider">
                      {item.type === 'walk' ? `${t('activeWalk')}: ${item.steps} ${t('steps')}` : `${t('trainingSession')}: ${item.sets} ${t('completedSets')}`}
                    </p>
                    <p className="text-[10px] text-secondary">{item.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-purple-400">{item.duration}</p>
                  {item.distance && <p className="text-[8px] text-secondary uppercase font-bold">{item.distance} {t('km')}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {isWalkOpen && <WalkModal isOpen={isWalkOpen} onClose={() => setIsWalkOpen(false)} onSave={saveActivity} t={t} onActivityComplete={onActivityComplete} />}
        {isWorkoutOpen && <WorkoutModal isOpen={isWorkoutOpen} onClose={() => setIsWorkoutOpen(false)} onSave={saveActivity} t={t} onActivityComplete={onActivityComplete} />}
      </AnimatePresence>
    </div>
  );
};

const MeditationCard = ({ t, onActivityComplete, user }: { t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void; user: any }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState('');
  const isPremium = user?.premiumUntil ? new Date(user.premiumUntil) > new Date() : false;
  const [history, setHistory] = useState<{ mode: string; time: string }[]>(() => {
    const saved = localStorage.getItem('tunzok_meditation_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('tunzok_meditation_stats');
    return saved ? JSON.parse(saved) : { sessions: 0, minutes: 0 };
  });

  useEffect(() => {
    localStorage.setItem('tunzok_meditation_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('tunzok_meditation_stats', JSON.stringify(stats));
  }, [stats]);

  const startMeditation = (mode: string) => {
    setSelectedMode(mode);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    const newSession = { 
      mode: selectedMode, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    setHistory([newSession, ...history].slice(0, 5));
    setStats(prev => ({
      sessions: prev.sessions + 1,
      minutes: prev.minutes + 5 // Assuming 5 min sessions for demo
    }));
  };

  const modes = ['Relaxation', 'Focus', 'Deep Sleep', 'Anti-Stress'];

  return (
    <div className="glass-card p-6 neon-border">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Wind className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">{t('meditation')}</h3>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {modes.map(mode => (
          <button 
            key={mode}
            onClick={() => startMeditation(mode)}
            className="p-4 glass-card hover:bg-purple-500/10 transition-all text-sm font-bold border border-white/5 hover:border-purple-500/30 active:scale-95"
          >
            {t(mode.toLowerCase().replace(' ', '')) || mode}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
          <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">{t('sessionsToday')}</p>
          <p className="text-2xl font-bold text-purple-400">{stats.sessions}</p>
        </div>
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
          <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">{t('minutesToday')}</p>
          <p className="text-2xl font-bold text-purple-400">{stats.minutes}</p>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-4 px-1">{t('recentHistory')}</h4>
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-secondary/40 italic px-1">{t('noSessions')}</p>
          ) : (
            history.map((item, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-secondary/5 rounded-xl text-sm border border-secondary/5">
                <span className="font-medium text-primary">{t(item.mode.toLowerCase().replace(' ', '')) || item.mode}</span>
                <span className="text-secondary font-mono text-xs">{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MeditationModal 
            isOpen={isModalOpen} 
            onClose={handleClose} 
            mode={selectedMode} 
            t={t}
            onActivityComplete={onActivityComplete}
            isPremium={isPremium}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const HomeTab = ({ t, onActivityComplete, user }: { t: (k: string) => string; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void; user: any; key?: string }) => {
  const isPremium = user?.premiumUntil ? new Date(user.premiumUntil) > new Date() : false;
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center md:text-left uppercase tracking-tight">{t('home')}</h2>
      <SleepCard t={t} onActivityComplete={onActivityComplete} isPremium={isPremium} />
      <ActivityCard t={t} onActivityComplete={onActivityComplete} />
      <MeditationCard t={t} onActivityComplete={onActivityComplete} user={user} />
    </motion.div>
  );
};

const CommunityTab = ({ t }: { t: (k: string) => string; key?: string }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center uppercase tracking-tight">{t('community')}</h2>
      
      <div className="space-y-6">
        {/* News Card */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Sparkles className="text-purple-400" size={20} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm">{t('latestNews')}</h3>
          </div>
          
          <div className="p-6 bg-secondary/5 rounded-2xl border-l-4 border-purple-500">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-purple-400 text-sm">{t('newsTitle')}</span>
              <span className="text-[10px] text-secondary font-mono font-bold uppercase">Feb 23, 2026</span>
            </div>
            <p className="text-base leading-relaxed text-primary/80">
              {t('newsContent')}
            </p>
          </div>
        </div>

        {/* Contacts Card */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Mail className="text-purple-400" size={20} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('contacts')}</h3>
          </div>
          
          <div className="space-y-4">
            <a href="mailto:tunzok@bk.ru" className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl hover:bg-secondary/10 transition-all group">
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-secondary group-hover:text-purple-400" />
                <span className="text-sm font-medium text-primary">tunzok@bk.ru</span>
              </div>
              <ExternalLink size={14} className="text-secondary/40" />
            </a>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: Send, label: 'Telegram', href: 'https://t.me/tunzok', color: 'text-blue-400' },
                { icon: Youtube, label: 'YouTube', href: 'https://youtube.com/@tunzok?si=j_uUTYUw2z9wH0rB', color: 'text-red-500' },
                { icon: Video, label: 'TikTok', href: 'https://www.tiktok.com/@tunzok?_r=1&_t=ZS-948u81892ay', color: 'text-pink-500' }
              ].map((social, idx) => (
                <a 
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-4 bg-secondary/5 rounded-xl hover:bg-secondary/10 transition-all group"
                >
                  <social.icon size={24} className={`${social.color} group-hover:scale-110 transition-transform`} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-secondary">{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ACHIEVEMENTS_LIST = [
  { id: 'prestige', titleKey: 'prestige', descKey: 'prestigeDesc', target: 1, icon: Trophy, color: 'text-purple-400', bgColor: 'bg-purple-500/10' },
  { id: 'beginner', titleKey: 'beginner', descKey: 'beginnerDesc', target: 1, icon: Sparkles, color: 'text-green-400', bgColor: 'bg-green-500/10' },
  { id: 'sleepMaster', titleKey: 'sleepMaster', descKey: 'sleepMasterDesc', target: 7, icon: Moon, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
  { id: 'meditationGuru', titleKey: 'meditationGuru', descKey: 'meditationGuruDesc', target: 10, icon: Wind, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10' },
  { id: 'athlete', titleKey: 'athlete', descKey: 'athleteDesc', target: 5, icon: Dumbbell, color: 'text-red-400', bgColor: 'bg-red-500/10' },
  { id: 'explorer', titleKey: 'explorer', descKey: 'explorerDesc', target: 10, icon: Footprints, color: 'text-orange-400', bgColor: 'bg-orange-500/10' },
  { id: 'social', titleKey: 'social', descKey: 'socialDesc', target: 1, icon: Users, color: 'text-pink-400', bgColor: 'bg-pink-500/10' },
  { id: 'marathon', titleKey: 'marathon', descKey: 'marathonDesc', target: 20, icon: Footprints, color: 'text-amber-400', bgColor: 'bg-amber-500/10' },
  { id: 'enlightened', titleKey: 'enlightened', descKey: 'enlightenedDesc', target: 60, icon: Wind, color: 'text-sky-400', bgColor: 'bg-sky-500/10' },
];

const ProfileTab = ({ user, onUpdateUser, t, achievementProgress, onClaimAchievement, addNotification, onActivityComplete }: { user: any; onUpdateUser: (u: any) => void; t: (k: string) => string; achievementProgress: any; onClaimAchievement: (id: string) => void; addNotification: (t: string, m: string, type?: any) => void; onActivityComplete: (id: string, amount?: number, isAbsolute?: boolean) => void; key?: string }) => {
  const [metrics, setMetrics] = useState(() => {
    const saved = localStorage.getItem('tunzok_metrics');
    if (saved) return JSON.parse(saved);
    if (user) {
      return {
        weight: user.weight || '',
        height: user.height || '',
        age: user.age || '',
        note: user.note || ''
      };
    }
    return { weight: '', height: '', age: '', note: '' };
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const hasAddedFriend = (achievementProgress.social?.current || 0) >= 1;
  const [tempName, setTempName] = useState(user?.name || '');
  const [isLevelInfoOpen, setIsLevelInfoOpen] = useState(false);
  const [isPremiumExpanded, setIsPremiumExpanded] = useState(false);

  const expToNextLevel = 200;
  const currentExp = user?.exp || 0;
  const currentLevel = user?.level || 1;
  const progress = (currentExp / expToNextLevel) * 100;

  const isPremium = user?.premiumUntil ? new Date(user.premiumUntil) > new Date() : false;

  useEffect(() => {
    if (user) setTempName(user.name);
  }, [user?.name]);

  useEffect(() => {
    if (user) {
      onUpdateUser({ ...user, ...metrics });
    }
  }, [metrics]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNameSubmit = () => {
    if (user && tempName.trim()) {
      onUpdateUser({ ...user, name: tempName });
      setIsEditingName(false);
    }
  };

  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center h-[60vh] px-4"
      >
        <h2 className="text-3xl font-black mb-10 neon-text uppercase tracking-tight">{t('profile')}</h2>
        
        <button 
          className="flex items-center gap-4 px-10 py-5 glass-card hover:bg-white/10 transition-all duration-300 neon-border group active:scale-95"
        >
          <User className="text-purple-400" size={20} />
          <span className="font-black uppercase tracking-widest text-sm">{t('login')} / {t('register')}</span>
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black neon-text uppercase tracking-tight">{t('profile')}</h2>
        <div className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full">
          <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{t('freeForever')}</span>
        </div>
      </div>
      
      <div className="space-y-6">
        {/* User Info */}
        <div className="glass-card p-10 neon-border flex flex-col items-center text-center gap-6">
          <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-32 h-32 rounded-full border-4 border-purple-500 shadow-xl shadow-purple-500/30 object-cover transition-transform group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={24} className="text-white" />
            </div>
            <div className="absolute bottom-1 right-2 w-8 h-8 bg-green-500 border-4 var(--bg-color) rounded-full shadow-lg" />
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>
          <div className="w-full">
            <p className="text-[10px] text-secondary uppercase font-black tracking-[0.3em] mb-2">{t('welcomeBack')}</p>
            {isEditingName ? (
              <div className="flex flex-col items-center gap-3">
                <input 
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleNameSubmit}
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                  autoFocus
                  className="text-3xl font-black text-center bg-secondary/5 border-b-2 border-purple-500 outline-none text-primary w-full max-w-xs py-1"
                />
                <p className="text-[10px] text-secondary/50 uppercase font-bold">{t('pressEnter')}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <p 
                  className="text-4xl font-black text-primary cursor-pointer hover:text-purple-400 transition-colors"
                  onClick={() => setIsEditingName(true)}
                >
                  {user.name}
                </p>
                
                {/* Level System */}
                <div className="flex items-center gap-4 w-full max-w-xs">
                  <div className="relative group">
                    <div className="w-12 h-12 rounded-full border-2 border-purple-500 flex items-center justify-center bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                      <span className="text-sm font-black text-purple-400">{currentLevel}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-black text-secondary uppercase tracking-widest">{t('exp')}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-purple-400">{currentExp} / {expToNextLevel}</span>
                        <button 
                          onClick={() => setIsLevelInfoOpen(true)}
                          className="text-secondary hover:text-purple-400 transition-colors"
                        >
                          <Info size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="h-2.5 bg-secondary/10 rounded-full overflow-hidden wave-container border border-white/5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-gradient-to-r from-purple-600 to-purple-400 relative"
                      >
                        <div className="wave" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <LevelInfoModal isOpen={isLevelInfoOpen} onClose={() => setIsLevelInfoOpen(false)} t={t} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Physical Metrics */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-6">
              <Activity className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm">{t('physicalMetrics')}</h3>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">{t('weight')}</label>
                <input 
                  type="text" 
                  placeholder={t('weightPlaceholder')}
                  value={metrics.weight}
                  onChange={(e) => setMetrics({...metrics, weight: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">{t('height')}</label>
                <input 
                  type="text" 
                  placeholder={t('heightPlaceholder')}
                  value={metrics.height}
                  onChange={(e) => setMetrics({...metrics, height: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">{t('age')}</label>
                <input 
                  type="text" 
                  placeholder={t('agePlaceholder')}
                  value={metrics.age}
                  onChange={(e) => setMetrics({...metrics, age: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-[8px] text-secondary uppercase font-bold mb-1">{t('personalNote')}</label>
              <textarea 
                placeholder={t('notePlaceholder')}
                value={metrics.note}
                onChange={(e) => setMetrics({...metrics, note: e.target.value})}
                className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-3 text-xs focus:border-purple-500 outline-none h-20 resize-none text-primary"
              />
            </div>
          </div>

          {/* Achievements */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm">{t('achievements')}</h3>
            </div>
            <div className="space-y-4">
              {ACHIEVEMENTS_LIST.slice(0, showAllAchievements ? ACHIEVEMENTS_LIST.length : 2).map((ach) => {
                const progress = achievementProgress[ach.id] || { current: 0, claimed: false };
                const isCompleted = progress.current >= ach.target;
                const percent = Math.min(100, (progress.current / ach.target) * 100);
                
                return (
                  <div key={ach.id} className="flex flex-col gap-3 p-5 bg-secondary/5 rounded-2xl border border-secondary/5 group relative overflow-hidden hover:bg-secondary/10 transition-all">
                    {progress.claimed && (
                      <div className="absolute top-0 right-0 px-3 py-1 bg-purple-500 text-[8px] font-black uppercase tracking-widest text-white rounded-bl-lg shadow-lg shadow-purple-500/20">
                        {t('claimed')}
                      </div>
                    )}
                    <div className="flex items-start gap-4">
                      <div className={`p-3 ${ach.bgColor} rounded-2xl shadow-inner`}>
                        <ach.icon size={20} className={ach.color} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-black uppercase tracking-wider mb-1 text-primary group-hover:text-purple-400 transition-colors">{t(ach.titleKey)}</p>
                        <p className="text-[10px] text-secondary leading-relaxed font-medium">{t(ach.descKey)}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest">
                        <span className="text-secondary/60">{t('progress')}</span>
                        <span className="text-purple-400 font-mono">{progress.current} / {ach.target}</span>
                      </div>
                      <div className="h-2 w-full bg-secondary/10 rounded-full overflow-hidden p-[1px]">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          className={`h-full rounded-full ${isCompleted ? 'bg-gradient-to-r from-purple-600 to-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.6)]' : 'bg-purple-500/30'}`}
                        />
                      </div>
                    </div>

                    {isCompleted && !progress.claimed && (
                      <button 
                        onClick={() => onClaimAchievement(ach.id)}
                        className="mt-3 w-full py-3 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all active:scale-95 shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50"
                      >
                        {t('claim')}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => setShowAllAchievements((visible) => !visible)}
              className="mt-5 w-full py-3 rounded-xl border border-purple-400/25 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
            >
              {showAllAchievements ? t('hideAchievements') : t('showAchievements')}
              <Plus size={13} className={`transition-transform duration-300 ${showAllAchievements ? 'rotate-45' : ''}`} />
            </button>
          </div>

          {/* Friends Card */}
          <div className="glass-card p-8 neon-border flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <Users className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('friends')}</h3>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <div className="w-16 h-16 bg-secondary/5 rounded-full flex items-center justify-center mb-4 border border-secondary/10">
                <Users size={24} className="text-secondary/30" />
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">{t('friendsDesc')}</p>
              <p className="text-[10px] text-secondary mb-6">{t('noFriends')}</p>
              
              <div className="w-full space-y-3">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder={t('searchFriends')}
                    className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-[10px] focus:border-purple-500 outline-none text-primary"
                  />
                </div>
                <button
                  onClick={() => {
                    onActivityComplete('social', 1, true);
                  }}
                  disabled={hasAddedFriend}
                  className="w-full py-3 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 rounded-xl text-purple-400 text-[10px] font-black uppercase tracking-widest transition-all disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {hasAddedFriend ? t('claimed') : t('addFriend')}
                </button>
              </div>
            </div>
          </div>

          {/* Tunzok Plus Card */}
          <div className="glass-card p-8 border border-purple-500/20 bg-purple-500/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2">
              <Sparkles size={16} className="text-purple-400/40" />
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Sparkles className="text-purple-400" size={20} />
                <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('tunZokPlus')}</h3>
              </div>
              {isPremium && (
                <div className="px-2 py-0.5 bg-green-500/20 border border-green-500/30 rounded-full">
                  <span className="text-[8px] font-black text-green-400 uppercase tracking-widest">{t('active')}</span>
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              <div className={`space-y-2 overflow-hidden transition-all duration-500 ${isPremiumExpanded ? 'max-h-96' : 'max-h-20'}`}>
                <p className="text-xs text-secondary leading-relaxed italic mb-4">
                  {t('plusDesc')}
                </p>
                <ul className="space-y-2">
                  {[1, 2, 3, 4].map(i => (
                    <li key={i} className="flex items-center gap-2 text-[10px] text-primary font-medium">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      {t(`premiumBenefit${i}`)}
                    </li>
                  ))}
                </ul>
              </div>
              
              <button 
                onClick={() => setIsPremiumExpanded(!isPremiumExpanded)}
                className="text-[10px] font-black text-purple-400 uppercase tracking-widest hover:text-purple-300 transition-colors flex items-center gap-1"
              >
                {isPremiumExpanded ? t('showLess') : t('showMore')}
                <Plus size={10} className={`transition-transform duration-300 ${isPremiumExpanded ? 'rotate-45' : ''}`} />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="py-2 px-4 bg-purple-500/20 rounded-lg inline-block">
                <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">{isPremium ? t('premiumPrice') : t('betaAccess')}</span>
              </div>
              {!isPremium && (
                <button className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-purple-500/20 active:scale-95">
                  {t('upgrade')}
                </button>
              )}
            </div>
          </div>

          {/* Referral Card */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-4">
              <Share2 className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('referSave')}</h3>
            </div>
            <p className="text-xs text-secondary mb-6 leading-relaxed">
              {t('referDesc')}
            </p>
            <button 
              onClick={() => {
                const link = `https://tunzok.app/ref/${user.name.toLowerCase().replace(' ', '-')}`;
                navigator.clipboard.writeText(link);
                addNotification(t('referSave'), t('linkCopied'), 'achievement');
              }}
              className="w-full py-3 bg-secondary/5 hover:bg-secondary/10 border border-secondary/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 text-primary"
            >
              <Share2 size={14} />
              {t('copyLink')}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SettingsTab = ({ theme, onThemeChange, onDeleteAccount, onLogout, lang, onLangChange, t }: { theme: string; onThemeChange: (t: string) => void; onDeleteAccount: () => void; onLogout: () => void; lang: Language; onLangChange: (l: Language) => void; t: (k: string) => string; key?: string }) => {
  const handleDelete = () => {
    onDeleteAccount();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center md:text-left uppercase tracking-tight">{t('settings')}</h2>

      <div className="space-y-6">
        {/* Language */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <span className="text-purple-400 font-black text-xs tracking-tighter">A/あ</span>
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('language')}</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3">
            {(['English', 'Spanish', 'Japanese', 'Serbian', 'Russian', 'French'] as Language[]).map(l => (
              <button 
                key={l}
                onClick={() => onLangChange(l)}
                className={`p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${l === lang ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-secondary/5 text-secondary hover:bg-secondary/10'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Sun className="text-purple-400" size={18} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">{t('theme')}</h3>
          </div>
          <div className="flex gap-3">
            {(['Light', 'Dark'] as const).map(themeOption => (
              <button 
                key={themeOption}
                onClick={() => onThemeChange(themeOption)}
                className={`flex-1 p-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${themeOption === theme ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-secondary/5 text-secondary hover:bg-secondary/10'}`}
              >
                {t(themeOption.toLowerCase())}
              </button>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-card p-8 border border-red-500/20 bg-red-500/5">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-red-500/10 rounded-xl">
              <X className="text-red-500" size={18} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-red-500">{t('dangerZone')}</h3>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              onClick={onLogout}
              className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-primary font-black uppercase tracking-widest text-[10px] transition-all active:scale-95"
            >
              {t('logout')}
            </button>
            <button 
              onClick={handleDelete}
              className="w-full py-4 border border-red-500/30 text-red-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-500 hover:text-white transition-all active:scale-[0.98]"
            >
              {t('deleteAccount')}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AuthScreen = ({ 
  onAuthSuccess, 
  t, 
  addNotification,
  sanitizeInput,
  validatePassword,
  isRateLimited
}: { 
  onAuthSuccess: (user: any) => void; 
  t: (k: string) => string; 
  addNotification: (title: string, message: string, type?: any) => void;
  sanitizeInput: (v: string) => string;
  validatePassword: (p: string) => boolean;
  isRateLimited: () => boolean;
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    weight: '',
    height: '',
    age: '',
    note: '',
    avatar: `https://picsum.photos/seed/${Math.random()}/200/200`
  });
  const [error, setError] = useState('');
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);
  
  // Captcha state
  const [captcha, setCaptcha] = useState<{ options: number[]; target: number } | null>(null);
  const [selectedCaptcha, setSelectedCaptcha] = useState<number | null>(null);
  const captchaSolved = captcha !== null && selectedCaptcha === captcha.target;

  const generateCaptcha = () => {
    const options = Array.from({ length: 4 }, () => Math.floor(Math.random() * 100));
    const target = options[Math.floor(Math.random() * 4)];
    setCaptcha({ options, target });
    setSelectedCaptcha(null);
  };

  useEffect(() => {
    if (isRegister) generateCaptcha();
  }, [isRegister]);

  const checkUsername = async (name: string) => {
    // User documents intentionally do not allow public list/query access.
    // The deterministic Firebase email below is the uniqueness check.
    const safeName = sanitizeInput(name).trim();
    setUsernameExists(false);
    setIsCheckingUsername(Boolean(safeName) && safeName.length < 3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameSafe = sanitizeInput(formData.username).toLowerCase();
    const hexUsername = Array.from(usernameSafe).map(c => c.charCodeAt(0).toString(16)).join('');
    const email = `u_${hexUsername}@tunzok.app`;

    setError('');
    setUsernameExists(false);

    if (isRegister) {
      if (!formData.username || !formData.password || !formData.confirmPassword) {
        setError(t('fillAllFields'));
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError(t('passwordsDoNotMatch'));
        return;
      }
      if (!validatePassword(formData.password)) {
        setError("Password must be 10+ chars, include numbers, upper/lower case and special symbols");
        return;
      }
      if (!captchaSolved) {
        setError(t('captchaTitle'));
        return;
      }

      try {
        const fbRes = await createUserWithEmailAndPassword(auth, email, formData.password);
        
        const premiumUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        const userData = {
          name: formData.username,
          username: formData.username,
          avatar: `https://picsum.photos/seed/${fbRes.user.uid}/200/200`,
          weight: "",
          height: "",
          age: "",
          note: "",
          exp: 0,
          level: 1,
          premiumUntil,
          aiRequests: 10,
          lastWheelSpin: null,
          createdAt: serverTimestamp()
        };

        await setDoc(doc(db, "users", fbRes.user.uid), userData);
        addNotification(t('welcome'), t('registrationSuccess'), 'update');
        onAuthSuccess(userData);
      } catch (err: any) {
        console.error(err);
        setError(err.code === 'auth/email-already-in-use' ? t('usernameTaken') : 'Registration failed');
      }
    } else {
      try {
        const fbRes = await signInWithEmailAndPassword(auth, email, formData.password);
        const userDoc = await getDoc(doc(db, "users", fbRes.user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          addNotification(t('welcome'), t('loginSuccess'), 'update');
          onAuthSuccess(userData);
        } else {
          setError(t('invalidCredentials'));
        }
      } catch (err: any) {
        console.error(err);
        setError(t('invalidCredentials'));
      }
    }
  };

  const handleGoogleLogin = () => {
    setError('Вход через Google временно отключён. Используйте логин и пароль.');
  };

  const handleGuestLogin = async () => {
    setError('');
    try {
      const result = await signInAnonymously(auth);
      onAuthSuccess({
        id: result.user.uid,
        name: 'Гость',
        username: `guest_${result.user.uid.slice(0, 8)}`,
        avatar: `https://picsum.photos/seed/${result.user.uid}/200/200`,
        exp: 0,
        level: 1,
        aiRequests: 5,
        premiumUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        lastWheelSpin: null
      });
    } catch (err: any) {
      console.error(err);
      setError(err.code === 'auth/operation-not-allowed'
        ? 'Гостевой вход ещё не включён в Firebase.'
        : 'Не удалось войти как гость. Попробуйте ещё раз.');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black overflow-y-auto py-10">
      <div className="neon-bg" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center gap-6 p-8 md:p-12 glass-card neon-border max-w-xl w-full mx-4"
      >
        <div className="w-20 h-20 relative">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            <defs>
              <linearGradient id="logoGradAuth" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#d946ef" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="none" stroke="url(#logoGradAuth)" strokeWidth="2" opacity="0.8" />
            <path d="M5 50 L15 50 L20 40 L25 60 L30 50 L35 50" fill="none" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M35 35 L75 35 L70 42 L58 42 L50 75 L42 75 L50 42 L35 42 Z" fill="url(#logoGradAuth)" stroke="white" strokeWidth="0.5" />
          </svg>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-black neon-text uppercase italic tracking-tighter mb-1">TUNZOK</h1>
          <p className="text-secondary text-xs font-medium uppercase tracking-widest">
            {isRegister ? t('register') : t('login')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {isRegister && (
            <div className="flex flex-col items-center mb-6">
              <div className="relative group cursor-pointer mb-2" onClick={() => setFormData({...formData, avatar: `https://picsum.photos/seed/${Math.random()}/200/200`})}>
                <img src={formData.avatar} alt="Avatar" className="w-20 h-20 rounded-full border-2 border-purple-500 object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera size={16} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-secondary uppercase font-bold">{t('welcomeBack')}</p>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('username')}</label>
              <input 
                type="text"
                value={formData.username}
                onChange={(e) => {
                  setFormData({...formData, username: e.target.value});
                  if (isRegister) checkUsername(e.target.value);
                }}
                className={`w-full bg-secondary/5 border ${usernameExists && isRegister ? 'border-red-500' : 'border-secondary/10'} rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary`}
                placeholder="Glushkov"
              />
              {usernameExists && isRegister && <p className="text-[8px] text-red-500 mt-1 uppercase font-bold">{t('usernameTaken')}</p>}
            </div>

            {isRegister && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('weight')}</label>
                  <input 
                    type="text"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                    placeholder={t('weightPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('height')}</label>
                  <input 
                    type="text"
                    value={formData.height}
                    onChange={(e) => setFormData({...formData, height: e.target.value})}
                    className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                    placeholder={t('heightPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('age')}</label>
                  <input 
                    type="text"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                    placeholder={t('agePlaceholder')}
                  />
                </div>
              </div>
            )}

            {isRegister && (
              <div>
                <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('personalNote')}</label>
                <input 
                  type="text"
                  value={formData.note}
                  onChange={(e) => setFormData({...formData, note: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                  placeholder={t('notePlaceholder')}
                />
              </div>
            )}

            <div className={isRegister ? "grid grid-cols-2 gap-3" : "space-y-3"}>
              <div>
                <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('password')}</label>
                <input 
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                  placeholder="••••••••••"
                />
                {isRegister && <p className="text-[8px] text-secondary/50 mt-1 uppercase font-bold">{t('passwordRules')}</p>}
              </div>
              {isRegister && (
                <div>
                  <label className="block text-[10px] text-secondary uppercase font-black tracking-widest mb-1">{t('confirmPassword')}</label>
                  <input 
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 text-xs focus:border-purple-500 outline-none text-primary"
                    placeholder="••••••••••"
                  />
                </div>
              )}
            </div>
          </div>

          {isRegister && captcha && (
            <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl">
              <p className="text-[10px] text-secondary uppercase font-black tracking-widest mb-3 text-center">
                {t('captchaTitle')}: <span className="text-purple-400 text-sm">{captcha.target}</span>
              </p>
              <div className="grid grid-cols-4 gap-2">
                {captcha.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedCaptcha(opt)}
                    className={`py-2 rounded-lg text-xs font-black transition-all ${
                      selectedCaptcha === opt 
                        ? (opt === captcha.target ? 'bg-green-500 text-white shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-red-500/20 text-red-400 border-red-500/50')
                        : 'bg-white/5 hover:bg-white/10 text-primary border border-white/5'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-[10px] text-red-500 text-center uppercase font-black tracking-widest">{error}</p>}

          <button 
            type="submit"
            className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-purple-500/20 active:scale-95"
          >
            {isRegister ? t('createAccount') : t('login')}
          </button>

          <div className="grid grid-cols-2 gap-3 w-full">
          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled
            className="min-w-0 py-4 bg-white/5 text-primary/50 border border-white/10 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 cursor-not-allowed opacity-70"
            aria-label="Google login temporarily disabled"
          >
            <div className="w-5 h-5 flex items-center justify-center bg-white rounded-full">
               <svg viewBox="0 0 24 24" className="w-3 h-3">
                 <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                 <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                 <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                 <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
               </svg>
            </div>
            <span className="truncate">{t('googleLogin')}</span>
          </button>

          <button
            type="button"
            onClick={handleGuestLogin}
            className="min-w-0 py-4 bg-purple-600/20 hover:bg-purple-600/35 text-purple-200 border border-purple-400/30 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg shadow-purple-500/10"
          >
            <User size={15} /> <span>ГОСТЬ</span>
          </button>
          </div>

          {!isRegister && (
            <button 
              type="button"
              onClick={() => addNotification(t('forgotPassword'), t('forgotPasswordDesc'), 'update')}
              className="w-full text-[10px] text-secondary hover:text-purple-400 uppercase font-black tracking-widest transition-colors"
            >
              {t('forgotPassword')}
            </button>
          )}
        </form>

        <div className="flex items-center gap-4 w-full">
          <div className="h-[1px] bg-white/10 flex-1" />
          <p className="text-[10px] text-secondary/40 uppercase font-bold">{t('or')}</p>
          <div className="h-[1px] bg-white/10 flex-1" />
        </div>

        <button 
          onClick={() => setIsRegister(!isRegister)}
          className="text-xs font-black text-purple-400 uppercase tracking-widest hover:text-purple-300 transition-colors"
        >
          {isRegister ? t('login') : t('register')}
        </button>
      </motion.div>
    </div>
  );
};

const NotificationDropdown = ({ 
  isOpen, 
  onClose, 
  notifications, 
  onMarkAllRead, 
  onClearAll, 
  t 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  notifications: Notification[]; 
  onMarkAllRead: () => void; 
  onClearAll: () => void; 
  t: (k: string) => string 
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute top-full right-0 mt-4 w-80 glass-card neon-border z-[150] overflow-hidden shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <h3 className="text-xs font-black uppercase tracking-widest text-primary">{t('notifications')}</h3>
        <div className="flex gap-3">
          <button 
            onClick={onMarkAllRead}
            className="text-[8px] font-black uppercase tracking-widest text-purple-400 hover:text-purple-300 transition-colors"
          >
            {t('markAllRead')}
          </button>
          <button 
            onClick={onClearAll}
            className="text-[8px] font-black uppercase tracking-widest text-secondary hover:text-primary transition-colors"
          >
            {t('clearAll')}
          </button>
        </div>
      </div>
      
      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        {notifications.length === 0 ? (
          <div className="p-10 text-center">
            <Bell size={24} className="mx-auto text-secondary/20 mb-3" />
            <p className="text-[10px] text-secondary font-medium italic">{t('noNotifications')}</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n.id} 
              className={`p-4 border-b border-white/5 hover:bg-white/5 transition-all relative group ${!n.isRead ? 'bg-purple-500/5' : ''}`}
            >
              {!n.isRead && (
                <div className="absolute top-4 right-4 w-1.5 h-1.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
              )}
              <div className="flex gap-3">
                <div className={`p-2 rounded-lg shrink-0 ${
                  n.type === 'achievement' ? 'bg-yellow-500/10 text-yellow-500' : 
                  n.type === 'message' ? 'bg-blue-500/10 text-blue-500' : 
                  'bg-purple-500/10 text-purple-400'
                }`}>
                  {n.type === 'achievement' ? <Trophy size={14} /> : 
                   n.type === 'message' ? <Mail size={14} /> : 
                   <Bell size={14} />}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-primary mb-1">{n.title}</p>
                  <p className="text-[10px] text-secondary leading-relaxed mb-2">{n.message}</p>
                  <p className="text-[8px] text-secondary/40 font-mono">{n.timestamp}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

const ConfirmDialog = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  t,
  isDanger = false 
}: { 
  isOpen: boolean; 
  title: string; 
  message: string; 
  onConfirm: () => void; 
  onCancel: () => void; 
  t: (k: string) => string;
  isDanger?: boolean;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-8 max-w-sm w-full neon-border text-center"
      >
        <h3 className={`text-lg font-black uppercase tracking-widest mb-4 ${isDanger ? 'text-red-500' : 'text-purple-400'}`}>
          {title}
        </h3>
        <p className="text-xs text-secondary mb-8 leading-relaxed">
          {message}
        </p>
        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-primary"
          >
            {t('cancel')}
          </button>
          <button 
            onClick={onConfirm}
            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-white ${isDanger ? 'bg-red-600 hover:bg-red-500 shadow-lg shadow-red-500/20' : 'bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-500/20'}`}
          >
            {t('confirm')}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const WheelOfFortune = ({ onSpin, lastSpin, t }: { onSpin: (reward: number) => void; lastSpin: string | null; t: (k: string) => string }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [canSpin, setCanSpin] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const checkTime = () => {
      if (!lastSpin) {
        setCanSpin(true);
        return;
      }
      const last = new Date(lastSpin);
      const now = new Date();
      const diff = 24 * 60 * 60 * 1000 - (now.getTime() - last.getTime());
      if (diff > 0) {
        setCanSpin(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${hours}h ${minutes}m`);
      } else {
        setCanSpin(true);
      }
    };
    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, [lastSpin]);

  const spin = () => {
    if (!canSpin || isSpinning) return;
    setIsSpinning(true);
    const newRotation = rotation + 1800 + Math.random() * 360;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      // The reward logic is handled by the server, but we simulate the visual here
      // We'll call the parent onSpin which will call the server
      onSpin(0); // The actual amount will come from server response
    }, 4000);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-6 glass-card neon-border">
      <h3 className="font-black uppercase tracking-widest text-sm text-purple-400">{t('spinWheel')}</h3>
      <div className="relative w-48 h-48">
        <motion.div 
          animate={{ rotate: rotation }}
          transition={{ duration: 4, ease: "circOut" }}
          className="w-full h-full rounded-full border-4 border-purple-500/30 relative overflow-hidden bg-secondary/5"
        >
          {/* Wheel segments */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <div 
              key={i}
              className="absolute top-0 left-1/2 w-1 h-1/2 bg-purple-500/20 origin-bottom"
              style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}
            />
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.8)] z-10" />
          </div>
        </motion.div>
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-6 bg-purple-500 clip-path-triangle z-20" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
      </div>
      
      <button 
        onClick={spin}
        disabled={!canSpin || isSpinning}
        className={`w-full py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all ${
          canSpin && !isSpinning 
          ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20' 
          : 'bg-secondary/10 text-secondary cursor-not-allowed'
        }`}
      >
        {canSpin ? t('spinWheel') : `${t('spinAgainIn').replace('{time}', timeLeft)}`}
      </button>
    </div>
  );
};

const MayChatModal = ({ isOpen, onClose, t, user, firebaseUser, onUpdateUser, addNotification }: { isOpen: boolean; onClose: () => void; t: (k: string) => string; user: any; firebaseUser: any; onUpdateUser: (u: any) => void; addNotification: (t: string, m: string, type?: any) => void }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [showUpsell, setShowUpsell] = useState(false);
  const [isSpinningWheel, setIsSpinningWheel] = useState(false);

  const getAssistantReply = (message: string) => {
    const normalized = message.toLowerCase();
    if (/(sleep|сон|спать|dormir|s[aа]n)/.test(normalized)) {
      return 'Try keeping a consistent bedtime, dimming screens 60 minutes before sleep, and tracking how you feel in the morning.';
    }
    if (/(stress|тревог|стресс|relax|расслаб|meditat)/.test(normalized)) {
      return 'Take five slow breaths: inhale for 4 seconds and exhale for 6. A short walk or a 5-minute meditation can also help.';
    }
    if (/(workout|трен|спорт|exercise|ходьб|walk)/.test(normalized)) {
      return 'Start gently: 5 minutes of warm-up, then choose an intensity where you can still speak in short sentences. Consistency matters more than speed.';
    }
    return 'I can help you build a simple wellness routine. Tell me about your sleep, activity, stress, or what you want to improve today.';
  };

  const handleSend = async () => {
    const userMsg = input.trim().slice(0, 1000);
    if (!userMsg || !user || !firebaseUser) return;

    const requestsLeft = Math.max(0, Number(user.aiRequests ?? 0));
    if (requestsLeft < 1) {
      setShowUpsell(true);
      return;
    }
    
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');

    const remaining = requestsLeft - 1;
    const updatedUser = { ...user, aiRequests: remaining };
    onUpdateUser(updatedUser);
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'assistant', content: getAssistantReply(userMsg) }]);
      if (remaining === 0) setShowUpsell(true);
    }, 350);
  };

  const handleSpin = async () => {
    try {
      if (!user || !firebaseUser) return;

      const now = new Date();
      if (user.lastWheelSpin) {
        const lastSpin = new Date(user.lastWheelSpin);
        if (now.getTime() - lastSpin.getTime() < 24 * 60 * 60 * 1000) {
          addNotification("Wait", "Please wait 24 hours", 'achievement');
          return;
        }
      }

      const rewards = [10, 25, 50];
      const reward = rewards[Math.floor(Math.random() * rewards.length)];
      const updatedRequests = (user.aiRequests || 0) + reward;

      await updateDoc(doc(db, "users", firebaseUser.uid), {
        aiRequests: updatedRequests,
        lastWheelSpin: serverTimestamp()
      });

      addNotification(t('spinWheel'), t('wheelReward').replace('{amount}', reward.toString()), 'achievement');
      onUpdateUser({ ...user, aiRequests: updatedRequests, lastWheelSpin: new Date().toISOString() });
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-lg h-[600px] flex flex-col neon-border overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-purple-500/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-black uppercase tracking-widest text-sm text-primary">MayChat</h3>
              <p className="text-[8px] text-secondary uppercase font-bold tracking-wider">{t('byStudio')}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-secondary hover:text-primary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-40">
              <Sparkles size={48} className="text-purple-500 mb-4" />
              <p className="text-xs font-medium max-w-[200px]">{t('mayChatDesc')}</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl text-xs font-medium ${
                m.role === 'user' 
                ? 'bg-purple-600 text-white rounded-tr-none' 
                : 'bg-secondary/10 text-primary rounded-tl-none'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-6 border-t border-white/5 bg-secondary/5">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={t('typeMessage')}
              className="flex-1 bg-secondary/5 border border-secondary/10 rounded-xl px-4 py-3 text-xs focus:border-purple-500 outline-none text-primary"
            />
            <button 
              onClick={handleSend}
              className="p-3 bg-purple-600 text-white rounded-xl hover:bg-purple-500 transition-all active:scale-95"
            >
              <Send size={18} />
            </button>
          </div>
        </div>

        {/* Upsell Modal Overlay */}
        <AnimatePresence>
          {showUpsell && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-2xl z-50 flex items-center justify-center p-6"
            >
              <div className="w-full space-y-6">
                <div className="text-center space-y-2">
                  <h4 className="text-xl font-black uppercase tracking-widest text-purple-400">{t('noRequests')}</h4>
                  <p className="text-[10px] text-secondary uppercase font-bold tracking-wider">{t('requestsLeft').replace('{amount}', (user?.aiRequests || 0).toString())}</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="glass-card p-6 neon-border bg-purple-500/5">
                    <h5 className="font-black uppercase tracking-widest text-[10px] text-primary mb-2">Tunzok Plus</h5>
                    <p className="text-[10px] text-secondary mb-4">{t('requestsDesc')}</p>
                    <button className="w-full py-3 bg-purple-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px]">
                      {t('upgrade')} - $29
                    </button>
                  </div>

                  <WheelOfFortune onSpin={handleSpin} lastSpin={user?.lastWheelSpin} t={t} />
                </div>

                <button 
                  onClick={() => setShowUpsell(false)}
                  className="w-full py-3 text-secondary hover:text-primary text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  {t('close')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const LevelInfoModal = ({ isOpen, onClose, t }: { isOpen: boolean; onClose: () => void; t: (k: string) => string }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-8 max-w-sm w-full neon-border text-center"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-black uppercase tracking-widest text-purple-400">
            {t('levelInfoTitle')}
          </h3>
          <button onClick={onClose} className="text-secondary hover:text-primary transition-colors">
            <X size={20} />
          </button>
        </div>
        <p className="text-xs text-secondary mb-8 leading-relaxed text-left">
          {t('levelInfoDesc')}
        </p>
        <button 
          onClick={onClose}
          className="w-full py-3 bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-white"
        >
          {t('confirm')}
        </button>
      </motion.div>
    </div>
  );
};

const GeoBlockedModal = () => (
  <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl">
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="glass-card w-full max-w-md p-10 text-center neon-border border-white/20 shadow-2xl shadow-purple-500/10"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="geo-block-title"
    >
      <div className="text-7xl mb-6" aria-hidden="true">😔</div>
      <h2 id="geo-block-title" className="text-xl md:text-2xl font-black uppercase tracking-widest text-primary">
        Нам жаль, но продукт не доступен в вашем регионе
      </h2>
    </motion.div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [theme, setTheme] = useState(() => localStorage.getItem('tunzok_theme') || 'Dark');
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('tunzok_lang') as Language) || 'English');
  const [user, setUser] = useState<{ 
    name: string; 
    avatar: string;
    exp?: number;
    level?: number;
    premiumUntil?: string;
    weight?: string;
    height?: string;
    age?: string;
    note?: string;
    aiRequests?: number;
    lastWheelSpin?: string | null;
  } | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isGeoBlocked, setIsGeoBlocked] = useState(false);

  // Handle Auth State
  useEffect(() => {
    let cancelled = false;
    const checkRegion = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(5000) });
        if (!response.ok) return;
        const location = await response.json();
        if (!cancelled && String(location.country_code).toUpperCase() === 'RU') {
          setIsGeoBlocked(true);
          await signOut(auth);
        }
      } catch (error) {
        // Geo lookup is best-effort: a provider/network failure must not lock out users.
        console.warn('Geo check unavailable:', error);
      }
    };
    checkRegion();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", fbUser.uid));
          if (userDoc.exists()) {
            setUser({ ...userDoc.data(), id: fbUser.uid } as any);
          } else if (fbUser.displayName || fbUser.isAnonymous) {
            // Register a new Google or anonymous user profile
            const premiumUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
            const userData = {
              name: fbUser.displayName || 'Гость',
              username: fbUser.email ? fbUser.email.split('@')[0] : (fbUser.displayName || `guest_${fbUser.uid.slice(0, 8)}`),
              avatar: fbUser.photoURL || `https://picsum.photos/seed/${fbUser.uid}/200/200`,
              weight: "", height: "", age: "", note: "",
              exp: 0, level: 1, premiumUntil, aiRequests: 5,
              lastWheelSpin: null, createdAt: serverTimestamp()
            };
            // Show the app immediately; Firestore persistence follows in the same flow.
            setUser({ ...userData, id: fbUser.uid } as any);
            await setDoc(doc(db, "users", fbUser.uid), userData);
            setUser({ ...userData, id: fbUser.uid } as any);
          }
        } catch (err) {
          console.error("Auth sync error:", err);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('tunzok_notifications');
    return saved ? JSON.parse(saved) : [];
  });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMayChatOpen, setIsMayChatOpen] = useState(false);
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDanger?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDanger: false
  });

  useEffect(() => {
    setIsNotificationsOpen(false);
  }, [activeTab]);

  const t = (key: string) => {
    return TRANSLATIONS[lang][key] || key;
  };

  useEffect(() => {
    localStorage.setItem('tunzok_lang', lang);
  }, [lang]);

  useEffect(() => {
    if (theme === 'Dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('tunzok_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tunzok_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (title: string, message: string, type: Notification['type'] = 'update') => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // --- Security Helpers ---
  const sanitizeInput = (val: string) => {
    if (!val) return "";
    return val.replace(/<[^>]*>?/gm, '').trim().slice(0, 2000);
  };

  const validatePassword = (pass: string) => {
    // Requires: 10+ chars, uppercase, lowercase, number, special char
    const hasUpperCase = /[A-Z]/.test(pass);
    const hasLowerCase = /[a-z]/.test(pass);
    const hasNumbers = /\d/.test(pass);
    const hasNonalphas = /\W/.test(pass);
    return pass.length >= 10 && hasUpperCase && hasLowerCase && hasNumbers && hasNonalphas;
  };

  const [lastActionTime, setLastActionTime] = useState(0);
  const isRateLimited = () => {
    const now = Date.now();
    if (now - lastActionTime < 500) return true; // Max 2 actions per second
    setLastActionTime(now);
    return false;
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const gainExp = async (amount: number) => {
    if (!user || !firebaseUser) return;
    
    let newExp = (user.exp || 0) + amount;
    let newLevel = user.level || 1;
    let newPremiumUntil = user.premiumUntil;
    const expToNext = 200;

    if (newExp >= expToNext) {
      const levelsGained = Math.floor(newExp / expToNext);
      newExp = newExp % expToNext;
      
      for (let i = 1; i <= levelsGained; i++) {
        newLevel++;
        
        if (newLevel === 50) {
          const currentUntil = newPremiumUntil ? Math.max(new Date(newPremiumUntil).getTime(), Date.now()) : Date.now();
          newPremiumUntil = new Date(currentUntil + 48 * 60 * 60 * 1000).toISOString();
          addNotification(t('levelUp'), "Level 50: +48h Premium!", 'achievement');
        } else if (newLevel === 100) {
          const currentUntil = newPremiumUntil ? Math.max(new Date(newPremiumUntil).getTime(), Date.now()) : Date.now();
          newPremiumUntil = new Date(currentUntil + 30 * 24 * 60 * 60 * 1000).toISOString();
          addNotification(t('levelUp'), "Level 100: +1 Month Premium!", 'achievement');
        } else if (newLevel % 10 === 0) {
          addNotification(t('levelUp'), `Level ${newLevel}: Physical Metric Gift!`, 'achievement');
        } else {
          addNotification(t('levelUp'), `You reached Level ${newLevel}!`, 'achievement');
        }
      }
    }

    const updatedUser = { ...user, exp: newExp, level: newLevel, premiumUntil: newPremiumUntil };
    setUser(updatedUser);

    try {
      await fetch('/api/auth/update-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          firebaseUid: firebaseUser.uid,
          exp: newExp, 
          level: newLevel, 
          premiumUntil: newPremiumUntil,
          aiRequests: user.aiRequests,
          lastWheelSpin: user.lastWheelSpin
        })
      });
    } catch (err) {
      console.error("Sync error:", err);
    }
  };

  const onUpdateUser = async (u: any) => {
    if (!firebaseUser || isRateLimited()) return;
    
    // Sanitize user-editable fields
    const sanitizedUser = {
      ...u,
      name: sanitizeInput(u.name),
      weight: sanitizeInput(u.weight),
      height: sanitizeInput(u.height),
      age: sanitizeInput(u.age),
      note: sanitizeInput(u.note)
    };

    setUser(sanitizedUser);
    try {
      await updateDoc(doc(db, "users", firebaseUser.uid), {
        exp: u.exp,
        level: u.level,
        premiumUntil: u.premiumUntil,
        aiRequests: Math.min(u.aiRequests, 10000), // Cap
        lastWheelSpin: u.lastWheelSpin,
        weight: sanitizedUser.weight,
        height: sanitizedUser.height,
        age: sanitizedUser.age,
        name: sanitizedUser.name,
        note: sanitizedUser.note
      });
    } catch (err) {
      console.error("Update error:", err);
      addNotification("Error", "Security violation or connection lost", "update");
    }
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void, isDanger = false) => {
    setDialog({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setDialog(prev => ({ ...prev, isOpen: false }));
      },
      isDanger
    });
  };

  useEffect(() => {
    const handleClickOutside = () => {
      if (isNotificationsOpen) setIsNotificationsOpen(false);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [isNotificationsOpen]);

  const handleDeleteAccount = async () => {
    showConfirm(t('deleteAccount'), t('deleteConfirm'), async () => {
      if (!firebaseUser) return;
      try {
        await deleteDoc(doc(db, "users", firebaseUser.uid));
        await firebaseUser.delete();
        setUser(null);
        setFirebaseUser(null);
        setActiveTab('home');
      } catch (err) {
        console.error("Delete account error:", err);
      }
    }, true);
  };

  const handleLogout = () => {
    showConfirm(t('logout'), t('logoutConfirm'), async () => {
      try {
        await signOut(auth);
        setUser(null);
        setFirebaseUser(null);
        setActiveTab('home');
      } catch (err) {
        console.error(err);
      }
    });
  };

  const [achievementProgress, setAchievementProgress] = useState(() => {
    const saved = localStorage.getItem('tunzok_achievement_progress');
    return saved ? JSON.parse(saved) : {
      prestige: { current: 0, claimed: false },
      beginner: { current: 0, claimed: false },
      sleepMaster: { current: 0, claimed: false },
      meditationGuru: { current: 0, claimed: false },
      athlete: { current: 0, claimed: false },
      explorer: { current: 0, claimed: false },
      social: { current: 0, claimed: false },
      marathon: { current: 0, claimed: false },
      enlightened: { current: 0, claimed: false },
    };
  });

  useEffect(() => {
    localStorage.setItem('tunzok_achievement_progress', JSON.stringify(achievementProgress));
  }, [achievementProgress]);

  const updateAchievement = (id: string, amount: number = 1, isAbsolute: boolean = false) => {
    setAchievementProgress(prev => {
      const current = prev[id]?.current || 0;
      const nextValue = isAbsolute ? amount : current + amount;
      const updated = {
        ...prev,
        [id]: {
          ...prev[id],
          current: nextValue
        }
      };

      // Check for prestige
      const others = ACHIEVEMENTS_LIST.filter(a => a.id !== 'prestige');
      const allDone = others.every(a => (updated[a.id]?.current || 0) >= a.target);
      if (allDone && id !== 'prestige') {
        updated['prestige'] = { ...updated['prestige'], current: 1 };
        addNotification(t('newAchievement'), t('prestige'), 'achievement');
      }

      // Notify if an achievement is completed for the first time
      const ach = ACHIEVEMENTS_LIST.find(a => a.id === id);
      if (ach && nextValue >= ach.target && (!prev[id] || prev[id].current < ach.target)) {
        addNotification(t('newAchievement'), t(ach.titleKey), 'achievement');
        gainExp(50); // Big EXP for completing achievement
      } else {
        gainExp(10); // Small EXP for progress
      }

      return updated;
    });
  };

  const claimAchievement = (id: string) => {
    setAchievementProgress(prev => ({
      ...prev,
      [id]: { ...prev[id], claimed: true }
    }));
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen relative pb-28 md:pb-0">
      <AnimatePresence>
        {authLoading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black flex items-center justify-center"
          >
            <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {isGeoBlocked && <GeoBlockedModal />}

      <AnimatePresence>
        {!user && !authLoading && (
          <AuthScreen 
            onAuthSuccess={(u) => { setUser(u); setActiveTab('home'); }} 
            t={t} 
            addNotification={addNotification}
            sanitizeInput={sanitizeInput}
            validatePassword={validatePassword}
            isRateLimited={isRateLimited}
          />
        )}
      </AnimatePresence>
      
      <div className="neon-bg" />
      
      {/* Header with Frame */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <header className="glass-card neon-border bg-white/5 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-8 left-8 z-[140]">
            <button 
              onClick={() => setIsMayChatOpen(true)}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all relative group active:scale-95"
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">AI</span>
            </button>
          </div>

          <div className="absolute top-8 right-8 z-[140]">
            <div className="relative">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsNotificationsOpen(!isNotificationsOpen);
                }}
                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all relative group active:scale-95"
              >
                <Bell size={20} className={notifications.some(n => !n.isRead) ? "text-purple-400 animate-pulse" : "text-secondary group-hover:text-primary"} />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-purple-600 border-2 border-[#0a0a0a] rounded-full shadow-[0_0_10px_rgba(147,51,234,0.5)]" />
                )}
              </button>
              
              <AnimatePresence>
                {isNotificationsOpen && (
                  <NotificationDropdown 
                    isOpen={isNotificationsOpen}
                    onClose={() => setIsNotificationsOpen(false)}
                    notifications={notifications}
                    onMarkAllRead={markAllRead}
                    onClearAll={clearNotifications}
                    t={t}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4"
          >
            {/* New Logo SVG based on user image */}
            <div className="w-24 h-24 relative mb-2">
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                <defs>
                  <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#4ade80" />
                  </linearGradient>
                </defs>
                {/* Outer Ring */}
                <circle cx="50" cy="50" r="45" fill="none" stroke="url(#logoGrad)" strokeWidth="2.5" />
                
                {/* Heartbeat T Line */}
                <path 
                  d="M 10,50 
                     L 25,50 
                     C 30,50 32,42 35,42 
                     C 38,42 40,58 45,58 
                     C 50,58 50,35 50,35 
                     M 38,35 L 62,35 
                     M 50,35 L 50,58 
                     C 50,58 50,50 55,50 
                     L 60,50 
                     C 65,50 67,54 70,54 
                     C 73,54 75,46 78,46 
                     C 81,46 83,50 90,50"
                  fill="none" 
                  stroke="url(#logoGrad)" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
              </svg>
            </div>
            <h1 className="text-5xl font-black tracking-tighter neon-text uppercase italic">
              TUNZOK
            </h1>
            <div className="h-1 w-12 bg-purple-600 rounded-full" />
          </motion.div>
        </header>
      </div>

      <AnimatePresence>
        {isMayChatOpen && (
          <MayChatModal 
            isOpen={isMayChatOpen} 
            onClose={() => setIsMayChatOpen(false)} 
            t={t} 
            user={user}
            firebaseUser={firebaseUser}
            onUpdateUser={onUpdateUser}
            addNotification={addNotification}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog 
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        onConfirm={dialog.onConfirm}
        onCancel={() => setDialog(prev => ({ ...prev, isOpen: false }))}
        t={t}
        isDanger={dialog.isDanger}
      />

      {/* Navigation - Desktop */}
      <nav className="hidden md:flex justify-center mb-16">
        <div className="glass-card liquid-glass-panel p-2 flex gap-2 neon-border">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-8 py-3 rounded-xl transition-all duration-300 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 ${
                activeTab === id 
                  ? 'bg-purple-600 text-white active-tab-shadow' 
                  : 'hover:bg-secondary/10 text-secondary'
              }`}
            >
              <Icon size={14} />
              {t(id.toLowerCase())}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl px-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && <HomeTab key="home" t={t} onActivityComplete={updateAchievement} user={user} />}
          {activeTab === 'profile' && <ProfileTab key="profile" user={user} onUpdateUser={onUpdateUser} t={t} achievementProgress={achievementProgress} onClaimAchievement={claimAchievement} addNotification={addNotification} onActivityComplete={updateAchievement} />}
          {activeTab === 'community' && <CommunityTab key="community" t={t} />}
          {activeTab === 'settings' && <SettingsTab key="settings" theme={theme} onThemeChange={setTheme} onDeleteAccount={handleDeleteAccount} onLogout={handleLogout} lang={lang} onLangChange={setLang} t={t} />}
        </AnimatePresence>
      </main>

      {/* Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] z-50">
        <div className="glass-card liquid-glass-panel p-4 flex justify-around items-center neon-border">
          {tabs.map(({ id, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`p-4 rounded-2xl transition-all duration-300 relative ${
                activeTab === id 
                  ? 'bg-purple-600 text-white active-tab-shadow' 
                  : 'text-secondary'
              }`}
            >
              <Icon size={22} />
              {activeTab === id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      </nav>
      {/* Footer */}
      <footer className="mt-20 py-12 px-4 border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-6 text-secondary/40">
            <Info size={14} />
            <p className="text-[10px] uppercase font-bold tracking-widest">{t('medicalDisclaimer')}</p>
          </div>
          <p className="text-xs text-secondary/60 max-w-lg mb-8 leading-relaxed">
            {t('disclaimerText')}
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary hover:text-purple-400 transition-colors cursor-not-allowed opacity-50">{t('privacyPolicy')}</button>
            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary hover:text-purple-400 transition-colors cursor-not-allowed opacity-50">{t('publicOffer')}</button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary/30">Tunzok 2026</p>
            <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-purple-500/40">{t('madeBy')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

