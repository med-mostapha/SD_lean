import { bubbleSort } from "./bubble";
import { insertionSort } from "./insertion";
import { mergeSort } from "./merge";
import { selectionSort } from "./selection";
import type { Frame, SortAlgo, SortOptions } from "./types";

export function runSort(algo: SortAlgo, input: number[], opts: SortOptions = {}): Frame[] {
  switch (algo) {
    case "selection":
      return selectionSort(input);
    case "insertion":
      return insertionSort(input);
    case "bulles":
      return bubbleSort(input, opts);
    case "fusion":
      return mergeSort(input);
  }
}

export { bubbleSort, insertionSort, mergeSort, selectionSort };
export { mergeTree } from "./merge";
export * from "./types";
