import React, { useMemo, useState } from 'react';
import { ArrowLeft, Info, Plus, Trash2 } from 'lucide-react';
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
    step2Single: '2) On the box, type your points',
    step2Other: '2) Enter your number/panna, points & tap Add',
    step3: '3) Tap Submit',
    exampleSingle: 'Example: On 5 type ₹10 → win if ank is 5.',
    exampleOther: 'Example: Enter valid number & ₹10 points → Add → Submit.',
    gotIt: 'Got it',
  },
  Hindi: {
    title: 'कैसे खेलें',
    languageLabel: 'भाषा',
    step1: '1) ऊपर Open/Close चुनें',
    step2Single: '2) बॉक्स में अपने पॉइंट्स लिखें',
    step2Other: '2) अपना नंबर/पन्ना और पॉइंट्स डालकर Add दबाएं',
    step3: '3) Submit दबाएं',
    exampleSingle: 'उदाहरण: 5 पर ₹10 लिखें → अंक 5 आने पर जीत।',
    exampleOther: 'उदाहरण: सही नंबर और ₹10 पॉइंट्स दर्ज कर Submit करें।',
    gotIt: 'समझ गया',
  },
  Odia: {
    title: 'କିପରି ଖେଳିବେ',
    languageLabel: 'ଭାଷା',
    step1: '1) ଉପରେ Open/Close ବାଛନ୍ତୁ',
    step2Single: '2) ବକ୍ସରେ ପଏଣ୍ଟ ଲେଖନ୍ତୁ',
    step2Other: '2) ନମ୍ବର/ପାନ୍ନା ଏବଂ ପଏଣ୍ଟ ଦେଇ Add କରନ୍ତୁ',
    step3: '3) Submit ଟ୍ୟାପ୍ କରନ୍ତୁ',
    exampleSingle: 'ଉଦାହରଣ: 5 ରେ ₹10 ଲେଖନ୍ତୁ → ଅଙ୍କ 5 ହେଲେ ଜିତିବେ।',
    exampleOther: 'ଉଦାହରଣ: ସଠିକ୍ ନମ୍ବର ଓ ₹10 ପଏଣ୍ଟ ଦେଇ Submit କରନ୍ତୁ।',
    gotIt: 'ବୁଝିଗଲି',
  },
  Bengali: {
    title: 'কিভাবে খেলবেন',
    languageLabel: 'ভাষা',
    step1: '1) উপরে Open/Close বেছে নিন',
    step2Single: '2) বক্সে আপনার পয়েন্ট লিখুন',
    step2Other: '2) নম্বর/পান্না ও পয়েন্ট লিখে Add করুন',
    step3: '3) Submit ট্যাপ করুন',
    exampleSingle: 'উদাহরণ: 5-এ ₹10 লিখুন → অঙ্ক 5 হলে জিতবেন।',
    exampleOther: 'উদাহরণ: সঠিক নম্বর ও ₹10 পয়েন্ট দিয়ে Submit করুন।',
    gotIt: 'বুঝেছি',
  },
  Marathi: {
    title: 'कसे खेळावे',
    languageLabel: 'भाषा',
    step1: '1) वर Open/Close निवडा',
    step2Single: '2) बॉक्समध्ये तुमचे पॉईंट्स टाका',
    step2Other: '2) नंबर/पन्ना व पॉईंट्स टाकून Add करा',
    step3: '3) Submit वर टॅप करा',
    exampleSingle: 'उदाहरण: 5 वर ₹10 टाका → अंक 5 आल्यास जिंकाल.',
    exampleOther: 'उदाहरण: योग्य नंबर व ₹10 पॉईंट्स भरून Submit करा.',
    gotIt: 'समजले',
  },
  Telugu: {
    title: 'ఎలా ఆడాలి',
    languageLabel: 'భాష',
    step1: '1) పైన Open/Close ఎంచుకోండి',
    step2Single: '2) బాక్స్‌లో మీ పాయింట్లు టైప్ చేయండి',
    step2Other: '2) నంబర్/పన్నా మరియు పాయింట్లు ఇచ్చి Add నొక్కండి',
    step3: '3) Submit నొక్కండి',
    exampleSingle: 'ఉదాహరణ: 5 పై ₹10 వేస్తే → అంక్ 5 వస్తే గెలుపు.',
    exampleOther: 'ఉదాహరణ: సరైన నంబర్ & ₹10 పాయింట్లు ఇచ్చి Submit చేయండి.',
    gotIt: 'అర్థమైంది',
  },
  Tamil: {
    title: 'எப்படி விளையாடுவது',
    languageLabel: 'மொழி',
    step1: '1) மேலே Open/Close தேர்வு செய்யவும்',
    step2Single: '2) பெட்டியில் புள்ளிகளை உள்ளிடவும்',
    step2Other: '2) எண்/பன்னா மற்றும் புள்ளிகளை சேர்த்து Add செய்யவும்',
    step3: '3) Submit அழுத்தவும்',
    exampleSingle: 'உதாரணம்: 5-ல் ₹10 → எண் 5 வந்தால் வெற்றி.',
    exampleOther: 'உதாரணம்: சரியான எண் & ₹10 உள்ளிட்டு Submit செய்யவும்.',
    gotIt: 'புரிந்தது',
  },
  Malayalam: {
    title: 'എങ്ങനെ കളിക്കാം',
    languageLabel: 'ഭാഷ',
    step1: '1) മുകളിൽ Open/Close തിരഞ്ഞെടുക്കുക',
    step2Single: '2) ബോക്സിൽ പോയിന്റുകൾ ടൈപ്പ് ചെയ്യുക',
    step2Other: '2) നമ്പറും പോയിന്റുകളും നൽകി Add ചെയ്യുക',
    step3: '3) Submit അമർത്തുക',
    exampleSingle: 'ഉദாரணம்: 5-ൽ ₹10 → അങ്ക് 5 ആയാൽ വിജയം.',
    exampleOther: 'ഉദாரணம்: ശരിയായ നമ്പറും ₹10-ഉം നൽകി Submit ചെയ്യുക.',
    gotIt: 'മനസ്സിലായി',
  },
  Gujarati: {
    title: 'કેવી રીતે રમવું',
    languageLabel: 'ભાષા',
    step1: '1) ઉપર Open/Close પસંદ કરો',
    step2Single: '2) બોક્સમાં તમારા પોઈન્ટ્સ લખો',
    step2Other: '2) નંબર/પન્ના અને પોઈન્ટ્સ નાખી Add કરો',
    step3: '3) Submit દબાવો',
    exampleSingle: 'ઉદાહરણ: 5 પર ₹10 લખો → અંક 5 આવે તો જીત.',
    exampleOther: 'ઉદાહરણ: સાચો નંબર અને ₹10 દાખલ કરી Submit કરો.',
    gotIt: 'સમજાઈ ગયું',
  },
};

