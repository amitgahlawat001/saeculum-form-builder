import React from 'react';
import { useFormContext } from '../../context/FormContext';
import { ACTION_TYPES } from '../../utils/constants';
import Button from '../common/Button/Button';
import Icon from '../common/Icon/Icon';

interface PageNavigationProps {
  currentPage: number;
  setCurrentPage: (index: number) => void;
}

const PageNavigation: React.FC<PageNavigationProps> = ({ currentPage, setCurrentPage }) => {
  const { state, dispatch } = useFormContext();

  const addPage = () => {
    dispatch({ type: ACTION_TYPES.ADD_PAGE });
    setCurrentPage(state.pages.length);
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6">
      <div className="flex gap-1 overflow-x-auto">
        {state.pages.map((page, index) => (
          <button
            key={page.id}
            className={`px-6 py-3 whitespace-nowrap transition-all border-b-2 font-medium ${
              currentPage === index
                ? 'text-primary border-primary bg-indigo-50'
                : 'text-gray-600 border-transparent hover:text-gray-900 hover:bg-gray-50'
            }`}
            onClick={() => setCurrentPage(index)}
          >
            {page.title || `Page ${index + 1}`}
          </button>
        ))}
        <Button 
          variant="ghost" 
          size="sm" 
          icon={<Icon name="plus" size={16} />} 
          onClick={addPage}
          className="ml-2"
        >
          Add Page
        </Button>
      </div>
    </div>
  );
};

export default PageNavigation;
