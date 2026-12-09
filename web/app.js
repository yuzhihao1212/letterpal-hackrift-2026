"use strict";

// Letter and model text is always set with textContent (guardrail 10). Only the constant
// icon markup below is set as HTML.
const ICONS = {
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="8" width="10" height="8" rx="1.5"/><path d="m7.5 9 4.5 3.5L16.5 9"/>',
  inbox: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
  docX: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9.5 12.5 5 5"/><path d="m14.5 12.5-5 5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  link: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  shareIos: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  mailOpen: '<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>',
  heartHandshake: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"/><path d="m18 15-2-2"/><path d="m15 18-2-2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  listChecks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  question: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  calendarCheck: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  calendarPlus: '<path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M16 19h6"/><path d="M19 16v6"/>',
  volumeX: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
  maximize: '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>',
  rotateCcw: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  rotateCw: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  creditCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  hash: '<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="M16 3l-2 18"/>',
};

const T = {
  en: {
    addToCalendar: "Add to calendar",
    markDone: "Mark done",
    markNotDone: "Not done yet",
    appName: "Letterpal",
    namePlaceholder: "e.g. Wei Ming, Aisha",
    typeNameHint: "Type a name to continue",
    shareWho: "Who should get this?",
    sendAction: "Send",
    helperInviteTitle: "Share your letters",
    helperInviteBody: "Family, a friend or a social worker can see what's due and remind you.",
    langBtn: "Language",
    chooseLanguage: "Choose language",
    photoPromise: "Photos are never saved",
    guide: "Guide",
    startTitle: "Letters, made easy.",
    agreeContinue: "Agree and continue",
    agreed: "Agreed",
    termsLine: "By continuing, you confirm you're 18 or over and agree to our {x} and {y}.",
    termsLink: "Terms of use",
    privacyLink: "Privacy notice",
    termsTitle: "Terms of use",
    privacyTitle: "Privacy notice",
    legalKeyPoints: "Key points",
    legalFullInEnglish: "The full text below is in English, and the English version applies.",
    kpAi: "Letterpal explains letters with AI, and it can be wrong. Check the letter before you pay, sign or reply.",
    kpScam: "If we warn that a message may be a scam, don't tap its links or pay. Call ScamShield at 1799.",
    kpAge: "You must be 18 or over. Only photograph letters you're allowed to handle.",
    kpFree: "Letterpal is free. It's a student project with no link to any sender it explains.",
    kpPhoto: "Photos of your letters go to Google's Gemini to be read. We don't save them.",
    kpKeep: "We keep the letter's details, with account numbers partly hidden, until you delete them or 90 days after you last use Letterpal.",
    kpLink: "Anyone with your family circle link can see your letters. Share it only with people you trust.",
    kpDelete: "Delete everything at any time with “Delete all family circle data” on your Family circle page. You can undo it for 24 hours.",
    qLanguage: "Which language do you read best?",
    qTextSize: "Pick a size you can read easily",
    textSample: "Pay $1,240.50 by 19 Dec",
    sizeNormal: "Normal text",
    sizeLarge: "Large text",
    sizeLargest: "Largest text",
    sizeLarger: "Larger text",
    smaller: "Smaller",
    bigger: "Bigger",
    sizeLevel: (n, of) => `Size ${n} of ${of}`,
    textSampleBody: "Pay at AXS, internet banking or any HDB branch.",
    setupNext: "Next",
    setupBack: "Back",
    qOwnPhone: "Is this your own phone?",
    ownPhoneYes: "Yes, just me",
    ownPhoneYesLine: "Your letters open straight away next time.",
    ownPhoneNo: "No, it's shared",
    ownPhoneNoLine: "This phone forgets you. You keep a link to come back.",
    readyTitle: "Getting Letterpal ready",
    readyDone: "Letterpal is ready",
    readyFail: "Couldn't get ready",
    readyRemember: "Remembering this phone",
    readyOpening: "Opening your letters",
    readyForget: "Not remembered on this phone",
    thisPhone: "This phone",
    phoneMine: "Mine",
    phoneShared: "Shared",
    stepOf: (n, total) => `Step ${n} of ${total}`,
    lostTitle: "This link no longer works.",
    startAgain: "Start again",
    lostWhy: "This link may have been turned off, or copied wrong.",
    lostAsk: "Ask someone in your family circle for a new code or link.",
    audioFailed: "Audio didn't load.",
    familyWho: "Who can see the letters",
    addSomeone: "Add someone",
    addShort: "Add",
    removeMember: "Remove",
    removeConfirm: (n) => `${n} will stop seeing the letters.`,
    addedOn: (d) => `Added ${d}`,
    notOpened: "Hasn't opened the link yet",
    notOpenedShort: "Not opened yet",
    usesYourLink: "Uses your link",
    you: "You",
    seniorNameLabel: "Your name, so they know it's you",
    saveName: "Save name",
    changeName: "Change",
    nameSaved: "Name saved",
    lettersOf: (n) => `${n}'s letters`,
    yourLetters: "Your letters",
    familyLetters: "Family circle letters",
    familyCircles: "Family circles",
    myCircle: "My circle",
    circlesIn: "Circles I'm in",
    peopleCount: (n) => `${n} people`,
    joinAnother: "Join another family circle",
    removeFromPhone: (n) => `Remove ${n} from this phone`,
    ifNeeded: "If needed",
    translatedFrom: (x) => `Translated from ${x}`,
    showOriginal: "Show original",
    showIn: (x) => `Show in ${x}`,
    tickedAt: (name, when) => `${name} · ${when}`,
    todayAt: (time) => `today ${time}`,
    canSeeNow: (n) => `${n} can now see this letter`,
    finish: "Done",
    sendLinkTo: (n) => `Send ${n} their link`,
    joinWithCode: "Join with a code",
    skipSetup: "Skip setup",
    skipTitle: "Start with these",
    skipStart: "Agree and start",
    joinTitle: "Join a family circle",
    joinCode: "Code",
    yourName: "Your name",
    joinAction: "Join",
    joinCodeHint: "Type the 4 numbers",
    joinBadCode: "That code didn't work. Check the numbers, or ask for a new code.",
    joinTooMany: "Too many tries. Wait 10 minutes, then try again.",
    joinWaiting: "Waiting for a yes",
    joinWaitingBody: "Ask them to tap Allow on their phone.",
    joinDeclined: "They said no",
    joinExpired: "This code ran out",
    joinAskNew: "Ask for a new code, then try again.",
    joinCodeFor: "Works for 10 minutes",
    joinShowHeading: "Show this to your family",
    joinStepOpen: "They open Letterpal",
    joinStepTap: (b) => ["They tap ", b],
    joinStepType: "They type these 4 numbers",
    joinNewCode: "New code",
    joinSendLink: "Send a link instead",
    joinWants: (n) => `${n} wants to see your letters`,
    joinWaitingMany: (n) => `${n} people want to see your letters`,
    allow: "Allow",
    joinNo: "No",
    joinAllowed: (n) => `${n} can now see your letters`,
    photoAddFor: (n) => `Add a photo of ${n}`,
    photoChangeFor: (n) => `Change the photo of ${n}`,
    photoNew: "New photo",
    photoRemove: "Remove photo",
    photoChange: "Change photo",
    photoSaved: "Photo saved",
    photoRemoved: "Photo removed",
    photoPromptTitle: "Add your photo",
    photoPromptBody: "So they know it's you.",
    photoFailed: "Couldn't use that photo. Try another.",
    frameTitle: "Fit your face in the circle",
    frameArea: "Your photo. Drag it, or use the arrow keys, to move it.",
    frameDrag: "Drag",
    turn: "Turn",
    usePhoto: "Use this photo",
    chooseAnother: "Choose another",
    keepTitle: "Keep your letters",
    dueOn: (date) => `Due ${date}`,
    forPerson: (n) => `For ${n}`,
    forFamily: "For family",
    illDoIt: "I'll do it",
    cantDoIt: "I can't do it",
    youOnIt: "You're on it",
    onIt: (n) => `${n} is on it`,
    remindPerson: (n) => `Remind ${n}`,
    remindSend: "Send a reminder",
    remindSent: (when) => `Reminder sent · ${when}`,
    remindSentBy: (n, when) => `${n} sent a reminder · ${when}`,
    remindedYou: (n, when) => `${n} reminded you · ${when}`,
    remindPushed: "Reminder sent to their phone",
    remindRecent: "Their phone got a reminder a few minutes ago",
    remindOff: "Reminders aren't on for their phone",
    remindFailed: "Their phone couldn't be reached",
    remindOffBody: "They'll see it on this step next time they open Letterpal.",
    waSend: "Send on WhatsApp",
    waAlso: "Also send on WhatsApp",
    waRemind: (from, title, due) => `Reminder${from ? ` from ${from}` : ""}: ${title}${due ? ` (due ${due})` : ""}. Open Letterpal to see it.`,
    pushTitle: "Get reminders on this phone",
    pushBody: "When your family circle reminds you about a letter.",
    pushTurnOn: "Turn on",
    pushOn: "Reminders are on",
    pushBlocked: "Reminders are blocked in this phone's settings.",
    pushFailed: "Couldn't turn on reminders. Try again.",
    pushOffHint: "Turn them off any time in Settings.",
    remindersLabel: "Reminders",
    remindersSub: "When your family circle reminds you",
    remindersOff: "Reminders are off",
    remindersBlocked: "Blocked in this phone's settings",
    remindersInstall: "Add Letterpal to your home screen first",
    keepBody: "Your link is the only way back to them. Save it somewhere safe.",
    keepSend: "Send my link to myself",
    keepInstall: "Add to home screen",
    installTitle: "Add Letterpal to your home screen",
    installIos1: "Tap the Share button",
    installIos2: "Choose Add to Home Screen",
    installIos3: "Tap Add",
    installOther1: "Open your browser's menu",
    installOther2: "Choose Install app or Add to Home screen",
    installDone: "Done",
    yourPhoto: "Your photo",
    seePhoto: "See your photo",
    close: "Close",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    connectedWith: (n) => `Shared with ${n}`,
    scanTitle: "Read a letter",
    scanPrompt: "Take a photo of a letter, bill, or SMS to hear it in plain words.",
    take: "Photo of a letter",
    scamTipTitle: "Unsure if a message is a scam?",
    scamTipBody: "Banks and official agencies will never ask you to transfer money over a call or SMS.",
    explaining: "Explaining in plain words…",
    got: "Photo received", sender: "Finding who sent it", sums: "Finding the amount and date",
    safe: "Checking it's safe", plain: "Putting it in plain words",
    hearing: "Listening to your question", looking: "Looking in the letter", answering: "Writing the answer",
    listen: "Listen",
    pause: "Pause",
    slower: "Slower",
    back5: "Back 5 seconds",
    playback: "Playback",
    gettingAudio: "Preparing voice…",
    takesLonger: "Long letters can take up to 15 seconds.",
    sendTo: (n) => (n ? `Send to ${n}` : "Send to family circle"),
    copied: "Link copied",
    savedFamily: "Saved to Family circle",
    back: "Scan",
    changeTitle: (n) => `${n}${n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"} letter about this`,
    changeSince: (d) => `Same reference number as the letter you scanned on ${d}.`,
    changeSinceToday: "Same reference number as a letter you scanned today.",
    changeUp: (m) => `Up ${m}`,
    changeDown: (m) => `Down ${m}`,
    changeSame: "Same amount",
    dueInDays: (n) => (n === 1 ? "Due tomorrow" : `Due in ${n} days`),
    dueTodayLong: "Due today",
    dueWithinWeek: "Within a week",
    overdueBy: (n) => `Overdue by ${n} day${n === 1 ? "" : "s"}`,
    amount: "Amount",
    due: "Pay by",
    whatToDo: "What to do",
    todoPay: "Pay {x}",
    todoBy: "by {x}",
    daysLeft: (n) => (n === 1 ? "1 day left" : `${n} days left`),
    reference: "Reference",
    checkField: "Check",
    scamHeading: "Beware of scam",
    scam: "This may be a scam. Do not pay, click links, or reply.",
    likelyScam: "Likely scam. Do not pay or reply.",
    scamBadge: "Scam alert",
    callScamShield: "Call ScamShield 1799",
    scamShort: "Is it a scam?",
    scamLine: "ScamShield Helpline",
    camera: "Camera",
    choosePhoto: "Choose a photo",
    closeCamera: "Close camera",
    shutter: "Take the photo",
    cameraBlocked: "Can't open the camera here. Tap Camera again to use your phone's camera, or use Photos.",
    trySample: "Try a sample letter",
    sampleHdb: "HDB bill",
    sampleHospital: "Hospital bill",
    sampleScam: "Scam SMS",
    sampleHdbNov: "HDB, Nov notice",
    cached: "Saved demo result",
    tryAgain: "Try again",
    noScamSigns: "No scam signs found",
    demo: "Demo",
    remindMe: "Remind me",
    onTheLetter: "Show me on the letter",
    copy: "Copy",
    copiedShort: "Copied",
    aboutLetter: "About this letter",
    howToPay: "How to pay",
    ifIgnored: "If you don't pay",
    ifHard: "If paying is hard",
    askHeading: "Ask about this letter",
    firstTitle: "What to do first",
    firstScam: "Scam. Don't pay. Call 1799.",
    nextTitle: "Do this next",
    nextDone: "Done",
    nextSee: "See the letter",
    nextTick: "Tick when it's done",
    allDone: "All done!",
    allDoneLine: "No letters need you right now.",
    scanNew: "Scan a new letter",
    nextJustDone: (title) => `Done: ${title}`,
    scamCount: (n) => (n === 1 ? "1 scam letter" : `${n} scam letters`),
    lettersCount: (n) => `Your letters (${n})`,
    stepsLeft: (n) => (n === 1 ? "1 step left" : `${n} steps left`),
    askAll: "Ask about all the letters",
    askAllChips: ["Which letter first?", "How much do I owe in total?", "Is any of them a scam?"],
    ask: "Ask by voice",
    doneAsking: "Tap when done",
    thinking: "Thinking…",
    fromLetter: "The letter says",
    noMic: "Can't use the microphone. Tap a question above.",
    tooShort: "Didn't hear anything. Try again.",
    navScan: "Scan",
    navFamily: "Family circle",
    navSettings: "Settings",
    myLink: "Share my link",
    copyMyLink: "Copy my link",
    textSizeLabel: "Text size",
    onThisPhone: "On this phone",
    navLabel: "Main",
    familyTitle: "Family Circle Inbox",
    tasks: "Tasks",
    letters: "Letters",
    filterAll: "All",
    filterTodo: "To do",
    filterLetters: "Letters",
    filterDone: "Done",
    noTasks: "No tasks yet. Tasks appear here when a letter is photographed.",
    noDoneTasks: "No completed tasks yet.",
    noLetters: "No letters yet. Tap Scan below to photograph a letter.",
    noLettersSide: "No letters yet. They show up here once you read one.",
    explanationLabel: (langName) => `Explanation (${langName})`,
    detailsFromLetter: "Details from the letter",
    moreTodos: (n) => (n === 1 ? "1 more to-do" : `${n} more to-dos`),
    moreDone: (n) => `${n} done`,
    showLess: "Show less",
    mayHelp: "Support schemes that may apply (the agency decides)",
    questionsAsked: "Questions asked",
    seeAnswer: "See the answer",
    seeAllAnswers: (n) => `See all ${n} answers`,
    recordingUnclear: "(recording unclear)",
    overdue: "overdue",
    today: "today",
    inDays: (d) => `in ${d} day${d === 1 ? "" : "s"}`,
    deleteAll: "Delete all family circle data",
    deleteTitle: "Delete everything?",
    deleteCounts: (l, k) => [l ? `${l} letter${l === 1 ? "" : "s"}` : null, k ? `${k} to-do${k === 1 ? "" : "s"}` : null].filter(Boolean).join(", "),
    deleteLoseAccess: (names) => `${names} will lose access`,
    deleteUndoNote: "You can undo this for 24 hours.",
    keepEverything: "Keep everything",
    clearLetters: "Clear all letters",
    clearTitle: "Clear all letters?",
    clearFamilyStays: "Your family circle stays linked",
    clearNoUndo: "This can't be undone.",
    keepLetters: "Keep letters",
    clearNow: "Clear letters",
    deletePhrase: "Confirm Delete",
    typeToDelete: (phrase) => `Type "${phrase}" to delete`,
    typeMismatch: (phrase) => `Type "${phrase}" first.`,
    deleteEverything: "Delete everything",
    deletedTitle: "Everything is deleted",
    deletedEarlier: "You deleted everything",
    undoUntil: (time, today) => `You can undo this until ${time} ${today ? "today" : "tomorrow"}.`,
    undo: "Undo",
    removeLetter: "Remove this letter",
    removeLetterConfirm: "Remove this letter and its to-dos? You can't undo this.",
    keep: "Keep",
    cancel: "Cancel",
    letterDefault: "Letter",
    errorGeneric: "Something went wrong. Try again.",
    tooManyToday: "Letterpal has done a lot today. Try again tomorrow, or ask a family member.",
    languageLabel: "Language",
    voiceGuide: "Voice guide",
    voiceGuideSub: "Says the welcome out loud.",
  },
  zh: {
    addToCalendar: "加到日历",
    markDone: "标记完成",
    markNotDone: "还没做完",
    appName: "来信好办",
    namePlaceholder: "例如：伟明",
    typeNameHint: "请输入名字以继续",
    shareWho: "要发给谁？",
    sendAction: "发送",
    helperInviteTitle: "共享您的信件",
    helperInviteBody: "家人、朋友或社工能看到要办的事，也能提醒您。",
    langBtn: "语言 · 中文",
    chooseLanguage: "选择语言",
    photoPromise: "照片绝不保存",
    guide: "指南",
    startTitle: "来信，说得明白",
    agreeContinue: "同意并继续",
    agreed: "已同意",
    termsLine: "继续即表示你确认已满18岁，并同意我们的{x}和{y}。",
    termsLink: "使用条款",
    privacyLink: "隐私声明",
    termsTitle: "使用条款",
    privacyTitle: "隐私声明",
    legalKeyPoints: "要点",
    legalFullInEnglish: "以下完整条款为英文，以英文版本为准。",
    kpAi: "Letterpal 用人工智能解释信件，可能会出错。付款、签名或回复前，请先核对原信。",
    kpScam: "如果我们提醒这可能是诈骗，不要点链接，也不要付款。请拨打 ScamShield 热线 1799。",
    kpAge: "你必须年满18岁。只拍你有权处理的信件。",
    kpFree: "Letterpal 免费使用。这是一个学生项目，与它解释的任何寄件方都没有关系。",
    kpPhoto: "你的信件照片会发送给 Google 的 Gemini 读取。我们不保存这些照片。",
    kpKeep: "我们会保存信件内容（账号部分隐藏），直到你删除，或你最后一次使用后满90天。",
    kpLink: "任何拿到你家庭圈链接的人都能看到你的信件。只分享给你信任的人。",
    kpDelete: "随时可在“家庭圈”页面点“删除家庭圈的所有数据”，删除全部内容。24 小时内可以撤销。",
    qLanguage: "你最习惯读哪种语言？",
    qTextSize: "选一个您看得清楚的字体大小",
    textSample: "12月19日前还 $1,240.50",
    sizeNormal: "标准字",
    sizeLarge: "大字",
    sizeLargest: "特大字",
    sizeLarger: "更大字",
    smaller: "小一点",
    bigger: "大一点",
    sizeLevel: (n, of) => `第 ${n} 级，共 ${of} 级`,
    textSampleBody: "可以在 AXS、网上银行或任何建屋局分行付款。",
    setupNext: "下一步",
    setupBack: "返回",
    qOwnPhone: "这是你自己的手机吗？",
    ownPhoneYes: "是，只有我用",
    ownPhoneYesLine: "下次打开，直接看到您的信。",
    ownPhoneNo: "不是，大家一起用",
    ownPhoneNoLine: "这部手机不会记住您。保存链接就能回来。",
    readyTitle: "正在为您准备 Letterpal",
    readyDone: "Letterpal 准备好了",
    readyFail: "没能准备好",
    readyRemember: "记住这部手机",
    readyOpening: "正在打开您的信",
    readyForget: "不会记住这部手机",
    thisPhone: "这部手机",
    phoneMine: "我的",
    phoneShared: "共用",
    stepOf: (n, total) => `第 ${n} 步，共 ${total} 步`,
    lostTitle: "此链接已失效。",
    startAgain: "重新开始",
    lostWhy: "这个链接可能已被关闭，或者没有复制完整。",
    lostAsk: "请家庭圈里的人给你新的代码或链接。",
    audioFailed: "音频没有加载出来。",
    familyWho: "谁能看到这些信",
    addSomeone: "添加联系人",
    addShort: "添加",
    removeMember: "移除",
    removeConfirm: (n) => `${n} 将不能再看到这些信。`,
    addedOn: (d) => `${d} 加入`,
    notOpened: "还没打开链接",
    notOpenedShort: "还没打开",
    usesYourLink: "用的是你的链接",
    you: "你",
    seniorNameLabel: "你的称呼，让家人知道是你",
    saveName: "保存称呼",
    changeName: "修改",
    nameSaved: "已保存",
    lettersOf: (n) => `${n}的信`,
    yourLetters: "你的信",
    familyLetters: "家庭圈的信",
    familyCircles: "家庭圈",
    myCircle: "我的家庭圈",
    circlesIn: "我加入的家庭圈",
    peopleCount: (n) => `${n} 人`,
    joinAnother: "加入另一个家庭圈",
    removeFromPhone: (n) => `从这部手机移除${n}`,
    ifNeeded: "如有需要",
    translatedFrom: (x) => `译自${x}`,
    showOriginal: "显示原文",
    showIn: (x) => `显示${x}`,
    tickedAt: (name, when) => `${name} · ${when}`,
    todayAt: (time) => `今天 ${time}`,
    canSeeNow: (n) => `${n} 现在可以看到这封信`,
    finish: "完成",
    sendLinkTo: (n) => `把链接发给 ${n}`,
    joinWithCode: "用代码加入",
    skipSetup: "跳过设置",
    skipTitle: "先用这些设置",
    skipStart: "同意并开始",
    joinTitle: "加入家庭圈",
    joinCode: "代码",
    yourName: "您的名字",
    joinAction: "加入",
    joinCodeHint: "请输入4位数字",
    joinBadCode: "这个代码不对。请检查数字，或请对方给一个新代码。",
    joinTooMany: "尝试次数太多。请等10分钟再试。",
    joinWaiting: "等待对方同意",
    joinWaitingBody: "请对方在手机上点「允许」。",
    joinDeclined: "对方没有同意",
    joinExpired: "这个代码已过期",
    joinAskNew: "请对方给一个新代码，然后再试。",
    joinCodeFor: "10分钟内有效",
    joinShowHeading: "把这个给家人看",
    joinStepOpen: "对方打开 Letterpal",
    joinStepTap: (b) => ["点 ", b],
    joinStepType: "输入这 4 个数字",
    joinNewCode: "换一个代码",
    joinSendLink: "改为发送链接",
    joinWants: (n) => `${n} 想查看您的信`,
    joinWaitingMany: (n) => `${n} 人想查看您的信`,
    allow: "允许",
    joinNo: "不允许",
    joinAllowed: (n) => `${n} 现在可以查看您的信了`,
    photoAddFor: (n) => `添加 ${n} 的照片`,
    photoChangeFor: (n) => `更换 ${n} 的照片`,
    photoNew: "换一张",
    photoRemove: "删除照片",
    photoChange: "更换照片",
    photoSaved: "照片已保存",
    photoRemoved: "照片已删除",
    photoPromptTitle: "添加您的照片",
    photoPromptBody: "这样他们一眼就认出是您。",
    photoFailed: "这张照片用不了，请换一张。",
    frameTitle: "把脸放进圆圈里",
    frameArea: "你的照片。拖动它，或用方向键移动。",
    frameDrag: "拖动",
    turn: "转一下",
    usePhoto: "用这张照片",
    chooseAnother: "换一张",
    keepTitle: "保存好您的信",
    dueOn: (date) => `${date}截止`,
    forPerson: (n) => `由${n}处理`,
    forFamily: "由家人处理",
    illDoIt: "我来做",
    cantDoIt: "我做不了",
    youOnIt: "你在处理",
    onIt: (n) => `${n}在处理`,
    remindPerson: (n) => `提醒${n}`,
    remindSend: "发提醒",
    remindSent: (when) => `已提醒 · ${when}`,
    remindSentBy: (n, when) => `${n}已提醒 · ${when}`,
    remindedYou: (n, when) => `${n}提醒了您 · ${when}`,
    remindPushed: "提醒已发到对方手机",
    remindRecent: "几分钟前已提醒过对方手机",
    remindOff: "对方手机还没开启提醒",
    remindFailed: "联系不到对方手机",
    remindOffBody: "对方下次打开 Letterpal 时会在这一项看到。",
    waSend: "用 WhatsApp 发送",
    waAlso: "也用 WhatsApp 发送",
    waRemind: (from, title, due) => `${from ? `${from}提醒您` : "提醒"}：${title}${due ? `（${due}截止）` : ""}。打开 Letterpal 查看。`,
    pushTitle: "在这部手机上接收提醒",
    pushBody: "家庭圈里有人提醒您看信时会通知您。",
    pushTurnOn: "开启",
    pushOn: "提醒已开启",
    pushBlocked: "这部手机的设置不允许提醒。",
    pushFailed: "没能开启提醒，请再试一次。",
    pushOffHint: "可随时在设置中关闭。",
    remindersLabel: "提醒",
    remindersSub: "家庭圈提醒您时",
    remindersOff: "提醒已关闭",
    remindersBlocked: "这部手机的设置不允许提醒",
    remindersInstall: "请先把 Letterpal 添加到主屏幕",
    keepBody: "您的链接是打开这些信的唯一方式。请把它保存在安全的地方。",
    keepSend: "把链接发给自己",
    keepInstall: "添加到主屏幕",
    installTitle: "把 Letterpal 添加到主屏幕",
    installIos1: "轻点分享按钮",
    installIos2: "选择“添加到主屏幕”",
    installIos3: "轻点“添加”",
    installOther1: "打开浏览器的菜单",
    installOther2: "选择“安装应用”或“添加到主屏幕”",
    installDone: "完成",
    yourPhoto: "你的照片",
    seePhoto: "查看你的照片",
    close: "关闭",
    zoomIn: "放大",
    zoomOut: "缩小",
    connectedWith: (n) => `与 ${n} 共享`,
    scanTitle: "拍信读懂内容",
    scanPrompt: "拍下信件、账单或短信，用简单的话为您解释和朗读。",
    take: "拍信",
    scamTipTitle: "不确定是不是诈骗？",
    scamTipBody: "银行与正规机构绝不会通过电话或短信要求您转账。",
    explaining: "正在用简单的话解释…",
    got: "收到照片", sender: "找寄信人", sums: "找金额和日期",
    safe: "检查是不是骗局", plain: "用简单的话写出来",
    hearing: "听你的问题", looking: "在信里找", answering: "写答案",
    listen: "听语音",
    pause: "暂停",
    slower: "慢一点",
    back5: "后退 5 秒",
    playback: "播放控制",
    gettingAudio: "正在准备声音…",
    takesLonger: "长的信可能要等 15 秒左右。",
    sendTo: (n) => (n ? `交给 ${n}` : "交给家庭圈"),
    copied: "链接已复制",
    savedFamily: "已存到「家庭圈」",
    back: "拍信",
    changeTitle: (n) => `关于这件事的第 ${n} 封信`,
    changeSince: (d) => `和您 ${d} 扫描的信是同一个编号。`,
    changeSinceToday: "和您今天扫描的一封信是同一个编号。",
    changeUp: (m) => `多了 ${m}`,
    changeDown: (m) => `少了 ${m}`,
    changeSame: "金额没变",
    dueInDays: (n) => `还有 ${n} 天到期`,
    dueTodayLong: "今天到期",
    dueWithinWeek: "一周内到期",
    overdueBy: (n) => `已逾期 ${n} 天`,
    amount: "金额",
    due: "截止日期",
    whatToDo: "需要做什么",
    todoPay: "支付 {x}",
    todoBy: "{x} 前",
    daysLeft: (n) => `还剩 ${n} 天`,
    reference: "参考编号",
    checkField: "请核对",
    scamHeading: "小心诈骗",
    scam: "这可能是骗局。不要付钱、不要点链接，也不要回复。",
    likelyScam: "很可能是骗局。不要付钱，不要回复。",
    scamBadge: "诈骗警示",
    callScamShield: "拨打 ScamShield 1799",
    scamShort: "是诈骗吗？",
    scamLine: "ScamShield 援助热线",
    camera: "相机",
    choosePhoto: "选择照片",
    closeCamera: "关闭相机",
    shutter: "拍照",
    cameraBlocked: "这里无法打开相机。再点一次“相机”使用手机相机，或用相册。",
    trySample: "试用示例信件",
    sampleHdb: "建屋局账单",
    sampleHospital: "医院账单",
    sampleScam: "诈骗短信",
    sampleHdbNov: "建屋局11月通知",
    cached: "演示存档结果",
    tryAgain: "再试一次",
    noScamSigns: "未发现诈骗迹象",
    demo: "演示",
    remindMe: "提醒我",
    onTheLetter: "对照原信",
    copy: "复制",
    copiedShort: "已复制",
    aboutLetter: "关于这封信",
    howToPay: "如何付款",
    ifIgnored: "如果不付款",
    ifHard: "如果付款有困难",
    askHeading: "就这封信提问",
    firstTitle: "先做这些",
    firstScam: "骗局。不要付钱，请打 1799。",
    nextTitle: "下一步做这个",
    nextDone: "做好了",
    nextSee: "看这封信",
    nextTick: "做完后打勾",
    allDone: "都做好了！",
    allDoneLine: "现在没有信需要您处理。",
    scanNew: "拍一封新信",
    nextJustDone: (title) => `已完成：${title}`,
    scamCount: (n) => `${n} 封诈骗信`,
    lettersCount: (n) => `你的信（${n}）`,
    stepsLeft: (n) => `还有 ${n} 步`,
    askAll: "问问所有的信",
    askAllChips: ["先处理哪封信？", "我一共要付多少钱？", "有没有骗局？"],
    ask: "语音提问",
    doneAsking: "说完了",
    thinking: "正在想…",
    fromLetter: "信上写着",
    noMic: "用不了麦克风。请点上面的问题。",
    tooShort: "没听到声音。再试一次。",
    navScan: "拍信",
    navFamily: "家庭圈",
    navSettings: "设置",
    myLink: "分享我的链接",
    copyMyLink: "复制我的链接",
    textSizeLabel: "字体大小",
    onThisPhone: "这部手机",
    navLabel: "主要",
    familyTitle: "家庭圈收件箱",
    tasks: "待办事项",
    letters: "信件记录",
    filterAll: "全部",
    filterTodo: "待处理",
    filterLetters: "信件",
    filterDone: "已完成",
    noTasks: "还没有待办事项。拍下信件后，待办事项会显示在这里。",
    noDoneTasks: "还没有已完成的事项。",
    noLetters: "还没有信件。点击下方“拍信”来拍照。",
    noLettersSide: "还没有信件。读过的信会显示在这里。",
    explanationLabel: (langName) => `信件解释（${langName}）`,
    detailsFromLetter: "信件详情",
    moreTodos: (n) => `还有 ${n} 件事要做`,
    moreDone: (n) => `已完成 ${n} 件`,
    showLess: "收起",
    mayHelp: "可能适用的援助计划（由有关机构决定）",
    questionsAsked: "已问的问题",
    seeAnswer: "看回答",
    seeAllAnswers: (n) => `看全部 ${n} 个回答`,
    recordingUnclear: "（录音不清楚）",
    overdue: "已逾期",
    today: "今天",
    inDays: (d) => `还有 ${d} 天`,
    deleteAll: "删除家庭圈的所有数据",
    deleteTitle: "删除全部内容？",
    deleteCounts: (l, k) => [l ? `${l} 封信` : null, k ? `${k} 项待办` : null].filter(Boolean).join("，"),
    deleteLoseAccess: (names) => `${names}将不能再查看`,
    deleteUndoNote: "24 小时内可以撤销。",
    keepEverything: "全部保留",
    clearLetters: "清除所有信件",
    clearTitle: "清除所有信件？",
    clearFamilyStays: "家庭圈仍然保持连接",
    clearNoUndo: "清除后无法撤销。",
    keepLetters: "保留信件",
    clearNow: "清除信件",
    deletePhrase: "确认删除",
    typeToDelete: (phrase) => `输入「${phrase}」才能删除`,
    typeMismatch: (phrase) => `先输入「${phrase}」。`,
    deleteEverything: "全部删除",
    deletedTitle: "已全部删除",
    deletedEarlier: "你已删除全部内容",
    undoUntil: (time, today) => `${today ? "今天" : "明天"} ${time} 之前可以撤销。`,
    undo: "撤销",
    removeLetter: "删除这封信",
    removeLetterConfirm: "删除这封信和它的待办事项吗？删除后无法恢复。",
    keep: "保留",
    cancel: "取消",
    letterDefault: "信件",
    errorGeneric: "出错了，请再试一次。",
    tooManyToday: "Letterpal 今天已经处理了很多，请明天再试，或者请家人帮忙。",
    languageLabel: "语言",
    voiceGuide: "语音引导",
    voiceGuideSub: "自动说出欢迎语。",
  },
  ms: {
    addToCalendar: "Tambah ke kalendar",
    markDone: "Tanda selesai",
    markNotDone: "Belum selesai",
    appName: "Letterpal",
    namePlaceholder: "cth. Aisha, Wei Ming",
    typeNameHint: "Taip nama untuk teruskan",
    shareWho: "Siapa yang patut terima ini?",
    sendAction: "Hantar",
    helperInviteTitle: "Kongsi surat kamu",
    helperInviteBody: "Keluarga, kawan atau pekerja sosial boleh nampak apa yang perlu dibuat dan ingatkan kamu.",
    langBtn: "Bahasa · MS",
    chooseLanguage: "Pilih bahasa",
    photoPromise: "Gambar tidak pernah disimpan",
    guide: "Panduan",
    startTitle: "Surat, dijelaskan dengan mudah.",
    agreeContinue: "Setuju dan teruskan",
    agreed: "Dipersetujui",
    termsLine: "Dengan meneruskan, anda mengesahkan anda berumur 18 tahun ke atas dan bersetuju dengan {x} dan {y} kami.",
    termsLink: "Terma penggunaan",
    privacyLink: "Notis privasi",
    termsTitle: "Terma penggunaan",
    privacyTitle: "Notis privasi",
    legalKeyPoints: "Perkara utama",
    legalFullInEnglish: "Teks penuh di bawah dalam bahasa Inggeris, dan versi bahasa Inggeris yang terpakai.",
    kpAi: "Letterpal menerangkan surat dengan AI dan boleh tersilap. Semak surat asal sebelum anda membayar, menandatangani atau membalas.",
    kpScam: "Jika kami memberi amaran bahawa mesej itu mungkin penipuan, jangan tekan pautannya atau membayar. Hubungi ScamShield di 1799.",
    kpAge: "Anda mesti berumur 18 tahun ke atas. Ambil gambar surat yang anda dibenarkan uruskan sahaja.",
    kpFree: "Letterpal percuma. Ia projek pelajar dan tiada kaitan dengan mana-mana pengirim yang diterangkannya.",
    kpPhoto: "Foto surat anda dihantar ke Gemini milik Google untuk dibaca. Kami tidak menyimpannya.",
    kpKeep: "Kami simpan butiran surat, dengan nombor akaun disembunyikan sebahagian, sehingga anda memadamnya atau 90 hari selepas kali terakhir anda menggunakan Letterpal.",
    kpLink: "Sesiapa yang ada pautan kumpulan keluarga anda boleh melihat surat anda. Kongsi dengan orang yang anda percayai sahaja.",
    kpDelete: "Padam semuanya bila-bila masa dengan “Padam semua data kumpulan keluarga” di halaman Kumpulan keluarga. Anda boleh membatalkannya dalam masa 24 jam.",
    qLanguage: "Bahasa apa yang paling mudah anda baca?",
    qTextSize: "Pilih saiz yang mudah anda baca",
    textSample: "Bayar $1,240.50 sebelum 19 Dis",
    sizeNormal: "Teks biasa",
    sizeLarge: "Teks besar",
    sizeLargest: "Teks paling besar",
    sizeLarger: "Teks lebih besar",
    smaller: "Kecilkan",
    bigger: "Besarkan",
    sizeLevel: (n, of) => `Saiz ${n} daripada ${of}`,
    textSampleBody: "Bayar di AXS, perbankan internet atau cawangan HDB.",
    setupNext: "Seterusnya",
    setupBack: "Kembali",
    qOwnPhone: "Adakah ini telefon anda sendiri?",
    ownPhoneYes: "Ya, saya sahaja",
    ownPhoneYesLine: "Surat anda terus dibuka lain kali.",
    ownPhoneNo: "Tidak, dikongsi",
    ownPhoneNoLine: "Telefon ini tidak ingat anda. Simpan pautan untuk kembali.",
    readyTitle: "Menyediakan Letterpal",
    readyDone: "Letterpal sudah sedia",
    readyFail: "Tidak dapat bersedia",
    readyRemember: "Mengingati telefon ini",
    readyOpening: "Membuka surat anda",
    readyForget: "Tidak diingati di telefon ini",
    thisPhone: "Telefon ini",
    phoneMine: "Milik saya",
    phoneShared: "Dikongsi",
    stepOf: (n, total) => `Langkah ${n} daripada ${total}`,
    lostTitle: "Pautan ini sudah tidak sah.",
    startAgain: "Mula semula",
    lostWhy: "Pautan ini mungkin sudah ditutup, atau tidak disalin dengan betul.",
    lostAsk: "Minta kod atau pautan baharu daripada seseorang dalam kumpulan keluarga anda.",
    audioFailed: "Audio tidak dapat dimuatkan.",
    familyWho: "Siapa boleh lihat surat-surat ini",
    addSomeone: "Tambah seseorang",
    addShort: "Tambah",
    removeMember: "Buang",
    removeConfirm: (n) => `${n} tidak akan dapat lihat surat lagi.`,
    addedOn: (d) => `Ditambah ${d}`,
    notOpened: "Belum buka pautan",
    notOpenedShort: "Belum dibuka",
    usesYourLink: "Guna pautan anda sendiri",
    you: "Anda",
    seniorNameLabel: "Nama anda, supaya mereka tahu ini anda",
    saveName: "Simpan nama",
    changeName: "Tukar",
    nameSaved: "Nama disimpan",
    lettersOf: (n) => `Surat ${n}`,
    yourLetters: "Surat anda",
    familyLetters: "Surat kumpulan keluarga",
    familyCircles: "Kumpulan keluarga",
    myCircle: "Kumpulan saya",
    circlesIn: "Kumpulan yang saya sertai",
    peopleCount: (n) => `${n} orang`,
    joinAnother: "Sertai kumpulan keluarga lain",
    removeFromPhone: (n) => `Buang ${n} dari telefon ini`,
    ifNeeded: "Jika perlu",
    translatedFrom: (x) => `Diterjemahkan daripada ${x}`,
    showOriginal: "Tunjuk asal",
    showIn: (x) => `Tunjuk dalam ${x}`,
    tickedAt: (name, when) => `${name} · ${when}`,
    todayAt: (time) => `hari ini ${time}`,
    canSeeNow: (n) => `${n} kini boleh lihat surat ini`,
    finish: "Selesai",
    sendLinkTo: (n) => `Hantar pautan kepada ${n}`,
    joinWithCode: "Sertai dengan kod",
    skipSetup: "Langkau persediaan",
    skipTitle: "Mula dengan tetapan ini",
    skipStart: "Setuju dan mula",
    joinTitle: "Sertai kumpulan keluarga",
    joinCode: "Kod",
    yourName: "Nama kamu",
    joinAction: "Sertai",
    joinCodeHint: "Taip 4 nombor itu",
    joinBadCode: "Kod itu tidak berfungsi. Semak nombornya, atau minta kod baharu.",
    joinTooMany: "Terlalu banyak cubaan. Tunggu 10 minit, kemudian cuba lagi.",
    joinWaiting: "Menunggu persetujuan",
    joinWaitingBody: "Minta mereka tekan Benarkan di telefon mereka.",
    joinDeclined: "Mereka kata tidak",
    joinExpired: "Kod ini sudah tamat",
    joinAskNew: "Minta kod baharu, kemudian cuba lagi.",
    joinCodeFor: "Sah selama 10 minit",
    joinShowHeading: "Tunjukkan ini kepada keluarga anda",
    joinStepOpen: "Mereka buka Letterpal",
    joinStepTap: (b) => ["Mereka tekan ", b],
    joinStepType: "Mereka taip 4 nombor ini",
    joinNewCode: "Kod baharu",
    joinSendLink: "Hantar pautan sahaja",
    joinWants: (n) => `${n} mahu lihat surat kamu`,
    joinWaitingMany: (n) => `${n} orang mahu lihat surat kamu`,
    allow: "Benarkan",
    joinNo: "Tidak",
    joinAllowed: (n) => `${n} kini boleh lihat surat kamu`,
    photoAddFor: (n) => `Tambah foto ${n}`,
    photoChangeFor: (n) => `Tukar foto ${n}`,
    photoNew: "Foto baru",
    photoRemove: "Buang foto",
    photoChange: "Tukar foto",
    photoSaved: "Foto disimpan",
    photoRemoved: "Foto dibuang",
    photoPromptTitle: "Tambah foto kamu",
    photoPromptBody: "Supaya mereka tahu ini kamu.",
    photoFailed: "Foto itu tidak boleh digunakan. Cuba yang lain.",
    frameTitle: "Letakkan wajah anda dalam bulatan",
    frameArea: "Foto anda. Seret, atau guna kekunci anak panah, untuk mengalihkannya.",
    frameDrag: "Seret",
    turn: "Putar",
    usePhoto: "Guna foto ini",
    chooseAnother: "Pilih yang lain",
    keepTitle: "Simpan surat kamu",
    dueOn: (date) => `Tarikh akhir ${date}`,
    forPerson: (n) => `Untuk ${n}`,
    forFamily: "Untuk keluarga",
    illDoIt: "Saya buat",
    cantDoIt: "Saya tak dapat buat",
    youOnIt: "Anda sedang uruskan",
    onIt: (n) => `${n} sedang uruskan`,
    remindPerson: (n) => `Ingatkan ${n}`,
    remindSend: "Hantar peringatan",
    remindSent: (when) => `Peringatan dihantar · ${when}`,
    remindSentBy: (n, when) => `${n} hantar peringatan · ${when}`,
    remindedYou: (n, when) => `${n} mengingatkan anda · ${when}`,
    remindPushed: "Peringatan dihantar ke telefon mereka",
    remindRecent: "Telefon mereka dapat peringatan beberapa minit lalu",
    remindOff: "Peringatan belum dihidupkan di telefon mereka",
    remindFailed: "Telefon mereka tidak dapat dihubungi",
    remindOffBody: "Mereka akan nampak di langkah ini bila buka Letterpal nanti.",
    waSend: "Hantar melalui WhatsApp",
    waAlso: "Hantar juga melalui WhatsApp",
    waRemind: (from, title, due) => `Peringatan${from ? ` daripada ${from}` : ""}: ${title}${due ? ` (tarikh akhir ${due})` : ""}. Buka Letterpal untuk melihatnya.`,
    pushTitle: "Terima peringatan di telefon ini",
    pushBody: "Bila kumpulan keluarga mengingatkan anda tentang surat.",
    pushTurnOn: "Hidupkan",
    pushOn: "Peringatan dihidupkan",
    pushBlocked: "Tetapan telefon ini menyekat peringatan.",
    pushFailed: "Tidak dapat menghidupkan peringatan. Cuba lagi.",
    pushOffHint: "Matikan bila-bila masa dalam Tetapan.",
    remindersLabel: "Peringatan",
    remindersSub: "Apabila kumpulan keluarga mengingatkan anda",
    remindersOff: "Peringatan dimatikan",
    remindersBlocked: "Disekat oleh tetapan telefon ini",
    remindersInstall: "Tambah Letterpal ke skrin utama dahulu",
    keepBody: "Pautan kamu satu-satunya cara untuk membukanya semula. Simpan di tempat yang selamat.",
    keepSend: "Hantar pautan kepada diri sendiri",
    keepInstall: "Tambah ke skrin utama",
    installTitle: "Tambah Letterpal ke skrin utama",
    installIos1: "Ketik butang Kongsi",
    installIos2: "Pilih Tambah ke Skrin Utama",
    installIos3: "Ketik Tambah",
    installOther1: "Buka menu pelayar",
    installOther2: "Pilih Pasang aplikasi atau Tambah ke skrin utama",
    installDone: "Selesai",
    yourPhoto: "Gambar anda",
    seePhoto: "Lihat gambar anda",
    close: "Tutup",
    zoomIn: "Zum masuk",
    zoomOut: "Zum keluar",
    connectedWith: (n) => `Dikongsi bersama ${n}`,
    scanTitle: "Baca surat",
    scanPrompt: "Ambil gambar surat, bil atau SMS untuk fahami maksudnya dengan mudah.",
    take: "Ambil gambar surat",
    scamTipTitle: "Kurang pasti sama ada mesej ini penipuan?",
    scamTipBody: "Bank dan agensi rasmi tidak pernah meminta kamu pindahkan wang melalui panggilan atau SMS.",
    explaining: "Sedang menjelaskan dengan mudah…",
    got: "Gambar diterima", sender: "Mencari pengirim", sums: "Mencari jumlah dan tarikh",
    safe: "Memastikan ia selamat", plain: "Menyusun penjelasan mudah",
    hearing: "Mendengar soalanmu", looking: "Menyemak isi surat", answering: "Menyediakan jawapan",
    listen: "Dengar",
    pause: "Jeda",
    slower: "Lebih perlahan",
    back5: "Undur 5 saat",
    playback: "Kawalan audio",
    gettingAudio: "Menyediakan suara…",
    takesLonger: "Surat panjang boleh ambil masa sehingga 15 saat.",
    sendTo: (n) => (n ? `Hantar kepada ${n}` : "Hantar kepada kumpulan keluarga"),
    copied: "Pautan disalin",
    savedFamily: "Disimpan dalam Kumpulan keluarga",
    back: "Imbas",
    changeTitle: (n) => `Surat ke-${n} tentang perkara ini`,
    changeSince: (d) => `Nombor rujukan sama dengan surat yang anda imbas pada ${d}.`,
    changeSinceToday: "Nombor rujukan sama dengan surat yang anda imbas hari ini.",
    changeUp: (m) => `Naik ${m}`,
    changeDown: (m) => `Turun ${m}`,
    changeSame: "Jumlah sama",
    dueInDays: (n) => `Tarikh akhir dalam ${n} hari`,
    dueTodayLong: "Tarikh akhir hari ini",
    dueWithinWeek: "Dalam seminggu",
    overdueBy: (n) => `Lewat ${n} hari`,
    amount: "Jumlah",
    due: "Bayar sebelum",
    whatToDo: "Perlu dilakukan",
    todoPay: "Bayar {x}",
    todoBy: "sebelum {x}",
    daysLeft: (n) => `${n} hari lagi`,
    reference: "No. rujukan",
    checkField: "Sila semak",
    scamHeading: "Awas penipuan",
    scam: "Ini mungkin penipuan. Jangan bayar, jangan tekan pautan, dan jangan balas.",
    likelyScam: "Besar kemungkinan ini penipuan. Jangan bayar atau balas.",
    scamBadge: "Amaran penipuan",
    callScamShield: "Hubungi ScamShield 1799",
    scamShort: "Penipuan?",
    scamLine: "Talian Bantuan ScamShield",
    camera: "Kamera",
    choosePhoto: "Pilih foto",
    closeCamera: "Tutup kamera",
    shutter: "Ambil gambar",
    cameraBlocked: "Kamera tidak dapat dibuka di sini. Tekan Kamera sekali lagi untuk kamera telefon, atau guna Foto.",
    trySample: "Cuba surat contoh",
    sampleHdb: "Bil HDB",
    sampleHospital: "Bil hospital",
    sampleScam: "SMS penipuan",
    sampleHdbNov: "Notis HDB Nov",
    cached: "Contoh demo",
    tryAgain: "Cuba lagi",
    noScamSigns: "Tiada tanda penipuan ditemui",
    demo: "Demo",
    remindMe: "Ingatkan saya",
    onTheLetter: "Lihat pada surat",
    copy: "Salin",
    copiedShort: "Disalin",
    aboutLetter: "Tentang surat ini",
    howToPay: "Cara membayar",
    ifIgnored: "Jika anda tidak membayar",
    ifHard: "Jika sukar membayar",
    askHeading: "Tanya tentang surat ini",
    firstTitle: "Buat dahulu",
    firstScam: "Penipuan. Jangan bayar. Hubungi 1799.",
    nextTitle: "Buat ini seterusnya",
    nextDone: "Selesai",
    nextSee: "Lihat surat",
    nextTick: "Tandakan bila sudah selesai",
    allDone: "Semua selesai!",
    allDoneLine: "Tiada surat perlukan anda sekarang.",
    scanNew: "Imbas surat baharu",
    nextJustDone: (title) => `Selesai: ${title}`,
    scamCount: (n) => `${n} surat penipuan`,
    lettersCount: (n) => `Surat anda (${n})`,
    stepsLeft: (n) => `${n} langkah lagi`,
    askAll: "Tanya tentang semua surat",
    askAllChips: ["Surat mana dahulu?", "Berapa jumlah yang perlu saya bayar?", "Adakah antaranya penipuan?"],
    ask: "Tanya guna suara",
    doneAsking: "Tekan bila selesai",
    thinking: "Sedang menyemak…",
    fromLetter: "Menurut surat ini",
    noMic: "Mikrofon tidak dapat digunakan. Tekan soalan di atas.",
    tooShort: "Suara tidak jelas. Cuba sekali lagi.",
    navScan: "Imbas",
    navFamily: "Kumpulan keluarga",
    navSettings: "Tetapan",
    myLink: "Kongsi pautan saya",
    copyMyLink: "Salin pautan saya",
    textSizeLabel: "Saiz teks",
    onThisPhone: "Di telefon ini",
    navLabel: "Utama",
    familyTitle: "Ruang Kumpulan Keluarga",
    tasks: "Tugasan",
    letters: "Surat",
    filterAll: "Semua",
    filterTodo: "Perlu Tindakan",
    filterLetters: "Surat",
    filterDone: "Selesai",
    noTasks: "Belum ada tugasan. Tugasan akan muncul di sini selepas surat diimbas.",
    noDoneTasks: "Belum ada tugasan yang selesai.",
    noLetters: "Belum ada surat. Tekan Imbas di bawah untuk ambil gambar surat.",
    noLettersSide: "Belum ada surat. Surat yang dibaca akan muncul di sini.",
    explanationLabel: (langName) => `Penjelasan (${langName})`,
    detailsFromLetter: "Butiran surat",
    moreTodos: (n) => `${n} lagi perlu dibuat`,
    moreDone: (n) => `${n} selesai`,
    showLess: "Tunjuk kurang",
    mayHelp: "Skim bantuan yang mungkin dapat membantu (tertakluk pada kelulusan agensi)",
    questionsAsked: "Soalan yang ditanya",
    seeAnswer: "Lihat jawapan",
    seeAllAnswers: (n) => `Lihat semua ${n} jawapan`,
    recordingUnclear: "(rakaman kurang jelas)",
    overdue: "lewat tempoh",
    today: "hari ini",
    inDays: (d) => `dalam ${d} hari`,
    deleteAll: "Padam semua data kumpulan keluarga",
    deleteTitle: "Padam semuanya?",
    deleteCounts: (l, k) => [l ? `${l} surat` : null, k ? `${k} tugasan` : null].filter(Boolean).join(", "),
    deleteLoseAccess: (names) => `${names} tidak akan dapat lihat lagi`,
    deleteUndoNote: "Anda boleh membatalkannya dalam masa 24 jam.",
    keepEverything: "Simpan semua",
    clearLetters: "Kosongkan semua surat",
    clearTitle: "Kosongkan semua surat?",
    clearFamilyStays: "Kumpulan keluarga anda kekal dipautkan",
    clearNoUndo: "Ini tidak boleh dibatalkan.",
    keepLetters: "Simpan surat",
    clearNow: "Kosongkan surat",
    deletePhrase: "Sahkan Padam",
    typeToDelete: (phrase) => `Taip "${phrase}" untuk memadam`,
    typeMismatch: (phrase) => `Taip "${phrase}" dahulu.`,
    deleteEverything: "Padam semuanya",
    deletedTitle: "Semuanya sudah dipadam",
    deletedEarlier: "Anda telah memadam semuanya",
    undoUntil: (time, today) => `Anda boleh membatalkannya sehingga ${time} ${today ? "hari ini" : "esok"}.`,
    undo: "Batal padam",
    removeLetter: "Buang surat ini",
    removeLetterConfirm: "Buang surat ini dan tugasannya? Ini tidak boleh dibatalkan.",
    keep: "Simpan",
    cancel: "Batal",
    letterDefault: "Surat",
    errorGeneric: "Maaf, ada masalah. Sila cuba sekali lagi.",
    tooManyToday: "Letterpal sudah banyak bekerja hari ini. Cuba lagi esok, atau minta bantuan ahli keluarga.",
    languageLabel: "Bahasa",
    voiceGuide: "Panduan suara",
    voiceGuideSub: "Sebut ucapan selamat datang.",
  },
  ta: {
    addToCalendar: "நாட்காட்டியில் சேர்க்கவும்",
    markDone: "முடிந்தது எனக் குறி",
    markNotDone: "இன்னும் முடியவில்லை",
    appName: "Letterpal",
    namePlaceholder: "எ.கா. பிரியா, வேய் மிங்",
    typeNameHint: "தொடர பெயரை உள்ளிடவும்",
    shareWho: "இதை யாருக்கு அனுப்ப வேண்டும்?",
    sendAction: "அனுப்பு",
    helperInviteTitle: "உங்கள் கடிதங்களைப் பகிருங்கள்",
    helperInviteBody: "குடும்பத்தினர், நண்பர் அல்லது சமூக சேவகர் செய்ய வேண்டியதைப் பார்த்து உங்களுக்கு நினைவூட்டலாம்.",
    langBtn: "மொழி · TA",
    chooseLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
    photoPromise: "புகைப்படங்கள் ஒருபோதும் சேமிக்கப்படாது",
    guide: "வழிகாட்டி",
    startTitle: "கடிதங்கள், எளிதாக.",
    agreeContinue: "ஒப்புக்கொண்டு தொடரவும்",
    agreed: "ஒப்புக்கொள்ளப்பட்டது",
    termsLine: "தொடர்வதன் மூலம், உங்களுக்கு 18 வயது அல்லது அதற்கு மேல் என்பதை உறுதிசெய்து, எங்கள் {x} மற்றும் {y} ஏற்கிறீர்கள்.",
    termsLink: "பயன்பாட்டு விதிமுறைகளை",
    privacyLink: "தனியுரிமை அறிவிப்பை",
    termsTitle: "பயன்பாட்டு விதிமுறைகள்",
    privacyTitle: "தனியுரிமை அறிவிப்பு",
    legalKeyPoints: "முக்கிய குறிப்புகள்",
    legalFullInEnglish: "கீழே உள்ள முழு உரை ஆங்கிலத்தில் உள்ளது; ஆங்கிலப் பதிப்பே செல்லுபடியாகும்.",
    kpAi: "Letterpal AI மூலம் கடிதங்களை விளக்குகிறது; அது தவறு செய்யலாம். பணம் செலுத்தும் முன், கையெழுத்திடும் முன் அல்லது பதில் அனுப்பும் முன் அசல் கடிதத்தைச் சரிபாருங்கள்.",
    kpScam: "ஒரு செய்தி மோசடியாக இருக்கலாம் என்று நாங்கள் எச்சரித்தால், அதன் இணைப்புகளைத் தொடாதீர்கள், பணம் செலுத்தாதீர்கள். ScamShield 1799 ஐ அழையுங்கள்.",
    kpAge: "உங்களுக்கு 18 வயது அல்லது அதற்கு மேல் இருக்க வேண்டும். நீங்கள் கையாள அனுமதி உள்ள கடிதங்களை மட்டுமே படம் எடுங்கள்.",
    kpFree: "Letterpal இலவசம். இது ஒரு மாணவர் திட்டம்; அது விளக்கும் எந்த அனுப்புநருடனும் தொடர்பு இல்லை.",
    kpPhoto: "உங்கள் கடிதங்களின் புகைப்படங்கள் படிக்கப்பட Google இன் Gemini க்கு அனுப்பப்படும். நாங்கள் அவற்றைச் சேமிப்பதில்லை.",
    kpKeep: "கடிதத்தின் விவரங்களை (கணக்கு எண்கள் பகுதியாக மறைக்கப்பட்டு) நீங்கள் நீக்கும் வரை, அல்லது நீங்கள் கடைசியாக Letterpal ஐப் பயன்படுத்தி 90 நாட்கள் வரை வைத்திருப்போம்.",
    kpLink: "உங்கள் குடும்ப வட்ட இணைப்பு உள்ள எவரும் உங்கள் கடிதங்களைப் பார்க்கலாம். நம்பிக்கையானவர்களுடன் மட்டுமே பகிருங்கள்.",
    kpDelete: "குடும்ப வட்டம் பக்கத்தில் “குடும்ப வட்டத்தின் அனைத்துத் தரவையும் நீக்கு” மூலம் எப்போது வேண்டுமானாலும் அனைத்தையும் நீக்கலாம். 24 மணி நேரத்திற்குள் திரும்பப் பெறலாம்.",
    qLanguage: "எந்த மொழியை நீங்கள் நன்றாகப் படிப்பீர்கள்?",
    qTextSize: "எளிதாகப் படிக்கக்கூடிய அளவைத் தேர்ந்தெடுங்கள்",
    textSample: "டிசம்பர் 19-க்குள் $1,240.50 செலுத்துங்கள்",
    sizeNormal: "சாதாரண எழுத்து",
    sizeLarge: "பெரிய எழுத்து",
    sizeLargest: "மிகப் பெரிய எழுத்து",
    sizeLarger: "இன்னும் பெரிய எழுத்து",
    smaller: "சிறிதாக்கு",
    bigger: "பெரிதாக்கு",
    sizeLevel: (n, of) => `அளவு ${n} / ${of}`,
    textSampleBody: "AXS, இணைய வங்கி அல்லது HDB கிளையில் செலுத்துங்கள்.",
    setupNext: "அடுத்து",
    setupBack: "பின்செல்",
    qOwnPhone: "இது உங்கள் சொந்த ஃபோனா?",
    ownPhoneYes: "ஆம், நான் மட்டும்",
    ownPhoneYesLine: "அடுத்த முறை உங்கள் கடிதங்கள் நேரடியாகத் திறக்கும்.",
    ownPhoneNo: "இல்லை, பகிரப்பட்டது",
    ownPhoneNoLine: "இந்த ஃபோன் உங்களை நினைவில் வைக்காது. திரும்ப வர இணைப்பை வைத்துக்கொள்ளுங்கள்.",
    readyTitle: "Letterpal-ஐத் தயார் செய்கிறோம்",
    readyDone: "Letterpal தயார்",
    readyFail: "தயார் செய்ய முடியவில்லை",
    readyRemember: "இந்த ஃபோனை நினைவில் வைக்கிறது",
    readyOpening: "உங்கள் கடிதங்களைத் திறக்கிறது",
    readyForget: "இந்த ஃபோனில் நினைவில் இருக்காது",
    thisPhone: "இந்த ஃபோன்",
    phoneMine: "என்னுடையது",
    phoneShared: "பகிர்ந்தது",
    stepOf: (n, total) => `படி ${n} / ${total}`,
    lostTitle: "இந்த இணைப்பு இனி செயல்படாது.",
    startAgain: "மீண்டும் தொடங்கு",
    lostWhy: "இந்த இணைப்பு நிறுத்தப்பட்டிருக்கலாம், அல்லது சரியாக நகலெடுக்கப்படவில்லை.",
    lostAsk: "புதிய குறியீடு அல்லது இணைப்பை உங்கள் குடும்ப வட்டத்தில் உள்ள ஒருவரிடம் கேளுங்கள்.",
    audioFailed: "ஒலி ஏற்றப்படவில்லை.",
    familyWho: "கடிதங்களை யார் பார்க்கலாம்",
    addSomeone: "ஒருவரைச் சேர்",
    addShort: "சேர்",
    removeMember: "நீக்கு",
    removeConfirm: (n) => `${n} இனி கடிதங்களைப் பார்க்க முடியாது.`,
    addedOn: (d) => `${d} அன்று சேர்க்கப்பட்டது`,
    notOpened: "இன்னும் இணைப்பைத் திறக்கவில்லை",
    notOpenedShort: "இன்னும் திறக்கவில்லை",
    usesYourLink: "உங்கள் இணைப்பையே பயன்படுத்துகிறார்",
    you: "நீங்கள்",
    seniorNameLabel: "உங்கள் பெயர், இது நீங்கள் என்று அவர்களுக்குத் தெரிய",
    saveName: "பெயரைச் சேமி",
    changeName: "மாற்று",
    nameSaved: "பெயர் சேமிக்கப்பட்டது",
    lettersOf: (n) => `${n} அவர்களின் கடிதங்கள்`,
    yourLetters: "உங்கள் கடிதங்கள்",
    familyLetters: "குடும்ப வட்டக் கடிதங்கள்",
    familyCircles: "குடும்ப வட்டங்கள்",
    myCircle: "என் வட்டம்",
    circlesIn: "நான் இருக்கும் வட்டங்கள்",
    peopleCount: (n) => `${n} பேர்`,
    joinAnother: "வேறொரு குடும்ப வட்டத்தில் சேர்",
    removeFromPhone: (n) => `${n} இந்த ஃபோனிலிருந்து நீக்கு`,
    ifNeeded: "தேவைப்பட்டால்",
    translatedFrom: (x) => `${x}-இலிருந்து மொழிபெயர்க்கப்பட்டது`,
    showOriginal: "மூலத்தைக் காட்டு",
    showIn: (x) => `${x}-இல் காட்டு`,
    tickedAt: (name, when) => `${name} · ${when}`,
    todayAt: (time) => `இன்று ${time}`,
    canSeeNow: (n) => `${n} இப்போது இந்தக் கடிதத்தைப் பார்க்கலாம்`,
    finish: "முடிந்தது",
    sendLinkTo: (n) => `${n} க்கு இணைப்பை அனுப்பு`,
    joinWithCode: "குறியீட்டுடன் சேர்",
    skipSetup: "அமைப்பைத் தவிர்",
    skipTitle: "இவற்றுடன் தொடங்கவும்",
    skipStart: "ஒப்புக்கொண்டு தொடங்கவும்",
    joinTitle: "குடும்ப வட்டத்தில் சேர்",
    joinCode: "குறியீடு",
    yourName: "உங்கள் பெயர்",
    joinAction: "சேர்",
    joinCodeHint: "4 எண்களை உள்ளிடவும்",
    joinBadCode: "அந்தக் குறியீடு வேலை செய்யவில்லை. எண்களைச் சரிபார்க்கவும், அல்லது புதிய குறியீட்டைக் கேளுங்கள்.",
    joinTooMany: "பல முறை முயன்றுவிட்டீர்கள். 10 நிமிடம் காத்திருந்து மீண்டும் முயலவும்.",
    joinWaiting: "ஒப்புதலுக்காகக் காத்திருக்கிறது",
    joinWaitingBody: "அவர்களின் தொலைபேசியில் அனுமதி என்பதைத் தட்டச் சொல்லுங்கள்.",
    joinDeclined: "அவர்கள் மறுத்துவிட்டனர்",
    joinExpired: "இந்தக் குறியீடு காலாவதியானது",
    joinAskNew: "புதிய குறியீட்டைக் கேட்டு, மீண்டும் முயலவும்.",
    joinCodeFor: "10 நிமிடங்களுக்குச் செல்லும்",
    joinShowHeading: "இதை உங்கள் குடும்பத்தினருக்குக் காட்டுங்கள்",
    joinStepOpen: "அவர்கள் Letterpal-ஐத் திறக்கிறார்கள்",
    joinStepTap: (b) => [b, " என்பதைத் தட்டுகிறார்கள்"],
    joinStepType: "இந்த 4 எண்களை உள்ளிடுகிறார்கள்",
    joinNewCode: "புதிய குறியீடு",
    joinSendLink: "பதிலாக இணைப்பை அனுப்பு",
    joinWants: (n) => `${n} உங்கள் கடிதங்களைப் பார்க்க விரும்புகிறார்`,
    joinWaitingMany: (n) => `${n} பேர் உங்கள் கடிதங்களைப் பார்க்க விரும்புகிறார்கள்`,
    allow: "அனுமதி",
    joinNo: "வேண்டாம்",
    joinAllowed: (n) => `${n} இப்போது உங்கள் கடிதங்களைப் பார்க்கலாம்`,
    photoAddFor: (n) => `${n} அவர்களின் புகைப்படத்தைச் சேர்`,
    photoChangeFor: (n) => `${n} அவர்களின் புகைப்படத்தை மாற்று`,
    photoNew: "புதிய புகைப்படம்",
    photoRemove: "புகைப்படத்தை நீக்கு",
    photoChange: "புகைப்படத்தை மாற்று",
    photoSaved: "புகைப்படம் சேமிக்கப்பட்டது",
    photoRemoved: "புகைப்படம் நீக்கப்பட்டது",
    photoPromptTitle: "உங்கள் புகைப்படத்தைச் சேருங்கள்",
    photoPromptBody: "அது நீங்கள்தான் என்று அவர்களுக்குத் தெரியும்.",
    photoFailed: "அந்தப் புகைப்படத்தைப் பயன்படுத்த முடியவில்லை. வேறொன்றை முயலுங்கள்.",
    frameTitle: "உங்கள் முகத்தை வட்டத்துக்குள் வையுங்கள்",
    frameArea: "உங்கள் படம். நகர்த்த, இழுக்கவும் அல்லது அம்புக்குறி விசைகளைப் பயன்படுத்தவும்.",
    frameDrag: "இழுக்கவும்",
    turn: "திருப்பு",
    usePhoto: "இந்தப் படத்தைப் பயன்படுத்து",
    chooseAnother: "வேறொன்றைத் தேர்வுசெய்",
    keepTitle: "உங்கள் கடிதங்களைப் பாதுகாத்திடுங்கள்",
    dueOn: (date) => `கடைசி நாள் ${date}`,
    forPerson: (n) => `${n} செய்ய வேண்டியது`,
    forFamily: "குடும்பம் செய்ய வேண்டியது",
    illDoIt: "நான் செய்கிறேன்",
    cantDoIt: "என்னால் முடியாது",
    youOnIt: "நீங்கள் செய்கிறீர்கள்",
    onIt: (n) => `${n} செய்கிறார்`,
    remindPerson: (n) => `நினைவூட்டு: ${n}`,
    remindSend: "நினைவூட்டல் அனுப்பு",
    remindSent: (when) => `நினைவூட்டல் அனுப்பப்பட்டது · ${when}`,
    remindSentBy: (n, when) => `${n} நினைவூட்டினார் · ${when}`,
    remindedYou: (n, when) => `${n} நினைவூட்டினார் · ${when}`,
    remindPushed: "அவர்களின் ஃபோனுக்கு நினைவூட்டல் அனுப்பப்பட்டது",
    remindRecent: "சில நிமிடங்களுக்கு முன் அவர்களின் ஃபோனுக்கு நினைவூட்டல் சென்றது",
    remindOff: "அவர்களின் ஃபோனில் நினைவூட்டல்கள் இயக்கப்படவில்லை",
    remindFailed: "அவர்களின் ஃபோனை அடைய முடியவில்லை",
    remindOffBody: "அடுத்த முறை Letterpal-ஐத் திறக்கும்போது இந்தப் படியில் பார்ப்பார்கள்.",
    waSend: "WhatsApp-இல் அனுப்பு",
    waAlso: "WhatsApp-இலும் அனுப்பு",
    waRemind: (from, title, due) => `${from ? `${from} அனுப்பிய ` : ""}நினைவூட்டல்: ${title}${due ? ` (கடைசி நாள் ${due})` : ""}. பார்க்க Letterpal-ஐத் திறக்கவும்.`,
    pushTitle: "இந்த ஃபோனில் நினைவூட்டல்களைப் பெறுங்கள்",
    pushBody: "குடும்ப வட்டத்தினர் ஒரு கடிதம் பற்றி நினைவூட்டும்போது.",
    pushTurnOn: "இயக்கு",
    pushOn: "நினைவூட்டல்கள் இயக்கப்பட்டன",
    pushBlocked: "இந்த ஃபோனின் அமைப்புகள் நினைவூட்டல்களைத் தடுக்கின்றன.",
    pushFailed: "நினைவூட்டல்களை இயக்க முடியவில்லை. மீண்டும் முயலுங்கள்.",
    pushOffHint: "அமைப்புகளில் எப்போது வேண்டுமானாலும் நிறுத்தலாம்.",
    remindersLabel: "நினைவூட்டல்கள்",
    remindersSub: "குடும்ப வட்டத்தினர் நினைவூட்டும்போது",
    remindersOff: "நினைவூட்டல்கள் நிறுத்தப்பட்டன",
    remindersBlocked: "இந்த ஃபோனின் அமைப்புகள் தடுக்கின்றன",
    remindersInstall: "முதலில் Letterpal ஐ முகப்புத் திரையில் சேருங்கள்",
    keepBody: "இவற்றை மீண்டும் திறக்க உங்கள் இணைப்பு மட்டுமே வழி. அதைப் பாதுகாப்பான இடத்தில் சேமியுங்கள்.",
    keepSend: "என் இணைப்பை எனக்கே அனுப்பு",
    keepInstall: "முகப்புத் திரையில் சேர்",
    installTitle: "Letterpal ஐ முகப்புத் திரையில் சேருங்கள்",
    installIos1: "பகிர் பொத்தானைத் தட்டுங்கள்",
    installIos2: "முகப்புத் திரையில் சேர் என்பதைத் தேர்ந்தெடுங்கள்",
    installIos3: "சேர் என்பதைத் தட்டுங்கள்",
    installOther1: "உலாவியின் மெனுவைத் திறங்கள்",
    installOther2: "செயலியை நிறுவு அல்லது முகப்புத் திரையில் சேர் என்பதைத் தேர்ந்தெடுங்கள்",
    installDone: "முடிந்தது",
    yourPhoto: "உங்கள் புகைப்படம்",
    seePhoto: "உங்கள் புகைப்படத்தைப் பார்க்கவும்",
    close: "மூடு",
    zoomIn: "பெரிதாக்கு",
    zoomOut: "சிறிதாக்கு",
    connectedWith: (n) => `${n} உடன் பகிரப்பட்டது`,
    scanTitle: "கடிதத்தைப் படிக்கவும்",
    scanPrompt: "கடிதம், பில் அல்லது SMS-ஐ புகைப்படம் எடுத்து எளிய விளக்கத்தைக் கேளுங்கள்.",
    take: "கடிதத்தை புகைப்படம் எடு",
    scamTipTitle: "இது மோசடியா எனச் சந்தேகமா?",
    scamTipBody: "வங்கிகள் மற்றும் அதிகாரப்பூர்வ நிறுவனங்கள் ஒருபோதும் தொலைபேசி அல்லது SMS மூலம் பணம் அனுப்பக் கேட்க மாட்டார்கள்.",
    explaining: "எளிய தமிழில் விளக்குகிறது…",
    got: "புகைப்படம் கிடைத்தது", sender: "அனுப்பியவரைத் தேடுகிறது", sums: "தொகையையும் தேதியையும் தேடுகிறது",
    safe: "பாதுகாப்பானதா எனச் சரிபார்க்கிறது", plain: "எளிய வார்த்தைகளில் எழுதுகிறது",
    hearing: "உங்கள் கேள்வியைக் கேட்கிறது", looking: "கடிதத்தில் தேடுகிறது", answering: "பதிலை எழுதுகிறது",
    listen: "கேளுங்கள்",
    pause: "நிறுத்து",
    slower: "மெதுவாக",
    back5: "5 விநாடிகள் பின்னால்",
    playback: "ஒலி கட்டுப்பாடு",
    gettingAudio: "குரலைத் தயாரிக்கிறது…",
    takesLonger: "நீண்ட கடிதங்களுக்கு 15 விநாடிகள் வரை ஆகலாம்.",
    sendTo: (n) => (n ? `${n} க்கு அனுப்பு` : "குடும்ப வட்டத்திற்கு அனுப்பு"),
    copied: "இணைப்பு நகலெடுக்கப்பட்டது",
    savedFamily: "குடும்ப வட்டம் பகுதியில் சேமிக்கப்பட்டது",
    back: "ஸ்கேன்",
    amount: "தொகை",
    due: "செலுத்த வேண்டிய தேதி",
    whatToDo: "செய்ய வேண்டியது",
    todoPay: "{x} கட்டவும்",
    todoBy: "{x}-க்குள்",
    daysLeft: (n) => `இன்னும் ${n} நாட்கள்`,
    reference: "குறிப்பு எண்",
    checkField: "சரிபார்க்கவும்",
    scamHeading: "மோசடி எச்சரிக்கை",
    scam: "இது மோசடியாக இருக்கலாம். பணம் செலுத்த வேண்டாம், இணைப்புகளைத் தொட வேண்டாம், பதில் அளிக்க வேண்டாம்.",
    likelyScam: "மோசடியாக இருக்கலாம். பணம் செலுத்தவோ பதிலளிக்கவோ வேண்டாம்.",
    scamBadge: "மோசடி எச்சரிக்கை",
    callScamShield: "ScamShield 1799 அழைக்கவும்",
    scamShort: "மோசடியா?",
    scamLine: "ScamShield உதவி\u00a0எண்", // no-break space keeps "helpline" on one line
    camera: "கேமரா",
    choosePhoto: "புகைப்படம் தேர்வு",
    closeCamera: "கேமராவை மூடு",
    shutter: "படம் எடு",
    cameraBlocked: "இங்கே கேமராவைத் திறக்க முடியவில்லை. தொலைபேசி கேமராவுக்கு மீண்டும் கேமராவைத் தட்டவும், அல்லது புகைப்படங்களைப் பயன்படுத்தவும்.",
    trySample: "மாதிரி கடிதத்தை முயலவும்",
    sampleHdb: "HDB பில்",
    sampleHospital: "மருத்துவ பில்",
    sampleScam: "மோசடி SMS",
    sampleHdbNov: "HDB நவம்பர் அறிவிப்பு",
    cached: "சேமிக்கப்பட்ட மாதிரி முடிவு",
    tryAgain: "மீண்டும் முயற்சிக்கவும்",
    noScamSigns: "மோசடி அறிகுறிகள் எதுவும் இல்லை",
    demo: "மாதிரி",
    remindMe: "எனக்கு நினைவூட்டு",
    onTheLetter: "கடிதத்தில் பார்க்கவும்",
    copy: "நகலெடு",
    copiedShort: "நகலெடுக்கப்பட்டது",
    aboutLetter: "இந்தக் கடிதம் பற்றி",
    howToPay: "எப்படிச் செலுத்துவது",
    ifIgnored: "செலுத்தாவிட்டால்",
    ifHard: "செலுத்துவது கடினமாக இருந்தால்",
    askHeading: "இந்தக் கடிதம் பற்றிக் கேளுங்கள்",
    firstTitle: "முதலில் செய்ய வேண்டியவை",
    firstScam: "மோசடி. பணம் செலுத்த வேண்டாம். 1799-ஐ அழைக்கவும்.",
    nextTitle: "அடுத்து இதைச் செய்யுங்கள்",
    nextDone: "முடிந்தது",
    nextSee: "கடிதத்தைப் பார்க்க",
    nextTick: "முடிந்ததும் டிக் செய்யவும்",
    allDone: "எல்லாம் முடிந்தது!",
    allDoneLine: "இப்போது எந்தக் கடிதமும் உங்களுக்காகக் காத்திருக்கவில்லை.",
    scanNew: "புதிய கடிதத்தை ஸ்கேன் செய்யவும்",
    nextJustDone: (title) => `முடிந்தது: ${title}`,
    scamCount: (n) => `${n} மோசடி கடிதம்`,
    lettersCount: (n) => `உங்கள் கடிதங்கள் (${n})`,
    stepsLeft: (n) => `இன்னும் ${n} படிகள்`,
    askAll: "எல்லாக் கடிதங்கள் பற்றியும் கேளுங்கள்",
    askAllChips: ["எந்தக் கடிதத்தை முதலில் பார்க்க வேண்டும்?", "மொத்தம் எவ்வளவு செலுத்த வேண்டும்?", "இவற்றில் ஏதாவது மோசடியா?"],
    ask: "குரலில் கேளுங்கள்",
    doneAsking: "முடிந்ததும் தட்டவும்",
    thinking: "சிந்திக்கிறது…",
    fromLetter: "கடிதத்தில் உள்ளது",
    noMic: "மைக்ரோஃபோனைப் பயன்படுத்த முடியவில்லை. மேலே உள்ள கேள்வியைத் தட்டவும்.",
    tooShort: "எதுவும் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.",
    navScan: "ஸ்கேன்",
    navFamily: "குடும்ப வட்டம்",
    navSettings: "அமைப்புகள்",
    myLink: "என் இணைப்பைப் பகிரவும்",
    copyMyLink: "என் இணைப்பை நகலெடு",
    textSizeLabel: "எழுத்து அளவு",
    onThisPhone: "இந்தக் கைபேசியில்",
    navLabel: "முதன்மை",
    familyTitle: "குடும்ப வட்ட இன்பாக்ஸ்",
    tasks: "பணிகள்",
    letters: "கடிதங்கள்",
    filterAll: "அனைத்தும்",
    filterTodo: "செய்ய வேண்டியவை",
    filterLetters: "கடிதங்கள்",
    filterDone: "முடிந்தது",
    noTasks: "இன்னும் பணிகள் இல்லை. கடிதம் புகைப்படம் எடுத்ததும் பணிகள் இங்கே தோன்றும்.",
    noDoneTasks: "முடிந்த பணிகள் இன்னும் இல்லை.",
    noLetters: "இன்னும் கடிதங்கள் இல்லை. கடிதத்தைப் புகைப்படம் எடுக்க கீழே உள்ள ஸ்கேன் தட்டவும்.",
    noLettersSide: "இன்னும் கடிதங்கள் இல்லை. படித்த கடிதங்கள் இங்கே தோன்றும்.",
    explanationLabel: (langName) => `விளக்கம் (${langName})`,
    detailsFromLetter: "கடித விவரங்கள்",
    moreTodos: (n) => `இன்னும் ${n} செய்ய வேண்டியவை`,
    moreDone: (n) => `${n} முடிந்தது`,
    showLess: "குறைவாகக் காட்டு",
    mayHelp: "பொருந்தக்கூடிய உதவித் திட்டங்கள் (நிறுவனம் தீர்மானிக்கும்)",
    questionsAsked: "கேட்கப்பட்ட கேள்விகள்",
    seeAnswer: "பதிலைப் பார்க்கவும்",
    seeAllAnswers: (n) => `${n} பதில்களையும் பார்க்கவும்`,
    recordingUnclear: "(பதிவு தெளிவாக இல்லை)",
    overdue: "காலாவதியானது",
    today: "இன்று",
    changeTitle: (n) => `இது பற்றிய ${n}-\u2060வது கடிதம்`, // U+2060 keeps "2-வது" on one line
    changeSince: (d) => `${d} அன்று நீங்கள் ஸ்கேன் செய்த கடிதத்தின் அதே குறிப்பு எண்.`,
    changeSinceToday: "இன்று நீங்கள் ஸ்கேன் செய்த ஒரு கடிதத்தின் அதே குறிப்பு எண்.",
    changeUp: (m) => `${m} கூடியுள்ளது`,
    changeDown: (m) => `${m} குறைந்துள்ளது`,
    changeSame: "அதே தொகை",
    dueInDays: (n) => (n === 1 ? "நாளையே கடைசி நாள்" : `${n} நாட்களில் கடைசி நாள்`),
    dueTodayLong: "இன்றே கடைசி நாள்",
    dueWithinWeek: "ஒரு வாரத்துக்குள்",
    overdueBy: (n) => `${n} நாள் தாமதம்`,
    inDays: (d) => `${d} நாட்களில்`,
    deleteAll: "குடும்ப வட்டத்தின் அனைத்துத் தரவையும் நீக்கு",
    deleteTitle: "அனைத்தையும் நீக்கவா?",
    deleteCounts: (l, k) => [l ? `${l} கடிதங்கள்` : null, k ? `${k} பணிகள்` : null].filter(Boolean).join(", "),
    deleteLoseAccess: (names) => `${names} இனி பார்க்க முடியாது`,
    deleteUndoNote: "24 மணி நேரத்திற்குள் இதைத் திரும்பப் பெறலாம்.",
    keepEverything: "அனைத்தையும் வைத்திரு",
    clearLetters: "எல்லாக் கடிதங்களையும் அழி",
    clearTitle: "எல்லாக் கடிதங்களையும் அழிக்கவா?",
    clearFamilyStays: "உங்கள் குடும்ப வட்டம் இணைந்தே இருக்கும்",
    clearNoUndo: "இதைத் திரும்பப் பெற முடியாது.",
    keepLetters: "கடிதங்களை வைத்திரு",
    clearNow: "கடிதங்களை அழி",
    deletePhrase: "Confirm Delete",
    typeToDelete: (phrase) => `நீக்க "${phrase}" என்று தட்டச்சு செய்யுங்கள்`,
    typeMismatch: (phrase) => `முதலில் "${phrase}" என்று தட்டச்சு செய்யுங்கள்.`,
    deleteEverything: "அனைத்தையும் நீக்கு",
    deletedTitle: "அனைத்தும் நீக்கப்பட்டது",
    deletedEarlier: "நீங்கள் அனைத்தையும் நீக்கினீர்கள்",
    undoUntil: (time, today) => `${today ? "இன்று" : "நாளை"} ${time} வரை இதைத் திரும்பப் பெறலாம்.`,
    undo: "திரும்பப் பெறு",
    removeLetter: "இந்தக் கடிதத்தை நீக்கு",
    removeLetterConfirm: "இந்தக் கடிதத்தையும் அதன் பணிகளையும் நீக்கவா? இதை மீட்டெடுக்க முடியாது.",
    keep: "வைத்திரு",
    cancel: "ரத்து செய்",
    letterDefault: "கடிதம்",
    errorGeneric: "ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும்.",
    tooManyToday: "Letterpal இன்று நிறைய வேலை செய்துவிட்டது. நாளை மீண்டும் முயலவும், அல்லது குடும்பத்தினரின் உதவியைக் கேளுங்கள்.",
    languageLabel: "மொழி",
    voiceGuide: "குரல் வழிகாட்டி",
    voiceGuideSub: "வரவேற்பைச் சொல்லும்.",
  },
};

const LANGS = [
  ["en", "English"],
  ["zh", "中文"],
  ["ms", "Melayu"],
  ["ta", "தமிழ்"],
];
const LANG_MENU_LABELS = {
  en: "English",
  zh: "中文 (Chinese)",
  ms: "Bahasa Melayu",
  ta: "தமிழ் (Tamil)",
};
// What the language button shows: short enough for the header, in each language's own script.
const LANG_SHORT = { en: "EN", zh: "中文", ms: "BM", ta: "தமிழ்" };

const LANG_FULL = {
  en: "English",
  zh: "中文",
  ms: "Bahasa Melayu",
  ta: "தமிழ்",
};
// The welcome screen's rows: "Welcome" in each language, over the language's name. The Tamil
// needs a native check (நல்வரவு is the other choice).
const GREETINGS = {
  en: "Welcome",
  zh: "欢迎",
  ms: "Selamat datang",
  ta: "வரவேற்கிறோம்",
};
// What the speaker beside each welcome row says, in that language.
// scripts/setup_voice.py records these into web/setup/; re-record when one changes.
const LANG_CLIPS = {
  en: "Welcome to Letterpal.",
  zh: "欢迎使用 Letterpal。",
  ms: "Selamat datang ke Letterpal.",
  ta: "Letterpal-க்கு வரவேற்கிறோம்.",
};
// Said once on setup step 1, after she picks her language: warmer than the row's "Welcome",
// so she doesn't hear the same line twice, and worded the way people here talk to their
// elders ("Come, let's…", "Jom", spoken Tamil). Recorded by scripts/setup_voice.py.
const HELLO_CLIPS = {
  en: "Hello! So happy to see you. Come, let's read your letters together.",
  zh: "你好！很高兴见到你。来，我们一起看信。",
  ms: "Hai! Seronok jumpa anda. Jom, kita baca surat sama-sama.",
  ta: "வணக்கம்! உங்களைப் பார்த்ததுல ரொம்ப சந்தோஷம். வாங்க, சேர்ந்து கடிதங்களைப் படிக்கலாம்.",
};
const LOCALES = { zh: "zh-SG", en: "en-SG", ms: "ms-SG", ta: "ta-SG" };
const MAX_SIDE = 1600;
const SAMPLE_LETTERS = [
  { id: "hdb", file: "letter-1-hdb-arrears.png", labelKey: "sampleHdb", icon: "doc" },
  { id: "hospital", file: "letter-2-hospital-bill.png", labelKey: "sampleHospital", icon: "doc" },
  { id: "scam", file: "letter-3-mas-scam-sms.png", labelKey: "sampleScam", icon: "alert", danger: true },
  { id: "hdb_nov", file: "letter-9-hdb-arrears-nov.png", labelKey: "sampleHdbNov", icon: "history" },
];

const app = document.getElementById("app");
// The phone's own language until the reader picks one (setup step 1, or the language menu).
function guessLang() {
  for (const code of navigator.languages || [navigator.language || ""]) {
    const c = String(code).toLowerCase();
    if (c.startsWith("zh")) return "zh";
    if (c.startsWith("ms") || c.startsWith("id")) return "ms";
    if (c.startsWith("ta")) return "ta";
    if (c.startsWith("en")) return "en";
  }
  return "en";
}
function storedLang() {
  const l = localStorage.getItem("lang");
  return l && T[l] ? l : guessLang();
}
let lang = storedLang();
// "Slower" listening is the senior's choice and stays on until they turn it off.
Player.rate = localStorage.getItem("lp_slow") === "1" ? 0.85 : 1;
if (!T[lang]) lang = "en";

// <main> is not a live region: a redrawn screen would be read out whole. Short news a screen
// reader should hear ("Link copied", an answer) goes through this one polite region instead.
const DEFAULT_TITLE = document.title;
const announcer = el("p", { class: "sr-only", role: "status" });
document.body.append(announcer);
function announce(text) {
  announcer.textContent = "";
  if (text) setTimeout(() => { announcer.textContent = text; }, 60);
}

// Senders are copied as printed, and many letterheads are in capitals ("NORTHVIEW GENERAL
// HOSPITAL"), which read as shouting and wrap sooner. An all-capitals name is shown in title
// case; initials keep their capitals: known ones (MAS, IRAS) and any word without a vowel (HDB,
// CPF, SP). A name that already has small letters is left exactly as printed.
const KEEP_CAPS = new Set(["MAS", "IRAS", "OCBC", "UOB", "DBS", "POSB", "MOH", "MOM", "MOE", "MSF", "ICA", "LTA", "NEA", "PUB", "SPF", "SCDF", "CDC", "NUH", "NTUC", "CHAS", "AIA", "URA", "IMDA", "ACRA", "AXS", "GST", "NRIC", "NUS", "NTU", "SMU", "SIT", "SUSS", "SGX"]);
const TITLE_ANYWAY = new Set(["MR", "MRS", "MS", "DR", "ST", "LTD", "BLK"]);
const SMALL_WORDS = new Set(["of", "and", "the", "for", "to", "at", "in", "on", "by"]);
function tidyName(name) {
  if (typeof name !== "string" || /[a-z]/.test(name) || !/[A-Z]{2}/.test(name)) return name;
  return name.replace(/[A-Z]+(?:['’][A-Z]+)?/g, (word, at) => {
    if (KEEP_CAPS.has(word) || (!/[AEIOUY]/.test(word) && !TITLE_ANYWAY.has(word))) return word;
    const lower = word.toLowerCase();
    if (at > 0 && SMALL_WORDS.has(lower)) return lower;
    return lower[0].toUpperCase() + lower.slice(1);
  });
}

// The sender's round badge on the result: "HDB" stays as it is, "Northview General Hospital"
// becomes "NG", and a name in Chinese or Tamil shows its first character (a whole Tamil letter
// with its vowel sign, not half of one).
function initialsOf(name) {
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const first = (w) => (seg ? seg.segment(w)[Symbol.iterator]().next().value.segment : [...w][0]);
  const words = String(name || "").split(/[\s\-–—/,.()&]+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w) && !SMALL_WORDS.has(w.toLowerCase()));
  if (!words.length) return "";
  if (!/^[A-Za-z0-9'’]+$/.test(words[0])) return first(words[0]);
  if (words.length === 1) return /^[A-Z0-9]{2,3}$/.test(words[0]) ? words[0] : first(words[0]).toUpperCase();
  return (first(words[0]) + first(words[1])).toUpperCase();
}

// Sender badges: our own duotone icons, drawn on a 32 grid. `t` is the tint, printed 1.7 units
// down and right of the ink line like a slightly off-register print; `l` is the ink line. The
// tint's colour comes from CSS (.duo-tint), never from here. Dots (h.01) get a heavier stroke.
const SHIELD32 = "M16 28s10-4.6 10-12.6V8L16 4 6 8v7.4C6 23.4 16 28 16 28z";
const DUO = {
  hospital: { t: ["M6 28V11a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v17z"], l: ["M6 28V11a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v17", "M3 28h26", "M16 12.5v6.5M12.75 15.75h6.5", "M13 28v-4.5h6V28", "M9.6 13h.01M22.4 13h.01M9.6 19h.01M22.4 19h.01"] },
  hdb: { t: ["M8 28V5.5A1.5 1.5 0 0 1 9.5 4h11A1.5 1.5 0 0 1 22 5.5V28z"], l: ["M8 28V5.5A1.5 1.5 0 0 1 9.5 4h11A1.5 1.5 0 0 1 22 5.5V28", "M3 28h26", "M11 8.5h2M17 8.5h2M11 12.5h2M17 12.5h2M11 16.5h2M17 16.5h2M11 20.5h2M17 20.5h2", "M14 28v-3.5h2V28", "M22 10.5h6.5M22 15h6.5", "M24.6 10.5v2.6M26.8 15v2.6"] },
  cpf: { t: ["M16 4.5c-3.6 0-6 5.2-6 9.2a6 6 0 0 0 12 0c0-4-2.4-9.2-6-9.2z"], l: ["M16 4.5c-3.6 0-6 5.2-6 9.2a6 6 0 0 0 12 0c0-4-2.4-9.2-6-9.2z", "M4.5 17c1 6 5.6 9.5 11.5 9.5S26.5 23 27.5 17", "M7.6 22.6c5.4 1.7 11.4 1.7 16.8 0", "M13.3 10.4c.4-1.2 1.1-2.2 1.9-2.8"] },
  tax: { t: ["M8 4h16v24l-2.7-1.8-2.6 1.8-2.7-1.8-2.7 1.8-2.6-1.8L8 28z"], l: ["M8 4h16v24l-2.7-1.8-2.6 1.8-2.7-1.8-2.7 1.8-2.6-1.8L8 28z", "M12 9.5h8M12 13.5h8", "M19.5 17.5l-7 6", "M12.9 18h.01M19.1 23h.01"] },
  townCouncil: { t: ["M4 28V9.5A1.5 1.5 0 0 1 5.5 8h11A1.5 1.5 0 0 1 18 9.5V28z", "M24.5 8a5 5 0 1 1 0 10a5 5 0 1 1 0-10z"], l: ["M4 28V9.5A1.5 1.5 0 0 1 5.5 8h11A1.5 1.5 0 0 1 18 9.5V28", "M7.5 12h2M12.5 12h2M7.5 16h2M12.5 16h2", "M4 20.5h14M8.5 20.5V28M13.5 20.5V28", "M24.5 8a5 5 0 1 1 0 10a5 5 0 1 1 0-10z", "M24.5 18v10", "M2 28h28"] },
  utilities: { t: ["M16 4c-4.2 5.4-8 9.8-8 14.4a8 8 0 0 0 16 0C24 13.8 20.2 9.4 16 4z"], l: ["M16 4c-4.2 5.4-8 9.8-8 14.4a8 8 0 0 0 16 0C24 13.8 20.2 9.4 16 4z", "M17.4 12.4l-3.8 6.2h4.8l-3.8 6.2"] },
  government: { t: ["M4 12 16 5l12 7z", "M5 24.5h22V28H5z"], l: ["M4 12 16 5l12 7H4z", "M8 15v7M13.3 15v7M18.7 15v7M24 15v7", "M5 24.5h22", "M3 28h26"] },
  sms: { t: ["M7 6h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H14l-6 5v-5H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"], l: ["M7 6h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H14l-6 5v-5H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z", "M11 14h.01M16 14h.01M21 14h.01"] },
  shieldOk: { t: [SHIELD32], l: [SHIELD32, "m11.5 16.2 3 3 6-6.2"] },
  shieldCheckFirst: { t: [SHIELD32], l: [SHIELD32, "M16 10.5v6M16 21.2h.01"] },
};

function duoIcon(name, extraClass = "") {
  const g = DUO[name];
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 32 32");
  s.setAttribute("class", extraClass ? `duo ${extraClass}` : "duo");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<g class="duo-tint" transform="translate(1.7 1.7)">${g.t.map((d) => `<path d="${d}"/>`).join("")}</g>`
    + g.l.map((d) => `<path d="${d}"${d.includes("h.01") ? ' class="duo-dot"' : ""}/>`).join("");
  return s;
}

// Which kind of sender a letter comes from, for its badge. Only from the name the letter prints
// (and a text message's type), so it says what the sender claims to be, never that it's genuine.
// Unknown senders return null and keep their initials. Order matters: "Housing & Development
// Board" is HDB before "board" could read as government.
const SENDER_KINDS = [
  ["hospital", /hospital|polyclinic|clinic|medical|healthcare|医院|诊所|综合诊疗所|மருத்துவ/i],
  ["hdb", /\bHDB\b|housing\s*(?:&|and)\s*development|建屋发展局|建屋局/i],
  ["cpf", /\bCPF\b|central provident|公积金/i],
  ["tax", /\bIRAS\b|inland revenue|\btax\b|税务/i],
  ["townCouncil", /town council|市镇理事会/i],
  ["utilities", /utilit|\bSP (?:group|services)\b|\bPUB\b|\bwater\b|electricity|\bgas\b|水电|电力/i],
  ["government", /ministry|government|\bgov\.sg\b|authority|\bMO[HMEF]\b|\bMSF\b|\bICA\b|\bLTA\b|\bNEA\b|police|政府|[财卫人教]部/i],
];
function senderKind(name, letterType) {
  if (letterType === "sms") return "sms";
  const hit = SENDER_KINDS.find(([, re]) => re.test(String(name || "")));
  return hit ? hit[0] : null;
}

// A new screen: its name in the browser tab, and focus on its first heading (or on `target`), so
// keyboard and screen-reader users start at the top of what changed, not back on the page body.
// Only for a change of screen, never for a timed refresh. Leaves focus alone while a sheet is open.
function screenReady(title, target = null) {
  readyCount++;
  if (readyHook) queueMicrotask(readyHook); // a page move waiting for this page (movePage)
  document.title = title ? `${title} · Letterpal` : DEFAULT_TITLE;
  if (document.querySelector('[aria-modal="true"]')) return;
  const node = target || app.querySelector("h1") || app.querySelector("h2");
  if (!node) return;
  if (!node.hasAttribute("tabindex")) node.setAttribute("tabindex", "-1");
  node.focus({ preventScroll: true });
}

let activeCleanup = null;
let viewToken = 0;

function runCleanup() {
  if (typeof Player !== "undefined") {
    try { Player.stopCurrent(); } catch {}
  }
  if (activeCleanup) {
    try { activeCleanup(); } catch {}
    activeCleanup = null;
  }
}

const t = (key, ...args) => {
  const v = (T[lang] || T.en)[key] ?? T.en[key];
  return typeof v === "function" ? v(...args) : v;
};

// ---------- helpers ----------
// iPhone and iPad Safari answer every upload button with one system menu (Photo Library,
// Take Photo, Choose File), so Photos and Files there would open the same thing. iPadOS
// reports itself as a Mac; a touch screen tells it apart.
// Android Chrome offers its own Install box; keep it for the "Add to home screen" button.
let installPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; });
const isInstalled = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

function isIOS() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function icon(name, extraClass = "") {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("class", extraClass ? `icon ${extraClass}` : "icon");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = ICONS[name];
  return s;
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  return node;
}

// The letter's own language (ISO 639-1 from the read step). A quote keeps it, so a screen
// reader reads an English line in English on a Chinese page (WCAG 3.1.2).
const letterLangOf = (x) => {
  const code = x && x.language_detected;
  return typeof code === "string" && /^[a-z]{2}$/i.test(code) ? code.toLowerCase() : null;
};

function quoteChip(text, letterLang, prefix, tag = "div") {
  return el(tag, { class: "quote-chip" }, prefix ? `${prefix}: ` : null, el("span", { lang: letterLang }, `“${text}”`));
}

// A string with {x} (and optionally {y}) in it, with nodes put in those places
// ("Pay {x}" → "Pay ", <span>$12</span>).
function fillIn(template, node, node2 = null) {
  return String(template).split(/(\{[xy]\})/).map((part) =>
    part === "{x}" ? node : part === "{y}" ? node2 : part || null);
}

// The link's key (the senior's household ID, or a helper's own member code). Household routes
// carry it in the path; letter, task and answer routes need it in this header (app/main.py).
let accessKey = "";
const keyHeaders = () => (accessKey ? { "X-Letterpal-Key": accessKey } : {});

async function api(path, opts = {}) {
  if (path.startsWith("/api/")) opts = { ...opts, headers: { ...keyHeaders(), ...(opts.headers || {}) } };
  const res = await fetch(path, opts);
  if (!res.ok) {
    let detail = t("errorGeneric");
    try { detail = (await res.json()).detail || detail; } catch {}
    // A spending cap (app/main.py, spend): say it in her language, not the server's English.
    if (res.status === 429) detail = t("tooManyToday");
    const err = new Error(typeof detail === "object" ? detail.message : detail);
    err.status = res.status;
    if (typeof detail === "object") err.info = detail; // e.g. 410: when the undo of "Delete all" ends
    throw err;
  }
  if (res.status === 204) return null;
  const type = res.headers.get("content-type") || "";
  return type.includes("json") ? res.json() : res.blob();
}

function money(v) {
  return v == null ? null : "$" + Number(v).toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function niceDate(iso, l = lang) {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(LOCALES[l] || "en-SG", { day: "numeric", month: "short", year: "numeric" });
}

function daysUntil(iso) {
  if (!iso) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + "T00:00:00") - today) / 86400000);
}

// A letter with the same reference as one already scanned: what changed since then.
// Days left are counted here, from today, so the line stays right on a later visit.
function changeParts(h, deadline) {
  if (!h || !h.earlier || !h.earlier.length) return null;
  const diff = h.amount_change;
  const change = diff == null ? null : diff > 0 ? t("changeUp", money(diff)) : diff < 0 ? t("changeDown", money(-diff)) : t("changeSame");
  const left = deadline ? daysUntil(deadline) : null;
  const due = left == null ? null : left < 0 ? t("overdueBy", -left) : left === 0 ? t("dueTodayLong") : t("dueInDays", left);
  return { change, due };
}


// Loading: three drops that flip over each other ("Loader" in styles.css). Ink on a yellow tile,
// plain yellow on dark and red buttons. Decorative: the words beside it, or aria-busy, say it.
let loaderCount = 0;
function loader() {
  const goo = `goo-${++loaderCount}`;
  const box = el("span", { class: "loader busy-mark", "aria-hidden": "true" });
  box.innerHTML = `<svg viewBox="-15 -34 102 62" focusable="false">
    <filter id="${goo}" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-30" y="-50" width="132" height="100">
      <feGaussianBlur in="SourceGraphic" stdDeviation="5"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/>
    </filter>
    <g filter="url(#${goo})"><circle class="loader-a" cx="0" cy="0" r="13"/><circle class="loader-b" cx="32" cy="0" r="13"/><circle class="loader-c" cx="71.5" cy="0" r="13"/></g>
  </svg>`;
  return box;
}

// The AI at work, one motion for each kind of work: "hear" (drops bounce like a voice), "read"
// (one drop sweeps along a line), "check" (one runs round a ring), "explain" (they bloom).
const turned = (angles, drop) => angles.map((a) => `<g transform="rotate(${a})">${drop}</g>`).join("");
const THINK_DROPS = {
  hear: '<circle cx="-21" r="8.5"/><circle r="8.5"/><circle cx="21" r="8.5"/>',
  read: '<circle cx="-22" r="5.5"/><circle r="5.5"/><circle cx="22" r="5.5"/><circle class="run" r="10"/>',
  check: turned([0, 60, 120, 180, 240, 300], '<circle cy="-20" r="5"/>') + '<circle class="run" r="9"/>',
  explain: turned([0, 120, 240], '<circle r="10"/>'),
};
// Which motion each step of progress() shows. Anything else, "Explaining" included, blooms.
const STEP_MOTION = { got: "read", sender: "read", looking: "read", sums: "check", safe: "check", hearing: "hear" };
function thinker(kind = "explain") {
  const goo = `goo-${++loaderCount}`;
  const box = el("span", { class: `thinker think-${kind} busy-mark`, "aria-hidden": "true" });
  box.innerHTML = `<svg viewBox="-36 -36 72 72" focusable="false">
    <filter id="${goo}" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-48" y="-48" width="96" height="96">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${kind === "explain" ? 4 : 3.5}"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/>
    </filter>
    <g filter="url(#${goo})">${THINK_DROPS[kind]}</g>
  </svg>`;
  return box;
}

// A button waiting on the server: aria-busy, with the loader (or the thinker) where its icon was.
function setBusy(button, on, mark = loader) {
  if (on) button.setAttribute("aria-busy", "true");
  else button.removeAttribute("aria-busy");
  const had = button.querySelector(":scope > .busy-mark");
  if (on && !had) button.prepend(mark());
  if (!on && had) had.remove();
}

function status(text) {
  return el("div", { class: "status", role: "status" }, thinker(), text);
}

// What the senior sees while a letter is read (steps 0-2) and explained (steps 3-4).
const LETTER_STEPS = ["got", "sender", "sums", "safe", "plain"];

// A list of steps that ticks off while the model works. We only hear back when a call ends,
// so run(i, last) starts at step i and moves on by time, but never past `last`: the final
// step of each call stays open until its answer arrives.
// With oneLine (the letter screens), the current step shows in large words beside the thinker,
// over a bar. The bar runs on a curve: quick at first, then ever slower, so it never fills before
// the answer comes; the step follows the bar, and onStep(i) hears each change (the photo's pulse).
// Without it, the full checklist (answers to questions).
function progress(keys, oneLine = false, onStep = null) {
  const live = el("span", { class: "sr-only", role: "status" });
  let node, paint, bar = null;
  if (oneLine) {
    const now = el("p", { class: "read-now" });
    let motion = STEP_MOTION[keys[0]] || "explain";
    let mark = thinker(motion);
    const notches = [1, 2, 3, 4].map((n) => {
      const notch = el("span", { class: "read-notch" });
      notch.style.left = `${(n * 100) / keys.length}%`;
      return notch;
    });
    bar = el("div", { class: "read-bar" }, el("div", { class: "read-track" }, el("span", { class: "read-fill" }), notches));
    node = el("div", { class: "read-status" },
      el("div", { class: "read-lines", "aria-hidden": "true" }, el("div", { class: "read-head" }, mark, now), bar), live);
    paint = (i) => {
      now.textContent = keys[i] ? t(keys[i]) : "";
      const next = keys[i] ? STEP_MOTION[keys[i]] || "explain" : motion;
      if (next !== motion) {        // the same kind of work keeps its animation running
        motion = next;
        const swapped = thinker(motion);
        mark.replaceWith(swapped);
        mark = swapped;
      }
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && now.animate) {
        now.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
          { duration: 320, easing: "ease-out" });
      }
      if (onStep) onStep(i);
    };
  } else {
    const items = keys.map((k) => el("li", { class: "step" }, el("span", { class: "mark" }), t(k)));
    node = el("div", { class: "steps" }, el("ol", { "aria-hidden": "true" }, items), live);
    paint = (i) => {
      items.forEach((li, j) => {
        li.className = "step" + (j < i ? " done" : j === i ? " now" : "");
        li.firstChild.replaceChildren(...(j < i ? [icon("check")] : j === i ? [thinker(STEP_MOTION[keys[j]])] : []));
      });
    };
  }
  let at = -1, timer = null, raf = 0, pct = 0;
  const step = 100 / keys.length;
  const setPct = (p) => { pct = p; bar.style.setProperty("--p", p.toFixed(2)); };
  function show(i) {
    at = i;
    paint(i);
    live.textContent = keys[i] ? t(keys[i]) : "";
  }
  function go(i) {
    show(i);
    if (bar) setPct(Math.max(pct, i * step + 3));
  }
  function stop() { clearInterval(timer); cancelAnimationFrame(raf); }
  function run(i, last, every = 2200) {
    stop();
    go(i);
    if (!bar) {
      timer = setInterval(() => (at < last ? go(at + 1) : stop()), every);
      return;
    }
    // From where the bar is towards the end of `last`, slowing all the way (it reaches the next
    // step after about 2.2 s, like the checklist, and never quite the end). TAU sets the curve.
    const from = Math.max(pct, i * step), to = (last + 1) * step - 2, t0 = performance.now(), TAU = 2.9;
    const frame = (now) => {
      const k = Math.exp(-(now - t0) / 1000 / TAU);
      setPct(from + (to - from) * (1 - k));
      const s = Math.min(last, Math.max(i, Math.floor(pct / step)));
      if (s !== at) show(s);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  return { node, go, run, stop };
}

// A 16x16 grid of average brightness, so the server can recognise a demo letter however this
// browser re-encodes it (see app/demo_cache.py). Far too coarse to read anything on the letter.
function fingerprint(bmp) {
  const N = 16, S = 256;
  const scale = S / Math.max(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = Math.max(N, Math.round(bmp.width * scale));
  c.height = Math.max(N, Math.round(bmp.height * scale));
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(bmp, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const sum = new Float64Array(N * N), n = new Float64Array(N * N);
  for (let y = 0; y < c.height; y++) {
    const row = Math.floor((y * N) / c.height) * N;
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4, cell = row + Math.floor((x * N) / c.width);
      sum[cell] += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      n[cell]++;
    }
  }
  return Array.from(sum, (v, i) => Math.round(v / n[i]).toString(16).padStart(2, "0")).join("");
}

// The reading screen's photo stays alive while the model works: it drifts slowly, a light sheen
// passes over it, and it flashes highlighter yellow as each step starts. Nothing points at a spot,
// since the model only answers at the end (Yu's pick "C: drift and pulse", 9 Dec; it replaced a
// frame that glided to where the sender and amount usually sit and often framed the wrong place).
function scanGlow(stage) {
  stage.classList.add("is-reading");
  const pulse = el("span", { class: "scan-pulse", "aria-hidden": "true" });
  stage.append(el("span", { class: "scan-sheen", "aria-hidden": "true" }), pulse);
  return {
    show(i) {
      if (i === 0) return;
      pulse.classList.remove("is-on");
      void pulse.offsetWidth; // restart the flash
      pulse.classList.add("is-on");
    },
  };
}

// Shrink big photos before upload (faster on a phone connection) and fingerprint them.
async function prepare(file) {
  try {
    const bmp = await createImageBitmap(file);
    const fp = fingerprint(bmp);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 2_000_000) return { file, fp };
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return { file: blob ? new File([blob], "letter.jpg", { type: "image/jpeg" }) : file, fp };
  } catch {
    return { file, fp: "" };
  }
}

// The Letterpal lockup: mark, lowercase wordmark, and the Chinese name when reading in Chinese.
// With home set, the mark is a link back to the landing page (see homeLink). Only the mark, so
// the line under the name (e.g. "Connected with Aisha") is still read out as itself.
function brand(large = false, sub = null, home = false) {
  const mark = el("img", { class: "brand-logo", src: "/brand/mark.svg", alt: "" });
  return el("div", { class: "brand" + (large ? " large" : "") },
    home ? el("a", { class: "home-mark", ...homeLink() }, mark) : mark,
    el("div", { class: "header-titles" },
      el("div", { class: "brand-line" },
        el("span", { class: "name" }, "letterpal"),
      ),
      sub ? el("div", { class: "header-sub" }, sub) : null,
    ),
  );
}

// Changing language: the page's words turn to shimmering bars for a moment, one slow sweep,
// then the new language lands (Yu's pick, 9 Dec). Each text run is wrapped in a span for the
// sweep and unwrapped before the redraw. Taps wait it out; with reduced motion it's instant.
const LANG_SHIMMER_MS = 1200;
let langShimmerTimer = null;
function langShimmer(apply) {
  if (motionReduced()) { apply(); return; }
  clearTimeout(langShimmerTimer);
  const skip = "script, style, noscript, select, option, textarea, svg, .sr-only, .lang-skel";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue.trim() && n.parentElement && !n.parentElement.closest(skip)
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const runs = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) runs.push(n);
  runs.forEach((n) => {
    const span = document.createElement("span");
    span.className = "lang-skel";
    n.replaceWith(span);
    span.append(n);
  });
  document.body.classList.add("is-lang-loading");
  app.setAttribute("aria-busy", "true");
  langShimmerTimer = setTimeout(() => {
    document.querySelectorAll(".lang-skel").forEach((span) => span.replaceWith(...span.childNodes));
    document.body.classList.remove("is-lang-loading");
    app.removeAttribute("aria-busy");
    apply();
  }, LANG_SHIMMER_MS);
}

function langSelect(current, onChange) {
  const select = el("select", {
    class: "lang-select",
    "aria-label": t("languageLabel"),
    onchange: () => { const code = select.value; langShimmer(() => onChange(code)); },
  }, LANGS.map(([code, name]) => el("option", { value: code, selected: code === current }, name)));
  // Looks like the header's language button (globe, short name, chevron); the real select lies
  // invisibly over it, so a tap still opens the phone's own list.
  return el("div", { class: "lang-wrap" },
    icon("globe", "lang-globe"),
    el("span", { class: "lang-short", "aria-hidden": "true" }, LANG_SHORT[current] || current),
    icon("chevronDown", "lang-chev"),
    select,
  );
}

// ---------- Stamp motion for pop-ups and lists ----------
// Menus, folded lists and the helper sheet land like a rubber stamp (ink-stamped look, styles.css).
// Opening is CSS; closing plays an "is-closing" animation first. With reduced motion, both are instant.
function motionReduced() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

// Play node's closing animation, then call done. Returns a cancel function for a quick reopen.
function playClose(node, done) {
  if (motionReduced()) { done(); return () => {}; }
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    node.removeEventListener("animationend", onEnd);
    node.classList.remove("is-closing");
    done();
  };
  const onEnd = (e) => { if (e.target === node) finish(); };
  const timer = setTimeout(finish, 400); // in case the animation never starts (a hidden tab)
  node.addEventListener("animationend", onEnd);
  node.classList.add("is-closing");
  return () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    node.removeEventListener("animationend", onEnd);
    node.classList.remove("is-closing");
  };
}

// A <details> that unfolds and folds: the height glides, and its rows stamp in (CSS, "is-opening").
// <details> keeps the keyboard and screen-reader behaviour; this only times the change.
function stampDetails(details) {
  const summary = details.querySelector("summary");
  let anim = null;
  function glide(from, to, after) {
    details.classList.add("is-gliding");
    anim = details.animate([{ height: `${from}px` }, { height: `${to}px` }],
      { duration: to > from ? 220 : 170, easing: to > from ? "cubic-bezier(0.22, 1, 0.36, 1)" : "ease-in" });
    anim.onfinish = () => { anim = null; details.classList.remove("is-gliding"); after(); };
  }
  // Folded height: the summary plus the box's own padding and border (border-box sizing).
  function foldedHeight() {
    const cs = getComputedStyle(details);
    return summary.offsetHeight + ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"]
      .reduce((sum, k) => sum + (parseFloat(cs[k]) || 0), 0);
  }
  summary.addEventListener("click", (e) => {
    if (motionReduced() || !details.animate) return; // let <details> toggle on its own
    e.preventDefault();
    const now = details.offsetHeight;
    if (anim) anim.cancel();
    if (!details.open || details.classList.contains("is-closing")) {
      details.classList.remove("is-closing");
      details.open = true;
      details.classList.remove("is-opening");
      void details.offsetWidth; // restart the row animation
      details.classList.add("is-opening");
      glide(now, details.offsetHeight, () => details.classList.remove("is-opening"));
    } else {
      details.classList.add("is-closing");
      glide(now, foldedHeight(), () => {
        details.classList.remove("is-closing");
        details.open = false;
      });
    }
  });
  return details;
}

function langMenuButton(current, onChange, addCleanup) {
  const wrap = el("div", { class: "lang-menu-wrap" });
  const btn = el("button", {
    type: "button",
    class: "lang-menu-btn",
    "aria-haspopup": "listbox",
    "aria-expanded": "false",
    "aria-label": `${t("languageLabel")}: ${LANG_FULL[current] || current}`,
  },
    icon("globe"),
    el("span", { class: "lang-short" }, LANG_SHORT[current] || current),
    icon("chevronDown", "lang-menu-chev"),
  );

  const menu = el("div", {
    class: "lang-menu-pop",
    role: "listbox",
    "aria-label": t("languageLabel"),
    hidden: true,
  },
    el("div", { class: "lang-menu-title" }, t("chooseLanguage")),
    LANGS.map(([code]) => {
      const selected = code === current;
      return el("button", {
        type: "button",
        class: "lang-menu-item" + (selected ? " is-selected" : ""),
        role: "option",
        "aria-selected": String(selected),
        onclick: () => {
          close();
          if (code !== current) langShimmer(() => onChange(code));
        },
      },
        el("span", {}, LANG_MENU_LABELS[code] || LANG_FULL[code]),
        selected ? icon("check", "lang-menu-check") : null,
      );
    }),
  );

  let cancelClose = null; // set while the menu is lifting away
  function close() {
    if (menu.hidden || cancelClose) return;
    btn.setAttribute("aria-expanded", "false");
    cancelClose = playClose(menu, () => {
      cancelClose = null;
      menu.hidden = true;
    });
  }
  function open() {
    if (cancelClose) { cancelClose(); cancelClose = null; }
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (menu.hidden || cancelClose) open(); else close();
  });

  const onDocClick = (e) => {
    if (!wrap.contains(e.target)) close();
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      close();
      btn.focus();
    }
  };
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKeyDown);
  if (addCleanup) {
    addCleanup(() => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    });
  }

  wrap.append(btn, menu);
  return wrap;
}

function langSegments(current, onChange) {
  return el("div", { class: "seg-tray", role: "group", "aria-label": t("languageLabel") },
    LANGS.map(([code, name]) => el("button", {
      type: "button",
      class: "seg-btn" + (code === current ? " active" : ""),
      "aria-pressed": String(code === current),
      onclick: () => onChange(code),
    }, name)),
  );
}

// The privacy promise, said where the photo is taken (under the camera and on the reading
// screen), always visible, with no button to find it behind.
// The mascot (web/brand/mascot-*.svg), small beside the words of a moment: "wave" says hello,
// "point" reads, "stop" warns of a scam, "done" is a finished list. Decorative: the words beside
// it say the same, so screen readers skip it.
function mascot(pose, extra = "") {
  return el("img", { class: "mascot" + (extra ? " " + extra : ""), src: `/brand/mascot-${pose}.svg`, alt: "", width: 140, height: 112, decoding: "async" });
}

// The start page's Pal: the waving mascot (web/brand/mascot-wave.svg) drawn inline in parts, so
// "Agree and continue" can turn it into a plain letter and seal it: the face and limbs go, the
// flap folds down, and a drop of yellow wax lands on its tip with a tick pressed in. The motion
// lives in the "Start page seal" block of styles.css; with reduced motion it simply appears sealed.
const SEAL_PAL = `<svg viewBox="0 0 140 112" aria-hidden="true">
  <path class="seal-part seal-spark" d="M126 11 L133 4 M129 18 L137 16" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
  <g class="seal-part seal-limbs">
    <path d="M24 52 Q12 44 10 31" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
    <circle class="seal-paper" cx="10" cy="25" r="8" stroke="currentColor" stroke-width="4"/>
    <rect class="seal-paper" x="48" y="84" width="13" height="15" rx="5" stroke="currentColor" stroke-width="4"/>
    <rect class="seal-paper" x="79" y="84" width="13" height="15" rx="5" stroke="currentColor" stroke-width="4"/>
    <circle class="seal-paper" cx="121" cy="67" r="7" stroke="currentColor" stroke-width="4"/>
  </g>
  <ellipse cx="70" cy="105" rx="44" ry="5" fill="currentColor"/>
  <g class="seal-part seal-env">
    <rect class="seal-paper" x="20" y="16" width="100" height="70" rx="10" stroke="currentColor" stroke-width="5"/>
    <path class="seal-part seal-v" d="M23 20 L70 54 L117 20" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="seal-part seal-face">
      <circle class="seal-paper" cx="55" cy="48" r="13" stroke="currentColor" stroke-width="4"/>
      <circle class="seal-paper" cx="85" cy="48" r="13" stroke="currentColor" stroke-width="4"/>
      <path d="M68 47 Q70 45 72 47" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M50 50 Q55 43 60 50 M80 50 Q85 43 90 50" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M64 66 Q70 76 76 66 Z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
    <path class="seal-paper seal-part seal-flap" d="M22 19 L70 58 L118 19 Z" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>
    <circle class="seal-part seal-ring" cx="70" cy="58" r="11" fill="none" stroke-width="2"/>
    <path class="seal-part seal-wax" d="M70 46.5c3.8-.2 6.6 1.3 8.7 3.4 2.4 2.3 3.6 5 3.4 8.4-.1 3.2-1.4 5.7-3.6 7.6.6 1.6.5 3.3-.6 3.9-1.2.6-2.2-.5-2.4-1.8-1.7.7-3.5 1-5.6.9-3.5-.1-6.2-1.5-8.3-3.7-2.2-2.3-3.3-5-3.1-8.3.2-3.2 1.5-5.7 3.7-7.6 2.1-1.8 4.6-2.7 7.8-2.8z" stroke="currentColor" stroke-width="2"/>
    <g class="seal-part seal-emboss">
      <circle cx="70" cy="58" r="7.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="1.6 1.6" opacity=".7"/>
      <path class="seal-tick" d="M66.3 58.4l2.6 2.5 4.8-5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>`;
const SEAL_MS = 1900; // from the tap to the text size step

function photoPromise() {
  return el("p", { class: "photo-promise" }, icon("shieldCheck"), el("span", {}, t("photoPromise")));
}

// The page's header row: brand (or Back) on the left, then the Scan and Family tabs (shown in the
// header only at 900 px and up), then the tools on the right.
function headerRow(left, tabs, ...tools) {
  return el("div", { class: "app-header" }, left, tabs, el("div", { class: "header-end" }, ...tools));
}

// The header on the three tab pages (Scan, Family, Settings): the same logo and name, Guide and
// the language menu on every tab, so the top doesn't change as you move between them. Each
// page's own name is in the tab bar, its hidden heading and the browser tab title.
function tabHeader(topTabSlot, onLang, addCleanup, household) {
  const names = household ? familyNames(household) : [];
  // On a helper's phone, whose letters these are ("Ah Ma's letters"), once the senior has said.
  const whose = household && !isOwner(household) && household.senior_name ? t("lettersOf", household.senior_name) : null;
  // On a phone with two or more families, the line under the name says whose letters these are
  // and opens the list to switch.
  const fams = household ? savedFamilies() : [];
  const here = fams.find((f) => f.key === accessKey);
  const sub = here && fams.length > 1
    ? el("button", { type: "button", class: "family-switch", "aria-haspopup": "dialog", "data-key": "family-switch", onclick: () => familySwitcher(accessKey) },
        el("span", {}, familyLabel(here)), icon("chevronDown"))
    : whose || (names.length ? t("connectedWith", names.join(", ")) : null);
  return el("div", { class: "app-header" },
    el("div", { class: "header-left" }, brand(false, sub, true)),
    topTabSlot,
    el("div", { class: "header-tools" }, guideButton(), langMenuButton(lang, onLang, addCleanup)),
  );
}

function schemesList(schemes, standalone = false) {
  if (!schemes || !schemes.length) return null;
  return el("div", { class: "schemes-section" + (standalone ? " standalone" : "") },
    el("div", { class: "schemes-caption" }, t("mayHelp")),
    schemes.map((s) => el("a", {
      class: "scheme-row",
      href: s.url,
      target: "_blank",
      rel: "noopener noreferrer",
    },
      el("span", { class: "scheme-icon" }, icon("link")),
      el("div", { class: "scheme-info" },
        el("div", { class: "scheme-name" }, s.name),
        el("div", { class: "scheme-agency" }, s.agency),
      ),
      icon("chevronRight", "row-chev"),
    )),
  );
}

// The Family badge counts letters that still need something, like the Family page's "To do" tab,
// so the two numbers always agree.
// "If needed" steps don't keep a letter waiting: only the steps the letter requires count.
const lettersToDo = (tasks) => new Set(tasks.filter((tk) => tk.status !== "done" && !tk.optional).map((tk) => tk.letter_id)).size;

// People waiting for the senior's yes (someone used a join code), for the person badge on the
// Family tab. Kept across pages, so the badge doesn't blink off while the next page loads. Each
// of the senior's pages notes it before drawing its tabs; returns true if it changed.
let joinWaiting = { hid: "", names: [] };
function noteJoinWaiting(hid, household) {
  const names = household && isOwner(household) ? (household.join_requests || []).map((r) => r.name) : [];
  const changed = joinWaiting.hid !== hid || JSON.stringify(joinWaiting.names) !== JSON.stringify(names);
  joinWaiting = { hid, names };
  return changed;
}
// Scan and Settings load the household once, so they check for waiting people every 5 s while
// visible (the Family page does it in its own refresh). Only on the senior's own link. While a
// sheet is open it checks for itself, and two checks would race on `household`.
function watchJoins(hid, household, myToken, redraw) {
  if (!isOwner(household)) return () => {};
  const timer = setInterval(async () => {
    if (document.hidden || app.inert) return;
    try {
      const fresh = await api(`/api/households/${encodeURIComponent(hid)}`);
      if (myToken !== viewToken) return;
      household.join_requests = fresh.join_requests || [];
      household.members = fresh.members;
      if (noteJoinWaiting(hid, household)) redraw();
    } catch {}
  }, 5000);
  return () => clearInterval(timer);
}

// Family, Scan, Settings. Scan sits in the middle, the easiest place for a thumb to reach. On
// the Scan page it's drawn as a letterbox slot with a letter half posted; elsewhere it's a plain
// tab. The header tabs (900 px and up) show all three as plain words.
// When Scan was tapped from another tab. The Scan page redraws its bar (the to-do count arrives a
// moment later), so each redraw within the rise picks the animation up where it is, not from the start.
let scanRiseAt = 0;
const SCAN_RISE_MS = 350; // matches letter-rise in styles.css
function buildTabBar(active, hid, todoCount, onScanTap, top = false) {
  const q = `/?h=${encodeURIComponent(hid)}`;
  const scanUrl = q;
  const familyUrl = `${q}&v=family`;
  const settingsUrl = `${q}&v=settings`;
  const onNavClick = (targetView, url, fallbackHandler) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (targetView === active) {
      if (fallbackHandler) fallbackHandler();
      return;
    }
    tabSwitch(active, targetView, url);
  };
  const tab = (view, url, iconName, label, inIcon = [], after = []) => el("a", {
    class: "tab-item" + (active === view ? " active" : ""),
    href: url,
    "aria-current": active === view ? "page" : null,
    onclick: onNavClick(view, url),
  }, el("span", { class: "tab-icon-wrap" }, icon(iconName), ...inIcon), el("span", { class: "tab-label" }, label), ...after);

  // Badges are drawn on the icon but read after the name ("Family, 2 To do, Priya wants to see
  // your letters"), from the hidden spans: the to-do count on the right corner, and a person on
  // the left while someone waits for the senior's yes.
  const waiting = joinWaiting.hid === hid ? joinWaiting.names : [];
  const familyItem = tab("family", familyUrl, "inbox", t("navFamily"), [
    waiting.length ? el("span", { class: "tab-join-badge", "aria-hidden": "true" }, icon("user")) : null,
    todoCount > 0 ? el("span", { class: "tab-badge", "aria-hidden": "true" }, todoCount > 99 ? "99+" : String(todoCount)) : null,
  ], [
    todoCount > 0 ? el("span", { class: "sr-only" }, `, ${todoCount} ${t("filterTodo")}`) : null,
    waiting.length ? el("span", { class: "sr-only" },
      `, ${waiting.length === 1 ? t("joinWants", waiting[0]) : t("joinWaitingMany", waiting.length)}`) : null,
  ]);
  const settingsItem = tab("settings", settingsUrl, "settings", t("navSettings"));

  // Off the Scan page, Scan is a plain tab like the other two. On it, Scan becomes the ink slot
  // with the letter out. Coming from another tab, the letter rises out as the page opens.
  const slot = active === "scan" && !top;
  const risen = Date.now() - scanRiseAt;
  const rise = slot && risen < SCAN_RISE_MS && !motionReduced();
  const slotEl = slot ? el("span", { class: "scan-slot" + (rise ? " is-rising" : ""), "aria-hidden": "true" },
    el("span", { class: "scan-mouth" }),
    el("span", { class: "scan-letter" }, el("i"), el("i")),
  ) : null;
  // Set through the style object: the page's CSP (style-src 'self') blocks a style attribute.
  if (rise) slotEl.style.setProperty("--rise-delay", `-${risen}ms`);
  const scanItem = el("a", {
    class: "tab-item tab-scan" + (active === "scan" ? " active" : ""),
    href: scanUrl,
    "aria-current": active === "scan" ? "page" : null,
    onclick: (e) => {
      if (active !== "scan" && !top && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) scanRiseAt = Date.now();
      onNavClick("scan", scanUrl, onScanTap)(e);
    },
  },
    slotEl || el("span", { class: "tab-icon-wrap" }, icon("scan")),
    el("span", { class: "tab-label" }, t("navScan")),
  );
  return el("nav", { class: top ? "tab-bar top-tabs" : "tab-bar", "aria-label": t("navLabel") }, familyItem, scanItem, settingsItem);
}

// ---------- welcome ----------
// Plays once per device on whichever page is opened first (add ?welcome to the URL to see it
// again): a letter gets highlighted and folds into the envelope, the envelope becomes Pal and
// waves, then Pal and the name fly onto the page's own header logo while the page fades in.
// About 3.5 s. A tap or any key skips it; reduced motion skips it entirely. Timing is in the
// "First-visit welcome" block of styles.css. The fly-in starts when Pal's wave ends (on the CSS
// clock, which can lag a JS timer by most of a second on a slow first load), and is measured here.
const WELCOME_FLY_FALLBACK_MS = 4000;
const WELCOME_ART =
  '<g class="w-ground-wrap"><rect class="w-hl w-ground" x="68" y="200" width="64" height="8" rx="4"/></g>' +
  '<g class="w-hop">' +
    '<g class="w-limbs" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="w-ink w-leg" d="M86 175 L84 192 L76 192"/>' +
      '<path class="w-ink w-leg w-leg2" d="M114 175 L116 192 L124 192"/>' +
      '<g class="w-arm-l"><path class="w-ink w-wave" d="M60 146 Q46 139 43 122"/></g>' +
      '<g class="w-arm-r"><path class="w-ink" d="M140 146 Q151 151 154 160"/></g>' +
    '</g>' +
    '<g class="w-body-pop">' +
      '<rect class="w-hl w-ink w-body" x="60" y="120" width="80" height="55" rx="13" stroke-width="5"/>' +
      '<path class="w-ink w-draw w-smile" pathLength="1" d="M75 135 Q100 162 125 135" fill="none" stroke-width="5" stroke-linecap="round"/>' +
    '</g>' +
  '</g>' +
  '<g class="w-letter">' +
    '<rect class="w-paper w-ink" x="55" y="70" width="90" height="110" rx="6" stroke-width="3"/>' +
    '<rect class="w-hl w-mark" x="65" y="118" width="58" height="13" rx="2"/>' +
    '<g fill="none" stroke-width="3" stroke-linecap="round">' +
      '<path class="w-ink w-draw w-line1" pathLength="1" d="M68 94 L132 94"/>' +
      '<path class="w-ink w-draw w-line2" pathLength="1" d="M68 109 L124 109"/>' +
      '<path class="w-ink w-draw w-line3" pathLength="1" d="M68 125 L118 125"/>' +
      '<path class="w-ink w-draw w-line4" pathLength="1" d="M68 141 L130 141"/>' +
    '</g>' +
  '</g>';

function welcomeOnce() {
  const forced = new URLSearchParams(location.search).has("welcome");
  try {
    if (!forced && localStorage.getItem("lp_welcomed")) return;
    localStorage.setItem("lp_welcomed", "1");
  } catch { if (!forced) return; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const art = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  art.setAttribute("viewBox", "30 60 140 152");
  art.setAttribute("class", "welcome-art");
  art.innerHTML = WELCOME_ART;
  const text = el("span", { class: "welcome-name-text" }, "letterpal");
  const stage = el("div", { class: "welcome-stage" }, art,
    el("div", { class: "welcome-name" }, el("span", { class: "welcome-name-hl" }), text));
  const bg = el("div", { class: "welcome-bg" });
  const cover = el("div", { class: "welcome", "aria-hidden": "true" }, bg, stage);
  document.body.classList.add("welcoming");
  document.body.append(cover);

  const timers = [];
  let done = false;
  function finish() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    cover.remove();
    document.body.classList.remove("welcoming");
    window.removeEventListener("keydown", finish);
  }
  cover.addEventListener("click", () => { finish(); app.classList.remove("welcome-reveal"); });
  window.addEventListener("keydown", finish);

  let flown = false;
  function fly() {
    if (flown || done) return;
    flown = true;
    // Anything meant to be over by the end of the wave but still running on a late clock snaps to
    // its end, so the measurements below are final. The fade-outs that start then keep running.
    const waveAnim = art.querySelector(".w-wave").getAnimations()[0];
    const cut = waveAnim ? waveAnim.effect.getComputedTiming().endTime : Infinity;
    stage.getAnimations({ subtree: true }).forEach((a) => {
      if (a.effect && a.effect.getComputedTiming().endTime <= cut) a.finish();
    });
    app.classList.add("welcome-reveal");
    setTimeout(() => app.classList.remove("welcome-reveal"), 1300);
    bg.classList.add("out");
    const target = app.querySelector(".brand");
    const logo = target && target.querySelector(".brand-logo");
    const label = target && target.querySelector(".name");
    const body = art.querySelector(".w-body");
    const ease = "cubic-bezier(0.65, 0, 0.35, 1)";
    const l = logo && logo.getBoundingClientRect();
    if (l && l.width && label && body) {
      // Pal's body lands on the envelope inside the logo tile (42 of 64 wide, centred at 32, 33.5).
      const b = body.getBoundingClientRect();
      const a = art.getBoundingClientRect();
      const bx = b.left + b.width / 2;
      const by = b.top + b.height / 2;
      const s = (l.width * 42 / 64) / b.width;
      art.style.transformOrigin = `${bx - a.left}px ${by - a.top}px`;
      art.animate([
        { transform: "none", opacity: 1 },
        { opacity: 1, offset: 0.8 },
        { transform: `translate(${l.left + l.width / 2 - bx}px, ${l.top + l.height * 33.5 / 64 - by}px) scale(${s})`, opacity: 0 },
      ], { duration: 500, easing: ease, fill: "forwards" });
      // The name lands on the header's own "letterpal" (same font, so scaling by height lines it up).
      const r = text.getBoundingClientRect();
      const n = label.getBoundingClientRect();
      text.style.transformOrigin = "0 0";
      text.animate([
        { transform: "none" },
        { transform: `translate(${n.left - r.left}px, ${n.top - r.top}px) scale(${n.height / r.height})` },
      ], { duration: 500, easing: ease, fill: "forwards" });
    } else {
      stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    }
    timers.push(setTimeout(finish, 500));
  }
  art.querySelector(".w-wave").addEventListener("animationend", fly, { once: true });
  timers.push(setTimeout(fly, WELCOME_FLY_FALLBACK_MS));
}

// Where this page sits in the app's own history, so Back and Forward know which way they go.
let histAt = (history.state && history.state.at) || 0;
function navigate(url) {
  histAt = ((history.state && history.state.at) || 0) + 1;
  history.pushState({ app: true, at: histAt }, "", url); // app: a step taken inside the app, for Back buttons
  route();
}

// Switching tabs: the header and tab bar stay put; the page drifts 8 px away from the direction
// of travel and fades (90 ms), then the new page fades in from 24 px on the travel side (220 ms).
// In the bottom bar the grey pill glides to the new tab, stretching a little mid-way; to or from
// Scan it grows into, or out of, the black letterbox slot. The header tabs (900 px and up) have no
// pill, so only the page moves there. Taps are ignored until it settles. Reduced motion: a 120 ms
// fade. Its animations have the id "tab-switch", so tests can wait for them.
const TAB_ORDER = { family: 0, scan: 1, settings: 2 };
let tabRun = 0;

// The bottom bar's highlight: the active tab's pill, or the Scan slot. Null when the bar is hidden.
function tabMark() {
  const bar = [...app.querySelectorAll(".tab-bar:not(.top-tabs)")].find((n) => n.getClientRects().length);
  if (!bar) return null;
  const on = bar.querySelector(".tab-item.active");
  if (!on) return null;
  const node = on.classList.contains("tab-scan") ? on : on.querySelector(".tab-icon-wrap");
  return { bar, node, scan: node === on, rect: node.getBoundingClientRect() };
}

function tabSwitch(from, to, url) {
  const run = ++tabRun;
  const dir = TAB_ORDER[to] >= TAB_ORDER[from] ? 1 : -1;
  const reduced = motionReduced();
  const before = tabMark();
  const page = app.querySelector(".app-scroll");
  const anims = [];
  const play = (node, keyframes, opts) => {
    const a = node.animate(keyframes, { id: "tab-switch", ...opts });
    anims.push(a);
    return a.finished.catch(() => {});
  };
  const done = () => { if (run === tabRun) softBusy = false; };
  softBusy = true;

  const slide = (fresh) => (reduced
    ? play(fresh, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" })
    : play(fresh, [{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: "none" }],
      { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" }));

  // A stand-in pill in the new bar, under the icons, from the old highlight to the new one.
  const glide = (after) => {
    const box = after.bar.getBoundingClientRect();
    const at = (r) => ({ left: r.left - box.left, top: r.top - box.top, width: r.width, height: r.height });
    const a = at(before.rect), b = at(after.rect);
    const colour = (scan) => (scan ? "var(--primary)" : "var(--line)");
    const radius = (scan) => (scan ? "var(--r-control)" : "var(--r-pill)");
    const ghost = el("span", { class: "tab-ghost", "aria-hidden": "true" });
    ghost.style.setProperty("left", `${b.left}px`);
    ghost.style.setProperty("top", `${b.top}px`);
    ghost.style.setProperty("width", `${b.width}px`);
    ghost.style.setProperty("height", `${b.height}px`);
    after.bar.classList.add("is-gliding");
    after.bar.append(ghost);
    // Some tabs redraw their bar a moment later (Scan, when its to-do count arrives): the ghost
    // moves into the new bar and carries on.
    const follow = new MutationObserver(() => {
      if (ghost.isConnected) return;
      const m = tabMark();
      if (!m) return;
      m.bar.classList.add("is-gliding");
      m.bar.append(ghost);
    });
    follow.observe(app, { childList: true, subtree: true });
    const sx = a.width / b.width, sy = a.height / b.height;
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    return play(ghost, [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, background: colour(before.scan), borderRadius: radius(before.scan) },
      { transform: `translate(${dx / 2}px, ${dy / 2}px) scale(${Math.max(sx, 1) * 1.35}, ${(sy + 1) / 2})`, offset: 0.45 },
      { transform: "none", background: colour(after.scan), borderRadius: radius(after.scan) },
    ], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" }).then(() => {
      follow.disconnect();
      const bar = ghost.closest(".tab-bar");
      ghost.remove();
      if (!bar) return;
      bar.classList.replace("is-gliding", "is-landing");
      requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.remove("is-landing")));
    });
  };

  // The new tab draws once its data is in, its page and its bar not always together: each moves
  // as soon as it appears.
  const arrive = () => {
    if (run !== tabRun) return;
    navigate(url);
    const moves = [];
    let paged = false, barred = reduced || !before;
    const check = () => {
      if (!paged) {
        const n = app.querySelector(".app-scroll");
        if (n && n !== page) { paged = true; moves.push(slide(n)); }
      }
      if (!barred) {
        const m = tabMark();
        if (m && m.bar !== before.bar) { barred = true; moves.push(glide(m)); }
      }
      return paged && barred;
    };
    const finish = () => Promise.all(moves).then(done);
    if (check()) return finish();
    const watch = new MutationObserver(() => {
      if (run !== tabRun) return watch.disconnect();
      if (check()) { watch.disconnect(); finish(); }
    });
    watch.observe(app, { childList: true, subtree: true });
    setTimeout(() => { if (run === tabRun && !(paged && barred)) { watch.disconnect(); finish(); } }, 3000);
  };
  if (reduced || !page) return arrive();
  play(page, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-8 * dir}px)` }],
    { duration: 90, easing: "ease-in", fill: "forwards" }).then(arrive);
}

// Every other page change in the app (Terms, Privacy, Join, a family from the switcher, the
// logo, joining, Back and Forward): the tab switch's motion without the pill. The header and tab
// bar are redrawn in place; the page drifts 8 px away and fades (90 ms), the new page stays hidden
// until it is drawn (its screenReady; at most 1.5 s, so a slow network shows its loading state),
// then fades in from 24 px on the side it came from (220 ms). dir: 1 deeper, -1 back, 0 in place
// (it rises 8 px instead). Taps are ignored only while the old page leaves (so a double tap can't
// go two pages); the new header works at once. Reduced motion: fades only. The
// guide is a web page of its own and keeps its highlighter wipe. Animations have the id
// "page-move", so tests can wait for them.
let pageRun = 0;
let readyCount = 0; // screenReady calls so far
let readyHook = null; // movePage waiting for the new page to be drawn
function movePage(dir, change) {
  const old = app.querySelector(".app-scroll");
  if (!old || app.classList.contains("land-shell") || !old.getClientRects().length) { change(); return; }
  const run = ++pageRun;
  const reduced = motionReduced();
  const play = (node, frames, opts) => node.animate(frames, { id: "page-move", ...opts }).finished.catch(() => {});
  const settle = () => { if (run === pageRun) softBusy = false; };
  softBusy = true;
  const away = reduced || !dir ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-8 * dir}px)` }];
  // A page still hidden by the move before (tapped away before it was drawn) has nothing to fade.
  const leaving = old.style.opacity === "0" ? Promise.resolve()
    : play(old, away, { duration: 90, easing: "ease-in", fill: "forwards" });
  leaving.then(() => {
    if (run !== pageRun) return;
    const readyAt = readyCount;
    let fresh = null, shown = false, timer = null;
    const show = () => {
      if (shown || run !== pageRun) return;
      shown = true;
      watch.disconnect();
      clearTimeout(timer);
      if (readyHook === look) readyHook = null;
      if (!fresh || !fresh.isConnected) return;
      fresh.style.removeProperty("opacity");
      const into = reduced ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, transform: dir ? `translateX(${24 * dir}px)` : "translateY(8px)" }, { opacity: 1, transform: "none" }];
      play(fresh, into, { duration: reduced ? 120 : 220, easing: "cubic-bezier(.2,.8,.2,1)" });
    };
    const look = () => {
      if (run !== pageRun) { watch.disconnect(); clearTimeout(timer); if (readyHook === look) readyHook = null; return; } // a newer move took over
      if (shown) return;
      const n = app.querySelector(".app-scroll");
      if (n && n !== old && n !== fresh) {
        if (fresh) fresh.style.removeProperty("opacity");
        fresh = n;
        fresh.style.opacity = "0";
      }
      if (fresh && readyCount > readyAt) show();
    };
    const watch = new MutationObserver(look);
    watch.observe(app, { childList: true, subtree: true });
    readyHook = look;
    change();
    settle(); // taps work again: the new page's header is up
    if (app.classList.contains("land-shell")) { shown = true; watch.disconnect(); readyHook = null; return; }
    look();
    timer = setTimeout(() => { look(); show(); }, 1500);
  });
}

// What kind of page an address is: "app" (letters, family, settings, join, terms, privacy),
// "land" (the guide) or "setup" (the start page and its steps, which move on their own).
function pageKind(url = location.href) {
  const u = new URL(url, location.origin);
  const path = u.pathname.replace(/\/+$/, "") || "/";
  if (path === "/guide" && !u.searchParams.get("h")) return "land";
  if (u.searchParams.get("h") || ["/join", "/terms", "/privacy"].includes(path)) return "app";
  return "setup";
}

// A link inside the app: moves to the page unless it is the guide (the highlighter wipe).
function goTo(url, dir = 1) {
  if (pageKind(url) === "land") return navigate(url);
  movePage(dir, () => navigate(url));
}

// ---------- landing ----------
// The guide at /guide: what Letterpal does, for someone who wants the whole story first. Its
// "Read a letter" goes back into the app at "/" (the start page and setup on a first visit, or
// the step the reader left for the guide), or back to their letters.
// The opening shows what Letterpal does: a line from the HDB letter is highlighted, then said
// plainly, in one of four languages per pass.
const LANDING = [
  { lang: "en", plain: "You owe $1,240.50.\nPay by 19 Dec." },
  { lang: "zh", plain: "你还欠 $1,240.50，\n12月19日前还清。" },
  { lang: "ms", plain: "Anda berhutang $1,240.50.\nBayar sebelum 19 Dis." },
  { lang: "ta", plain: "$1,240.50 பாக்கி உள்ளது.\nடிசம்பர் 19-க்குள் செலுத்துங்கள்." },
];
const LANDING_MS = 6000; // one language per pass; matches the land-plain animation in styles.css

// Landing -> app: a yellow highlighter band sweeps across the screen, the start screen is
// drawn underneath, and the band sweeps off to the right. The one place yellow covers a whole
// screen, briefly, on purpose (docs/brand.md, rule 2).
// App -> landing (the logo) plays the same band in reverse: in from the right, off to the left.
let wiping = false;
function wipeTo(url, back = false) {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return navigate(url);
  if (wiping) return;
  wiping = true;
  const band = el("div", { class: "hl-wipe" + (back ? " back" : ""), "aria-hidden": "true" });
  document.body.append(band);
  const after = (ms, fn) => {
    let done = false;
    const go = () => { if (!done) { done = true; fn(); } };
    band.addEventListener("animationend", go, { once: true });
    setTimeout(go, ms); // in case animationend never fires (tab hidden, animation skipped)
  };
  band.classList.add("cover");
  after(450, () => {
    navigate(url);
    band.classList.replace("cover", "reveal");
    after(500, () => { band.remove(); wiping = false; });
  });
}

// The household lives only in the address, so the app remembers the last one it opened: per tab
// (sessionStorage) always, and on the device (localStorage) only when setup step 3 said "this is
// my own phone". On a shared phone the next person opening Letterpal doesn't see these letters.
const RETURN_KEY = "lp_return";
const HOME_KEY = "lp_home";
function ownDevice() {
  try { return localStorage.getItem("lp_device") === "own"; } catch { return false; }
}
function rememberReturn(url) {
  try {
    url ? sessionStorage.setItem(RETURN_KEY, url) : sessionStorage.removeItem(RETURN_KEY);
    if (!url) localStorage.removeItem(HOME_KEY);
    else if (ownDevice()) localStorage.setItem(HOME_KEY, url);
  } catch {}
}
function savedReturn() {
  try { return sessionStorage.getItem(RETURN_KEY) || (ownDevice() && localStorage.getItem(HOME_KEY)) || null; } catch { return null; }
}

// Every family this phone has opened, so someone in two (their own letters and a parent's) can
// switch, and joining one never loses the other. Kept like the return link: for this tab
// always, on the device only for "my own phone". In the order they were added, so the list
// never reorders under a finger.
const FAMILIES_KEY = "lp_families";
function savedFamilies() {
  try {
    const list = JSON.parse(sessionStorage.getItem(FAMILIES_KEY) || (ownDevice() && localStorage.getItem(FAMILIES_KEY)) || "[]");
    return Array.isArray(list) ? list.filter((f) => f && typeof f.key === "string" && f.key) : [];
  } catch { return []; }
}
function storeFamilies(list) {
  try {
    const raw = JSON.stringify(list);
    sessionStorage.setItem(FAMILIES_KEY, raw);
    if (ownDevice()) localStorage.setItem(FAMILIES_KEY, raw);
  } catch {}
}
// Called once a household has opened: adds it, or updates it if its people changed. Each keeps
// the faces the switcher draws: the senior's in the middle, and around her either the people she
// let in (her own circle, the first four) or, in a circle you help in, your own.
const facePart = (p) => ({ name: p.name || "", photo: p.photo || null });
function rememberFamily(key, household) {
  const owner = isOwner(household);
  const people = familyPeople(household);
  const me = owner ? null : (household.members || []).find((m) => m.id === household.me);
  const entry = {
    key, owner, name: owner ? "" : household.senior_name || "", photo: household.senior_photo || null,
    faces: owner ? people.slice(0, 4).map(facePart) : me ? [facePart(me)] : [],
    count: people.length + (owner || household.senior_name ? 1 : 0),
  };
  const list = savedFamilies();
  const at = list.findIndex((f) => f.key === key);
  if (at < 0) list.push(entry);
  else if (JSON.stringify(list[at]) === JSON.stringify(entry)) return;
  else list[at] = entry;
  storeFamilies(list);
}
function forgetFamily(key) {
  const list = savedFamilies();
  if (list.some((f) => f.key === key)) storeFamilies(list.filter((f) => f.key !== key));
}
const familyUrl = (f) => `/?h=${encodeURIComponent(f.key)}${f.owner ? "" : "&v=family"}`;
const familyLabel = (f) => (f.owner ? t("yourLetters") : f.name ? t("lettersOf", f.name) : t("familyLetters"));

// A plain click on an in-app link moves without reloading; a new tab or window works as a link.
function linkTo(url, attrs = {}) {
  return {
    href: url,
    ...attrs,
    onclick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      goTo(url);
    },
  };
}

// Attributes for the logo link: "/" is the app's home (the reader's letters once set up).
// On the guide it scrolls back to the top instead.
function homeLink() {
  return {
    href: "/",
    "aria-label": "Letterpal home",
    onclick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (isLanding()) return backToTop();
      if (setupDone()) movePage(-1, () => navigate("/"));
      else navigate("/");
    },
  };
}

// The Guide button: an open book with a small "i", and the word. Opens the tour at /guide.
// Whether this phone has scanned a real letter (not a sample): the sample link then hides.
function hasScanned() { try { return localStorage.getItem("lp_scanned") === "1"; } catch { return false; } }
function markScanned() { try { localStorage.setItem("lp_scanned", "1"); } catch {} }

function guideButton() {
  return el("a", { class: "guide-btn", href: "/guide", onclick: (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    wipeTo("/guide", true);
  } },
    el("span", { class: "guide-ico" }, icon("book")),
    el("span", { class: "guide-label" }, t("guide")),
  );
}

// The landing scrolls inside #app; back to its top, smoothly unless motion is reduced.
function backToTop() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  app.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

function pagePath() {
  return location.pathname.replace(/\/+$/, "") || "/";
}

// The guide (the old landing page) has its own address now; "/" is the app.
function isLanding() {
  return pagePath() === "/guide" && !new URLSearchParams(location.search).get("h");
}

// The tour: an Apple-style walk-through that doubles as a first lesson for an older reader.
// A phone built from HTML stays pinned while the captions scroll past, one step per screen.
// Scrolling turns and zooms the phone so the part each caption talks about fills the view:
// the shutter button, the amount on the letter, the plain-words explanation, Listen, the task,
// the family's copy, and the ScamShield button. With "reduce motion" on, the same steps show
// as still pictures in a plain list. Everything the phone shows is something the app does.
const TOUR_EXPLAIN = {
  en: "HDB says you still owe $1,240.50 on your flat loan. Pay it by 19 December, at AXS, by internet banking or at any HDB branch.",
  zh: "建屋局说你的房贷还欠 $1,240.50，要在12月19日前还清。可以在 AXS、网上银行或任何建屋局分行付款。",
  ms: "HDB kata anda masih berhutang $1,240.50 untuk pinjaman rumah. Bayar sebelum 19 Disember di AXS, perbankan internet atau cawangan HDB.",
  ta: "உங்கள் வீட்டுக் கடனில் $1,240.50 இன்னும் பாக்கி உள்ளது என்று HDB சொல்கிறது. டிசம்பர் 19-க்குள் AXS, இணைய வங்கி அல்லது HDB கிளையில் செலுத்துங்கள்.",
};
const TOUR_LANG_NAMES = [["en", "English"], ["zh", "中文"], ["ms", "Melayu"], ["ta", "தமிழ்"]];

// The guide's own words, in the reader's app language. Words the app already has (Listen, Amount,
// Allow, Send to…) come from T through t(), so the phone in the guide says what the app says.
// `scenes` follows TOUR_SCENES: when (the situation), title and body; the opening (0) has none.
// The HDB letter stays in English everywhere: it's the English letter the app explains.
// The Malay and Tamil need a native speaker's check.
const GUIDE = {
  en: {
    title: "How to use Letterpal",
    startStep1: "Start with step 1",
    stepOf: (n, total) => `Step ${n} of ${total}`,
    stepLabel: (n, title) => `Step ${n}: ${title}`,
    goodToKnow: "Good to know",
    readLetter: "Read a letter",
    start: "Start",
    startAria: "Start reading a letter",
    myLetters: "My letters",
    backToLetters: "Back to my letters",
    top: "Top",
    steps: "Steps",
    backToTop: "Back to top",
    readingHead: "Reading your letter",
    payByDate: "19 Dec 2026",
    dueShort: "19 Dec",
    taskPay: "Pay $1,240.50 to HDB",
    taskCall: "Call HDB if you can't pay in full",
    anyTime: "Any time",
    sentTo: (n) => `Sent to ${n}`,
    scamTitle: "This looks like a scam",
    scamText: "MAS and banks never ask you to move money by SMS. Don't tap the link and don't reply.",
    mumAsked: "Mum asked",
    mumQuestion: "“What if I can't pay it all?”",
    scenes: [
      null,
      { when: "When a letter comes and the words are hard", title: "Take a photo of the letter", body: "Hold your phone over the letter and press the big round button. That's all you need to do." },
      { when: "When you only need the amount and the date", title: "Letterpal finds what matters", body: "It marks how much to pay and by when, right on the letter, so you can check it yourself." },
      { when: "When English isn't your first language", title: "Read it in your own language", body: "Plain words, not office words. Pick a language below to see." },
      { when: "When small print is hard on the eyes", title: "Or just listen", body: "Press Listen and Letterpal reads it out to you. You can ask a question out loud too." },
      { when: "When there's a date you mustn't miss", title: "Know what to do, and by when", body: "Each job shows its date. One press puts it in your phone's calendar with a reminder." },
      { when: "When family is busy or lives apart", title: "Your family circle sees it too", body: "Give your son, daughter or helper a 4-digit code. Once you press Allow, they see what's due and tick it off when it's done." },
      { when: "When an SMS asks you to pay or tap a link", title: "If it's a scam, Letterpal says so", body: "A scam message gets one clear button: call ScamShield on 1799 before you do anything else." },
      { title: "Got a letter? Let's read it together.", body: "No sign-up, no password. Photos are never saved." },
    ],
    whoTitle: "Made for the whole family",
    who: [
      ["If you get the letter", "Take a photo. Hear what it says in your language, and ask anything out loud."],
      ["If you help them", "See what's due and when. Scam letters get a clear warning."],
      ["If you're family", "Join their family circle with a code to see each letter, and tick off what's done."],
    ],
    trust: ["No sign-up or password", "Photos never saved", "Clear scam warnings"],
    foot: "Letterpal explains letters and lists what to do. It never pays, submits or calls anyone for you.",
  },
  zh: {
    title: "怎样使用 Letterpal",
    startStep1: "从第 1 步开始",
    stepOf: (n, total) => `第 ${n} 步，共 ${total} 步`,
    stepLabel: (n, title) => `第 ${n} 步：${title}`,
    goodToKnow: "小提醒",
    readLetter: "读一封信",
    start: "开始",
    startAria: "开始读一封信",
    myLetters: "我的信",
    backToLetters: "回到我的信",
    top: "顶部",
    steps: "步骤",
    backToTop: "回到顶部",
    readingHead: "正在读你的信",
    payByDate: "2026年12月19日",
    dueShort: "12月19日",
    taskPay: "付 $1,240.50 给建屋局",
    taskCall: "付不完全额，就打电话给建屋局",
    anyTime: "随时",
    sentTo: (n) => `已交给 ${n}`,
    scamTitle: "这看起来是诈骗",
    scamText: "金管局和银行绝不会用短信叫你转钱。不要点链接，也不要回复。",
    mumAsked: "妈妈问",
    mumQuestion: "“如果我付不完怎么办？”",
    scenes: [
      null,
      { when: "收到信，里面的字很难懂时", title: "给信拍张照", body: "把手机对准信，按下那个大圆按钮。就这么简单。" },
      { when: "只想知道金额和日期时", title: "Letterpal 找出重点", body: "它直接在信上标出要付多少钱、什么时候前要付，你可以自己核对。" },
      { when: "英文不是你的母语时", title: "用你自己的语言读", body: "用简单的话，不用公文用语。在下面选一种语言看看。" },
      { when: "小字看得很吃力时", title: "或者用听的", body: "按“听语音”，Letterpal 就念给你听。你也可以开口问问题。" },
      { when: "有不能错过的日期时", title: "知道要做什么、什么时候做", body: "每件事都写着日期。按一下就能加进手机日历，到时会提醒你。" },
      { when: "家人很忙或住得远时", title: "家庭圈也看得到", body: "给你的儿女或帮手一个 4 位数代码。你按“允许”后，他们就能看到要做的事，做完了还能打勾。" },
      { when: "短信叫你付钱或点链接时", title: "如果是诈骗，Letterpal 会告诉你", body: "诈骗短信只会有一个清楚的按钮：先打 1799 给 ScamShield，再做别的事。" },
      { title: "收到信了吗？我们一起来读。", body: "不用注册，不用密码。照片绝不保存。" },
    ],
    whoTitle: "为全家人而做",
    who: [
      ["如果信是寄给你的", "拍张照。用你的语言听它说什么，还可以开口问任何问题。"],
      ["如果你在帮忙", "看到什么要付、什么时候付。诈骗信会有清楚的警告。"],
      ["如果你是家人", "用代码加入家庭圈，就能看到每封信，做完的事可以打勾。"],
    ],
    trust: ["不用注册或密码", "照片绝不保存", "清楚的诈骗警告"],
    foot: "Letterpal 解释信件，列出要做的事。它绝不会替你付钱、提交或打电话。",
  },
  ms: {
    title: "Cara guna Letterpal",
    startStep1: "Mula dengan langkah 1",
    stepOf: (n, total) => `Langkah ${n} daripada ${total}`,
    stepLabel: (n, title) => `Langkah ${n}: ${title}`,
    goodToKnow: "Perlu tahu",
    readLetter: "Baca surat",
    start: "Mula",
    startAria: "Mula baca surat",
    myLetters: "Surat saya",
    backToLetters: "Kembali ke surat saya",
    top: "Atas",
    steps: "Langkah",
    backToTop: "Kembali ke atas",
    readingHead: "Membaca surat anda",
    payByDate: "19 Dis 2026",
    dueShort: "19 Dis",
    taskPay: "Bayar $1,240.50 kepada HDB",
    taskCall: "Telefon HDB jika tak dapat bayar penuh",
    anyTime: "Bila-bila masa",
    sentTo: (n) => `Dihantar kepada ${n}`,
    scamTitle: "Ini nampak seperti penipuan",
    scamText: "MAS dan bank tidak akan minta anda pindahkan wang melalui SMS. Jangan tekan pautan dan jangan balas.",
    mumAsked: "Emak tanya",
    mumQuestion: "“Kalau saya tak dapat bayar semua?”",
    scenes: [
      null,
      { when: "Bila surat sampai dan perkataannya susah", title: "Ambil gambar surat", body: "Halakan telefon ke surat dan tekan butang bulat besar. Itu sahaja." },
      { when: "Bila anda cuma perlu jumlah dan tarikh", title: "Letterpal cari yang penting", body: "Ia tandakan berapa perlu dibayar dan bila, terus pada surat, supaya anda boleh semak sendiri." },
      { when: "Bila bahasa Inggeris bukan bahasa pertama anda", title: "Baca dalam bahasa anda sendiri", body: "Kata-kata mudah, bukan bahasa pejabat. Pilih bahasa di bawah untuk lihat." },
      { when: "Bila tulisan kecil susah dibaca", title: "Atau dengar sahaja", body: "Tekan Dengar dan Letterpal bacakan untuk anda. Anda juga boleh bertanya dengan bercakap." },
      { when: "Bila ada tarikh yang tak boleh terlepas", title: "Tahu apa perlu dibuat, dan bila", body: "Setiap tugas ada tarikhnya. Sekali tekan, ia masuk ke kalendar telefon dengan peringatan." },
      { when: "Bila keluarga sibuk atau tinggal jauh", title: "Kumpulan keluarga anda pun nampak", body: "Beri anak atau pembantu anda kod 4 nombor. Selepas anda tekan Benarkan, mereka nampak apa yang perlu dibuat dan tandakan bila sudah siap." },
      { when: "Bila SMS minta anda bayar atau tekan pautan", title: "Jika ia penipuan, Letterpal beritahu", body: "Mesej penipuan dapat satu butang yang jelas: hubungi ScamShield di 1799 sebelum buat apa-apa." },
      { title: "Ada surat? Mari baca bersama.", body: "Tiada pendaftaran, tiada kata laluan. Gambar tidak pernah disimpan." },
    ],
    whoTitle: "Dibuat untuk seluruh keluarga",
    who: [
      ["Jika anda terima surat", "Ambil gambar. Dengar apa katanya dalam bahasa anda, dan tanya apa saja dengan bercakap."],
      ["Jika anda membantu mereka", "Lihat apa yang perlu dibayar dan bila. Surat penipuan dapat amaran yang jelas."],
      ["Jika anda keluarga", "Sertai kumpulan keluarga dengan kod untuk lihat setiap surat, dan tandakan yang sudah siap."],
    ],
    trust: ["Tiada pendaftaran atau kata laluan", "Gambar tidak pernah disimpan", "Amaran penipuan yang jelas"],
    foot: "Letterpal menerangkan surat dan menyenaraikan apa perlu dibuat. Ia tidak pernah membayar, menghantar borang atau menelefon sesiapa bagi pihak anda.",
  },
  ta: {
    title: "Letterpal-ஐ எப்படிப் பயன்படுத்துவது",
    startStep1: "படி 1-இலிருந்து தொடங்குங்கள்",
    stepOf: (n, total) => `படி ${n} / ${total}`,
    stepLabel: (n, title) => `படி ${n}: ${title}`,
    goodToKnow: "தெரிந்துகொள்ளுங்கள்",
    readLetter: "கடிதத்தைப் படியுங்கள்",
    start: "தொடங்கு",
    startAria: "கடிதம் படிக்கத் தொடங்கு",
    myLetters: "என் கடிதங்கள்",
    backToLetters: "என் கடிதங்களுக்குத் திரும்பு",
    top: "மேலே",
    steps: "படிகள்",
    backToTop: "மேலே செல்",
    readingHead: "உங்கள் கடிதத்தைப் படிக்கிறது",
    payByDate: "19 டிச. 2026",
    dueShort: "19 டிச.",
    taskPay: "HDB-க்கு $1,240.50 செலுத்துங்கள்",
    taskCall: "முழுவதும் செலுத்த முடியாவிட்டால் HDB-ஐ அழையுங்கள்",
    anyTime: "எப்போது வேண்டுமானாலும்",
    sentTo: (n) => `${n}-க்கு அனுப்பப்பட்டது`,
    scamTitle: "இது மோசடி போலத் தெரிகிறது",
    scamText: "MAS-உம் வங்கிகளும் SMS மூலம் பணம் அனுப்பச் சொல்வதில்லை. இணைப்பைத் தொடாதீர்கள், பதில் அனுப்பாதீர்கள்.",
    mumAsked: "அம்மா கேட்டார்",
    mumQuestion: "“முழுவதும் செலுத்த முடியாவிட்டால் என்ன செய்வது?”",
    scenes: [
      null,
      { when: "கடிதம் வந்து, அதன் சொற்கள் கடினமாக இருக்கும்போது", title: "கடிதத்தைப் படம் எடுங்கள்", body: "கடிதத்தின் மேல் போனைப் பிடித்து, பெரிய வட்டப் பொத்தானை அழுத்துங்கள். அவ்வளவுதான்." },
      { when: "தொகையும் தேதியும் மட்டும் தேவைப்படும்போது", title: "முக்கியமானதை Letterpal கண்டுபிடிக்கிறது", body: "எவ்வளவு, எப்போதுக்குள் செலுத்த வேண்டும் என்பதைக் கடிதத்திலேயே குறிக்கிறது. நீங்களே சரிபார்க்கலாம்." },
      { when: "ஆங்கிலம் உங்கள் முதல் மொழி இல்லாதபோது", title: "உங்கள் சொந்த மொழியில் படியுங்கள்", body: "அலுவலகச் சொற்கள் இல்லை, எளிய சொற்கள். பார்க்க, கீழே ஒரு மொழியைத் தேர்ந்தெடுங்கள்." },
      { when: "சிறிய எழுத்துகள் கண்ணுக்குக் கடினமாக இருக்கும்போது", title: "அல்லது கேளுங்கள்", body: "கேளுங்கள் என்பதை அழுத்தினால் Letterpal உங்களுக்குப் படித்துக் காட்டும். வாய்விட்டுக் கேள்வியும் கேட்கலாம்." },
      { when: "தவறவிடக் கூடாத தேதி இருக்கும்போது", title: "என்ன செய்ய வேண்டும், எப்போது என்று தெரியும்", body: "ஒவ்வொரு வேலைக்கும் அதன் தேதி உண்டு. ஒரே அழுத்தத்தில் நினைவூட்டலுடன் போனின் நாட்காட்டியில் சேரும்." },
      { when: "குடும்பத்தினர் வேலையாக அல்லது தொலைவில் இருக்கும்போது", title: "உங்கள் குடும்ப வட்டமும் பார்க்கும்", body: "உங்கள் மகன், மகள் அல்லது உதவியாளருக்கு 4 இலக்கக் குறியீட்டைக் கொடுங்கள். நீங்கள் அனுமதி என்பதை அழுத்தியதும், செய்ய வேண்டியதை அவர்கள் பார்த்து, முடிந்ததும் குறிக்கலாம்." },
      { when: "SMS பணம் கேட்கும்போது அல்லது இணைப்பைத் தொடச் சொல்லும்போது", title: "மோசடி என்றால், Letterpal சொல்லும்", body: "மோசடிச் செய்திக்கு ஒரே தெளிவான பொத்தான்: வேறு எதையும் செய்வதற்கு முன் ScamShield-ஐ 1799-இல் அழையுங்கள்." },
      { title: "கடிதம் வந்ததா? சேர்ந்து படிப்போம்.", body: "பதிவு இல்லை, கடவுச்சொல் இல்லை. படங்கள் ஒருபோதும் சேமிக்கப்படாது." },
    ],
    whoTitle: "முழுக் குடும்பத்துக்காகவும்",
    who: [
      ["கடிதம் உங்களுக்கு வந்தால்", "படம் எடுங்கள். அது சொல்வதை உங்கள் மொழியில் கேளுங்கள், எதையும் வாய்விட்டுக் கேளுங்கள்."],
      ["நீங்கள் உதவி செய்தால்", "எதை, எப்போதுக்குள் செலுத்த வேண்டும் என்று பாருங்கள். மோசடிக் கடிதங்களுக்குத் தெளிவான எச்சரிக்கை உண்டு."],
      ["நீங்கள் குடும்பத்தினர் என்றால்", "குறியீட்டுடன் குடும்ப வட்டத்தில் சேர்ந்து ஒவ்வொரு கடிதத்தையும் பாருங்கள், முடிந்ததைக் குறியுங்கள்."],
    ],
    trust: ["பதிவோ கடவுச்சொல்லோ தேவையில்லை", "படங்கள் ஒருபோதும் சேமிக்கப்படாது", "தெளிவான மோசடி எச்சரிக்கைகள்"],
    foot: "Letterpal கடிதங்களை விளக்கி, செய்ய வேண்டியதைப் பட்டியலிடுகிறது. அது உங்களுக்காகப் பணம் செலுத்துவதோ, சமர்ப்பிப்பதோ, யாரையும் அழைப்பதோ இல்லை.",
  },
};
const gt = (key, ...args) => {
  const v = (GUIDE[lang] || GUIDE.en)[key] ?? GUIDE.en[key];
  return typeof v === "function" ? v(...args) : v;
};
const sceneWords = (i) => gt("scenes")[i] || {};

// One entry per screen of scrolling. `screen` is what the main phone shows, `focus` the part it
// zooms to (an id inside the phone), `pose` its turn (degrees), zoom and offset (phone pixels,
// before fitting to the window). `family` brings the helper's phone in beside it. The phone always
// stays whole: a scene with a `focus` shows that part big in a magnifier beside the phone instead.
// `noLens` skips the magnifier where the part is already large (the explanation); the phone grows a little.
// `pic` is the step's picture of Mdm Lim: above the caption on a laptop; on a phone the step opens on it
// and it fades to the phone as you scroll on.
// `mascot` puts that pose of the mascot beside the step's heading.
const TOUR_SCENES = [
  { screen: "result", pose: { rx: 12, ry: -24, rz: 3, s: 0.92, x: 0, y: 0 } },
  { screen: "camera", focus: "tp-shutter", pose: { rx: 6, ry: -14, rz: 0, s: 0.95, x: 0, y: 0 },
    step: 1, icon: "camera", pic: "/landing/step-1.webp" },
  { screen: "reading", focus: "tp-amount", pose: { rx: 4, ry: -10, rz: 0, s: 0.95, x: 0, y: 0 },
    step: 2, icon: "scan", pic: "/landing/step-2.webp" },
  { screen: "result", focus: "tp-explain", noLens: true, pose: { rx: 4, ry: 10, rz: 0, s: 1.08, x: 0, y: 0 }, langs: true,
    step: 3, icon: "globe", pic: "/landing/step-3.webp" },
  { screen: "result", focus: "tp-listen", pose: { rx: 6, ry: -12, rz: 0, s: 0.95, x: 0, y: 0 },
    step: 4, icon: "volume", pic: "/landing/step-4.webp" },
  { screen: "tasks", focus: "tp-task", pose: { rx: 4, ry: 12, rz: 0, s: 0.95, x: 0, y: 0 },
    step: 5, icon: "calendarPlus", pic: "/landing/step-5.webp" },
  { screen: "tasks", family: true, pose: { rx: 6, ry: 18, rz: 0, s: 0.8, x: -175, y: 10 },
    step: 6, icon: "users", pic: "/landing/step-6.webp" },
  { screen: "scam", focus: "tp-1799", pose: { rx: 4, ry: -10, rz: 0, s: 0.95, x: 0, y: 0 },
    kicker: true, icon: "shieldCheck", pic: "/landing/step-7.webp", mascot: "stop" },
  { screen: "result", pose: { rx: 10, ry: 20, rz: -2, s: 0.95, x: 0, y: 0 }, end: true, mascot: "wave" },
];
const TOUR_STEPS = TOUR_SCENES.filter((s) => s.step).length;
const TOUR_PHONE_W = 300;
const TOUR_PHONE_H = 620;

function tourLetter(id) {
  // The HDB notice, set in type rather than a photo so it stays sharp when the phone zooms in.
  return el("div", { class: "tp-letter", id },
    el("div", { class: "tp-letter-head" }, "HOUSING & DEVELOPMENT BOARD"),
    el("div", { class: "tp-letter-sub" }, "Arrears notice · HDB/AR/2026/0481273"),
    el("p", {}, "Dear Flat Owner,"),
    el("p", {}, "Our records show outstanding arrears of ",
      el("span", { class: "tp-mark", id: id === "tp-read-letter" ? "tp-amount" : null }, "$1,240.50"),
      " on your housing loan account."),
    el("p", {}, "Please settle the amount ", el("span", { class: "tp-mark two" }, "by 19 December 2026"),
      " via AXS, internet banking or at any HDB Branch."),
    el("p", { class: "tp-faint" }, "If you are unable to pay, please contact us to discuss a payment plan."),
  );
}

// Layers stacked behind the screen give the phone a metal edge you can see as it turns.
function tourBody() {
  // Set through .style, not a style attribute, which the page's content security policy blocks.
  const layers = Array.from({ length: 8 }, (_, i) => {
    const n = el("span", { class: "tp-layer" });
    n.style.setProperty("--z", String(i + 1));
    return n;
  });
  return [...layers, el("span", { class: "tp-key power" }), el("span", { class: "tp-key vol-up" }), el("span", { class: "tp-key vol-down" })];
}

function tourPhone() {
  const head = (title) => el("div", { class: "tp-head" },
    el("img", { class: "tp-logo", src: "/brand/mark.svg", alt: "" }), el("span", {}, title));
  const screens = {
    camera: el("div", { class: "tp-screen tp-camera" },
      el("div", { class: "tp-viewfinder" }, tourLetter("tp-cam-letter"),
        el("span", { class: "tp-corner tl" }), el("span", { class: "tp-corner tr" }),
        el("span", { class: "tp-corner bl" }), el("span", { class: "tp-corner br" })),
      el("div", { class: "tp-shutter-row" },
        el("span", { class: "tp-shutter", id: "tp-shutter" }, el("span", { class: "tp-ripple" })))),
    reading: el("div", { class: "tp-screen tp-reading" },
      head(gt("readingHead")),
      tourLetter("tp-read-letter"),
      el("div", { class: "tp-status" }, thinker("check"), t("sums"))),
    result: el("div", { class: "tp-screen tp-result" },
      head("letterpal"),
      // The app's result as it is now: the What to do card first, the plain words under it, and
      // Listen beside Send to family. Its words follow the phone's language (setPhoneLang).
      el("div", { class: "tp-todo" },
        el("div", { class: "tp-todo-head" }, icon("listChecks"), el("span", { class: "tp-todo-label" })),
        el("b", { class: "tp-todo-main" }),
        el("span", { class: "tp-todo-when" }, icon("clock"), el("span", {}))),
      el("div", { class: "tp-explain", id: "tp-explain" }),
      el("div", { class: "tp-dock" },
        el("span", { class: "tp-listen", id: "tp-listen" }, icon("play"), el("span", { class: "tp-listen-label" }, t("listen")),
          el("span", { class: "tp-waves" }, el("i"), el("i"), el("i"))),
        el("span", { class: "tp-share" }, icon("users"), el("span", { class: "tp-share-label" })))),
    tasks: el("div", { class: "tp-screen tp-tasks" },
      head(t("whatToDo")),
      el("div", { class: "tp-task", id: "tp-task", "data-task": "0" },
        el("span", { class: "tp-box" }, icon("check")),
        el("div", {}, el("b", {}, gt("taskPay")), el("span", { class: "tp-due" }, `${gt("dueShort")} · ${t("daysLeft", 13)}`)),
        el("span", { class: "tp-cal" }, icon("calendarPlus"))),
      el("div", { class: "tp-task quiet", "data-task": "1" },
        el("span", { class: "tp-box" }, icon("check")),
        el("div", {}, el("b", {}, gt("taskCall")), el("span", { class: "tp-due" }, gt("anyTime")))),
      el("span", { class: "tp-send" }, icon("send"), el("span", { class: "tp-send-label" }, t("sendTo", "Priya")))),
    scam: el("div", { class: "tp-screen tp-scam" },
      head("letterpal"),
      el("div", { class: "tp-alert" }, icon("alert"), el("b", {}, gt("scamTitle"))),
      el("p", { class: "tp-scam-text" }, gt("scamText")),
      el("span", { class: "tp-1799", id: "tp-1799" }, icon("phone"), t("callScamShield"))),
  };
  const screen = el("div", { class: "tp-glass" }, Object.values(screens));
  const phone = el("div", { class: "tp-phone" }, tourBody(), el("span", { class: "tp-notch" }), screen);
  return { phone, screens };
}

function tourFamilyPhone() {
  const box = el("span", { class: "tp-box" }, icon("check"));
  const phone = el("div", { class: "tp-phone family" }, tourBody(), el("span", { class: "tp-notch" }),
    el("div", { class: "tp-glass" },
      el("div", { class: "tp-screen tp-family shown" },
        el("div", { class: "tp-head" }, el("img", { class: "tp-logo", src: "/brand/mark.svg", alt: "" }), el("span", {}, t("familyLetters"))),
        el("div", { class: "tp-fcard" },
          el("div", { class: "tp-fhead" }, el("b", {}, "Housing & Development Board"), el("span", { class: "tp-due" }, gt("dueShort"))),
          el("div", { class: "tp-task" }, box, el("div", {}, el("b", {}, gt("taskPay")))),
          el("div", { class: "tp-asked" }, el("span", {}, gt("mumAsked")), gt("mumQuestion"))))));
  return phone;
}

function landingView() {
  runCleanup();
  document.documentElement.lang = lang;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Someone who came here from their letters (the logo) goes back to them, not to a new household.
  const back = savedReturn();
  let setupAt = null;
  try { setupAt = sessionStorage.getItem(SETUP_AT_KEY); } catch {}
  const target = back || setupAt || "/";
  const go = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    wipeTo(target);
  };
  const ctaLabel = (label, extra) => !back ? label : extra === "small" ? gt("myLetters") : gt("backToLetters");
  const cta = (label, extra = "") => el("a", { class: "btn primary land-cta " + extra, href: target, onclick: go }, ctaLabel(label, extra), icon("arrowRight"));

  // ----- the phones -----
  const { phone, screens } = tourPhone();
  const family = tourFamilyPhone();
  const shadow = el("div", { class: "tour-shadow" });
  const glow = el("div", { class: "tour-glow" });
  // The magnifier: a live copy of the phone, enlarged and cropped to the part the step talks about,
  // with a line from that part on the phone to the lens.
  const lens = el("div", { class: "tour-lens" });
  const lead = el("div", { class: "tour-lead" });
  // The opening on a phone: the letter itself on paper, behind the phone that says it plainly.
  // The caption keeps the same words for screen readers.
  const paper = el("div", { class: "tour-paper" },
    el("p", { class: "tour-paper-from" }, "Housing & Development Board"),
    el("p", { class: "tour-paper-dear" }, "Dear Flat Owner,"),
    el("p", {}, "Our records show outstanding arrears of ", el("mark", {}, "$1,240.50"),
      " on your housing loan account. Please settle the amount ", el("mark", {}, "by 19 December 2026"), " via AXS…"),
    el("span", { class: "tour-paper-line" }), el("span", { class: "tour-paper-line" }), el("span", { class: "tour-paper-line short" }));
  // On a phone each step's picture shows here first, in the space the phone and lens use.
  const pics = TOUR_SCENES.map((sc) => (sc.pic ? el("img", { class: "tour-scene-pic", alt: "", width: 640, height: 640, decoding: "async" }) : null));
  const view = el("div", { class: "tour-view", "aria-hidden": "true" }, glow, shadow, paper, phone, family, lead, lens, ...pics.filter(Boolean));
  let onLangChange = null;

  // ----- Listen: the phone's button really plays -----
  // Its copies in the lens and the reduced-motion stills too. Each clip says the phone's
  // explanation in the language on show (recorded by scripts/landing_voice.py); a press
  // also stops the languages cycling, so the words and the voice stay in step.
  const voice = new Audio();
  voice.preload = "none";
  let speaking = false;
  function setSpeaking(on) {
    speaking = on;
    page.classList.toggle("is-speaking", on);
    page.querySelectorAll(".tp-listen > .icon").forEach((n) => n.replaceWith(icon(on ? "stop" : "play")));
  }
  function stopVoice() {
    voice.pause();
    if (speaking) setSpeaking(false);
  }
  voice.addEventListener("ended", () => setSpeaking(false));
  voice.addEventListener("error", () => setSpeaking(false));
  function listen() {
    if (speaking) return stopVoice();
    pickedLang = phoneLang;
    voice.src = `/landing/listen-${phoneLang}.mp3`;
    voice.currentTime = 0;
    setSpeaking(true);
    voice.play().catch(() => setSpeaking(false));
  }

  // ----- the phone's other buttons answer a tap too -----
  // Each does a small version of its job, on the phone, the lens and the stills alike: the shutter
  // flashes and moves on to the reading step, a task's box ticks, the calendar button shows the
  // date added, Send (and the share button) go on to the family's step, where Priya's phone has
  // it, and ScamShield opens a phone's dialer with 1799 typed in. The dialer still waits for a
  // press; a laptop has nothing to dial, so there it stays a picture.
  const READING = TOUR_SCENES.findIndex((sc) => sc.screen === "reading");
  const FAMILY = TOUR_SCENES.findIndex((sc) => sc.family);
  const canDial = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  let tapTimer = 0;
  const goScene = (i) => (reduced ? steps[i].scrollIntoView({ block: "start" }) : jumpTo(i));
  function onPhoneTap(e) {
    const btn = e.target.closest(".tp-listen, .tp-shutter, .tp-box, .tp-cal, .tp-send, .tp-share, .tp-1799");
    if (!btn) return;
    // Only a button you can see: screens and the lens fade by opacity, not display.
    for (let n = btn; n && n !== page; n = n.parentElement) {
      if (n.style.opacity !== "" && parseFloat(n.style.opacity) < 0.5) return;
    }
    const is = (c) => btn.classList.contains(c);
    const all = (sel) => page.querySelectorAll(sel);
    if (is("tp-listen")) return listen();
    clearTimeout(tapTimer);
    if (is("tp-shutter")) {
      page.classList.remove("is-flash");
      void page.offsetWidth;
      page.classList.add("is-flash");
      tapTimer = setTimeout(() => goScene(READING), reduced ? 0 : 450);
    } else if (is("tp-box")) {
      const task = btn.closest(".tp-task[data-task]");
      if (!task) return;
      const done = !task.classList.contains("is-done");
      all(`.tp-task[data-task="${task.dataset.task}"]`).forEach((t) => t.classList.toggle("is-done", done));
    } else if (is("tp-cal")) {
      const added = !btn.classList.contains("is-added");
      all(".tp-cal").forEach((c) => { c.classList.toggle("is-added", added); c.replaceChildren(icon(added ? "calendarCheck" : "calendarPlus")); });
    } else if (is("tp-send")) {
      all(".tp-send").forEach((b) => {
        b.classList.add("is-sent");
        b.querySelector(".icon").replaceWith(icon("check"));
        b.querySelector(".tp-send-label").textContent = gt("sentTo", "Priya");
      });
      tapTimer = setTimeout(() => goScene(FAMILY), reduced ? 0 : 700);
    } else if (is("tp-share")) {
      goScene(FAMILY);
    } else if (is("tp-1799") && canDial) {
      location.href = "tel:1799";
    }
  }

  // ----- language (hero headline, phone explanation, step 3's buttons) -----
  let phoneLang = lang;
  let pickedLang = null;
  const explain = phone.querySelector("#tp-explain");
  const listenLabel = phone.querySelector(".tp-listen-label");
  const langButtons = TOUR_LANG_NAMES.map(([code, name]) => el("button", {
    type: "button", class: "tour-lang", lang: code, "aria-pressed": "false",
    onclick: () => { pickedLang = code; setPhoneLang(code); },
  }, name));
  function setPhoneLang(code) {
    if (code !== phoneLang) stopVoice();
    phoneLang = code;
    explain.textContent = TOUR_EXPLAIN[code];
    explain.setAttribute("lang", code);
    listenLabel.textContent = (T[code] && T[code].listen) || "Listen";
    const words = (key) => (T[code] && T[code][key]) ?? T.en[key];
    const date = (GUIDE[code] || GUIDE.en).payByDate;
    // Before the page exists (the first call) only the phone; after it, the lens copies too.
    (phone.closest(".land") || phone).querySelectorAll(".tp-result").forEach((scr) => {
      scr.querySelector(".tp-todo-label").textContent = words("whatToDo");
      scr.querySelector(".tp-todo-main").textContent = words("todoPay").replace("{x}", "$1,240.50");
      scr.querySelector(".tp-todo-when > span").textContent = words("todoBy").replace("{x}", date);
      scr.querySelector(".tp-share-label").textContent = words("sendTo")(null);
    });
    langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("lang") === code)));
    if (onLangChange) onLangChange();
  }
  setPhoneLang(phoneLang);

  // ----- captions: one section per screen of scrolling -----
  // The opening: office words from the letter, highlighted, then the same thing said plainly.
  const plain = el("p", { class: "land-plain" });
  const steps = TOUR_SCENES.map((sc, i) => {
    if (i === 0) {
      return el("section", { class: "tour-step hero" },
        el("div", { class: "tour-cap hero" },
          el("h1", { class: "land-kicker has-mascot" }, mascot("wave", "land-mascot"), gt("title")),
          el("p", { class: "land-letter", lang: "en" },
            "Our records show outstanding arrears of ", el("mark", {}, "$1,240.50"),
            " on your housing loan account. Please settle the amount ", el("mark", { class: "two" }, "by 19 December 2026"), " via AXS…"),
          el("span", { class: "land-arrow", "aria-hidden": "true" }, icon("arrowRight")),
          plain,
          el("div", { class: "land-actions" },
            el("button", { type: "button", class: "tour-more", onclick: () => jumpTo(1) }, gt("startStep1"), icon("chevronDown")))));
    }
    const words = sceneWords(i);
    const kicker = sc.step ? gt("stepOf", sc.step, TOUR_STEPS) : sc.kicker ? gt("goodToKnow") : null;
    return el("section", { class: "tour-step" + (sc.end ? " end" : "") + (sc.pic ? " has-pic" : ""), "aria-labelledby": `tour-h-${i}` },
      sc.pic ? el("span", { class: "tour-snap", "aria-hidden": "true" }) : null,
      el("div", { class: "tour-cap" },
        sc.pic ? el("img", { class: "tour-pic", src: sc.pic, alt: "", width: 640, height: 640, loading: "lazy", decoding: "async" }) : null,
        kicker ? el("div", { class: "tour-tag" },
          sc.icon ? el("span", { class: "tour-icon" }, icon(sc.icon)) : null,
          el("p", { class: "tour-kicker" }, kicker)) : null,
        sc.mascot ? el("div", { class: "tour-head" }, mascot(sc.mascot, "tour-mascot"), el("h2", { id: `tour-h-${i}` }, words.title))
          : el("h2", { id: `tour-h-${i}` }, words.title),
        el("p", { class: "tour-body" }, words.body),
        words.when ? el("p", { class: "tour-when" }, words.when) : null,
        sc.langs ? el("div", { class: "tour-langs", role: "group", "aria-label": t("languageLabel") }, langButtons) : null,
        sc.end ? cta(gt("readLetter"), "big") : null,
        reduced ? tourStill(sc, screens, family) : null));
  });

  const dots = el("nav", { class: "tour-dots", "aria-label": gt("steps") },
    TOUR_SCENES.map((sc, i) => el("button", {
      type: "button", class: "tour-dot",
      "aria-label": i === 0 ? gt("top") : sc.step ? gt("stepLabel", sc.step, sceneWords(i).title) : sceneWords(i).title,
      onclick: () => jumpTo(i),
    }, el("span"))));

  // On a phone the captions sit in this layer, still beneath the phone, and only fade from one
  // step to the next; their empty sections are left to carry the scrolling.
  const capLayer = el("div", { class: "tour-caps" });
  const stage = el("div", { class: "tour-stage" }, view, capLayer, dots);
  const track = el("div", { class: "tour" + (reduced ? " still" : "") }, reduced ? null : stage, el("div", { class: "tour-steps" }, steps));

  // ----- the rest of the page -----
  const who = el("section", { class: "land-who", "aria-labelledby": "land-who-title" },
    el("h2", { id: "land-who-title" }, gt("whoTitle")),
    el("ul", {},
      ["mailOpen", "heartHandshake", "users"].map((ic, n) => [ic, ...gt("who")[n]]).map(([ic, head, body]) =>
        el("li", { class: "land-card" },
          el("span", { class: "land-card-icon" }, icon(ic)),
          el("div", {}, el("h3", {}, head), el("p", {}, body)))),
    ),
  );
  const trust = el("ul", { class: "land-trust" },
    [["globe", "English, 中文, Melayu, தமிழ்"], ...["lock", "shieldCheck", "alert"].map((ic, n) => [ic, gt("trust")[n]])]
      .map(([ic, text]) => el("li", {}, icon(ic), el("span", {}, text))));
  const foot = el("footer", { class: "land-foot" },
    brand(false),
    el("p", {}, gt("foot")));

  // Back to the top, on a phone (a laptop has the step dots' Top): it waits at the opening and
  // shows once you've scrolled a screen down, the end of the tour included.
  const topBtn = el("button", {
    type: "button", class: "header-icon-btn land-top is-waiting", "aria-label": gt("backToTop"),
    onclick: (e) => {
      backToTop();
      // From a keyboard, keep focus on something that stays: the logo.
      if (e.detail === 0) page.querySelector(".land-nav a")?.focus({ preventScroll: true });
    },
  }, icon("arrowUp"));
  // While it shows, a narrow phone's header folds the wordmark away to make room (CSS); the tile stays.
  const syncTop = () => {
    const atTop = app.scrollTop < app.clientHeight * 0.6;
    topBtn.classList.toggle("is-waiting", atTop);
    topBtn.closest(".land-nav")?.classList.toggle("is-scrolled", !atTop);
  };
  app.addEventListener("scroll", syncTop, { passive: true });

  // The header's copy of the button says just "Start", so it fits beside Back to top on a phone;
  // the last step's keeps "Read a letter". Its spoken name says what starts.
  const headStart = cta(gt("start"), "small");
  if (!back) headStart.setAttribute("aria-label", gt("startAria"));
  const page = el("div", { class: "land" },
    el("header", { class: "land-nav" }, brand(true, null, true),
      el("div", { class: "land-nav-actions" }, topBtn, headStart)),
    track,
    el("div", { class: "land-inner" }, trust, who, foot),
  );
  app.replaceChildren(page);
  page.addEventListener("click", onPhoneTap);

  // One "Read a letter" on screen at a time: the header's button ("Start") waits while the last
  // step's shows, and slides in otherwise. Where the captions scroll (a laptop, reduced
  // motion) it waits while that button is in view. On a phone the tour pins its captions and
  // fades them by scroll, so it waits while the last caption shows (update() sets
  // ctaCaption) and the tour is in view.
  const headCta = page.querySelector(".land-nav .land-cta");
  const inView = new Set();
  let ctaCaption = null, ctaWatch = null;
  function syncHeadCta() {
    if (!headCta || !ctaWatch) return;
    const waiting = ctaCaption === null
      ? [...inView].some((n) => n !== track)
      : ctaCaption && inView.has(track);
    headCta.classList.toggle("is-waiting", waiting);
  }
  if (headCta && "IntersectionObserver" in window) {
    headCta.classList.add("is-waiting");
    ctaWatch = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      syncHeadCta();
    }, { root: app, rootMargin: "-64px 0px 0px 0px" });
    ctaWatch.observe(track);
    page.querySelectorAll(".land-cta.big").forEach((c) => ctaWatch.observe(c));
  }

  // Fade the family cards in when they scroll into view.
  let seen = null;
  if (!reduced && "IntersectionObserver" in window) {
    seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { who.classList.add("in"); seen.disconnect(); }
    }, { root: app, threshold: 0.3 });
    seen.observe(who);
  } else {
    who.classList.add("in");
  }

  // The headline cycles through the four languages, starting with the reader's own; the phone
  // follows it until someone picks one.
  let li = Math.max(0, LANDING.findIndex((v) => v.lang === lang));
  function pass() {
    const v = LANDING[li];
    plain.replaceChildren(...v.plain.split("\n").map((line) => el("span", {}, line)));
    plain.setAttribute("lang", v.lang);
    if (!pickedLang) setPhoneLang(v.lang);
    li = (li + 1) % LANDING.length;
    if (!reduced) { page.classList.remove("play"); void page.offsetWidth; page.classList.add("play"); }
  }
  pass();
  if (reduced) {
    page.classList.add("still");
    activeCleanup = () => { if (ctaWatch) ctaWatch.disconnect(); stopVoice(); clearTimeout(tapTimer); app.removeEventListener("scroll", syncTop); };
    return;
  }
  const timer = setInterval(pass, LANDING_MS);

  // ----- scroll drives the phones -----
  function jumpTo(i) {
    const top = i === 0 ? 0 : app.scrollTop + steps[i].getBoundingClientRect().top;
    app.scrollTo({ top, behavior: "smooth" });
  }

  let fit = 1, pair = 1, wide = false, focusAt = {}, viewW = 1, viewH = 1, below = 0, capTop = [], secTop = [], picSpan = [];
  function measure() {
    wide = window.matchMedia("(min-width: 800px)").matches;
    // Move the captions into the still layer on a phone, and back into their sections on a laptop.
    if (!wide !== pinned) {
      pinned = !wide;
      caps.forEach((c, i) => {
        if (pinned) {
          capLayer.append(c);
          steps[i].removeAttribute("aria-labelledby");
        } else {
          steps[i].append(c);
          c.style.opacity = "";
          c.style.visibility = "";
          if (i > 0) steps[i].setAttribute("aria-labelledby", `tour-h-${i}`);
        }
      });
    }
    const r = view.getBoundingClientRect();
    viewW = r.width || 1;
    viewH = r.height || 1;
    // Where each pinned caption's top edge sits, measured from the top of the view.
    const capsBottom = capLayer.getBoundingClientRect().bottom - r.top;
    capTop = caps.map((c) => (pinned ? capsBottom - c.offsetHeight : viewH));
    // Where each section starts, and how much extra scroll a step's picture takes before its phone
    // (a phone only: there a pictured section is taller than the screen).
    const tt = track.getBoundingClientRect().top, vh = app.clientHeight || 1;
    secTop = steps.map((st) => st.getBoundingClientRect().top - tt);
    picSpan = steps.map((st, i) => (pinned && TOUR_SCENES[i].pic ? Math.max(0, st.offsetHeight - vh) : 0));
    // The opening's letter sits left of the phone and runs under its left 30%; its words wrap
    // before the phone so none are cut off.
    if (pinned) {
      const p0 = poseOf(TOUR_SCENES[0]);
      const w = TOUR_PHONE_W * p0.s, h = TOUR_PHONE_H * p0.s;
      const left = viewW / 2 + p0.x - w / 2, top = viewH / 2 + p0.y - h / 2;
      const pw = Math.max(120, Math.min(280, left - 16 + w * 0.3));
      paper.style.width = pw.toFixed(1) + "px";
      paper.style.paddingRight = Math.max(14, pw - (left - 16) + 12).toFixed(1) + "px";
      paper.style.height = (h * 0.9).toFixed(1) + "px";
      paper.style.transform = `translate(16px, ${(top + h * 0.05).toFixed(1)}px) rotate(-4deg)`;
    }
    // Each picture fills the space above its caption, as a square.
    pics.forEach((img, i) => {
      if (!img) return;
      const side = Math.max(0, Math.min(viewW - 32, capTop[i] - 20, 380));
      img.style.width = side + "px";
      img.style.height = side + "px";
      img.style.transform = `translate(${((viewW - side) / 2).toFixed(1)}px, ${((capTop[i] - side) / 2).toFixed(1)}px)`;
    });
    // On a laptop the view runs under the floating header, so fit the phone in the space below it.
    below = wide ? 64 : 0;
    fit = Math.min(r.width * (wide ? 0.6 : 0.52) / TOUR_PHONE_W, (r.height - below) * 0.84 / TOUR_PHONE_H);
    // The two phones side by side span about 590 px before fitting; shrink the pair if the view is narrower.
    // On a laptop the step dots take the right edge, so leave them about 72 px.
    pair = Math.min(1, (r.width - (wide ? 72 : 0)) * 0.9 / (590 * fit * (wide ? 1 : 0.8)));
    // Where each magnifier target sits on the unturned phone. offsetLeft/Top ignore transforms.
    focusAt = {};
    for (const sc of TOUR_SCENES) {
      if (!sc.focus) continue;
      const node = phone.querySelector("#" + sc.focus);
      if (!node) continue;
      let x = node.offsetWidth / 2, y = node.offsetHeight / 2, n = node;
      while (n && n !== phone) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      focusAt[sc.focus] = { x, y, w: node.offsetWidth, h: node.offsetHeight };
    }
    if (current >= 0) fillLens(current);
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // The lens's size for a scene. The target takes most of its width but at most 60% of its
  // height, so a little of what's around it still shows.
  function lensDims(sc) {
    const at = sc && sc.focus && !sc.noLens && focusAt[sc.focus];
    if (!at) return null;
    const maxH = wide ? 200 : 124;
    const w = wide ? Math.max(200, Math.min(340, viewW * 0.4)) : Math.min(320, viewW - 48);
    const zoom = Math.min(wide ? 2.6 : 2, (w * 0.82) / at.w, (maxH * 0.6) / at.h);
    const h = Math.min(maxH, Math.max(wide ? 110 : 90, at.h * zoom + (wide ? 60 : 44)));
    return { at, w, h, zoom };
  }

  function poseOf(sc) {
    // On a phone the opening stands the phone upright and large, right of centre, in front of the
    // letter on paper; it turns into step 1 behind step 1's picture.
    const opening = !wide && sc === TOUR_SCENES[0];
    const shrink = sc.family ? pair : opening ? 0.66 : 1;
    const p = sc.pose, spread = (wide ? 1 : 0.8) * shrink;
    let s = p.s * fit * shrink, x = p.x * fit * spread, y = p.y * fit + below / 2;
    // The lens never covers the phone. On a laptop it gets the right-hand side, clear of the step
    // dots, and the phone moves left (or shrinks) so it ends 24 px short of it without reaching
    // the captions; on a phone it sits between the phone and the caption, so the phone shrinks and
    // moves up to make room.
    const d = lensDims(sc);
    if (opening) {
      const room = capTop[0] - 20;
      s = Math.max(0.2 * fit, Math.min(fit, (room - 16) / TOUR_PHONE_H, (viewW * 0.48) / TOUR_PHONE_W));
      const w = TOUR_PHONE_W * s, h = TOUR_PHONE_H * s;
      x = Math.min(viewW - 16 - w / 2, viewW * 0.68) - viewW / 2;
      y = Math.max(8, (room - h) / 2) + h / 2 - viewH / 2;
      return { rx: 2, ry: -8, rz: 0, s, x, y };
    } else if (d && wide) {
      const maxRight = viewW - 64 - d.w - 24, room = maxRight - viewW * 0.06;
      if (TOUR_PHONE_W * s > room) s = room / TOUR_PHONE_W;
      x = Math.min(0, maxRight - (TOUR_PHONE_W * s) / 2 - viewW / 2);
    } else if (d) {
      const room = capTop[TOUR_SCENES.indexOf(sc)] - 12 - d.h - 18 - 8;
      if (TOUR_PHONE_H * s > room) s = Math.max(0.4 * fit, room / TOUR_PHONE_H);
      x = 0;
      y = 8 + (TOUR_PHONE_H * s) / 2 - viewH / 2;
    }
    return { rx: p.rx, ry: p.ry, rz: p.rz, s, x, y };
  }

  // Fill the lens with a fresh copy of the phone showing scene i's screen, sized so the target fits.
  let lensScene = -1, lensW = 0, lensH = 0;
  function fillLens(i) {
    const sc = TOUR_SCENES[i];
    const d = lensDims(sc);
    lensScene = d ? i : -1;
    lens.replaceChildren();
    if (!d) return;
    const { at, zoom } = d;
    lensW = d.w;
    lensH = d.h;
    const copy = phone.cloneNode(true);
    copy.removeAttribute("style");
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    copy.querySelectorAll(".tp-screen").forEach((n) => {
      const on = n.classList.contains("tp-" + sc.screen);
      n.style.opacity = on ? "1" : "0";
      n.classList.toggle("is-live", on);
    });
    copy.style.transform = `translate(${(lensW / 2 - at.x * zoom).toFixed(1)}px, ${(lensH / 2 - at.y * zoom).toFixed(1)}px) scale(${zoom.toFixed(3)})`;
    lens.style.width = lensW + "px";
    lens.style.height = lensH + "px";
    lens.append(copy);
  }
  onLangChange = () => { if (lensScene >= 0) fillLens(lensScene); };

  // Put the lens beside the phone (a laptop) or under it (a phone), and draw the line from the
  // target to the lens.
  function placeLens(show) {
    if (lensScene < 0 || show <= 0.01) {
      lens.style.opacity = "0";
      lead.style.opacity = "0";
      return;
    }
    const target = phone.querySelector("#" + TOUR_SCENES[lensScene].focus);
    if (!target) return;
    const v = view.getBoundingClientRect(), pr = phone.getBoundingClientRect(), tr = target.getBoundingClientRect();
    const fx = tr.left + tr.width / 2 - v.left, fy = tr.top + tr.height / 2 - v.top;
    let left, top;
    if (wide) {
      // Beside the phone, level with the target.
      left = Math.min(viewW - 64 - lensW, pr.right - v.left + 24);
      top = Math.max(76, Math.min(viewH - lensH - 8, fy - lensH / 2));
    } else {
      // Under the phone, above the caption.
      left = (viewW - lensW) / 2;
      top = Math.max(8, Math.min(capTop[lensScene] - 12 - lensH, pr.bottom - v.top + 18));
    }
    const lift = (1 - show) * 14;
    lens.style.transform = `translate(${left.toFixed(1)}px, ${(top + lift).toFixed(1)}px) scale(${(0.92 + 0.08 * show).toFixed(3)})`;
    lens.style.opacity = show.toFixed(3);

    // The line runs edge to edge, from the ring around the target to the nearest point on the
    // lens, so it never covers the target's words.
    // On a phone the line would cross the phone's own words unless the target sits near its
    // bottom edge, so there the ring alone marks it.
    if (!wide && pr.bottom - tr.bottom > pr.height * 0.22) { lead.style.opacity = "0"; return; }
    const ex = Math.max(left, Math.min(left + lensW, fx)), ey = Math.max(top, Math.min(top + lensH, fy));
    const hw = tr.width / 2 + 9, hh = tr.height / 2 + 9; // the focus ring sits about 9 px outside
    const ux = ex - fx, uy = ey - fy;
    const reach = Math.min(ux ? hw / Math.abs(ux) : Infinity, uy ? hh / Math.abs(uy) : Infinity);
    const sx = fx + ux * reach, sy = fy + uy * reach;
    const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy);
    if (reach >= 1 || len < 10) { lead.style.opacity = "0"; return; }
    lead.style.width = len.toFixed(1) + "px";
    lead.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
    lead.style.opacity = show.toFixed(3);
  }
  const css = (p) => `translate(-50%, -50%) translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg) scale(${p.s.toFixed(3)})`;

  let current = -1, raf = 0, langTimer = null, clock = 0, pinned = false;
  const dotNodes = [...dots.children];
  const caps = steps.map((st) => st.querySelector(".tour-cap"));
  // A slow sway, so the phone never sits dead still between scrolls.
  const sway = (phase) => ({
    rx: Math.sin(clock / 2600 + phase) * 1.6,
    ry: Math.sin(clock / 3400 + phase) * 3.2,
    y: Math.sin(clock / 2100 + phase) * 5,
  });
  function update() {
    const vh = app.clientHeight || 1, last = TOUR_SCENES.length - 1;
    // `g` drives the phone and `c` the captions, both counted in scenes. A section is one screen,
    // except on a phone where a pictured step starts with an extra stretch for its picture: the
    // phone makes its move into the step there, out of sight, and both snap points (picture, then
    // phone) show the step's caption.
    const s = Math.max(0, -track.getBoundingClientRect().top);
    let i = 0;
    while (i < last && secTop[i + 1] <= s) i++;
    const u = s - secTop[i], P = picSpan[i] || 0;
    let g, c, v = 0;
    if (u < P) {
      g = i - 0.8 + 0.65 * (u / P);
      c = i;
    } else {
      v = (u - P) / vh;
      const gs = P > 0 ? i - 0.15 : i, ge = picSpan[i + 1] > 0 ? i + 0.2 : i + 1;
      g = gs + (ge - gs) * Math.min(1, v);
      c = i + v;
    }
    g = Math.max(0, Math.min(last, g));
    c = Math.max(0, Math.min(last, c));
    // A picture shows over the last 40% of the screen before its step, holds, then gives way to the
    // phone in the second half of its stretch.
    let picOp = 0;
    pics.forEach((img, j) => {
      if (!img) return;
      let op = 0;
      if (pinned && j === i && P > 0) op = u <= 0.45 * P ? 1 : Math.max(0, 1 - (u - 0.45 * P) / (0.55 * P));
      else if (pinned && j === i + 1 && picSpan[j] > 0) op = Math.max(0, Math.min(1, (v - 0.6) / 0.4));
      if (Math.abs(c - j) < 1.5 && !img.src) img.src = TOUR_SCENES[j].pic;
      img.style.opacity = op.toFixed(3);
      picOp = Math.max(picOp, op);
    });
    const rig = 1 - picOp;
    const k = Math.min(TOUR_SCENES.length - 2, Math.floor(g));
    // Hold each scene for the first quarter of its screen, then move to the next.
    const t = ease(Math.max(0, Math.min(1, (g - k - 0.2) / 0.65)));
    const a = TOUR_SCENES[k], b = TOUR_SCENES[k + 1];
    const pa = poseOf(a), pb = poseOf(b);
    const p = {}; for (const key of Object.keys(pa)) p[key] = lerp(pa[key], pb[key], t);
    const w = sway(0);
    p.rx += w.rx; p.ry += w.ry; p.y += w.y;
    phone.style.transform = css(p);
    phone.style.opacity = rig.toFixed(3);
    // The glass shine slides across as the phone turns.
    phone.style.setProperty("--sheen", (0.5 + p.ry / 70).toFixed(3));
    glow.style.transform = `translate(-50%, -50%) translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    glow.style.opacity = rig.toFixed(3);

    const famIn = (a.family ? 1 - t : 0) + (b.family ? t : 0);
    const wf = sway(1.7);
    const fp = { rx: 6 + wf.rx, ry: lerp(-30, -18, famIn) + wf.ry, rz: 0, s: 0.8 * fit * pair, x: lerp(420, 175, famIn) * fit * pair * (wide ? 1 : 0.8), y: 10 * fit + below / 2 + wf.y };
    family.style.transform = css(fp);
    family.style.opacity = (famIn * rig).toFixed(3);
    paper.style.opacity = (pinned && k === 0 ? (1 - t) * rig : 0).toFixed(3);
    family.style.setProperty("--sheen", (0.5 + fp.ry / 70).toFixed(3));

    // Pinned captions fade out and in as their sections pass; they never move.
    if (pinned) {
      caps.forEach((cap, j) => {
        const op = Math.max(0, Math.min(1, 1 - (Math.abs(c - j) - 0.15) / 0.3));
        cap.style.opacity = op.toFixed(3);
        cap.style.visibility = op > 0.01 ? "" : "hidden";
      });
    }
    const capCta = pinned ? c > last - 0.5 : null;
    if (capCta !== ctaCaption) { ctaCaption = capCta; syncHeadCta(); }

    const zoom = p.s / fit;
    shadow.style.opacity = (Math.max(0, 1 - (zoom - 0.9) * 1.4) * rig).toFixed(3);
    shadow.style.transform = `translate(-50%, 0) translateX(${p.x.toFixed(1)}px) scaleX(${(zoom * 1.05).toFixed(3)})`;

    const now = t < 0.5 ? k : k + 1;
    for (const [name, node] of Object.entries(screens)) {
      const show = (a.screen === name ? 1 - t : 0) + (b.screen === name ? t : 0);
      node.style.opacity = a.screen === b.screen ? (a.screen === name ? 1 : 0) : show.toFixed(3);
      // Screens are stacked, so only the one mostly on show lets its buttons take a tap.
      node.classList.toggle("is-live", parseFloat(node.style.opacity) >= 0.5);
    }
    if (now !== current) enter(now);
    const settled = now === k ? 1 - t / 0.4 : (t - 0.6) / 0.4;
    placeLens(Math.max(0, Math.min(1, settled)) * rig);
  }
  function enter(i) {
    current = i;
    const sc = TOUR_SCENES[i];
    page.dataset.scene = String(i);
    page.classList.toggle("marked", i >= 2); // the highlighter stays on the letter from step 2
    phone.querySelectorAll(".is-focus").forEach((n) => n.classList.remove("is-focus"));
    if (sc.focus) phone.querySelector("#" + sc.focus)?.classList.add("is-focus");
    fillLens(i);
    dotNodes.forEach((d, j) => (j === i ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    // Step 3 cycles the explanation through the languages until someone presses one.
    clearInterval(langTimer);
    if (sc.langs && !pickedLang) {
      let n = TOUR_LANG_NAMES.findIndex(([c]) => c === phoneLang);
      langTimer = setInterval(() => { if (pickedLang) return clearInterval(langTimer); n = (n + 1) % 4; setPhoneLang(TOUR_LANG_NAMES[n][0]); }, 2200);
    }
  }
  // One frame loop drives scrolling and the sway; it pauses on its own in a hidden tab, and skips
  // the work once the tour has scrolled out of sight.
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    clock = ts;
    if (track.getBoundingClientRect().bottom > 0) update();
  }
  const onResize = () => { measure(); update(); };
  window.addEventListener("resize", onResize);
  measure();
  update();
  raf = requestAnimationFrame(frame);
  // Fonts can change the phone's layout after the first measure.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (current !== -2) onResize(); });

  activeCleanup = () => {
    current = -2;
    clearInterval(timer);
    clearInterval(langTimer);
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
    if (seen) seen.disconnect();
    if (ctaWatch) ctaWatch.disconnect();
    stopVoice();
    clearTimeout(tapTimer);
    app.removeEventListener("scroll", syncTop);
    delete page.dataset.scene;
  };
}

// With "reduce motion" on: each step gets a still copy of its phone screen, flat and unzoomed,
// with the part the step talks about outlined.
function tourStill(sc, screens, family) {
  const src = sc.family ? family.querySelector(".tp-screen") : screens[sc.screen];
  if (!src) return null;
  const copy = src.cloneNode(true);
  copy.querySelectorAll("[id]").forEach((n) => {
    if (n.id === sc.focus) n.classList.add("is-focus");
    n.removeAttribute("id");
  });
  copy.classList.add("shown", "is-live");
  copy.style.opacity = "1";
  return el("div", { class: "tour-still", "aria-hidden": "true" },
    el("div", { class: "tp-phone" + (sc.family ? " family" : "") }, el("div", { class: "tp-glass" }, copy)));
}

// ---------- setup ----------
// A first visit to "/" opens like an app: the start page (Pal, "Agree and continue", one line of
// terms), then one question per screen: language, text size, and whether this is the reader's
// own phone. Answers stay in sessionStorage until step 3: "my own phone" moves them to
// localStorage and remembers the household on the device; "shared" keeps everything to this tab.
// The steps live at /?setup=1..3, so the phone's Back, the header's Back and the guide's
// "Read a letter" all land on the same step.
const TERMS_VERSION = "2026-12-06-v1.0"; // a new version asks everyone to agree again
const SETUP_AT_KEY = "lp_setup_at";
// Four steps up to double size. A value kept from the old three (1.15) snaps to the nearest step.
const TEXT_SIZES = [["1", "sizeNormal"], ["1.3", "sizeLarge"], ["1.6", "sizeLarger"], ["2", "sizeLargest"]];

function textSizeIndex() {
  const v = parseFloat(pref("lp_text") || "1");
  let best = 0;
  TEXT_SIZES.forEach(([s], i) => { if (Math.abs(parseFloat(s) - v) < Math.abs(parseFloat(TEXT_SIZES[best][0]) - v)) best = i; });
  return best;
}

// Smaller / Bigger, with a bar that shows the step. `save(value)` keeps the choice; the whole
// page grows at once, so the reader judges the real screen. An end button stays focusable
// but does nothing (aria-disabled), so focus never jumps away from it.
function sizeStepper(save) {
  const bar = el("div", { class: "size-level", "aria-hidden": "true" }, ...TEXT_SIZES.map(() => el("span")));
  const smaller = el("button", { type: "button", class: "btn size-step", onclick: () => step(-1) }, icon("minus"), el("span", {}, t("smaller")));
  const bigger = el("button", { type: "button", class: "btn size-step", onclick: () => step(1) }, icon("plus"), el("span", {}, t("bigger")));
  const show = () => {
    const i = textSizeIndex();
    [...bar.children].forEach((n, j) => n.classList.toggle("on", j <= i));
    smaller.setAttribute("aria-disabled", String(i === 0));
    bigger.setAttribute("aria-disabled", String(i === TEXT_SIZES.length - 1));
    return i;
  };
  function step(d) {
    const i = textSizeIndex() + d;
    if (i < 0 || i >= TEXT_SIZES.length) return;
    save(TEXT_SIZES[i][0]);
    applyTextSize();
    show();
    announce(`${t(TEXT_SIZES[i][1])}. ${t("sizeLevel", i + 1, TEXT_SIZES.length)}`);
  }
  show();
  return { bar, buttons: el("div", { class: "size-steps" }, smaller, bigger) };
}

function pref(key) {
  try { return sessionStorage.getItem(key) ?? localStorage.getItem(key); } catch { return null; }
}
// Voice guide: whether Letterpal speaks by itself (the welcome after the language step). On unless
// she turns it off on the language step or in Settings. What she presses (Listen, a language's
// speaker) always plays. Kept like the text size: for this tab until setup knows the phone is hers.
function voiceOn() {
  return pref("lp_voice") !== "off";
}
function setVoice(on) {
  try {
    const store = ownDevice() ? localStorage : sessionStorage;
    (ownDevice() ? sessionStorage : localStorage).removeItem("lp_voice");
    if (on) store.removeItem("lp_voice"); else store.setItem("lp_voice", "off");
  } catch {}
}
function termsAccepted() {
  try { return JSON.parse(pref("lp_terms") || "null")?.v === TERMS_VERSION; } catch { return false; }
}
function setupDone() {
  return termsAccepted() && !!pref("lp_device");
}
// Text is sized in rem (audit M7), so one root size scales every screen; it multiplies the
// browser's own text-size setting rather than replacing it.
function applyTextSize() {
  const s = pref("lp_text");
  document.documentElement.style.fontSize = s && s !== "1" ? `${Math.round(parseFloat(s) * 100)}%` : "";
}

// "Is this your own phone?": an own phone keeps the answers and the household on the device
// (localStorage); a shared one keeps them for this tab only (sessionStorage), so they go when
// it closes. Used by setup step 3 and by Settings' "This phone", which can move either way.
function setDevice(own) {
  try {
    const [from, to] = own ? [sessionStorage, localStorage] : [localStorage, sessionStorage];
    for (const k of ["lp_terms", "lp_text", "lp_voice"]) {
      const v = from.getItem(k);
      if (v != null) to.setItem(k, v);
      from.removeItem(k);
    }
    if (own) {
      localStorage.setItem("lp_device", "own");
      sessionStorage.removeItem("lp_device");
      const r = sessionStorage.getItem(RETURN_KEY);
      if (r) localStorage.setItem(HOME_KEY, r);
      const fams = sessionStorage.getItem(FAMILIES_KEY);
      if (fams) localStorage.setItem(FAMILIES_KEY, fams);
    } else {
      sessionStorage.setItem("lp_device", "shared");
      localStorage.removeItem("lp_device");
      localStorage.removeItem(HOME_KEY);
      localStorage.removeItem(FAMILIES_KEY);
    }
  } catch {}
}

// The two answers as big cards: a phone for "mine", two people for "shared". `current` marks
// the answer already chosen (Settings); without it, "mine" is the filled one (setup).
function phoneChoices(onPick, current = null) {
  const card = (own) => {
    const [title, line] = own ? ["ownPhoneYes", "ownPhoneYesLine"] : ["ownPhoneNo", "ownPhoneNoLine"];
    // Setup: two equal white cards, so neither answer looks chosen already (Yu's pick, 9 Dec).
    // Settings: the current answer is shaded and ticked.
    const on = current !== null && current === own;
    return el("button", {
      type: "button",
      class: `btn setup-choice${on ? " is-on" : ""}`,
      "aria-label": `${t(title)}. ${t(line)}`,
      ...(current === null ? {} : { "aria-pressed": String(on) }),
      onclick: (e) => onPick(own, e.currentTarget),
    }, el("span", { class: "setup-choice-ico" }, icon(own ? "user" : "users")), el("span", { class: "setup-choice-text" },
      el("span", { class: "setup-choice-title" }, t(title)),
      el("span", { class: "setup-choice-line" }, t(line))),
      on ? icon("check", "setup-choice-check") : null);
  };
  return el("div", { class: "setup-choices" }, card(true), card(false));
}

// Settings' "This phone": the setup question again, in a sheet, so a mis-tap can be undone.
// "Family circles": your own circle first, then the circles you help in, each drawn with faces
// (Yu's pick, 9 Dec); the one open ticked, and Join another family circle.
// A helper's family can be removed from the phone (rejoining takes a new code); the senior's
// own letters can't be removed here, since nothing else leads back to them.
function familySwitcher(current) {
  const before = document.activeElement;
  const closeBtn = el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => close() }, icon("x"));
  const list = el("div", { class: "switch-list" });
  const go = (url) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    close(false);
    movePage(0, () => navigate(url));
  };
  // Your circle: you in the middle, the people you let in in a row under your name. A circle you
  // help in: its senior in the middle with your face on her edge, and how many are in it.
  function circleRow(f) {
    const here = f.key === current;
    const label = familyLabel(f);
    const centre = faceAvatar({ name: f.owner ? t("you") : f.name || "?", photo: f.photo }, "is-circle");
    const faces = f.faces || [];
    const face = el("span", { class: "switch-face" }, centre,
      !f.owner && faces[0] ? faceAvatar(faces[0], "is-me") : null);
    const sub = f.owner
      ? (faces.length ? el("span", { class: "switch-faces", "aria-hidden": "true" }, ...faces.map((p) => faceAvatar(p, "is-tiny"))) : null)
      : (f.count ? el("span", { class: "switch-sub" }, t("peopleCount", f.count)) : null);
    return el("div", { class: "switch-row" + (here ? " is-here" : "") },
      el("a", { class: "switch-go", href: familyUrl(f), "aria-current": here ? "page" : null, onclick: go(familyUrl(f)) },
        face,
        el("span", { class: "switch-name" }, el("span", { class: "switch-label" }, label), sub),
        here ? icon("check", "switch-tick") : null),
          !here && !f.owner
            ? el("button", { type: "button", class: "btn switch-remove", "aria-label": t("removeFromPhone", label),
                onclick: () => { forgetFamily(f.key); renderList(); list.querySelector(".switch-go")?.focus(); } }, t("removeMember"))
            : null);
  }
  function renderList() {
    const all = savedFamilies();
    const mine = all.filter((f) => f.owner), theirs = all.filter((f) => !f.owner);
    list.replaceChildren(
      ...(mine.length ? [el("h3", { class: "switch-sec" }, t("myCircle")), ...mine.map(circleRow)] : []),
      ...(theirs.length ? [el("h3", { class: "switch-sec" }, t("circlesIn")), ...theirs.map(circleRow)] : []),
      el("a", { class: "switch-row switch-join", href: "/join", onclick: go("/join") },
        el("span", { class: "switch-plus", "aria-hidden": "true" }, icon("plus")), el("span", { class: "switch-name" }, t("joinAnother"))),
    );
  }
  renderList();
  const sheet = el("section", { class: "helper-sheet switch-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "switch-q" },
    el("div", { class: "family-sheet-head" }, el("h2", { id: "switch-q" }, t("familyCircles")), closeBtn), list);
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  function close(refocus = true) {
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    if (!refocus) return;
    const back = before && before.isConnected ? before : document.querySelector('[data-key="family-switch"]');
    if (back && back.focus) back.focus();
  }
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  (list.querySelector('[aria-current="page"]') || closeBtn).focus();
}

function deviceSheet(onChange) {
  const before = document.activeElement;
  const closeBtn = el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => close() }, icon("x"));
  const sheet = el("section", { class: "helper-sheet device-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "device-q" },
    el("div", { class: "family-sheet-head" }, el("h2", { id: "device-q" }, t("qOwnPhone")), closeBtn),
    phoneChoices((own) => {
      if (own !== ownDevice()) {
        setDevice(own);
        announce(`${t("thisPhone")}: ${t(own ? "phoneMine" : "phoneShared")}`);
        if (onChange) onChange();
      }
      close();
    }, ownDevice()));
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  function close() {
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    const back = before && before.isConnected ? before : document.querySelector('[data-key="device"]');
    if (back && back.focus) back.focus();
  }
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  closeBtn.focus();
}

function finishSetup(own, card = null) {
  setDevice(own);
  try { sessionStorage.removeItem(SETUP_AT_KEY); } catch {}
  history.replaceState(null, "", "/");
  readyPal(own, card);
}

// "Skip setup" on the language page: a sheet with what she'll get (English, normal text, not
// remembered on this phone) above the same terms line as step 1, so skipping still agrees out
// loud. The voice guide keeps whatever the switch on the page says. A stray tap only opens the
// sheet; Settings changes any of it later.
function skipSheet(opener) {
  const closeBtn = el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => close() }, icon("x"));
  const row = (name, text, code) => el("li", { class: "skip-row", ...(code ? { lang: code } : {}) }, icon(name), el("span", {}, text));
  const leave = (url) => ({ ...linkTo(url), onclick: (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    close(false);
    goTo(url);
  } });
  const termsLink = el("a", { class: "setup-terms-link", ...leave("/terms") }, t("termsLink"));
  const privacyLink = el("a", { class: "setup-terms-link", ...leave("/privacy") }, t("privacyLink"));
  const start = el("button", {
    type: "button",
    class: "btn primary dock-main",
    onclick: () => { close(false); skipSetup(); },
  }, t("skipStart"));
  const sheet = el("section", { class: "helper-sheet skip-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "skip-q" },
    el("div", { class: "family-sheet-head" }, el("h2", { id: "skip-q" }, t("skipTitle")), closeBtn),
    el("ul", { class: "skip-rows" },
      row("globe", LANG_FULL.en, "en"),
      row("type", t("sizeNormal")),
      row("smartphone", t("readyForget"))),
    el("p", { class: "setup-fine" }, ...fillIn(t("termsLine"), termsLink, privacyLink)),
    start);
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  function close(refocus = true) {
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    if (refocus && opener && opener.isConnected) opener.focus();
  }
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  start.focus();
}

// The standard settings: English, normal text, the terms agreed (marked as agreed through the skip
// sheet), and this phone treated as shared, so nothing stays after the tab closes.
function skipSetup() {
  lang = "en";
  try {
    localStorage.setItem("lang", "en");
    sessionStorage.setItem(LANG_PICKED_KEY, "1");
    sessionStorage.setItem("lp_text", "1");
    sessionStorage.setItem("lp_terms", JSON.stringify({ v: TERMS_VERSION, at: new Date().toISOString(), via: "skip" }));
  } catch {}
  document.documentElement.lang = "en";
  applyTextSize();
  finishSetup(false);
}

// ---------- Pal packs your choices ----------
// After the last setup answer, Pal pops up and the reader's three choices tick in as chips, then
// fly into Pal's mouth; Pal seals, then glides onto the Scan slot as Home fades in around it.
// It waits for the real work (creating the household, loading Home) and stays at least 1.4 s,
// so it never fakes progress; if the work fails, Pal stops with Try again. About 2.4 s.
// Reduced motion: Pal sealed with the three ticks, then a plain fade. Taps are ignored while it
// plays; focus and the one announcement ("Letterpal is ready") come at the end. Its animations
// have the id "ready-pal", so tests can wait for them.
const READY = { minMs: 1400, ease: "cubic-bezier(.2,.8,.2,1)", spring: "cubic-bezier(.34,1.56,.64,1)" };

// Resolves true once Home has drawn its tab bar, false if the start or Home shows an error.
function homeReady() {
  return new Promise((resolve) => {
    const check = () => {
      if (/[?&]h=/.test(location.search) && app.querySelector(".tab-scan")) return true;
      if (app.querySelector(".error, .viewfinder-badge") && !app.querySelector(".tab-scan")) return false;
      return null;
    };
    const now = check();
    if (now !== null) return resolve(now);
    const watch = new MutationObserver(() => {
      const v = check();
      if (v !== null) { watch.disconnect(); resolve(v); }
    });
    watch.observe(app, { childList: true, subtree: true });
  });
}

async function readyPal(own, card) {
  const reduced = motionReduced();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let anims = [];
  const play = (node, keyframes, opts) => {
    const a = node.animate(keyframes, { id: "ready-pal", fill: "both", ...opts });
    anims.push(a);
    return a.finished.catch(() => {});
  };
  document.querySelector(".welcome")?.click(); // the first-visit intro, if it is somehow still up

  // A checklist on a sheet of letter paper (Yu's pick, 9 Dec): each line waits on the yellow
  // loader, then the highlighter swipes it and an ink tick stamps beside it. The last line,
  // "Opening your letters", ticks only once Home is really drawn underneath.
  const size = TEXT_SIZES.find(([v]) => v === (pref("lp_text") || "1")) || TEXT_SIZES[0];
  const labels = [
    `${t("languageLabel")}: ${LANG_FULL[lang]}`,
    t(size[1]), // "Large text" says it already
    t(own ? "readyRemember" : "readyForget"),
    t("readyOpening"),
  ];
  const lines = labels.map((label) => {
    const mark = el("span", { class: "ready-mark" });
    const band = el("span", { class: "ready-band" });
    const li = el("li", { class: "ready-line" }, mark, el("span", { class: "ready-text" }, band, el("span", {}, label)));
    return { li, mark, band };
  });
  const pal = mascot("wave", "ready-pal");
  const title = el("p", { class: "ready-title" }, t("readyTitle"));
  const list = el("ul", { class: "ready-lines" }, ...lines.map((l) => l.li));
  const sheet = el("div", { class: "ready-sheet", "aria-hidden": "true" }, pal, title, list);
  const done = el("p", { class: "ready-done", "aria-hidden": "true" }, t("readyDone"));
  const retry = el("button", { type: "button", class: "btn primary" }, t("tryAgain"));
  const fail = el("div", { class: "ready-fail", hidden: true }, el("p", { class: "ready-fail-text" }, t("readyFail")), retry);
  const bg = el("div", { class: "ready-bg" });
  const cover = el("div", { class: "ready" }, bg, el("div", { class: "ready-stage" }, sheet, done, fail));

  const tick = (l) => {
    l.li.classList.add("is-done");
    l.mark.replaceChildren(icon("check", "ready-tick"));
    if (reduced) return Promise.resolve();
    play(l.band, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 260, easing: READY.ease });
    return play(l.mark.firstChild, [{ opacity: 0, transform: "scale(1.8) rotate(-12deg)" }, { opacity: 1, transform: "scale(.9)", offset: 0.7 }, { opacity: 1, transform: "none" }],
      { duration: 240, delay: 120, easing: READY.ease });
  };
  const waiting = (l) => { l.li.classList.remove("is-done"); l.mark.replaceChildren(loader()); };

  // A browser Back while it plays drops the cover, so the page under it is usable.
  let gone = false;
  const end = () => {
    gone = true;
    anims.forEach((a) => a.cancel());
    anims = [];
    cover.remove();
    app.inert = false;
    softBusy = false;
    window.removeEventListener("popstate", end);
  };
  window.addEventListener("popstate", end);
  softBusy = true;

  // 1. The tapped card presses in and the question drifts away, like a soft step.
  if (!reduced) {
    if (card) play(card, [{ transform: "none" }, { transform: "scale(.97)" }], { duration: 160, easing: READY.ease });
    await wait(50);
    await Promise.all(softParts().map((n) => play(n,
      [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-12px)" }], { duration: 110, easing: "ease-in" })));
    if (gone) return;
  }

  // The real work starts under the cover: Home is drawn behind it, kept out of reach until the end.
  if (reduced) lines.slice(0, 3).forEach(tick);
  waiting(lines[3]);
  document.body.append(cover);
  app.inert = true;
  const started = performance.now();
  route(); // the start screen clears itself at once, so watching starts on a clean page
  let ok = homeReady();

  if (!reduced) {
    // 2. The sheet rises; 3. the first three lines tick in turn, about half a second each.
    play(sheet, [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: READY.ease });
    for (const l of lines.slice(0, 3)) {
      waiting(l);
      await wait(l === lines[0] ? 380 : 420);
      if (gone) return;
      await tick(l);
      if (gone) return;
    }
    await wait(300);
    if (gone) return;
  }

  // 4. "Opening your letters" waits for Home. Failure: Try again.
  while (!(await ok)) {
    if (gone) return;
    sheet.hidden = true; // the message and Try again take the sheet's place
    fail.hidden = false;
    softBusy = false;
    announce(t("readyFail"));
    retry.focus();
    await new Promise((r) => { retry.onclick = r; });
    if (gone) return;
    fail.hidden = true;
    sheet.hidden = false;
    softBusy = true;
    route();
    ok = homeReady();
  }
  await wait(READY.minMs - (performance.now() - started));
  if (gone) return;
  await tick(lines[3]);
  if (gone) return;

  // 5. Pal pops up over the sheet's top edge and waves; "Letterpal is ready" fades in.
  pal.classList.add("is-up");
  done.classList.add("is-shown");
  if (!reduced) {
    play(done, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 160, easing: READY.ease });
    await play(pal, [{ opacity: 0, transform: "translate(-50%, 36px) scale(.7)" }, { opacity: 1, transform: "translate(-50%, 0) scale(1.06)", offset: 0.7 }, { opacity: 1, transform: "translate(-50%, 0)" }],
      { duration: 380, easing: READY.spring });
    if (gone) return;
    await play(pal, [{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "8deg" }, { rotate: "-6deg" }, { rotate: "0deg" }], { duration: 560, easing: "ease-in-out", fill: "none" });
    if (gone) return;

    // 6. The paper lifts away and Home rises in under it.
    const scroll = app.querySelector(".app-scroll");
    if (scroll) play(scroll, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 60, easing: READY.ease, fill: "backwards" });
    await play(cover, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out" });
  } else {
    await wait(400);
  }
  if (gone) return;
  end();
  const head = app.querySelector("h1") || app.querySelector("h2");
  if (head) {
    if (!head.hasAttribute("tabindex")) head.setAttribute("tabindex", "-1");
    head.focus({ preventScroll: true });
  }
  announce(t("readyDone"));
}

// The soft step between setup stages (and from the last one into the app). The header stays
// still; the old body and dock fade out and drift 12 px against the direction of travel, then
// each part of the new body fades in from 24 px on the travel side, one after another, the dock
// last. Taps are ignored until it settles, so a double tap can't skip a stage; focus moves to
// the new question afterwards. Reduced motion: a plain fade. Every animation has the id
// "soft-step", so tests can wait for them.
const SOFT = { outMs: 110, inMs: 220, staggerMs: 40, fadeMs: 150, ease: "cubic-bezier(.2,.8,.2,1)" };
let softRun = 0;
let softAnims = [];
let softBusy = false;
// While a step moves, taps and Enter / Space do nothing (caught before any button sees them).
for (const type of ["pointerdown", "click", "keydown"]) {
  window.addEventListener(type, (e) => {
    if (!softBusy || (type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
}

function softPlay(node, keyframes, opts) {
  const a = node.animate(keyframes, { id: "soft-step", ...opts });
  softAnims.push(a);
  return a.finished.catch(() => {});
}

// What moves: every child of #app except the header.
const softParts = () => [...app.children].filter((n) => !n.matches(".app-chrome-top"));

// dir: 1 forward, -1 back. put() swaps in the new screen; done() runs once it has settled.
function softStep(dir, put, done = () => {}) {
  softAnims.forEach((a) => a.cancel());
  softAnims = [];
  const run = ++softRun;
  const live = () => run === softRun;
  const reduced = motionReduced();
  const moving = typeof app.animate === "function" && softParts().length > 0;
  if (!moving) { put(); softBusy = false; done(); return; }
  softBusy = true;
  const settle = () => { if (!live()) return; softBusy = false; softAnims = []; done(); };
  const enter = () => {
    if (!live()) return;
    put();
    const body = app.querySelector(".setup-body, .setup-hero");
    // Step 1's welcome moves its own parts ("Welcome" pops, the title rises). A script animation on
    // those parts would win over their CSS ones while it ran, then hand back with a jump (the title
    // showed, then vanished; the word snapped to double size), so that hero only fades in, whole.
    const own = !!(body && body.classList.contains("is-welcome"));
    const items = body ? [...(own ? [] : body.children), ...softParts().filter((n) => !n.contains(body))] : softParts();
    if (reduced) {
      Promise.all(softParts().map((n) => softPlay(n, [{ opacity: 0 }, { opacity: 1 }], { duration: SOFT.fadeMs }))).then(settle);
      return;
    }
    if (own) softPlay(body, [{ opacity: 0 }, { opacity: 1 }], { duration: SOFT.inMs, easing: SOFT.ease, fill: "backwards" });
    Promise.all(items.map((n, i) => softPlay(n,
      [{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: "none" }],
      { duration: SOFT.inMs, delay: (i + (own ? 1 : 0)) * SOFT.staggerMs, easing: SOFT.ease, fill: "backwards" }))).then(settle);
  };
  if (reduced) { enter(); return; }
  Promise.all(softParts().map((n) => softPlay(n,
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-12 * dir}px)` }],
    { duration: SOFT.outMs, easing: "ease-in", fill: "forwards" }))).then(enter);
}

// Shows a setup screen. Between steps 1 to 3 the header is kept and only its Back and dots
// change, so the dots can fill with a transition; to and from the welcome it is swapped whole.
let setupOnScreen = null;
function setupShow(step, parts, title) {
  const top = parts[0];
  const from = app.querySelector(":scope > .setup-screen") ? setupOnScreen : null;
  setupOnScreen = step;
  parts[1].classList.add("setup-screen");
  const token = viewToken;
  const put = () => {
    const oldHead = app.querySelector(":scope > .app-chrome-top .setup-header");
    const newHead = top.querySelector(".setup-header");
    let keep = null;
    if (oldHead && newHead) {
      keep = oldHead.closest(".app-chrome-top");
      oldHead.querySelector(".header-left").replaceWith(newHead.querySelector(".header-left"));
      const oldDots = oldHead.querySelector(".setup-dots");
      const newDots = newHead.querySelector(".setup-dots");
      oldDots.setAttribute("aria-label", newDots.getAttribute("aria-label"));
      [...oldDots.children].forEach((s, i) => { s.className = newDots.children[i].className; });
    }
    [...app.children].forEach((n) => { if (n !== keep) n.remove(); });
    if (keep) app.append(...parts.slice(1)); else app.append(...parts);
  };
  const ready = () => { if (token === viewToken) screenReady(title); };
  if (from == null || from === step) {
    softRun++;
    softAnims.forEach((a) => a.cancel());
    softAnims = [];
    softBusy = false;
    put();
    ready();
    return;
  }
  document.title = title ? `${title} · Letterpal` : DEFAULT_TITLE;
  softStep(step > from ? 1 : -1, () => { if (token === viewToken) put(); }, ready);
}

// Setup: the welcome (pick a language) at "/", then /?setup=1 agree, 2 text size, 3 own phone.
// Each step needs the one before it: a language first, so the terms are agreed in a language the
// reader picked, then the terms. Back to the welcome is marked { setup: 0 } in history, so it
// shows the welcome; a fresh visit to "/" picks up where this tab left off (appEntry).
const LANG_PICKED_KEY = "lp_lang_picked";
let welcomeNext = false; // a language was just picked: step 1 opens with the welcome
function langPicked() {
  try { return sessionStorage.getItem(LANG_PICKED_KEY) === "1"; } catch { return false; }
}
function savedSetupStep() {
  try {
    const at = sessionStorage.getItem(SETUP_AT_KEY) || "";
    return Number(new URLSearchParams(at.split("?")[1] || "").get("setup")) || 0;
  } catch { return 0; }
}

function setupView(step) {
  runCleanup();
  app.classList.remove("is-home", "is-wide");
  step = Math.min(Math.max(step, 0), 3);
  if (step >= 1 && !langPicked()) step = 0;
  if (step >= 2 && !termsAccepted()) step = 1;
  const url = step ? `/?setup=${step}` : "/";
  if (location.pathname + location.search !== url || !step) history.replaceState(step ? null : { setup: 0 }, "", url);
  document.documentElement.lang = lang;
  try { sessionStorage.setItem(SETUP_AT_KEY, url); } catch {}
  const go = (n) => {
    history.pushState({ setup: n }, "", n ? `/?setup=${n}` : "/");
    route();
  };

  // The welcome: Pal waves, and "Welcome" in each language is the way in. One tap picks the
  // language and moves on; the speaker beside each says the welcome in that language
  // (LANG_CLIPS, recorded by scripts/setup_voice.py), for readers who find text hard.
  if (!step) {
    const guess = storedLang();
    const choose = (code) => {
      lang = code;
      try {
        localStorage.setItem("lang", code);
        sessionStorage.setItem(LANG_PICKED_KEY, "1");
      } catch {}
      welcomeNext = true;
      go(1);
    };
    const voice = new Audio();
    voice.preload = "none";
    let playing = null;
    const showIdle = (b, name = "volume") => {
      b.setAttribute("aria-pressed", "false");
      b.replaceChildren(icon(name));
    };
    const stopVoice = () => {
      voice.pause();
      if (playing) showIdle(playing);
      playing = null;
    };
    voice.addEventListener("ended", stopVoice);
    voice.addEventListener("error", () => {
      if (playing) showIdle(playing, "volumeX");
      playing = null;
    });
    activeCleanup = stopVoice;
    const listen = (code, b) => {
      const was = playing;
      stopVoice();
      if (was === b) return;
      try { Player.stopCurrent(); } catch {}
      playing = b;
      b.setAttribute("aria-pressed", "true");
      b.replaceChildren(icon("stop"));
      voice.src = `/setup/lang-${code}.mp3`;
      voice.currentTime = 0;
      voice.play().catch(() => {
        if (playing === b) showIdle(b, "volumeX");
        if (playing === b) playing = null;
      });
    };
    const order = [guess, ...LANGS.map(([c]) => c).filter((c) => c !== guess)];
    const rows = el("div", { class: "setup-langs" }, ...order.map((c) => {
      const say = el("button", {
        type: "button",
        class: "btn setup-listen",
        lang: c,
        "aria-label": `${(T[c] || T.en).listen}: ${LANG_FULL[c]}`,
        "aria-pressed": "false",
        onclick: () => listen(c, say),
      }, icon("volume"));
      return el("div", { class: "setup-lang-row" },
        el("button", {
          type: "button",
          class: `btn setup-lang${c === guess ? " primary" : ""}`,
          lang: c,
          "aria-label": `${GREETINGS[c]}, ${LANG_FULL[c]}`,
          onclick: () => { stopVoice(); choose(c); },
        }, el("span", { class: "setup-lang-text" },
          el("span", { class: "setup-lang-greet" }, GREETINGS[c]),
          el("span", { class: "setup-lang-name" }, LANG_FULL[c])), icon("arrowRight")),
        say);
    }));
    const top = el("header", { class: "app-chrome-top" },
      headerRow(el("div", { class: "header-left" }, brand(false)), null, guideButton()));
    const scroll = el("div", { class: "app-scroll is-fit" },
      el("div", { class: "setup-body setup-step-0" },
        el("h1", { class: "sr-only" }, t("qLanguage")),
        mascot("point", "setup-mascot"),
        rows,
        voiceSwitch(),
        // Family joining someone's letters: they type the senior's code instead of setting up.
        // Skip setup: a sheet with the standard settings and the terms (skipSheet).
        el("div", { class: "setup-extra" },
          el("a", { class: "btn ghost join-entry", ...linkTo("/join") }, icon("users"), el("span", {}, t("joinWithCode"))),
          el("button", { type: "button", class: "btn ghost skip-entry", "aria-haspopup": "dialog", onclick: (e) => { stopVoice(); skipSheet(e.currentTarget); } },
            t("skipSetup")))));
    setupShow(0, [top, scroll], null);
    return;
  }

  // Below the languages, before anything can speak by itself: the voice guide, on or off.
  // In the phone's own language, since none is picked yet; the speaker and the knob say the rest.
  function voiceSwitch() {
    const knob = el("span", { class: "switch" + (voiceOn() ? " is-on" : ""), "aria-hidden": "true" });
    const ico = el("span", { class: "setup-voice-icon" }, icon(voiceOn() ? "volume" : "volumeX"));
    const b = el("button", {
      type: "button", class: "btn setup-voice", role: "switch", "aria-checked": String(voiceOn()),
      onclick: () => {
        const on = !voiceOn();
        setVoice(on);
        b.setAttribute("aria-checked", String(on));
        knob.classList.toggle("is-on", on);
        ico.replaceChildren(icon(on ? "volume" : "volumeX"));
      },
    }, ico, el("span", { class: "setup-voice-label" }, t("voiceGuide")), knob);
    return b;
  }

  const back = el("button", {
    type: "button",
    class: "header-back",
    "aria-label": t("setupBack"),
    onclick: () => {
      if (history.state && history.state.setup === step) return history.back();
      history.replaceState(step > 1 ? null : { setup: 0 }, "", step > 1 ? `/?setup=${step - 1}` : "/");
      route();
    },
  }, icon("chevronLeft"), el("span", {}, t("setupBack")));
  const dots = el("div", { class: "setup-dots", role: "img", "aria-label": t("stepOf", step, 3) },
    ...[1, 2, 3].map((n) => el("span", { class: n <= step ? "on" : null })));
  const top = el("header", { class: "app-chrome-top" },
    el("div", { class: "app-header setup-header" },
      el("div", { class: "header-left" }, back), dots, el("div", { class: "header-end" }, guideButton())));

  // The terms, now in the reader's language. Pal waves, and on "Agree and continue" is sealed
  // into a letter.
  if (step === 1) {
    const pal = el("div", { class: "mascot setup-mascot seal-pal" });
    pal.innerHTML = SEAL_PAL;
    // Just after the language pick: "Welcome" in her language pops in big while Pal hops, and her
    // language's recorded welcome plays if the voice guide is on (the tap that picked the language
    // lets it start). Then the word settles above the title and the title rises in. Agree works
    // throughout. Coming back from step 2 shows the page as it was.
    const welcome = welcomeNext;
    welcomeNext = false;
    const greet = welcome ? el("p", { class: "setup-greet", lang }, GREETINGS[lang] || GREETINGS.en) : null;
    const hero = el("div", { class: "idle-hero setup-hero" + (welcome && !motionReduced() ? " is-welcome" : "") },
      pal, greet, el("h1", {}, t("startTitle")));
    let hello = null;
    if (welcome && voiceOn()) {
      hello = new Audio(`/setup/hello-${lang}.mp3`);
      hello.play().catch(() => {});
      activeCleanup = () => hello.pause();
    }
    const scroll = el("div", { class: "app-scroll is-fit" }, hero);
    // Agreeing saves at once, then Pal is sealed into a letter for 1.9 s before the text size step,
    // so the tap visibly lands. The button and the terms line fade away first, so the letter is
    // the one thing that moves.
    const myToken = viewToken;
    let sealing = false;
    const agree = el("button", {
      type: "button",
      class: "btn primary dock-main",
      onclick: () => {
        if (sealing) return;
        sealing = true;
        if (hello) hello.pause();
        try { sessionStorage.setItem("lp_terms", JSON.stringify({ v: TERMS_VERSION, at: new Date().toISOString() })); } catch {}
        const reduced = motionReduced();
        setBusy(agree, true);
        announce(t("agreed"));
        bottom.classList.add("is-leaving");
        bottom.inert = true; // nothing to tap once it has faded
        hero.classList.add(reduced ? "is-sealed" : "is-sealing");
        const later = (ms, fn) => setTimeout(() => { if (myToken === viewToken) fn(); }, ms);
        later(reduced ? 400 : SEAL_MS, () => go(2));
      },
    }, t("agreeContinue"));
    const termsLink = el("a", { class: "setup-terms-link", ...linkTo("/terms") }, t("termsLink"));
    const privacyLink = el("a", { class: "setup-terms-link", ...linkTo("/privacy") }, t("privacyLink"));
    const bottom = el("div", { class: "app-chrome-bottom no-tabs" },
      el("div", { class: "app-dock setup-dock" }, agree, el("p", { class: "setup-fine" }, ...fillIn(t("termsLine"), termsLink, privacyLink))));
    setupShow(1, [top, scroll, bottom], t("startTitle"));
    return;
  }

  const question = (key) => el("h1", { class: "setup-q" }, t(key));
  let body;
  let dock;
  if (step === 2) {
    // A card like a real explanation fills the space and grows with the whole page as the
    // reader taps Bigger. A first visit starts one step up (130%): most readers are older.
    if (pref("lp_text") == null) {
      try { sessionStorage.setItem("lp_text", TEXT_SIZES[1][0]); } catch {}
      applyTextSize();
    }
    const size = sizeStepper((v) => { try { sessionStorage.setItem("lp_text", v); } catch {} });
    body = [question("qTextSize"),
      el("div", { class: "setup-sample" },
        el("p", { class: "setup-sample-from" }, "HDB"),
        el("p", { class: "setup-sample-title" }, t("textSample")),
        el("p", { class: "setup-sample-body" }, t("textSampleBody")))];
    dock = [size.bar, size.buttons,
      el("button", { type: "button", class: "btn primary dock-main", onclick: () => go(3) }, t("setupNext"), icon("arrowRight"))];
  } else {
    // Two big cards, like the language rows: each says what happens to the letters, and one tap
    // finishes setup. The button's name reads both lines.
    // Pal fills the empty top; at the two largest text sizes the cards need the room instead.
    const roomy = parseFloat(pref("lp_text") || "1") < 1.6;
    body = [roomy ? mascot("wave", "setup-mascot") : null, question("qOwnPhone"), phoneChoices(finishSetup)].filter(Boolean);
    dock = [];
  }

  setupShow(step, [top,
    el("div", { class: "app-scroll is-fit" }, el("div", { class: `setup-body setup-step-${step}` }, ...body)),
    ...(dock.length ? [el("div", { class: "app-chrome-bottom no-tabs" }, el("div", { class: "app-dock setup-dock" }, ...dock))] : [])],
    t(step === 2 ? "qTextSize" : "qOwnPhone"));
}

// ---------- terms and privacy ----------
// Two legal pages, /terms and /privacy. Each opens with four key points in the reader's language,
// then the full text in English, which is the version that applies. The text matches what the
// code does today (docs/decision-log.md, 6 Dec): change both together. Written without a
// lawyer's review; see the log for the points a lawyer should check before launch.
const LEGAL_OPERATOR = "Yu ZhiHao";
const LEGAL_EMAIL = "yuzhihao1212@hotmail.com";
const mail = `[${LEGAL_EMAIL}](mailto:${LEGAL_EMAIL})`;

// Each section: [id, heading, ...blocks]. A block is a paragraph, or an array for a bullet list.
// [text](url) in a block becomes a link.
const LEGAL = {
  terms: {
    title: "termsTitle",
    heading: "Terms of use",
    meta: "Version 1.0 · Effective 6 December 2026",
    other: ["/privacy", "privacyTitle"],
    keyPoints: [["alert", "kpAi"], ["shield", "kpScam"], ["users", "kpAge"], ["info", "kpFree"]],
    sections: [
      ["about", "About these terms",
        `These terms are an agreement between you and ${LEGAL_OPERATOR}, a student in Singapore who runs Letterpal ("we", "us"). They cover your use of Letterpal on any device.`,
        "By tapping Agree and continue, or by using Letterpal, you accept these terms and our [Privacy notice](/privacy), which explains how we handle your personal data. If you don't agree, please don't use Letterpal."],
      ["who", "Who can use Letterpal",
        "You must be 18 or over to use Letterpal. The AI service Letterpal relies on doesn't allow use by anyone under 18.",
        "If you help someone else with their letters, for example as a helper in their family circle, you confirm they've agreed to you seeing them."],
      ["service", "What Letterpal does",
        "Letterpal reads a photo of a letter, bill or message and explains it in plain words, in English, Chinese, Malay or Tamil. It can list the things to do, answer your questions about the letter, read explanations aloud, and let the people you add to your family circle see your letters.",
        "Letterpal is free. It's an independent student project. It isn't a government service, and it has no link to any bank, agency, company or other sender whose letter it explains."],
      ["ai", "AI explanations and your decisions",
        "Letterpal uses artificial intelligence (Google's Gemini) to read and explain letters. AI can misread a photo, miss something, or explain it wrongly. Letterpal checks amounts and dates against the letter, but it can't catch every mistake.",
        "Letterpal's explanations are general information only. They're not legal, financial, medical, tax or other professional advice, and they don't replace the letter itself.",
        "Before you pay, sign, reply or miss a deadline, check the original letter. If you're unsure, contact the sender through a phone number or website you already trust, or ask a qualified professional. You're responsible for the decisions you make."],
      ["scams", "Scam warnings",
        "Letterpal may warn you that a message looks like a scam. These warnings are a help, not a guarantee: Letterpal can miss a scam, and it can flag a real letter by mistake.",
        "If you think a message is a scam, don't tap its links, call its numbers or pay. Call the ScamShield Helpline at [1799](tel:1799). If you're in danger, call the police at [999](tel:999)."],
      ["content", "Your letters and questions",
        "You keep all rights in the photos you take and the questions you ask. You allow us to use them only to run Letterpal for you, as described in the Privacy notice, including sending them to Google to be read.",
        "Only photograph letters that are yours, or that you have permission to handle. Letters often name other people; don't use Letterpal to collect information about them."],
      ["use", "Using Letterpal fairly",
        "When you use Letterpal, you agree not to:",
        ["upload content you have no right to share, or that's unlawful",
          "use Letterpal to deceive, harass or harm anyone, or to commit fraud",
          "open a family circle link that wasn't shared with you, or try to guess one",
          "try to break, overload, copy or reverse-engineer Letterpal, or reach it with bots or scrapers",
          "use Letterpal to make decisions about other people, such as their credit, housing or jobs"]],
      ["links", "Family circle links",
        "Each family circle has a private link. Anyone who has it can see the letters, explanations and to-dos in it, and the family circle's own link can also add or remove helpers and delete everything. Keep your links as safe as a house key.",
        "You choose who to share them with. You can remove a helper at any time from your family circle. If your own link reaches the wrong person, delete all family circle data and start again."],
      ["availability", "Changes to Letterpal",
        "We offer Letterpal free and as it is. We may change, pause or stop it, in whole or in part, at any time. We don't promise it will always be available, fast or free of errors.",
        "Letterpal isn't a place to keep records. Keep your original letters."],
      ["liability", "Our responsibility to you",
        "As far as Singapore law allows, we're not responsible for loss that comes from relying on an explanation, warning or reminder from Letterpal, such as a missed payment, a late fee or a reply sent to a scammer. We're also not responsible for indirect loss, or for loss caused by things outside our control.",
        "Because Letterpal is free, our total responsibility to you for any claim about Letterpal is limited to S$50.",
        "Nothing in these terms limits our responsibility for death or personal injury caused by our negligence, for fraud, or for anything else the law doesn't allow us to limit."],
      ["suspend", "Suspending access",
        "We may suspend or delete a family circle that breaks these terms, puts other people at risk, or that we're required to remove by law. Where we can, we'll tell you first."],
      ["ending", "Ending your use",
        "You can stop using Letterpal at any time. To remove your data, use \"Delete all family circle data\" on your Family circle page, or email us."],
      ["changes", "Changes to these terms",
        "We may update these terms, for example when Letterpal changes or the law does. The version and date at the top will change, and Letterpal will ask you to agree again before you carry on."],
      ["language", "Language",
        "The key points at the top of this page are offered in English, Chinese, Malay and Tamil. The full terms are in English. If a translation differs from the English, the English version applies."],
      ["law", "General",
        "These terms are governed by the laws of Singapore, and the courts of Singapore can hear any dispute about them.",
        "Only you and we can enforce these terms; under the Contracts (Rights of Third Parties) Act 2001, no one else can.",
        "If a court finds part of these terms can't be enforced, the rest still applies. If we don't enforce a term straight away, we can still enforce it later.",
        "These terms and the Privacy notice are the whole agreement between you and us about Letterpal."],
      ["contact", "Contact us",
        `Questions about these terms? Email ${mail}.`],
    ],
  },
  privacy: {
    title: "privacyTitle",
    heading: "Privacy notice",
    meta: "Version 1.3 · Effective 9 December 2026", // 1.1: photos of people on the family list. 1.2: names Cloud Vision. 1.3: your own photo
    other: ["/terms", "termsTitle"],
    keyPoints: [["camera", "kpPhoto"], ["doc", "kpKeep"], ["users", "kpLink"], ["trash", "kpDelete"]],
    sections: [
      ["who", "Who we are",
        `Letterpal is run by ${LEGAL_OPERATOR}, a student in Singapore ("we", "us"). We're responsible for the personal data Letterpal handles under Singapore's Personal Data Protection Act 2012 (PDPA).`,
        `Our Data Protection Officer is ${LEGAL_OPERATOR}. You can reach them at ${mail}.`,
        "This notice explains what we collect, why, who we share it with, how long we keep it and what you can ask us to do. It goes with our [Terms of use](/terms)."],
      ["collect", "What we collect",
        "Letterpal asks for no name, phone number, NRIC or bank details to start. It handles only what you give it:",
        ["Photos of letters. Sent to Google to be read: Gemini reads the letter, and Cloud Vision reads the printed words a second time so we can check Gemini's answer. We don't store them.",
          "What's read from the letter: such as the sender, the type of letter, amounts, dates and reference numbers. Before we store it, we partly hide NRIC and FIN numbers and long account or card numbers. We also keep the plain-words explanation and your to-do list.",
          "Your questions and our answers. Typed questions are stored with their answers. A spoken question is sent to Gemini to be understood, then the recording is thrown away; we don't keep it.",
          "Family circle details: the names you give for yourself and your helpers, and when each helper's link was made and last opened.",
          "Your own photo and photos of people in your family circle, if you or they add one. Each is a small square picture shown beside the person's name. Before we store it, we remove the hidden details a photo file can carry, such as where and when it was taken. These photos are never sent to Gemini. Only add a photo of someone else if they agree.",
          "Technical data: our hosting provider records standard request logs, such as IP address, time and the page asked for, to keep the service secure and working. Our own logs record steps and timings, not what's in your letters."],
        "Letters often contain other people's details, such as the sender's name. We handle them only to explain the letter to you, in the same way as your own."],
      ["device", "What stays on your phone",
        "Letterpal saves a few settings in your browser's storage: your language, text size, whether this is your own phone, when you agreed to these terms, on your own phone the link to your letters, and on a helper's phone whether they closed the request to add their photo. We don't use cookies, analytics, advertising or tracking of any kind.",
        "If you said the phone is shared, these are cleared when you close the tab."],
      ["why", "Why we use it",
        "We use your personal data only to:",
        ["read and explain your letters, and list what to do",
          "answer your questions and read answers aloud",
          "show your letters to your family circle: the people you share your link with",
          "show each person's name and photo in the family circle, so you can tell people apart",
          "keep Letterpal secure, stop misuse and fix faults",
          "meet our duties under the law"],
        "We don't sell your data, use it for advertising, or use it to train AI models."],
      ["consent", "Your consent",
        "By agreeing to the Terms of use, you consent to us collecting, using and sharing your personal data as this notice describes. You can withdraw consent at any time by deleting your family circle data or emailing us. Letterpal can't explain your letters without it, so withdrawing means you won't be able to keep using it."],
      ["share", "Who we share it with",
        "We share your personal data only with:",
        ["Google, which reads photos of letters and voice questions and writes explanations through the Gemini API, and reads the words on each photo a second time through Cloud Vision. We use Google's paid services. Google says it doesn't use what we send to either one to improve its products. Gemini keeps it only for a limited time to detect abuse and meet legal duties. Cloud Vision reads each photo in memory and doesn't keep it.",
          "Google Cloud, which hosts Letterpal and its database.",
          "People who have your family circle link, who can see your letters, explanations and to-dos, the names and photos in your family circle, and your own photo if you add one.",
          "Authorities, when the law requires us to."],
        "No one else receives it."],
      ["overseas", "Data outside Singapore",
        "Letterpal and its database run on Google Cloud in Singapore. To read your letters, Gemini and Cloud Vision may process them in other countries where Google has facilities. Google's terms with us limit how it may use this data: under our paid service, only to provide the service, detect abuse and meet legal duties. By using Letterpal, you consent to this transfer."],
      ["keep", "How long we keep it",
        ["Photos of letters and voice recordings: not kept. They're dropped as soon as they've been read.",
          "Letters, explanations, to-dos, questions and family circle details (with any photos of people): until 24 hours after you tap \"Delete all family circle data\" (you can undo it until then; if no one opens the link again, removal can take up to a day longer), or deleted automatically 90 days after anyone last used your family circle.",
          "Request logs: for a limited period set by our hosting provider, then deleted."],
        "We don't keep personal data once we no longer need it for these purposes or by law."],
      ["protect", "How we protect it",
        "Everything travels over encrypted connections. Each family circle and helper link is a long random code that can't practically be guessed. Only our server can reach the database, and long numbers are partly hidden before they're stored. No system is perfectly secure, so keep your links private."],
      ["rights", "Your rights",
        "You can ask us to:",
        ["tell you what personal data we hold about you and how we've used it in the past year",
          "correct personal data that's wrong",
          "delete your data, or stop using it"],
        `Most of what we hold, you can already see in Letterpal, and you can delete it all yourself. A photo of a person can be removed at any time: the family circle's own link can remove anyone's (its own from Settings), and a helper can remove their own. For anything else, email ${mail}. We may ask you to show you hold the family circle's link. We'll reply within 30 days, or tell you if we need longer and why.`],
      ["breach", "If something goes wrong",
        "If a data breach could cause you significant harm, we'll tell you and the Personal Data Protection Commission as the PDPA requires."],
      ["age", "Age",
        "Letterpal is for people aged 18 and over. If we learn that someone under 18 has used it, we'll delete their data."],
      ["changes", "Changes to this notice",
        "We'll update this notice when Letterpal or the law changes. The version and date at the top will change. If we make a significant change to how we use your data, Letterpal will ask you to agree again."],
      ["contact", "Questions and complaints",
        `Email our Data Protection Officer at ${mail}. If you're not happy with our reply, you can contact the Personal Data Protection Commission at [pdpc.gov.sg](https://www.pdpc.gov.sg).`],
    ],
  },
};

// "Text with [a link](url)" → text and <a> nodes. In-app paths move without reloading.
function richText(str) {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push(str.slice(last, m.index));
    const [, text, url] = m;
    out.push(el("a", url.startsWith("/") ? linkTo(url) : { href: url, ...(url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {}) }, text));
    last = re.lastIndex;
  }
  if (last < str.length) out.push(str.slice(last));
  return out;
}

function legalView(kind) {
  runCleanup();
  document.documentElement.lang = lang;
  app.classList.remove("is-home", "is-wide");
  const doc = LEGAL[kind];
  const back = el("button", {
    type: "button",
    class: "header-back terms-back",
    onclick: () => (history.state && history.state.app ? history.back() : navigate("/")),
  }, icon("chevronLeft"), el("span", {}, t("setupBack")));
  const top = el("header", { class: "app-chrome-top" }, headerRow(el("div", { class: "header-left" }, back), null));
  const scroll = el("div", { class: "app-scroll" });

  // The key points, in the reader's language.
  const points = el("section", { class: "legal-points", "aria-labelledby": "legal-points-h" },
    el("h2", { id: "legal-points-h", class: "legal-points-h" }, t("legalKeyPoints")),
    el("ul", {}, ...doc.keyPoints.map(([ic, key]) => el("li", {}, el("span", { class: "legal-point-icon" }, icon(ic)), el("span", {}, t(key))))),
    lang === "en" ? null : el("p", { class: "legal-en-note" }, t("legalFullInEnglish")),
  );

  // Contents: each number jumps to its section inside the scrolling pane.
  const jump = (id) => (e) => {
    e.preventDefault();
    const target = scroll.querySelector(`#${kind}-${id}`);
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    target.querySelector("h2").focus({ preventScroll: true });
  };
  const contents = el("nav", { class: "legal-contents", "aria-label": "Contents" },
    el("ol", {}, ...doc.sections.map(([id, h], i) =>
      el("li", {}, el("a", { href: `#${kind}-${id}`, onclick: jump(id) }, `${i + 1}. ${h}`)))));

  const body = doc.sections.map(([id, h, ...blocks], i) =>
    el("section", { id: `${kind}-${id}`, class: "legal-section" },
      el("h2", { tabindex: "-1" }, `${i + 1}. ${h}`),
      ...blocks.map((b) => Array.isArray(b)
        ? el("ul", {}, ...b.map((item) => el("li", {}, ...richText(item))))
        : el("p", {}, ...richText(b)))));

  const [otherPath, otherTitle] = doc.other;
  scroll.append(el("article", { class: "terms legal" },
    el("header", { class: "legal-head" },
      el("h1", {}, t(doc.title)),
      el("p", { class: "legal-meta", lang: "en" }, doc.meta)),
    points,
    el("div", { class: "legal-full", lang: "en" },
      lang === "en" ? null : el("h2", { class: "legal-full-h" }, doc.heading),
      contents, ...body),
    el("a", { class: "legal-other", ...linkTo(otherPath) }, el("span", {}, t(otherTitle)), icon("chevronRight")),
  ));
  app.replaceChildren(top, scroll);
  screenReady(t(doc.title));
}

// ---------- start ----------
// "Read a letter" goes straight to the Scan screen: the household starts with no helper, and
// the helper's name is asked the first time the senior shares (see shareFamily).
async function startView() {
  runCleanup();
  document.documentElement.lang = lang;
  app.replaceChildren();
  try {
    const { id } = await api("/api/households", { method: "POST" });
    history.replaceState(null, "", `/?h=${encodeURIComponent(id)}`);
    route();
  } catch (ex) {
    app.replaceChildren(el("div", { class: "app-scroll is-fit" },
      el("div", { class: "idle-hero stack-md" },
        el("p", { class: "error", role: "alert" }, ex.message),
        el("button", { type: "button", class: "btn primary", onclick: () => startView() }, t("tryAgain")),
      )));
  }
}

function lostView(hid = null) {
  runCleanup();
  rememberReturn(null);
  if (hid) forgetFamily(hid);
  const other = savedFamilies()[0]; // another family on this phone to go back to, if any
  document.documentElement.lang = lang;

  const topChrome = el("header", { class: "app-chrome-top" },
    headerRow(el("div", { class: "header-left" }, brand(true, null, true)), null),
  );

  const scroll = el("div", { class: "app-scroll is-fit" },
    el("div", { class: "idle-hero" },
      el("div", { class: "viewfinder-badge" }, icon("alert")),
      el("h1", {}, t("lostTitle")),
      el("p", { class: "idle-desc" }, t("lostWhy"), el("br"), t("lostAsk")),
    ),
  );

  const bottomChrome = el("div", { class: "app-chrome-bottom no-tabs" },
    // A helper whose link stopped most likely needs a new code; their other letters stay a tap away.
    el("div", { class: "app-dock is-stacked" },
      el("a", { class: "btn primary dock-main", ...linkTo("/join") }, icon("users"), el("span", {}, t("joinWithCode"))),
      other
        ? el("a", { class: "btn", ...linkTo(familyUrl(other)) }, familyLabel(other))
        : el("a", { class: "btn", ...linkTo("/") }, t("startAgain")),
    ),
  );

  app.replaceChildren(topChrome, scroll, bottomChrome);
  screenReady(t("lostTitle"));
}

// 404: the link leads nowhere. 410: the senior's own link after "Delete all", still inside the undo.
const gone = (e) => e.status === 404 || e.status === 410;
function goneView(hid, e) {
  return e.status === 410 && e.info && e.info.undo_until ? deletedView(hid, e.info.undo_until, false) : lostView(hid);
}

// After "Delete all": every helper's link has stopped, but the senior can undo it until a set
// time a day later. The time is shown, never a countdown (WCAG 2.2.1). The device keeps this
// link, so opening Letterpal again before then comes back here with Undo.
function deletedView(hid, until, justNow) {
  runCleanup();
  document.documentElement.lang = lang;
  const end = new Date(until);
  const time = end.toLocaleTimeString(LOCALES[lang] || "en-SG", { hour: "numeric", minute: "2-digit" });
  const today = end.toDateString() === new Date().toDateString();
  const title = t(justNow ? "deletedTitle" : "deletedEarlier");

  const err = el("p", { class: "error", role: "alert" });
  const undoBtn = el("button", {
    type: "button",
    class: "btn dock-main",
    onclick: async () => {
      setBusy(undoBtn, true);
      try {
        await api(`/api/households/${encodeURIComponent(hid)}/restore`, { method: "POST" });
        route(); // back to the same page, now whole again
      } catch (e) {
        setBusy(undoBtn, false);
        if (e.status === 404) return lostView(hid); // the undo had just ended
        err.textContent = e.message;
      }
    },
  }, icon("rotateCcw"), el("span", {}, t("undo")));

  const topChrome = el("header", { class: "app-chrome-top" },
    headerRow(el("div", { class: "header-left" }, brand(true, null, true)), null),
  );
  const scroll = el("div", { class: "app-scroll is-fit" },
    el("div", { class: "idle-hero" },
      el("div", { class: "viewfinder-badge" + (justNow ? " is-done" : "") }, icon(justNow ? "check" : "trash")),
      el("h1", {}, title),
      el("p", { class: "idle-desc" }, t("undoUntil", time, today)),
      err,
    ),
  );
  const bottomChrome = el("div", { class: "app-chrome-bottom no-tabs" },
    el("div", { class: "app-dock is-stacked" },
      undoBtn,
      // Start again forgets this link on the device; the undo still works from the link itself.
      el("a", { class: "btn primary dock-main", ...linkTo("/"), onclick: (e) => { rememberReturn(null); forgetFamily(hid); linkTo("/").onclick(e); } }, t("startAgain")),
    ),
  );
  app.replaceChildren(topChrome, scroll, bottomChrome);
  screenReady(title);
}

// The photo the senior took, full screen, so they can check the original against what Letterpal
// says. The photo is only a link inside this page (it is never saved), so it opens only while the
// result is on screen. A tap zooms in where it lands and a second tap zooms back out; X, Escape
// and the phone's Back button close it. It takes a history step so Back closes the photo rather
// than leaving the result.
let closePhotoViewer = null;
// `marks` are fact boxes ([ymin, xmin, ymax, xmax], 0-1000) whose lines get a highlighter band
// across the photo. The band spans the line because Gemini's boxes get the line right but can sit
// a few characters left or right; the senior finds the number inside it.
function openPhoto(url, marks = []) {
  if (!url || closePhotoViewer) return;
  const before = document.activeElement;
  const img = el("img", { class: "photo-viewer-img", src: url, alt: t("yourPhoto") });
  const bands = marks.map(([y0, , y1]) => {
    const band = el("span", { class: "photo-viewer-band", "aria-hidden": "true" });
    band.style.setProperty("--mid", `${((y0 + y1) / 20).toFixed(2)}%`);
    band.style.setProperty("--tall", `${((y1 - y0) / 10).toFixed(2)}%`);
    return band;
  });
  const sheet = el("span", { class: "photo-viewer-sheet" }, img, bands);
  const zoom = el("button", { type: "button", class: "photo-viewer-zoom", "aria-label": t("zoomIn") }, sheet);
  const scroller = el("div", { class: "photo-viewer-scroll" }, zoom);
  const closeBtn = el("button", { type: "button", class: "photo-viewer-close", "aria-label": t("close") }, icon("x"));
  const viewer = el("div", { class: "photo-viewer", role: "dialog", "aria-modal": "true", "aria-label": t("yourPhoto") }, scroller, closeBtn);

  zoom.addEventListener("click", (e) => {
    const zoomed = !viewer.classList.contains("is-zoomed");
    const box = img.getBoundingClientRect();
    // Where the tap landed on the photo (0–1), kept under the finger after the zoom.
    const fx = box.width ? Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) : 0.5;
    const fy = box.height ? Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)) : 0.5;
    viewer.classList.toggle("is-zoomed", zoomed);
    zoom.setAttribute("aria-label", zoomed ? t("zoomOut") : t("zoomIn"));
    if (zoomed && e.detail) {
      const big = img.getBoundingClientRect();
      scroller.scrollLeft = fx * big.width - (e.clientX - scroller.getBoundingClientRect().left);
      scroller.scrollTop = fy * big.height - (e.clientY - scroller.getBoundingClientRect().top);
    }
  });
  // A tap on the dark space around the photo closes it, as on a phone's own photo viewer.
  scroller.addEventListener("click", (e) => { if (e.target === scroller) leave(); });
  closeBtn.addEventListener("click", () => leave());
  const onKey = (e) => { if (e.key === "Escape") leave(); };

  // X and Escape go back one step; the popstate handler then takes the viewer down.
  function leave() { history.back(); }
  closePhotoViewer = () => {
    closePhotoViewer = null;
    document.removeEventListener("keydown", onKey);
    viewer.remove();
    app.inert = false;
    if (before && before.isConnected && before.focus) before.focus();
  };
  history.pushState(history.state, "");
  document.addEventListener("keydown", onKey);
  document.body.append(viewer);
  app.inert = true;
  closeBtn.focus();
}

// The holder for the photo: a button that opens it full screen, with a corner mark saying so.
function photoOpener(url, cls) {
  const img = el("img", { src: url, alt: "" });
  const btn = el("button", { type: "button", class: cls, "aria-label": t("seePhoto"), onclick: () => openPhoto(url) },
    img, el("span", { class: "photo-open-mark", "aria-hidden": "true" }, icon("maximize")));
  img.addEventListener("error", () => (btn.closest("figure") || btn).remove());
  return btn;
}

// ---------- family members ----------
// Each helper has their own link (a member code), so the senior can take one person's access
// away without touching anyone else's. Only the senior's own link (the owner) adds or removes.
// `caregiver_name` is the single name from before members. That helper was sent the senior's own
// link, so they stay on the list (they can't be removed on their own) and nobody is sent it again.
const isOwner = (household) => household.role !== "member";
// Everyone on the list: the members, and first the one name from before members, if any.
const familyPeople = (household) => {
  const members = household.members || [];
  const old = household.caregiver_name;
  return old && !members.some((m) => m.name === old) ? [{ name: old }, ...members] : members;
};
const familyNames = (household) => familyPeople(household).map((p) => p.name);
// Each person keeps one face colour everywhere (the faces row and the list), picked from their name.
const tintOf = (name) => `tint-${[...String(name || "")].reduce((n, c) => n + c.codePointAt(0), 0) % 4}`;
// A person's face: their photo, or their initial on their colour.
function faceAvatar(person, extra = "") {
  return el("span", { class: `family-avatar ${tintOf(person.name)}${extra ? ` ${extra}` : ""}`, "aria-hidden": "true" },
    person.photo ? el("img", { src: person.photo, alt: "" }) : (person.name || "?").trim().charAt(0).toUpperCase());
}

// A picked face photo, framed by hand before it's saved: "Fit your face in the circle" (decision
// log, 9 Dec). Drag (or two fingers) moves and zooms it; Smaller, Bigger and Turn do the same with
// one tap each, so no pinch or slider is needed. Resolves the 160 px square JPEG (a few KB, under
// the server's 16 KB), null if she closes it, or "another" once `another` has reopened the picker
// (called inside the tap, which a file picker needs). The canvas copy carries no EXIF (place, time);
// the server strips it again anyway.
const FACE_OUT = 160;
async function frameFacePhoto(file, another) {
  const bmp = await createImageBitmap(file); // turned upright from the photo's own orientation
  // A phone photo is 12 MP: one smaller copy keeps every redraw quick while dragging.
  const big = Math.max(bmp.width, bmp.height);
  let src = bmp;
  if (big > 1600) {
    const k = 1600 / big;
    src = el("canvas", { width: String(Math.round(bmp.width * k)), height: String(Math.round(bmp.height * k)) });
    src.getContext("2d").drawImage(bmp, 0, 0, src.width, src.height);
    if (bmp.close) bmp.close();
  }
  const W = src.width, H = src.height;
  let turns = 0, zoom = 1, ox = 0, oy = 0, D = 1; // D: the circle's width on screen, in CSS px
  const ZOOM_MAX = 4, ZOOM_STEP = 1.25, NUDGE = 12;
  const dims = () => (turns % 2 ? [H, W] : [W, H]);
  const scale = () => { const [w, h] = dims(); return Math.max(D / w, D / h) * zoom; }; // zoom 1 covers the circle
  function clamp() {
    const [w, h] = dims(), k = scale();
    const mx = Math.max(0, (w * k - D) / 2), my = Math.max(0, (h * k - D) / 2);
    ox = Math.min(mx, Math.max(-mx, ox));
    oy = Math.min(my, Math.max(-my, oy));
  }
  function paint(canvas, size, f) {
    const g = canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    const k = scale() * f;
    g.translate(size / 2 + ox * f, size / 2 + oy * f);
    g.rotate((turns * Math.PI) / 2);
    g.imageSmoothingQuality = "high";
    g.drawImage(src, (-W * k) / 2, (-H * k) / 2, W * k, H * k);
  }

  const view = el("canvas", { class: "frame-canvas", "aria-hidden": "true" });
  const stage = el("div", {
    class: "frame-stage", tabindex: "0", role: "img", "aria-label": t("frameArea"),
  }, view, el("span", { class: "frame-ring", "aria-hidden": "true" }),
    el("span", { class: "frame-hint", "aria-hidden": "true" }, icon("hand"), el("span", {}, t("frameDrag"))));
  let S = 0, queued = false;
  function draw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      if (view.width !== Math.round(S * dpr)) { view.width = Math.round(S * dpr); view.height = view.width; }
      paint(view, view.width, dpr);
    });
  }
  function fit() {
    S = stage.clientWidth;
    D = S * 0.84; // the ring's width in CSS (.frame-ring)
    clamp();
    draw();
  }
  const zoomBy = (m) => { zoom = Math.min(ZOOM_MAX, Math.max(1, zoom * m)); clamp(); draw(); };

  // Drag with one finger, zoom with two; arrow keys nudge.
  const pts = new Map();
  let pinch = 0;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("was-moved");
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    stage.classList.add("is-moving");
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  stage.addEventListener("pointermove", (e) => {
    const was = pts.get(e.pointerId);
    if (!was) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { ox += e.clientX - was[0]; oy += e.clientY - was[1]; clamp(); draw(); return; }
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoomBy(d / pinch);
    pinch = d;
  });
  const lift = (e) => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) stage.classList.remove("is-moving"); };
  stage.addEventListener("pointerup", lift);
  stage.addEventListener("pointercancel", lift);
  stage.addEventListener("keydown", (e) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (move) { e.preventDefault(); stage.classList.add("was-moved"); ox += move[0] * NUDGE; oy += move[1] * NUDGE; clamp(); draw(); }
    else if (e.key === "+" || e.key === "=") zoomBy(ZOOM_STEP);
    else if (e.key === "-") zoomBy(1 / ZOOM_STEP);
  });

  // A portrait photo usually has the face in its top half: start there, not on the chest.
  const startHigh = () => { if (H > W * 1.15) { const [, h] = dims(); oy = (h * scale() - D) / 2 * 0.6; clamp(); } };

  return new Promise((resolve) => {
    const before = document.activeElement;
    const others = [...document.querySelectorAll(".helper-backdrop")].map((n) => [n, n.inert]);
    const appWasInert = app.inert;
    let done = false;
    function close(result) {
      if (done) return;
      done = true;
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", fit);
      backdrop.inert = true;
      others.forEach(([n, was]) => { n.inert = was; });
      app.inert = appWasInert;
      playClose(backdrop, () => backdrop.remove());
      if (result !== "another" && before && before.isConnected && before.focus) before.focus();
      resolve(result);
    }
    async function use() {
      const out = el("canvas", { width: String(FACE_OUT), height: String(FACE_OUT) });
      paint(out, FACE_OUT, FACE_OUT / D);
      for (const quality of [0.82, 0.6, 0.4]) {
        const blob = await new Promise((r) => out.toBlob(r, "image/jpeg", quality));
        if (blob && blob.size <= 16 * 1024) return close(blob);
      }
      err.textContent = t("photoFailed");
    }
    const step = (cls, ic, label, fn) => el("button", { type: "button", class: `btn frame-step ${cls}`, onclick: fn }, icon(ic), el("span", {}, label));
    const err = el("p", { class: "error", role: "alert" });
    const closeBtn = el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => close(null) }, icon("x"));
    const sheet = el("section", { class: "helper-sheet frame-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "frame-q" },
      el("div", { class: "family-sheet-head" }, el("h2", { id: "frame-q" }, t("frameTitle")), closeBtn),
      stage,
      el("div", { class: "frame-steps" },
        step("is-smaller", "minus", t("smaller"), () => zoomBy(1 / ZOOM_STEP)),
        step("is-bigger", "plus", t("bigger"), () => zoomBy(ZOOM_STEP)),
        step("is-turn", "rotateCw", t("turn"), () => { turns = (turns + 1) % 4; [ox, oy] = [-oy, ox]; clamp(); draw(); })),
      err,
      el("button", { type: "button", class: "btn primary frame-use", onclick: use }, t("usePhoto")),
      el("button", { type: "button", class: "frame-another", onclick: () => { close("another"); another(); } }, t("chooseAnother")));
    const backdrop = el("div", { class: "helper-backdrop frame-backdrop", onclick: (e) => { if (e.target === backdrop) close(null); } }, sheet);
    // Capture, so Escape closes only this sheet and not one it opened over (Who can see the letters).
    const onKey = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); close(null); } };
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", fit);
    others.forEach(([n]) => { n.inert = true; });
    document.body.append(backdrop);
    app.inert = true;
    fit();
    startHigh();
    draw();
    stage.focus();
  });
}

// The phone's picker, then the photo saved for that person. Resolves true once saved, false if
// nothing was picked; rejects with a message to show.
function pickFacePhoto(hid, mid) {
  return pickPhotoTo(`/api/households/${encodeURIComponent(hid)}/members/${encodeURIComponent(mid)}/photo`);
}
// The senior's own face has its own place: she isn't on the list of people she let in.
const seniorPhotoUrl = (hid) => `/api/households/${encodeURIComponent(hid)}/photo`;
// The senior as a person to draw (name and face), or null while she has no name.
const seniorPerson = (household) => (household.senior_name ? { name: household.senior_name, photo: household.senior_photo } : null);
function pickPhotoTo(url) {
  return new Promise((resolve, reject) => {
    // Opened again by "Choose another" on the framing sheet, inside that tap.
    function open() {
      const input = el("input", { type: "file", accept: "image/*", class: "sr-only", tabindex: "-1", "aria-hidden": "true" });
      input.addEventListener("cancel", () => { input.remove(); resolve(false); });
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        input.remove();
        if (!file) return resolve(false);
        try {
          const framed = await frameFacePhoto(file, open).catch(() => { throw new Error(t("photoFailed")); });
          if (framed === "another") return;
          if (!framed) return resolve(false);
          const body = new FormData();
          body.append("file", framed, "face.jpg");
          await api(url, { method: "PUT", body });
          resolve(true);
        } catch (e) { reject(e); }
      });
      document.body.append(input);
      input.click();
    }
    open();
  });
}

async function removeFacePhoto(hid, mid) {
  await api(`/api/households/${encodeURIComponent(hid)}/members/${encodeURIComponent(mid)}/photo`, { method: "DELETE" });
}

// The list again after a photo changed, so every face shows the new one.
async function reloadPeople(hid, household) {
  const fresh = await api(`/api/households/${encodeURIComponent(hid)}`);
  household.members = fresh.members;
  household.caregiver_name = fresh.caregiver_name;
}

const memberLink = (m) => `${location.origin}/?h=${encodeURIComponent(m.code)}&v=family`;

async function shareLink(url) {
  if (navigator.share) { await navigator.share({ title: "Letterpal", url }); return "shared"; }
  await navigator.clipboard.writeText(url);
  return "copied";
}

async function addMember(hid, household, name) {
  const m = await api(`/api/households/${encodeURIComponent(hid)}/members`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  household.members = [...(household.members || []), m];
  return m;
}

// ---------- joining by code ----------
// The senior shows a 4-digit code; family type it at /join with their own name, and the senior
// allows them or says no. A code only lets someone ask, so a person who guesses it, or a caller
// who talks the senior into reading it out, still needs the senior's yes.
const JOIN_CODE_MS = 10 * 60 * 1000;
async function answerJoin(hid, household, req, allow) {
  const out = await api(`/api/households/${encodeURIComponent(hid)}/join-requests/${encodeURIComponent(req.id)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ allow }),
  });
  household.join_requests = (household.join_requests || []).filter((r) => r.id !== req.id);
  if (out.member) household.members = [...(household.members || []), out.member];
  return out;
}

// One person asking: their face, "Priya wants to see your letters", No and Allow. `done` runs
// once it's answered, or gone (answered on another phone, or ran out).
let joinCardCount = 0;
function joinRequestCard(hid, household, req, done) {
  const qid = `join-q-${++joinCardCount}`;
  const err = el("p", { class: "error", role: "alert" });
  const go = (allow) => async (e) => {
    const b = e.currentTarget;
    setBusy(b, true);
    try {
      const out = await answerJoin(hid, household, req, allow);
      if (out.member) announce(t("joinAllowed", req.name));
      done(out);
    } catch (e2) {
      setBusy(b, false);
      if (e2.status !== 404) { err.textContent = e2.message; return; }
      household.join_requests = (household.join_requests || []).filter((r) => r.id !== req.id);
      done(null);
    }
  };
  return el("section", { class: "join-request", "aria-labelledby": qid },
    el("div", { class: "family-person" },
      faceAvatar(req),
      el("p", { class: "join-request-text", id: qid, tabindex: "-1" }, t("joinWants", req.name))),
    err,
    el("div", { class: "confirm-actions" },
      el("button", { type: "button", class: "btn", "data-key": `join-no:${req.id}`, onclick: go(false) }, t("joinNo")),
      el("button", { type: "button", class: "btn primary", "data-key": `join-yes:${req.id}`, onclick: go(true) },
        icon("check"), el("span", {}, t("allow")))));
}

// Send: to the one helper, their own link. With nobody yet, the family sheet opens on a code to
// add someone; with several, it opens so the senior picks who. Returns "shared", "copied" or null.
// `send: false` when it's opened to add someone, not to send a letter (the Family page's invite).
async function shareFamily(hid, household, onNamed, { send = true } = {}) {
  const members = household.members || [];
  // Several people (an old shared link counts as one): the list, to pick who gets it.
  if (members.length > 1 || (members.length && household.caregiver_name)) { familySheet(hid, household, onNamed, { send }); return null; }
  if (members.length === 1) return shareLink(memberLink(members[0]));
  familySheet(hid, household, onNamed, { add: true, send });
  return null;
}

// "Who can see the letters": everyone with a link, when it was opened, and for the owner the
// ways to add someone, send someone their link again, or remove them.
// `add` opens it showing a code to add someone (the + on the Family page's faces).
function familySheet(hid, household, onChange, { add = false, send = false } = {}) {
  const before = document.activeElement;
  const owner = isOwner(household);
  // Opened from Send to family: titled for that, and once someone is in, it says so.
  const membersAtOpen = (household.members || []).length;
  let sentTo = null;
  let confirming = null;
  let photoMenu = null; // the person whose photo is showing New photo / Remove photo
  // Adding someone: null, "code" (a code they type on their phone) or "link" (the name form,
  // which sends a link, for someone the code can't reach).
  let mode = add && owner ? "code" : null;
  let joinCode = null; // { code, until } once fetched, { error } if that failed
  let codeTimer = null;
  let joinPoll = null;
  const list = el("ul", { class: "family-list", role: "list" });
  const photoErr = el("p", { class: "error", role: "alert" });
  const requestsSlot = el("div", { class: "join-requests" });
  const addSlot = el("div", { class: "family-add" });
  const hubSlot = el("div", { class: "family-hub-slot" });
  const closeBtn = el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => close() }, icon("x"));
  const sheet = el("section", { class: "helper-sheet family-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "family-q" },
    el("div", { class: "family-sheet-head" }, el("h2", { id: "family-q" }, send ? t("sendTo", null) : t("familyWho")), closeBtn),
    send ? null : hubSlot,
    photoErr,
    owner ? requestsSlot : null,
    list,
    owner ? addSlot : null,
  );
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  const changed = () => { if (onChange) onChange(); };

  const shortDate = (iso) => niceDate(String(iso || "").slice(0, 10), lang);
  function row(m) {
    const isMe = household.me === m.id;
    const sub = owner && !m.opened_at ? t("notOpened") : t("addedOn", shortDate(m.created_at));
    // The senior can change anyone's photo, a helper only their own: their face gets a camera.
    const canPhoto = owner || isMe;
    const head = el("div", { class: "family-person" },
      canPhoto ? el("button", {
        type: "button", class: "family-photo-btn", "data-photo": m.id,
        "aria-label": m.photo ? t("photoChangeFor", m.name) : t("photoAddFor", m.name),
        "aria-expanded": m.photo ? String(photoMenu === m.id) : null,
        onclick: () => {
          photoErr.textContent = "";
          if (m.photo) { photoMenu = photoMenu === m.id ? null : m.id; confirming = null; render(); focusPhoto(m.id); return; }
          newPhoto(m);
        },
      }, faceAvatar(m), el("span", { class: "photo-badge", "aria-hidden": "true" }, icon("camera"))) : faceAvatar(m),
      el("span", { class: "family-who" },
        el("span", { class: "family-name" }, m.name, isMe ? el("span", { class: "badge" }, t("you")) : null),
        el("span", { class: "family-sub" }, sub),
      ),
      owner ? el("button", {
        type: "button", class: "btn compact family-send", "aria-label": t("sendLinkTo", m.name),
        onclick: () => shareLink(memberLink(m)).then((how) => { if (how === "copied") announce(t("copied")); }).catch(() => {}),
      }, icon("send")) : null,
      owner ? el("button", {
        type: "button", class: "btn compact", "data-remove": m.id,
        onclick: () => { confirming = m.id; photoMenu = null; render(); sheet.querySelector(".family-confirm-text")?.focus(); },
      }, t("removeMember")) : null,
    );
    if (photoMenu === m.id) {
      return el("li", { class: "family-row is-confirming" }, head,
        el("div", { class: "confirm-actions family-photo-actions" },
          el("button", { type: "button", class: "btn", onclick: () => newPhoto(m) }, icon("camera"), el("span", {}, t("photoNew"))),
          el("button", { type: "button", class: "btn", onclick: () => photoChange(m, () => removeFacePhoto(hid, m.id)) }, icon("trash"), el("span", {}, t("photoRemove"))),
        ),
      );
    }
    if (confirming !== m.id) return el("li", { class: "family-row" }, head);
    const err = el("p", { class: "error", role: "alert" });
    const yes = el("button", {
      type: "button", class: "btn danger",
      onclick: async () => {
        setBusy(yes, true);
        try {
          await api(`/api/households/${encodeURIComponent(hid)}/members/${encodeURIComponent(m.id)}`, { method: "DELETE" });
          household.members = household.members.filter((x) => x.id !== m.id);
          confirming = null;
          render();
          changed();
          (sheet.querySelector("[data-remove]") || closeBtn).focus();
        } catch (e) {
          setBusy(yes, false);
          err.textContent = e.message;
        }
      },
    }, t("removeMember"));
    return el("li", { class: "family-row is-confirming" }, head,
      el("div", { class: "confirm-bar", role: "alertdialog", "aria-label": t("removeMember") },
        el("p", { class: "confirm-text family-confirm-text", tabindex: "-1" }, t("removeConfirm", m.name)),
        err,
        el("div", { class: "confirm-actions" },
          el("button", { type: "button", class: "btn", onclick: () => { confirming = null; render(); sheet.querySelector(`[data-remove="${CSS.escape(m.id)}"]`)?.focus(); } }, t("cancel")),
          yes,
        ),
      ),
    );
  }

  // What the family calls the senior, asked here because this is when it matters: helpers then
  // see "Ah Ma's letters". "Save name" (or Return, or leaving the field) locks it in, so the
  // senior sees it took. Save sits beside the field from the start, so nothing jumps when she
  // types (Yu, 9 Dec). Built once, so redrawing the code keeps what's being typed.
  const nameField = owner ? (() => {
    const box = el("div", { class: "senior-name" });
    const saved = () => household.senior_name || "";
    let editing = !saved();
    let saving = false;
    const input = el("input", { class: "field-input", id: "senior-name", maxlength: "40", autocomplete: "off", enterkeyhint: "done", "aria-describedby": "senior-name-err" });
    const err = el("p", { class: "error", id: "senior-name-err", role: "alert" });
    const saveBtn = el("button", { type: "submit", class: "btn primary" }, t("saveName"));
    input.addEventListener("input", () => { err.textContent = ""; });
    const form = el("form", { novalidate: true, onsubmit: (e) => { e.preventDefault(); save(true); } },
      el("label", { class: "form-label", for: "senior-name" }, t("seniorNameLabel")),
      el("div", { class: "senior-name-row" }, input, saveBtn), err);
    // Not on the way to the Save button, only when focus leaves the field and button for good.
    form.addEventListener("focusout", (e) => { if (editing && !form.contains(e.relatedTarget)) save(false); });

    // byHand: the button or Return, so focus follows to "Change". Leaving the field must not
    // pull focus back.
    async function save(byHand) {
      if (saving) return;
      const v = input.value.trim();
      if (!v && !saved()) { if (byHand) input.focus(); return; } // Save on an empty field: back to the field
      if (v === saved()) { if (v) lock(byHand); return; }
      saving = true;
      err.textContent = "";
      setBusy(saveBtn, true);
      try {
        const out = await api(`/api/households/${encodeURIComponent(hid)}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senior_name: v }),
        });
        household.senior_name = out.senior_name;
        changed();
        // Typing again since (or back in the field): leave it open.
        if (saved() && input.value.trim() === v && (byHand || document.activeElement !== input)) {
          lock(byHand);
          announce(t("nameSaved"));
        }
      } catch (e) {
        err.textContent = e.status ? e.message : t("errorGeneric"); // no status: the phone is offline
      } finally {
        saving = false;
        setBusy(saveBtn, false);
      }
    }
    function lock(focusChange) {
      editing = false;
      const change = el("button", { type: "button", class: "btn compact", "aria-describedby": "senior-name-value", onclick: edit }, t("changeName"));
      box.replaceChildren(
        el("p", { class: "form-label" }, t("seniorNameLabel")),
        el("div", { class: "senior-name-saved" }, icon("checkCircle"),
          el("span", { class: "senior-name-value", id: "senior-name-value" }, saved()), change),
      );
      if (focusChange) change.focus();
    }
    function open() {
      editing = true;
      input.value = saved();
      err.textContent = "";
      box.replaceChildren(form);
    }
    function edit() { open(); input.focus(); }

    if (editing) open(); else lock(false);
    return box;
  })() : null;

  // A fresh code (the one before stops working). Shown for 10 minutes by this phone's clock;
  // the server keeps its own time, so a code shown a little long is simply refused there.
  async function fetchCode() {
    joinCode = null;
    renderAdd();
    try {
      const c = await api(`/api/households/${encodeURIComponent(hid)}/join-code`, { method: "POST" });
      joinCode = { code: c.code, until: Date.now() + JOIN_CODE_MS };
      clearTimeout(codeTimer);
      codeTimer = setTimeout(() => { if (mode === "code") renderAdd(); }, JOIN_CODE_MS + 500);
    } catch (e) {
      joinCode = { error: e.message };
    }
    if (!backdrop.isConnected || mode !== "code") return;
    renderAdd();
    // Not out of the name field: someone typing there while the code loads carries on.
    if (!nameField.contains(document.activeElement)) sheet.querySelector("#join-panel-q")?.focus();
  }

  function renderCode() {
    const expired = joinCode && joinCode.until && Date.now() > joinCode.until;
    // The fallback, so last and quiet: under a line at the bottom (Yu's pick, 9 Dec).
    const toLink = el("button", {
      type: "button", class: "join-send-link",
      onclick: () => { mode = "link"; renderAdd(); addSlot.querySelector("input").focus(); },
    }, icon("send"), el("span", {}, t("joinSendLink")));
    let middle;
    if (!joinCode) {
      middle = [el("p", { class: "join-code is-loading", "aria-busy": "true" }, loader())];
    } else if (joinCode.error) {
      middle = [el("p", { class: "error", role: "alert" }, joinCode.error),
        el("button", { type: "button", class: "btn", onclick: fetchCode }, t("tryAgain"))];
    } else if (expired) {
      middle = [el("p", { class: "join-code-note" }, t("joinExpired")),
        el("button", { type: "button", class: "btn", "data-new-code": "", onclick: fetchCode }, t("joinNewCode"))];
    } else {
      // One stamped tile per digit. Read out digit by digit, not as "four thousand eight hundred…".
      middle = [el("p", { class: "join-code" },
        el("span", { class: "sr-only" }, joinCode.code.split("").join(" ")),
        ...joinCode.code.split("").map((d) => el("span", { class: "join-digit", "aria-hidden": "true" }, d))),
      el("p", { class: "join-code-note" }, icon("clock"), el("span", {}, t("joinCodeFor")))];
    }
    // Code first, then the family's three steps, numbered so the senior can point along
    // (Yu's pick "A: code first, steps", 9 Dec). No web address: family without Letterpal get
    // "Send a link instead".
    const step = (n, ...text) => el("li", {},
      el("span", { class: "join-step-n", "aria-hidden": "true" }, String(n)),
      el("span", { class: "join-step-text" }, ...text));
    const panel = el("section", { class: "join-panel", "aria-labelledby": "join-panel-q" },
      el("p", { class: "join-panel-q", id: "join-panel-q", tabindex: "-1" }, t("joinShowHeading")),
      ...middle,
      el("ol", { class: "join-steps" },
        step(1, t("joinStepOpen")),
        step(2, t("joinStepTap", el("span", { class: "join-step-pill" }, t("joinWithCode")))),
        step(3, t("joinStepType"))),
    );
    // The name first (helpers see it as soon as they join), then the code, then the link. The
    // name stays put while the code redraws: taking it out and putting it back would drop the
    // keyboard and save a half-typed name.
    if (nameField && addSlot.firstChild === nameField) {
      while (nameField.nextSibling) nameField.nextSibling.remove();
      nameField.after(panel, toLink);
    } else {
      addSlot.replaceChildren(...[nameField, panel, toLink].filter(Boolean));
    }
  }

  // People who typed the code and wait for a yes. Shown above the list; checked every few
  // seconds while the sheet is open, so the request appears while the senior is still looking.
  function renderRequests() {
    const reqs = owner ? household.join_requests || [] : [];
    requestsSlot.replaceChildren(...reqs.map((r) => joinRequestCard(hid, household, r, () => {
      const members = household.members || [];
      if (send && members.length > membersAtOpen) sentTo = members[members.length - 1].name;
      render();
      changed();
      (requestsSlot.querySelector(".join-request-text") || sheet.querySelector("[data-add]") || closeBtn).focus();
    })));
  }

  async function checkJoins() {
    try {
      const fresh = await api(`/api/households/${encodeURIComponent(hid)}`);
      if (!backdrop.isConnected) return;
      const had = new Set((household.join_requests || []).map((r) => r.id));
      const now = fresh.join_requests || [];
      if (JSON.stringify(now) === JSON.stringify(household.join_requests || [])) return;
      household.join_requests = now;
      const arrived = now.some((r) => !had.has(r.id)) && mode === "code";
      if (arrived) { mode = null; joinCode = null; clearTimeout(codeTimer); renderAdd(); } // the code is used up
      renderRequests();
      changed();
      // Focus moves to the question only from the code, never out of a form being typed in.
      if (arrived) requestsSlot.querySelector(".join-request-text")?.focus();
    } catch {}
  }

  function renderAdd() {
    if (sentTo) {
      addSlot.replaceChildren(
        el("p", { class: "sent-ok", role: "status" }, icon("checkCircle"), el("span", {}, t("canSeeNow", sentTo))),
        el("button", { type: "button", class: "btn primary", "data-add": "", onclick: () => close() }, t("finish")),
      );
      return;
    }
    if (mode === "code") return renderCode();
    if (!mode) {
      addSlot.replaceChildren(el("button", {
        type: "button", class: "btn primary", "data-add": "",
        onclick: () => { mode = "code"; fetchCode(); },
      }, icon("plus"), el("span", {}, t("addSomeone"))));
      return;
    }
    const input = el("input", { class: "field-input", id: "family-name", placeholder: t("namePlaceholder"), maxlength: "40", autocomplete: "off", "aria-describedby": "family-name-err" });
    const err = el("p", { class: "error", id: "family-name-err", role: "alert" });
    input.addEventListener("input", () => { err.textContent = ""; });
    addSlot.replaceChildren(el("form", {
      class: "family-add-form", novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const name = input.value.trim();
        if (!name) { err.textContent = t("typeNameHint"); input.focus(); return; }
        try {
          const m = await addMember(hid, household, name);
          mode = null;
          if (send) sentTo = m.name;
          render();
          changed();
          sheet.querySelector(`[data-remove="${CSS.escape(m.id)}"]`)?.closest(".family-row")?.querySelector(".family-send")?.focus();
          await shareLink(memberLink(m)).then((how) => { if (how === "copied") announce(t("copied")); }).catch(() => {});
        } catch (e2) {
          err.textContent = e2.message;
        }
      },
    },
      el("label", { class: "form-label", for: "family-name" }, t("shareWho")),
      input,
      err,
      el("button", { type: "submit", class: "btn primary" }, icon("send"), el("span", {}, t("sendAction"))),
    ));
  }

  const focusPhoto = (mid) => sheet.querySelector(`[data-photo="${CSS.escape(mid)}"]`)?.focus();
  // Save or remove a photo, then show everyone's faces again with focus back on this one.
  async function photoChange(m, change) {
    try {
      if ((await change()) === false) return;
      await reloadPeople(hid, household);
      photoMenu = null;
      render();
      changed();
      focusPhoto(m.id);
    } catch (e) {
      photoErr.textContent = e.message;
      focusPhoto(m.id);
    }
  }
  const newPhoto = (m) => photoChange(m, () => pickFacePhoto(hid, m.id));

  // Who's linked, as a picture: the senior in the middle, each person joined by a line. A dashed
  // line and a tag mark someone who hasn't opened their link yet (the senior's view only, as in
  // the list). Up to 4 people (5 on a helper's phone); past that the list alone reads better.
  // The list below says the same in words, so the picture is hidden from screen readers.
  const HUB_ANGLES = { 1: [-90], 2: [180, 0], 3: [-150, -30, 90], 4: [-135, -45, 135, 45], 5: [-90, -18, 54, 126, 198] };
  function renderHub() {
    const people = familyPeople(household);
    const canAdd = owner;
    const slots = people.length + (canAdd ? 1 : 0);
    if (!people.length || !HUB_ANGLES[slots]) { hubSlot.replaceChildren(); return; }
    // Each layout's spread: as wide as the names allow without running past the sheet's edge.
    const [RX, RY] = { 1: [118, 104], 2: [112, 104], 3: [110, 108], 4: [132, 112], 5: [110, 106] }[slots];
    const W = 300, CX = 150, FACE = 26, MID = 38;
    const waitingAt = (i) => owner && i < people.length && people[i].id && !people[i].opened_at;
    const offs = HUB_ANGLES[slots].map((deg) => [RX * Math.cos((deg * Math.PI) / 180), RY * Math.sin((deg * Math.PI) / 180)]);
    // Faces above the middle carry their name above them, so no line runs through a name.
    const up = (i) => offs[i][1] < -10;
    const label = (i) => (waitingAt(i) ? 48 : 26); // name, plus the tag when there is one
    // Fit the box to what's drawn: no empty band above the top name or below the lowest one.
    const CY = 6 - Math.min(-MID, ...offs.map(([, y], i) => y - FACE - (up(i) ? label(i) : 0)));
    const H = Math.ceil(CY + Math.max(MID + 6, ...offs.map(([, y], i) => y + FACE + (up(i) ? 4 : label(i) + 2)))) + 4;
    const at = (i) => [CX + offs[i][0], CY + offs[i][1]];
    // Set through the style object: the page's CSP (style-src 'self') drops style="" attributes.
    const place = (node, x, y) => { node.style.left = `${(x / W) * 100}%`; node.style.top = `${(y / H) * 100}%`; return node; };
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const box = el("div", { class: "family-hub" });
    box.style.aspectRatio = `${W} / ${H}`;
    svg.setAttribute("class", "hub-lines");
    const svgEl = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      svg.append(n);
      return n;
    };
    const nodes = [];
    people.forEach((p, i) => {
      const [x, y] = at(i);
      const waiting = waitingAt(i);
      svgEl("line", { x1: CX, y1: CY, x2: x, y2: y, class: waiting ? "hub-line is-waiting" : "hub-line" });
      nodes.push(place(el("div", { class: "hub-node" + (waiting ? " is-waiting" : "") + (up(i) ? " is-up" : "") },
        faceAvatar(p, "hub-face"),
        el("span", { class: "hub-name" }, p.name),
        waiting ? el("span", { class: "hub-tag" }, t("notOpenedShort")) : null), x, y));
    });
    // An envelope halfway along each line that's in use: the letters reach this person.
    people.forEach((p, i) => {
      if (waitingAt(i)) return;
      const [x, y] = at(i);
      // Halfway along the part of the line you can see, between the two faces.
      const d = Math.hypot(x - CX, y - CY), k = (MID + d - FACE) / 2 / d;
      const mx = CX + (x - CX) * k, my = CY + (y - CY) * k;
      svgEl("circle", { cx: mx, cy: my, r: 11, class: "hub-badge" });
      svgEl("path", { d: `M${mx - 5.5} ${my - 3.5}h11v7.5h-11z M${mx - 5.5} ${my - 3}l5.5 4 5.5-4`, class: "hub-envelope" });
    });
    let add = null;
    if (canAdd) {
      const [x, y] = at(people.length);
      svgEl("line", { x1: CX, y1: CY, x2: x, y2: y, class: "hub-line is-add" });
      add = el("button", {
        type: "button", class: "hub-node hub-add" + (up(people.length) ? " is-up" : ""), "aria-label": t("addSomeone"),
        onclick: () => {
          if (mode !== "code") { mode = "code"; sentTo = null; fetchCode(); }
          addSlot.scrollIntoView({ behavior: "smooth", block: "nearest" });
        },
      }, el("span", { class: "hub-face is-add", "aria-hidden": "true" }, icon("plus")),
        el("span", { class: "hub-name", "aria-hidden": "true" }, t("addShort")));
      place(add, x, y);
    }
    const centre = owner ? t("you") : household.senior_name || "";
    box.append(
      svg,
      el("div", { class: "hub-people", "aria-hidden": "true" },
        place(el("div", { class: "hub-node hub-centre" },
          el("span", { class: "hub-face is-centre" + (household.senior_photo ? " has-photo" : "") },
            household.senior_photo ? el("img", { src: household.senior_photo, alt: "" }) : centre || icon("user"))), CX, CY),
        ...nodes),
      add || "");
    hubSlot.replaceChildren(box);
  }

  function render() {
    const rows = (household.members || []).map(row);
    if (household.caregiver_name) {
      rows.push(el("li", { class: "family-row" }, el("div", { class: "family-person" },
        faceAvatar({ name: household.caregiver_name }),
        el("span", { class: "family-who" },
          el("span", { class: "family-name" }, household.caregiver_name),
          el("span", { class: "family-sub" }, t("usesYourLink")),
        ),
      )));
    }
    list.replaceChildren(...rows);
    if (owner) { renderRequests(); renderAdd(); }
    if (!send) renderHub();
  }

  function close() {
    clearTimeout(codeTimer);
    clearInterval(joinPoll);
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    // The face that opened the sheet is redrawn when the family changes, so find it again.
    const back = before && before.isConnected ? before : document.querySelector(".family-faces button");
    if (back && back.focus) back.focus();
  }

  render();
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  closeBtn.focus();
  if (mode === "code") fetchCode(); // focuses the code once it's there
  if (owner) joinPoll = setInterval(() => { if (!document.hidden) checkJoins(); }, 3000);
  // The page may have been open a while: fetch the list again, so someone who just opened their
  // link, or was added or removed elsewhere, shows. Left alone while a form or confirm is open.
  api(`/api/households/${encodeURIComponent(hid)}`).then((fresh) => {
    if (owner && backdrop.isConnected && JSON.stringify(fresh.join_requests || []) !== JSON.stringify(household.join_requests || [])) {
      household.join_requests = fresh.join_requests || [];
      renderRequests();
    }
    const same = JSON.stringify(fresh.members) === JSON.stringify(household.members)
      && fresh.caregiver_name === household.caregiver_name;
    if (same || !backdrop.isConnected || mode === "link" || confirming) return;
    household.members = fresh.members;
    household.caregiver_name = fresh.caregiver_name;
    render();
    changed();
  }).catch(() => {});
}

// ---------- senior ----------
async function seniorView(hid, myToken) {
  runCleanup();
  lang = storedLang();
  if (!T[lang]) lang = "en";
  document.documentElement.lang = lang;

  let household;
  try { household = await api(`/api/households/${encodeURIComponent(hid)}`); }
  catch (e) {
    if (myToken !== viewToken) return;
    return gone(e) ? goneView(hid, e) : app.replaceChildren(el("div", { class: "app-scroll" }, el("p", { class: "error" }, e.message)));
  }
  if (myToken !== viewToken) return;
  rememberReturn(location.pathname + location.search);
  rememberFamily(hid, household);

  let openTaskCount = 0;
  let previewUrl = null;
  let activeRecCleanup = null;
  let activeScanCleanup = null;
  // The letter result on screen, so a language change redraws it in place instead of dropping
  // back to Scan (found 9 Dec: the result was lost).
  let shownResult = null;
  let activeCamCleanup = null;
  let cameraBlocked = false; // after a refusal, Camera uses the phone's own camera instead
  let sideCleanup = null; // the desktop letters panel's polling

  const stopMedia = () => {
    if (typeof Player !== "undefined") {
      try { Player.stopCurrent(); } catch {}
    }
    if (activeRecCleanup) {
      try { activeRecCleanup(); } catch {}
      activeRecCleanup = null;
    }
    if (activeScanCleanup) {
      try { activeScanCleanup(); } catch {}
      activeScanCleanup = null;
    }
    if (activeCamCleanup) {
      try { activeCamCleanup(); } catch {}
      activeCamCleanup = null;
    }
    if (sideCleanup) {
      try { sideCleanup(); } catch {}
      sideCleanup = null;
    }
  };

  const clearPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  };

  let stopJoinWatch = () => {};
  activeCleanup = () => {
    stopMedia();
    clearPreview();
    runHeaderCleanups();
    stopJoinWatch();
  };

  const topChrome = el("header", { class: "app-chrome-top" });
  const scroll = el("div", { class: "app-scroll" });
  const dockSlot = el("div", { class: "app-dock with-divider" });
  // While the letter is read aloud: skip back, how far it has got, and Slower (above the dock).
  const barSlot = el("div", { class: "player-bar hidden", role: "group", "aria-label": t("playback") });
  let barOwner = null, barTimer = null;
  function hidePlayerBar(h = barOwner) {
    hideSubtitles(h);
    if (h !== barOwner) return;
    if (barTimer) { clearInterval(barTimer); barTimer = null; }
    barOwner = null;
    barSlot.classList.add("hidden");
    barSlot.replaceChildren();
  }

  // Subtitles while the letter is read aloud: the line being said, big, and the next one faint,
  // just above the player, so she can read along wherever she has scrolled. Lines and timing
  // come from Player.cues / Player.cueAt (player.js). Hidden from screen readers, which would
  // read the lines over the voice; the explanation itself is on the page.
  const subSlot = el("div", { class: "player-subs hidden", "aria-hidden": "true" });
  let subOwner = null, subTimer = null;
  function hideSubtitles(h = subOwner) {
    if (h !== subOwner) return;
    if (subTimer) { clearInterval(subTimer); subTimer = null; }
    subOwner = null;
    subSlot.classList.add("hidden");
    subSlot.replaceChildren();
  }
  function showSubtitles(h, text, lng) {
    hideSubtitles();
    const lines = Player.cues(text);
    if (!lines.length) return;
    subOwner = h;
    const weights = lines.map(Player.cueWeight);
    const now = el("p", { class: "sub-now", lang: lng });
    const next = el("p", { class: "sub-next", lang: lng });
    subSlot.replaceChildren(now, next);
    subSlot.classList.remove("hidden");
    let shown = -1;
    const paint = () => {
      const i = Player.cueAt(h, lines, lng, weights);
      if (i === shown) return;
      shown = i;
      now.textContent = lines[i];
      next.textContent = lines[i + 1] || "";
      now.classList.remove("is-new");
      void now.offsetWidth;
      now.classList.add("is-new");
    };
    paint();
    subTimer = setInterval(paint, 120);
  }
  function showPlayerBar(h) {
    hidePlayerBar();
    barOwner = h;
    const fill = el("span", { class: "player-fill" });
    const track = el("div", { class: "player-track", role: "progressbar", "aria-label": t("listen"), "aria-valuemin": "0", "aria-valuemax": "100" }, fill);
    const slow = el("button", {
      type: "button",
      class: "btn player-slow",
      "aria-pressed": String(Player.rate < 1),
      onclick: () => {
        const on = Player.rate === 1;
        Player.rate = on ? 0.85 : 1;
        localStorage.setItem("lp_slow", on ? "1" : "0");
        slow.setAttribute("aria-pressed", String(on));
      },
    }, t("slower"));
    // The full length is known only once every piece has arrived; until then the line just waits.
    const paint = () => {
      const ready = h.complete && h.length > 0;
      track.classList.toggle("is-waiting", !ready);
      if (!ready) { track.removeAttribute("aria-valuenow"); return; }
      const part = Math.min(1, h.position / h.length);
      fill.style.transform = `scaleX(${part.toFixed(3)})`;
      track.setAttribute("aria-valuenow", String(Math.round(part * 100)));
    };
    barSlot.replaceChildren(
      el("button", { type: "button", class: "btn player-back", "aria-label": t("back5"), onclick: () => h.skip(-5) }, icon("rotateCcw")),
      track,
      slow,
    );
    barSlot.classList.remove("hidden");
    paint();
    barTimer = setInterval(paint, 200);
  }
  const tabSlot = el("div");
  const topTabSlot = el("div", { class: "top-tab-slot" });
  const bottomChrome = el("div", { class: "app-chrome-bottom" }, subSlot, barSlot, dockSlot, tabSlot);
  app.replaceChildren(topChrome, scroll, bottomChrome);


  function updateTabs() {
    noteJoinWaiting(hid, household);
    tabSlot.replaceChildren(buildTabBar("scan", hid, openTaskCount, () => idle()));
    topTabSlot.replaceChildren(buildTabBar("scan", hid, openTaskCount, () => idle(), true));
  }

  async function refreshTaskBadge() {
    try {
      const { tasks } = await api(`/api/households/${encodeURIComponent(hid)}/tasks`);
      if (myToken !== viewToken) return;
      openTaskCount = lettersToDo(tasks);
      updateTabs();
    } catch {}
  }

  let headerCleanups = [];
  const runHeaderCleanups = () => { headerCleanups.forEach((fn) => { try { fn(); } catch {} }); headerCleanups = []; };

  function renderHeader({ showBack = false, sub = null, showLangSelect = false, homeTools = false } = {}) {
    runHeaderCleanups();
    // On a wide screen the home spreads out with the letters beside it (see .is-home in styles.css).
    app.classList.toggle("is-home", homeTools);
    app.classList.remove("is-wide"); // read() turns it back on for the reading and result screens
    const left = showBack
      ? el("div", { class: "header-left" },
          el("button", { type: "button", class: "header-back", onclick: () => idle() },
            icon("chevronLeft"),
            el("span", {}, t("back")),
          ),
          // At 900 px and up the Scan tab in the header does what Back does, so the logo shows instead.
          (() => { const b = brand(false, null, true); b.classList.add("wide-brand"); return b; })(),
        )
      : el("div", { class: "header-left" }, brand(false, sub, true));

    const right = showLangSelect
      ? langSelect(lang, (code) => {
          lang = code;
          localStorage.setItem("lang", lang);
          // On a letter's result, stay on it in the new language; anywhere else, start Scan again.
          if (shownResult && shownResult.stack.isConnected) redrawResult();
          else seniorView(hid, myToken);
        })
      : null;

    if (homeTools) {
      // The same header as Family and Settings (tabHeader).
      topChrome.replaceChildren(tabHeader(topTabSlot, (code) => {
        lang = code;
        localStorage.setItem("lang", lang);
        seniorView(hid, myToken);
      }, (fn) => headerCleanups.push(fn), household));
      return;
    }

    topChrome.replaceChildren(headerRow(left, topTabSlot, right));
  }

  // Desktop only (hidden below 900px by CSS): the household's letters beside the camera, so a
  // wide screen shows both halves of the app at once. Each row opens the Family Inbox.
  function lettersPanel() {
    const wide = window.matchMedia("(min-width: 900px)");
    const count = el("span", { class: "section-count" });
    const list = el("div", { class: "group-box home-side-list" });
    const familyHref = `/?h=${encodeURIComponent(hid)}&v=family`;
    const open = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      goTo(familyHref);
    };
    const panel = el("section", { class: "home-side", "aria-labelledby": "home-side-title" },
      el("div", { class: "home-side-head" },
        el("h2", { id: "home-side-title" }, t("letters"), " ", count),
        el("a", { class: "home-side-all", href: familyHref, onclick: open }, t("familyTitle"), icon("chevronRight")),
      ),
      list,
    );

    let last = null;
    function row(l, tasks) {
      const x = (l.read && l.read.extraction) || {};
      const p = l.plan && l.plan.plan;
      const isScam = !!(p && p.scam_risk && p.scam_risk.level === "high");
      const mine = tasks.filter((tk) => tk.letter_id === l.id);
      const todo = mine.filter((tk) => tk.status !== "done")
        .sort((a, b) => (a.due_date || "9999").localeCompare(b.due_date || "9999"));
      // A scam's "required action" is the scammer's demand: never show it as something to do.
      const what = (todo[0] && todo[0].title) || (!isScam && x.required_action && x.required_action.value) || "";
      let tag = null;
      if (isScam) {
        tag = el("span", { class: "badge scam" }, t("scamBadge"));
      } else if (todo[0] && todo[0].due_date) {
        const d = daysUntil(todo[0].due_date);
        tag = el("span", { class: "due-pill" + (d != null && d <= 3 ? " due-soon" : "") }, niceDate(todo[0].due_date, lang));
      } else if (mine.length && !todo.length) {
        tag = el("span", { class: "home-side-done" }, icon("check"), t("filterDone"));
      }
      return el("a", { class: "home-side-row", href: familyHref, onclick: open },
        el("span", { class: "letter-dot" + (isScam ? " is-scam" : "") }, icon(isScam ? "alert" : "doc")),
        el("span", { class: "home-side-text" },
          el("span", { class: "home-side-sender" }, tidyName(x.sender && x.sender.value) || t("letterDefault")),
          what ? el("span", { class: "home-side-what" }, what) : null,
        ),
        tag,
      );
    }

    async function load() {
      if (!wide.matches || !panel.isConnected) return;
      try {
        const [{ tasks }, { letters }] = await Promise.all([
          api(`/api/households/${encodeURIComponent(hid)}/tasks`),
          api(`/api/households/${encodeURIComponent(hid)}/letters`),
        ]);
        if (myToken !== viewToken || !panel.isConnected) return;
        const snap = JSON.stringify({ tasks, letters });
        if (snap === last) return;
        last = snap;
        count.textContent = letters.length ? String(letters.length) : "";
        list.replaceChildren(...(letters.length
          ? letters.slice(0, 8).map((l) => row(l, tasks))
          : [el("div", { class: "empty-with-mascot" }, mascot("wave"), el("p", { class: "empty-state" }, t("noLettersSide")))]));
      } catch {}
    }

    const timer = setInterval(() => { if (!document.hidden) load(); }, 8000);
    wide.addEventListener("change", load);
    sideCleanup = () => { clearInterval(timer); wide.removeEventListener("change", load); };
    setTimeout(load, 0);
    return panel;
  }

  function idle(errorText) {
    stopMedia();
    clearPreview();
    renderHeader({
      showBack: false,
      sub: familyNames(household).length ? t("connectedWith", familyNames(household).join(", ")) : null,
      showLangSelect: false,
      homeTools: true,
    });
    document.documentElement.lang = lang;

    scroll.className = "app-scroll is-fit";
    scroll.scrollTop = 0;

    const pick = (attrs) => {
      const input = el("input", { type: "file", class: "sr-only", tabindex: "-1", "aria-hidden": "true", ...attrs });
      input.addEventListener("change", () => { if (input.files[0]) { markScanned(); read(input.files[0]); } });
      return input;
    };
    // Choose a photo: the phone's own picker, which offers the gallery and files (jpg, png, webp,
    // heic are all image/*). Camera fallback: the phone's own camera app.
    const photoInput = pick({ accept: "image/*" });
    const nativeCam = pick({ accept: "image/*", capture: "environment" });

    const video = el("video", { class: "home-video", playsinline: "", muted: "", autoplay: "", "aria-hidden": "true" });
    video.muted = true;
    const shutter = el("button", { type: "button", class: "home-shutter", "aria-label": t("shutter") }, el("span", {}));
    const closeCam = el("button", { type: "button", class: "home-cam-close", "aria-label": t("closeCamera") }, icon("x"));
    const live = el("div", { class: "home-live" }, video, shutter, closeCam);
    live.inert = true; // its buttons can't be reached while the camera is closed

    // The camera target is the main button: what it looks like is what it does.
    const target = el("div", { class: "home-target" },
      live,
      el("span", { class: "home-target-frame", "aria-hidden": "true" },
        el("i", {}), el("i", {}), el("i", {}), el("i", {}),
      ),
      el("button", { type: "button", class: "home-target-btn" },
        icon("camera"),
        el("span", { class: "home-target-label" }, t("camera")),
      ),
    );

    // One quiet button under the camera: the camera stays the only loud thing (Yu's pick, 9 Dec).
    const secondary = el("div", { class: "home-secondary" },
      el("button", { type: "button", class: "home-sec-btn", onclick: () => photoInput.click() }, icon("image"), el("span", {}, t("choosePhoto"))),
    );

    const errLine = el("p", { class: "error", role: "alert" }, errorText || "");

    let loadingSample = false;
    const sampleButtons = SAMPLE_LETTERS.map((sample) => {
      const btn = el("button", {
        type: "button",
        class: "home-sample-btn" + (sample.danger ? " is-danger" : ""),
        onclick: async () => {
          if (loadingSample) return;
          loadingSample = true;
          errLine.textContent = "";
          sampleButtons.forEach((b) => { b.disabled = true; });
          setBusy(btn, true);
          try {
            const blob = await api(`/api/samples/${encodeURIComponent(sample.id)}`);
            if (myToken !== viewToken || !target.isConnected) return;
            const file = new File([blob], sample.file, { type: blob.type || "image/png" });
            read(file);
          } catch (ex) {
            if (myToken !== viewToken || !target.isConnected) return;
            loadingSample = false;
            sampleButtons.forEach((b) => { b.disabled = false; });
            setBusy(btn, false);
            errLine.textContent = ex.message || t("errorGeneric");
          }
        },
      }, icon(sample.icon), el("span", {}, t(sample.labelKey)));
      return btn;
    });

    // The samples are for a first look (judges, a demo), not for a senior's own letters, so they
    // fold behind one quiet button. <details> gives the keyboard and screen-reader behaviour.
    // Once this phone has scanned a real letter, the samples have done their job and go.
    const samplesBox = stampDetails(el("details", { class: "home-samples", hidden: hasScanned() },
      el("summary", { class: "home-samples-toggle" },
        icon("mailOpen"),
        el("span", {}, t("trySample")),
        icon("chevronDown", "chev"),
      ),
      el("div", { class: "home-samples-row" }, sampleButtons),
    ));

    let stream = null;
    function closeLive() {
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
      stream = null;
      video.srcObject = null;
      target.classList.remove("is-live");
      secondary.classList.remove("is-away");
      samplesBox.classList.remove("is-away");
      live.inert = true;
      secondary.inert = false;
      samplesBox.inert = false;
      activeCamCleanup = null;
    }

    async function openLive() {
      errLine.textContent = "";
      const can = window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
      if (cameraBlocked || !can) return nativeCam.click();
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
      } catch {
        cameraBlocked = true;
        errLine.textContent = t("cameraBlocked");
        return;
      }
      if (!target.isConnected) { closeLive(); return; }
      activeCamCleanup = closeLive;
      video.srcObject = stream;
      target.classList.add("is-live");
      secondary.classList.add("is-away");
      samplesBox.classList.add("is-away");
      live.inert = false;
      secondary.inert = true;
      samplesBox.inert = true;
      try { await video.play(); } catch {}
      shutter.focus();
    }

    function snap() {
      if (!stream || !video.videoWidth) return;
      const c = document.createElement("canvas");
      c.width = video.videoWidth;
      c.height = video.videoHeight;
      c.getContext("2d").drawImage(video, 0, 0);
      c.toBlob((blob) => {
        closeLive();
        if (blob) { markScanned(); read(new File([blob], "camera.jpg", { type: "image/jpeg" })); }
      }, "image/jpeg", 0.9);
    }

    target.querySelector(".home-target-btn").addEventListener("click", openLive);
    shutter.addEventListener("click", snap);
    closeCam.addEventListener("click", () => { closeLive(); target.querySelector(".home-target-btn").focus(); });

    const scam = el("div", { class: "home-scam" },
      el("span", { class: "home-scam-icon", "aria-hidden": "true" }, icon("shield")),
      el("span", { class: "home-scam-text" },
        el("span", { class: "home-scam-q" }, t("scamShort")),
        el("span", { class: "home-scam-line" }, t("scamLine")),
      ),
      el("a", { class: "home-scam-call", href: "tel:1799", "aria-label": t("callScamShield") },
        icon("phone"), el("span", {}, "1799")),
    );

    scroll.replaceChildren(
      el("div", { class: "home-stage" },
        el("h1", { class: "sr-only" }, t("scanTitle")),
        photoInput,
        nativeCam,
        target,
        photoPromise(),
        secondary,
        samplesBox,
        errLine,
      ),
      scam,
      lettersPanel(),
    );

    // The target replaces the bottom button here; other screens bring the dock back.
    dockSlot.classList.add("hidden");
    dockSlot.replaceChildren();
    hidePlayerBar();
    screenReady(t("scanTitle"));
  }

  // The fact boxes behind What to do, for the photo viewer's bands. Boxes are [ymin, xmin, ymax, xmax],
  // 0-1000, already checked in code. The photo stays in this browser; it's never stored.
  function factMarks(x, keys) {
    return keys.map((key) => x[key] && x[key].box).filter((box) => Array.isArray(box) && box.length === 4);
  }

  function changeCard(h, x, dueShown = false) {
    const parts = changeParts(h, x && x.deadline && x.deadline.value);
    if (!parts) return null;
    const prev = h.earlier[h.earlier.length - 1];
    const scanned = new Date(prev.scanned_at);
    const sameDay = scanned.toDateString() === new Date().toDateString();
    const since = sameDay
      ? t("changeSinceToday")
      : t("changeSince", scanned.toLocaleDateString(LOCALES[lang] || "en-SG", { day: "numeric", month: "short" }));
    const amounts = h.amount_before != null && h.amount_now != null && h.amount_before !== h.amount_now
      ? el("div", { class: "change-amounts" },
          el("span", { class: "change-old" }, money(h.amount_before)),
          icon("arrowRight", "change-arrow"),
          el("span", { class: "change-new" }, money(h.amount_now)),
        )
      : null;
    return el("section", { class: "change-card" },
      el("div", { class: "change-head" }, icon("history"), el("h2", {}, t("changeTitle", h.count))),
      el("p", { class: "change-since" }, since),
      amounts,
      el("p", { class: "change-meta" }, [parts.change, dueShown ? null : parts.due].filter(Boolean).join(" · ")),
    );
  }

  // What to do, at the top of an ordinary letter's result: the amount and the date, big, before the
  // summary (audit M1: on a phone they used to start 876 px down). Only when the letter has one of
  // them; never on a scam. The amount is "owed or billed" (schemas.py), so it reads "Pay $X". With a
  // date and no amount, the plan's own task for that date says what to do.
  // The end of a letter: say it's kept (the Family list has it, with its steps), then Done goes
  // back to Scan. Outlined, not filled: Listen in the dock stays the one main button.
  function doneCard(scam, stored) {
    // The date only, no count: the Family badge counts letters, and a count of this letter's steps
    // would put a second, different "to do" number on screen.
    const next = scam ? null : (stored || []).filter((k) => k.status !== "done" && k.due_date).map((k) => k.due_date).sort()[0];
    const detail = next ? t("dueOn", niceDate(next)) : null;
    return el("section", { class: "group-box group-pad done-card" },
      el("div", { class: "done-saved" },
        el("span", { class: "done-check", "aria-hidden": "true" }, icon("check")),
        el("div", {},
          el("p", { class: "done-title" }, t("savedFamily")),
          detail ? el("p", { class: "done-detail" }, detail) : null,
        ),
      ),
      el("button", { type: "button", class: "btn result-done", onclick: () => idle() }, t("finish")),
    );
  }

  function todoCard(r, tasks, stored = [], photoUrl = null) {
    const x = r.extraction || {};
    const flagged = new Set(r.low_confidence || []);
    const amount = x.amount && x.amount.value != null ? money(x.amount.value) : null;
    const date = x.deadline && x.deadline.value ? x.deadline.value : null;
    if (!amount && !date) return null;
    const fact = (key, text) => el("span", { class: "todo-fact" + (flagged.has(key) ? " is-flag" : ""), "data-fact": key }, text);
    const flag = (key) => (flagged.has(key) ? el("span", { class: "badge flag" }, t("checkField")) : null);
    const left = date ? daysUntil(date) : null;
    const leftText = left == null ? null : left < 0 ? t("overdueBy", -left) : left === 0 ? t("dueTodayLong") : t("daysLeft", left);
    const task = !amount && date ? (tasks || []).find((k) => k.due_date === date) : null;
    let main, when;
    if (amount) {
      main = [...fillIn(t("todoPay"), fact("amount", amount)), flag("amount")];
      when = date ? [...fillIn(t("todoBy"), fact("deadline", niceDate(date))), " ", el("span", { class: "todo-left" }, `· ${leftText}`), flag("deadline")] : null;
    } else if (task) {
      main = task.title;
      when = [...fillIn(t("todoBy"), fact("deadline", niceDate(date))), " ", el("span", { class: "todo-left" }, `· ${leftText}`), flag("deadline")];
    } else {
      main = [fact("deadline", niceDate(date)), flag("deadline")];
      when = leftText;
    }
    // Remind me: the saved task for this date, as the phone's own calendar entry (the same .ics
    // as "Add to calendar" in Family). No date, or no open task with one: no button.
    const open = (stored || []).filter((k) => k.due_date && k.status !== "done");
    const remind = date ? open.find((k) => k.due_date === date) || open[0] : null;
    const remindBtn = remind
      ? el("a", {
          class: "btn todo-remind",
          href: `/api/households/${encodeURIComponent(hid)}/tasks/${encodeURIComponent(remind.id)}/calendar.ics`,
        }, icon("bell"), el("span", {}, t("remindMe")))
      : null;
    // On the letter: the senior's photo full screen, with a band on the lines this card was read
    // from. It replaces the From the letter card that sat at the foot of the result: the proof is
    // one tap away from the claim instead of a card most people never scrolled to.
    const marks = factMarks(x, amount ? ["amount", "deadline"] : ["deadline"]);
    const letterBtn = photoUrl
      ? el("button", { type: "button", class: "btn todo-letter", onclick: () => openPhoto(photoUrl, marks) },
          icon("doc"), el("span", {}, t("onTheLetter")))
      : null;
    return el("section", { class: "todo-card" },
      el("div", { class: "todo-head" }, icon("listChecks"), el("h2", {}, t("whatToDo"))),
      el("p", { class: "todo-main" + (task ? " is-task" : "") }, main),
      when ? el("p", { class: "todo-when" + (left != null && left < 0 ? " is-late" : "") }, icon("clock", "todo-clock"), when) : null,
      remindBtn || letterBtn ? el("div", { class: "todo-actions" }, remindBtn, letterBtn) : null,
    );
  }

  // ---------- result reveal ----------
  // When the explanation arrives, the result doesn't just appear. An ordinary letter: the cards
  // rise in order, then the highlighter passes over the amount and the date in What to do and fades (it must
  // not stay, or it would read as the yellow "Check" flag). A scam: the warning holds alone in
  // the middle of the screen for about a second, then moves up to its place as the reasons and
  // everything else come in. Both are skipped with reduced motion.
  function rise(node, delayS) {
    node.classList.add("reveal-rise");
    node.style.animationDelay = `${delayS}s`;
    const done = (e) => {
      if (e.target !== node) return;
      node.removeEventListener("animationend", done);
      node.classList.remove("reveal-rise");
      node.style.animationDelay = "";
    };
    node.addEventListener("animationend", done);
  }

  function revealResult(stack, scamBanner) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const kids = [...stack.children].filter((k) => !k.classList.contains("sr-only")); // the hidden H1 doesn't rise
    scroll.scrollTop = 0;

    if (!scamBanner) {
      kids.forEach((k, i) => rise(k, 0.05 + i * 0.12));
      rise(dockSlot, 0.05 + Math.min(kids.length, 4) * 0.12);
      const sweepAt = 0.05 + 0.12 + 0.5; // once the What to do card (second, under the sender) has landed
      ["amount", "deadline"].forEach((key, n) => {
        const value = stack.querySelector(`.todo-card .todo-fact:not(.is-flag)[data-fact="${key}"]`);
        if (!value) return;
        const mark = el("span", { class: "fact-hl", "aria-hidden": "true" });
        mark.style.animationDelay = `${sweepAt + n * 0.35}s, ${sweepAt + 2}s`;
        mark.addEventListener("animationend", (e) => { if (e.animationName === "reveal-fade") mark.remove(); });
        value.append(mark);
      });
      return;
    }

    // Scam: verdict first. The reasons start folded away, so the warning is short while it holds.
    const HOLD_MS = 1700;
    const reasons = scamBanner.querySelector(".reasons");
    if (reasons) {
      const full = reasons.scrollHeight;
      reasons.classList.add("is-folding");
      const unfold = reasons.animate(
        [{ maxHeight: "0px", opacity: 0, marginTop: "0px" }, { maxHeight: `${full}px`, opacity: 1 }],
        { duration: 400, delay: HOLD_MS, easing: "ease", fill: "backwards" },
      );
      unfold.finished.then(() => reasons.classList.remove("is-folding")).catch(() => {});
    }
    const box = scroll.getBoundingClientRect();
    const b = scamBanner.getBoundingClientRect();
    const dy = Math.max(0, Math.round((box.height - b.height) / 2 - (b.top - box.top)));
    const held = `translateY(${dy}px) scale(1.06)`;
    scamBanner.animate([
      { opacity: 0, transform: `translateY(${dy}px) scale(0.9)`, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
      { opacity: 1, transform: held, offset: 0.16, easing: "linear" },
      { opacity: 1, transform: held, offset: 0.64, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
      { opacity: 1, transform: "none" },
    ], { duration: HOLD_MS + 100 });
    kids.filter((k) => k !== scamBanner).forEach((k, i) => rise(k, HOLD_MS / 1000 + 0.1 + i * 0.1));
    rise(dockSlot, HOLD_MS / 1000);
  }

  // Leaving a letter before it's explained (Cancel, Back, the tabs) deletes it, so a half-read
  // letter never sits in Family. keepalive lets the request finish as the page moves on.
  function dropLetter(lid) {
    fetch(`/api/households/${encodeURIComponent(hid)}/letters/${encodeURIComponent(lid)}`, { method: "DELETE", keepalive: true })
      .catch(() => {});
  }

  // While a letter is read: Cancel in the dock from the start, and after 6 s a line saying long
  // letters take longer. Cancel and Back both go to idle(), whose stopMedia() runs cancel().
  function waitAids(statusNode, startedAt = Date.now(), onCancel = null) {
    const ctl = new AbortController();
    const line = el("p", { class: "read-wait" }, icon("clock"), el("span", {}, t("takesLonger")));
    const timer = setTimeout(() => {
      if (ctl.signal.aborted || !statusNode.isConnected) return;
      statusNode.append(line);
      announce(t("takesLonger"));
    }, Math.max(0, 6000 - (Date.now() - startedAt)));
    hidePlayerBar();
    dockSlot.replaceChildren(
      el("button", { type: "button", class: "btn dock-main", onclick: () => idle() }, icon("x"), el("span", {}, t("cancel"))));
    dockSlot.classList.remove("hidden");
    const quiet = () => { if (announcer.textContent === t("takesLonger")) announcer.textContent = ""; };
    return {
      signal: ctl.signal,
      done() {
        clearTimeout(timer);
        quiet();
        line.remove();
        dockSlot.classList.add("hidden");
        dockSlot.replaceChildren();
      },
      cancel() { clearTimeout(timer); quiet(); ctl.abort(); if (onCancel) onCancel(); },
    };
  }

  async function read(file) {
    stopMedia();
    clearPreview();
    renderHeader({ showBack: true, showLangSelect: true });
    // On a wide screen the reading and result screens use two columns, the photo on the left (see .is-wide).
    app.classList.add("is-wide");
    scroll.className = "app-scroll is-fit";
    scroll.scrollTop = 0;

    try { previewUrl = URL.createObjectURL(file); } catch {}
    const stage = previewUrl
      ? el("div", { class: "scan-stage" },
          el("img", { class: "scan-stage-img", src: previewUrl, alt: "", onerror: () => stage.remove() }))
      : null;
    const glow = stage ? scanGlow(stage) : null;
    const steps = progress(LETTER_STEPS, true, (i) => { if (glow) glow.show(i); });
    steps.go(0);

    const wrap = el("div", { class: "scan-wrap" }, stage, steps.node, photoPromise());
    scroll.replaceChildren(wrap);
    screenReady(t("scanTitle"), wrap);
    const startedAt = Date.now();
    const aids = waitAids(steps.node, startedAt);
    const cleanup = () => { steps.stop(); aids.cancel(); };
    activeScanCleanup = cleanup;
    const gone = () => myToken !== viewToken || aids.signal.aborted;

    const { file: upload, fp } = await prepare(file);
    if (gone()) return;
    steps.run(1, 2);
    const sendLetter = () => {
      const form = new FormData();
      form.append("file", upload);
      if (fp) form.append("fingerprint", fp);
      form.append("language", lang);
      // Not aborted on Cancel: the server would make the letter anyway, so we wait for its ID to delete it.
      return api(`/api/households/${encodeURIComponent(hid)}/letters`, { method: "POST", body: form });
    };

    let r;
    try {
      r = await sendLetter();
    } catch (e) {
      if (gone()) return;
      if (e.status === 503) {
        try { r = await sendLetter(); }
        catch (e2) { if (gone()) return; return idle(e2.message); }
      } else {
        return idle(e.message);
      }
    } finally {
      steps.stop();
      if (activeScanCleanup === cleanup) activeScanCleanup = null;
    }
    if (gone()) { dropLetter(r.letter_id); return; }
    aids.done();

    scroll.className = "app-scroll";
    const planSlot = el("div", { class: "stack-md" });
    // Left column on a wide screen: the photo (hidden on a phone).
    const photo = previewUrl
      ? el("figure", { class: "result-photo" }, photoOpener(previewUrl, "photo-open"))
      : null;
    const side = el("div", { class: "result-side stack-md" }, photo);
    const resultStack = el("div", { class: "stack-md result-grid" }, planSlot, side);
    scroll.replaceChildren(resultStack);
    plan(r.letter_id, resultStack, planSlot, side, r.cached, r, photo, startedAt);
  }

  // The top of an ordinary letter's result: who sent it, and the scam check's finding. Never
  // "safe" or "genuine": only that no scam signs were found. A medium or high risk has no line here
  // (high gets the red warning instead).
  // The badge shows the kind of sender (hospital, HDB, CPF…) only when the scam check is clear. A
  // medium risk gets the check-first shield instead, so a doubtful letter never wears the icon of
  // the body it names; a high risk has no sender row at all.
  function senderBadge(name, letterType, level) {
    const clear = level === "none" || level === "low";
    const kind = clear ? senderKind(name, letterType) : null;
    if (level === "medium") return el("span", { class: "sender-avatar has-icon is-check-first", "aria-hidden": "true" }, duoIcon("shieldCheckFirst"));
    if (kind) return el("span", { class: "sender-avatar has-icon", "aria-hidden": "true", "data-kind": kind }, duoIcon(kind));
    return el("span", { class: "sender-avatar", "aria-hidden": "true" }, initialsOf(name));
  }

  // `signs`: scam signs code found (app/scam_signals.py). Any at all, and the screen no longer
  // says "no scam signs found", even when the model saw none.
  function senderRow(x, risk, demoChip, signs = [], saved = false) {
    const raw = x.sender && x.sender.value;
    const named = tidyName(raw);
    const name = named || t("letterDefault");
    const clear = risk && (risk.level === "none" || risk.level === "low") && !signs.length;
    return el("section", { class: "sender-row" },
      senderBadge(raw || "", x.letter_type, risk && risk.level),
      el("div", { class: "sender-body" },
        el("h1", { class: "sender-name", lang: named ? letterLangOf(x) : null }, name),
        clear ? el("p", { class: "sender-check" }, duoIcon("shieldOk"), el("span", {}, t("noScamSigns"))) : null,
        // Said up here rather than in a card at the foot of the page, so she sees it without scrolling.
        saved ? el("p", { class: "sender-saved" }, icon("check"), el("span", {}, t("savedFamily"))) : null,
      ),
      demoChip,
    );
  }

  function aboutRow(iconName, label, value, { action = null, lang: valueLang = null } = {}) {
    return el("div", { class: "about-row" },
      el("span", { class: "about-icon" }, icon(iconName)),
      el("div", { class: "about-body" },
        el("div", { class: "about-label" }, label),
        el("div", { class: "about-value", lang: valueLang }, value),
      ),
      action,
    );
  }

  function copyButton(text, what) {
    const label = el("span", {}, t("copy"));
    const mark = icon("copy");
    const btn = el("button", { type: "button", class: "btn compact about-copy", "aria-label": `${t("copy")}: ${what}` }, mark, label);
    let timer = null;
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); } catch { return; }
      clearTimeout(timer);
      btn.replaceChildren(icon("check"), label);
      label.textContent = t("copiedShort");
      announce(t("copiedShort"));
      timer = setTimeout(() => { btn.replaceChildren(mark, label); label.textContent = t("copy"); }, 2000);
    });
    return btn;
  }

  // About this letter: the reference to quote on the phone, then what the letter means. A plan
  // with `sections` (how to pay, what happens if not, help if paying is hard) shows them as rows
  // in place of the paragraph. They must come from the plan, in the reader's language: the letter's
  // own if_ignored and help_offered are in the letter's language.
  const SECTION_ROWS = [["how_to_pay", "creditCard", "howToPay"], ["if_ignored", "alert", "ifIgnored"], ["if_hard", "heartHandshake", "ifHard"]];
  // A block of the result screen that starts closed; its title row is the tap target.
  function resultFold(name, iconName, title, ...content) {
    return stampDetails(el("details", { class: `result-fold fold-${name}` },
      el("summary", {}, icon(iconName), el("span", { class: "result-fold-title" }, title), icon("chevronDown", "chev")),
      el("div", { class: "result-fold-body" }, ...content.filter(Boolean)),
    ));
  }

  function aboutCard(x, planBody, demoChip, head = true) {
    const ref = x.reference_no && x.reference_no.value;
    const sections = planBody.sections && typeof planBody.sections === "object" ? planBody.sections : {};
    const rows = SECTION_ROWS
      .filter(([key]) => typeof sections[key] === "string" && sections[key].trim())
      .map(([key, iconName, label]) => aboutRow(iconName, t(label), sections[key].trim(), { lang: planBody.language }));
    return el("section", { class: "about-card" },
      head ? el("div", { class: "card-head" }, icon("doc"), el("h2", {}, t("aboutLetter")), demoChip) : null,
      // A long reference breaks only after its / or -, never inside a run of digits.
      ref ? aboutRow("hash", t("reference"), String(ref).split(/(?<=[/\-])/).flatMap((bit, i) => (i ? [el("wbr"), bit] : [bit])),
        { action: copyButton(String(ref), t("reference")) }) : null,
      rows.length ? rows : el("p", { class: "reading-text about-text", lang: planBody.language }, planBody.explanation),
    );
  }

  function photoRowButton(url) {
    const thumb = el("img", { class: "photo-row-thumb", src: url, alt: "" });
    const row = el("button", { type: "button", class: "photo-row", onclick: () => openPhoto(url) },
      thumb, el("span", { class: "photo-row-label" }, t("yourPhoto")), icon("maximize"));
    thumb.addEventListener("error", () => row.remove());
    return row;
  }

  // The same result again in the new language. The plan is saved on the letter, so asking for it
  // again makes no model call and brings back any steps ticked since; if that fails, the copy
  // already on the phone is used.
  async function redrawResult() {
    const { lid, r, photo, readCached } = shownResult;
    let p = shownResult.p;
    try { p = await api(`/api/letters/${encodeURIComponent(lid)}/plan`, { method: "POST" }); } catch {}
    if (myToken !== viewToken || !shownResult || shownResult.lid !== lid || !shownResult.stack.isConnected) return;
    document.documentElement.lang = lang;
    renderHeader({ showBack: true, showLangSelect: true });
    updateTabs();
    app.classList.add("is-wide");
    const planSlot = el("div", { class: "stack-md" });
    const side = el("div", { class: "result-side stack-md" }, photo);
    const resultStack = el("div", { class: "stack-md result-grid" }, planSlot, side);
    scroll.replaceChildren(resultStack);
    plan(lid, resultStack, planSlot, side, readCached, r, photo, Date.now(), p);
  }

  async function plan(lid, resultStack, planSlot, side, readCached, r = {}, photo = null, startedAt = Date.now(), known = null) {
    const letterLang = letterLangOf(r.extraction);
    let p = known; // a redraw (the language changed) already has the saved plan
    if (!p) {
      const steps = progress(LETTER_STEPS, true);
      planSlot.replaceChildren(el("div", { class: "group-box group-pad" }, steps.node));
      steps.run(3, 4);
      const aids = waitAids(steps.node, startedAt, () => dropLetter(lid));
      const cleanup = () => { steps.stop(); aids.cancel(); };
      activeScanCleanup = cleanup;
      try {
        p = await api(`/api/letters/${encodeURIComponent(lid)}/plan`, { method: "POST", signal: aids.signal });
      } catch (e) {
        steps.stop();
        if (myToken !== viewToken || aids.signal.aborted) return;
        aids.done();
        // Leaving from the error (Back, the tabs) still deletes the half-read letter; Try again replaces this.
        if (activeScanCleanup === cleanup) activeScanCleanup = () => dropLetter(lid);
        planSlot.replaceChildren(
          el("div", { class: "group-box group-pad stack-sm" },
            el("p", { class: "error", role: "alert" }, e.message),
            el("button", {
              type: "button",
              class: "btn primary",
              onclick: () => plan(lid, resultStack, planSlot, side, readCached, r, photo),
            }, t("tryAgain")),
          ),
        );
        return;
      }
      steps.stop();
      if (myToken !== viewToken || aids.signal.aborted) return;
      if (activeScanCleanup === cleanup) activeScanCleanup = null;
      aids.done();
    }

    refreshTaskBadge();

    const scam = p.plan.scam_risk.level === "high";
    const scamBanner = scam
      ? el("div", { class: "scam-alert", role: "alert" },
          el("div", { class: "scam-alert-head" },
            el("div", { class: "scam-alert-icon" }, icon("alert")),
            el("h1", { class: "scam-alert-title" }, t("scamHeading")),
          ),
          el("div", { class: "scam-alert-row" }, mascot("stop", "scam-mascot"), el("p", { class: "scam-alert-body" }, t("scam"))),
          p.plan.scam_risk.reasons && p.plan.scam_risk.reasons.length
            ? el("ul", { class: "reasons" }, p.plan.scam_risk.reasons.map((reason) => el("li", {}, reason)))
            : null,
        )
      : null;

    const x = r.extraction || {};
    const cached = !!(r.cached || p.cached);
    const demoChip = () => (cached ? el("span", { class: "badge cached demo-chip" }, t("demo")) : null);

    const schemesSection = !scam && p.schemes && p.schemes.length
      ? el("section", { class: "schemes-plain" }, schemesList(p.schemes, true))
      : null;

    const sender = tidyName(x.sender && x.sender.value) || t("letterDefault");
    // What to do carries the photo (On the letter). Without that card (a scam, or a letter with no
    // amount or date), a phone gets a Your photo row instead, since the side column's photo is hidden there.
    const photoUrl = photo && photo.querySelector("img") ? photo.querySelector("img").src : null;
    const todo = scam ? null : todoCard(r, p.plan.tasks, p.tasks, photoUrl);
    if (photoUrl && !(todo && todo.querySelector(".todo-letter")) && !side.querySelector(".photo-row")) {
      side.append(photoRowButton(photoUrl));
    }
    // With a What to do card, the details and the questions start folded (Yu's pick, 9 Dec): the
    // page closes at about one screen, and "Saved to Family" sits under the sender instead of in a
    // Done card at the foot. A scam, or a letter with nothing to do, keeps everything open.
    const fold = !scam && !!todo;
    const questions = p.plan.suggested_questions || [];
    shownResult = { lid, r, p, photo, readCached, stack: resultStack };
    resultStack.replaceChildren(
      ...[
        // A scam's sender is whoever it pretends to be, so it gets no name badge: the warning leads.
        scam ? null : senderRow(x, p.plan.scam_risk, demoChip(), p.scam_signals || [], fold),
        scamBanner,
        todo,
        scam ? null : changeCard(r.history, r.extraction, !!(todo && todo.querySelector(".todo-when"))),
        ...(fold
          ? [
              resultFold("about", "doc", t("aboutLetter"), aboutCard(x, p.plan, null, false), schemesSection),
              resultFold("ask", "question", t("askHeading"), askArea(lid, questions, letterLang, false)),
            ]
          : [aboutCard(x, p.plan, scam ? demoChip() : null), schemesSection, askArea(lid, questions, letterLang)]),
        side.children.length ? side : null,
        fold ? null : doneCard(scam, p.tasks),
      ].filter(Boolean),
    );

    // Thumb-zone primary dock: one main button per screen (Listen, or Call ScamShield on a scam).
    dockSlot.classList.remove("hidden");
    if (scam) {
      dockSlot.replaceChildren(
        el("a", { class: "btn danger dock-main", href: "tel:1799" }, icon("phone"), el("span", {}, t("callScamShield"))),
        speakButton(`/api/letters/${encodeURIComponent(lid)}/speech`, "btn dock-side", { prefetch: true, compact: true, bar: true, text: p.plan.explanation, textLang: p.plan.language }),
      );
    } else {
      dockSlot.replaceChildren(...[
        speakButton(`/api/letters/${encodeURIComponent(lid)}/speech`, "btn primary dock-main", { prefetch: true, bar: true, text: p.plan.explanation, textLang: p.plan.language }),
        sendButton(),
      ].filter(Boolean));
    }
    revealResult(resultStack, scamBanner);
    screenReady(scam ? t("scamHeading") : sender);
  }

  // Which voice can read `text`: from its script, since a letter keeps the language it was read in
  // even after the app's language changes. Latin script is English or Malay, whichever she reads.
  const scriptLang = (text) => /[\u3400-\u9fff]/.test(text) ? "zh" : /[\u0b80-\u0bff]/.test(text) ? "ta"
    : lang === "ms" ? "ms" : "en";

  // Listen / answer audio. Streams first (sound in a few seconds), falls back to the
  // whole-file route (which itself falls back to the demo cache), then to the phone's own voice
  // reading `text`, if the phone has one for her language. Tap again to pause.
  function speakButton(path, cls, { autoplay = false, prefetch = false, compact = false, bar = false, errorNote = null, text = "", textLang = null } = {}) {
    let f = prefetch ? Player.feed(path + "/stream") : null;
    let playing = null, loading = false;
    const label = el("span", {}, t("listen"));
    const btn = el("button", {
      type: "button",
      class: cls,
      "aria-label": compact ? t("listen") : null,
    }, icon("play"), compact ? null : label);

    const show = (state) => {
      const text = { playing: t("pause"), loading: t("gettingAudio"), failed: t("tryAgain") }[state] || t("listen");
      label.textContent = text;
      if (state === "loading") {
        btn.setAttribute("aria-busy", "true");
        if (compact) {
          btn.replaceChildren(loader());
          btn.setAttribute("aria-label", text);
        } else {
          btn.replaceChildren(loader(), label);
        }
      } else {
        btn.removeAttribute("aria-busy");
        // replaceChildren() would print a null as the text "null", so an icon-only button passes none.
        btn.replaceChildren(icon({ playing: "pause", failed: "rotateCcw" }[state] || "play"), ...(compact ? [] : [label]));
        if (compact) btn.setAttribute("aria-label", text);
      }
    };

    const hooks = {
      onBegin: (h) => { playing = h; if (bar) { showPlayerBar(h); showSubtitles(h, text, textLang || scriptLang(text)); } },
      onStart: () => show("playing"),
      onEnd: () => { if (bar) hidePlayerBar(playing); playing = null; show("idle"); },
    };

    async function play() {
      if (!f || (f.done && f.error)) f = Player.feed(path + "/stream");
      if (errorNote) errorNote.classList.add("hidden");
      loading = true;
      show("loading");
      try {
        try {
          await Player.follow(f, hooks);
        } catch (e) {
          if (myToken !== viewToken) return;
          if (Player.current && Player.current !== playing) return; // another button took over
          show("loading");
          try {
            await Player.playBlob(await api(path, { method: "POST" }), hooks);
          } catch (e2) {
            if (!text || myToken !== viewToken) throw e2;
            if (Player.current && Player.current !== playing) return;
            // No progress bar: the phone's voice can't report where it has got to. Subtitles
            // still show: it says one line at a time, so the line on screen is exact.
            await Player.speakText(text, scriptLang(text), { ...hooks, onBegin: (h) => { playing = h; if (bar) showSubtitles(h, text, scriptLang(text)); } });
          }
        }
      } catch (e) {
        if (myToken !== viewToken) return;
        // Say what went wrong beside the button, and turn the button itself into the retry,
        // so its label never holds an error sentence.
        show("failed");
        if (errorNote) {
          errorNote.replaceChildren(icon("volumeX"), el("span", {}, t("audioFailed")));
          errorNote.classList.remove("hidden");
        }
        announce(t("audioFailed"));
      } finally {
        loading = false;
      }
    }

    btn.addEventListener("click", () => {
      Player.unlock();
      if (loading && !(playing && playing.started)) return;
      if (playing && Player.current === playing && !playing.stopped) {
        if (playing.paused) { playing.resume(); show("playing"); } else { playing.pause(); show("paused"); }
        return;
      }
      play();
    });

    if (autoplay) setTimeout(() => { if (myToken === viewToken) play(); }, 0);
    return btn;
  }

  function askArea(lid, questions, letterLang, head = true) {
    const answers = el("div", { class: "answers-list" });
    const err = el("p", { class: "error", role: "alert" });
    const micLabel = el("span", {}, t("ask"));
    const mic = el("button", { type: "button", class: "btn ask-mic" }, icon("mic"), micLabel);
    const chips = questions.length
      ? el("div", { class: "chips" },
          questions.map((q) => el("button", {
            type: "button",
            class: "chip ask-q",
            onclick: () => {
              if (busy) return;
              Player.stopCurrent();
              Player.unlock();
              send({ question: q });
            },
          }, el("span", {}, q), icon("chevronRight", "ask-q-chev"))))
      : null;
    let rec = null, timer = null, busy = false;

    function setMic(state) {
      mic.classList.toggle("recording", state === "rec");
      micLabel.textContent = state === "rec" ? t("doneAsking") : state === "busy" ? t("thinking") : t("ask");
      if (state === "rec") {
        mic.replaceChildren(el("span", { class: "rec-dot", "aria-hidden": "true" }), icon("stop"), micLabel);
      } else {
        mic.replaceChildren(icon("mic"), micLabel);
      }
      setBusy(mic, state === "busy", () => thinker("hear"));
    }

    mic.addEventListener("click", async () => {
      if (busy) return;
      Player.stopCurrent(); // stop any playing or paused audio
      err.textContent = "";
      if (rec) {
        clearTimeout(timer);
        const wav = rec.stop(); // frees the mic and puts the audio session back to playback
        rec = null;
        activeRecCleanup = null;
        Player.unlock(); // after the recording, so the spoken answer can play when it arrives
        if (!wav) { setMic("idle"); err.textContent = t("tooShort"); return; }
        return send({ audio: wav });
      }
      // Unlock inside the tap too, in case the 30 s timer ends the recording (no tap then).
      // Voice.start switches the session to play-and-record before its first await.
      Player.unlock();
      try { rec = await Voice.start(); } catch { err.textContent = t("noMic"); return; }
      activeRecCleanup = () => {
        clearTimeout(timer);
        if (rec) { rec.cancel(); rec = null; }
      };
      setMic("rec");
      timer = setTimeout(() => rec && mic.click(), Voice.MAX_SECONDS * 1000);
    });

    async function send({ question, audio }) {
      if (busy) return;
      busy = true;
      err.textContent = "";
      setMic("busy");
      const steps = progress(audio ? ["hearing", "looking", "answering"] : ["looking", "answering"]);
      const pending = el("div", { class: "answer-item" },
        question ? el("p", { class: "answer-q" }, `“${question}”`) : null,
        steps.node,
      );
      steps.run(0, audio ? 2 : 1);
      answers.append(pending);
      pending.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const form = new FormData();
      if (audio) form.append("audio", audio, "question.wav"); else form.append("question", question);
      try {
        const a = await api(`/api/letters/${encodeURIComponent(lid)}/ask`, { method: "POST", body: form });
        if (myToken !== viewToken) return;
        pending.replaceWith(answerCard(a, letterLang));
        announce(a.answer);
      } catch (e) {
        pending.remove();
        err.textContent = e.message;
      } finally {
        steps.stop();
        busy = false;
        setMic("idle");
      }
    }

    return el("section", {},
      head ? el("div", { class: "section-head" }, el("h2", {}, t("askHeading"))) : null,
      el("div", { class: "ask-box" },
        chips,
        mic,
        err,
        answers,
      ),
    );
  }

  function answerCard(a, letterLang) {
    const speakError = el("p", { class: "speak-error hidden" });
    return el("div", { class: "answer-item" },
      a.question ? el("p", { class: "answer-q" }, `“${a.question}”`) : null,
      el("p", { class: "answer-a", lang }, a.answer),
      a.source_quote ? quoteChip(a.source_quote, letterLang, t("fromLetter")) : null,
      a.cached ? el("div", { class: "badge-row" }, el("span", { class: "badge cached" }, t("cached"))) : null,
      el("div", { class: "answer-actions" }, speakError,
        speakButton(`/api/answers/${encodeURIComponent(a.id)}/speech`, "btn compact", { autoplay: true, errorNote: speakError, text: a.answer }),
      ),
    );
  }

  // Every Send button on screen, so naming the helper from one relabels them all.
  const sendRelabels = new Set();
  function sendButton() {
    if (!isOwner(household)) return null; // a helper's link reads letters; sending is the senior's
    // One person with their own link: their name. Several, or none yet: "Send to family".
    const sendName = () => {
      const ms = household.members || [];
      return ms.length === 1 && !household.caregiver_name ? ms[0].name : "";
    };
    const labelFor = () => t("sendTo", sendName());
    const label = el("span", {}, labelFor());
    const button = el("button", {
      type: "button",
      class: "btn dock-side dock-send",
      onclick: async () => {
        try {
          const how = await shareFamily(hid, household, () => sendRelabels.forEach((fn) => fn()));
          if (how !== "copied") return;
          announce(t("copied"));
          label.textContent = t("copied");
          setTimeout(() => { label.textContent = labelFor(); }, 2000);
        } catch {}
      },
    }, icon("users"), label);
    const relabel = () => {
      if (!button.isConnected) return sendRelabels.delete(relabel);
      label.textContent = labelFor();
    };
    sendRelabels.add(relabel);
    return button;
  }

  updateTabs();
  refreshTaskBadge();
  stopJoinWatch = watchJoins(hid, household, myToken, updateTabs);
  idle();
}

// ---------- family ----------
// "Keep your letters": asked once per household, after its first letter. On a shared phone the
// answer lives only in this tab, so the household's ID isn't left behind on the device.
const keptKey = (hid) => `lp_kept_${hid}`;
function keptLink(hid) {
  try { return !!(sessionStorage.getItem(keptKey(hid)) || localStorage.getItem(keptKey(hid))); } catch { return false; }
}
function markKept(hid) {
  try { (ownDevice() ? localStorage : sessionStorage).setItem(keptKey(hid), "1"); } catch {}
}

// The taps for adding a web page to the home screen, where the browser can't do it for us:
// Safari's Share menu on an iPhone or iPad, the browser's menu elsewhere.
function installSheet(onDone) {
  const before = document.activeElement;
  const steps = isIOS()
    ? [[t("installIos1"), icon("shareIos", "install-share")], [t("installIos2")], [t("installIos3")]]
    : [[t("installOther1")], [t("installOther2")]];
  const doneBtn = el("button", { type: "button", class: "btn primary", onclick: () => close(true) }, t("installDone"));
  const sheet = el("section", { class: "helper-sheet install-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "install-q" },
    el("h2", { id: "install-q" }, t("installTitle")),
    el("ol", { class: "install-steps" }, ...steps.map((parts) => el("li", {}, el("span", {}, ...parts)))),
    doneBtn);
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(false); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(false); };
  function close(done) {
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    if (before && before.isConnected && before.focus) before.focus();
    if (done && onDone) onDone();
  }
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  doneBtn.focus();
}

// ---------- phone reminders ----------
// A helper's Remind goes three ways: a note on the step (always), a notification on the senior's
// phones that turned reminders on (Web Push, sent by the server), and, if the helper wants, a
// WhatsApp message they send themselves. The sheet says which happened and offers WhatsApp.
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let pushKeyAsk = null; // the server's key, asked once per page; null when reminders aren't set up
const pushKey = () => (pushKeyAsk ||= api("/api/push/key").then((r) => r.key).catch(() => null));
const pushAskedKey = (hid) => `lp_push_${hid}`;
function pushAsked(hid) {
  try { return !!localStorage.getItem(pushAskedKey(hid)); } catch { return true; }
}
function markPushAsked(hid, value = "no") {
  try { localStorage.setItem(pushAskedKey(hid), value); } catch {}
}
// This phone's id while it gets reminders for this family (turnOnPush keeps it); null otherwise.
function pushPhoneId(hid) {
  let v = null;
  try { v = localStorage.getItem(pushAskedKey(hid)); } catch {}
  return v && v !== "no" && v !== "off" ? v : null;
}
// Off for this family only: the server forgets this phone. The browser keeps its push address, so
// another family on the same phone keeps its reminders.
async function turnOffPush(hid) {
  const pid = pushPhoneId(hid);
  if (pid) await api(`/api/households/${encodeURIComponent(hid)}/push/${encodeURIComponent(pid)}`, { method: "DELETE" });
  markPushAsked(hid, "off");
}

// The reminders card turns into its own confirmation, holds, then leaves, and the letters glide up
// into its place. Opacity and transform do the work; the two height changes are short and eased so
// nothing below jumps. A finger or pointer on the card, or focus in it, holds it there. With reduced
// motion the words swap and the card fades out, with nothing moving. Returns { finish } to end early.
function celebratePush(card, oldBody, newBody, onEnd) {
  const still = motionReduced();
  const HOLD_MS = 4500;
  const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"; // quick start, soft landing: things appearing
  const EASE_MOVE = "cubic-bezier(0.4, 0, 0.2, 1)"; // gentle start and stop: the list below moving
  let timer = null, left = HOLD_MS, since = 0, ended = false;
  const done = (a) => a.finished.catch(() => {});

  const finish = async () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    if (!card.isConnected) return;
    if (still) {
      await done(card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }));
    } else {
      const fade = card.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.96)" }],
        { duration: 260, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      await new Promise((ok) => setTimeout(ok, 140)); // the list starts moving up while the card is still fading
      const cs = getComputedStyle(card);
      const box = (h, mb, pt, pb, bt, bb) => ({ height: h, marginBottom: mb, paddingTop: pt, paddingBottom: pb, borderTopWidth: bt, borderBottomWidth: bb });
      await done(card.animate([
        box(`${card.offsetHeight}px`, cs.marginBottom, cs.paddingTop, cs.paddingBottom, cs.borderTopWidth, cs.borderBottomWidth),
        box("0px", "0px", "0px", "0px", "0px", "0px"),
      ], { duration: 420, easing: EASE_MOVE, fill: "forwards" }));
      await done(fade);
    }
    if (card.isConnected) onEnd();
  };
  const run = () => { if (ended || timer) return; since = Date.now(); timer = setTimeout(finish, left); };
  const hold = () => { if (!timer) return; clearTimeout(timer); timer = null; left = Math.max(1500, left - (Date.now() - since)); };
  card.addEventListener("pointerenter", hold);
  card.addEventListener("pointerleave", run);
  card.addEventListener("focusin", hold);
  card.addEventListener("focusout", (e) => { if (!card.contains(e.relatedTarget)) run(); });

  (async () => {
    if (still) { oldBody.replaceWith(newBody); run(); return; }
    const from = card.offsetHeight;
    await done(oldBody.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-6px)" }],
      { duration: 180, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }));
    if (!card.isConnected) return;
    oldBody.replaceWith(newBody);
    const to = card.offsetHeight;
    card.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 400, easing: EASE_MOVE });
    newBody.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 360, delay: 60, easing: EASE_OUT, fill: "backwards" });
    const mark = newBody.querySelector(".push-done-mark");
    if (mark) {
      mark.animate([{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.55 }, { transform: "scale(1)", opacity: 1 }],
        { duration: 520, delay: 80, easing: EASE_OUT, fill: "backwards" });
      const [ring, tick] = mark.querySelectorAll("circle, path");
      ring.setAttribute("transform", "rotate(-90 12 12)"); // the ring draws from the top, clockwise
      for (const [line, delay, ms] of [[ring, 120, 480], [tick, 460, 300]]) {
        line.setAttribute("pathLength", "1");
        line.style.strokeDasharray = "1";
        line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
          { duration: ms, delay, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "backwards" });
      }
    }
    run();
  })();
  return { finish };
}
const b64uBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

// The phone's own permission box, then this phone's push address saved for the senior. Resolves
// "on", "blocked" (she said no, or the phone's settings block it) or throws to show "try again".
async function turnOnPush(hid, key) {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "blocked";
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription())
    || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(key) });
  const out = await api(`/api/households/${encodeURIComponent(hid)}/push`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...sub.toJSON(), lang }),
  });
  markPushAsked(hid, out.id);
  return "on";
}

// After Remind: what reached the senior, and WhatsApp as the next step (the main one when her
// phone got nothing). The message is written in the language she reads her letters in.
function remindSheet(state, message) {
  const before = document.activeElement;
  const beforeKey = before && before.dataset && before.dataset.key; // the page redraws behind the sheet
  const got = state === "sent" || state === "recent";
  const title = { sent: t("remindPushed"), recent: t("remindRecent"), failed: t("remindFailed") }[state] || t("remindOff");
  const wa = el("a", {
    class: "btn" + (got ? "" : " primary"), href: `https://wa.me/?text=${encodeURIComponent(message)}`,
    target: "_blank", rel: "noopener", onclick: () => close(),
  }, icon("chat"), el("span", {}, got ? t("waAlso") : t("waSend")));
  const doneBtn = el("button", { type: "button", class: "btn" + (got ? " primary" : ""), onclick: () => close() }, t("installDone"));
  const sheet = el("section", { class: "helper-sheet remind-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "remind-q" },
    el("h2", { id: "remind-q" }, got ? icon("checkCircle", "remind-ok") : null, el("span", {}, title)),
    got ? null : el("p", {}, t("remindOffBody")),
    wa, doneBtn);
  const backdrop = el("div", { class: "helper-backdrop", onclick: (e) => { if (e.target === backdrop) close(); } }, sheet);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  function close() {
    document.removeEventListener("keydown", onKey);
    backdrop.inert = true;
    app.inert = false;
    playClose(backdrop, () => backdrop.remove());
    const back = before && before.isConnected ? before : beforeKey && app.querySelector(`[data-key="${CSS.escape(beforeKey)}"]`);
    if (back && back.focus) back.focus();
  }
  document.addEventListener("keydown", onKey);
  document.body.append(backdrop);
  app.inert = true;
  (got ? doneBtn : wa).focus();
}

async function familyView(hid, myToken) {
  runCleanup();
  lang = localStorage.getItem("familyLang") || storedLang();
  if (!T[lang]) lang = "en";
  document.documentElement.lang = lang;

  let household;
  try { household = await api(`/api/households/${encodeURIComponent(hid)}`); }
  catch (e) {
    if (myToken !== viewToken) return;
    return gone(e) ? goneView(hid, e) : app.replaceChildren(el("div", { class: "app-scroll" }, el("p", { class: "error" }, e.message)));
  }
  if (myToken !== viewToken) return;
  rememberReturn(location.pathname + location.search);
  rememberFamily(hid, household);

  let activeFilter = "todo"; // todo | done: letters still needing something, or finished
  let latestTasks = [];
  let latestLetters = [];
  let lastSnapshot = null;
  let confirmDeleteOpen = false;
  let confirmClearOpen = false; // "Clear all letters" asking to confirm
  let removingLetter = null; // the letter whose "Remove this letter" is asking to confirm
  const openDetails = new Set();
  // A letter card shows only its next to-do until it's opened (openCards). A step ticked on this
  // visit stays where it was (tickedHere), so ticking never moves a row under a finger.
  const openCards = new Set();
  const tickedHere = new Set();
  // "Do this next": the step just done, shown with Undo for a few seconds; the scam strip's fold.
  let justDone = null;
  let justDoneTimer = null;
  let scamOpen = false;

  let pollTimer = null;
  let headerCleanups = [];
  const runHeaderCleanups = () => { headerCleanups.forEach((fn) => { try { fn(); } catch {} }); headerCleanups = []; };
  activeCleanup = () => {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    runHeaderCleanups();
  };

  const topChrome = el("header", { class: "app-chrome-top" });
  const filterBar = el("div", { class: "filter-bar is-seg", role: "group", "aria-label": t("familyTitle") });
  const scroll = el("div", { class: "app-scroll" });
  const peopleSlot = el("div", { class: "family-people" });
  const inviteSlot = el("div", { class: "invite-slot" });
  const joinSlot = el("div", { class: "join-requests" });
  const contentBox = el("div", { class: "family-cards" });
  const firstSlot = el("div", { class: "first-slot" });
  const dangerZone = el("div", { class: "danger-zone" });
  const tabSlot = el("div");
  const topTabSlot = el("div", { class: "top-tab-slot" });
  const bottomChrome = el("div", { class: "app-chrome-bottom" }, tabSlot);

  scroll.append(el("h1", { class: "sr-only" }, t("familyTitle")), peopleSlot, joinSlot, inviteSlot, firstSlot, contentBox, dangerZone);
  app.replaceChildren(topChrome, scroll, bottomChrome);
  app.classList.add("is-wide"); // on a wide screen the letter cards sit in two columns

  // A redraw (a tick, a tab, the 5 s refresh) replaces the buttons, so focus would fall back to
  // the page. Each control carries a data-key, and the redraw focuses the one with the same key.
  const focusedKey = () => {
    const a = document.activeElement;
    return a && app.contains(a) && a.dataset ? a.dataset.key || null : null;
  };
  const refocus = (key, fallback) => {
    if (!key) return;
    const node = app.querySelector(`[data-key="${CSS.escape(key)}"]`) || (fallback && app.querySelector(fallback));
    if (node && node !== document.activeElement) node.focus({ preventScroll: true });
  };

  // The shared tab header (tabHeader), the To do / Done switch under it, and who can see the
  // letters at the top of the page.
  function renderTopChrome() {
    runHeaderCleanups();
    topChrome.replaceChildren(
      tabHeader(topTabSlot, (code) => {
        lang = code;
        localStorage.setItem("familyLang", lang);
        document.documentElement.lang = lang;
        renderTopChrome();
        if (allAsk) allAsk.relabel();
        renderContent();
        renderDangerZone();
      }, (fn) => headerCleanups.push(fn), household),
      filterBar,
    );
    // Who can see the letters, as a row of faces: a tap on one opens the list (send again,
    // remove); the owner's + opens it with the name field ready. With nobody yet the invite card
    // below asks instead, so the row stays empty (replaceChildren(null) would print "null").
    // On a helper's phone the senior comes first: these are her letters, and the row isn't just "me".
    const people = [
      ...(!isOwner(household) && household.senior_name ? [seniorPerson(household)] : []),
      ...familyPeople(household),
    ];
    const open = (opts) => familySheet(hid, household, familyChanged, opts);
    const face = (person, i) => el("li", {}, el("button", {
      type: "button", class: "family-face", "data-key": `face:${i}`, "aria-haspopup": "dialog", onclick: () => open(),
    }, faceAvatar(person), el("span", { class: "family-face-name" }, person.name)));
    peopleSlot.replaceChildren(...(people.length
      ? [el("ul", { class: "family-faces", role: "list", "aria-label": t("familyWho") },
          ...people.map(face),
          isOwner(household) ? el("li", {}, el("button", {
            type: "button", class: "family-face is-add", "data-key": "face:add", "aria-haspopup": "dialog",
            "aria-label": t("addSomeone"), onclick: () => open({ add: true }),
          }, el("span", { class: "family-avatar", "aria-hidden": "true" }, icon("plus")), el("span", { class: "family-face-name", "aria-hidden": "true" }, t("addShort")))) : null,
        )]
      : []));
  }

  function renderKeepCard() {
    const done = () => { markKept(hid); renderContent(); app.querySelector('[data-key="filter:todo"]')?.focus(); };
    inviteSlot.replaceChildren(el("section", { class: "group-box group-pad helper-invite keep-card" },
      el("div", { class: "keep-head" },
        el("span", { class: "helper-invite-icon", "aria-hidden": "true" }, icon("key")),
        el("button", { type: "button", class: "photo-prompt-close", "aria-label": t("close"), onclick: done }, icon("x")),
      ),
      el("h2", {}, t("keepTitle")),
      el("p", {}, t("keepBody")),
      el("button", {
        type: "button", class: "btn primary", "data-key": "keep-send",
        onclick: async () => {
          try {
            const how = await shareLink(`${location.origin}/?h=${encodeURIComponent(hid)}`);
            if (how === "copied") announce(t("copied"));
            done();
          } catch {} // closed the share menu: the card stays
        },
      }, icon("send"), el("span", {}, t("keepSend"))),
      isInstalled() ? null : el("button", {
        type: "button", class: "btn", "data-key": "keep-install",
        onclick: async () => {
          if (!installPrompt) { installSheet(done); return; }
          const ask = installPrompt;
          installPrompt = null; // Chrome's box opens once per prompt
          try {
            await ask.prompt();
            if ((await ask.userChoice).outcome === "accepted") done();
          } catch {}
        },
      }, icon("smartphone"), el("span", {}, t("keepInstall"))),
    ));
  }

  // "Get reminders on this phone": the senior's own phone only (a shared phone would show her
  // reminders to someone else), once someone is in the family who could remind her, and only
  // where the server is set up for it. On an iPhone, Safari can't get them: the button shows the
  // home-screen steps, and the card comes back in the home-screen app, where it works.
  let vapidKey = null;
  let pushNote = ""; // the answer to her last tap, kept on the card until she closes it
  let pushOk = false; // just turned on: the card is showing its confirmation, then leaves by itself
  let pushCard = null; // that card, while it does
  const pushOffered = () => isOwner(household) && !!vapidKey && familyNames(household).length > 0 && !pushAsked(hid)
    && (ownDevice() || isInstalled())
    && ((pushSupported() && Notification.permission !== "denied") || (isIOS() && !isInstalled()));
  function renderPushCard() {
    if (pushOk && pushCard && inviteSlot.contains(pushCard)) return; // mid-confirmation: the 5-second refresh leaves it be
    let confirming = null;
    const toList = () => app.querySelector('[data-key="filter:todo"]')?.focus({ preventScroll: true });
    const close = () => {
      if (confirming) { confirming.finish(); return; }
      markPushAsked(hid); pushNote = ""; pushOk = false; renderContent(); toList();
    };
    const turnOn = async () => {
      if (isIOS() && !isInstalled()) { installSheet(); return; }
      let out;
      try { out = await turnOnPush(hid, vapidKey); }
      catch { pushNote = t("pushFailed"); renderContent(); toList(); return; }
      if (out === "blocked") { markPushAsked(hid); pushNote = t("pushBlocked"); renderContent(); toList(); return; }
      pushNote = ""; pushOk = true;
      toList(); // the button is about to go; the confirmation is read out from its status line
      const confirmation = el("div", { class: "push-done", role: "status" },
        icon("checkCircle", "push-done-mark"),
        el("h2", {}, t("pushOn")),
        el("p", {}, t("pushOffHint")),
      );
      confirming = celebratePush(card, body, confirmation, () => { pushOk = false; pushCard = null; renderContent(); });
    };
    const blocked = pushNote && pushAsked(hid);
    const body = el("div", { class: "push-card-body" },
      el("span", { class: "helper-invite-icon", "aria-hidden": "true" }, icon("bell")),
      el("h2", {}, t("pushTitle")),
      el("p", {}, t("pushBody")),
      pushNote ? el("p", { class: "error", role: "alert" }, pushNote) : null,
      blocked ? null : el("button", { type: "button", class: "btn primary", "data-key": "push-on", onclick: turnOn },
        icon("bell"), el("span", {}, t("pushTurnOn"))),
    );
    const card = el("section", { class: "group-box group-pad helper-invite keep-card push-card" },
      el("button", { type: "button", class: "photo-prompt-close push-card-close", "aria-label": t("close"), onclick: close }, icon("x")),
      body,
    );
    pushCard = card;
    inviteSlot.replaceChildren(card);
  }

  let photoPromptErr = "";
  function renderPhotoPrompt() {
    const me = (household.members || []).find((m) => m.id === household.me);
    const seenKey = me && `lp_photo_prompt_${me.id}`;
    let seen = false;
    try { seen = !!localStorage.getItem(seenKey); } catch {}
    if (!me || me.photo || seen) { inviteSlot.replaceChildren(); return; }
    const done = () => { try { localStorage.setItem(seenKey, "1"); } catch {} };
    // Afterwards focus goes to their own face in the row above.
    const toMyFace = () => app.querySelector(`[data-key="face:${familyPeople(household).findIndex((x) => x.id === me.id)}"]`)?.focus();
    inviteSlot.replaceChildren(el("section", { class: "group-box photo-prompt" },
      el("button", {
        type: "button", class: "photo-prompt-main", "data-key": "photo-prompt",
        onclick: async () => {
          photoPromptErr = "";
          try {
            if (!(await pickFacePhoto(hid, me.id))) return;
            done();
            await reloadPeople(hid, household);
            renderTopChrome();
            renderContent();
            toMyFace();
          } catch (e) {
            photoPromptErr = e.message;
            renderContent();
            app.querySelector('[data-key="photo-prompt"]')?.focus();
          }
        },
      },
        el("span", { class: "family-photo-btn" }, faceAvatar(me), el("span", { class: "photo-badge", "aria-hidden": "true" }, icon("camera"))),
        el("span", { class: "photo-prompt-text" },
          el("span", { class: "photo-prompt-title" }, t("photoPromptTitle")),
          el("span", { class: "photo-prompt-body" }, t("photoPromptBody")),
        ),
      ),
      el("button", {
        type: "button", class: "photo-prompt-close", "aria-label": t("close"),
        onclick: () => { done(); renderContent(); toMyFace(); },
      }, icon("x")),
      photoPromptErr ? el("p", { class: "error photo-prompt-error", role: "alert" }, photoPromptErr) : null,
    ));
  }

  // The phrase is typed in the screen's language; "Confirm Delete" in English always works too.
  const typedPhrase = (v) => v.trim().replace(/\s+/g, " ").toLowerCase();
  function phraseMatches(v) {
    const got = typedPhrase(v);
    return got === typedPhrase(t("deletePhrase")) || got === "confirm delete";
  }

  function renderDangerZone() {
    if (!isOwner(household)) { dangerZone.replaceChildren(); return; } // only the senior's own link
    if (confirmClearOpen) { renderClearConfirm(); return; }
    if (!confirmDeleteOpen) {
      // Two rows in one card, built like the Settings rows. Each says what it costs, in words the
      // confirm steps already use; a full stop at the end of one is dropped so the two lines match.
      const dangerRow = (cls, iconName, label, note, open) => el("button", { type: "button", class: `settings-row danger-row ${cls}`, onclick: open },
        el("span", { class: "settings-icon" }, icon(iconName)),
        el("span", { class: "settings-text" },
          el("span", { class: "settings-label" }, label),
          el("span", { class: "settings-sub" }, note.replace(/[.\u3002]$/, "")),
        ),
        icon("chevronRight", "row-chev"),
      );
      dangerZone.replaceChildren(
        el("div", { class: "group-box settings-group danger-links" },
          dangerRow("is-clear", "docX", t("clearLetters"), t("clearFamilyStays"), () => {
            confirmClearOpen = true;
            renderDangerZone();
            dangerZone.querySelector("#clear-q").focus();
          }),
          dangerRow("is-delete", "trash", t("deleteAll"), t("deleteUndoNote"), () => {
            confirmDeleteOpen = true;
            renderDangerZone();
            dangerZone.querySelector("#delete-q").focus(); // so a screen reader hears the question
          }),
        ),
      );
      return;
    }
    const phraseInput = el("input", {
      type: "text", id: "delete-phrase", class: "field-input delete-phrase",
      autocomplete: "off", autocapitalize: "off", spellcheck: "false",
      "aria-describedby": "delete-phrase-err",
      oninput: () => { delErr.textContent = ""; phraseInput.removeAttribute("aria-invalid"); },
    });
    const delBtn = el("button", {
      type: "button",
      class: "btn danger-line",
      onclick: async () => {
        if (!phraseMatches(phraseInput.value)) {
          delErr.textContent = t("typeMismatch", t("deletePhrase"));
          phraseInput.setAttribute("aria-invalid", "true");
          phraseInput.focus();
          return;
        }
        setBusy(delBtn, true);
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        try {
          const out = await api(`/api/households/${encodeURIComponent(hid)}`, { method: "DELETE" });
          if (myToken === viewToken) deletedView(hid, out.undo_until, true);
        } catch (e) {
          setBusy(delBtn, false);
          delErr.textContent = e.message;
        }
      },
    }, t("deleteEverything"));
    const delErr = el("p", { class: "error", role: "alert", id: "delete-phrase-err" });
    const close = () => {
      confirmDeleteOpen = false;
      renderDangerZone();
      dangerZone.querySelectorAll("button")[1].focus();
    };
    // What goes, in the senior's own terms: how many letters, and who loses access, by face.
    const counts = t("deleteCounts", latestLetters.length, latestTasks.length);
    const people = (household.members || []);
    const names = people.length
      ? new Intl.ListFormat(LOCALES[lang] || "en-SG", { type: "conjunction" }).format(people.map((m) => m.name))
      : "";

    dangerZone.replaceChildren(
      el("div", { class: "confirm-bar delete-confirm", role: "alertdialog", "aria-labelledby": "delete-q", "aria-describedby": "delete-what" },
        el("h2", { class: "confirm-title", id: "delete-q", tabindex: "-1" }, t("deleteTitle")),
        el("ul", { class: "delete-what", id: "delete-what" },
          counts ? el("li", {}, el("span", { class: "delete-what-icon" }, icon("doc")), el("span", {}, counts)) : null,
          people.length
            ? el("li", {}, el("span", { class: "delete-faces" }, people.slice(0, 3).map((m) => faceAvatar(m))), el("span", {}, t("deleteLoseAccess", names)))
            : null,
          el("li", { class: "delete-undo-note" }, el("span", { class: "delete-what-icon" }, icon("rotateCcw")), el("span", {}, t("deleteUndoNote"))),
        ),
        el("label", { class: "delete-phrase-label", for: "delete-phrase" }, t("typeToDelete", t("deletePhrase"))),
        phraseInput,
        delErr,
        el("div", { class: "confirm-actions is-stacked" },
          el("button", { type: "button", class: "btn primary", onclick: close }, t("keepEverything")),
          delBtn,
        ),
      ),
    );
  }

  // "Clear all letters": the letters and their to-dos go, the family stays linked. One confirm.
  function renderClearConfirm() {
    const err = el("p", { class: "error", role: "alert" });
    const close = () => {
      confirmClearOpen = false;
      renderDangerZone();
      dangerZone.querySelector("button").focus();
    };
    const clearBtn = el("button", {
      type: "button",
      class: "btn danger-line",
      onclick: async () => {
        setBusy(clearBtn, true);
        try {
          await api(`/api/households/${encodeURIComponent(hid)}/letters`, { method: "DELETE" });
          latestLetters = [];
          latestTasks = [];
          lastSnapshot = null;
          openDetails.clear();
          removingLetter = null;
          renderContent();
          close();
        } catch (e) {
          setBusy(clearBtn, false);
          err.textContent = e.message;
        }
      },
    }, t("clearNow"));
    const counts = t("deleteCounts", latestLetters.length, latestTasks.length);
    const people = (household.members || []);
    dangerZone.replaceChildren(
      el("div", { class: "confirm-bar delete-confirm", role: "alertdialog", "aria-labelledby": "clear-q", "aria-describedby": "clear-what" },
        el("h2", { class: "confirm-title", id: "clear-q", tabindex: "-1" }, t("clearTitle")),
        el("ul", { class: "delete-what", id: "clear-what" },
          counts ? el("li", {}, el("span", { class: "delete-what-icon" }, icon("doc")), el("span", {}, counts)) : null,
          people.length
            ? el("li", {}, el("span", { class: "delete-faces" }, people.slice(0, 3).map((m) => faceAvatar(m))), el("span", {}, t("clearFamilyStays")))
            : null,
          el("li", {}, el("span", { class: "delete-what-icon" }, icon("alert")), el("span", {}, t("clearNoUndo"))),
        ),
        err,
        el("div", { class: "confirm-actions is-stacked" },
          el("button", { type: "button", class: "btn primary", onclick: close }, t("keepLetters")),
          clearBtn,
        ),
      ),
    );
  }

  function dueLabel(date, done) {
    if (!date) return null;
    const d = daysUntil(date);
    // A done step keeps its date but never says "overdue": it was dealt with.
    const label = niceDate(date, lang) + (done ? "" :
      d < 0 ? ` · ${t("overdue")}` : d === 0 ? ` · ${t("today")}` : d <= 3 ? ` · ${t("inDays", d)}` : "");
    return el("span", { class: "due-pill" + (!done && d != null && d <= 3 ? " due-soon" : "") }, label);
  }

  // The letter's deadline, said as one: "Due 19 Dec · in 11 days" (the received date sits beside
  // the amount, so a bare date here could be either).
  function cardDueLabel(date) {
    const d = daysUntil(date);
    const day = new Date(date + "T00:00:00");
    const shown = day.toLocaleDateString(LOCALES[lang] || "en-SG", {
      day: "numeric", month: "short", ...(day.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}),
    });
    const left = d < 0 ? t("overdue") : d === 0 ? t("today") : t("inDays", d);
    return el("span", { class: "due-pill" + (d != null && d <= 3 ? " due-soon" : "") }, `${t("dueOn", shown)} · ${left}`);
  }

  // The reference number lives in the letter's details, so a trailing "(Ref: …)" only makes the task long.
  const shortTitle = (title) => title.replace(/\s*\((?:ref|reference|our ref|bill no|invoice)[^)]*\)\s*$/i, "") || title;

  // A task row. The box ticks it straight away. Tapping the words opens the row with named
  // buttons (Mark done, Add to calendar), so a stray tap on the words never ticks anything.
  // The open row is kept by id, so a redraw (the 5 s refresh) doesn't close it.
  let openTask = null;
  // The WhatsApp reminder, in the language the senior reads her letters in, from this helper.
  function waMessage(task, letter) {
    const l = (letter && T[letter.language]) ? letter.language : lang;
    const me = (household.members || []).find((m) => m.id === household.me);
    const due = task.due_date ? new Date(task.due_date + "T00:00:00").toLocaleDateString(LOCALES[l] || "en-SG", { day: "numeric", month: "short" }) : "";
    return `${T[l].waRemind(me ? me.name : "", shortTitle(task.title), due)}\n${location.origin}`;
  }

  // A time as people say it: "today 3:20 pm", or "8 Dec 3:20 pm".
  function whenText(iso) {
    const at = new Date(iso);
    const loc = LOCALES[lang] || "en-SG";
    const time = at.toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" });
    return at.toDateString() === new Date().toDateString()
      ? t("todayAt", time)
      : `${at.toLocaleDateString(loc, { day: "numeric", month: "short" })} ${time}`;
  }
  const myId = () => (isOwner(household) ? "owner" : household.me);
  // Someone named on a step ("owner" is the senior): their name and face, or null once they've left.
  const personOn = (id) => id === "owner"
    ? seniorPerson(household)
    : (household.members || []).find((m) => m.id === id) || null;
  const markLine = (person, text, kind = "") =>
    el("span", { class: "task-ticked" + kind }, person ? faceAvatar(person, "is-mini") : icon("bell"), el("span", {}, text));

  // Who ticked a step and when ("Priya · today 3:20 pm"), so nobody wonders whether it was paid.
  function tickedLine(task) {
    if (!task.done_by || !task.done_at) return null;
    const person = personOn(task.done_by);
    const name = task.done_by === myId() ? t("you") : person && person.name;
    return name ? markLine(person || { name }, t("tickedAt", name, whenText(task.done_at))) : null;
  }

  // On an open step: who said "I'll do it", so two helpers don't both pay the same bill.
  function claimLine(task) {
    if (!task.claimed_by) return null;
    const person = personOn(task.claimed_by);
    if (task.claimed_by === myId()) return markLine(person || { name: t("you") }, t("youOnIt"));
    return person ? markLine(person, t("onIt", person.name)) : null;
  }

  // The last reminder about an open step: the senior sees who sent it, helpers that it went.
  function remindLine(task) {
    if (!task.reminded_by || !task.reminded_at) return null;
    const person = personOn(task.reminded_by);
    const when = whenText(task.reminded_at);
    const text = isOwner(household) ? person && t("remindedYou", person.name, when)
      : task.reminded_by === myId() ? t("remindSent", when)
      : person && t("remindSentBy", person.name, when);
    return text ? markLine(isOwner(household) ? person : null, text, " is-remind") : null;
  }

  // A helper sees "For Ah Ma" on the steps only she can do (in person). The steps the plan marks
  // for a helper carry no label: the plan gives family every payment, form and call, so "For family"
  // sat on nearly every step and told the senior it wasn't hers. A helper taking one on shows as
  // "… is on it" (claimLine); Send to family stays her way to ask.
  function ownerTag(task) {
    const text = task.assignee === "caregiver" || isOwner(household) || !household.senior_name ? null
      : t("forPerson", household.senior_name);
    return text ? el("span", { class: "task-owner" }, text) : null;
  }

  function taskRow(task, cardDue, isScam, letter) {
    const done = task.status === "done";
    const shown = stepText(task, letter);
    const title = shortTitle(shown.text);
    const isOpen = openTask === task.id;
    const actionsId = `task-actions-${task.id}`;
    const tick = async () => {
      tickedHere.add(task.id);
      row.classList.toggle("done");
      try {
        await api(`/api/tasks/${encodeURIComponent(task.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: done ? "todo" : "done" }),
        });
      } catch {
        row.classList.toggle("done");
      }
      // Let the tick land before a finished letter moves to Done.
      setTimeout(refresh, 600);
    };
    const openBtn = el("button", {
      type: "button",
      class: "task-open",
      "data-key": `open:${task.id}`,
      "aria-expanded": String(isOpen),
      "aria-controls": isOpen ? actionsId : null,
      onclick: () => { openTask = isOpen ? null : task.id; renderContent(); },
    },
      el("span", { class: "task-body" },
        el("span", { class: "task-title", id: `task-title-${task.id}`, lang: shown.lang }, title),
        task.due_date && task.due_date !== cardDue
          ? el("span", { class: "task-meta" }, dueLabel(task.due_date, done))
          : null,
        done ? null : ownerTag(task),
        done ? tickedLine(task) : claimLine(task),
        done ? null : remindLine(task),
      ),
      icon("chevronDown", "task-chev"),
    );
    // A helper's two answers to "is this mine?": take it on, or remind the senior (her steps only).
    // Not on a scam, whose only step is "don't pay".
    const mark = async (body) => {
      try {
        const out = await api(`/api/tasks/${encodeURIComponent(task.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (body.remind) remindSheet(out.push, waMessage(task, letter));
      } catch (e) {
        announce(e.message);
      }
      refresh();
    };
    const mine = task.claimed_by === myId();
    const helpRow = !done && !isScam && !isOwner(household)
      ? el("div", { class: "task-help" },
          el("button", {
            type: "button", class: "btn compact", "data-key": `claim:${task.id}`, "aria-describedby": `task-title-${task.id}`,
            onclick: () => mark({ claim: !mine }),
          }, icon(mine ? "undo" : "hand"), el("span", {}, mine ? t("cantDoIt") : t("illDoIt"))),
          task.assignee === "caregiver" ? null : el("button", {
            type: "button", class: "btn compact", "data-key": `remind:${task.id}`, "aria-describedby": `task-title-${task.id}`,
            onclick: () => mark({ remind: true }),
          }, icon("bell"), el("span", {}, household.senior_name ? t("remindPerson", household.senior_name) : t("remindSend"))),
        )
      : null;
    const row = el("div", { class: "task-row" + (done ? " done" : "") + (isOpen ? " is-open" : "") },
      el("div", { class: "task-line" },
        el("button", {
          type: "button",
          class: "check-btn",
          "data-key": `task:${task.id}`,
          "aria-pressed": String(done),
          "aria-label": title,
          onclick: tick,
        }, el("span", { class: "check-box" }, icon("check"))),
        openBtn,
      ),
      helpRow,
      isOpen
        ? el("div", { class: "task-actions", id: actionsId },
            el("button", {
              type: "button",
              class: "btn compact" + (done ? "" : " primary"),
              "data-key": `done:${task.id}`,
              onclick: () => { openTask = null; openBtn.focus(); tick(); },
            }, done ? null : icon("check"), el("span", {}, done ? t("markNotDone") : t("markDone"))),
            // The phone's own calendar reminds the helper the day before (a served .ics file).
            task.due_date && !done
              ? el("a", {
                  class: "btn compact",
                  href: `/api/households/${encodeURIComponent(hid)}/tasks/${encodeURIComponent(task.id)}/calendar.ics`,
                }, icon("calendarPlus"), el("span", {}, t("addToCalendar")))
              : null,
          )
        : null,
    );
    return row;
  }

  function fieldRow(x, key, label, flagged) {
    const f = x[key];
    if (!f || f.value == null || f.value === "") return null;
    const value = key === "amount" ? money(f.value) : key === "deadline" ? niceDate(f.value, lang) : f.value;
    return el("div", { class: "field-row" + (flagged ? " is-flag" : "") },
      el("div", { class: "field-label" }, label, flagged ? el("span", { class: "badge flag" }, t("checkField")) : null),
      el("div", { class: "field-value" }, value),
      f.source_quote ? quoteChip(f.source_quote, letterLangOf(x)) : null,
    );
  }

  function changeLine(l, isScam, x) {
    const parts = !isScam && changeParts(l.history, x.deadline && x.deadline.value);
    if (!parts) return null;
    return el("div", { class: "letter-pad letter-change" },
      icon("history"),
      el("span", {}, [t("changeTitle", l.history.count), parts.change].filter(Boolean).join(" · ")),
    );
  }

  const isScamLetter = (l) => !!(l.plan && l.plan.plan && l.plan.plan.scam_risk && l.plan.plan.scam_risk.level === "high");
  const openTasksOf = (l) => latestTasks.filter((tk) => tk.letter_id === l.id && tk.status !== "done" && !tk.optional);
  const nextDueOf = (l) => openTasksOf(l).map((tk) => tk.due_date).filter(Boolean).sort()[0] || null;
  // A letter is finished once it has been explained and nothing on it is left to do.
  const isFinished = (l) => !!(l.plan && l.plan.plan) && openTasksOf(l).length === 0;

  // One card per letter: what it is, when it's due, and its own tick boxes. Everything quoted
  // from the letter (amount, dates, reference, explanation, schemes) folds into "Details".
  // A letter's steps are written once, in the language it was scanned in. On a phone showing
  // another language the card asks once for them in this one (POST .../translate) and shows
  // those, with a line saying so and a way back to her own words. Her words show until the
  // copy arrives, and stay if it can't be had.
  const stepCopies = new Map(); // `${lid}:${lang}` -> "wait" | "none" | { titles }
  const showOriginal = new Set();
  function stepCopy(l) {
    if (!(l.plan && l.plan.plan) || !l.language || l.language === lang) return null;
    const key = `${l.id}:${lang}`;
    if (!stepCopies.has(key)) {
      stepCopies.set(key, "wait");
      api(`/api/letters/${encodeURIComponent(l.id)}/translate`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: lang }),
      }).then((r) => {
        stepCopies.set(key, { titles: r.titles || {} });
        if (myToken === viewToken) renderContent();
      }).catch(() => stepCopies.set(key, "none"));
    }
    const got = stepCopies.get(key);
    return typeof got === "object" ? got : null;
  }
  function stepText(task, l) {
    const copy = stepCopy(l);
    const text = copy && !showOriginal.has(l.id) && copy.titles[task.id];
    return text ? { text, lang } : { text: task.title, lang: l.language };
  }
  function translatedLine(l) {
    if (!stepCopy(l)) return null;
    const original = showOriginal.has(l.id);
    return el("div", { class: "letter-pad letter-translated" },
      icon("globe"),
      el("p", {},
        original ? LANG_FULL[l.language] : t("translatedFrom", LANG_FULL[l.language]),
        el("span", { "aria-hidden": "true" }, " · "),
        el("button", {
          type: "button", class: "letter-translated-btn", "data-key": `original:${l.id}`,
          onclick: () => { if (original) showOriginal.delete(l.id); else showOriginal.add(l.id); renderContent(); },
        }, original ? t("showIn", LANG_FULL[lang]) : t("showOriginal"))));
  }

  function letterCard(l) {
    const r = l.read || {};
    const x = r.extraction || {};
    const flagged = new Set(r.low_confidence || []);
    const p = l.plan && l.plan.plan;
    const isScam = isScamLetter(l);
    const received = new Date(l.created_at).toLocaleString(LOCALES[lang] || "en-SG", { day: "numeric", month: "short" });
    // The letter's own order, never re-sorted by ticking: a row never moves under a finger.
    // (Tasks saved before `order` existed fall back to their due date.)
    const ofLetter = latestTasks
      .filter((tk) => tk.letter_id === l.id)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.due_date || "9999").localeCompare(b.due_date || "9999"));
    const tasks = ofLetter.filter((tk) => !tk.optional);
    const maybe = ofLetter.filter((tk) => tk.optional); // "If needed": said, but nothing to tick
    // Closed: the next step to do (plus any ticked on this visit), the rest behind "more".
    const expanded = openCards.has(l.id);
    const nextUp = tasks.find((tk) => tk.status !== "done");
    const shownTasks = expanded ? tasks : tasks.filter((tk) => tk === nextUp || tickedHere.has(tk.id));
    const hiddenTodo = tasks.filter((tk) => !shownTasks.includes(tk) && tk.status !== "done").length;
    const hiddenDone = tasks.filter((tk) => !shownTasks.includes(tk) && tk.status === "done").length;
    const cardDue = nextDueOf(l);
    // For a scam, the amount, deadline and action are the scammer's demands, so they're left out.
    const amount = !isScam && x.amount && x.amount.value != null ? money(x.amount.value) : null;
    const fields = isScam
      ? [["reference_no", t("reference")]]
      : [
          ["amount", t("amount")],
          ["deadline", t("due")],
          ["required_action", t("whatToDo")],
          ["reference_no", t("reference")],
        ];
    const cached = l.cached || (l.plan && l.plan.cached);
    // The senior's latest question stays on the card: it is often the worry the helper should
    // call about ("What if I can't pay?"). The answers stay in Details; a tap opens them.
    const asked = l.answers || [];
    const latestQ = [...asked].reverse().find((a) => a.question);
    const askedCallout = asked.length
      ? el("button", { type: "button", class: "asked-callout", onclick: () => openQuestions(l.id) },
          icon("question"),
          el("span", { class: "asked-text" },
            el("span", { class: "asked-q", lang: l.language }, latestQ ? `“${latestQ.question}”` : t("recordingUnclear")),
            el("span", { class: "asked-more" }, asked.length > 1 ? t("seeAllAnswers", asked.length) : t("seeAnswer")),
          ),
        )
      : null;

    const details = p
      ? stampDetails(el("details", {
          class: "letter-details",
          open: openDetails.has(l.id),
          ontoggle: (e) => (e.target.open ? openDetails.add(l.id) : openDetails.delete(l.id)),
        },
          el("summary", {}, el("span", {}, t("detailsFromLetter")), icon("chevronDown", "chev")),
          cached ? el("div", { class: "letter-pad" }, el("span", { class: "badge cached" }, t("cached"))) : null,
          isScam && p.scam_risk.reasons && p.scam_risk.reasons.length
            ? el("div", { class: "letter-pad" }, el("ul", { class: "reasons" }, p.scam_risk.reasons.map((reason) => el("li", {}, reason))))
            : null,
          fields.map(([k, label]) => fieldRow(x, k, label, flagged.has(k))),
          el("div", { class: "field-row" },
            el("div", { class: "field-label" }, t("explanationLabel", LANG_FULL[p.language] || LANG_FULL[l.language] || p.language)),
            el("p", { class: "letter-details-text", lang: p.language }, p.explanation),
          ),
          schemesList(l.plan && l.plan.schemes, false),
          l.answers && l.answers.length
            ? el("div", { class: "qa-section", id: `qa-${l.id}`, tabindex: "-1" },
                el("div", { class: "qa-title" }, t("questionsAsked")),
                l.answers.map((a) => el("div", { class: "qa-row" },
                  el("div", { class: "qa-row-q", lang: l.language }, a.question || t("recordingUnclear")),
                  el("div", { class: "qa-row-a", lang: l.language }, a.answer),
                )),
              )
            : null,
          // The senior can remove any letter; a helper only one they scanned (the server checks too).
          isOwner(household) || (l.added_by && l.added_by === household.me) ? letterRemove(l) : null,
        ))
      : null;

    // A row on To do that was opened: the card keeps the row's own top (date, name, amount, time
    // left), so the letter looks the same open or closed, and a tap on it folds the card back.
    const asRow = expanded && !isScam && activeFilter === "todo";
    const stepsLeft = tasks.filter((tk) => tk.status !== "done").length;
    const head = asRow
      ? el("h3", { class: "letter-close-h" },
          el("button", {
            type: "button", class: "first-row letter-close", "data-key": `more:${l.id}`,
            "aria-expanded": "true", "aria-controls": `letter-${l.id}`,
            onclick: () => {
              openCards.delete(l.id);
              renderContent();
              document.querySelector(`[data-key="row:${l.id}"]`)?.focus(); // the row it turns back into
            },
          },
            firstCal(l),
            el("span", { class: "first-text" },
              firstTag(l),
              el("span", { class: "first-name" }, senderOf(l)),
              p ? firstMeta(l) : null),
            icon("chevronDown", "first-go")))
      : el("div", { class: "letter-head" },
          el("div", { class: "letter-sender" },
            el("span", { class: "letter-dot" + (isScam ? " is-scam" : "") }, icon(isScam ? "alert" : "doc")),
            el("div", { class: "letter-titles" },
              el("h3", {}, tidyName(x.sender && x.sender.value) || t("letterDefault")),
              el("div", { class: "letter-sub" }, [amount, received].filter(Boolean).join(" · ")),
            ),
          ),
          isScam ? el("span", { class: "badge scam" }, t("scamBadge")) : cardDue ? cardDueLabel(cardDue) : null,
        );

    return el("article", { class: "group-box letter-card" + (isScam ? " is-scam" : "") + (asRow ? " is-row-open" : ""), id: `letter-${l.id}`, tabindex: "-1" },
      head,
      changeLine(l, isScam, x),
      // The scam's own task already says "don't reply or pay", so the card adds only the warning line and the call.
      isScam
        ? el("div", { class: "letter-pad letter-scam" },
            el("p", { class: "letter-scam-text", role: "alert" }, t("likelyScam")),
            el("a", { class: "scam-call-link", href: "tel:1799" }, icon("phone"), el("span", {}, t("callScamShield"))),
          )
        : null,
      asRow && stepsLeft > 1 ? el("div", { class: "letter-steps-label" }, t("stepsLeft", stepsLeft)) : null,
      shownTasks.length ? el("div", { class: "letter-tasks", id: `tasks-${l.id}` }, shownTasks.map((tk) => taskRow(tk, cardDue, isScam, l))) : null,
      expanded && maybe.length
        ? el("div", { class: "letter-pad letter-maybe" },
            el("div", { class: "letter-maybe-label" }, t("ifNeeded")),
            maybe.map((tk) => { const shown = stepText(tk, l); return el("p", { class: "letter-maybe-text", lang: shown.lang }, shortTitle(shown.text)); }),
          )
        : null,
      tasks.length || maybe.length ? translatedLine(l) : null,
      askedCallout ? el("div", { class: "letter-pad" }, askedCallout) : null,
      p ? null : el("div", { class: "letter-pad" }, status(t("explaining"))),
      expanded ? details : null,
      p && !asRow ? moreRow(l, expanded, hiddenTodo, hiddenDone) : null, // an opened row folds from its top
    );
  }

  // The card's last row: what's still folded away, or "Show less" once it's open.
  function moreRow(l, expanded, hiddenTodo, hiddenDone) {
    const label = expanded ? t("showLess")
      : hiddenTodo ? t("moreTodos", hiddenTodo)
      : hiddenDone ? t("moreDone", hiddenDone)
      : t("detailsFromLetter");
    return el("button", {
      type: "button", class: "letter-more" + (expanded ? " is-open" : ""), "data-key": `more:${l.id}`,
      "aria-expanded": String(expanded), "aria-controls": `letter-${l.id}`,
      onclick: () => {
        if (expanded) openCards.delete(l.id); else openCards.add(l.id);
        renderContent();
        // On To do, closing a letter turns it back into its row; the row takes focus.
        if (expanded) document.querySelector(`[data-key="row:${l.id}"]`)?.focus();
      },
    }, el("span", {}, label), icon("chevronDown", "chev"));
  }

  // One letter out, with its to-dos and answers, without touching the rest.
  function letterRemove(l) {
    const key = `remove-${l.id}`;
    if (removingLetter !== l.id) {
      return el("div", { class: "letter-pad letter-remove" },
        el("button", {
          type: "button", class: "btn destructive-link", "data-key": key,
          onclick: () => {
            removingLetter = l.id;
            renderContent();
            document.getElementById(`${key}-q`)?.focus();
          },
        }, icon("trash"), el("span", {}, t("removeLetter"))),
      );
    }
    const err = el("p", { class: "error", role: "alert" });
    const yes = el("button", {
      type: "button", class: "btn danger-line", "data-key": `${key}-yes`,
      onclick: async () => {
        setBusy(yes, true);
        try {
          await api(`/api/households/${encodeURIComponent(hid)}/letters/${encodeURIComponent(l.id)}`, { method: "DELETE" });
          removingLetter = null;
          openDetails.delete(l.id);
          latestLetters = latestLetters.filter((x) => x.id !== l.id);
          latestTasks = latestTasks.filter((x) => x.letter_id !== l.id);
          lastSnapshot = null;
          renderContent();
          filterBar.querySelector('[aria-pressed="true"]')?.focus();
        } catch (e) {
          setBusy(yes, false);
          err.textContent = e.message;
        }
      },
    }, t("removeMember"));
    return el("div", { class: "letter-pad letter-remove" },
      el("div", { class: "confirm-bar", role: "alertdialog", "aria-labelledby": `${key}-q` },
        el("p", { class: "confirm-text", id: `${key}-q`, tabindex: "-1" }, t("removeLetterConfirm")),
        err,
        el("div", { class: "confirm-actions" },
          el("button", {
            type: "button", class: "btn", "data-key": `${key}-keep`,
            onclick: () => {
              removingLetter = null;
              renderContent();
              app.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus();
            },
          }, t("keep")),
          yes,
        ),
      ),
    );
  }

  // Open this letter's Details and bring its questions into view, with focus, for keyboard users too.
  function openQuestions(lid) {
    openDetails.add(lid);
    renderContent();
    const target = document.getElementById(`qa-${lid}`);
    if (!target) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }

  // ---- What to do first, and questions about all the letters ----
  // The order is code's (renderContent's: scams, then the nearest due date), never the model's.
  // The ask box is built once and kept, so the 5 s refresh can't cut off a recording.
  const senderOf = (l) => tidyName((((l.read || {}).extraction || {}).sender || {}).value) || t("letterDefault");
  const letterById = (id) => latestLetters.find((l) => l.id === id);

  function goToLetter(id) {
    // On To do a letter is a short row until opened; a scam sits folded under its strip.
    if (!document.getElementById(`letter-${id}`)) {
      const l = latestLetters.find((x) => x.id === id);
      if (l && isScamLetter(l)) scamOpen = true; else openCards.add(id);
      renderContent();
    }
    const card = document.getElementById(`letter-${id}`);
    if (!card) return;
    card.scrollIntoView({ behavior: motionReduced() ? "auto" : "smooth", block: "start" });
    card.focus({ preventScroll: true });
  }

  // One line on what a letter wants: a scam's fixed warning, or the amount and when it's due.
  function firstLine(l) {
    if (isScamLetter(l)) return t("firstScam");
    const x = (l.read || {}).extraction || {};
    const due = nextDueOf(l);
    const d = due ? daysUntil(due) : null;
    const when = due ? `${t("dueOn", niceDate(due, lang))} · ${d < 0 ? t("overdue") : d === 0 ? t("today") : t("inDays", d)}` : null;
    return [x.amount && x.amount.value != null ? money(x.amount.value) : null, when].filter(Boolean).join(" · ");
  }

  // Each row of "What to do first" leads with its date as a small calendar, so the bills look
  // different at a glance by the day she acts on (the order is still the list's). A scam gets a
  // red shield, a letter with no date a plain page. The calendar is decoration: the full date is
  // read out from the line beside it.
  function firstCal(l) {
    if (isScamLetter(l)) return el("span", { class: "first-cal is-scam", "aria-hidden": "true" }, icon("shield"));
    const due = nextDueOf(l);
    if (!due) return el("span", { class: "first-cal is-plain", "aria-hidden": "true" }, icon("doc"));
    const day = new Date(due + "T00:00:00");
    return el("span", { class: "first-cal" + (daysUntil(due) < 0 ? " is-late" : ""), "aria-hidden": "true" },
      el("span", { class: "first-cal-m" }, day.toLocaleDateString(LOCALES[lang] || "en-SG", { month: "short" })),
      el("span", { class: "first-cal-d" }, String(day.getDate())));
  }

  // A tag only when time is short, set by the date alone: red once it's late, yellow for today
  // and the week ahead. Most rows stay plain, so a tag still stands out. Never on a scam.
  function firstTag(l) {
    if (isScamLetter(l)) return null;
    const due = nextDueOf(l);
    if (!due) return null;
    const d = daysUntil(due);
    if (d < 0) return el("span", { class: "first-tag is-late" }, t("overdueBy", -d));
    if (d === 0) return el("span", { class: "first-tag is-soon" }, t("dueTodayLong"));
    if (d <= 7) return el("span", { class: "first-tag is-soon" }, t("dueWithinWeek"));
    return null;
  }

  // The amount in ink, then how long is left; the calendar already shows the date.
  function firstMeta(l) {
    if (isScamLetter(l)) return el("span", { class: "first-line" }, t("firstScam"));
    const x = (l.read || {}).extraction || {};
    const amount = x.amount && x.amount.value != null ? money(x.amount.value) : null;
    const due = nextDueOf(l);
    const d = due ? daysUntil(due) : null;
    // Late or due today: the tag above already says so.
    const left = due && d > 0 ? t("inDays", d) : null;
    return el("span", { class: "first-line" },
      amount ? el("strong", { class: "first-amount" }, amount) : null,
      amount && left ? " " : null,
      // "· in 10 days" wraps as one piece, never "in 10 / days" or a dot left at a line's end.
      left ? el("span", { class: "first-left" + (d < 0 ? " first-late" : "") }, (amount ? "·\u00a0" : "") + left) : null,
      due ? el("span", { class: "sr-only" }, ` · ${t("dueOn", niceDate(due, lang))}`) : null);
  }

  let allAsk = null;
  function askAllBox() {
    const answerSlot = el("div", { class: "ask-all-answer" });
    const err = el("p", { class: "error", role: "alert" });
    const micLabel = el("span", {}, t("askAll"));
    const mic = el("button", { type: "button", class: "btn primary ask-all-mic", "data-key": "ask-all" }, icon("mic"), micLabel);
    let rec = null, timer = null, busy = false;
    const chipRow = el("div", { class: "chips" });
    const drawChips = () => chipRow.replaceChildren(...t("askAllChips").map((q, i) => el("button", {
      type: "button", class: "chip", "data-key": `ask-all:${i}`,
      onclick: () => { if (busy) return; Player.stopCurrent(); Player.unlock(); send({ question: q }); },
    }, q)));

    function setMic(state) {
      mic.classList.toggle("recording", state === "rec");
      micLabel.textContent = state === "rec" ? t("doneAsking") : state === "busy" ? t("thinking") : t("askAll");
      mic.replaceChildren(...(state === "rec" ? [el("span", { class: "rec-dot", "aria-hidden": "true" }), icon("stop")] : [icon("mic")]), micLabel);
      setBusy(mic, state === "busy", () => thinker("hear"));
    }
    const stopRec = () => { clearTimeout(timer); if (rec) { rec.cancel(); rec = null; } };

    mic.addEventListener("click", async () => {
      if (busy) return;
      Player.stopCurrent();
      err.textContent = "";
      if (rec) {
        clearTimeout(timer);
        const wav = rec.stop();
        rec = null;
        Player.unlock();
        if (!wav) { setMic("idle"); err.textContent = t("tooShort"); return; }
        return send({ audio: wav });
      }
      Player.unlock();
      try { rec = await Voice.start(); } catch { err.textContent = t("noMic"); return; }
      setMic("rec");
      timer = setTimeout(() => rec && mic.click(), Voice.MAX_SECONDS * 1000);
    });

    async function send({ question, audio }) {
      if (busy) return;
      busy = true;
      err.textContent = "";
      setMic("busy");
      const steps = progress(audio ? ["hearing", "looking", "answering"] : ["looking", "answering"]);
      answerSlot.replaceChildren(el("div", { class: "answer-item" },
        question ? el("p", { class: "answer-q" }, `“${question}”`) : null, steps.node));
      steps.run(0, audio ? 2 : 1);
      const form = new FormData();
      if (audio) form.append("audio", audio, "question.wav"); else form.append("question", question);
      form.append("language", lang);
      try {
        const a = await api(`/api/households/${encodeURIComponent(hid)}/ask`, { method: "POST", body: form });
        if (myToken !== viewToken) return;
        answerSlot.replaceChildren(allAnswerCard(a, () => { answerSlot.replaceChildren(); mic.focus(); }));
        answerSlot.scrollIntoView({ behavior: motionReduced() ? "auto" : "smooth", block: "start" });
        announce(a.answer);
      } catch (e) {
        answerSlot.replaceChildren();
        err.textContent = e.message;
      } finally {
        steps.stop();
        busy = false;
        setMic("idle");
      }
    }

    drawChips();
    const node = el("div", { class: "ask-all" }, mic, chipRow, err, answerSlot);
    return { node, stopRec, relabel: () => { drawChips(); if (!busy && !rec) setMic("idle"); } };
  }

  function listenButton(a) {
    const label = el("span", {}, t("listen"));
    const btn = el("button", { type: "button", class: "btn compact" }, icon("play"), label);
    let playing = null;
    const show = (state) => {
      label.textContent = { playing: t("pause"), loading: t("gettingAudio"), failed: t("tryAgain") }[state] || t("listen");
      btn.replaceChildren(icon({ playing: "pause", failed: "rotateCcw" }[state] || "play"), label);
    };
    const hooks = { onBegin: (h) => { playing = h; }, onStart: () => show("playing"), onEnd: () => { playing = null; show("idle"); } };
    async function play() {
      show("loading");
      try {
        try {
          await Player.follow(Player.feed(`/api/answers/${encodeURIComponent(a.id)}/speech/stream`), hooks);
        } catch {
          if (myToken !== viewToken) return;
          await Player.speakText(a.answer, lang, hooks); // the phone's own voice
        }
      } catch {
        if (myToken === viewToken) { show("failed"); announce(t("audioFailed")); }
      }
    }
    btn.addEventListener("click", () => {
      Player.unlock();
      if (playing && Player.current === playing && !playing.stopped) {
        if (playing.paused) { playing.resume(); show("playing"); } else { playing.pause(); show("idle"); }
        return;
      }
      play();
    });
    return { btn, play };
  }

  // The answer, then each letter it's about with the line it came from. A scam letter shows its
  // fixed warning, never an amount. A tap on a letter goes to its card.
  function allAnswerCard(a, onClose) {
    const listen = listenButton(a);
    const cited = (a.letters || []).map((c) => ({ c, l: letterById(c.letter_id) })).filter(({ l }) => l);
    const node = el("div", { class: "answer-item ask-all-result" },
      el("div", { class: "ask-all-top" },
        a.question ? el("p", { class: "answer-q" }, `“${a.question}”`) : el("span"),
        el("button", { type: "button", class: "family-sheet-close", "aria-label": t("close"), onclick: () => { Player.stopCurrent(); onClose(); } }, icon("x")),
      ),
      el("p", { class: "answer-a", lang }, a.answer),
      el("div", { class: "answer-actions" }, listen.btn),
      cited.length ? el("ul", { class: "ask-all-letters", role: "list" }, ...cited.map(({ c, l }) => el("li", {},
        el("button", { type: "button", class: "ask-all-letter" + (c.scam ? " is-scam" : ""), onclick: () => goToLetter(l.id) },
          el("span", { class: "ask-all-letter-head" },
            icon(c.scam ? "alert" : "doc"),
            el("span", { class: "ask-all-letter-name" }, senderOf(l)),
            icon("chevronRight", "ask-all-go")),
          el("span", { class: "ask-all-letter-line" }, firstLine(l)),
          c.source_quote ? quoteChip(c.source_quote, letterLangOf((l.read || {}).extraction), t("fromLetter"), "span") : null,
        )))) : null,
      a.cached ? el("div", { class: "badge-row" }, el("span", { class: "badge cached" }, t("cached"))) : null,
    );
    setTimeout(() => { if (myToken === viewToken && node.isConnected) listen.play(); }, 0);
    return node;
  }

  // To do, top of the page: the one step to do next with its tick, the scam letters folded
  // behind one red strip, then Ask about all the letters (Yu's pick "B: one thing at a time", 9 Dec).
  function nextUp(todo) {
    for (const l of todo) {
      if (isScamLetter(l) || !(l.plan && l.plan.plan)) continue;
      const tk = openTasksOf(l).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)
        || (a.due_date || "9999").localeCompare(b.due_date || "9999"))[0];
      if (tk) return { l, tk };
    }
    return null;
  }

  function nextCard(l, tk) {
    const shown = stepText(tk, l);
    const x = (l.read || {}).extraction || {};
    const amount = x.amount && x.amount.value != null ? money(x.amount.value) : null;
    const due = nextDueOf(l);
    const d = due ? daysUntil(due) : null;
    const when = firstTag(l) || (due ? el("span", { class: "first-tag" }, `${t("dueOn", niceDate(due, lang))} · ${t("inDays", d)}`) : null);
    const see = el("button", { type: "button", class: "next-see", "data-key": "next-see", onclick: () => goToLetter(l.id) },
      icon("doc"), el("span", {}, t("nextSee")));
    const tick = el("button", {
      type: "button", class: "next-tick", role: "checkbox", "aria-checked": "false", "data-key": "next-tick",
      "aria-describedby": "next-step-text", onclick: () => tickNext(tk, shown, tick),
    }, el("span", { class: "next-fill", "aria-hidden": "true" }),
      el("span", { class: "next-box", "aria-hidden": "true" }, icon("check")), el("span", { class: "next-tick-label" }, t("nextTick")));
    return el("section", { class: "group-box next-card", "aria-labelledby": "next-title" },
      el("h2", { id: "next-title", class: "next-label" }, t("nextTitle")),
      when,
      el("p", { class: "next-step", id: "next-step-text", lang: shown.lang }, shortTitle(shown.text)),
      // The amount only when the step doesn't already say it ("Pay HDB arrears of $1,240.50").
      el("p", { class: "next-from" }, [senderOf(l), amount && !shown.text.includes(amount) ? amount : null].filter(Boolean).join(" · ")),
      ownerTag(tk),
      tick,
      see,
    );
  }

  // Ticking the step turns the tick row itself into Done: the highlighter fills it, the word
  // changes, and a moment later the card moves on. The tick is the card's one strong control;
  // "See the letter" is a quiet link under it (Yu's pick "A", 9 Dec). Nothing on the card says
  // Done until the step is ticked, so nobody taps Done before doing it.
  function tickNext(tk, shown, tickBtn) {
    if (tickBtn.getAttribute("aria-checked") === "true") return;
    tickBtn.setAttribute("aria-checked", "true"); // not disabled: focus stays on it, and moves to the next card's tick
    tickBtn.querySelector(".next-tick-label").textContent = t("nextDone");
    announce(t("nextJustDone", shortTitle(shown.text)));
    const token = myToken;
    setTimeout(() => { if (token === viewToken && tickBtn.isConnected) markNextDone(tk, shown); }, motionReduced() ? 500 : 1100);
  }

  // Done moves the card to the next step at once; the step stays a few seconds with Undo.
  async function markNextDone(tk, shown) {
    tk.status = "done";
    justDone = { tk, title: shortTitle(shown.text) };
    clearTimeout(justDoneTimer);
    justDoneTimer = setTimeout(() => { justDone = null; if (myToken === viewToken) renderContent(); }, 8000);
    renderContent();
    try {
      await api(`/api/tasks/${encodeURIComponent(tk.id)}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "done" }),
      });
    } catch {
      tk.status = "todo";
      justDone = null;
      renderContent();
    }
    refresh();
  }

  async function undoNextDone() {
    if (!justDone) return;
    const { tk } = justDone;
    justDone = null;
    clearTimeout(justDoneTimer);
    tk.status = "todo";
    renderContent();
    try {
      await api(`/api/tasks/${encodeURIComponent(tk.id)}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "todo" }),
      });
    } catch {}
    refresh();
  }

  function scamStrip(scams) {
    return el("button", {
      type: "button", class: "scam-strip" + (scamOpen ? " is-open" : ""), "data-key": "scam-strip",
      "aria-expanded": String(scamOpen), onclick: () => { scamOpen = !scamOpen; renderContent(); },
    },
      el("span", { class: "scam-strip-icon", "aria-hidden": "true" }, icon("shield")),
      el("span", { class: "scam-strip-text" },
        el("span", { class: "scam-strip-title" }, t("scamCount", scams.length)),
        el("span", { class: "scam-strip-line" }, t("firstScam"))),
      icon("chevronDown", "chev"),
    );
  }

  function renderFirst(todo) {
    const explained = todo.filter((l) => l.plan && l.plan.plan);
    const onTodo = activeFilter === "todo";
    const asks = onTodo && explained.length >= 2;
    // The mic is then the screen's one dark button, so a card above it turns its own white.
    inviteSlot.classList.toggle("is-second", asks);
    if (!asks && allAsk) allAsk.stopRec();
    if (!onTodo || !todo.length) { firstSlot.replaceChildren(); return; }
    if (asks && !allAsk) {
      allAsk = askAllBox();
      const prev = activeCleanup;
      activeCleanup = () => { allAsk && allAsk.stopRec(); prev && prev(); };
    }
    const next = nextUp(todo);
    const scams = todo.filter(isScamLetter);
    firstSlot.replaceChildren(...[
      justDone ? el("div", { class: "next-undo", role: "status" },
        icon("checkCircle"),
        el("span", { class: "next-undo-text" }, t("nextJustDone", justDone.title)),
        el("button", { type: "button", class: "next-undo-btn", "data-key": "next-undo", onclick: undoNextDone }, t("undo"))) : null,
      next ? nextCard(next.l, next.tk) : null,
      scams.length ? scamStrip(scams) : null,
      ...(scams.length && scamOpen ? scams.map(letterCard) : []),
      asks ? allAsk.node : null,
    ].filter(Boolean));
  }

  // A letter on To do, closed: its date, name, amount and steps left. A tap opens its full card.
  function letterRow(l) {
    const left = openTasksOf(l).length;
    return el("button", {
      type: "button", class: "group-box first-row letter-row", "data-key": `row:${l.id}`,
      onclick: () => {
        openCards.add(l.id);
        renderContent();
        document.querySelector(`[data-key="more:${l.id}"]`)?.focus();
      },
    },
      firstCal(l),
      el("span", { class: "first-text" },
        firstTag(l),
        el("span", { class: "first-name" }, senderOf(l)),
        l.plan && l.plan.plan ? firstMeta(l) : el("span", { class: "first-line" }, t("explaining")),
        left > 1 ? el("span", { class: "first-line row-steps" }, t("stepsLeft", left)) : null),
      icon("chevronDown", "first-go"));
  }

  // One switch, two sides that look different: To do has a clock and a yellow count (it needs
  // you), Done a green tick and a green count. A count of 0 goes grey. It's built once and then
  // updated in place, so the white side (one piece behind both) can glide from one to the other.
  function drawFilter(nTodo, nDone) {
    let track = filterBar.querySelector(".seg-track");
    if (!track) {
      track = el("div", { class: "seg-track" }, el("span", { class: "seg-thumb", "aria-hidden": "true" }),
        ...[["todo", "clock"], ["done", "checkCircle"]].map(([id, ic]) =>
          el("button", { type: "button", class: `filter-pill is-${id}`, "data-key": `filter:${id}`, onclick: () => pickFilter(id) },
            el("span", { class: "filter-inner" },
              icon(ic, "filter-icon"), el("span", { class: "filter-label" }), el("span", { class: "filter-count" })))));
      filterBar.replaceChildren(track);
    }
    for (const [id, label, n] of [["todo", t("filterTodo"), nTodo], ["done", t("filterDone"), nDone]]) {
      const pill = track.querySelector(`.is-${id}`);
      pill.querySelector(".filter-label").textContent = label;
      const count = pill.querySelector(".filter-count");
      count.textContent = String(n);
      count.classList.toggle("is-zero", !n);
    }
    markFilter();
  }

  function markFilter() {
    const track = filterBar.querySelector(".seg-track");
    if (!track) return;
    track.classList.toggle("on-done", activeFilter === "done");
    for (const pill of track.querySelectorAll(".filter-pill")) {
      const on = pill.classList.contains(`is-${activeFilter}`);
      pill.classList.toggle("active", on);
      pill.setAttribute("aria-pressed", String(on));
    }
  }

  // The other side tapped: the white side glides over (CSS), the list slides a little the same
  // way and fades, then the other list comes in from the far side. Reduced motion: a plain swap.
  let swapToken = 0;
  function pickFilter(id) {
    if (id === activeFilter) return;
    const dir = id === "done" ? 1 : -1;
    activeFilter = id;
    const token = ++swapToken;
    const parts = [firstSlot, contentBox];
    if (motionReduced()) { renderContent(); return; }
    markFilter();
    // A tap mid-swap carries on from where the list is, not from the start.
    const from = parts.map((p) => { const cs = getComputedStyle(p); return { opacity: cs.opacity, transform: cs.transform }; });
    parts.forEach((p) => p.getAnimations().forEach((a) => a.id === "list-swap" && a.cancel()));
    const outs = parts.map((p, i) => p.animate([from[i], { opacity: 0, transform: `translateX(${-24 * dir}px)` }],
      { duration: 140, easing: "ease-in", fill: "forwards", id: "list-swap" }));
    outs[1].onfinish = () => {
      if (token !== swapToken) return;
      renderContent();
      outs.forEach((a) => a.cancel());
      parts.forEach((p) => p.animate([{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: "none" }],
        { duration: 220, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)", id: "list-swap" }));
    };
  }

  function renderContent() {
    const keep = focusedKey();
    // Scams first, then the soonest due date, then the newest letter.
    const sorted = [...latestLetters].sort((a, b) =>
      isScamLetter(b) - isScamLetter(a) ||
      (nextDueOf(a) || "9999").localeCompare(nextDueOf(b) || "9999") ||
      String(b.created_at).localeCompare(String(a.created_at)));
    const todo = sorted.filter((l) => !isFinished(l));
    const done = sorted.filter(isFinished);
    noteJoinWaiting(hid, household);
    tabSlot.replaceChildren(buildTabBar("family", hid, todo.length));
    topTabSlot.replaceChildren(buildTabBar("family", hid, todo.length, null, true));

    drawFilter(todo.length, done.length);

    // A helper without a photo is asked once for one (they have their own face on their phone).
    // The senior with nobody named yet (they started without one) is asked to add someone.
    // The senior, once there's a letter worth losing, is asked once to keep their link; the ask
    // to add someone waits until that's answered.
    if (!isOwner(household)) renderPhotoPrompt();
    else if (latestLetters.length && !keptLink(hid)) renderKeepCard();
    else if (pushOffered() || pushNote || pushOk) renderPushCard();
    else inviteSlot.replaceChildren(familyNames(household).length ? "" : el("section", { class: "group-box group-pad helper-invite" },
      el("span", { class: "helper-invite-icon", "aria-hidden": "true" }, icon("users")),
      el("h2", {}, t("helperInviteTitle")),
      el("p", {}, t("helperInviteBody")),
      el("button", {
        type: "button",
        class: "btn primary",
        onclick: async () => {
          try {
            await shareFamily(hid, household, familyChanged, { send: false });
          } catch {}
        },
      }, icon("plus"), el("span", {}, t("addSomeone"))),
    ));

    const list = activeFilter === "done" ? done : todo;
    // No letters: a hello. Nothing ticked yet gets no mascot (a tick would be untrue). Everything
    // ticked gets the all-done card below.
    const emptyMsg = !latestLetters.length ? t("noLetters") : t("noDoneTasks");
    const emptyPose = !latestLetters.length ? "wave" : null;
    // To do: scams sit under their strip at the top, the rest are short rows that open in place.
    const rows = activeFilter === "todo" ? list.filter((l) => !isScamLetter(l)) : null;
    // Every step ticked: Pal's done drawing says it before the words, then the next thing to do.
    const scanHref = `/?h=${encodeURIComponent(hid)}`;
    const allDone = () => el("div", { class: "group-box all-done" },
      mascot("done", "all-done-pal"),
      el("h2", { class: "all-done-title" }, t("allDone")),
      el("p", { class: "all-done-line" }, t("allDoneLine")),
      el("a", { class: "all-done-scan", href: scanHref, onclick: (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        tabSwitch("family", "scan", scanHref);
      } }, icon("camera"), el("span", {}, t("scanNew"))));
    contentBox.replaceChildren(
      ...(!list.length && latestLetters.length && activeFilter === "todo"
        ? [allDone()]
        : !list.length
        ? [el("div", { class: "group-box family-empty empty-with-mascot" }, emptyPose ? mascot(emptyPose) : null, el("p", { class: "empty-state" }, emptyMsg))]
        : rows
          ? (rows.length ? [el("h2", { class: "letters-heading" }, t("lettersCount", rows.length)),
              ...rows.map((l) => (openCards.has(l.id) ? letterCard(l) : letterRow(l)))] : [])
          : list.map(letterCard)),
    );
    renderFirst(todo);
    // A finished letter moves to Done, taking its tick with it: then the active filter takes focus.
    refocus(keep, ".filter-pill.active");
  }

  const familyChanged = () => { renderTopChrome(); renderContent(); renderJoins(); };

  // Someone typed the senior's code and waits for a yes. The sheet asks too while it's open;
  // this card is for when the senior closed it, or comes back to Family later.
  function renderJoins() {
    const reqs = isOwner(household) ? household.join_requests || [] : [];
    joinSlot.replaceChildren(...reqs.map((r) => joinRequestCard(hid, household, r, () => {
      familyChanged();
      (joinSlot.querySelector(".join-request-text") || app.querySelector(".family-faces button")
        || app.querySelector(".filter-pill.active"))?.focus();
    })));
  }

  // The senior's own page: who's waiting, and who's on the list, as part of the 5 s refresh.
  async function refreshPeople() {
    if (app.inert) return; // a sheet is open and checks for itself; two checks would race on `household`
    try {
      const fresh = await api(`/api/households/${encodeURIComponent(hid)}`);
      if (myToken !== viewToken) return;
      const joinsChanged = JSON.stringify(fresh.join_requests || []) !== JSON.stringify(household.join_requests || []);
      const peopleChanged = JSON.stringify(fresh.members) !== JSON.stringify(household.members);
      if (!joinsChanged && !peopleChanged) return;
      const keep = focusedKey();
      household.join_requests = fresh.join_requests || [];
      household.members = fresh.members;
      if (peopleChanged) renderTopChrome();
      renderContent(); // redraws the tabs too, with or without the person badge
      renderJoins();
      refocus(keep);
    } catch {}
  }

  async function refresh(force = false) {
    try {
      const [{ tasks }, { letters }] = await Promise.all([
        api(`/api/households/${encodeURIComponent(hid)}/tasks`),
        api(`/api/households/${encodeURIComponent(hid)}/letters`),
      ]);
      if (myToken !== viewToken) return;
      const snap = JSON.stringify({ tasks, letters });
      if (!force && snap === lastSnapshot) return;
      lastSnapshot = snap;
      latestTasks = tasks;
      latestLetters = letters;
      renderContent();
    } catch (e) {
      if (myToken !== viewToken) return;
      if (gone(e)) {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        return goneView(hid, e);
      }
    }
  }

  renderTopChrome();
  renderDangerZone();
  await refresh(true);
  if (isOwner(household)) pushKey().then((key) => { vapidKey = key; if (key && myToken === viewToken) renderContent(); });
  if (myToken !== viewToken) return;
  screenReady(t("familyTitle"));
  renderJoins();
  pollTimer = setInterval(() => {
    if (document.hidden) return;
    refresh();
    if (isOwner(household)) refreshPeople();
  }, 5000);
}

// ---------- settings ----------
// One place for what was scattered or only asked once: who can see the letters (the family
// sheet), this person's own link, language, text size (otherwise only asked in setup) and the
// terms. A helper's link sees the same page; only the owner can add or remove people in the sheet.
async function settingsView(hid, myToken) {
  runCleanup();
  app.classList.remove("is-home", "is-wide");
  let headerCleanups = [];
  const runHeaderCleanups = () => { headerCleanups.forEach((fn) => { try { fn(); } catch {} }); headerCleanups = []; };
  let stopJoinWatch = () => {};
  activeCleanup = () => { runHeaderCleanups(); stopJoinWatch(); };
  const topChrome = el("header", { class: "app-chrome-top" });
  const scroll = el("div", { class: "app-scroll" });
  const tabSlot = el("div");
  const topTabSlot = el("div", { class: "top-tab-slot" });
  app.replaceChildren(topChrome, scroll, el("div", { class: "app-chrome-bottom" }, tabSlot));

  let household;
  try { household = await api(`/api/households/${encodeURIComponent(hid)}`); }
  catch (e) {
    if (myToken !== viewToken) return;
    return gone(e) ? goneView(hid, e) : scroll.replaceChildren(el("p", { class: "error" }, e.message));
  }
  if (myToken !== viewToken) return;
  rememberReturn(location.pathname + location.search);
  rememberFamily(hid, household);

  // The senior's language is "lang"; a helper keeps their own, as on the Family page.
  const owner = isOwner(household);
  const langKey = owner ? "lang" : "familyLang";
  lang = (!owner && localStorage.getItem("familyLang")) || storedLang();
  if (!T[lang]) lang = "en";
  document.documentElement.lang = lang;
  let todo = 0;
  // Reminders on this phone (the senior's own link only): shown once the server says it can send them.
  let remindKey = null, remindBusy = false, remindErr = "";
  if (owner) pushKey().then((k) => { if (k && myToken === viewToken) { remindKey = k; render(); } });

  function setLang(code) {
    lang = code;
    try {
      localStorage.setItem(langKey, code);
      // On the senior's own link the Family page follows the senior's language too.
      if (owner) localStorage.removeItem("familyLang");
    } catch {}
    document.documentElement.lang = lang;
    render();
  }

  const tabs = () => {
    noteJoinWaiting(hid, household);
    tabSlot.replaceChildren(buildTabBar("settings", hid, todo));
    topTabSlot.replaceChildren(buildTabBar("settings", hid, todo, null, true));
  };

  const row = (attrs, iconName, label, sub, end) => el(attrs.href ? "a" : "button",
    { class: "settings-row", ...(attrs.href ? {} : { type: "button" }), ...attrs },
    el("span", { class: "settings-icon" }, icon(iconName)),
    el("span", { class: "settings-text" },
      el("span", { class: "settings-label" }, label),
      sub ? el("span", { class: "settings-sub" }, sub) : null,
    ),
    end === undefined ? icon("chevronRight", "row-chev") : end,
  );

  function render() {
    runHeaderCleanups();
    topChrome.replaceChildren(tabHeader(topTabSlot, setLang, (fn) => headerCleanups.push(fn), household));

    const names = familyNames(household);
    const profile = profileRow();
    const people = row({
      "aria-haspopup": "dialog",
      "data-key": "people",
      onclick: () => familySheet(hid, household, render),
    }, "users", t("familyWho"), names.length ? names.join(", ") : null);


    const linkUrl = `${location.origin}/?h=${encodeURIComponent(hid)}${owner ? "" : "&v=family"}`;
    // The row shares (the phone's share sheet); Copy beside it copies in one tap (Yu's pick, 9 Dec).
    // Two buttons side by side, since a button can't hold another.
    const copy = el("button", { type: "button", class: "btn compact link-copy", "data-key": "copy-link", "aria-label": t("copyMyLink") },
      icon("copy"), el("span", { "aria-hidden": "true" }, t("copy")));
    let copyTimer = null;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(linkUrl); } catch { return; }
      clearTimeout(copyTimer);
      copy.classList.add("is-copied");
      copy.replaceChildren(icon("check"), el("span", { "aria-hidden": "true" }, t("copiedShort")));
      announce(t("copied"));
      copyTimer = setTimeout(() => {
        copy.classList.remove("is-copied");
        copy.replaceChildren(icon("copy"), el("span", { "aria-hidden": "true" }, t("copy")));
      }, 2000);
    });
    const share = el("div", { class: "settings-row-split" },
      row({
        "data-key": "share",
        onclick: () => shareLink(linkUrl).then((how) => { if (how === "copied") announce(t("copied")); }).catch(() => {}),
      }, "send", t("myLink"), null, null),
      copy);

    const language = el("div", { class: "settings-row is-static" },
      el("span", { class: "settings-icon" }, icon("globe")),
      el("span", { class: "settings-text" }, el("span", { class: "settings-label", id: "set-lang" }, t("languageLabel"))),
      langSelect(lang, (code) => { setLang(code); app.querySelector(".lang-select")?.focus(); }),
    );

    const size = sizeStepper((v) => {
      try {
        // Kept where setup kept it: on the device for "my own phone", for this tab otherwise.
        if (ownDevice()) { localStorage.setItem("lp_text", v); sessionStorage.removeItem("lp_text"); }
        else sessionStorage.setItem("lp_text", v);
      } catch {}
    });
    // One row: the level under the name, and - and + at the end. The buttons keep their words
    // ("Smaller", "Bigger") as their spoken names.
    size.buttons.querySelectorAll(".size-step > span").forEach((s) => s.classList.add("sr-only"));
    const textSize = el("div", { class: "settings-row is-static settings-size", role: "group", "aria-labelledby": "set-size" },
      el("span", { class: "settings-icon" }, icon("type")),
      el("span", { class: "settings-text" }, el("span", { class: "settings-label", id: "set-size" }, t("textSizeLabel")), size.bar),
      size.buttons,
    );

    const device = row({ "data-key": "device", onclick: () => deviceSheet(render) },
      "smartphone", t("thisPhone"), t(ownDevice() ? "phoneMine" : "phoneShared"));

    const reminders = remindersRow();
    const voice = voiceRow();

    // The rarely used links sit in one quiet line under the cards. Someone helping more than one
    // family joins the next one here; this one stays on the phone.
    const foot = el("div", { class: "settings-foot" },
      el("a", { ...linkTo("/join"), "data-key": "join" }, t("joinAnother")),
      el("span", { class: "settings-foot-break", "aria-hidden": "true" }), // the two notices share the next line
      el("a", { ...linkTo("/terms") }, t("termsTitle")),
      el("a", { ...linkTo("/privacy") }, t("privacyTitle")),
    );

    scroll.replaceChildren(
      el("h1", { class: "sr-only" }, t("navSettings")),
      el("div", { class: "settings" },
        profile,
        el("h2", { class: "settings-group-label" }, t("navFamily")),
        el("div", { class: "group-box settings-group" }, people, share),
        el("h2", { class: "settings-group-label" }, t("onThisPhone")),
        el("div", { class: "group-box settings-group" }, textSize, language, voice, reminders, device),
        foot,
      ),
    );
    tabs();
  }

  // Your own face and name, at the top as in most apps (Yu's pick, 9 Dec): the senior's on her own
  // link, a helper's own on theirs. A tap opens the phone's picker; Remove sits beside it once
  // there's a photo. A helper's photo is the one on the family list, so it changes there too.
  let photoErr = "", photoBusy = false;
  function profileRow() {
    const me = owner ? null : (household.members || []).find((m) => m.id === household.me);
    if (!owner && !me) return null;
    const url = owner ? seniorPhotoUrl(hid)
      : `/api/households/${encodeURIComponent(hid)}/members/${encodeURIComponent(me.id)}/photo`;
    const person = owner ? { name: household.senior_name || t("you"), photo: household.senior_photo } : me;
    const after = async (msg) => {
      const fresh = await api(`/api/households/${encodeURIComponent(hid)}`);
      Object.assign(household, { senior_photo: fresh.senior_photo, members: fresh.members, caregiver_name: fresh.caregiver_name });
      announce(msg);
    };
    const done = (key) => { photoBusy = false; render(); app.querySelector(`[data-key="${key}"]`)?.focus(); };
    const fail = (e) => { photoErr = (e && e.message) || t("photoFailed"); announce(photoErr); };
    const face = el("span", { class: "profile-face" }, faceAvatar(person),
      el("span", { class: "photo-badge", "aria-hidden": "true" }, icon("camera")));
    const main = el("button", {
      type: "button", class: "settings-row profile-row", "data-key": "my-photo",
      onclick: async () => {
        if (photoBusy) return;
        photoBusy = true; photoErr = "";
        try { if (await pickPhotoTo(url)) await after(t("photoSaved")); } catch (e) { fail(e); }
        done("my-photo");
      },
    }, face, el("span", { class: "settings-text" },
      el("span", { class: "settings-label profile-name" }, person.name),
      el("span", { class: "settings-sub" + (photoErr ? " is-error" : "") }, photoErr || t(person.photo ? "photoChange" : "photoPromptTitle"))));
    const remove = person.photo ? el("button", {
      type: "button", class: "btn compact profile-remove", "data-key": "remove-photo", "aria-label": t("photoRemove"),
      onclick: async () => {
        if (photoBusy) return;
        photoBusy = true; photoErr = "";
        try { await api(url, { method: "DELETE" }); await after(t("photoRemoved")); } catch (e) { fail(e); }
        done("my-photo");
      },
    }, icon("trash")) : null;
    return el("div", { class: "group-box settings-group" }, remove ? el("div", { class: "settings-row-split is-profile" }, main, remove) : main);
  }

  // The voice guide (see voiceOn): the knob moves at once, the row is redrawn once it has landed.
  function voiceRow() {
    const on = voiceOn();
    const knob = el("span", { class: "switch" + (on ? " is-on" : ""), "aria-hidden": "true" });
    const r = row({
      role: "switch", "aria-checked": String(on), "data-key": "voice",
      onclick: async () => {
        setVoice(!on);
        r.setAttribute("aria-checked", String(!on));
        knob.classList.toggle("is-on", !on);
        await new Promise((ok) => setTimeout(ok, motionReduced() ? 0 : 260));
        render();
        app.querySelector('[data-key="voice"]')?.focus();
      },
    }, on ? "volume" : "volumeX", t("voiceGuide"), null, knob);
    r.classList.add("has-switch");
    return r;
  }

  // One switch: on asks the phone (the same steps as the Family card, test notification included),
  // off makes the server forget this phone for this family. The switch moves at once and the row is
  // redrawn when the phone or server has answered; if that failed it moves back with the reason.
  function remindersRow() {
    if (!owner || !remindKey) return null;
    if (isIOS() && !isInstalled()) {
      return row({ "data-key": "reminders", "aria-haspopup": "dialog", onclick: () => installSheet() },
        "bell", t("remindersLabel"), t("remindersInstall"));
    }
    if (!pushSupported()) return null;
    if (Notification.permission === "denied") {
      return el("div", { class: "settings-row is-static" },
        el("span", { class: "settings-icon" }, icon("bell")),
        el("span", { class: "settings-text" },
          el("span", { class: "settings-label" }, t("remindersLabel")),
          el("span", { class: "settings-sub" }, t("remindersBlocked"))));
    }
    const on = Notification.permission === "granted" && !!pushPhoneId(hid);
    const knob = el("span", { class: "switch" + (on ? " is-on" : ""), "aria-hidden": "true" });
    const r = row({
      role: "switch", "aria-checked": String(on), "data-key": "reminders",
      onclick: async () => {
        if (remindBusy) return;
        remindBusy = true;
        remindErr = "";
        r.setAttribute("aria-checked", String(!on));
        knob.classList.toggle("is-on", !on);
        try {
          if (on) { await turnOffPush(hid); announce(t("remindersOff")); }
          else if (await turnOnPush(hid, remindKey) === "on") announce(t("pushOn"));
        } catch {
          remindErr = t(on ? "errorGeneric" : "pushFailed");
          announce(remindErr);
        }
        remindBusy = false;
        await new Promise((ok) => setTimeout(ok, motionReduced() ? 0 : 260)); // let the knob land first
        render();
        app.querySelector('[data-key="reminders"]')?.focus();
      },
    }, "bell", t("remindersLabel"), remindErr || t("remindersSub"), knob);
    r.classList.add("has-switch");
    if (remindErr) r.querySelector(".settings-sub")?.classList.add("is-error");
    return r;
  }

  render();
  screenReady(t("navSettings"));
  stopJoinWatch = watchJoins(hid, household, myToken, tabs);
  try {
    const { tasks } = await api(`/api/households/${encodeURIComponent(hid)}/tasks`);
    if (myToken !== viewToken) return;
    todo = lettersToDo(tasks);
    tabs();
  } catch {}
}

// ---------- join ----------
// /join: a family member types the senior's code and their own name, then waits for the senior
// to tap Allow; then their own link opens. The wait survives a refresh: its token is kept for
// this tab. ?c=1234 fills the code in.
const JOIN_TOKEN_KEY = "lp_join";
function joinView(myToken, prefill = "") {
  runCleanup();
  lang = localStorage.getItem("familyLang") || storedLang();
  if (!T[lang]) lang = "en";
  document.documentElement.lang = lang;
  let timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  activeCleanup = stop;
  const keepToken = (tok) => {
    try { if (tok) sessionStorage.setItem(JOIN_TOKEN_KEY, tok); else sessionStorage.removeItem(JOIN_TOKEN_KEY); } catch {}
  };
  const savedToken = () => { try { return sessionStorage.getItem(JOIN_TOKEN_KEY); } catch { return null; } };

  // Back to the family this phone came from, or the start page. The home-screen app has no
  // browser back, so without this "Join another family" was a dead end.
  const fams = savedFamilies();
  const backTo = savedReturn() || (fams.length ? familyUrl(fams[0]) : "/");
  const topChrome = el("header", { class: "app-chrome-top" },
    headerRow(el("div", { class: "header-left" },
      el("button", { type: "button", class: "header-back join-back", onclick: () => goTo(backTo, -1) },
        icon("chevronLeft"), el("span", {}, t("setupBack")))), null));
  const body = el("div", { class: "join-body" });
  app.replaceChildren(topChrome, el("div", { class: "app-scroll is-fit" }, body));

  function showForm(msg = "", code = prefill, name = "") {
    stop();
    const codeIn = el("input", {
      class: "field-input join-code-input", id: "join-code", inputmode: "numeric", autocomplete: "off",
      maxlength: "7", value: code, "aria-describedby": "join-err",
    });
    const nameIn = el("input", {
      class: "field-input", id: "join-name", autocomplete: "name", maxlength: "40", value: name, "aria-describedby": "join-err",
    });
    const err = el("p", { class: "error", id: "join-err", role: "alert" }, msg);
    const submit = el("button", { type: "submit", class: "btn primary" }, t("joinAction"));
    for (const input of [codeIn, nameIn]) input.addEventListener("input", () => { err.textContent = ""; });
    const form = el("form", {
      class: "join-form", novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const digits = codeIn.value.replace(/\D/g, "");
        if (digits.length !== 4) { err.textContent = t("joinCodeHint"); codeIn.focus(); return; }
        if (!nameIn.value.trim()) { err.textContent = t("typeNameHint"); nameIn.focus(); return; }
        setBusy(submit, true);
        try {
          const { token } = await api("/api/join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: digits, name: nameIn.value.trim() }),
          });
          if (myToken !== viewToken) return;
          keepToken(token);
          wait(token);
        } catch (e2) {
          setBusy(submit, false);
          err.textContent = e2.status === 429 ? t("joinTooMany") : e2.status === 404 ? t("joinBadCode") : e2.message;
          codeIn.focus();
        }
      },
    },
      el("label", { class: "form-label", for: "join-code" }, t("joinCode")),
      codeIn,
      el("label", { class: "form-label", for: "join-name" }, t("yourName")),
      nameIn,
      err,
      submit,
    );
    body.replaceChildren(el("h1", { class: "join-title" }, t("joinTitle")), form);
    (code ? nameIn : codeIn).focus();
  }

  function showEnd(title) {
    stop();
    keepToken(null);
    const h = el("h1", { tabindex: "-1" }, title);
    body.replaceChildren(el("div", { class: "idle-hero" },
      el("div", { class: "viewfinder-badge" }, icon("alert")),
      h,
      el("p", { class: "idle-desc" }, t("joinAskNew")),
      el("button", { type: "button", class: "btn primary", onclick: () => showForm() }, t("tryAgain")),
    ));
    h.focus();
  }

  function wait(token) {
    const h = el("h1", { tabindex: "-1" }, t("joinWaiting"));
    body.replaceChildren(el("div", { class: "idle-hero" },
      mascot("wave"),
      h,
      el("p", { class: "idle-desc" }, t("joinWaitingBody")),
    ));
    h.focus();
    const check = async () => {
      try {
        const s = await api(`/api/join/${encodeURIComponent(token)}`);
        if (myToken !== viewToken) return;
        if (s.status === "allowed") {
          stop();
          keepToken(null);
          movePage(1, () => {
            history.replaceState({ app: true, at: histAt }, "", `/?h=${encodeURIComponent(s.key)}&v=family`);
            route();
          });
        } else if (s.status === "declined") showEnd(t("joinDeclined"));
        else if (s.status === "expired") showEnd(t("joinExpired"));
      } catch (e) {
        if (myToken === viewToken && e.status === 404) showEnd(t("joinExpired"));
      }
    };
    stop();
    timer = setInterval(() => { if (!document.hidden) check(); }, 3000);
    check();
  }

  const pending = savedToken();
  if (pending) wait(pending); else showForm();
  screenReady(t("joinTitle"));
}

// ---------- route ----------
function route() {
  const myToken = ++viewToken;
  shownKind = pageKind();
  // The landing page is a full-width web page; every other view is the phone-sized app shell.
  const landing = isLanding();
  app.className = landing ? "land-shell" : "app-shell";
  document.body.classList.toggle("is-landing", landing);
  const p = new URLSearchParams(location.search);
  const hid = p.get("h");
  accessKey = hid || "";
  if (hid) adoptStartSettings(p);
  Player.headers = keyHeaders();
  document.title = DEFAULT_TITLE;
  if (hid && p.get("v") === "settings") {
    settingsView(hid, myToken);
  } else if (hid && p.get("v") === "family") {
    // A helper picks their own language here; on the senior's phone it follows the senior's.
    lang = localStorage.getItem("familyLang") || storedLang();
    if (!T[lang]) lang = "en";
    familyView(hid, myToken);
  } else if (hid) {
    lang = storedLang();
    if (!T[lang]) lang = "en";
    seniorView(hid, myToken);
  } else if (pagePath() === "/join") {
    joinView(myToken, (p.get("c") || "").replace(/\D/g, "").slice(0, 4));
  } else if (isLanding()) {
    landingView();
  } else if (pagePath() === "/terms" || pagePath() === "/privacy") {
    lang = storedLang();
    legalView(pagePath() === "/terms" ? "terms" : "privacy");
  } else {
    lang = storedLang();
    appEntry(p);
  }
  pointManifest(hid);
}

// The home-screen icon must open these letters: an iPhone home-screen app has its own storage,
// apart from Safari's, so the manifest's start address carries the key, the language and the
// text size (served by /manifest.webmanifest in app/main.py).
function pointManifest(hid) {
  const link = document.querySelector('link[rel="manifest"]');
  if (!link) return;
  link.href = hid ? `/manifest.webmanifest?${new URLSearchParams({ h: hid, l: lang, t: pref("lp_text") || "1" })}` : "/manifest.webmanifest";
}

// Opened from that icon for the first time: nothing is stored yet, so take the language and
// text size from the address. Never overrides what this browser already has.
function adoptStartSettings(p) {
  try {
    const l = p.get("l");
    const size = p.get("t");
    if (l && T[l] && !localStorage.getItem("lang")) localStorage.setItem("lang", l);
    if (size && TEXT_SIZES.some(([v]) => v === size) && pref("lp_text") == null) {
      localStorage.setItem("lp_text", size);
      applyTextSize();
    }
  } catch {}
}

// "/" with no household: the start page and setup the first time, then straight to the reader's
// letters if this tab (or, on their own phone, this device) remembers them, or a new household.
function appEntry(p) {
  if (!setupDone()) {
    let n = Number(p.get("setup")) || 0;
    if (!n && !(history.state && history.state.setup === 0)) n = savedSetupStep();
    return setupView(n);
  }
  const fams = savedFamilies();
  const back = savedReturn() || (fams.length ? familyUrl(fams[0]) : null);
  if (back && /[?&]h=/.test(back)) {
    history.replaceState(null, "", back);
    return route();
  }
  startView();
}

let shownKind = pageKind();
window.addEventListener("popstate", () => {
  if (closePhotoViewer) return closePhotoViewer();
  const at = (history.state && history.state.at) || 0;
  const dir = at < histAt ? -1 : 1;
  histAt = at;
  const from = shownKind;
  shownKind = pageKind();
  // Into an app page from an app or setup page moves; setup steps and the guide keep their own.
  if (shownKind === "app" && from !== "land") movePage(dir, route);
  else route();
});
applyTextSize();
route();
welcomeOnce();
