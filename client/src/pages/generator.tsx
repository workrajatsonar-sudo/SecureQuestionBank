import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, Copy, FileText } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function QuestionPaperGenerator() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const [paperTitle, setPaperTitle] = useState("");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperClass, setPaperClass] = useState("");
  const [paperContent, setPaperContent] = useState("");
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
      content: "Paper Content",
      contentPlaceholder: "Paste your questions here. Format:\nQuestion 1: [Your question]\nQuestion 2: [Your question]\n\nOr any other format you prefer.",
      generateButton: "Generate Paper",
      downloadButton: "Download as PDF",
      copyButton: "Copy Text",
      back: "Back to QPGPT",
      generating: "Generating...",
      preview: "Paper Preview",
      copied: "Copied!",
      fillAllFields: "Please fill all fields",
      downloadSuccess: "Paper downloaded successfully",
      generatingSuccess: "Paper generated successfully",
    },
    hindi: {
      title: "प्रश्न पत्र जेनरेटर",
      paperTitle: "पेपर का शीर्षक",
      paperTitlePlaceholder: "उदाहरण के लिए, गणित अंतिम परीक्षा 2024",
      subject: "विषय",
      subjectPlaceholder: "उदाहरण के लिए, गणित",
      class: "कक्षा/मानक",
      classPlaceholder: "उदाहरण के लिए, कक्षा 10",
      content: "पेपर की सामग्री",
      contentPlaceholder: "अपने प्रश्न यहाँ पेस्ट करें। प्रारूप:\nप्रश्न 1: [आपका प्रश्न]\nप्रश्न 2: [आपका प्रश्न]\n\nया कोई अन्य प्रारूप आप पसंद करते हैं।",
      generateButton: "पेपर जेनरेट करें",
      downloadButton: "PDF के रूप में डाउनलोड करें",
      copyButton: "पाठ कॉपी करें",
      back: "QPGPT पर वापस जाएं",
      generating: "जेनरेट हो रहा है...",
      preview: "पेपर प्रीव्यू",
      copied: "कॉपी किया गया!",
      fillAllFields: "कृपया सभी फ़ील्ड भरें",
      downloadSuccess: "पेपर सफलतापूर्वक डाउनलोड किया गया",
      generatingSuccess: "पेपर सफलतापूर्वक जेनरेट किया गया",
    },
    gujarati: {
      title: "પ્રશ્ન પત્ર જનરેટર",
      paperTitle: "પેપરનું શીર્ષક",
      paperTitlePlaceholder: "ઉદા., ગણિત અંતિમ પરીક્ષા 2024",
      subject: "વિષય",
      subjectPlaceholder: "ઉદા., ગણિત",
      class: "વર્ગ/માનક",
      classPlaceholder: "ઉદા., વર્ગ 10",
      content: "પેપર સામગ્રી",
      contentPlaceholder: "તમારા પ્રશ્નો અહીં પેસ્ટ કરો. ફોર્મેટ:\nપ્રશ્ન 1: [તમારો પ્રશ્ન]\nપ્રશ્ન 2: [તમારો પ્રશ્ન]\n\nઅથવા કોઈ અન્ય ફોર્મેટ જو તમે પસંદ કરો છો.",
      generateButton: "પેપર જનરેટ કરો",
      downloadButton: "PDF તરીકે ડાઉનલોડ કરો",
      copyButton: "ટેક્સ્ટ કૉપી કરો",
      back: "QPGPT પર પાછા જાઓ",
      generating: "જનરેટ કરી રહ્યા છીએ...",
      preview: "પેપર પ્રીવ્યુ",
      copied: "કૉપી કર્યું!",
      fillAllFields: "કૃપયા તમામ ફીલ્ડ ભરો",
      downloadSuccess: "પેપર સફળતાપૂર્વક ડાઉનલોડ કરવામાં આવ્યો",
      generatingSuccess: "પેપર સફળતાપૂર્વક જનરેટ કરવામાં આવ્યો",
    },
  };

  const t = translations[language];

  const handleGeneratePaper = () => {
    if (!paperTitle.trim() || !paperSubject.trim() || !paperClass.trim() || !paperContent.trim()) {
      toast({
        title: "Validation Error",
        description: t.fillAllFields,
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    // Simulate generation delay
    setTimeout(() => {
      const formattedPaper = `
╔════════════════════════════════════════════════════════╗
║                 QUESTION PAPER                         ║
╚════════════════════════════════════════════════════════╝

Title: ${paperTitle}
Subject: ${paperSubject}
Class: ${paperClass}
Date: ${new Date().toLocaleDateString()}

────────────────────────────────────────────────────────

${paperContent}

────────────────────────────────────────────────────────

Instructions:
1. Attempt all questions carefully
2. Write your answers clearly
3. Show all working for calculations
4. Time limit: As per examination schedule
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
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6;">
          <h1 style="text-align: center;">${paperTitle}</h1>
          <p style="text-align: center;"><strong>Subject:</strong> ${paperSubject} | <strong>Class:</strong> ${paperClass}</p>
          <p style="text-align: center;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          <hr />
          <pre style="white-space: pre-wrap; font-family: Arial, sans-serif;">${paperContent}</pre>
          <hr />
          <p><strong>Instructions:</strong></p>
          <ol>
            <li>Attempt all questions carefully</li>
            <li>Write your answers clearly</li>
            <li>Show all working for calculations</li>
            <li>Time limit: As per examination schedule</li>
          </ol>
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

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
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
              ? "Create professional question papers with your own content"
              : language === "hindi"
                ? "अपनी सामग्री के साथ पेशेवर प्रश्न पत्र बनाएं"
                : "તમારી પોતાની સામગ્રી સાથે વ્યાવસાયિક પ્રશ્ન પત્ર બનાવો"}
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
                <pre className="font-mono text-sm whitespace-pre-wrap">{generatedPaper}</pre>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleDownloadPDF}
                  variant="default"
                  className="flex-1"
                  data-testid="button-download-pdf"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t.downloadButton}
                </Button>
                <Button
                  onClick={handleCopyText}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-copy-text"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {t.copyButton}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
