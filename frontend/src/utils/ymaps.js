let loading = null;

// Ключ берётся из переменной сборки REACT_APP_YANDEX_MAPS_API_KEY.
export function loadYmaps(apiKey = import.meta.env.REACT_APP_YANDEX_MAPS_API_KEY) {
  if (!apiKey) return Promise.reject(new Error('no-key'));
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
      script.onload = () => window.ymaps.ready(() => resolve(window.ymaps));
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error('load-failed'));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}
