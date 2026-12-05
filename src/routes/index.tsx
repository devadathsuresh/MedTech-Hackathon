import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Copy,
  FileText,
  Heart,
  HeartPulse,
  Info,
  LockKeyhole,
  MessageCircle,
  Moon,
  Pill,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  TriangleAlert,
  Type,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClearDischarge — Plain-English Hospital Recovery Hub" },
      {
        name: "description",
        content:
          "Understand your hospital discharge letter with a private, plain-English recovery plan, medication tracker and guidance for family carers. Client-side demonstration.",
      },
      { property: "og:title", content: "ClearDischarge — Plain-English Hospital Recovery Hub" },
      {
        property: "og:description",
        content:
          "A clearer recovery plan, daily medication checklist and safe answers about your discharge letter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClearDischarge,
});

export const SAMPLE_LETTER =
  "DISCHARGE SUMMARY — Royal Victoria Hospital, Belfast. Patient: Margaret Reid (DOB: 14/03/1954, HCN: 482 910 3821). Diagnosis: Acute decompensated heart failure (HFrEF) secondary to community-acquired pneumonia. Course: Treated with IV furosemide and co-amoxiclav; weaned to oral therapy. Euvolemic on discharge. Medications: 1) Furosemide 40mg PO BD (DOSE INCREASED from 20mg OD). 2) Apixaban 5mg PO BD (NEW - for paroxysmal AF). 3) Ramipril 2.5mg PO OD (UNCHANGED). 4) Ibuprofen 400mg PRN (STOPPED - avoid NSAIDs due to renal function/bleeding risk). Follow-up: GP to check U&Es and eGFR in 7 days. Daily weights; advise patient to monitor for worsening peripheral oedema, orthopnoea, or haemoptysis.";
export const FALLBACK =
  "I can only answer questions based on your discharge letter. Please contact your GP, pharmacist, or NHS 111 for medical advice.";
