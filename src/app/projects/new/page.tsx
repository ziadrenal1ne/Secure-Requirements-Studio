"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Save,
  Loader2,
  CloudCheck,
  Clock,
  PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/wizard/stepper";
import { QuestionCard, type AnswerValue } from "@/components/wizard/question-card";
import { wizardSteps } from "@/lib/mock-data";
import type { WizardQuestion } from "@/lib/types";

interface FlatItem {
  stepIndex: number;
  stepId: string;
  question: WizardQuestion;
}

function buildFlatList(answers: Record<string, AnswerValue>): FlatItem[] {
  const flat: FlatItem[] = [];
  wizardSteps.forEach((step, stepIndex) => {
    step.questions.forEach((q) => {
      flat.push({ stepIndex, stepId: step.id, question: q });
      q.followUps?.forEach((fu) => {
        const ans = answers[q.id];
        const triggered = Array.isArray(ans) ? ans.includes(fu.triggerOptionId) : ans === fu.triggerOptionId;
        if (triggered) {
          flat.push({ stepIndex, stepId: step.id, question: fu.question });
        }
      });
    });
  });
  return flat;
}

export default function NewProjectWizardPage() {
  const [answers, setAnswers] = React.useState<Record<string, AnswerValue>>({});
  const [currentId, setCurrentId] = React.useState(wizardSteps[0].questions[0].id);
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "saved">("idle");
  const [finished, setFinished] = React.useState(false);
  const mounted = React.useRef(false);

  const flatList = React.useMemo(() => buildFlatList(answers), [answers]);
  const currentIndex = Math.max(0, flatList.findIndex((i) => i.question.id === currentId));
  const current = flatList[currentIndex];
  const isLast = currentIndex === flatList.length - 1;
  const progress = Math.round(((currentIndex + 1) / flatList.length) * 100);
  const secondsLeft = (flatList.length - currentIndex - 1) * 35;
  const minutesLeft = Math.max(1, Math.round(secondsLeft / 60));

  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    setSaveStatus("saving");
    const t = setTimeout(() => setSaveStatus("saved"), 700);
    return () => clearTimeout(t);
  }, [answers]);

  function goNext() {
    if (isLast) {
      setFinished(true);
      return;
    }
    setCurrentId(flatList[currentIndex + 1].question.id);
  }

  function goPrevious() {
    if (currentIndex > 0) setCurrentId(flatList[currentIndex - 1].question.id);
  }

  const projectNameAnswer = answers["q-nom-projet"];
  const displayName = typeof projectNameAnswer === "string" && projectNameAnswer.trim() ? projectNameAnswer : "Nouveau projet";

  if (finished) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-lg"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <PartyPopper className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-xl font-semibold">Questionnaire complété</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Vos réponses ont été enregistrées. L&apos;équipe technique peut maintenant consulter le résumé du projet
            et générer le cahier des charges détaillé.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/dashboard" className="flex-1">
              <Button variant="secondary" className="w-full">Retour au tableau de bord</Button>
            </Link>
            <Link href="/projects/pgb-almoutmir/summary" className="flex-1">
              <Button className="w-full gap-2">
                Voir le résumé
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 border-b border-border bg-surface/80 px-4 backdrop-blur-md lg:px-8">
        <Link href="/dashboard" className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
          <X className="h-4.5 w-4.5" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{displayName}</p>
          <p className="text-xs text-muted-foreground">Nouveau projet</p>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <Clock className="h-3.5 w-3.5" />
            ~{minutesLeft} min restantes
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Enregistrement…
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="flex items-center gap-1.5 text-accent">
                <CloudCheck className="h-3.5 w-3.5" /> Enregistré
              </span>
            )}
          </div>
          <Button variant="secondary" size="sm" className="hidden gap-1.5 sm:flex" onClick={() => setSaveStatus("saved")}>
            <Save className="h-3.5 w-3.5" />
            Enregistrer le brouillon
          </Button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 lg:px-0">
        <Stepper steps={wizardSteps} currentStepIndex={current.stepIndex} progress={progress} />

        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {wizardSteps[current.stepIndex].title} · Question {currentIndex + 1} sur {flatList.length}
        </p>

        <div className="mt-3">
          <AnimatePresence mode="wait">
            <QuestionCard
              key={current.question.id}
              question={current.question}
              value={answers[current.question.id] ?? (current.question.type === "checkbox" || current.question.type === "cards" || current.question.type === "tags" ? [] : "")}
              onChange={(v) => setAnswers((prev) => ({ ...prev, [current.question.id]: v }))}
            />
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={goPrevious} disabled={currentIndex === 0} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Précédent
          </Button>
          <Button onClick={goNext} className="gap-2">
            {isLast ? "Terminer" : "Suivant"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
