import React from 'react';
import { FormProvider } from './context/FormContext';
import FormBuilder from './components/FormBuilder/FormBuilder';

const App: React.FC = () => {
  return (
    <FormProvider>
      <FormBuilder />
    </FormProvider>
  );
};

export default App;
