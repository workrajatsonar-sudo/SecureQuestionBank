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
import { ArrowLeft, Download, Copy, FileText, Send, Sparkles } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const questionTypeOptions = [
  { id: "mcq", label: "MCQ (Multiple Choice)", count: 5 },
  { id: "tf", label: "True/False", count: 10 },
  { id: "match", label: "Match the Columns", count: 5 },
  { id: "diagram", label: "Diagram-based Questions", count: 3 },
  { id: "brief", label: "Brief Answers", count: 5 },
  { id: "oneline", label: "One Line Answers", count: 8 },
];

const difficultyOptions = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

// Sample question templates based on difficulty
const sampleQuestions: Record<string, Record<string, string[]>> = {
  easy: {
    mcq: [
      "What is the capital of France?",
      "Which planet is known as the Red Planet?",
      "What is the chemical symbol for Gold?",
      "Who wrote Romeo and Juliet?",
      "What is the largest ocean on Earth?"
    ],
    tf: [
      "The Earth revolves around the Sun.",
      "Water boils at 100°C at sea level.",
      "The Great Wall of China is visible from space.",
      "All birds can fly.",
      "Python is a type of snake.",
      "The Internet was invented in 1969.",
      "Tokyo is the capital of Japan.",
      "Oxygen is required for combustion.",
      "Diamonds are made of carbon.",
      "Sound travels faster than light."
    ],
    brief: [
      "Explain the water cycle in 2-3 sentences.",
      "What are the three states of matter?",
      "Define photosynthesis.",
      "Name any five countries in Asia.",
      "What is gravity?"
    ],
    oneline: [
      "What is the SI unit of force?",
      "Name the smallest prime number.",
      "What is the formula for the area of a circle?",
      "Who is the author of Harry Potter?",
      "What year did World War II end?",
      "What is the chemical formula for water?",
      "Name the process by which plants make food.",
      "What is the speed of light?"
    ],
    match: [
      "Match the following:\nA. Photosynthesis - 1. Study of plants\nB. Zoology - 2. Making food by plants\nC. Botany - 3. Study of animals",
      "Match the following:\nA. Hydrogen - 1. Symbol O\nB. Oxygen - 2. Symbol H\nC. Carbon - 3. Symbol C"
    ],
    diagram: [
      "Draw and label the parts of a plant cell.",
      "Sketch the water cycle with proper labels.",
      "Draw a simple diagram of the solar system."
    ]
  },
  medium: {
    mcq: [
      "What is the process by which plants prepare their own food called?",
      "Which scientist formulated the theory of evolution?",
      "What is the chemical composition of rust?",
      "Which organ is responsible for pumping blood in the human body?",
      "What is the rate of change of velocity called?"
    ],
    tf: [
      "Mitochondria is known as the powerhouse of the cell.",
      "Mendel's law of segregation applies to all organisms.",
      "Enzymes are biological catalysts.",
      "Photosynthesis occurs in the presence of light.",
      "Cellular respiration occurs only during the day.",
      "The human body has 206 bones in adulthood.",
      "ATP is the energy currency of the cell.",
      "Chromosomes contain genes.",
      "Diffusion requires energy.",
      "Osmosis is the movement of water across a membrane."
    ],
    brief: [
      "Explain the difference between mitosis and meiosis.",
      "Describe the process of photosynthesis with 3-4 steps.",
      "What is natural selection? Provide an example.",
      "Explain the concept of homeostasis in living organisms.",
      "Describe the structure and function of a ribosome."
    ],
    oneline: [
      "Define transcription in molecular biology.",
      "What is the Pythagorean theorem?",
      "State Ohm's Law.",
      "What is the difference between mitochondria and chloroplast?",
      "Name the powerhouse of the cell.",
      "What is the process of protein synthesis?",
      "Define biodiversity.",
      "What is an ecosystem?"
    ],
    match: [
      "Match the following:\nA. Glucose - 1. Structural unit of proteins\nB. Amino acid - 2. Simple sugar\nC. Lipid - 3. Fats and oils",
      "Match the following:\nA. Photosynthesis - 1. Anaerobic process\nB. Fermentation - 2. Requires sunlight\nC. Transpiration - 3. Loss of water from plants"
    ],
    diagram: [
      "Draw the structure of DNA double helix with all components labeled.",
      "Sketch the nitrogen cycle and explain each step.",
      "Draw a food chain with 4 different organisms."
    ]
  },
  hard: {
    mcq: [
      "What is the role of telomerase in cellular aging?",
      "Which mechanism explains Darwin's theory of natural selection?",
      "What is the relationship between genotype and phenotype in incomplete dominance?",
      "Explain the role of CRISPR-Cas9 in genetic engineering.",
      "What is the significance of the electron transport chain in cellular respiration?"
    ],
    tf: [
      "Gene expression can be regulated at both transcriptional and translational levels.",
      "The Hardy-Weinberg equilibrium describes populations that evolve.",
      "Epigenetics involves changes in gene expression without DNA sequence alteration.",
      "Apoptosis is a form of programmed cell death.",
      "The endosymbiotic theory explains the origin of mitochondria.",
      "Horizontal gene transfer occurs only in prokaryotes.",
      "Allosteric regulation affects enzyme activity without changing its active site.",
      "The citric acid cycle is anaerobic.",
      "Genetic drift has a stronger effect on large populations.",
      "MicroRNAs can inhibit gene expression by blocking translation."
    ],
    brief: [
      "Explain the mechanism of enzyme catalysis and the role of active sites.",
      "Discuss the differences between microevolution and macroevolution with examples.",
      "Describe the role of regulatory proteins in controlling gene expression.",
      "Explain the concept of ecological succession and its types.",
      "Analyze the relationship between DNA mutations and genetic variation."
    ],
    oneline: [
      "What is the Central Dogma of molecular biology?",
      "Define phenotypic plasticity.",
      "What is the significance of the pentose phosphate pathway?",
      "Explain the concept of sympatric speciation.",
      "What role does chromatin remodeling play in gene regulation?",
      "Define ecological niche and its importance.",
      "What is the difference between genotype frequency and allele frequency?",
      "Explain chemiosmosis in photosynthesis."
    ],
    match: [
      "Match the following:\nA. Transcription - 1. DNA → Protein\nB. Translation - 2. DNA → RNA\nC. Replication - 3. DNA → DNA",
      "Match the following:\nA. Glycolysis - 1. Produces CO2\nB. Krebs cycle - 2. Produces pyruvate\nC. Electron transport - 3. Produces ATP"
    ],
    diagram: [
      "Draw and explain the detailed structure of a eukaryotic cell with all organelles.",
      "Sketch the lac operon and explain its regulation under different conditions.",
      "Create a detailed phylogenetic tree showing evolutionary relationships between different kingdoms."
    ]
  }
};

