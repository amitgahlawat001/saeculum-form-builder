import React, { useRef, useCallback } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useFormContext } from "../../context/FormContext";
import { ACTION_TYPES } from "../../utils/constants";
import Icon from "../common/Icon/Icon";
import { QuestionItem } from "../../types";

interface QuestionProps {
  item: QuestionItem;
  pageIndex: number;
  index: number;
  onEnter: (index: number) => void;
}

const Question: React.FC<QuestionProps> = ({
  item,
  pageIndex,
  index,
  onEnter,
}) => {
  const { dispatch } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleUpdate = useCallback(
    (updates: Partial<QuestionItem>) => {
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

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onEnter(index);
      }
    },
    [onEnter, index],
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-2 py-2 px-3 bg-white border border-gray-200 rounded hover:border-blue-300 group"
    >
      <div
        className="cursor-grab text-gray-400 hover:text-gray-600 pt-1"
        {...attributes}
        {...listeners}
      >
        <Icon name="grip" size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <input
          ref={inputRef}
          type="text"
          className="w-full border-none text-sm outline-none bg-transparent placeholder-gray-400"
          placeholder="Question"
          value={item.question}
          onChange={(e) => handleUpdate({ question: e.target.value })}
          onKeyDown={handleKeyDown}
        />
      </div>
      <div className="flex items-center gap-2">
        <select className="text-xs border border-gray-300 rounded px-2 py-1 text-gray-700">
          <option>Text answer</option>
          <option>Checkbox</option>
        </select>
        <button className="text-gray-400 hover:text-gray-600">
          <Icon name="chevronDown" size={16} />
        </button>
        <button
          onClick={handleDelete}
          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
        >
          <Icon name="trash" size={16} />
        </button>
      </div>
    </div>
  );
};

export default React.memo(Question);
