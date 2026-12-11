import { useState } from "react";

// Drag and drop to reorder a list (used for landing page sections and form fields).
//
// const { getHandleProps, getDropProps, draggingIndex } = useDragReorder(items, setItems);
//   getHandleProps(index) -> put on the small "drag" handle
//   getDropProps(index)   -> put on the whole card that can receive the dragged item
const useDragReorder = (items, setItems) => {
    const [draggingIndex, setDraggingIndex] = useState(null);

    const getHandleProps = (index) => ({
        draggable: true,
        onDragStart: (e) => {
            e.dataTransfer?.setData("text/plain", String(index)); // Firefox needs some data to start a drag
            setDraggingIndex(index);
        },
        onDragEnd: () => setDraggingIndex(null),
    });

    const getDropProps = (index) => ({
        onDragOver: (e) => e.preventDefault(), // allows dropping here
        onDrop: (e) => {
            e.preventDefault();
            if (draggingIndex === null || draggingIndex === index) return;

            const copy = [...items];
            const [moved] = copy.splice(draggingIndex, 1); // take the dragged item out
            copy.splice(index, 0, moved); // put it at the new place
            setItems(copy);
            setDraggingIndex(null);
        },
    });

    return { getHandleProps, getDropProps, draggingIndex };
};

export default useDragReorder;
