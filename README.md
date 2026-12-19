# Космический Атлас

Интерактивный 3D-атлас Солнечной системы, звёздного неба, созвездий, экзопланет и условного вида Млечного Пути.

## Структура

- `src/scene` — Three.js/R3F сцена и объекты
- `src/components` — элементы интерфейса React
- `src/data` — локальный каталог объектов
- `src/store` — Zustand-состояние приложения
- `src/types` — общие TypeScript-типы
- `src/App.tsx` — режимы, поиск, фильтры и панель объекта
- `src/styles.css` — адаптивный интерфейс

## Зависимости

- React и React DOM
- Vite и TypeScript
- Three.js
- @react-three/fiber
- @react-three/drei
- Zustand

## Установка и запуск

```bash
cd COSMOS
npm install
npm run dev
```

Сборка:

```bash
npm run build
npm run preview
```

## Обновление данных

Временные данные находятся в `src/data/objects.json` и `src/data/moons.json`. Записи спутников объединяются с основным каталогом и соответствуют интерфейсу `UniverseObject` в `src/types/object.ts`.

Для NASA Exoplanet Archive можно реализовать адаптер в `src/api/exoplanets.ts`, получать нужные поля и преобразовывать записи к `UniverseObject`. Затем заменить прямой импорт JSON в компонентах вызовом адаптера или ленивой загрузкой данных.

Для реальных API сохраняйте преобразование в одном месте:

```ts
// Пример: сырой ответ API -> UniverseObject
const item: UniverseObject = {
  id: raw.pl_name,
  name: raw.pl_name,
  type: 'exoplanet',
  description: 'Описание из проверенного источника',
  mass: raw.pl_bmasse ?? null,
  radius: raw.pl_rade ?? null,
  distanceFromSun: null,
  distanceFromEarth: raw.sy_dist ?? null,
  orbitalPeriod: raw.pl_orbper ?? null,
  rotationPeriod: null,
  temperature: raw.pl_eqt ?? null,
  discoveredYear: raw.disc_year ?? null,
  imageUrl: null,
  facts: [],
  sources: ['NASA Exoplanet Archive'],
  position: { x: 0, y: 0, z: 0 },
  orbit: null,
}
```

## Работающие функции

- 3D-сцена Солнечной системы с Солнцем, восьмью планетами, Луной и Плутоном
- Орбиты, названия, выборочный масштаб и подсветка объектов
- Плавный перелёт камеры к выбранному объекту
- Управление мышью и тач-жестами через OrbitControls
- Информационная панель с описанием и источниками
- Поиск с автодополнением
- Фильтры типов объектов
- Режимы звёзд/созвездий, экзопланет и условного Млечного Пути
- Адаптивный мобильный интерфейс

## Улучшения

- Истинные орбиты и даты JPL Horizons
- Текстуры планет и загрузка иллюстраций NASA
- Больше спутников и карликовых планет
- Границы созвездий и звёздные каталоги
- NASA Exoplanet Archive API и кеширование
- Кластеризация удалённых объектов
