import React, { useMemo, useState } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import type { AppLanguage, GameCategoryItem, MarketItem } from '../types';
import { APP_LANGUAGES } from '../data/mockData';

interface CategoryPlayViewProps {
  category: GameCategoryItem;
  market: MarketItem;
  language: AppLanguage;
  walletBalance?: string;
  onLanguageChange: (lang: AppLanguage) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const HOW_TO_PLAY_COPY: Record<
  AppLanguage,
  {
    title: string;
    languageLabel: string;
    step1: string;
    step2Single: string;
    step2Other: string;
    step3: string;
    exampleSingle: string;
    exampleOther: string;
    gotIt: string;
  }
> = {
  English: {
    title: 'How to Play',
    languageLabel: 'Language',
    step1: '1) Choose Open/Close at top',
    step2Single: '2) On the digit box (0-9), type your points',
    step2Other: '2) Enter your digit/panna and type your points',
    step3: '3) Tap Submit',
    exampleSingle: 'Example: On 5 type ₹10 → win if ank is 5.',
    exampleOther: 'Example: Enter valid number & ₹10 points → tap Submit.',
    gotIt: 'Got it',
  },
  Hindi: {
    title: 'कैसे खेलें',
    languageLabel: 'भाषा',
    step1: '1) ऊपर Open/Close चुनें',
    step2Single: '2) अंक बॉक्स (0-9) में अपने पॉइंट्स लिखें',
    step2Other: '2) अपना नंबर/पन्ना और पॉइंट्स दर्ज करें',
    step3: '3) Submit दबाएं',
    exampleSingle: 'उदाहरण: 5 पर ₹10 लिखें → अंक 5 आने पर जीत।',
    exampleOther: 'उदाहरण: सही नंबर और ₹10 पॉइंट्स दर्ज कर Submit करें।',
    gotIt: 'समझ गया',
  },
  Odia: {
    title: 'କିପରି ଖେଳିବେ',
    languageLabel: 'ଭାଷା',
    step1: '1) ଉପରେ Open/Close ବାଛନ୍ତୁ',
    step2Single: '2) ଅଙ୍କ ବକ୍ସ (0-9) ରେ ପଏଣ୍ଟ ଲେଖନ୍ତୁ',
    step2Other: '2) ଆପଣଙ୍କ ନମ୍ବର/ପାନ୍ନା ଏବଂ ପଏଣ୍ଟ ଲେଖନ୍ତୁ',
    step3: '3) Submit ଟ୍ୟାପ୍ କରନ୍ତୁ',
    exampleSingle: 'ଉଦାହରଣ: 5 ରେ ₹10 ଲେଖନ୍ତୁ → ଅଙ୍କ 5 ହେଲେ ଜିତିବେ।',
    exampleOther: 'ଉଦାହରଣ: ସଠିକ୍ ନମ୍ବର ଓ ₹10 ପଏଣ୍ଟ ଦେଇ Submit କରନ୍ତୁ।',
    gotIt: 'ବୁଝିଗଲି',
  },
  Bengali: {
    title: 'কিভাবে খেলবেন',
    languageLabel: 'ভাষা',
    step1: '1) উপরে Open/Close বেছে নিন',
    step2Single: '2) সংখ্যা বক্সে (0-9) আপনার পয়েন্ট লিখুন',
    step2Other: '2) আপনার নম্বর/পান্না ও পয়েন্ট লিখুন',
    step3: '3) Submit ট্যাপ করুন',
    exampleSingle: 'উদাহরণ: 5-এ ₹10 লিখুন → অঙ্ক 5 হলে জিতবেন।',
    exampleOther: 'উদাহরণ: সঠিক নম্বর ও ₹10 পয়েন্ট দিয়ে Submit করুন।',
    gotIt: 'বুঝেছি',
  },
  Marathi: {
    title: 'कसे खेळावे',
    languageLabel: 'भाषा',
    step1: '1) वर Open/Close निवडा',
    step2Single: '2) अंक बॉक्स (0-9) मध्ये तुमचे पॉईंट्स टाका',
    step2Other: '2) तुमचा नंबर/पन्ना आणि पॉईंट्स टाका',
    step3: '3) Submit वर टॅप करा',
    exampleSingle: 'उदाहरण: 5 वर ₹10 टाका → अंक 5 आल्यास जिंकाल.',
    exampleOther: 'उदाहरण: योग्य नंबर व ₹10 पॉईंट्स भरून Submit करा.',
    gotIt: 'समजले',
  },
  Telugu: {
    title: 'ఎలా ఆడాలి',
    languageLabel: 'భాష',
    step1: '1) పైన Open/Close ఎంచుకోండి',
    step2Single: '2) అంకె బాక్స్ (0-9) లో మీ పాయింట్లు టైప్ చేయండి',
    step2Other: '2) మీ నంబర్/పన్నా మరియు పాయింట్లు నమోదు చేయండి',
    step3: '3) Submit నొక్కండి',
    exampleSingle: 'ఉదాహరణ: 5 పై ₹10 వేస్తే → అంక్ 5 వస్తే గెలుపు.',
    exampleOther: 'ఉదాహరణ: సరైన నంబర్ & ₹10 పాయింట్లు ఇచ్చి Submit చేయండి.',
    gotIt: 'అర్థమైంది',
  },
  Tamil: {
    title: 'எப்படி விளையாடுவது',
    languageLabel: 'மொழி',
    step1: '1) மேலே Open/Close தேர்வு செய்யவும்',
    step2Single: '2) எண் பெட்டியில் (0-9) புள்ளிகளை உள்ளிடவும்',
    step2Other: '2) உங்கள் எண்/பன்னா மற்றும் புள்ளிகளை உள்ளிடவும்',
    step3: '3) Submit அழுத்தவும்',
    exampleSingle: 'உதாரணம்: 5-ல் ₹10 → எண் 5 வந்தால் வெற்றி.',
    exampleOther: 'உதாரணம்: சரியான எண் & ₹10 உள்ளிட்டு Submit செய்யவும்.',
    gotIt: 'புரிந்தது',
  },
  Malayalam: {
    title: 'എങ്ങനെ കളിക്കാം',
    languageLabel: 'ഭാഷ',
    step1: '1) മുകളിൽ Open/Close തിരഞ്ഞെടുക്കുക',
    step2Single: '2) അക്ക ബോക്സിൽ (0-9) പോയിന്റുകൾ ടൈപ്പ് ചെയ്യുക',
    step2Other: '2) നമ്പറും പോയിന്റുകളും നൽകുക',
    step3: '3) Submit അമർത്തുക',
    exampleSingle: 'ഉദാഹരണം: 5-ൽ ₹10 → അങ്ക് 5 ആയാൽ വിജയം.',
    exampleOther: 'ഉദാഹരണം: ശരിയായ നമ്പറും ₹10-ഉം നൽകി Submit ചെയ്യുക.',
    gotIt: 'മനസ്സിലായി',
  },
  Gujarati: {
    title: 'કેવી રીતે રમવું',
    languageLabel: 'ભાષા',
    step1: '1) ઉપર Open/Close પસંદ કરો',
    step2Single: '2) અંક બોક્સ (0-9) માં તમારા પોઈન્ટ્સ લખો',
    step2Other: '2) તમારો નંબર/પન્ના અને પોઈન્ટ્સ દાખલ કરો',
    step3: '3) Submit દબાવો',
    exampleSingle: 'ઉદાહરણ: 5 પર ₹10 લખો → અંક 5 આવે તો જીત.',
    exampleOther: 'ઉદાહરણ: સાચો નંબર અને ₹10 દાખલ કરી Submit કરો.',
    gotIt: 'સમજાઈ ગયું',
  },
};

export const CategoryPlayView: React.FC<CategoryPlayViewProps> = ({
  category,
  market,
  language,
  walletBalance = '₹0.00',
  onLanguageChange,
  onClose,
  onToast,
}) => {
  const [session, setSession] = useState<'OPEN' | 'CLOSE'>('OPEN');
  const [showHowToPlay, setShowHowToPlay] = useState(true);
  const [digitPoints, setDigitPoints] = useState<Record<string, string>>({});
  const [customNumber, setCustomNumber] = useState('');
  const [customPoints, setCustomPoints] = useState('');

  const isSingleDigit = category.id === 'single-digit' || category.id === 'single-digit-bulk';
  const copy = HOW_TO_PLAY_COPY[language] || HOW_TO_PLAY_COPY.English;

  const { totalBids, totalPoints } = useMemo(() => {
    if (isSingleDigit) {
      let bids = 0;
      let pts = 0;
      Object.values(digitPoints).forEach((v) => {
        const num = Number(v);
        if (num > 0) {
          bids += 1;
          pts += num;
        }
      });
      return { totalBids: bids, totalPoints: pts };
    }
    const pts = Number(customPoints) || 0;
    return {
      totalBids: customNumber.trim() && pts > 0 ? 1 : 0,
      totalPoints: customNumber.trim() && pts > 0 ? pts : 0,
    };
  }, [isSingleDigit, digitPoints, customNumber, customPoints]);

  const handleSubmit = () => {
    if (totalBids === 0) {
      onToast('Enter points before submitting');
      return;
    }
    onToast(
      `Submitted ${totalBids} simulation bid(s) (${totalPoints} pts) for ${category.name} (${session}) on ${market.name}`
    );
    setDigitPoints({});
    setCustomNumber('');
    setCustomPoints('');
    onClose();
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 110,
        background: 'linear-gradient(180deg, #5c0707 0%, #3d0303 60%, #2b0202 100%)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar (matching screenshot: Back, Market • Category, Wallet Pill + Help) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '10px 12px',
          background: '#4a0505',
          borderBottom: '1.5px solid #ffd046',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          style={{ color: '#ffe484', display: 'inline-flex', padding: '4px', flexShrink: 0 }}
        >
          <ArrowLeft size={20} />
        </button>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            textAlign: 'center',
            fontWeight: 800,
            fontSize: '13.5px',
            color: '#ffffff',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          <span style={{ color: '#ffe484', textTransform: 'uppercase' }}>{market.name}</span>
          <span style={{ margin: '0 5px', color: '#fde8c8' }}>•</span>
          <span>{category.name}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setShowHowToPlay(true)}
            aria-label="How to Play"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '9999px',
              border: '1px solid rgba(255, 208, 70, 0.45)',
              background: 'rgba(255, 208, 70, 0.14)',
              color: '#ffd046',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Info size={13} />
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px 3px 4px',
              borderRadius: '9999px',
              background: '#fff3da',
              border: '1.5px solid #ffd046',
              color: '#3d0808',
              fontSize: '12px',
              fontWeight: 800,
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '9999px',
                background: 'linear-gradient(180deg, #ffe169 0%, #f5ad16 100%)',
                color: '#5c0707',
                fontSize: '11px',
                fontWeight: 900,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ₹
            </span>
            <span>{walletBalance}</span>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '14px 12px',
          scrollbarWidth: 'none',
        }}
      >
        {/* Select Session Toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>
            Select Session
          </span>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255, 208, 70, 0.35)',
              borderRadius: '10px',
              padding: '3px',
              width: '185px',
            }}
          >
            {(['OPEN', 'CLOSE'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSession(opt)}
                style={{
                  padding: '6px 0',
                  borderRadius: '7px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background:
                    session === opt
                      ? 'linear-gradient(180deg, #ffe169 0%, #f5ad16 100%)'
                      : 'transparent',
                  color: session === opt ? '#3d0808' : '#fde8c8',
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Play Input Area */}
        {isSingleDigit ? (
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Points
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '10px',
              }}
            >
              {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <div
                  key={d}
                  className="app-cream-card"
                  style={{
                    display: 'flex',
                    alignItems: 'stretch',
                    height: '44px',
                    padding: 0,
                    overflow: 'hidden',
                    borderRadius: '10px',
                  }}
                >
                  <span
                    style={{
                      width: '44px',
                      background: '#ffe6b3',
                      borderRight: '1px solid #e6cca0',
                      color: '#3d0808',
                      fontWeight: 800,
                      fontSize: '15px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {d}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter Points"
                    value={digitPoints[d] || ''}
                    onChange={(e) =>
                      setDigitPoints((prev) => ({
                        ...prev,
                        [d]: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    style={{
                      width: '100%',
                      minWidth: 0,
                      border: 'none',
                      background: 'transparent',
                      padding: '0 10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#3d0808',
                      outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="app-cream-card" style={{ padding: '14px' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#3d0808', marginBottom: '4px' }}>
              {category.name} ({category.rate})
            </div>
            <p style={{ fontSize: '11.5px', color: '#7b604d', marginBottom: '12px' }}>
              {category.description} • Free-play simulation
            </p>
            <input
              className="app-input"
              placeholder="Enter Number / Panna (e.g. 128 or 45)"
              value={customNumber}
              onChange={(e) => setCustomNumber(e.target.value)}
              style={{ marginBottom: '10px' }}
            />
            <input
              className="app-input"
              inputMode="numeric"
              placeholder="Enter Points (e.g. 10)"
              value={customPoints}
              onChange={(e) => setCustomPoints(e.target.value.replace(/\D/g, ''))}
            />
          </div>
        )}
      </div>

      {/* Bottom Submit Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '10px 14px',
          background: '#4a0505',
          borderTop: '1px solid rgba(255, 208, 70, 0.25)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: '22px' }}>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff' }}>{totalBids}</div>
            <div style={{ fontSize: '11px', color: '#fde8c8' }}>Bids</div>
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 900, color: '#ffd046' }}>₹{totalPoints}</div>
            <div style={{ fontSize: '11px', color: '#fde8c8' }}>Points</div>
          </div>
        </div>

        <button
          type="button"
          className={totalBids > 0 ? 'gold-gradient' : undefined}
          onClick={handleSubmit}
          style={{
            padding: '10px 30px',
            borderRadius: '10px',
            fontWeight: 800,
            fontSize: '13.5px',
            background: totalBids > 0 ? undefined : 'rgba(255, 255, 255, 0.16)',
            color: totalBids > 0 ? '#3d0808' : 'rgba(255, 255, 255, 0.55)',
          }}
        >
          Submit
        </button>
      </div>

      {/* How to Play Modal (strictly inside app shell, SLV333 cream/maroon/gold theme) */}
      {showHowToPlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 120,
            background: 'rgba(15, 2, 2, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            className="app-cream-card"
            style={{
              width: '100%',
              maxWidth: '330px',
              padding: '18px 16px 16px',
              position: 'relative',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Info Icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '9999px',
                  background: '#fff0d4',
                  border: '1.5px solid #e6b85c',
                  color: '#8f1111',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Info size={24} strokeWidth={2.2} />
              </div>
            </div>

            <h3
              style={{
                textAlign: 'center',
                fontSize: '18px',
                fontWeight: 800,
                color: '#3d0808',
                marginBottom: '2px',
              }}
            >
              {copy.title}
            </h3>
            <div
              style={{
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: 700,
                color: '#9e1111',
                marginBottom: '12px',
              }}
            >
              {category.name}
            </div>

            {/* Language Selector (all 9 languages) */}
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#7b604d', marginBottom: '7px' }}>
              {copy.languageLabel}
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '6px',
                marginBottom: '14px',
              }}
            >
              {APP_LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    style={{
                      minWidth: '38px',
                      padding: '5px 8px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      border: active ? '1px solid #8f1111' : '1px solid #e2c28e',
                      background: active
                        ? 'linear-gradient(180deg, #8f1111 0%, #5c0707 100%)'
                        : '#fff3da',
                      color: active ? '#ffd046' : '#5c0707',
                    }}
                  >
                    {lang.short}
                  </button>
                );
              })}
            </div>

            {/* Steps */}
            <div
              style={{
                textAlign: 'center',
                fontSize: '12.5px',
                lineHeight: 1.6,
                color: '#3d0808',
                fontWeight: 500,
                marginBottom: '12px',
              }}
            >
              <div>{copy.step1}</div>
              <div>{isSingleDigit ? copy.step2Single : copy.step2Other}</div>
              <div>{copy.step3}</div>
            </div>

            {/* Example */}
            <div
              style={{
                textAlign: 'center',
                fontSize: '11.5px',
                color: '#523b2c',
                background: '#fff3da',
                borderRadius: '10px',
                padding: '8px 10px',
                marginBottom: '14px',
              }}
            >
              {isSingleDigit ? copy.exampleSingle : copy.exampleOther}
            </div>

            <button
              type="button"
              className="gold-gradient"
              onClick={() => setShowHowToPlay(false)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '14px',
              }}
            >
              {copy.gotIt}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
