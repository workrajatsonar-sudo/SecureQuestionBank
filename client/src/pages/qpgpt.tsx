import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { QuestionPaper, Class, Subject, Medium, Chapter } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TypingMessage } from "@/components/typing-message";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Send, Download, FileText, Globe, Upload, Sparkles, RotateCcw } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  papers?: QuestionPaperWithDetails[];
}

interface QuestionPaperWithDetails extends QuestionPaper {
  class: Class | null;
  subject: Subject | null;
  medium: Medium | null;
  chapter: Chapter | null;
}

type ConversationStep = "language" | "greeting" | "medium" | "class" | "subject" | "type" | "results";
type Language = "english" | "hindi" | "gujarati";

// Helper function for time-based greetings
const getTimeBasedGreeting = (language: Language): string => {
  const hour = new Date().getHours();
  const timeGreetings = {
    english: {
      morning: "Good morning! 🌅\n\nI'm QPGPT 🤖 - your intelligent question paper assistant. Let's start the day by finding perfect papers!\n\nWhat's your preferred language?",
      afternoon: "Good afternoon! ☀️\n\nI'm QPGPT 🤖 - your intelligent question paper assistant. Let's find the right papers for your studies!\n\nWhat's your preferred language?",
      evening: "Good evening! 🌙\n\nI'm QPGPT 🤖 - your intelligent question paper assistant. Let's make your study session productive!\n\nWhat's your preferred language?",
    },
    hindi: {
      morning: "सुप्रभात! 🌅\n\nमैं QPGPT 🤖 हूँ - आपका बुद्धिमान प्रश्न पत्र सहायक। दिन शुरू करें सही पत्र खोजकर!\n\nआपकी पसंदीदा भाषा क्या है?",
      afternoon: "शुभ अपराह्न! ☀️\n\nमैं QPGPT 🤖 हूँ - आपका बुद्धिमान प्रश्न पत्र सहायक। आइए आपकी पढ़ाई के लिए सही पत्र खोजें!\n\nआपकी पसंदीदा भाषा क्या है?",
      evening: "शुभ संध्या! 🌙\n\nमैं QPGPT 🤖 हूँ - आपका बुद्धिमान प्रश्न पत्र सहायक। अपने अध्ययन को उत्पादक बनाएं!\n\nआपकी पसंदीदा भाषा क्या है?",
    },
    gujarati: {
      morning: "સુપ્રભાત! 🌅\n\nહું QPGPT 🤖 છું - તમારો બુદ્ધિશાળી પ્રશ્નપત્ર સહાયક. દિવસ શરૂ કરો સાચા પત્રો શોધીને!\n\nતમારી પસંદની ભાષા કઈ છે?",
      afternoon: "શુભ અપરાહ્ન! ☀️\n\nહું QPGPT 🤖 છું - તમારો બુદ્ધિશાળી પ્રશ્નપત્ર સહાયક. ચાલો તમારા અભ્યાસ માટે સાચા પત્રો શોધીએ!\n\nતમારી પસંદની ભાષા કઈ છે?",
      evening: "શુભ સંધ્યા! 🌙\n\nહું QPGPT 🤖 છું - તમારો બુદ્ધિશાળી પ્રશ્નપત્ર સહાયક. તમારા અધ્યયનને ઉત્પાદક બનાવો!\n\nતમારી પસંદની ભાષા કઈ છે?",
    },
  };

  let period = "afternoon";
  if (hour >= 5 && hour < 12) {
    period = "morning";
  } else if (hour >= 17 || hour < 5) {
    period = "evening";
  }

  return timeGreetings[language][period as "morning" | "afternoon" | "evening"];
};

