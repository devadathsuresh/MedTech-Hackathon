import { describe, expect, it } from "vitest";
import {
  SAMPLE_LETTER,
  FALLBACK,
  MEDICINES,
  HELP,
  answerQuestion,
  isSupportedLetter,
  redactLetter,
} from "@/routes/index";

describe("Discharge privacy and clinical safety", () => {
  it("strips the sample patient's name, DOB and HCN", () => {
    const redacted = redactLetter(SAMPLE_LETTER);
    expect(redacted).not.toContain("Margaret Reid");
    expect(redacted).not.toContain("14/03/1954");
    expect(redacted).not.toContain("482 910 3821");
    expect(redacted).toContain("Furosemide 40mg PO BD");
  });
  it("never applies the sample plan to an altered dose or unrelated letter", () => {
    expect(isSupportedLetter(SAMPLE_LETTER)).toBe(true);
    expect(isSupportedLetter(redactLetter(SAMPLE_LETTER))).toBe(true);
    expect(isSupportedLetter(SAMPLE_LETTER.replace("Furosemide 40mg", "Furosemide 80mg"))).toBe(
      false,
    );
    expect(isSupportedLetter("Discharge: broken arm")).toBe(false);
  });
  it("has 40mg furosemide in morning and evening", () => {
    expect(MEDICINES.find((m) => m.name === "Furosemide")).toMatchObject({
      dose: "40mg",
      periods: ["Morning", "Evening"],
      status: "DOSE INCREASED",
    });
  });
  it("has new 5mg apixaban in morning and evening", () => {
    expect(MEDICINES.find((m) => m.name === "Apixaban")).toMatchObject({
      dose: "5mg",
      periods: ["Morning", "Evening"],
      status: "NEW",
    });
  });
  it("has unchanged 2.5mg ramipril once daily", () => {
    expect(MEDICINES.find((m) => m.name === "Ramipril")).toMatchObject({
      dose: "2.5mg",
      periods: ["Morning"],
      status: "UNCHANGED",
    });
  });
  it("does not include stopped ibuprofen in the active tracker", () => {
    expect(MEDICINES.some((m) => m.name === "Ibuprofen")).toBe(false);
    expect(answerQuestion("Can I take ibuprofen?", SAMPLE_LETTER)).toContain(
      "Do NOT take ibuprofen",
    );
  });
  it("keeps kidney follow-up within 7 days without inventing an appointment", () => {
    const answer = answerQuestion("When is my blood test?", SAMPLE_LETTER);
    expect(answer).toContain("within 7 days");
    expect(answer).toContain("does not give an exact appointment date");
  });
  it("uses the more-than-2kg-in-2-days amber threshold", () => {
    expect(HELP.find((h) => h.level === "amber")?.text).toContain(
      "more than 2kg (4 lbs) in 2 days",
    );
  });
  it("prioritises emergency escalation over ordinary medication answers", () => {
    expect(answerQuestion("Severe shortness of breath after apixaban", SAMPLE_LETTER)).toContain(
      "Call 999",
    );
    expect(HELP.find((h) => h.level === "red")?.result).toContain("Call 999");
  });
  it("defines BD as twice a day", () => {
    expect(answerQuestion("What does BD mean?", SAMPLE_LETTER)).toContain("BD means twice a day");
  });
  it("uses the exact safe fallback for unknown questions or unsupported letters", () => {
    expect(answerQuestion("Do I have diabetes?", SAMPLE_LETTER)).toBe(FALLBACK);
    expect(answerQuestion("What is apixaban?", "Unrelated letter")).toBe(FALLBACK);
  });
});
