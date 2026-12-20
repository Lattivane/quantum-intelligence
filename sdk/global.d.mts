export type Stage = null | 0 | 1 | 2 | 3 | 4;
export interface Entry { release: string; tracked: boolean; stage: Stage }
export interface Profile {
  schema: 1; reviewed: string; ticker: string; network: string; stage: Stage;
  sources: string[]; question: string | null; context: [string,string][]; timeline: Entry[];
}
export function profile(data: Profile, ticker: string): Profile;
export function changes(record: Profile): Entry[];