const translations: Record<Language, Record<string, string>> = {
  english: {
    greeting: "Hi! I'm QPGPT 🤖\n\nI can help you find question papers quickly! Let's start with a few questions.\n\nWhat's your preferred language?",
    thinking: "💭 Let me think about that...",
    analyzing: "🔍 Analyzing your preferences...",
    processing: "⚡ Processing your request...",
    selectLanguage: "Select a language:",
    selectMedium: "What medium do you want?",
    selectClass: "Which class/standard are you in?",
    selectSubject: "Which subject do you need?",
    selectType: "What exam type are you looking for?",
    searching: "Searching for papers...",
    found: "Found papers!",
    noResults: "Sorry! No papers found with those filters.",
    createPaper: "Create a Paper",
    generatePaper: "Generate a Paper",
    retrySearch: "Retry Search",
    upload: "Upload",
    generate: "Generate",
    retry: "Retry",
    tryAgain: "Try Again",
    startOver: "Start Over",
    download: "Download",
  },
  hindi: {
    greeting: "नमस्ते! मैं QPGPT 🤖 हूँ\n\nमैं आपको प्रश्न पत्र तेजी से खोजने में मदद कर सकता हूँ! आइए कुछ सवालों से शुरू करते हैं।\n\nआपकी पसंदीदा भाषा क्या है?",
    thinking: "💭 मुझे सोचने दीजिए...",
    analyzing: "🔍 आपकी पसंद का विश्लेषण कर रहे हैं...",
    processing: "⚡ आपके अनुरोध को संसाधित कर रहे हैं...",
    selectLanguage: "भाषा चुनें:",
    selectMedium: "आप कौन सा माध्यम चाहते हैं?",
    selectClass: "आप किस कक्षा में हैं?",
    selectSubject: "आपको कौन सा विषय चाहिए?",
    selectType: "आप किस प्रकार की परीक्षा को ढूंढ रहे हैं?",
    searching: "पत्र खोज रहे हैं...",
    found: "पत्र मिल गए!",
    noResults: "माफ कीजिए! उन फिल्टर के साथ कोई पत्र नहीं मिला।",
    createPaper: "एक पत्र बनाएं",
    generatePaper: "पत्र उत्पन्न करें",
    retrySearch: "खोज दोबारा करें",
    upload: "अपलोड करें",
    generate: "उत्पन्न करें",
    retry: "दोबारा प्रयास करें",
    tryAgain: "फिर से कोशिश करें",
    startOver: "शुरू करें",
    download: "डाउनलोड करें",
  },
  gujarati: {
    greeting: "નમસ્તે! હું QPGPT 🤖 છું\n\nમैં તમને પ્રશ્નપત્ર ઝડપથી શોધવામાં મદદ કરી શકું છું! ચાલો કેટલાક પ્રશ્નોથી શરૂ કરીએ।\n\nતમારી પસંદની ભાષા કઈ છે?",
    selectLanguage: "ભાષા પસંદ કરો:",
    selectMedium: "તમે કયો માધ્યમ ચાહો છો?",
    selectClass: "તમે કઈ ક્લાસમાં છો?",
    selectSubject: "તમને કયો વિષય જોઈએ છે?",
    selectType: "તમે કયા પ્રકારનું પરીક્ષણ પત્ર શોધી રહ્યા છો?",
    searching: "પત્રો શોધી રહ્યા છીએ...",
    found: "પત્રો મળી ગયા!",
    noResults: "માફ કરજો! તે ફિલ્ટર્સ સાથે કોઈ પત્ર નથી મળ્યો।",
    createPaper: "એક પત્ર બનાવો",
    generatePaper: "પત્ર બનાવો",
    retrySearch: "શોધ ફરી કરો",
    upload: "અપલોડ કરો",
    generate: "બનાવો",
    retry: "ફરી કોશિશ કરો",
    tryAgain: "ફરી પ્રયાસ કરો",
    startOver: "શરૂ કરો",
    download: "ડાઉનલોડ કરો",
  },
};

