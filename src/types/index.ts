export enum QuestionType {
  TEXT = "text",
  CHECKBOX = "checkbox",
}

export enum ItemType {
  QUESTION = "question",
  SECTION = "section",
}

export enum ActionType {
  ADD_PAGE = "ADD_PAGE",
  ADD_QUESTION = "ADD_QUESTION",
  ADD_SECTION = "ADD_SECTION",
  UPDATE_ITEM = "UPDATE_ITEM",
  UPDATE_PAGE = "UPDATE_PAGE",
  DELETE_ITEM = "DELETE_ITEM",
  MOVE_ITEM = "MOVE_ITEM",
  CROSS_PAGE_MOVE_ITEM = "CROSS_PAGE_MOVE_ITEM",
  TOGGLE_SECTION = "TOGGLE_SECTION",
  SET_FORM = "SET_FORM",
  UNDO = "UNDO",
  REDO = "REDO",
}

export interface QuestionItem {
  id: string;
  type: ItemType.QUESTION;
  questionType: QuestionType;
  question: string;
  required: boolean;
  options?: string[];
}

export interface SectionItem {
  id: string;
  type: ItemType.SECTION;
  title: string;
  collapsed: boolean;
  items: FormItem[];
}

export type FormItem = QuestionItem | SectionItem;

export interface Page {
  id: string;
  title: string;
  items: FormItem[];
}

export interface FormState {
  pages: Page[];
  currentPageIndex: number;
  clipboard: FormItem[] | null;
  history: HistoryState[];
  historyIndex: number;
}

export interface HistoryState {
  pages: Page[];
  currentPageIndex: number;
}

export interface AddQuestionPayload {
  pageIndex: number;
  afterIndex: number;
  questionType?: QuestionType;
  parentPath?: (string | number)[];
}

export interface AddSectionPayload {
  pageIndex: number;
  parentPath?: (string | number)[];
}

export interface UpdateItemPayload {
  pageIndex: number;
  itemId: string;
  updates: Partial<QuestionItem | SectionItem>;
}

export interface UpdatePagePayload {
  pageIndex: number;
  updates: Partial<Page>;
}

export interface DeleteItemPayload {
  pageIndex: number;
  itemId: string;
}

export interface MoveItemPayload {
  pageIndex: number;
  oldIndex: number;
  newIndex: number;
  parentPath?: (string | number)[];
}

export interface CrossPageMovePayload {
  sourcePageIndex: number;
  sourcePath: (string | number)[];
  targetPageIndex: number;
  targetPath: (string | number)[];
  targetIndex: number;
}

export interface ToggleSectionPayload {
  pageIndex: number;
  itemId: string;
}

export type FormAction =
  | { type: ActionType.SET_FORM; payload: Page[] }
  | { type: ActionType.ADD_PAGE }
  | { type: ActionType.ADD_QUESTION; payload: AddQuestionPayload }
  | { type: ActionType.ADD_SECTION; payload: AddSectionPayload }
  | { type: ActionType.UPDATE_ITEM; payload: UpdateItemPayload }
  | { type: ActionType.UPDATE_PAGE; payload: UpdatePagePayload }
  | { type: ActionType.DELETE_ITEM; payload: DeleteItemPayload }
  | { type: ActionType.MOVE_ITEM; payload: MoveItemPayload }
  | { type: ActionType.CROSS_PAGE_MOVE_ITEM; payload: CrossPageMovePayload }
  | { type: ActionType.TOGGLE_SECTION; payload: ToggleSectionPayload }
  | { type: ActionType.UNDO }
  | { type: ActionType.REDO };
