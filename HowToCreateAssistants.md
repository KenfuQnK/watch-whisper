# How to create Vertex AI assistants (manual steps)

This guide walks you through creating the agents in Vertex AI and wiring the IDs into the app.

## 1) Create the agents in Vertex AI

1. Open the Google Cloud Console → **Vertex AI** → **Agent Builder** (Agents).
2. Create a new agent for **Recommender**:
   - **Name**: `Whispy - Recommender`
   - **Instructions**: paste the current recommender prompt (the one that used to live in `constants/prompts.ts`).
   - **Temperature**: `0.7`
   - **Tools**: define the tools you want the agent to call (see next section).
3. (Optional) Create **Librarian** and **Searcher** agents later. For now, the app still uses the legacy prompt-based flow for those.

> Important: the Recommender agent is the only one wired to Vertex right now.

## 2) Create tools in Vertex AI

For the first test, you only need a single tool so that the agent can mark items as watched:

- **Tool name**: `markAsWatched`
- **Description**: `Usa esta herramienta cuando confirmen haber visto algo. Para Jesus, Julia o ambos.`
- **JSON Schema**:

```json
{
  "type": "object",
  "properties": {
    "title": { "type": "string" },
    "who": { "type": "string", "enum": ["Jesus", "Julia", "ambos"] }
  },
  "required": ["title"]
}
```

If you want to add **dynamic user library retrieval** in the future, create this tool too:

- **Tool name**: `getUserLibrary`
- **Description**: `Devuelve la librería del usuario, filtrada por estado.`
- **JSON Schema**:

```json
{
  "type": "object",
  "properties": {
    "filter": { "type": "string", "enum": ["pending", "watched"] }
  },
  "required": ["filter"]
}
```

## 3) Paste the agent values into the app

Update the values in **`app.json` → `expo.extra`**:

- `VERTEX_PROJECT_ID` → Your GCP project ID (e.g., `infra-filament-435200-r3`).
- `VERTEX_LOCATION` → The agent region (e.g., `europe-west3`).
- `VERTEX_RECOMMENDER_AGENT_ID` → The agent ID (e.g., `4590b768-8ee9-4449-9adc-cb251e620819`).

The app reads these values in **`lib/env.ts`** and uses them in **`services/ai/cloudAgents.ts`** to call Vertex AI.

## 4) What data to send back to me

If you want me to finish wiring the other agents, please send:

- **Librarian agent ID + location + project ID**
- **Searcher agent ID + location + project ID**

Once I have those, I can move the router to send those requests to Vertex too.
