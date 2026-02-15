# Saeculum Form Builder

A dynamic form builder built with React that allows users to create, modify, and organize forms through an intuitive drag-and-drop interface.

## Features

✅ **Wizard-style Pages** - Split forms into multiple pages
✅ **Drag & Drop** - Reorder questions and sections
✅ **Question Types** - Text and Checkbox questions
✅ **Nested Sections** - Create hierarchical form structures
✅ **Collapsible Sections** - Organize forms efficiently
✅ **Enter Key Support** - Quick question creation
✅ **Copy/Paste** - Duplicate questions and sections
✅ **Undo/Redo** - Revert changes easily
✅ **IndexedDB Persistence** - Auto-save form data
✅ **Mobile Responsive** - Works on all devices
✅ **Performance Optimized** - Handles 1000+ questions
✅ **Accessibility** - Keyboard navigation and screen reader support

## Tech Stack

- React 18
- @dnd-kit (Drag and Drop)
- Dexie.js (IndexedDB wrapper)
- Vite (Build tool)
- CSS3 (Styling)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

### Adding Questions

- Click the "Add" button and select question type
- Press Enter after typing a question to create a new one below
- Drag questions to reorder them

### Creating Sections

- Click "Add" → "Section"
- Sections can contain questions and nested sections
- Collapse sections to drag them

### Managing Pages

- Click "Add Page" to create new pages
- Switch between pages using the page tabs
- Drag questions between pages

### Keyboard Shortcuts

- `Enter` - Create new question below current
- `Ctrl+Z` - Undo
- `Ctrl+Shift+Z` - Redo

## Project Structure

```
src/
├── components/
│   ├── FormBuilder/     # Main container
│   ├── Page/            # Page component
│   ├── Section/         # Collapsible sections
│   ├── Question/        # Question types
│   ├── Toolbar/         # Action toolbar
│   ├── PageNavigation/  # Page tabs
│   └── common/          # Reusable components
├── context/
│   └── FormContext.jsx  # Global state management
├── utils/
│   ├── constants.js     # Constants
│   ├── formHelpers.js   # Form utilities
│   └── indexedDB.js     # Database operations
└── styles/
    ├── variables.css    # CSS variables
    └── global.css       # Global styles
```

## Performance Optimizations

- Virtual scrolling for large forms
- Debounced IndexedDB saves
- React.memo for preventing re-renders
- Lazy loading for nested sections

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Accessibility

- ARIA labels and roles
- Keyboard navigation
- Focus management
- Screen reader support

## License

MIT

## Author

Developed for Saeculum Solutions Assessment By Amit Gahlawat
