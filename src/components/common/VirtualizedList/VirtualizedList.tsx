import React, { useMemo, useCallback } from "react";
import { FixedSizeList as List } from "react-window";

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  width?: string | number;
  height: number;
  className?: string;
}

const VirtualizedList = React.forwardRef<List, VirtualizedListProps<any>>(
  (
    { items, itemHeight, renderItem, width = "100%", height, className },
    ref,
  ) => {
    const itemCount = useMemo(() => items.length, [items.length]);

    const Row = useCallback(
      ({ index, style }: { index: number; style: React.CSSProperties }) => {
        return <div style={style}>{renderItem(items[index], index)}</div>;
      },
      [items, renderItem],
    );

    if (items.length === 0) {
      return (
        <div className={className}>
          <div className="flex items-center justify-center h-full text-gray-400">
            No items to display
          </div>
        </div>
      );
    }
    console.log("Rendering VirtualizedList with", items);
    return (
      <List
        ref={ref}
        height={height}
        itemCount={itemCount}
        itemSize={itemHeight}
        width={width}
        className={className}
      >
        {Row}
      </List>
    );
  },
);

VirtualizedList.displayName = "VirtualizedList";

export default VirtualizedList;
