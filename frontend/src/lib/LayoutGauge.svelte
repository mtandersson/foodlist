<script lang="ts">
  import { onMount } from 'svelte';

  let { version, onClose }: { version: string; onClose: () => void } = $props();
  let probe: HTMLDivElement;
  let dvh: HTMLSpanElement;
  let reading = $state('');

  // Opt-in and local to this screen: no telemetry, list text, URLs or IDs.
  onMount(() => {
    let frame = 0;
    const vv = window.visualViewport;
    const px = (value: number | undefined) => value === undefined ? '–' : Math.round(value);
    function measure() {
      frame = 0;
      const form = document.querySelector('.add-todo-bottom');
      const bottom = form?.getBoundingClientRect().bottom;
      const edge = probe.getBoundingClientRect().bottom;
      const css = getComputedStyle(probe);
      const container = document.querySelector('.todo-list-container');
      const layout = container ? getComputedStyle(container) : null;
      const standalone = window.matchMedia('(display-mode: standalone)').matches
        || (navigator as Navigator & { standalone?: boolean }).standalone;
      reading = [
        `FoodList ${version} · ${standalone ? 'app' : 'flik'} · ${form?.contains(document.activeElement) ? 'fält i fokus' : 'utan fältfokus'}`,
        `Skärm ${screen.height} · fönster ${window.innerHeight} · synligt ${px(vv?.height)} (+${px(vv?.offsetTop)}) · zoom ${vv?.scale ?? '–'}`,
        `100dvh ${px(dvh.getBoundingClientRect().height)} · lista ${layout?.position ?? '–'} · utfyllnad ↓${layout?.paddingBottom ?? '–'}`,
        `Säker yta ↑${css.paddingTop} ↓${css.paddingBottom}`,
        `Formkant ${px(bottom)} · fast kant ${px(edge)} · glapp ${px(bottom === undefined ? undefined : edge - bottom)} CSS-px`
      ].join('\n');
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    const observer = new ResizeObserver(queue);
    observer.observe(probe);
    const list = document.querySelector('.todo-list-container');
    if (list) observer.observe(list);
    window.addEventListener('resize', queue);
    vv?.addEventListener('resize', queue);
    vv?.addEventListener('scroll', queue);
    document.addEventListener('focusin', queue);
    document.addEventListener('focusout', queue);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', queue);
      vv?.removeEventListener('resize', queue);
      vv?.removeEventListener('scroll', queue);
      document.removeEventListener('focusin', queue);
      document.removeEventListener('focusout', queue);
      cancelAnimationFrame(frame);
    };
  });
</script>

<div class="edge" aria-hidden="true" bind:this={probe}><span bind:this={dvh}></span></div>
<div class="panel">
  <strong>Layoutmått</strong>
  <div class="numbers">{reading}</div>
  Den streckade linjen visar webbsidans fasta nederkant.
  <button type="button" onclick={onClose}>Avsluta mätning</button>
</div>

<style>
  .edge {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 9997;
    border-bottom: 3px dashed #ff3679;
    padding: env(safe-area-inset-top, 0px) 0 env(safe-area-inset-bottom, 0px);
  }
  .edge span { position: absolute; top: 0; width: 0; height: 100dvh; }
  .panel {
    position: fixed;
    z-index: 9998;
    top: max(8%, env(safe-area-inset-top, 0px));
    left: max(8px, env(safe-area-inset-left, 0px));
    max-width: calc(100% - 24px);
    padding: 8px;
    background: #101520;
    color: white;
    font: 12px/1.35 system-ui, sans-serif;
    border-radius: 6px;
    pointer-events: none;
  }
  .numbers { white-space: pre-line; font-variant-numeric: tabular-nums; }
  button { display: block; margin-top: 4px; min-height: 44px; pointer-events: auto; }
</style>
