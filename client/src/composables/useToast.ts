import { reactive } from 'vue';

interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

const state = reactive<{ items: Toast[] }>({ items: [] });
let counter = 0;

function push(type: Toast['type'], message: string) {
  const id = ++counter;
  state.items.push({ id, type, message });
  setTimeout(() => {
    const idx = state.items.findIndex((t) => t.id === id);
    if (idx >= 0) state.items.splice(idx, 1);
  }, 4000);
}

export function useToast() {
  return {
    toasts: state.items,
    success: (m: string) => push('success', m),
    error: (m: string) => push('error', m),
  };
}