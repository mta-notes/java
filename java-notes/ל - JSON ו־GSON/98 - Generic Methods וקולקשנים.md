---
publish: false
url: json/98-generic-methods
---
# חלק 98: Generic Methods וקולקשנים

## Generic Methods to the rescue

אז לכאורה סיימתי והכול טוב ויפה. אני יכול הלכה למעשה לשחק עם הדבר הזה שנקרא `Type` ולקבל את היכולת לעשות deserialization ל‑generic types.

אבל זה די מגעיל. שימו לב, הייתי צריך פה לעשות **קאסטינג מפורש** למידע עם generics. לא נעים בכלל. נכון שזה עבד כאן, זו דוגמת בית ספר קטנה, `Foo Bar`, `Foo Buzz`. דמיינו עכשיו שאתם לוקחים איזה מידע ואתם צריכים להמיר אותו ל‑`Map` מ‑`String` ל‑`Set` של `List` של `Integer` — ווי, בלגן שלא ייאמן. לא נעים לכתוב קוד כזה, לא נעים לדבג אותו, ולא נעים לקרוא קוד כזה שבו עושים קאסטינג מפורש ליצור מסובך שמכיל בתוכו generic types וכן הלאה וכן הלאה.

השאלה היא אם אנחנו יכולים איכשהו להתגבר על החוויה הזאת, ולגרום לקומפיילר כבר בשלב הקומפילציה להכיר את הדבר הזה כ‑`Foo<Bar>` ולא שנצטרך לעשות את הקאסטינג בצורה כל כך מפורשת — למרות שהשתכנענו שב‑runtime זה עובד.

אז מסתבר שאנחנו יכולים. **Generic types to the rescue.**

מזכיר מה זה generic method? שימו לב, המתודה `fromJson` תוכננה להיות כזו שמחזירה טייפ `T`. היא מקבלת איזה אובייקט `Type` והיא מחזירה משהו מסוג `T`. אבל ה‑`T` הזה לא מוגדר במסגרת האובייקט `Gson`, אלא הוא מוגדר **במסגרת המתודה `fromJson` עצמה**:

```java
public <T> T fromJson(String json, Type typeOfT) { ... }
```

שזה אומר שהקומפיילר בא, הסתכל ואמר: "תקשיב, כשאתה קורא ל‑`fromJson`, אני אסתכל מה אתה מגדיר ב‑return value. ומבחינתי אני הולך לאשר לך להחזיר מה שזה לא יהיה שאתה מגדיר שם. אני כמובן מאחורי הקלעים אקווה ואצפה לכך שהטייפ שנתת לי כאן יהיה זהה ל‑generic value שאתה נותן לי ב‑return value".

נשמע קצת מסובך, בואו נראה. במקום לבוא ולהגיד שאני רוצה לקרוא ל‑`fromJson` עם הטייפ הזה ולהגיד "טוב, אין לי ברירה, אני אקבל `Object`", אני בא לקומפיילר ואומר לו: "תקשיב חבר, אני יודע שאני הולך לקבל כאן משהו מסוג `Foo<Bar>`. בדקתי, והטייפ הזה באמת מכיל הוראות קידוד ל‑`Foo` מסוג `Bar`. ולכן, במקום לשחק את המשחק ושאתה תחזיר לי `Object` ואני אעשה לך קאסטינג מפורש — אני בא ואומר לך כבר כאן שאני מצפה לקבל משהו מסוג `Foo<Bar>`":

```java
Foo<Bar> foo4 = gson.fromJson(fooBarAsJson, fooBarType);
System.out.println(foo4);

int id4 = foo4.getActualValue().getId();   // no casting at all!
System.out.println(id4);
```

כלומר, זה הופך להיות ההכרעה לאותו generic type שיושב כאן. מה שאומר שהקומפיילר יקבל כבר את הדבר הזה ויחזיר לי את `foo4` כבר בשבטו כ‑`Foo<Bar>`. ואם אני אנסה עכשיו לבוא ולהגיד שיושב כאן משהו אחר שאינו זהה לטייפ — אני אמור לקבל את השגיאה כבר בשלב מוקדם.

