export type Location =
  | "forehead"
  | "temples"
  | "one_side"
  | "back_of_head"
  | "whole_head";

export type HeadacheEpisode = {
  id: string;
  intensity: number;
  startedAt: string;
  durationMinutes?: number;
  location: Location;
  symptoms: string[];
  triggers: string[];
  medicationName?: string;
  medicationHelped?: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateEpisodeInput = {
  intensity: number;
  startedAt: string;
  durationMinutes?: number;
  location: Location;
  symptoms: string[];
  triggers: string[];
  medicationName?: string;
  medicationHelped?: boolean;
  notes?: string;
};
