export const contactEmail = "me@parkerparkerparker.com";
export const emailLimit = 254;
export const messageLimit = 5000;

export type ContactFields = { email: string; message: string };
export type ContactState = {
  submission: number;
  outcome: "sent" | "error";
  message?: string;
  fields?: ContactFields;
};