const examTypes = {
  english: ["Practice", "Final", "Mid-term", "Quiz", "Unit Test", "Board Paper", "Model Paper", "Worksheet"],
  hindi: ["प्रैक्टिस", "अंतिम", "मध्य अवधि", "प्रश्नोत्तरी", "यूनिट टेस्ट", "बोर्ड पेपर", "मॉडल पेपर", "वर्कशीट"],
  gujarati: ["અભ્યાસ", "અંતિમ", "મધ્યવર્તી", "ક્વિઝ", "યુનિટ ટેસ્ટ", "બોર્ડ પેપર", "મોડલ પેપર", "વર્કશીટ"],
};

const examTypeMap: Record<string, string> = {
  "प्रैक्टिस": "Practice",
  "अंतिम": "Final",
  "मध्य अवधि": "Mid-term",
  "प्रश्नोत्तरी": "Quiz",
  "यूनिट टेस्ट": "Unit Test",
  "बोर्ड पेपर": "Board Paper",
  "मॉडल पेपर": "Model Paper",
  "वर्कशीट": "Worksheet",
  "અભ્યાસ": "Practice",
  "અંતિમ": "Final",
  "મધ્યવર્તી": "Mid-term",
  "ક્વિઝ": "Quiz",
  "યુનિટ ટેસ્ટ": "Unit Test",
  "બોર્ડ પેપર": "Board Paper",
  "મોડલ પેપર": "Model Paper",
  "વર્કશીટ": "Worksheet",
};

// Helper function to find matching option from typed input
const findMatchingOption = (input: string, options: Array<{ id: string; name: string } | string>): { value: string; label: string } | null => {
  if (!input.trim()) return null;
  const searchText = input.toLowerCase().trim();
  
  for (const option of options) {
    const optionName = typeof option === "string" ? option : option.name;
    const optionId = typeof option === "string" ? option : option.id;
    
    // Exact match (case-insensitive)
    if (optionName.toLowerCase() === searchText) {
      return { value: optionId, label: optionName };
    }
    
    // Partial match
    if (optionName.toLowerCase().includes(searchText)) {
      return { value: optionId, label: optionName };
    }
  }
  return null;
};

