import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TodayModals } from './TodayModals';

const noop = () => {};

describe('TodayModals dark-mode compliance', () => {
  it('never sets an inline hex color style — everything goes through CSS variables', () => {
    const { container } = render(
      <TodayModals
        workoutTitle="Push Day" durationMin={30} totalSetsCount={12} totalVolumeKg={2500}
        estimatedCaloriesBurned={200}
        exercises={[{ num: 1, name: 'Bench Press', details: '3 sets', completed: true, muscle: 'Chest', notes: 'Go deep.' }]}
        isSummaryModalOpen={true} onCloseSummary={noop} onStartNewWorkout={noop}
        selectedExercise={null} onCloseExercise={noop}
        isLogWaterOpen={false} onCloseWater={noop} waterConsumedMl={0} waterTargetMl={3500}
        waterCustomMl="" setWaterCustomMl={noop} onAddWater={noop}
        isAddNoteOpen={false} onCloseNote={noop} formattedDate="Mon, Dec 28"
        noteContent="" setNoteContent={noop} onSaveNote={noop}
      />
    );
    // jsdom canonicalizes any literal color it's given (hex or otherwise) to
    // rgb()/rgba() when serializing the style attribute, but leaves a CSS
    // var() reference untouched as literal text — so a leftover hardcoded
    // color (of any literal form) shows up as "rgb(" here, while a fixed
    // var(--token) reference never does. Matching literal "#" directly
    // would miss this: jsdom has already rewritten every hex value away
    // from its source form by the time getAttribute('style') runs.
    const hardcodedColorHits = Array.from(container.querySelectorAll<HTMLElement>('[style]'))
      .filter((el) => /rgba?\(/.test(el.getAttribute('style') || ''));
    expect(hardcodedColorHits).toHaveLength(0);
  });
});
