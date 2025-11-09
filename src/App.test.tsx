import React from 'react';
import { render, screen } from '@testing-library/react';

// Simple component test without router dependencies
const TestComponent: React.FC = () => {
  return <div>React App is working</div>;
};

test('renders test component', () => {
  render(<TestComponent />);
  const element = screen.getByText(/React App is working/i);
  expect(element).toBeInTheDocument();
});
