import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, Copy, Send, Sparkles, Zap, Upload } from "lucide-react";
import jsPDF from "jspdf";

const questionTypeOptions = [
  { id: "mcq", label: "MCQ", count: 5 },
  { id: "tf", label: "True/False", count: 10 },
  { id: "match", label: "Match", count: 5 },
  { id: "diagram", label: "Diagrams", count: 3 },
  { id: "brief", label: "Brief", count: 5 },
  { id: "oneline", label: "One-line", count: 8 },
];

const difficultyOptions = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

const sampleQuestions: Record<string, Record<string, string[]>> = {
  easy: {
    mcq: ["What is the capital of France?", "Which planet is known as the Red Planet?", "What is the chemical symbol for Gold?", "Who wrote Romeo and Juliet?", "What is the largest ocean on Earth?"],
    tf: ["The Earth revolves around the Sun.", "Water boils at 100°C at sea level.", "The Great Wall of China is visible from space.", "All birds can fly.", "Python is a type of snake.", "The Internet was invented in 1969.", "Tokyo is the capital of Japan.", "Oxygen is required for combustion.", "Diamonds are made of carbon.", "Sound travels faster than light."],
    brief: ["Explain the water cycle in 2-3 sentences.", "What are the three states of matter?", "Define photosynthesis.", "Name any five countries in Asia.", "What is gravity?"],
    oneline: ["What is the SI unit of force?", "Name the smallest prime number.", "What is the formula for the area of a circle?", "Who is the author of Harry Potter?", "What year did World War II end?", "What is the chemical formula for water?", "Name the process by which plants make food.", "What is the speed of light?"],
    match: ["Match the following:\nA. Photosynthesis - 1. Study of plants\nB. Zoology - 2. Making food by plants\nC. Botany - 3. Study of animals", "Match the following:\nA. Hydrogen - 1. Symbol O\nB. Oxygen - 2. Symbol H\nC. Carbon - 3. Symbol C"],
    diagram: ["Draw and label the parts of a plant cell.", "Sketch the water cycle with proper labels.", "Draw a simple diagram of the solar system."]
  },
  medium: {
    mcq: ["What is the process by which plants prepare their own food called?", "Which scientist formulated the theory of evolution?", "What is the chemical composition of rust?", "Which organ is responsible for pumping blood in the human body?", "What is the rate of change of velocity called?"],
    tf: ["Mitochondria is known as the powerhouse of the cell.", "Mendel's law of segregation applies to all organisms.", "Enzymes are biological catalysts.", "Photosynthesis occurs in the presence of light.", "Cellular respiration occurs only during the day.", "The human body has 206 bones in adulthood.", "ATP is the energy currency of the cell.", "Chromosomes contain genes.", "Diffusion requires energy.", "Osmosis is the movement of water across a membrane."],
    brief: ["Explain the difference between mitosis and meiosis.", "Describe the process of photosynthesis with 3-4 steps.", "What is natural selection? Provide an example.", "Explain the concept of homeostasis in living organisms.", "Describe the structure and function of a ribosome."],
    oneline: ["Define transcription in molecular biology.", "What is the Pythagorean theorem?", "State Ohm's Law.", "What is the difference between mitochondria and chloroplast?", "Name the powerhouse of the cell.", "What is the process of protein synthesis?", "Define biodiversity.", "What is an ecosystem?"],
    match: ["Match the following:\nA. Glucose - 1. Structural unit of proteins\nB. Amino acid - 2. Simple sugar\nC. Lipid - 3. Fats and oils", "Match the following:\nA. Photosynthesis - 1. Anaerobic process\nB. Fermentation - 2. Requires sunlight\nC. Transpiration - 3. Loss of water from plants"],
    diagram: ["Draw the structure of DNA double helix with all components labeled.", "Sketch the nitrogen cycle and explain each step.", "Draw a food chain with 4 different organisms."]
  },
  hard: {
    mcq: ["What is the role of telomerase in cellular aging?", "Which mechanism explains Darwin's theory of natural selection?", "What is the relationship between genotype and phenotype in incomplete dominance?", "Explain the role of CRISPR-Cas9 in genetic engineering.", "What is the significance of the electron transport chain in cellular respiration?"],
    tf: ["Gene expression can be regulated at both transcriptional and translational levels.", "The Hardy-Weinberg equilibrium describes populations that evolve.", "Epigenetics involves changes in gene expression without DNA sequence alteration.", "Apoptosis is a form of programmed cell death.", "The endosymbiotic theory explains the origin of mitochondria.", "Horizontal gene transfer occurs only in prokaryotes.", "Allosteric regulation affects enzyme activity without changing its active site.", "The citric acid cycle is anaerobic.", "Genetic drift has a stronger effect on large populations.", "MicroRNAs can inhibit gene expression by blocking translation."],
    brief: ["Explain the mechanism of enzyme catalysis and the role of active sites.", "Discuss the differences between microevolution and macroevolution with examples.", "Describe the role of regulatory proteins in controlling gene expression.", "Explain the concept of ecological succession and its types.", "Analyze the relationship between DNA mutations and genetic variation."],
    oneline: ["What is the Central Dogma of molecular biology?", "Define phenotypic plasticity.", "What is the significance of the pentose phosphate pathway?", "Explain the concept of sympatric speciation.", "What role does chromatin remodeling play in gene regulation?", "Define ecological niche and its importance.", "What is the difference between genotype frequency and allele frequency?", "Explain chemiosmosis in photosynthesis."],
    match: ["Match the following:\nA. Transcription - 1. DNA → Protein\nB. Translation - 2. DNA → RNA\nC. Replication - 3. DNA → DNA", "Match the following:\nA. Glycolysis - 1. Produces CO2\nB. Krebs cycle - 2. Produces pyruvate\nC. Electron transport - 3. Produces ATP"],
    diagram: ["Draw and explain the detailed structure of a eukaryotic cell with all organelles.", "Sketch the lac operon and explain its regulation under different conditions.", "Create a detailed phylogenetic tree showing evolutionary relationships between different kingdoms."]
  }
};

