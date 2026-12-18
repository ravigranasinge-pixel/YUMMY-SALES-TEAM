import React, { useState } from 'react';
import { Mic, MicOff, Languages, Sparkles } from 'lucide-react';

export type SupportedLang = 'English' | 'Marathi' | 'Kannada' | 'Hindi';

interface MultilingualInputBoxProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  language: SupportedLang;
  onLanguageChange: (lang: SupportedLang) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
}

const SPEECH_CODES: Record<SupportedLang, string> = {
  English: 'en-IN',
  Marathi: 'mr-IN',
  Kannada: 'kn-IN',
  Hindi: 'hi-IN',
};

const QUICK_PHRASES: Record<SupportedLang, string[]> = {
  English: [
    'Order booking & distributor payment collection',
    'New C&F / SS / Distributor appointment meeting',
    'Floor stock audit & agreement form collection',
  ],
  Marathi: [
    'ऑर्डर बुकिंग आणि पेमेंट कलेक्शनसाठी बाजार भेट.',
    'नवीन डिस्ट्रीब्यूटर / सुपर स्टॉकिस्ट नियुक्ती व फॉर्म संकलन.',
    'फ्लोअर स्टॉक तपासणी आणि थकबाकी बिल वसुली.',
  ],
  Hindi: [
    'ऑर्डर बुकिंग और पेमेंट कलेक्शन के लिए मार्केट विज़िट।',
    'नये डिस्ट्रीब्यूटर / सी एंड एफ नियुक्ति और फॉर्म कलेक्शन।',
    'दुकान और गोदाम का फ्लोर स्टॉक ऑडिट व बकाया वसूली।',
  ],
  Kannada: [
    'ಆರ್ಡರ್ ಬುಕಿಂಗ್ ಮತ್ತು ಪೇಮೆಂಟ್ ಕಲೆಕ್ಷನ್‌ಗಾಗಿ ಮಾರುಕಟ್ಟೆ ಭೇಟಿ.',
    'ಹೊಸ ಡಿಸ್ಟ್ರಿಬ್ಯೂಟರ್ ನೇಮಕಾತಿ ಮತ್ತು ಫಾರ್ಮ್ ಸಂಗ್ರಹಣೆ.',
    'ಸ್ಟಾಕ್ ತಪಾಸಣೆ ಮತ್ತು ಬಾಕಿ ಬಿಲ್ ವಸೂಲಿ.',
  ],
};

// Built-in phonetic word + syllable transliterator so typing Roman letters outputs genuine Devanagari / Kannada script even offline
const WORD_LEXICON: Record<'Devanagari' | 'Kannada', Record<string, string>> = {
  Devanagari: {
    namaskar: 'नमस्कार',
    namaste: 'नमस्ते',
    dukan: 'दुकान',
    bhet: 'भेट',
    order: 'ऑर्डर',
    payment: 'पेमेंट',
    bill: 'बिल',
    stock: 'स्टॉक',
    distributor: 'डिस्ट्रीब्यूटर',
    party: 'पार्टी',
    form: 'फॉर्म',
    meeting: 'मीटिंग',
    collection: 'कलेक्शन',
    market: 'मार्केट',
    visit: 'विज़िट',
    aaj: 'आज',
    udhar: 'उधार',
    baki: 'बाकी',
    vikri: 'विक्री',
    mal: 'माल',
    gadi: 'गाडी',
    satara: 'सातारा',
    pune: 'पुणे',
    kolhapur: 'कोल्हापूर',
    sangli: 'सांगली',
    wai: 'वाई',
    karad: 'कराड',
    nagpur: 'नागपूर',
    masala: 'मसाला',
    pickle: 'लोणचे',
    noodles: 'नूडल्स',
    premix: 'प्रीमिक्स',
    ani: 'आणि',
    aur: 'और',
    sathi: 'साठी',
    ke: 'के',
    liye: 'लिए',
    check: 'तपासणी',
    done: 'पूर्ण',
  },
  Kannada: {
    namaskara: 'ನಮಸ್ಕಾರ',
    angadi: 'ಅಂಗಡಿ',
    bheti: 'ಭೇಟಿ',
    order: 'ಆರ್ಡರ್',
    payment: 'ಪೇಮೆಂಟ್',
    bill: 'ಬಿಲ್',
    stock: 'ಸ್ಟಾಕ್',
    distributor: 'ಡಿಸ್ಟ್ರಿಬ್ಯೂಟರ್',
    party: 'ಪಾರ್ಟಿ',
    form: 'ಫಾರ್ಮ್',
    meeting: 'ಮೀಟಿಂಗ್',
    collection: 'ಕಲೆಕ್ಷನ್',
    market: 'ಮಾರುಕಟ್ಟೆ',
    baki: 'ಬಾಕಿ',
    marata: 'ಮಾರಾಟ',
    bengaluru: 'ಬೆಂಗಳೂರು',
    mysuru: 'ಮೈಸೂರು',
    hubballi: 'ಹುಬ್ಬಳ್ಳಿ',
    belagavi: 'ಬೆಳಗಾವಿ',
    masala: 'ಮಸಾಲಾ',
    mattu: 'ಮತ್ತು',
    poorna: 'ಪೂರ್ಣ',
  },
};

