import { formatInteger } from '@shahyar/lib';

/** Display «ظرف ۲۰» from the translated word and container number. Never an id or location code. */
export function formatContainerLabel(word: string, no: number): string {
  return `${word} ${formatInteger(no)}`;
}
