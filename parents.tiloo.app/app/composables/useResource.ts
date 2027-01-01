import { onMounted, ref, shallowRef } from 'vue';
import { errorMessage } from '~/utils/errors';

/** Loads data when the page opens and runs actions that refresh it. */
export function useResource<T>(fetcher: () => Promise<T>) {
  const data = shallowRef<T | null>(null);
  const pending = ref(true);
  const busy = ref(false);
  const error = ref('');

  async function refresh() {
    pending.value = true;
    error.value = '';
    try {
      data.value = await fetcher();
    } catch (err) {
      error.value = errorMessage(err);
    } finally {
      pending.value = false;
    }
  }

  async function run(action: () => Promise<unknown>) {
    busy.value = true;
    error.value = '';
    try {
      await action();
      data.value = await fetcher();
    } catch (err) {
      error.value = errorMessage(err);
    } finally {
      busy.value = false;
    }
  }

  onMounted(refresh);
  return { data, pending, busy, error, refresh, run };
}
