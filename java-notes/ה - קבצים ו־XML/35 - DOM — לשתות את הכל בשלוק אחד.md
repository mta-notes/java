---
publish: false
url: files/35-dom
---
# חלק 35: DOM — לשתות את הכל בשלוק אחד

בואו נצלול ל־DOM. אני אגיד את זה מראש: **זה החלק המגעיל.** אין ברירה, חייבים לראות איפה היינו כדי להעריך לאן אנחנו הולכים.

הרעיון: יש לי קובץ XML גולמי, אני מכניס אותו לתוך ה־DOM Parser, והתוצר הוא **DOM Tree** — עץ שחי וקיים בזיכרון. ואז מעל העץ הזה הוא נותן לי API, ואני יושב באפליקציה עם העץ ביד ויכול להתחיל לעבוד עליו. וכמו שאמרנו — אנחנו יודעים לעבוד על עצים, כולנו רגילים לזה (וחלקנו כבר שונאים את זה).

```mermaid
graph LR
    F["XML File"] --> P["DOM Parser"]
    P --> T["DOM Tree<br/>(בזיכרון)"]
    T --> A["האפליקציה שלי<br/>מטיילת על העץ"]
```

ראשית ה־XML נקראת בעולם שלנו **Document** — מסמך. אמרנו שלכל XML יש שורש אחד ויחיד, אז ה־Document מצביע על השורש, וממנו נפרס כל העץ.

כל האקט הזה של עבודה עם XML קיים עוד משנות ה־80 וה־90, ויש לו **סטנדרט מוגדר מאוד** של ארגון בשם **W3C**: מה זה XML, איך הוא נראה, מה האלמנטים האפשריים במסמך וכולי. ולכן כולם עוקבים אחרי הסטנדרט הזה, ולכן אנחנו יכולים להעביר XML־ים בין מכונות שונות — זו הופכת להיות שפה משותפת בינלאומית.

## איך מייצרים DOM בג'אבה

זה קצת קונבולוטי. ככה החליטו לעשות את זה, יש לזה מוטיבציה, אבל כרגע פשוט זרמו:

```java
DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
DocumentBuilder builder = factory.newDocumentBuilder();
Document doc = builder.parse("world.xml");
```

בואו נפרק. מתחילים ממחלקה שנקראת **`DocumentBuilderFactory`**, ויש עליה מתודה סטטית שנקראת `newInstance`. זוכרים את השיחה על `Paths.get`? הנה זה שוב. שוב מרחיקים אותנו מהקונסטרקטור, שוב "לא אכפת לך איך נוצר האובייקט". פתאום אתם רואים דבר כזה ואומרים "אה נו ברור, זו static factory method". זה בדיוק הידע וההבנה שאני רוצה שיהיו לכם.

ומה זו **Factory**? זה **Factory Design Pattern**, מאוד מוכר בעולם מדעי המחשב. בגדול — מפעל. **מחלקה שכל תפקידה הוא לייצר אובייקטים אחרים.** במקרה הזה, ה־`DocumentBuilderFactory` מייצרת `DocumentBuilder`, וה־`DocumentBuilder` הוא הפרסר עצמו. שימו לב שהפקטורי היא **לא** מאותו סוג של מה שהיא מייצרת: מחלקה בשם DocumentBuilderFactory מולידה DocumentBuilder.

ועל ה־builder הזה יש מתודה שנקראת **`parse`**, ואפשר להעביר לה **עולם ומלואו של אפשרויות**: תן לי `File`, תן לי `InputStream`, תן לי שם של קובץ, תן לי URI. זה מקור המידע — מאיפה הייתי רוצה שאני אפרסר. וכאן, בפנים, קורה כל הקסם של הפרסר: שותים את הכל בשלוק אחד. אגב, בפנים **הם** הטמבלים — הם פתחו קובץ, קראו מחרוזת אחרי מחרוזת, חיפשו סוגריים משולשים, כל השיט הזה. הם כתבו אותו כדי שאנחנו לא נצטרך.

התוצאה היא מופע של **`Document`** — ראש העץ.

> [!מושגים] **Factory Design Pattern** — מחלקה שתפקידה לייצר אובייקטים אחרים. היתרון המרכזי, מעבר להרחקה מהקונסטרקטור, הוא שאפשר **לקנפג את הפקטורי** ולהשפיע על סוג ואופי האובייקטים שהיא מולידה.

## למה בכלל פקטורי? כי אפשר לקנפג אותה

מה המוטיבציה לעבוד עם פקטורי? הנה הבנפיט:

```java
factory.setValidating(true);
factory.setIgnoringComments(false);
factory.setIgnoringElementContentWhitespace(true);
```

ה־XML שראינו הוא היררכי, ולכן יש בו הזחות קדימה — כלומר רווחים וטאבים בקובץ המקורי. השאלה: כשאני קורא את המידע, האם קריטי לי לקבל את הרווחים והטאבים? **או שכן או שלא.** אז אני יכול לבוא ולקנפג את הפקטורי ולהגיד לה "תתעלמי מהרווחים". יש גם קונספט של הערות בתוך XML — "תתעלמי מההערות, אני לא צריך אותן". ואפשר להגיד לה גם "תבדקי לי validation".

