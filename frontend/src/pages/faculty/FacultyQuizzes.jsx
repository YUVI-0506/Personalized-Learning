import { useState } from "react";

import { FPanel, FTable } from "./shared.jsx";

export default function FacultyQuizzes({ faculty, runAiTool, department }) {
  const [topic, setTopic] = useState("DBMS normalization");
  const [generated, setGenerated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newQuiz, setNewQuiz] = useState({ title: "", subject: "", difficulty: "Medium" });

  async function generateQuiz() {
    setLoading(true);
    const result = await runAiTool("quiz", { topic, difficulty: "Medium", department: department.shortName });
    setGenerated(result);
    setLoading(false);
  }

  return (
    <div className="grid gap-5">
      <FPanel title="Quiz Creation" subtitle="Department scoped">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            placeholder="Quiz title"
            value={newQuiz.title}
            onChange={(e) => setNewQuiz((c) => ({ ...c, title: e.target.value }))}
          />
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            placeholder="Subject"
            value={newQuiz.subject}
            onChange={(e) => setNewQuiz((c) => ({ ...c, subject: e.target.value }))}
          />
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            value={newQuiz.difficulty}
            onChange={(e) => setNewQuiz((c) => ({ ...c, difficulty: e.target.value }))}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>
        <button className="mt-3 rounded-md bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950" type="button">
          Publish Quiz to {department.shortName}
        </button>
      </FPanel>

      <FPanel title="Question Bank" subtitle="Reusable items">
        <FTable
          columns={[
            { key: "category", label: "Category" },
            { key: "question", label: "Question" },
            { key: "difficulty", label: "Difficulty" },
          ]}
          rows={faculty.questionBank}
        />
      </FPanel>

      <FPanel
        title="AI Quiz Generator"
        subtitle="Instant department quizzes"
        action={
          <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-amber-500 dark:text-slate-950" disabled={loading} onClick={generateQuiz} type="button">
            {loading ? "Generating…" : "Generate"}
          </button>
        }
      >
        <input
          className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        {generated?.questions?.map((q, i) => (
          <div key={i} className="mb-2 rounded-md border border-slate-200 p-3 text-sm dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200">{q.question}</p>
            <p className="mt-1 text-slate-500">{q.answer}</p>
          </div>
        ))}
      </FPanel>
    </div>
  );
}