function generateStructuredPaper(
  selectedTypes: string[],
  difficulty: string,
  paperContent: string
): string {
  let questionsSection = "QUESTIONS\n─────────────────────────────────────────────────────────────────────\n\n";
  let questionNumber = 1;

  // Parse user content into lines
  const userLines = paperContent
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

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
        const line = userLines[lineIndex++];
        // Parse format "A. Item 1 | 1. Match a" or similar
        const parts = line.split("|").map((p) => p.trim());
        
        if (parts.length === 2) {
          const colAItems = parts[0].split(";").map((p) => p.trim());
          const colBItems = parts[1].split(";").map((p) => p.trim());
          
          questionsSection += `${questionNumber}.\n`;
          questionsSection += `Column A                          Column B\n`;
          questionsSection += `─────────────────────────────────────────────\n`;
          
          const maxItems = Math.max(colAItems.length, colBItems.length);
          for (let j = 0; j < maxItems; j++) {
            const colA = colAItems[j] || "";
            const colB = colBItems[j] || "";
            const padding = " ".repeat(Math.max(0, 30 - colA.length));
            questionsSection += `${colA}${padding} ${colB}\n`;
          }
          questionsSection += `\n`;
          questionNumber++;
        } else {
          // Fallback for simple matching pairs
          questionsSection += `${questionNumber}. ${line}\n`;
          questionsSection += `    Answer: _______________________________________________________________\n\n`;
          questionNumber++;
        }
      }
    } else if (typeId === "diagram") {
      questionsSection += `\n► DIAGRAM-BASED QUESTIONS (${option.count * 3} marks - 3 marks each)\n`;
      questionsSection += `${"─".repeat(60)}\n`;
      
      for (let i = 0; i < option.count && lineIndex < userLines.length; i++) {
        questionsSection += `${questionNumber}. ${userLines[lineIndex++]}\n`;
        questionsSection += `\n    [Space for diagram and answer]\n`;
        questionsSection += `    ___________________________________________________________________\n`;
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
      paperTitle: "Paper Title",
      paperTitlePlaceholder: "e.g., Mathematics Final Exam 2024",
      subject: "Subject",
      subjectPlaceholder: "e.g., Mathematics",
      class: "Class/Standard",
      classPlaceholder: "e.g., Class 10",
      difficulty: "Difficulty Level",
      content: "Questions/Content",
      contentPlaceholder: "Paste your questions here. For MCQ/Brief/OneLiners: One per line. For True/False: One per line. For Match: Format as 'A. Item 1 | 1. Match a' (one per line). For Diagram: One description per line.",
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
      content: "प्रश्न/सामग्री",
      contentPlaceholder: "अपने प्रश्न यहाँ पेस्ट करें। MCQ/Brief/OneLiners: एक प्रति पंक्ति। True/False: एक प्रति पंक्ति। Match: 'A. Item 1 | 1. Match a' के रूप में (एक प्रति पंक्ति)।",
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
      content: "પ્રશ્નો/સામગ્રી",
      contentPlaceholder: "તમારા પ્રશ્નો અહીં પેસ્ટ કરો। MCQ/Brief/OneLiners: એક પ્રતિ લીટી। True/False: એક પ્રતિ લીટી। Match: 'A. Item 1 | 1. Match a' તરીકે (એક પ્રતિ લીટી)।",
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

  const getTotalMarks = () => {
    let total = 0;
    selectedQuestionTypes.forEach((typeId) => {
      const option = questionTypeOptions.find((o) => o.id === typeId);
      if (option) {
        if (typeId === "brief") total += option.count * 2;
        else if (typeId === "match") total += option.count * 2;
        else if (typeId === "diagram") total += option.count * 3;
        else total += option.count;
      }
    });
    return total;
  };

  const handleGeneratePaper = () => {
    if (
      !paperTitle.trim() ||
      !paperSubject.trim() ||
      !paperClass.trim() ||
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
      const totalMarks = getTotalMarks();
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
Difficulty Level:   ${difficultyLabel}
Total Marks:        ${totalMarks}
Date:               ${new Date().toLocaleDateString()}
Time:               3 Hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${questionsSection}
═══════════════════════════════════════════════════════════════════

GENERAL INSTRUCTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. All questions are compulsory.
2. Answer all questions as per the specified format.
3. Show all working/steps for calculations.
4. Write clearly and legibly throughout the paper.
5. Cross out any unwanted answer attempts clearly.
6. Marks distribution:
${selectedQuestionTypes.map((typeId) => {
  const option = questionTypeOptions.find((o) => o.id === typeId);
  if (!option) return "";
  let marks = option.count;
  if (typeId === "brief" || typeId === "match") marks *= 2;
  else if (typeId === "diagram") marks *= 3;
  return `   • ${option.label}: ${marks} marks`;
}).join("\n")}
7. Allocate time according to marks distribution.
8. Answer sheet should be neat and organized.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${paperContent ? `\nADDITIONAL INSTRUCTIONS\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n${paperContent}\n` : ""}
═══════════════════════════════════════════════════════════════════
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
        <div style="font-family: 'Courier New', monospace; padding: 30px; line-height: 1.8; background: white; color: #1a1a1a;">
          <h1 style="text-align: center; font-size: 28px; margin-bottom: 10px; font-weight: bold;">${paperTitle}</h1>
          <p style="text-align: center; font-size: 14px; margin-bottom: 5px;"><strong>Subject:</strong> ${paperSubject} | <strong>Class:</strong> ${paperClass}</p>
          <p style="text-align: center; font-size: 14px; margin-bottom: 20px;"><strong>Difficulty:</strong> ${getDifficultyLabel()} | <strong>Total Marks:</strong> ${getTotalMarks()}</p>
          <hr style="border: 2px solid #333; margin: 20px 0;" />
          <pre style="white-space: pre-wrap; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.6;">${generatedPaper.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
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
        paperContent: generatedPaper,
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
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/5 to-background p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/qpgpt")}
          className="mb-6"
          data-testid="button-back-to-qpgpt"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        <div className="space-y-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="w-8 h-8 text-primary" />
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-purple-500 bg-clip-text text-transparent">
                {t.title}
              </h1>
              <Sparkles className="w-8 h-8 text-accent" />
            </div>
            <p className="text-muted-foreground">
              {language === "english"
                ? "Create professional, structured question papers with AI-powered formatting"
                : language === "hindi"
                ? "एआई-संचालित फॉर्मेटिंग के साथ पेशेवर, संरचित प्रश्न पत्र बनाएं"
                : "એઆઈ-સંચાલિત ફોર્મેટિંગ સાથે વ્યાવસાયિક, સંરચિત પ્રશ્ન પત્ર બનાવો"}
            </p>
          </div>

          {/* Language Selector */}
          <div className="flex gap-2 justify-center">
            {[
              { code: "english", label: "English" },
              { code: "hindi", label: "हिंदी" },
              { code: "gujarati", label: "ગુજરાતી" },
            ].map((lang) => (
              <Button
                key={lang.code}
                variant={language === lang.code ? "default" : "outline"}
                onClick={() => setLanguage(lang.code as any)}
                size="sm"
                className={
                  language === lang.code
                    ? "bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white border-0"
                    : "border-border text-foreground hover:text-primary hover:border-primary/50"
                }
                data-testid={`button-lang-${lang.code}`}
              >
                {lang.label}
              </Button>
            ))}
          </div>

          {/* Input Form */}
          <Card className="bg-gradient-to-br from-card to-card/95 border border-border/40 backdrop-blur">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border/40">
              <CardTitle className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {language === "english"
                  ? "📋 Paper Details"
                  : language === "hindi"
                  ? "📋 पेपर विवरण"
                  : "📋 પેપર વિગતો"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Paper Title */}
              <div>
                <label className="text-sm font-medium text-purple-300">{t.paperTitle}</label>
                <Input
                  placeholder={t.paperTitlePlaceholder}
                  value={paperTitle}
                  onChange={(e) => setPaperTitle(e.target.value)}
                  className="mt-2 bg-slate-700/50 border-cyan-500/30 text-white placeholder-slate-400 focus:border-cyan-400 focus:ring-cyan-400/20"
                  data-testid="input-paper-title"
                />
              </div>

              {/* Subject and Class */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-purple-300">{t.subject}</label>
                  <Input
                    placeholder={t.subjectPlaceholder}
                    value={paperSubject}
                    onChange={(e) => setPaperSubject(e.target.value)}
                    className="mt-2 bg-slate-700/50 border-cyan-500/30 text-white placeholder-slate-400 focus:border-cyan-400 focus:ring-cyan-400/20"
                    data-testid="input-paper-subject"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-purple-300">{t.class}</label>
                  <Input
                    placeholder={t.classPlaceholder}
                    value={paperClass}
                    onChange={(e) => setPaperClass(e.target.value)}
                    className="mt-2 bg-slate-700/50 border-cyan-500/30 text-white placeholder-slate-400 focus:border-cyan-400 focus:ring-cyan-400/20"
                    data-testid="input-paper-class"
                  />
                </div>
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="text-sm font-medium text-purple-300 mb-3 block">{t.difficulty}</label>
                <div className="flex gap-2">
                  {difficultyOptions.map((option) => (
                    <Button
                      key={option.id}
                      variant={difficulty === option.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setDifficulty(option.id as "easy" | "medium" | "hard")}
                      className={
                        difficulty === option.id
                          ? "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
                          : "border-slate-600 text-slate-300 hover:text-slate-100 hover:border-pink-500"
                      }
                      data-testid={`button-difficulty-${option.id}`}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Question Types */}
              <div>
                <label className="text-sm font-medium text-purple-300 mb-3 block">{t.questionTypes}</label>
                <div className="grid grid-cols-2 gap-3">
                  {questionTypeOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2 p-2 rounded bg-slate-700/30 hover:bg-slate-700/50 transition">
                      <Checkbox
                        id={option.id}
                        checked={selectedQuestionTypes.includes(option.id)}
                        onCheckedChange={() => toggleQuestionType(option.id)}
                        className="border-cyan-500/50 bg-slate-600"
                        data-testid={`checkbox-question-type-${option.id}`}
                      />
                      <label htmlFor={option.id} className="text-sm cursor-pointer text-slate-300">
                        {option.label}
                        <span className="ml-1 text-xs text-cyan-400">({option.count})</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Instructions */}
              <div>
                <label className="text-sm font-medium text-purple-300">{t.content}</label>
                <Textarea
                  placeholder={t.contentPlaceholder}
                  value={paperContent}
                  onChange={(e) => setPaperContent(e.target.value)}
                  className="mt-2 min-h-24 bg-slate-700/50 border-cyan-500/30 text-white placeholder-slate-400 focus:border-cyan-400 focus:ring-cyan-400/20"
                  data-testid="textarea-paper-content"
                />
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGeneratePaper}
                disabled={isGenerating}
                className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 hover:from-purple-700 hover:via-pink-700 hover:to-cyan-700 text-white font-semibold text-lg py-6 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
                data-testid="button-generate-paper"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {isGenerating ? t.generating : t.generateButton}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Paper Preview */}
          {generatedPaper && (
            <Card className="bg-slate-800/50 border-cyan-500/30 backdrop-blur">
              <CardHeader className="bg-gradient-to-r from-cyan-900/30 to-purple-900/30 border-b border-cyan-500/20">
                <CardTitle className="text-cyan-300">👁️ {t.preview}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="bg-slate-900/80 p-6 rounded-lg border border-slate-700 max-h-96 overflow-y-auto">
                  <pre className="font-mono text-xs whitespace-pre-wrap text-slate-200 leading-relaxed">{generatedPaper}</pre>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={handleDownloadPDF}
                    variant="default"
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    data-testid="button-download-pdf"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {t.downloadButton}
                  </Button>
                  <Button
                    onClick={handleCopyText}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:text-slate-100 hover:border-cyan-500"
                    data-testid="button-copy-text"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {t.copyButton}
                  </Button>
                  <Button
                    onClick={() => approvalMutation.mutate()}
                    disabled={approvalMutation.isPending}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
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
    </div>
  );
}
