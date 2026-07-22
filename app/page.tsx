"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type GameId = "powers" | "complement" | "hex" | "acronym" | "ascii" | "color" | "unit";
type GameState = "ready" | "playing" | "finished";
type Feedback = "idle" | "correct" | "incorrect";
type Theme = "light" | "dark";
type ResultRank = 1 | 2 | 3 | null;
type ComplementDirection = "decimalToBinary" | "binaryToDecimal";
type HexDirection = "decimalToHex" | "hexToDecimal";
type AcronymDirection = "acronymToMeaning" | "meaningToAcronym";
type AsciiDirection = "asciiToMeaning" | "meaningToAscii";
type ColorDirection = "hexToColor" | "colorToHex";
type UnitDirection = "powerToUnit" | "unitToPower";
type RecordKey =
  | "powers"
  | "complementToBinary"
  | "complementToDecimal"
  | "decimalToHex"
  | "hexToDecimal"
  | "acronymToMeaning"
  | "meaningToAcronym"
  | "asciiToMeaning"
  | "meaningToAscii"
  | "hexToColor"
  | "colorToHex"
  | "powerToUnit"
  | "unitToPower";

type ComplementQuestion = {
  bits: number;
  decimal: number;
  binary: string;
};

type AcronymQuestion = {
  acronym: string;
  meaning: string;
};

type ColorQuestion = {
  hex: string;
  name: string;
  english: string;
  aliases: string[];
};

type UnitQuestion = {
  exponent: number;
  binarySymbol: string;
  commonSymbol: string;
  binaryName: string;
  commonName: string;
  value: string;
  approx: string;
  baseUnit?: "bit" | "B";
  aliases?: string[];
};

type RecordHistory = Record<RecordKey, number[]>;

const POWER_ROUND_COUNT = 16;
const COMPLEMENT_ROUND_COUNT = 16;
const HEX_ROUND_COUNT = 15;
const ACRONYM_ROUND_COUNT = 15;
const ASCII_ROUND_COUNT = 15;
const COLOR_ROUND_COUNT = 15;
const UNIT_ROUND_COUNT = 12;

const RECORD_STORAGE_KEYS: Record<RecordKey, string> = {
  powers: "records-powers-of-two",
  complementToBinary: "records-complement-to-binary",
  complementToDecimal: "records-complement-to-decimal",
  decimalToHex: "records-decimal-to-hex",
  hexToDecimal: "records-hex-to-decimal",
  acronymToMeaning: "records-acronym-to-meaning",
  meaningToAcronym: "records-computer-acronyms",
  asciiToMeaning: "records-ascii-control-to-meaning",
  meaningToAscii: "records-meaning-to-ascii-control",
  hexToColor: "records-hex-to-color-name",
  colorToHex: "records-color-name-to-hex",
  powerToUnit: "records-binary-power-to-unit",
  unitToPower: "records-unit-to-binary-power",
};

const LEGACY_BEST_KEYS: Partial<Record<RecordKey, string>> = {
  powers: "powers-of-two-best-time",
  complementToBinary: "twos-complement-to-binary-best-time",
  complementToDecimal: "twos-complement-to-decimal-best-time",
};

const EMPTY_RECORDS: RecordHistory = {
  powers: [],
  complementToBinary: [],
  complementToDecimal: [],
  decimalToHex: [],
  hexToDecimal: [],
  acronymToMeaning: [],
  meaningToAcronym: [],
  asciiToMeaning: [],
  meaningToAscii: [],
  hexToColor: [],
  colorToHex: [],
  powerToUnit: [],
  unitToPower: [],
};

const POWERS = Array.from({ length: POWER_ROUND_COUNT }, (_, exponent) => ({
  exponent,
  value: 2 ** exponent,
}));

const ACRONYMS: AcronymQuestion[] = [
  { acronym: "BCD", meaning: "Binary-Coded Decimal" },
  { acronym: "ASCII", meaning: "American Standard Code for Information Interchange" },
  { acronym: "ISO", meaning: "International Organization for Standardization" },
  { acronym: "UTF-8", meaning: "Unicode Transformation Format — 8-bit" },
  { acronym: "CPU", meaning: "Central Processing Unit" },
  { acronym: "ALU", meaning: "Arithmetic Logic Unit" },
  { acronym: "GPU", meaning: "Graphics Processing Unit" },
  { acronym: "RAM", meaning: "Random Access Memory" },
  { acronym: "ROM", meaning: "Read-Only Memory" },
  { acronym: "BIOS", meaning: "Basic Input/Output System" },
  { acronym: "OS", meaning: "Operating System" },
  { acronym: "GUI", meaning: "Graphical User Interface" },
  { acronym: "API", meaning: "Application Programming Interface" },
  { acronym: "URL", meaning: "Uniform Resource Locator" },
  { acronym: "HTTP", meaning: "Hypertext Transfer Protocol" },
  { acronym: "IP", meaning: "Internet Protocol" },
  { acronym: "TCP", meaning: "Transmission Control Protocol" },
  { acronym: "DNS", meaning: "Domain Name System" },
  { acronym: "SQL", meaning: "Structured Query Language" },
  { acronym: "USB", meaning: "Universal Serial Bus" },
  { acronym: "HDD", meaning: "Hard Disk Drive" },
  { acronym: "SSD", meaning: "Solid-State Drive" },
  { acronym: "NIC", meaning: "Network Interface Card" },
  { acronym: "LAN", meaning: "Local Area Network" },
  { acronym: "WAN", meaning: "Wide Area Network" },
  { acronym: "MAC", meaning: "Media Access Control" },
  { acronym: "DHCP", meaning: "Dynamic Host Configuration Protocol" },
  { acronym: "HTTPS", meaning: "Hypertext Transfer Protocol Secure" },
  { acronym: "FTP", meaning: "File Transfer Protocol" },
  { acronym: "SSH", meaning: "Secure Shell" },
  { acronym: "TLS", meaning: "Transport Layer Security" },
  { acronym: "VPN", meaning: "Virtual Private Network" },
  { acronym: "HTML", meaning: "HyperText Markup Language" },
  { acronym: "CSS", meaning: "Cascading Style Sheets" },
  { acronym: "XML", meaning: "Extensible Markup Language" },
  { acronym: "JSON", meaning: "JavaScript Object Notation" },
  { acronym: "DBMS", meaning: "Database Management System" },
  { acronym: "CLI", meaning: "Command-Line Interface" },
  { acronym: "IDE", meaning: "Integrated Development Environment" },
  { acronym: "SDK", meaning: "Software Development Kit" },
  { acronym: "OOP", meaning: "Object-Oriented Programming" },
  { acronym: "JVM", meaning: "Java Virtual Machine" },
  { acronym: "VM", meaning: "Virtual Machine" },
  { acronym: "ISA", meaning: "Instruction Set Architecture" },
  { acronym: "RISC", meaning: "Reduced Instruction Set Computer" },
  { acronym: "CISC", meaning: "Complex Instruction Set Computer" },
  { acronym: "SIMD", meaning: "Single Instruction, Multiple Data" },
  { acronym: "DMA", meaning: "Direct Memory Access" },
  { acronym: "MMU", meaning: "Memory Management Unit" },
  { acronym: "FPU", meaning: "Floating-Point Unit" },
];