ואז, כשאני **מוליד** את הפרסר מהפקטורי, הוא נולד כבר **מכוונן** לפי ההעדפות שנתתי לה. זה בדיוק היתרון של עבודה עם פקטורי.

## Node — הכל הוא צומת

אנחנו בעצים, אז יש לנו כמובן צמתים. בהקשר של DOM המושג הזה נקרא **`Node`**, והוא **מחלקת האב לכל סוגי המידעים ב־XML**. יש לנו מידע מסוג element, מסוג attribute, מסוג text, מסוג comment, ועוד ועוד. **Everything is a Node.** ואפילו ה־`Document` עצמו — גם הוא Node (האינטרפייס `Document` מרחיב את `Node`).

`Node` הוא **אינטרפייס**, ולכן יש לו הרבה מימושים, אחד לכל סוג של צומת רלוונטי בעץ.

ומה אנחנו רוצים לעשות עם צומת בעץ? **לזרום עליו.** תן לי את האבא, תן לי את הבן, תן לי את האח. אז כמובן שיש לנו את כל המתודות הרלוונטיות:

```java
Node getFirstChild();
Node getLastChild();
Node getNextSibling();
Node getPreviousSibling();
Node getParentNode();
NodeList getChildNodes();
NamedNodeMap getAttributes();
```

זה בדיוק מה שאנחנו, כמתכנתים, מצפים לקבל ממשהו שנקרא עץ.

לכל Node יש **type, name, value ו־attributes** — והתפקידים של התכונות האלה משתנים לפי סוג הצומת. אם זה אלמנט, יכול להיות שיש לו אלמנטים אחרים בפנים; אם זה אטריביוט, יש לו רק value.

## הרגע המגעיל: איך יודעים מה סוג הצומת

איך אני יודע מה הסוג של ה־Node? עשו את הדבר הבא: על גבי כל Node יש `getNodeType()`, והלכו והגדירו קונסטנטות:

```java
ELEMENT_NODE = 1
ATTRIBUTE_NODE = 2
TEXT_NODE = 3
CDATA_SECTION_NODE = 4
ENTITY_REFERENCE_NODE = 5
// ... and so on, up to 12
```

ואז כותבים קוד כזה:

```java
if (myNode.getNodeType() == Node.ELEMENT_NODE) {
    // process node
}
```

**למי עולה תחושת גועל?** מה הייתם מצפים שהדבר הזה יהיה? **`enum`**, ברור. סט סופי של ערכים מוגדרים מראש — אין יותר ברור מזה שזה צריך להיות enum.

אז למה זה לא? כי **`enum` יצא בג'אבה 5, והקוד הזה נולד ב־98.** לא הייתה להם ברירה. זה הקוד שכתבנו פעם כשלא הייתה ברירה — וזה בדיוק המקום להבין כמה גועל היה פעם וכמה אנחנו אוהבים enum היום.

ויש כאן עוד בעיה עמוקה יותר: **אם אתם מוצאים את עצמכם כותבים קוד כזה — זה לא Object Oriented.** זה כמו לשאול `instanceof` — "אם אתה מסוג א' תעשה ככה, אם אתה מסוג ב' תעשה אחרת". זו **כתיבה פרוצדורלית בבגד אמיתי**. בעולם object oriented, כל Node היה יודע מה הוא, הייתה לו מתודה אחת, אני הייתי מפעיל אותה, ופולימורפיזם היה עושה את העבודה. **זו שיחת object oriented; מה שיש כאן זה גועל.** אבל ככה עבדו פעם.

> [!פלאשבקים מגיא רונן] אם עבדתם ב־C#, השילוב של `enum` וטיפוסים חזקים כנראה הרגיש לכם מובן מאליו — ובצדק. ה־DOM API הוא שריד לתקופה שבה גם בג'אבה וגם ב־C# האפשרויות היו דלות יותר, וזו דוגמה מצוינת לאיך API של ספרייה נשאר תקוע בשנת הלידה שלו הרבה אחרי שהשפה התקדמה.

## לא רק לקרוא — גם לשנות

חוץ מהיכולת לקרוא ולטייל על העץ, יש גם יכולת **לייצר ולשנות** מידע. כדי לייצר צמתים חדשים משתמשים במתודות של `Document`:

```java
// creating new nodes
Element newCountry = doc.createElement("country");
Attr attr = doc.createAttribute("continent");
Text text = doc.createTextNode("Spain");
```

וכדי לתמרן צומת משתמשים במתודות של `Node`:

```java
// manipulating the tree
parent.appendChild(newCountry);
parent.insertBefore(newCountry, existingChild);
parent.removeChild(oldChild);
parent.replaceChild(newCountry, oldChild);
node.setNodeValue("some value");
Node copy = node.cloneNode(true); // deep copy
```

כל מה שאתם יכולים לדמיין במניפולציה של עץ — הוספה, עריכה, מחיקה, הזזה, העתקה — קיים שם.

## דוגמה: EchoWithDom

