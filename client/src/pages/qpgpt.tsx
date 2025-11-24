import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { QuestionPaper, Class, Subject, Medium, Chapter } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Download, FileText } from "lucide-react";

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

type ConversationStep = "greeting" | "medium" | "class" | "subject" | "chapter" | "type" | "results";

export default function QPGPT() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [currentStep, setCurrentStep] = useState<ConversationStep>("greeting");
  const [selectedFilters, setSelectedFilters] = useState({
    medium: "",
    class: "",
    subject: "",
    chapter: "",
    type: "",
  });

  const { data: mediums } = useQuery<Medium[]>({
    queryKey: ["/api/categories/mediums"],
    enabled: isAuthenticated,
  });

  const { data: classes } = useQuery<Class[]>({
    queryKey: ["/api/categories/classes"],
    enabled: isAuthenticated,
  });

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/categories/subjects"],
    enabled: isAuthenticated,
  });

  const { data: chapters } = useQuery<Chapter[]>({
    queryKey: ["/api/categories/chapters"],
    enabled: isAuthenticated,
  });

  const { data: searchResults } = useQuery<QuestionPaperWithDetails[]>({
    queryKey: [
      "/api/questions",
      {
        search: "",
        classId: selectedFilters.class || "all",
        subjectId: selectedFilters.subject || "all",
        mediumId: selectedFilters.medium || "all",
        chapterId: selectedFilters.chapter || "all",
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

  const examTypes = ["Practice", "Final", "Mid-term", "Quiz", "Unit Test", "Board Paper", "Model Paper", "Worksheet"];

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

  // Initialize with greeting
  useEffect(() => {
    if (messages.length === 0 && currentStep === "greeting") {
      const greetingMessage: Message = {
        id: "greeting",
        role: "assistant",
        content: "Hi! I'm QPGPT 🤖\n\nI can help you find question papers quickly! Let's start with a few questions.\n\nWhat medium do you want?",
      };
      setMessages([greetingMessage]);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // Process the user input based on current step
    let nextStep: ConversationStep = currentStep;
    let assistantResponse = "";
    const updatedFilters = { ...selectedFilters };

    if (currentStep === "greeting" || currentStep === "medium") {
      // Find matching medium
      const matchedMedium = mediums?.find(
        (m) => m.name.toLowerCase().includes(userMessage.content.toLowerCase())
      );
      if (matchedMedium) {
        updatedFilters.medium = matchedMedium.id;
        setSelectedFilters(updatedFilters);
        assistantResponse = `Great! You selected **${matchedMedium.name}**.\n\nNow, which class/standard are you in?`;
        nextStep = "class";
      } else {
        assistantResponse = `I didn't find that medium. Available options are: ${mediums?.map((m) => m.name).join(", ")}.\n\nTry again!`;
      }
    } else if (currentStep === "class") {
      const matchedClass = classes?.find(
        (c) => c.name.toLowerCase().includes(userMessage.content.toLowerCase())
      );
      if (matchedClass) {
        updatedFilters.class = matchedClass.id;
        setSelectedFilters(updatedFilters);
        assistantResponse = `Perfect! You're in **${matchedClass.name}**.\n\nWhich subject do you need?`;
        nextStep = "subject";
      } else {
        assistantResponse = `I didn't find that class. Available options are: ${classes?.map((c) => c.name).join(", ")}.\n\nTry again!`;
      }
    } else if (currentStep === "subject") {
      const matchedSubject = subjects?.find(
        (s) => s.name.toLowerCase().includes(userMessage.content.toLowerCase())
      );
      if (matchedSubject) {
        updatedFilters.subject = matchedSubject.id;
        setSelectedFilters(updatedFilters);
        assistantResponse = `Excellent! **${matchedSubject.name}** it is.\n\nNow, what exam type are you looking for? (e.g., ${examTypes.slice(0, 3).join(", ")}, etc.)`;
        nextStep = "type";
      } else {
        assistantResponse = `I didn't find that subject. Available options are: ${subjects?.map((s) => s.name).join(", ")}.\n\nTry again!`;
      }
    } else if (currentStep === "type") {
      const matchedType = examTypes.find(
        (t) => t.toLowerCase().includes(userMessage.content.toLowerCase())
      );
      if (matchedType) {
        updatedFilters.type = matchedType;
        setSelectedFilters(updatedFilters);
        assistantResponse = `Perfect! Searching for **${matchedType}** papers...\n\nLoading results for you...`;
        nextStep = "results";
      } else {
        assistantResponse = `I didn't recognize that type. Here are the available options:\n${examTypes.join(", ")}\n\nPlease try again!`;
      }
    }

    setCurrentStep(nextStep);

    const assistantMessage: Message = {
      id: Date.now().toString() + "a",
      role: "assistant",
      content: assistantResponse,
    };
    setMessages((prev) => [...prev, assistantMessage]);
  };

  const handleQuickSelect = (category: string, value: string, label: string) => {
    const messageContent = label;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageContent,
    };
    setMessages((prev) => [...prev, userMessage]);

    let nextStep: ConversationStep = currentStep;
    let assistantResponse = "";
    const updatedFilters = { ...selectedFilters };

    if (category === "medium") {
      updatedFilters.medium = value;
      assistantResponse = `Great! You selected **${label}**.\n\nNow, which class/standard are you in?`;
      nextStep = "class";
    } else if (category === "class") {
      updatedFilters.class = value;
      assistantResponse = `Perfect! You're in **${label}**.\n\nWhich subject do you need?`;
      nextStep = "subject";
    } else if (category === "subject") {
      updatedFilters.subject = value;
      assistantResponse = `Excellent! **${label}** it is.\n\nNow, what exam type are you looking for?`;
      nextStep = "type";
    } else if (category === "type") {
      updatedFilters.type = label;
      assistantResponse = `Perfect! Searching for **${label}** papers...\n\nLoading results for you...`;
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
        title: "Download started",
        description: `${fileName} is downloading...`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not download the file. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-background to-muted/20">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-md lg:max-w-2xl rounded-lg p-4 ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-muted text-foreground rounded-bl-none border"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}

        {/* Quick selection buttons */}
        {!searchResults && currentStep !== "results" && currentStep !== "greeting" && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl space-y-2">
              {currentStep === "medium" &&
                mediums?.map((m) => (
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

              {currentStep === "class" &&
                classes?.map((c) => (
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

              {currentStep === "subject" &&
                subjects?.map((s) => (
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

              {currentStep === "type" &&
                examTypes.map((t) => (
                  <Button
                    key={t}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleQuickSelect("type", t.toLowerCase(), t)}
                    data-testid={`button-select-type-${t.toLowerCase()}`}
                  >
                    {t}
                  </Button>
                ))}
            </div>
          </div>
        )}

        {/* Search results */}
        {currentStep === "results" && searchResults && searchResults.length > 0 && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl w-full">
              <div className="bg-muted text-foreground rounded-lg border p-4 rounded-bl-none">
                <p className="text-sm font-medium mb-3">Found {searchResults.length} paper(s)! 📚</p>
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
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => {
                  setMessages([]);
                  setCurrentStep("greeting");
                  setSelectedFilters({ medium: "", class: "", subject: "", chapter: "", type: "" });
                  const greetingMessage: Message = {
                    id: "greeting-new",
                    role: "assistant",
                    content: "Hi! I'm QPGPT 🤖\n\nI can help you find question papers quickly! Let's start with a few questions.\n\nWhat medium do you want?",
                  };
                  setMessages([greetingMessage]);
                }}
                data-testid="button-start-over"
              >
                Start Over
              </Button>
            </div>
          </div>
        )}

        {currentStep === "results" && searchResults && searchResults.length === 0 && (
          <div className="flex justify-start">
            <div className="max-w-md lg:max-w-2xl bg-muted text-foreground rounded-lg border p-4 rounded-bl-none">
              <p className="text-sm">
                Sorry! No papers found with those filters. Would you like to try different options?
              </p>
              <Button
                variant="outline"
                className="w-full mt-3"
                onClick={() => {
                  setMessages([]);
                  setCurrentStep("greeting");
                  setSelectedFilters({ medium: "", class: "", subject: "", chapter: "", type: "" });
                  const greetingMessage: Message = {
                    id: "greeting-retry",
                    role: "assistant",
                    content: "Hi! I'm QPGPT 🤖\n\nI can help you find question papers quickly! Let's start with a few questions.\n\nWhat medium do you want?",
                  };
                  setMessages([greetingMessage]);
                }}
                data-testid="button-try-again"
              >
                Try Again
              </Button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t p-4 bg-background">
        <div className="flex gap-2">
          <Input
            placeholder={
              currentStep === "greeting"
                ? "Type a medium (e.g., English, Hindi)..."
                : currentStep === "medium"
                  ? "Type a medium..."
                  : currentStep === "class"
                    ? "Type a class..."
                    : currentStep === "subject"
                      ? "Type a subject..."
                      : currentStep === "type"
                        ? "Type an exam type..."
                        : "Type to search..."
            }
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendMessage();
              }
            }}
            data-testid="input-qpgpt-message"
          />
          <Button onClick={handleSendMessage} size="icon" data-testid="button-send-message">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