אז הנה, אכן אני מקבל כאן את `foo4` בדמות `Foo<Bar>`. אכן `foo4.toString()` עובד כאן. ועכשיו, היתרון ביחס ל‑`foo3`, הוא ש‑`foo4` כבר **מוכר על ידי הקומפיילר** כ‑`Foo<Bar>`, ולכן אין לי אלא פשוט לבוא ולקרוא ל‑`getActualValue` שלו וממנו ל‑`getId`. אותו קוד שכתבתי כאן, רק בלי הקאסטינג המכוער והמפורש שיושב שם.

שימו לב, אני לא בורח מאחריות המתכנת. הקאסטינג הזה קרה בצורה **אימפליציטית**, בצורה לא מפורשת, כאן במסגרת ההמרה של ה‑generic method. הוא פשוט לא כתוב כאן בצורה מפורשת שכזו.

אם עכשיו אני אריץ את הקוד הזה, כמובן אנחנו נצפה לראות שהוא עובד כהלכה, ואכן הנה אני מקבל פה את `foo4`, אני מקבל בדיוק את ה‑`id` הזה, והכול עובד טוב ויפה כמו שצריך.

```mermaid
flowchart TD
    A["gson.fromJson(json, Foo.class)"] --> A1["LinkedTreeMap + ClassCastException"]
    B["gson.fromJson(json, typeToken)<br/>אל Object ואז casting מפורש"] --> B1["עובד, אבל מכוער"]
    C["gson.fromJson(json, typeToken)<br/>אל Foo&lt;Bar&gt; ישירות"] --> C1["עובד ונקי — generic method"]
```

## כשמשקרים לקומפיילר

מה קורה אם מנסים להתחכם? שימו לב לתרחיש הבא. אם היינו באים ואומרים ל‑GSON: "תקשיב, אני לוקח את `fooBarAsJson`, נותן לך את **אותו טייפ** שמתאר את `Foo<Bar>`, אבל אני אומר לך שמבחינת הקומפיילר אני רוצה לחוות אותו כ‑`Foo<Buzz>`":

```java
Foo<Buzz> foo5 = gson.fromJson(fooBarAsJson, fooBarType);   // the type says Bar!
System.out.println(foo5.getActualValue().getAddress());     // BOOM at runtime
```

זוכרים ש‑`Bar` הכיל `id`, ו‑`Buzz` מכיל `String address`?

ובכן, הדבר הזה **יעבור** את הקריאה ל‑`fromJson`, כלומר הוא יצליח לעשות את ההמרה הזאת. הלכה למעשה, כשאני אבקש מ‑`foo5` את ה‑`actualValue` שלו, ואני מבחינתי אומר לקומפיילר לחוות אותו כ‑`Foo<Buzz>` — הקומפיילר יחווה את זה כמובן כ‑`Buzz`, ולכן הוא יאפשר לי לקרוא למתודה `getAddress` שקיימת רק על `Buzz`.

אבל ברגע האמת, בגלל המידע של הטייפ שיושב כאן — כאן מאחורי הקלעים יושב לי מופע של `Foo<Bar>`. ובעצם ה‑`getActualValue` הזה יחזיר לי מופע של `Bar`. לא של `Buzz`. ולכן הקריאה ל‑`getAddress` הולכת להיכשל, ולהיכשל בגדול:

```
Exception in thread "main" java.lang.ClassCastException:
    class example.gson.advanced.generics.Bar cannot be cast to
    class example.gson.advanced.generics.Buzz
```

וזה ה‑ClassCastException **הגרוע ביותר** שאנחנו יכולים לחוות. שימו לב, בניגוד למקרה הקודם, שבו עשינו קאסטינג מפורש ונכשלנו על ClassCastException — לפחות שם הקומפיילר ידע להגיד לנו "היי חבר, עשית קאסטינג כאן, ומה שקורה זה שאנחנו מבצעים כישלון בניסיון לקבל את ה‑`actualValue` הזה". הקומפיילר יודע או מצפה שיהיה כאן משהו מסוג `Buzz`, אז הקומפיילר מאחורי הקלעים שותל כאן את הקאסטינג שלו ל‑`Buzz`, אבל אז ברגע האמת הוא מקבל כאן מופע של `Bar`, והנה הוא אומר לנו "חברים, ברגע האמת חוויתי `Bar` ואני לא יכול לעשות לו קאסטינג ל‑`Buzz`".

