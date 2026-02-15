import React, {
  createContext,
  useReducer,
  useContext,
  useEffect,
  useRef,
  Dispatch,
} from "react";
import { ACTION_TYPES } from "../utils/constants";
import { saveForm, loadForm } from "../utils/indexedDB";
import {
  createQuestion,
  createSection,
  createPage,
  findItemPath,
  updateItemByPath,
  deleteItemByPath,
  insertItemAtPath,
} from "../utils/formHelpers";
import { FormState, FormAction, FormItem } from "../types";

interface FormContextType {
  state: FormState;
  dispatch: Dispatch<FormAction>;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

const initialState: FormState = {
  pages: [createPage()],
  currentPageIndex: 0,
  clipboard: null,
  history: [],
  historyIndex: -1,
};

const getItemByPath = (
  items: FormItem[],
  path: (string | number)[],
): FormItem => {
  let current: FormItem | FormItem[] = items;
  for (let i = 0; i < path.length; i++) {
    current = (current as FormItem[])[path[i] as number];
  }
  return current as FormItem;
};

const formReducer = (state: FormState, action: FormAction): FormState => {
  const addToHistory = (newState: Partial<FormState>): FormState => {
    const history = state.history.slice(0, state.historyIndex + 1);
    return {
      ...state,
      ...newState,
      history: [
        ...history,
        { pages: state.pages, currentPageIndex: state.currentPageIndex },
      ],
      historyIndex: history.length,
    };
  };

  switch (action.type) {
    case ACTION_TYPES.SET_FORM:
      return { ...state, pages: action.payload };

    case ACTION_TYPES.ADD_PAGE:
      console.log("Adding new page, total pages:", state.pages.length + 1);
      return addToHistory({
        pages: [...state.pages, createPage()],
      });

    case ACTION_TYPES.ADD_QUESTION: {
      console.log("Adding question to page", action.payload.pageIndex);
      const { pageIndex, parentPath, afterIndex, questionType } =
        action.payload;
      const page = state.pages[pageIndex];
      const newQuestion = createQuestion(questionType);

      let newItems: FormItem[];
      if (parentPath && parentPath.length > 0) {
        const findAndUpdate = (
          items: FormItem[],
          path: (string | number)[],
        ): FormItem[] => {
          return items.map((item) => {
            if (item.id === path[0]) {
              if (item.type === "section") {
                return {
                  ...item,
                  items: [...item.items, newQuestion],
                };
              }
            }
            if (item.type === "section") {
              return {
                ...item,
                items: findAndUpdate(item.items, path),
              };
            }
            return item;
          });
        };
        newItems = findAndUpdate(page.items, parentPath);
      } else {
        newItems = [
          ...page.items.slice(0, afterIndex + 1),
          newQuestion,
          ...page.items.slice(afterIndex + 1),
        ];
      }

      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return addToHistory({ pages: newPages });
    }

    case ACTION_TYPES.ADD_SECTION: {
      const { pageIndex, parentPath } = action.payload;
      const page = state.pages[pageIndex];
      const newSection = createSection();

      let newItems: FormItem[];
      if (parentPath && parentPath.length > 0) {
        const findAndUpdate = (
          items: FormItem[],
          path: (string | number)[],
        ): FormItem[] => {
          return items.map((item) => {
            if (item.id === path[0]) {
              if (item.type === "section") {
                return {
                  ...item,
                  items: [...item.items, newSection],
                };
              }
            }
            if (item.type === "section") {
              return {
                ...item,
                items: findAndUpdate(item.items, path),
              };
            }
            return item;
          });
        };
        newItems = findAndUpdate(page.items, parentPath);
      } else {
        newItems = [...page.items, newSection];
      }

      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return addToHistory({ pages: newPages });
    }

    case ACTION_TYPES.UPDATE_ITEM: {
      const { pageIndex, itemId, updates } = action.payload;
      const page = state.pages[pageIndex];
      const path = findItemPath(page.items, itemId);
      if (!path) return state;

      const newItems = updateItemByPath(
        page.items,
        path,
        (item) => ({ ...item, ...updates }) as FormItem,
      );
      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return { ...state, pages: newPages };
    }

    case ACTION_TYPES.UPDATE_PAGE: {
      console.log("Updating page", action.payload.pageIndex);
      const { pageIndex, updates } = action.payload;
      console.log("Page updates:", updates);
      const newPages = [...state.pages];
      newPages[pageIndex] = { ...state.pages[pageIndex], ...updates };
      return { ...state, pages: newPages };
    }

    case ACTION_TYPES.DELETE_ITEM: {
      console.log("Deleting item from page", action.payload.pageIndex);
      const { pageIndex, itemId } = action.payload;
      const page = state.pages[pageIndex];
      const path = findItemPath(page.items, itemId);
      if (!path) return state;

      const newItems = deleteItemByPath(page.items, path);
      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return addToHistory({ pages: newPages });
    }

    case ACTION_TYPES.TOGGLE_SECTION: {
      const { pageIndex, itemId } = action.payload;
      const page = state.pages[pageIndex];
      const path = findItemPath(page.items, itemId);
      if (!path) return state;

      const newItems = updateItemByPath(
        page.items,
        path,
        (item) =>
          ({
            ...item,
            collapsed: !(item as any).collapsed,
          }) as FormItem,
      );
      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return { ...state, pages: newPages };
    }

    case ACTION_TYPES.MOVE_ITEM: {
      const { pageIndex, oldIndex, newIndex, parentPath } = action.payload;
      const page = state.pages[pageIndex];

      let newItems: FormItem[];
      if (parentPath && parentPath.length > 0) {
        const findAndMove = (
          items: FormItem[],
          path: (string | number)[],
        ): FormItem[] => {
          return items.map((item) => {
            if (item.id === path[0]) {
              if (item.type === "section") {
                const sectionItems = [...item.items];
                const [movedItem] = sectionItems.splice(oldIndex, 1);
                sectionItems.splice(newIndex, 0, movedItem);
                return {
                  ...item,
                  items: sectionItems,
                };
              }
            }
            if (item.type === "section") {
              return {
                ...item,
                items: findAndMove(item.items, path),
              };
            }
            return item;
          });
        };
        newItems = findAndMove(page.items, parentPath);
      } else {
        newItems = [...page.items];
        const [movedItem] = newItems.splice(oldIndex, 1);
        newItems.splice(newIndex, 0, movedItem);
      }

      const newPages = [...state.pages];
      newPages[pageIndex] = { ...page, items: newItems };
      return addToHistory({ pages: newPages });
    }

    case ACTION_TYPES.CROSS_PAGE_MOVE_ITEM: {
      console.log("Performing cross-page item move", action.payload);
      const {
        sourcePageIndex,
        sourcePath,
        targetPageIndex,
        targetPath,
        targetIndex,
      } = action.payload;
      const newPages = JSON.parse(JSON.stringify(state.pages));

      const sourceItem = getItemByPath(
        newPages[sourcePageIndex].items,
        sourcePath,
      );
      if (!sourceItem) return state;

      newPages[sourcePageIndex].items = deleteItemByPath(
        newPages[sourcePageIndex].items,
        sourcePath,
      );

      const finalTargetPath = [...targetPath, targetIndex];
      newPages[targetPageIndex].items = insertItemAtPath(
        newPages[targetPageIndex].items,
        finalTargetPath,
        sourceItem,
      );

      console.log(
        "Item moved successfully from page",
        sourcePageIndex,
        "to page",
        targetPageIndex,
      );
      return addToHistory({ pages: newPages });
    }

    case ACTION_TYPES.UNDO: {
      console.log("Undoing action, history index:", state.historyIndex);
      if (state.historyIndex < 0) return state;
      const previousState = state.history[state.historyIndex];
      return {
        ...state,
        pages: previousState.pages,
        currentPageIndex: previousState.currentPageIndex,
        historyIndex: state.historyIndex - 1,
      };
    }

    case ACTION_TYPES.REDO: {
      console.log("Redoing action, history index:", state.historyIndex);
      if (state.historyIndex >= state.history.length - 1) return state;
      const nextState = state.history[state.historyIndex + 2];
      return {
        ...state,
        pages: nextState.pages,
        currentPageIndex: nextState.currentPageIndex,
        historyIndex: state.historyIndex + 1,
      };
    }

    default:
      return state;
  }
};

interface FormProviderProps {
  children: React.ReactNode;
}

export const FormProvider: React.FC<FormProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(formReducer, initialState);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadForm().then((data) => {
      if (data) {
        dispatch({ type: ACTION_TYPES.SET_FORM, payload: data });
      }
    });
  }, []);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveForm(state.pages);
    }, 500);
  }, [state.pages]);

  return (
    <FormContext.Provider value={{ state, dispatch }}>
      {children}
    </FormContext.Provider>
  );
};

export const useFormContext = (): FormContextType => {
  const context = useContext(FormContext);
  if (!context)
    throw new Error("useFormContext must be used within FormProvider");
  return context;
};
