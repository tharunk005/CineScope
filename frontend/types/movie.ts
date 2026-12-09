export type Movie = {
  id: string;
  title: string;
  year: number;
  runtime: number;
  rating: number;
  genres: string[];
  description: string;
  poster: string;
};

export type WatchlistItem = {
  movie: Movie;
  added_at: string;
};