אבל אז אנחנו חוזרים לקוד הזה ואומרים: "רגע, מה אתה רוצה? `foo5` — אני אפילו לא ניסיתי לעשות לך קאסטינג בצורה מפורשת ל‑`Bar`, אלא אני בפירוש אומר לך שמדובר כאן ב‑`Buzz`!" והמידע שמדובר ב‑`Bar` בכלל **מקודד עמוק בתוך הטייפ**. ואם אני איפה שהוא יצרתי את הטייפ הזה — אז הטייפ הזה נוצר כאן, ורק כאן, אני מגלה שהוא נולד על `Foo<Bar>`.

ודמיינו מה קורה אם אתם מקבלים את הטייפ הזה כארגומנט לפונקציה, שקיבלה אותו מפונקציה אחרת, שקיבלה אותו ממישהו אחר. ומכאן אנחנו מבינים את הקושי שיש לנו בעבודה עם generics, עם כל העבודה עם ה‑`TypeToken` וכל מה שנגזר ממנו.

זאת אומרת, אפשר להתמודד עם זה, יש הרבה workarounds, אפשר בסוף לעשות את זה בהצלחה — אבל זה עובר דרך הרבה מאוד עבודה, workaround, וכל מיני פינות שצריך להכיר בתוך העולמות האלה.

ומכאן מגיעה ההמלצה שלי, כמו שאמרתי: **חכם לא נכנס איפה שפיקח יודע לצאת.** אם אתם יכולים להימנע מעבודה עם generic types בכל מה שקשור לעבודה עם DTO‑ים שאותם אתם רוצים לסרלז — או יותר נכון, לעשות להם deserialize — אני מאוד מאוד ממליץ להימנע מזה. ואם אין לכם ברירה — הנה הכלים ש‑GSON מעמיד בפניכם כדי שתוכלו לשחק את המשחק כמו שצריך.

> [!לסיכום] בגלל type erasure, GSON לא יודע ב‑runtime מה ה‑generic type האמיתי, ולכן ממלא את המקום ב‑`LinkedTreeMap` ובמספרים כ‑`double`. הפתרון הוא `TypeToken`, שלוכד את הטייפ המלא ומעביר אותו ל‑`fromJson`. והדרך הנקייה ביותר לצרוך אותו היא דרך ה‑generic method: להשים את התוצאה ישירות למשתנה מהטיפוס הנכון, בלי קאסטינג מפורש. אבל שימו לב — `TypeToken` שומר על התאמה רק אם **אתם** דואגים שהטייפ שהעברתם והטיפוס שהצהרתם יהיו זהים. אם תשקרו לקומפיילר, תקבלו ClassCastException מבלבל במיוחד.

## קולקשנים סטנדרטיים: List

הדוגמה הבאה שאני רוצה להראות היא דוגמה שקשורה לעבודה עם **קולקשנים סטנדרטיים של Java**, שגם הם כמובן עובדים עם generic types.

וחרף כל הסיפור עם generics והכלים ש‑GSON נותן לנו כדי להתמודד עם generic types — עדיין סביר להניח שאתם תיתקלו במצב שבו יש לכם אובייקט שמכיל `List` של `Student`, ואתם רוצים לסרלז אותו ואתם אומרים לעצמכם "מה נוכל לעשות?"

אז אפשרות אחת היא להחליט שאתם חווים את ה‑`List` של `Student` כ‑**מערך** של סטודנטים. מערכים, בניגוד לקולקשנים עם generics, המידע של הטייפ של המערך — למשל מערך של סטודנטים — הוא כן משהו ש**שורד ב‑runtime**. מראש הטייפ שלו נמצא ב‑runtime, ולכן אם תעשו מערך של `Student`, GSON יודע להמיר אותו ביתר קלות חזרה למערך של `Student` בעולם הג'אוואי, מאותו מערך של סטודנטים בפורמט ה‑JSON‑י.

> [!מושגים] **מערכים ב‑Java הם covariant ו‑reified.** בניגוד ל‑`List<Student>` שנמחק ל‑`List`, מערך `Student[]` נשאר `Student[]` גם ב‑runtime — ה‑JVM באמת יודע מה סוג האיברים שלו. זו הסיבה שאפשר לכתוב `gson.fromJson(json, Student[].class)` וזה פשוט עובד, בלי `TypeToken` בכלל.

אז אם יש לכם אפשרות ביתר קלות להמיר את ה‑`List` שלכם — או ה‑`Collection`, או whatever — למערך, שווה שתעשו את זה. אבל לפעמים אין לכם אפשרות, או אולי סתם אתם לא רוצים לעבוד עם מערכים — לגיטימי לחלוטין — ואתם רוצים להישאר עם מופע של `List` של משהו, `List` של משהו שמכיל generics.

