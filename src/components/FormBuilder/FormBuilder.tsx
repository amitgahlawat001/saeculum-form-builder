import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  rectIntersection,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useFormContext } from "../../context/FormContext";
import Page from "../Page/Page";
import Toolbar from "../Toolbar/Toolbar";
import Icon from "../common/Icon/Icon";
import { ACTION_TYPES } from "../../utils/constants";

const FormBuilder: React.FC = () => {
  const { state, dispatch } = useFormContext();
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [editingPageIndex, setEditingPageIndex] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  useEffect(() => {
    if (currentPageIndex >= state.pages.length) {
      setCurrentPageIndex(Math.max(0, state.pages.length - 1));
    }
  }, [state.pages.length, currentPageIndex]);

  const addPage = useCallback(() => {
    console.log("Adding new page");
    dispatch({ type: ACTION_TYPES.ADD_PAGE });
    setCurrentPageIndex(state.pages.length);
  }, [dispatch, state.pages.length]);

  const updatePageTitle = useCallback(
    (pageIndex: number, newTitle: string) => {
      console.log("Updating page title for page", pageIndex, "to", newTitle);
      if (newTitle.trim()) {
        dispatch({
          type: ACTION_TYPES.UPDATE_PAGE,
          payload: {
            pageIndex,
            updates: { title: newTitle },
          },
        });
      }
      setEditingPageIndex(null);
      setEditingTitle("");
    },
    [dispatch],
  );

  const getAllItems = useCallback(() => {
    const items: string[] = [];
    const collectItems = (formItems: any[]) => {
      formItems.forEach((item) => {
        items.push(item.id);
        if (item.type === "section" && item.items) {
          collectItems(item.items);
        }
      });
    };
    state.pages.forEach((page) => {
      collectItems(page.items);
    });
    console.log("Total draggable items:", items.length);
    return items;
  }, [state.pages]);

  const findItemLocation = useCallback(
    (itemId: string) => {
      for (let pageIndex = 0; pageIndex < state.pages.length; pageIndex++) {
        const page = state.pages[pageIndex];
        const findInItems = (
          items: any[],
          path: (string | number)[] = [],
        ): { pageIndex: number; path: (string | number)[] } | null => {
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.id === itemId) {
              return { pageIndex, path: [...path, i] };
            }
            if (item.type === "section" && item.items) {
              const found = findInItems(item.items, [...path, i, "items"]);
              if (found) return found;
            }
          }
          return null;
        };
        const result = findInItems(page.items);
        if (result) return result;
      }
      return null;
    },
    [state.pages],
  );

  const getItemAtLocation = useCallback(
    (pageIndex: number, path: (string | number)[]): any => {
      const page = state.pages[pageIndex];
      let current: any = page.items;

      for (let i = 0; i < path.length; i++) {
        const key = path[i];
        current = current[key];
        if (!current) return null;
      }

      return current;
    },
    [state.pages],
  );

  const getContainerPath = useCallback(
    (
      location: { pageIndex: number; path: (string | number)[] } | null,
    ): (string | number)[] => {
      if (!location || location.path.length === 0) return [];
      return location.path.slice(0, -1);
    },
    [],
  );

  const getItemIndex = useCallback(
    (
      location: { pageIndex: number; path: (string | number)[] } | null,
    ): number => {
      if (!location || location.path.length === 0) return 0;
      const lastKey = location.path[location.path.length - 1];
      return typeof lastKey === "number" ? lastKey : 0;
    },
    [],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!active.id) return;

      const activeLocation = findItemLocation(active.id as string);
      if (!activeLocation) return;

      if (over && active.id === over.id) return;

      let targetPageIndex = activeLocation.pageIndex;
      let targetPath: (string | number)[] = [];
      let targetIndex: number = state.pages[targetPageIndex].items.length;

      if (over) {
        const overLocation = findItemLocation(over.id as string);

        if (overLocation) {
          targetPageIndex = overLocation.pageIndex;
          const overItem = getItemAtLocation(
            overLocation.pageIndex,
            overLocation.path,
          );

          if (overItem && overItem.type === "section") {
            console.log("Dropping into section");
            targetPath = [...overLocation.path, "items"];
            targetIndex = overItem.items.length;
          } else {
            const overContainerPath = getContainerPath(overLocation);
            const overItemIndex = getItemIndex(overLocation);

            targetPath = overContainerPath;
            targetIndex = overItemIndex;
          }
        }
      }

      console.log("Drag operation:", {
        from: `Page ${activeLocation.pageIndex}`,
        to: `Page ${targetPageIndex}`,
        path: targetPath,
        index: targetIndex,
      });

      dispatch({
        type: ACTION_TYPES.CROSS_PAGE_MOVE_ITEM,
        payload: {
          sourcePageIndex: activeLocation.pageIndex,
          sourcePath: activeLocation.path,
          targetPageIndex: targetPageIndex,
          targetPath: targetPath,
          targetIndex: targetIndex,
        },
      });
    },
    [
      findItemLocation,
      state.pages,
      getItemAtLocation,
      getContainerPath,
      getItemIndex,
      dispatch,
    ],
  );

  const allItems = useMemo(() => getAllItems(), [getAllItems]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={allItems} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col h-screen bg-gray-50">
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-6">
              {state.pages.map((page, index) => (
                <div key={page.id} className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <button className="flex items-center gap-1 text-sm text-gray-700">
                      <Icon name="chevronDown" size={16} />
                      {editingPageIndex === index ? (
                        <input
                          autoFocus
                          type="text"
                          className="font-medium border-b-2 border-blue-500 outline-none bg-transparent px-1"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={() => updatePageTitle(index, editingTitle)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              updatePageTitle(index, editingTitle);
                            }
                            if (e.key === "Escape") {
                              setEditingPageIndex(null);
                              setEditingTitle("");
                            }
                          }}
                        />
                      ) : (
                        <span
                          className="font-medium cursor-pointer hover:text-blue-600 flex items-center gap-1"
                          onClick={() => {
                            setEditingPageIndex(index);
                            setEditingTitle(page.title);
                          }}
                        >
                          {index + 1}- {page.title}
                          <span className="text-gray-400 hover:text-blue-600">
                            <Icon name="edit" size={14} />
                          </span>
                        </span>
                      )}
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <Icon name="grip" size={16} />
                    </button>
                  </div>
                  <div className="text-xs text-gray-500 mb-4 pl-6">
                    The header is the first page of your report. The user is
                    asked to select an entity if multiple ones exist and if no
                    schedule is set.
                  </div>
                  <Page page={page} pageIndex={index} />
                  <Toolbar pageIndex={index} />
                </div>
              ))}
              <button
                onClick={addPage}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium pl-6"
              >
                <Icon name="plus" size={16} />
                Add Page
              </button>
            </div>
          </div>
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default FormBuilder;
