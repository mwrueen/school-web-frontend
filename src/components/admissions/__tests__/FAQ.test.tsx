import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import FAQ from '../FAQ';
import { FAQItem } from '../../../types';

const mockFAQs: FAQItem[] = [
  {
    id: 1,
    question: 'What is the minimum age for admission?',
    answer: 'The minimum age for admission to Grade 1 is 6 years as of September 1st of the academic year.',
    category: 'general',
    order: 1
  },
  {
    id: 2,
    question: 'What documents are required for admission?',
    answer: 'Required documents include:\n- Birth certificate\n- Previous school records\n- Medical certificate\n- Passport-size photographs',
    category: 'documents',
    order: 1
  },
  {
    id: 3,
    question: 'Is there an entrance exam?',
    answer: 'Yes, there is an entrance examination for grades 3 and above. The exam covers basic mathematics and language skills.',
    category: 'examination',
    order: 1
  },
  {
    id: 4,
    question: 'When is the application deadline?',
    answer: 'The application deadline is March 31st for the following academic year. Late applications may be considered on a case-by-case basis.',
    category: 'general',
    order: 2
  },
  {
    id: 5,
    question: 'How can I track my application status?',
    answer: 'You can track your application status by logging into the parent portal with your application reference number.',
    category: 'application',
    order: 1
  }
];