בואו נראה איך הדבר הזה נראה. יצרתי כאן אוסף של `Foo Bar`‑ים:

```java
Foo<Bar> fooBar1 = new Foo<>();
fooBar1.setName("Foo Bar 1");
fooBar1.setActualValue(new Bar(1));

Foo<Bar> fooBar2 = new Foo<>();
fooBar2.setName("Foo Bar 2");
fooBar2.setActualValue(new Bar(2));

Foo<Bar> fooBar3 = new Foo<>();
fooBar3.setName("Foo Bar 3");
fooBar3.setActualValue(new Bar(3));

List<Foo<Bar>> fooBarsList = new ArrayList<>();
fooBarsList.add(fooBar1);
fooBarsList.add(fooBar2);
fooBarsList.add(fooBar3);
```

יצרתי `Foo Bar 1`, `2` ו‑`3`, ויצרתי `List` שמכיל `Foo` מסוג `Bar`, והוספתי לו את `Foo Bar 1`, `2` ו‑`3`.

אני רוצה קודם כול להדפיס את הרשימה האורגינלית של ה‑`Foo Bar`‑ים, ואז אני רוצה לסרלז אותה ל‑JSON ולהדפיס איך בעצם נראה אותו `List` של `Foo Bar` בתצורת JSON:

```java
System.out.println("Original: " + fooBarsList);

String listAsJson = gson.toJson(fooBarsList);
System.out.println("As JSON: " + listAsJson);
```

בואו נריץ רגע אחד את הקוד הזה ונבין איך הוא נראה. אוקיי, אז הנה האובייקט האורגינלי ב‑Java. יש לנו פה `List` שמכיל אוסף של אובייקטים מסוג `Foo` — הנה `Foo` הראשון, `Foo` השני, והנה `Foo` השלישי:

```
Original: [Foo{name='Foo Bar 1', actualValue=Bar{id=1}}, Foo{name='Foo Bar 2', actualValue=Bar{id=2}}, Foo{name='Foo Bar 3', actualValue=Bar{id=3}}]
```

וכשעברנו ל‑JSON אני מקבל עוד פעם — היות והתחלתי מ‑`List`, אני מקבל **מערך** ב‑JSON, וכל אחד מהאובייקטים האלה ב‑JSON הפך להיות אובייקט JSON‑י שמכיל את המידע וכן הלאה וכן הלאה:

```json
[
  {"name":"Foo Bar 1","actualValue":{"id":1}},
  {"name":"Foo Bar 2","actualValue":{"id":2}},
  {"name":"Foo Bar 3","actualValue":{"id":3}}
]
```

מעולה, בדיוק מה שרציתי.

## והכיוון החוזר של ה‑List

עכשיו בואו נראה איך אני יכול להתמודד עם היכולת שלי לעשות את התהליך ההפוך, את ה‑deserialization. כאן אני הולך לשיר לפתרון שאנחנו כבר מכירים. אני מבין שיש כאן משהו שמכיל טייפ גנרי, עם כל מיני טייפים מוזרים, ולכן אני הולך ומייצר `TypeToken` על `List` של `Foo` של `Bar`, ומושך ממנו את הטייפ:

```java
Type listType = new TypeToken<List<Foo<Bar>>>() {}.getType();
System.out.println("The inferred type is: " + listType.getTypeName());

List<Foo<Bar>> restoredList = gson.fromJson(listAsJson, listType);
System.out.println("Deserialized: " + restoredList);
```

הנה הוא יושב כאן. אני אדפיס אותו רק בשביל הכיף, כדי לראות שבאמת הצלחתי לאתר את הטייפ הנכון. ואז אני הולך ועושה `fromJson` של אותה מחרוזת שאנחנו רואים כאן עם הטייפ הרלוונטי. ואני כבר הולך ועושה את ה‑implicit casting מול הקומפיילר — אני אומר לו: "חבר, סמוך עליי, אתה הולך לקבל כאן `List` של `Foo` של `Bar`". ואז נלך עוד פעם להדפיס את המידע כפי שהוא עבר את ה‑deserialization, ואני מצפה לראות שאני מקבל כמובן את אותו מידע כמו האורגינלי.

