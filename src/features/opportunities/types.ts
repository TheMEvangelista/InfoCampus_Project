export type OpportunityAttachment = {
  name: string;
  url?: string;
};

export type Opportunity = {
  id: string;
  title: string;
  type: string;
  description: string;
  deadline: string | null;
  link: string | null;
  edital_url: string | null;
  attachment_urls: string[];
  registration_url: string | null;
  period?: string | null;
  edital_title?: string | null;
  attachments?: OpportunityAttachment[];
};
