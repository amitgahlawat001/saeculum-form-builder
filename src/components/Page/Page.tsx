import React, { useMemo, useCallback } from "react";
import { FixedSizeList as List } from "react-window";
import { useFormContext } from "../../context/FormContext";
import { ACTION_TYPES, ITEM_TYPES } from "../../utils/constants";
import Question from "../Question/Question";
import Section from "../Section/Section";
import { Page as PageType, FormItem } from "../../types";

interface PageProps {
  page: PageType;
  pageIndex: number;
}

const ITEM_HEIGHT = 48; // Approximate height including margins/padding

const PageComponent: React.FC<PageProps> = ({ page, pageIndex }) => {
  const { dispatch } = useFormContext();

  const handleAddQuestion = useCallback(
    (afterIndex: number) => {
      dispatch({
        type: ACTION_TYPES.ADD_QUESTION,
        payload: { pageIndex, afterIndex },
      });
    },
    [dispatch, pageIndex],
  );

  const renderItem = useCallback(
    (item: FormItem, index: number) => {
      if (item.type === ITEM_TYPES.SECTION) {
        return (
          <Section
            key={item.id}
            item={item}
            pageIndex={pageIndex}
            onEnter={handleAddQuestion}
          />
        );
      }
      return (
        <Question
          key={item.id}
          item={item}
          pageIndex={pageIndex}
          index={index}
          onEnter={handleAddQuestion}
        />
      );
    },
    [pageIndex, handleAddQuestion],
  );

  // Calculate virtualized list height based on items (with a reasonable max)
  const calculatedHeight = useMemo(() => {
    const totalHeight = page.items.length * ITEM_HEIGHT;
    const maxHeight = window.innerHeight - 300; // Reserve space for headers/toolbars
    return Math.min(totalHeight, maxHeight);
  }, [page.items.length]);

  // Determine if virtualization should be used
  const shouldVirtualize = useMemo(
    () => page.items.length > 10,
    [page.items.length],
  );

  const ListRow = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => (
      <div style={{ ...style, paddingRight: 8 }}>
        {renderItem(page.items[index], index)}
      </div>
    ),
    [page.items, renderItem],
  );

  if (page.items.length === 0) {
    return (
      <div className="pl-6">
        <div className="text-center py-8 text-gray-400 text-sm">
          No items yet. Add questions or sections above.
        </div>
      </div>
    );
  }

  if (shouldVirtualize) {
    return (
      <div className="pl-6">
        <List
          height={calculatedHeight}
          itemCount={page.items.length}
          itemSize={ITEM_HEIGHT}
          width="100%"
          className="space-y-2"
        >
          {ListRow}
        </List>
      </div>
    );
  }

  // For small lists, render normally without virtualization
  return (
    <div className="pl-6">
      <div className="space-y-2">
        {page.items.map((item, index) => renderItem(item, index))}
      </div>
    </div>
  );
};

export default React.memo(PageComponent);