describe('FAQ', () => {
  it('renders loading state correctly', () => {
    render(<FAQ faqs={[]} isLoading={true} />);
    
    // In loading state, check for the loading skeleton structure
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
  });

  it('renders search input and category filter', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    expect(screen.getByLabelText('Search FAQs:')).toBeInTheDocument();
    expect(screen.getByLabelText('Category:')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search questions and answers...')).toBeInTheDocument();
  });

  it('displays all FAQ questions initially', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    expect(screen.getByText('What is the minimum age for admission?')).toBeInTheDocument();
    expect(screen.getByText('What documents are required for admission?')).toBeInTheDocument();
    expect(screen.getByText('Is there an entrance exam?')).toBeInTheDocument();
    expect(screen.getByText('When is the application deadline?')).toBeInTheDocument();
    expect(screen.getByText('How can I track my application status?')).toBeInTheDocument();
  });

  it('groups FAQs by category when showing all categories', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    // Check that questions are grouped properly by looking for specific questions
    expect(screen.getByText('What is the minimum age for admission?')).toBeInTheDocument();
    expect(screen.getByText('When is the application deadline?')).toBeInTheDocument();
    expect(screen.getByText('What documents are required for admission?')).toBeInTheDocument();
    expect(screen.getByText('Is there an entrance exam?')).toBeInTheDocument();
    expect(screen.getByText('How can I track my application status?')).toBeInTheDocument();
  });

  it('shows results count', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    expect(screen.getByText('Showing 5 of 5 questions')).toBeInTheDocument();
  });

  it('expands and collapses FAQ answers when clicked', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const firstQuestion = screen.getByText('What is the minimum age for admission?');
    
    // Initially, answer should not be visible
    expect(screen.queryByText(/The minimum age for admission to Grade 1/)).not.toBeInTheDocument();
    
    // Click to expand
    fireEvent.click(firstQuestion);
    
    // Answer should now be visible
    expect(screen.getByText(/The minimum age for admission to Grade 1/)).toBeInTheDocument();
    
    // Click again to collapse
    fireEvent.click(firstQuestion);
    
    // Answer should be hidden again
    expect(screen.queryByText(/The minimum age for admission to Grade 1/)).not.toBeInTheDocument();
  });

  it('displays multi-line answers correctly', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const documentsQuestion = screen.getByText('What documents are required for admission?');
    fireEvent.click(documentsQuestion);
    
    expect(screen.getByText('Required documents include:')).toBeInTheDocument();
    expect(screen.getByText('- Birth certificate')).toBeInTheDocument();
    expect(screen.getByText('- Previous school records')).toBeInTheDocument();
    expect(screen.getByText('- Medical certificate')).toBeInTheDocument();
    expect(screen.getByText('- Passport-size photographs')).toBeInTheDocument();
  });

  it('filters FAQs by search term', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const searchInput = screen.getByPlaceholderText('Search questions and answers...');
    fireEvent.change(searchInput, { target: { value: 'entrance exam' } });
    
    expect(screen.getByText('Showing 1 of 5 questions for "entrance exam"')).toBeInTheDocument();
    expect(screen.getByText('Is there an entrance exam?')).toBeInTheDocument();
    expect(screen.queryByText('What is the minimum age for admission?')).not.toBeInTheDocument();
  });

  it('filters FAQs by category', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const categoryFilter = screen.getByLabelText('Category:');
    fireEvent.change(categoryFilter, { target: { value: 'general' } });
    
    expect(screen.getByText('Showing 2 of 5 questions in general')).toBeInTheDocument();
    expect(screen.getByText('What is the minimum age for admission?')).toBeInTheDocument();
    expect(screen.getByText('When is the application deadline?')).toBeInTheDocument();
    expect(screen.queryByText('What documents are required for admission?')).not.toBeInTheDocument();
  });

  it('combines search and category filters', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const searchInput = screen.getByPlaceholderText('Search questions and answers...');
    const categoryFilter = screen.getByLabelText('Category:');
    
    fireEvent.change(categoryFilter, { target: { value: 'general' } });
    fireEvent.change(searchInput, { target: { value: 'deadline' } });
    
    expect(screen.getByText('Showing 1 of 5 questions for "deadline" in general')).toBeInTheDocument();
    expect(screen.getByText('When is the application deadline?')).toBeInTheDocument();
    expect(screen.queryByText('What is the minimum age for admission?')).not.toBeInTheDocument();
  });

  it('shows no results message when no FAQs match criteria', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const searchInput = screen.getByPlaceholderText('Search questions and answers...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent term' } });
    
    expect(screen.getByText('No FAQs found matching your criteria.')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your search terms or selecting a different category.')).toBeInTheDocument();
  });

  it('populates category dropdown with unique categories', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const categoryFilter = screen.getByLabelText('Category:');
    
    // Check that all unique categories are present
    expect(screen.getByRole('option', { name: 'All Categories' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Application' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Documents' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Examination' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'General' })).toBeInTheDocument();
  });

  it('rotates arrow icon when FAQ is expanded', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const firstQuestionButton = screen.getByRole('button', { name: /What is the minimum age for admission/i });
    const arrowIcon = firstQuestionButton.querySelector('svg');
    
    // Initially not rotated
    expect(arrowIcon).not.toHaveClass('rotate-180');
    
    // Click to expand
    fireEvent.click(firstQuestionButton);
    
    // Should be rotated
    expect(arrowIcon).toHaveClass('rotate-180');
  });

  it('displays contact information section', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    expect(screen.getByText('Still have questions?')).toBeInTheDocument();
    expect(screen.getByText('admissions@school.edu')).toBeInTheDocument();
    expect(screen.getByText('(123) 456-7890')).toBeInTheDocument();
  });

  it('sorts FAQs by order within categories', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const categoryFilter = screen.getByLabelText('Category:');
    fireEvent.change(categoryFilter, { target: { value: 'general' } });
    
    const questions = screen.getAllByRole('button');
    const questionTexts = questions.map(button => button.textContent);
    
    // The first question should be the one with order 1, second should be order 2
    expect(questionTexts[0]).toContain('What is the minimum age for admission?');
    expect(questionTexts[1]).toContain('When is the application deadline?');
  });

  it('handles empty FAQ list gracefully', () => {
    render(<FAQ faqs={[]} isLoading={false} />);
    
    expect(screen.getByText('Frequently Asked Questions')).toBeInTheDocument();
    expect(screen.getByText('Showing 0 of 0 questions')).toBeInTheDocument();
    expect(screen.getByText('No FAQs found matching your criteria.')).toBeInTheDocument();
  });

  it('searches in both questions and answers', () => {
    render(<FAQ faqs={mockFAQs} isLoading={false} />);
    
    const searchInput = screen.getByPlaceholderText('Search questions and answers...');
    fireEvent.change(searchInput, { target: { value: 'mathematics' } }); // This word is in an answer, not question
    
    expect(screen.getByText('Showing 1 of 5 questions for "mathematics"')).toBeInTheDocument();
    expect(screen.getByText('Is there an entrance exam?')).toBeInTheDocument();
  });
});