# Saeculum Form Builder - Project Structure

```
saeculum-form-builder/
├── public/
│   ├── index.html
│   └── favicon.ico
│
├── src/
│   ├── components/
│   │   ├── FormBuilder/
│   │   │   ├── FormBuilder.jsx
│   │   │   ├── FormBuilder.css
│   │   │   └── index.js
│   │   │
│   │   ├── Page/
│   │   │   ├── Page.jsx
│   │   │   ├── Page.css
│   │   │   └── index.js
│   │   │
│   │   ├── Section/
│   │   │   ├── Section.jsx
│   │   │   ├── Section.css
│   │   │   └── index.js
│   │   │
│   │   ├── Question/
│   │   │   ├── Question.jsx
│   │   │   ├── TextQuestion.jsx
│   │   │   ├── CheckboxQuestion.jsx
│   │   │   ├── Question.css
│   │   │   └── index.js
│   │   │
│   │   ├── Toolbar/
│   │   │   ├── Toolbar.jsx
│   │   │   ├── Toolbar.css
│   │   │   └── index.js
│   │   │
│   │   ├── PageNavigation/
│   │   │   ├── PageNavigation.jsx
│   │   │   ├── PageNavigation.css
│   │   │   └── index.js
│   │   │
│   │   ├── DragDropWrapper/
│   │   │   ├── DragDropWrapper.jsx
│   │   │   └── index.js
│   │   │
│   │   └── common/
│   │       ├── Button/
│   │       │   ├── Button.jsx
│   │       │   ├── Button.css
│   │       │   └── index.js
│   │       ├── Icon/
│   │       │   ├── Icon.jsx
│   │       │   └── index.js
│   │       └── Popover/
│   │           ├── Popover.jsx
│   │           ├── Popover.css
│   │           └── index.js
│   │
│   ├── hooks/
│   │   ├── useFormState.js
│   │   ├── useDragDrop.js
│   │   ├── useKeyboardShortcuts.js
│   │   ├── useClipboard.js
│   │   ├── useUndoRedo.js
│   │   ├── useIndexedDB.js
│   │   └── useVirtualization.js
│   │
│   ├── context/
│   │   ├── FormContext.jsx
│   │   └── index.js
│   │
│   ├── utils/
│   │   ├── indexedDB.js
│   │   ├── formHelpers.js
│   │   ├── dragDropHelpers.js
│   │   ├── clipboardHelpers.js
│   │   └── constants.js
│   │
│   ├── styles/
│   │   ├── variables.css
│   │   ├── global.css
│   │   └── mixins.css
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.js
│   └── index.css
│
├── .gitignore
├── package.json
├── README.md
└── vite.config.js (or webpack.config.js)
```

## Directory Breakdown

### `/src/components/`
Main UI components organized by feature:

- **FormBuilder/**: Root container managing overall form state
- **Page/**: Individual page component for wizard-style forms
- **Section/**: Collapsible, draggable sections (supports nesting)
- **Question/**: Question components (Text, Checkbox types)
- **Toolbar/**: Top toolbar with actions (Add Question, Undo/Redo, etc.)
- **PageNavigation/**: Navigation between form pages
- **DragDropWrapper/**: Reusable drag-and-drop logic wrapper
- **common/**: Reusable UI components (Button, Icon, Popover)

### `/src/hooks/`
Custom React hooks for business logic:

- **useFormState.js**: Manages form data structure and operations
- **useDragDrop.js**: Drag-and-drop functionality
- **useKeyboardShortcuts.js**: Keyboard navigation (Enter, Ctrl+C, Ctrl+V, etc.)
- **useClipboard.js**: Copy/paste functionality
- **useUndoRedo.js**: Undo/redo stack management (optional feature)
- **useIndexedDB.js**: IndexedDB operations for persistence
- **useVirtualization.js**: Virtual scrolling for 1000+ questions

### `/src/context/`
React Context for global state:

- **FormContext.jsx**: Provides form state and actions to all components

### `/src/utils/`
Helper functions and utilities:

- **indexedDB.js**: IndexedDB setup and CRUD operations
- **formHelpers.js**: Form manipulation utilities (add, delete, move items)
- **dragDropHelpers.js**: Drag-and-drop calculation helpers
- **clipboardHelpers.js**: Copy/paste logic
- **constants.js**: Question types, action types, default values

### `/src/styles/`
Global styles and design tokens:

- **variables.css**: CSS variables (colors, spacing, typography from Figma)
- **global.css**: Global styles and resets
- **mixins.css**: Reusable CSS patterns

## Key Technical Decisions

1. **State Management**: React Context + useReducer for predictable state updates
2. **Drag & Drop**: React DnD or @dnd-kit for cross-browser compatibility
3. **Virtualization**: react-window or react-virtualized for large forms
4. **Persistence**: IndexedDB with Dexie.js wrapper
5. **Build Tool**: Vite for fast development and optimized builds
6. **Styling**: CSS Modules or plain CSS with BEM methodology

## Data Structure Example

```javascript
{
  pages: [
    {
      id: 'page-1',
      title: 'Page 1',
      items: [
        {
          id: 'q-1',
          type: 'text',
          question: 'What is your name?',
          required: false
        },
        {
          id: 's-1',
          type: 'section',
          title: 'Personal Info',
          collapsed: false,
          items: [
            {
              id: 'q-2',
              type: 'checkbox',
              question: 'Select interests',
              options: ['Sports', 'Music', 'Reading']
            }
          ]
        }
      ]
    }
  ]
}
```

## Performance Optimizations

- React.memo for preventing unnecessary re-renders
- Virtual scrolling for large question lists
- Debounced IndexedDB saves
- Lazy loading for nested sections
- Web Workers for heavy computations (if needed)

## Accessibility Features

- ARIA labels and roles
- Keyboard navigation (Tab, Enter, Arrow keys)
- Focus management
- Screen reader announcements
- Semantic HTML

## Mobile Responsiveness

- Touch event handlers for drag-and-drop
- Responsive breakpoints
- Mobile-optimized UI (larger touch targets)
- Swipe gestures support
