export interface ContentPart {
  text: string;
}

export interface ContentBlock {
  parts: ContentPart[];
}

export interface RequestBody {
  contents: ContentBlock[];
}

export type GoogleAIResponse = {
  store_names: string[];
  payment_amounts: string[];
  payment_dates: string[];
};
