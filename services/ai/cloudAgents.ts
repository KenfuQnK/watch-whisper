import { API_KEY, VERTEX_LOCATION, VERTEX_PROJECT_ID, VERTEX_RECOMMENDER_AGENT_ID } from '../../lib/env';
import { FunctionDeclaration } from '@google/genai';

const buildAgentBaseUrl = () => {
  if (!VERTEX_PROJECT_ID || !VERTEX_LOCATION || !VERTEX_RECOMMENDER_AGENT_ID) return '';
  return `https://${VERTEX_LOCATION}-aiplatform.googleapis.com/v1/projects/${VERTEX_PROJECT_ID}/locations/${VERTEX_LOCATION}/agents/${VERTEX_RECOMMENDER_AGENT_ID}`;
};

export type AgentFunctionCall = {
  id?: string;
  name: string;
  args: Record<string, any>;
};

export type AgentMessageResponse = {
  text: string;
  functionCalls: AgentFunctionCall[];
  raw: any;
};

const parseAgentResponse = (data: any): AgentMessageResponse => {
  const candidates = data?.candidates ?? [];
  const content = candidates[0]?.content ?? data?.content ?? null;
  const parts = content?.parts ?? [];
  const text = parts.map((part: any) => part.text).filter(Boolean).join('\n');
  const functionCalls = parts
    .map((part: any) => part.functionCall)
    .filter(Boolean)
    .map((call: any) => ({
      id: call.id,
      name: call.name,
      args: call.args ?? {},
    }));

  return { text, functionCalls, raw: data };
};

const buildToolsPayload = (tools: FunctionDeclaration[]) => {
  if (!tools.length) return undefined;
  return [{ functionDeclarations: tools }];
};

export const createRecommenderSession = async (): Promise<string> => {
  const baseUrl = buildAgentBaseUrl();
  if (!baseUrl || !API_KEY) {
    console.log('Vertex Agent: missing config for session creation', {
      hasBaseUrl: Boolean(baseUrl),
      hasApiKey: Boolean(API_KEY),
    });
    throw new Error('Missing Vertex Agent configuration.');
  }

  const url = `${baseUrl}/sessions?key=${API_KEY}`;
  console.log('Vertex Agent: creating session', { url });
  const response = await fetch(url, { method: 'POST' });
  const data = await response.json();
  console.log('Vertex Agent: session response', data);
  if (!response.ok) {
    throw new Error(`Failed to create session: ${response.status}`);
  }

  return data.name;
};

export const sendRecommenderMessage = async (sessionName: string, message: string, tools: FunctionDeclaration[] = []): Promise<AgentMessageResponse> => {
  const baseUrl = buildAgentBaseUrl();
  if (!baseUrl || !API_KEY) {
    console.log('Vertex Agent: missing config for message send', {
      hasBaseUrl: Boolean(baseUrl),
      hasApiKey: Boolean(API_KEY),
    });
    throw new Error('Missing Vertex Agent configuration.');
  }

  const url = `https://${VERTEX_LOCATION}-aiplatform.googleapis.com/v1/${sessionName}:generateContent?key=${API_KEY}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: message }] }],
    tools: buildToolsPayload(tools),
  };

  console.log('Vertex Agent: sending message', { url, body });
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  console.log('Vertex Agent: message response', data);
  if (!response.ok) {
    throw new Error(`Failed to send message: ${response.status}`);
  }

  return parseAgentResponse(data);
};

export const sendRecommenderFunctionResponses = async (
  sessionName: string,
  responses: Array<{ name: string; response: Record<string, any> }>,
): Promise<AgentMessageResponse> => {
  const baseUrl = buildAgentBaseUrl();
  if (!baseUrl || !API_KEY) {
    console.log('Vertex Agent: missing config for function response send', {
      hasBaseUrl: Boolean(baseUrl),
      hasApiKey: Boolean(API_KEY),
    });
    throw new Error('Missing Vertex Agent configuration.');
  }

  const url = `https://${VERTEX_LOCATION}-aiplatform.googleapis.com/v1/${sessionName}:generateContent?key=${API_KEY}`;
  const body = {
    contents: [
      {
        role: 'user',
        parts: responses.map(({ name, response }) => ({
          functionResponse: {
            name,
            response,
          },
        })),
      },
    ],
  };

  console.log('Vertex Agent: sending function responses', { url, body });
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  console.log('Vertex Agent: function response result', data);
  if (!response.ok) {
    throw new Error(`Failed to send function responses: ${response.status}`);
  }

  return parseAgentResponse(data);
};
