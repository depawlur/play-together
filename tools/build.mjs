import {readFileSync as read, writeFileSync as write, copyFileSync as copy} from 'node:fs';
import assert from 'node:assert/strict';
const txt=p=>read(p,'utf8'),D=JSON.parse(txt('src/data.json'));
const {stories,q,slots,labels,extra,guide,shop,workshop,refs}=D;
const sizes=JSON.parse(txt('docs/models/sizes.js').split('=')[1].trim().slice(0,-1));
const files={},tasks=[],used=new Set();
assert.equal(stories.length,52);
assert.equal(slots.length,364);
assert.equal(Object.keys(labels).length,26);
const top=`# Игры с ребёнком — год на ферме

[Открыть сайт](https://depawlur.github.io/play-together/) · [Календарь](https://depawlur.github.io/play-together/#year) · [Задачи](https://depawlur.github.io/play-together/#ideas) · [3D-модели](https://depawlur.github.io/play-together/#lab)\n\nСамостоятельный русскоязычный проект для коротких совместных игр. С пустого ковра до деревни с домами, двумя мостами, молочной фермой, огородом, транспортом, кафе и рынком. Один год, 52 недели и свободный финал. Все идеи и подсказки есть в этом документе. Его можно передать отдельно.

**Начните с дня 1.** Откройте docs/index.html или автономный файл сайта. Для первого вечера достаточно пяти крупных кубиков и подходящей по возрасту фигурки. Даты условны. Текущий проект независим от других семейных планов.

- [Игры по дням](#календарь)
- [Что подготовить](#реквизит)
- [Мастерская](#мастерская)
- [Как продолжить проект](#передача)

В 338 днях по три ситуации, в 26 днях по одной. Всего 1 040 пар «задача и решение». В каждом дне сначала игра по сюжету, затем по желанию небольшая проблема и её продолжение. День 365 оставлен ребёнку. Не нужно успевать всё.

${guide.map(([n,p])=>'### '+n+'\n\n'+p).join('\n\n')}

## Реквизит

Отмечайте наличие, а не факт покупки. Берите только то, чего ещё нет. Печатные модели — вариант для демонстрации взрослым. Товары разных серий можно использовать в одном сюжете без механического соединения.

${shop.map(([g,n,p,u])=>'- [ ] **'+n+'** · '+g+'. '+p+(u?' [Карточка товара]('+u+')':'')).join('\n')}

## Мастерская

${workshop.map(([n,p])=>'### '+n+'\n\n'+p).join('\n\n')}

| Модель | STL в проекте | Габариты печати, мм |
|---|---|---|
${Object.entries(labels).map(([k,n])=>'| '+n+' | ['+k+'.stl](docs/models/'+k+'.stl) | '+sizes[k].join(' × ').replaceAll('.',',')+' |').join('\n')}

Порядок изготовления на выбор взрослого

1. Для начала сделайте бумажный план фермы, пробный кирпич и фасад. Для подвижного героя возьмите готовую крупную фигурку. Печатный человечек цельный.
2. Соберите трактор и прицеп после пробной примерки оси и пары колёс. Отдельную машину можно добавить позже. Нужны 2 пары 60 мм для трактора с прицепом и ещё 2 для машины. Пара 80 мм нужна одна.
3. Сделайте луг, два тюка, ведро, кормушку и корову. Вторую корову введите на неделе 27. Раскрасьте разными пятнами.
4. Для заправки нужны колонка и условная канистра. Для молочного маршрута — бидон, прилавок и баночка. Для роста растений меняйте рисунок семени на росток и на плод.
5. Декорации заменяют рисунки, коробки, полотенца и картон. Поставьте на полу мост или две арки с широкими подъездами. В мастерской нет моторов, топлива и настоящих строительных смесей.

## Передача

- Сайт автономный, без сервера, CDN, учётных записей и аналитики. GitHub Pages публикует каталог /docs из ветки main. После изменений пересоберите сайт и отправьте обновлённые файлы в main. Ссылка на домашнюю страницу поддерживает фрагменты #day-1, #year, #ideas, #kit, #lab-tractor и #about.
- Для доработки используйте src/data.json, src/index.html, src/site.css, src/site.js и docs/farm.svg. Данные содержат stories (тема, ключи предметов и семь действий), q (семь вопросов), extra (26 ситуаций на предмет), slots (день и номер пары), guide, shop, refs и workshop. Не меняйте порядок старых дней и ключи без миграции отметок play-together.v1.
- Запустите **node tools/build.mjs** из корня с Node 20+. Команда проверяет расписание и файлы, обновляет README.md, docs/README.md и docs/index.html. Для изменений моделей сначала запустите **python tools/build_models.py** из корня с Python 3.12, numpy и manifold3d 4.0.0. Файлы STL содержат геометрию в миллиметрах. Нет команд для физической печати.
- Для нового публичного репозитория есть необязательный tools/publish.ps1. Нужны PowerShell 7, Git, Node.js 20+ и настроенный вход в GitHub CLI. Запуск **pwsh -File tools/publish.ps1** только собирает проект и показывает целевой аккаунт. Флаг **-Publish** создаёт новый публичный репозиторий play-together в указанном аккаунте, отправляет main и запрашивает Pages из docs. Используйте только для чистой копии проекта без личных файлов и без существующего origin. Для уже созданного репозитория используйте обычный git push.
- После пересборки проверьте узкий экран, день 365, избранное, список покупок, скачивание STL и печать. Никогда не публикуйте имена детей, содержимое личных списков, адреса, номера заказов и фотографии семьи. Геометрия моделей проверяется программно. Перед использованием нужна физическая проверка взрослым.

### Справочные материалы

${refs.map(([n,u])=>'- ['+n+']('+u+')').join('\n')}

## Календарь

`;
let md=top;
for(const [k,label] of Object.entries(labels)){
 const b=read('docs/models/'+k+'.stl');
 assert.equal(b.length,84+b.readUInt32LE(80)*50);
 files[k]=b.toString('base64');
 assert.equal(extra[k].length,26)
}
for(let w=0;w<52;w++){
 const [name,keys,...days]=stories[w];
 assert.equal(days.length,7);assert.equal(q[w].length,7);
 const props=[...new Set([...keys.split(' '),...slots.slice(w*7,w*7+7).filter(Boolean).map(o=>o[0])])];props.forEach(k=>assert(labels[k]));
 md+='### Неделя '+(w+1)+'. '+name+'\n\nНа неделю пригодятся '+props.map(k=>labels[k].toLowerCase()).join(', ')+'.\n\n';
 for(let i=0;i<7;i++){
 const d=w*7+i,slot=slots[d];md+='**День '+(d+1)+'. '+q[w][i]+'**\n\n'+days[i]+'\n\n';
 tasks.push(q[w][i]);assert(days[i].trim());
 if(!slot)continue;
 const [k,n]=slot;assert(!used.has(k+n));used.add(k+n);
 for(let j=0;j<2;j++){
 const [t,a]=extra[k][2*n+j];assert(t&&a);tasks.push(t);
 md+='- '+labels[k]+' · '+t+'. '+a[0].toUpperCase()+a.slice(1)+'.\n'
 }
 md+='\n'
 }
}
md+='### День 365. Продолжение придумывает ребёнок\n\n'+D.final+'\n';
assert.equal(used.size,338);assert.equal(tasks.length,1040);assert.equal(new Set(tasks.map(x=>x.toLowerCase().replaceAll('ё','е'))).size,1040);
const data=Object.entries({D,sizes,files,readme:md}).map(([k,v])=>'const '+k+'='+JSON.stringify(v).replaceAll('<','\\u003c')+';').join('\n');
const js=txt('src/site.js');
new Function(data+'\n'+js);
const html=txt('src/index.html').replace('/*STYLE*/',()=>txt('src/site.css')+'\n[hidden]{display:none!important}').replace('<!--ART-->',()=>txt('docs/farm.svg')).replace('/*DATA*/',()=>data).replace('/*APP*/',()=>js);
write('README.md',md);write('docs/README.md',md.replaceAll('](docs/models/','](models/'));write('docs/index.html',html);
console.log('OK',tasks.length,'unique missions,',used.size,'pairs,',Object.keys(files).length,'models,',Buffer.byteLength(html),'bytes');
