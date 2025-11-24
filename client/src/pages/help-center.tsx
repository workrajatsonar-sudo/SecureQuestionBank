import { useState } from "react";
import { ChevronDown, BookOpen, Zap, AlertCircle, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqItems: FAQItem[] = [
  {
    id: "gen-1",
    category: "Generator",
    question: "How do I generate a question paper?",
    answer: "Step-by-step guide:\n\n1. Click on 'Generator' in the left sidebar\n2. Enter the paper details:\n   - Paper Title (e.g., 'Physics Mid-Term')\n   - Subject (e.g., 'Physics')\n   - Class/Standard (e.g., 'Class 10')\n3. Paste your questions in the text area (one question per line)\n4. For Match the Columns format: Use 'A. Item | 1. Match' format\n5. Select question types:\n   - MCQ: 5 multiple choice questions\n   - True/False: 10 statements\n   - Brief Answers: 5 questions (2 marks each)\n   - One Line: 8 questions (1 mark each)\n   - Match Columns: 5 matching pairs\n   - Diagram-based: 3 questions\n6. Choose difficulty level (Easy, Medium, Hard)\n7. Click 'Generate Paper'\n8. Download or copy the formatted paper"
  },
  {
    id: "gen-2",
    category: "Generator",
    question: "What question format should I use for MCQs?",
    answer: "For MCQ questions, paste one question per line. The generator will automatically add options A, B, C, D.\n\nExample:\n- What is the capital of India?\n- Which element has atomic number 8?\n- Who wrote the Declaration of Independence?\n\nThe system will format them with answer spaces automatically."
  },
  {
    id: "gen-3",
    category: "Generator",
    question: "How do I format Match the Columns questions?",
    answer: "Use the pipe separator (|) to separate Column A and Column B:\n\nFormat: A. Item1; B. Item2; C. Item3 | 1. Match1; 2. Match2; 3. Match3\n\nExample:\nA. Photosynthesis; B. Respiration; C. Fermentation | 1. Anaerobic process; 2. With light; 3. Energy release\n\nThe generator will automatically format it into two columns."
  },
  {
    id: "gen-4",
    category: "Generator",
    question: "Can I request admin approval for generated papers?",
    answer: "Yes! After generating a paper, you'll see a 'Request Admin Approval for Upload' button. Click it to:\n\n1. Submit the paper for review\n2. Add notes if needed\n3. Admins will review and approve/reject\n4. Once approved, it's added to the Question Bank\n5. You'll be notified of the approval status"
  },
  {
    id: "qp-1",
    category: "QPGPT Assistant",
    question: "How do I use QPGPT to find question papers?",
    answer: "QPGPT is your intelligent assistant:\n\n1. Click 'QPGPT' in the sidebar\n2. Select your preferred language (English, Hindi, Gujarati)\n3. Answer the assistant's questions:\n   - Select Medium (English, Hindi, etc.)\n   - Choose Class/Standard\n   - Pick Subject\n   - Select Exam Type\n4. View matching question papers\n5. Download papers directly from results\n6. Or generate new papers if none match"
  },
  {
    id: "qp-2",
    category: "QPGPT Assistant",
    question: "What if QPGPT doesn't find papers I'm looking for?",
    answer: "If no papers match:\n\n1. You'll see 'No papers found' message\n2. Two options appear:\n   - Upload: Add papers manually\n   - Generate: Create new papers with the Generator\n3. Try different filters:\n   - Different class/standard\n   - Different subject\n   - Different exam type"
  },
  {
    id: "bank-1",
    category: "Question Bank",
    question: "How do I search the Question Bank?",
    answer: "To find papers in the Question Bank:\n\n1. Click 'Question Bank' in sidebar\n2. Use filters on the left:\n   - Class/Standard\n   - Subject\n   - Medium (Language)\n   - Chapter\n3. Search by keywords\n4. View papers in list or grid\n5. Download or preview papers\n6. Papers show difficulty level and marks"
  },
  {
    id: "bank-2",
    category: "Question Bank",
    question: "How do I download a paper?",
    answer: "Downloading is easy:\n\n1. Find the paper you want\n2. Click the Download button (arrow icon)\n3. Paper is saved to your device as PDF\n4. Open and print or view digitally\n\nNote: Only approved papers are available for download."
  },
  {
    id: "upload-1",
    category: "Upload",
    question: "How do I upload question papers?",
    answer: "To upload a paper:\n\n1. Click 'Upload' in sidebar\n2. Fill in details:\n   - Paper Title\n   - Subject\n   - Class/Standard\n   - Medium (Language)\n   - Chapter\n3. Upload PDF file (max 50MB)\n4. Submit for review\n5. Admin will approve/reject\n6. Once approved, it appears in Question Bank"
  },
  {
    id: "issue-1",
    category: "Troubleshooting",
    question: "Why isn't my generated paper downloading?",
    answer: "Common issues and fixes:\n\n1. Check browser blockers (allow popups)\n2. Ensure sufficient storage space\n3. Try a different browser\n4. Refresh the page and try again\n5. Check browser console for errors\n\nIf problem persists, contact support."
  },
  {
    id: "issue-2",
    category: "Troubleshooting",
    question: "Why are my questions not formatting correctly?",
    answer: "Check your question format:\n\n1. Ensure one question per line\n2. For Match Columns: use pipe (|) separator\n3. No special characters at start\n4. Avoid leading/trailing spaces\n5. Use semicolon (;) to separate items in Match questions\n\nPaste plaintext questions without extra formatting."
  },
  {
    id: "issue-3",
    category: "Troubleshooting",
    question: "How long does admin approval take?",
    answer: "Admin approval timeline:\n\n1. Paper submitted immediately\n2. Admins review within 24-48 hours\n3. Status visible in your profile\n4. Notification sent when reviewed\n5. Can view admin notes/feedback\n\nCheck the Approvals page to see status."
  },
  {
    id: "issue-4",
    category: "Troubleshooting",
    question: "Can I edit a paper after uploading?",
    answer: "No - papers cannot be edited after upload. Instead:\n\n1. Generate a new version\n2. Request approval for the new version\n3. Admin will review the latest submission\n4. Previous versions remain accessible\n\nFuture versions may support editing."
  }
];

const categories = ["All", "Generator", "QPGPT Assistant", "Question Bank", "Upload", "Troubleshooting"];

export default function HelpCenter() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredFaqs = selectedCategory === "All" 
    ? faqItems 
    : faqItems.filter(item => item.category === selectedCategory);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="p-6 lg:p-10 bg-gradient-to-b from-background via-muted/5 to-background min-h-screen">
      {/* Header */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
            <HelpCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Help Center
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl ml-0">
          Find answers to common questions about generating question papers, using QPGPT, and managing your question bank.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3 mb-10">
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            onClick={() => setSelectedCategory(category)}
            className="transition-smooth"
            data-testid={`button-category-${category.toLowerCase()}`}
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Quick Start Guide */}
      <Card className="mb-12 border border-primary/20 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent pointer-events-none" />
        <CardHeader className="relative pb-6 border-b border-primary/10">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Zap className="w-5 h-5 text-primary" />
            Quick Start: Generate Your First Question Paper
          </CardTitle>
        </CardHeader>
        <CardContent className="relative space-y-4 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: 1, title: "Go to Generator", desc: "Click 'Generator' in left sidebar" },
              { step: 2, title: "Enter Details", desc: "Add title, subject, class" },
              { step: 3, title: "Paste Questions", desc: "One question per line" },
              { step: 4, title: "Generate & Download", desc: "Select types and difficulty" }
            ].map(item => (
              <div key={item.step} className="p-5 rounded-xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border/50 hover-elevate transition-smooth shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white text-sm font-bold shadow-md">
                    {item.step}
                  </div>
                  <p className="font-bold text-foreground">{item.title}</p>
                </div>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FAQs */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        {filteredFaqs.map(faq => (
          <Card 
            key={faq.id} 
            className="border border-border/40 hover-elevate transition-smooth cursor-pointer bg-gradient-to-br from-card to-card/95 shadow-sm"
            onClick={() => toggleExpand(faq.id)}
            data-testid={`card-faq-${faq.id}`}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <Badge variant="secondary" className="text-xs">{faq.category}</Badge>
                    <p className="text-lg font-semibold">{faq.question}</p>
                  </div>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 text-muted-foreground transition-transform flex-shrink-0 ${
                    expandedId === faq.id ? "rotate-180" : ""
                  }`}
                />
              </div>

              {expandedId === faq.id && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Troubleshooting Tips */}
      <Card className="mt-12 border border-accent/20 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/8 via-transparent to-transparent pointer-events-none" />
        <CardHeader className="relative pb-6 border-b border-accent/10">
          <CardTitle className="flex items-center gap-2 text-xl">
            <AlertCircle className="w-5 h-5 text-accent" />
            Common Issues & Solutions
          </CardTitle>
        </CardHeader>
        <CardContent className="relative space-y-4 pt-6">
          <div className="space-y-3">
            {[
              { issue: "Papers not downloading", solution: "Check browser popup blockers, refresh and retry" },
              { issue: "Questions not formatting", solution: "Ensure one question per line, no special characters" },
              { issue: "QPGPT not finding papers", solution: "Try different filters or generate new papers" },
              { issue: "Upload rejected by admin", solution: "Check admin notes, regenerate with corrections" }
            ].map((item, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-muted/50 border border-border/50">
                <p className="font-medium text-foreground mb-2">{item.issue}</p>
                <p className="text-sm text-muted-foreground">{item.solution}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Still Need Help */}
      <Card className="mt-12 border border-primary/20 text-center p-10 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 shadow-sm overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-5 shadow-md">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Still Need Help?</h3>
          <p className="text-muted-foreground mb-6">Can't find what you're looking for? Contact our support team.</p>
          <a href="/contact" className="inline-block">
            <Button>Contact Us</Button>
          </a>
        </div>
      </Card>
    </div>
  );
}
