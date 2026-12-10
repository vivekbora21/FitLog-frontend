import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MacroBreakdownCard } from './MacroBreakdownCard';

describe('MacroBreakdownCard', () => {
  it('renders 0% distribution and no colored macro arcs when no food is logged', () => {
    const { container } = render(
      <MacroBreakdownCard
        totalCalories={0}
        proteinG={0}
        carbsG={0}
        fatG={0}
        targetProtein={130}
        targetCarbs={230}
        targetFat={67}
      />
    );

    expect(screen.getAllByText('0 g (0%)')).toHaveLength(3);
    // Only the neutral background track circle should render when all macros are 0
    const circles = container.querySelectorAll('svg circle');
    expect(circles).toHaveLength(1);
  });

  it('renders proportional arcs when macros are logged', () => {
    const { container } = render(
      <MacroBreakdownCard
        totalCalories={400}
        proteinG={50}
        carbsG={25}
        fatG={11}
        targetProtein={130}
        targetCarbs={230}
        targetFat={67}
      />
    );

    const circles = container.querySelectorAll('svg circle');
    expect(circles).toHaveLength(4);
  });
});
