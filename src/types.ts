export interface RSVP {
  id?: string;
  name: string;
  attendance: "Hadir" | "Tidak Hadir" | "Ragu-ragu";
  guestsCount: number;
  message: string;
  createdAt: any;
}

export interface Wish {
  id?: string;
  name: string;
  message: string;
  createdAt: any;
}

export interface StoryCard {
  title: string;
  story: string;
  image?: string;
}