export function redactLetter(text: string) {
  return text
    .replace(/(Patient:\s*)[^()\n]+(?=\s*\()/gi, "$1[NAME REMOVED] ")
    .replace(/(DOB:\s*)[\d/.-]+/gi, "$1[DOB REMOVED]")
    .replace(/((?:HCN|Health\s*&\s*Care\s*Number):\s*)\d[\d\s]*/gi, "$1[HCN REMOVED]");
}
export function isSupportedLetter(text: string) {
  const normalise = (s: string) => redactLetter(s).replace(/\s+/g, " ").trim().toLowerCase();
  return normalise(text) === normalise(SAMPLE_LETTER);
}
export function answerQuestion(question: string, letter: string) {
  if (!isSupportedLetter(letter)) return FALLBACK;
  const q = question.toLowerCase();
  if (/chest pain|coughing.{0,8}blood|cough up blood|faint|severe.{0,20}(breath|breathing)/.test(q))
    return "Chest pain, sudden severe shortness of breath, coughing up blood or fainting need immediate help. Call 999 or go to A&E immediately. Do not wait for an answer here.";
  if (/ibuprofen|nsaid|headache/.test(q))
    return "Do NOT take ibuprofen or similar anti-inflammatory painkillers. Your discharge letter says to stop ibuprofen because it can upset your kidneys and increase bleeding risk with apixaban. Ask your pharmacist or GP which pain relief is safe for you.";
  if (/blood test|kidney|egfr|u&es|follow.up/.test(q))
    return "Your GP should check your kidneys and the salts in your blood within 7 days of discharge. Book a routine blood test with your GP. Your letter does not give an exact appointment date.";
  if (/oedema|edema|swelling|swollen/.test(q))
    return "Peripheral oedema means swelling, usually in your ankles, feet or legs, caused by extra fluid. If your ankles become more swollen or you feel slightly more breathless, contact your GP or pharmacist.";
  if (/weight|weigh|2kg/.test(q))
    return "Weigh yourself every morning before breakfast and write it down. If you gain more than 2kg (about 4 lbs) in 2 days, call your GP or pharmacist. This can mean fluid is building up again.";
  if (/apixaban|blood thinner/.test(q))
    return "Apixaban is your new blood thinner. It helps prevent blood clots because your heart sometimes beats irregularly. Your letter says 5mg by mouth twice a day: in the morning and evening. Do not change your dose without speaking to your clinician.";
  if (/furosemide|water tablet/.test(q))
    return "Furosemide is a water tablet that helps your body get rid of extra fluid. Your dose has increased from 20mg once a day to 40mg twice a day, by mouth. Needing the toilet more often is expected. Confirm dose timings with your pharmacist.";
  if (/\bbd\b|twice/.test(q))
    return "BD means twice a day. In this letter, furosemide and apixaban are taken by mouth in the morning and evening. PO means by mouth, and OD means once a day.";
  if (/ramipril/.test(q))
    return "Ramipril helps keep your blood pressure steady. Your dose is unchanged: 2.5mg by mouth once a day. Follow your prescription label and ask your pharmacist if you are unsure.";
  if (/\bod\b|\bpo\b|abbreviation/.test(q))
    return "PO means by mouth. OD means once a day. BD means twice a day. Follow your prescription label and confirm anything unclear with your pharmacist.";
  return FALLBACK;
}
export const MEDICINES = [
  {
    name: "Furosemide",
    dose: "40mg",
    status: "DOSE INCREASED",
    statusClass: "status-increased",
    purpose: "Water tablet to stop fluid build-up.",
    periods: ["Morning", "Evening"],
  },
  {
    name: "Apixaban",
    dose: "5mg",
    status: "NEW",
    statusClass: "status-new",
    purpose: "Blood thinner to protect against clots.",
    periods: ["Morning", "Evening"],
  },
  {
    name: "Ramipril",
    dose: "2.5mg",
    status: "UNCHANGED",
    statusClass: "status-unchanged",
    purpose: "Helps keep blood pressure steady.",
    periods: ["Morning"],
  },
];
export const FOLLOW_UP = [
  "Book a routine blood test (kidney check) with your GP within 7 days.",
  "Weigh yourself every morning before breakfast and write it down.",
  "Share this recovery plan with a family member or carer.",
];
export const HELP = [
  {
    level: "green",
    title: "Normal recovery",
    label: "Keep following your plan",
    text: "Feeling tired for a week or two, or needing the toilet more often after your water tablet.",
    result:
      "Keep following your discharge plan. If symptoms change or you are worried, contact your GP or pharmacist.",
  },
  {
    level: "amber",
    title: "Call your GP or pharmacist",
    label: "Get advice promptly",
    text: "Gaining more than 2kg (4 lbs) in 2 days, more swollen ankles, or feeling slightly more breathless.",
    result:
      "Contact your GP or pharmacist promptly. If you cannot reach them, use your local urgent care service. If symptoms become severe, call 999.",
  },
  {
    level: "red",
    title: "Call 999 or go to A&E",
    label: "Get help immediately",
    text: "Chest pain, sudden severe shortness of breath, coughing up blood, or fainting.",
    result: "Call 999 or go to A&E immediately. Do not wait or drive yourself if you feel unwell.",
  },
];
const QUICK_QUESTIONS = [
  "What is peripheral oedema?",
  "Can I take ibuprofen for a headache?",
  "When is my next blood test?",
  "What does 'BD' mean on my prescription?",
];
type ChatMessage = { role: "user" | "assistant"; text: string };

function ClearDischarge() {
  const [letter, setLetter] = useState("");
  const [privacy, setPrivacy] = useState(true);
  const [showRedacted, setShowRedacted] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [view, setView] = useState<"input" | "hub">("input");
  const [tab, setTab] = useState<"plan" | "chat">("plan");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compare, setCompare] = useState(false);
  const [taken, setTaken] = useState<string[]>([]);
  const [followUp, setFollowUp] = useState<number[]>([]);
  const [helpLevel, setHelpLevel] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [readOnly, setReadOnly] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (window.location.hash === "#shared-recovery=sample-v1") {
      setReadOnly(true);
      setLetter(redactLetter(SAMPLE_LETTER));
      setView("hub");
    }
    setShareLink(`${window.location.origin}/#shared-recovery=sample-v1`);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
  useEffect(() => {
    if (view === "hub") headingRef.current?.focus();
  }, [view]);
  useEffect(() => {
    if (messages.length)
      messagesEnd.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "nearest",
      });
  }, [messages]);

  function translate() {
    setError("");
    if (!letter.trim()) {
      setError("Paste your discharge letter or load the sample letter first.");
      return;
    }
    setLoading(true);
    timerRef.current = setTimeout(() => {
      setLoading(false);
      if (!isSupportedLetter(letter)) {
        setError(
          "This demonstration can safely translate only the sample UK letter. Load the sample to explore a recovery plan. For your own letter, ask your clinical team to explain it.",
        );
        return;
      }
      if (privacy) {
        setLetter(redactLetter(letter));
        setShowRedacted(true);
      }
      setTaken([]);
      setFollowUp([]);
      setMessages([]);
      setHelpLevel("");
      setTab("plan");
      setView("hub");
    }, 1500);
  }
  function ask(text: string) {
    if (!text.trim()) return;
    setMessages((current) => [
      ...current,
      { role: "user", text: text.trim() },
      { role: "assistant", text: answerQuestion(text, letter) },
    ]);
    setQuestion("");
  }
  function toggleTaken(key: string) {
    setTaken((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    );
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success("Link copied — ready to share with your carer.");
    } catch {
      toast.error("Could not copy automatically. Select and copy the link above.");
    }
  }
  function backToLetter() {
    setView("input");
    setCompare(false);
  }

  return (
    <div className={`app ${largeText ? "large-text" : ""}`}>
      <Toaster position="bottom-right" />
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-symbol">
              <HeartPulse size={29} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div>
              <div className="brand-name">
                Clear<span>Discharge</span>
              </div>
              <p className="brand-subtitle">Plain-English Hospital Recovery Hub</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="text-switch">
              <Type size={19} aria-hidden="true" />
              <label htmlFor="large-text">Large Text</label>
              <Switch id="large-text" checked={largeText} onCheckedChange={setLargeText} />
            </div>
            <Button variant="outline" onClick={() => setShareOpen(true)} disabled={view !== "hub"}>
              <Share2 size={18} />
              Share with Carer
            </Button>
          </div>
        </div>
      </header>
      {!readOnly && (
        <div className="step-bar" aria-label="Your recovery journey">
          <div className="steps">
            <div className={`step ${view === "input" ? "active" : ""}`}>
              <span className="step-number">{view === "hub" ? <Check size={14} /> : "1"}</span>Your
              discharge letter
            </div>
            <span className="step-line" />
            <div className={`step ${view === "hub" ? "active" : ""}`}>
              <span className="step-number">2</span>Your recovery plan
            </div>
            <span className="step-line" />
            <div className="step">
              <Heart size={17} className="text-success" aria-hidden="true" />
              <span>A clearer recovery</span>
            </div>
          </div>
        </div>
      )}
      <main className="main-content">
        {view === "input" ? (
          <div className="view-enter">
            <div className="eyebrow">
              <ShieldCheck size={15} />A little clarity. A lot of reassurance.
            </div>
            <h1 className="page-title">Your discharge, in plain English.</h1>
            <p className="page-intro">
              Hospital letters can be hard to understand. Let’s turn yours into a clear,
              <br className="hidden md:block" /> simple plan for feeling better at home.
            </p>
            <div className="input-layout">
              <section className="letter-tool" aria-labelledby="letter-heading">
                <div className="tool-top">
                  <h2 id="letter-heading" className="section-heading icon-title">
                    <FileText size={22} />
                    Start with your letter
                  </h2>
                  <span className="demo-badge">INTERACTIVE DEMO</span>
                </div>
                <p className="small-muted">
                  Paste your discharge summary, or try our sample below.
                </p>
                <Button
                  variant="clinical"
                  className="mt-5 w-full"
                  onClick={() => {
                    setLetter(SAMPLE_LETTER);
                    setShowRedacted(false);
                    setError("");
                  }}
                  disabled={loading}
                >
                  <FileText size={18} />
                  Load Sample UK Discharge Letter
                  <ChevronRight size={17} className="ml-auto" />
                </Button>
                <label className="letter-label" htmlFor="discharge-letter">
                  Your hospital discharge summary
                </label>
                <textarea
                  id="discharge-letter"
                  className={`letter-input ${showRedacted && privacy ? "redacted" : ""}`}
                  placeholder="Paste the text from your hospital discharge letter here…"
                  value={showRedacted && privacy ? redactLetter(letter) : letter}
                  onChange={(e) => {
                    setLetter(e.target.value);
                    setError("");
                  }}
                  readOnly={loading}
                  aria-describedby="privacy-description input-error"
                />
                <div className="privacy-control">
                  <input
                    id="privacy-mode"
                    type="checkbox"
                    checked={privacy}
                    disabled={loading}
                    onChange={(e) => {
                      setPrivacy(e.target.checked);
                      setShowRedacted(e.target.checked);
                    }}
                  />
                  <label htmlFor="privacy-mode">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck size={16} className="text-success" />
                      Privacy Mode{" "}
                      <span className="font-normal text-success">
                        {privacy ? "is on" : "is off"}
                      </span>
                    </span>
                    <p id="privacy-description">
                      Automatically strip patient name, DOB, and Health &amp; Care Number before
                      processing.
                    </p>
                  </label>
                </div>
                {showRedacted && privacy && letter && (
                  <p className="mt-3 text-sm text-success" role="status">
                    Personal details are redacted in the letter above.
                  </p>
                )}
                {error && (
                  <p id="input-error" className="error-note" role="alert">
                    {error}
                  </p>
                )}
                <Button
                  size="lg"
                  className="translate-action"
                  onClick={translate}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="loading-icon" />
                      De-identifying &amp; Translating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={19} />
                      Translate My Discharge Plan
                      <ArrowRight size={20} className="ml-auto" />
                    </>
                  )}
                </Button>
                <p className="local-note">
                  <LockKeyhole size={13} />
                  Your letter stays on this device. Nothing is uploaded.
                </p>
              </section>
              <aside className="preview-column" aria-label="Your recovery plan overview">
                <h2 className="preview-heading">A plan you can feel confident about</h2>
                <div className="preview-item">
                  <div className="preview-icon">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <h3>Understand what happened</h3>
                    <p>Your hospital stay, explained in everyday words.</p>
                  </div>
                </div>
                <div className="preview-item">
                  <div className="preview-icon">
                    <Pill size={22} />
                  </div>
                  <div>
                    <h3>Keep medicines on track</h3>
                    <p>Know what to take, when to take it, and what’s changed.</p>
                  </div>
                </div>
                <div className="preview-item">
                  <div className="preview-icon">
                    <HeartPulse size={22} />
                  </div>
                  <div>
                    <h3>Know when to get help</h3>
                    <p>Clear signs to look out for, with the right next step.</p>
                  </div>
                </div>
                <div className="preview-item">
                  <div className="preview-icon">
                    <CalendarDays size={22} />
                  </div>
                  <div>
                    <h3>Take it one day at a time</h3>
                    <p>A simple checklist for your first 7 days at home.</p>
                  </div>
                </div>
                <div className="reassurance">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Heart size={17} />
                    For you, and the people who care
                  </div>
                  <p>A little less worry. A little more confidence in the next step.</p>
                </div>
              </aside>
            </div>
            <div className="bottom-trust">
              <span>
                <ShieldCheck size={16} />
                Private by design
              </span>
              <span>
                <CheckCircle2 size={16} />
                Made for patients &amp; carers
              </span>
              <span>
                <Activity size={16} />
                UK discharge letter sample
              </span>
            </div>
          </div>
        ) : (
          <div className="view-enter">
            <div className="hub-top">
              <div>
                <div className="eyebrow">
                  <CheckCircle2 size={15} />
                  {readOnly ? "Shared recovery summary · read-only" : "Your letter, made clearer"}
                </div>
                <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
                  Your recovery plan
                </h1>
                <p className="page-intro">
                  One step at a time. Here’s your plan for the next 7 days.
                </p>
              </div>
              {!readOnly && (
                <Button variant="outline" onClick={backToLetter}>
                  <ArrowLeft />
                  Back to Letter
                </Button>
              )}
            </div>
            <p className="small-muted mb-4">
              <Info size={16} className="inline mr-1.5" />
              Sample plan · Based on the Royal Victoria Hospital discharge letter. Follow your
              prescription label.
            </p>
            <div className="hub-tabs" role="tablist" aria-label="Recovery hub">
              <Button
                id="plan-tab"
                role="tab"
                variant="ghost"
                aria-selected={tab === "plan"}
                aria-controls="plan-panel"
                onClick={() => setTab("plan")}
              >
                <ClipboardCheck />
                My Recovery Plan
              </Button>
              <Button
                id="chat-tab"
                role="tab"
                variant="ghost"
                aria-selected={tab === "chat"}
                aria-controls="chat-panel"
                onClick={() => setTab("chat")}
              >
                <MessageCircle />
                Ask About My Discharge
              </Button>
            </div>
            {tab === "plan" ? (
              <div id="plan-panel" role="tabpanel" aria-labelledby="plan-tab">
                <section className="hub-section" aria-labelledby="happened-title">
                  <div className="section-title-row">
                    <h2 id="happened-title" className="section-heading icon-title">
                      <BookOpen />
                      What happened
                    </h2>
                    <div className="text-switch">
                      <label htmlFor="compare-letter">Compare Original Jargon</label>
                      <Switch id="compare-letter" checked={compare} onCheckedChange={setCompare} />
                    </div>
                  </div>
                  <ul className="summary-list">
                    <li>
                      <CheckCircle2 />
                      <span>
                        You were treated for a chest infection that caused extra fluid to build up
                        around your heart and lungs.
                      </span>
                    </li>
                    <li>
                      <CheckCircle2 />
                      <span>
                        You were given water tablets and antibiotics in hospital, and your breathing
                        and fluid levels are now back to normal.
                      </span>
                    </li>
                    <li>
                      <CheckCircle2 />
                      <span>
                        Your medications have been updated to keep your heart steady and prevent
                        blood clots.
                      </span>
                    </li>
                  </ul>
                  {compare && (
                    <div className="jargon-box">
                      <strong>Original discharge wording</strong>
                      <p className="mt-2">{redactLetter(letter)}</p>
                    </div>
                  )}
                </section>
                <section className="hub-section" aria-labelledby="medicine-title">
                  <div className="section-title-row">
                    <h2 id="medicine-title" className="section-heading icon-title">
                      <Pill />
                      Daily medication tracker
                    </h2>
                    <div className="progress-row">
                      <span>
                        Today’s progress{" "}
                        <strong className="text-foreground">{taken.length}/5</strong>
                      </span>
                      <progress
                        aria-label="Today's medication progress"
                        value={taken.length}
                        max={5}
                      />
                    </div>
                  </div>
                  <p className="small-muted mb-4">
                    Take the prescribed dose by mouth. Morning and evening doses are shown below;
                    confirm tablet strength and timings with your pharmacist.
                  </p>
                  <div className="medication-grid">
                    {["Morning", "Evening"].map((period) => (
                      <div key={period}>
                        <h3 className="period-title">
                          {period === "Morning" ? <Sun size={20} /> : <Moon size={20} />}
                          {period}
                        </h3>
                        {MEDICINES.filter((med) => med.periods.includes(period)).map((med) => {
                          const key = `${period}-${med.name}`;
                          return (
                            <label
                              key={key}
                              className={`medication-item ${taken.includes(key) ? "checked" : ""}`}
                            >
                              <input
                                type="checkbox"
                                checked={taken.includes(key)}
                                onChange={() => toggleTaken(key)}
                                disabled={readOnly}
                                aria-label={`${period} ${med.name} ${med.dose}`}
                              />
                              <span>
                                <span className="medication-name">
                                  {med.name} {med.dose}
                                  <span className={`status-badge ${med.statusClass}`}>
                                    {med.status}
                                  </span>
                                </span>
                                <p>{med.purpose}</p>
                                <p>
                                  Take {med.dose} by mouth{" "}
                                  {period === "Morning" ? "in the morning" : "in the evening"}.
                                </p>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="stopped-alert" role="note">
                    <TriangleAlert size={22} />
                    <div>
                      <h3>STOPPED MEDICATION: Ibuprofen</h3>
                      <p>
                        Do NOT take Ibuprofen or similar painkillers. They can upset your kidneys
                        and clash with your new blood thinner.
                      </p>
                    </div>
                  </div>
                </section>
                <section className="hub-section" aria-labelledby="help-title">
                  <div className="section-title-row">
                    <h2 id="help-title" className="section-heading icon-title">
                      <HeartPulse />
                      When to get help
                    </h2>
                    <span className="small-muted">
                      Trust how you feel. Ask for help if you’re worried.
                    </span>
                  </div>
                  <div className="help-grid">
                    {HELP.map((item) => (
                      <Button
                        variant="ghost"
                        key={item.level}
                        className={`help-card ${item.level}`}
                        aria-pressed={helpLevel === item.level}
                        onClick={() => setHelpLevel(helpLevel === item.level ? "" : item.level)}
                      >
                        <span className="flex items-center gap-2 text-xs font-bold uppercase">
                          {item.level === "green" ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            <TriangleAlert size={18} />
                          )}
                          {item.level} · {item.label}
                        </span>
                        <h3>
                          {item.title}
                          {item.level === "red" && " immediately"}
                        </h3>
                        <p>{item.text}</p>
                      </Button>
                    ))}
                  </div>
                  {helpLevel && (
                    <p className="help-result" role="status">
                      {HELP.find((item) => item.level === helpLevel)?.result}
                    </p>
                  )}
                </section>
                <section className="hub-section" aria-labelledby="followup-title">
                  <div className="section-title-row">
                    <h2 id="followup-title" className="section-heading icon-title">
                      <CalendarDays />
                      Your 7-day follow-up checklist
                    </h2>
                    <span className="small-muted">{followUp.length} of 3 complete</span>
                  </div>
                  <div className="checklist">
                    {FOLLOW_UP.map((task, i) => (
                      <label key={task}>
                        <input
                          type="checkbox"
                          checked={followUp.includes(i)}
                          disabled={readOnly}
                          onChange={() =>
                            setFollowUp((current) =>
                              current.includes(i)
                                ? current.filter((n) => n !== i)
                                : [...current, i],
                            )
                          }
                        />
                        <span>{task}</span>
                        {followUp.includes(i) && (
                          <Check size={18} className="ml-auto shrink-0 text-success" />
                        )}
                      </label>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              <div
                id="chat-panel"
                role="tabpanel"
                aria-labelledby="chat-tab"
                className="chat-layout"
              >
                <div className="chat-welcome">
                  <MessageCircle size={24} />
                  <div>
                    <h2 className="section-heading">A clearer answer, a little less worry.</h2>
                    <p className="mt-2">
                      What would you like to understand about your discharge letter?
                    </p>
                    <p className="small-muted mt-2">
                      Answers are based only on this sample letter, not on a medical assessment.
                    </p>
                  </div>
                </div>
                <div className="question-chips">
                  {QUICK_QUESTIONS.map((q) => (
                    <Button key={q} variant="outline" onClick={() => ask(q)}>
                      {q}
                      <ArrowRight size={15} />
                    </Button>
                  ))}
                </div>
                <div
                  className="chat-messages"
                  role="log"
                  aria-live="polite"
                  aria-label="Discharge questions and answers"
                >
                  {messages.map((msg, i) => (
                    <div key={i} className={`chat-message ${msg.role}`}>
                      <strong>{msg.role === "user" ? "YOU" : "CLEARDISCHARGE"}</strong>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                  <div ref={messagesEnd} />
                </div>
                <form
                  className="chat-input"
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(question);
                  }}
                >
                  <label htmlFor="question" className="sr-only">
                    Ask about your discharge letter
                  </label>
                  <input
                    id="question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about your discharge letter…"
                    maxLength={1000}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!question.trim()}
                    aria-label="Send question"
                    title="Send question"
                  >
                    <Send />
                  </Button>
                </form>
              </div>
            )}
          </div>
        )}
      </main>
      <footer className="safety-footer">
        <ShieldCheck size={16} />
        <p>
          ClearDischarge translates clinician-approved letters into plain English. It does not
          diagnose or replace medical advice.
        </p>
      </footer>
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <div className="preview-icon">
            <Share2 size={22} />
          </div>
          <DialogTitle>Share with someone who cares</DialogTitle>
          <DialogDescription className="text-base">
            Your carer can view an anonymous, read-only copy of this sample recovery plan. The link
            does not include your letter, personal details, or completed checkboxes.
          </DialogDescription>
          <label htmlFor="share-link" className="font-semibold">
            Read-only summary link
          </label>
          <input
            id="share-link"
            className="share-link"
            value={shareLink}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <Button onClick={copyLink}>
            <Copy />
            Copy Link
          </Button>
          <p className="small-muted flex items-center gap-2">
            <LockKeyhole size={16} />
            Only share with people you trust.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
