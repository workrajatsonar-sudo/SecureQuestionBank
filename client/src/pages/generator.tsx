import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, Copy, FileText, Send } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const questionTypeOptions = [
  { id: "mcq", label: "MCQ (Multiple Choice)" },
  { id: "tf", label: "True/False" },
  { id: "match", label: "Match the Columns" },
  { id: "diagram", label: "Diagram-based Questions" },
  { id: "brief", label: "Brief Answers" },
  { id: "oneline", label: "One Line Answers" },
];

const difficultyOptions = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export default function QuestionPaperGenerator() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();

  const [paperTitle, setPaperTitle] = useState("");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperClass, setPaperClass] = useState("");
  const [paperContent, setPaperContent] = useState("");
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [language, setLanguage] = useState<"english" | "hindi" | "gujarati">("english");
  const [generatedPaper, setGeneratedPaper] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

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

  const translations = {
    english: {
      title: "Question Paper Generator",
      paperTitle: "Paper Title",
      paperTitlePlaceholder: "e.g., Mathematics Final Exam 2024",
      subject: "Subject",
      subjectPlaceholder: "e.g., Mathematics",
      class: "Class/Standard",
      classPlaceholder: "e.g., Class 10",
      difficulty: "Difficulty Level",
      content: "Paper Content",
      contentPlaceholder: "Paste your questions here...",
      questionTypes: "Select Question Types",
      generateButton: "Generate Paper",
      downloadButton: "Download as PDF",
      copyButton: "Copy Text",
      requestApprovalButton: "Request Admin Approval for Upload",
      back: "Back to QPGPT",
      generating: "Generating...",
      preview: "Paper Preview",
      copied: "Copied!",
      fillAllFields: "Please fill all required fields and select at least one question type",
      downloadSuccess: "Paper downloaded successfully",
      generatingSuccess: "Paper generated successfully",
      approvalRequested: "Approval request sent to admin",
      approvalError: "Failed to send approval request",
    },
    hindi: {
      title: "प्रश्न पत्र जेनरेटर",
      paperTitle: "पेपर का शीर्षक",
      paperTitlePlaceholder: "उदा., गणित अंतिम परीक्षा 2024",
      subject: "विषय",
      subjectPlaceholder: "उदा., गणित",
      class: "कक्षा/मानक",
      classPlaceholder: "उदा., कक्षा 10",
      difficulty: "कठिनाई स्तर",
      content: "पेपर की सामग्री",
      contentPlaceholder: "अपने प्रश्न यहाँ पेस्ट करें...",
      questionTypes: "प्रश्न प्रकार चुनें",
      generateButton: "पेपर जेनरेट करें",
      downloadButton: "PDF के रूप में डाउनलोड करें",
      copyButton: "पाठ कॉपी करें",
      requestApprovalButton: "अपलोड के लिए प्रशासक स्वीकृति का अनुरोध करें",
      back: "QPGPT पर वापस जाएं",
      generating: "जेनरेट हो रहा है...",
      preview: "पेपर प्रीव्यू",
      copied: "कॉपी किया गया!",
      fillAllFields: "कृपया सभी आवश्यक फ़ील्ड भरें और कम से कम एक प्रश्न प्रकार चुनें",
      downloadSuccess: "पेपर सफलतापूर्वक डाउनलोड किया गया",
      generatingSuccess: "पेपर सफलतापूर्वक जेनरेट किया गया",
      approvalRequested: "प्रशासक को स्वीकृति का अनुरोध भेजा गया",
      approvalError: "स्वीकृति अनुरोध भेजने में विफल",
    },
    gujarati: {
      title: "પ્રશ્ન પત્ર જનરેટર",
      paperTitle: "પેપરનું શીર્ષક",
      paperTitlePlaceholder: "ઉદા., ગણિત અંતિમ પરીક્ષા 2024",
      subject: "વિષય",
      subjectPlaceholder: "ઉદા., ગણિત",
      class: "વર્ગ/માનક",
      classPlaceholder: "ઉદા., વર્ગ 10",
      difficulty: "મુશ્કેલીનું સ્તર",
      content: "પેપર સામગ્રી",
      contentPlaceholder: "તમારા પ્રશ્નો અહીં પેસ્ટ કરો...",
      questionTypes: "પ્રશ્ન પ્રકાર પસંદ કરો",
      generateButton: "પેપર જનરેટ કરો",
      downloadButton: "PDF તરીકે ડાઉનલોડ કરો",
      copyButton: "ટેક્સ્ટ કૉપી કરો",
      requestApprovalButton: "અપલોડ માટે એડમિન મંજૂરીની વિનંતી કરો",
      back: "QPGPT પર પાછા જાઓ",
      generating: "જનરેટ કરી રહ્યા છીએ...",
      preview: "પેપર પ્રીવ્યુ",
      copied: "કૉપી કર્યું!",
      fillAllFields: "કૃપયા તમામ જરૂરી ક્ષેત્રો ભરો અને ઓછામાં ઓછો એક પ્રશ્ન પ્રકાર પસંદ કરો",
      downloadSuccess: "પેપર સફળતાપૂર્વક ડાઉનલોડ કર્યો",
      generatingSuccess: "પેપર સફળતાપૂર્વક જનરેટ કર્યો",
      approvalRequested: "એડમિનને મંજૂરીની વિનંતી મોકલી",
      approvalError: "મંજૂરીની વિનંતી મોકલવામાં આવી શક્યું નહીં",
    },
  };

  const t = translations[language];

  const toggleQuestionType = (typeId: string) => {
    setSelectedQuestionTypes((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    );
  };

  const getQuestionTypeLabels = (types: string[]) => {
    return types
      .map((typeId) => questionTypeOptions.find((opt) => opt.id === typeId)?.label)
      .filter(Boolean)
      .join(", ");
  };

  const getDifficultyLabel = () => {
    const diffLabel = difficultyOptions.find((d) => d.id === difficulty)?.label;
    if (language === "hindi") {
      return difficulty === "easy" ? "आसान" : difficulty === "medium" ? "माध्यम" : "कठिन";
    } else if (language === "gujarati") {
      return difficulty === "easy" ? "સરળ" : difficulty === "medium" ? "મધ્યમ" : "મુશ્કેલ";
    }
    return diffLabel;
  };

  const handleGeneratePaper = () => {
    if (
      !paperTitle.trim() ||
      !paperSubject.trim() ||
      !paperClass.trim() ||
      !paperContent.trim() ||
      selectedQuestionTypes.length === 0
    ) {
      toast({
        title: "Validation Error",
        description: t.fillAllFields,
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    setTimeout(() => {
      const typeLabels = getQuestionTypeLabels(selectedQuestionTypes);
      const difficultyLabel = getDifficultyLabel();

      const formattedPaper = `
╔════════════════════════════════════════════════════════════════════╗
║                        QUESTION PAPER                              ║
╚════════════════════════════════════════════════════════════════════╝

PAPER DETAILS
─────────────────────────────────────────────────────────────────────
Title:           ${paperTitle}
Subject:         ${paperSubject}
Class/Standard:  ${paperClass}
Difficulty:      ${difficultyLabel}
Date:            ${new Date().toLocaleDateString()}
Question Types:  ${typeLabels}

═════════════════════════════════════════════════════════════════════

QUESTIONS
─────────────────────────────────────────────────────────────────────

${paperContent}

═════════════════════════════════════════════════════════════════════

INSTRUCTIONS
─────────────────────────────────────────────────────────────────────

1. Answer all questions as per the specified format
2. Show all working for calculations
3. Write clearly and legibly
4. Cross out any unwanted answer attempts
5. Marks distribution should be as indicated
6. Allocate time according to marks distribution
7. Difficulty Level: ${difficultyLabel}

═════════════════════════════════════════════════════════════════════
      `;

      setGeneratedPaper(formattedPaper);
      setIsGenerating(false);

      toast({
        title: "Success",
        description: t.generatingSuccess,
      });
    }, 500);
  };

  const handleDownloadPDF = async () => {
    if (!generatedPaper) return;

    try {
      const element = document.createElement("div");
      element.innerHTML = `
        <div style="font-family: 'Courier New', monospace; padding: 20px; line-height: 1.6; background: white;">
          <h1 style="text-align: center; font-size: 24px; margin-bottom: 20px;">${paperTitle}</h1>
          <p style="text-align: center; font-size: 14px;"><strong>Subject:</strong> ${paperSubject} | <strong>Class:</strong> ${paperClass}</p>
          <p style="text-align: center; font-size: 14px;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          <hr style="border: 1px solid #ccc; margin: 20px 0;" />
          <pre style="white-space: pre-wrap; font-family: 'Courier New', monospace; font-size: 12px;">${generatedPaper.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        </div>
      `;

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= 297;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= 297;
      }

      pdf.save(`${paperTitle.replace(/\s+/g, "_")}.pdf`);

      toast({
        title: "Success",
        description: t.downloadSuccess,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  const handleCopyText = () => {
    if (!generatedPaper) return;
    navigator.clipboard.writeText(generatedPaper);
    toast({
      title: "Success",
      description: t.copied,
    });
  };

  const approvalMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/approval-requests", "POST", {
        paperTitle,
        paperSubject,
        paperClass,
        paperContent,
        questionTypes: selectedQuestionTypes.join(","),
        difficulty,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: t.approvalRequested,
      });
      setPaperTitle("");
      setPaperSubject("");
      setPaperClass("");
      setPaperContent("");
      setSelectedQuestionTypes([]);
      setDifficulty("medium");
      setGeneratedPaper(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: t.approvalError,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate("/qpgpt")}
        className="mb-4"
        data-testid="button-back-to-qpgpt"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t.back}
      </Button>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t.title}</h1>
          <p className="text-muted-foreground">
            {language === "english"
              ? "Create professional question papers with structured format and sections"
              : language === "hindi"
                ? "संरचित प्रारूप और वर्गों के साथ पेशेवर प्रश्न पत्र बनाएं"
                : "સંરચિત ફોર્મેટ અને વિભાગો સાથે વ્યાવસાયિક પ્રશ્ન પત્ર બનાવો"}
          </p>
        </div>

        {/* Language Selector */}
        <div className="flex gap-2">
          <Button
            variant={language === "english" ? "default" : "outline"}
            onClick={() => setLanguage("english")}
            size="sm"
            data-testid="button-lang-english"
          >
            English
          </Button>
          <Button
            variant={language === "hindi" ? "default" : "outline"}
            onClick={() => setLanguage("hindi")}
            size="sm"
            data-testid="button-lang-hindi"
          >
            हिंदी
          </Button>
          <Button
            variant={language === "gujarati" ? "default" : "outline"}
            onClick={() => setLanguage("gujarati")}
            size="sm"
            data-testid="button-lang-gujarati"
          >
            ગુજરાતી
          </Button>
        </div>

        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {language === "english"
                ? "Paper Details"
                : language === "hindi"
                  ? "पेपर विवरण"
                  : "પેપર વિગતો"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">{t.paperTitle}</label>
              <Input
                placeholder={t.paperTitlePlaceholder}
                value={paperTitle}
                onChange={(e) => setPaperTitle(e.target.value)}
                data-testid="input-paper-title"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">{t.subject}</label>
                <Input
                  placeholder={t.subjectPlaceholder}
                  value={paperSubject}
                  onChange={(e) => setPaperSubject(e.target.value)}
                  data-testid="input-paper-subject"
                />
              </div>
              <div>
                <label className="text-sm font-medium">{t.class}</label>
                <Input
                  placeholder={t.classPlaceholder}
                  value={paperClass}
                  onChange={(e) => setPaperClass(e.target.value)}
                  data-testid="input-paper-class"
                />
              </div>
            </div>

            {/* Difficulty Level Selection */}
            <div>
              <label className="text-sm font-medium mb-3 block">{t.difficulty}</label>
              <div className="flex gap-2">
                {difficultyOptions.map((option) => (
                  <Button
                    key={option.id}
                    variant={difficulty === option.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDifficulty(option.id as "easy" | "medium" | "hard")}
                    data-testid={`button-difficulty-${option.id}`}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Question Types Selection */}
            <div>
              <label className="text-sm font-medium mb-3 block">{t.questionTypes}</label>
              <div className="grid grid-cols-2 gap-3">
                {questionTypeOptions.map((option) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={option.id}
                      checked={selectedQuestionTypes.includes(option.id)}
                      onCheckedChange={() => toggleQuestionType(option.id)}
                      data-testid={`checkbox-question-type-${option.id}`}
                    />
                    <label htmlFor={option.id} className="text-sm cursor-pointer">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">{t.content}</label>
              <Textarea
                placeholder={t.contentPlaceholder}
                value={paperContent}
                onChange={(e) => setPaperContent(e.target.value)}
                className="min-h-64"
                data-testid="textarea-paper-content"
              />
            </div>

            <Button
              onClick={handleGeneratePaper}
              disabled={isGenerating}
              className="w-full"
              data-testid="button-generate-paper"
            >
              <FileText className="w-4 h-4 mr-2" />
              {isGenerating ? t.generating : t.generateButton}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Paper Preview */}
        {generatedPaper && (
          <Card>
            <CardHeader>
              <CardTitle>{t.preview}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-6 rounded-lg border max-h-96 overflow-y-auto">
                <pre className="font-mono text-xs whitespace-pre-wrap">{generatedPaper}</pre>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleDownloadPDF}
                  variant="default"
                  data-testid="button-download-pdf"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t.downloadButton}
                </Button>
                <Button
                  onClick={handleCopyText}
                  variant="outline"
                  data-testid="button-copy-text"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {t.copyButton}
                </Button>
                <Button
                  onClick={() => approvalMutation.mutate()}
                  disabled={approvalMutation.isPending}
                  variant="secondary"
                  data-testid="button-request-approval"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {t.requestApprovalButton}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
