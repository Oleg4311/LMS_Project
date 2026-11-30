import React, { useEffect, useState } from 'react';
import { loadYmaps } from '../../utils/ymaps';


export default function MapSpb() {

    const [error, setError] = useState('');

    useEffect(() => {
        let map = null;
        let active = true;

        function init(ymaps) {
          map = new ymaps.Map('map-spb', {
            // условная точка в центре города: адрес кампуса вымышлен
            center: [59.938784, 30.314997],
            zoom: 10,
            controls: ['routeButtonControl', 'trafficControl', 'typeSelector', 'fullscreenControl']
          }, {
            searchControlProvider: 'yandex#search',
            suppressMapOpenBlock: true,
          });
                    let control = map.controls.get('routeButtonControl');
          control.routePanel.state.set({
            // Тип маршрутизации.
          type: 'masstransit',
          fromEnabled: true,
          to: [59.938784, 30.314997],
          toEnabled: true
        });
        control.routePanel.options.set({
          // Запрещаем показ кнопки, позволяющей менять местами начальную и конечную точки маршрута.
          allowSwitch: false,
          // Включим определение адреса по координатам клика.
          // Адрес будет автоматически подставляться в поле ввода на панели, а также в подпись метки маршрута.
          reverseGeocoding: true,
          // Зададим виды маршрутизации, которые будут доступны пользователям для выбора.
          types: { masstransit: true, pedestrian: true, taxi: true }
      });

        let myPlacemark = new ymaps.Placemark([59.938784, 30.314997], {
            balloonContent: 'Кампус «Юг» (демонстрационная точка)',
          }, {
            preset: 'islands#blueEducationIcon',
          });
        map.geoObjects.add(myPlacemark);
        }
        loadYmaps()
            .then((ymaps) => { if (active) init(ymaps); })
            .catch((e) => {
                if (active) setError(e.message === 'no-key'
                    ? 'Карта отключена: не задан ключ Яндекс Карт.'
                    : 'Не удалось загрузить Яндекс Карты.');
            });

        return () => {
            active = false;
            if (map) map.destroy();
        };
      }, []);
  if (error) return <p>{error}</p>;
  return (

        <div
          id="map-spb"
          className="map"
          style={{
            display: "flex", width: '800px', height: '400px',
          }}
        />

  )
}