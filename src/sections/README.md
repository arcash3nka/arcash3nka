# Блоки страницы

Файл в этой папке это блок README. Он появится на странице, если его имя есть в `sections` в `content.json`.

```js
export default {
  // Какие картинки нужны блоку. Каждая рисуется в обеих темах.
  async images({ content, activity, resolve }) {
    return [{ id: "hello", w: 846, h: 100, frames: 1, fps: 1, draw(g, { p, frame, theme }) {} }];
  },
  // Разметка. pic(id, ширина, описание) вставляет картинку под тему посетителя.
  html({ content, pic }) { return `<p>${pic("hello", "100%", "Привет")}</p>`; },
};
```
