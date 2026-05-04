
export type KeyMap = {
  [key: string]: string;
};

export interface SequenceItem {
  id: string;
  value: string;
}

export interface Row {
  id: string;
  code: string;
  sequence: SequenceItem[];
}
