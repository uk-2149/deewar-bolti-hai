// Wall page, capture, mark, and their components. Keys are the exact
// Hinglish source strings passed to t(); {var} placeholders match the call.
export const dictB: Record<string, { en: string; hi: string }> = {
  // app/wall/[wallId]/page.tsx
  "Deewar khul rahi hai…": { en: "Opening the wall…", hi: "दीवार खुल रही है…" },
  "Yeh deewar nahi mili.": { en: "This wall wasn't found.", hi: "यह दीवार नहीं मिली।" },
  "← Mere ghar": { en: "← My homes", hi: "← मेरे घर" },
  Breadcrumb: { en: "Breadcrumb", hi: "पथ" },
  "Mere ghar": { en: "My homes", hi: "मेरे घर" },
  "Jagah chun li. Ab poochho: “Yahan TV laga sakta hoon?”": {
    en: "Spot picked. Now ask: “Can I mount a TV here?”",
    hi: "जगह चुन ली। अब पूछो: “यहाँ TV लगा सकता हूँ?”",
  },
  "Jahan drill karna hai, photo pe wahan tap karo.": {
    en: "Tap the photo where you want to drill.",
    hi: "जहाँ ड्रिल करना है, फ़ोटो पर वहाँ टैप करो।",
  },
  "Lal = pipe/wire + kam se kam 10 cm margin. Hara = khali mark kiya hua. Baaki jagah ka pata nahi. Yeh andaaza hai, guarantee nahi.":
    {
      en: "Red = pipe/wire + at least 10 cm margin. Green = marked empty. The rest is unknown. This is an estimate, not a guarantee.",
      hi: "लाल = पाइप/वायर + कम से कम 10 सेमी मार्जिन। हरा = खाली मार्क किया हुआ। बाकी जगह का पता नहीं। यह अंदाज़ा है, गारंटी नहीं।",
    },
  "Zones chhupao": { en: "Hide zones", hi: "ज़ोन छिपाओ" },
  "Zones dikhao": { en: "Show zones", hi: "ज़ोन दिखाओ" },
  "Nishaan hatao": { en: "Clear the mark", hi: "निशान हटाओ" },
  "Pipe/wire mark karo": { en: "Mark pipes/wires", hi: "पाइप/वायर मार्क करो" },
  "Photo aur awaaz": { en: "Photo and voice", hi: "फ़ोटो और आवाज़" },
  "Yahan TV laga sakta hoon?": { en: "Can I mount a TV here?", hi: "यहाँ TV लगा सकता हूँ?" },
  "Pipe kahan hai?": { en: "Where is the pipe?", hi: "पाइप कहाँ है?" },

  // app/wall/[wallId]/capture/page.tsx
  "Khul raha hai…": { en: "Opening…", hi: "खुल रहा है…" },
  "← Ghar": { en: "← Home", hi: "← घर" },
  "Photo badalne se purane nishaan galat jagah dikh sakte hain. Baad mein dobara check karna. Badlein?":
    {
      en: "Changing the photo may make old marks appear in the wrong place. Check them again afterwards. Change it?",
      hi: "फ़ोटो बदलने से पुराने निशान गलत जगह दिख सकते हैं। बाद में दोबारा चेक करना। बदलें?",
    },
  "Photo save nahi hui. Phone mein jagah check karo.": {
    en: "The photo couldn't be saved. Check the space on your phone.",
    hi: "फ़ोटो सेव नहीं हुई। फ़ोन में जगह चेक करो।",
  },
  "Sarvam sun ke likh raha hai…": {
    en: "Sarvam is listening and writing it down…",
    hi: "Sarvam सुनकर लिख रहा है…",
  },
  "Pipe aur wire dhoondh raha hoon…": {
    en: "Looking for pipes and wires…",
    hi: "पाइप और वायर ढूँढ रहा हूँ…",
  },
  "Tags nahi bane, par transcript theek hai. {detail}": {
    en: "Tags couldn't be made, but the transcript is fine. {detail}",
    hi: "टैग नहीं बने, पर ट्रांसक्रिप्ट ठीक है। {detail}",
  },
  "Save ho raha hai…": { en: "Saving…", hi: "सेव हो रहा है…" },
  "Awaaz save nahi hui. Phone mein jagah check karo.": {
    en: "The voice note couldn't be saved. Check the space on your phone.",
    hi: "आवाज़ सेव नहीं हुई। फ़ोन में जगह चेक करो।",
  },
  "← Wapas": { en: "← Back", hi: "← वापस" },
  "Plaster se pehle: photo lo, phir mistri se bulwao.": {
    en: "Before plastering: take a photo, then get the mistri to talk.",
    hi: "प्लास्टर से पहले: फ़ोटो लो, फिर मिस्त्री से बुलवाओ।",
  },
  "Pre-plaster wall": { en: "Pre-plaster wall", hi: "प्लास्टर से पहले की दीवार" },
  "Seedhe saamne se, poori deewar": {
    en: "Straight from the front, the whole wall",
    hi: "सीधे सामने से, पूरी दीवार",
  },
  "Photo badlo": { en: "Change photo", hi: "फ़ोटो बदलो" },
  "Deewar ki photo lagao": { en: "Add a photo of the wall", hi: "दीवार की फ़ोटो लगाओ" },
  "Chaudai (cm)": { en: "Width (cm)", hi: "चौड़ाई (सेमी)" },
  "Oonchai (cm)": { en: "Height (cm)", hi: "ऊँचाई (सेमी)" },
  "Tape se naapo: 10 cm ka margin isi naap se banta hai.": {
    en: "Measure with a tape: the 10 cm margin comes from this measurement.",
    hi: "टेप से नापो: 10 सेमी का मार्जिन इसी नाप से बनता है।",
  },
  "भैया, बताओ क्या कहाँ है": { en: "Bhaiya, tell us what's where", hi: "भैया, बताओ क्या कहाँ है" },
  "Hindi, Odia, Hinglish, jo bhasha apni ho": {
    en: "Hindi, Odia, Hinglish — whichever language is yours",
    hi: "हिंदी, ओड़िया, हिंग्लिश, जो भाषा अपनी हो",
  },
  "Bolo dabao aur batao": { en: "Tap Speak and tell us", hi: "बोलो दबाओ और बताओ" },
  "Mic nahi hai? Audio file upload karo": {
    en: "No mic? Upload an audio file",
    hi: "माइक नहीं है? ऑडियो फ़ाइल अपलोड करो",
  },
  Recording: { en: "Recording", hi: "रिकॉर्डिंग" },
  "Language auto-detected": { en: "Language auto-detected", hi: "भाषा अपने आप पहचानी गई" },
  "Kya hai": { en: "What is it", hi: "क्या है" },
  Naam: { en: "Name", hi: "नाम" },
  "jagah nahi batayi": { en: "place not mentioned", hi: "जगह नहीं बताई" },
  Hatao: { en: "Remove", hi: "हटाओ" },
  "Kisne bola?": { en: "Who spoke?", hi: "किसने बोला?" },
  "Sahi hai, save karo": { en: "That's right, save it", hi: "सही है, सेव करो" },
  "Yeh awaaz hamesha ke liye hat jayegi. Hatayein?": {
    en: "This voice note will be removed forever. Remove it?",
    hi: "यह आवाज़ हमेशा के लिए हट जाएगी। हटाएँ?",
  },
  "Yeh awaaz hatao": { en: "Remove this voice note", hi: "यह आवाज़ हटाओ" },
  "Ab pipe aur wire mark karo →": {
    en: "Now mark the pipes and wires →",
    hi: "अब पाइप और वायर मार्क करो →",
  },

  // Tag types and speaker roles (capture + voice-note)
  Pipe: { en: "Pipe", hi: "पाइप" },
  Wire: { en: "Wire", hi: "वायर" },
  Valve: { en: "Valve", hi: "वाल्व" },
  Drain: { en: "Drain", hi: "ड्रेन" },
  Plumber: { en: "Plumber", hi: "प्लंबर" },
  Electrician: { en: "Electrician", hi: "इलेक्ट्रिशियन" },
  "Raj mistri": { en: "Mason", hi: "राज मिस्त्री" },
  Owner: { en: "Owner", hi: "मालिक" },

  // app/wall/[wallId]/mark/page.tsx
  "Switchboard, darwaza ya khidki pe tap karo — jo plaster ke baad bhi dikhega.": {
    en: "Tap the switchboard, door or window — whatever will still show after plastering.",
    hi: "स्विचबोर्ड, दरवाज़ा या खिड़की पर टैप करो — जो प्लास्टर के बाद भी दिखेगा।",
  },
  "Pipe ya wire ke raste pe ek-ek karke tap karo, phir neeche save karo.": {
    en: "Tap along the pipe or wire's route, one point at a time, then save below.",
    hi: "पाइप या वायर के रास्ते पर एक-एक करके टैप करो, फिर नीचे सेव करो।",
  },
  "Khali jagah ke do ulte kono pe tap karo. Sirf woh jagah jo mistri ne khali batayi.": {
    en: "Tap two opposite corners of the empty area. Only space the mistri said is empty.",
    hi: "खाली जगह के दो उल्टे कोनों पर टैप करो। सिर्फ़ वह जगह जो मिस्त्री ने खाली बताई।",
  },
  "Nishaan lagao": { en: "Add marks", hi: "निशान लगाओ" },
  "Switch / darwaza": { en: "Switch / door", hi: "स्विच / दरवाज़ा" },
  "Pipe / wire": { en: "Pipe / wire", hi: "पाइप / वायर" },
  "Khali jagah": { en: "Empty area", hi: "खाली जगह" },
  "Naam, jaise “Garam paani ki line”": {
    en: "Name, e.g. “Hot water line”",
    hi: "नाम, जैसे “गरम पानी की लाइन”",
  },
  "Motai (cm)": { en: "Thickness (cm)", hi: "मोटाई (सेमी)" },
  "Gehrai (cm)": { en: "Depth (cm)", hi: "गहराई (सेमी)" },
  "pata ho toh": { en: "if you know it", hi: "पता हो तो" },
  "Rasta save karo ({points} point)": {
    en: "Save route ({points} points)",
    hi: "रास्ता सेव करो ({points} पॉइंट)",
  },
  "Pichla point hatao": { en: "Remove last point", hi: "पिछला पॉइंट हटाओ" },
  "Is deewar pe": { en: "On this wall", hi: "इस दीवार पर" },
  "{label} ({margin} cm margin)": {
    en: "{label} ({margin} cm margin)",
    hi: "{label} ({margin} सेमी मार्जिन)",
  },
  "✓ {label} (area)": { en: "✓ {label} (area)", hi: "✓ {label} (क्षेत्र)" },
  "{label} (khatra area)": { en: "{label} (danger area)", hi: "{label} (ख़तरा क्षेत्र)" },
  "Ho gaya, deewar se poochho →": { en: "Done — ask the wall →", hi: "हो गया, दीवार से पूछो →" },
  "“{name}” hata dein?": { en: "Remove “{name}”?", hi: "“{name}” हटा दें?" },
  // Stored default safe-zone label, display-translated where rendered.
  Khali: { en: "Empty", hi: "खाली" },

  // components/wall-tile.tsx
  "Poochho →": { en: "Ask →", hi: "पूछो →" },
  "Photo lo →": { en: "Take a photo →", hi: "फ़ोटो लो →" },

  // components/wall-view.tsx (incl. ANCHOR_LABEL values)
  "{name}, plaster se pehle": { en: "{name}, before plastering", hi: "{name}, प्लास्टर से पहले" },
  "Asli photo nahi hai, sirf drawing": {
    en: "No real photo, just a drawing",
    hi: "असली फ़ोटो नहीं है, सिर्फ़ ड्रॉइंग",
  },
  Switchboard: { en: "Switchboard", hi: "स्विचबोर्ड" },
  Darwaza: { en: "Door", hi: "दरवाज़ा" },
  Khidki: { en: "Window", hi: "खिड़की" },
  Floor: { en: "Floor", hi: "फ़र्श" },

  // components/steps.tsx
  Photo: { en: "Photo", hi: "फ़ोटो" },
  Awaaz: { en: "Voice", hi: "आवाज़" },
  Nishaan: { en: "Marks", hi: "निशान" },

  // components/record-button.tsx
  Bolo: { en: "Speak", hi: "बोलो" },
  Ruko: { en: "Stop", hi: "रुको" },
  "Sun raha hoon, bolte raho": { en: "Listening, keep talking", hi: "सुन रहा हूँ, बोलते रहो" },

  // components/audio-player.tsx
  "{label} roko": { en: "Stop {label}", hi: "{label} रोको" },
  "{label} sunao": { en: "Play {label}", hi: "{label} सुनाओ" },
  "Yeh audio is phone pe nahi chal raha.": {
    en: "This audio won't play on this phone.",
    hi: "यह ऑडियो इस फ़ोन पर नहीं चल रहा।",
  },

  // components/voice-note.tsx
  "Sample awaaz (computer ki, asli mistri nahi)": {
    en: "Sample voice (computer-made, not a real mistri)",
    hi: "सैंपल आवाज़ (कंप्यूटर की, असली मिस्त्री नहीं)",
  },
  "{role} ki asli awaaz": { en: "{role}'s real voice", hi: "{role} की असली आवाज़" },
  "Mistri ki awaaz": { en: "The mistri's voice", hi: "मिस्त्री की आवाज़" },
  "Audio nahi hai.": { en: "No audio.", hi: "ऑडियो नहीं है।" },
};