const SORTED_ACRONYMS = [...ACRONYMS].sort((left, right) =>
  left.acronym.localeCompare(right.acronym, "en"),
);

const ASCII_CONTROLS: AcronymQuestion[] = [
  { acronym: "NUL", meaning: "Null" },
  { acronym: "SOH", meaning: "Start of Heading" },
  { acronym: "STX", meaning: "Start of Text" },
  { acronym: "ETX", meaning: "End of Text" },
  { acronym: "EOT", meaning: "End of Transmission" },
  { acronym: "ENQ", meaning: "Enquiry" },
  { acronym: "ACK", meaning: "Acknowledge" },
  { acronym: "BEL", meaning: "Bell" },
  { acronym: "BS", meaning: "Backspace" },
  { acronym: "HT", meaning: "Horizontal Tab" },
  { acronym: "NL", meaning: "New Line" },
  { acronym: "VT", meaning: "Vertical Tab" },
  { acronym: "FF", meaning: "Form Feed" },
  { acronym: "CR", meaning: "Carriage Return" },
  { acronym: "SO", meaning: "Shift Out" },
  { acronym: "SI", meaning: "Shift In" },
  { acronym: "DLE", meaning: "Data Link Escape" },
  { acronym: "DC", meaning: "Device Control" },
  { acronym: "NAK", meaning: "Negative Acknowledge" },
  { acronym: "SYN", meaning: "Synchronous Idle" },
  { acronym: "ETB", meaning: "End of Transmission Block" },
  { acronym: "CAN", meaning: "Cancel" },
  { acronym: "EM", meaning: "End of Medium" },
  { acronym: "SUB", meaning: "Substitute" },
  { acronym: "ESC", meaning: "Escape" },
  { acronym: "FS", meaning: "File Separator" },
  { acronym: "GS", meaning: "Group Separator" },
  { acronym: "RS", meaning: "Record Separator" },
  { acronym: "US", meaning: "Unit Separator" },
  { acronym: "SP", meaning: "Space" },
  { acronym: "DEL", meaning: "Delete" },
];

const RGB_COLORS: ColorQuestion[] = [
  { hex: "#000000", name: "검정", english: "Black", aliases: ["검은색", "블랙"] },
  { hex: "#FFFFFF", name: "흰색", english: "White", aliases: ["하양", "하얀색", "백색", "화이트"] },
  { hex: "#FF0000", name: "빨강", english: "Red", aliases: ["빨간색", "적색", "레드"] },
  { hex: "#00FF00", name: "초록", english: "Green", aliases: ["초록색", "녹색", "라임", "라임색", "Lime"] },
  { hex: "#0000FF", name: "파랑", english: "Blue", aliases: ["파란색", "청색", "블루"] },
  { hex: "#FFFF00", name: "노랑", english: "Yellow", aliases: ["노란색", "황색", "옐로", "옐로우"] },
  { hex: "#00FFFF", name: "시안", english: "Cyan", aliases: ["청록색", "아쿠아", "Aqua"] },
  { hex: "#FF00FF", name: "마젠타", english: "Magenta", aliases: ["자홍색", "푸시아", "퓨시아", "Fuchsia"] },
  { hex: "#808080", name: "회색", english: "Gray", aliases: ["그레이", "Grey"] },
  { hex: "#C0C0C0", name: "은색", english: "Silver", aliases: ["실버"] },
  { hex: "#800000", name: "마룬", english: "Maroon", aliases: ["적갈색", "고동색"] },
  { hex: "#808000", name: "올리브", english: "Olive", aliases: ["올리브색"] },
  { hex: "#000080", name: "네이비", english: "Navy", aliases: ["남색", "감색"] },
  { hex: "#800080", name: "보라", english: "Purple", aliases: ["보라색", "자주색", "퍼플"] },
  { hex: "#FFA500", name: "주황", english: "Orange", aliases: ["주황색", "오렌지"] },
  { hex: "#FFC0CB", name: "분홍", english: "Pink", aliases: ["분홍색", "핑크"] },
  { hex: "#A52A2A", name: "갈색", english: "Brown", aliases: ["브라운"] },
  { hex: "#FFD700", name: "금색", english: "Gold", aliases: ["골드"] },
  { hex: "#EE82EE", name: "바이올렛", english: "Violet", aliases: ["제비꽃색", "연보라"] },
  { hex: "#4B0082", name: "인디고", english: "Indigo", aliases: ["남보라", "쪽빛"] },
];

const BINARY_UNITS: UnitQuestion[] = [
  {
    exponent: 10,
    binarySymbol: "KiB",
    commonSymbol: "KB",
    binaryName: "Kibibyte",
    commonName: "Kilobyte",
    value: "1,024",
    approx: "약 천",
  },
  {
    exponent: 20,
    binarySymbol: "MiB",
    commonSymbol: "MB",
    binaryName: "Mebibyte",
    commonName: "Megabyte",
    value: "1,048,576",
    approx: "약 백만",
  },
  {
    exponent: 30,
    binarySymbol: "GiB",
    commonSymbol: "GB",
    binaryName: "Gibibyte",
    commonName: "Gigabyte",
    value: "1,073,741,824",
    approx: "약 십억",
  },
  {
    exponent: 40,
    binarySymbol: "TiB",
    commonSymbol: "TB",
    binaryName: "Tebibyte",
    commonName: "Terabyte",
    value: "1,099,511,627,776",
    approx: "약 일조",
  },
  {
    exponent: 50,
    binarySymbol: "PiB",
    commonSymbol: "PB",
    binaryName: "Pebibyte",
    commonName: "Petabyte",
    value: "1,125,899,906,842,624",
    approx: "약 천조",
  },
  {
    exponent: 60,
    binarySymbol: "EiB",
    commonSymbol: "EB",
    binaryName: "Exbibyte",
    commonName: "Exabyte",
    value: "1,152,921,504,606,846,976",
    approx: "약 백경",
  },
];