בואו נראה דוגמה. הכנתי מבעוד מועד את הקובץ `world.xml` — זה אותו קובץ ארצות שראינו במצגת. אני רוצה עכשיו לקרוא אותו באמצעות DOM parser, לעבור על כל המידע שבו, ולהדפיס אותו אחד אחרי השני, כך שעל כל צומת אני אדע להגיד אם הוא אלמנט או אטריביוט או טקסט.

אני הולך להראות לכם את הקוד — **אל תתעכבו על כל שורה**. אתם במוד התרשמותי. הקוד מגעיל מספיק מכדי שאצטרך להיכנס לכל פיפס שלו, והמטרה שלי היא בעיקר **להגעיל אתכם**.

מתחילים כרגיל:

```java
DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
factory.setIgnoringElementContentWhitespace(true);

DocumentBuilder builder = factory.newDocumentBuilder();
InputStream xmlFileInputStream = new FileInputStream("src/resources/world.xml");
Document doc = builder.parse(xmlFileInputStream);

new EchoWithDom().echo(doc);
```

קיבלתי לידיי את הפקטורי, קינפגתי אותה שתתעלם מרווחים, ייצרתי ממנה `DocumentBuilder` — שהוא ממש הפרסר — וקראתי ל־`parse`. שימו לב שבמקרה שלי בחרתי לייצר `FileInputStream` על הקובץ ולהעביר אותו פנימה. **הנה עוד מקום שבו הסטרימים מהחלק הראשון של השיעור צצים החוצה.**

ואז אני שולח את ה־`Document` למתודה `echo`, ומכאן נכנסת הרקורסיה:

```java
private void echo(Node node) {
    print(node);

    if (node.getNodeType() == Node.ELEMENT_NODE) {
        NamedNodeMap atts = node.getAttributes();
        ++depth;
        for (int i = 0; i < atts.getLength(); i++) {
            echo(atts.item(i));   // every attribute is a Node too!
        }
        --depth;
    }
    // ... children, see below
}
```

המתודה מקבלת פנימה Node — בפעם הראשונה זה ראשית העץ, שגם היא Node. אני שולח אותו להדפסה, ואז: **אם הצומת הוא אלמנט**, בואו נמשוך את האטריביוטים שלו ונעבור עליהם. ושימו לב — אני שולח כל אטריביוט **בחזרה למתודה `echo`**, כי **every attribute is a Node**. זה פשוט הצומת הבא בעץ.

ואחרי שסיימנו עם האטריביוטים, עוברים על הילדים:

```java
    depth++;
    for (Node child = node.getFirstChild();
         child != null;
         child = child.getNextSibling()) {
        echo(child);
    }
    depth--;
}
```

הנה השימוש הקלאסי ב־`getFirstChild` ו־`getNextSibling`: תביא לי את הילד הראשון, ואז תמשיך לאח שלו, ולאח שלו, עד שנגמרו. וכל אחד מהם נשלח בחזרה ל־`echo`.

ומתודת ההדפסה עצמה פשוט לוקחת את שלוש התכונות שדיברנו עליהן:

```java
private void print(Node node) {
    for (int i = 0; i < depth; i++) {
        System.out.print("\t");
    }
    System.out.print(NODE_TYPES[node.getNodeType()] + ":");
    System.out.print("Name: " + node.getNodeName());
    System.out.println("  Value: " + node.getNodeValue());
}
```

(המערך `NODE_TYPES` הוא סתם מערך מחרוזות שממפה את המספרים 1 עד 12 לשמות קריאים — עוד עדות לכך שהיינו צריכים פה enum.)

כשמריצים, רואים שאשכרה הצלחנו לקרוא את כל המידע של ה־XML, לפענח אותו, ולהדפיס אותו. ושימו לב לפרט מעניין: על ה־Document הראשון, השם הוא `#document` וה־**value שלו הוא `null`**. למה? כי **ה־value של Node נחשב רק הטקסט שלו**, ולא תמיד יש טקסט. יש אלמנטים שמכילים אלמנטים אחרים, ואז בפנים יש עוד אלמנט, ובתוכו עוד אטריביוטים, ורק בעלים באמת יושב טקסט.

**גועל נפש. אבל אין ברירה, ככה עבדנו פעם.** בסוף DOM לוקח, שותה את הכל בשלוק, ונותן לי עץ; ועל גבי העץ אני זורם כדי ללקט את פרטי המידע הרלוונטיים.

ושאלה טובה שעלתה: הזרימה הזאת על העץ היא **BFS או DFS**? בוודאי **DFS** — הוא קודם כל נכנס פנימה לאלמנט, ואז לילדים שלו, ורק אז יוצא החוצה ועובר לאח. הנה, פוגשים את BFS ו־DFS בחיים האמיתיים.

> [!לסיכום] DOM קורא את כל ה־XML בבת אחת ובונה עץ בזיכרון. `DocumentBuilderFactory` → `DocumentBuilder` → `Document`. הכל הוא `Node`, מטיילים עם `getFirstChild`/`getNextSibling`, מזהים סוג עם `getNodeType` וקונסטנטות מספריות (שהיו צריכות להיות enum), ובונים עם `createElement`/`appendChild`. פשוט — ומייגע.
