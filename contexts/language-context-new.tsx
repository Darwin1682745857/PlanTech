"use client";

import { useState, useEffect } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Language = "en" | "km" | "zh" | "ja" | "ko" | "fr";

interface LanguageInfo {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

const languages: LanguageInfo[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧" },
  { code: "km", name: "Khmer", nativeName: "ភាសាខ្មែរ", flag: "🇰🇭" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷" },
];

// Translations for common UI elements
const translations: Record<Language, Record<string, string>> = {
  en: {
    home: "Home",
    destinations: "Destinations",
    tours: "Tours",
    experiences: "Experiences",
    contact: "Contact",
    bookNow: "Book Now",
    learnMore: "Learn More",
    searchPlaceholder: "Search destinations...",
    loading: "Loading...",
    viewAll: "View All",
    from: "From",
    perPerson: "per person",
    duration: "Duration",
    rating: "Rating",
    reviews: "reviews",
    included: "What's Included",
    highlights: "Highlights",
    itinerary: "Itinerary",
    cancellation: "Cancellation Policy",
    groupSize: "Group Size",
    language: "Language",
  },
  km: {
    home: "ទំព័រដើម",
    destinations: "គោលដៅ",
    tours: "ដំណើរកម្សាន្ត",
    experiences: "បទពិសោធន៍",
    contact: "ទំនាក់ទំនង",
    bookNow: "កក់ឥឡូវ",
    learnMore: "ស្វែងយល់បន្ថែម",
    searchPlaceholder: "ស្វែងរកគោលដៅ...",
    loading: "កំពុងផ្ទុក...",
    viewAll: "មើលទាំងអស់",
    from: "ចាប់ពី",
    perPerson: "ក្នុងមនុស្សម្នាក់",
    duration: "រយៈពេល",
    rating: "ការវាយតម្លៃ",
    reviews: "ការពិនិត្យ",
    included: "អ្វីដែលរួមបញ្ចូល",
    highlights: "ចំណុចសំខាន់ៗ",
    itinerary: "កាលវិភាគ",
    cancellation: "គោលការណ៍ដកប្រាក់វិញ",
    groupSize: "ទំហំក្រុម",
    language: "ភាសា",
  },
  zh: {
    home: "首页",
    destinations: "目的地",
    tours: "旅游",
    experiences: "体验",
    contact: "联系我们",
    bookNow: "立即预订",
    learnMore: "了解更多",
    searchPlaceholder: "搜索目的地...",
    loading: "加载中...",
    viewAll: "查看全部",
    from: "起价",
    perPerson: "每人",
    duration: "时长",
    rating: "评分",
    reviews: "评论",
    included: "包含内容",
    highlights: "亮点",
    itinerary: "行程",
    cancellation: "取消政策",
    groupSize: "团队规模",
    language: "语言",
  },
  ja: {
    home: "ホーム",
    destinations: "目的地",
    tours: "ツアー",
    experiences: "体験",
    contact: "お問い合わせ",
    bookNow: "今すぐ予約",
    learnMore: "詳細を見る",
    searchPlaceholder: "目的地を検索...",
    loading: "読み込み中...",
    viewAll: "すべて見る",
    from: "から",
    perPerson: "1人あたり",
    duration: "所要時間",
    rating: "評価",
    reviews: "レビュー",
    included: "含まれるもの",
    highlights: "ハイライト",
    itinerary: "旅程",
    cancellation: "キャンセルポリシー",
    groupSize: "グループサイズ",
    language: "言語",
  },
  ko: {
    home: "홈",
    destinations: "목적지",
    tours: "투어",
    experiences: "경험",
    contact: "문의",
    bookNow: "지금 예약",
    learnMore: "더 알아보기",
    searchPlaceholder: "목적지 검색...",
    loading: "로딩 중...",
    viewAll: "전체 보기",
    from: "시작가",
    perPerson: "1인당",
    duration: "소요 시간",
    rating: "평점",
    reviews: "리뷰",
    included: "포함 사항",
    highlights: "하이라이트",
    itinerary: "일정",
    cancellation: "취소 정책",
    groupSize: "그룹 규모",
    language: "언어",
  },
  fr: {
    home: "Accueil",
    destinations: "Destinations",
    tours: "Circuits",
    experiences: "Expériences",
    contact: "Contact",
    bookNow: "Réserver",
    learnMore: "En savoir plus",
    searchPlaceholder: "Rechercher des destinations...",
    loading: "Chargement...",
    viewAll: "Voir tout",
    from: "À partir de",
    perPerson: "par personne",
    duration: "Durée",
    rating: "Note",
    reviews: "avis",
    included: "Inclus",
    highlights: "Points forts",
    itinerary: "Itinéraire",
    cancellation: "Politique d'annulation",
    groupSize: "Taille du groupe",
    language: "Langue",
  },
};

// Context and hooks
import { createContext, useContext, ReactNode } from "react";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  languages: LanguageInfo[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("preferred_language") as Language;
      if (saved && languages.some((l) => l.code === saved)) {
        setLanguageState(saved);
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("preferred_language", lang);
    }
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languages }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

// Language Selector Component
export function LanguageSelector({ variant = "default" }: { variant?: "default" | "compact" }) {
  const { language, setLanguage, languages } = useLanguage();
  const currentLang = languages.find((l) => l.code === language);

  if (variant === "compact") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1">
            <span className="text-lg">{currentLang?.flag}</span>
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              className="flex items-center gap-2"
            >
              <span className="text-lg">{lang.flag}</span>
              <span>{lang.nativeName}</span>
              {language === lang.code && <Check className="w-4 h-4 ml-auto text-green-500" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Globe className="w-4 h-4" />
          <span className="text-lg">{currentLang?.flag}</span>
          <span>{currentLang?.name}</span>
          <ChevronDown className="w-4 h-4 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className="flex items-center gap-3 py-2"
          >
            <span className="text-xl">{lang.flag}</span>
            <div className="flex-1">
              <div className="font-medium">{lang.name}</div>
              <div className="text-xs text-gray-500">{lang.nativeName}</div>
            </div>
            {language === lang.code && <Check className="w-4 h-4 text-green-500" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