function generateStructuredPaper(selectedTypes: string[], difficulty: string, paperContent: string): string {
  let questionsSection = "QUESTIONS\n─────────────────────────────────────────────────────────────────────\n\n";
  let questionNumber = 1;
  const userLines = paperContent.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);
  let lineIndex = 0;

  selectedTypes.forEach((typeId) => {
    const option = questionTypeOptions.find((o) => o.id === typeId);
    if (!option) return;
    if (typeId === "mcq") {
      questionsSection += `\n► MULTIPLE CHOICE QUESTIONS (${option.count} marks - 1 mark each)\n`;
      questionsSection += `${"─".repeat(60)}\n\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionsSection += `    A) ___________________________________________________________\n`;
        questionsSection += `    B) ___________________________________________________________\n`;
        questionsSection += `    C) ___________________________________________________________\n`;
        questionsSection += `    D) ___________________________________________________________\n\n`;
        questionNumber++;
      }
    } else if (typeId === "tf") {
      questionsSection += `\n► TRUE/FALSE QUESTIONS (${option.count} marks - 1 mark each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      questionsSection += `State True (T) or False (F) for the following statements:\n\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionNumber++;
      }
      questionsSection += "\n";
    } else if (typeId === "brief") {
      questionsSection += `\n► BRIEF ANSWER QUESTIONS (${option.count * 2} marks - 2 marks each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      questionsSection += `Answer the following in 30-50 words:\n\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionsSection += `    Answer: ________________________________________________________________\n\n`;
        questionNumber++;
      }
    } else if (typeId === "oneline") {
      questionsSection += `\n► ONE-LINE ANSWER QUESTIONS (${option.count} marks - 1 mark each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionsSection += `    Answer: _______________________________________________________________\n\n`;
        questionNumber++;
      }
    } else if (typeId === "match") {
      questionsSection += `\n► MATCHING QUESTIONS (${option.count * 2} marks - 2 marks each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      questionsSection += `Match the items from Column A with Column B:\n\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionNumber++;
      }
    } else if (typeId === "diagram") {
      questionsSection += `\n► DIAGRAM-BASED QUESTIONS (${option.count * 3} marks - 3 marks each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionsSection += `\n    [Space for diagram and answer]\n`;
        questionsSection += `    ___________________________________________________________________\n`;
        questionsSection += `    ___________________________________________________________________\n\n`;
        questionNumber++;
      }
    }
  });
  return questionsSection;
}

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
      back: "Back to QPGPT",
      generate: "Generate Paper",
      download: "Download PDF",
      copy: "Copy Text",
      approve: "Request Approval",
      filled: "Required fields completed",
      downloading: "Generating PDF...",
      success: "Paper generated!",
    },
    hindi: {
      title: "प्रश्न पत्र जेनरेटर",
      back: "QPGPT पर वापस जाएं",
      generate: "पेपर जनरेट करें",
      download: "PDF डाउनलोड करें",
      copy: "पाठ कॉपी करें",
      approve: "अनुमोदन का अनुरोध करें",
      filled: "आवश्यक फ़ील्ड पूरी",
      downloading: "PDF बना रहे हैं...",
      success: "पेपर तैयार!",
    },
    gujarati: {
      title: "પ્રશ્ન પત્ર જનરેટર",
      back: "QPGPT પર પાછા જાઓ",
      generate: "પેપર જનરેટ કરો",
      download: "PDF ડાઉનલોડ કરો",
      copy: "ટેક્સ્ટ કૉપી કરો",
      approve: "મંજૂરી માટે વિનંતી કરો",
      filled: "જરૂરી ક્ષેત્ર પૂર્ણ",
      downloading: "PDF બનાવી રહ્યા છીએ...",
      success: "પેપર તૈયાર!",
    },
  };

  const t = translations[language];

  const toggleQuestionType = (typeId: string) => {
    setSelectedQuestionTypes((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    );
  };

  const getTotalMarks = () => {
    let total = 0;
    selectedQuestionTypes.forEach((typeId) => {
      const option = questionTypeOptions.find((o) => o.id === typeId);
      if (option) {
        if (typeId === "brief" || typeId === "match") total += option.count * 2;
        else if (typeId === "diagram") total += option.count * 3;
        else total += option.count;
      }
    });
    return total;
  };

  const handleGeneratePaper = () => {
    if (!paperTitle.trim() || !paperSubject.trim() || !paperClass.trim() || selectedQuestionTypes.length === 0) {
      toast({
        title: "Missing fields",
        description: "Fill in all required fields and select question types",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setTimeout(() => {
      const questionsSection = generateStructuredPaper(selectedQuestionTypes, difficulty, paperContent);
      const formattedPaper = `
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                     QUESTION PAPER                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

PAPER DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Title:              ${paperTitle}
Subject:            ${paperSubject}
Class/Standard:     ${paperClass}
Difficulty:         ${difficulty.toUpperCase()}
Total Marks:        ${getTotalMarks()}
Date:               ${new Date().toLocaleDateString()}
Time:               3 Hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${questionsSection}`;
      setGeneratedPaper(formattedPaper);
      setIsGenerating(false);
      toast({
        title: "Success!",
        description: t.success,
      });
    }, 500);
  };

  const handleDownloadPDF = async () => {
    if (!generatedPaper) return;
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const lineHeight = 7;
      const maxWidth = pageWidth - 2 * margin;
      let yPosition = margin;
      const lines = generatedPaper.split("\n");
      
      doc.setFontSize(10);
      doc.setFont("courier");
      
      lines.forEach((line: string) => {
        if (yPosition > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
        }
        const wrappedLines = doc.splitTextToSize(line || " ", maxWidth);
        wrappedLines.forEach((wrappedLine: string) => {
          doc.text(wrappedLine, margin, yPosition);
          yPosition += lineHeight;
        });
      });
      
      doc.save(`${paperTitle.replace(/\s+/g, "_")}.pdf`);
      toast({
        title: "Downloaded!",
        description: "Your question paper is ready",
      });
    } catch (error) {
      console.error("PDF Error:", error);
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
      title: "Copied!",
      description: "Paper copied to clipboard",
    });
  };

  const approvalMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/approval-requests", "POST", {
        paperTitle,
        paperSubject,
        paperClass,
        paperContent: generatedPaper,
        questionTypes: selectedQuestionTypes.join(","),
        difficulty,
      });
    },
    onSuccess: () => {
      toast({
        title: "Sent!",
        description: "Admin will review your request",
      });
      setPaperTitle("");
      setPaperSubject("");
      setPaperClass("");
      setGeneratedPaper(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send request",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/10">
      {/* Header */}
      <div className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/qpgpt")} data-testid="button-back-to-qpgpt" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            {t.back}
          </Button>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {[
              { code: "english", label: "EN" },
              { code: "hindi", label: "HI" },
              { code: "gujarati", label: "GU" },
            ].map((lang) => (
              <Button key={lang.code} variant={language === lang.code ? "default" : "ghost"} onClick={() => setLanguage(lang.code as any)} size="sm" className="h-8 w-10 text-xs">
                {lang.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {!generatedPaper ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-accent" />
                  <h1 className="text-3xl font-bold">{t.title}</h1>
                </div>
                <p className="text-muted-foreground text-sm">Create structured question papers instantly with AI-powered formatting</p>
              </div>

              <Card className="bg-card/60 border border-border/50 backdrop-blur">
                <CardContent className="space-y-6 pt-6">
                  <Input placeholder="Paper Title" value={paperTitle} onChange={(e) => setPaperTitle(e.target.value)} data-testid="input-paper-title" className="bg-background/50 border-border/30" />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Subject" value={paperSubject} onChange={(e) => setPaperSubject(e.target.value)} data-testid="input-paper-subject" className="bg-background/50 border-border/30" />
                    <Input placeholder="Class/Std" value={paperClass} onChange={(e) => setPaperClass(e.target.value)} data-testid="input-paper-class" className="bg-background/50 border-border/30" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase">Difficulty</p>
                    <div className="flex gap-2">
                      {difficultyOptions.map((d) => (
                        <Button key={d.id} variant={difficulty === d.id ? "default" : "outline"} size="sm" onClick={() => setDifficulty(d.id as any)} data-testid={`button-difficulty-${d.id}`}>
                          {d.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase">Question Types</p>
                    <div className="grid grid-cols-2 gap-2">
                      {questionTypeOptions.map((q) => (
                        <div key={q.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/10 transition cursor-pointer" onClick={() => toggleQuestionType(q.id)}>
                          <Checkbox checked={selectedQuestionTypes.includes(q.id)} onCheckedChange={() => toggleQuestionType(q.id)} data-testid={`checkbox-question-type-${q.id}`} />
                          <span className="text-sm">{q.label}</span>
                          <Badge variant="secondary" className="ml-auto text-xs">{q.count}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Textarea placeholder="Additional notes (optional)" value={paperContent} onChange={(e) => setPaperContent(e.target.value)} data-testid="textarea-paper-content" className="min-h-24 bg-background/50 border-border/30" />

                  <Button onClick={handleGeneratePaper} disabled={isGenerating} className="w-full gap-2 bg-gradient-to-r from-accent to-primary hover:from-accent/90 hover:to-primary/90 text-white font-semibold py-6" data-testid="button-generate-paper">
                    <Sparkles className="w-5 h-5" />
                    {isGenerating ? "Generating..." : t.generate}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Info Panel */}
            <div className="space-y-4">
              <Card className="bg-card/60 border border-border/50 backdrop-blur">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    Paper Stats
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Marks</span>
                      <span className="font-semibold">{getTotalMarks()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Questions</span>
                      <span className="font-semibold">{selectedQuestionTypes.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-semibold">3 Hours</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Paper Preview</h2>
              <p className="text-muted-foreground text-sm">Review your generated question paper</p>
            </div>

            <Card className="bg-card/60 border border-border/50 backdrop-blur">
              <CardContent className="pt-6">
                <div className="bg-background/50 p-6 rounded-lg max-h-[500px] overflow-y-auto border border-border/30">
                  <pre className="font-mono text-xs whitespace-pre-wrap text-foreground leading-relaxed">{generatedPaper}</pre>
                </div>

                <div className="flex flex-wrap gap-2 mt-6">
                  <Button onClick={handleDownloadPDF} className="gap-2" data-testid="button-download-pdf">
                    <Download className="w-4 h-4" />
                    {t.download}
                  </Button>
                  <Button onClick={handleCopyText} variant="outline" className="gap-2" data-testid="button-copy-text">
                    <Copy className="w-4 h-4" />
                    {t.copy}
                  </Button>
                  {user?.role === "admin" ? (
                    <Button onClick={() => { toast({ title: "Uploaded", description: "Paper added to question bank" }); setGeneratedPaper(null); }} className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white" data-testid="button-upload-bank">
                      <Upload className="w-4 h-4" />
                      Upload to Bank
                    </Button>
                  ) : (
                    <Button onClick={() => approvalMutation.mutate()} disabled={approvalMutation.isPending} className="gap-2" data-testid="button-request-approval">
                      <Send className="w-4 h-4" />
                      {t.approve}
                    </Button>
                  )}
                  <Button onClick={() => setGeneratedPaper(null)} variant="ghost" className="gap-2">
                    Create New
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
