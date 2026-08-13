# ⚔️ AI Battle Arena — Multi-Agent LLM Comparison System

A full-stack application where **multiple LLMs compete** to solve the same problem, and a **judge AI evaluates and scores** their responses in real time. Built with LangGraph's state-graph orchestration for structured, parallel multi-agent workflows.

---

## 🎯 What It Does

1. User submits a problem/prompt.
2. Two different LLMs (**Mistral** and **Cohere**) generate solutions **in parallel**.
3. A third LLM (**Gemini**) acts as an impartial **judge** — scoring each solution out of 10 with reasoning.
4. The frontend renders both solutions side-by-side with markdown/code formatting, scores, and judge reasoning.

This isn't a simple API wrapper — it's a **directed state graph** where each node has a clear responsibility, state flows predictably, and the judge returns a strictly validated structured output (via Zod schemas), not free-form text.

---

## 🏗️ Architecture

```
User Prompt
     │
     ▼
┌─────────────────────┐
│   START              │
└─────────┬────────────┘
          ▼
┌─────────────────────────────┐
│   solutionNode               │
│   ├── Mistral (parallel) ────┤──▶ solution_1
│   └── Cohere  (parallel) ────┤──▶ solution_2
└─────────┬────────────────────┘
          ▼
┌─────────────────────────────┐
│   judgeNode                  │
│   Gemini scores both         │
│   solutions (0–10) with      │
│   structured reasoning       │
└─────────┬────────────────────┘
          ▼
┌─────────────────────┐
│   END                 │
└───────────────────────┘
```

Built using **LangGraph's `StateGraph`** — state is typed and validated with **Zod**, so every node reads/writes a predictable shape instead of passing around loose objects.

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Orchestration | `LangGraph` (`StateGraph`, typed state schema) |
| LLM Framework | `LangChain` (`createAgent`, structured response strategy) |
| Models | Mistral (`mistral-medium-latest`), Cohere (`command-a-03-2025`), Gemini (`gemini-flash-latest`) |
| Validation | `Zod` — strict schema for state + judge's structured output |
| Backend | `Express.js` + `TypeScript` (`tsx` for dev) |
| Frontend | `React 19`, `Vite`, `Tailwind CSS v4` |
| Rendering | `react-markdown` + `remark-gfm` + `highlight.js` (for code-formatted AI responses) |
| HTTP Client | `Axios` |

---

## 📁 Project Structure

```
battelarena/
├── backend/
│   ├── server.ts
│   ├── src/
│   │   ├── app.ts                 # Express app, routes
│   │   ├── config/config.ts       # Env/API key config
│   │   └── service/
│   │       ├── model.ai.ts        # LLM client instances (Gemini, Mistral, Cohere)
│   │       └── graph.ai.ts        # LangGraph state graph: solution + judge nodes
│   └── package.json
│
└── Frontend/
    ├── src/app/
    │   ├── App.jsx
    │   └── components/
    │       ├── ChatInterface.jsx  # Main input + orchestration UI
    │       ├── ArenaResponse.jsx  # Side-by-side solution + score display
    │       └── UserMessage.jsx
    └── package.json
```

---

## 🧠 How the Judge Works

The judge isn't just asked to "pick a winner" in plain text — it's forced into a **strict schema** using LangChain's `providerStrategy`:

```ts
responseFormat: providerStrategy(
  z.object({
    solution_1_score: z.number().min(0).max(10),
    solution_2_score: z.number().min(0).max(10),
    solution_1_reasoning: z.string(),
    solution_2_reasoning: z.string(),
  }),
)
```

This guarantees the API always returns **parseable, consistent JSON** — no regex-parsing of free-form LLM text, no broken UI from unpredictable output.

---

## 🚀 Running Locally

### Backend
```bash
cd backend
npm install
# Add your API keys to .env (see below)
npm run dev
```

### Frontend
```bash
cd Frontend
npm install
npm run dev
```

### Environment Variables (`backend/.env`)
```
GOOGLE_API_KEY=your_key_here
MISTRAL_API_KEY=your_key_here
COHERE_API_KEY=your_key_here
```

---

## 📡 API Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/a` | Demo endpoint — runs graph with a hardcoded factorial-function prompt |
| `POST` | `/invoke` | Main endpoint — accepts `{ input: string }`, returns solutions + judge scores |

**Example request:**
```json
POST /invoke
{ "input": "Write a function to check if a string is a palindrome" }
```

**Example response:**
```json
{
  "message": "Graph executed successfully",
  "success": true,
  "result": {
    "solution_1": "...",
    "solution_2": "...",
    "judge": {
      "solution_1_score": 8,
      "solution_2_score": 6,
      "solution_1_reasoning": "...",
      "solution_2_reasoning": "..."
    }
  }
}
```

---

## 💡 Why This Project Matters

- **Parallel execution** — solutions are generated concurrently (`Promise.all`), not sequentially, cutting response time roughly in half.
- **Typed state management** — every node in the graph reads/writes a Zod-validated schema, catching shape errors before runtime.
- **Structured LLM output** — the judge is constrained to a schema, making the system reliable enough to build UI on top of, instead of parsing unpredictable text.
- **Multi-provider integration** — three different LLM providers wired into one coherent pipeline, each with its own SDK quirks handled.

---

## 🔮 Possible Extensions

- Add more competing models (GPT, Claude, Llama) as additional graph nodes
- Persist battle history to a database (MongoDB) for leaderboard tracking
- Stream responses token-by-token instead of waiting for full completion
- Add a "best of N" tournament mode with multiple rounds
