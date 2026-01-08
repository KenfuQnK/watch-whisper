import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? (Constants as any).manifest?.extra ?? {};

export const API_KEY = extra.API_KEY ?? process.env.API_KEY ?? '';
export const TMDB_READ_TOKEN = extra.TMDB_READ_TOKEN ?? process.env.TMDB_READ_TOKEN ?? '';
export const VERTEX_PROJECT_ID = extra.VERTEX_PROJECT_ID ?? process.env.VERTEX_PROJECT_ID ?? '';
export const VERTEX_LOCATION = extra.VERTEX_LOCATION ?? process.env.VERTEX_LOCATION ?? '';
export const VERTEX_RECOMMENDER_AGENT_ID = extra.VERTEX_RECOMMENDER_AGENT_ID ?? process.env.VERTEX_RECOMMENDER_AGENT_ID ?? '';