const BIT_GROUPS: UnitQuestion[] = [
  {
    exponent: 0,
    binarySymbol: "bit",
    commonSymbol: "b",
    binaryName: "Bit",
    commonName: "Bit",
    value: "1",
    approx: "0 또는 1",
    baseUnit: "bit",
    aliases: ["비트"],
  },
  {
    exponent: 2,
    binarySymbol: "nibble",
    commonSymbol: "",
    binaryName: "Nibble",
    commonName: "Nibble",
    value: "4",
    approx: "16진수 한 자리",
    baseUnit: "bit",
    aliases: ["니블"],
  },
  {
    exponent: 3,
    binarySymbol: "byte",
    commonSymbol: "B",
    binaryName: "Byte",
    commonName: "Byte",
    value: "8",
    approx: "16진수 두 자리",
    baseUnit: "bit",
    aliases: ["바이트"],
  },
  {
    exponent: 4,
    binarySymbol: "half word",
    commonSymbol: "",
    binaryName: "Half Word",
    commonName: "Halfword",
    value: "16",
    approx: "word의 절반",
    baseUnit: "bit",
    aliases: ["하프 워드", "하프워드"],
  },
  {
    exponent: 5,
    binarySymbol: "word",
    commonSymbol: "",
    binaryName: "Word",
    commonName: "Word",
    value: "32",
    approx: "32-bit 기준",
    baseUnit: "bit",
    aliases: ["워드"],
  },
  {
    exponent: 6,
    binarySymbol: "double word",
    commonSymbol: "",
    binaryName: "Double Word",
    commonName: "Doubleword",
    value: "64",
    approx: "word의 두 배",
    baseUnit: "bit",
    aliases: ["더블 워드", "더블워드"],
  },
];

const UNIT_QUESTIONS = [...BIT_GROUPS, ...BINARY_UNITS];

const KOREAN_HINTS: Record<string, string> = {
  BCD: "이진화 십진법",
  ASCII: "미국 정보 교환 표준 부호",
  ISO: "국제 표준화 기구",
  "UTF-8": "유니코드 변환 형식 8비트",
  CPU: "중앙 처리 장치",
  ALU: "산술 논리 장치",
  GPU: "그래픽 처리 장치",
  RAM: "임의 접근 메모리",
  ROM: "읽기 전용 메모리",
  BIOS: "기본 입출력 시스템",
  OS: "운영체제",
  GUI: "그래픽 사용자 인터페이스",
  API: "응용 프로그램 인터페이스",
  URL: "통합 자원 위치 지정자",
  HTTP: "하이퍼텍스트 전송 프로토콜",
  IP: "인터넷 프로토콜",
  TCP: "전송 제어 프로토콜",
  DNS: "도메인 이름 시스템",
  SQL: "구조화 질의 언어",
  USB: "범용 직렬 버스",
  HDD: "하드 디스크 드라이브",
  SSD: "솔리드 스테이트 드라이브",
  NIC: "네트워크 인터페이스 카드",
  LAN: "근거리 통신망",
  WAN: "광역 통신망",
  MAC: "매체 접근 제어",
  DHCP: "동적 호스트 구성 프로토콜",
  HTTPS: "보안 하이퍼텍스트 전송 프로토콜",
  FTP: "파일 전송 프로토콜",
  SSH: "보안 셸",
  TLS: "전송 계층 보안",
  VPN: "가상 사설망",
  HTML: "하이퍼텍스트 마크업 언어",
  CSS: "종속형 시트",
  XML: "확장 가능 마크업 언어",
  JSON: "자바스크립트 객체 표기법",
  DBMS: "데이터베이스 관리 시스템",
  CLI: "명령줄 인터페이스",
  IDE: "통합 개발 환경",
  SDK: "소프트웨어 개발 키트",
  OOP: "객체 지향 프로그래밍",
  JVM: "자바 가상 머신",
  VM: "가상 머신",
  ISA: "명령어 집합 구조",
  RISC: "축소 명령어 집합 컴퓨터",
  CISC: "복합 명령어 집합 컴퓨터",
  SIMD: "단일 명령 다중 데이터",
  DMA: "직접 메모리 접근",
  MMU: "메모리 관리 장치",
  FPU: "부동소수점 연산 장치",
  NUL: "널",
  SOH: "헤딩 시작",
  STX: "텍스트 시작",
  ETX: "텍스트 끝",
  EOT: "전송 끝",
  ENQ: "문의",
  ACK: "수신 확인",
  BEL: "벨",
  BS: "백스페이스",
  HT: "가로 탭",
  NL: "새 줄",
  VT: "세로 탭",
  FF: "폼 피드",
  CR: "캐리지 리턴",
  SO: "시프트 아웃",
  SI: "시프트 인",
  DLE: "데이터 링크 이스케이프",
  DC: "장치 제어",
  NAK: "부정 수신 확인",
  SYN: "동기 대기",
  ETB: "전송 블록 끝",
  CAN: "취소",
  EM: "매체 끝",
  SUB: "치환",
  ESC: "이스케이프",
  FS: "파일 구분자",
  GS: "그룹 구분자",
  RS: "레코드 구분자",
  US: "단위 구분자",
  SP: "공백",
  DEL: "삭제",
};

function shuffle<T>(items: T[]) {
  const values = [...items];

  for (let index = values.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [values[index], values[randomIndex]] = [values[randomIndex], values[index]];
  }

  return values;
}

function createComplementQuestions() {
  return shuffle(
    Array.from({ length: COMPLEMENT_ROUND_COUNT }, (_, index) => {
      const bits = 5;
      const decimal = -16 + index;

      return {
        bits,
        decimal,
        binary: (2 ** bits + decimal).toString(2).padStart(bits, "0"),
      };
    }),
  );
}

function createHexQuestions() {
  return shuffle(Array.from({ length: HEX_ROUND_COUNT }, (_, index) => index + 1));
}

function formatTime(milliseconds: number) {
  const minutes = Math.floor(milliseconds / 60_000);
  const seconds = Math.floor((milliseconds % 60_000) / 1_000);
  const tenths = Math.floor((milliseconds % 1_000) / 100);
  return `${minutes}:${seconds.toString().padStart(2, "0")}.${tenths}`;
}

function topThree(records: number[]) {
  return [...records].sort((a, b) => a - b).slice(0, 3);
}

function Power({ exponent }: { exponent: number }) {
  return (
    <span className="power-expression" aria-label={`2의 ${exponent}제곱`}>
      2<sup>{exponent}</sup>
    </span>
  );
}

function TopRecords({ records }: { records: number[] }) {
  const top = topThree(records);
  if (top.length === 0) return null;

  return (
    <ol className="record-list" aria-label="상위 세 기록">
      {top.map((time, index) => (
        <li key={`${time}-${index}`}>
          <span>{index + 1}</span>
          <strong>{formatTime(time)}</strong>
        </li>
      ))}
    </ol>
  );
}

