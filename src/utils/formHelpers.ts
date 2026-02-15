import { generateId, ITEM_TYPES, QUESTION_TYPES } from "./constants";
import {
  QuestionItem,
  SectionItem,
  Page,
  FormItem,
  QuestionType,
} from "../types";

export const createQuestion = (
  type: QuestionType = QUESTION_TYPES.TEXT,
): QuestionItem => ({
  id: generateId(),
  type: ITEM_TYPES.QUESTION,
  questionType: type,
  question: "",
  required: false,
  options: type === QUESTION_TYPES.CHECKBOX ? ["Option 1"] : undefined,
});

export const createSection = (): SectionItem => ({
  id: generateId(),
  type: ITEM_TYPES.SECTION,
  title: "New Section",
  collapsed: false,
  items: [],
});

export const createPage = (): Page => ({
  id: generateId(),
  title: "New Page",
  items: [],
});

export const findItemPath = (
  items: FormItem[],
  targetId: string,
  path: (string | number)[] = [],
): (string | number)[] | null => {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.id === targetId) {
      return [...path, i];
    }
    if (item.type === ITEM_TYPES.SECTION && item.items) {
      const found = findItemPath(item.items, targetId, [...path, i, "items"]);
      if (found) return found;
    }
  }
  return null;
};

export const updateItemByPath = (
  items: FormItem[],
  path: (string | number)[],
  updater: (item: FormItem) => FormItem,
): FormItem[] => {
  const newItems = JSON.parse(JSON.stringify(items)) as FormItem[];
  let current: FormItem[] | FormItem = newItems;
  for (let i = 0; i < path.length - 1; i++) {
    current = (current as FormItem[])[path[i] as number];
  }
  const lastIndex = path[path.length - 1] as number;
  (current as FormItem[])[lastIndex] = updater(
    (current as FormItem[])[lastIndex],
  );
  return newItems;
};

export const deleteItemByPath = (
  items: FormItem[],
  path: (string | number)[],
): FormItem[] => {
  console.log("Deleting item at path:", path);
  const newItems = JSON.parse(JSON.stringify(items)) as FormItem[];
  let current: any = newItems;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    current = current[key];
    if (!current) return newItems;
  }

  const lastKey = path[path.length - 1];
  if (typeof lastKey === "number" && Array.isArray(current)) {
    current.splice(lastKey, 1);
  }

  return newItems;
};

export const getItemByPath = (
  items: FormItem[],
  path: (string | number)[],
): FormItem | null => {
  console.log("Retrieving item at path:", path);
  let current: any = items;

  for (let i = 0; i < path.length; i++) {
    const key = path[i];

    if (typeof key === "string") {
      current = current[key];
    } else {
      current = current[key];
    }

    if (!current) return null;
  }

  return current as FormItem;
};

export const removeItemByPath = (
  items: FormItem[],
  path: (string | number)[],
): FormItem | null => {
  const item = getItemByPath(items, path);
  if (!item) return null;
  deleteItemByPath(items, path);
  return item;
};

export const insertItemAtPath = (
  items: FormItem[],
  path: (string | number)[],
  item: FormItem,
): FormItem[] => {
  console.log("Inserting item at path:", path);
  const newItems = JSON.parse(JSON.stringify(items)) as FormItem[];
  let current: any = newItems;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    current = current[key];
    if (!current) return newItems;
  }

  const lastKey = path[path.length - 1];
  if (typeof lastKey === "number" && Array.isArray(current)) {
    current.splice(lastKey, 0, item);
  }

  return newItems;
};
