import React, { useMemo, useCallback } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FixedSizeList as List } from "react-window";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useFormContext } from "../../context/FormContext";
import { ACTION_TYPES, ITEM_TYPES } from "../../utils/constants";
import Question from "../Question/Question";
import Icon from "../common/Icon/Icon";
import { SectionItem, FormItem } from "../../types";

interface SectionProps {
  item: SectionItem;
  pageIndex: number;
  onEnter: (index: number) => void;
}

const ITEM_HEIGHT = 48; // Approximate height including margins/padding

const SectionComponent: React.FC<SectionProps> = ({
  item,
  pageIndex,
  onEnter,
}) => {
  const { dispatch } = useFormContext();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleToggle = useCallback(() => {
    dispatch({
      type: ACTION_TYPES.TOGGLE_SECTION,
      payload: { pageIndex, itemId: item.id },
    });
  }, [dispatch, pageIndex, item.id]);

  const handleUpdate = useCallback(
    (updates: Partial<SectionItem>) => {
      dispatch({
        type: ACTION_TYPES.UPDATE_ITEM,
        payload: { pageIndex, itemId: item.id, updates },
      });
    },
    [dispatch, pageIndex, item.id],
  );

  const handleDelete = useCallback(() => {
    dispatch({
      type: ACTION_TYPES.DELETE_ITEM,
      payload: { pageIndex, itemId: item.id },
    });
  }, [dispatch, pageIndex, item.id]);

  const handleAddQuestion = useCallback(() => {
    dispatch({
      type: ACTION_TYPES.ADD_QUESTION,
      payload: {
        pageIndex,
        parentPath: [item.id],
        afterIndex: item.items.length - 1,
      },
    });
  }, [dispatch, pageIndex, item.id, item.items.length]);

  const handleAddSection = useCallback(() => {
    dispatch({
      type: ACTION_TYPES.ADD_SECTION,
      payload: { pageIndex, parentPath: [item.id] },
    });
  }, [dispatch, pageIndex, item.id]);

  const renderItem = useCallback(
    (childItem: FormItem, index: number) => {
      if (childItem.type === ITEM_TYPES.SECTION) {
        return (
          <SectionComponent
            key={childItem.id}
            item={childItem}
            pageIndex={pageIndex}
            onEnter={onEnter}
          />
        );
      }
      return (
        <Question
          key={childItem.id}
          item={childItem}
          pageIndex={pageIndex}
          index={index}
          onEnter={() => handleAddQuestion()}
        />
      );
    },
    [pageIndex, onEnter, handleAddQuestion],
  );

  // Calculate list height with max limit
  const calculatedHeight = useMemo(() => {
    const totalHeight = item.items.length * ITEM_HEIGHT;
    const maxHeight = 400; // Max height for nested sections
    return Math.min(totalHeight, maxHeight);
  }, [item.items.length]);

  // Use virtualization for sections with many items
  const shouldVirtualize = useMemo(
    () => item.items.length > 8,
    [item.items.length],
  );

  const ListRow = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => (
      <div style={{ ...style, paddingRight: 8 }}>
        {renderItem(item.items[index], index)}
      </div>
    ),
    [item.items, renderItem],
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="border border-gray-200 rounded bg-blue-50 mb-2"
    >
      <div className="flex items-center gap-2 p-2 bg-white border-b border-gray-200">
        <div
          className="cursor-grab text-gray-400 hover:text-gray-600"
          {...attributes}
          {...listeners}
        >
          <Icon name="grip" size={16} />
        </div>
        <button
          onClick={handleToggle}
          className="text-gray-600 hover:text-gray-900"
        >
          <Icon
            name={item.collapsed ? "chevronRight" : "chevronDown"}
            size={16}
          />
        </button>
        <input
          type="text"
          className="flex-1 border-none text-sm font-medium outline-none bg-transparent"
          value={item.title}
          onChange={(e) => handleUpdate({ title: e.target.value })}
          placeholder="Section title"
        />
        <button
          onClick={handleAddQuestion}
          className="text-blue-600 hover:text-blue-700 text-xs font-medium"
        >
          + Question
        </button>
        <button
          onClick={handleAddSection}
          className="text-blue-600 hover:text-blue-700 text-xs font-medium"
        >
          + Section
        </button>
        <button
          onClick={handleDelete}
          className="text-gray-400 hover:text-red-500"
        >
          <Icon name="trash" size={16} />
        </button>
      </div>
      {!item.collapsed && (
        <div className="p-2">
          <SortableContext
            items={item.items.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {item.items.length === 0 ? (
              <div className="text-center py-4 text-gray-400 text-xs">
                No items yet
              </div>
            ) : shouldVirtualize ? (
              <List
                height={calculatedHeight}
                itemCount={item.items.length}
                itemSize={ITEM_HEIGHT}
                width="100%"
              >
                {ListRow}
              </List>
            ) : (
              <div className="space-y-2">
                {item.items.map((childItem, index) =>
                  renderItem(childItem, index),
                )}
              </div>
            )}
          </SortableContext>
        </div>
      )}
    </div>
  );
};

export default React.memo(SectionComponent);
