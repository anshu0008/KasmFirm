export const MATCH_VISUAL_WIDTH_MODIFIERS = [
  {
    name: 'matchVisualWidth',
    enabled: true,
    phase: 'beforeWrite',
    requires: ['computeStyles'],
    fn({ state }) {
      state.styles.popper.width = `${state.rects.reference.width}px`;
    },
  },
];
