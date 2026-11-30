import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axe from 'axe-core';
import { LandingPage } from '@/pages/LandingPage';
import { AppShell } from '@/components/layout/AppShell';

async function checkA11y(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false }, // jsdom cannot compute styled layout colors
    },
  });
  return results.violations;
}

describe('Axe Accessibility Scans (Public Landing & App Shell)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('LandingPage produces zero axe accessibility violations', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>
    );

    const violations = await checkA11y(container);
    expect(violations).toEqual([]);
  });

  it('AppShell produces zero axe accessibility violations', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/app']}>
        <AppShell>
          <div className="p-4">
            <h1 className="text-xl font-bold">Overview</h1>
            <p>Dashboard main content area</p>
          </div>
        </AppShell>
      </MemoryRouter>
    );

    const violations = await checkA11y(container);
    expect(violations).toEqual([]);
  });
});
