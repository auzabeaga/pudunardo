import apollo from './apollo.json';

export const APOLLO: readonly string[] = apollo.colors;
export const color = (i: number) => Number.parseInt(APOLLO[i], 16);
export const cssColor = (i: number) => `#${APOLLO[i]}`;
