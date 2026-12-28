import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TodayNutritionCard } from './TodayNutritionCard';

const baseProps = {
  calLeft: 1240, calPct: 42,
  proConsumed: 90, proTarget: 165, proPct: 55,
  carbConsumed: 150, carbTarget: 264, carbPct: 57,
  fatConsumed: 30, fatTarget: 43, fatPct: 70,
  mealsMap: {
    BREAKFAST: { calories: 0, logged: false, count: 0 },
    LUNCH: { calories: 0, logged: false, count: 0 },
    DINNER: { calories: 0, logged: false, count: 0 },
    SNACK: { calories: 0, logged: false, count: 0 },
  },
  onSelectMealType: vi.fn(),
};

describe('TodayNutritionCard', () => {
  it('renders "kcal left today" as a heading, not just inside the donut', () => {
    render(<TodayNutritionCard {...baseProps} />);
    expect(screen.getByRole('heading', { name: /1,240 kcal left today/i })).toBeInTheDocument();
  });

  it('renders zero kcal left as a plain non-negative number', () => {
    render(<TodayNutritionCard {...baseProps} calLeft={0} />);
    expect(screen.getByRole('heading', { name: /0 kcal left today/i })).toBeInTheDocument();
  });

  it('drops "today" from the heading when viewing a different date', () => {
    render(<TodayNutritionCard {...baseProps} isViewingDifferentDate={true} />);
    expect(screen.getByRole('heading', { name: '1,240 kcal left' })).toBeInTheDocument();
  });
});
