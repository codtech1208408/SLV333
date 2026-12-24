import React, { useMemo, useState } from 'react';
import { ArrowLeft, Info, Plus, Trash2 } from 'lucide-react';
import type { AppLanguage, GameCategoryItem, MarketItem } from '../types';
import { APP_LANGUAGES } from '../data/mockData';
import {
  generateDpMotor,
  generateSpMotor,
  getDoublePannasForDigit,
  getSinglePannasForDigit,
} from '../utils/matkaCombos';

interface CategoryPlayViewProps {
  category: GameCategoryItem;
  market: MarketItem;
  language: AppLanguage;
  walletBalance?: string;
  onLanguageChange: (lang: AppLanguage) => void;
  onSubmitBids?: (
    entries: Array<{ number: string; points: number; session: 'OPEN' | 'CLOSE' }>,
    totalPoints: number
  ) => boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const HOW_TO_PLAY_COPY: Record<
  AppLanguage,
  {
    title: string;
    languageLabel: string;
    step1: string;
    step2Grid: string;
    step2Other: string;
    step3: string;
    exampleGrid: string;
    exampleOther: string;
    gotIt: string;
  }
> = {
  English: {
    title: 'How to Play',
    languageLabel: 'Language',
    step1: '1) Choose Open/Close at top',
    step2Grid: '2) On the number box, type your points',
    step2Other: '2) Enter points & tap digit / Add Bid',
    step3: '3) Tap Submit',
    exampleGrid: 'Example: On 5 type ₹10 → win if ank matches.',
    exampleOther: 'Example: Enter ₹10 points → Add → tap Submit.',
    gotIt: 'Got it',
  },
  Hindi: {
    title: 'कैसे खेलें',
    languageLabel: 'भाषा',
    step1: '1) ऊपर Open/Close चुनें',
    step2Grid: '2) बॉक्स में अपने पॉइंट्स लिखें',
    step2Other: '2) पॉइंट्स डालें और अंक / Add Bid दबाएं',
    step3: '3) Submit दबाएं',
    exampleGrid: 'उदाहरण: 5 पर ₹10 लिखें → अंक मिलने पर जीत।',
    exampleOther: 'उदाहरण: ₹10 पॉइंट्स डालें → Add → Submit करें।',
    gotIt: 'समझ गया',
  },
  Odia: {
    title: 'କିପରି ଖେଳିବେ',
    languageLabel: 'ଭାଷା',
    step1: '1) ଉପରେ Open/Close ବାଛନ୍ତୁ',
    step2Grid: '2) ବକ୍ସରେ ପଏଣ୍ଟ ଲେଖନ୍ତୁ',
    step2Other: '2) ପଏଣ୍ଟ ଦେଇ ଅଙ୍କ / Add Bid ଟ୍ୟାପ୍ କରନ୍ତୁ',
    step3: '3) Submit ଟ୍ୟାପ୍ କରନ୍ତୁ',
    exampleGrid: 'ଉଦାହରଣ: 5 ରେ ₹10 ଲେଖନ୍ତୁ → ଅଙ୍କ ମିଳିଲେ ଜିତିବେ।',
    exampleOther: 'ଉଦାହରଣ: ₹10 ପଏଣ୍ଟ ଦେଇ Add → Submit କରନ୍ତୁ।',
    gotIt: 'ବୁଝିଗଲି',
  },
  Bengali: {
    title: 'কিভাবে খেলবেন',
    languageLabel: 'ভাষা',
    step1: '1) উপরে Open/Close বেছে নিন',
    step2Grid: '2) বক্সে আপনার পয়েন্ট লিখুন',
    step2Other: '2) পয়েন্ট দিয়ে অঙ্ক / Add Bid ট্যাপ করুন',
    step3: '3) Submit ট্যাপ করুন',
    exampleGrid: 'উদাহরণ: 5-এ ₹10 লিখুন → অঙ্ক মিললে জিতবেন।',
    exampleOther: 'উদাহরণ: ₹10 পয়েন্ট দিয়ে Add → Submit করুন।',
    gotIt: 'বুঝেছি',
  },
  Marathi: {
    title: 'कसे खेळावे',
    languageLabel: 'भाषा',
    step1: '1) वर Open/Close निवडा',
    step2Grid: '2) बॉक्समध्ये तुमचे पॉईंट्स टाका',
    step2Other: '2) पॉईंट्स टाकून अंक / Add Bid वर टॅप करा',
    step3: '3) Submit वर टॅप करा',
    exampleGrid: 'उदाहरण: 5 वर ₹10 टाका → अंक जुळल्यास जिंकाल.',
    exampleOther: 'उदाहरण: ₹10 पॉईंट्स भरून Add → Submit करा.',
    gotIt: 'समजले',
  },
  Telugu: {
    title: 'ఎలా ఆడాలి',
    languageLabel: 'భాష',
    step1: '1) పైన Open/Close ఎంచుకోండి',
    step2Grid: '2) బాక్స్‌లో మీ పాయింట్లు టైప్ చేయండి',
    step2Other: '2) పాయింట్లు వేసి అంకె / Add Bid నొక్కండి',
    step3: '3) Submit నొక్కండి',
    exampleGrid: 'ఉदाహరణ: 5 పై ₹10 వేస్తే → అంక్ వస్తే గెలుపు.',
    exampleOther: 'ఉదాహరణ: ₹10 పాయింట్లు ఇచ్చి Add → Submit చేయండి.',
    gotIt: 'అర్థమైంది',
  },
  Tamil: {
    title: 'எப்படி விளையாடுவது',
    languageLabel: 'மொழி',
    step1: '1) மேலே Open/Close தேர்வு செய்யவும்',
    step2Grid: '2) பெட்டியில் புள்ளிகளை உள்ளிடவும்',
    step2Other: '2) புள்ளிகளை உள்ளிட்டு எண் / Add Bid அழுத்தவும்',
    step3: '3) Submit அழுத்தவும்',
    exampleGrid: 'உதாரணம்: 5-ல் ₹10 → எண் வந்தால் வெற்றி.',
    exampleOther: 'உதாரணம்: ₹10 உள்ளிட்டு Add → Submit செய்யவும்.',
    gotIt: 'புரிந்தது',
  },
  Malayalam: {
    title: 'എങ്ങനെ കളിക്കാം',
    languageLabel: 'ഭാഷ',
    step1: '1) മുകളിൽ Open/Close തിരഞ്ഞെടുക്കുക',
    step2Grid: '2) ബോക്സിൽ പോയിന്റുകൾ ടൈപ്പ് ചെയ്യുക',
    step2Other: '2) പോയിന്റുകൾ നൽകി അക്കം / Add Bid അമർത്തുക',
    step3: '3) Submit അമർത്തുക',
    exampleGrid: 'ഉദാഹരണം: 5-ൽ ₹10 → അങ്ക് വന്നാൽ വിജയം.',
    exampleOther: 'ഉദാഹരണം: ₹10 നൽകി Add → Submit ചെയ്യുക.',
    gotIt: 'മനസ്സിലായി',
  },
  Gujarati: {
    title: 'કેવી રીતે રમવું',
    languageLabel: 'ભાષા',
    step1: '1) ઉપર Open/Close પસંદ કરો',
    step2Grid: '2) બોક્સમાં તમારા પોઈન્ટ્સ લખો',
    step2Other: '2) પોઈન્ટ્સ નાખી અંક / Add Bid દબાવો',
    step3: '3) Submit દબાવો',
    exampleGrid: 'ઉદાહરણ: 5 પર ₹10 લખો → અંક આવે તો જીત.',
    exampleOther: 'ઉદાહરણ: ₹10 નાખી Add → Submit કરો.',
    gotIt: 'સમજાઈ ગયું',
  },
};

const SINGLE_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const BULK_TAP_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const TRIPLE_PANNAS = ['000', '111', '222', '333', '444', '555', '666', '777', '888', '999'];
const RED_BRACKETS = [
  '00', '11', '22', '33', '44', '55', '66', '77', '88', '99',
  '05', '16', '27', '38', '49', '50', '61', '72', '83', '94',
];

const JODI_GROUPS = Array.from({ length: 10 }, (_, groupIdx) => ({
  groupIdx,
  label: `${groupIdx}0 - ${groupIdx}9`,
  items: Array.from({ length: 10 }, (__, i) => `${groupIdx}${i}`),
}));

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
  walletBalance = '₹1,000.00',
  onLanguageChange,
  onSubmitBids,
  onClose,
  onToast,
}) => {
  const [session, setSession] = useState<'OPEN' | 'CLOSE'>('OPEN');
  const [showHowToPlay, setShowHowToPlay] = useState(true);
  const [selectedDigit, setSelectedDigit] = useState<number>(0);
  const [gridPoints, setGridPoints] = useState<Record<string, string>>({});

  const [primaryInput, setPrimaryInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [pointsInput, setPointsInput] = useState('');
  const [addedBids, setAddedBids] = useState<AddedBid[]>([]);

  const catId = category.id;
  const isSingleDigit = catId === 'single-digit';
  const isSingleDigitBulk = catId === 'single-digit-bulk';
  const isJodiGrid = catId === 'jodi-digit' || catId === 'jodi-1-100';
  const isJodiBulk = catId === 'jodi-digit-bulk';
  const isSinglePanna = catId === 'single-panna';
  const isDoublePanna = catId === 'double-panna';
  const isSinglePannaBulk = catId === 'single-panna-bulk';
  const isDoublePannaBulk = catId === 'double-panna-bulk';
  const isTriplePanna = catId === 'triple-panna' || catId === 'triple-panna-bulk';
  const isRedBracket = catId === 'red-bracket';
  const isSpMotor = catId === 'sp-motor';
  const isDpMotor = catId === 'dp-motor';
  const isHalfSangam = catId === 'half-sangam';
  const isFullSangam = catId === 'full-sangam';

  const isGridMode =
    isSingleDigit ||
    isJodiGrid ||
    isSinglePanna ||
    isDoublePanna ||
    isTriplePanna ||
    isRedBracket;

  const isOpenOnlySession = isJodiGrid || isJodiBulk;
  const showSessionRow = !isFullSangam && !isRedBracket;

  const copy = HOW_TO_PLAY_COPY[language] || HOW_TO_PLAY_COPY.English;

  const pannaItems = useMemo(() => {
    if (isSinglePanna) return getSinglePannasForDigit(selectedDigit);
    if (isDoublePanna) return getDoublePannasForDigit(selectedDigit);
    return [];
  }, [isSinglePanna, isDoublePanna, selectedDigit]);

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

  const appendBidList = (items: Array<{ number: string; points: number }>) => {
    const newEntries: AddedBid[] = items.map((item, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random()}`,
      number: item.number,
      points: item.points,
      session,
    }));
    setAddedBids((prev) => [...newEntries, ...prev]);
  };

  const handleTapBulkDigit = (digitStr: string) => {
    const pts = Number(pointsInput);
    if (!pts || pts <= 0) {
      onToast('Enter Points first');
      return;
    }

    if (isSingleDigitBulk) {
      appendBidList([{ number: digitStr, points: pts }]);
      return;
    }

    const ank = Number(digitStr);
    const combos = isSinglePannaBulk
      ? getSinglePannasForDigit(ank)
      : getDoublePannasForDigit(ank);
    appendBidList(combos.map((c) => ({ number: c, points: pts })));
    onToast(`Added ${combos.length} ${isSinglePannaBulk ? 'Single' : 'Double'} Pannas for Ank ${digitStr}`);
  };

  const handleAddJodiOrSangam = () => {
    const pts = Number(pointsInput);
    if (!pts || pts <= 0) {
      onToast('Enter valid Points');
      return;
    }

    if (isJodiBulk) {
      if (!/^\d{2}$/.test(primaryInput.trim())) {
        onToast('Enter a 2-digit Jodi (00–99)');
        return;
      }
      appendBidList([{ number: primaryInput.trim(), points: pts }]);
      setPrimaryInput('');
      return;
    }

    if (isFullSangam) {
      if (!/^\d{3}$/.test(primaryInput.trim()) || !/^\d{3}$/.test(secondaryInput.trim())) {
        onToast('Enter valid 3-digit Open & Close Pannas');
        return;
      }
      appendBidList([{ number: `${primaryInput.trim()}-${secondaryInput.trim()}`, points: pts }]);
      setPrimaryInput('');
      setSecondaryInput('');
      return;
    }

    if (isHalfSangam) {
      if (!/^\d{1}$/.test(primaryInput.trim()) || !/^\d{3}$/.test(secondaryInput.trim())) {
        onToast('Enter 1-digit Ank & 3-digit Panna');
        return;
      }
      appendBidList([{ number: `${primaryInput.trim()}-${secondaryInput.trim()}`, points: pts }]);
      setPrimaryInput('');
      setSecondaryInput('');
    }
  };

  const handleGenerateMotor = () => {
    const pts = Number(pointsInput);
    if (!pts || pts <= 0) {
      onToast('Enter valid Points');
      return;
    }
    const combos = isSpMotor
      ? generateSpMotor(primaryInput)
      : generateDpMotor(primaryInput);

    if (combos.length === 0) {
      onToast(`Enter at least ${isSpMotor ? 3 : 2} unique digits`);
      return;
    }
    appendBidList(combos.map((c) => ({ number: c, points: pts })));
    onToast(`Generated ${combos.length} ${isSpMotor ? 'SP' : 'DP'} Motor combinations`);
  };

  const handleSubmit = () => {
    if (totalBids === 0) {
      onToast(isGridMode ? 'Enter points before submitting' : 'Add at least one bid before submitting');
      return;
    }

    const entries: Array<{ number: string; points: number; session: 'OPEN' | 'CLOSE' }> = isGridMode
      ? Object.entries(gridPoints)
          .filter(([, v]) => Number(v) > 0)
          .map(([num, v]) => ({ number: num, points: Number(v), session }))
      : addedBids.map((b) => ({ number: b.number, points: b.points, session: b.session }));

    if (onSubmitBids) {
      const ok = onSubmitBids(entries, totalPoints);
      if (!ok) return;
    } else {
      onToast(
        `Submitted ${totalBids} simulation bid(s) (${totalPoints} pts) for ${category.name} on ${market.name}`
      );
    }

    setGridPoints({});
    setAddedBids([]);
    onClose();
  };

  const renderPointGrid = (items: string[], labelWidth = '48px') => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '10px',
      }}
    >
      {items.map((d) => (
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
              width: labelWidth,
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
  );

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
            fontSize: '13px',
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
        {/* Select Session Row */}
        {showSessionRow && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginBottom: '14px',
            }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>
              Select Session
            </span>
            {isOpenOnlySession ? (
              <div
                style={{
                  width: '185px',
                  padding: '7px 0',
                  borderRadius: '10px',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: 'linear-gradient(180deg, #ffe169 0%, #f5ad16 100%)',
                  color: '#3d0808',
                }}
              >
                OPEN
              </div>
            ) : (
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
            )}
          </div>
        )}

        {/* 1. Single Digit (0-9 Grid) */}
        {isSingleDigit && (
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Points
            </div>
            {renderPointGrid(SINGLE_DIGITS, '44px')}
          </div>
        )}

        {/* 2. Triple Panna / Red Bracket Grids */}
        {isTriplePanna && (
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Points
            </div>
            {renderPointGrid(TRIPLE_PANNAS, '52px')}
          </div>
        )}

        {isRedBracket && (
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Points
            </div>
            {renderPointGrid(RED_BRACKETS, '46px')}
          </div>
        )}

        {/* 3. Jodi / Jodi 1-100 Grouped 00-99 Grid */}
        {isJodiGrid && (
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffe484', marginBottom: '10px' }}>
              Enter Points
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {JODI_GROUPS.map((g) => (
                <div key={g.groupIdx}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: '#ffe6b3',
                        color: '#3d0808',
                        fontWeight: 800,
                        fontSize: '12.5px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {g.groupIdx}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#fde8c8' }}>
                      {g.label}
                    </span>
                  </div>
                  {renderPointGrid(g.items, '44px')}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Single Panna / Double Panna (Select Digit 0-9 -> Panna Grid) */}
        {(isSinglePanna || isDoublePanna) && (
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffe484', marginBottom: '8px' }}>
              Select Digit
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                gap: '8px',
                marginBottom: '14px',
              }}
            >
              {SINGLE_DIGITS.map((d) => {
                const digitNum = Number(d);
                const active = selectedDigit === digitNum;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDigit(digitNum)}
                    style={{
                      height: '40px',
                      borderRadius: '9px',
                      fontWeight: 800,
                      fontSize: '15px',
                      border: active ? '1.5px solid #ffd046' : '1px solid rgba(255,208,70,0.35)',
                      background: active ? '#ffe6b3' : '#fffdf8',
                      color: '#3d0808',
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffe484' }}>
                Enter Points
              </span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#fde8c8' }}>
                Pana - {selectedDigit}
              </span>
            </div>
            {renderPointGrid(pannaItems, '52px')}
          </div>
        )}

        {/* 5. Single Digit Bulk / Single Panna Bulk / Double Panna Bulk */}
        {(isSingleDigitBulk || isSinglePannaBulk || isDoublePannaBulk) && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '14px',
              }}
            >
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>
                Enter Points
              </span>
              <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter Points"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffe484', marginBottom: '8px' }}>
              Select Digit
            </div>

            {isSingleDigitBulk ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '10px',
                  marginBottom: '14px',
                }}
              >
                {BULK_TAP_DIGITS.map((d, idx) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleTapBulkDigit(d)}
                    className="app-cream-card"
                    style={{
                      height: '44px',
                      borderRadius: '10px',
                      fontWeight: 800,
                      fontSize: '16px',
                      color: '#3d0808',
                      gridColumn: idx === 9 ? '2 / 3' : undefined,
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                  gap: '8px',
                  marginBottom: '14px',
                }}
              >
                {SINGLE_DIGITS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleTapBulkDigit(d)}
                    className="app-cream-card"
                    style={{
                      height: '42px',
                      borderRadius: '9px',
                      fontWeight: 800,
                      fontSize: '15px',
                      color: '#3d0808',
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. Jodi Bulk / Half Sangam / Full Sangam */}
        {(isJodiBulk || isHalfSangam || isFullSangam) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                {isJodiBulk
                  ? 'Digit'
                  : isFullSangam
                    ? 'Open Panna'
                    : session === 'OPEN'
                      ? 'Open Ank'
                      : 'Close Ank'}
              </span>
              <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={isJodiBulk ? 2 : isFullSangam ? 3 : 1}
                  placeholder={isJodiBulk ? '00' : isFullSangam ? 'Enter Open Panna' : 'Enter Ank (0-9)'}
                  value={primaryInput}
                  onChange={(e) => setPrimaryInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {(isHalfSangam || isFullSangam) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                  {isFullSangam ? 'Close Panna' : session === 'OPEN' ? 'Close Panna' : 'Open Panna'}
                </span>
                <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="Enter Panna (3 digits)"
                    value={secondaryInput}
                    onChange={(e) => setSecondaryInput(e.target.value.replace(/\D/g, ''))}
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'transparent',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#3d0808',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                Enter Points
              </span>
              <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter Points"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="gold-gradient"
                onClick={handleAddJodiOrSangam}
                style={{
                  padding: '10px 24px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Plus size={15} /> Add Bid
              </button>
            </div>
          </div>
        )}

        {/* 7. SP Motor / DP Motor */}
        {(isSpMotor || isDpMotor) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                Number
              </span>
              <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={9}
                  placeholder="e.g. 12345"
                  value={primaryInput}
                  onChange={(e) => setPrimaryInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                Enter Points
              </span>
              <div className="app-cream-card" style={{ width: '185px', height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: '10px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter Points"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value.replace(/\D/g, ''))}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#3d0808',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              className="gold-gradient"
              onClick={handleGenerateMotor}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '13.5px',
              }}
            >
              Generate {isSpMotor ? 'SP Motor' : 'DP Motor'}
            </button>
          </div>
        )}

        {/* Shared Bid List for non-grid categories */}
        {!isGridMode && (
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffe484', marginBottom: '8px' }}>
              Bid List {addedBids.length > 0 ? `(${addedBids.length})` : ''}
            </div>
            {addedBids.length === 0 ? (
              <div style={{ fontSize: '12px', color: 'rgba(253, 232, 200, 0.7)', padding: '6px 0' }}>
                No bids added yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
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
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#7b604d' }}>
                        {showSessionRow ? b.session : category.name}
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
            padding: '10px 26px',
            borderRadius: '10px',
            fontWeight: 800,
            fontSize: '13.5px',
            background: totalBids > 0 ? undefined : 'rgba(255, 255, 255, 0.16)',
            color: totalBids > 0 ? '#3d0808' : 'rgba(255, 255, 255, 0.55)',
          }}
        >
          {isSpMotor || isDpMotor ? 'Submit Bids' : 'Submit'}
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
              {showSessionRow && <div>{copy.step1}</div>}
              <div>{isGridMode ? copy.step2Grid : copy.step2Other}</div>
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
              {isGridMode ? copy.exampleGrid : copy.exampleOther}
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