אז קודם כול, הנה הטייפ שנלכד על ידי ה‑`TypeToken`. שימו לב:

```
The inferred type is: java.util.List<example.gson.advanced.generics.Foo<example.gson.advanced.generics.Bar>>
```

זה `java.util.List` שמכיל `example.gson.advanced.generics.Foo` שמכיל בתוכו `example.gson.advanced.generics.Bar`.

והנה המידע שעבר deserialization. אם נשווה אותו לאוריגינל, אנחנו יכולים לראות שאנחנו מקבלים כאן בדיוק את הטייפ הנכון — לא עוד המרה לאיזה `double` מוזר כזה או אחר:

```
Deserialized: [Foo{name='Foo Bar 1', actualValue=Bar{id=1}}, Foo{name='Foo Bar 2', actualValue=Bar{id=2}}, Foo{name='Foo Bar 3', actualValue=Bar{id=3}}]
```

אז הנה יש לנו את היכולת, גם אם אנחנו רוצים וצריכים לעבוד עם `List` שמכיל משהו גנרי שמכיל עוד איזה טייפ גנרי וכן הלאה וכן הלאה. הכול בזכות הטריק הזה של `TypeToken` והקביעה שלנו של ה‑generic method של מה יהיה ה‑return value.

## קולקשנים סטנדרטיים: Map

הדין כמובן זהה גם בעבודה עם מבנה הנתונים `Map`, שמכיל כאמור key ו‑value. בואו נראה את הדוגמה שעשיתי כאן.

אני יוצר איזה `Map` מ‑`String` ל‑`Foo` של `Bar`. ב‑map הזה אני אתן `Foo Bar 1`, `2`, `3` ל‑`fooBar1`, `fooBar2`, `fooBar3`:

```java
Map<String, Foo<Bar>> fooBarsMap = new HashMap<>();
fooBarsMap.put("Foo Bar 1", fooBar1);
fooBarsMap.put("Foo Bar 2", fooBar2);
fooBarsMap.put("Foo Bar 3", fooBar3);

System.out.println("Original: " + fooBarsMap);

String mapAsJson = gson.toJson(fooBarsMap);
System.out.println("As JSON: " + mapAsJson);
```

אני מדפיס כאן את ה‑map המקורי, וממיר אותו ל‑JSON. ושימו לב לכלל היפה: **`List` מומר למערך, ו‑`Map` מומר לאובייקט JSON‑י.** האובייקט הזה בעצם יכיל attributes לפי ה‑keys, ואובייקטים לפי ה‑values שמוצבים כאן:

```json
{
  "Foo Bar 1": {"name":"Foo Bar 1","actualValue":{"id":1}},
  "Foo Bar 2": {"name":"Foo Bar 2","actualValue":{"id":2}},
  "Foo Bar 3": {"name":"Foo Bar 3","actualValue":{"id":3}}
}
```

זה הגיוני לגמרי אם חושבים על זה: `Map` הוא בסך הכול אוסף של key value pairs, ואובייקט JSON הוא בסך הכול אוסף של key value pairs. זו התאמה מושלמת.

ואז אני רוצה לעשות את התהליך ההפוך — לקחת את הסטרינג הזה ולברוא ממנו חזרה את ה‑`Map`. אותו טריק: מייצר `TypeToken` על `Map` מ‑`String` ל‑`Foo` של `Bar`, מדפיס אותו כדי שנראה שהכול בסדר, עושה את ה‑`fromJson` על הסטרינג המקורי עם ה‑`TypeToken` הרלוונטי, ומקבל עם ה‑generic method כמובן את ה‑return type הרלוונטי:

```java
Type mapType = new TypeToken<Map<String, Foo<Bar>>>() {}.getType();
System.out.println("The inferred type is: " + mapType.getTypeName());

Map<String, Foo<Bar>> restoredMap = gson.fromJson(mapAsJson, mapType);
System.out.println("Deserialized: " + restoredMap);
```

בואו נראה את זה. אני יכול לראות מה ה‑`TypeToken` אומר:

```
The inferred type is: java.util.Map<java.lang.String, example.gson.advanced.generics.Foo<example.gson.advanced.generics.Bar>>
```

אני באמת מקבל `Map` מ‑`String` ל‑`Foo` שמכיל `Bar`. ואז אני יכול לראות שגם ה‑deserialization זהה כמובן למידע האורגינלי — אותו `Foo Bar`, ובזמן אמת הוא כמובן מכיל את ה‑`id` שווה 3.

