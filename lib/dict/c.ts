/**
 * Dictionary C: ask panel, memory card, and the error messages thrown by
 * lib/auth.ts, lib/voice.ts and lib/store.ts (thrown Hinglish strings are
 * the keys; templated ones carry {placeholders}).
 */
export const dictC: Record<string, { en: string; hi: string }> = {
  Yaadein: { en: "Memories", hi: "यादें" },
  "Photo hai": { en: "Photo saved", hi: "फ़ोटो है" },
  // Navigation (aria label)
  "Main navigation": { en: "Main navigation", hi: "मुख्य नेविगेशन" },
  "Plaster se pehle wali sample deewar": { en: "Sample wall before plaster", hi: "प्लास्टर से पहले की सैंपल दीवार" },
  "Garam paani — drill mat karo": { en: "Hot water — do not drill", hi: "गर्म पानी — ड्रिल मत करो" },
  "Khali — yahan safe hai": { en: "Empty — safe here", hi: "खाली — यहाँ सुरक्षित है" },
  "Sample deewar photo hai — asli photo aapke ghar ki hogi, plaster se pehle wali.": { en: "This is a sample wall photo — your real photo will be of your own wall, taken before plaster.", hi: "यह सैंपल दीवार की फ़ोटो है — असली फ़ोटो आपके घर की होगी, प्लास्टर से पहले ली हुई।" },

  // Ask panel — verdict headings
  "Drill mat karo": { en: "Do not drill", hi: "ड्रिल मत करो" },
  "Khali mark hai": { en: "Marked empty", hi: "खाली मार्क है" },
  "Pakka nahi": { en: "Not sure", hi: "पक्का नहीं" },
  "Ghar ko yaad hai": { en: "The house remembers", hi: "घर को याद है" },

  // Ask panel — controls, busy, notices
  "Ghar se poochho": { en: "Ask the house", hi: "घर से पूछो" },
  "Photo pe tap karo, phir ghanti dabao": {
    en: "Tap the photo, then press the bell",
    hi: "फ़ोटो पर टैप करो, फिर घंटी दबाओ",
  },
  "Ghanti dabao, sawaal poochho": {
    en: "Press the bell and ask your question",
    hi: "घंटी दबाओ, सवाल पूछो",
  },
  "Ya yahan likho": { en: "Or type here", hi: "या यहाँ लिखो" },
  Sawaal: { en: "Question", hi: "सवाल" },
  Poochho: { en: "Ask", hi: "पूछो" },
  "Likh ke poochho": { en: "Ask by typing", hi: "लिखकर पूछो" },
  "Ghar yaad kar raha hai…": { en: "The house is remembering…", hi: "घर याद कर रहा है…" },
  "Sawaal samajh raha hoon…": { en: "Understanding your question…", hi: "सवाल समझ रहा हूँ…" },
  "{error} Sawaal likh ke bhi poochh sakte ho.": {
    en: "{error} You can also type your question.",
    hi: "{error} सवाल लिखकर भी पूछ सकते हो।",
  },
  "Jawab ki awaaz nahi ban payi (network ya Sarvam). Likha hua jawab upar hai.": {
    en: "Could not make the spoken answer (network or Sarvam). The written answer is above.",
    hi: "जवाब की आवाज़ नहीं बन पाई (नेटवर्क या Sarvam)। लिखा हुआ जवाब ऊपर है।",
  },
  "Awaaz band karo": { en: "Stop the voice", hi: "आवाज़ बंद करो" },
  Jawab: { en: "Answer", hi: "जवाब" },
  "Mistri ne kya bola tha": { en: "What the mistri said", hi: "मिस्त्री ने क्या बोला था" },

  // Memory card — kinds
  "Main valve": { en: "Main valve", hi: "मेन वाल्व" },
  "Paint code": { en: "Paint code", hi: "पेंट कोड" },
  "Tile batch": { en: "Tile batch", hi: "टाइल बैच" },
  Waterproofing: { en: "Waterproofing", hi: "वॉटरप्रूफ़िंग" },
  "Kuch aur": { en: "Something else", hi: "कुछ और" },

  // Memory card — controls, busy, errors
  "Ghar ki yaaddaasht": { en: "The house's memory", hi: "घर की याददाश्त" },
  "“{label}” hata dein?": { en: "Remove “{label}”?", hi: "“{label}” हटा दें?" },
  "+ Yaad rakho": { en: "+ Remember this", hi: "+ याद रखो" },
  "Kya yaad rakhna hai?": { en: "What should be remembered?", hi: "क्या याद रखना है?" },
  "Bolke jodo, jaise “Main valve washbasin ke neeche hai”": {
    en: "Add by speaking, like “The main valve is under the washbasin”",
    hi: "बोलकर जोड़ो, जैसे “मेन वाल्व वॉशबेसिन के नीचे है”",
  },
  "Sarvam sun ke likh raha hai…": {
    en: "Sarvam is listening and writing it down…",
    hi: "Sarvam सुनकर लिख रहा है…",
  },
  "Samajh raha hoon…": { en: "Understanding…", hi: "समझ रहा हूँ…" },
  "{error} Neeche likh ke bhi jod sakte ho.": {
    en: "{error} You can also type it below to add it.",
    hi: "{error} नीचे लिखकर भी जोड़ सकते हो।",
  },
  "Save ho raha hai…": { en: "Saving…", hi: "सेव हो रहा है…" },
  "Awaaz save nahi hui. Phone mein jagah check karo.": {
    en: "The voice note could not be saved. Check the space on your phone.",
    hi: "आवाज़ सेव नहीं हुई। फ़ोन में जगह चेक करो।",
  },
  "Check karo, khaaskar number. Galat ho toh theek karke save karo.": {
    en: "Check it, especially numbers. If anything is wrong, fix it and save.",
    hi: "चेक करो, ख़ासकर नंबर। ग़लत हो तो ठीक करके सेव करो।",
  },
  Hatao: { en: "Remove", hi: "हटाओ" },
  "Sahi hai, yaad rakho": { en: "That's right, remember it", hi: "सही है, याद रखो" },
  "Yaad rakho": { en: "Remember it", hi: "याद रखो" },
  "Band karo": { en: "Close", hi: "बंद करो" },
  "Kis cheez ke baare mein": { en: "What is this about", hi: "किस चीज़ के बारे में" },
  Naam: { en: "Name", hi: "नाम" },
  "Naam (optional)": { en: "Name (optional)", hi: "नाम (वैकल्पिक)" },
  "Kya yaad rakhna hai": { en: "What to remember", hi: "क्या याद रखना है" },

  // lib/auth.ts errors
  "Username kam se kam 3 akshar ka rakho.": {
    en: "Keep the username at least 3 characters long.",
    hi: "यूज़रनेम कम से कम 3 अक्षर का रखो।",
  },
  "Password kam se kam 6 akshar ka rakho.": {
    en: "Keep the password at least 6 characters long.",
    hi: "पासवर्ड कम से कम 6 अक्षर का रखो।",
  },
  "Ye username pehle se hai. Login karo, ya dusra naam chuno.": {
    en: "This username already exists. Log in, or choose another name.",
    hi: "यह यूज़रनेम पहले से है। लॉग इन करो, या दूसरा नाम चुनो।",
  },
  "Username ya password galat hai.": {
    en: "The username or password is wrong.",
    hi: "यूज़रनेम या पासवर्ड ग़लत है।",
  },

  // lib/voice.ts errors (templated ones are thrown as VoiceError with vars)
  "Network nahi hai. Dobara try karo.": {
    en: "No network. Try again.",
    hi: "नेटवर्क नहीं है। दोबारा कोशिश करो।",
  },
  "Request fail ho gayi ({status}).": {
    en: "The request failed ({status}).",
    hi: "रिक्वेस्ट फ़ेल हो गई ({status})।",
  },
  "Yeh audio {seconds} second ka hai. Max {max} second — chhota karke dobara upload karo.": {
    en: "This audio is {seconds} seconds long. Max {max} seconds — trim it and upload again.",
    hi: "यह ऑडियो {seconds} सेकंड का है। ज़्यादा से ज़्यादा {max} सेकंड — छोटा करके दोबारा अपलोड करो।",
  },
  "Mic access nahi mila. Browser mein microphone allow karo, ya audio file upload karo.": {
    en: "No mic access. Allow the microphone in your browser, or upload an audio file.",
    hi: "माइक एक्सेस नहीं मिला। ब्राउज़र में माइक्रोफ़ोन अलाउ करो, या ऑडियो फ़ाइल अपलोड करो।",
  },
  "Is phone mein recording nahi chal rahi. Audio file upload karo.": {
    en: "Recording is not working on this phone. Upload an audio file.",
    hi: "इस फ़ोन में रिकॉर्डिंग नहीं चल रही। ऑडियो फ़ाइल अपलोड करो।",
  },

  // lib/store.ts error
  "Phone mein save nahi ho paya. Storage khaali karo ya private mode band karo.": {
    en: "Could not save on this phone. Free up storage or turn off private mode.",
    hi: "फ़ोन में सेव नहीं हो पाया। स्टोरेज खाली करो या प्राइवेट मोड बंद करो।",
  },

  // app/api/ask error
  "Sawaal ya ghar ka data sahi nahi hai.": {
    en: "The question or house data is not right.",
    hi: "सवाल या घर का डेटा सही नहीं है।",
  },
};
