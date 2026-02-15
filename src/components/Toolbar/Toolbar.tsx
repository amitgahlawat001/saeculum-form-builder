import React from "react";
import { useFormContext } from "../../context/FormContext";
import { ACTION_TYPES, QUESTION_TYPES } from "../../utils/constants";
import Icon from "../common/Icon/Icon";

interface ToolbarProps {
  pageIndex: number;
}

const Toolbar: React.FC<ToolbarProps> = ({ pageIndex }) => {
  const { dispatch, state } = useFormContext();

  const addQuestion = () => {
    const currentPage = state.pages[pageIndex];
    dispatch({
      type: ACTION_TYPES.ADD_QUESTION,
      payload: {
        pageIndex,
        afterIndex:
          currentPage?.items?.length > 0 ? currentPage.items.length - 1 : -1,
        questionType: QUESTION_TYPES.TEXT,
      },
    });
  };

  const addSection = () => {
    dispatch({
      type: ACTION_TYPES.ADD_SECTION,
      payload: { pageIndex },
    });
  };

  return (
    <div className="flex items-center gap-3 pl-6 py-2">
      <button
        onClick={addQuestion}
        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <Icon name="plus" size={16} />
        Question
      </button>
      <button
        onClick={addSection}
        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <Icon name="section" size={16} />
        Section
      </button>
    </div>
  );
};

export default Toolbar;