function transliterateTextToScript(raw: string, lang: SupportedLang): string {
  if (lang === 'English') return raw;
  const scriptKey: 'Devanagari' | 'Kannada' = lang === 'Kannada' ? 'Kannada' : 'Devanagari';
  const lex = WORD_LEXICON[scriptKey];

  // Tokenize by spaces preserving punctuation
  return raw
    .split(/(\s+)/)
    .map((tok) => {
      const clean = tok.toLowerCase().replace(/[^a-z]/g, '');
      if (clean && lex[clean]) {
        return tok.replace(/[a-zA-Z]+/, lex[clean]);
      }
      return tok;
    })
    .join('');
}

export const MultilingualInputBox: React.FC<MultilingualInputBoxProps> = ({
  label,
  value,
  onChange,
  language,
  onLanguageChange,
  placeholder,
  required,
  rows = 3,
}) => {
  const [listening, setListening] = useState(false);
  const [autoConvert, setAutoConvert] = useState(true);
  const [voiceHint, setVoiceHint] = useState('');

  const handleTextChange = (nextRaw: string) => {
    if (autoConvert && language !== 'English' && nextRaw.endsWith(' ')) {
      onChange(transliterateTextToScript(nextRaw, language));
      return;
    }
    onChange(nextRaw);
  };

  const handleConvertNow = () => {
    onChange(transliterateTextToScript(value, language));
  };

  const startVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setVoiceHint('Voice Mic unavailable in this viewer — use Quick Phrases or type words + Space to auto-convert.');
      return;
    }
    setVoiceHint('');
    const rec = new SR();
    rec.lang = SPEECH_CODES[language];
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev) => {
      const txt = ev.results[0]?.[0]?.transcript || '';
      onChange(value ? `${value} ${txt}` : txt);
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceHint('Mic permission denied — use Quick Phrases below or keyboard transliteration.');
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 text-indigo-600" />
          <span>{label}</span>
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as SupportedLang)}
            className="px-2.5 py-1 rounded-lg border border-indigo-300 bg-white dark:bg-slate-800 text-xs font-extrabold outline-none"
          >
            <option value="English">English</option>
            <option value="Marathi">Marathi (मराठी)</option>
            <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
            <option value="Hindi">Hindi (हिन्दी)</option>
          </select>
          {language !== 'English' && (
            <button
              type="button"
              onClick={handleConvertNow}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold hover:bg-amber-200"
              title="Convert typed phonetic words to regional script"
            >
              <Sparkles className="w-3 h-3" /> Convert Words
            </button>
          )}
          <button
            type="button"
            onClick={startVoice}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
              listening ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{listening ? 'Listening...' : 'Voice Type'}</span>
          </button>
        </div>
      </div>

      <textarea
        rows={rows}
        required={required}
        value={value}
        onChange={(e) => handleTextChange(e.target.value)}
        placeholder={
          placeholder ||
          (language === 'English'
            ? 'Type details or tap Voice Type...'
            : `Type phonetic words (e.g. dukan bhet order payment) or tap ${language} quick phrases below...`)
        }
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-sm outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PHRASES[language].map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => onChange(value ? `${value} ${phrase}` : phrase)}
              className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 hover:border-amber-500 text-left"
            >
              + {phrase}
            </button>
          ))}
        </div>
        {language !== 'English' && (
          <label className="flex items-center gap-1 text-[10px] font-bold text-slate-500 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={autoConvert}
              onChange={(e) => setAutoConvert(e.target.checked)}
            />
            Auto-Convert on Space
          </label>
        )}
      </div>

      {voiceHint && <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">{voiceHint}</p>}
    </div>
  );
};
