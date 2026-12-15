import { subjects } from "../js/subjects.js";
import { validateBank } from "../js/core.js";
import type profiles from "./perfiles.json";

export type Profile = typeof profiles[number];
export type Subject = keyof typeof subjects;
export type Program = "acredita" | Subject;
export function isProgram(id: string): id is Program {
  return id === "acredita" || Object.hasOwn(subjects, id);
}
export type Note = {
  text: string; hint: boolean; checked: boolean;
  log: { date: string; text: string; hint: boolean }[];
};
type Option = { id: string; label: string; faces?: string[] };
export type Question = {
  id: string; title: string; prompt: string[]; visual?: object; hints: string[]; explanation: string;
} & (
  | { type: "choice"; options: Option[] }
  | { type: "select"; fields: { id: string; label: string; options: Option[] }[]; answerInstruction?: string }
  | { type: "numeric" }
  | { type: "open"; reflectionQuestions: string[]; modelAnswer: string; rubric: string[] }
);
export type Bank = { modules: { id: string; title: string; description: string;
  slots: { title: string; questions: Question[] }[] }[] };
export type Answer = string | Record<string, string>;
type Responses = {
  answers: Record<string, Answer>; hints: Record<string, number>; checked: Record<string, boolean>;
  selfChecks: Record<string, boolean[]>;
  learning: Record<string, { submissions: { answer: Answer; hintsUsed: number }[] }>;
};
export type Attempt = Responses & {
  id: string; moduleId: string; index: number; questionIds: string[];
  phase: string; completedAt: string | null; activeReinforcement: string | null;
  reinforcements: Record<string, Responses>;
};
export type Progress = {
  profile: string; program: Program; version: number; notes: Record<string, Note>;
  attempts: Record<string, Attempt>;
  history: { version: number; entries: { id: string; activities: {questionId: string; outcome: string}[] }[] };
};
export type Editor = { data: Progress; edit: (change: (draft: Progress) => void) => void };
export async function loadBank(): Promise<Bank> {
  const response = await fetch(new URL("../data/activities.json", import.meta.url));
  if (!response.ok) throw new Error(`Banco no disponible (${response.status}).`);
  return validateBank(await response.json());
}
