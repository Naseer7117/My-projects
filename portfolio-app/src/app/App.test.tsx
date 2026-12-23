import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

/*
 * Smoke tests: prove the app renders and the home page + navigation are present.
 * (The animation APIs these components touch are stubbed in setupTests.ts.)
 */
describe('App', () => {
  it('renders the home hero call-to-action', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /view projects/i })).toBeInTheDocument();
  });

  it('renders the primary navigation tabs', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /^skills$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^contact$/i })).toBeInTheDocument();
  });

  it('offers the resume as a named PDF download (navbar + hero) and a view link', () => {
    render(<App />);
    const downloads = screen.getAllByRole('link', { name: /download resume/i });
    expect(downloads.length).toBeGreaterThanOrEqual(2);
    downloads.forEach((a) => {
      expect(a).toHaveAttribute('href', expect.stringMatching(/\.pdf$/));
      expect(a).toHaveAttribute('download', 'Naseeruddin_Shaik_Resume.pdf');
    });
    expect(screen.getAllByRole('link', { name: /view resume/i })[0]).not.toHaveAttribute('download');
  });
});
