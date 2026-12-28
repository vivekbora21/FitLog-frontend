import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TodayStatsRow } from './TodayStatsRow';

describe('TodayStatsRow', () => {
  it('renders only the three macro cards, no journey or calories card', () => {
    render(
      <TodayStatsRow
        proConsumed={90} proTarget={165} proPct={55}
        carbConsumed={150} carbTarget={264} carbPct={57}
        fatConsumed={30} fatTarget={43} fatPct={70}
      />
    );
    expect(screen.getByText('Protein')).toBeInTheDocument();
    expect(screen.getByText('Carbs')).toBeInTheDocument();
    expect(screen.getByText('Fat')).toBeInTheDocument();
    expect(screen.queryByText('Calories')).not.toBeInTheDocument();
    expect(screen.queryByText(/Day \d+ of \d+/)).not.toBeInTheDocument();
  });
});