function CompletionReward({ rank }: { rank: ResultRank }) {
  const items =
    rank === 1
      ? ["🏆", "✨", "🎉", "⭐", "🎊", "✨", "🥇", "🌟"]
      : rank === 2
        ? ["🥈", "💫", "✨", "🥈", "💫", "✨", "🥈", "💫"]
        : rank === 3
          ? ["🥉", "👏", "✨", "🥉", "👏", "✨", "🥉", "👏"]
          : Array.from({ length: 12 }, () => "👍");

  const rewardClass =
    rank === 1 ? "reward-burst" : rank === 2 ? "reward-orbit" : rank === 3 ? "reward-pop" : "reward-rain";

  return (
    <div className={`celebration ${rewardClass}`} aria-hidden="true">
      {items.map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}
    </div>
  );
}

export default function Home() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [gameState, setGameState] = useState<GameState>("ready");
  const [powerRounds, setPowerRounds] = useState<number[]>([]);
  const [complementRounds, setComplementRounds] = useState<ComplementQuestion[]>([]);
  const [hexRounds, setHexRounds] = useState<number[]>([]);
  const [acronymRounds, setAcronymRounds] = useState<AcronymQuestion[]>([]);
  const [asciiRounds, setAsciiRounds] = useState<AcronymQuestion[]>([]);
  const [colorRounds, setColorRounds] = useState<ColorQuestion[]>([]);
  const [unitRounds, setUnitRounds] = useState<UnitQuestion[]>([]);
  const [complementDirection, setComplementDirection] =
    useState<ComplementDirection>("decimalToBinary");
  const [hexDirection, setHexDirection] = useState<HexDirection>("decimalToHex");
  const [acronymDirection, setAcronymDirection] =
    useState<AcronymDirection>("acronymToMeaning");
  const [asciiDirection, setAsciiDirection] =
    useState<AsciiDirection>("asciiToMeaning");
  const [colorDirection, setColorDirection] =
    useState<ColorDirection>("hexToColor");
  const [unitDirection, setUnitDirection] =
    useState<UnitDirection>("powerToUnit");
  const [roundIndex, setRoundIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const [mistakes, setMistakes] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [records, setRecords] = useState<RecordHistory>(EMPTY_RECORDS);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [resultRank, setResultRank] = useState<ResultRank>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const startTimeRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("computer-system-theme");
    const initialTheme: Theme =
      savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  useEffect(() => {
    const nextRecords = { ...EMPTY_RECORDS } as RecordHistory;

    (Object.keys(RECORD_STORAGE_KEYS) as RecordKey[]).forEach((key) => {
      const savedHistory = window.localStorage.getItem(RECORD_STORAGE_KEYS[key]);
      let history: number[] = [];

      if (savedHistory) {
        try {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) {
            history = parsed.filter(
              (value): value is number => Number.isFinite(value) && value > 0,
            );
          }
        } catch {
          history = [];
        }
      }

      const legacyKey = LEGACY_BEST_KEYS[key];
      const legacyBest = legacyKey ? Number(window.localStorage.getItem(legacyKey)) : 0;
      if (legacyBest > 0 && !history.includes(legacyBest)) history.push(legacyBest);

      nextRecords[key] = history;
      if (history.length > 0) {
        window.localStorage.setItem(RECORD_STORAGE_KEYS[key], JSON.stringify(history));
      }
    });

    setRecords(nextRecords);
  }, []);

  useEffect(() => {
    if (gameState !== "playing") return;

    let animationFrame = 0;
    const updateTime = () => {
      setElapsedTime(Date.now() - startTimeRef.current);
      animationFrame = window.requestAnimationFrame(updateTime);
    };

    animationFrame = window.requestAnimationFrame(updateTime);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== "playing" || isTransitioning) return;

    const animationFrame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [gameState, roundIndex, isTransitioning]);

  const currentRecordKey = (): RecordKey | null => {
    if (activeGame === "powers") return "powers";
    if (activeGame === "complement") {
      return complementDirection === "decimalToBinary"
        ? "complementToBinary"
        : "complementToDecimal";
    }
    if (activeGame === "hex") {
      return hexDirection === "decimalToHex" ? "decimalToHex" : "hexToDecimal";
    }
    if (activeGame === "acronym") return acronymDirection;
    if (activeGame === "ascii") return asciiDirection;
    if (activeGame === "color") return colorDirection;
    if (activeGame === "unit") return unitDirection;
    return null;
  };

  const totalRounds =
    activeGame === "unit"
      ? UNIT_ROUND_COUNT
      : activeGame === "color"
      ? COLOR_ROUND_COUNT
      : activeGame === "ascii"
      ? ASCII_ROUND_COUNT
      : activeGame === "acronym"
      ? ACRONYM_ROUND_COUNT
      : activeGame === "hex"
      ? HEX_ROUND_COUNT
      : activeGame === "complement"
        ? COMPLEMENT_ROUND_COUNT
        : POWER_ROUND_COUNT;

  const openGame = (game: GameId) => {
    setSettingsOpen(false);
    setActiveGame(game);
    setGameState("ready");
    setAnswer("");
    setFeedback("idle");
  };

  const returnHome = () => {
    setActiveGame(null);
    setGameState("ready");
    setAnswer("");
    setFeedback("idle");
  };

  const changeTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("computer-system-theme", nextTheme);
  };

  const resetRoundState = () => {
    setRoundIndex(0);
    setAnswer("");
    setFeedback("idle");
    setMistakes(0);
    setElapsedTime(0);
    setIsNewRecord(false);
    setResultRank(null);
    setIsTransitioning(false);
    setShowHint(false);
    startTimeRef.current = Date.now();
    setGameState("playing");
  };

  const startGame = () => {
    if (activeGame === "powers") {
      setPowerRounds(shuffle(POWERS.map(({ exponent }) => exponent)));
    } else if (activeGame === "complement") {
      setComplementRounds(createComplementQuestions());
    } else if (activeGame === "hex") {
      setHexRounds(createHexQuestions());
    } else if (activeGame === "acronym") {
      setAcronymRounds(shuffle(ACRONYMS).slice(0, ACRONYM_ROUND_COUNT));
    } else if (activeGame === "ascii") {
      setAsciiRounds(shuffle(ASCII_CONTROLS).slice(0, ASCII_ROUND_COUNT));
    } else if (activeGame === "color") {
      setColorRounds(shuffle(RGB_COLORS).slice(0, COLOR_ROUND_COUNT));
    } else {
      setUnitRounds(shuffle(UNIT_QUESTIONS));
    }

    resetRoundState();
  };

  const finishGame = () => {
    const finalTime = Date.now() - startTimeRef.current;
    const recordKey = currentRecordKey();
    if (!recordKey) return;

    const previousTop = topThree(records[recordKey]);
    const beatBestTime = previousTop.length === 0 || finalTime < previousTop[0];
    const rank = records[recordKey].filter((time) => time <= finalTime).length + 1;
    const updatedHistory = [...records[recordKey], finalTime];

    setElapsedTime(finalTime);
    setGameState("finished");
    setIsNewRecord(beatBestTime);
    setResultRank(rank <= 3 ? rank as 1 | 2 | 3 : null);
    setRecords((current) => ({ ...current, [recordKey]: updatedHistory }));
    window.localStorage.setItem(
      RECORD_STORAGE_KEYS[recordKey],
      JSON.stringify(updatedHistory),
    );
  };

  const isCorrectAnswer = () => {
    if (activeGame === "powers") {
      const normalized = Number(answer.replaceAll(",", "").trim());
      return normalized === 2 ** powerRounds[roundIndex];
    }

    if (activeGame === "complement") {
      const question = complementRounds[roundIndex];
      if (complementDirection === "decimalToBinary") {
        return answer.trim() === question.binary;
      }
      return Number(answer.trim()) === question.decimal;
    }

    const decimal = hexRounds[roundIndex];
    if (activeGame === "hex") {
      if (hexDirection === "decimalToHex") {
        return answer.trim().toUpperCase() === decimal.toString(16).toUpperCase();
      }
      return Number(answer.trim()) === decimal;
    }

    if (activeGame === "color") {
      const colorQuestion = colorRounds[roundIndex];
      if (colorDirection === "colorToHex") {
        const normalizedHex = answer.trim().replace(/^#/, "").toUpperCase();
        return normalizedHex === colorQuestion.hex.slice(1);
      }

      const normalizeColorName = (value: string) =>
        value.trim().toLocaleLowerCase("ko-KR").replace(/[\s\-]/g, "");
      const acceptedNames = [
        colorQuestion.name,
        colorQuestion.english,
        ...colorQuestion.aliases,
      ];
      return acceptedNames.some(
        (name) => normalizeColorName(answer) === normalizeColorName(name),
      );
    }

    if (activeGame === "unit") {
      const unitQuestion = unitRounds[roundIndex];
      if (unitDirection === "unitToPower") {
        const normalizedPower = answer.trim().toLowerCase().replace(/\s/g, "");
        return [
          String(unitQuestion.exponent),
          `2^${unitQuestion.exponent}`,
          `2**${unitQuestion.exponent}`,
        ].includes(normalizedPower);
      }

      const normalizeUnit = (value: string) =>
        value.trim().toUpperCase().replace(/[\s\-]/g, "");
      const acceptedUnits = [
        unitQuestion.binarySymbol,
        unitQuestion.commonSymbol,
        unitQuestion.binaryName,
        unitQuestion.commonName,
        ...(unitQuestion.aliases ?? []),
      ];
      return acceptedUnits.some(
        (unit) => normalizeUnit(answer) === normalizeUnit(unit),
      );
    }

    const normalizeText = (value: string) =>
      value.trim().toUpperCase().replace(/[\s\-\/–—]/g, "");
    const acronymQuestion =
      activeGame === "acronym" ? acronymRounds[roundIndex] : asciiRounds[roundIndex];
    const isPromptingWithAcronym =
      activeGame === "acronym"
        ? acronymDirection === "acronymToMeaning"
        : asciiDirection === "asciiToMeaning";
    const expectedAnswer =
      isPromptingWithAcronym
        ? acronymQuestion.meaning
        : acronymQuestion.acronym;
    return normalizeText(answer) === normalizeText(expectedAnswer);
  };

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isTransitioning || answer.trim() === "") return;

    if (!isCorrectAnswer()) {
      setMistakes((current) => current + 1);
      setFeedback("incorrect");
      setAnswer("");
      window.requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return;
    }

    setIsTransitioning(true);
    setFeedback("correct");

    window.setTimeout(() => {
      if (roundIndex === totalRounds - 1) {
        finishGame();
        return;
      }

      setRoundIndex((current) => current + 1);
      setAnswer("");
      setFeedback("idle");
      setIsTransitioning(false);
    }, 240);
  };

  const currentComplementQuestion = complementRounds[roundIndex];
  const currentHexQuestion = hexRounds[roundIndex];
  const currentAcronymQuestion = acronymRounds[roundIndex];
  const currentAsciiQuestion = asciiRounds[roundIndex];
  const currentColorQuestion = colorRounds[roundIndex];
  const currentUnitQuestion = unitRounds[roundIndex];
  const currentTextQuestion =
    activeGame === "acronym" ? currentAcronymQuestion : currentAsciiQuestion;
  const currentKoreanHint = currentTextQuestion
    ? KOREAN_HINTS[currentTextQuestion.acronym]
    : "";
  const recordKey = currentRecordKey();
  const currentRecords = recordKey ? records[recordKey] : [];
  const needsFiveBitAnswer =
    activeGame === "complement" && complementDirection === "decimalToBinary";
  const needsHexDigitAnswer = activeGame === "hex" && hexDirection === "decimalToHex";
  const needsTextAnswer = activeGame === "acronym" || activeGame === "ascii";
  const needsColorNameAnswer =
    activeGame === "color" && colorDirection === "hexToColor";
  const needsColorHexAnswer =
    activeGame === "color" && colorDirection === "colorToHex";
  const needsUnitNameAnswer =
    activeGame === "unit" && unitDirection === "powerToUnit";
  const needsUnitPowerAnswer =
    activeGame === "unit" && unitDirection === "unitToPower";
  const needsFullNameAnswer =
    (activeGame === "acronym" && acronymDirection === "acronymToMeaning") ||
    (activeGame === "ascii" && asciiDirection === "asciiToMeaning");
  const showsFullNameQuestion =
    (activeGame === "acronym" && acronymDirection === "meaningToAcronym") ||
    (activeGame === "ascii" && asciiDirection === "meaningToAscii");
  const showsColorSwatch =
    activeGame === "color" && colorDirection === "colorToHex";
  const answerIsComplete = needsFiveBitAnswer
    ? /^[01]{5}$/.test(answer)
    : needsHexDigitAnswer
      ? /^[0-9a-fA-F]$/.test(answer)
      : needsColorHexAnswer
        ? /^#?[0-9a-fA-F]{6}$/.test(answer)
      : answer.trim() !== "";

  const inputPattern = needsFiveBitAnswer
    ? "[01]{5}"
    : needsHexDigitAnswer
      ? "[0-9a-fA-F]"
      : needsColorHexAnswer
        ? "#?[0-9a-fA-F]{6}"
      : needsColorNameAnswer
        ? undefined
      : needsUnitNameAnswer
        ? "[A-Za-z \\-]*"
      : needsUnitPowerAnswer
        ? "[0-9^* ]*"
      : needsTextAnswer
        ? "[A-Za-z0-9/ \\-]*"
      : "-?[0-9,]*";

  const inputMaxLength = needsFiveBitAnswer
    ? 5
    : needsHexDigitAnswer
      ? 1
      : needsColorHexAnswer
        ? 7
      : needsColorNameAnswer
        ? 20
      : needsUnitNameAnswer
        ? 16
      : needsUnitPowerAnswer
        ? 8
      : needsTextAnswer
        ? needsFullNameAnswer ? 80 : 12
        : undefined;

  return (
    <main className="page-shell">
      <section className={`app-card ${activeGame === null ? "hub-card" : ""}`}>
        {activeGame !== null && (
          <button
            className="icon-button nav-button"
            type="button"
            onClick={returnHome}
            aria-label="게임 홈으로"
            title="게임 홈"
          >
            <span aria-hidden="true">←</span>
          </button>
        )}

        {activeGame === null && (
          <div className="hub-view">
            <button
              className="icon-button settings-button"
              type="button"
              onClick={() => setSettingsOpen((current) => !current)}
              aria-label="화면 설정"
              aria-expanded={settingsOpen}
              title="화면 설정"
            >
              <span aria-hidden="true">⚙︎</span>
            </button>

            {settingsOpen && (
              <div className="settings-panel" role="group" aria-label="화면 모드">
                <button
                  className={theme === "light" ? "active" : ""}
                  type="button"
                  onClick={() => changeTheme("light")}
                  aria-label="라이트 모드"
                  aria-pressed={theme === "light"}
                  title="라이트 모드"
                >
                  <span aria-hidden="true">☀︎</span>
                </button>
                <button
                  className={theme === "dark" ? "active" : ""}
                  type="button"
                  onClick={() => changeTheme("dark")}
                  aria-label="다크 모드"
                  aria-pressed={theme === "dark"}
                  title="다크 모드"
                >
                  <span aria-hidden="true">☾</span>
                </button>
              </div>
            )}

            <div className="hub-mark" aria-label="컴퓨터 시스템 미니게임">
              <span /><span /><span /><span />
            </div>

            <div className="game-grid">
              <button
                className="game-tile"
                type="button"
                onClick={() => openGame("powers")}
                aria-label="2의 거듭제곱 게임"
                title="2의 거듭제곱"
              >
                <span className="tile-symbol"><Power exponent={15} /></span>
                <strong className="tile-title">2의 거듭제곱</strong>
              </button>

              <button
                className="game-tile complement-tile"
                type="button"
                onClick={() => openGame("complement")}
                aria-label="2의 보수 변환 게임"
                title="2의 보수"
              >
                <span className="tile-symbol binary-symbol">10</span>
                <strong className="tile-title">2의 보수</strong>
              </button>

              <button
                className="game-tile hex-tile"
                type="button"
                onClick={() => openGame("hex")}
                aria-label="십진수와 16진수 변환 게임"
                title="16진수"
              >
                <span className="tile-symbol hex-symbol">F</span>
                <strong className="tile-title">16진수</strong>
              </button>

              <button
                className="game-tile acronym-tile"
                type="button"
                onClick={() => openGame("acronym")}
                aria-label="컴퓨터 약자 맞히기 게임"
                title="컴퓨터 약자"
              >
                <span className="tile-symbol acronym-symbol">ABC</span>
                <strong className="tile-title">컴퓨터 약자</strong>
              </button>

              <button
                className="game-tile ascii-tile"
                type="button"
                onClick={() => openGame("ascii")}
                aria-label="ASCII 제어 문자 약자 게임"
                title="ASCII 제어 문자"
              >
                <span className="tile-symbol acronym-symbol">NUL</span>
                <strong className="tile-title">ASCII 제어 문자</strong>
              </button>

              <button
                className="game-tile color-tile"
                type="button"
                onClick={() => openGame("color")}
                aria-label="RGB HEX 색상 게임"
                title="RGB 색상"
              >
                <span className="tile-symbol rgb-symbol" aria-hidden="true">
                  <i /><i /><i />
                </span>
                <strong className="tile-title">RGB 색상</strong>
              </button>

              <button
                className="game-tile unit-tile"
                type="button"
                onClick={() => openGame("unit")}
                aria-label="컴퓨터 용량 단위 게임"
                title="컴퓨터 단위"
              >
                <span className="tile-symbol unit-symbol" aria-hidden="true">
                  <i /><i /><i />
                </span>
                <strong className="tile-title">컴퓨터 단위</strong>
              </button>
            </div>
          </div>
        )}

        {activeGame !== null && gameState === "ready" && (
          <div className="ready-view">
            <div className={`setup-panel setup-${activeGame}`}>
              {activeGame === "powers" && <h1>2⁰ — 2¹⁵</h1>}

              {activeGame === "complement" && (
                <div className="direction-control" aria-label="변환 방향">
                  <span className={complementDirection === "decimalToBinary" ? "active" : ""}>
                    −10<sub>10</sub>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setComplementDirection((current) =>
                        current === "decimalToBinary" ? "binaryToDecimal" : "decimalToBinary",
                      )
                    }
                    aria-label="변환 방향 전환"
                    title="변환 방향 전환"
                  >
                    ⇄
                  </button>
                  <span className={complementDirection === "binaryToDecimal" ? "active" : ""}>
                    10<sub>2</sub>
                  </span>
                </div>
              )}

              {activeGame === "hex" && (
                <div className="direction-control hex-direction" aria-label="변환 방향">
                  <span className={hexDirection === "decimalToHex" ? "active" : ""}>
                    10<sub>10</sub>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setHexDirection((current) =>
                        current === "decimalToHex" ? "hexToDecimal" : "decimalToHex",
                      )
                    }
                    aria-label="변환 방향 전환"
                    title="변환 방향 전환"
                  >
                    ⇄
                  </button>
                  <span className={hexDirection === "hexToDecimal" ? "active" : ""}>
                    F<sub>16</sub>
                  </span>
                </div>
              )}

              {activeGame === "acronym" && (
                <>
                  <div className="direction-control acronym-direction" aria-label="변환 방향">
                    <span className={acronymDirection === "acronymToMeaning" ? "active" : ""}>
                      CPU
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAcronymDirection((current) =>
                          current === "acronymToMeaning" ? "meaningToAcronym" : "acronymToMeaning",
                        )
                      }
                      aria-label="변환 방향 전환"
                      title="변환 방향 전환"
                    >
                      ⇄
                    </button>
                    <span
                      className={`${acronymDirection === "meaningToAcronym" ? "active" : ""} acronym-full-label`}
                    >
                      Central…
                    </span>
                  </div>

                  <div className="acronym-table-wrap" role="region" aria-label="컴퓨터 약자 학습표">
                    <table className="acronym-table">
                      <caption className="sr-only">
                        게임에 등장하는 컴퓨터 약자 전체 {SORTED_ACRONYMS.length}개
                      </caption>
                      <thead className="sr-only">
                        <tr><th>약자</th><th>전체 이름</th></tr>
                      </thead>
                      <tbody>
                        {SORTED_ACRONYMS.map(({ acronym, meaning }) => (
                          <tr key={acronym}>
                            <th scope="row">{acronym}</th>
                            <td>{meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {activeGame === "ascii" && (
                <>
                  <div className="direction-control ascii-direction" aria-label="변환 방향">
                    <span className={asciiDirection === "asciiToMeaning" ? "active" : ""}>
                      NUL
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAsciiDirection((current) =>
                          current === "asciiToMeaning" ? "meaningToAscii" : "asciiToMeaning",
                        )
                      }
                      aria-label="변환 방향 전환"
                      title="변환 방향 전환"
                    >
                      ⇄
                    </button>
                    <span
                      className={`${asciiDirection === "meaningToAscii" ? "active" : ""} acronym-full-label`}
                    >
                      Null
                    </span>
                  </div>

                  <div className="acronym-table-wrap" role="region" aria-label="ASCII 제어 문자 학습표">
                    <table className="acronym-table">
                      <thead className="sr-only">
                        <tr><th>약자</th><th>전체 이름</th></tr>
                      </thead>
                      <tbody>
                        {ASCII_CONTROLS.map(({ acronym, meaning }) => (
                          <tr key={acronym}>
                            <th scope="row">{acronym}</th>
                            <td>{meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {activeGame === "color" && (
                <>
                  <div className="direction-control color-direction" aria-label="변환 방향">
                    <span className={colorDirection === "hexToColor" ? "active" : ""}>
                      #RGB
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setColorDirection((current) =>
                          current === "hexToColor" ? "colorToHex" : "hexToColor",
                        )
                      }
                      aria-label="변환 방향 전환"
                      title="변환 방향 전환"
                    >
                      ⇄
                    </button>
                    <span className={colorDirection === "colorToHex" ? "active" : ""}>
                      <i className="color-control-dot" aria-hidden="true" />
                      색
                    </span>
                  </div>

                  <div className="acronym-table-wrap color-table-wrap" role="region" aria-label="RGB 색상 학습표">
                    <table className="acronym-table color-table">
                      <thead className="sr-only">
                        <tr><th>색상</th><th>HEX 코드와 이름</th></tr>
                      </thead>
                      <tbody>
                        {RGB_COLORS.map(({ hex, name, english }) => (
                          <tr key={hex}>
                            <th scope="row">
                              <span
                                className="color-table-swatch"
                                style={{ backgroundColor: hex }}
                                aria-hidden="true"
                              />
                            </th>
                            <td>
                              <strong>{hex}</strong>
                              <span>{name} · {english}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {activeGame === "unit" && (
                <>
                  <div className="direction-control unit-direction" aria-label="변환 방향">
                    <span className={unitDirection === "powerToUnit" ? "active" : ""}>
                      2ⁿ
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setUnitDirection((current) =>
                          current === "powerToUnit" ? "unitToPower" : "powerToUnit",
                        )
                      }
                      aria-label="변환 방향 전환"
                      title="변환 방향 전환"
                    >
                      ⇄
                    </button>
                    <span className={unitDirection === "unitToPower" ? "active" : ""}>
                      KiB
                    </span>
                  </div>

                  <div className="acronym-table-wrap unit-table-wrap" role="region" aria-label="컴퓨터 용량 단위 학습표">
                    <table className="acronym-table unit-table">
                      <caption>word는 32-bit 기준 · KB 표기도 정답</caption>
                      <thead className="sr-only">
                        <tr><th>단위</th><th>2의 거듭제곱과 바이트 수</th></tr>
                      </thead>
                      <tbody>
                        {UNIT_QUESTIONS.map((unit) => (
                          <tr key={unit.binarySymbol}>
                            <th scope="row">
                              {unit.binarySymbol}
                              {unit.commonSymbol && <small>{unit.commonSymbol}</small>}
                            </th>
                            <td>
                              <strong>
                                <Power exponent={unit.exponent} /> {unit.baseUnit ?? "B"}
                              </strong>
                              <span>
                                {unit.value} {unit.baseUnit === "bit" ? "bits" : "B"} · {unit.approx}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <button
                className="icon-button start-button"
                type="button"
                onClick={startGame}
                aria-label="연습 시작"
                title="연습 시작"
              >
                <span className="play-icon" aria-hidden="true" />
              </button>

              {activeGame === "powers" && (
                <details className="study-sheet">
                  <summary aria-label="암기표 보기" title="암기표 보기">
                    <span aria-hidden="true">▦</span>
                  </summary>
                  <div className="power-grid">
                    {POWERS.map(({ exponent, value }) => (
                      <div className="power-pair" key={exponent}>
                        <Power exponent={exponent} />
                        <span>{value.toLocaleString("ko-KR")}</span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>

            <TopRecords records={currentRecords} />
          </div>
        )}

        {activeGame !== null && gameState === "playing" && (
          <div className="play-view">
            <div className="status-panel">
              <div className="play-meta">
                <strong aria-label={`${roundIndex + 1}번째 문제, 전체 ${totalRounds}문제`}>
                  {roundIndex + 1}<span>/</span>{totalRounds}
                </strong>
                {activeGame === "complement" && <span className="bit-badge">5 bit</span>}
                {activeGame === "hex" && <span className="bit-badge hex-badge">HEX</span>}
                {(activeGame === "powers" || activeGame === "acronym" || activeGame === "ascii" || activeGame === "color" || activeGame === "unit") && <span aria-hidden="true" />}
                <strong className="timer" aria-label={`걸린 시간 ${formatTime(elapsedTime)}`}>
                  <span aria-hidden="true">◷</span>
                  {formatTime(elapsedTime)}
                </strong>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-label="문제 진행률"
                aria-valuemin={1}
                aria-valuemax={totalRounds}
                aria-valuenow={roundIndex + 1}
              >
                <span style={{ width: `${((roundIndex + 1) / totalRounds) * 100}%` }} />
              </div>
            </div>

            <div className="challenge-panel">
              {needsTextAnswer && (
                <button
                  className={`hint-switch ${showHint ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    setShowHint((current) => !current);
                    window.requestAnimationFrame(() =>
                      inputRef.current?.focus({ preventScroll: true }),
                    );
                  }}
                  aria-label={showHint ? "한국어 힌트 끄기" : "한국어 힌트 켜기"}
                  aria-pressed={showHint}
                  title={showHint ? "한국어 힌트 끄기" : "한국어 힌트 켜기"}
                >
                  <span aria-hidden="true" />
                </button>
              )}

              <div
                className={`equation ${activeGame === "complement" ? "complement-equation" : ""} ${activeGame === "hex" ? "hex-equation" : ""} ${showsFullNameQuestion ? "acronym-equation" : ""} ${needsFullNameAnswer ? "acronym-short-equation" : ""} ${activeGame === "color" ? "color-equation" : ""} ${activeGame === "unit" ? "unit-equation" : ""}`}
              >
                {activeGame === "powers" && <Power exponent={powerRounds[roundIndex]} />}
                {activeGame === "complement" && currentComplementQuestion && (
                  complementDirection === "decimalToBinary" ? (
                    <span>{currentComplementQuestion.decimal}</span>
                  ) : (
                    <span className="binary-question">
                      {currentComplementQuestion.binary}<sub>2</sub>
                    </span>
                  )
                )}
                {activeGame === "hex" && currentHexQuestion && (
                  hexDirection === "decimalToHex" ? (
                    <span>{currentHexQuestion}</span>
                  ) : (
                    <span className="hex-question">
                      {currentHexQuestion.toString(16).toUpperCase()}<sub>16</sub>
                    </span>
                  )
                )}
                {activeGame === "acronym" && currentAcronymQuestion && (
                  <span>
                    {acronymDirection === "acronymToMeaning"
                      ? currentAcronymQuestion.acronym
                      : currentAcronymQuestion.meaning}
                  </span>
                )}
                {activeGame === "ascii" && currentAsciiQuestion && (
                  <span>
                    {asciiDirection === "asciiToMeaning"
                      ? currentAsciiQuestion.acronym
                      : currentAsciiQuestion.meaning}
                  </span>
                )}
                {activeGame === "color" && currentColorQuestion && (
                  showsColorSwatch ? (
                    <span className="color-question">
                      <i
                        style={{ backgroundColor: currentColorQuestion.hex }}
                        aria-hidden="true"
                      />
                      <small>{currentColorQuestion.name}</small>
                    </span>
                  ) : (
                    <span className="color-code-question">{currentColorQuestion.hex}</span>
                  )
                )}
                {activeGame === "unit" && currentUnitQuestion && (
                  unitDirection === "powerToUnit" ? (
                    <span className="unit-power-question">
                      <Power exponent={currentUnitQuestion.exponent} />
                      <small>{currentUnitQuestion.baseUnit ?? "B"}</small>
                    </span>
                  ) : (
                    <span
                      className={`unit-name-question ${currentUnitQuestion.binarySymbol.includes(" ") ? "long-unit-name" : ""}`}
                    >
                      {currentUnitQuestion.binarySymbol}
                      {currentUnitQuestion.commonSymbol && (
                        <small>{currentUnitQuestion.commonSymbol}</small>
                      )}
                    </span>
                  )
                )}
                {needsTextAnswer ? (
                  <span className="equals-cluster">
                    <span className="equals" aria-hidden="true">=</span>
                    <span
                      className={`question-hint ${showHint ? "visible" : ""}`}
                      aria-hidden={!showHint}
                    >
                      {showHint ? currentKoreanHint : ""}
                    </span>
                  </span>
                ) : (
                  <span className="equals" aria-hidden="true">=</span>
                )}
              </div>

              <form
                onSubmit={submitAnswer}
                className={`answer-form ${needsFullNameAnswer ? "long-answer-form" : ""}`}
              >
                <label className="sr-only" htmlFor="answer">정답</label>
                <input
                  ref={inputRef}
                  id="answer"
                  data-testid="answer-input"
                  type="text"
                  inputMode={
                    needsTextAnswer || needsColorNameAnswer || needsColorHexAnswer || needsUnitNameAnswer || needsUnitPowerAnswer || needsHexDigitAnswer ||
                    (activeGame === "complement" && complementDirection === "binaryToDecimal")
                      ? "text"
                      : "numeric"
                  }
                  autoComplete="off"
                  autoCapitalize={
                    needsFullNameAnswer
                      ? "words"
                      : needsHexDigitAnswer || needsColorHexAnswer || needsTextAnswer
                        ? "characters"
                        : needsUnitNameAnswer
                          ? "characters"
                        : needsColorNameAnswer
                          ? "words"
                        : "off"
                  }
                  pattern={inputPattern}
                  placeholder={needsUnitPowerAnswer ? "n" : undefined}
                  minLength={needsFiveBitAnswer ? 5 : undefined}
                  maxLength={inputMaxLength}
                  value={answer}
                  onChange={(event) => {
                    const nextValue = needsHexDigitAnswer || needsColorHexAnswer
                      ? event.target.value.toUpperCase()
                      : event.target.value;
                    setAnswer(nextValue);
                    if (feedback !== "idle") setFeedback("idle");
                  }}
                  disabled={isTransitioning}
                  autoFocus
                />
                <button
                  className="icon-button submit-button"
                  type="submit"
                  disabled={!answerIsComplete || isTransitioning}
                  aria-label="정답 확인"
                  title="정답 확인"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </form>

              <div className={`feedback ${feedback}`} role="status" aria-live="polite">
                {feedback === "correct" && (
                  <><span aria-hidden="true">✓</span><span className="sr-only">정답입니다.</span></>
                )}
                {feedback === "incorrect" && (
                  <><span aria-hidden="true">↻</span><span className="sr-only">다시 입력하세요.</span></>
                )}
              </div>
            </div>
          </div>
        )}

        {activeGame !== null && gameState === "finished" && (
          <div className={`result-view reward-rank-${resultRank ?? "complete"} ${isNewRecord ? "new-record" : ""}`}>
            <CompletionReward rank={resultRank} />

            <div className="result-mark" aria-hidden="true">
              {resultRank === 1 ? "🏆" : resultRank === 2 ? "🥈" : resultRank === 3 ? "🥉" : "👍"}
            </div>
            <span className="sr-only">
              {resultRank ? `${resultRank}위 기록입니다.` : "연습을 완료했습니다."}
            </span>
            <div className="final-time">
              {isNewRecord && <span className="record-star" aria-label="새 최고 기록">★</span>}
              <strong>{formatTime(elapsedTime)}</strong>
            </div>
            {mistakes > 0 && (
              <div className="compact-stat" aria-label={`다시 생각한 횟수 ${mistakes}회`}>
                <span aria-hidden="true">↻</span>
                <strong>{mistakes}</strong>
              </div>
            )}

            <TopRecords records={currentRecords} />

            <div className="result-actions">
              <button
                className="icon-button primary-icon-button"
                type="button"
                onClick={startGame}
                aria-label="다시 연습"
                title="다시 연습"
              >
                <span aria-hidden="true">↻</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