const SINGLE_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const TRIPLE_PANNAS = ['000', '111', '222', '333', '444', '555', '666', '777', '888', '999'];
const RED_BRACKETS = [
  '00', '11', '22', '33', '44', '55', '66', '77', '88', '99',
  '05', '16', '27', '38', '49', '50', '61', '72', '83', '94',
];

function getGridItems(catId: string): string[] | null {
  if (catId === 'single-digit' || catId === 'single-digit-bulk') return SINGLE_DIGITS;
  if (catId === 'triple-panna' || catId === 'triple-panna-bulk') return TRIPLE_PANNAS;
  if (catId === 'red-bracket') return RED_BRACKETS;
  return null;
}

interface AddedBid {
  id: string;
  number: string;
  points: number;
  session: 'OPEN' | 'CLOSE';
}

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
  const [gridPoints, setGridPoints] = useState<Record<string, string>>({});

  // Structured builder state for non-grid categories
  const [primaryInput, setPrimaryInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [pointsInput, setPointsInput] = useState('');
  const [addedBids, setAddedBids] = useState<AddedBid[]>([]);

  const gridItems = getGridItems(category.id);
  const isGridMode = gridItems !== null;
  const isSangam = category.id === 'half-sangam' || category.id === 'full-sangam';
  const showSessionSelector =
    category.id !== 'jodi-digit' &&
    category.id !== 'jodi-digit-bulk' &&
    category.id !== 'jodi-1-100' &&
    category.id !== 'red-bracket' &&
    category.id !== 'full-sangam';

  const copy = HOW_TO_PLAY_COPY[language] || HOW_TO_PLAY_COPY.English;

  const { totalBids, totalPoints } = useMemo(() => {
    if (isGridMode) {
      let bids = 0;
      let pts = 0;
      Object.values(gridPoints).forEach((v) => {
        const num = Number(v);
        if (num > 0) {
          bids += 1;
          pts += num;
        }
      });
      return { totalBids: bids, totalPoints: pts };
    }
    return addedBids.reduce(
      (acc, b) => ({ totalBids: acc.totalBids + 1, totalPoints: acc.totalPoints + b.points }),
      { totalBids: 0, totalPoints: 0 }
    );
  }, [isGridMode, gridPoints, addedBids]);

  const inputMeta = useMemo(() => {
    if (category.id === 'jodi-digit' || category.id === 'jodi-digit-bulk' || category.id === 'jodi-1-100') {
      return {
        label1: 'Jodi (00–99)',
        placeholder1: 'Enter 2-digit Jodi',
        maxLen1: 2,
      };
    }
    if (category.id === 'sp-motor' || category.id === 'dp-motor') {
      return {
        label1: 'Motor Digits (4–9 digits)',
        placeholder1: 'e.g. 12345',
        maxLen1: 9,
      };
    }
    if (category.id === 'half-sangam') {
      return {
        label1: session === 'OPEN' ? 'Open Ank (0–9)' : 'Close Ank (0–9)',
        placeholder1: '1 digit',
        maxLen1: 1,
        label2: session === 'OPEN' ? 'Close Panna (3 digits)' : 'Open Panna (3 digits)',
        placeholder2: 'e.g. 246',
        maxLen2: 3,
      };
    }
    if (category.id === 'full-sangam') {
      return {
        label1: 'Open Panna (3 digits)',
        placeholder1: 'e.g. 128',
        maxLen1: 3,
        label2: 'Close Panna (3 digits)',
        placeholder2: 'e.g. 459',
        maxLen2: 3,
      };
    }
    return {
      label1: `${category.name} (3 digits)`,
      placeholder1: 'e.g. 128',
      maxLen1: 3,
    };
  }, [category.id, category.name, session]);

  const handleAddBid = () => {
    const pts = Number(pointsInput);
    if (!primaryInput.trim()) {
      onToast(`Enter ${inputMeta.label1}`);
      return;
    }
    if (isSangam && !secondaryInput.trim()) {
      onToast(`Enter ${inputMeta.label2}`);
      return;
    }
    if (!pts || pts <= 0) {
      onToast('Enter valid points');
      return;
    }

    const formattedNumber = isSangam
      ? `${primaryInput.trim()}-${secondaryInput.trim()}`
      : primaryInput.trim();

    setAddedBids((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        number: formattedNumber,
        points: pts,
        session,
      },
      ...prev,
    ]);
    setPrimaryInput('');
    setSecondaryInput('');
    setPointsInput('');
  };

  const handleSubmit = () => {
    if (totalBids === 0) {
      onToast(isGridMode ? 'Enter points before submitting' : 'Add at least one bid before submitting');
      return;
    }
    onToast(
      `Submitted ${totalBids} simulation bid(s) (${totalPoints} pts) for ${category.name} on ${market.name}`
    );
    setGridPoints({});
    setAddedBids([]);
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
      {/* Top Bar */}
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
        {/* Select Session Toggle (when applicable) */}
        {showSessionSelector && (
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
        )}

        {/* Grid Categories (Single Digit, Triple Panna, Red Bracket) */}
        {isGridMode && gridItems ? (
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
              {gridItems.map((d) => (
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
                      width: '48px',
                      background: '#ffe6b3',
                      borderRight: '1px solid #e6cca0',
                      color: '#3d0808',
                      fontWeight: 800,
                      fontSize: d.length > 2 ? '13.5px' : '15px',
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
                    value={gridPoints[d] || ''}
                    onChange={(e) =>
                      setGridPoints((prev) => ({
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
          /* Structured Bid Builder for Jodi, Panna, Motor, & Sangam Categories */
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Bid Details ({category.rate})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
              {/* Primary Number Card */}
              <div
                className="app-cream-card"
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  height: '46px',
                  padding: 0,
                  overflow: 'hidden',
                  borderRadius: '10px',
                }}
              >
                <span
                  style={{
                    minWidth: '126px',
                    padding: '0 10px',
                    background: '#ffe6b3',
                    borderRight: '1px solid #e6cca0',
                    color: '#3d0808',
                    fontWeight: 800,
                    fontSize: '11.5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {inputMeta.label1}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={inputMeta.maxLen1}
                  placeholder={inputMeta.placeholder1}
                  value={primaryInput}
                  onChange={(e) => setPrimaryInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    minWidth: 0,
                    border: 'none',
                    background: 'transparent',
                    padding: '0 12px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Secondary Number Card (for Half Sangam / Full Sangam) */}
              {isSangam && (
                <div
                  className="app-cream-card"
                  style={{
                    display: 'flex',
                    alignItems: 'stretch',
                    height: '46px',
                    padding: 0,
                    overflow: 'hidden',
                    borderRadius: '10px',
                  }}
                >
                  <span
                    style={{
                      minWidth: '126px',
                      padding: '0 10px',
                      background: '#ffe6b3',
                      borderRight: '1px solid #e6cca0',
                      color: '#3d0808',
                      fontWeight: 800,
                      fontSize: '11.5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {inputMeta.label2}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={inputMeta.maxLen2}
                    placeholder={inputMeta.placeholder2}
                    value={secondaryInput}
                    onChange={(e) => setSecondaryInput(e.target.value.replace(/\D/g, ''))}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      border: 'none',
                      background: 'transparent',
                      padding: '0 12px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#3d0808',
                      outline: 'none',
                    }}
                  />
                </div>
              )}

              {/* Points Card + Add Button */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
                <div
                  className="app-cream-card"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'stretch',
                    height: '46px',
                    padding: 0,
                    overflow: 'hidden',
                    borderRadius: '10px',
                  }}
                >
                  <span
                    style={{
                      width: '74px',
                      background: '#ffe6b3',
                      borderRight: '1px solid #e6cca0',
                      color: '#3d0808',
                      fontWeight: 800,
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    Points
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter Points"
                    value={pointsInput}
                    onChange={(e) => setPointsInput(e.target.value.replace(/\D/g, ''))}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      border: 'none',
                      background: 'transparent',
                      padding: '0 12px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#3d0808',
                      outline: 'none',
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="gold-gradient"
                  onClick={handleAddBid}
                  style={{
                    padding: '0 16px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0,
                  }}
                >
                  <Plus size={15} /> Add
                </button>
              </div>
            </div>

            {/* Added Bids List */}
            {addedBids.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#fde8c8' }}>
                  Added Bids ({addedBids.length})
                </div>
                {addedBids.map((b) => (
                  <div
                    key={b.id}
                    className="app-cream-card"
                    style={{
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderRadius: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '8px',
                          background: '#ffe6b3',
                          color: '#3d0808',
                          fontWeight: 900,
                          fontSize: '13.5px',
                        }}
                      >
                        {b.number}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#7b604d' }}>
                        {showSessionSelector ? b.session : category.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 800, fontSize: '13.5px', color: '#15803d' }}>
                        ₹{b.points}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddedBids((prev) => prev.filter((item) => item.id !== b.id))}
                        aria-label="Remove bid"
                        style={{ color: '#b91c1c', display: 'inline-flex', padding: '2px' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

      {/* How to Play Modal */}
      {showHowToPlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 130,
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
              {showSessionSelector && <div>{copy.step1}</div>}
              <div>{isGridMode ? copy.step2Single : copy.step2Other}</div>
              <div>{copy.step3}</div>
            </div>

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
              {isGridMode ? copy.exampleSingle : copy.exampleOther}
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