זהו. זה מתאר בעצם את הפיטפול האחרון שיש לנו בעולם הזה של עבודה עם generics.

> [!פלאשבקים מגיא רונן] שווה לעצור ולהעריך כמה עבודה חסכה לכם C# כאן. `JsonConvert.DeserializeObject<Dictionary<string, Foo<Bar>>>(json)` — שורה אחת, בלי `TypeToken`, בלי מחלקות אנונימיות, בלי טריקים. כל הסעיף הארוך הזה קיים אך ורק בגלל ה‑type erasure של Java. זה מקרה יפה שבו החלטת עיצוב אחת בשפה מייצרת שרשרת שלמה של סיבוכים בכלים שנבנים מעליה.

## סיכום והמלצות

יש עוד פיטפולים פה ושם בכל מה שקשור להמרת אובייקטים ג'אוואיים למידע JSON‑י הלוך וחזור, אבל אלה כאמור העיקריים שבהם: **עבודה עם אינטרפייסים**, **אובייקטים מעגליים**, ו**עבודה עם generics**. אלה בעצם מרבית הנקודות שבהן אתם עתידים להיתקל בבעיות.

ההמלצה הגורפת שלי היא להשתמש בכל ההמרות האלה אך ורק בעולם של **DTO**. כי אלה בעצם התשובות שאתם רוצים להחזיר מהשרת לקליינט, והקליינט בתורו ירצה לקחת את ה‑DTO‑ים האלה ולהמיר אותם חזרה לאובייקטים ג'אוואיים כדי שיהיה לו יותר נוח לעבוד.

ותדאגו שה‑DTO‑ים האלה **לא יהיו האובייקטים האורגינליים** שיש לכם בצד המנוע. כי אז אתם כנראה תחוו אובייקטים שאולי מכילים הפניות מעגליות — כי זה לגיטימי בג'אווה. ומן הסתם תחוו אובייקטים שמכילים generic types. ותחוו אובייקטים שמכילים רפרנסים לאינטרפייסים. כי כל העולמות האלה היו סופר לגיטימיים כשעבדתם בעולם הג'אוואי — אבל בבואכם לעבוד איתם בעולם של GSON, אנחנו הבנתם את פוטנציאל הבעיות שיכול לקרות איתם.

אז בואו נסכם את כללי האצבע. ברמת ה‑DTO, תעדיפו אובייקטים שלא מכילים רפרנסים לאינטרפייסים אלא **למחלקות קונקרטיות**, ובוודאי לא כאלה שמכילים הפניות מעגליות. ובכל מה שקשור לעולם של generics — איפה שאפשר ונוח והגיוני, **תעבדו עם מערכים**. איפה שאין ברירה, אז אין ברירה: תעבדו גם עם `List`, `Set` ו‑`Map` שמכילים הפניה ל‑generic types, ותשתמשו כמה שאפשר, כמינימום הנדרש, באותו `TypeToken` כדי להיות מסוגלים לעשות את הדרך החזרה של ה‑`fromJson`.

> [!לסיכום] **JSON** הוא פורמט נתונים טקסטואלי, פשוט וקריא, שמכיל מספרים, מחרוזות, בוליאנים, מערכים ואובייקטים של key value pairs. הוא הפורמט השולט היום בתקשורת בין קליינטים לשרתים.
> 
> **GSON** היא ספרייה של Google שיודעת להמיר בין העולם הג'אוואי לעולם ה‑JSON‑י דרך שתי מתודות מרכזיות: `toJson` ו‑`fromJson`. מאחורי הקלעים היא משתמשת ב‑Reflection ומצפה להתאמה בין שמות ה‑members בג'אווה לשמות ה‑attributes ב‑JSON.
> 
> כשצריך רק לדוג פרט מידע — משתמשים ב‑`JsonParser`, `JsonObject` ו‑`JsonArray`. כשצריך מודל מלא — בונים מחלקות שמדמות את מבנה ה‑JSON ונותנים ל‑GSON לעשות את העבודה.
> 
> וכשמשהו נשבר — `GsonBuilder` עם `registerTypeAdapter`, `JsonSerializer` ו‑`JsonDeserializer` הם הכלים שמלמדים את GSON מה לעשות. אבל הכי טוב, כמובן, שלא נצטרך אותם בכלל.
