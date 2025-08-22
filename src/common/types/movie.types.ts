export type MovieCreationAttributes = {
  title: string;
  description: string;
  releaseDate: Date | null;
  director?: string;
  producer?: string;
};