export default function QPGPT() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [currentStep, setCurrentStep] = useState<ConversationStep>("language");
  const [language, setLanguage] = useState<Language>("english");
  const [selectedFilters, setSelectedFilters] = useState({
    medium: "",
    class: "",
    subject: "",
    type: "",
  });

  // Mock data for demo when database is unavailable
  const mockMediums: Medium[] = [
    { id: "english", name: "English" },
    { id: "hindi", name: "हिंदी" },
    { id: "gujarati", name: "ગુજરાતી" },
  ];

  const mockClasses: Class[] = [
    { id: "10", name: "Class 10" },
    { id: "11", name: "Class 11" },
    { id: "12", name: "Class 12" },
  ];

  const mockSubjects: Subject[] = [
    { id: "maths", name: "Mathematics" },
    { id: "science", name: "Science" },
    { id: "english", name: "English" },
    { id: "history", name: "History" },
    { id: "geography", name: "Geography" },
  ];

  const { data: mediumsData } = useQuery<Medium[]>({
    queryKey: ["/api/categories/mediums"],
    enabled: isAuthenticated,
  });

  const { data: classesData } = useQuery<Class[]>({
    queryKey: ["/api/categories/classes"],
    enabled: isAuthenticated,
  });

  const { data: subjectsData } = useQuery<Subject[]>({
    queryKey: ["/api/categories/subjects"],
    enabled: isAuthenticated,
  });

  // Use real data if available, fallback to mock data
  const mediums = mediumsData && mediumsData.length > 0 ? mediumsData : mockMediums;
  const classes = classesData && classesData.length > 0 ? classesData : mockClasses;
  const subjects = subjectsData && subjectsData.length > 0 ? subjectsData : mockSubjects;

  const { data: searchResults } = useQuery<QuestionPaperWithDetails[]>({
    queryKey: [
      "/api/questions",
      {
        search: "",
        classId: selectedFilters.class || "all",
        subjectId: selectedFilters.subject || "all",
        mediumId: selectedFilters.medium || "all",
        chapterId: "all",
        year: "all",
        type: selectedFilters.type || "all",
        sortBy: "newest",
      },
    ],
    enabled:
      isAuthenticated &&
      currentStep === "results" &&
      !!selectedFilters.medium &&
      !!selectedFilters.class &&
      !!selectedFilters.subject &&
      !!selectedFilters.type,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize with time-based greeting
  useEffect(() => {
    if (messages.length === 0 && currentStep === "language") {
      const greetingMessage: Message = {
        id: "greeting",
        role: "assistant",
        content: getTimeBasedGreeting("english"),
      };
      setMessages([greetingMessage]);
    }
  }, []);

  const t = translations[language];

  const handleLanguageSelect = (lang: Language) => {
    const langLabel = { english: "English", hindi: "हिंदी (Hindi)", gujarati: "ગુજરાતી (Gujarati)" }[lang];
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: langLabel,
    };
    setMessages((prev) => [...prev, userMessage]);
    setLanguage(lang);

    const assistantMessage: Message = {
      id: Date.now().toString() + "a",
      role: "assistant",
      content: `${t.selectMedium}`,
    };
    setMessages((prev) => [...prev, assistantMessage]);
    setCurrentStep("medium");
  };

  const handleQuickSelect = (category: string, value: string, label: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: label,
    };
    setMessages((prev) => [...prev, userMessage]);

    // Add "thinking" message for cognitive effect
    const thinkingMessage: Message = {
      id: Date.now().toString() + "t",
      role: "assistant",
      content: t.processing || "⚡ Processing...",
    };
    setMessages((prev) => [...prev, thinkingMessage]);

    let nextStep: ConversationStep = currentStep;
    let assistantResponse = "";
    const updatedFilters = { ...selectedFilters };

    if (category === "medium") {
      updatedFilters.medium = value;
      assistantResponse = t.selectClass;
      nextStep = "class";
    } else if (category === "class") {
      updatedFilters.class = value;
      assistantResponse = t.selectSubject;
      nextStep = "subject";
    } else if (category === "subject") {
      updatedFilters.subject = value;
      assistantResponse = t.selectType;
      nextStep = "type";
    } else if (category === "type") {
      updatedFilters.type = value;
      assistantResponse = t.searching;
      nextStep = "results";
    }

    setSelectedFilters(updatedFilters);
    setCurrentStep(nextStep);

    const assistantMessage: Message = {
      id: Date.now().toString() + "a",
      role: "assistant",
      content: assistantResponse,
    };
    setMessages((prev) => [...prev, assistantMessage]);
  };

  const handleDownload = async (paperId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/questions/${paperId}/download`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: language === "english" ? "Download started" : language === "hindi" ? "डाउनलोड शुरू" : "ડાઉનલોડ શરૂ થયો",
        description: language === "english" ? `${fileName} is downloading...` : language === "hindi" ? `${fileName} डाउनलोड हो रहा है...` : `${fileName} ડાઉનલોડ થઈ રહ્યું છે...`,
      });
    } catch (error) {
      toast({
        title: language === "english" ? "Download failed" : language === "hindi" ? "डाउनलोड विफल" : "ડાઉનલોડ નિષ્ફળ",
        description: language === "english" ? "Could not download the file. Please try again." : language === "hindi" ? "फाइल डाउनलोड नहीं कर सकी। कृपया फिर से कोशिश करें।" : "ફાઇલ ડાઉનલોડ કરી શકી નહીં. કૃપया ફરી પ્રયાસ કરો.",
        variant: "destructive",
      });
    }
  };

  const handleTextSubmit = (inputText: string) => {
    const trimmedInput = inputText.trim();
    if (!trimmedInput) return;

    let matchedValue = "";
    let matchedLabel = "";
    let nextStep: ConversationStep | null = null;
    let category = "";

    // Try to match input based on current step
    if (currentStep === "medium" && mediums) {
      const match = findMatchingOption(trimmedInput, mediums);
      if (match) {
        matchedValue = match.value;
        matchedLabel = match.label;
        category = "medium";
        nextStep = "class";
      }
    } else if (currentStep === "class" && classes) {
      const match = findMatchingOption(trimmedInput, classes);
      if (match) {
        matchedValue = match.value;
        matchedLabel = match.label;
        category = "class";
        nextStep = "subject";
      }
    } else if (currentStep === "subject" && subjects) {
      const match = findMatchingOption(trimmedInput, subjects);
      if (match) {
        matchedValue = match.value;
        matchedLabel = match.label;
        category = "subject";
        nextStep = "type";
      }
    } else if (currentStep === "type") {
      const types = examTypes[language];
      const match = findMatchingOption(trimmedInput, types);
      if (match) {
        matchedValue = examTypeMap[match.label] || match.label;
        matchedLabel = match.label;
        category = "type";
        nextStep = "results";
      }
    }

    if (nextStep && category) {
      handleQuickSelect(category, matchedValue, matchedLabel);
    } else {
      toast({
        title: language === "english" ? "Option not found" : language === "hindi" ? "विकल्प नहीं मिला" : "વિકલ્પ નથી મળ્યો",
        description: language === "english" ? "Please select from the options above or try a different name." : language === "hindi" ? "कृपया ऊपर दिए गए विकल्पों से चुनें या एक अलग नाम आजमाएं।" : "કૃપया ઉપર આપેલા વિકલ્પોમાંથી પસંદ કરો અથવા અલગ નામ સાથે પ્રયાસ કરો.",
        variant: "destructive",
      });
    }
    setInputValue("");
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentStep("language");
    setSelectedFilters({ medium: "", class: "", subject: "", type: "" });
    const greetingMessage: Message = {
      id: "greeting-new",
      role: "assistant",
      content: getTimeBasedGreeting(language),
    };
    setMessages([greetingMessage]);
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-background via-background to-muted/10">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-fadeInUp`}>
            <div
              className={`max-w-md lg:max-w-2xl rounded-lg p-4 transition-smooth ${
                message.role === "user"
                  ? "bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-br-none shadow-md"
                  : "bg-card text-foreground rounded-bl-none border border-border/50 shadow-sm"
              }`}
            >
              {message.role === "assistant" && index === messages.length - 1 && currentStep !== "language" ? (
                <TypingMessage text={message.content} speed={20} />
              ) : (
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              )}
            </div>
          </div>
        ))}

        {/* Language Selection */}
        {currentStep === "language" && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleLanguageSelect("english")}
                data-testid="button-select-language-english"
              >
                <Globe className="w-4 h-4 mr-2" />
                English
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleLanguageSelect("hindi")}
                data-testid="button-select-language-hindi"
              >
                <Globe className="w-4 h-4 mr-2" />
                हिंदी (Hindi)
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleLanguageSelect("gujarati")}
                data-testid="button-select-language-gujarati"
              >
                <Globe className="w-4 h-4 mr-2" />
                ગુજરાતી (Gujarati)
              </Button>
            </div>
          </div>
        )}

        {/* Quick selection buttons */}
        {currentStep === "medium" && mediums && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full space-y-2">
              {mediums.map((m) => (
                <Button
                  key={m.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleQuickSelect("medium", m.id, m.name)}
                  data-testid={`button-select-medium-${m.id}`}
                >
                  {m.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {currentStep === "class" && classes && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full space-y-2">
              {classes.map((c) => (
                <Button
                  key={c.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleQuickSelect("class", c.id, c.name)}
                  data-testid={`button-select-class-${c.id}`}
                >
                  {c.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {currentStep === "subject" && subjects && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full space-y-2">
              {subjects.map((s) => (
                <Button
                  key={s.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleQuickSelect("subject", s.id, s.name)}
                  data-testid={`button-select-subject-${s.id}`}
                >
                  {s.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {currentStep === "type" && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full space-y-2">
              {examTypes[language].map((t) => {
                const englishType = examTypeMap[t] || t;
                return (
                  <Button
                    key={t}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleQuickSelect("type", englishType, t)}
                    data-testid={`button-select-type-${t.toLowerCase()}`}
                  >
                    {t}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search results */}
        {currentStep === "results" && searchResults && searchResults.length > 0 && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full">
              <div className="bg-muted text-foreground rounded-lg border p-4 rounded-bl-none">
                <p className="text-sm font-medium mb-3">{t.found} ({searchResults.length})</p>
              </div>
              <div className="space-y-2 mt-3">
                {searchResults.map((paper) => (
                  <Card key={paper.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" title={paper.title}>
                            {paper.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{paper.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {paper.year && (
                              <Badge variant="secondary" className="text-xs">
                                {paper.year}
                              </Badge>
                            )}
                            {paper.type && (
                              <Badge variant="secondary" className="text-xs">
                                {paper.type}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleDownload(paper.id, paper.fileName)}
                          data-testid={`button-download-paper-${paper.id}`}
                          className="flex-shrink-0"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="space-y-2 mt-4">
                <Button
                  className="w-full justify-start h-auto py-3"
                  onClick={() => navigate("/generator")}
                  data-testid="button-generate-paper"
                >
                  <Sparkles className="w-4 h-4 mr-2 flex-shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{t.generate}</p>
                    <p className="text-xs opacity-90">{t.generatePaper}</p>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={resetChat}
                  data-testid="button-start-over"
                >
                  {t.startOver}
                </Button>
              </div>
            </div>
          </div>
        )}

        {currentStep === "results" && searchResults && searchResults.length === 0 && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full">
              <div className="bg-muted text-foreground rounded-lg border p-4 rounded-bl-none">
                <p className="text-sm font-medium mb-4">{t.noResults}</p>
              </div>
              <div className="space-y-2 mt-3">
                <Button
                  className="w-full justify-start h-auto py-3"
                  onClick={() => navigate("/upload")}
                  data-testid="button-create-paper"
                >
                  <Upload className="w-4 h-4 mr-2 flex-shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{t.upload}</p>
                    <p className="text-xs opacity-90">{t.createPaper}</p>
                  </div>
                </Button>
                
                <Button
                  className="w-full justify-start h-auto py-3"
                  onClick={() => navigate("/generator")}
                  data-testid="button-generate-paper"
                >
                  <Sparkles className="w-4 h-4 mr-2 flex-shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{t.generate}</p>
                    <p className="text-xs opacity-90">{t.generatePaper}</p>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start h-auto py-3"
                  onClick={resetChat}
                  data-testid="button-retry-search"
                >
                  <RotateCcw className="w-4 h-4 mr-2 flex-shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{t.retry}</p>
                    <p className="text-xs opacity-90">{t.retrySearch}</p>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Refined Input area */}
      <div className="border-t border-border/50 p-4 bg-gradient-to-t from-card to-background backdrop-blur-sm">
        <div className="flex gap-2">
          <Input
            placeholder={
              currentStep === "language"
                ? "Select a language..."
                : currentStep === "medium"
                  ? "Or type medium name..."
                  : currentStep === "class"
                    ? "Or type class name..."
                    : currentStep === "subject"
                      ? "Or type subject name..."
                      : currentStep === "type"
                        ? "Or type exam type..."
                        : "Type to search..."
            }
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && inputValue.trim() && currentStep !== "language") {
                handleTextSubmit(inputValue);
              }
            }}
            data-testid="input-qpgpt-message"
          />
          <Button
            size="icon"
            onClick={() => {
              if (inputValue.trim() && currentStep !== "language") {
                handleTextSubmit(inputValue);
              }
            }}
            data-testid="button-send-message"
            className="flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
