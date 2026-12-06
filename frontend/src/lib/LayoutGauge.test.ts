import { afterEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import LayoutGauge from './LayoutGauge.svelte';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reports only the gap inside the fixed viewport, not the physical screen difference', async () => {
  const close = vi.fn();
  const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect = disconnect });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('screen', { height: 874 });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function(this: Element) {
    return { bottom: this.matches('form') ? 796 : 812, height: 812 } as DOMRect;
  });
  const form = document.createElement('form');
  form.className = 'add-todo-bottom';
  document.body.append(form);
  try {
    const view = render(LayoutGauge, { props: { version: 'candidate', onClose: close } });
    expect(screen.getByText(/FoodList candidate · app/)).toHaveTextContent('Formkant 796 · fast kant 812 · glapp 16 CSS-px');
    expect(screen.getByText(/Skärm 874/)).toBeInTheDocument();
    await fireEvent.click(screen.getByRole('button', { name: 'Avsluta mätning' }));
    expect(close).toHaveBeenCalledOnce();
    view.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  } finally { form.remove(); }
});
