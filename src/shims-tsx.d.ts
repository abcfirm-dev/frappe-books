import type { BrandingRuntimeConfig } from 'branding/runtime.js';
import type { IPC } from 'main/preload';
import Vue, { VNode } from 'vue';

declare global {
  const ipc: IPC;
  const branding: BrandingRuntimeConfig;
  namespace JSX {
    type Element = VNode;
    type ElementClass = Vue;
    interface IntrinsicElements {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [elem: string]: any;
    }
  }

  interface Window {
    ipc: IPC;
    branding: BrandingRuntimeConfig;
  }
}
